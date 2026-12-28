import numpy as np,cv2;from PIL import Image
from scipy import ndimage as N
src=open('c2/assets.py').read();exec(src[src.index('def save'):src.index('def big')])
im=Image.open('t2/img/plut.png').resize((2000,2156),Image.LANCZOS);g=cv2.GaussianBlur(np.asarray(im.convert('L')).astype('float32'),(0,0),2.2)/255
y,x=np.mgrid[:2156,:2000];cx,cy=990,874;m=np.clip(852-np.hypot(x-cx,y-cy),0,1)
c=np.array([36,29,24])*(1-g[...,None])+np.array([250,240,216])*g[...,None];save(c.astype('float32'),m.astype('float32'),'as/plut.png',edge=16,scale=.5)
im=Image.open('t2/img/hob3').convert('RGB');k=1/.5771;a=np.asarray(im).astype('float32');h,w=a.shape[:2]
P=np.array([(250,14),(320,16),(400,22),(462,46),(500,100),(515,170),(516,260),(508,380),(492,440),(468,505),(505,552),(548,596),(590,625),(634,650),(640,676),(0,676),(6,610),(45,555),(118,512),(96,440),(66,360),(62,250),(76,180),(112,120),(160,62)],float)*k
m=np.zeros((h*2,w*2),'uint8');cv2.fillPoly(m,[(P*2).astype(int)],255);m=cv2.resize(cv2.GaussianBlur(m,(0,0),3),(w,h),interpolation=cv2.INTER_AREA).astype('float32')/255;m=np.clip((m-.5)*3+.5,0,1)
l=a@np.array([.35,.5,.15]);l=255*np.clip((l-4)/200,0,1)**.68;c=l[...,None]*np.array([1.02,1.0,.93])+np.array([10,8,8])
save(c.astype('float32'),m,'as/hob.png',edge=11,scale=.86)
q=Image.new('RGB',(1900,960),(246,205,36))
for i,f in enumerate(('as/plut.png','as/hob.png')):
    z=Image.open(f);z.thumbnail((930,940));q.paste(z,(i*950,10),z)
q.save('t2/img/prev.png')
