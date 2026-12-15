"""자연어 일상 이야기 → 만화 구조(규칙 기반, 완전 로컬) + Asset Gap Detector + 이미지 생성 프롬프트.

- 외부 서비스로 이야기를 보내지 않는다. (외부 AI 연결 모듈은 들어 있지 않다)
- 이야기를 각색하지 않는다. 따옴표로 직접 쓴 말만 '확정 대사'로 취급하고,
  간접 화법에서 만든 대사는 confirmed=False(추정)로 표시해 사용자가 고치게 한다.
"""
import re
from . import paths as P, library as L

CATALOG = P.read_json(P.ROOT / "app" / "catalog.json")
EXPR_LABEL = {e["id"]: e["label"] for e in CATALOG["expressions"]}
POSE = {p["id"]: p for p in CATALOG["poses"]}
BG_LABEL = {b["id"]: b["label"] for b in CATALOG["backgrounds"]}

CHAR_WORDS = {"husband": ["남편", "신랑", "동동이", "오빠", "서방"], "wife": ["아내", "와이프", "여보", "부인", "색시", "마누라"]}
BOTH_WORDS = ["같이", "함께", "둘이", "둘은", "둘 다", "둘도", "우리", "부부", "서로", "나란히"]

# (키워드, 표정 id) — 앞에 있을수록 우선
EXPR_RULES = [
    ("오열", "crying"), ("펑펑", "crying"), ("엉엉", "crying"), ("울먹", "teary"), ("눈물", "teary"), ("울었", "teary"), ("울 ", "teary"),
    ("폭소", "laugh"), ("빵 터", "laugh"), ("깔깔", "laugh"), ("활짝", "grin"), ("웃", "smile"), ("미소", "smile"),
    ("삐졌", "sulky"), ("삐져", "sulky"), ("삐진", "sulky"), ("삐쳤", "sulky"), ("삐지", "sulky"), ("토라", "sulky"), ("질투", "jealous"),
    ("짜증", "annoyed"), ("화가", "angry"), ("화났", "angry"), ("화를", "angry"), ("화내", "angry"), ("버럭", "angry"),
    ("억울", "wronged"), ("의심", "suspicious"), ("수상", "suspicious"), ("어이없", "dumbfounded"), ("황당", "absurd"),
    ("당황", "flustered"), ("놀랐", "surprised"), ("놀라", "surprised"), ("깜짝", "surprised"), ("긴장", "nervous"),
    ("설레", "flutter"), ("설렜", "flutter"), ("감동", "moved"), ("사랑", "lovely"), ("부끄", "shy"), ("수줍", "shy"),
    ("행복", "happy"), ("기뻤", "happy"), ("기쁘", "happy"), ("좋아했", "happy"), ("신났", "happy"), ("신나", "happy"), ("반겨", "happy"), ("반겼", "happy"), ("반갑", "happy"), ("반기", "happy"), ("화해", "happy"),
    ("만족", "satisfied"), ("맛있", "satisfied"), ("배고", "hungry"), ("배가 고", "hungry"), ("출출", "hungry"),
    ("피곤", "tired"), ("지쳐", "tired"), ("지쳤", "tired"), ("힘들", "tired"), ("하품", "sleepy"), ("졸려", "sleepy"), ("졸렸", "sleepy"), ("졸리", "sleepy"), ("잠들", "sleepy"), ("잠이 들", "sleepy"), ("잤", "sleepy"),
    ("무기력", "listless"), ("멍하", "blank"), ("무표정", "blank"), ("슬펐", "sad"), ("슬프", "sad"), ("속상", "sad"), ("서운", "sad"), ("우울", "sad"),
    ("장난", "playful"), ("놀렸", "playful"), ("놀리", "playful"), ("메롱", "playful"), ("달래", "flustered"),
]
# (키워드, 포즈 id, 둘이 하는 행동인지)
POSE_RULES = [
    ("손을 잡", "hold_hands", True), ("손잡", "hold_hands", True), ("안아", "hug", True), ("안았", "hug", True), ("포옹", "hug", True), ("껴안", "hug", True),
    ("쓰다듬", "pat", True), ("달래", "soothe", True), ("선물", "gift", True), ("바라보", "look_at", True), ("마주 보", "look_at", True),
    ("등을 돌", "look_away", True), ("기대", "lean", False), ("장난", "tease", True), ("놀렸", "tease", True),
    ("퇴근", "come_home", False), ("들어왔", "come_home", False), ("돌아왔", "come_home", False), ("출근", "commute", False),
    ("운전", "drive", False), ("쇼핑", "shopping", False), ("장을 보", "shopping", False), ("장보", "shopping", False), ("산책", "stroll", False),
    ("설거지", "dishes", False), ("요리", "cook", False), ("청소", "clean", False), ("빨래", "laundry", False),
    ("스마트폰", "phone", False), ("핸드폰", "phone", False), ("휴대폰", "phone", False), ("폰을", "phone", False), ("폰만", "phone", False),
    ("컴퓨터", "computer", False), ("노트북", "computer", False), ("게임", "game", False),
    ("TV", "tv", False), ("티비", "tv", False), ("텔레비전", "tv", False), ("넷플릭스", "tv", False), ("드라마", "tv", False), ("영화", "tv", False),
    ("이불", "blanket", False), ("잠들", "sleep", False), ("잠이 들", "sleep", False), ("잠을 자", "sleep", False), ("잤", "sleep", False), ("자고", "sleep", False),
    ("커피", "coffee", False), ("간식", "snack", False), ("과자", "snack", False), ("야식", "snack", False), ("디저트", "snack", False), ("케이크", "snack", False), ("아이스크림", "snack", False),
    ("저녁", "eat", False), ("밥을", "eat", False), ("밥 먹", "eat", False), ("식사", "eat", False), ("라면", "eat", False), ("먹", "eat", False),
    ("누웠", "lie", False), ("눕", "lie", False), ("드러누", "lie", False), ("엎드", "prone", False), ("웅크", "curl", False), ("기지개", "stretch", False),
    ("뛰어", "run", False), ("달려", "run", False), ("뛰었", "run", False), ("걸었", "walk", False), ("걷", "walk", False),
    ("쉬었", "sofa_rest", True), ("쉬는", "sofa_rest", True), ("쉬고", "sofa_rest", True), ("쉬면서", "sofa_rest", True),
    ("앉", "sit", False), ("기다렸", "stand", False), ("기다리", "stand", False),
]
COUPLE_OF = {"eat": "eat_together", "sleep": "sleep_together", "blanket": "sleep_together", "walk": "walk_together",
             "stroll": "walk_together", "sit": "sit_side", "lean": "lean_on", "tv": "sofa_rest"}
BG_RULES = [("현관", "entrance"), ("퇴근", "entrance"), ("들어왔", "entrance"), ("돌아왔", "entrance"), ("출근", "entrance"),
            ("주방", "kitchen"), ("부엌", "kitchen"), ("요리", "kitchen"), ("설거지", "kitchen"),
            ("식탁", "dining"), ("저녁", "dining"), ("밥", "dining"), ("식사", "dining"),
            ("침대", "bedroom"), ("침실", "bedroom"), ("이불", "bedroom"), ("잠들", "bedroom"), ("잠이 들", "bedroom"), ("잤", "bedroom"),
            ("산책", "outdoor"), ("공원", "outdoor"), ("밖에", "outdoor"), ("마트", "outdoor"), ("쇼핑", "outdoor"), ("운전", "outdoor"),
            ("소파", "living"), ("거실", "living"), ("TV", "living"), ("티비", "living"), ("집", "living")]
PROP_RULES = [("소파", "sofa"), ("간식", "cookie"), ("과자", "snack_bag"), ("커피", "mug"), ("밥", "bowl"), ("라면", "bowl"),
              ("이불", "blanket"), ("베개", "pillow"), ("침대", "bed"), ("노트북", "laptop"), ("컴퓨터", "laptop"), ("스마트폰", "phone"), ("핸드폰", "phone"),
              ("TV", "tv"), ("티비", "tv"), ("선물", "gift"), ("식탁", "table"), ("현관", "door"), ("문을", "door"), ("게임", "gamepad"),
              ("장바구니", "shopping_bag"), ("차를", "car"), ("운전", "car"), ("화분", "plant"), ("달이 ", "moon"), ("달빛", "moon"), ("보름달", "moon")]
SFX_RULES = [("들어왔", "철컥"), ("퇴근", "철컥"), ("누웠", "털썩"), ("삐졌", "흥!"), ("삐져", "흥!"), ("삐진", "흥!"), ("삐지", "흥!"), ("놀라", "깜짝!"), ("깜짝", "깜짝!"),
             ("먹었", "냠냠"), ("먹는", "냠냠"), ("잠들", "쿨쿨"), ("잤", "쿨쿨"), ("웃", "하하"), ("안아", "꼬옥"), ("안았", "꼬옥"), ("화났", "부글부글"), ("달래", "토닥토닥"), ("쓰다듬", "쓰담쓰담")]
SPLIT_CONN = re.compile(r"(?<=는데)\s+|(?<=더니)\s+|(?<=지만)\s+|(?<=다가)\s+|(?<=고 나서)\s+|(?<=[가-힣]서)\s+(?=결국|그래서|아내[가는도]|남편[이은도]|둘이|둘은|같이|함께)")
NEG = {"sulky", "jealous", "annoyed", "angry", "sad", "teary", "crying", "wronged"}
POS = {"smile", "grin", "laugh", "happy", "flutter", "moved", "lovely", "satisfied", "shy"}


def _sentences(text):
    text = re.sub(r"\s+", " ", text.strip())
    parts = re.split(r"(?<=[.!?。…])\s+|\n+", text)
    return [p.strip() for p in parts if p.strip()]


def _clauses(sentence):
    return [c.strip() for c in SPLIT_CONN.split(sentence) if c and c.strip()]


def _chars_in(text):
    found = []
    for cid, words in CHAR_WORDS.items():
        pos = [text.find(w) for w in words if w in text]
        if pos:
            found.append((min(pos), cid))
    found.sort()
    return [c for _, c in found]


def _subject_of(clause, prev):
    """절의 주어(…이/가/은/는 가 붙은 인물). 없으면 이전 주어."""
    best = None
    for cid, words in CHAR_WORDS.items():
        for w in words:
            m = re.search(re.escape(w) + r"(이|가|은|는|도|께서)", clause)
            if m and (best is None or m.start() < best[0]):
                best = (m.start(), cid)
    return best[1] if best else prev


def _subject_segments(clause, prev):
    """한 절 안에 주어가 둘 이상이면(“남편은 …했고, 아내는 …했다”) 주어가 바뀌는 자리에서 나눈다."""
    marks = []
    for cid, words in CHAR_WORDS.items():
        for w in words:
            for m in re.finditer(re.escape(w) + r"(이|가|은|는|도|께서)", clause):
                marks.append((m.start(), cid))
    marks.sort()
    marks = [m for i, m in enumerate(marks) if i == 0 or m[0] != marks[i - 1][0]]
    if len(marks) < 2:
        return [(_subject_of(clause, prev), clause)]
    out = []
    if marks[0][0] > 0 and clause[:marks[0][0]].strip():
        out.append((prev, clause[:marks[0][0]]))
    for i, (pos, cid) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(clause)
        out.append((cid, clause[pos:end]))
    return out


def _main_action(clause):
    """절 안에서 가장 뒤에 나오는 행동 말을 고른다(“저녁을 먹고 소파에서 쉬었다” → 쉬었다).
    따옴표 안의 말은 행동으로 보지 않는다. ‘기대어 잠들었다’는 기대기를 우선한다."""
    body = re.sub(r"[\"“”'][^\"“”']{1,60}[\"“”']", " ", clause)
    best = None
    for kw, pid, is_couple in POSE_RULES:
        pos = body.rfind(kw)
        if pos >= 0 and (best is None or pos > best[0]):
            best = (pos, (kw, pid, is_couple))
    if best is None:
        return None
    if best[1][1] in ("sleep",) and "기대" in body:
        return ("기대", "lean", False)
    if best[1][0] == "먹":             # “간식을 먹었다”처럼 무엇을 먹었는지 적혀 있으면 그쪽이 더 구체적
        spec = [(body.rfind(kw), (kw, pid, c)) for kw, pid, c in POSE_RULES if pid in ("snack", "coffee") and kw in body]
        if spec:
            return max(spec)[1]
    return best[1]


def _background(text, pose_hint=None):
    """배경: 뚜렷한 장소 말 가운데 가장 뒤에 나오는 것. ‘집’·‘잠들다’처럼 약한 단서는 다른 단서가 없을 때만."""
    weak_home, weak_sleep = {"집"}, {"잠들", "잠이 들", "잤"}
    best = None
    for kw, b in BG_RULES:
        if kw in weak_home or kw in weak_sleep:
            continue
        pos = text.rfind(kw)
        if pos >= 0 and (best is None or pos > best[0]):
            best = (pos, b)
    if best:
        return best[1]
    if any(k in text for k in weak_sleep) and "기대" not in text:
        return "bedroom"
    if any(k in text for k in weak_home):
        return "living"
    return None


STAY_POSES = {"eat", "snack", "coffee", "sit", "lie", "tv", "computer", "phone", "game", "blanket", "prone", "curl"}
NIGHT_WORDS = ["밤이", "밤에", "밤늦", "한밤", "늦은 밤", "새벽", "자정"]      # 밤이라고 직접 쓴 경우만(그 뒤 컷에도 이어짐)
GREET_WORDS = ["맞아 줬", "맞아줬", "맞이", "반겨", "반겼", "마중"]


def _dialogues(clause, speaker):
    out = []
    for m in re.finditer(r"[\"“”']([^\"“”']{1,60})[\"“”']", clause):
        out.append({"speaker": speaker, "text": m.group(1).strip(), "confirmed": True, "source": "직접 인용"})
    if out:
        return out
    m = re.search(r"([^,]*?)(다고|라고|자고|냐고|까고)\s*(말했|했|물었|얘기했|이야기했|소리쳤|투덜|불평|말하)", clause)
    if m:
        body = m.group(1)
        body = re.sub(r"^.*?(남편|아내|신랑|와이프|동동이|여보)(이|가|은|는)\s*", "", body).strip()
        tail = m.group(2)
        last = body[-1:] if body else ""
        past = bool(last) and 0xAC00 <= ord(last) <= 0xD7A3 and (ord(last) - 0xAC00) % 28 == 20   # 받침 ㅆ = 과거형
        if tail == "다고" and past:
            guess = body + "어"
        elif tail == "자고":
            guess = body + "자"
        elif tail == "냐고":
            guess = body + "어?"
        else:
            guess = body + tail[:-1]
        if guess:
            out.append({"speaker": speaker, "text": guess, "confirmed": False,
                        "source": "간접 화법에서 추정 — 실제 한 말로 고쳐 주세요"})
    return out


def structure(text, cuts=4):
    """이야기 → 구조. cuts: 목표 컷 수(3~4 권장)."""
    sents = _sentences(text)
    if not cuts:                      # 0 = 자동: 문장 수에 맞추되 3~4컷
        cuts = min(4, max(3, len(sents)))
    beats = []
    for s in sents:
        beats.append(_clauses(s))
    # 컷 나누기: 문장 단위가 기본. 모자라면 가장 긴 문장을 절에서 나누고, 넘치면 짧은 것끼리 합친다.
    units = [[c for c in b] for b in beats]
    while len(units) < cuts:
        idx = max(range(len(units)), key=lambda i: (len(units[i]) > 1, sum(len(c) for c in units[i])))
        if len(units[idx]) < 2:
            break
        u = units[idx]
        mid = len(u) // 2
        units[idx:idx + 1] = [u[:mid], u[mid:]]
    while len(units) > cuts:
        idx = min(range(len(units) - 1), key=lambda i: sum(len(c) for c in units[i]) + sum(len(c) for c in units[i + 1]))
        units[idx:idx + 2] = [units[idx] + units[idx + 1]]
    scenes = []
    subj = None
    all_expr = []
    for n, u in enumerate(units):
        text_u = " ".join(u)
        chars, expr, poses, dialog = [], {}, {}, []
        together = any(w in text_u for w in BOTH_WORDS)
        couple_pose = None
        segs = []
        for full in u:
            for c in _chars_in(full):
                if c not in chars:
                    chars.append(c)
            segs += _subject_segments(full, subj)
            subj = segs[-1][0] or subj
        subj0 = subj
        for subj, cl in segs:
            who = [subj] if subj else []
            cl_together = any(w in cl for w in BOTH_WORDS)
            if cl_together:
                who = ["husband", "wife"]
            for kw, eid in EXPR_RULES:
                if kw in cl:
                    for c in who or ["husband", "wife"]:
                        expr.setdefault(c, eid)
                    break
            hit = _main_action(cl)
            if hit:
                kw, pid, is_couple = hit
                if True:
                    if is_couple:
                        couple_pose = couple_pose or pid
                    elif cl_together and pid in COUPLE_OF:
                        couple_pose = couple_pose or COUPLE_OF[pid]
                        for c in ["husband", "wife"]:
                            poses.setdefault(c, pid)
                    else:
                        for c in who or ["husband", "wife"]:
                            poses.setdefault(c, pid)
            if "기대" in cl and subj and any(w in cl for ws in CHAR_WORDS.values() for w in ws if w + "한테" in cl or w + "에게" in cl or w + " 어깨" in cl):
                couple_pose = couple_pose or "lean_on"      # “…한테 기대어” = 둘이 함께 있는 장면
            dialog += _dialogues(cl, subj)
        subj = subj0
        if together or couple_pose:
            chars = ["husband", "wife"]
        if not chars:
            chars = [subj] if subj else ["husband", "wife"]
        if couple_pose == "soothe":       # 달래는 쪽 = 주어, 삐진 쪽 = 상대
            other = "wife" if subj == "husband" else "husband"
            expr[other] = expr.get(other) if expr.get(other) in NEG else "sulky"
            expr[subj or "husband"] = "flustered"
        if len(chars) == 1 and any(w in text_u for w in GREET_WORDS):     # 맞아 주는 장면 = 둘 다 있는 장면
            chars.append("wife" if chars[0] == "husband" else "husband")
        bg = _background(text_u)
        props = []
        for kw, pr in PROP_RULES:
            if kw in text_u and pr not in props:
                props.append(pr)
        sfx = []
        for kw, sx in SFX_RULES:
            if kw in text_u and sx not in sfx:
                sfx.append(sx)
        if "철컥" in sfx and bg not in ("entrance", None):
            sfx.remove("철컥")
        # 같은 자리에서 이어지는 장면: 이번 컷에 행동 말이 없으면 앞 컷의 ‘머무는 행동’을 이어받는다(추정)
        pose_inferred = set()
        eff = lambda sc_: sc_["background"] or sc_.get("_bg")
        if scenes and not couple_pose and not poses and (bg is None or bg == eff(scenes[-1])):
            here = eff(scenes[-1])
            for c in chars:
                for prev in reversed(scenes):
                    if eff(prev) != here:
                        break
                    hit = next((p_ for p_ in prev["characters"] if p_["char"] == c), None)
                    if not hit:
                        continue
                    keep = {"eat_together": "eat", "sit_side": "sit"}.get(prev.get("interaction")) or hit["pose"]
                    if keep in STAY_POSES:
                        poses[c] = keep
                        pose_inferred.add(c)
                    break
        people = []
        for c in chars:
            people.append({"char": c, "expr": expr.get(c, "neutral"),
                           "exprLabel": EXPR_LABEL[expr.get(c, "neutral")],
                           "pose": poses.get(c, "stand"), "poseLabel": POSE[poses.get(c, "stand")]["label"],
                           "exprInferred": c in expr, "poseInferred": c in pose_inferred, "view": "r45"})
            all_expr.append(expr.get(c, "neutral"))
        dur = 2.6 + 0.07 * sum(len(d["text"]) for d in dialog) + 0.25 * len(people)
        scenes.append({
            "_bg": bg or (eff(scenes[-1]) if scenes else None),
            "night": bool(any(w in text_u for w in NIGHT_WORDS) or (scenes and scenes[-1].get("night"))),
            "index": n + 1, "situation": text_u, "characters": people,
            "interaction": couple_pose, "lead": (subj if couple_pose else None), "interactionLabel": POSE[couple_pose]["label"] if couple_pose else None,
            "dialogue": dialog, "background": bg, "backgroundLabel": BG_LABEL.get(bg) if bg else None,
            "props": props, "sfx": sfx[:2], "duration": round(min(max(dur, 2.6), 4.5), 1),
            "caption": text_u if len(text_u) <= 34 else text_u[:33] + "…",
        })
    # 배경 이어받기(같은 장소가 이어진다고 가정 — 추정)
    last = "living"
    for sc in scenes:
        sc.pop("_bg", None)
        if sc["background"] is None:
            sc["background"], sc["backgroundInferred"] = last, True
            sc["backgroundLabel"] = BG_LABEL[last]
        last = sc["background"]
    neg = sum(e in NEG for e in all_expr)
    pos = sum(e in POS for e in all_expr)
    end_pos = scenes and any(p["expr"] in POS for p in scenes[-1]["characters"])
    if neg and end_pos:
        mood = "티격태격하다 따뜻하게 화해하는 일상"
    elif neg > pos:
        mood = "조금 속상하지만 솔직한 일상"
    elif pos:
        mood = "포근하고 다정한 일상"
    else:
        mood = "잔잔한 일상"
    keys = []
    for sc in scenes:
        for p in sc["characters"]:
            lab = sc["interactionLabel"] or (p["poseLabel"] if p["pose"] != "stand" and not p.get("poseInferred") else None)
            if lab and lab not in keys:
                keys.append(lab)
    title = (" · ".join(k.replace("하기", "").replace(" 보기", "") for k in keys[:3]) or "우리 부부 이야기")
    return {
        "title": title, "titleNote": "자동 제안 — 자유롭게 바꾸세요",
        "characters": sorted({p["char"] for sc in scenes for p in sc["characters"]}),
        "mood": mood, "scenes": scenes, "source": text,
        "disclaimer": "표정·행동·배경은 문장 속 단어에서 추정한 초안입니다. 직접 쓰지 않은 대사는 '추정'으로 표시되며 확정되지 않습니다.",
    }


# ---------------- Asset Gap Detector ----------------

def _user_assets(char=None, pose=None, expr=None, view=None, statuses=("approved", "master", "provisional")):
    out = []
    for a in L.load()["assets"].values():
        if a.get("status") not in statuses or a.get("category") != "pose":
            continue
        if char and char not in a.get("chars", []):
            continue
        if pose and pose not in a.get("pose", []):
            continue
        if expr and expr not in a.get("expr", []):
            continue
        if view and a.get("view") != view:
            continue
        out.append(a)
    return out


def resolve_requirement(char, pose, expr, view="r45"):
    """필요한 (캐릭터, 포즈, 표정, 시점)을 무엇으로 채울 수 있는지 판단. 기존 에셋 우선."""
    rig_views = {"r45": "master", "l45": "auto_flip", "back": "auto_estimate"}
    exact = [a for a in _user_assets(char, pose, expr, view) if len(a.get("chars", [])) == 1]
    if exact:
        best = sorted(exact, key=lambda a: {"approved": 0, "master": 1, "provisional": 2}[a["status"]])[0]
        return {"how": "asset", "asset": best["id"], "status": best["status"], "label": f"기존 에셋 '{best['label']}' 재사용"}
    p = POSE.get(pose)
    if view not in rig_views:
        return {"how": "missing", "status": "missing", "label": f"{view} 시점 에셋 없음(마스터에 없는 시점)"}
    if p and p["kind"] != "couple":
        src = "마스터 바탕 + 표정/팔 조합" if view == "r45" else ("좌우 반전(자동 추정 시점)" if view == "l45" else "후면 자동 추정")
        return {"how": "compose", "status": "provisional", "label": f"부품 조합으로 임시 표현 ({src})",
                "note": p.get("note", "")}
    return {"how": "missing", "status": "missing", "label": "해당 조합 없음"}


def detect_gaps(story):
    """이야기 구조에 필요한 것과 보유 에셋을 비교."""
    profile = P.read_json(P.STYLE_DIR / "style_profile.json") or {}
    need, gaps = [], []
    for sc in story["scenes"]:
        inter = sc.get("interaction")
        if inter:
            p = POSE[inter]
            m = p["master"].get("couple")
            user = [a for a in _user_assets(None, inter) if len(a.get("chars", [])) >= 2]
            if user:
                res = {"how": "asset", "asset": user[0]["id"], "status": user[0]["status"], "label": f"기존 에셋 '{user[0]['label']}' 재사용"}
            elif p["impl"] == "compose":
                res = {"how": "compose", "status": "provisional", "label": "두 캐릭터 부품 조합으로 임시 표현", "note": p.get("note", "")}
            else:
                res = {"how": "missing", "status": "missing", "label": "상호작용 에셋 없음"}
            need.append({"cut": sc["index"], "type": "interaction", "what": p["label"], "id": inter, **res})
        for c in sc["characters"]:
            res = resolve_requirement(c["char"], c["pose"], c["expr"], c.get("view", "r45"))
            need.append({"cut": sc["index"], "type": "character", "char": c["char"], "pose": c["pose"], "expr": c["expr"],
                         "view": c.get("view", "r45"),
                         "what": f"{'남편' if c['char'] == 'husband' else '아내'} · {POSE[c['pose']]['label']} · {EXPR_LABEL[c['expr']]}", **res})
        bg = sc.get("background")
        if bg:
            ok = bg in BG_LABEL
            need.append({"cut": sc["index"], "type": "background", "what": BG_LABEL.get(bg, bg), "id": bg,
                         "how": "builtin" if ok else "missing", "status": "builtin" if ok else "missing",
                         "label": "기본 손그림 배경(소품 조합)" if ok else "배경 없음"})
        for pr in sc.get("props", []):
            ok = pr in CATALOG["props"]
            need.append({"cut": sc["index"], "type": "prop", "what": pr, "id": pr, "how": "builtin" if ok else "missing",
                         "status": "builtin" if ok else "missing", "label": "기본 손그림 소품" if ok else "소품 없음"})
    for n in need:
        if n["status"] == "missing" or (n["status"] == "provisional" and n.get("note")):
            g = dict(n)
            g["severity"] = "missing" if n["status"] == "missing" else "weak"
            g["prompt"] = build_prompt(n, profile)
            gaps.append(g)
    summary = {k: sum(1 for n in need if n["status"] == k) for k in ("master", "approved", "provisional", "builtin", "missing")}
    return {"needs": need, "gaps": gaps, "summary": summary,
            "note": "‘임시’는 부품 조합으로 자동 표현한 것이고, 이미지를 새로 생성한 것이 아닙니다. 외부 이미지 생성 서비스는 연결되어 있지 않습니다."}


def build_prompt(n, profile=None):
    """부족한 에셋을 외부(예: ChatGPT)에서 만들 때 붙여 넣을 프롬프트. 마스터 이미지를 함께 첨부하도록 안내한다."""
    profile = profile or P.read_json(P.STYLE_DIR / "style_profile.json") or {}
    pal = (profile.get("palette") or {}).get("roles", {})
    who = {"husband": "남편 캐릭터(안경 쓴 진한 갈색 카피바라)", "wife": "아내 캐릭터(분홍 리본을 단 밝은 살구색 카피바라, 볼터치)"}
    if n["type"] == "character":
        subject = f"{who.get(n['char'], n['char'])} 1명"
        act = f"자세: {POSE[n['pose']]['label']} / 표정: {EXPR_LABEL[n['expr']]} / 시점: {n.get('view', 'r45')}"
        fur = pal.get("husbandFur" if n["char"] == "husband" else "wifeFur", "")
        muz = pal.get("husbandMuzzle" if n["char"] == "husband" else "wifeMuzzle", "")
        colors = f"털 {fur}, 주둥이 {muz}, 외곽선 {pal.get('outline', '')}"
    elif n["type"] == "interaction":
        subject = "남편(안경, 진한 갈색)과 아내(분홍 리본, 밝은 살구색) 두 캐릭터가 함께"
        act = f"상호작용: {n['what']}"
        colors = f"남편 털 {pal.get('husbandFur', '')}, 아내 털 {pal.get('wifeFur', '')}, 외곽선 {pal.get('outline', '')}"
    else:
        subject = f"{n['type']}: {n['what']}"
        act = "캐릭터 없이 소품/배경만"
        colors = f"외곽선 {pal.get('outline', '')}, 종이색 {pal.get('paper', '')}"
    lines = [
        "[첨부한 마스터 레퍼런스 이미지의 캐릭터와 그림체를 그대로 유지해서 그려 주세요]",
        f"그릴 것: {subject}",
        act,
        "그림체 규칙(바꾸지 말 것):",
        "- 약 2등신, 머리와 몸이 한 덩어리인 둥근 조약돌형 실루엣, 짧고 둥근 다리, 손가락 없음",
        "- 눈은 짧은 가로 대시(ㅡ), 코입은 Y자 코 + 세로 인중선 + ㅅ자 입, 주둥이는 한 단계 진한 타원",
        "- 굵고 살짝 삐뚤한 암갈색 외곽선(캐릭터 키의 약 2%), 끝이 둥근 선",
        "- 명암 없는 평면 색연필 채색, 채도 낮은 따뜻한 파스텔, 3D·그라데이션·광택 금지",
        f"- 색: {colors}",
        "- 남편의 안경(둥근 모서리의 가로로 긴 사각 뿔테)과 아내의 분홍 리본(머리 왼쪽 위)은 형태·위치 유지",
        "- 더 세련되게 다듬지 말 것. 아마추어 손그림 느낌 유지",
        "출력: 캐릭터 한 장면만, 글자 없음, 단색(크림색 #fdf6ed) 배경 또는 투명 배경, 정사각형, 캐릭터가 화면의 70% 이상",
    ]
    return "\n".join(lines)
