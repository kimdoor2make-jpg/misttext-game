"""공용 이미지 처리: 배경 판별, 전경 마스크, 알파 매트, 업스케일, 색/선 분석."""
import cv2
import numpy as np
from PIL import Image


def load_rgb(path):
    return np.array(Image.open(path).convert("RGB"))


def load_rgba(path):
    return np.array(Image.open(path).convert("RGBA"))


def save_png(arr, path):
    Image.fromarray(arr).save(path, optimize=True)


def to_lab(rgb):
    """float Lab (L 0..100, a/b 대략 -128..127)."""
    return cv2.cvtColor(rgb.astype(np.float32) / 255.0, cv2.COLOR_RGB2LAB)


def lab_of(color):
    return to_lab(np.array([[color]], dtype=np.uint8))[0, 0]


def hex_of(c):
    return "#%02x%02x%02x" % tuple(int(round(float(v))) for v in c[:3])


def rgb_of_hex(h):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def estimate_bg(rgb):
    """테두리 픽셀의 중앙값을 배경(종이)색으로 추정."""
    b = 12
    edge = np.concatenate([rgb[:b].reshape(-1, 3), rgb[-b:].reshape(-1, 3),
                           rgb[:, :b].reshape(-1, 3), rgb[:, -b:].reshape(-1, 3)])
    return np.median(edge, axis=0)


def foreground_mask(rgb, bg=None, include_shadow=False):
    """배경에서 외곽선으로 닫힌 영역을 전경으로 판정한다.

    - 배경색과 가까운 픽셀, 그리고 (include_shadow=False 일 때) 채도가 낮은 밝은 회색조
      바닥 그림자를 '배경류'로 본다.
    - 이미지 테두리에서 배경류 픽셀을 따라 flood fill → 닿지 않은 곳이 전경.
      (안경알처럼 밝지만 외곽선 안에 갇힌 영역은 전경으로 남는다.)
    """
    if bg is None:
        bg = estimate_bg(rgb)
    lab = to_lab(rgb)
    bgl = lab_of(bg)
    d = np.linalg.norm(lab - bgl, axis=2)
    chroma_diff = np.linalg.norm(lab[..., 1:] - bgl[1:], axis=2)
    bg_like = d < 6.0
    if not include_shadow:
        # 바닥 그림자: 배경보다 조금 어둡고 색조는 배경과 거의 같은 저채도 회베이지
        shadow = (lab[..., 0] > bgl[0] - 15) & (chroma_diff < 8.5) & (d < 17)
        bg_like |= shadow
    h, w = bg_like.shape
    ff = np.zeros((h + 2, w + 2), np.uint8)
    canvas = (bg_like * 255).astype(np.uint8)
    reached = np.zeros((h, w), np.uint8)
    # 테두리의 모든 배경류 픽셀에서 시작
    seeds = [(x, 0) for x in range(0, w, 4)] + [(x, h - 1) for x in range(0, w, 4)] + \
            [(0, y) for y in range(0, h, 4)] + [(w - 1, y) for y in range(0, h, 4)]
    work = canvas.copy()
    for (x, y) in seeds:
        if work[y, x] == 255:
            cv2.floodFill(work, ff, (x, y), 128, flags=4)
    reached = work == 128
    fg = ~reached
    # 1px 잡음 제거
    fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
    return fg, bg, d


def extend_edge_colors(rgb, mask, iters=6):
    """마스크 밖 픽셀에 가장 가까운 전경색을 번지게 한다(업스케일 시 밝은 테두리 방지)."""
    out = rgb.copy()
    m = mask.astype(np.uint8)
    k = np.ones((3, 3), np.uint8)
    for _ in range(iters):
        dil = cv2.dilate(m, k)
        ring = (dil == 1) & (m == 0)
        if not ring.any():
            break
        # 주변 전경 픽셀의 평균색
        acc = np.zeros(rgb.shape, np.float32)
        cnt = np.zeros(m.shape, np.float32)
        src = out.astype(np.float32) * m[..., None]
        acc = cv2.blur(src, (3, 3)) * 9
        cnt = cv2.blur(m.astype(np.float32), (3, 3)) * 9
        val = acc / np.maximum(cnt[..., None], 1e-6)
        out[ring] = np.clip(val[ring], 0, 255).astype(np.uint8)
        m = dil
    return out


def cutout(rgb, mask, upscale=1.0, sharpen=0.0):
    """마스크로 투명 PNG(RGBA)를 만든다. 형태·색은 그대로 두고 확대만 한다."""
    ext = extend_edge_colors(rgb, mask)
    a = mask.astype(np.float32)
    if upscale != 1.0:
        h, w = mask.shape
        nw, nh = int(round(w * upscale)), int(round(h * upscale))
        ext = cv2.resize(ext, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
        a = cv2.resize(a, (nw, nh), interpolation=cv2.INTER_CUBIC)
        # 확대된 마스크 경계를 또렷하게(형태는 유지)
        a = np.clip((a - 0.32) / 0.36, 0, 1)
        a = a * a * (3 - 2 * a)
        if sharpen > 0:
            blur = cv2.GaussianBlur(ext, (0, 0), upscale * 0.9)
            ext = cv2.addWeighted(ext, 1 + sharpen, blur, -sharpen, 0)
    else:
        a = cv2.GaussianBlur(a, (0, 0), 0.6)
    rgba = np.dstack([ext, np.clip(a * 255, 0, 255).astype(np.uint8)])
    return rgba


def trim_alpha(rgba, pad=2):
    a = rgba[..., 3] > 8
    if not a.any():
        return rgba, (0, 0, rgba.shape[1], rgba.shape[0])
    ys, xs = np.where(a)
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, rgba.shape[1])
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, rgba.shape[0])
    return rgba[y0:y1, x0:x1], (int(x0), int(y0), int(x1), int(y1))


# ---------- 분석 ----------

def outline_mask(rgb, alpha=None, l_thresh=38.0):
    lab = to_lab(rgb)
    m = lab[..., 0] < l_thresh
    if alpha is not None:
        m &= alpha > 128
    return m


def line_width_stats(mask):
    """외곽선 마스크의 굵기 통계(px). 거리변환의 능선(local maximum) 값 × 2."""
    m = mask.astype(np.uint8)
    if m.sum() < 30:
        return None
    dt = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    dil = cv2.dilate(dt, np.ones((3, 3), np.uint8))
    ridge = (dt >= dil - 1e-4) & (dt > 0.9)
    v = dt[ridge] * 2.0
    if v.size < 10:
        return None
    return {"median": float(np.median(v)), "p10": float(np.percentile(v, 10)),
            "p90": float(np.percentile(v, 90)), "mean": float(v.mean()),
            "cv": float(v.std() / max(v.mean(), 1e-6))}


def palette_kmeans(rgb, mask, k=8, seed=7):
    """마스크 영역의 대표 색 k개 (비율 내림차순)."""
    px = rgb[mask]
    if len(px) < k * 5:
        return []
    rng = np.random.default_rng(seed)
    if len(px) > 60000:
        px = px[rng.choice(len(px), 60000, replace=False)]
    lab = to_lab(px.reshape(-1, 1, 3)).reshape(-1, 3).astype(np.float32)
    cv2.setRNGSeed(seed)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.3)
    _, labels, centers = cv2.kmeans(lab, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    labels = labels.ravel()
    out = []
    for i in range(k):
        sel = labels == i
        if sel.sum() == 0:
            continue
        c = np.median(px[sel], axis=0)
        out.append({"hex": hex_of(c), "rgb": [int(v) for v in c], "ratio": float(sel.mean()),
                    "lab": [float(v) for v in centers[i]]})
    out.sort(key=lambda e: -e["ratio"])
    return out


def texture_level(rgb, fill_mask):
    """채색 영역의 미세 질감(고주파 밝기 표준편차). 값이 클수록 색연필 입자가 강하다."""
    if fill_mask.sum() < 200:
        return 0.0
    L = to_lab(rgb)[..., 0]
    hp = L - cv2.GaussianBlur(L, (0, 0), 2.0)
    er = cv2.erode(fill_mask.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    if er.sum() < 100:
        er = fill_mask
    return float(hp[er].std())


def saturation_stats(rgb, mask):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    s = hsv[..., 1][mask] / 255.0
    v = hsv[..., 2][mask] / 255.0
    if s.size == 0:
        return {"s_mean": 0, "s_p90": 0, "v_mean": 0}
    return {"s_mean": float(s.mean()), "s_p90": float(np.percentile(s, 90)), "v_mean": float(v.mean())}


def dhash(rgba, size=12):
    """지각 해시(중복 에셋 검사용)."""
    if rgba.shape[2] == 4:
        a = rgba[..., 3:4].astype(np.float32) / 255
        g = (rgba[..., :3].astype(np.float32) * a + 255 * (1 - a)).mean(axis=2)
    else:
        g = rgba.mean(axis=2)
    g = cv2.resize(g, (size + 1, size), interpolation=cv2.INTER_AREA)
    bits = (g[:, 1:] > g[:, :-1]).ravel()
    return "".join("1" if b else "0" for b in bits)


def hamming(a, b):
    return sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
