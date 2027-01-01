# Runs on Kaggle (private script notebook "reels studio", internet on, GPU off): rebuilds one reel from the public repo.
import subprocess,os,time,sys
REEL='r6';BGM='bgm/evening.mp3';OFF='0';NAME='reel'
T0=time.time();W='/tmp/w';OUT='/kaggle/working'
env=dict(os.environ,NODE_PATH='/tmp/nm/node_modules',PLAYWRIGHT_BROWSERS_PATH='/tmp/pw')
def sh(c,cwd=None,ok=False):
    t=time.time();r=subprocess.run(['bash','-c',c],cwd=cwd,env=env,capture_output=True,text=True)
    print(f'[{time.time()-t:.0f}s rc={r.returncode}]',c[:110]);print((r.stdout+r.stderr)[-1800:],flush=True)
    if r.returncode and not ok:sys.exit(1)
sh('git clone -q --depth 1 -b claude/charming-babbage-kp0itt https://github.com/wlghks25821/firstpenguin7 /tmp/repo')
sh('mkdir -p /tmp/nm && cd /tmp/nm && npm init -y >/dev/null && npm i playwright 2>&1 | tail -1 && npx playwright install --with-deps chromium 2>&1 | tail -1')
sh(f'bash /tmp/repo/reels/source-v2/kit/restore.sh {W} 2>&1 | tail -3')
# Kaggle cannot make a venv: use its own Python under the same path
sh('''pip install -q sherpa-onnx==2.0.4 faster-whisper==1.2.1 soundfile 2>&1 | tail -3; rm -rf v; mkdir -p v/bin; printf '#!/bin/bash\\nexec python3 "$@"\\n' > v/bin/python; chmod +x v/bin/python; v/bin/python -c "import sherpa_onnx,faster_whisper,soundfile,scipy;print(1)"''',W)
sh(f'v/bin/python lib3/narr.py {REEL} .9',W)
sh(f'v/bin/python {REEL}/timing.py | tail -1; bash {REEL}/build.sh',W)
sh(f'v/bin/python {REEL}/sound.py {BGM} {OFF}',W)
sh(f'''for k in 0 1 2 3; do node {REEL}/render.js part 4 $k > {REEL}/o$k 2>&1 & done; wait; for k in 0 1 2 3; do echo "file 'part$k.mp4'"; done > {REEL}/parts.txt; ls -la {REEL}/*.mp4''',W)
sh(f'''bash lib3/mux.sh {REEL} {OUT}/{NAME}.mp4 && v/bin/python {REEL}/check.py {OUT}/{NAME}.mp4; ffprobe -v error -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv {OUT}/{NAME}.mp4; ffmpeg -hide_banner -nostats -i {OUT}/{NAME}.mp4 -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E " I:|Peak:"; ffmpeg -y -v error -i {OUT}/{NAME}.mp4 -vf fps=1,scale=216:-1,tile=11x4 -frames:v 1 {OUT}/contact.jpg''',W)
print('DONE',round(time.time()-T0),'s')
