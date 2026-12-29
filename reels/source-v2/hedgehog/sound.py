import json,numpy as np,soundfile as sf,sys
sys.path.insert(0,'h2');from lines import L
SR=44100;T=json.load(open('h2/tl.json'));N=int(T['end']*SR)
R=np.random.default_rng(1);mus=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros(N)
def add(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]*g;b[i:i+len(x),0]+=x*np.sqrt((1-pan)/2);b[i:i+len(x),1]+=x*np.sqrt((1+pan)/2)
hz=lambda m:440*2**((m-69)/12)
def ma(m,d=.9):  # marimba
    t=np.arange(int(d*SR))/SR;f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*5.5)+.28*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*19)+.08*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*45))*np.minimum(1,t/.002)
def bass(m,d):
    t=np.arange(int(d*SR))/SR;f=hz(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t)))*np.exp(-t*2.2)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
def pad(ms,d):
    t=np.arange(int(d*SR))/SR;x=sum(np.sin(2*np.pi*hz(m)*t*(1+e))+.3*np.sin(4*np.pi*hz(m)*t*(1-e)) for m in ms for e in(-.0013,.0013));return x/len(ms)*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6)
def noise(d,lo,hi):
    n=int(d*SR);X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-(np.log(np.maximum(f,1)/np.sqrt(lo*hi))/np.log(hi/lo)*1.7)**2);x=np.fft.irfft(X,n);return x/abs(x).max()
def whoosh(d=.45,lo=500,hi=4000):
    x=noise(d,lo,hi);u=np.linspace(0,1,len(x));return x*np.sin(np.pi*u**.6)**2
J=json.load(open('h2/keys.json'));Q=J['K']
def boom(g=1):
    t=np.arange(int(.9*SR))/SR;x=np.sin(2*np.pi*(44*t+60/22*(1-np.exp(-t*22))))*np.exp(-t*6.5);n=noise(.12,300,3500);x[:len(n)]+=.5*n*np.exp(-np.arange(len(n))/SR*45);return x*g
def rip(d=.34):
    x=noise(d,1400,7500);n=len(x);e=np.repeat(R.random(n//160+1),160)[:n]**2.2;return x*e*np.sin(np.pi*np.linspace(0,1,n)**.7)
def knock(q):
    t=np.arange(int(.16*SR))/SR;return np.sin(2*np.pi*q*t)*np.exp(-t*42)+.4*np.sin(2*np.pi*q*2.6*t)*np.exp(-t*70)
def grind(a,e,g):
    d=e-a;x=noise(d,60,380);t=np.linspace(0,d,len(x));add(fx,x*(.55+.45*np.sin(t*5.2))*np.minimum(1,np.minimum(t/.1,(d-t)/.1)),a,g)
for a,p in J['hits']:add(fx,boom(),a,.30+p*.011)
for a in J['tears']:add(fx,rip(),a-.03,.34,R.uniform(-.3,.3))
for a in J['cuts'][1:]:add(fx,knock(150),a,.16)
add(fx,whoosh(.5,2000,9000),Q['hurt']-.32,.3)
for j in range(22):add(fx,knock(R.uniform(900,2100)),Q['hurt']-.05+j*.011,.10,R.uniform(-.6,.6))
for a,e in((Q['d1']-.1,Q['d2']-.1),(Q['e2']-.08,Q['e3']-.08),(Q['not'],Q['h']-.16)):
    d=e-a;x=noise(d,250,1100);t=np.linspace(0,d,len(x));add(fx,x*np.minimum(1,np.minimum(t/.1,(d-t)/.1)),a,.09)

for i,*_ in L:
    x,_s=sf.read(f'h2/n8_{i}.wav');z=int(T[i]['s']*SR);x=x[:N-z];vo[z:z+len(x)]+=x
env=np.convolve(np.abs(vo),np.ones(6000)/6000,'same');duck=1-.45*np.clip(np.convolve(env,np.ones(9000)/9000,'same')/.03,0,1);vo*=.9/abs(vo).max()
import subprocess
trk,st=sys.argv[1],float(sys.argv[2]);X=int(.7*SR)
b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(st-.7),'-i',trk,'-t',str(N/SR+.7),'-af','acompressor=threshold=-32dB:ratio=2.2:attack=60:release=900:makeup=2,loudnorm=I=-20:TP=-3:LRA=9','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'float32').reshape(-1,2)
b=np.pad(b,((0,max(0,N+X-len(b))),(0,0)));m=b[X:X+N].copy();u=np.linspace(0,1,X)[:,None];m[-X:]=m[-X:]*np.sqrt(1-u)+b[:X]*np.sqrt(u)  # the end melts into the beginning
o=vo[:,None]+fx*.8+m*duck[:,None]*.8;e=int(.006*SR);o[:e]*=np.linspace(0,1,e)[:,None];o[-e:]*=np.linspace(1,0,e)[:,None]
sf.write('h2/mix_bgm.wav',np.tanh(o*.9),SR)
