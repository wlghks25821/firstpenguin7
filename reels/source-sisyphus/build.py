# scene.js = shared helpers from episode 1 + this episode's scenes
s=open('c2/scene.js').read()
def cut(a,b):i=s.index(a);return s[i:s.index(b,i)]
head=cut('const W=1080','const K=')
jit=cut('// collage pieces','// enter from');mv=cut('const mv=','// background sheets');cray=cut('function crayon','function burst')
bgf=cut('const bgAt','// porcupine spacing')
cap=cut('// captions','window.draw=')
cap=cap.replace("q.id[0]==='f'?330:196","q.id==='c3'?320:q.id[0]==='e'?330:196").replace("if(l[1]&&l[1].s==='1851,')l=l.slice(0,1);","").replace("o.s==='1851,'?0:","")
i=cap.index(" const e=T.i2.e+.3");cap=cap[:i]+""" const e=T.j.e+.3,k=ox((t-e)/.5);if(k>0){g.save();g.globalAlpha=k;g.textAlign='center';g.fillStyle=INK;g.font='44px NS';g.fillText('The Myth of Sisyphus',540,790);g.font='31px NS';g.fillText('Albert Camus, 1942',540,840);g.fillStyle='#fff';g.font='23px NS';g.fillText('Music: “Evening” by Kevin MacLeod (incompetech.com), CC BY 4.0',540,1700);g.restore()}}
"""
lib=open('t2/own3.js').read();lib=lib[:lib.index('const OLD=')]
open('t3/scene.js','w').write(head+open('t3/own1.js').read()+jit+mv+cray+open('t3/own2.js').read()+bgf+lib+open('t3/own3.js').read()+cap+open('t3/own4.js').read())
