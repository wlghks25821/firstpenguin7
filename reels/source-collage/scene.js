const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d'),T=window.TL,DUR=T.end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ox=t=>1-Math.pow(1-cl(t),4),ix=t=>Math.pow(cl(t),3),bk=t=>{t=cl(t);return 1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2)};
const w=(id,q)=>{for(const l of T[id].ch.flat())for(const x of l)if(x[0].toLowerCase().includes(q))return x[1];throw id+q};
const K={closest:w('a','closest'),hurt0:w('a','hurt'),b:T.b.s,phil:w('b','philosopher'),expl:w('b','explained'),porc:w('b','porcupines'),c:T.c.s,hud:w('c','huddle'),warm:w('c','warmth'),d:T.d.s,hurt1:w('d','hurt'),apart:w('e','apart'),freeze:w('e','freeze'),f1:T.f1.s,f2:T.f2.s,f3:T.f3.s,f4:T.f4.s,gs:T.g.s,g:w('g','distance'),h1:w('h1','close'),h2:w('h2','far'),i:T.i1.s,love:w('i1','love'),i2:T.i2.s,right:w('i2','right')};
window.KEYS=K;const INK='#3B3308',RED='#D3261B';
const N=['yel.jpg','blu.jpg','schop.png','pL.png','pB.png','heart.png','couple.png','winter.png','book.png',...[0,1,2,3,7,9,11].map(i=>`f${i}.png`)],I={};
// collage pieces sit on "twos": tiny re-placement jitter 8x a second, like stop motion
const jit=(t,s)=>{const k=Math.floor(t*8)*7.13+s*3.7;return[Math.sin(k*12.9)*1.3,Math.sin(k*7.7)*1.3,Math.sin(k*5.1)*.0035]};
function put(n,x,y,s,r,t,seed=1,flip=1){const m=I[n],[a,b,q]=jit(t,seed);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s*flip,s);g.drawImage(m,-m.width/2,-m.height/2);g.restore()}
// enter from (dx,dy), leave to (ex,ey)
const mv=(t,i,o,dx,dy,ex=dx,ey=dy,di=.55,dO=.42)=>{if(t<i||t>o+dO)return null;const a=1-bk((t-i)/di),b=ix((t-o)/dO);return[dx*a+ex*b,dy*a+ey*b,a]};
// background sheets, each slides over the last
const BG=[[-9,'yel',0,0],[K.c-.3,'blu',0,-1],[K.warm-.05,'yel',1,0],[K.apart-.05,'blu',-1,0],[K.f1-.1,'yel',1,0],[K.f2-.06,'blu',-1,0],[K.f3-.06,'yel',1,0],[K.f4-.06,'blu',-1,0],[K.g-.1,'yel',0,1],[K.h2-.1,'blu',-1,0],[K.i-.35,'yel',1,0]];
window.WIPES=BG.slice(1).map(b=>b[0]);
const bgAt=t=>{let r='yel';for(const b of BG)if(t>=b[0]+.14)r=b[1];return r};
function bg(t){let i=0;BG.forEach((b,j)=>{if(t>=b[0])i=j});const D=n=>g.drawImage(I[n+'.jpg'],-30,-30);if(i)D(BG[i-1][1]);const b=BG[i],k=1-io((t-b[0])/.42);g.save();g.translate(b[2]*k*1200,b[3]*k*2040);if(k>0){g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40}D(b[1]);g.restore()}
// porcupine spacing
const FAR=770,SW=590,NEAR=395;
const DK=[[-1,0,1700],[K.c+.35,.9,FAR],[K.hud,K.warm-K.hud+.25,SW+30],[K.d+.1,K.hurt1-K.d-.25,NEAR+70],[K.hurt1-.12,.16,NEAR],[K.apart-.05,.7,FAR],[K.f1-.12,.3,NEAR],[K.f2-.06,.45,FAR],[K.f3-.12,.3,NEAR+25],[K.f4-.06,.45,FAR-70],[K.g-.15,1.0,SW],[K.h1-.12,.45,NEAR+10],[K.h2-.1,.6,FAR],[K.i-.3,.6,1750],[K.i2-.15,.95,SW]];
const dist=t=>{let v=1700;for(const[s,d,x]of DK){if(t<s)break;v=d?mix(v,x,io((t-s)/d)):x}return v};
const hurts=[K.hurt1,K.f1,K.f3,K.h1];
const PY=1290;
function porcs(t){const end=t>K.i2-.2;if(t<K.c+.3)return;const d=dist(t);if(d>1690)return;const v=Math.abs(dist(t+.03)-dist(t-.03))/.06,cold=bgAt(t)==='blu',step=Math.min(1,v/500),hop=Math.abs(Math.sin(t*13))*16*step,rk=Math.sin(t*13)*.03*step,sh=cold&&v<60?Math.sin(t*75)*2.6:0;let jx=0,jr=0;for(const h of hurts){const u=(t-h)/.4;if(u>0&&u<1){jx=16*Math.sin(u*22)*(1-u);jr=.1*Math.sin(Math.PI*u)}}
 const br=1+Math.sin(t*2.6)*.006,s=.66;put('pB.png',540-d/2+sh-jx,PY-hop,s*1.04*br,rk-jr,t,2,-1);put('pL.png',540+d/2-sh+jx,PY-hop*.8,s*1.04*br,-rk+jr,t,3)}
// red crayon scribbles
function crayon(pts,wd,k=1,col=RED){const n=pts.length*cl(k);g.save();g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const[o,a,lw]of[[0,.95,wd],[2.5,.45,wd*.6]]){g.globalAlpha=a;g.lineWidth=lw;g.beginPath();for(let i=0;i<n;i++)g.lineTo(pts[i][0]+o*Math.sin(i*3.1),pts[i][1]+o*Math.cos(i*2.3));g.stroke()}g.restore()}
function burst(t){for(const h of hurts){const u=(t-h)/.75;if(u<0||u>1)continue;g.save();g.globalAlpha=cl((1-u)*4);const q=Math.floor(t*10);for(let i=0;i<9;i++){const a=-Math.PI*(.08+.84*i/8)+Math.sin(q+i)*.05,r0=120,r1=r0+(i%2?95:150)*ox(u*3);crayon([[540+Math.cos(a)*r0,PY-90+Math.sin(a)*r0],[540+Math.cos(a)*(r0+r1)/2+4,PY-90+Math.sin(a)*(r0+r1)/2],[540+Math.cos(a)*r1,PY-90+Math.sin(a)*r1]],13)}g.restore()}}
const FL=[0,1,2,3,7,9,11];
function snow(t){let on=0;const seg=[[K.c-.05,K.warm+.05],[K.apart+.1,K.f1],[K.f2,K.f3],[K.f4,K.g+.05],[K.h2,K.i-.1]];for(const[a,b]of seg)if(t>a&&t<b)on=Math.max(on,ox((t-a)/.3)*cl((b-t)/.2));if(!on)return;
 for(let i=0;i<15;i++){const sp=150+((i*53)%90),x=(i*397%1000)+40+Math.sin(t*.9+i)*34,y=((i*271)%2000+t*sp)%2100-90;const band=y>330&&y<800?.16:1;g.globalAlpha=on*band;put(`f${FL[i%7]}.png`,x,y,.26+((i*37)%30)/100,t*(i%2?.5:-.4)+i,t,i+5)}g.globalAlpha=1}
function tape(t){const a=K.g-.05,o=K.i-.3;const m=mv(t,a,o,-1100,0,1100,0,.8);const e=mv(t,K.i2+.15,DUR+9,-1100,0,0,0,.8);const q=m||e;if(!q)return;const y=PY+235,X=q[0],L=900,x0=540-L/2+X;const[ja,jb,jr]=jit(t,9);
 g.save();g.translate(ja,jb);g.save();g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=16;g.shadowOffsetX=6;g.shadowOffsetY=8;g.fillStyle='#F6EFD9';g.beginPath();g.moveTo(x0,y-46);for(let i=0;i<=30;i++)g.lineTo(x0+L*i/30,y-46+Math.sin(i*2.7)*1.6);for(let i=30;i>=0;i--)g.lineTo(x0+L*i/30,y+46+Math.sin(i*1.9)*1.6);g.fill();g.restore();
 g.fillStyle='#2b2416';for(let i=1;i<60;i++){const x=x0+L*i/60,b=i%10===0,h5=i%5===0;g.fillRect(x-1,y-44,b?3:2,b?44:h5?30:18);if(b){g.font='30px NS';g.textAlign='center';g.fillText(i/10,x,y+34)}}
 const d=dist(t);const good=t>=K.i2||(t>K.g+.6&&t<K.h1-.1),k=good?ox((t-(t>=K.i2?K.right:K.g+.6))/.4):1;
 if(Math.abs(X)<30&&d<1000){const l=540-d/2,r=540+d/2,yy=y+82;crayon([[l,yy-24],[l,yy+24]],9,1);crayon([[r,yy-24],[r,yy+24]],9,1);const P=[];for(let i=0;i<=24;i++)P.push([mix(l,r,i/24),yy+Math.sin(i*.9)*3]);crayon(P,9,1);}
 g.restore()}
// ---- scene layers
function s1(t){const m=mv(t,-.6,K.b-.3,0,1500,-1300,0,.6);if(!m)return;const z=1+.10*io((t-K.closest+.1)/1.6);let sh=0;const u=(t-K.hurt0)/.4;if(u>0&&u<1)sh=Math.sin(u*24)*12*(1-u);put('couple.png',540+m[0]+sh,1275+m[1],.98*z,-.035+.02*Math.sin(t*.8),t,1);
 if(t>K.hurt0-.02&&m[0]>-20){const x=542+sh,P=[];for(let i=0;i<=11;i++)P.push([x+(i%2?38:-38)*(1-i*.02),1010+i*46]);crayon(P,17,(t-K.hurt0)/.3)}}
function s2(t){if(t<K.b-.4||t>K.c+.3)return;
 const y=mv(t,K.b-.1,K.phil-.05,0,900,0,-1500,.5);if(y){g.save();g.translate(540+y[0],1190+y[1]);const s=1+.03*(t-K.b);g.scale(s,s);g.fillStyle='#fff';g.textAlign='center';g.font='520px BB';g.shadowColor='rgba(60,45,0,.28)';g.shadowBlur=10;g.shadowOffsetX=7;g.shadowOffsetY=9;g.fillText('1851',0,150);g.restore()}
 const b=mv(t,K.expl-.15,K.c-.3,-900,100,-1200,0);if(b)put('book.png',285+b[0],1110+b[1],.78,-.13,t,4);
 const o=mv(t,K.phil-.05,K.c-.3,0,1300,0,1400,.65);if(o){const k=io((t-K.expl+.15)/.6);put('schop.png',540+k*165+o[0],1425+o[1],mix(.98,.86,k),.012*Math.sin(t*1.5),t,5)}
 const p=mv(t,K.porc-.05,K.c-.3,-700,0,-900,0,.5);if(p)put('pB.png',285+p[0],1490+p[1],.74,-.05,t,6,-1)}
function s3(t){const m=mv(t,K.c-.05,K.hud-.05,0,-1500,0,-1700,.6);if(m)put('winter.png',540+m[0],1080+m[1],.92,.03,t,7)}
function s4(t){const m=mv(t,K.i-.1,K.i2-.2,0,1300,0,-1500,.6);if(m){const p=1+.045*Math.pow(Math.max(0,Math.sin((t-K.i)*4.6)),6);put('heart.png',540+m[0],1170+m[1],1.02*p,-.06,t,8)}
 const e=mv(t,K.right+.1,DUR+9,0,-300,0,0,.5);if(e){g.save();g.globalAlpha=cl((t-K.right-.1)/.12);const p=1+.05*Math.pow(Math.max(0,Math.sin((t-K.right)*4.6)),6);put('heart.png',540,1040+e[1]*.5,.23*p,-.06,t,8);g.restore()}}
// captions
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s-.06:DUR+9);CH[0].s=-9;
CH.forEach(q=>{let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,'').toUpperCase(),t,a}}));let sz=q.id[0]==='f'?330:196;const f=()=>{g.font=sz+'px BB';return Math.max(...q.w.map(l=>g.measureText(l.map(x=>x.s).join(' ')).width))};q.fit=()=>{while(f()>880)sz-=2;q.sz=sz;q.fit=null}});
function cap(t){const q=CH.find(x=>t>=x.s-.04&&t<x.e-.04);if(!q)return;if(q.fit)q.fit();g.font=q.sz+'px BB';g.textBaseline='alphabetic';g.textAlign='left';const cold=bgAt(t)==='blu',lh=q.sz*.93,y0=545-(q.w.length-1)*lh/2+q.sz*.35,sp=g.measureText(' ').width;
 q.w.forEach((l,i)=>{if(l[1]&&l[1].s==='1851,')l=l.slice(0,1);const tw=l.reduce((n,x)=>n+g.measureText(x.s).width,0)+sp*(l.length-1);let x=(W-tw)/2;l.forEach(o=>{const ww=g.measureText(o.s).width,k=o.s==='1851,'?0:q===CH[0]?1:cl((t-o.t+.04)/.16);if(k>0){g.save();g.globalAlpha=k;g.translate(0,(1-ox(k))*22);if(o.a){g.shadowColor=cold?'rgba(10,40,60,.5)':'rgba(80,55,0,.6)';g.shadowBlur=8;g.shadowOffsetX=4;g.shadowOffsetY=5}g.fillStyle=o.a?'#fff':cold?'#14303D':INK;g.fillText(o.s,x,y0+i*lh);g.restore()}x+=ww+sp})});
 const e=T.i2.e+.3,k=ox((t-e)/.5);if(k>0){g.save();g.globalAlpha=k;g.textAlign='center';g.fillStyle=INK;g.font='44px NS';g.fillText('The Hedgehog’s Dilemma',540,810);g.font='31px NS';g.fillText('Arthur Schopenhauer, 1851',540,860);g.font='23px NS';g.fillText('Music: “Crinoline Dreams” by Kevin MacLeod (incompetech.com), CC BY 4.0',540,PY+392);g.restore()}}
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';bg(t);snow(t);s1(t);s2(t);s3(t);s4(t);porcs(t);burst(t);tape(t);cap(t)};
window.ready=(async()=>{await Promise.all(N.map(n=>new Promise((r,j)=>{const m=new Image();m.onload=()=>{I[n]=m;r()};m.onerror=()=>j(new Error(n));m.src='../as/'+n})));await document.fonts.load('90px BB','AG');await document.fonts.load('40px NS','Ag');return document.fonts.check('90px BB')&&document.fonts.check('40px NS')})();
