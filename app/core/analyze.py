"""마스터 레퍼런스 분석 → master_analysis.json, style_profile.json(Style DNA 초안),
characters/<id>.json(캐릭터 정체성 프로필 = Identity Lock 기준값)."""
import math
import cv2
import numpy as np
from . import paths as P, imaging as I, library as L, master as M, segment as S

ANALYSIS_JSON = P.MASTER_DIR / "master_analysis.json"
STYLE_JSON = P.STYLE_DIR / "style_profile.json"


def _silhouette_profile(alpha):
    op = alpha > 128
    ys, xs = np.where(op)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    widths = op[y0:y1 + 1].sum(axis=1).astype(np.float32)
    return op, (x0, y0, x1, y1), widths


def _char_metrics(asset, rig):
    """한 캐릭터(서 있는 기준 포즈)의 비율·얼굴 구조 실측."""
    rgba = I.load_rgba(P.ASSET_DIR / asset["files"]["processed"])
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    op, (x0, y0, x1, y1), widths = _silhouette_profile(alpha)
    W, H = x1 - x0 + 1, y1 - y0 + 1
    # 머리:몸 경계 = 실루엣 폭이 가장 넓은 머리 부분 아래에서 폭이 잘록해지는 지점(없으면 주둥이 아래)
    sm = cv2.GaussianBlur(widths.reshape(-1, 1), (1, 0), 9).ravel()
    lo, hi = int(H * 0.35), int(H * 0.75)
    neck = lo + int(np.argmin(sm[lo:hi]))
    muzzle_bottom = rig["muzzle"]["c"][1] + rig["muzzle"]["r"][1] - y0
    head_h = float(max(neck, min(muzzle_bottom, H * 0.7)))
    eL, eR = rig["eyes"]["L"], rig["eyes"]["R"]
    om = I.outline_mask(rgb, alpha)
    lw = I.line_width_stats(om)
    fill = op & ~cv2.dilate(om.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    # 고유색: 몸통 털색(주둥이 밖), 주둥이색
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    mc, mr = rig["muzzle"]["c"], rig["muzzle"]["r"]
    in_muz = ((xx - mc[0]) / (mr[0] * 0.8)) ** 2 + ((yy - mc[1]) / (mr[1] * 0.8)) ** 2 < 1
    out_muz = ((xx - mc[0]) / (mr[0] * 1.15)) ** 2 + ((yy - mc[1]) / (mr[1] * 1.15)) ** 2 > 1
    body_reg = fill & out_muz & (yy > y0 + H * 0.55)
    fur = np.median(rgb[body_reg], axis=0)
    muz = np.median(rgb[fill & in_muz], axis=0)
    m = {
        "silhouetteAspect": round(W / H, 4),
        "heightPx": int(H), "widthPx": int(W),
        "headBodyRatio": round(head_h / H, 3),
        "headToBody": f"약 {H / head_h:.1f}등신",
        "eyeSpacingRel": round(math.dist(eL["c"], eR["c"]) / W, 4),
        "eyeYRel": round(((eL["c"][1] + eR["c"][1]) / 2 - y0) / H, 4),
        "eyeLenRel": round((eL["len"] + eR["len"]) / 2 / W, 4),
        "eyeTiltDeg": round((eL["ang"] + eR["ang"]) / 2, 1),
        "eyeHeightDiffRel": round(abs(eL["c"][1] - eR["c"][1]) / H, 4),
        "muzzleWidthRel": round(2 * mr[0] / W, 4),
        "muzzleCenterRel": [round((mc[0] - x0) / W, 4), round((mc[1] - y0) / H, 4)],
        "noseMouthHeightRel": round((rig["mouth"]["anchor"][1] - rig["nose"]["junction"][1]) / H, 4),
        "lineWidthPx": round(lw["median"], 2), "lineWidthRel": round(lw["median"] / H, 5),
        "lineWidthCV": round(lw["cv"], 3),
        "furColor": I.hex_of(fur), "muzzleColor": I.hex_of(muz),
        "outlineColor": I.hex_of(np.median(rgb[om], axis=0)),
        "texture": round(I.texture_level(rgb, fill), 3),
        "saturation": I.saturation_stats(rgb, fill),
        "armThickRel": round(rig["armThick"] / H, 5),
    }
    if "lens" in rig:
        lz = rig["lens"]
        lw_, lh_ = lz["L"][2] - lz["L"][0], lz["L"][3] - lz["L"][1]
        rw_, rh_ = lz["R"][2] - lz["R"][0], lz["R"][3] - lz["R"][1]
        lens_px = rgb[lz["L"][1] + 20:lz["L"][3] - 20, lz["L"][0] + 20:lz["L"][2] - 20].reshape(-1, 3)
        lens_px = lens_px[I.to_lab(lens_px.reshape(-1, 1, 3)).reshape(-1, 3)[:, 0] > 70]
        m["glasses"] = {
            "lensAspect": [round(lw_ / lh_, 3), round(rw_ / rh_, 3)],
            "lensWidthRel": [round(lw_ / W, 4), round(rw_ / W, 4)],
            "lensYRel": round(((lz["L"][1] + lz["L"][3]) / 2 - y0) / H, 4),
            "lensColor": I.hex_of(np.median(lens_px, axis=0)),
            "shape": "둥근 모서리의 가로로 긴 사각 뿔테, 굵은 테(외곽선과 같은 색·굵기)",
        }
    return m


def analyze_master():
    m = M.manifest()
    rgb = I.load_rgb(M.png_path())
    fg, bg, d = I.foreground_mask(rgb)
    om = I.outline_mask(rgb) & fg
    fill = fg & ~cv2.dilate(om.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    lw = I.line_width_stats(om)
    pal = I.palette_kmeans(rgb, fill, k=10)
    rig = S.load_rig() or {}
    layout = S.load_layout(m["sha256"]) or {}
    chars = {}
    for cid, r in rig.items():
        if cid.startswith("_"):
            continue
        a = L.get(r["asset"])
        chars[cid] = _char_metrics(a, r)
    # 선 굵기: 큰 그림(메인)과 작은 그림(장면)에서 따로
    widths = {}
    for a in L.load()["assets"].values():
        if a["source"] == "master" and a["category"] == "pose" and a["analysis"].get("lineWidth"):
            widths[a["id"]] = round(a["analysis"]["lineWidth"]["median"] / a["upscale"], 2)
    # 색 역할 이름 (실측 영역 기반)
    def med(x0, y0, x1, y1):
        return I.hex_of(np.median(rgb[y0:y1, x0:x1].reshape(-1, 3), axis=0))
    roles = {
        "paper": I.hex_of(bg),
        "outline": I.hex_of(np.median(rgb[om], axis=0)),
    }
    if chars:
        roles.update({
            "husbandFur": chars["husband"]["furColor"], "husbandMuzzle": chars["husband"]["muzzleColor"],
            "wifeFur": chars["wife"]["furColor"], "wifeMuzzle": chars["wife"]["muzzleColor"],
            "lens": chars["husband"]["glasses"]["lensColor"],
            "ribbonPink": med(822, 112, 842, 140), "blush": _blush_color(rgb),
            "heartFill": med(1168, 82, 1180, 96), "heartLine": _dark_red(rgb),
            "shadow": med(520, 505, 580, 515), "bagBlue": med(1160, 950, 1172, 965),
            "hatYellow": med(1245, 850, 1275, 862), "mugWhite": med(970, 730, 990, 750),
            "laptopGray": med(540, 950, 560, 975), "blanketBlue": _blanket_blue(rgb),
            "labelBlue": med(140, 300, 150, 340), "labelPink": med(1225, 300, 1232, 340),
        })
    analysis = {
        "master": {"sha256": m["sha256"], "size": [m["width"], m["height"]], "file": m["file"]},
        "analyzedAt": P.now_iso(),
        "paperColor": I.hex_of(bg),
        "palette": pal, "colorRoles": roles,
        "outline": {
            "color": roles["outline"],
            "widthPx": {"median": round(lw["median"], 2), "p10": round(lw["p10"], 2), "p90": round(lw["p90"], 2)},
            "widthCV": round(lw["cv"], 3),
            "perAssetWidthPx": widths,
            "note": "메인 캐릭터는 약 8~9px(캐릭터 키의 약 2%), 작은 장면은 약 5~6px. 끝이 둥글고, 필압 변화는 작으며 굵은 사인펜/색연필 느낌. 외곽선이 완전히 닫히지 않는 곳(귀·털 삐침)이 있다.",
        },
        "coloring": {
            "texture": round(I.texture_level(rgb, fill), 3),
            "saturation": I.saturation_stats(rgb, fill),
            "shading": "명암 없음(평면 채색). 주둥이만 한 단계 진한 색의 타원. 바닥에 옅은 회베이지 타원 그림자.",
            "paperGapRatio": round(float(((d < 6) & fg).sum()) / float(fg.sum()), 4),
            "note": "채색 밀도는 고르고 입자는 아주 약함(저해상도 원본). 채도 낮은 따뜻한 파스텔.",
        },
        "characters": chars,
        "faces": {
            "eyes": "짧은 가로 대시(ㅡ) 기본. 놀람=작은 점 눈, 장난=흰자 있는 타원 눈+옆으로 쏠린 눈동자.",
            "noseMouth": "Y자 코 + 세로 인중선 + ㅅ자 입. 놀람=붉은 타원 입, 메롱=ω 입+분홍 혀.",
            "asymmetry": {k: v["eyeHeightDiffRel"] for k, v in chars.items()},
            "note": "45도 오른쪽을 바라보는 구도라 두 눈 높이·길이가 다름(비대칭은 시점에서 온 것).",
        },
        "limbs": "팔은 몸 위의 짧은 곡선(U, つ, c) 또는 외곽선이 있는 짧은 뭉툭한 팔. 다리는 실루엣 아래 두 개의 둥근 돌기. 손가락 없음.",
        "limitations": [
            "마스터가 1536×1024 한 장이라 작은 장면의 해상도가 낮다(확대 시 다소 부드러움).",
            "정면·측면·후면 시점은 마스터에 없다.",
            "필압·색연필 방향 등은 한 장으로 추정한 값이며 사용자 그림이 더 등록되면 보정이 필요하다.",
        ],
    }
    P.write_json(ANALYSIS_JSON, analysis)
    return analysis


def _blush_color(rgb):
    reg = rgb[240:275, 858:925].reshape(-1, 3)
    lab = I.to_lab(reg.reshape(-1, 1, 3)).reshape(-1, 3)
    sel = lab[:, 1] > np.percentile(lab[:, 1], 88)
    return I.hex_of(np.median(reg[sel], axis=0))


def _dark_red(rgb):
    reg = rgb[56:140, 1144:1230].reshape(-1, 3)
    lab = I.to_lab(reg.reshape(-1, 1, 3)).reshape(-1, 3)
    sel = (lab[:, 1] > 18) & (lab[:, 0] < 55)
    return I.hex_of(np.median(reg[sel], axis=0)) if sel.sum() > 10 else "#8a3a33"


def _blanket_blue(rgb):
    reg = rgb[935:1000, 80:390].reshape(-1, 3)
    lab = I.to_lab(reg.reshape(-1, 1, 3)).reshape(-1, 3)
    sel = lab[:, 2] < np.percentile(lab[:, 2], 12)
    return I.hex_of(np.median(reg[sel], axis=0))


def build_style_profile(force=False):
    """Style DNA 초안. 이미 사용자가 편집한 파일이 있으면 덮어쓰지 않는다(force 제외)."""
    if STYLE_JSON.exists() and not force:
        return P.read_json(STYLE_JSON)
    a = P.read_json(ANALYSIS_JSON) or analyze_master()
    roles = a["colorRoles"]
    ch = a["characters"]
    ref_h = ch["husband"]["heightPx"] / 3 if ch else 470
    prof = {
        "version": 1, "status": "draft",
        "note": "마스터 레퍼런스 1장에서 실측한 Style DNA 초안입니다. 모든 값은 '그림체 설정'에서 직접 고칠 수 있고, 변경 이력은 backups/에 남습니다.",
        "basedOnMaster": a["master"]["sha256"],
        "proportions": {
            "headBodyRatio": {k: v["headBodyRatio"] for k, v in ch.items()},
            "silhouetteAspect": {k: v["silhouetteAspect"] for k, v in ch.items()},
            "description": "약 2등신. 머리와 몸이 한 덩어리인 둥근 조약돌형 실루엣, 짧은 돌기형 다리.",
        },
        "palette": {
            "paper": roles["paper"], "outline": roles["outline"],
            "roles": roles,
            "extra": {"white": "#fbf5ea", "sofa": "#e8c9a0", "sofaShade": "#d9b488", "wood": "#d7a878",
                      "leaf": "#a9c08a", "sky": "#cfe0ea", "night": "#b9c3dc", "cream": "#f6e6c8",
                      "tearBlue": "#a8cfe8", "angerRed": "#d9665a", "gray": "#bdb6ae"},
            "rule": "제한된 따뜻한 파스텔. 채도 낮게. 새 색은 팔레트에서 고르거나 팔레트 색을 밝게/옅게 해서 만든다.",
        },
        "line": {
            "color": roles["outline"],
            "widthRelToCharHeight": round(a["outline"]["widthPx"]["median"] / ref_h, 4),
            "widthRangePx_at1080": [9, 14],
            "pressureVariation": 0.18, "irregularity": 0.35, "tremor": 0.25,
            "gapChance": 0.06, "overshoot": 0.5, "taper": 0.25, "roundCaps": True,
            "pencilGrain": 0.22,
            "measured": {"widthCV": a["outline"]["widthCV"]},
        },
        "coloring": {
            "crayonDensity": 0.9, "crayonGrain": 0.28, "strokeDirectionDeg": -32, "directionJitterDeg": 14,
            "paperGap": 0.05, "edgeMiss": 0.25, "flat": True, "shading": False,
            "saturationScale": 1.0, "measuredTexture": a["coloring"]["texture"],
        },
        "paper": {"color": roles["paper"], "textureStrength": 0.12},
        "expression": {
            "style": "선과 점으로만. 눈=짧은 대시, 코입=Y+인중선+ㅅ. 감정은 볼터치·땀·감정선 같은 기호로 보조.",
            "blushColor": roles.get("blush", "#f29b8f"), "maxDetail": "low",
        },
        "background": {"complexity": 0.15, "rule": "배경은 종이색 그대로 두고 바닥선·가구 1~3개만. 원근·명암 없음."},
        "bubble": {"shape": "round", "fill": "#fffdf8", "lineScale": 0.75, "tail": "short-curved",
                   "padding": 0.18, "note": "레퍼런스에 말풍선이 없어 기본값으로 둔 항목(사용자 확인 필요)."},
        "handwriting": {"font": "Gaegu", "sizeJitter": 0.05, "baselineJitter": 0.04, "rotationJitterDeg": 2.0,
                        "spacingJitter": 0.04, "color": roles["outline"],
                        "note": "이름표 글씨(남편/아내)는 손글씨 샘플 2개뿐이라 필체 재현은 하지 않음. OFL 손글씨 폰트 + 글자별 미세 흔들림."},
        "props": {"style": "굵은 외곽선 + 평면 채색, 세부 묘사 최소(무늬 1개 이하).", "lineScale": 0.8},
        "variation": {"default": 30, "protect": ["eyes", "glasses", "headRatio", "muzzle", "ribbon"]},
        "animation": {"seedPolicy": "per-object-fixed", "boil": False},
        "history": [{"at": P.now_iso(), "by": "auto", "what": "마스터 분석으로 초안 생성"}],
    }
    P.write_json(STYLE_JSON, prof)
    return prof


def build_character_profiles(force=False):
    """캐릭터별 고유 ID·디자인 프로필(Identity Lock)."""
    a = P.read_json(ANALYSIS_JSON)
    rig = S.load_rig() or {}
    layout = S.load_layout(a["master"]["sha256"]) or {"characters": {}}
    out = {}
    for cid, mets in a["characters"].items():
        fp = P.CHAR_DIR / f"{cid}.json"
        if fp.exists() and not force:
            out[cid] = P.read_json(fp)
            continue
        info = layout["characters"].get(cid, {})
        locked = {
            "silhouetteAspect": {"value": mets["silhouetteAspect"], "tol": 0.10, "label": "몸 전체 가로세로 비율(머리·몸통 형태)"},
            "headBodyRatio": {"value": mets["headBodyRatio"], "tol": 0.10, "label": "머리 비율"},
            "eyeSpacingRel": {"value": mets["eyeSpacingRel"], "tol": 0.10, "label": "눈 간격"},
            "eyeYRel": {"value": mets["eyeYRel"], "tol": 0.10, "label": "눈 높이"},
            "eyeLenRel": {"value": mets["eyeLenRel"], "tol": 0.20, "label": "눈 크기(길이)"},
            "muzzleWidthRel": {"value": mets["muzzleWidthRel"], "tol": 0.12, "label": "주둥이 크기"},
            "noseMouthHeightRel": {"value": mets["noseMouthHeightRel"], "tol": 0.15, "label": "코·입 세로 길이"},
            "lineWidthRel": {"value": mets["lineWidthRel"], "tol": 0.30, "label": "외곽선 굵기(키 대비)"},
            "armThickRel": {"value": mets["armThickRel"], "tol": 0.30, "label": "팔 선 굵기"},
            "furColor": {"value": mets["furColor"], "tolDeltaE": 9, "label": "털 색"},
            "muzzleColor": {"value": mets["muzzleColor"], "tolDeltaE": 9, "label": "주둥이 색"},
            "outlineColor": {"value": mets["outlineColor"], "tolDeltaE": 12, "label": "외곽선 색"},
            "texture": {"value": mets["texture"], "tol": 1.5, "label": "채색 질감(색연필 입자)"},
        }
        if "glasses" in mets:
            locked["glassesLensAspect"] = {"value": mets["glasses"]["lensAspect"][0], "tol": 0.15, "label": "안경알 가로세로 비율"}
            locked["glassesLensWidthRel"] = {"value": mets["glasses"]["lensWidthRel"][0], "tol": 0.15, "label": "안경 크기"}
        prof = {
            "id": cid, "uid": f"char-{cid}-{a['master']['sha256'][:8]}",
            "name": info.get("name", cid), "nickname": info.get("nickname", ""),
            "traits": info.get("traits", []),
            "baseAsset": rig[cid]["asset"], "nativeView": "r45",
            "identity": {
                "policy": "표정·행동은 자유롭게 바꾸되 아래 항목은 허용 오차 안에서만 변한다. 값은 마스터 실측이며 사용자 승인 없이 바뀌지 않는다.",
                "locked": locked,
                "fixedParts": (["안경(형태·위치 고정)"] if cid == "husband" else ["리본(머리 왼쪽 위, 고정)", "볼터치(기본)"])
                              + ["Y자 코와 인중선(원본 픽셀 유지)", "귀 위치(원본 픽셀 유지)", "실루엣(원본 픽셀 유지)"],
                "asymmetricParts": ([] if cid == "husband" else ["ribbon"]),
                "flipNote": "좌우 반전은 '자동 추정 시점'으로 표시된다." + (" 리본이 반대쪽으로 가므로 확인 필요." if cid == "wife" else ""),
            },
            "measured": mets,
            "rig": rig[cid],
            "views": {"r45": "master", "l45": "auto_flip", "front": "missing", "left": "missing",
                      "right": "missing", "back": "auto_estimate", "top": "missing"},
            "createdAt": P.now_iso(),
        }
        P.write_json(fp, prof)
        out[cid] = prof
    return out
