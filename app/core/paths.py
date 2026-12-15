"""경로 정의. 모든 사용자 데이터는 data/ 아래 로컬에만 저장된다."""
import os, json, time, hashlib, shutil, stat
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = Path(os.environ.get("COUPLETOON_DATA", ROOT / "data"))
WEB = ROOT / "web"

MASTER_DIR = DATA / "master"            # 마스터 레퍼런스 (원본 보존, 읽기 전용)
STYLE_DIR = DATA / "style"              # Style DNA
CHAR_DIR = DATA / "characters"          # 캐릭터 정체성 프로필
ASSET_DIR = DATA / "assets"             # 에셋 라이브러리
ASSET_ORIG = ASSET_DIR / "original"     # 원본 (수정 금지)
ASSET_PROC = ASSET_DIR / "processed"    # 가공본 (배경 제거, 정규화 등)
ASSET_VER = ASSET_DIR / "versions"      # 이전 버전
LIBRARY_JSON = ASSET_DIR / "library.json"
PROJECT_DIR = DATA / "projects"
HABIT_DIR = DATA / "habits"             # 사용자 수정 기록
HANDWRITING_DIR = DATA / "handwriting"  # 사용자 손글씨 이미지
AUDIO_DIR = DATA / "audio"
EXPORT_DIR = DATA / "exports"
BACKUP_DIR = DATA / "backups"
CACHE_DIR = DATA / "cache"
TRASH_DIR = DATA / "trash"

ALL_DIRS = [MASTER_DIR, STYLE_DIR, CHAR_DIR, ASSET_ORIG, ASSET_PROC, ASSET_VER, PROJECT_DIR,
            HABIT_DIR, HANDWRITING_DIR, AUDIO_DIR, EXPORT_DIR, BACKUP_DIR, CACHE_DIR, TRASH_DIR]


def ensure_dirs():
    for d in ALL_DIRS:
        d.mkdir(parents=True, exist_ok=True)


def read_json(p, default=None):
    p = Path(p)
    if not p.exists():
        return default
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def write_json(p, obj):
    """원자적 저장(임시 파일 → 교체). 저장 중 종료돼도 기존 파일이 깨지지 않는다."""
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
    os.replace(tmp, p)


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def now_iso():
    return time.strftime("%Y-%m-%dT%H:%M:%S")


def stamp():
    return time.strftime("%Y%m%d-%H%M%S")


def make_readonly(p):
    try:
        os.chmod(p, stat.S_IREAD | stat.S_IRGRP | stat.S_IROTH)
    except OSError:
        pass


def backup_file(p, tag=""):
    """파일을 backups/에 시각 도장과 함께 복사한다."""
    p = Path(p)
    if not p.exists():
        return None
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    dst = BACKUP_DIR / f"{p.stem}{('-' + tag) if tag else ''}-{stamp()}{p.suffix}"
    n = 1
    while dst.exists():
        dst = BACKUP_DIR / f"{p.stem}{('-' + tag) if tag else ''}-{stamp()}-{n}{p.suffix}"
        n += 1
    shutil.copy2(p, dst)
    return dst


def file_title(s):
    """내보내는 파일 이름용: 못 쓰는 글자를 _ 로 바꾸고 연속된 _ 는 하나로 줄인다."""
    import re
    return re.sub(r"_+", "_", safe_name(s)).strip("_") or "x"


def safe_name(s):
    return "".join(c if (c.isalnum() or c in "-_") else "_" for c in str(s))[:80] or "x"
