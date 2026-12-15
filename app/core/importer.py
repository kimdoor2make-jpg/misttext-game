"""Image Import Studio: 외부 이미지를 에셋으로 등록(비파괴).

원본 바이트는 assets/original/에 그대로 두고, 배경 제거·여백 제거·크기 정규화는
가공본(assets/processed/)에서만 수행한다. 처리 옵션을 기록해 두어 언제든 원본에서 다시 가공할 수 있다.
선·질감에는 손대지 않는다(필터 없음, 확대/축소는 Lanczos)."""
import io
import shutil
import cv2
import numpy as np
from PIL import Image
from . import paths as P, imaging as I, library as L, segment as S

DEFAULT_OPTS = {"removeBg": "auto", "removeShadow": True, "trim": True, "normalize": True,
                "targetHeight": 1300, "keepLargestOnly": False}


def process(raw_bytes, opts):
    """원본 바이트 → 가공 RGBA. 반환: (rgba, report)"""
    o = dict(DEFAULT_OPTS)
    o.update(opts or {})
    im = Image.open(io.BytesIO(raw_bytes))
    rgba = np.array(im.convert("RGBA"))
    rep = {"inputSize": [rgba.shape[1], rgba.shape[0]], "steps": []}
    has_alpha = (rgba[..., 3] < 250).mean() > 0.01
    rep["hadTransparency"] = bool(has_alpha)
    do_bg = (o["removeBg"] is True) or (o["removeBg"] == "auto" and not has_alpha)
    if do_bg:
        rgb = rgba[..., :3]
        fg, bg, _ = I.foreground_mask(rgb, include_shadow=not o["removeShadow"])
        if o["keepLargestOnly"]:
            n, lbl, st, _ = cv2.connectedComponentsWithStats(fg.astype(np.uint8), 8)
            if n > 1:
                fg = lbl == (1 + int(np.argmax(st[1:, 4])))
        else:   # 먼지 같은 아주 작은 조각만 제거
            n, lbl, st, _ = cv2.connectedComponentsWithStats(fg.astype(np.uint8), 8)
            keep = [i for i in range(1, n) if st[i, 4] >= max(25, 0.00004 * fg.size)]
            fg = np.isin(lbl, keep)
        rgba = I.cutout(rgb, fg, upscale=1.0)
        rep["steps"].append("배경 제거(테두리 색 기준 flood fill" + (", 바닥 그림자 제거" if o["removeShadow"] else "") + ")")
        rep["bgColor"] = I.hex_of(bg)
    if o["trim"]:
        rgba, box = I.trim_alpha(rgba, pad=4)
        rep["steps"].append(f"여백 제거 → {rgba.shape[1]}×{rgba.shape[0]}")
    if o["normalize"] and rgba.shape[0] > 0:
        th = int(o["targetHeight"])
        sc = th / rgba.shape[0]
        if abs(sc - 1) > 0.03:
            nw = max(1, int(round(rgba.shape[1] * sc)))
            # 알파 미리곱 후 리사이즈(가장자리 색 번짐 방지)
            f = rgba.astype(np.float32)
            f[..., :3] *= f[..., 3:4] / 255.0
            f = cv2.resize(f, (nw, th), interpolation=cv2.INTER_LANCZOS4 if sc > 1 else cv2.INTER_AREA)
            al = np.clip(f[..., 3:4], 1e-3, 255)
            f[..., :3] = np.clip(f[..., :3] / (al / 255.0), 0, 255)
            rgba = np.clip(f, 0, 255).astype(np.uint8)
            rep["steps"].append(f"크기 정규화 ×{sc:.2f} → 높이 {th}px")
        rep["scale"] = round(sc, 4)
    # 위치 정렬 정보: 불투명 영역의 중심 x와 발바닥(baseline)
    a = rgba[..., 3] > 128
    if a.any():
        ys, xs = np.where(a)
        rep["anchor"] = {"centerX": round(float(xs.mean()) / rgba.shape[1], 4),
                         "baselineY": round(float(ys.max() + 1) / rgba.shape[0], 4)}
    rep["outputSize"] = [rgba.shape[1], rgba.shape[0]]
    return rgba, rep


def find_duplicates(rgba, exclude=None, thresh=14):
    hsh = I.dhash(rgba)
    out = []
    for a in L.load()["assets"].values():
        if a["id"] == exclude or not a.get("dhash"):
            continue
        d = I.hamming(hsh, a["dhash"])
        if d <= thresh:
            out.append({"id": a["id"], "label": a["label"], "distance": d})
    out.sort(key=lambda e: e["distance"])
    return hsh, out


def import_image(raw_bytes, filename, meta=None, opts=None, svg_source=None):
    """새 에셋으로 등록(임시 상태). svg_source가 있으면 SVG 원문도 원본으로 보존."""
    meta = meta or {}
    rgba, rep = process(raw_bytes, opts)
    aid = L.unique_id(meta.get("id") or P.safe_name(filename.rsplit(".", 1)[0]))
    ext = (filename.rsplit(".", 1)[-1] if "." in filename else "png").lower()
    orel = f"original/{aid}.{ext}"
    (P.ASSET_DIR / orel).write_bytes(raw_bytes)
    files = {"original": orel, "processed": f"processed/{aid}.png"}
    if svg_source:
        (P.ASSET_DIR / f"original/{aid}.svg").write_text(svg_source, encoding="utf-8")
        files["svg"] = f"original/{aid}.svg"
    I.save_png(rgba, P.ASSET_DIR / files["processed"])
    hsh, dups = find_duplicates(rgba)
    asset = {
        "id": aid, "label": meta.get("label") or aid, "category": meta.get("category", "pose"),
        "chars": meta.get("chars", []), "pose": meta.get("pose", []), "expr": meta.get("expr", []),
        "view": meta.get("view", ""), "viewSource": "user" if meta.get("view") else "",
        "tags": meta.get("tags", []), "source": "import", "status": "provisional", "favorite": False,
        "flippable": meta.get("flippable", True), "fullBody": meta.get("fullBody", False),
        "files": files, "w": int(rgba.shape[1]), "h": int(rgba.shape[0]), "upscale": 1,
        "process": {"opts": {**DEFAULT_OPTS, **(opts or {})}, "report": rep},
        "dhash": hsh, "duplicates": dups, "analysis": S.analyze_asset(rgba), "versions": [],
        "note": meta.get("note", ""),
    }
    L.put(asset)
    return asset


def reprocess(aid, opts):
    """원본에서 다시 가공. 이전 가공본은 versions/에 보존."""
    a = L.get(aid)
    if not a or a["source"] != "import":
        raise ValueError("가져온 에셋만 다시 가공할 수 있습니다.")
    raw = (P.ASSET_DIR / a["files"]["original"]).read_bytes()
    rgba, rep = process(raw, opts)
    save_new_version(a, rgba, why="재가공")
    a["process"] = {"opts": {**DEFAULT_OPTS, **(opts or {})}, "report": rep}
    L.put(a)
    return a


def save_new_version(a, rgba, why=""):
    """가공본을 새 버전으로 교체(이전 버전 보존). 마스터 기준 에셋은 교체하지 않고 사본 에셋을 만든다."""
    cur = P.ASSET_DIR / a["files"]["processed"]
    vrel = f"versions/{a['id']}-{P.stamp()}.png"
    if cur.exists():
        shutil.copy2(cur, P.ASSET_DIR / vrel)
        a.setdefault("versions", []).append({"file": vrel, "at": P.now_iso(), "why": why})
    I.save_png(rgba, cur)
    a["w"], a["h"] = int(rgba.shape[1]), int(rgba.shape[0])
    a["dhash"] = I.dhash(rgba)
    a["analysis"] = S.analyze_asset(rgba)
    a["status"] = "provisional"
    return a
