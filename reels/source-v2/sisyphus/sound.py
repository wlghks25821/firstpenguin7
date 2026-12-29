import json,numpy as np,soundfile as sf,sys
sys.path.insert(0,'s3');from lines import L
SR=44100;T=json.load(open('s3/tl.json'));N=int(T['end']*SR)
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
J=json.load(open('s3/keys.json'));Q=J['K']
def boom(g=1):
    t=np.arange(int(.9*SR))/SR;x=np.sin(2*np.pi*(44*t+60/22*(1-np.exp(-t*22))))*np.exp(-t*6.5);n=noise(.12,300,3500);x[:len(n)]+=.5*n*np.exp(-np.arange(len(n))/SR*45);return x*g
def rip(d=.34):
    x=noise(d,1400,7500);n=len(x);e=np.repeat(R.random(n//160+1),160)[:n]**2.2;return x*e*np.sin(np.pi*np.linspace(0,1,n)**.7)
def knock(q):
    t=np.arange(int(.16*SR))/SR;return np.sin(2*np.pi*q*t)*np.exp(-t*42)+.4*np.sin(2*np.pi*q*2.6*t)*np.exp(-t*70)
def grind(a,e,g):
    d=e-a;x=noise(d,60,380);t=np.linspace(0,d,len(x));add(fx,x*(.55+.45*np.sin(t*5.2))*np.minimum(1,np.minimum(t/.1,(d-t)/.1)),a,g)
for a,p in J['hits']:add(fx,boom(),a,.16+p*.0085)
for a in J['tears']:add(fx,rip(),a-.03,.2,R.uniform(-.3,.3))
for j in range(34):add(fx,knock(R.uniform(1300,1700)),Q['mon']*(j/34)**.6*.98,.05,R.uniform(-.3,.3))
grind(0,Q['this']-.25,.10);add(fx,whoosh(.4,120,900),Q['this']-.32,.4)
for a,e in((Q['k1'],Q['cht']),(Q['k2'],Q['d']-.1),(Q['d'],Q['top']),(Q['e'],Q['man']-.1),(Q['f'],Q['n']-.1),(Q['g'],Q['h'])):grind(a,e,.06)
for x in(.2,.4,.55):add(fx,boom(),Q['fell']+x,.16)
for i in range(6):add(fx,noise(.12,1800,7000)*np.exp(-np.linspace(0,5,5292)),Q['ans']+i*.14+.22,.12,(-1)**i*.4)
for i in range(34):add(fx,noise(.07,500,3000)*np.exp(-np.linspace(0,5,3087)),Q['by']+.27+i/34*(Q['more']+.25-Q['by']),.09,R.uniform(-.5,.5))
add(fx,noise(.3,1500,6000)*np.sin(np.pi*np.linspace(0,1,13230)),Q['meant']-.1,.16)
IN,SW,CUT=Q['c']-.3,T['g']['e'],Q['h']

for i,*_ in L:
    x,_s=sf.read(f's3/n9_{i}.wav');k=int(.004*_s);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);z=int(T[i]['s']*SR);x=x[:N-z];vo[z:z+len(x)]+=x
import subprocess
def ff(a,*f):return subprocess.run(['ffmpeg','-v','error',*a,'-ac','2' if len(f)>1 else '1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
sf.write('s3/vo.wav',vo,SR)
vo=np.frombuffer(ff(['-i','s3/vo.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2']),'float32').astype(float);vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];vo*=.8/abs(vo).max()
trk,st=sys.argv[1],float(sys.argv[2])
b=np.frombuffer(ff(['-ss',str(st),'-i',trk,'-t',str(N/SR+.2-IN),'-af','loudnorm=I=-20:TP=-3:LRA=7'],1,2),'float32').reshape(-1,2)
m=np.zeros((N,2));z=int(IN*SR);b=b[:N-z];m[z:z+len(b)]=b
# reference curve: silence, then a low bed under the voice, a swell once the voice stops, and a cut to near silence for the loop
tt=np.arange(N)/SR;sm=sum(T[i]['e'] for i in('p1',) if i in T) or 0
gdb=np.interp(tt,[0,IN,IN+3,SW-6,SW-.1,SW+.75,CUT-.12,CUT+.35,T['end']],[-60,-22,-7,-5,-2,11,11,-26,-60])
air=noise(N/SR+.01,60,260)[:N]*.006
o=vo[:,None]*1.0+fx*.8+m*(10**(gdb/20))[:,None]+air[:,None];e=int(.006*SR);o[:e]*=np.linspace(0,1,e)[:,None];o[-e:]*=np.linspace(1,0,e)[:,None]
pk=abs(o).max();sf.write('s3/mix_bgm.wav',np.tanh(o*.85),SR)
f=lambda a,b,q:round(20*np.log10((q[int(a*SR):int(b*SR)]**2).mean()**.5+1e-9),1)
print('s3','voice',f(IN+3,SW-1,vo),'bed',f(IN+3,SW-1,m*(10**(gdb/20))[:,None]),'swell',f(SW+.6,CUT-.1,m*(10**(gdb/20))[:,None]),'peak',round(pk,2))
