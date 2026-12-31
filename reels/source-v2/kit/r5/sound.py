import json,numpy as np,soundfile as sf,sys
sys.path.insert(0,'r5');from lines import L
SR=44100;T=json.load(open('r5/tl.json'));N=int(T['end']*SR)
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
J=json.load(open('r5/keys.json'));Q=J['K']
def w(i,q):return next(x[1] for c in T[i]['ch'] for l in c for x in l if q in x[0].lower())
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
def creak(d):
    n=int(d*SR);t=np.arange(n)/SR;f=np.linspace(95,190,n)+18*np.sin(2*np.pi*2.3*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-((t*31)%1)*3);X=np.fft.rfft(x);q=np.fft.rfftfreq(n,1/SR);X*=np.exp(-(np.log(np.maximum(q,1)/900)/1.0)**2);x=np.fft.irfft(X,n);return x/abs(x).max()*np.sin(np.pi*np.linspace(0,1,n))**.6
def step(g):
    t=np.arange(int(.22*SR))/SR;x=np.sin(2*np.pi*82*t)*np.exp(-t*28);n=noise(.05,500,2600);x[:len(n)]+=.5*n*np.exp(-np.arange(len(n))/SR*90);return x*g
def flap(d,g,a,p):
    n=noise(d,180,1500);t=np.linspace(0,d,len(n));add(fx,n*np.maximum(0,np.sin(t*2*np.pi*9))**2*np.sin(np.pi*t/d)**.5,a,g,p)
flap(1.5,.16,0,.3);flap(.9,.22,Q['wr'],-.3);flap(1.8,.10,Q['im2'],.2);flap(1.6,.12,Q['tm']-.1,-.2)
for i in range(int(Q['n2']/.5)):add(fx,knock(1900 if i%2 else 1500),.25+i*.5,.06,.15*(-1)**i)
add(fx,knock(420),Q['b1']+.05,.16);add(fx,rip(.35),Q['lf']-.03,.22)
for i in range(3):add(fx,rip(.12),Q['n2']+.08+i*.16,.16)
add(fx,boom(.5),Q['re']+.2,.3);add(fx,whoosh(1.6,150,900),Q['k12'],.12);add(fx,knock(200),Q['de'],.25)
add(fx,whoosh(.9,120,900),Q['sh']-.85,.22)
for i in range(6):add(fx,rip(.1),Q['d2']+.1+i*.11,.09)
add(fx,knock(260),Q['pd']+.22,.35);add(fx,whoosh(.35),Q['on'],.15);add(fx,creak(.6),Q['g']-.05,.10)
IN,SW,CUT=Q['n2']-.05,T['g']['e'],Q['h']

for i,*_ in L:
    x,_s=sf.read(f'r5/n9_{i}.wav');k=int(.004*_s);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);z=int(T[i]['s']*SR);x=x[:N-z];vo[z:z+len(x)]+=x
import subprocess
def ff(a,*f):return subprocess.run(['ffmpeg','-v','error',*a,'-ac','2' if len(f)>1 else '1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
sf.write('r5/vo.wav',vo,SR)
vo=np.frombuffer(ff(['-i','r5/vo.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2']),'float32').astype(float);vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];vo*=.8/abs(vo).max()
trk,st=sys.argv[1],float(sys.argv[2])
b=np.frombuffer(ff(['-ss',str(st),'-i',trk,'-t',str(N/SR+.2-IN),'-af','loudnorm=I=-20:TP=-3:LRA=7'],1,2),'float32').reshape(-1,2)
m=np.zeros((N,2));z=int(IN*SR);b=b[:N-z];m[z:z+len(b)]=b
# reference curve: silence, then a low bed under the voice, a swell once the voice stops, and a cut to near silence for the loop
tt=np.arange(N)/SR;sm=sum(T[i]['e'] for i in('p1',) if i in T) or 0
gdb=np.interp(tt,[0,IN,IN+3,SW-6,SW-.1,SW+.75,CUT-.12,CUT+.35,T['end']],[-60,-22,-7,-5,-3,3,3,-28,-60])
air=noise(N/SR+.01,60,260)[:N]*.006
o=vo[:,None]*1.0+fx*.8+m*(10**(gdb/20))[:,None]+air[:,None];e=int(.006*SR);o[:e]*=np.linspace(0,1,e)[:,None];o[-e:]*=np.linspace(1,0,e)[:,None]
pk=abs(o).max();sf.write('r5/mix_bgm.wav',np.tanh(o*.85),SR)
f=lambda a,b,q:round(20*np.log10((q[int(a*SR):int(b*SR)]**2).mean()**.5+1e-9),1)
print('r5','voice',f(IN+3,SW-1,vo),'bed',f(IN+3,SW-1,m*(10**(gdb/20))[:,None]),'swell',f(SW+.6,CUT-.1,m*(10**(gdb/20))[:,None]),'peak',round(pk,2))
