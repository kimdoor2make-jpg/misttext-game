"""에셋 라이브러리 (library.json). 원본(original)과 가공본(processed)을 분리 보관한다.

status:
  master      – 마스터 레퍼런스에서 형태 변경 없이 잘라낸 기준 에셋
  approved    – 사용자가 직접 승인한 에셋
  provisional – 자동 조합/자동 추정/가져오기 직후의 임시 에셋 (승인 대기)
  rejected    – 사용자가 반려한 에셋 (파일은 보존)
"""
import shutil
from . import paths as P

_cache = None


def load():
    global _cache
    if _cache is None:
        _cache = P.read_json(P.LIBRARY_JSON, {"version": 1, "assets": {}})
    return _cache


def save():
    P.write_json(P.LIBRARY_JSON, load())


def reload():
    global _cache
    _cache = None
    return load()


def get(aid):
    return load()["assets"].get(aid)


def put(asset):
    asset.setdefault("createdAt", P.now_iso())
    asset["updatedAt"] = P.now_iso()
    load()["assets"][asset["id"]] = asset
    save()
    return asset


def update(aid, patch):
    a = get(aid)
    if not a:
        raise KeyError(aid)
    protected = {"id", "files", "source", "masterBBox", "createdAt"}
    if a.get("source") == "master":
        # 마스터 기준 에셋은 즐겨찾기·태그·메모만 바꿀 수 있다(상태·이름·분석값 변경 금지).
        allowed = {"favorite", "tags", "note"}
        blocked = [k for k in patch if k not in allowed and k not in protected and patch[k] != a.get(k)]
        if blocked:
            raise PermissionError("마스터 기준 에셋은 변경할 수 없습니다: " + ", ".join(blocked))
    for k, v in patch.items():
        if k in protected:
            continue
        a[k] = v
    if patch.get("status") in ("approved", "rejected"):
        a["reviewedAt"] = P.now_iso()
        a["reviewedBy"] = "user"
    a["updatedAt"] = P.now_iso()
    save()
    return a


def remove(aid):
    """삭제 대신 휴지통으로 이동(복원 가능). 마스터 기준 에셋은 삭제하지 않는다."""
    a = get(aid)
    if not a:
        return False
    if a.get("source") == "master":
        raise PermissionError("마스터 기준 에셋은 삭제할 수 없습니다.")
    tdir = P.TRASH_DIR / f"asset-{aid}-{P.stamp()}"
    tdir.mkdir(parents=True, exist_ok=True)
    for key, rel in (a.get("files") or {}).items():
        src = P.ASSET_DIR / rel
        if src.exists():
            shutil.move(str(src), str(tdir / src.name))
    P.write_json(tdir / "asset.json", a)
    del load()["assets"][aid]
    save()
    return True


def unique_id(base):
    base = P.safe_name(base)
    assets = load()["assets"]
    if base not in assets:
        return base
    n = 2
    while f"{base}_{n}" in assets:
        n += 1
    return f"{base}_{n}"


def counts():
    out = {"master": 0, "approved": 0, "provisional": 0, "rejected": 0}
    for a in load()["assets"].values():
        out[a.get("status", "provisional")] = out.get(a.get("status", "provisional"), 0) + 1
    out["total"] = len(load()["assets"])
    return out
