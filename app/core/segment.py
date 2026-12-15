"""마스터 레퍼런스 → 에셋 추출.

형태를 다시 그리지 않는다. 원본 픽셀을 그대로 잘라 (1) 원본 크롭, (2) 배경만 투명 처리하고
확대한 가공본을 만든다. 이름표(layout)가 없는 마스터는 자동 분할 결과에 번호만 붙인다.
"""
import cv2
import numpy as np
from . import paths as P, imaging as I, library as L, master as M

LAYOUT_DIR = P.ROOT / "app" / "master_layouts"


def load_layout(sha):
    return P.read_json(LAYOUT_DIR / f"{sha[:12]}.json")


def _components(fg):
    n, lbl, st, cen = cv2.connectedComponentsWithStats(fg.astype(np.uint8), 8)
    return n, lbl, st, cen


def _region_mask(spec, lbl, st, cen, n):
    x0, y0, x1, y1 = spec["region"]
    ids = [i for i in range(1, n)
           if x0 <= cen[i][0] <= x1 and y0 <= cen[i][1] <= y1 and st[i][4] >= spec.get("minArea", 30)]
    if not ids:
        return None
    if spec.get("pick") == "largest":
        ids = [max(ids, key=lambda i: st[i][4])]
    return np.isin(lbl, ids)


def extract_all(force=False):
    m = M.manifest()
    if not m:
        raise RuntimeError("마스터 레퍼런스가 등록되지 않았습니다.")
    rgb = I.load_rgb(M.png_path())
    layout = load_layout(m["sha256"])
    fg, bg, d = I.foreground_mask(rgb)
    fg_tone, _, _ = I.foreground_mask(rgb, include_shadow=True)   # 옅은 색 알약(이름표)까지 포함
    n, lbl, st, cen = _components(fg)
    n2, lbl2, st2, cen2 = _components(fg_tone)
    specs = layout["assets"] if layout else _auto_specs(st, n)
    made = []
    for s in specs:
        if L.get(s["id"]) and not force:
            continue
        if s.get("includeShadowTone"):
            mask = _region_mask(s, lbl2, st2, cen2, n2)
        else:
            mask = _region_mask(s, lbl, st, cen, n)
        if mask is None:
            continue
        if s.get("fillDown"):   # 아래쪽이 외곽선 없이 끝나는 장면(이불 등): 열마다 첫 전경부터 아래를 채움
            ys, xs = np.where(mask)
            yb = ys.max()
            for x in range(xs.min(), xs.max() + 1):
                col = np.where(mask[:yb + 1, x])[0]
                if col.size:
                    mask[col.min():yb + 1, x] = True
        ys, xs = np.where(mask)
        pad = 3
        x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, rgb.shape[1])
        y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, rgb.shape[0])
        crop = rgb[y0:y1, x0:x1]
        cmask = mask[y0:y1, x0:x1]
        up = s.get("upscale", 3)
        if s.get("category") == "effect" and s["id"] != "fx_heart":
            rgba = ink_matte(crop, cmask, bg, upscale=up)
        else:
            rgba = I.cutout(crop, cmask, upscale=up, sharpen=0.35)
        orel = f"original/{s['id']}.png"
        prel = f"processed/{s['id']}.png"
        I.save_png(crop, P.ASSET_DIR / orel)
        I.save_png(rgba, P.ASSET_DIR / prel)
        asset = {
            "id": s["id"], "label": s.get("label", s["id"]), "category": s.get("category", "pose"),
            "chars": s.get("chars", []), "pose": s.get("pose", []), "expr": s.get("expr", []),
            "view": s.get("view", ""), "viewSource": "master", "tags": s.get("tags", []),
            "source": "master", "status": "master", "favorite": False,
            "flippable": s.get("flippable", True), "fullBody": s.get("fullBody", False),
            "files": {"original": orel, "processed": prel},
            "w": int(rgba.shape[1]), "h": int(rgba.shape[0]), "upscale": up,
            "masterBBox": [int(x0), int(y0), int(x1), int(y1)],
            "note": s.get("note", ""), "dhash": I.dhash(rgba),
            "analysis": analyze_asset(rgba),
        }
        if "wife" in asset["chars"]:
            asset["asymmetric"] = ["ribbon"]
        L.put(asset)
        made.append(s["id"])
    return made


def _auto_specs(st, n):
    specs = []
    k = 0
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 600:
            continue
        k += 1
        specs.append({"id": f"master_part_{k:02d}", "label": f"마스터 조각 {k}", "region": [x, y, x + w, y + h],
                      "pick": "largest", "category": "pose", "upscale": 3})
    return specs


def analyze_asset(rgba):
    """에셋 한 장의 색/선/질감 요약 (검수·가져오기에서 공통 사용)."""
    rgb = rgba[..., :3]
    a = rgba[..., 3]
    op = a > 128
    if op.sum() < 50:
        return {}
    om = I.outline_mask(rgb, a)
    fill = op & ~cv2.dilate(om.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    lw = I.line_width_stats(om)
    ys, xs = np.where(op)
    bw, bh = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
    out = {
        "bbox": [int(xs.min()), int(ys.min()), bw, bh],
        "aspect": round(bw / bh, 4),
        "coverage": round(float(op.sum()) / (bw * bh), 4),
        "outlineColor": I.hex_of(np.median(rgb[om], axis=0)) if om.sum() > 20 else None,
        "outlineRatio": round(float(om.sum()) / float(op.sum()), 4),
        "lineWidth": lw,
        "lineWidthRel": round(lw["median"] / bh, 5) if lw else None,
        "palette": I.palette_kmeans(rgb, fill, k=6) if fill.sum() > 300 else [],
        "texture": round(I.texture_level(rgb, fill), 3),
        "saturation": I.saturation_stats(rgb, fill) if fill.sum() > 50 else None,
    }
    return out


def ink_matte(crop, cmask, bg, upscale=3):
    """가는 선 효과(감정선·Zzz 등)용 매트: 선의 진하기를 알파로 옮겨 밝은 테두리를 없앤다."""
    lab = I.to_lab(crop)
    bgl = I.lab_of(bg)
    d = np.linalg.norm(lab - bgl, axis=2)
    near = cv2.dilate(cmask.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    core = cmask & (d >= np.percentile(d[cmask], 55))
    ink = np.median(crop[core], axis=0)
    dmax = float(np.linalg.norm(I.lab_of(ink) - bgl))
    a = np.clip(d / max(dmax * 0.92, 1e-3), 0, 1) * near
    h, w = a.shape
    nw, nh = int(round(w * upscale)), int(round(h * upscale))
    a = cv2.resize(a.astype(np.float32), (nw, nh), interpolation=cv2.INTER_CUBIC)
    a = np.clip((a - 0.18) / 0.5, 0, 1)
    # 잉크 색은 원본 픽셀의 농담을 유지(확대)하되 배경색이 섞인 가장자리는 잉크색으로 대체
    col = cv2.resize(I.extend_edge_colors(crop, core, 8), (nw, nh), interpolation=cv2.INTER_LANCZOS4)
    return np.dstack([col, (a * 255).astype(np.uint8)])


# ---------- 리그 변형: 얼굴/팔만 지운 '바탕' (형태·외곽선은 그대로) ----------

def load_rig(sha=None):
    m = M.manifest()
    return P.read_json(P.ROOT / "app" / "rigs" / f"{(sha or m['sha256'])[:12]}.json") if m else None


def _stroke_mask(rgb, rects, mode="dark", grow=5):
    lab = I.to_lab(rgb)
    m = np.zeros(rgb.shape[:2], bool)
    for (x0, y0, x1, y1) in rects:
        sub = lab[y0:y1, x0:x1]
        if mode == "dark":
            # 주변 채색(영역 내 밝기 중앙값)보다 뚜렷이 어두운 픽셀 = 선
            base = np.median(sub[..., 0])
            mm = sub[..., 0] < base - 9
        else:  # pink: 볼터치
            base_a = np.median(sub[..., 1])
            mm = sub[..., 1] > base_a + 5
        m[y0:y1, x0:x1] |= mm
    return cv2.dilate(m.astype(np.uint8), np.ones((grow * 2 + 1, grow * 2 + 1), np.uint8))


def build_rig_variants():
    """얼굴(눈·입)과 팔 선만 주변 색으로 메운 바탕 이미지를 만든다.
    원본 가공본은 그대로 두고 processed/<asset>__noface.png 등 별도 파일로 저장한다."""
    rig = load_rig()
    if not rig:
        return []
    out = []
    for cid, r in rig.items():
        if cid.startswith("_"):
            continue
        a = L.get(r["asset"])
        rgba = I.load_rgba(P.ASSET_DIR / a["files"]["processed"])
        rgb, alpha = rgba[..., :3].copy(), rgba[..., 3]
        er = r["erase"]
        variants = {
            "noface": [("dark", er["eyes"] + er["mouth"])],
            "noarms": [("dark", er["arms"])],
            "nofacearms": [("dark", er["eyes"] + er["mouth"] + er["arms"])],
        }
        if "blush" in er:
            for k in list(variants):
                variants[k + "_noblush"] = variants[k] + [("pink", er["blush"])]
            variants["noblush"] = [("pink", er["blush"])]
        files = {}
        for name, ops in variants.items():
            work = rgb.copy()
            for mode, rects in ops:
                mk = _stroke_mask(work, rects, mode)
                work = cv2.inpaint(work, mk, 9, cv2.INPAINT_TELEA)
            rel = f"processed/{r['asset']}__{name}.png"
            I.save_png(np.dstack([work, alpha]), P.ASSET_DIR / rel)
            files[name] = rel
        a["rigVariants"] = files
        a["rigChar"] = cid
        L.put(a)
        out.append((cid, list(files)))
    return out
