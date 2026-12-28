const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d'),T=window.TL,DUR=T.end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ox=t=>1-Math.pow(1-cl(t),4),ix=t=>Math.pow(cl(t),3),bk=t=>{t=cl(t);return 1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2)};
const w=(id,q)=>{for(const l of T[id].ch.flat())for(const x of l)if(x[0].toLowerCase().includes(q))return x[1];throw id+q};
const K={same:w('a','same'),ten:w('a','ten'),b:T.b.s,two:w('b','two'),plu:w('b','plutarch'),ship:w('b','ship'),c:T.c.s,hero:w('c','theseus'),ath:w('c','athens'),d:T.d.s,cen:w('d','centuries'),rot:w('d','rotted'),they:w('d','they'),e1:T.e1.s,e2:T.e2.s,e3:T.e3.s,e3e:T.e3.e,f:T.f.s,fs:w('f','same'),g1:T.g1.s,hob:w('g1','thomas'),g2:T.g2.s,old:w('g2','old'),built:w('g2','built'),g3:T.g3.s,real:w('g3','real'),h1:T.h1.s,you:w('h1','yourself'),cells:w('h2','cells'),bel:w('h2','beliefs'),fri:w('h2','friends'),i1:T.i1.s,planks:w('i1','planks'),i2:T.i2.s,voy:w('i2','voyage')};
const INK='#3B3308',RED='#D3261B',N=['yel.jpg','blu.jpg','plut.png','hob.png'],I={};
// collage pieces sit on "twos": tiny re-placement jitter 8x a second, like stop motion
const jit=(t,s)=>{const k=Math.floor(t*8)*7.13+s*3.7;return[Math.sin(k*12.9)*1.3,Math.sin(k*7.7)*1.3,Math.sin(k*5.1)*.0035]};
function put(n,x,y,s,r,t,seed=1,flip=1){const m=I[n],[a,b,q]=jit(t,seed);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s*flip,s);g.drawImage(m,-m.width/2,-m.height/2);g.restore()}
const mv=(t,i,o,dx,dy,ex=dx,ey=dy,di=.55,dO=.42)=>{if(t<i||t>o+dO)return null;const a=1-bk((t-i)/di),b=ix((t-o)/dO);return[dx*a+ex*b,dy*a+ey*b,a]};
function crayon(pts,wd,k=1,col=RED){const n=pts.length*cl(k);g.save();g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const[o,a,lw]of[[0,.95,wd],[2.5,.45,wd*.6]]){g.globalAlpha=a;g.lineWidth=lw;g.beginPath();for(let i=0;i<n;i++)g.lineTo(pts[i][0]+o*Math.sin(i*3.1),pts[i][1]+o*Math.cos(i*2.3));g.stroke()}g.restore()}
const BG=[[-9,'yel',0,0],[K.b-.35,'yel',1,0],[K.c-.3,'blu',0,-1],[K.d-.25,'yel',1,0],[K.g1-.3,'blu',-1,0],[K.g2-.3,'yel',0,1],[K.h1-.35,'blu',0,-1],[K.i2-.35,'yel',1,0]];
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
const OLD=['#7A4B2A','#8A5933','#6B4127','#93633C'],NEW=['#EFCB8E','#F6DCAB','#E8BC78','#F3D29A'];
const HB=430,top_=x=>-20-112*Math.pow(Math.abs(x/HB),2.5),bot_=x=>165-297*Math.pow(Math.abs(x/HB),3.3);
const SHIP={planks:[],mast:[],sail:[],stern:[],prow:[],oar:[],rail:[]},HEAD=[];
const FACE=smooth([[-20,-385],[150,-340],[222,-235],[226,-150],[232,-95],[306,22],[290,48],[240,58],[262,96],[236,118],[256,146],[228,176],[236,232],[196,284],[96,286],[74,330],[92,440],[-226,440],[-214,300],[-292,130],[-322,-80],[-240,-290]],8);
function build(){const R=rnd(5),row=5;for(let r=0;r<row;r++){const n=4-(r===4?1:0),x=[-HB];for(let k=1;k<n+(r%2);k++)x.push(-HB+2*HB*(k-(r%2?.5:0))/n+(R()-.5)*24);x.push(HB);
  for(let k=0;k+1<x.length;k++){const P=[],a=r/row,b=(r+1)/row,m=14,at=(u,v)=>[u,mix(top_(u),bot_(u),v)];for(let i=0;i<=m;i++)P.push(at(mix(x[k],x[k+1],i/m),a));for(let i=m;i>=0;i--)P.push(at(mix(x[k],x[k+1],i/m),b+.012));
   SHIP.planks.push([OLD,NEW].map((C,j)=>piece(P,C[Math.floor(R()*4)],{wood:1,seed:r*9+k+j*50+1})))}}
 const pair=(P,a,b,o={})=>[a,b].map((c,j)=>piece(P,c,{...o,seed:(o.seed||3)+j*31}));
 SHIP.mast=pair([[-9,-470],[9,-470],[12,0],[-12,0]],'#5E3921','#DDB06C',{wood:1});
 const S=[[-215,-430],[215,-430]];for(let i=1;i<=10;i++)S.push([215+38*Math.sin(Math.PI*i/10),-430+i*30]);for(let i=0;i<=12;i++)S.push([215-430*i/12,-130+26*Math.sin(Math.PI*i/12)]);for(let i=9;i>0;i--)S.push([-215+38*Math.sin(Math.PI*i/10),-430+i*30]);
 const band=(c1,c2)=>q=>{q.fillStyle=c1;for(const y of[-392,-190]){q.beginPath();q.moveTo(-260,y);q.lineTo(270,y);q.lineTo(270,y+24);q.lineTo(-260,y+24);q.fill()}q.strokeStyle=c1;q.lineWidth=15;q.beginPath();q.arc(25,-268,50,0,7);q.stroke();q.fillStyle=c1;q.beginPath();q.arc(25,-268,20,0,7);q.fill();if(c2){q.fillStyle='rgba(90,60,25,.25)';for(const[x,y,r]of[[-130,-300,34],[150,-220,26],[120,-360,20]]){q.beginPath();q.arc(x,y,r,0,7);q.fill()}}};
 SHIP.sail=[piece(S,'#D9BE8D',{seed:8,deco:band('#8E3424',1)}),piece(S,'#FFF8E6',{seed:9,deco:band('#D3261B',0)})];
 const st=smooth([[-440,-120],[-470,-210],[-450,-300],[-380,-330],[-330,-290],[-360,-270],[-400,-280],[-418,-215],[-385,-120]],6);SHIP.stern=pair(st,'#7A4B2A','#EFCB8E',{wood:1});
 const pr=smooth([[375,-110],[410,-190],[440,-265],[472,-255],[462,-180],[448,-110],[420,-88]],6);SHIP.prow=pair(pr,'#6B4127','#E8BC78',{wood:1});
 for(let i=0;i<7;i++){const x=-225+i*72;SHIP.oar.push(pair([[x-5,55],[x+6,55],[x-32,215],[x-28,282],[x-56,284],[x-58,212],[x-43,206]],'#4F301C','#D9A860',{seed:20+i,sh:6}))}
 let id=0;for(let r=0;r<9;r++){const y0=-392+r*93,y1=y0+95,n=r%2?3:2,xs=[-340];for(let k=1;k<n;k++)xs.push(-340+680*k/n+(R()-.5)*90);xs.push(330);for(let k=0;k<n;k++){const P=[[xs[k],y0],[xs[k+1]+1,y0+3],[xs[k+1]+1,y1+3],[xs[k],y1]];const inside=FACE.some(p=>p[0]>=xs[k]&&p[0]<=xs[k+1]&&p[1]>=y0&&p[1]<=y1);if(!inside&&(r===0))continue;HEAD.push([OLD,NEW].map((C,j)=>piece(P,C[Math.floor(R()*4)],{wood:1,seed:90+id+j*60,clip:FACE})));id++}}
}
// replacement times: every part of the ship, then every plank of the face
const PARTS=()=>[...SHIP.mast.length?[['mast',SHIP.mast],['sail',SHIP.sail],['stern',SHIP.stern],['prow',SHIP.prow]]:[],...SHIP.planks.map((p,i)=>['p'+i,p]),...SHIP.oar.map((p,i)=>['o'+i,p])];
const A='p6',B='p11';let ORDER=[],SWAP={};
function plan(){const q=PARTS().map(p=>p[0]).filter(n=>n!==A&&n!==B),R=rnd(11);q.sort(()=>R()-.5);q.sort((a,b)=>(a==='sail')-(b==='sail'));const a=K.e3-.05,b=K.e3e-.15;q.forEach((n,i)=>SWAP[n]=mix(a,b,i/(q.length-1)));SWAP[A]=[K.they-.1,K.e1-.1];SWAP[B]=K.e2;window.KEYS.swaps=[K.e1,K.e2+.12,...q.map(n=>SWAP[n]+.12)]}
// a part mid-swap: the old one drops away, the new one lands
function swap(p,t,ti,sd){const[a,b]=Array.isArray(ti)?ti:[ti,ti+.1],u=(t-a)/.55,v=(t-b)/.34;if(u<=0)dp(p[0]);else if(u<1)dp(p[0],(sd%2?-1:1)*160*u,1000*u*u,(sd%2?-1:1)*1.3*u);if(v>0)dp(p[1],0,(1-bk(v))*-300,(1-ox(v))*.25)}
function ship(t,x,y,s,mode,o={}){const rock=o.rock===undefined?.018:o.rock;g.save();const[ja,jb,jr]=jit(t,o.seed||1);g.translate(x+ja,y+jb+Math.sin(t*2.1)*rock*330);g.rotate(Math.sin(t*1.7+.6)*rock+jr+(o.r||0));g.scale(s*(o.flip||1),s);
 PARTS().forEach(([n,p],i)=>{const row=n[0]==='o'?1:0;g.save();if(row&&o.row){const k=Math.sin(t*3.4);g.translate(k*22,Math.cos(t*3.4)*7)}if(mode==='old')dp(p[0]);else if(mode==='new')dp(p[1]);else if(mode==='swap')swap(p,t,SWAP[n],i);else mode(n,p,i);g.restore();
  if(n==='p'+(SHIP.planks.length-1)&&(o.eye??1)){g.fillStyle='#FFF8E6';g.beginPath();g.ellipse(338,-62,30,17,-.32,0,7);g.fill();g.fillStyle='#1d1a17';g.beginPath();g.arc(342,-63,11,0,7);g.fill()}});g.restore()}
const WAVE={};function waves(t,y,a=1,cold=0,n=3){for(let i=0;i<n;i++){const k=i+(cold?10:0);if(!WAVE[k]){const P=[],L=120+i*16;for(let x=-200;x<=1300;x+=6)P.push([x,-26*Math.abs(Math.sin(x*Math.PI/L))]);P.push([1300,900],[-200,900]);WAVE[k]=piece(P,(cold?['#6FA3BC','#4E879F','#356C85']:['#8FC1D6','#5F9DB9','#3E7C99'])[i],{seed:60+i,sh:16})}
 dp(WAVE[k],Math.sin(t*(.9-i*.17)+i*2)*46,y+i*74+(1-a)*1100+Math.sin(t*1.6+i)*7)}}
let TEM,SUN,TAG={},HERO;
function props(){const C='#FFF6E0';TEM=[];const r=(x,y,w,h,c=C,s=5)=>TEM.push(piece([[x,y],[x+w,y+2],[x+w,y+h],[x,y+h]],c,{seed:s}));TEM.push(piece([[-320,60],[-230,-14],[250,-14],[420,60],[460,520],[-360,520]],'#C9964F',{seed:4,sh:18}));r(-215,-40,430,28,'#EBDCB8');r(-200,-66,400,28,'#F6EACB');for(let i=0;i<6;i++)r(-180+i*66,-262,32,198,i%2?C:'#F8ECCF',10+i);r(-204,-292,408,32,'#EBDCB8');TEM.push(piece([[-222,-290],[0,-392],[222,-290]],C,{seed:6}));TEM.push(piece([[-130,-304],[0,-364],[130,-304]],'#D3261B',{seed:7}));
 SUN=piece(smooth([...Array(18)].map((_,i)=>[Math.cos(i*Math.PI/9)*(118+i%2*5),Math.sin(i*Math.PI/9)*(118+i%3*3)]),4),'#F08A24',{seed:12,sh:14});
 HERO=[piece(smooth([[-44,0],[-30,-86],[0,-108],[34,-84],[46,0]],5),'#D3261B',{seed:2}),piece(smooth([[-26,-90],[-30,-140],[0,-166],[30,-140],[30,-112],[14,-112],[16,-84],[-8,-82]],5),'#E0A92C',{seed:3}),piece(smooth([[-46,-120],[-40,-178],[4,-200],[40,-172],[26,-166],[0,-176],[-26,-156],[-30,-116]],5),'#8E1A12',{seed:4})]}
function tag(txt,x,y,r,t,k,sz=56,col='#F6EFD9'){if(k<=0)return;g.font=sz+'px BB';const wd=g.measureText(txt).width+46,key=txt+sz;TAG[key]=TAG[key]||piece([[-wd/2,-sz*.62],[wd/2,-sz*.66],[wd/2-5,sz*.6],[-wd/2+3,sz*.64]],col,{seed:7});const s=bk(cl(k)),[a,b,q]=jit(t,3);g.save();g.translate(x+a,y+b);g.rotate(r+q);g.scale(s,s);dp(TAG[key]);g.fillStyle='#2b2416';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,3);g.restore();g.textBaseline='alphabetic'}
function head(t,x,y,s,fn,flip=1,sd=1,eye=1){const[a,b,q]=jit(t,sd);g.save();g.translate(x+a,y+b);g.rotate(q);g.scale(s*flip,s);HEAD.forEach((p,i)=>fn(p,i));if(eye){g.fillStyle='#1d1a17';g.beginPath();g.ellipse(150,-88,24,13,.1,0,7);g.fill()}g.restore()}
function ques(x,y,s,k,col=RED,wd=20){const P=[];for(let i=0;i<=16;i++){const a=-Math.PI*.95+i/16*Math.PI*1.45;P.push([x+Math.cos(a)*s*.42,y-s*.42+Math.sin(a)*s*.42])}P.push([x+s*.02,y+s*.12],[x,y+s*.36]);crayon(P,wd,k,col);if(k>=1)crayon([[x-2,y+s*.62],[x+3,y+s*.63]],wd*1.5,1,col)}
const circ=(x,y,a,b)=>[...Array(33)].map((_,i)=>[x+Math.cos(i/32*6.7-1.2)*a*(1+i*.002),y+Math.sin(i/32*6.7-1.2)*b*(1+i*.002)]);
// ---- scenes
function s1(t){if(t>K.b+.2)return;const o=mv(t,-2,K.b-.45,0,0,-1300,0);if(!o)return;const z=1+.03*t;head(t,275+o[0]-12*Math.sin(t*.9),1250,.68*z,p=>dp(p[0]),1,1);head(t,805+o[0]+12*Math.sin(t*.9),1250,.68*z,p=>dp(p[1]),-1,2);
 tag('Now',805+o[0],1590,.04,t,1,72);tag('10 years ago',275+o[0],1590,-.04,t,(t-K.ten+.05)/.35,72);if(t>K.same-.1){ques(540+o[0],985,150,(t-K.same+.1)/.4)}}
function s2(t){if(t<K.b-.4||t>K.c+.3)return;const o=mv(t,K.plu-.55,K.c-.35,0,1400,0,1400,.6);const y=mv(t,K.b-.2,K.plu-.5,0,900,-1200,0,.5);
 if(y){g.save();g.translate(540+y[0],1290+y[1]);const s=1+.03*(t-K.b);g.scale(s,s);g.fillStyle='#fff';g.textAlign='center';g.font='430px BB';g.shadowColor='rgba(60,45,0,.28)';g.shadowBlur=10;g.shadowOffsetX=7;g.shadowOffsetY=9;g.fillText('100 AD',0,130);g.restore()}
 const k=io((t-K.ship+.35)/.55);if(o)put('plut.png',540-k*175+o[0],1290+o[1],mix(1,.86,k),.012*Math.sin(t*1.5),t,5);
 const p=mv(t,K.ship-.2,K.c-.3,900,0,1200,0,.55);if(p)ship(t,800+p[0],1400,.46,'old',{seed:4})}
function s3(t){if(t<K.c-.4||t>K.d+.25)return;const a=io((t-K.c+.4)/.6),out=ix((t-K.d+.25)/.35),X=-out*1200,p=io((t-K.c+.25)/(K.ath-K.c+.3));
 const q=mv(t,K.ath-.75,K.d+9,700,0,0,0,.8);if(q){g.save();g.translate(840+q[0]+X,1390);g.scale(.86,.86);TEM.forEach(p=>dp(p));g.restore()}
 g.save();g.translate(X,0);g.save();const sx=mix(-420,370,p),bob=Math.sin(t*2.1)*6;if(t>K.hero-.35){const k=bk((t-K.hero+.35)/.4);g.save();g.translate(sx+216,1262+bob+(1-k)*130);g.scale(.98,.98);HERO.forEach(h=>dp(h));g.restore()}ship(t,sx,1345,.68,'old',{row:1,seed:4});g.restore();waves(t,1490,a,1);g.restore()}
const SY=1345;
function s4(t){if(t<K.d-.35||t>K.g1+.2)return;const o=mv(t,K.d-.2,K.g1-.35,1200,0,0,-1700,.6);if(!o)return;const X=540+o[0],Y=SY+o[1];
 if(t<K.rot+.2)for(let i=0;i<3;i++){const u=(t-K.d-.35-i*.62)/.95;if(u>0&&u<1)dp(SUN,X-620+1240*u,1330-560*Math.sin(Math.PI*u)+60)}
 g.save();g.translate(0,0);ship(t,X,Y,1.02,'swap',{rock:.004,seed:4});g.restore();
 const at=(n)=>{const p=SHIP.planks[+n.slice(1)][0];return[X+p.cx*1.02,Y+p.cy*1.02]};
 if(t>K.rot-.1&&t<K.they-.06){const[x,y]=at(A),k=(t-K.rot+.1)/.18;crayon([[x-52,y-34],[x+52,y+34]],16,k);crayon([[x+52,y-34],[x-52,y+34]],16,k-1)}
 if(t>K.e1+.2&&t<K.e2-.05){const[x,y]=at(A);crayon(circ(x,y,150,52),11,(t-K.e1-.2)/.3)}
 if(t>K.e2+.42&&t<K.e3-.05){const[x,y]=at(B);crayon(circ(x,y,140,52),11,(t-K.e2-.42)/.25)}
 if(t>K.fs-.1){ques(200+o[0],1010+o[1],170,(t-K.fs+.1)/.4);ques(890+o[0],1010+o[1],170,(t-K.fs-.1)/.4)}}
function s5(t){const o=mv(t,K.hob-.35,K.g2-.35,1200,0,0,1500,.6);if(o)put('hob.png',540+o[0],1375+o[1],.92+.012*(t-K.g1),.012*Math.sin(t*1.5),t,5)}
const PILE=(i)=>{const R=rnd(i+3);R();return[(R()-.5)*640,(R()-.5)*170,(R()-.5)*1.1]};
function s6(t){if(t<K.g2-.35||t>K.h1+.2)return;const out=ix((t-K.h1+.4)/.4),X=540,s=.56,o=mv(t,K.g2-.15,99,0,-1300,0,0,.6);const L=-out*1200;
 if(o)ship(t,X+L,1085+o[1],s,'new',{rock:.008,seed:4});
 const Y=1500;ship(t,X-L,Y,s,(n,p,i)=>{const[a,b,r]=PILE(i),d=(t-K.g2-.1-i*.028)/.45;if(d<=0)return;const f=io((t-K.built+.1-i*.021)/.5);const fall=(1-Math.min(1,ox(d)))*-900,big=n==='sail'?.55:1;const c=p[0];dp(c,(a-c.cx)*(1-f),(b+60-c.cy)*(1-f)+fall,r*(1-f),mix(big,1,f))},{rock:t>K.built+1.3?.008:0,seed:6,eye:t>K.built+1.05});
 if(t>K.built+1.0){tag('New planks',X-345+L,1010,-.07,t,(t-K.built-1.0)/.3,50);tag('Old planks',X-345-L,1425,-.07,t,(t-K.built-1.15)/.3,50)}
 if(t>K.real-.12&&out<.02){ques(930,1010,130,(t-K.real+.12)/.35);ques(930,1425,130,(t-K.real-.05)/.35)}}
const HG=i=>i%3,HT=()=>[K.cells,K.bel,K.fri];
function s7(t){if(t<K.h1-.4||t>K.i2+.2)return;const o=mv(t,K.h1-.41,99,0,1500,0,0,.65);const hy=1270+o[1],s=.98;
 head(t,540,hy,s,(p,i)=>{const a=t-K.planks+.12-(i%5)*.03;const R=rnd(i+40);R();if(a>0){const u=a/.9,an=Math.atan2(p[0].cy-20,p[0].cx)+(R()-.5)*.6;dp(p[1],Math.cos(an)*1500*u*u+Math.cos(an)*160*u,Math.sin(an)*(Math.sin(an)<0?.35:1)*(1500*u*u+160*u),(R()-.5)*5*u)}else swap(p,t,HT()[HG(i)]-.08+Math.floor(i/3)*.055,i)},1,3,t<K.planks-.12);
}
function s8(t){if(t<K.i2-.35)return;const a=io((t-K.i2+.35)/.6),p=(t-K.i2+.2)/(DUR-K.i2+.2),e=1-Math.pow(1-cl(p),1.7);
 dp(SUN,800,mix(1700,1085,ox((t-K.i2+.2)/1.1)));g.save();g.translate(800,mix(1700,1085,ox((t-K.i2+.2)/1.1)));g.restore();
 const x=mix(-380,590,e);const P=[];waves(t,1440,a,0,1);ship(t,x,1345,.72,'new',{row:1,seed:4,rock:.026});g.save();dp(WAVE[1],Math.sin(t*.73+2)*46,1440+74+(1-a)*1100);dp(WAVE[2],Math.sin(t*.56+4)*46,1440+148+(1-a)*1100);g.restore();
 if(t>K.voy)for(let i=0;i<9;i++){const x1=x-330-i*62,k=(t-K.voy-i*.05)/.2;if(x1>-60)crayon([[x1,1545+Math.sin(i*.9)*16],[x1-34,1545+Math.sin(i*.9+.5)*16]],10,k,'#FFF6E0')}}
// captions
const CH=[];Object.keys(T).filter(k=>T[k].ch).forEach(k=>T[k].ch.forEach(l=>CH.push({s:l[0][0][1],l,id:k})));CH.forEach((x,i)=>x.e=i+1<CH.length?CH[i+1].s-.06:DUR+9);CH[0].s=-9;
CH.forEach(q=>{let on=0;q.w=q.l.map(l=>l.map(([s,t])=>{const n=(s.match(/\*/g)||[]).length,a=on||n>0;if(n===1)on=!on;return{s:s.replace(/\*/g,'').toUpperCase(),t,a}}));let sz=q.id==='e1'?300:q.id==='e2'?250:196;const f=()=>{g.font=sz+'px BB';return Math.max(...q.w.map(l=>g.measureText(l.map(x=>x.s).join(' ')).width))};q.fit=()=>{while(f()>880)sz-=2;q.sz=sz;q.fit=null}});
function cap(t){const q=CH.find(x=>t>=x.s-.04&&t<x.e-.04);if(!q)return;if(q.fit)q.fit();g.font=q.sz+'px BB';g.textBaseline='alphabetic';g.textAlign='left';const cold=bgAt(t)==='blu',lh=q.sz*.93,y0=545-(q.w.length-1)*lh/2+q.sz*.35,sp=g.measureText(' ').width;
 q.w.forEach((l,i)=>{const tw=l.reduce((n,x)=>n+g.measureText(x.s).width,0)+sp*(l.length-1);let x=(W-tw)/2;l.forEach(o=>{const ww=g.measureText(o.s).width,k=q===CH[0]?1:cl((t-o.t+.04)/.16);if(k>0){g.save();g.globalAlpha=k;g.translate(0,(1-ox(k))*22);if(o.a){g.shadowColor=cold?'rgba(10,40,60,.5)':'rgba(80,55,0,.6)';g.shadowBlur=8;g.shadowOffsetX=4;g.shadowOffsetY=5}g.fillStyle=o.a?'#fff':cold?'#14303D':INK;g.fillText(o.s,x,y0+i*lh);g.restore()}x+=ww+sp})});
 const e=T.i2.e+.3,k=ox((t-e)/.5);if(k>0){g.save();g.globalAlpha=k;g.textAlign='center';g.fillStyle=INK;g.font='44px NS';g.fillText('The Ship of Theseus',540,790);g.font='31px NS';g.fillText('Plutarch, Life of Theseus · Thomas Hobbes, De Corpore',540,840);g.fillStyle='#fff';g.font='23px NS';g.fillText('Music: “Simple Duet” by Kevin MacLeod (incompetech.com), CC BY 4.0',540,1700);g.restore()}}
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.textBaseline='alphabetic';bg(t);s1(t);s2(t);s3(t);s4(t);s5(t);s6(t);s7(t);s8(t);cap(t)};
window.ready=(async()=>{await Promise.all(N.map(n=>new Promise((r,j)=>{const m=new Image();m.onload=()=>{I[n]=m;r()};m.onerror=()=>j(new Error(n));m.src='../as/'+n})));await document.fonts.load('90px BB','AG');await document.fonts.load('40px NS','Ag');build();props();waves(0,9000);waves(0,9000,1,1);window.KEYS=K;plan();K.heads=HEAD.map((_,i)=>HT()[HG(i)]+Math.floor(i/3)*.055);K.wipes=WIPES;return JSON.stringify(K)})();
