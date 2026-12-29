import soundfile as sf,numpy as np,subprocess,sys
def load(f,a=0,d=99):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
def f0(x,sr=16000):
    o=[];n=1024
    for i in range(0,len(x)-n,320):
        s=x[i:i+n]-x[i:i+n].mean()
        if (s**2).mean()**.5<.03:continue
        a=np.correlate(s,s,'full')[n-1:];a/=a[0]*np.linspace(1,.2,n);L=slice(sr//300,sr//60);k=a[L].argmax()+L.start
        if a[k]>.55:o.append(sr/k)
    return np.percentile(o,[10,50,90]).round() if o else None
def spec(x):
    S=abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/16000);return [round(10*np.log10(S[(f>=a)&(f<b)].sum()/S.sum()),1) for a,b in((60,150),(150,400),(400,1000),(1000,3000),(3000,8000))]
R='/home/user/firstpenguin7/reels/'
if __name__=='__main__':
    for n,x in(('refB',load('ref3/a.wav',30.9,19.4)),('ours hedgehog',load(R+'v2-hedgehog.mp4')),('ours sisyphus',load(R+'v2-sisyphus.mp4'))):print(n,'f0 p10/50/90',f0(x),'bands',spec(x))
    x=load('ref3/a.wav',30.8,22.9);g=[round(float(20*np.log10((x[i:i+1600]**2).mean()**.5+1e-9))) for i in range(0,len(x)-1600,1600)];print('refB level per .1s from 30.8',*g)
    x=load(R+'v2-hedgehog.mp4');print('ours',*[round(float(20*np.log10((x[i:i+1600]**2).mean()**.5+1e-9))) for i in range(0,len(x)-1600,1600)])
