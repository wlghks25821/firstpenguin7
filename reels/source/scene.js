const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d'),T=window.TL,DUR=T.end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ox=t=>{t=cl(t);return 1-Math.pow(1-t,4)};
const bk=t=>{t=cl(t);return 1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2)};
const el=t=>t<=0?0:t>=1?1:1-Math.pow(2,-9*t)*Math.cos(t*13);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const w=(id,word)=>{for(const l of T[id].ch.flat())for(const x of l)if(x[0].toLowerCase().includes(word))return x[1];throw id+word};
const INK='#17153B',PAP='#FFF6EA',YEL='#FFC42E',RED='#EF3B2D',BLU='#2A47E8',LAV='#C9B6FF';
const K={hurt0:w('a','hurt'),b:T.b.s,c:T.c.s,warm:w('c','warmth'),hurt1:w('d','hurt'),apart:w('e','apart'),f1:T.f1.s,f2:T.f2.s,f3:T.f3.s,f4:T.f4.s,g:w('g','distance'),h1:w('h1','close'),h2:w('h2','far'),i:T.i1.s,right:w('i2','right')};
window.KEYS=K;
// [t start, colour, origin x, origin y]
const BG=[[-9,YEL],[K.hurt0,RED,540,1200],[K.b-.25,LAV,540,1900],[K.c-.2,BLU,540,-50],[K.warm,YEL,540,1200],[K.hurt1,RED,540,1200],[K.apart,BLU,540,1200],[K.f1,RED,540,1200],[K.f2,BLU,540,1200],[K.f3,RED,540,1200],[K.f4,BLU,540,1200],[K.g,YEL,540,1200],[K.h1,RED,540,1200],[K.h2,BLU,540,1200],[K.i-.2,YEL,540,1200]];
const SW=430; // the livable distance
// centre-to-centre distance keys [start, dur, value, ease]
const D=[[-1,0,720],[w('a','people'),1.05,236,io],[K.hurt0,.75,520,el],[K.b-.1,.9,672,io],[w('c','huddle'),K.warm-w('c','huddle'),SW,io],[w('d','closer'),K.hurt1-w('d','closer')-.12,395,io],[K.hurt1-.1,.14,292,ox],[K.apart-.03,.6,672,bk],[K.f1-.08,.26,300,ox],[K.f2-.05,.42,680,bk],[K.f3-.08,.26,335,ox],[K.f4-.05,.42,590,bk],[K.g-.1,1.1,SW,el],[K.h1-.05,.5,330,bk],[K.h2-.05,.6,650,bk],[K.i-.15,1.2,SW,el]];
function dist(t){let v=D[0][2];for(const[s,d,x,e]of D.slice(1)){if(t<s)break;v=mix(v,x,e((t-s)/d))}return v}
const hurts=[K.hurt0,K.hurt1,K.f1,K.f3,K.h1],colds=[[K.c,w('c','huddle')+.5],[K.apart+.35,K.f1-.1],[K.f2+.2,K.f3-.1],[K.f4+.2,K.g-.1],[K.h2+.25,K.i-.15]];
const inr=(t,a,b)=>t>=a&&t<b,isCold=t=>colds.some(q=>inr(t,...q)),isHurt=t=>hurts.some(h=>inr(t,h-.04,h+.5)||(t>K.c&&t>h&&t<h+2&&bgAt(t)===RED&&dist(t)<350))&&!isCold(t);
const bgAt=t=>{let r=BG[0];for(const b of BG)if(t>=b[0]+.1)r=b;return r[1]};
function bg(t){let i=0;BG.forEach((b,j)=>{if(t>=b[0])i=j});g.fillStyle=i?BG[i-1][1]:YEL;g.fillRect(-60,-60,W+120,H+120);if(i){const b=BG[i],k=io((t-b[0])/.5);g.fillStyle=b[1];g.beginPath();g.arc(b[2],b[3],k*2100,0,7);g.fill()}}
const GY=1340,R=115;
function quillAmt(t){return el((t-K.hurt0)/.7)*(1-.45*io((t-K.right)/.8))}
function critter(x,dir,t,col,alt,v){const q=quillAmt(t),cold=isCold(t),hurt=isHurt(t)&&t>K.hurt0-.05,calm=t>K.right+.25;
 const sh=cold?Math.sin(t*70+dir)*4.5:0,mv=cl(Math.abs(v)/900),step=mv>.04?Math.abs(Math.sin(t*17))*13*mv:0,br=Math.sin(t*3+dir)*.014;
 g.save();g.translate(x+sh,GY-22-step);g.scale(dir,1);const s=cl(Math.abs(v)/4200,0,.16);g.transform(1+s,0,-dir*0,1-s+br,0,0);
 // feet
 g.fillStyle=alt;for(const[f,p]of[[-46,0],[38,1.6]]){g.beginPath();g.ellipse(f+Math.sin(t*17+p*2)*16*mv,14+step*.8,27,13,0,0,7);g.fill()}
 // quills, behind the body, all the way over the back and round to the front
 const n=17;for(let row=0;row<2;row++)for(let i=0;i<n;i++){const a=mix(Math.PI*.98,Math.PI*2.03,(i+(row?.5:0))/(n-1)),wv=Math.sin(t*5+i*.8+row)*.035,len=(row?56:78)*q*(hurt?1.13:1)*(1+.06*Math.sin(i*2.7+row));if(len<=1)continue;
  const aa=a+wv,bx=Math.cos(a)*(R-8),by=-R+Math.sin(a)*(R-8),wd=.075;g.fillStyle=row?alt:col;g.beginPath();g.moveTo(Math.cos(a-wd)*(R-8),-R+Math.sin(a-wd)*(R-8));g.lineTo(bx+Math.cos(aa)*(len+8),by+Math.sin(aa)*(len+8));g.lineTo(Math.cos(a+wd)*(R-8),-R+Math.sin(a+wd)*(R-8));g.fill()}
 g.fillStyle=col;g.beginPath();g.arc(0,-R,R,0,7);g.fill();
 // face
 const fc=ox((t-K.hurt0)/.5);g.fillStyle=alt;
 if(fc>0){g.globalAlpha=1;g.beginPath();g.ellipse(58,-88,56*fc,50*fc,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(104*fc,-86,14*fc,12*fc,0,0,7);g.fill()}
 const ec=fc>.5?col:alt,ex=mix(52,58,fc),ey=mix(-132,-106,fc);g.strokeStyle=ec;g.fillStyle=ec;g.lineWidth=8;g.lineCap=g.lineJoin='round';g.beginPath();
 if(hurt){g.moveTo(ex-13,ey-13);g.lineTo(ex+9,ey);g.lineTo(ex-13,ey+13);g.stroke()}
 else if(calm){g.arc(ex,ey+5,14,Math.PI*1.08,Math.PI*1.92);g.stroke()}
 else{const bl=((t*.47+dir*.13)%1+1)%1<.045?.12:1;g.ellipse(ex,ey,11,13*bl,0,0,7);g.fill();if(cold){g.lineWidth=6;g.beginPath();g.moveTo(ex-18,ey-22);g.lineTo(ex+12,ey-31);g.stroke()}}
 if(fc>.5){g.lineWidth=6;g.beginPath();if(hurt)g.ellipse(76,-60,8,10,0,0,7);else if(cold){for(let i=0;i<5;i++)g.lineTo(60+i*8,-60+(i%2?-4:4))}else g.arc(76,-70,13,.25,Math.PI*.8);g.stroke()}
 g.restore()}
function schop(t){const k=bk((t-w('b','philosopher'))/.55)-io((t-(K.c-.3))/.35);if(k<=0)return;g.save();g.translate(540,GY+(1-k)*620);g.rotate(Math.sin(t*2.2)*.018);g.scale(.93,.93);
 g.fillStyle=INK;g.beginPath();g.moveTo(-190,4);g.bezierCurveTo(-190,-120,-110,-150,0,-150);g.bezierCurveTo(110,-150,190,-120,190,4);g.fill();
 g.fillStyle=PAP;g.beginPath();g.moveTo(-64,-172);g.lineTo(64,-172);g.lineTo(34,-60);g.lineTo(0,-96);g.lineTo(-34,-60);g.fill();
 // hair wings
 for(const d of[-1,1]){g.save();g.scale(d,1);const f=Math.sin(t*4+d)*5;g.beginPath();g.moveTo(70,-425);g.quadraticCurveTo(140,-470,196,-446+f);g.quadraticCurveTo(170,-418,214,-388+f);g.quadraticCurveTo(172,-368,196,-322+f);g.quadraticCurveTo(150,-316,146,-262);g.quadraticCurveTo(120,-214,84,-206);g.lineTo(80,-330);g.fill();g.restore()}
 g.fillStyle='#F4A77E';g.beginPath();g.moveTo(-104,-370);g.bezierCurveTo(-104,-500,104,-500,104,-370);g.bezierCurveTo(108,-250,70,-160,0,-160);g.bezierCurveTo(-70,-160,-108,-250,-104,-370);g.fill();
 g.strokeStyle=INK;g.fillStyle=INK;g.lineCap=g.lineJoin='round';g.lineWidth=12;const br=Math.sin(t*3)*3;g.strokeStyle=PAP;g.beginPath();g.moveTo(-76,-352+br);g.lineTo(-26,-336);g.moveTo(76,-352+br);g.lineTo(26,-336);g.stroke();
 g.strokeStyle=INK;const lk=Math.sin((t-K.b)*3.4)*7;for(const x of[-48,48]){g.beginPath();g.arc(x+lk,-310,9.5,0,7);g.fill()}
 g.lineWidth=8;g.beginPath();g.moveTo(2,-312);g.lineTo(14,-262);g.lineTo(-6,-258);g.stroke();g.beginPath();g.moveTo(-34,-210);g.quadraticCurveTo(0,-226,34,-210);g.stroke();g.restore()}
const flakes=(()=>{const r=rng(3);return Array.from({length:60},()=>[r()*W,r()*H,r(),r()*6])})();
function snow(t){const on=bgAt(t)===BLU;if(!on)return;let s=0;BG.forEach(b=>{if(t>=b[0]+.1)s=b[0]});const a=cl((t-s-.1)/.3);g.fillStyle=PAP;for(const[x,y,z,o]of flakes){const yy=(y+t*(210+z*330))%(H+40)-20;if(yy>GY)continue;g.globalAlpha=a*(.35+.55*z);g.globalAlpha*=yy>330&&yy<800?.22:1;g.beginPath();g.arc(x+Math.sin(t*1.6+o)*28,yy,3.5+z*7,0,7);g.fill()}g.globalAlpha=1}
function gauge(t,d){const k=ox((t-w('c','huddle'))/.4);if(k<=0)return;const y=GY+112,col=[RED,BLU].includes(bgAt(t))?PAP:INK,h=d/2*k;g.strokeStyle=col;g.lineCap='round';g.lineWidth=10;g.beginPath();g.moveTo(540-h,y);g.lineTo(540+h,y);g.moveTo(540-h,y-24);g.lineTo(540-h,y+24);g.moveTo(540+h,y-24);g.lineTo(540+h,y+24);g.stroke();
 const m=bk((t-K.g-.25)/.45);if(m>0&&t>K.g+.25){const lock=t>K.i?bk((t-K.right)/.35):0;g.fillStyle=col;for(const s of[-1,1]){const x=540+s*SW/2;g.save();g.translate(x,y+66);g.scale(m*(1+.35*Math.sin(Math.PI*cl((t-K.right)/.4))),m);g.beginPath();g.moveTo(0,-20);g.lineTo(23,18);g.lineTo(-23,18);g.fill();g.restore()}}}
function fx(t,d){ // impact burst / warmth rings
 for(const h of hurts){const u=(t-h)/.42;if(u<0||u>1)continue;g.strokeStyle=PAP;g.lineCap='round';g.lineWidth=15*(1-u);for(let i=0;i<12;i++){const a=i/12*6.283+.26,r0=60+ox(u)*190,r1=r0+90*(1-u);g.beginPath();g.moveTo(540+Math.cos(a)*r0,GY-150+Math.sin(a)*r0);g.lineTo(540+Math.cos(a)*r1,GY-150+Math.sin(a)*r1);g.stroke()}}
 const ring=(s,e)=>{if(!inr(t,s,e))return;for(let i=0;i<4;i++){const u=((t-s)/2.2+i/4);if(u<(i/4)+0.0)continue;const q=u%1,al=cl((t-s)/.4)*cl((e-t)/.3)*(1-q)*.55;g.globalAlpha=al;g.fillStyle='#FF8A1F';g.beginPath();g.arc(540,GY-120,mix(120,620,q),0,7);g.fill()}g.globalAlpha=1};
 ring(K.warm,K.hurt1-.1);ring(K.g+.2,K.h1-.05);ring(K.i+.2,DUR+9)}
// captions
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s-.06:DUR+9);CH[0].s=-9;
CH.forEach(q=>{let sz=q.id[0]==='f'?230:158;const f=()=>{g.font=`800 ${sz}px BG`;return Math.max(...q.l.map(l=>g.measureText(l.map(x=>x[0].replace(/\*/g,'')).join(' ')).width))};q.fit=()=>{while(f()>900)sz-=2;q.sz=sz;q.fit=null};let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,''),t,a}}))});
function cap(t){const q=CH.find(x=>t>=x.s-.04&&t<x.e-.04+.04*0);if(!q)return;if(q.fit)q.fit();const b=bgAt(t),base=b===YEL||b===LAV?INK:PAP,acc={[YEL]:'#D9241A',[LAV]:BLU,[RED]:'#FFD34D',[BLU]:'#FFD34D'}[b];g.font=`800 ${q.sz}px BG`;g.textBaseline='alphabetic';const lh=q.sz*1.0,y0=560-(q.w.length-1)*lh/2+q.sz*.34,sp=g.measureText(' ').width;
 q.w.forEach((l,i)=>{let tw=l.reduce((n,x)=>n+g.measureText(x.s).width,0)+sp*(l.length-1),x=(W-tw)/2;l.forEach(o=>{const ww=g.measureText(o.s).width,k=q===CH[0]?1:cl((t-o.t+.04)/.2);if(k>0){g.save();g.translate(x+ww/2,y0+i*lh+(1-ox(k))*34);const s=mix(.7,1,bk(k));g.scale(s,s);g.globalAlpha=cl(k*3);g.fillStyle=o.a?acc:base;g.fillText(o.s,-ww/2,0);g.restore()}x+=ww+sp})});
 const e=T.i2.e+.25,k=ox((t-e)/.5);if(k>0){g.save();g.globalAlpha=k;g.textAlign='center';g.fillStyle=INK;g.font='800 50px BG';g.fillText('The Hedgehog’s Dilemma',540,838+(1-k)*20);g.font='800 36px BG';g.fillText('Arthur Schopenhauer, 1851',540,892+(1-k)*20);g.font='800 23px BG';g.fillText('Music: “String Impromptu Number 1” by Kevin MacLeod (incompetech.com), CC BY 4.0',540,944+(1-k)*20);g.restore()}}
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let sx=0,sy=0;for(const h of hurts){const u=(t-h)/.35;if(u>0&&u<1){sx=Math.sin(u*31)*20*(1-u);sy=Math.cos(u*27)*13*(1-u)}}
 g.save();g.translate(sx,sy);bg(t);const d=dist(t),v=(dist(t+.02)-dist(t-.02))/.04;fx(t,d);snow(t);
 g.fillStyle='rgba(23,21,59,.16)';g.fillRect(-60,GY,W+120,H);schop(t);
 g.fillStyle='rgba(23,21,59,.22)';for(const s of[-1,1]){g.beginPath();g.ellipse(540+s*d/2,GY+10,120,13,0,0,7);g.fill()}
 critter(540-d/2,1,t,INK,'#FF9E7A',v);critter(540+d/2,-1,t,PAP,'#8B7BE8',v);gauge(t,d);g.restore();cap(t)};
window.ready=document.fonts.load('800 90px BG','Ag').then(()=>document.fonts.check('800 90px BG','Ag'));
