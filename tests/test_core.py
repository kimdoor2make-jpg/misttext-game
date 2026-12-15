"""백엔드 핵심 규칙 검사(브라우저 없이 실행).  사용: python -m tests.test_core
실제 data/ 를 건드리지 않도록 임시 폴더에 복사해서 실행한다."""
import io
import json
import os
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TMP = Path(tempfile.mkdtemp(prefix="ct-test-"))
shutil.copytree(ROOT / "data", TMP / "data", ignore=shutil.ignore_patterns("cache", "exports", "trash"))
for f in (TMP / "data").rglob("*"):
    if f.is_file():
        os.chmod(f, 0o644)
os.environ["COUPLETOON_DATA"] = str(TMP / "data")
sys.path.insert(0, str(ROOT))

from app.core import paths as P, master as M, library as L, projects as PJ, story as S   # noqa: E402

fails = 0


def check(cond, msg):
    global fails
    print(("PASS " if cond else "FAIL ") + msg)
    fails += 0 if cond else 1


def scene(text, i=0, cuts=0):
    return S.structure(text, cuts)["scenes"][i]


# 1. 마스터 원본 보존
v = M.verify()
check(v.get("ok"), "마스터 원본 SHA-256 이 등록 당시와 같다")
check(M.register(M.master_path())["sha256"] == M.manifest()["sha256"], "같은 원본을 다시 등록하면 아무것도 바뀌지 않는다")
try:
    M.register(P.ASSET_DIR / "processed" / "wife_stand.png")      # 다른 그림으로 교체 시도(승인 없음)
    check(False, "승인 없는 마스터 교체는 거부")
except Exception as e:      # noqa: BLE001
    check(True, f"승인 없는 마스터 교체는 거부 ({type(e).__name__})")
check(M.verify().get("ok"), "거부 뒤에도 원본 그대로")

# 2. 마스터 기준 에셋 보호
masters = [a for a in L.load()["assets"].values() if a.get("source") == "master"]
check(len(masters) == 24, f"마스터 기준 에셋 24개 (실제 {len(masters)})")
aid = masters[0]["id"]
for patch in ({"status": "rejected"}, {"label": "바꾼 이름"}, {"analysis": {}}):
    try:
        L.update(aid, patch)
        check(False, f"마스터 에셋 변경 거부: {list(patch)}")
    except PermissionError:
        check(True, f"마스터 에셋 변경 거부: {list(patch)}")
check(L.update(aid, {"favorite": True})["favorite"] is True and L.get(aid)["status"] == "master", "마스터 에셋도 즐겨찾기는 가능")
try:
    L.remove(aid)
    check(False, "마스터 에셋 삭제 거부")
except PermissionError:
    check(True, "마스터 에셋 삭제 거부")

# 3. 프로젝트 저장·복제·스냅숏
a = PJ.save({"name": "테스트", "format": "1080x1350", "cuts": [{"objects": []}]})
ids = {a["id"]} | {PJ.duplicate(a["id"])["id"] for _ in range(4)}
check(len(ids) == 5, "같은 초에 여러 번 복제해도 ID가 겹치지 않는다")
a["name"] = "테스트2"
PJ.save(a, snapshot=True, why="직접 저장")
check(len(PJ.snapshots(a["id"])) == 1 and PJ.load(a["id"])["name"] == "테스트2", "스냅숏을 남기고 저장")

# 4. .ctoon 내보내기 → 불러오기, 악성 파일 방어
raw, _ = PJ.export_ctoon(a["id"])
b = PJ.import_ctoon(raw)
check(b["id"] != a["id"] and b["name"].endswith("(가져옴)"), "같은 프로젝트를 불러오면 새 ID로 들어온다")
evil = io.BytesIO()
with zipfile.ZipFile(evil, "w") as z:
    z.writestr("project.json", json.dumps({"id": "evil-test", "name": "x", "cuts": []}))
    z.writestr("assets.json", json.dumps({
        "fake_master": {"id": "fake_master", "source": "master", "status": "master", "files": {"processed": "../../evil.txt"}},
        aid: {"id": aid, "source": "import", "status": "approved", "files": {"processed": masters[0]["files"]["processed"]}}}))
    z.writestr("assets/../../evil.txt", "x")
    z.writestr("assets/" + masters[0]["files"]["processed"], "overwritten")
before = (P.ASSET_DIR / masters[0]["files"]["processed"]).read_bytes()
PJ.import_ctoon(evil.getvalue())
fm = L.get("fake_master")
check(not (P.DATA / "evil.txt").exists() and not (P.DATA.parent / "evil.txt").exists(), "불러오기: 에셋 폴더 밖으로 파일을 쓰지 않는다")
check(fm and fm["source"] != "master" and fm["status"] == "provisional", "불러오기: 파일이 ‘마스터’라고 주장해도 임시 에셋으로만 등록")
check((P.ASSET_DIR / masters[0]["files"]["processed"]).read_bytes() == before and L.get(aid)["source"] == "master", "불러오기: 기존 에셋·파일을 덮어쓰지 않는다")
check(len([x for x in L.load()["assets"].values() if x.get("source") == "master"]) == 24, "불러오기 뒤에도 마스터 기준 에셋은 24개")

# 5. 스토리 구조화
s = scene("저녁을 먹고 둘이 소파에 앉아서 쉬었다.")
check(s["interaction"] == "sofa_rest" and s["background"] == "living" and "bowl" not in s["props"], "‘저녁을 먹고 … 쉬었다’ → 소파에서 쉬기(거실)")
s = scene("퇴근하고 둘이 같이 저녁으로 라면을 먹었다.")
check(s["interaction"] == "eat_together" and s["background"] == "dining" and "철컥" not in s["sfx"], "‘퇴근하고 … 라면을 먹었다’ → 함께 밥 먹기(식탁)")
s = scene("남편은 피곤해서 소파에 누웠고, 아내는 삐졌다.")
ex = {c["char"]: (c["expr"], c["pose"]) for c in s["characters"]}
check(ex == {"husband": ("tired", "lie"), "wife": ("sulky", "stand")}, "한 문장에 주어가 둘이면 각자 표정·행동")
s = scene("아내가 졸려서 남편한테 기대어 잠들었다.")
check(s["interaction"] == "lean_on" and s["background"] != "bedroom", "‘기대어 잠들었다’ → 기대기(침실로 바꾸지 않음)")
s = scene("결국 둘은 같이 간식을 먹었다.")
check({c["pose"] for c in s["characters"]} == {"snack"}, "‘간식을 먹었다’ → 간식 먹기")
s = scene('아내가 "오늘도 수고했어!"라고 말했다.')
check(s["dialogue"] and s["dialogue"][0]["confirmed"] is True and s["dialogue"][0]["speaker"] == "wife", "따옴표로 쓴 말은 확정 대사")
s = scene("아내가 하루 종일 기다렸다고 말했다.")
check(s["dialogue"] and s["dialogue"][0]["confirmed"] is False, "간접 화법은 추정 대사(확정 아님)")
st = S.structure('밤이 되어서 둘 다 졸렸다. 아내가 하품을 했다. 남편이 "잘 자"라고 했다. 둘이 이불을 덮고 같이 잠들었다.', 0)
check(len(st["scenes"]) == 4 and all(x["night"] for x in st["scenes"]) and st["scenes"][3]["interaction"] == "sleep_together"
      and st["scenes"][1]["characters"][0]["expr"] == "sleepy", "밤 이야기: 4컷, 밤 표시 유지, 하품=졸림, 함께 잠자기")
st = S.structure('퇴근하고 둘이 같이 저녁으로 라면을 먹었다. 아내가 "맛있다!"라고 했다. 남편은 배불러서 만족했다.', 0)
check([c["pose"] for x in st["scenes"][1:] for c in x["characters"]] == ["eat", "eat"]
      and all(c["poseInferred"] for x in st["scenes"][1:] for c in x["characters"]), "같은 자리 다음 컷은 앞 컷 행동을 이어받고 ‘추정’으로 표시")

print(f"\n{fails} FAILED" if fails else "\nALL PASSED")
shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if fails else 0)
