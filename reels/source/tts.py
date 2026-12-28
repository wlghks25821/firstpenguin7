import sherpa_onnx as s,numpy as np,soundfile as sf
M='/tmp/claude-0/s/207064010104/scratchpad/model/'
c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(*[M+x for x in('duration_predictor.onnx','text_encoder.onnx','vector_estimator.onnx','vocoder.onnx','tts.json','unicode_indexer.bin','voice.bin')]),num_threads=4))
t=s.OfflineTts(c)
def say(text,sid,speed=1.0,steps=16):
    g=s.GenerationConfig();g.sid=sid;g.speed=speed;g.num_steps=steps;g.extra={'lang':'en'}
    a=t.generate(text,g);return np.array(a.samples,dtype='float32'),a.sample_rate
def f0(x,sr):
    r=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048]*np.hanning(2048)
        if np.sqrt((w**2).mean())<.02: continue
        a=np.fft.irfft(abs(np.fft.rfft(w,8192))**2)
        lo,hi=int(sr/350),int(sr/65);k=a[lo:hi].argmax()+lo
        if a[k]>.4*a[0]: r.append(sr/k)
    return np.percentile(r,[10,50,90]).round() if r else None
if __name__=='__main__':
    print(t.num_speakers,t.sample_rate)
    for i in range(t.num_speakers):
        x,sr=say('죽고 싶다던 사람에게 신이 처음 한 일은, 설교가 아니었습니다.',i);sf.write(f'work/v{i}.wav',x,sr);print(i,round(len(x)/sr,2),f0(x,sr))
