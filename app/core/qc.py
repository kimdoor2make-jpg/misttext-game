"""캐릭터 일관성 검수(참고용). 마스터 실측값·캐릭터 정체성 프로필과 비교한다.
결과는 조언일 뿐이며 최종 판단은 사용자 승인이다. 기준(qc_thresholds.json)은 자동으로 바꾸지 않는다."""
import cv2
import numpy as np
from . import paths as P, imaging as I, library as L, analyze as A

TH = P.read_json(P.ROOT / "app" / "qc_thresholds.json")
_ref_cache = {}


def _de(c1, c2):
    return float(np.linalg.norm(I.lab_of(I.rgb_of_hex(c1)) - I.lab_of(I.rgb_of_hex(c2))))


def _gradient_level(rgb, fill):
    """평면 채색인지: 가장 넓은 색 영역 안에서 큰 스케일 밝기 변화(명암/그라데이션)."""
    if fill.sum() < 500:
        return 0.0
    lab = I.to_lab(rgb)
    px = lab[fill]
    med = np.median(px, axis=0)
    reg = fill & (np.linalg.norm(lab - med, axis=2) < 9)
    if reg.sum() < 300:
        return 0.0
    Lb = cv2.GaussianBlur(lab[..., 0], (0, 0), 6)
    return float(Lb[reg].std())


def _protrusions(op):
    cnts, _ = cv2.findContours(op.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cnts:
        return 0, 0
    c = max(cnts, key=cv2.contourArea)
    h = cv2.boundingRect(c)[3]
    hull = cv2.convexHull(c, returnPoints=False)
    try:
        defects = cv2.convexityDefects(c, hull)
    except cv2.error:
        defects = None
    n = 0
    if defects is not None:
        n = int((np.asarray(defects).reshape(-1, 4)[:, 3] / 256.0 > TH["protrusionDepthRel"] * h).sum())
    return n, len(cnts)


def _measure(rgba):
    rgb, a = rgba[..., :3], rgba[..., 3]
    op = a > 128
    om = I.outline_mask(rgb, a)
    fill = op & ~cv2.dilate(om.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    ys, xs = np.where(op)
    bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
    lw = I.line_width_stats(om)
    pal = I.palette_kmeans(rgb, fill, k=6) if fill.sum() > 300 else []
    n, lbl, st, _ = cv2.connectedComponentsWithStats(op.astype(np.uint8), 8)
    areas = sorted([int(st[i, 4]) for i in range(1, n)], reverse=True)
    stray = [x for x in areas[1:] if x > TH["strayAreaRatio"] * op.sum()]
    prot, _ = _protrusions(op)
    return {"rgb": rgb, "a": a, "op": op, "om": om, "fill": fill, "bbox": (int(xs.min()), int(ys.min()), int(bw), int(bh)),
            "lw": lw, "palette": pal, "texture": I.texture_level(rgb, fill),
            "sat": I.saturation_stats(rgb, fill) if fill.sum() > 50 else None,
            "gradient": _gradient_level(rgb, fill), "stray": stray, "protrusions": prot,
            "outlineColor": I.hex_of(np.median(rgb[om], axis=0)) if om.sum() > 20 else None}


def _master_ref(char):
    key = char or "_all"
    if key in _ref_cache:
        return _ref_cache[key]
    ids = ["husband_stand", "wife_stand"] if not char else [f"{char}_stand"]
    ms = [_measure(I.load_rgba(P.ASSET_DIR / L.get(i)["files"]["processed"])) for i in ids if L.get(i)]
    ref = {"gradient": max(m["gradient"] for m in ms), "protrusions": int(np.mean([m["protrusions"] for m in ms])),
           "texture": float(np.mean([m["texture"] for m in ms])), "sat": float(np.mean([m["sat"]["s_mean"] for m in ms])),
           "cv": float(np.mean([m["lw"]["cv"] for m in ms]))}
    _ref_cache[key] = ref
    return ref


def _lens_blobs(m):
    """안경알 후보: 불투명 영역 안의 밝고 채도 낮은, 어두운 테로 둘러싸인 덩어리(위쪽 60%)."""
    lab = I.to_lab(m["rgb"])
    x, y, w, h = m["bbox"]
    chroma = np.linalg.norm(lab[..., 1:], axis=2)
    cand = m["op"] & (lab[..., 0] > 78) & (chroma < 24)
    cand = cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lbl, st, cen = cv2.connectedComponentsWithStats(cand, 8)
    ring_src = cv2.dilate(m["om"].astype(np.uint8), np.ones((3, 3), np.uint8))
    out = []
    for i in range(1, n):
        bx, by, bw, bh, ar = st[i]
        if not (0.004 * w * h < ar < 0.07 * w * h) or cen[i][1] > y + 0.6 * h:
            continue
        comp = (lbl == i).astype(np.uint8)
        ring = cv2.dilate(comp, np.ones((9, 9), np.uint8)) - comp
        if ring.sum() and (ring_src[ring > 0].mean() > 0.55):
            out.append({"aspect": round(bw / bh, 3), "widthRel": round(bw / w, 4), "area": int(ar)})
    return out


def check(rgba, char=None, full_body=False):
    """rgba 한 장을 검수. char: 'husband'|'wife'|None, full_body: 전신 그림인지."""
    analysis = P.read_json(A.ANALYSIS_JSON) or {}
    style = P.read_json(A.STYLE_JSON) or {}
    prof = P.read_json(P.CHAR_DIR / f"{char}.json") if char else None
    m = _measure(rgba)
    ref = _master_ref(char if prof else None)
    checks = []

    def add(cid, label, status, value, refv, detail=""):
        checks.append({"id": cid, "label": label, "status": status, "value": value, "ref": refv, "detail": detail})

    # 1 색상 팔레트
    pal_hex = [p["hex"] for p in analysis.get("palette", [])] + list((analysis.get("colorRoles") or {}).values()) \
        + list(((style.get("palette") or {}).get("extra") or {}).values())
    if pal_hex and m["fill"].sum() > 100:
        labs = np.array([I.lab_of(I.rgb_of_hex(h)) for h in pal_hex], np.float32)
        px = m["rgb"][m["fill"]]
        if len(px) > 40000:
            px = px[np.random.default_rng(1).choice(len(px), 40000, replace=False)]
        pl = I.to_lab(px.reshape(-1, 1, 3)).reshape(-1, 3)
        dmin = np.min(np.linalg.norm(pl[:, None, :] - labs[None], axis=2), axis=1)
        ratio = float((dmin < TH["paletteDeltaE"]).mean())
        st = "pass" if ratio >= TH["palettePass"] else "warn" if ratio >= TH["paletteWarn"] else "fail"
        add("palette", "색상 팔레트", st, f"{ratio * 100:.0f}% 일치", f"≥{TH['palettePass'] * 100:.0f}%",
            "채색 픽셀 중 마스터 팔레트(ΔE<%d) 안에 있는 비율" % TH["paletteDeltaE"])
    # 2 외곽선 색
    if m["outlineColor"] and analysis.get("outline"):
        de = _de(m["outlineColor"], analysis["outline"]["color"])
        st = "pass" if de <= TH["outlineDeltaEPass"] else "warn" if de <= TH["outlineDeltaEWarn"] else "fail"
        add("outlineColor", "외곽선 색", st, f"{m['outlineColor']} (ΔE {de:.1f})", analysis["outline"]["color"])
    else:
        add("outlineColor", "외곽선 색", "warn", "외곽선을 찾지 못함", analysis.get("outline", {}).get("color"))
    # 3 외곽선 굵기
    if m["lw"]:
        rel = m["lw"]["median"] / m["bbox"][3]
        if prof and full_body:
            lk = prof["identity"]["locked"]["lineWidthRel"]
            dev = abs(rel - lk["value"]) / lk["value"]
            st = "pass" if dev <= lk["tol"] else "warn" if dev <= lk["tol"] * 1.7 else "fail"
            add("lineWidth", "외곽선 굵기(키 대비)", st, f"{rel * 100:.2f}%", f"{lk['value'] * 100:.2f}% ±{lk['tol'] * 100:.0f}%")
        else:
            add("lineWidth", "외곽선 굵기", "info", f"{m['lw']['median']:.1f}px (그림 높이의 {rel * 100:.2f}%)", "전신 캐릭터일 때만 비교")
        cv_ = m["lw"]["cv"]
        st = "pass" if TH["lineCVMin"] <= cv_ <= TH["lineCVMax"] else "warn"
        det = "선 굵기가 너무 균일함 — 매끈한 벡터 느낌일 수 있음" if cv_ < TH["lineCVMin"] else ("선 굵기 변화가 지나침" if cv_ > TH["lineCVMax"] else "")
        add("lineIrregularity", "선 굵기 불규칙성", st, f"{cv_:.2f}", f"{TH['lineCVMin']}~{TH['lineCVMax']} (마스터 {ref['cv']:.2f})", det)
    # 4 채색 질감 / 평면성
    t = m["texture"]
    st = "pass" if TH["textureMin"] <= t <= TH["textureMax"] else "warn"
    det = "질감이 거의 없음 — 디지털 채색 느낌" if t < TH["textureMin"] else ("질감/노이즈가 과함" if t > TH["textureMax"] else "")
    add("texture", "채색 질감(색연필 입자)", st, f"{t:.2f}", f"{TH['textureMin']}~{TH['textureMax']} (마스터 {ref['texture']:.2f})", det)
    g = m["gradient"]
    st = "pass" if g <= max(TH["gradientMax"], ref["gradient"] * 1.6) else "warn"
    add("flatness", "평면 채색(명암·그라데이션 없음)", st, f"{g:.2f}", f"≤{max(TH['gradientMax'], ref['gradient'] * 1.6):.2f}",
        "" if st == "pass" else "넓은 면에 명암/그라데이션이 감지됨 — 3D·입체 느낌 주의")
    if m["sat"]:
        s = m["sat"]["s_mean"]
        ok = abs(s - ref["sat"]) <= TH["satMeanTol"] and m["sat"]["s_p90"] <= TH["satP90Max"]
        add("saturation", "채도(낮은 파스텔)", "pass" if ok else "warn", f"평균 {s:.2f}, 상위10% {m['sat']['s_p90']:.2f}",
            f"평균 {ref['sat']:.2f}±{TH['satMeanTol']}, 상위10% ≤{TH['satP90Max']}")
    # 5 캐릭터 정체성 (Identity Lock)
    if prof:
        lk = prof["identity"]["locked"]
        if full_body:
            asp = m["bbox"][2] / m["bbox"][3]
            dev = abs(asp - lk["silhouetteAspect"]["value"]) / lk["silhouetteAspect"]["value"]
            st = "pass" if dev <= lk["silhouetteAspect"]["tol"] else "warn" if dev <= lk["silhouetteAspect"]["tol"] * 2 else "fail"
            add("proportion", "캐릭터 비율(가로:세로)", st, f"{asp:.3f}", f"{lk['silhouetteAspect']['value']:.3f} ±{lk['silhouetteAspect']['tol'] * 100:.0f}%")
        if m["palette"]:
            best = min(m["palette"][:3], key=lambda p_: _de(p_["hex"], lk["furColor"]["value"]))
            de = _de(best["hex"], lk["furColor"]["value"])
            st = "pass" if de <= TH["furDeltaEPass"] else "warn" if de <= TH["furDeltaEWarn"] else "fail"
            add("furColor", "털 색(캐릭터 고유색)", st, f"{best['hex']} (ΔE {de:.1f})", lk["furColor"]["value"])
        if char == "husband":
            blobs = _lens_blobs(m)
            if len(blobs) == 2:
                asp = float(np.mean([b["aspect"] for b in blobs]))
                dev = abs(asp - lk["glassesLensAspect"]["value"]) / lk["glassesLensAspect"]["value"]
                st = "pass" if dev <= 0.25 else "warn"
                add("glasses", "안경(알 2개·모양)", st, f"알 2개, 가로세로 {asp:.2f}", f"알 2개, {lk['glassesLensAspect']['value']:.2f} ±25%")
            else:
                add("glasses", "안경(알 2개·모양)", "warn", f"안경알 {len(blobs)}개 감지", "2개",
                    "소품에 가려졌거나 안경이 달라졌을 수 있음 — 눈으로 확인 필요")
        if char == "wife":
            roles = analysis.get("colorRoles", {})
            lab = I.to_lab(m["rgb"])
            x, y, w, h = m["bbox"]
            pink = m["op"] & (np.linalg.norm(lab - I.lab_of(I.rgb_of_hex(roles.get("ribbonPink", "#fccfc6"))), axis=2) < 9)
            top = np.zeros_like(pink)
            top[y:y + int(h * 0.4)] = True
            r = float((pink & top).sum()) / float(m["op"].sum())
            add("ribbon", "분홍 리본", "pass" if r > 0.006 else "warn", f"위쪽 분홍 면적 {r * 100:.1f}%", "> 0.6%",
                "" if r > 0.006 else "리본이 보이지 않음(가려졌거나 빠졌을 수 있음)")
    # 6 팔다리·불필요한 조각 (휴리스틱, 참고)
    st = "pass" if not m["stray"] else "info"
    add("stray", "떨어진 조각", st, f"{len(m['stray'])}개", "0개", "" if not m["stray"] else "몸에서 떨어진 조각이 있음(소품·감정선이면 정상)")
    dp = abs(m["protrusions"] - ref["protrusions"])
    st = "pass" if dp <= TH["protrusionTol"] else "info"
    add("limbs", "실루엣 돌출부(팔다리 수 추정)", st, f"{m['protrusions']}곳", f"마스터 {ref['protrusions']}곳 ±{TH['protrusionTol']}",
        "" if st == "pass" else "돌출부 수가 마스터와 다름 — 팔다리가 더 있거나 포즈가 다른 경우. 눈으로 확인 필요")
    cnt = {k: sum(1 for c in checks if c["status"] == k) for k in ("pass", "warn", "fail", "info")}
    return {"checks": checks, "counts": cnt, "char": char, "fullBody": bool(full_body),
            "note": "자동 검수는 참고용입니다. 최종 판단은 사용자 승인이 우선하며, 기준값은 자동으로 완화되지 않습니다.",
            "checkedAt": P.now_iso()}
