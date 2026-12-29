src=open('lib2/assets.py').read();exec(src[:src.index('emb=')])
r=np.random.default_rng(3)
o=np.asarray(Image.open('bn/img/owl').convert('L')).astype('float32')
P=[(430,298),(500,218),(518,165),(560,120),(625,103),(692,109),(738,138),(762,185),(762,245),(749,300),(752,360),(738,425),(706,490),(690,545),(722,600),(722,660),(690,725),(600,805),(500,875),(400,908),(250,918),(130,903),(72,855),(72,782),(150,766),(300,776),(338,758),(345,668),(300,672),(225,718),(40,716),(20,665),(200,592),(262,500),(330,400)]
cut(o,P,0,1.0,'as/owl.png',lo=60,hi=205)
f=np.asarray(Image.open('bn/img/flam').convert('L')).astype('float32')
def print_(x0,y0,x1,y1,out):
    q=[];n=9
    for k in range(n):q.append((x0+(x1-x0)*k/n,y0+r.uniform(0,7)))
    for k in range(n):q.append((x1-r.uniform(0,7),y0+(y1-y0)*k/n))
    for k in range(n):q.append((x1-(x1-x0)*k/n,y1-r.uniform(0,7)))
    for k in range(n):q.append((x0+r.uniform(0,7),y1-(y1-y0)*k/n))
    cut(f,q,0,1.4,out,lo=80,hi=215,final=.8)
print_(66,360,478,733,'as/seek.png');print_(478,330,893,733,'as/sun.png')
for n in('owl','seek','sun'):print(n,Image.open(f'as/{n}.png').size)
