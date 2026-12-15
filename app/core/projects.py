"""프로젝트 저장/불러오기/자동 저장/스냅샷/내보내기(.ctoon)."""
import io
import json
import shutil
import zipfile
from . import paths as P, library as L

KEEP_SNAPSHOTS = 30


def _dir(pid):
    return P.PROJECT_DIR / P.safe_name(pid)


def list_projects():
    out = []
    for d in sorted(P.PROJECT_DIR.glob("*/project.json")):
        try:
            pj = P.read_json(d)
            out.append({"id": pj["id"], "name": pj.get("name", pj["id"]), "format": pj.get("format"),
                        "cuts": len(pj.get("cuts", [])), "updatedAt": pj.get("updatedAt"), "createdAt": pj.get("createdAt"),
                        "thumb": f"projects/{d.parent.name}/thumb.jpg" if (d.parent / "thumb.jpg").exists() else None})
        except Exception:
            continue
    out.sort(key=lambda e: e.get("updatedAt") or "", reverse=True)
    return out


def load(pid):
    return P.read_json(_dir(pid) / "project.json")


def new_id():
    """겹치지 않는 새 프로젝트 ID(같은 초에 여러 개를 만들어도 안전)."""
    base = f"p{P.stamp()}"
    pid, n = base, 1
    while _dir(pid).exists():
        n += 1
        pid = f"{base}-{n}"
    return pid


def save(pj, snapshot=False, why=""):
    pid = pj.get("id") or new_id()
    pj["id"] = P.safe_name(pid)
    pj.setdefault("createdAt", P.now_iso())
    pj["updatedAt"] = P.now_iso()
    d = _dir(pj["id"])
    d.mkdir(parents=True, exist_ok=True)
    fp = d / "project.json"
    if snapshot and fp.exists():
        sd = d / "snapshots"
        sd.mkdir(exist_ok=True)
        shutil.copy2(fp, sd / f"{P.stamp()}{('-' + P.safe_name(why)) if why else ''}.json")
        snaps = sorted(sd.glob("*.json"))
        for old in snaps[:-KEEP_SNAPSHOTS]:
            old.unlink()
    P.write_json(fp, pj)
    return pj


def snapshots(pid):
    sd = _dir(pid) / "snapshots"
    return [{"file": f.name, "size": f.stat().st_size} for f in sorted(sd.glob("*.json"), reverse=True)] if sd.exists() else []


def restore(pid, snap):
    src = _dir(pid) / "snapshots" / P.safe_name(snap.rsplit(".", 1)[0])
    src = _dir(pid) / "snapshots" / snap
    if not src.exists() or src.parent != _dir(pid) / "snapshots":
        raise FileNotFoundError(snap)
    cur = load(pid)
    if cur:
        save(cur, snapshot=True, why="before-restore")
    pj = P.read_json(src)
    P.write_json(_dir(pid) / "project.json", pj)
    return pj


def delete(pid):
    d = _dir(pid)
    if d.exists():
        P.TRASH_DIR.mkdir(parents=True, exist_ok=True)
        shutil.move(str(d), str(P.TRASH_DIR / f"project-{d.name}-{P.stamp()}"))
        return True
    return False


def duplicate(pid, name=None):
    pj = load(pid)
    if not pj:
        raise FileNotFoundError(pid)
    pj = json.loads(json.dumps(pj))
    pj["id"] = new_id()
    pj["name"] = name or (pj.get("name", "") + " 복사본")
    pj.pop("createdAt", None)
    return save(pj)


def _asset_ids(pj):
    ids = set()

    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("asset", "assetId") and isinstance(v, str):
                    ids.add(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(pj)
    return ids


def export_ctoon(pid):
    """프로젝트 편집 파일: project.json + 사용한 에셋 + Style DNA 를 zip으로 묶는다."""
    pj = load(pid)
    if not pj:
        raise FileNotFoundError(pid)
    bio = io.BytesIO()
    with zipfile.ZipFile(bio, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("project.json", json.dumps(pj, ensure_ascii=False, indent=2))
        meta = {}
        for aid in sorted(_asset_ids(pj)):
            a = L.get(aid)
            if not a:
                continue
            meta[aid] = a
            for rel in list((a.get("files") or {}).values()) + list((a.get("rigVariants") or {}).values()):
                fp = P.ASSET_DIR / rel
                if fp.exists():
                    z.write(fp, f"assets/{rel}")
        z.writestr("assets.json", json.dumps(meta, ensure_ascii=False, indent=2))
        sp = P.STYLE_DIR / "style_profile.json"
        if sp.exists():
            z.write(sp, "style_profile.json")
        z.writestr("README.txt", "CoupleToon Studio 프로젝트 파일(.ctoon). '프로젝트 관리 > 가져오기'로 다시 불러올 수 있습니다.\n")
    return bio.getvalue(), pj


def import_ctoon(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        pj = json.loads(z.read("project.json").decode("utf-8"))
        meta = json.loads(z.read("assets.json").decode("utf-8")) if "assets.json" in z.namelist() else {}
        for aid, a in meta.items():
            if L.get(aid):
                continue    # 이미 있는 에셋은 덮어쓰지 않는다
            if not isinstance(a, dict) or P.safe_name(aid) != aid:
                continue
            root = P.ASSET_DIR.resolve()
            for rel in list((a.get("files") or {}).values()) + list((a.get("rigVariants") or {}).values()):
                name = f"assets/{rel}"
                dst = (P.ASSET_DIR / str(rel)).resolve()
                # 에셋 폴더 밖으로 나가는 경로, 이미 있는 파일은 쓰지 않는다(덮어쓰기 금지)
                if name in z.namelist() and root in dst.parents and not dst.exists():
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    dst.write_bytes(z.read(name))
            # 파일로 들어온 에셋은 출처가 무엇이라고 적혀 있든 '가져온 임시 에셋'으로만 등록한다
            if a.get("source") == "master":
                a["source"] = "import"
                a["importedFrom"] = "ctoon(master)"
            a["id"] = aid
            a["status"] = "provisional"
            a.pop("reviewedAt", None)
            a.pop("reviewedBy", None)
            L.put(a)
    if load(pj.get("id", "")):
        pj["id"] = new_id()
        pj["name"] = pj.get("name", "") + " (가져옴)"
    return save(pj)
