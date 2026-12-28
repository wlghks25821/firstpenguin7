const{chromium}=require('playwright'),fs=require('fs');const D=__dirname;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error(String(e)));await p.goto('file://'+D+'/scene.html');await p.evaluate(()=>window.ready);
const u=await p.evaluate(async()=>{const m=new Image();m.src='../cv/bg.png';await m.decode();g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0);
const T=(s,y,sz,c,r)=>{g.save();g.translate(540,y);g.rotate(r);g.font=sz+'px BB';g.textAlign='center';g.shadowColor='rgba(90,60,0,.4)';g.shadowBlur=11;g.shadowOffsetX=6;g.shadowOffsetY=8;g.fillStyle=c;g.fillText(s,0,0);g.restore()};
T('ARE YOU',572,186,'#3B3308',-.02);T('STILL YOU?',832,300,'#D3261B',.014);
head(0,525,1186,.71,p=>dp(p[p[0].cx<20?0:1]),1,1);return c.toDataURL('image/png').split(',')[1]});
fs.writeFileSync(D+'/cover.png',Buffer.from(u,'base64'));await b.close()})()
