import numpy as np,cv2
from PIL import Image,ImageDraw
S=1080;K=2;Z=S*K;r=np.random.default_rng(11)
F=sum(cv2.GaussianBlur(r.standard_normal((Z,Z)).astype('float32'),(0,0),s)*k for s,k in((1.6,7),(9,16),(90,200)))[...,None]
def paper(c,seed=0):return np.array(c)+np.roll(F,(seed*211,seed*317),(0,1))
cv=paper((245, 205, 35))
def lay(rgb,polys,off=(7,10),blur=11,op=.45,edge=None):
    "one sheet of cut paper; edge = lighter cut rim"
    global cv
    m=np.zeros((Z,Z),'uint8')
    for p in polys:cv2.fillPoly(m,[np.round(np.array(p)*K).astype(int)],255)
    m=cv2.GaussianBlur(m,(0,0),1.3).astype('float32')/255
    sh=cv2.GaussianBlur(np.roll(m,(off[1]*K//2,off[0]*K//2),(0,1)),(0,0),blur)*op
    cv=cv*(1-sh[...,None]);
    hi=np.clip(m-np.roll(m,(3,3),(0,1)),0,1)[...,None]*38
    cv=cv*(1-m[...,None])+(rgb+hi)*m[...,None]
def ell(x,y,a,b,n=30,j=.012,rot=0,t0=0,t1=2*np.pi):
    t=np.linspace(t0,t1,n,endpoint=t1-t0<6.2);q=1+r.normal(0,j,n);u,v=a*q*np.cos(t),b*q*np.sin(t);return np.c_[x+u*np.cos(rot)-v*np.sin(rot),y+u*np.sin(rot)+v*np.cos(rot)]
def curve(P,n=12):
    P=np.array(P,float);o=[]
    for i in range(len(P)):
        a,b,c,d=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
mir=lambda P:np.c_[1080-np.array(P)[:,0],np.array(P)[:,1]]
# printed page (Parerga und Paralipomena, 1851) as feather paper
pg=np.asarray(Image.open('img/page.img').convert('L').crop((60,690,1070,1990)).resize((1212,1560),Image.LANCZOS)).astype('float32')/255
def text(ang,seed,pap=(246,235,208),ink=(64,48,38)):
    M=cv2.getRotationMatrix2D((600,700),ang,1.0);T=np.tile(pg,(2,2));q=cv2.warpAffine(T,M,(2424,3120),borderMode=cv2.BORDER_REFLECT);o=(seed*137)%200
    q=q[o:o+Z,o:o+Z];return (np.array(ink)*(1-q[...,None])+paper(pap,seed)*q[...,None])
TEAL,INK,RED,TAN,CREAM,GOLD=(150,196,217),(30,28,32),(214,66,44),(196,140,88),(248,238,216),(247,182,46)
# background
c=np.array([540,540]);P=[]
for i in range(14):
    a=2*np.pi*i/14+.11+r.normal(0,.018);w=.112;f=lambda q,t:c+q*np.array([np.cos(t),np.sin(t)]);P.append([f(80,a-w*.3),f(1000,a-w),f(1000,a+w),f(80,a+w*.3)])
lay(paper((234, 186, 21),1),P,op=.25);lay(paper(TEAL,2),[ell(540,540,408,408,46,.014)],off=(9,13),blur=17)
# olive branch sprigs behind (Athena)
def leaf(x,y,l,w,a):
    t=np.linspace(0,1,9);p=np.r_[np.c_[t*l,-w*np.sin(np.pi*t)**.9],np.c_[t[::-1]*l,w*np.sin(np.pi*t[::-1])**.9]];R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);return p@R.T+[x,y]
for s in(0,1):
    m=(lambda p:mir(p)) if s else (lambda p:p)
    st=[(300,905),(222,800),(190,680),(196,560)];stem=curve(st+[(204,560),(202,680),(234,796),(312,895)],6);lay(paper((74,92,58),3),[m(stem)],blur=6)
    for i,(x,y,a) in enumerate([(262,850,2.75),(226,800,3.35),(205,735,2.9),(192,672,3.5),(192,610,3.05),(262,850,-1.0),(226,790,-.75),(200,715,-1.0),(192,640,-.8),(200,562,-1.5)]):
        lay(paper([(128,150,92),(158,174,112)][i%2],i),[m(leaf(x,y,92,20,a))],blur=7,off=(4,6))
# body & wings
body=curve([(540,330),(735,400),(790,620),(745,840),(640,960),(540,985),(440,960),(335,840),(290,620),(345,400)],8)
lay(paper(CREAM,4),[body*1.0+[(0,0)]+np.sign(body-[540,650])*9],off=(10,14),blur=18,op=.5);lay(paper((122,74,46),5),[body])
for y,n,wd in((880,4,190),(815,5,225),(750,5,240),(685,6,250),(620,6,245)):
    for i in range(n):
        x=540-wd+ (i+.5)*2*wd/n;p=ell(x,y-14,wd/n*1.13,62,15,.02,0,0,np.pi);p=np.r_[p,[(x-wd/n*1.1,y-70),(x+wd/n*1.1,y-70)]];lay(text(r.normal(0,14),i+int(y)),[p],off=(3,8),blur=7,op=.5)
W=curve([(330,470),(395,560),(420,700),(400,850),(352,945),(300,860),(262,730),(268,580)],8)
for m in(lambda p:p,mir):
    lay(paper((150,92,56),6),[m(W)],off=(7,9))
    for k,(x,y,l,a) in enumerate([(345,760,165,1.72),(318,690,170,1.75),(360,640,170,1.62),(322,590,150,1.72)]):lay(paper([TAN,(222,170,112)][k%2],k),[m(leaf(x,y,l,34,a))],blur=7,off=(4,6))
# head
head=curve([(540,262),(640,236),(752,150),(772,300),(778,430),(700,560),(540,610),(380,560),(302,430),(308,300),(328,150),(440,236)],9)
lay(paper(CREAM,7),[(head-[540,400])*[1.032,1.036]+[540,400]],off=(9,14),blur=16,op=.55);lay(paper((122,74,46),8),[head])
lay(paper(TAN,9),[curve([(540,300),(630,262),(735,190),(700,300),(540,420),(380,300),(345,190),(450,262)],8)],blur=7,off=(3,6))
P=[]
for i in range(16):
    a=2*np.pi*i/16;P.append(leaf(432+60*np.cos(a),408+60*np.sin(a),84,24,a))
lay(text(9,3),P,blur=7,off=(4,7));lay(text(-11,5),[mir(p) for p in P],blur=7,off=(4,7))
for m in(lambda p:p,mir):
    lay(paper(CREAM,10),[m(ell(432,408,104,104,26))],blur=8,off=(4,7));lay(paper(GOLD,11),[m(ell(436,408,82,82,24))],blur=6,off=(3,5));lay(paper(INK,12),[m(ell(442,408,49,49,22))],blur=5,off=(2,3));lay(paper((255,252,244),1),[ell((442 if m is not mir else 638)+16,390,15,15,12)],blur=2,off=(1,1),op=.2)
lay(paper(RED,13),[curve([(540,418),(577,452),(568,500),(540,556),(512,500),(503,452)],7)],blur=9,off=(4,8),op=.55)
o=Image.fromarray(np.clip(cv,0,255).astype('uint8')).resize((S,S),Image.LANCZOS);o.save('pf/owl.png')
q=Image.new('RGB',(1560,1100),'white')
def circ(z):
    m=Image.new('L',(z*4,z*4));ImageDraw.Draw(m).ellipse((0,0,z*4,z*4),fill=255);return o.resize((z,z),Image.LANCZOS),m.resize((z,z),Image.LANCZOS)
ImageDraw.Draw(q).rectangle((1130,780,1560,1100),fill='black')
for z,p in((1080,(10,10)),(300,(1180,60)),(150,(1255,420)),(64,(1298,640)),(150,(1255,860))):
    i,m=circ(z);q.paste(i,p,m)
q.save('pf/prev.png')
