const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d'),T=window.TL,DUR=T.end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ox=t=>1-Math.pow(1-cl(t),4),ix=t=>Math.pow(cl(t),3),bk=t=>{t=cl(t);return 1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2)};
const w=(id,q)=>{for(const l of T[id].ch.flat())for(const x of l)if(x[0].toLowerCase().includes(q))return x[1];throw id+q};
const K={whole:w('a','whole'),b:T.b.s,sis:w('b','sisyphus'),c:T.c1.s,c2:T.c2.s,top:w('c2','top'),roll:w('c2','rolled'),c3:T.c3.s,d:T.d.s,e1:T.e1.s,e2:T.e2.s,e3:T.e3.s,e4:T.e4.s,f:T.f.s,cam:w('f','camus'),all:w('f','all'),g:T.g.s,one:w('g','one'),walk:w('g','walk'),h:T.h.s,back:w('h','goes'),any:w('h','anyway'),i:T.i.s,he:w('i','he'),str:w('i','stronger'),j:T.j.s,hap:w('j','happy')};
const INK='#3B3308',RED='#D3261B',N=['yel.jpg','blu.jpg','titian.png'],I={};
// collage pieces sit on "twos": tiny re-placement jitter 8x a second, like stop motion
const jit=(t,s)=>{const k=Math.floor(t*8)*7.13+s*3.7;return[Math.sin(k*12.9)*1.3,Math.sin(k*7.7)*1.3,Math.sin(k*5.1)*.0035]};
function put(n,x,y,s,r,t,seed=1,flip=1){const m=I[n],[a,b,q]=jit(t,seed);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s*flip,s);g.drawImage(m,-m.width/2,-m.height/2);g.restore()}
const mv=(t,i,o,dx,dy,ex=dx,ey=dy,di=.55,dO=.42)=>{if(t<i||t>o+dO)return null;const a=1-bk((t-i)/di),b=ix((t-o)/dO);return[dx*a+ex*b,dy*a+ey*b,a]};
function crayon(pts,wd,k=1,col=RED){const n=pts.length*cl(k);g.save();g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const[o,a,lw]of[[0,.95,wd],[2.5,.45,wd*.6]]){g.globalAlpha=a;g.lineWidth=lw;g.beginPath();for(let i=0;i<n;i++)g.lineTo(pts[i][0]+o*Math.sin(i*3.1),pts[i][1]+o*Math.cos(i*2.3));g.stroke()}g.restore()}
const BG=[[-9,'yel',0,0],[K.b-.35,'yel',1,0],[K.c-.3,'blu',0,-1],[K.d-.4,'yel',1,0],[K.f-.35,'blu',-1,0],[K.g-.3,'yel',0,1],[K.i-.35,'blu',0,-1],[K.j-.4,'yel',1,0]];
window.WIPES=BG.slice(1).map(b=>b[0]);
const bgAt=t=>{let r='yel';for(const b of BG)if(t>=b[0]+.14)r=b[1];return r};
function bg(t){let i=0;BG.forEach((b,j)=>{if(t>=b[0])i=j});const D=n=>g.drawImage(I[n+'.jpg'],-30,-30);if(i)D(BG[i-1][1]);const b=BG[i],k=1-io((t-b[0])/.42);g.save();g.translate(b[2]*k*1200,b[3]*k*2040);if(k>0){g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40}D(b[1]);g.restore()}
// ---- cut-paper pieces, baked once with grain, cut edge and shadow
const rnd=s=>{let a=s*7919+13;return()=>{a=(a*1103515245+12345)%2147483648;return a/2147483648}};
const smooth=(P,n=10)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[(i-1+P.length)%P.length],b=P[i],c=P[(i+1)%P.length],d=P[(i+2)%P.length];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}return o};
function piece(path,col,o={}){const pad=34,xs=path.map(p=>p[0]),ys=path.map(p=>p[1]);let x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);if(o.clip){const a=o.clip.map(p=>p[0]),b=o.clip.map(p=>p[1]);x0=Math.max(x0,Math.min(...a));x1=Math.min(x1,Math.max(...a));y0=Math.max(y0,Math.min(...b));y1=Math.min(y1,Math.max(...b))}
 const w=Math.ceil(x1-x0+pad*2),h=Math.ceil(y1-y0+pad*2),mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};const a=mk(),q=a.getContext('2d'),R=rnd(o.seed||1);q.translate(pad-x0,pad-y0);
 const tr=P=>{q.beginPath();P.forEach(p=>q.lineTo(p[0],p[1]));q.closePath()};q.save();if(o.clip){tr(o.clip);q.clip()}tr(path);q.clip();q.fillStyle=col;q.fillRect(x0-5,y0-5,w,h);
 if(o.wood){for(let y=y0;y<y1;y+=5+R()*6){q.strokeStyle=R()<.6?`rgba(40,18,4,${.08+R()*.2})`:`rgba(255,240,205,${.1+R()*.18})`;q.lineWidth=1+R()*2.2;q.beginPath();const f=R()*6,am=2+R()*4;for(let x=x0-5;x<=x1+12;x+=12)q.lineTo(x,y+Math.sin(x*.018+f)*am+(o.sl||0)*(x-x0));q.stroke()}
  if(R()<.55){const kx=mix(x0,x1,.25+R()*.5),ky=mix(y0,y1,.35+R()*.3);q.strokeStyle='rgba(50,22,6,.42)';for(let k=1;k<4;k++){q.lineWidth=1.6;q.beginPath();q.ellipse(kx,ky,k*5,k*3,0,0,7);q.stroke()}}}
 for(let i=0;i<w*h/90;i++){q.fillStyle=R()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.08)';q.fillRect(x0+R()*(x1-x0),y0+R()*(y1-y0),2,2)}
 if(o.deco)o.deco(q);
 q.lineWidth=5;q.strokeStyle='rgba(255,250,232,.5)';tr(path);q.stroke();if(o.clip){tr(o.clip);q.stroke()}q.restore();
 const b=mk(),z=b.getContext('2d');z.shadowColor='rgba(40,22,0,.5)';z.shadowBlur=o.sh||9;z.shadowOffsetX=4;z.shadowOffsetY=6;z.drawImage(a,0,0);return{c:b,cx:(x0+x1)/2,cy:(y0+y1)/2,ox:pad-x0,oy:pad-y0}}
// draw a piece in its own place, moved by (dx,dy) and turned about its centre
const dp=(p,dx=0,dy=0,r=0,s=1)=>{g.save();g.translate(p.cx+dx,p.cy+dy);g.rotate(r);g.scale(s,s);g.drawImage(p.c,-p.cx-p.ox,-p.cy-p.oy);g.restore()};
// ---- jointed paper people: every limb is one cut piece turning on a pin
const MAN={},limb=(w1,w2,l,c,o={})=>piece(smooth([[-w1,-8],[0,-13],[w1,-8],[w2,l-2],[0,l+7],[-w2,l-2]],5),c,{sh:5,seed:o.seed||2,...o});
function person(n,{skin,dark,top,topD,leg,legD,hair,beard,tie,long}){const shoe=long?'#2A211C':skin;const sh=(c,sc)=>[limb(13,9,78,c),piece(smooth([[-11,66],[8,66],[32,80],[34,89],[-12,89]],4),sc,{sh:4})];
 MAN[n]={th:[limb(18,13,76,leg),limb(18,13,76,legD)],sh:[sh(long?leg:skin,shoe),sh(long?legD:dark,shoe)],
 to:piece(smooth(long?[[-26,12],[-30,-50],[-26,-108],[0,-120],[25,-106],[30,-50],[25,12]]:[[-40,52],[-28,-20],[-30,-76],[-24,-112],[4,-120],[26,-104],[30,-50],[27,-10],[46,46],[4,56]],5),top,{sh:7,seed:6,deco:long?null:q=>{q.fillStyle='#E0A92C';q.fillRect(-50,-12,110,11)}}),
 ua:[limb(12,10,60,top),limb(12,10,60,topD)],fa:[limb(10,7,62,skin),limb(10,7,62,dark)],
 he:[piece([[-10,-2],[12,-2],[10,-30],[-12,-30]],dark,{sh:3}),piece(smooth([[-24,-24],[-32,-54],[-18,-86],[12,-90],[27,-70],[28,-58],[39,-45],[30,-38],[27,-22],[10,-14],[-10,-14]],5),skin,{sh:5,seed:4}),piece(smooth([[-28,-26],[-40,-56],[-28,-92],[4,-104],[30,-86],[24,-76],[0,-78],[-10,-60],[-12,-34]],5),hair,{sh:4,seed:5}),...(beard?[piece(smooth([[-10,-40],[0,-34],[28,-34],[34,-24],[24,-2],[6,2],[-10,-12]],5),hair,{sh:4,seed:8})]:[])],tie:tie&&piece([[14,-108],[25,-104],[30,-54],[22,-40],[14,-54]],tie,{sh:3})}}
const L1=62,L2=60;
// feet follow the ground line, arms reach for a target
function man(t,o){const M=MAN[o.st||'sis'],s=o.s||1,f=o.flip||1,lean=o.lean||0,ph=o.ph||0,push=lean>.25;const ln=lx=>o.line(o.x+lx*s*f)/s;
 const leg=p=>{const a=o.still?(p===ph?.2:-.2):(push?-.12:0)+(push?.52:.46)*Math.sin(p),k=o.still?.05:(push?.34:.1)+.62*Math.max(0,Math.cos(p));return{a,k,x:78*Math.sin(a)+82*Math.sin(a-k),y:78*Math.cos(a)+88*Math.cos(a-k)}};
 const A=leg(ph),B=leg(ph+Math.PI),hy=Math.min(ln(A.x)-A.y,ln(B.x)-B.y)*s+(o.dy||0);
 const[ja,jb]=jit(t,o.sd||1);g.save();g.translate(o.x+ja*.6,hy+jb*.6);g.scale(s*f,s);
 const dl=(q,i)=>{g.save();g.rotate(-q.a);dp(M.th[i]);g.translate(0,76);g.rotate(q.k);M.sh[i].forEach(p=>dp(p));g.restore()};
 const S=[Math.sin(lean)*104,-Math.cos(lean)*104];const arm=(i,T)=>{let u,v;if(T){let lx=((T[0]-o.x)*f)/s-S[0],ly=(T[1]-hy)/s-S[1];const d=Math.min(Math.hypot(lx,ly),L1+L2-1),q=Math.atan2(ly,lx),n=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));u=q+n;const e=[Math.cos(u)*L1,Math.sin(u)*L1];v=Math.atan2(Math.sin(q)*d-e[1],Math.cos(q)*d-e[0])}else{const w=Math.sin(ph+(i?0:Math.PI))*(o.still?.06:.5);u=Math.PI/2-w;v=u-.28}
  g.save();g.translate(S[0],S[1]);g.rotate(u-Math.PI/2);dp(M.ua[i]);g.translate(0,L1-2);g.rotate(v-u);dp(M.fa[i]);g.restore()};
 const T=o.tgt;arm(1,T&&T[1]);dl(B,1);dl(A,0);g.save();g.rotate(lean);dp(M.to);if(M.tie)dp(M.tie);g.translate(0,-112);g.rotate(-lean*.55+(o.nod||0));M.he.forEach(p=>dp(p));g.fillStyle='#1d1a17';g.beginPath();g.ellipse(16,-55,3.4,4.2,0,0,7);g.fill();if(o.smile){g.strokeStyle='#7b1410';g.lineWidth=4;g.lineCap='round';g.beginPath();g.arc(19,-39,10,.15,1.9);g.stroke()}g.restore();arm(0,T&&T[0]);g.restore();return hy}
let ROCK,MT={},BOOK,SUN,DISC,ICON={};
const rock=(x,y,r,a,t)=>{const[ja,jb]=jit(t,8);g.save();g.translate(x+ja*.6,y+jb*.6);g.rotate(a);dp(ROCK,0,0,0,r/200);g.restore()};
const seg=P=>x=>{for(let i=0;i+1<P.length;i++)if(x<=P[i+1][0]||i+2===P.length)return P[i][1]+(P[i+1][1]-P[i][1])*(x-P[i][0])/(P[i+1][0]-P[i][0])};
// a rock resting on a slope at foot point x, and the person pushing it
function push(t,line,x,r,s,o={}){const e=4,m=(line(x+e)-line(x-e))/(2*e),n=Math.hypot(1,m),cx=x+m*r/n*1,cy=line(x)-r/n*1;const rx=cx-(-0),ang=(o.roll===undefined?x:o.roll)*n/r;rock(rx,cy,r,ang,t);const lean=o.lean||.62,hx=rx-r*.93-(104*Math.sin(lean)+92)*s;man(t,{x:hx,line,s,ph:o.still?.6:x*n/(s*62),lean,tgt:[[rx-r*.93,cy-r*.28],[rx-r*.96,cy+r*.02]],st:o.st,sd:o.sd,smile:o.smile});return[rx,cy,hx]}
// ground lines
const LA=seg([[-600,1790],[1700,1330]]),PM=[[-500,1840],[40,1610],[330,1430],[560,1255],[760,1130],[900,1118],[1300,1500]],LM=seg(PM),LF=seg([[-900,1560],[2000,1560]]),LJ=seg([[-600,1760],[1700,1200]]);
function props(){person('sis',{skin:'#D9A36F',dark:'#B9814F',top:'#D3261B',topD:'#A81C13',leg:'#D9A36F',legD:'#B9814F',hair:'#3A2618',beard:1});
 person('off',{skin:'#E6B78A',dark:'#C08F63',top:'#FFF8E6',topD:'#DDD3BB',leg:'#2F4356',legD:'#223242',hair:'#2B1D14',tie:'#D3261B',long:1});
 person('w2',{skin:'#8A5A3A',dark:'#6E452B',top:'#E98A2B',topD:'#C06E1C',leg:'#4B3A5A',legD:'#3A2C47',hair:'#17110D',long:1});
 person('w3',{skin:'#F0C9A0',dark:'#CB9F75',top:'#5C8F5A',topD:'#477246',leg:'#6B4A32',legD:'#523724',hair:'#8E4A22',long:1});
 const R=rnd(4);ROCK=piece([...Array(15)].map((_,i)=>{const r=184+R()*20,a=i*2*Math.PI/15;return[Math.cos(a)*r,Math.sin(a)*r]}),'#8C8880',{seed:9,sh:14,deco:q=>{const f=(P,c)=>{q.fillStyle=c;q.beginPath();P.forEach(p=>q.lineTo(p[0],p[1]));q.fill()};f([[-200,-60],[-60,-90],[-20,-210],[-220,-210]],'rgba(255,255,255,.2)');f([[-60,-90],[70,-40],[60,-210],[-20,-210]],'rgba(255,255,255,.09)');f([[70,-40],[210,40],[210,210],[20,210],[30,70]],'rgba(0,0,0,.15)');f([[-200,-60],[-60,-90],[30,70],[20,210],[-210,210]],'rgba(0,0,0,.05)');q.strokeStyle='rgba(30,26,22,.35)';q.lineWidth=5;for(const P of[[[-200,-60],[-60,-90],[-20,-210]],[[-60,-90],[70,-40],[200,45]],[[70,-40],[30,70],[20,210]]]){q.beginPath();P.forEach(p=>q.lineTo(p[0],p[1]));q.stroke()}}});
 const gnd=(P,c,sd)=>piece([...P,[1700,2300],[-700,2300]],c,{seed:sd,sh:18});
 MT.a=gnd([[-600,1790],[1700,1330]],'#7A5A34',3);MT.j=gnd([[-600,1760],[1700,1200]],'#7A5A34',3);MT.f=gnd([[-900,1560],[2000,1560]],'#4E7F92',4);
 MT.m=gnd(PM,'#6E5233',5);MT.m2=gnd([[-500,1700],[200,1290],[420,1330],[700,1060],[1000,1240],[1300,1200]],'#A98A58',6);MT.cap=piece([[650,1200],[760,1132],[900,1120],[980,1200],[900,1176],[850,1215],[790,1172],[720,1222]],'#FFF8E6',{seed:7,sh:6});
 SUN=piece(smooth([...Array(18)].map((_,i)=>[Math.cos(i*Math.PI/9)*(150+i%2*6),Math.sin(i*Math.PI/9)*(150+i%3*4)]),4),'#F08A24',{seed:12,sh:14});
 DISC=piece(smooth([...Array(16)].map((_,i)=>[Math.cos(i*Math.PI/8)*(128+i%2*4),Math.sin(i*Math.PI/8)*(128+i%3*3)]),4),'#FFF8E6',{seed:13,sh:9});
 const P=(p,c,o)=>piece(p,c,{sh:5,...o}),ci=(x,y,r)=>smooth([...Array(12)].map((_,i)=>[x+Math.cos(i*Math.PI/6)*r,y+Math.sin(i*Math.PI/6)*r]),4);
 ICON.e1=[P(ci(-46,-52,26),RED),P(ci(46,-52,26),RED),P(ci(0,8,68),RED),P(ci(0,8,52),'#FFF8E6'),P([[-5,8],[-5,-32],[5,-32],[5,8]],'#2b2416'),P([[-4,3],[34,14],[31,24],[-6,14]],'#2b2416')];
 ICON.e2=[P([[-34,-30],[-34,-62],[34,-62],[34,-30],[20,-30],[20,-48],[-20,-48],[-20,-30]],'#4a3019'),P([[-80,-36],[80,-38],[78,62],[-78,64]],'#8A5933',{wood:0}),P([[-80,2],[80,0],[80,14],[-80,16]],'#5E3921'),P([[-14,-6],[14,-6],[14,24],[-14,24]],'#E0A92C')];
 ICON.e3=[P(smooth([[20,-78],[-38,-62],[-70,0],[-38,62],[24,76],[60,50],[4,36],[-18,0],[-4,-46]],6),'#2F4356')];
 BOOK=[piece([[-268,-352],[268,-362],[276,350],[-262,358]],'#E8DFC4',{seed:3,sh:20}),piece([[-282,-360],[250,-366],[258,344],[-276,350]],'#A31E16',{seed:5,sh:8,deco:q=>{q.strokeStyle='#F0C75A';q.lineWidth=6;q.strokeRect(-250,-332,476,648);q.fillStyle='rgba(0,0,0,.18)';q.fillRect(-282,-370,16,730)}})]}
function sheet(t,p,k=0){g.save();g.translate(k,0);dp(p);g.restore()}
// ---- scenes
function s1(t){const o=mv(t,-2,K.b-.45,0,0,-1300,0);if(!o)return;g.save();g.translate(o[0],0);const x=560+t*62;push(t,LA,x,172,1.2,{st:'off'});dp(MT.a);g.restore()}
function s2(t){const o=mv(t,K.b-.3,K.c-.4,1200,0,0,-1700,.6);if(o){put('titian.png',540+o[0],1300+o[1],.98+.02*(t-K.b),-.025,t,5);}}
function s3(t){if(t<K.c-.4||t>K.d+.2)return;const a=1-io((t-K.c+.4)/.6),X=-ix((t-K.d+.4)/.4)*1300,r=88,s=.62;g.save();g.translate(X,a*1100);
 dp(MT.m2);const x0=250,x1=752,tt=K.top+.1,u=cl((t-K.c+.35)/(tt-K.c+.35)),x=mix(x0,x1,u);
 const f=t-K.roll+.05;let hx=null;
 if(f<0){push(t,LM,x,r,s,{})}
 else{const v=Math.min(1,f/.95),bx=mix(x1,-260,v*v*.55+v*.45),hop=Math.sin(Math.PI*cl(f/.42))*190+Math.abs(Math.sin(f*9))*26*(f>.42?1:0);const again=t-K.c3+.1;
  const hp=x1-88*.93-(104*Math.sin(.62)+92)*s;if(again<0)man(t,{x:hp,line:LM,s,still:1,lean:.05,flip:f>.3?-1:1,nod:f>.3?.12:-.2});
  if(f<.98)rock(bx,LM(bx)-r-hop,r,bx/r,t);
  if(again>=0){const c=.62,n=Math.floor(again/c),q=(again%c)/c;const up=q<.68,z=up?mix(120,x1,q/.68):0;if(up)push(t,LM,z,r,s,{});else{const v=(q-.68)/.32,bx=mix(x1,-200,v);rock(bx,LM(bx)-r-Math.sin(Math.PI*cl(v*2))*150,r,bx/r,t);man(t,{x:hp,line:LM,s,still:1,lean:0,flip:-1})}}}
 dp(MT.m);dp(MT.cap);g.restore();
 if(t>K.c3-.05){const n=Math.floor((t-K.c3+.05)/.075);for(let i=0;i<Math.min(n,20);i++){const G=Math.floor(i/5),k=i%5,bx=90+G*165+X,y=905;if(k<4)crayon([[bx+k*24,y-42],[bx+k*24+4,y+40]],10,1);else crayon([[bx-18,y+26],[bx+92,y-26]],10,1)}}}
function icon(t){const E=[['e1',K.e1],['e2',K.e2],['e3',K.e3],['e4',K.e4]];let c=null;for(const e of E)if(t>=e[1]-.08)c=e;return c}
function s4(t){const o=mv(t,K.d-.3,K.f-.4,1300,0,-1300,0,.6);if(!o)return;g.save();g.translate(o[0],0);const x=610+(t-K.d)*26,r=215;const[cx,cy]=push(t,LA,x,r,1.42,{st:'off',lean:.6});dp(MT.a);const c=icon(t);if(c){const s=bk((t-c[1]+.08)/.26)*1.12;g.save();g.translate(cx,cy);g.scale(s,s);dp(DISC);if(c[0]!=='e4')ICON[c[0]].forEach(p=>dp(p));g.restore();if(c[0]==='e4'){const k=(t-K.e4)/.45,A=(a0)=>[...Array(15)].map((_,i)=>[cx+Math.cos(a0+i/14*2.5)*70,cy+Math.sin(a0+i/14*2.5)*70]);for(const a0 of[-.2,Math.PI-.2]){crayon(A(a0),17,k);if(k>=1){const e=a0+2.5,px=cx+Math.cos(e)*70,py=cy+Math.sin(e)*70;const d=e+Math.PI/2;crayon([[px-Math.cos(d-.65)*42,py-Math.sin(d-.65)*42],[px+Math.cos(d)*10,py+Math.sin(d)*10],[px-Math.cos(d+.65)*42,py-Math.sin(d+.65)*42]],15,1)}}}}g.restore()}
function s5(t){const o=mv(t,K.f-.25,K.g-.4,0,1500,0,1500,.6);if(!o)return;const k=io((t-K.all+.35)/.55);const[a,b,q]=jit(t,5);
 g.save();g.translate(540+o[0]+a,mix(1270,1105,k)+o[1]+b);g.rotate(-.05+q);const z=mix(1.05,.66,k);g.scale(z,z);BOOK.forEach(p=>dp(p));g.textAlign='center';g.fillStyle='#FFF3D2';g.font='92px BB';g.fillText('THE MYTH OF',-12,-190);g.font='132px BB';g.fillText('SISYPHUS',-12,-76);g.font='58px BB';g.fillStyle='#F0C75A';g.fillText('ALBERT CAMUS',-12,232);g.fillText('1942',-12,290);dp(ROCK,40,72,0,.34);g.strokeStyle='#F0C75A';g.lineWidth=9;g.beginPath();g.moveTo(-190,178);g.lineTo(170,118);g.stroke();g.restore();
 if(k>0){const y=(1-k)*700+o[1];g.save();g.translate(0,y);const D=(t-K.all)*70;[['off',250],['w2',610],['w3',970]].forEach(([st,x],i)=>push(t,LF,x+D-20,74,.68,{st,sd:i+2}));dp(MT.f);g.restore()}}
function s6(t){if(t<K.g-.35||t>K.i+.25)return;const a=1-io((t-K.g+.35)/.55),X=0,Y=ix((t-K.i+.35)/.4)*0;g.save();g.translate(X,-a*0+a*1100);
 dp(MT.m2);const r=88,s=.66,rx=158;const u=cl((t-K.walk)/(K.any+.25-K.walk)),hx=mix(735,rx+r*.95+118,1-Math.pow(1-u,1.25)),go=u>0&&u<1;
 rock(rx,LM(rx)-r-4,r,rx/r,t);const near=u>=1;man(t,{x:hx,line:LM,s,ph:-hx/(s*62)*1.05,still:!go,lean:near?.18:.04,flip:-1,tgt:near?[[rx+r*.8,LM(rx)-r-50],[rx+r*.86,LM(rx)-r-20]]:null,sd:3});dp(MT.m);dp(MT.cap);g.restore();
 if(t>K.one-.05&&t<K.walk-.02){const P=[];for(let i=0;i<=32;i++)P.push([735+Math.cos(i/32*6.7-1.2)*120,1010+Math.sin(i/32*6.7-1.2)*165]);crayon(P,13,(t-K.one+.05)/.35)}}
function s7(t){if(t<K.i-.4||t>K.j+.2)return;const a=1-io((t-K.i+.4)/.55),X=-ix((t-K.j+.42)/.4)*1300;g.save();g.translate(X,a*1100);const L=LF,x=540,s=1.16,k=bk((t-K.str+.3)/.55),r=140;const y0=1560-r,y1=1560-(166+104+118)*s-r+22;const cy=mix(y0,y1,k),cx=mix(x+250,x,Math.min(1,k));
 if(k>.9){for(let i=0;i<9;i++){const an=-Math.PI*(i/8),q=ox((t-K.str-.1)/.35),c=Math.cos(an),n=Math.sin(an);crayon([[cx+c*180,cy+n*180],[cx+c*(180+66*q),cy+n*(180+(i%2?28:46)*q)]],13,1)}}
 rock(cx,cy,r,(1-k)*1.2,t);man(t,{x,line:L,s,still:1,lean:.32*(1-Math.min(1,k)),tgt:[[cx+82+(1-k)*-206,cy+r*.80-(1-k)*100],[cx-66+(1-k)*-30,cy+r*.86-(1-k)*70]],sd:4,nod:-.22*k});dp(MT.f);g.restore()}
function s8(t){if(t<K.j-.4)return;const o=mv(t,K.j-.35,DUR+9,1300,0,0,0,.6);dp(SUN,820,mix(1900,1060,ox((t-K.j+.1)/1.2)));g.save();g.translate(o?o[0]:0,0);push(t,LJ,470+(t-K.j)*52,150,1.05,{smile:1});dp(MT.j);g.restore()}
// captions
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s-.06:DUR+9);CH[0].s=-9;
CH.forEach(q=>{let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,'').toUpperCase(),t,a}}));let sz=q.id==='c3'?320:q.id[0]==='e'?330:196;const f=()=>{g.font=sz+'px BB';return Math.max(...q.w.map(l=>g.measureText(l.map(x=>x.s).join(' ')).width))};q.fit=()=>{while(f()>880)sz-=2;q.sz=sz;q.fit=null}});
function cap(t){const q=CH.find(x=>t>=x.s-.04&&t<x.e-.04);if(!q)return;if(q.fit)q.fit();g.font=q.sz+'px BB';g.textBaseline='alphabetic';g.textAlign='left';const cold=bgAt(t)==='blu',lh=q.sz*.93,y0=545-(q.w.length-1)*lh/2+q.sz*.35,sp=g.measureText(' ').width;
 q.w.forEach((l,i)=>{const tw=l.reduce((n,x)=>n+g.measureText(x.s).width,0)+sp*(l.length-1);let x=(W-tw)/2;l.forEach(o=>{const ww=g.measureText(o.s).width,k=q===CH[0]?1:cl((t-o.t+.04)/.16);if(k>0){g.save();g.globalAlpha=k;g.translate(0,(1-ox(k))*22);if(o.a){g.shadowColor=cold?'rgba(10,40,60,.5)':'rgba(80,55,0,.6)';g.shadowBlur=8;g.shadowOffsetX=4;g.shadowOffsetY=5}g.fillStyle=o.a?'#fff':cold?'#14303D':INK;g.fillText(o.s,x,y0+i*lh);g.restore()}x+=ww+sp})});
 const e=T.j.e+.3,k=ox((t-e)/.5);if(k>0){g.save();g.globalAlpha=k;g.textAlign='center';g.fillStyle=INK;g.font='44px NS';g.fillText('The Myth of Sisyphus',540,790);g.font='31px NS';g.fillText('Albert Camus, 1942',540,840);g.fillStyle='#fff';g.font='23px NS';g.fillText('Music: “Evening” by Kevin MacLeod (incompetech.com), CC BY 4.0',540,1700);g.restore()}}
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.textBaseline='alphabetic';bg(t);[s1,s2,s3,s4,s5,s6,s7,s8].forEach(f=>f(t));cap(t)};
window.ready=(async()=>{await Promise.all(N.map(n=>new Promise((r,j)=>{const m=new Image();m.onload=()=>{I[n]=m;r()};m.onerror=()=>j(new Error(n));m.src='../as/'+n})));await document.fonts.load('90px BB','AG');await document.fonts.load('40px NS','Ag');props();K.wipes=WIPES;return JSON.stringify(K)})();
