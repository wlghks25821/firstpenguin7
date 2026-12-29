src=open('lib2/assets.py').read();exec(src[:src.index('emb=')])
Image.MAX_IMAGE_PIXELS=None
try: im=Image.open('pf3/ves.png').convert('L')
except Exception: im=Image.open('lib3/img/ves.png').convert('L')
print(im.size);k=im.width/700;im=im.crop((0,0,im.width,int(560*k)))
if im.width>2400:im=im.resize((2400,int(im.height*2400/im.width)),Image.LANCZOS);k=2400/700
g=np.asarray(im).astype('float32')
P=[(285,72),(330,52),(385,72),(410,108),(404,162),(440,176),(458,205),(472,290),(484,365),(472,398),(428,394),(428,378),(345,322),(337,300),(431,362),(456,356),(446,290),(434,212),(414,206),(372,238),(352,232),(322,219),(309,232),(337,300),(345,322),(330,350),(405,412),(398,452),(352,448),(320,404),(292,428),(258,456),(212,462),(208,532),(150,522),(140,440),(143,380),(136,320),(156,255),(196,202),(250,192),(262,150),(266,110)]
cut(g,[(x*k,y*k) for x,y in P],0,3.9/k,'as/thinker.png',lo=70,hi=200,edge=13)
