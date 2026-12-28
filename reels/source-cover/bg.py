import numpy as np,cv2
from PIL import Image
W,H=1080,1920;r=np.random.default_rng(5)
F=sum(cv2.GaussianBlur(r.standard_normal((H,W)).astype('float32'),(0,0),s)*k for s,k in((1,4),(5,9),(60,120)))[...,None]
c=np.array([540,1250]);m=np.zeros((H*2,W*2),'uint8')
for i in range(16):
    a=2*np.pi*i/16+.1+r.normal(0,.015);f=lambda q,t:(c+q*np.array([np.cos(t),np.sin(t)]))*2
    cv2.fillPoly(m,[np.array([f(60,a-.03),f(2200,a-.098),f(2200,a+.098),f(60,a+.03)],int)],255)
m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('float32')/255
x=np.array([245, 205, 35])+F;sh=cv2.GaussianBlur(np.roll(m,(6,4),(0,1)),(0,0),8)*.2;x=x*(1-sh[...,None]);x=x*(1-m[...,None])+(np.array([234, 186, 21])+F)*m[...,None]
Image.fromarray(np.clip(x,0,255).astype('uint8')).save('cv/bg.png')
