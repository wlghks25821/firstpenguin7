# 릴스 v2 작업 환경

`bash restore.sh <빈 폴더의 절대 경로>` 로 되살린 뒤, 그 폴더에서 실행한다 (s3 = 시지프, h3 = 고슴도치, r3 = 사르트르, r4 = 니체, r5 = 세네카, r6 = 쇼펜하우어 시계추).

1. 대본 `s3/lines.py` 수정 → `v/bin/python lib3/narr.py s3 .9 <바꾼 줄 id들>` (목소리, 받아쓰기 확인)
2. `v/bin/python s3/timing.py` → 장면 `s3/own.js` 수정 → `bash lib3/build.sh`, r3, r4는 `bash r3/build.sh`, `bash r4/build.sh`, `bash r5/build.sh`, `bash r6/build.sh` (오류 검사, "bad: []"여야 함)
3. `bash s3/stills.sh 0,1.2 3,5` → `s3/sheet.jpg` 로 화면 확인
4. `v/bin/python s3/sound.py bgm/immersed.mp3 98` (고슴도치는 `bgm/lost.mp3 0`, 사르트르는 `bgm/heart.mp3 90`, 니체는 `bgm/reawak.mp3 56.5`, 세네카는 `bgm/rumin.mp3 17.75`, 시계추는 `bgm/evening.mp3 0`)
5. `for k in 0 1 2 3; do node s3/render.js part 4 $k & done; wait`, `s3/parts.txt`에 `file 'part0.mp4'`~`part3.mp4` 네 줄
6. `bash lib3/mux.sh s3 out/sisyphus.mp4` → `v/bin/python s3/check.py out/sisyphus.mp4`, 음량(-14 LUFS), 1초 간격 화면 확인
7. 표지: `node lib2/cover.js s3 '{...}'`
