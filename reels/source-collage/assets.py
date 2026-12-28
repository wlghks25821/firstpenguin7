import numpy as np,cv2
from PIL import Image,ImageFilter
from scipy import ndimage as N
S='img/'
rd=lambda f:np.asarray(Image.open(f).convert('RGB')).astype('float32')
def save(rgb,m,out,edge=7,scale=1.0,pad=50,paper=(250,246,235)):
    "cut-out: subject + trimmed paper edge + soft shadow, baked"
    h,w=m.shape;m=np.pad(m,pad);rgb=np.pad(rgb,((pad,pad),(pad,pad),(0,0)),mode='edge')
    d=N.distance_transform_edt(m<.5);e=np.clip(edge+.5-d,0,1) if edge else m
    a=m[...,None] if edge else 1
    c=rgb*a+np.array(paper)*(1-a)
    sh=cv2.GaussianBlur(np.roll(e,(12,9),(0,1)).astype('float32'),(0,0),11)*.42
    A=e+sh*(1-e);C=c*(e/np.maximum(A,1e-4))[...,None]
    im=Image.fromarray(np.dstack([np.clip(C,0,255),A*255]).astype('uint8'),'RGBA')
    b=im.getbbox();im=im.crop(b)
    if scale!=1:im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    im.save(out);print(out,im.size)
def big(m):
    l,n=N.label(m);return l==1+np.argmax(N.sum(m,l,range(1,n+1)))
def duo(g,lo,hi,ink=(38,30,24),pap=(247,240,224)):
    t=np.clip((g-lo)/(hi-lo),0,1)[...,None];return np.array(ink)*(1-t)+np.array(pap)*t
# Schopenhauer
im=Image.open('cut/schop.png');im=im.resize((1000,int(im.height*1000/im.width)),Image.LANCZOS);x=np.asarray(im).astype('float32')
save(x[...,:3]*np.array([1.02,1.0,.95]),x[...,3]/255,'as/schop.png',edge=5)
# porcupine 1875, facing left
def porc(f,out,dark,sig,th,lo,hi,dil,cropbox=None,drop=0):
    r=rd(f);g=r.mean(2)
    if cropbox:x0,y0,x1,y1=cropbox;g=g[y0:y1,x0:x1]
    k=dark(g);den=cv2.GaussianBlur(k.astype('float32'),(0,0),sig)
    m=N.binary_fill_holes(big(den>th));m=cv2.morphologyEx(m.astype('uint8'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    m=big(m>0);d=N.distance_transform_edt(~m);s=cv2.GaussianBlur((d<dil).astype('float32'),(0,0),5)>.5
    save(duo(g,lo,hi),s.astype('float32'),out,edge=0,scale=.62)
porc('img/porc4.img','as/pL.png',lambda g:g<105,13,.30,60,150,14)
def poly(f,out,pts,lo,hi,scale):
    g=rd(f).mean(2);m=np.zeros(g.shape,'uint8');cv2.fillPoly(m,[np.array(pts,int)],1);m=cv2.GaussianBlur(m.astype('float32'),(0,0),3)
    save(duo(g,lo,hi),np.clip((m-.5)*3+.5,0,1),out,edge=0,scale=scale)
P=[(700,1398),(716,1398),(719,1412),(706,1420),(704,1446),(690,1456),(668,1456),(666,1474),(640,1476),(560,1476),(500,1482),(424,1484),(414,1470),(440,1448),(434,1416),(462,1392),(480,1360),(498,1326),(530,1306),(518,1262),(552,1240),(584,1230),(598,1200),(728,1200),(737,1240),(727,1272),(716,1300),(720,1330),(713,1352),(722,1378)]
poly('img/porc5.img','as/pR.png',[((x-396)*3.536,(y-1199)*3.536) for x,y in P],72,178,.62)
im=Image.open('as/pL.png');a=np.asarray(im).copy();h,w=a.shape[:2];y=np.arange(h)[:,None]/h*2-1;x=np.arange(w)[None];k=np.clip((w-34-70*y**2-x)/2,0,1);a[...,3]=(a[...,3]*k).astype('uint8');Image.fromarray(a).save('as/pL.png')
f=a[...,:3].astype('float32').mean(2)[...,None]/247;a[...,:3]=np.clip(np.array((104,58,30))*(1-f)+np.array((255,246,226))*f,0,255).astype('uint8');Image.fromarray(a).save('as/pB.png')
# snowflakes
g=rd('img/snow2.img').mean(2);H,W=g.shape;cells=[(0,240,20,268),(330,555,20,268),(655,885,20,300),(655,890,318,600),(655,890,318,600)]
bl=g<235
import itertools
l,n=N.label(N.binary_opening(g<60,iterations=2));bx=[b for b in N.find_objects(l) if (b[0].stop-b[0].start)>200 and (b[1].stop-b[1].start)>180];print(len(bx),'flake tiles')
k=0
for b in bx:
    t=g[b];t=t[8:-34,8:-8];m=cv2.GaussianBlur((t>95).astype('float32'),(0,0),1.6)>.35;m=N.binary_closing(m,iterations=5);m=N.binary_fill_holes(big(m))
    if m[0].any() or m[:,0].any() and m[:,-1].any():pass
    save(np.repeat(np.clip(t*1.12+18,0,255)[...,None],3,2)*np.array([.95,.99,1.04]),m.astype('float32'),f'as/f{k}.png',edge=3,pad=30,paper=(255,255,255));k+=1
# framed photos
def frame(im,out,w,b=26,col=(244,238,222),worn=True):
    im=im.convert('RGB');im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);W,H=im.width+2*b,im.height+2*b
    r=np.random.default_rng(4);p=np.ones((H,W,3))*np.array(col)+r.normal(0,3,(H,W,1));p[b:-b,b:-b]=np.asarray(im)
    ed=cv2.GaussianBlur(r.standard_normal((H,W)).astype('float32'),(0,0),7);m=np.ones((H,W));q=np.minimum.reduce(np.broadcast_arrays(np.arange(H)[:,None],np.arange(H)[::-1,None],np.arange(W)[None],np.arange(W)[::-1][None]));m[q<1.5+ed*18]=0
    save(p.astype('float32'),m.astype('float32'),out,edge=0)
c=Image.open('img/couple1.img').convert('L').crop((26,24,484,654));c=Image.merge('RGB',[c.point(lambda v,k=k:min(255,int(v*k+6))) for k in(1.05,1.0,.9)]);frame(c,'as/couple.png',620)
w=Image.open('img/winter2.img').convert('L');print('winter',w.size);w=w.resize((1100,int(w.height*1100/w.width)),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6));a=np.clip((np.asarray(w).astype('float32')-95)*2.4,0,255);frame(Image.fromarray(duo(a,0,255).astype('uint8')),'as/winter.png',760)
t=Image.open('img/title.img').convert('RGB');frame(t,'as/book.png',520,b=2,col=(200,160,130))
h=Image.open('cut/heart.png');x=np.asarray(h).astype('float32');m=big(cv2.GaussianBlur(x[...,3],(0,0),3)>128);save(duo(x[...,:3].mean(2),30,235,ink=(92,8,14),pap=(255,196,178)),m.astype('float32'),'as/heart.png',edge=9)
# paper backgrounds
r=np.random.default_rng(2)
for n,col in(('yel',(249,222,52)),('blu',(158,200,219))):
    H,W=1980,1140;f=sum(cv2.GaussianBlur(r.standard_normal((H,W)).astype('float32'),(0,0),s)*k for s,k in((1,3),(6,14),(60,190)))
    fib=cv2.GaussianBlur((r.random((H,W))>.9994).astype('float32'),(0,0),1.4)*60
    y,x=np.mgrid[:H,:W];v=((x/W-.5)**2*1.1+(y/H-.5)**2)*46
    Image.fromarray(np.clip(np.array(col)+f[...,None]-v[...,None]-fib[...,None],0,255).astype('uint8')).save(f'as/{n}.jpg',quality=94)
