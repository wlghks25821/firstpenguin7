import sys,subprocess;D=sys.argv[1];SP=float(sys.argv[2]);sys.path[:0]=['h2',D]
from tts import *;import importlib.util as u
sp=u.spec_from_file_location('L',D+'/lines.py');q=u.module_from_spec(sp);sp.loader.exec_module(q)
from faster_whisper import WhisperModel
m=WhisperModel('asr/m',device='cpu',compute_type='int8',cpu_threads=2);tot=.1
R={'Schopenhauer':'Shopen-hower','Sartre':'Sart','Nietzsche':'Neecha','amor fati':'ah-mor fah-tee'}
for i,tx,p,_ in q.L:
    if len(sys.argv)>3 and i not in sys.argv[3:]:continue
    s=tx
    for a,b in R.items():s=s.replace(a,b)
    x,sr=say(s,9,SP);k=np.where(abs(x)>.012)[0];x=x[max(0,k[0]-900):k[-1]+2600]
    sf.write('/tmp/_%s%s.wav'%(D,i),x,sr);o=f'{D}/n9_{i}.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_%s%s.wav'%(D,i),'-af','rubberband=pitch=0.93:formant=shifted,equalizer=f=110:t=q:w=0.9:g=2.5','-ar',str(sr),o],check=True)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
    h=' '.join(a.text.strip() for a in m.transcribe(y,language='en',beam_size=5)[0]);d=sf.info(o).duration;tot+=d+p
    print(i,round(d,2),f0(sf.read(o)[0],sr),'|',tx,'|',h,flush=True)
print(D,'TOTAL',round(tot,2))
