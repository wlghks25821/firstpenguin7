# the matte mistook the white collar for backdrop: restore it from the photo
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as N
im=Image.open('cut/schop_raw.png');a=np.asarray(im.getchannel('A')).copy()
m=np.zeros(a.shape,'uint8')
for P in([(166,236),(235,250),(300,395),(270,400),(195,422),(160,330),(158,262)],[(520,405),(545,440),(610,462),(720,370),(812,215),(835,95),(790,90),(700,220),(600,350)]):
    cv2.fillPoly(m,[np.array(P)+[480,850]],255)
a=np.maximum(a,cv2.GaussianBlur(m,(0,0),2))
solid=N.binary_fill_holes(a>128);a[solid&(a<=128)]=255
im=Image.open('img/schop.jpg').convert('RGB');im.putalpha(Image.fromarray(a));im.save('cut/schop.png')
l,n=N.label(a<128);print('transparent regions:',n)
