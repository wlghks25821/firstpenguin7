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
