import json,numpy as np,soundfile as sf,sys
sys.path.insert(0,'t2');from lines import L
SR=44100;T=json.load(open('t2/tl.json'));K=json.load(open('t2/keys.json'));N=int(T['end']*SR)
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
for w in K['wipes']:add(fx,whoosh(.38,900,6000),w-.05,.10)
def prick():
    t=np.arange(int(.35*SR))/SR;return .5*np.sin(2*np.pi*(70+110*np.exp(-t*30))*t)*np.exp(-t*14)+.18*(np.sin(2*np.pi*2350*t)+np.sin(2*np.pi*2490*t))*np.exp(-t*30)
def scrib():
    x=noise(.3,1800,6500);t=np.arange(len(x))/SR;return x*(.5+.5*np.sign(np.sin(2*np.pi*13*t)))*np.exp(-t*5)
def thud():
    t=np.arange(int(.22*SR))/SR;return np.sin(2*np.pi*(85+50*np.exp(-t*40))*t)*np.exp(-t*20)
def knock(q):
    t=np.arange(int(.16*SR))/SR;f=q;return (np.sin(2*np.pi*f*t)*np.exp(-t*42)+.5*np.sin(2*np.pi*f*2.6*t)*np.exp(-t*70)+.25*noise(.16,900,3800)[:len(t)]*np.exp(-t*90))
for j,x in enumerate(K['swaps']):add(fx,knock(R.uniform(260,430)),x+.1,.34 if j<2 else .15,R.uniform(-.4,.4))
for x in K['heads']:add(fx,knock(R.uniform(280,460)),x+.1,.13,R.uniform(-.4,.4))
for j in range(24):add(fx,knock(R.uniform(200,360)),K['built']-.1+j*.045+.3,.12,R.uniform(-.4,.4))
for x in(K['same'],K['rot'],K['they']-.4,K['fs'],K['real']):add(fx,scrib(),x-.05,.09)
for k in('plu','hob','ath'):add(fx,thud(),K[k]-.05,.24)
add(fx,whoosh(.6,400,3000),K['planks']-.12,.2)
for a,e in((K['c']-.3,K['d']-.1),(K['i2']-.3,T['end'])): # sea
    d=e-a;x=noise(d,180,1500);t=np.linspace(0,d,len(x));add(fx,x*(.5+.5*np.sin(t*2.1))*np.minimum(1,np.minimum(t/.5,(d-t)/.5)),a,.075)
for i,*_ in L:
    x,_s=sf.read(f't2/n8_{i}.wav');k=int(T[i]['s']*SR);vo[k:k+len(x)]+=x
env=np.convolve(np.abs(vo),np.ones(6000)/6000,'same');duck=1-.5*np.clip(np.convolve(env,np.ones(9000)/9000,'same')/.03,0,1)
vo*=.9/abs(vo).max()
# stems for a licensed track: voice+effects, plus the ducking curve
sf.write('t2/voice_fx.wav',vo[:,None]+fx*.8,SR,subtype='FLOAT');np.save('t2/duck.npy',duck.astype('float32'))
if len(sys.argv)>1:
    import subprocess
    trk,start=sys.argv[1],sys.argv[2] if len(sys.argv)>2 else '0'
    b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',start,'-i',trk,'-t',str(N/SR+1),'-af','acompressor=threshold=-32dB:ratio=2.2:attack=60:release=900:makeup=2,loudnorm=I=-20:TP=-3:LRA=9','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'float32').reshape(-1,2)
    b=np.pad(b,((0,max(0,N-len(b))),(0,0)))
    b=b[:N]*np.minimum(1,np.arange(N)/(SR*.5))[:,None]*(duck[:,None]**1.2)*.85
    m=vo[:,None]+fx*.8+b;m*=np.minimum(1,(N-np.arange(N))/(SR*1.6))[:,None]
    sf.write('t2/mix_bgm.wav',np.tanh(m*.9),SR)
