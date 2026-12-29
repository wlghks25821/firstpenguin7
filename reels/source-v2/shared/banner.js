const W=2560,H=1440,c=document.getElementById('c'),g=c.getContext('2d'),T={},DUR=1;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ox=t=>1-Math.pow(1-cl(t),4),ix=t=>Math.pow(cl(t),3),bk=t=>{t=cl(t);return 1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2)};
const w=(id,q)=>{for(const l of T[id].ch.flat())for(const x of l)if(x[0].toLowerCase().includes(q))return x[1];throw id+q};
const RED='#B3261A',GOLD='#F2C230',INKC='#1B1715',CREAM='#F3E8CC',I={};
const rnd=s=>{let a=s*7919+13;return()=>{a=(a*1103515245+12345)%2147483648;return a/2147483648}};
const jit=(t,s)=>{const k=Math.floor(t*9)*7.13+s*3.7;return[Math.sin(k*12.9)*1.5,Math.sin(k*7.7)*1.5,Math.sin(k*5.1)*.004]};
function put(n,x,y,s,r=0,t=0,sd=1,flip=1){const m=I[n],[a,b,q]=jit(t,sd);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s*flip,s);g.drawImage(m,-m.width/2,-m.height/2);g.restore()}
const sheet=n=>g.drawImage(I[n+'.jpg'],-80,-80);
function line(P,wd,col,k=1,R=1){const n=P.length*cl(k);g.save();g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const[o,a,lw]of[[0,.95,wd],[2.5*R,.45,wd*.6]]){g.globalAlpha=a;g.lineWidth=lw;g.beginPath();for(let i=0;i<n;i++)g.lineTo(P[i][0]+o*Math.sin(i*3.1),P[i][1]+o*Math.cos(i*2.3));g.stroke()}g.restore()}
// hand-drawn shock lines
function shock(x,y,r0,r1,k,col,t,n=22,wd=6){if(k<=0||k>=1)return;const q=Math.floor(t*12);g.save();g.globalAlpha=cl((1-k)*3);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.sin(q+i*3)*.05,b=r0*(1+.08*Math.sin(i*5)),e=b+(r1-r0)*ox(k*2.5)*(i%2?.6:1);line([[x+Math.cos(a)*b,y+Math.sin(a)*b],[x+Math.cos(a)*e,y+Math.sin(a)*e]],wd,col)}g.restore()}
// scenes: hard cuts, or the paper tears open from a point onto the next one
let SC=[],HITS=[];
function tear(k,x,y,seed){const R=rnd(seed),n=64,P=[],m=mix(30,1750,Math.pow(k,1.25));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([x+Math.cos(a)*m*(.82+.12*Math.sin(a*3+seed)+R()*.16),y+Math.sin(a)*m*(.86+.12*Math.cos(a*2+seed)+R()*.16)])}return P}
const path=P=>{g.beginPath();P.forEach(p=>g.lineTo(p[0],p[1]));g.closePath()};
function scene(s,t){g.save();let sx=0,sy=0;for(const h of HITS){const u=(t-h[0])/.42;if(u>0&&u<1){const a=h[1]*(1-u)*(1-u),k=Math.floor(t*30);sx+=Math.sin(k*2.4)*a;sy+=Math.cos(k*3.1)*a}}g.translate(sx,sy);sheet(s.bg);const u=(t-s.s)/(s.e-s.s),z=mix(s.z?s.z[0]:1,s.z?s.z[1]:1.05,u);const f=s.f||[540,800];g.translate(f[0],f[1]);g.scale(z,z);g.translate(-f[0],-f[1]);s.fn(t,s);g.restore()}
function stage(t){let i=0;SC.forEach((s,j)=>{if(t>=s.s)i=j});const s=SC[i],d=.3,k=(t-s.s)/d;if(s.tear&&k<1&&i>0){scene(SC[i-1],t);const P=tear(cl(k),s.tear[0],s.tear[1],i+3),O=P.map(([x,y],j)=>{const a=j/64*Math.PI*2,e=16+9*Math.sin(j*2.7);return[x+Math.cos(a)*e,y+Math.sin(a)*e]});g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=26;g.fillStyle='#F7EED8';path(O);g.fill();g.restore();g.save();path(P);g.clip();scene(s,t);g.restore()}else scene(s,t);return s.bg}
// captions: one hand-lettered phrase at a time, the key word coloured as it is spoken
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s:DUR+9);if(CH[0])CH[0].s=-9;CH.forEach(q=>{let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,'').toUpperCase(),t,a}}))});
function cap(t,bgn){const q=CH.find(x=>t>=x.s-.03&&t<x.e-.03);if(!q)return;const dark=bgn==='black';let sz=SIZE[q.id]||92;const f=()=>{g.font=sz+'px HW';return Math.max(...q.w.map(l=>g.measureText(l.map(x=>x.s).join(' ')).width))};while(f()>900)sz-=2;const lh=sz*1.14,y0=1395-(q.w.length-1)*lh/2+sz*.35,sp=g.measureText(' ').width,[a,b]=jit(t,4),k=q===CH[0]?1:bk((t-q.s+.03)/.14);
 g.save();g.translate(540+a*.6,1395+b*.6);g.scale(mix(.93,1,k),mix(.93,1,k));g.translate(-540,-1395);g.textBaseline='alphabetic';g.textAlign='left';g.lineJoin='round';
 q.w.forEach((l,i)=>{const tw=l.reduce((n,x)=>n+g.measureText(x.s).width,0)+sp*(l.length-1);let x=(W-tw)/2;l.forEach(o=>{const lit=o.a&&t>=o.t-.05;g.lineWidth=16;g.strokeStyle=dark?'rgba(18,16,17,.92)':'rgba(236,222,190,.94)';g.strokeText(o.s,x,y0+i*lh);g.fillStyle=lit?(dark?GOLD:RED):dark?CREAM:INKC;g.fillText(o.s,x,y0+i*lh);x+=g.measureText(o.s).width+sp})});g.restore()}
function credit(t,a,b,txt){if(t<a||t>b)return;g.save();g.globalAlpha=cl((t-a)/.2)*.75;g.font='27px PH';g.textAlign='center';g.fillStyle=stageBg==='black'?CREAM:INKC;g.fillText(txt,540,1545);g.restore()}
let stageBg;const load=async()=>{await Promise.all(N.map(n=>new Promise((r,j)=>{const m=new Image();m.onload=()=>{I[n]=m;r()};m.onerror=()=>j(new Error(n));m.src='../as/'+n})));await document.fonts.load('90px HW','AG');await document.fonts.load('40px PH','Ag');SC.forEach((s,i)=>s.e=i+1<SC.length?SC[i+1].s:DUR);return JSON.stringify({K,hits:HITS,tears:SC.filter(s=>s.tear).map(s=>s.s),cuts:SC.map(s=>s.s)})};
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;stageBg=stage(t);cap(t,stageBg);credit(t,...CRED)};
function label(txt,x,y,sz,r=0,col='#F3E8CC',tc=INKC){g.save();g.translate(x,y);g.rotate(r);g.font=sz+'px HW';const wd=g.measureText(txt).width+sz*.7;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=9;g.shadowOffsetX=4;g.shadowOffsetY=6;g.fillStyle=col;g.beginPath();g.moveTo(-wd/2,-sz*.66);g.lineTo(wd/2,-sz*.72);g.lineTo(wd/2-6,sz*.66);g.lineTo(-wd/2+4,sz*.7);g.fill();g.shadowColor='transparent';g.fillStyle=tc;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,4);g.restore()}

// a heart cut from red paper
function hpath(s){g.beginPath();g.moveTo(0,-s*.45);g.bezierCurveTo(-s*.25,-s*1.02,-s*1.05,-s*.85,-s*.98,-s*.2);g.bezierCurveTo(-s*.92,s*.35,-s*.3,s*.62,0,s);g.bezierCurveTo(s*.3,s*.62,s*.92,s*.35,s*.98,-s*.2);g.bezierCurveTo(s*1.05,-s*.85,s*.25,-s*1.02,0,-s*.45);g.closePath()}
function heart(x,y,s,r,t,sd=1){const[a,b,q]=jit(t,sd);g.save();g.translate(x+a,y+b);g.rotate(r+q);const p=1+.035*Math.pow(Math.max(0,Math.sin(t*6.6)),6);g.scale(p,p);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=18;g.shadowOffsetX=6;g.shadowOffsetY=10;hpath(s);g.lineWidth=s*.07;g.lineJoin='round';g.strokeStyle='#F7EED8';g.stroke();g.shadowColor='transparent';g.fillStyle='#B3261A';g.fill();g.clip();g.globalAlpha=.22;g.strokeStyle='#1B1715';g.lineWidth=s*.014;for(let i=-22;i<22;i++){g.beginPath();g.moveTo(i*s*.09,-s);g.lineTo(i*s*.09+s*.7,s);g.stroke()}g.restore()}
// quills: banded porcupine spines, grown from points on the lovers' bodies
function quill(x,y,a,l,k,wd=17){if(k<=0)return;const L=l*k;g.save();g.translate(x,y);g.rotate(a);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=7;g.shadowOffsetX=4;g.shadowOffsetY=6;g.beginPath();g.moveTo(-10,-wd*.3);g.quadraticCurveTo(L*.35,-wd*.75,L,0);g.quadraticCurveTo(L*.35,wd*.75,-10,wd*.3);g.closePath();g.fillStyle='#F3E8CC';g.fill();g.shadowColor='transparent';g.save();g.clip();g.fillStyle='#1B1715';for(const[p,q]of[[.08,.2],[.34,.5],[.64,1.01]])g.fillRect(L*p,-wd,L*(q-p),wd*2);g.restore();g.lineWidth=2.5;g.strokeStyle='#1B1715';g.stroke();g.restore()}
const N=['parch.jpg','black.jpg','thinker.png','dman.png','embr.png','pL.png','pB.png'],SIZE={},K={},CRED=[0,0,''];CH.length=0;
const im=(n,x,y,s,r=0,f=1)=>{const m=I[n];g.save();g.translate(x,y);g.rotate(r);g.scale(s*f,s);g.drawImage(m,-m.width/2,-m.height/2);g.restore()};
window.bn=()=>{g.save();g.translate(1280,720);g.rotate(Math.PI/2);g.scale(1.3,1.3);g.drawImage(I['parch.jpg'],-620,-1040);g.restore();
 const R=rnd(6),e=(y,o)=>[...Array(65)].map((_,i)=>[i*41-30,y+o+Math.sin(i*.7)*9+(R()-.5)*20]);const a=e(488,0),b=e(952,0);
 const band=(d)=>[...a.map(p=>[p[0],p[1]-d]),...b.map(p=>[p[0],p[1]+d]).reverse()];
 g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=36;g.fillStyle='#F7EED8';path(band(15));g.fill();g.restore();g.save();path(band(0));g.clip();for(let x=0;x<2560;x+=1200)g.drawImage(I['black.jpg'],x,300);g.restore();
 // desktop edges
 im('embr.png',225,722,.47,-.03);im('pL.png',2350,770,.52,.02);
 // phone-safe area x 507-2053, y 508-931
 g.save();g.beginPath();g.rect(0,0,2560,952);g.clip();im('thinker.png',700,856,.335,0);g.restore();
 im('dman.png',1868,722,.32,0);
 g.textAlign='center';g.textBaseline='alphabetic';const c=1285;g.font='108px HW';g.fillStyle=CREAM;g.fillText('OLD IDEAS,',c,700);g.font='80px HW';g.fillStyle=GOLD;g.fillText('CUT FROM PAPER.',c,806);
 return document.getElementById('c').toDataURL('image/jpeg',.93).split(',')[1]};
window.ready=(async()=>{await Promise.all(N.map(n=>new Promise((r,j)=>{const m=new Image();m.onload=()=>{I[n]=m;r()};m.onerror=()=>j(new Error(n));m.src='../as/'+n})));await document.fonts.load('90px HW','AG')})();
