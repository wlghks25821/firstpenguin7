import numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as N
S=1080;K=2;Z=S*K;r=np.random.default_rng(7)
def paper(col,amp=1):
    f=sum(cv2.GaussianBlur(r.standard_normal((Z,Z)).astype('float32'),(0,0),s)*k for s,k in((1.6,7),(9,16),(90,230)))
    return np.array(col)+f[...,None]*amp
cv=paper((232,88,58))
def lay(rgb,m,off=(10,14),blur=16,op=.42):
    global cv
    sh=cv2.GaussianBlur(np.roll(m,(off[1],off[0]),(0,1)),(0,0),blur)*op
    cv=cv*(1-sh[...,None]);cv=cv*(1-m[...,None])+rgb*m[...,None]
def mask(polys):
    m=np.zeros((Z,Z),'uint8')
    for p in polys:cv2.fillPoly(m,[np.array(p,int)],255)
    return cv2.GaussianBlur(m,(0,0),1.2).astype('float32')/255
c=np.array([Z/2,Z*.47])
# two hand-cut sunbursts, tone on tone, like thoughts leaving the head
def rays(n,ri,ro,wd,ph):
    P=[]
    for i in range(n):
        a=2*np.pi*i/n+ph+r.normal(0,.018);w=wd*(1+r.normal(0,.1));R=ro
        f=lambda q,t:c+q*np.array([np.cos(t),np.sin(t)])
        P.append([f(ri,a-w*.25),f(R,a-w),f(R,a+w),f(ri,a+w*.25)])
    return P
lay(paper((196,58,38)),mask(rays(14,200,2000,.115,.11)))
# deckled inner disc
t=np.linspace(0,2*np.pi,46,endpoint=False);rad=775+r.normal(0,11,46)
rad=800+r.normal(0,10,46)
lay(paper((34,60,72)),mask([[c+q*np.array([np.cos(a),np.sin(a)]) for a,q in zip(t+.05,rad)]]),off=(9,12),blur=16,op=.45)
# portrait, untouched apart from the scissors
im=Image.open('cut/schop.png');s=.60*K;im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
ox,oy=int(Z/2-985*s),int(Z*.155-120*s);L=Image.new('RGBA',(Z,Z));L.paste(im,(ox,oy));x=np.asarray(L).astype('float32');a=x[...,3]/255
h=np.zeros((Z,Z),'uint8');cv2.fillPoly(h,[np.array([(170,330),(233,335),(252,385),(277,418),(284,462),(170,475)])*K],1);a=a*(1-h);b=a>.5;b=N.binary_opening(b,structure=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)).astype(bool)[::3,::3],iterations=2)|(N.binary_erosion(b,iterations=12)) 
l,n=N.label(b);b=l==1+np.argmax(N.sum(b,l,range(1,n+1)));b=N.binary_fill_holes(b)
d=N.distance_transform_edt(~b);e=(cv2.GaussianBlur((d<24).astype('float32'),(0,0),5)>.5).astype('float32');e=cv2.GaussianBlur(e,(0,0),1.2)
k=np.clip(a,0,1)*np.clip(24-d,0,1);k=k[...,None]
g=x[...,:3].mean(2);g=np.clip((g-14)*1.12,0,255)[...,None]*np.array([1.03,1.0,.94])
rgb=g*k+paper((250,243,226),.5)*(1-k)
lay(rgb,e,off=(14,18),blur=20,op=.5)
o=Image.fromarray(np.clip(cv,0,255).astype('uint8')).resize((S,S),Image.LANCZOS);o.save('pf/profile.png')
# previews as Instagram shows it
q=Image.new('RGB',(1560,1100),'white')
def circ(z):
    i=o.resize((z,z),Image.LANCZOS);m=Image.new('L',(z*4,z*4));ImageDraw.Draw(m).ellipse((0,0,z*4,z*4),fill=255);return i,m.resize((z,z),Image.LANCZOS)
for z,p in((1080,(10,10)),(300,(1180,60)),(150,(1255,420)),(64,(1298,640))):
    i,m=circ(z);q.paste(i,p,m)
ImageDraw.Draw(q).rectangle((1130,780,1560,1100),fill='black');i,m=circ(150);q.paste(i,(1255,860),m);q.save('pf/prev.png')
