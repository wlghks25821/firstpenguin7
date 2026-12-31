import sys,json,subprocess;sys.path.insert(0,'r3')
from lines import L;import soundfile as sf,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('asr/m',device='cpu',compute_type='int8',cpu_threads=4)
t=.1;o=[];T={}
for i,tx,p,cap in L:
    f=f'r3/n9_{i}.wav';d=sf.info(f).duration
    au=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
    ws=[w for s in m.transcribe(au,language='en',beam_size=5,word_timestamps=True)[0] for w in s.words]
    if i=='s' and len(ws)==15:
        ws=[ws[0]]+ws[2:]
    toks=[w for c in cap.split('|') for l in c.split('/') for w in l.split()]
    if len(ws)==len(toks): st=[max(0,w.start) for w in ws];how='asr'
    else:
        n=[len(w)+2 for w in toks];st=[d*sum(n[:k])/sum(n) for k in range(len(n))];how='PROP'
    st[0]=0
    print(i,how,round(t,2),round(d,2),' '.join(f'{a}@{b:.2f}' for a,b in zip(toks,st)))
    k=0;ch=[]
    for c in cap.split('|'):
        ls=[]
        for l in c.split('/'):
            r=[]
            for w in l.split(): r.append([w,round(t+st[k],3)]);k+=1
            ls.append(r)
        ch.append(ls)
    T[i]=dict(s=round(t,3),e=round(t+d,3),ch=ch);t+=d+p
T['end']=round(t,3);json.dump(T,open('r3/tl.json','w'));open('r3/tl.js','w').write('window.TL='+json.dumps(T));print(t)
