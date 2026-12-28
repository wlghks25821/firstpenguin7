const{chromium}=require('playwright'),fs=require('fs');const D=__dirname;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error(String(e)));await p.goto('file://'+D+'/scene.html');await p.evaluate(()=>window.ready);
const u=await p.evaluate(async()=>{const m=new Image();m.src='../cv/bg.png';await m.decode();g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0);
const T=(s,y,sz,c,r)=>{g.save();g.translate(540,y);g.rotate(r);g.font=sz+'px BB';g.textAlign='center';g.shadowColor='rgba(90,60,0,.4)';g.shadowBlur=11;g.shadowOffsetX=6;g.shadowOffsetY=8;g.fillStyle=c;g.fillText(s,0,0);g.restore()};
T('WAKE. WORK.',572,190,'#3B3308',-.02);T('REPEAT?',842,340,'#D3261B',.014);
const ln=x=>1545-x*.13;const[x,y]=push(0,ln,650,215,1.3,{st:'off',lean:.6});crayon([[70,ln(70)],[1010,ln(1010)]],16,1,'#3B3308');g.save();g.translate(x,y);g.scale(1.12,1.12);dp(DISC);ICON.e1.forEach(p=>dp(p));g.restore();return c.toDataURL('image/png').split(',')[1]});
fs.writeFileSync(D+'/cover.png',Buffer.from(u,'base64'));await b.close()})()
