"""래스터 손그림 보정(비파괴) + Variation(다시 그린 듯한 미세 차이).

- 입력 RGBA는 바꾸지 않고 새 배열을 돌려준다. 결과는 cache/ 에만 저장된다.
- 모든 난수는 seed로 고정 → 같은 에셋·같은 seed면 항상 같은 그림(영상 프레임 깜빡임 없음).
- 이미 손그림 질감이 충분한 에셋(마스터 추출본 등)은 auto 모드에서 보정량을 자동으로 줄인다.
"""
import hashlib
import json
import cv2
import numpy as np
from . import paths as P, imaging as I

DEFAULTS = {
    "strength": 0.6,      # 전체 강도 0..1
    "lineWobble": 0.5,    # 선 위치의 느린 흔들림
    "edgeRough": 0.4,     # 선 가장자리의 거칠기(연필 입자)
    "pencilGrain": 0.5,   # 선 안쪽의 입자(진하기 불균일)
    "crayonGrain": 0.5,   # 채색면 색연필 결
    "paperGap": 0.3,      # 채색 누락(종이 여백)
    "edgeMiss": 0.3,      # 외곽선 근처 덜 칠해진 부분
    "desaturate": 0.15,   # 채도 낮춤
    "directionDeg": -32,  # 색연필 방향
    "auto": True,         # 이미 손그림이면 보정 최소화
}


def _smooth_noise(shape, sigma, rng):
    n = rng.standard_normal(shape).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma)
    return n / (n.std() + 1e-6)


def _dir_noise(shape, angle_deg, length, rng, fine=1.0):
    """한 방향으로 길게 늘어난 결(색연필 스트로크) 노이즈."""
    n = rng.standard_normal(shape).astype(np.float32)
    k = int(max(length, 3)) | 1
    kern = np.zeros((k, k), np.float32)
    kern[k // 2, :] = 1.0
    Mx = cv2.getRotationMatrix2D((k / 2 - 0.5, k / 2 - 0.5), angle_deg, 1.0)
    kern = cv2.warpAffine(kern, Mx, (k, k))
    kern /= kern.sum() + 1e-6
    n = cv2.filter2D(n, -1, kern)
    n = cv2.GaussianBlur(n, (0, 0), fine)
    return n / (n.std() + 1e-6)


def handdrawn_score(rgba):
    """0(매끈한 디지털)~1(이미 손그림). 선 굵기 불규칙성과 채색 질감으로 추정."""
    rgb, a = rgba[..., :3], rgba[..., 3]
    om = I.outline_mask(rgb, a)
    lw = I.line_width_stats(om)
    op = a > 128
    fill = op & ~cv2.dilate(om.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    tex = I.texture_level(rgb, fill)
    cv_ = lw["cv"] if lw else 0.0
    s = 0.55 * min(cv_ / 0.14, 1.0) + 0.45 * min(tex / 0.30, 1.0)
    return float(np.clip(s, 0, 1)), {"lineWidthCV": round(cv_, 3), "texture": round(tex, 3)}


def apply(rgba, params=None, seed=1, paper="#fdf6ed"):
    p = dict(DEFAULTS)
    p.update(params or {})
    rng = np.random.default_rng(int(seed) & 0x7FFFFFFF)
    h, w = rgba.shape[:2]
    S = float(p["strength"])
    info = {}
    if p.get("auto"):
        score, det = handdrawn_score(rgba)
        S *= float(np.clip(1.0 - score, 0.08, 1.0))   # 이미 손그림이면 최소화
        info = {"handdrawnScore": round(score, 3), **det, "effectiveStrength": round(S, 3)}
    unit = max(h, w) / 1000.0
    out = rgba.astype(np.float32)
    # 1) 선 위치의 느린 흔들림 (형태를 바꾸지 않는 1~2px 수준)
    amp = 2.2 * p["lineWobble"] * S * unit
    if amp > 0.05:
        dx = _smooth_noise((h, w), 28 * unit, rng) * amp
        dy = _smooth_noise((h, w), 28 * unit, rng) * amp
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        out = cv2.remap(out, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    rgb = np.clip(out[..., :3], 0, 255)
    a = np.clip(out[..., 3], 0, 255) / 255.0
    lab = I.to_lab(rgb.astype(np.uint8))
    line = (lab[..., 0] < 40) & (a > 0.5)
    linef = cv2.GaussianBlur(line.astype(np.float32), (0, 0), 0.8)
    fillm = (a > 0.5) & ~cv2.dilate(line.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    pap = np.array(I.rgb_of_hex(paper), np.float32)
    # 2) 채색면: 색연필 결 + 종이 여백
    cg = p["crayonGrain"] * S
    if cg > 0.01:
        d1 = _dir_noise((h, w), p["directionDeg"], 26 * unit, rng, 0.7 * unit)
        d2 = _dir_noise((h, w), p["directionDeg"] + rng.uniform(-18, 18), 40 * unit, rng, 1.1 * unit)
        fine = rng.standard_normal((h, w)).astype(np.float32)
        tex = 0.6 * d1 + 0.3 * d2 + 0.25 * cv2.GaussianBlur(fine, (0, 0), 0.6 * unit + 0.3)
        f = fillm.astype(np.float32)[..., None]
        rgb = rgb + (tex[..., None] * 9.0 * cg) * f
        gap = p["paperGap"] * S
        if gap > 0.01:
            thr = np.percentile(tex, 100 - 9 * gap)
            g = np.clip((tex - thr) / 0.5, 0, 1)[..., None] * f * (0.55 * min(gap * 2, 1))
            rgb = rgb * (1 - g) + pap * g
        em = p["edgeMiss"] * S
        if em > 0.01:   # 외곽선 바로 안쪽에 덜 칠해진 얇은 띠(불규칙)
            near = cv2.dilate(line.astype(np.uint8), np.ones((int(9 * unit) | 1,) * 2, np.uint8)).astype(bool) & fillm
            pat = _smooth_noise((h, w), 10 * unit, rng) > 0.75
            g = (near & pat).astype(np.float32)
            g = cv2.GaussianBlur(g, (0, 0), 1.2 * unit)[..., None] * 0.5 * em
            rgb = rgb * (1 - g) + pap * g
    # 3) 선: 연필 입자(진하기 불균일) + 가장자리 거칠기
    pg = p["pencilGrain"] * S
    if pg > 0.01:
        gr = rng.standard_normal((h, w)).astype(np.float32)
        gr = cv2.GaussianBlur(gr, (0, 0), 0.5 * unit + 0.35)
        gr = np.clip(gr / (gr.std() + 1e-6), -2, 2)
        soft = _smooth_noise((h, w), 6 * unit, rng)
        lift = np.clip(0.5 * gr + 0.5 * soft, 0, 2)[..., None] * linef[..., None] * 26 * pg
        rgb = rgb + lift
    er = p["edgeRough"] * S
    if er > 0.01:
        n = rng.standard_normal((h, w)).astype(np.float32)
        n = cv2.GaussianBlur(n, (0, 0), 0.9 * unit + 0.3)
        n /= n.std() + 1e-6
        edge = cv2.GaussianBlur(a, (0, 0), 1.0 * unit + 0.3)
        band = np.clip(1 - np.abs(edge - 0.5) * 2.4, 0, 1)
        a = np.clip(a + n * band * 0.55 * er, 0, 1)
    # 4) 채도 살짝 낮춤
    ds = p["desaturate"] * S
    if ds > 0.01:
        gray = rgb.mean(axis=2, keepdims=True)
        rgb = rgb * (1 - ds * 0.6) + gray * (ds * 0.6)
    res = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    return res, info


def variation(rgba, strength, seed, protect=None):
    """같은 캐릭터를 다시 그린 듯한 제한적 변화(0~100).
    protect: [(cx, cy, rx, ry), ...] 보호 영역(눈·안경·주둥이·리본) — 이 주변은 변형량을 0으로 만든다."""
    s = float(np.clip(strength, 0, 100)) / 100.0
    if s <= 0:
        return rgba.copy()
    rng = np.random.default_rng(int(seed) & 0x7FFFFFFF)
    h, w = rgba.shape[:2]
    unit = max(h, w) / 1000.0
    wmap = np.ones((h, w), np.float32)
    if protect:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        for (cx, cy, rx, ry) in protect:
            dd = ((xx - cx) / (rx * 1.25)) ** 2 + ((yy - cy) / (ry * 1.25)) ** 2
            wmap = np.minimum(wmap, np.clip((dd - 0.6) / 0.9, 0, 1))
        wmap = cv2.GaussianBlur(wmap, (0, 0), 14 * unit)
    amp = 7.0 * s * unit          # 최대 약 0.7%(1000px 기준 7px): 외곽선 위치·곡선 형태의 작은 차이
    dx = _smooth_noise((h, w), 70 * unit, rng) * amp * wmap
    dy = _smooth_noise((h, w), 70 * unit, rng) * amp * wmap
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    out = cv2.remap(rgba, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    # 채색 밀도·방향의 작은 차이
    out, _ = apply(out, {"strength": 0.55 * s, "lineWobble": 0.0, "edgeRough": 0.25, "pencilGrain": 0.5,
                         "crayonGrain": 0.6, "paperGap": 0.25, "edgeMiss": 0.3, "desaturate": 0.0,
                         "directionDeg": -32 + float(rng.uniform(-25, 25)), "auto": False}, seed=seed + 17)
    return out


def cache_key(*parts):
    return hashlib.sha1(json.dumps(parts, sort_keys=True, default=str).encode()).hexdigest()[:20]


def cached(kind, key_parts, fn):
    """결과 PNG를 cache/에 저장하고 경로를 돌려준다."""
    key = cache_key(kind, *key_parts)
    out = P.CACHE_DIR / f"{kind}-{key}.png"
    if not out.exists():
        P.CACHE_DIR.mkdir(parents=True, exist_ok=True)
        I.save_png(fn(), out)
    return out
