import numpy as np,cv2;from PIL import Image
from scipy import ndimage as N
src=open('c2/assets.py').read();exec(src[src.index('def save'):src.index('def big')])
INK,PAP=np.array([27,23,21.]),np.array([240,229,203.])
def duo(g,lo,hi):
    t=np.clip((g-lo)/(hi-lo),0,1)[...,None];return INK*(1-t)+PAP*t
def cut(g,P,off,s,out,cloth=(),edge=9,lo=60,hi=205,final=1.0):
    P=(np.array(P,float)-off)*s;im=Image.fromarray(g.astype('uint8'));x0,y0=np.floor(P.min(0)-20).astype(int);x1,y1=np.ceil(P.max(0)+20).astype(int)
    big=np.asarray(im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)).astype('float32');H,W=big.shape
    X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1);c=duo(big[Y0:Y1,X0:X1],lo,hi)
    m=np.zeros(c.shape[:2],'uint8');cv2.fillPoly(m,[(P-[X0,Y0]).astype(int)],255);m=cv2.GaussianBlur(m.astype('float32')/255,(0,0),3);m=np.clip((m-.5)*3+.5,0,1)
    for q in cloth:
        k=np.zeros(m.shape,'uint8');cv2.fillPoly(k,[((np.array(q,float)-off)*s-[X0,Y0]).astype(int)],255);k=cv2.GaussianBlur(k.astype('float32')/255,(0,0),2.2);k=np.clip((k-.5)*3+.5,0,1)[...,None]
        yy,xx=np.mgrid[:m.shape[0],:m.shape[1]];h=(np.sin((xx*.55+yy*.9)*.16+np.sin(xx*.02)*2.5)>.72)[...,None]*.7;col=np.array([203,186,150.])*(1-h)+INK*h
        e=cv2.dilate(k[...,0],np.ones((7,7)))[...,None];c=c*(1-e)+INK*e;c=c*(1-k)+col*k
    save(c.astype('float32'),m.astype('float32'),out,edge=edge,scale=final,paper=(248,240,220))
emb=np.asarray(Image.open('lib2/img/embr').convert('L')).astype('float32')
C=[(224,500),(250,470),(285,448),(310,428),(345,417),(388,422),(413,448),(416,478),(434,498),(458,526),(470,545),(474,536),(494,500),(500,470),(501,440),(503,403),(535,386),(570,390),(600,391),(643,406),(674,438),(690,490),(685,522),(664,548),(652,562),(652,590),(664,598),(694,620),(744,634),(787,676),(790,722),(775,802),(755,852),(740,920),(740,950),(766,978),(785,1010),(787,1046),(700,1052),(640,1052),(500,1058),(420,1050),(330,1045),(316,1012),(290,1000),(262,968),(238,944),(222,902),(212,872),(192,854),(178,822),(176,790),(178,762),(208,744),(246,738),(258,718),(247,700),(234,690),(226,660),(223,625),(230,590),(250,566),(240,548),(224,532)]
cut(emb,C,0,2.0,'as/embr.png',lo=70,hi=190,final=.72)
d=np.asarray(Image.open('lib2/img/dore').convert('L')).astype('float32')
M=[(1078,424),(1108,404),(1150,386),(1215,395),(1268,414),(1303,446),(1355,474),(1406,536),(1446,608),(1448,680),(1428,752),(1376,806),(1330,838),(1255,866),(1200,874),(1145,862),(1110,850),(1072,850),(1040,840),(1010,838),(975,868),(940,905),(922,960),(908,1004),(866,1004),(860,945),(850,920),(856,868),(872,830),(858,822),(812,868),(802,904),(778,964),(738,1014),(706,1060),(684,1100),(652,1096),(648,1070),(684,1008),(714,918),(748,848),(778,786),(844,716),(898,672),(934,638),(940,600),(958,560),(950,520),(958,470),(990,446),(1040,446)]
cl=[(878,722),(930,660),(1000,676),(1062,692),(1050,742),(1004,790),(990,842),(900,856),(884,806),(826,826),(842,764)]
cut(d,M,0,1.35,'as/dman.png',[cl],lo=50,hi=200)
R=[(1100,452),(1140,402),(1200,396),(1268,414),(1303,446),(1355,474),(1406,536),(1446,608),(1448,680),(1428,752),(1376,806),(1330,838),(1255,866),(1200,868),(1140,850),(1098,800),(1086,720),(1092,640),(1104,560),(1112,500)]
cut(d,R,0,1.35,'as/drock.png',lo=50,hi=200)
# hell: the whole crowd, everybody dressed
x=d[132:1112,632:1492];a=duo(x,45,205);o=np.array([632,132])
for q in(cl,[(918,372),(1000,366),(1052,392),(1040,446),(985,452),(940,470),(918,512),(908,506),(914,440)],[(688,648),(740,606),(800,628),(822,668),(806,722),(752,742),(700,770),(672,762),(676,700)]):
    k=np.zeros(x.shape,'uint8');cv2.fillPoly(k,[np.array(q)-o],255);k=np.clip((cv2.GaussianBlur(k.astype('float32')/255,(0,0),1.6)-.5)*3+.5,0,1)[...,None];yy,xx=np.mgrid[:x.shape[0],:x.shape[1]];h=(np.sin((xx*.55+yy*.9)*.22)>.72)[...,None]*.7
    e=cv2.dilate(k[...,0],np.ones((5,5)))[...,None];a=a*(1-e)+INK*e;a=a*(1-k)+(np.array([203,186,150.])*(1-h)+INK*h)*k
Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((1290,1470),Image.LANCZOS).save('as/hell.jpg',quality=93)
# papers
r=np.random.default_rng(8);W,H=1240,2080
f=lambda l:sum(cv2.GaussianBlur(r.standard_normal((H,W)).astype('float32'),(0,0),s)*k for s,k in l)[...,None]
y,xx=np.mgrid[:H,:W];v=(((xx/W-.5)**2*1.2+(y/H-.5)**2)*92)[...,None]
st=cv2.GaussianBlur((r.random((H,W))>.99997).astype('float32'),(0,0),26);st=(st/st.max()*22)[...,None]
Image.fromarray(np.clip(np.array([229,212,176])+f(((1,4),(5,12),(50,260)))-v*np.array([.8,1,1.25])-st*np.array([.7,1,1.4]),0,255).astype('uint8')).save('as/parch.jpg',quality=94)
Image.fromarray(np.clip(np.array([25,23,25])+f(((1,3),(7,8),(70,120)))*.8-v*.12,0,255).astype('uint8')).save('as/black.jpg',quality=94)
