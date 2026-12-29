import numpy as np;from PIL import Image
a=Image.open('bn/img/big').convert('L');k=a.width/960
x0,x1=68,890;w=x1-x0;h=w*1440/2560;yc=440;y0=yc-h/2
print(y0,y0+h)
g=np.asarray(a.crop([int(v*k) for v in(x0,y0,x1,y0+h)]).resize((2560,1440),Image.LANCZOS)).astype('float32')
t=np.clip((g-85)/(205-85),0,1)[...,None];c=np.array([52,42,34.])*(1-t)+np.array([236,222,190.])*t
Image.fromarray(c.astype('uint8')).save('as/flambg.jpg',quality=94)
