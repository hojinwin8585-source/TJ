#!/bin/bash
# 음식을 넷으로 나눠 한꺼번에 만들고 앱 파일로 담기
cd "$(dirname "$0")"; PY=${PY:-/home/user/blender/env/bin/python}
one(){ n=$1; shift; PART=$n $PY 만들기.py 음식 $* 2>&1 | grep -v INFO; }
one 1 berry calyx berryup berryhalf sprig blueberry apple orange strawberry banana grapes watermelon tomato lemon pineapple & one 2 peach carrot corn cucumber eggplant onion potato sweetpotato mushroom &
one 3 broccoli paprika greenpepper pumpkin lettuce egg cheese sausage bacon & one 4 meat fish shrimp croissant bread baguette donut muffin cookie cherry &
one2(){ $PY 만들기.py $1 2>&1 | grep -v INFO; }
one2 디저트 & one2 자연 & wait; python3 담기.py
