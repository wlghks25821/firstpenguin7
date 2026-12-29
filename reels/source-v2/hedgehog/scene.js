const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d'),T=window.TL,DUR=T.end;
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
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s:DUR+9);CH[0].s=-9;CH.forEach(q=>{let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,'').toUpperCase(),t,a}}))});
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
const N=['parch.jpg','black.jpg','embr.png','pL.png','pB.png','schop.png','f0.png','f2.png','f7.png','f9.png'],SIZE={a1:114,a2:128,s1:112,s2:140,c:112,d1:116,d2:116,e1:124,e2:124,e3:120,p1:116,p2:118,q:118,f:112,i:112,j:112,g:128,h:114};
const K={hurt:w('a1','hurt'),str:w('a2','stranger'),s1:T.s1.s,where:w('s1','where'),s2:T.s2.s,show:w('s2','showed'),c:T.c.s,said:T.c.ch[1][0][0][1],d1:T.d1.s,d2:T.d2.s,bl:w('d2','bleed'),e1:T.e1.s,e2:T.e2.s,e3:T.e3.s,back:w('e3','back'),p1:T.p1.s,ch:w('p1','choose'),p2:T.p2.s,win:w('p2','it'+"'"+'s'),f:T.f.s,un:w('f','until'),dis:w('f','distance'),i:T.i.s,man:w('i','good'),we:w('i','we'),bo:w('i','boundaries'),j:T.j.s,how:T.j.ch[1][0][0][1],g:T.g.s,close:w('g','close'),not:T.g.ch[1][0][0][1],gone:w('g','gone'),ge:T.g.e,h:T.h.s};
const CRED=[K.dis,K.i-.1,'Schopenhauer, Parerga und Paralipomena, 1851'];
// quills: banded porcupine spines, grown from points on the lovers' bodies
function quill(x,y,a,l,k,wd=17){if(k<=0)return;const L=l*k;g.save();g.translate(x,y);g.rotate(a);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=7;g.shadowOffsetX=4;g.shadowOffsetY=6;g.beginPath();g.moveTo(-10,-wd*.3);g.quadraticCurveTo(L*.35,-wd*.75,L,0);g.quadraticCurveTo(L*.35,wd*.75,-10,wd*.3);g.closePath();g.fillStyle='#F3E8CC';g.fill();g.shadowColor='transparent';g.save();g.clip();g.fillStyle='#1B1715';for(const[p,q]of[[.08,.2],[.34,.5],[.64,1.01]])g.fillRect(L*p,-wd,L*(q-p),wd*2);g.restore();g.lineWidth=2.5;g.strokeStyle='#1B1715';g.stroke();g.restore()}
const QB=[],QF=[];{const R=rnd(3);// outline of the couple, in its own pixels from centre
 const L=[[-430,-250],[-440,-190],[-425,-120],[-420,-40],[-455,20],[-470,80],[-440,150],[-405,220],[-380,290],[-330,350],[-290,420],[-395,-330],[-330,-400],[-240,-440]],Rr=[[330,-400],[345,-330],[330,-250],[330,-190],[400,-150],[460,-110],[465,-40],[455,50],[440,120],[420,200],[420,270],[450,340],[465,420],[250,-470],[150,-490]];
 for(const P of[L,Rr])P.forEach(([x,y],i)=>{for(let j=0;j<3;j++){const a=Math.atan2(y*.62+40,x)+(R()-.5)*.62;QB.push([x*.82+(R()-.5)*30,y*.86+(R()-.5)*40,a,250+R()*260,R()*.13])}});
 // the ones that go through each other
 for(const[x,y,a,l]of[[110,-20,Math.PI+.2,400],[150,60,Math.PI+.02,470],[130,130,Math.PI-.16,430],[120,200,Math.PI-.3,360],[-190,-40,-.1,420],[-210,60,.06,450],[-170,150,.2,430],[40,-300,Math.PI+.42,210],[-60,-250,-.5,250]])QF.push([x,y,a,l,R()*.1])}
function couple(t,x,y,s,k,r=0,o={}){const[a,b,q]=jit(t,1);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s,s);const G=(d,v=1)=>cl(k*1.35-d*2.2)*v;QB.forEach(p=>quill(p[0],p[1],p[2]+Math.sin(t*9+p[3])*.008,p[3],bk(G(p[4]))*(k>0?1:0)));const m=I['embr.png'];g.drawImage(m,-m.width/2,-m.height/2);if(!o.nf)QF.forEach((p,i)=>quill(p[0],p[1],p[2],p[3],bk(G(p[4]+.12)),20));
 if(o.blood)QF.slice(0,7).forEach((p,i)=>{const u=cl((t-o.blood-i*.05)/.5);if(u>0){const X=p[0]+Math.cos(p[2])*p[3]*.93,Y=p[1]+Math.sin(p[2])*p[3]*.93;g.fillStyle='#B3261A';g.beginPath();g.ellipse(X,Y,13*ox(u),10*ox(u),0,0,7);g.fill();g.fillRect(X-4,Y,8,75*ox(u*.8)*(1+i%3*.4));g.beginPath();g.arc(X,Y+75*ox(u*.8)*(1+i%3*.4),8*u,0,7);g.fill()}});g.restore()}
const PY=880;function porcs(t,d,s,o={}){const br=1+Math.sin(t*2.6)*.006,sh=o.cold?Math.sin(t*75)*3.2:0,hop=o.v?Math.abs(Math.sin(t*14))*20:0;put('pB.png',540-d/2+sh,PY-hop,s*br,o.v?Math.sin(t*14)*.035:0,t,2,-1);put('pL.png',540+d/2-sh,PY-hop*.8,s*br,o.v?-Math.sin(t*14)*.035:0,t,3)}
function snow(t,n=26){for(let i=0;i<n;i++){const sp=330+((i*53)%170),x=(i*397%1240)-80+Math.sin(t*1.3+i)*40-((t*140)%60),y=((i*271)%2000+t*sp)%2100-90;g.globalAlpha=.85;put(['f0.png','f2.png','f7.png','f9.png'][i%4],x,y,.16+((i*37)%30)/100,t+i,t,i+5)}g.globalAlpha=1}
const NEAR=520,SCL=.86;
const kiss=(t,t0)=>{const u=t-t0;return[540,790+Math.sin(u*2)*4,1.0+.035*u]};

// darts round the heart: strangers miss, the one you trusted does not
function dart(t,at,a,d0,d1,x,y,l=330,wd=24){const u=(t-at)/.16;if(u<0)return;const d=mix(d0+900,d1,ox(u))+Math.sin((t-at)*60)*7*Math.exp(-(t-at)*9);quill(x-Math.cos(a)*(d+l),y-Math.sin(a)*(d+l),a,l,1,wd)}
const drip=(x,y,t,a)=>{const u=cl((t-a)/.9);if(u<=0)return;g.fillStyle=RED;g.fillRect(x-5,y,10,150*ox(u));g.beginPath();g.arc(x,y+150*ox(u),11,0,7);g.fill()};
const gapline=(t,at,x0,x1,y)=>{const u=(t-at)/.35;if(u>0){line([[x0,y-34],[x0,y+34]],11,RED,1);line([[x1,y-34],[x1,y+34]],11,RED,1);line([...Array(20)].map((_,i)=>[mix(x0,x1,i/19),y+Math.sin(i*.9)*4]),11,RED,u)}};
const QH=[];{const R=rnd(9);for(let i=0;i<46;i++)QH.push([-Math.PI*(1.12-1.24*i/45)+(R()-.5)*.08,330+R()*230,R()*.35])}
const HX=540,HY=760;
SC=[
 {s:-1,bg:'parch',z:[1,1],fn:t=>{const[x,y,s]=kiss(t,0);const k=t<K.hurt-.05?.10+.16*cl(t/(K.hurt-.05)):mix(.26,1,ox((t-K.hurt+.05)/.22));couple(t,x,y,s,k,0,{nf:t<K.hurt-.05});shock(540,800,300,620,(t-K.hurt+.03)/.5,RED,t,26,9)}},
 {s:K.str-.13,bg:'black',tear:[540,700],z:[1.04,1.14],fn:t=>couple(t,540,800,1.06,1,0,{blood:K.str-.05})},
 {s:K.s1-.12,bg:'parch',tear:[540,760],z:[1,1.08],f:[HX,HY],fn:t=>{heart(HX,HY,230,-.05,t);const D=[[.3,250,.5],[2.7,330,.05],[-.45,300,.28],[3.7,270,.75],[1.35,300,1.0]];D.forEach(([a,d,o],i)=>{g.save();const sx=HX+Math.cos(a+1.57)*[300,-290,310,-300,330][i],sy=HY+Math.sin(a+1.57)*[300,-290,310,-300,330][i];dart(t,K.s1+o*1.3,a,0,-60,sx,sy);g.restore()})}},
 {s:K.s2-.1,bg:'black',z:[1.1,1.25],f:[HX,HY],fn:t=>{const q=K.show+.08;heart(HX,HY,250,-.05+(t>q?.05*Math.sin((t-q)*40)*Math.exp(-(t-q)*8):0),t);for(let i=0;i<2;i++){const r=95-i*48;line([...Array(26)].map((_,k)=>[HX+Math.cos(k/24*6.283)*r,HY+Math.sin(k/24*6.283)*r]),9,CREAM,(t-K.s2+.1-i*.06)/.14)}drip(HX,HY,t,q+.1);dart(t,q,.35,0,-20,HX,HY,430,34);shock(HX,HY,300,700,(t-q)/.6,GOLD,t,26,10)}},
 {s:K.c-.12,bg:'parch',tear:[540,900],z:[1,1.1],f:[540,880],fn:t=>{porcs(t,mix(1300,700,io((t-K.c+.12)/.6)),.8,{v:t<K.c+.45,cold:t>=K.c+.45});snow(t,16)}},
 {s:K.said-.06,bg:'black',z:[1,1.1],f:[540,520],fn:t=>{const u=(t-K.said+.02)/.22;QH.forEach(p=>quill(540+Math.cos(p[0])*70,470+Math.sin(p[0])*90,p[0]+Math.sin(t*9+p[1])*.008,p[1],bk(u-p[2]),20));shock(540,470,470,800,(t-K.said)/.6,GOLD,t,24,9);put('schop.png',540,735,.84,-.02,t,5)}},
 {s:K.d1-.1,bg:'black',z:[1,1.14],f:[540,880],fn:t=>{put('pL.png',540+Math.sin(t*75)*3,PY+20,.74,0,t,3);snow(t)}},
 {s:K.d2-.1,bg:'parch',tear:[540,880],fn:t=>{const h=K.bl,d=t<h?mix(1500,NEAR,ix((t-K.d2+.15)/(h-K.d2+.12))):NEAR+22*Math.sin((t-h)*30)*Math.exp(-(t-h)*7);porcs(t,d,SCL,{v:t<h});if(t>h){shock(540,830,190,560,(t-h)/.65,RED,t,26,12);for(let i=0;i<9;i++){const u=cl((t-h-i*.02)/.35),a=-Math.PI*(i+.5)/9;g.fillStyle=RED;g.beginPath();g.arc(540+Math.cos(a)*(120+i%3*70)*ox(u),800+Math.sin(a)*(150+i%2*90)*ox(u)+160*u*u,(9+i%3*5)*Math.min(1,u*4),0,7);g.fill()}}}},
 {s:K.e1-.08,bg:'parch',z:[1.05,1],fn:t=>porcs(t,mix(NEAR,1250,io((t-K.e1)/1.2)),SCL,{v:1})},
 {s:K.e2-.08,bg:'black',fn:t=>{porcs(t,1010,.6,{cold:1});snow(t,34)}},
 {s:K.e3-.08,bg:'parch',z:[1,1.08],fn:t=>porcs(t,mix(1300,640,io((t-K.e3)/.75)),SCL,{v:t<K.back+.25})},
 {s:K.p1-.1,bg:'parch',z:[1,1.1],fn:t=>{heart(330,700,150,-.12,t);[[.2,0],[1.2,.05],[2.5,.1],[-.9,.15]].forEach(([a,o])=>dart(t,-1,a,0,20,330,700,230,20));drip(330,700,t,K.p1);put('pL.png',mix(700,1010,io((t-K.p1-.5)/1.6)),1010-(t>K.p1+.4?Math.abs(Math.sin(t*12))*14:0),.62,0,t,3,-1)}},
 {s:K.ch-.05,bg:'black',tear:[900,900],z:[1.12,1],fn:t=>{snow(t,40);put('pL.png',mix(420,640,(t-K.ch)/1.2),PY-Math.abs(Math.sin(t*9))*10,.6,0,t,3,-1)}},
 {s:K.p2-.08,bg:'black',z:[1,1.15],f:[540,850],fn:t=>{snow(t,30);put('pL.png',540,PY+10,.8,0,t,3,-1);const u=(t-K.win+.02)/.2,on=t<K.win;label(on?'PEACE':'WINTER',540,560,on?120*bk((t-K.p2)/.18):130*bk(u),on?-.05:.05,on?CREAM:'#B3261A',on?INKC:CREAM)}},
 {s:K.f-.1,bg:'parch',tear:[540,880],z:[1.02,1],fn:t=>{const u=t-K.f;porcs(t,740+200*Math.cos(u*3.1)*Math.exp(-u*.25),.78,{v:1})}},
 {s:K.un-.06,bg:'parch',z:[1,1.07],f:[540,900],fn:t=>{porcs(t,790+80*Math.cos((t-K.un)*4)*Math.exp(-(t-K.un)*1.9),.72);gapline(t,K.dis-.05,380,700,1075)}},
 {s:K.i-.1,bg:'parch',tear:[540,700],z:[1,1.06],fn:t=>{put('schop.png',540,700,.8,-.02,t,5);const k=(t-K.man+.05)/.18;if(k>0)label('GOOD MANNERS',540,1130,100*bk(k),-.04,'#1B1715',CREAM)}},
 {s:K.we-.08,bg:'parch',z:[1.06,1],f:[540,880],fn:t=>{porcs(t,790,.72);gapline(t,K.we-.4,380,700,1075);const k=(t-K.bo+.05)/.18;if(k>0)label('BOUNDARIES',540,560,125*bk(k),-.04,'#B3261A',CREAM)}},
 {s:K.j-.1,bg:'black',tear:[540,880],z:[1.05,1.12],fn:t=>{snow(t,24);porcs(t,1000,.6,{cold:1})}},
 {s:K.how-.08,bg:'black',z:[1,1.12],f:[540,820],fn:t=>{const k=bk((t-K.how+.08)/.3),gl=g.createRadialGradient(540,740,40,540,740,620);gl.addColorStop(0,'rgba(242,194,48,'+.34*cl(k)+')');gl.addColorStop(1,'rgba(242,194,48,0)');g.fillStyle=gl;g.fillRect(-200,0,1500,1500);snow(t,22);porcs(t,860,.66);heart(540,660,150*Math.max(.01,k),-.05,t)}},
 {s:K.g-.08,bg:'parch',z:[1.5,1.62],f:[540,840],fn:t=>{porcs(t,NEAR-30,SCL);shock(540,830,170,420,(t-K.close+.05)/.6,RED,t,20,9)}},
 {s:K.not-.05,bg:'black',z:[1,1.08],f:[540,880],fn:t=>{snow(t,24);const u=io((t-K.ge+.1)/.9),d=mix(1500,800,u);put('pL.png',mix(560,540+400,io((t-K.ge+.1)/.7)),PY,.62,0,t,3);if(u>0)put('pB.png',540-d/2,PY-(u<1?Math.abs(Math.sin(t*13))*14:0),.62,0,t,2,-1);if(u>=.9)gapline(t,K.ge+.6,400,680,1075)}},
 {s:K.h-.16,bg:'parch',tear:[540,800],z:[1,1],fn:t=>{const u=cl((t-K.h+.16)/(DUR-K.h+.16)),e=io(u);couple(t,540,790,mix(.72,1,e),.10*e,0,{nf:1})}}];
HITS=[[K.hurt-.03,30],[K.str-.1,20],[K.show+.08,40],[K.said,26],[K.bl,34],[K.win,14],[K.close-.03,12]];
window.ready=load();
