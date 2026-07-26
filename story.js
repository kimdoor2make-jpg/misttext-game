// 스토리 단일 소스 — editor.html에서 편집·내보내기
window.STORY_DATA = {
 "nodes": [
  {
   "id": "cc_parent",
   "ending": false,
   "text": "운명은 태어난 화롯가에서 첫 장작을 얻는다.\n 어느 왕국의 변두리, 안개가 아직 먼 이야기이던 시절 — 당신은 태어났다.\n 당신의 부모는 어떤 사람이었는가?",
   "choices": [
    {
     "t": "국경 마을의 대장장이",
     "check": "",
     "s": "cc_youth",
     "f": "cc_youth",
     "sd": {
      "distset": -1,
      "str": 3,
      "maxhp": 2,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "아버지의 낡은 대장 망치",
     "lead": "대장간의 열기와 쇠 두드리는 소리가 당신의 자장가였다. 남들보다 이른 나이에 팔뚝에 근육이 앉았다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "궁정 마법사의 탑지기",
     "check": "",
     "s": "cc_youth",
     "f": "cc_youth",
     "sd": {
      "distset": -1,
      "mag": 3,
      "maxmp": 4,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "마력 잔재가 밴 지팡이 조각",
     "lead": "탑 꼭대기의 밤은 별보다 마법 불빛이 더 밝았다. 당신은 옹알이보다 먼저 주문의 억양을 흉내 냈다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "수도원의 필사 학자",
     "check": "",
     "s": "cc_youth",
     "f": "cc_youth",
     "sd": {
      "distset": -1,
      "int": 3,
      "maxmp": 2,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "여백까지 주석이 빼곡한 고서",
     "lead": "수도원의 양피지 냄새 속에서 자랐다. 당신에게 글자는 그림이자 유일한 친구였다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "숲가의 사냥꾼",
     "check": "",
     "s": "cc_youth",
     "f": "cc_youth",
     "sd": {
      "distset": -1,
      "agi": 3,
      "gold": 3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "잘 손질된 사냥칼",
     "lead": "숲의 소리를 읽는 법을 걷기보다 먼저 배웠다. 당신의 발은 마른 가지 하나 밟지 않았다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "떠도는 유랑 악단",
     "check": "",
     "s": "cc_youth",
     "f": "cc_youth",
     "sd": {
      "distset": -1,
      "tal": 2,
      "luck": 2,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "칠이 벗겨진 낡은 류트",
     "lead": "수레 위에서 잠들고 낯선 마을에서 눈을 떴다. 박수와 야유를 함께 들으며 자랐다.",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "cc_parent.png",
   "imgprompt": "humble medieval cottage interior at night, family gathered around a hearth fire, warm ember glow, parent silhouettes, a cradle in the corner"
  },
  {
   "id": "cc_youth",
   "ending": false,
   "text": "그렇게 유년이 지나갔다.\n 열다섯이 된 당신은, 하루의 대부분을 무엇에 쏟으며 보냈는가?",
   "choices": [
    {
     "t": "울타리 밖에서의 검술 수련",
     "check": "",
     "s": "cc_adult",
     "f": "cc_adult",
     "sd": {
      "distset": -1,
      "str": 2,
      "maxhp": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "이 빠진 연습용 검",
     "lead": "울타리 밖 공터에 흘린 땀만큼, 당신의 팔은 단단해지고 검은 손에 익었다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "낡은 주문서를 몰래 베껴 쓰기",
     "check": "",
     "s": "cc_adult",
     "f": "cc_adult",
     "sd": {
      "distset": -1,
      "mag": 2,
      "maxmp": 3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "반쯤 그을린 주문 필사본",
     "lead": "촛불 아래 몰래 베낀 문양들이 손끝에 새겨졌다. 마력이 당신의 말을 알아듣기 시작했다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "도서관의 고서 탐독",
     "check": "",
     "s": "cc_adult",
     "f": "cc_adult",
     "sd": {
      "distset": -1,
      "int": 2,
      "maxmp": 1,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "여러 번 접힌 낡은 지도",
     "lead": "먼지 쌓인 책장 사이에서, 당신은 세상을 책으로 먼저 여행했다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "뒷골목 심부름과 지붕 타기",
     "check": "",
     "s": "cc_adult",
     "f": "cc_adult",
     "sd": {
      "distset": -1,
      "agi": 2,
      "gold": 3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "소매치기용 가는 단검",
     "lead": "골목의 그늘과 지붕의 경사가 당신의 놀이터였다. 아무도 당신이 지나간 것을 눈치채지 못했다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "축제 무대에서 노래하기",
     "check": "",
     "s": "cc_adult",
     "f": "cc_adult",
     "sd": {
      "distset": -1,
      "tal": 2,
      "luck": 1,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "관객이 던져 준 은화 주머니",
     "lead": "무대의 떨림과 관객의 눈빛에 중독됐다. 당신의 목소리는 사람을 붙드는 법을 익혔다.",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "cc_youth.png",
   "imgprompt": "medieval village at dusk, a teenager practicing alone outside a wooden fence, wooden sword stuck in ground, scattered books and tools"
  },
  {
   "id": "cc_adult",
   "ending": false,
   "text": "그 시절이 당신을 빚어 놓았다.\n 어른이 된 당신은, 무엇으로 하루의 빵을 벌었는가?",
   "choices": [
    {
     "t": "국경 수비대의 용병",
     "check": "",
     "s": "cc_reason",
     "f": "cc_reason",
     "sd": {
      "distset": -1,
      "str": 2,
      "maxhp": 3,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "수비대 지급 장창",
     "lead": "국경의 진창에서 창을 쥐고 밥을 벌었다. 살아남는 법과, 살아남지 못하는 이들을 지켜보는 법을 배웠다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "탑의 견습 마법사",
     "check": "",
     "s": "cc_reason",
     "f": "cc_reason",
     "sd": {
      "distset": -1,
      "mag": 3,
      "maxmp": 4,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "견습 인장이 박힌 로브",
     "lead": "탑의 서열 맨 아래에서 잔심부름과 주문을 함께 익혔다. 로브 자락엔 늘 잉크와 재가 묻어 있었다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "영주청의 필경사",
     "check": "",
     "s": "cc_reason",
     "f": "cc_reason",
     "sd": {
      "distset": -1,
      "int": 2,
      "gold": 3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "봉랍과 인장 세트",
     "lead": "영주청의 차가운 책상에서 남의 운명을 대신 받아 적었다. 잉크 밑에 감춰진 것을 읽는 눈이 생겼다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "주사위를 굴리는 도박꾼",
     "check": "",
     "s": "cc_reason",
     "f": "cc_reason",
     "sd": {
      "distset": -1,
      "luck": 3,
      "gold": 4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "무게가 묘하게 치우친 주사위 한 쌍",
     "lead": "주사위와 함께 뜨고 지는 나날이었다. 운을 믿지 않으면서도, 운으로 먹고살았다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "선술집의 음유시인",
     "check": "",
     "s": "cc_reason",
     "f": "cc_reason",
     "sd": {
      "distset": -1,
      "tal": 3,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "잘 길든 여행용 류트",
     "lead": "선술집마다 당신의 노래가 남았다. 사람들이 어떤 이야기를 사랑하는지 당신은 누구보다 잘 알았다.",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "cc_adult.png",
   "imgprompt": "busy medieval town street, tradespeople at work, mercenary post, scribe desk and tavern signboard along the road"
  },
  {
   "id": "cc_reason",
   "ending": false,
   "text": "그렇게 당신은 어른이 되었다. 그리고 어느 밤, 등불을 끄고 조용히 문고리를 잡았다.\n 무엇이 당신을 길 위로 이끌었는가?\n — 이 선택부터, 운명은 온전히 당신의 것이다.",
   "choices": [
    {
     "t": "가족을 해친 자에 대한 복수",
     "check": "",
     "s": "w1_road",
     "f": "w1_road",
     "sd": {
      "distset": -1,
      "str": 1,
      "maxhp": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "revenge",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "원수의 인상착의를 적은 쪽지",
     "lead": "가슴에서 지운 적 없는 이름 하나를 품고, 당신은 문을 닫았다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "금지된 마법서가 부르는 소리",
     "check": "",
     "s": "w1_road",
     "f": "w1_road",
     "sd": {
      "distset": -1,
      "mag": 1,
      "maxmp": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "grimoire",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "찢겨 나온 마법서 한 장",
     "lead": "당신을 부르는 책의 속삭임을 따라, 익숙한 화롯가를 등졌다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "세상의 진실을 향한 갈증",
     "check": "",
     "s": "w1_road",
     "f": "w1_road",
     "sd": {
      "distset": -1,
      "int": 1,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "truth",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "봉인된 밀서",
     "lead": "누구도 말해 주지 않는 것을 알고 싶어서, 당신은 길 위에 섰다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "내 이름 위에 붙은 수배령",
     "check": "",
     "s": "w1_road",
     "f": "w1_road",
     "sd": {
      "distset": -1,
      "agi": 1,
      "luck": 1,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "wanted",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "위조한 통행증",
     "lead": "이름이 수배지에 오른 그 밤, 당신은 이름을 두고 떠나기로 했다.",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "더 큰 무대를 향한 꿈",
     "check": "",
     "s": "w1_road",
     "f": "w1_road",
     "sd": {
      "distset": -1,
      "tal": 2,
      "gold": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "stage",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "첫 무대의 빛바랜 초대장",
     "lead": "이 좁은 마을이 담기엔 당신의 꿈이 너무 컸다. 더 큰 무대가 어딘가에서 기다리고 있었다.",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "cc_reason.png",
   "imgprompt": "lone traveler quietly closing a wooden door at night, empty moonlit road ahead, small bundle on shoulder, one last look back"
  },
  {
   "id": "forgotten",
   "text": "시야가 좁아지고, 소리가 멀어졌다.\n 누군가 당신의 이름을 부르는 것 같았지만, 그것이 당신의 이름이었는지는 이제 알 수 없다.\n ……며칠 뒤, 보급 기지 게시판의 전사자 명단에 한 줄이 추가되었다. 사람들은 그 앞을 바쁘게 지나쳐 갔다.",
   "ending": true,
   "choices": [
    {
     "t": "다른 삶으로 다시 시작한다",
     "check": "",
     "s": "cc_parent",
     "f": "cc_parent",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "forgotten.png",
   "imgprompt": "rain-soaked wooden notice board at a war camp, long casualty list on parchment, soldiers walking past without looking"
  },
  {
   "id": "w1_road",
   "text": "브란과 카렐, 두 왕국의 전쟁은 스물여섯 해째다. 국경의 회색 들판은 언제부턴가 \"잿날\"이라 불린다.\n 일자리든, 도망이든, 소문이든 — 길은 결국 모두를 국경으로 데려간다. 당신도 그랬다.\n 국경으로 향하는 길목에서 당신은 피난 행렬과 마주쳤다. 진창에 빠진 수레 하나, 수레 밑에서 우는 아이 하나, 그리고 그걸 그냥 지나치는 수백 개의 지친 발.",
   "ending": false,
   "choices": [
    {
     "t": "진창에 어깨를 넣고 수레를 밀어 올린다",
     "check": "str",
     "s": "w1_help",
     "f": "w1_help_fail",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "hp": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "갈 길이 멀다. 행렬을 앞질러 걷는다",
     "check": "",
     "s": "w1_wound",
     "f": "w1_wound",
     "sd": {
      "distset": -1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "병사들의 검문을 피해 행렬 한가운데로 숨어든다",
     "check": "",
     "s": "w1_hide",
     "f": "w1_hide",
     "sd": {
      "distset": -1,
      "luck": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "wanted",
     "setflag": "hid_in_crowd",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_road.png",
   "imgprompt": "grey ashen plains under overcast sky, long refugee column on a muddy road, ox cart stuck in mud, distant smoke on horizon"
  },
  {
   "id": "w1_help",
   "text": "수레가 진창에서 뽑혀 나오자 늙은 여인이 당신의 소매를 붙잡았다.\n \"이름이 뭔가, 젊은이. 은인의 이름은 알고 있어야지.\"\n 행렬의 지친 눈들이 일제히 당신을 향했다.",
   "ending": false,
   "choices": [
    {
     "t": "내 이름을 말해준다",
     "check": "",
     "s": "w1_wound",
     "f": "w1_wound",
     "sd": {
      "distset": -1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "told_name",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"지나가던 사람입니다.\" — 이름 없이 떠난다",
     "check": "",
     "s": "w1_wound",
     "f": "w1_wound",
     "sd": {
      "distset": -1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "stayed_nameless",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_help.png",
   "imgprompt": "traveler pushing a mud-stuck cart free on a refugee road, grateful old woman reaching out, tired refugees watching"
  },
  {
   "id": "w1_help_fail",
   "text": "수레는 꿈쩍도 하지 않았고, 당신은 진창에 무릎까지 빠졌다.\n 행렬 뒤편에서 병사 둘이 다가와 말없이 수레를 함께 밀었다. 수레는 그제야 움직였다.\n \"혼자 다 하려는 놈이 제일 먼저 죽지.\" 병사가 웃으며 당신의 어깨를 쳤다.",
   "ending": false,
   "choices": [
    {
     "t": "진흙을 털고 함께 걷는다",
     "check": "",
     "s": "w1_wound",
     "f": "w1_wound",
     "sd": {
      "distset": -1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_help_fail.png",
   "imgprompt": "two soldiers helping a mud-covered traveler push a cart on a rainy road, wry tired smiles"
  },
  {
   "id": "w1_hide",
   "text": "당신은 고개를 숙이고 행렬 한가운데로 스며들었다. 검문소의 병사가 명부를 넘기는 소리가 지척에서 들렸다.\n 그때, 옆에서 걷던 노인이 아무 말 없이 제 담요를 당신의 어깨에 둘러 주었다.\n 노인은 앞만 보며 낮게 말했다. \"잿날까지 가면 아무도 얼굴 따위 안 봐. 거기선 다들 새 이름으로 살거든.\"",
   "ending": false,
   "choices": [
    {
     "t": "담요 속에서 고개를 끄덕인다",
     "check": "",
     "s": "w1_wound",
     "f": "w1_wound",
     "sd": {
      "distset": -1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_hide.png",
   "imgprompt": "refugee column passing a military checkpoint, hooded figure hidden in the crowd, old man draping a blanket over their shoulders"
  },
  {
   "id": "w1_camp",
   "text": "해 질 무렵, 국경 보급 기지에 닿았다. 천막과 목책, 화톳불, 그리고 벽보 가득한 게시판.\n 징집관이 새로 온 이들을 향해 외치고 있었다. \"브란의 아들딸들! 서명 한 번이면 밥과 침상과 은화가 나온다! 영웅이 될 기회는 덤이고!\"\n 게시판에는 전사자 명단과 수배 전단, 그리고 부대 배속 명부가 나란히 붙어 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "지원서에 서명한다",
     "check": "",
     "s": "w1_role",
     "f": "w1_role",
     "sd": {
      "distset": -1,
      "gold": 3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "위조한 통행증을 내밀어 신분을 숨기고 서명한다",
     "check": "",
     "s": "w1_role",
     "f": "w1_role",
     "sd": {
      "distset": -1,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "hidden_identity",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "위조한 통행증",
     "usebonus": ""
    },
    {
     "t": "서명 대신 짐꾼 일을 구한다 — 전쟁의 가장자리에 남는다",
     "check": "",
     "s": "w1_porter",
     "f": "w1_porter",
     "sd": {
      "distset": -1,
      "gold": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "no_sign",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "명부에서 그자의 부대를 찾는다",
     "check": "",
     "s": "w1_revenge",
     "f": "w1_revenge",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "revenge",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_camp.png",
   "imgprompt": "frontier supply camp at sunset, palisade and tents, bonfires, recruitment officer shouting atop a crate, crowded notice board"
  },
  {
   "id": "w1_revenge",
   "text": "손가락이 명부를 훑어 내려가다 멈췄다.\n 그 이름. 가족을 해치고도 처벌 대신 훈장을 받은 그 이름이, 동부 전선 지휘관 명단에 있었다.\n 심장이 느리고 무겁게 뛰었다. 전쟁은 갑자기 당신의 전쟁이 되었다.",
   "ending": false,
   "choices": [
    {
     "t": "떨리는 손으로 지원서에 서명한다",
     "check": "",
     "s": "w1_role",
     "f": "w1_role",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "revenge_lead",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_revenge.png",
   "imgprompt": "a hand tracing names on a military roster nailed to a board, torchlight, knuckles white with tension"
  },
  {
   "id": "w1_porter",
   "text": "\"서명은 됐고, 등짐이나 지겠습니다.\"\n 보급관은 어깨를 으쓱하고 당신에게 짐표를 던졌다. 화살 다발, 붕대 상자, 곡괭이.\n 밤새 목책 안팎을 오가며 당신은 기지의 구조를, 병사들의 얼굴을, 그리고 그들이 밤에만 하는 이야기를 알게 되었다.",
   "ending": false,
   "choices": [
    {
     "t": "막사 뒤에서 쪽잠을 청한다",
     "check": "",
     "s": "w1_night",
     "f": "w1_night",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_porter.png",
   "imgprompt": "night supply camp, a porter carrying arrow bundles between tents, soldiers whispering by low fires"
  },
  {
   "id": "w1_role",
   "text": "서명이 끝나자 상사 하나가 당신을 위아래로 훑었다.\n \"손 보자. …그래, 넌 어디 쓸까.\"\n 배속을 정할 시간이다.",
   "ending": false,
   "choices": [
    {
     "t": "창검병 — 방패벽의 맨 앞줄",
     "check": "",
     "s": "w1_drill",
     "f": "w1_drill",
     "sd": {
      "distset": -1,
      "str": 1,
      "maxhp": 2,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "role_blade",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "전장 술사 보조 — 부적과 결계 나르기",
     "check": "",
     "s": "w1_drill",
     "f": "w1_drill",
     "sd": {
      "distset": -1,
      "mag": 1,
      "maxmp": 3,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "role_ward",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "정찰조 — 잿날의 안개 속을 걷는 눈",
     "check": "",
     "s": "w1_drill",
     "f": "w1_drill",
     "sd": {
      "distset": -1,
      "agi": 1,
      "luck": 1,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "role_scout",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "종군 서기 — 명령서와 전사자 명단을 쓰는 손",
     "check": "",
     "s": "w1_drill",
     "f": "w1_drill",
     "sd": {
      "distset": -1,
      "int": 2,
      "dist": -5
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "role_scribe",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_role.png",
   "imgprompt": "army quartermaster inspecting recruits in a row: spearman with shield, rune stones on a cart, scout cloak, scribe with ledger"
  },
  {
   "id": "w1_night",
   "text": "화톳불 곁, 고참 병사 하나가 술잔 대신 물주전자를 돌리며 물었다.\n \"새 얼굴이군. 왜 왔나, 여기까지.\"\n 불빛에 비친 얼굴들이 당신의 대답을 기다렸다.",
   "ending": false,
   "choices": [
    {
     "t": "집을 나온 진짜 이유를 짧게, 사실대로 말한다",
     "check": "",
     "s": "w1_watch",
     "f": "w1_watch",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "answered_true",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"영웅이 되러 왔지.\" — 사람들이 좋아할 대답을 한다",
     "check": "",
     "s": "w1_watch",
     "f": "w1_watch",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "answered_hero",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "대답 대신 불씨만 바라본다",
     "check": "",
     "s": "w1_watch",
     "f": "w1_watch",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "answered_silence",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_night.png",
   "imgprompt": "soldiers around a campfire at night passing a water kettle, one newcomer being asked a question, firelit weathered faces"
  },
  {
   "id": "w1_alarm",
   "text": "대답이 채 식기도 전에, 서쪽 망루에서 종이 미친 듯이 울렸다.\n \"야습이다!! 카렐군이다!!\"\n 화톳불이 걷어차여 꺼지고, 어둠 속에서 화살이 비처럼 쏟아지기 시작했다. 목책 한쪽이 불타며 무너지는 소리.",
   "ending": false,
   "choices": [
    {
     "t": "무기를 잡고 무너진 목책을 막아선다",
     "check": "str",
     "s": "w1_stand",
     "f": "w1_hurt",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "hp": -4
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": "이 빠진 연습용 검:10;수비대 지급 장창:15;아버지의 낡은 대장 망치:10"
    },
    {
     "t": "연기와 어둠을 틈타 적의 측면으로 돌아간다",
     "check": "agi",
     "s": "w1_flank",
     "f": "w1_hurt",
     "sd": {
      "distset": -1,
      "agi": 1
     },
     "fd": {
      "distset": -1,
      "hp": -4
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": "소매치기용 가는 단검:12;잘 손질된 사냥칼:15"
    },
    {
     "t": "무너지는 결계석에 손을 얹고 마력을 쏟아붓는다 (마력 3)",
     "check": "mag",
     "s": "w1_wardhold",
     "f": "w1_hurt",
     "sd": {
      "distset": -1,
      "mag": 1
     },
     "fd": {
      "distset": -1,
      "hp": -3
     },
     "cost": 0,
     "mcost": 3,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": "마력 잔재가 밴 지팡이 조각:12;견습 인장이 박힌 로브:15;찢겨 나온 마법서 한 장:10"
    }
   ],
   "img": "w1_alarm.png",
   "imgprompt": "night raid on a palisade camp, arrows raining from darkness, burning watchtower, soldiers scrambling with torches"
  },
  {
   "id": "w1_stand",
   "text": "당신은 무너진 목책의 틈, 가장 좁은 곳에 버티고 섰다.\n 어둠 속에서 밀려오는 그림자들을 하나, 둘 — 셀 수 없게 될 때까지 밀어냈다.\n 등 뒤에서 피난민들의 비명이 잦아들고, 병사들이 전열을 재정비할 시간을 벌었다.",
   "ending": false,
   "choices": [
    {
     "t": "숨을 고르며 틈을 지킨다",
     "check": "",
     "s": "w1_rally",
     "f": "w1_rally",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_stand.png",
   "imgprompt": "lone fighter holding the breach of a broken palisade against shadowy attackers, night battle, drifting embers"
  },
  {
   "id": "w1_flank",
   "text": "당신은 불타는 천막의 연기를 방패 삼아 목책 밖으로 미끄러져 나갔다.\n 적의 등 뒤, 화살을 재던 궁수들의 줄이 보였다. 당신이 어둠 속에서 덮치자 줄이 무너졌고, 쏟아지던 화살비가 뚝 그쳤다.",
   "ending": false,
   "choices": [
    {
     "t": "어둠 속에서 다음 표적을 찾는다",
     "check": "",
     "s": "w1_rally",
     "f": "w1_rally",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_flank.png",
   "imgprompt": "cloaked figure slipping through smoke behind an enemy archer line at night, moment before a surprise strike"
  },
  {
   "id": "w1_wardhold",
   "text": "금이 가던 결계석이 당신의 마력을 삼키고 다시 빛을 냈다.\n 푸른 막이 화살을 튕겨내는 소리가 우박 소리 같았다. 결계 아래로 피난민들이 기어들어 왔다.\n 술사장이 당신을 돌아보았다. \"너, 이름이 뭐야. 아니 — 나중에. 버텨!\"",
   "ending": false,
   "choices": [
    {
     "t": "이를 악물고 결계를 유지한다",
     "check": "",
     "s": "w1_rally",
     "f": "w1_rally",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_wardhold.png",
   "imgprompt": "mage hands pressed on a cracked glowing ward stone, blue translucent barrier deflecting arrows over cowering refugees"
  },
  {
   "id": "w1_hurt",
   "text": "어둠 속에서 무언가가 당신을 후려쳤고, 세상이 한 바퀴 돌았다.\n 진흙 속에서 정신을 차렸을 때, 전투는 아직 끝나지 않았다. 몸이 무겁다. 하지만 아직 움직인다.",
   "ending": false,
   "choices": [
    {
     "t": "피를 닦고 일어선다",
     "check": "",
     "s": "w1_rally",
     "f": "w1_rally",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_hurt.png",
   "imgprompt": "wounded soldier rising from the mud during a night battle, blurred fighting in the background, gritted teeth"
  },
  {
   "id": "w1_choice",
   "text": "혼전의 한가운데, 두 개의 비명이 동시에 들렸다.\n 하나 — 불타는 망루 아래 깔린 어린 병사. \"살려…주세요…\"\n 하나 — 언덕 위 지휘관의 고함. \"군기(軍旗)가 넘어간다!! 깃발을 지켜라!! 깃발이 우선이다!!\"\n 몸은 하나다.",
   "ending": false,
   "choices": [
    {
     "t": "망루로 달려가 병사를 꺼낸다",
     "check": "",
     "s": "w1_save",
     "f": "w1_save",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saved_soldier",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "언덕으로 달려가 군기를 지킨다",
     "check": "",
     "s": "w1_banner",
     "f": "w1_banner",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saved_banner",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_choice.png",
   "imgprompt": "night battlefield, burning collapsed watchtower with a trapped young soldier on one side, army banner falling on a hill on the other side"
  },
  {
   "id": "w1_save",
   "text": "불붙은 들보를 밀어내고, 당신은 어린 병사를 끌어냈다. 소년은 연기 속에서 당신의 옷자락을 놓지 않았다.\n \"이름이… 이름이 뭡니까. 나중에, 꼭 갚을게요.\"\n 등 뒤에서 군기가 넘어가는 소리와 지휘관의 욕설이 들렸다. 그리고 그 순간 — 쓰러진 깃대에 걸려 넘어진 카렐군 돌격대장의 목덜미가, 정확히 당신의 발 앞에 굴러 들어왔다.",
   "ending": false,
   "choices": [
    {
     "t": "놓치지 않고 제압한다",
     "check": "str",
     "s": "w1_feat",
     "f": "w1_feat_luck",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "luck": 1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_save.png",
   "imgprompt": "rescuer pulling a young soldier out from under burning timbers, sparks flying, tower collapsing behind"
  },
  {
   "id": "w1_banner",
   "text": "당신은 언덕을 뛰어올라 넘어가는 깃대를 붙잡았다. 잿날의 바람에 브란의 깃발이 다시 펼쳐졌다.\n 병사들이 그 깃발을 보고 함성을 지르며 결집했다. 교과서 같은 순간이었다. 지휘관이 만족스럽게 고개를 끄덕였다.\n 다만 — 불타는 망루 쪽의 비명이, 어느 순간부터 들리지 않았다.",
   "ending": false,
   "choices": [
    {
     "t": "결집한 병사들과 함께 역습을 이끈다",
     "check": "str",
     "s": "w1_feat",
     "f": "w1_feat_luck",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "luck": 1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_banner.png",
   "imgprompt": "warrior raising a fallen army banner upright on a hill at night, soldiers rallying below, wind and embers"
  },
  {
   "id": "w1_feat",
   "text": "그날 밤 카렐군의 야습은 실패로 끝났다. 그리고 혼전의 한복판에서 적 돌격대장을 쓰러뜨린 이가 있다는 이야기가, 해도 뜨기 전에 기지 전체에 퍼졌다.\n 당신이 한 일은 분명 그 절반쯤이었다. 나머지 절반은 어둠과 우연과 남들의 몫이었는데 —\n 이야기 속에서 그 절반들은 전부 당신의 것이 되어 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "젖은 장작 냄새 속에서 아침을 맞는다",
     "check": "",
     "s": "w1_bury",
     "f": "w1_bury",
     "sd": {
      "distset": -1,
      "dist": -10
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_feat.png",
   "imgprompt": "dawn after battle over a ruined camp, soldiers pointing in awe at one weary figure, defeated enemy champion on the ground"
  },
  {
   "id": "w1_feat_luck",
   "text": "솔직히 말하면, 발이 미끄러졌다. 넘어지며 휘두른 팔이 하필 적 돌격대장의 투구를 후려쳤고, 그가 정신을 잃고 쓰러진 자리가 하필 브란 병사들 한복판이었다.\n 전투가 끝났을 때, 사람들은 당신이 \"맨손으로 적장을 때려눕혔다\"고 말하고 있었다.\n 정정할 틈은 없었다. 다들 그 이야기를 너무 좋아했으니까.",
   "ending": false,
   "choices": [
    {
     "t": "얼떨떨한 채로 아침을 맞는다",
     "check": "",
     "s": "w1_bury",
     "f": "w1_bury",
     "sd": {
      "distset": -1,
      "dist": -10
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_feat_luck.png",
   "imgprompt": "chaotic lucky moment in battle, enemy champion knocked out cold by a stumbling recruit, nearby soldiers frozen in surprise"
  },
  {
   "id": "w1_after",
   "text": "아침, 잿빛 안개가 걷히기도 전에 사령부의 문장(紋章)을 단 마차가 기지에 들어왔다.\n 붉은 망토의 참모가 당신을 찾아와 정중히 고개를 숙였다. \"어젯밤의 영웅을 뵙습니다. 사령부에서 모시라는 명입니다.\"\n 등 뒤에서 병사들이 수군거렸다. 당신의 무용담은 하룻밤 새 세 배쯤 자라 있었다 — 당신이 하지 않은 말과, 하지 않은 일들로.",
   "ending": false,
   "choices": [
    {
     "t": "마차에 오른다 — 영웅이 되러",
     "check": "",
     "s": "w1_end",
     "f": "w1_end",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "ride_proud",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "마차에 오르며, 부풀려진 이야기를 한 번 정정해 본다",
     "check": "",
     "s": "w1_end",
     "f": "w1_end",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "ride_honest",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_after.png",
   "imgprompt": "morning mist, ornate command carriage entering a battered camp, red-cloaked officer bowing to a bewildered common soldier"
  },
  {
   "id": "w1_end",
   "text": "\"정정은 사령부에 가서 하셔도 됩니다.\" 참모는 부드럽게 웃었다. \"어차피 사람들은 믿고 싶은 이야기를 믿으니까요.\"\n 마차가 잿날의 들판을 벗어난다. 창밖으로, 어젯밤 당신이 지나온 자리들이 천천히 멀어졌다.\n 당신은 영웅이 되러 간다. 그것이 당신이 집을 나온 이유였던가 — 문득, 그 밤의 문소리가 떠올랐다.\n\n — 1장 「잿날의 들판」 끝 —",
   "ending": false,
   "choices": [
    {
     "t": "사령부의 도시로 — 2장 「만들어지는 영웅」",
     "check": "",
     "s": "w2_intro",
     "f": "w2_intro",
     "sd": {
      "distset": 50
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_end.png",
   "imgprompt": "view through a carriage window of grey plains rolling past, faint reflection of a thoughtful soldier on the glass"
  },
  {
   "id": "w2_intro",
   "text": "마차는 사흘을 달려 후방의 성채 도시 발크루아에 닿았다.\n 전쟁에서 가장 먼 곳에서, 전쟁이 가장 크게 울리고 있었다. 거리마다 모병 깃발, 벽마다 승전보, 광장마다 당신의 이름.\n 당신이 도착하기도 전에, 당신의 이야기가 먼저 도착해 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "참모를 따라 사령부 본영으로 들어선다",
     "check": "",
     "s": "w2_firstday",
     "f": "w2_firstday",
     "sd": {
      "distset": -1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"그 이야기, 절반은 사실이 아니오.\" — 한 번 더 정정을 시도한다",
     "check": "",
     "s": "w2_honest",
     "f": "w2_honest",
     "sd": {
      "distset": -1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "honest_twice",
     "reqflag": "ride_honest",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_intro.png",
   "imgprompt": "medieval fortress city street with war propaganda banners and recruitment flags, cheering crowd greeting an arriving carriage, tall stone walls"
  },
  {
   "id": "w2_honest",
   "text": "참모는 걸음을 멈추지 않은 채 웃었다.\n \"각하, 사실이 뭐가 중요합니까. 사람들은 이미 그 이야기를 사랑하는걸요.\n 이제 그 이야기가 각하를 먹여 살리고, 각하가 그 이야기를 먹여 살리는 겁니다. 서로 잘 지내보시죠.\"\n 당신은 처음으로 생각했다 — 이야기는 어쩌면, 사람을 먹고 자라는 짐승일지도 모른다고.",
   "ending": false,
   "choices": [
    {
     "t": "본영으로 들어선다",
     "check": "",
     "s": "w2_firstday",
     "f": "w2_firstday",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_honest.png",
   "imgprompt": "red-cloaked officer smiling while walking through a grand banner-lined hallway, weary hero walking beside him"
  },
  {
   "id": "w2_portrait",
   "text": "본영 대회랑에서 궁정화가가 기다리고 있었다. 모병소마다 걸릴 초상화라 했다.\n 사흘 뒤, 천이 걷혔다. 화폭 속에는 태양을 등지고 선 거인이 있었다. 턱은 더 각지고, 어깨는 더 넓고, 눈은 흔들린 적이 없어 보였다.\n 잘 그린 그림이었다. 문제는 단 하나 — 그것은 당신이 아니었다.",
   "ending": false,
   "choices": [
    {
     "t": "\"훌륭하군.\" — 그대로 걸게 한다",
     "check": "",
     "s": "w2_sitting",
     "f": "w2_sitting",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "portrait_fake",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"닮게 고쳐 주시오.\" — 화가와 마주 앉는다",
     "check": "",
     "s": "w2_portrait_fix",
     "f": "w2_portrait_fix",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "portrait_true",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_portrait.png",
   "imgprompt": "grand hall, court painter unveiling an oversized heroic portrait, the real model standing small before it, the painting does not resemble him"
  },
  {
   "id": "w2_portrait_fix",
   "text": "화가는 뜻밖에도 반가운 얼굴을 했다.\n \"고쳐 달라는 분은 처음입니다. 다들 더 크게, 더 빛나게, 만 말씀하시죠.\"\n 그는 밤새 눈가의 피로와 진창의 흉터를 다시 그려 넣었다. 완성된 그림은 덜 웅장했고, 더 사람이었다.\n \"이건 모병소엔 안 걸릴 겁니다.\" 화가가 말했다. \"제 화실에 걸어 두죠. 진짜는 언젠가 값이 오르거든요.\"",
   "ending": false,
   "choices": [
    {
     "t": "화가와 악수하고 회랑을 나선다",
     "check": "",
     "s": "w2_sitting",
     "f": "w2_sitting",
     "sd": {
      "distset": -1,
      "tal": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_portrait_fix.png",
   "imgprompt": "candlelit painter studio at night, artist reworking a portrait adding scars and tired eyes, small honest painting on easel"
  },
  {
   "id": "w2_recital",
   "text": "저녁, 대연회장에서 음유시인이 「잿날의 영웅가」를 불렀다.\n 노래 속의 당신은 혼자서 백 명을 베고, 무너지는 망루를 어깨로 받치고, 번개 속에서 군기를 세웠다.\n 홀 안의 모두가 노래 속 사내를 사랑하고 있었다 — 당신의 이름을 가진, 당신이 아닌 사내를.",
   "ending": false,
   "choices": [
    {
     "t": "박수에 화답하며 잔을 든다",
     "check": "",
     "s": "w2_feastend",
     "f": "w2_feastend",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "cheered_lie",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "노래에 없는 것 — 그날 망루 아래의 비명을 기억한다",
     "check": "",
     "s": "w2_rec_soldier",
     "f": "w2_rec_soldier",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "saved_soldier",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "깃발 장면만은 진짜다. 그런데 왜 이토록 낯선가",
     "check": "",
     "s": "w2_rec_banner",
     "f": "w2_rec_banner",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "saved_banner",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "시인의 류트를 빌려, 내 입으로 그날 밤을 부른다",
     "check": "tal",
     "s": "w2_stage_true",
     "f": "w2_stage_flop",
     "sd": {
      "distset": -1,
      "tal": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "stage",
     "setflag": "took_stage",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_recital.png",
   "imgprompt": "medieval banquet hall, bard with lute performing a heroic ballad to applauding nobles, tapestries and candles, the hero seated with a goblet looking uneasy"
  },
  {
   "id": "w2_rec_soldier",
   "text": "그날 밤 당신은 깃발이 아니라 비명을 골랐다. 노래는 그 선택을 지웠다.\n 연회가 끝난 뒤, 당신은 시인을 불러 세워 낮게 말했다. \"망루 아래 병사가 하나 있었소. 노래에 넣어 주시오. 이름은 몰라도 — 비명은 있었다고.\"\n 시인은 한참 당신을 바라보다 답했다. \"…그 소절은 공짜로 써 드리죠.\"",
   "ending": false,
   "choices": [
    {
     "t": "시인의 어깨를 짚고 홀을 나선다",
     "check": "",
     "s": "w2_feastend",
     "f": "w2_feastend",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "bard_verse",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_rec_soldier.png",
   "imgprompt": "after the banquet, hero speaking quietly with a bard in an emptied hall, single candle between them"
  },
  {
   "id": "w2_rec_banner",
   "text": "깃발은 분명 당신이 세웠다. 그날의 함성도 진짜였다.\n 그런데 노래 속 그 장면에는 냄새가 없었다. 타는 살 냄새도, 진흙 냄새도. 비명이 지워진 전장은 축제와 구별되지 않았다.\n 당신은 박수 소리 한가운데서, 아주 조용한 곳에 혼자 서 있는 기분이 들었다.",
   "ending": false,
   "choices": [
    {
     "t": "잔을 내려놓고 자리를 뜬다",
     "check": "",
     "s": "w2_feastend",
     "f": "w2_feastend",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_rec_banner.png",
   "imgprompt": "hero standing alone amid an applauding banquet crowd, warm light on everyone else, colder light on him, detached expression"
  },
  {
   "id": "w2_stage_true",
   "text": "류트는 낯설었지만, 이야기는 당신의 것이었다.\n 당신은 백 명을 베지 않았다고 노래했다. 무서웠다고, 발이 미끄러졌다고, 운이 좋았다고. 그리고 그 밤에도 사람들은 서로를 붙잡았다고.\n 홀이 조용해졌다 — 그리고 그 침묵은 어떤 박수보다 오래 울렸다.",
   "ending": false,
   "choices": [
    {
     "t": "류트를 시인에게 돌려준다",
     "check": "",
     "s": "w2_feastend",
     "f": "w2_feastend",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "sang_truth",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_stage_true.png",
   "imgprompt": "hero singing with a borrowed lute on a banquet stage, hushed and attentive audience, honest plain song, candlelight"
  },
  {
   "id": "w2_stage_flop",
   "text": "노래는 셋째 소절에서 흔들렸다. 취한 귀족 하나가 웃음을 터뜨렸고, 시인이 능숙하게 류트를 받아 노래를 원래의 「영웅가」로 되돌렸다.\n 사람들은 안도하며 다시 박수를 쳤다.\n 진실은 박자가 어렵다. 거짓은 언제나 부르기 쉬운 노래다.",
   "ending": false,
   "choices": [
    {
     "t": "구석 자리로 돌아가 잔을 비운다",
     "check": "",
     "s": "w2_feastend",
     "f": "w2_feastend",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_stage_flop.png",
   "imgprompt": "embarrassed performer faltering on a banquet stage, a drunk noble laughing, the bard smoothly taking back the lute"
  },
  {
   "id": "w2_faction",
   "text": "다음 날 아침, 세 장의 초대장이 도착했다.\n 하나는 금테 — 귀족원 의장의 만찬. 하나는 밀랍 얼룩 — 야전 지휘관들의 작전회의. 하나는 구겨진 종이 — 병사들과 피난민들의 술자리.\n 참모가 말했다. \"셋 다는 못 가십니다. 각하가 어느 자리에 앉는지를, 온 도시가 지켜볼 테니까요.\"",
   "ending": false,
   "choices": [
    {
     "t": "귀족원의 만찬으로 간다",
     "check": "",
     "s": "w2_noble",
     "f": "w2_noble",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "faction_noble",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "야전 지휘관들의 회의로 간다",
     "check": "",
     "s": "w2_field",
     "f": "w2_field",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "faction_field",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "병사들의 술자리로 간다",
     "check": "",
     "s": "w2_people",
     "f": "w2_people",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "faction_people",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_faction.png",
   "imgprompt": "three invitation letters on a wooden desk: a gilded envelope, a wax-stained field order, and a crumpled cheap paper, morning light"
  },
  {
   "id": "w2_noble",
   "text": "샹들리에 아래서 귀족들은 전쟁을 \"시장\"이라 불렀다.\n 곡물가, 무기 납품, 전후 국경선의 지분. 당신의 이름은 그 계산서 위에 찍히는 훌륭한 도장이 되었다.\n 의장이 잔을 들며 속삭였다. \"영웅은 우리가 만듭니다. 그리고 우리는 — 만든 것을 버리는 법도 알지요.\"",
   "ending": false,
   "choices": [
    {
     "t": "미소로 잔을 받아 든다",
     "check": "",
     "s": "w2_street",
     "f": "w2_street",
     "sd": {
      "distset": -1,
      "gold": 8,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_noble.png",
   "imgprompt": "opulent candlelit noble banquet, aristocrats toasting over maps and ledgers beneath a chandelier, gold and shadows"
  },
  {
   "id": "w2_field",
   "text": "돌덩이를 지도 위에 올려놓은 회의였다. 훈장도, 연설도 없었다.\n \"영웅 나리, 낭송회는 재미있었소?\" 늙은 지휘관이 비꼬았다 — 그러고는 지도의 한 지점을 짚었다. \"여기서 애들이 일주일에 이백씩 죽소. 노래로는 안 막아지니, 머리를 빌립시다.\"\n 당신은 그 방에서 처음으로, 구경거리가 아니라 쓸모로 대접받았다.",
   "ending": false,
   "choices": [
    {
     "t": "지도 앞으로 의자를 당겨 앉는다",
     "check": "",
     "s": "w2_street",
     "f": "w2_street",
     "sd": {
      "distset": -1,
      "str": 1,
      "int": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_field.png",
   "imgprompt": "war room, grizzled commanders around a map with stones as unit markers, lantern light, grim tired faces"
  },
  {
   "id": "w2_people",
   "text": "술자리는 성벽 아래 공터였다. 누군가 당신을 알아봤고, 잠시 술렁였고 — 곧 아무도 신경 쓰지 않았다.\n 그들은 영웅가를 부르지 않았다. 죽은 친구들의 우스운 버릇을 흉내 내며 울다가 웃었다.\n 새벽에 한 피난민 노파가 당신의 잔에 국물을 부어 주며 말했다. \"잘 먹고 다녀요. 이야기 속 사람도 밥은 먹어야지.\"",
   "ending": false,
   "choices": [
    {
     "t": "국물을 두 손으로 받아 마신다",
     "check": "",
     "s": "w2_street",
     "f": "w2_street",
     "sd": {
      "distset": -1,
      "luck": 1,
      "maxhp": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_people.png",
   "imgprompt": "soldiers and refugees drinking around a bonfire under a city wall at night, laughing and crying together, humble warmth"
  },
  {
   "id": "w2_armory",
   "text": "사흘째, 병기고 시찰. 창고에는 새 무기들이 줄지어 있었다 — 그리고 안쪽 깊은 곳, 사슬로 묶인 서고가 있었다.\n 군은 그곳을 \"제7 병기고\"라 불렀다. 압수한 마법서를 녹여 전투 부적을 찍어내는 곳. 술사들이 창백한 얼굴로 같은 문양만 반복해 그리고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "신형 장창을 직접 시험해 본다",
     "check": "str",
     "s": "w2_spear_ok",
     "f": "w2_spear_fail",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "hp": -2
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "부적 공정을 조용히 눈에 담아 둔다",
     "check": "",
     "s": "w2_speech",
     "f": "w2_speech",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "사슬 서고 안쪽 — 낯익은 장정(裝幀)이 보인다 (마력 3)",
     "check": "",
     "s": "w2_grim",
     "f": "w2_grim",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 3,
     "setreason": "",
     "reqreason": "grimoire",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_armory.png",
   "imgprompt": "vast armory with rows of new spears and shields, at the back a chained library cage, pale scribes endlessly copying the same rune"
  },
  {
   "id": "w2_spear_ok",
   "text": "장창은 손에 익자마자 허수아비를 두 동강 냈다. 대장장이들이 휘파람을 불었다.\n \"역시 영웅님!\" — 하지만 당신은 알고 있었다. 좋은 건 당신의 팔이 아니라 이 창이라는 걸.\n 좋은 무기는 거짓말을 하지 않는다. 그 점이, 요즘 만나는 사람들과 달랐다.",
   "ending": false,
   "choices": [
    {
     "t": "창을 병기고에 돌려놓는다",
     "check": "",
     "s": "w2_speech",
     "f": "w2_speech",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_spear_ok.png",
   "imgprompt": "hero testing a new long spear in an armory yard, clean powerful thrust splitting a training dummy, impressed smiths watching"
  },
  {
   "id": "w2_spear_fail",
   "text": "연회가 사흘, 마차가 사흘 — 몸은 정직하게 굳어 있었다. 창끝이 흔들렸고 어깨가 결렸다.\n 대장장이들이 예의 바르게 딴 곳을 보았다.\n 노래 속 영웅은 녹슬지 않는다. 진짜 몸만 녹슨다.",
   "ending": false,
   "choices": [
    {
     "t": "어깨를 주무르며 병기고를 나선다",
     "check": "",
     "s": "w2_speech",
     "f": "w2_speech",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_spear_fail.png",
   "imgprompt": "hero wincing with a strained shoulder after a failed spear thrust in an armory yard, smiths politely looking away"
  },
  {
   "id": "w2_grim",
   "text": "그 책이었다. 당신을 집에서 불러낸 바로 그 금서가 — 사슬에 묶인 채, \"부적 원료 7-113호\"로 분류되어 있었다.\n 당신이 다가서자 책장이 바람도 없이 파르르 떨렸다. 술사장이 힐끗 보고는 낮게 말했다. \"아는 책입니까. …모른다고 하십시오. 여기서 아는 책은 오래 못 삽니다.\"\n 당신은 마력을 실어 책등을 한 번 쓸었다. 문양 하나가 손끝으로 옮겨 붙었다 — 책이 제 몸의 한 페이지를 당신에게 맡긴 것이다.",
   "ending": false,
   "choices": [
    {
     "t": "아무 일 없었다는 듯 서고를 나선다",
     "check": "",
     "s": "w2_speech",
     "f": "w2_speech",
     "sd": {
      "distset": -1,
      "mag": 2,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "grimoire_page",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_grim.png",
   "imgprompt": "a chained ancient grimoire trembling on a shelf inside a cage library, a hand reaching out, one glowing rune passing onto the fingertip"
  },
  {
   "id": "w2_speech",
   "text": "닷새째, 광장 연설. 참모가 대본을 내밀었다. 「우리는 이기고 있습니다. 영광은 눈앞에 있습니다.」\n 연단 아래에는 수만의 얼굴 — 병사들, 피난민들, 아이를 업은 여인들.\n 당신이 입을 열기를, 도시 전체가 기다리고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "대본대로 읽는다",
     "check": "",
     "s": "w2_script",
     "f": "w2_script",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "speech_script",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "대본을 접고, 내 말로 이야기한다",
     "check": "int",
     "s": "w2_ownwords",
     "f": "w2_stumble",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "speech_own_try",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "대본에서 거짓말 한 줄만 조용히 빼고 읽는다",
     "check": "",
     "s": "w2_script_edit",
     "f": "w2_script_edit",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "speech_edit",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_speech.png",
   "imgprompt": "hero on a podium before an enormous medieval crowd filling a plaza, banners everywhere, script paper in his hand"
  },
  {
   "id": "w2_script",
   "text": "당신은 대본을 읽었다. 잘 만들어진 문장들이었다 — 씹을수록 아무 맛도 나지 않는.\n 환호가 광장을 흔들었다. 참모가 흡족하게 고개를 끄덕였다.\n 그날 밤, 당신은 낮의 목소리가 낯설게 기억났다. 꼭 남의 목소리를 빌려 쓴 것처럼.",
   "ending": false,
   "choices": [
    {
     "t": "연단을 내려온다",
     "check": "",
     "s": "w2_rumor",
     "f": "w2_rumor",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_script.png",
   "imgprompt": "cheering plaza crowd waving banners, speaker reading from a script with a hollow expression"
  },
  {
   "id": "w2_script_edit",
   "text": "「적은 이미 무너지고 있습니다」 — 그 한 줄만, 당신은 소리 내지 않았다.\n 아무도 눈치채지 못했다. 환호는 똑같이 터졌다.\n 하지만 당신은 알고 있었다. 오늘 광장에서 단 한 문장만은 거짓말이 아니었다는 걸. 그리고 그 한 문장이 당신의 것이었다는 걸.",
   "ending": false,
   "choices": [
    {
     "t": "연단을 내려온다",
     "check": "",
     "s": "w2_rumor",
     "f": "w2_rumor",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_script_edit.png",
   "imgprompt": "close view of hands folding a speech paper with one line quietly crossed out, podium and crowd blurred beyond"
  },
  {
   "id": "w2_ownwords",
   "text": "\"저는 백 명을 베지 않았습니다.\" — 광장이 조용해졌다.\n \"하지만 그날 밤, 서로를 붙잡은 손이 백 개는 넘었을 겁니다. 이 전쟁을 버티는 건 영웅이 아니라 그 손들입니다.\"\n 잠깐의 정적 뒤에 터진 환호는 대본 때보다 낮았지만 — 훨씬 오래갔다. 연단을 내려올 때, 늙은 병사 하나가 소리 없이 경례했다.",
   "ending": false,
   "choices": [
    {
     "t": "경례에 목례로 답한다",
     "check": "",
     "s": "w2_rumor",
     "f": "w2_rumor",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "speech_own",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_ownwords.png",
   "imgprompt": "hero speaking earnestly from the podium without script, vast crowd silent and attentive, an old soldier saluting quietly"
  },
  {
   "id": "w2_stumble",
   "text": "내 말은 대본보다 무거웠고, 혀는 그 무게에 걸려 넘어졌다.\n 광장에 어색한 침묵이 흘렀고, 참모가 재빨리 나서서 만세를 선창했다. 환호는 터졌지만 — 당신을 지나쳐 갔다.\n 그날 밤 참모가 말했다. \"보셨죠. 그래서 대본이 있는 겁니다.\"",
   "ending": false,
   "choices": [
    {
     "t": "말없이 연단을 내려온다",
     "check": "",
     "s": "w2_rumor",
     "f": "w2_rumor",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "speech_stumble",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_stumble.png",
   "imgprompt": "awkward silence over a huge plaza crowd, frozen speaker at the podium, an aide stepping forward raising a fist to lead a chant"
  },
  {
   "id": "w2_night",
   "text": "엿새째 밤, 숙소. 내일이면 전선 시찰 길에 오른다.\n 탁자 위에는 새로 맞춘 의장용 갑옷이 놓여 있다 — 거울처럼 닦인, 화살 한 번 막아 본 적 없는 갑옷.\n 창밖에서는 아직도 누군가 「잿날의 영웅가」를 부르고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "갑옷을 입어 보고, 거울 앞에 선다",
     "check": "",
     "s": "w2_dawn",
     "f": "w2_dawn",
     "sd": {
      "distset": 0,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "문 두드리는 소리 — 낯익은 앳된 얼굴이 서 있다",
     "check": "",
     "s": "w2_boy",
     "f": "w2_boy",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "saved_soldier",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "소포가 하나 와 있다 — 진창의 그 노파에게서",
     "check": "",
     "s": "w2_letter",
     "f": "w2_letter",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "told_name",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_night.png",
   "imgprompt": "night quarters, a mirror-polished ceremonial armor on a stand by the window, distant city faintly singing, single candle"
  },
  {
   "id": "w2_boy",
   "text": "그날 망루의 소년병이었다. 정식 배속장을 들고, 사령부까지 당신을 따라온 것이다.\n \"종군 시종 자리에 지원했습니다. 각하 곁이라면요.\" 소년은 굳은 얼굴로 덧붙였다. \"저는 노래는 안 믿습니다. 제가 본 것만 믿습니다.\"\n 당신 곁에, 당신을 노래가 아니라 제 눈으로 기억하는 사람이 한 명 생겼다.",
   "ending": false,
   "choices": [
    {
     "t": "배속장에 서명해 준다",
     "check": "",
     "s": "w2_dawn",
     "f": "w2_dawn",
     "sd": {
      "distset": 0,
      "maxhp": 1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "squire",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_boy.png",
   "imgprompt": "young soldier boy standing at a candlelit doorway holding assignment papers, determined face, hero surprised"
  },
  {
   "id": "w2_letter",
   "text": "소포 안에는 거칠게 짠 목도리와 짧은 편지가 있었다.\n 「이름을 말해 준 젊은이에게. 국경은 밤이 춥다고 들었소. 이름값을 하려 들지 말고, 목이나 잘 감싸고 다니시오.」\n 당신은 한참 웃었다. 그리고 목도리를 의장용 갑옷 위에 둘렀다. 이 도시에서 받은 것 중 처음으로 — 당신에게 맞는 물건이었다.",
   "ending": false,
   "choices": [
    {
     "t": "목도리를 매고 잠자리에 든다",
     "check": "",
     "s": "w2_dawn",
     "f": "w2_dawn",
     "sd": {
      "distset": 0,
      "luck": 1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "scarf",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_letter.png",
   "imgprompt": "a rough hand-knitted scarf and a short letter unwrapped on a wooden table beside gleaming ceremonial armor, candlelight"
  },
  {
   "id": "w2_orders",
   "text": "이레째 새벽, 출정 명령이 내려왔다.\n 동부 전선 — 잿날보다 더 동쪽. 명령서 말미에는 참모의 급한 글씨가 덧붙어 있었다.\n 「카렐도 \"영웅\"을 세웠다 합니다. \"재의 기사\"라고. …각하의 이야기와 놈들의 이야기가, 곧 마주칠 겁니다.」\n\n — 2장 「만들어지는 영웅」 끝 —",
   "ending": false,
   "choices": [
    {
     "t": "동부 전선으로 — 3장 「거울 전선」",
     "check": "",
     "s": "w3_intro",
     "f": "w3_intro",
     "sd": {
      "distset": 50
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_orders.png",
   "imgprompt": "dawn light on a desk with sealed marching orders, window facing the eastern horizon, armor stand with a rough scarf draped over it"
  },
  {
   "id": "w3_intro",
   "text": "이레의 행군 끝에 동부 전선에 닿았다. 후방 도시의 깃발과 노래는 여기까지 오지 못했다.\n 여기에는 진창과 참호, 그리고 이름 없이 죽는 사람들뿐이었다. 발크루아에서 \"영웅\"이던 당신은, 이 진흙탕에서는 그저 새로 온 지휘관 하나였다.\n 잿빛 하늘 아래, 카렐군의 진지가 안개 너머로 어렴풋했다.",
   "ending": false,
   "choices": [
    {
     "t": "전선 야영지로 들어선다",
     "check": "",
     "s": "w3_camp",
     "f": "w3_camp",
     "sd": {
      "distset": -1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_intro.png",
   "imgprompt": "grim eastern warfront at dawn, endless muddy trenches and broken palisades under ash-grey sky, distant artillery smoke, a lone armored figure arriving"
  },
  {
   "id": "w3_camp",
   "text": "야영지의 병사들이 당신을 훑어보았다. 그 눈빛에는 노래에 대한 환호도, 초상화에 대한 경외도 없었다.\n \"또 후방에서 온 나리인가.\" 누군가 낮게 뇌까렸다.\n 이곳에서 당신의 이야기는 아무것도 사 주지 못한다. 처음부터 다시 얻어야 했다 — 이번엔 진짜를.",
   "ending": false,
   "choices": [
    {
     "t": "지휘 천막에서 야전 지휘관들과 작전을 다듬는다",
     "check": "",
     "s": "w3_trench",
     "f": "w3_trench",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "w3_trusted",
     "reqflag": "faction_field",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "시종이 된 소년병이 건넨 전선 지도를 함께 읽는다",
     "check": "",
     "s": "w3_trench",
     "f": "w3_trench",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "squire",
     "additem": "소년병이 그린 전선 약도",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "말없이 병사들 사이를 걸으며 전선을 익힌다",
     "check": "",
     "s": "w3_trench",
     "f": "w3_trench",
     "sd": {
      "distset": -1,
      "agi": 1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_camp.png",
   "imgprompt": "frontline war camp in mud, weary soldiers eyeing a newly arrived commander, torn tents and stacked crates, cold grey light"
  },
  {
   "id": "w3_recon",
   "text": "사흘째, 무인지대 너머에서 이상한 소문이 돌았다.\n 카렐군이 저희의 \"영웅\"을 이 전선에 세웠다는 것이다. 잿빛 갑옷의 기사 — 그들은 그를 \"재의 기사\"라 불렀다.\n 그리고 오늘 새벽, 그가 홀로 무인지대 한복판에 나와 섰다. 공격도 아니고 후퇴도 아닌 채, 그저 이쪽을 바라보며.",
   "ending": false,
   "choices": [
    {
     "t": "직접 무인지대로 정찰을 나간다",
     "check": "agi",
     "s": "w3_sight",
     "f": "w3_ambush",
     "sd": {
      "distset": -1,
      "agi": 1
     },
     "fd": {
      "distset": -1,
      "hp": -4
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": "잘 손질된 사냥칼:12;소매치기용 가는 단검:12;수비대 지급 장창:10"
    },
    {
     "t": "망원경으로 그를 오래 관찰한다",
     "check": "",
     "s": "w3_sight",
     "f": "w3_sight",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_recon.png",
   "imgprompt": "no mans land seen through fog, a single tall enemy knight in ash-black armor standing motionless between the trench lines, ravens overhead"
  },
  {
   "id": "w3_ambush",
   "text": "포탄 구덩이 사이를 기던 당신을 카렐군 저격조가 놓치지 않았다.\n 흙이 튀고, 무언가 옆구리를 스쳤다. 당신은 구덩이 바닥에 처박혀 숨을 골랐다.\n 고개를 들었을 때 — 잿빛 갑옷의 기사가, 저격을 멈추라는 듯 손을 들어 올리고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "피를 누르며 그를 마주 본다",
     "check": "",
     "s": "w3_sight",
     "f": "w3_sight",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_ambush.png",
   "imgprompt": "soldier caught in a shell crater under crossfire in no mans land, mud and barbed obstacles, tense survival"
  },
  {
   "id": "w3_sight",
   "text": "가까이서 본 그는 거인이 아니었다. 노래 속 괴물도 아니었다.\n 지친 어깨, 낡은 갑옷, 그리고 — 당신과 똑같이, 남이 씌워 준 문장(紋章)을 단 사람이었다.\n 그가 창을 땅에 꽂고, 빈손을 들어 보였다. 이야기하자는 신호였다.",
   "ending": false,
   "choices": [
    {
     "t": "무기를 내려놓고 마주 걸어 나간다",
     "check": "",
     "s": "w3_shell",
     "f": "w3_shell",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "met_unarmed",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "칼자루를 쥔 채 경계하며 다가간다",
     "check": "",
     "s": "w3_shell",
     "f": "w3_shell",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "met_armed",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_sight.png",
   "imgprompt": "two lone warriors facing each other across a misty no mans land, one in ash-black armor lowering his weapon, tense stillness"
  },
  {
   "id": "w3_meet",
   "text": "그가 투구를 벗었다. 평범한 얼굴, 흉터 몇 개, 그리고 너무 많은 것을 본 눈.\n \"카렐의 재의 기사.\" 그가 제 가슴의 문장을 툭 쳤다. \"…라고 그들이 부르지. 원래 이름은 따로 있었는데, 요즘은 잘 기억나지 않아.\"\n 그가 당신을 똑바로 보았다. \"너도 그렇지? 브란의 영웅 나리. 네 무용담, 우리 진영에서도 부르더군. 절반은 네가 하지 않은 일이겠지.\"",
   "ending": false,
   "choices": [
    {
     "t": "\"그날 나는 깃발 대신 사람을 골랐다.\" — 진실을 말한다",
     "check": "",
     "s": "w3_reveal",
     "f": "w3_reveal",
     "sd": {
      "distset": -1,
      "luck": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "told_mirror",
     "reqflag": "saved_soldier",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"광장에서, 나는 내 입으로 진실을 말하려 했다.\"",
     "check": "",
     "s": "w3_reveal",
     "f": "w3_reveal",
     "sd": {
      "distset": -1,
      "luck": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "told_mirror",
     "reqflag": "speech_own",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"…나도 내 이름이 잘 기억나지 않는다.\"",
     "check": "",
     "s": "w3_reveal",
     "f": "w3_reveal",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_meet.png",
   "imgprompt": "ash-armored knight removing his helmet in no mans land revealing an ordinary tired face, facing the protagonist, grey fog, quiet gravity"
  },
  {
   "id": "w3_reveal",
   "text": "그가 탄약 상자에 걸터앉으며 웃었다. 웃음에 온기는 없었다.\n \"웃기지 않아? 우리 둘을 만든 게 같은 손이라는 거 말이야. 너희 사령부, 우리 사령부 — 위로 거슬러 올라가면 결국 같은 지갑에서 만나거든.\"\n \"영웅은 전쟁을 팔기 위한 간판이야. 나도, 너도. 간판이 낡으면 갈아 치우지. …그 전에, 우리가 먼저 알아 버리면 어떻게 될까?\"",
   "ending": false,
   "choices": [
    {
     "t": "봉인된 밀서를 꺼내 그의 정보와 대조한다",
     "check": "",
     "s": "w3_truth",
     "f": "w3_truth",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "truth",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"이 전선의 브란측 지휘관 — 그자에 대해 아는 게 있나?\"",
     "check": "",
     "s": "w3_revenge",
     "f": "w3_revenge",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "revenge",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "찢어진 마법서 페이지를 내밀며 \"이것도 그들이 녹이려던 거다\"",
     "check": "",
     "s": "w3_grimoire3",
     "f": "w3_grimoire3",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "grimoire_page",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"그래서 — 우리가 뭘 할 수 있지?\"",
     "check": "",
     "s": "w3_between",
     "f": "w3_between",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_reveal.png",
   "imgprompt": "two disillusioned soldiers sitting on ammunition crates in no mans land talking as equals, helmets set aside, grey overcast, somber camaraderie"
  },
  {
   "id": "w3_truth",
   "text": "당신이 집을 나서며 품은 밀서와, 그가 카렐 사령부에서 빼돌린 장부가 한자리에서 만났다.\n 두 종이가 가리키는 곳은 하나였다 — \"재의 상단.\" 양국 왕실 모두에게 전쟁 자금을 빌려준 채권자. 전쟁이 길어질수록 이자가 불어나고, 국경선은 그들의 담보였다.\n \"진실을 찾아 집을 나섰다고 했지.\" 그가 나직이 말했다. \"여기 있어. 이 전쟁엔 이기는 나라가 없어. 버는 건 상단뿐이야.\"",
   "ending": false,
   "choices": [
    {
     "t": "장부를 옮겨 적어 품에 넣는다",
     "check": "",
     "s": "w3_between",
     "f": "w3_between",
     "sd": {
      "distset": -1,
      "int": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "knows_truth",
     "reqflag": "",
     "additem": "재의 상단 부채 장부 사본",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_truth.png",
   "imgprompt": "two soldiers comparing a sealed letter and a ledger by lantern light in a trench dugout, revealing names and debts, tense discovery"
  },
  {
   "id": "w3_revenge",
   "text": "그의 표정이 굳었다. \"그자라면 안다. 브란 동부 지휘관 — 양쪽 진영에 정보를 파는 자지. 우리 쪽 매복도 그자가 흘린 거였어. 내 부하 열둘이 그 값이었다.\"\n 당신의 가족을 앗아 가고도 훈장을 받은 그 이름이, 지금 이 전선의 아군 지휘 천막에 앉아 있었다. 손을 뻗으면 닿을 곳에.\n \"복수하러 왔나?\" 그가 물었다. \"…그럼 우리 목적이 하나 겹치는군.\"",
   "ending": false,
   "choices": [
    {
     "t": "\"그자는 내가 끝낸다.\" — 이를 악문다",
     "check": "",
     "s": "w3_between",
     "f": "w3_between",
     "sd": {
      "distset": -1,
      "str": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "revenge_target",
     "reqflag": "",
     "additem": "원수의 이중 첩보 증거",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_revenge.png",
   "imgprompt": "ash knight pointing across the trenches toward a distant banner tent, protagonist tense with recognition, cold vengeful atmosphere"
  },
  {
   "id": "w3_grimoire3",
   "text": "그이 찢긴 페이지를 보더니 눈을 크게 떴다. \"…그 문양. 우리 쪽 제9 병기고에서도 똑같은 걸 녹이고 있어.\"\n \"양쪽이 같은 책을 찢어 부적을 만들고 있는 거야. 원래 한 권이었던 걸.\" 그가 페이지를 조심스레 돌려주었다. \"책이 무슨 말을 하려는지, 나도 늘 궁금했어.\"\n 손끝의 문양이, 마치 짝을 알아본 듯 희미하게 데워졌다.",
   "ending": false,
   "choices": [
    {
     "t": "페이지를 갈무리하고 이야기를 잇는다",
     "check": "",
     "s": "w3_between",
     "f": "w3_between",
     "sd": {
      "distset": -1,
      "mag": 2
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "grimoire_kin",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_grimoire3.png",
   "imgprompt": "torn glowing grimoire page held between two soldiers in a trench, faint magical rune light on their faces, secret understanding"
  },
  {
   "id": "w3_crossroad",
   "text": "안개가 옅어지고 있었다. 양쪽 참호에서 곧 누군가 이 회담을 눈치챌 것이다.\n 재의 기사가 손을 내밀었다. \"선택은 네 몫이야, 영웅 나리. 우리는 만들어진 물건이지만 — 물건도 가끔은 제 쓸 곳을 스스로 고르거든.\"\n 그의 손을 잡을 것인가, 창을 들 것인가, 아니면 아무것도 하지 않을 것인가.",
   "ending": false,
   "choices": [
    {
     "t": "그의 손을 잡는다 — 전쟁을 멈출 밀약",
     "check": "",
     "s": "w3_end_pact",
     "f": "w3_end_pact",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "pact_ash",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "창을 든다 — 영웅답게, 여기서 끝낸다",
     "check": "str",
     "s": "w3_duel_win",
     "f": "w3_duel_lose",
     "sd": {
      "distset": -1,
      "str": 1
     },
     "fd": {
      "distset": -1,
      "hp": -6
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": "수비대 지급 장창:15;아버지의 낡은 대장 망치:10;이 빠진 연습용 검:8"
    },
    {
     "t": "아무것도 하지 않는다 — 오늘은 돌아가 때를 기다린다",
     "check": "",
     "s": "w3_end_wait",
     "f": "w3_end_wait",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_crossroad.png",
   "imgprompt": "two warriors at a decisive moment in no mans land, one offering a handshake, distant war machines, fateful grey dawn"
  },
  {
   "id": "w3_duel_win",
   "text": "창과 검이 몇 합을 부딪쳤다. 그는 강했지만, 오늘의 당신이 반 뼘 더 빨랐다.\n 그의 목에 칼을 겨눈 순간 — 두 진영에서 동시에 함성이 터졌다. 양쪽 다, 제 영웅이 이기기를 바라며.\n 당신은 칼을 거두었다. 그를 죽이는 건 저 함성에게 먹이를 주는 일이었다. \"…오늘은 무승부다.\" 그가 피 섞인 웃음을 지었다. \"현명하군, 영웅 나리.\"",
   "ending": false,
   "choices": [
    {
     "t": "그를 일으켜 세우고 각자의 참호로 돌아간다",
     "check": "",
     "s": "w3_end_wait",
     "f": "w3_end_wait",
     "sd": {
      "distset": -1,
      "str": 1,
      "luck": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "spared_ash",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_duel_win.png",
   "imgprompt": "two heroes dueling in no mans land, one lowering his blade at the decisive moment refusing to kill, mud and fog, hollow victory"
  },
  {
   "id": "w3_duel_lose",
   "text": "그의 창끝이 당신의 방패를 걷어내고 어깨를 찍었다. 당신은 진창에 무릎을 꿇었다.\n 그러나 그는 마지막 일격 대신, 창을 거두고 손을 내밀었다. \"죽이면 저들이 이겨. 살려 두면 — 우리가 이기는 거고.\"\n 굴욕과 안도가 뒤섞인 채, 당신은 그 손을 잡았다.",
   "ending": false,
   "choices": [
    {
     "t": "상처를 안고 참호로 돌아간다",
     "check": "",
     "s": "w3_end_wait",
     "f": "w3_end_wait",
     "sd": {
      "distset": -1,
      "int": 1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "spared_by_ash",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_duel_lose.png",
   "imgprompt": "protagonist knocked into the mud in a duel, ash knight standing over him offering a hand up instead of finishing, grey battlefield"
  },
  {
   "id": "w3_end_pact",
   "text": "두 영웅이, 두 진영 몰래 손을 맞잡았다.\n \"다음 큰 전투에서, 우리 둘이 동시에 멈춰 서는 거야. 영웅이 싸우지 않으면 병사도 싸울 이유를 잃지. 상단의 장부에 처음으로 손해가 찍히게 하자.\"\n 위험한 밀약이었다. 발각되면 양쪽 모두에게 배신자다. 하지만 처음으로 — 당신은 남이 써 준 대본이 아니라, 당신이 고른 길 위에 서 있었다.\n\n — 3장 「거울 전선」 끝 —",
   "ending": false,
   "choices": [
    {
     "t": "결전의 날로 — 4장 「나의 전쟁」",
     "check": "",
     "s": "w4_intro",
     "f": "w4_intro",
     "sd": {
      "distset": 50
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_end_pact.png",
   "imgprompt": "two enemy heroes clasping hands in secret across no mans land at dawn, a fragile dangerous alliance, first light breaking through ash clouds"
  },
  {
   "id": "w3_end_wait",
   "text": "당신은 각자의 참호로 돌아갔다. 겉으로는 아무 일도 없었다. 무용담은 계속 불릴 것이고, 초상화는 계속 걸릴 것이다.\n 하지만 당신의 안에서 무언가가 바뀌었다. 이제 당신은 이 전쟁이 무엇을 위한 것인지 알고, 무인지대 저편에 당신과 같은 사람이 있다는 것을 안다.\n 아직은 때가 아니다. 그러나 때는 온다 — 당신이 고를 때가.\n\n — 3장 「거울 전선」 끝 —",
   "ending": false,
   "choices": [
    {
     "t": "결전의 날로 — 4장 「나의 전쟁」",
     "check": "",
     "s": "w4_intro",
     "f": "w4_intro",
     "sd": {
      "distset": 50
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_end_wait.png",
   "imgprompt": "lone hero returning to his trench at dusk looking back at the enemy line, a secret understanding carried quietly, brooding grey sky"
  },
  {
   "id": "w4_intro",
   "text": "겨울의 초입, 사령부가 전쟁을 끝낼 \"대공세\"를 선포했다. 양국이 국경의 마지막 평야에 모든 것을 쏟아붓는다.\n 이기면 전쟁이 끝난다고 했다. 지면 — 그런 말은 아무도 하지 않았다.\n 그리고 당신은 안다. 이 공세가 끝나는 자리에, 당신이 집을 나서며 품었던 그것이 기다리고 있다는 것을.",
   "ending": false,
   "choices": [
    {
     "t": "결전 전야의 야영지로 향한다",
     "check": "",
     "s": "w4_march",
     "f": "w4_march",
     "sd": {
      "distset": -1,
      "dist": -6
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_intro.png",
   "imgprompt": "night before a great battle, vast war camp with countless campfires on a dark plain, ominous grey clouds, a lone commander looking toward the enemy lines"
  },
  {
   "id": "w4_eve",
   "text": "전야의 야영지는 이상하리만치 조용했다. 누군가는 칼을 갈고, 누군가는 집으로 부치지 못할 편지를 썼다.\n 그 고요 속에서, 당신을 길로 이끌었던 그 이유가 다시 고개를 들었다. 내일이면 — 공적인 전쟁과 당신만의 전쟁이, 같은 새벽에 겹친다.\n 오늘 밤, 당신은 무엇을 마주할 것인가.",
   "ending": false,
   "choices": [
    {
     "t": "원수가 이 공세의 지휘를 맡았다 — 그의 천막으로 향한다",
     "check": "",
     "s": "w4_revenge",
     "f": "w4_revenge",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "revenge",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "병기고에 그 마법서의 원본이 있다 — 몰래 잠입한다",
     "check": "",
     "s": "w4_grimoire",
     "f": "w4_grimoire",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "grimoire",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "종군 기록관이 재의 상단 문서를 태우려 한다 — 그를 찾아간다",
     "check": "",
     "s": "w4_truth",
     "f": "w4_truth",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "truth",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "사면장이 도착했다 — 배신의 대가로 과거를 지워 준다는",
     "check": "",
     "s": "w4_wanted",
     "f": "w4_wanted",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "wanted",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "사령부가 미리 \"종전 축가\"를 준비하라 명했다 — 승리는 정해져 있다는 뜻이다",
     "check": "",
     "s": "w4_stage",
     "f": "w4_stage",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "stage",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "작전 브리핑 천막으로 곧장 향한다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_eve.png",
   "imgprompt": "restless war camp on the eve of battle, soldiers sharpening blades and writing letters home by firelight, tense quiet dread"
  },
  {
   "id": "w4_revenge",
   "text": "천막 안, 그 이름이 지도를 짚으며 내일의 진형을 짜고 있었다. 당신의 가족을 앗아 가고 훈장을 받은 손이, 이제 수천의 목숨을 옮기고 있었다.\n 지금 칼을 뽑으면 원수는 죽는다. 그러나 지휘관을 잃은 공세는 무너지고, 더 많은 병사가 그 대가를 치른다.\n 복수와 전장이, 칼끝 하나에 함께 얹혔다.",
   "ending": false,
   "choices": [
    {
     "t": "오늘 밤은 물러선다 — 그의 죄를 전장 밖에서 갚기로 한다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "revenge_stayed",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "증거를 사령부에 흘려, 그를 법으로 끌어내린다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "revenge_exposed",
     "reqflag": "",
     "additem": "원수의 이중 첩보 증거",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_revenge.png",
   "imgprompt": "a hero standing at the entrance of a commander tent at night, hand on sword hilt, the commander unaware inside by lantern light, cold tension"
  },
  {
   "id": "w4_grimoire",
   "text": "제7 병기고의 가장 깊은 곳, 사슬에 감긴 마법서 원본이 있었다. 당신이 들고 다닌 찢긴 페이지가, 제 몸을 알아보고 뜨겁게 떨렸다.\n 군은 이 책을 통째로 녹여 대공세의 결전 병기를 만들려 했다. 책이 완전히 사라지기 전, 마지막 밤이었다.\n 페이지를 제자리에 맞추자, 책이 처음으로 온전한 한 줄을 당신에게 읽어 주었다. \"이름을 아는 자만이 나를 닫을 수 있다.\"",
   "ending": false,
   "choices": [
    {
     "t": "책을 통째로 품고 병기고를 빠져나온다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "mag": 2,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saved_grimoire",
     "reqflag": "",
     "additem": "온전한 마법서",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "결전 병기의 문양을 조용히 어긋나게 새겨 둔다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "mag": 1,
      "int": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "sabotaged_weapon",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_grimoire.png",
   "imgprompt": "a hero deep inside a chained armory reaching a whole ancient grimoire on an altar, magical runes glowing, forbidden reunion"
  },
  {
   "id": "w4_truth",
   "text": "종군 기록관은 화로 앞에서 서류 뭉치를 태우려던 참이었다. 불빛에 드러난 봉인 — 재의 상단의 것이었다.\n \"…당신이군요.\" 그가 손을 멈췄다. \"이걸 태우라는 명이 위에서 내려왔소. 태우면 나는 살고, 태우지 않으면 우리 둘 다 죽지.\"\n 전쟁의 진짜 주인을 증명할 마지막 종이가, 화로 위에서 흔들리고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "불에서 서류를 낚아채 품는다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "int": 2,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saved_ledger",
     "reqflag": "",
     "additem": "재의 상단 원본 장부",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "기록관에게 사본만 부탁하고, 원본은 태우게 둔다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "int": 1,
      "luck": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "copied_ledger",
     "reqflag": "",
     "additem": "장부 사본(재확인)",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_truth.png",
   "imgprompt": "a war scribe about to burn documents in a brazier at night, a hero stopping him, papers revealing ledgers and seals, firelight"
  },
  {
   "id": "w4_wanted",
   "text": "붉은 밀랍의 사면장. 당신의 옛 이름에 붙은 모든 죄를 지워 준다는 약속이었다. 대가는 하나 — 내일 공세에서, 특정 부대를 \"실수로\" 사지에 밀어 넣는 것.\n \"당신은 이제 영웅이오. 영웅에게 과거는 사치지.\" 밀사가 웃었다. \"새 이름으로 새 삶을. 나쁘지 않은 거래 아니오?\"\n 당신이 두고 온 이름이, 다른 이들의 목숨과 저울에 함께 올랐다.",
   "ending": false,
   "choices": [
    {
     "t": "사면장을 밀사의 얼굴에 되던진다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "str": 1,
      "luck": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "refused_pardon",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "사면장을 받되, 밀사가 지목한 부대에 몰래 후퇴로를 열어 둔다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "int": 1,
      "agi": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "gamed_pardon",
     "reqflag": "",
     "additem": "왕실 사면장",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_wanted.png",
   "imgprompt": "a sealed royal pardon letter offered by a shadowy official in a tent at night, a hero hesitating, heavy moral weight"
  },
  {
   "id": "w4_stage",
   "text": "사령부가 건넨 \"종전 축가\"의 초안. 아직 벌어지지도 않은 승리가, 이미 운율까지 맞춰져 있었다.\n 승리가 정해져 있다는 건, 병사들의 죽음도 이미 계산에 들어가 있다는 뜻이었다. 당신의 목소리로, 그 계산을 아름답게 포장하라는 명이었다.\n 류트를 쥔 손이 떨렸다. 당신은 사람을 붙드는 노래를 안다 — 그렇다면, 풀어 주는 노래도 부를 수 있을까.",
   "ending": false,
   "choices": [
    {
     "t": "축가 대신, 죽을 이들의 이름을 부르는 노래를 준비한다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "tal": 2,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "song_of_names",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "축가를 부르되, 가사 속에 진실 한 소절을 숨겨 넣는다",
     "check": "",
     "s": "w4_brief",
     "f": "w4_brief",
     "sd": {
      "distset": -1,
      "tal": 1,
      "int": 1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "hidden_verse",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_stage.png",
   "imgprompt": "a bard hero holding a lute staring at a pre-written victory ballad by candlelight, unease that victory is already scripted, dark tent"
  },
  {
   "id": "w4_brief",
   "text": "작전 브리핑. 지도 위에서 수천의 목숨이 화살표 몇 개로 정리되었다.\n 핵심은 새벽의 정면 돌격. 양국의 \"영웅\"이 각자 선두에 서서 병사들을 이끌기로 되어 있었다. 영웅이 앞장서면 병사들은 죽음으로 따라온다 — 그것이 영웅의 진짜 쓸모였다.\n 재의 기사도, 지금쯤 저편에서 같은 지도를 보고 있을 것이다.",
   "ending": false,
   "choices": [
    {
     "t": "천막을 나와, 트인 하늘 아래에서 새벽을 기다린다",
     "check": "",
     "s": "w4_lines",
     "f": "w4_lines",
     "sd": {
      "distset": -1,
      "dist": -8
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_brief.png",
   "imgprompt": "pre-dawn war briefing tent, commanders around a battle map lit by lanterns, a hero listening grimly, the plan for a great offensive"
  },
  {
   "id": "w4_op",
   "text": "새벽. 얼어붙은 평야를 사이에 두고 두 군대가 마주 섰다. 뿔피리가 울리고, 당신은 브란군 선두로 걸어 나갔다.\n 안개 낀 반대편에서 — 잿빛 갑옷 하나가, 카렐군 선두로 걸어 나오고 있었다. 재의 기사.\n 두 군대의 수만 눈이 두 영웅을 지켜보았다. 영웅이 부딪치면 전쟁이 시작되고, 영웅이 멈추면 — 무슨 일이 일어날지, 아무도 몰랐다.\n 이 새벽, 당신의 전쟁은 당신이 고른다.",
   "ending": false,
   "choices": [
    {
     "t": "약속대로, 평야 한복판에 창을 꽂고 멈춰 선다",
     "check": "",
     "s": "w4_signal",
     "f": "w4_signal",
     "sd": {
      "distset": -1,
      "dist": -12
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "chose_stop",
     "reqflag": "pact_ash",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "명령대로 돌격해, 승리로 전쟁을 끝낸다",
     "check": "",
     "s": "w4_signal",
     "f": "w4_signal",
     "sd": {
      "distset": -1,
      "dist": -12
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "chose_charge",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "창을 버리고, 대열을 벗어나 안개 속으로 걷는다",
     "check": "",
     "s": "w4_signal",
     "f": "w4_signal",
     "sd": {
      "distset": -1,
      "dist": -12
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "chose_leave",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_op.png",
   "imgprompt": "dawn of a massive battle, two armies facing across a frozen plain, two lone heroes stepping out ahead of their lines into the gap, breath fogging"
  },
  {
   "id": "w4_climax",
   "text": "당신의 선택이 평야를 가로질러 번져 갔다.\n 수만의 병사가 당신의 등을, 당신의 걸음을, 당신의 침묵을 읽으려 했다. 오랫동안 남이 써 준 이야기를 살아온 당신이 — 처음으로, 제 손으로 다음 문장을 쓰는 순간이었다.\n 이것이 당신의 이야기의 끝이자, 당신이라는 사람의 시작이었다.",
   "ending": false,
   "choices": [
    {
     "t": "멈춤이 번진다 — 전쟁을 멈춘 자로 남는다",
     "check": "",
     "s": "w4_end_stop",
     "f": "w4_end_stop",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "chose_stop",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "승리한다 — 그리고 환호 속에서 내 진짜 이름을 외친다",
     "check": "",
     "s": "w4_end_named",
     "f": "w4_end_named",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "chose_charge",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "승리한다 — 동상이 세워지고, 나는 그 그림자로 남는다",
     "check": "",
     "s": "w4_end_hollow",
     "f": "w4_end_hollow",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "chose_charge",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "아무도 모르게 사라진다 — 전쟁도 영웅도 아닌 나로",
     "check": "",
     "s": "w4_end_free",
     "f": "w4_end_free",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "chose_leave",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_climax.png",
   "imgprompt": "the decisive moment on a battlefield at dawn, everything holding its breath, a hero at the center of fate, dramatic pale light breaking through clouds"
  },
  {
   "id": "w4_end_stop",
   "text": "당신이 창을 꽂고 멈춰 서자, 반대편의 재의 기사도 멈췄다. 두 선두가 움직이지 않자, 뒤따르던 수만의 발이 얼어붙었다.\n 영웅이 싸우지 않는 전쟁을, 병사들은 어떻게 시작해야 할지 몰랐다. 어색한 침묵이 평야를 덮었고 — 그 침묵 속으로, 첫눈이 내리기 시작했다.\n 재의 상단의 장부에, 처음으로 손해가 찍히는 날이었다.\n\n【결말 · 잿날의 중재자】\n 당신은 영웅이기를 그만두고, 전쟁을 멈춘 사람으로 남았다. 아무도 당신의 노래를 부르지 않겠지만 — 살아남은 이들이 당신의 이름을 기억할 것이다.",
   "ending": true,
   "choices": [
    {
     "t": "다른 삶으로 다시 시작한다",
     "check": "",
     "s": "cc_parent",
     "f": "cc_parent",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_end_stop.png",
   "imgprompt": "two enemy heroes standing still in the middle of a battlefield as both armies hesitate and lower their weapons, snow beginning to fall, fragile peace"
  },
  {
   "id": "w4_end_named",
   "text": "당신은 돌격했고, 이겼다. 전쟁이 끝났다.\n 사람들이 만들어 준 영웅의 이름으로 환호가 쏟아지던 순간 — 당신은 투구를 벗고, 당신이 집을 나서며 두고 온 진짜 이름을 하늘에 외쳤다.\n 잠시 광장이 어리둥절했다. 그리고 누군가 그 이름을 따라 불렀고, 또 누군가 따라 불렀다. 노래가 처음으로, 진짜 당신을 향하기 시작했다.\n\n【결말 · 이름을 돌려받은 영웅】\n 당신은 만들어진 이야기를 이기고, 그 이야기 위에 당신의 이름을 다시 새겼다. 영웅으로 남되 — 남이 아닌, 당신으로.",
   "ending": true,
   "choices": [
    {
     "t": "다른 삶으로 다시 시작한다",
     "check": "",
     "s": "cc_parent",
     "f": "cc_parent",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_end_named.png",
   "imgprompt": "a victorious hero on a battlefield at dawn removing his helmet and shouting his own name to the sky, soldiers cheering, sunlight breaking through"
  },
  {
   "id": "w4_end_hollow",
   "text": "당신은 돌격했고, 이겼다. 전쟁이 끝났다.\n 광장에 당신의 동상이 세워졌다 — 초상화 속 그 거인의 모습으로. 사람들은 동상을 우러렀고, 축가를 불렀고, 그 앞에 꽃을 놓았다.\n 그리고 진짜 당신은, 동상의 그림자 아래를 지나며 아무에게도 알아보이지 않았다. 당신이 이긴 것은 전쟁이었지, 당신을 삼킨 이야기가 아니었다.\n\n【결말 · 빈 갑옷】\n 영웅은 영원히 남았다. 다만 그 안에 당신은 없었다. 당신의 이름을, 이제 당신조차 잘 기억하지 못한다.",
   "ending": true,
   "choices": [
    {
     "t": "다른 삶으로 다시 시작한다",
     "check": "",
     "s": "cc_parent",
     "f": "cc_parent",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_end_hollow.png",
   "imgprompt": "a giant heroic bronze statue being erected in a plaza while the real weary man stands small and unnoticed in its shadow, grey melancholy"
  },
  {
   "id": "w4_end_free",
   "text": "당신은 창을 버리고 대열을 벗어났다. 아무도 영웅이 그렇게 걸어 나가리라 생각하지 못했기에, 아무도 당신을 막지 않았다.\n 안개가 당신을 삼켰다. 등 뒤에서 전쟁이 어떻게 되었는지 — 당신은 끝내 돌아보지 않았다.\n 갑옷도, 깃발도, 무용담도 길 위에 두고 왔다. 남은 것은 오직, 당신이 처음 집을 나설 때 품었던 그 마음 하나뿐이었다.\n\n【결말 · 무명의 자유】\n 당신은 영웅도, 전쟁도, 남이 써 준 이야기도 아닌 것이 되었다. 그저 당신 자신 — 그것이, 당신이 정말로 찾아 나선 것이었다.",
   "ending": true,
   "choices": [
    {
     "t": "다른 삶으로 다시 시작한다",
     "check": "",
     "s": "cc_parent",
     "f": "cc_parent",
     "sd": {
      "distset": -1
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_end_free.png",
   "imgprompt": "a lone figure walking away into morning fog leaving armor and banner behind on an empty road, open horizon, quiet freedom"
  },
  {
   "id": "w1_wound",
   "text": "길가 도랑에 탈영병 하나가 다리를 끌며 쓰러져 있었다. 헌병대에 잡히면 교수형, 두고 가면 안개 속에서 얼어 죽을 판이었다.\n \"…물, 물 좀.\" 그가 갈라진 목소리로 빌었다. 그의 눈은 이미 전쟁이 무엇인지 다 본 눈이었다.",
   "ending": false,
   "choices": [
    {
     "t": "물과 빵을 나눠 준다",
     "check": "",
     "s": "w1_camp",
     "f": "w1_camp",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "helped_deserter",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "전쟁이 어떤 곳인지 그에게 캐묻는다",
     "check": "",
     "s": "w1_camp",
     "f": "w1_camp",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "탈영병이 일러준 전선의 소문",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "못 본 척 지나친다 — 나까지 엮일 순 없다",
     "check": "",
     "s": "w1_camp",
     "f": "w1_camp",
     "sd": {
      "distset": -1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_wound.png",
   "imgprompt": "a wounded deserter collapsed in a roadside ditch begging for water, grey muddy road, a traveler pausing over him, bleak overcast"
  },
  {
   "id": "w1_drill",
   "text": "배속 첫날은 훈련과 잡역으로 채워졌다. 상사의 고함, 흙먼지, 옆자리 신병들의 겁먹은 농담.\n 저녁 배식 줄에서, 당신은 이들이 노래 속 \"용맹한 병사\"가 아니라 그저 배고픈 사람들이라는 걸 알았다.",
   "ending": false,
   "choices": [
    {
     "t": "훈련에 이를 악물고 매달린다",
     "check": "",
     "s": "w1_night",
     "f": "w1_night",
     "sd": {
      "distset": -1,
      "str": 1,
      "maxhp": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "요령을 익혀 힘을 아낀다",
     "check": "",
     "s": "w1_night",
     "f": "w1_night",
     "sd": {
      "distset": -1,
      "agi": 1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "겁먹은 신병들을 다독인다",
     "check": "",
     "s": "w1_night",
     "f": "w1_night",
     "sd": {
      "distset": -1,
      "tal": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "kind_to_recruits",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_drill.png",
   "imgprompt": "recruits drilling in a muddy training yard under a shouting sergeant, dust and wooden weapons, weary determination"
  },
  {
   "id": "w1_rally",
   "text": "첫 파도를 밀어낸 뒤 잠깐의 소강이 왔다. 부상병의 신음과, 다음 돌격을 준비하는 카렐군의 북소리가 어둠 속에 섞였다.\n 겁에 질린 신병들이 당신 곁으로 모여들었다. 누군가 방향을 잡아 주기를 기다리는 눈빛으로.",
   "ending": false,
   "choices": [
    {
     "t": "대열을 다시 세우고 지시를 내린다",
     "check": "",
     "s": "w1_choice",
     "f": "w1_choice",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "rallied_line",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "직접 최전선에 서서 방패벽을 만든다",
     "check": "",
     "s": "w1_choice",
     "f": "w1_choice",
     "sd": {
      "distset": -1,
      "str": 1,
      "maxhp": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "부상병을 뒤로 빼는 것부터 챙긴다",
     "check": "",
     "s": "w1_choice",
     "f": "w1_choice",
     "sd": {
      "distset": -1,
      "luck": 1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_rally.png",
   "imgprompt": "a brief lull in a night battle, frightened recruits gathering around one steady figure amid smoke and fallen palisade, enemy drums in the distance"
  },
  {
   "id": "w2_firstday",
   "text": "발크루아에서의 첫날은 낯선 손들에 이끌려 지나갔다. 목욕, 이발, 몸에 맞춘 새 옷. 거울 속의 당신은 점점 무용담 속 사람에 가까워졌다.\n 시종들이 분주했고, 아무도 당신의 진짜 이야기를 묻지 않았다. 그저 \"영웅님\"이 잘 준비되기만을 바랐다.",
   "ending": false,
   "choices": [
    {
     "t": "오랜만의 따뜻한 물과 대접을 즐긴다",
     "check": "",
     "s": "w2_portrait",
     "f": "w2_portrait",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "거울 속 낯선 얼굴을 오래 들여다본다",
     "check": "",
     "s": "w2_portrait",
     "f": "w2_portrait",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "uneasy_mirror",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "시종에게 이 도시의 진짜 사정을 묻는다",
     "check": "",
     "s": "w2_portrait",
     "f": "w2_portrait",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "시종에게 들은 도시의 뒷이야기",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_firstday.png",
   "imgprompt": "servants grooming and dressing a soldier into a hero in a lavish chamber, mirror reflecting a transformed figure, ornate fortress interior"
  },
  {
   "id": "w2_street",
   "text": "이튿날, 참모가 \"민심 시찰\"이라며 당신을 거리로 데리고 나갔다. 실은 당신을 보여 주기 위한 행차였다.\n 골목마다 당신의 초상화가 붙어 있었고, 아이들이 막대를 창처럼 들고 \"잿날의 영웅\" 놀이를 했다. 그 옆에서, 다리를 잃은 상이군인이 빈 그릇을 내밀고 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "아이들에게 다가가 함께 놀아 준다",
     "check": "",
     "s": "w2_armory",
     "f": "w2_armory",
     "sd": {
      "distset": -1,
      "tal": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "played_with_kids",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "상이군인의 그릇에 금화를 덜어 넣는다",
     "check": "",
     "s": "w2_armory",
     "f": "w2_armory",
     "sd": {
      "distset": -1,
      "gold": -2,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "gave_to_veteran",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "행차를 서둘러 끝내자고 참모에게 말한다",
     "check": "",
     "s": "w2_armory",
     "f": "w2_armory",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_street.png",
   "imgprompt": "a hero paraded through medieval city streets lined with his own portraits, children playing war with sticks, a legless veteran begging nearby, bittersweet"
  },
  {
   "id": "w2_rumor",
   "text": "연설이 끝난 그날 밤, 병영에 이상한 소문이 돌았다. 동부 전선의 실상이 사령부 발표와 전혀 다르다는 것이다.\n 한 고참병이 당신을 구석으로 불렀다. \"영웅님. 저 위에서 하는 말, 절반만 믿으십쇼. 나머지 절반은… 우리 같은 놈들 피로 메꾸는 거니까.\"",
   "ending": false,
   "choices": [
    {
     "t": "고참병의 말을 새겨듣는다",
     "check": "",
     "s": "w2_night",
     "f": "w2_night",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "heard_truth_rumor",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"그래도 이겨야 끝나지 않겠나\"라고 답한다",
     "check": "",
     "s": "w2_night",
     "f": "w2_night",
     "sd": {
      "distset": -1,
      "str": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "소문의 출처를 더 캐묻는다",
     "check": "",
     "s": "w2_night",
     "f": "w2_night",
     "sd": {
      "distset": -1,
      "int": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "전선의 실상을 적은 쪽지",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_rumor.png",
   "imgprompt": "a grizzled veteran pulling a hero aside in a dim barracks corner at night, whispering a warning, other soldiers asleep, single lantern"
  },
  {
   "id": "w3_trench",
   "text": "전선의 하루는 진창과 기다림으로 흘렀다. 참호 벽에 기대 조는 병사들, 물이 찬 바닥, 언제 날아올지 모르는 포탄.\n 후방 도시의 깨끗한 침상이 아득했다. 여기서는 영웅도 진흙을 먹었다.",
   "ending": false,
   "choices": [
    {
     "t": "병사들과 같은 진창에서 먹고 잔다",
     "check": "",
     "s": "w3_reunion",
     "f": "w3_reunion",
     "sd": {
      "distset": -1,
      "maxhp": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "shared_mud",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "참호를 돌며 방비의 허점을 점검한다",
     "check": "",
     "s": "w3_reunion",
     "f": "w3_reunion",
     "sd": {
      "distset": -1,
      "int": 1,
      "agi": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "젖은 화약과 무기를 손질해 둔다",
     "check": "",
     "s": "w3_reunion",
     "f": "w3_reunion",
     "sd": {
      "distset": -1,
      "str": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "잘 손질한 무기",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_trench.png",
   "imgprompt": "grim trench life at the front, soldiers dozing against muddy walls in ankle-deep water, distant shellfire, cold and waiting"
  },
  {
   "id": "w4_march",
   "text": "대공세를 향한 행군은 사흘 밤낮으로 이어졌다. 끝없는 대열, 얼어붙은 길, 그리고 아무도 입 밖에 내지 않는 물음 — 이 중 몇이나 살아 돌아올까.\n 대열 어딘가에서 누군가 낮게 노래를 흥얼거렸다. 당신이 부르던, 혹은 부르게 된 그 노래를.",
   "ending": false,
   "choices": [
    {
     "t": "대열의 맨 앞에서 걸으며 병사들을 이끈다",
     "check": "",
     "s": "w4_vigil",
     "f": "w4_vigil",
     "sd": {
      "distset": -1,
      "str": 1,
      "maxhp": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "지친 병사의 짐을 대신 져 준다",
     "check": "",
     "s": "w4_vigil",
     "f": "w4_vigil",
     "sd": {
      "distset": -1,
      "luck": 1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "carried_pack",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "홀로 뒤처져 다가올 새벽을 생각한다",
     "check": "",
     "s": "w4_vigil",
     "f": "w4_vigil",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_march.png",
   "imgprompt": "an endless army column marching across a frozen plain toward a great battle, breath fogging, grim silent soldiers, heavy grey dawn"
  },
  {
   "id": "w1_watch",
   "text": "한밤의 보초. 목책 위에서 당신은 또래 신병 하나와 나란히 섰다. 라이라고 했다.\n \"고향에 여동생이 둘 있어요.\" 라이가 어둠 너머를 보며 말했다. \"전쟁 끝나면 방앗간을 다시 열 거예요. 형은요? 왜 여기 왔어요?\"\n 안개 아래 어딘가에서, 부러진 나뭇가지 소리가 났다.",
   "ending": false,
   "choices": [
    {
     "t": "라이의 고향 이야기에 귀 기울이며 친해진다",
     "check": "",
     "s": "w1_alarm",
     "f": "w1_alarm",
     "sd": {
      "distset": -1,
      "tal": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "knows_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "경계에 집중하라고 라이를 다잡는다",
     "check": "",
     "s": "w1_alarm",
     "f": "w1_alarm",
     "sd": {
      "distset": -1,
      "agi": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "knows_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"방앗간은 도망치지 않아. 오늘 밤만 살아남자.\"",
     "check": "",
     "s": "w1_alarm",
     "f": "w1_alarm",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "knows_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_watch.png",
   "imgprompt": "two young soldiers standing night watch on a palisade wall, one pointing at stars while talking of home, quiet lantern glow, fog below"
  },
  {
   "id": "w1_bury",
   "text": "새벽, 살아남은 자들이 죽은 자들을 묻었다. 얕은 구덩이, 흙 한 줌, 이름조차 못 붙인 나무 말뚝들.\n 라이는 살아 있었다. 그러나 그의 옆자리에서 함께 웃던 신병은 그러지 못했다. 라이가 흙 앞에 무릎을 꿇은 채 오래 일어나지 못했다.\n \"…영웅님. 이게 노래에 나오던 그 영광인가요?\" 라이가 젖은 눈으로 물었다.",
   "ending": false,
   "choices": [
    {
     "t": "라이의 어깨를 짚고 함께 침묵한다",
     "check": "",
     "s": "w1_after",
     "f": "w1_after",
     "sd": {
      "distset": -1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "comforted_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "죽은 이들의 이름을 하나하나 나무에 새긴다",
     "check": "",
     "s": "w1_after",
     "f": "w1_after",
     "sd": {
      "distset": -1,
      "int": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "carved_names",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "\"영광은 없어. 그래도 우린 산 사람을 지켜야 해.\"",
     "check": "",
     "s": "w1_after",
     "f": "w1_after",
     "sd": {
      "distset": -1,
      "str": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w1_bury.png",
   "imgprompt": "soldiers digging shallow graves at dawn after a battle, rows of covered bodies, a young survivor kneeling in grief, cold grey light"
  },
  {
   "id": "w2_sitting",
   "text": "초상화 작업은 며칠에 걸쳐 이어졌다. 같은 자세로 몇 시간씩. 지루함 속에서 화가와 이런저런 이야기를 나눴다.\n \"영웅은 많이 그려 봤습니다.\" 화가가 붓을 놀리며 말했다. \"그런데 이상하죠. 다들 그림이 완성될 무렵엔, 그림 쪽이 진짜가 되고 사람 쪽이 가짜가 되더군요.\"\n 창밖에서 당신의 이름을 연호하는 소리가 아득히 들렸다.",
   "ending": false,
   "choices": [
    {
     "t": "화가의 말을 곱씹으며 앉아 있는다",
     "check": "",
     "s": "w2_recital",
     "f": "w2_recital",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "painter_words",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "화가에게 이 도시 권력자들의 뒷이야기를 캐묻는다",
     "check": "",
     "s": "w2_recital",
     "f": "w2_recital",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "화가가 흘린 권력자들의 소문",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "자세를 풀고 창가로 가 군중을 내려다본다",
     "check": "",
     "s": "w2_recital",
     "f": "w2_recital",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_sitting.png",
   "imgprompt": "a hero posing stiffly for a court painter over long hours, ornate hall, boredom and unease, afternoon light through tall windows"
  },
  {
   "id": "w2_feastend",
   "text": "연회가 끝으로 치달았다. 취한 귀족들이 탁자에 엎어지고, 악사들의 손이 느려졌다.\n 당신은 잠시 발코니로 나와 찬 밤공기를 마셨다. 발밑으로 도시의 불빛이 펼쳐졌고, 그 너머 어둠 속 어딘가에 전선이 있었다.\n 라이는, 그 신병은, 저 어둠 어디쯤에서 다시 보초를 서고 있을까.",
   "ending": false,
   "choices": [
    {
     "t": "전선의 병사들을 생각하며 잔을 비운다",
     "check": "",
     "s": "w2_faction",
     "f": "w2_faction",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "이 화려함이 무엇으로 지탱되는지 되짚어 본다",
     "check": "",
     "s": "w2_faction",
     "f": "w2_faction",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saw_the_cost",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "연회장으로 돌아가 끝까지 영웅을 연기한다",
     "check": "",
     "s": "w2_faction",
     "f": "w2_faction",
     "sd": {
      "distset": -1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_feastend.png",
   "imgprompt": "the tail end of a lavish banquet, drunken nobles slumped at tables, a hero slipping out to a cold balcony overlooking the city at night"
  },
  {
   "id": "w2_dawn",
   "text": "출정 전 마지막 새벽, 당신은 성벽에 올라 동쪽을 바라보았다. 저 끝에, 당신이 곧 서게 될 진짜 전쟁이 있었다.\n 도시는 당신을 영웅으로 만들었다. 그러나 영웅이 향하는 곳은, 노래가 끝나고 사람이 죽는 자리였다.\n 등 뒤에서 마차가 준비되는 소리가 들렸다.",
   "ending": false,
   "choices": [
    {
     "t": "각오를 다지고 마차에 오른다",
     "check": "",
     "s": "w2_orders",
     "f": "w2_orders",
     "sd": {
      "distset": -1,
      "str": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "도시를 한 번 더 눈에 담는다 — 돌아올지 모르니",
     "check": "",
     "s": "w2_orders",
     "f": "w2_orders",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "조용히 라이의 무사를 빈다",
     "check": "",
     "s": "w2_orders",
     "f": "w2_orders",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "prayed_for_rai",
     "reqflag": "knows_rai",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w2_dawn.png",
   "imgprompt": "a hero standing alone at dawn on a city rampart in ceremonial armor, looking east toward the distant front, first pale light, quiet resolve"
  },
  {
   "id": "w3_reunion",
   "text": "참호를 돌던 당신은, 익숙한 얼굴 하나와 마주쳤다. 라이였다.\n 잿날에서 함께 보초를 섰던 그 신병은, 이제 눈매가 더 단단해져 있었다. \"영웅님! 살아 계셨네요.\" 그가 웃었지만, 그 웃음에는 예전의 방앗간 얘기를 하던 소년이 반쯤 남아 있지 않았다.\n \"여동생들 편지가 끊긴 지 오래예요.\" 그가 조용히 덧붙였다.",
   "ending": false,
   "choices": [
    {
     "t": "라이와 밤새 지난 일을 나눈다",
     "check": "",
     "s": "w3_recon",
     "f": "w3_recon",
     "sd": {
      "distset": -1,
      "tal": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "rai_bond",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "라이에게 안전한 후방 보직을 알아봐 주겠다 약속한다",
     "check": "",
     "s": "w3_recon",
     "f": "w3_recon",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "promised_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "여동생들에게 부칠 편지를 대신 써 준다",
     "check": "",
     "s": "w3_recon",
     "f": "w3_recon",
     "sd": {
      "distset": -1,
      "int": 1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "rai_letter",
     "reqflag": "",
     "additem": "라이가 맡긴 편지",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_reunion.png",
   "imgprompt": "two soldiers recognizing each other in a muddy frontline trench, surprised weary reunion, one now a bit older and harder, grey rain"
  },
  {
   "id": "w3_shell",
   "text": "무인지대 한복판에서 당신이 그에게 다가서던 순간, 갑작스러운 포격이 시작됐다. 어느 쪽이 쏘았는지도 알 수 없었다.\n 당신과 잿빛 기사는, 얼떨결에 같은 포탄 구덩이로 굴러 들어가 몸을 웅크렸다. 적과 적이, 흙벽 하나를 사이에 두고 나란히 숨을 죽였다.\n 포성이 잦아들 때까지, 두 영웅은 서로의 거친 숨소리만 들었다.",
   "ending": false,
   "choices": [
    {
     "t": "포격이 멎기를 함께 기다린다",
     "check": "",
     "s": "w3_meet",
     "f": "w3_meet",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "먼저 손을 내밀어 그를 흙에서 끌어 올린다",
     "check": "",
     "s": "w3_meet",
     "f": "w3_meet",
     "sd": {
      "distset": -1,
      "str": 1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "pulled_ash_up",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "경계를 늦추지 않고 그를 살핀다",
     "check": "",
     "s": "w3_meet",
     "f": "w3_meet",
     "sd": {
      "distset": -1,
      "agi": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_shell.png",
   "imgprompt": "two enemy soldiers forced to share the same shell crater as artillery falls around them in no mans land, uneasy proximity, smoke and mud"
  },
  {
   "id": "w3_between",
   "text": "이야기가 무르익을 무렵, 무인지대 저편에서 신음이 들렸다. 부상병 하나가 철조망에 걸린 채 죽어 가고 있었다 — 어느 쪽 병사인지도 분간되지 않았다.\n 두 영웅이 동시에 그쪽을 보았다. 그리고 말없이, 함께 그를 향해 기어갔다.\n 적과 적이 나란히 한 사람을 끌어내는 동안, 잠깐이지만 전쟁은 어디에도 없었다.",
   "ending": false,
   "choices": [
    {
     "t": "부상병을 당신 쪽 참호로 넘긴다",
     "check": "",
     "s": "w3_crossroad",
     "f": "w3_crossroad",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "saved_nomans",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "상처를 함께 싸매고 각자 방향으로 돌려보낸다",
     "check": "",
     "s": "w3_crossroad",
     "f": "w3_crossroad",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "이런 순간이 왜 불가능해야 하는지 그에게 묻는다",
     "check": "",
     "s": "w3_crossroad",
     "f": "w3_crossroad",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "questioned_war",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w3_between.png",
   "imgprompt": "two enemy heroes together carrying a wounded soldier out of no mans land, momentary shared humanity, grey battlefield fog"
  },
  {
   "id": "w4_vigil",
   "text": "결전 전전날 밤, 라이가 당신의 모닥불로 찾아왔다. 손에는 반쯤 남은 술병과, 부치지 못한 편지 한 장이 들려 있었다.\n \"내일모레예요.\" 그가 불빛을 보며 말했다. \"…혹시 제가 못 돌아오면, 이 편지 좀 여동생들에게. 방앗간 얘긴 안 썼어요. 이젠 거짓말 같아서.\"\n 그가 편지를 내밀었다. 잿날의 그 밤 이후로, 라이는 참 많이 어른이 되어 있었다.",
   "ending": false,
   "choices": [
    {
     "t": "편지를 받되, \"직접 부치게 될 거야\"라고 약속한다",
     "check": "",
     "s": "w4_eve",
     "f": "w4_eve",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "rai_promise",
     "reqflag": "",
     "additem": "라이의 마지막 편지",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "라이와 밤새 술병을 나누며 웃는다",
     "check": "",
     "s": "w4_eve",
     "f": "w4_eve",
     "sd": {
      "distset": -1,
      "tal": 1,
      "maxhp": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "rai_bond",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "라이를 내일 작전에서 빼내기로 마음먹는다",
     "check": "",
     "s": "w4_eve",
     "f": "w4_eve",
     "sd": {
      "distset": -1,
      "int": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "shield_rai",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_vigil.png",
   "imgprompt": "soldiers keeping a quiet vigil around a low fire the night before a great battle, a hero and a companion sharing a last talk, dark and cold"
  },
  {
   "id": "w4_lines",
   "text": "동트기 전, 당신은 도열한 대열을 따라 걸었다. 수천의 얼굴이 당신을 지켜보았다 — 영웅이 두려워하면 자기들도 두려워해도 된다는 듯이.\n 무기를 점검하고, 겁먹은 눈들과 눈을 맞추고, 이름을 아는 이에게는 이름을 불러 주었다. 라이도 그 대열 어딘가에 서 있었다.\n 뿔피리가 울리기까지, 얼마 남지 않았다.",
   "ending": false,
   "choices": [
    {
     "t": "대열 앞에 서서 짧고 진솔한 말을 남긴다",
     "check": "",
     "s": "w4_op",
     "f": "w4_op",
     "sd": {
      "distset": -1,
      "tal": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "honest_speech_lines",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "말없이 한 사람 한 사람과 눈을 맞춘다",
     "check": "",
     "s": "w4_op",
     "f": "w4_op",
     "sd": {
      "distset": -1,
      "luck": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "선두의 위치를 다시 점검하며 각오를 다진다",
     "check": "",
     "s": "w4_op",
     "f": "w4_op",
     "sd": {
      "distset": -1,
      "str": 1,
      "dist": -3
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_lines.png",
   "imgprompt": "a commander walking the front lines before dawn among rows of soldiers checking gear, tense pre-battle silence, breath fogging in cold air"
  },
  {
   "id": "w4_signal",
   "text": "뿔피리가 길게 울렸다. 얼어붙은 평야 위로, 두 군대의 수만 발이 동시에 첫걸음을 뗐다.\n 당신은 브란군 선두에서, 잿빛 기사는 카렐군 선두에서, 서로를 향해 걸었다. 두 사람 사이의 거리가 좁혀질수록, 세상의 소리가 멀어졌다.\n 무인지대에서 나눈 말, 함께 끌어낸 부상병, 서로의 지친 눈 — 그 모든 것이 이 한 걸음에 얹혔다. 이제 곧, 당신은 당신의 전쟁을 고른다.",
   "ending": false,
   "choices": [
    {
     "t": "그와의 거리가 열 걸음 남은 지점에서 — 멈춘다",
     "check": "",
     "s": "w4_climax",
     "f": "w4_climax",
     "sd": {
      "distset": -1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    },
    {
     "t": "그와의 거리가 열 걸음 남은 지점에서 — 마주 본다",
     "check": "",
     "s": "w4_climax",
     "f": "w4_climax",
     "sd": {
      "distset": -1,
      "dist": -4
     },
     "fd": {
      "distset": -1
     },
     "cost": 0,
     "mcost": 0,
     "setreason": "",
     "reqreason": "",
     "setflag": "",
     "reqflag": "",
     "additem": "",
     "lead": "",
     "reqitem": "",
     "usebonus": ""
    }
   ],
   "img": "w4_signal.png",
   "imgprompt": "the tense instant before two armies clash at dawn, horns raised, two lone heroes stepping into the gap, the whole plain holding its breath"
  }
 ]
};
