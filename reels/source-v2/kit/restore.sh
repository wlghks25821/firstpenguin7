#!/bin/bash
# Rebuilds the video workspace: bash restore.sh <empty folder>. Takes a few minutes.
set -e; K=$(cd "$(dirname "$0")" && pwd); W=$1; mkdir -p "$W"; cp -r $K/. "$W/"; cd "$W"; mkdir -p voice model asr/m bgm out
sed -i "s#/tmp/claude-0/s/207064010104/scratchpad/#$W/#g" $(grep -rl '/tmp/claude-0/s/207064010104/scratchpad/' --include=*.py --include=*.js --include=*.sh . | grep -v restore.sh)
( cd voice; npm pack @3sln/donki-lle-voice-multi@0.1.1 @3sln/donki-lle-voice-multi-2@0.1.1 @3sln/donki-lle-voice-multi-3@0.1.1 >/dev/null 2>&1; for f in *.tgz; do mkdir -p ${f%.tgz}; tar xzf $f -C ${f%.tgz}; done; cd ..; python3 -I assemble.py ) &
( cd asr; npm pack @skillninja/shortmovie-telop-model-p{0,1,2,3}@1.0.0 >/dev/null 2>&1; for f in *.tgz; do mkdir -p ${f%.tgz}; tar xzf $f -C ${f%.tgz}; done; cat skillninja*p{0,1,2,3}-1.0.0/package/model.bin.part* > m/model.bin; cp skillninja*p0-1.0.0/package/{config,preprocessor_config,tokenizer,vocabulary}.json m/; echo "asr $(sha256sum m/model.bin | cut -c1-12) expected $(cut -c1-12 skillninja*p0-1.0.0/package/model.sha256)" ) &
( python3 -m venv v; v/bin/pip -q install sherpa-onnx==2.0.4 faster-whisper==1.2.1 numpy soundfile scipy pillow opencv-python-headless 2>&1 | tail -2 ) &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Immersed.mp3" -o bgm/immersed.mp3 &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Lost%20Time.mp3" -o bgm/lost.mp3 &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reawakening.mp3" -o bgm/reawak.mp3 &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heart%20of%20Nowhere.mp3" -o bgm/heart.mp3 &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Rumination.mp3" -o bgm/rumin.mp3 &
curl -sfL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Evening.mp3" -o bgm/evening.mp3 &
wait; ls model asr/m bgm; echo RESTORED
