import sys;sys.path.insert(0,'h2')
from tts import *;from lines import L
import subprocess;from faster_whisper import WhisperModel
m=WhisperModel('asr/m',device='cpu',compute_type='int8',cpu_threads=4)
for sid in map(int,sys.argv[1:]):
    parts=[];pit=[]
    for i,tx,p,_ in L:
        x,sr=say(tx,sid,1.0)
        k=np.where(abs(x)>.012)[0];x=x[max(0,k[0]-900):k[-1]+2600];sf.write(f'h2/n{sid}_{i}.wav',x,sr);parts+=[x,np.zeros(int(sr*p),'float32')]
    x=np.concatenate(parts);sf.write(f'h2/full{sid}.wav',x,sr)
    au=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'h2/full{sid}.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
    s=list(m.transcribe(au,language='en',beam_size=5,condition_on_previous_text=False)[0])
    print(sid,round(len(x)/sr,1),f0(x,sr),round(np.mean([a.avg_logprob for a in s]),3),' '.join(a.text.strip() for a in s),flush=True)
