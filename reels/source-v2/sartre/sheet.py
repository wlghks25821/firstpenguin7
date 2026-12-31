from PIL import Image
import glob,sys
f=sorted(glob.glob('r3/s_*.jpg'));n=len(f);q=Image.new('RGB',(8*245,435*((n+7)//8)))
for i,p in enumerate(f):q.paste(Image.open(p).resize((243,432),Image.LANCZOS),(i%8*245,i//8*435))
q.save('r3/sheet.jpg');print(n)
