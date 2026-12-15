"""최초 준비(멱등): 폴더 생성 → 마스터 등록 확인 → 에셋 추출 → 분석 → Style DNA/캐릭터 프로필.
이미 만들어진 것은 건드리지 않는다.  사용: python -m app.setup [마스터이미지경로]"""
import sys
from .core import paths as P, master as M, segment as S, analyze as A, library as L


def run(master_src=None, log=print):
    P.ensure_dirs()
    if not M.manifest():
        if not master_src:
            log("마스터 레퍼런스가 없습니다. 프로그램의 '캐릭터 스튜디오'에서 등록해 주세요.")
            return False
        M.register(master_src, note="최초 등록")
        log("마스터 레퍼런스 등록 완료")
    v = M.verify()
    if not v.get("ok"):
        log("경고: 마스터 원본이 등록 당시와 다릅니다! " + str(v))
    if not any(a.get("source") == "master" for a in L.load()["assets"].values()):
        log("에셋 추출: " + ", ".join(S.extract_all()))
    need_rig = [a for a in L.load()["assets"].values() if a.get("source") == "master" and a["id"].endswith("_stand") and not a.get("rigVariants")]
    if need_rig:
        log("리그 바탕 생성: " + str(S.build_rig_variants()))
    if not A.ANALYSIS_JSON.exists():
        A.analyze_master()
        log("마스터 분석 완료")
    A.build_style_profile()
    A.build_character_profiles()
    return True


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else None)
