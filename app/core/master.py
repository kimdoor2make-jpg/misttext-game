"""마스터 레퍼런스 등록·보존·무결성 확인.

원칙
- 원본 파일은 바이트 그대로 data/master/original/ 에 복사하고 읽기 전용으로 만든다.
- 이 모듈에는 마스터를 '수정'하는 함수가 없다. 교체는 register(replace=True)로만 가능하며
  이전 마스터는 versions/ 에 보존된다(사용자 승인 필요 — 서버가 confirm 플래그를 요구).
"""
import shutil
from pathlib import Path
from PIL import Image
from . import paths as P

MANIFEST = P.MASTER_DIR / "manifest.json"


def manifest():
    return P.read_json(MANIFEST)


def master_path():
    m = manifest()
    return (P.MASTER_DIR / "original" / m["file"]) if m else None


def png_path():
    """뷰어/분석용 무손실 PNG 사본(원본 픽셀 동일). 원본은 건드리지 않는다."""
    return P.MASTER_DIR / "master_view.png"


def register(src, replace=False, note=""):
    P.ensure_dirs()
    src = Path(src)
    cur = manifest()
    sha = P.sha256_file(src)
    if cur and cur["sha256"] == sha:
        return cur
    if cur and not replace:
        raise RuntimeError("이미 마스터 레퍼런스가 등록되어 있습니다. 교체하려면 사용자 승인이 필요합니다.")
    if cur:  # 이전 마스터 보존
        vdir = P.MASTER_DIR / "versions" / f"{cur['sha256'][:12]}-{P.stamp()}"
        vdir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(P.MASTER_DIR / "original" / cur["file"], vdir / cur["file"])
        shutil.copy2(MANIFEST, vdir / "manifest.json")
    odir = P.MASTER_DIR / "original"
    odir.mkdir(parents=True, exist_ok=True)
    name = f"master_{sha[:12]}{src.suffix.lower()}"
    dst = odir / name
    if not dst.exists():
        shutil.copyfile(src, dst)
    P.make_readonly(dst)
    im = Image.open(dst)
    m = {"file": name, "sha256": sha, "width": im.size[0], "height": im.size[1], "format": im.format,
         "registeredAt": P.now_iso(), "note": note, "sourceName": src.name,
         "policy": "원본은 수정하지 않는다. 모든 가공은 사본에서 수행한다."}
    im.convert("RGB").save(png_path())
    P.write_json(MANIFEST, m)
    return m


def verify():
    """원본이 등록 당시와 동일한지(sha256) 확인."""
    m = manifest()
    if not m:
        return {"registered": False}
    p = P.MASTER_DIR / "original" / m["file"]
    if not p.exists():
        return {"registered": True, "ok": False, "reason": "원본 파일이 없습니다"}
    sha = P.sha256_file(p)
    return {"registered": True, "ok": sha == m["sha256"], "sha256": sha, "expected": m["sha256"]}
