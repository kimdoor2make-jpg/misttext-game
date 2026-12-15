"""사용자 그림 습관 기록(수정 전/후) → Style DNA 개선 '제안'.

- 여기서 하는 일은 '설정값 제안'이지 모델 학습이 아니다. (LoRA 등 실제 학습은 수행하지 않는다)
- 제안은 사용자가 승인한 기록만으로 만들고, 적용도 사용자가 승인해야만 style_profile.json에 반영된다.
- 마스터 레퍼런스·마스터 에셋은 절대 바뀌지 않는다.
"""
import json
import shutil
import cv2
import numpy as np
from . import paths as P, imaging as I, analyze as A

REC_DIR = P.HABIT_DIR / "records"


def _composite(rgba, paper=(253, 246, 237)):
    a = rgba[..., 3:4].astype(np.float32) / 255
    return (rgba[..., :3].astype(np.float32) * a + np.array(paper, np.float32) * (1 - a)).astype(np.uint8)


def add_record(before_rgba, after_rgba, meta):
    rid = f"r{P.stamp()}"
    d = REC_DIR / rid
    n = 1
    while d.exists():
        n += 1
        d = REC_DIR / f"{rid}-{n}"
    d.mkdir(parents=True)
    rid = d.name
    if before_rgba.shape != after_rgba.shape:
        before_rgba = cv2.resize(before_rgba, (after_rgba.shape[1], after_rgba.shape[0]), interpolation=cv2.INTER_AREA)
    I.save_png(before_rgba, d / "before.png")
    I.save_png(after_rgba, d / "after.png")
    b, a = _composite(before_rgba), _composite(after_rgba)
    diff = np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)
    changed = diff > 24
    changed = cv2.morphologyEx(changed.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
    vis = a.copy()
    vis[changed] = (vis[changed] * 0.4 + np.array([230, 60, 60]) * 0.6).astype(np.uint8)
    I.save_png(vis, d / "diff.png")
    regions = []
    if changed.any():
        grp = cv2.dilate(changed.astype(np.uint8), np.ones((25, 25), np.uint8))
        nn, lbl, st, _ = cv2.connectedComponentsWithStats(grp, 8)
        for i in range(1, nn):
            x, y, w, h, ar = st[i]
            if ar > 60:
                regions.append([int(x), int(y), int(w), int(h)])
    colors = I.palette_kmeans(a, changed, k=4) if changed.sum() > 60 else []
    lab = I.to_lab(a)
    dark_added = changed & (lab[..., 0] < 42)
    lw = I.line_width_stats(dark_added) if dark_added.sum() > 30 else None
    strokes = meta.get("strokes") or []      # 편집기의 연필 획(굵기·필압)
    press = [p for s in strokes for p in (s.get("pressure") or [])]
    sizes = [s.get("size") for s in strokes if s.get("size")]
    rec = {
        "id": rid, "createdAt": P.now_iso(), "target": meta.get("target", ""), "reason": meta.get("reason", ""),
        "approved": bool(meta.get("approved", False)),
        "changedRatio": round(float(changed.mean()), 5), "regions": regions[:20],
        "colorsUsed": [{"hex": c["hex"], "ratio": round(c["ratio"], 3)} for c in colors],
        "lineWidthPx": round(lw["median"], 2) if lw else None, "lineWidthCV": round(lw["cv"], 3) if lw else None,
        "imageHeight": int(a.shape[0]),
        "strokeCount": len(strokes), "strokeSizes": sizes,
        "pressure": {"mean": round(float(np.mean(press)), 3), "std": round(float(np.std(press)), 3)} if press else None,
        "files": {k: f"habits/records/{rid}/{k}.png" for k in ("before", "after", "diff")},
    }
    P.write_json(d / "record.json", rec)
    return rec


def list_records():
    out = [P.read_json(f) for f in sorted(REC_DIR.glob("*/record.json"), reverse=True)] if REC_DIR.exists() else []
    return [r for r in out if r]


def update_record(rid, patch):
    fp = REC_DIR / P.safe_name(rid) / "record.json"
    r = P.read_json(fp)
    if not r:
        raise KeyError(rid)
    for k in ("approved", "reason", "target"):
        if k in patch:
            r[k] = patch[k]
    if "approved" in patch:
        r["approvedAt"] = P.now_iso() if patch["approved"] else None
    P.write_json(fp, r)
    return r


def suggestions():
    """승인된 기록만 모아 Style DNA 개선안을 만든다(적용은 별도 승인)."""
    recs = [r for r in list_records() if r.get("approved")]
    style = P.read_json(A.STYLE_JSON) or {}
    out = []
    info = {"approvedRecords": len(recs), "totalRecords": len(list_records()), "minForSuggestion": 2,
            "kind": "설정 업데이트 제안(모델 학습 아님)"}
    if len(recs) < info["minForSuggestion"]:
        info["note"] = f"승인된 수정 기록이 {info['minForSuggestion']}건 이상 모이면 제안을 만듭니다."
        return {"info": info, "suggestions": out}
    # 1) 선 굵기: 사용자가 그은 선의 굵기(1080 기준 px)
    lws = [r["lineWidthPx"] * 1350 / r["imageHeight"] for r in recs if r.get("lineWidthPx") and r.get("imageHeight")]
    if len(lws) >= 2:
        cur = (style.get("line") or {}).get("widthRangePx_at1080", [9, 14])
        med = float(np.median(lws))
        if med < cur[0] * 0.9 or med > cur[1] * 1.1:
            new = [round(min(cur[0], med * 0.85), 1), round(max(cur[1], med * 1.15), 1)] if cur[0] <= med <= cur[1] else \
                [round(med * 0.85, 1), round(med * 1.15, 1)]
            out.append({"id": "line.widthRangePx_at1080", "path": ["line", "widthRangePx_at1080"], "current": cur, "proposed": new,
                        "why": f"승인된 수정 {len(lws)}건에서 직접 그은 선 굵기 중앙값이 {med:.1f}px(1080×1350 기준)입니다."})
    # 2) 필압 변화
    ps = [r["pressure"]["std"] for r in recs if r.get("pressure")]
    if len(ps) >= 2:
        cur = (style.get("line") or {}).get("pressureVariation", 0.18)
        med = float(np.median(ps))
        if abs(med - cur) > 0.05:
            out.append({"id": "line.pressureVariation", "path": ["line", "pressureVariation"], "current": cur, "proposed": round(med, 2),
                        "why": f"직접 그린 획 {len(ps)}건의 필압 변화(표준편차) 중앙값이 {med:.2f}입니다."})
    # 3) 자주 쓰는 색 → 팔레트 추가 후보
    pal = style.get("palette") or {}
    known = [pal.get("paper"), pal.get("outline")] + list((pal.get("roles") or {}).values()) + list((pal.get("extra") or {}).values())
    known_lab = [I.lab_of(I.rgb_of_hex(h)) for h in known if h]
    cnt = {}
    for r in recs:
        for c in r.get("colorsUsed", []):
            lab = I.lab_of(I.rgb_of_hex(c["hex"]))
            if known_lab and min(float(np.linalg.norm(lab - k)) for k in known_lab) < 12:
                continue
            key = next((k for k in cnt if float(np.linalg.norm(I.lab_of(I.rgb_of_hex(k)) - lab)) < 10), c["hex"])
            cnt[key] = cnt.get(key, 0) + 1
    for hx, n in cnt.items():
        if n >= 2:
            out.append({"id": f"palette.extra.user_{hx[1:]}", "path": ["palette", "extra", f"user_{hx[1:]}"], "current": None, "proposed": hx,
                        "why": f"팔레트에 없는 색 {hx}을(를) 승인된 수정 {n}건에서 사용했습니다."})
    return {"info": info, "suggestions": out}


def apply_suggestion(sug):
    """사용자가 승인한 제안 1건을 Style DNA에 반영(백업 + 이력)."""
    style = P.read_json(A.STYLE_JSON)
    P.backup_file(A.STYLE_JSON, "before-suggestion")
    node = style
    for k in sug["path"][:-1]:
        node = node.setdefault(k, {})
    node[sug["path"][-1]] = sug["proposed"]
    style.setdefault("history", []).append({"at": P.now_iso(), "by": "user-approved-suggestion", "what": sug["id"],
                                            "from": sug.get("current"), "to": sug["proposed"], "why": sug.get("why", "")})
    P.write_json(A.STYLE_JSON, style)
    return style


def export_lora_dataset():
    """추가 학습(LoRA 등)을 나중에 연결할 수 있도록 데이터셋 폴더만 만든다. 학습은 실행하지 않는다."""
    from . import library as L
    out = P.HABIT_DIR / "lora_dataset"
    if out.exists():
        shutil.rmtree(out)
    (out / "images").mkdir(parents=True)
    items = []
    for a in L.load()["assets"].values():
        if a.get("status") not in ("master", "approved") or a.get("category") != "pose":
            continue
        src = P.ASSET_DIR / a["files"]["processed"]
        rgba = I.load_rgba(src)
        I.save_png(_composite(rgba), out / "images" / f"{a['id']}.png")
        who = " and ".join({"husband": "dongdong the husband capybara with glasses", "wife": "yeobo the wife capybara with pink ribbon"}[c]
                           for c in a.get("chars", []))
        cap = f"coupletoon style, {who or 'prop'}, {' '.join(a.get('pose', []))}, {' '.join(a.get('expr', []))}, thick dark brown outline, flat colored pencil, cream paper"
        (out / "images" / f"{a['id']}.txt").write_text(cap, encoding="utf-8")
        items.append({"id": a["id"], "status": a["status"], "caption": cap})
    for r in list_records():
        if r.get("approved"):
            shutil.copy2(P.DATA / r["files"]["after"], out / "images" / f"edit_{r['id']}.png")
            (out / "images" / f"edit_{r['id']}.txt").write_text("coupletoon style, user corrected drawing", encoding="utf-8")
            items.append({"id": f"edit_{r['id']}", "status": "approved-edit"})
    man = {"createdAt": P.now_iso(), "count": len(items), "items": items,
           "trainingExecuted": False,
           "note": "이 폴더는 학습용 데이터 묶음일 뿐이며 어떤 모델 학습도 실행되지 않았습니다. "
                   "LoRA 학습에는 보통 수십 장 이상의 일관된 그림과 별도 학습 도구·GPU가 필요합니다(GTX 1660 SUPER 6GB는 SD1.5 LoRA 정도만 현실적)."}
    P.write_json(out / "manifest.json", man)
    return man
