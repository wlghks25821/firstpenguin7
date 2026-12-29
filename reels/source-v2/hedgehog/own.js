const N=['parch.jpg','black.jpg','embr.png','pL.png','pB.png','schop.png','f0.png','f2.png','f7.png','f9.png'],SIZE={a1:114,a2:128,b:118,c:112,d1:112,d2:112,e1:120,e2:120,e3:116,f:112,g:128,h:114};
const K={hurt:w('a1','hurt'),most:w('a1','most'),a2:T.a2.s,str:w('a2','stranger'),b:T.b.s,reach:w('b','reach'),c:T.c.s,porc:w('c','porcupines'),d1:T.d1.s,fr:w('d1','freeze'),d2:T.d2.s,bl:w('d2','bleed'),e1:T.e1.s,e2:T.e2.s,e3:T.e3.s,back:w('e3','back'),f:T.f.s,dis:w('f','distance'),g:T.g.s,close:w('g','close'),not:w('g','gone')-.12,h:T.h.s};
const CRED=[T.f.s,T.g.s-.1,'Schopenhauer, Parerga und Paralipomena, 1851'];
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
SC=[
 {s:-1,bg:'parch',z:[1,1],fn:t=>{const[x,y,s]=kiss(t,0);const k=t<K.hurt-.05?.10+.16*cl(t/(K.hurt-.05)):mix(.26,1,ox((t-K.hurt+.05)/.22));couple(t,x,y,s,k,0,{nf:t<K.hurt-.05});shock(540,800,300,620,(t-K.hurt+.03)/.5,RED,t,26,9)}},
 {s:K.str-.13,bg:'black',tear:[540,700],z:[1.04,1.12],fn:t=>couple(t,540,800,1.06,1,0,{blood:K.str-.05})},
 {s:K.b-.1,bg:'black',z:[1.95,2.3],f:[560,640],fn:t=>{couple(t,540,800,1.06,1,0,{blood:K.str-.05});const q=g.createLinearGradient(0,860,0,1000);q.addColorStop(0,'rgba(20,18,19,0)');q.addColorStop(1,'rgba(20,18,19,.96)');g.fillStyle=q;g.fillRect(-300,860,1700,1300)}},
 {s:K.c-.12,bg:'parch',tear:[540,900],fn:t=>{const u=t-K.c,q=io((t-K.porc+.25)/.35);put('schop.png',mix(540,300,q),mix(735,720,q)+(1-bk((u+.12)/.35))*500,mix(.84,.7,q),-.02,t,5);if(q>0){put('pL.png',800+(1-q)*700,1020,.66,0,t,3)}}},
 {s:K.d1-.1,bg:'black',z:[1,1.14],f:[540,880],fn:t=>{put('pL.png',540+Math.sin(t*75)*3,PY+20,.74,0,t,3);snow(t)}},
 {s:K.d2-.1,bg:'parch',tear:[540,880],fn:t=>{const h=K.bl,d=t<h?mix(1500,NEAR,ix((t-K.d2+.15)/(h-K.d2+.12))):NEAR+22*Math.sin((t-h)*30)*Math.exp(-(t-h)*7);porcs(t,d,SCL,{v:t<h});if(t>h){shock(540,830,190,560,(t-h)/.65,RED,t,26,12);for(let i=0;i<9;i++){const u=cl((t-h-i*.02)/.35),a=-Math.PI*(i+.5)/9;g.fillStyle=RED;g.beginPath();g.arc(540+Math.cos(a)*(120+i%3*70)*ox(u),800+Math.sin(a)*(150+i%2*90)*ox(u)+160*u*u,(9+i%3*5)*Math.min(1,u*4),0,7);g.fill()}}}},
 {s:K.e1-.08,bg:'parch',z:[1.05,1],fn:t=>porcs(t,mix(NEAR,1750,io((t-K.e1)/.8)),SCL,{v:1})},
 {s:K.e2-.08,bg:'black',fn:t=>{porcs(t,1010,.6,{cold:1});snow(t,34)}},
 {s:K.e3-.08,bg:'parch',z:[1,1.08],fn:t=>porcs(t,mix(1700,640,io((t-K.e3)/.75)),SCL,{v:t<K.back+.25})},
 {s:K.f-.1,bg:'parch',z:[1.04,1],fn:t=>{const k=io((t-K.f)/.8);porcs(t,mix(640,790,k)+(1-k)*30*Math.sin(t*9),.72);const u=(t-K.dis+.1)/.35,y=1075,l=540-160,r=540+160;if(u>0){line([[l,y-34],[l,y+34]],11,RED,1);line([[r,y-34],[r,y+34]],11,RED,1);line([...Array(20)].map((_,i)=>[mix(l,r,i/19),y+Math.sin(i*.9)*4]),11,RED,u)}}},
 {s:K.g-.08,bg:'parch',z:[1.5,1.62],f:[540,840],fn:t=>{porcs(t,NEAR-30,SCL);shock(540,830,170,420,(t-K.close+.05)/.6,RED,t,20,9)}},
 {s:K.not-.02,bg:'black',fn:t=>{put('pL.png',860,PY+40,.4,0,t,3);snow(t,20);line([[140,PY+130],[640,PY+130]],7,CREAM,(t-K.not)/.4)}},
 {s:K.h-.16,bg:'parch',tear:[540,800],z:[1,1],fn:t=>{const u=cl((t-K.h+.16)/(DUR-K.h+.16)),e=io(u);couple(t,540,790,mix(.72,1,e),.10*e,0,{nf:1})}}];
HITS=[[K.hurt-.03,30],[K.str-.1,20],[K.d2+.02,9],[K.bl,34],[K.close-.03,12]];
