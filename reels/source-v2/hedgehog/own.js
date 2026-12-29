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
