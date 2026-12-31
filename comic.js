// The comic pass. Camera, impact frames, light, speed lines, lettering,
// panels and the shots that only exist in the fast edit.
let mono=null,alarm=false,bolt=0,pulse=0;
const MIDS=['#2d6a86','#c22a17','#7d8a35','#4a5578','#a8652c'];
const TONES=[
 {paper:'#58dcff',ray:'#dff9ff',deep:'#0b5f86',lit:'#f4fdff',mid:MIDS,glow:'#27c8ff',text:'#eafbff'},
 {paper:'#ffb52e',ray:'#fff0bd',deep:'#b0500c',lit:'#fffaf0',mid:MIDS,glow:'#ff9a1f',text:'#ffe14a'},
 {paper:'#ff5a36',ray:'#ffd1a8',deep:'#8e1510',lit:'#fff6ec',mid:MIDS,glow:'#ff5320',text:'#ffe14a'},
 {paper:'#e9f7fb',ray:'#7fe0fb',deep:'#8fc6da',lit:'#ffffff',mid:MIDS,glow:'#7fe4ff',text:'#ffffff'}
];
// Where the energy of each cut sits, in stage coordinates.
const FOCUS={dive:[960,560],land:[1050,900],floor:[540,900],block:[764,236],hit:[950,474],'splash-page':[1190,470],glare:[935,480],stare:[935,480],'charge-hood':[960,430],'charge-olive':[960,430]};
function offscreen(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
// Ink dots that swell toward the corners, printed over a soft vignette.
const screentone=offscreen(W,H,(c,w,h)=>{
 const v=c.createRadialGradient(w/2,h*.48,285,w/2,h*.49,1180);v.addColorStop(0,'#00050a00');v.addColorStop(.68,'#00071336');v.addColorStop(1,'#00020ac9');
 c.fillStyle=v;c.fillRect(0,0,w,h);c.fillStyle='#01050cb0';c.beginPath();
 for(let j=-90;j<130;j++)for(let i=-20;i<160;i++){
   const x=(i+j)*9.2,y=(j-i)*9.2+h*.5,d=hypot((x-w/2)/1.32,y-h/2)/790,r=6.4*smooth(d,.58,1.12);
   if(r>.7&&x>-9&&x<w+9&&y>-9&&y<h+9){c.moveTo(x+r,y);c.arc(x,y,r,0,7)}
 }
 c.fill()
});
const dots=['#8feaff','#ffc65a','#ff8a5a','#ffffff'].map(col=>offscreen(512,512,c=>{
 c.fillStyle=col;c.beginPath();
 for(let j=-20;j<20;j++)for(let i=-20;i<20;i++){
   const x=256+(i+j)*9.4,y=256+(j-i)*9.4,d=hypot(x-256,y-256)/250,r=8.2*pow(max(0,1-d),.75);
   if(r>.6){c.moveTo(x+r,y);c.arc(x,y,r,0,7)}
 }
 c.fill()
}));
const smearing=offscreen(960,540,()=>{});
// Alternating wedges behind an action beat.
function backdrop(T,cx,cy,seed,n=26){
 const f=g.createRadialGradient(cx,cy,40,cx,cy,1500);f.addColorStop(0,T.ray);f.addColorStop(.22,T.paper);f.addColorStop(1,T.deep);
 box(-60,-60,W+120,H+120,f);
 g.beginPath();
 for(let i=0;i<n;i++){
   const a=(i+rand(i+seed%3))*2*PI/n,w=(.25+.5*rand(i+40))*PI/n,r=70+190*rand(i+9);
   g.moveTo(cx+r*cos(a),cy+r*sin(a));g.lineTo(cx+2300*cos(a-w),cy+2300*sin(a-w));g.lineTo(cx+2300*cos(a+w),cy+2300*sin(a+w));g.closePath()
 }
 g.fillStyle=T.ray+'66';g.fill()
}
function radialLines(cx,cy,inner,n,color,seed){
 g.beginPath();
 for(let i=0;i<n;i++){
   const a=(i+.8*rand(i+seed))*2*PI/n,w=.004+.013*rand(i+seed+31),r=inner*(.86+.75*rand(i+seed+77));
   g.moveTo(cx+r*cos(a),cy+r*sin(a)*.82);g.lineTo(cx+2100*cos(a-w),cy+2100*sin(a-w));g.lineTo(cx+2100*cos(a+w),cy+2100*sin(a+w));g.closePath()
 }
 g.fillStyle=color;g.fill()
}
function streaks(angle,n,color,seed){
 g.save();g.translate(W/2,H/2);g.rotate(angle*D);g.beginPath();
 for(let i=0;i<n;i++){
   const y=(rand(i+seed)-.5)*2200,edge=min(1,abs(y)/430),x=(rand(i+seed+50)-.5)*2300,l=(380+1000*rand(i+seed+90))*(.35+.65*edge),h=(1+4.6*rand(i+seed+17))*(.4+.6*edge);
   g.moveTo(x-l/2,y);g.lineTo(x+l*.2,y-h);g.lineTo(x+l/2,y);g.lineTo(x+l*.2,y+h);g.closePath()
 }
 g.fillStyle=color;g.fill();g.restore()
}
// A splash of light: halo, printed dots, hard shards and an anamorphic flare.
function lightSplash(x,y,r,tone,k,seed){
 if(k<=0)return;
 const T=TONES[tone];
 glow(x,y,r*1.15,T.glow,.62*k);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=min(1,.55*k);
 const q=r*(1.05+.35*(1-k));g.drawImage(dots[tone],x-q,y-q,2*q,2*q);
 const f=g.createRadialGradient(x,y,0,x,y,r*1.5);f.addColorStop(0,'#ffffff');f.addColorStop(.18,T.glow);f.addColorStop(1,T.glow+'00');
 g.globalAlpha=min(1,.8*k);g.fillStyle=f;g.beginPath();
 for(let i=0;i<13;i++){
   const a=(i+.9*rand(i+seed))*2*PI/13,l=r*(.45+1.05*rand(i+seed+5)),w=.02+.035*rand(i+seed+8);
   g.moveTo(x+l*cos(a),y+l*sin(a));g.lineTo(x+34*cos(a-w*22),y+34*sin(a-w*22));g.lineTo(x+34*cos(a+w*22),y+34*sin(a+w*22));g.closePath()
 }
 g.fill();g.restore();
 glow(x,y,r*2.4,T.glow,.85*k,.022);glow(x,y,r*.34,'#ffffff',.9*k)
}
// The shards settle into droplets, like light thrown off wet ground.
function splatter(x,y,r,tone,u,seed){
 if(u<0||u>1)return;
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=TONES[tone].glow;g.globalAlpha=.8*(1-u);g.beginPath();
 for(let i=0;i<46;i++){
   const a=rand(i+seed)*2*PI,l=r*(.35+1.3*rand(i+seed+3))*(1-pow(1-u,3)),s=(2+9*rand(i+seed+6))*(1-.6*u),X=x+l*cos(a),Y=y+l*sin(a)*.8+150*u*u;
   g.moveTo(X+s,Y);g.arc(X,Y,s,0,7)
 }
 g.fill();g.restore()
}
function lightning(x,y,h){
 g.save();g.globalCompositeOperation='lighter';box(0,0,W,H,'rgba(96,168,214,'+(.40*bolt)+')');
 const P=[[x,y-10]],Q=[];let a=x,b=y;
 for(let i=0;i<9;i++){a+=(rand(i+5)-.56)*150;b+=h/9;P.push([a,b]);if(i===4)Q.push([a,b],[a+90,b+70],[a+70,b+130],[a+150,b+210])}
 g.globalAlpha=bolt;line(P,'#5fc8ff66',26);line(P,'#e9fbff',6);line(Q,'#cfefff',3);g.restore();
 glow(x,y+h*.2,620,'#8fdcff',.5*bolt)
}
// Power is cut. Moonlight stays, and one red beacon turns twice in three seconds.
function redAlert(x,y,w,h,z){
 g.save();g.globalCompositeOperation='multiply';box(-40,-40,W+80,H+80,'#7b9cc4');g.restore();
 for(const [u,phase] of [[.278,0],[.733,PI]]){
   const q=pulse*.175+phase,k=pow(max(0,cos(q)),2);
   glow(x+u*w,y+.139*h,520*z,'#ff2a18',.22+.62*k);glow(x+u*w,y+.139*h,34*z,'#ffd0b8',.35+.6*k);
   if(k>.02){
     const X=x+u*w,Y=y+.139*h,s=sin(q)*1500,f=g.createRadialGradient(X,Y,10,X,Y,1300);f.addColorStop(0,'#ff3a22');f.addColorStop(1,'#ff3a2200');
     g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.36*k;poly([[X-14,Y],[X+14,Y],[X+s+330,Y+1250],[X+s-330,Y+1250]],f);g.restore()
   }
 }
}
function crop(key,u,v,width){
 if(mono){backdrop(mono,...mono.at,pulse);return}
 const im=art[key],w=im.width*width,h=w*9/16;
 g.drawImage(im,clampTo(u*im.width-w/2,im.width-w),clampTo(v*im.height-h/2,im.height-h),w,h,0,0,W,H)
}
const clampTo=(a,b)=>max(0,min(b,a));
function searchlight(x,y,angle,w,k=.2){
 const f=g.createRadialGradient(0,0,0,0,0,1700);f.addColorStop(0,'#d9f5ff');f.addColorStop(1,'#7fd0f000');
 group(x,y,1,angle,()=>{g.globalCompositeOperation='lighter';g.globalAlpha=k;poly([[0,-8],[1700,-w],[1700,w],[0,8]],f)})
}
// Lettering is drawn, not typed, so it looks the same on every machine.
const LETTERS={T:[100,'M0 0H100V34H68V140H32V34H0Z'],H:[100,'M0 0H34V50H66V0H100V140H66V84H34V140H0Z'],O:[100,'M22 0H78L100 22V118L78 140H22L0 118V22Z M36 34V106H64V34Z'],
 M:[120,'M0 0H36L60 56L84 0H120V140H88V62L70 104H50L32 62V140H0Z'],K:[104,'M0 0H34V52L62 0H102L66 66L104 140H64L42 92L34 104V140H0Z'],R:[102,'M0 0H74L98 20V64L80 80L102 140H66L48 88H34V140H0Z M34 30V60H64V30Z'],
 A:[108,'M34 0H74L108 140H72L66 112H42L36 140H0Z M48 84H60L54 44Z'],N:[102,'M0 0H34L68 74V0H102V140H70L34 66V140H0Z'],G:[100,'M22 0H80L100 22V50H66V34H36V106H66V90H52V62H100V118L78 140H22L0 118V22Z'],
 W:[132,'M0 0H34L42 84L56 30H76L90 84L98 0H132L112 140H76L66 96L56 140H20Z'],'!':[42,'M4 0H42L34 92H12Z M10 106H36V140H10Z']};
for(const k in LETTERS)LETTERS[k][1]=new Path2D(LETTERS[k][1]);
function lettering(text,x,y,size,angle,tone,age){
 const pop=age<1?1.26:age<2?.92:age<3?1.05:1+.005*age,T=TONES[tone],w=[...text].reduce((n,c)=>n+LETTERS[c][0]+13,-13);
 group(x,y,size*pop,angle,()=>{
  g.transform(1,0,-.16,1,0,0);
  // A torn burst behind the word.
  const P=[];for(let i=0;i<34;i++){const a=i*2*PI/34,r=(i%2?1:1.36+.30*rand(i+tone*7));P.push([w*.56*r*cos(a),118*r*sin(a)])}
  poly(P.map(q=>[q[0]+13,q[1]+15]),'#02060ccc');poly(P,T.paper,'#04070d',11);
  let n=-w/2;g.lineJoin='miter';
  [...text].forEach((c,i)=>{
   const [adv,p]=LETTERS[c];g.save();g.translate(n,-70+9*(i%2?1:-1));g.rotate((rand(i+3)-.5)*.09);
   g.save();g.translate(9,11);g.fillStyle=g.strokeStyle='#04070d';g.lineWidth=20;g.stroke(p);g.fill(p);g.restore();
   g.strokeStyle='#04070d';g.lineWidth=17;g.stroke(p);g.fillStyle='#ffffff';g.fill(p,'evenodd');
   g.save();g.clip(p,'evenodd');box(-10,78,160,80,T.text);g.restore();
   g.restore();n+=adv+13
  })
 })
}
// A curved light trail between two moving points sampled over recent time.
function trail(sample,t,span,color,k=1){
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=color;
 for(let j=0;j<9;j++){
   const [a,b]=sample(t-span*j/9),[c,d]=sample(t-span*(j+1)/9);
   g.globalAlpha=k*.5*(1-j/9);fillPath([a,b,d,c],color)
 }
 g.restore()
}
function guardInsert(f,s){
 const u=f.action,m=s===13?-1:1,kind=s===13?2:1,look=1-pow(1-u,3);
 crop('yard',s===13?.68:s===14?.52:.36,.47,.36);
 tint('#06121f52');
 searchlight(m>0?-60:W+60,190,(m>0?16:164)+m*16*u,170,.30);
 glow(960+m*330,330,640,'#ff8420',.42);
 if(s===14){
   // The hero's own view: straight down on a guard who has just looked up.
   actor({x:950,y:1010,size:760,yaw:16-10*look,pitch:34,persp:f.persp,pose:{turn:-6*look,nod:14-50*look,la:40,lb:88,ra:12,rb:96}},1);
   const r=1500-1050*u;g.save();g.globalAlpha=.72;const q=g.createRadialGradient(960,560,r*.30,960,560,r);q.addColorStop(0,'#01040a00');q.addColorStop(1,'#01040a');box(0,0,W,H,q);g.restore();
   glow(950,430,560,'#29cfff',.42*u)
 }else{
   actor({x:960-m*50,y:1455,size:1130,yaw:m*34,pitch:-9,persp:f.persp,pose:{turn:m*(9-22*u),nod:3,la:34,lb:105,ra:3,rb:83}},kind);
   carbine(960-m*140,1010,2.6,m*-9,m)
 }
 haze(f.t)
}
function runner(kind,f,m){
 const u=f.action,v=u*8.2+(m>0?1:0),p=sin(v),S=320+370*u*u+60*u;
 plate(f,'aisle');glow(960,430,900,m>0?'#ff351c':'#ff8a1f',.46);
 const pose={lean:27,nod:-23,turn:-4*m,la:34+46*p,lb:92+30*p,ra:128+10*p,rb:158,lt:28-50*p,lk:-26-40*max(0,p),rt:28+50*p,rk:-26-40*max(0,-p),flare:.1};
 const o={x:960-m*(130-150*u),y:690+30*abs(cos(v))+190*u*u,size:S,yaw:m*15,pitch:-7,persp:f.persp,pose};
 shadow(o.x,o.y+S*1.02,S*1.1,.16);
 const h=actor(o,kind,null,'body');baton(h.hand[1][0],h.hand[1][1],S/270,m>0?-62:-118);actor(o,kind,null,'hands');
 haze(f.t+3,true)
}
function panelPage(f,cloth){
 const beat=f.k/10,u=f.action;
 box(-20,-20,W+40,H+40,'#04080f');g.save();g.globalAlpha=.30;g.drawImage(dots[0],1050,-420,1500,1500);g.drawImage(dots[2],-520,280,1300,1300);g.restore();
 const frames=[
  [[[34,34],[716,34],[560,1046],[34,1046]],0,[0,-1],()=>actor({...f,light:1},0),TONES[0],[330,420]],
  [[[752,34],[1304,34],[1148,1046],[596,1046]],1,[0,1],()=>{const o={x:950+14*u,y:1330,size:900,yaw:-16,persp:.18,pose:{nod:12-9*u,lean:6,la:24,lb:86,ra:20,rb:92}};actor(o,3)},TONES[2],[950,420]],
  [[[1340,34],[1886,34],[1886,1046],[1184,1046]],2,[1,0],()=>{const o={x:1590-14*u,y:1390,size:940,yaw:-30,persp:.18,pose:{nod:12-10*u,lean:6,la:24,lb:86,ra:20,rb:92}};actor(o,2)},TONES[1],[1590,420]]];
 frames.forEach(([shape,start,from,draw,T,at],i)=>{
  const a=(beat-start)*10;if(a<0)return;
  const e=a>=5?0:pow(1-(a+1)/6,2)*(1)-.05*sin(a*1.3),slam=beat>=3?max(0,1-(beat-3)*3.2):0;
  g.save();g.translate(from[0]*1100*e+(rand(f.k+i)-.5)*16*slam,from[1]*1150*e+(rand(f.k+i+9)-.5)*16*slam);
  g.save();path(shape);g.clip();
  const dark={ray:T.paper,paper:T.deep,deep:'#03070e'};backdrop(dark,...at,(f.k>>1)+i*5,22);
  draw();
  g.globalAlpha=.55;radialLines(...at,560,34,T.ray+'88',(f.k>>1)+i*11);
  g.globalAlpha=1;if(a<4)box(0,0,W,H,'rgba(255,255,255,'+(.26*(1-a/4))+')');
  if(slam>0)lightSplash(...at,330,[0,2,1][i],.42*slam,i*7);
  g.restore();
  path(shape);g.lineJoin='miter';g.strokeStyle='#02050a';g.lineWidth=22;g.stroke();g.strokeStyle='#f2fbff';g.lineWidth=9;g.stroke();
  g.restore()
 })
}
function runComic(f,cloth){
 const {t,shot:s,action:u}=f;
 indoor=s>=18;
 if(s<=14)guardInsert(f,s);
 else if(s===15){
   crop('sky',.3206,.284,.262);
   glow(960,540,860,'#9fe6ff',.30);
   actor({...f,dim:.34},0,cloth);haze(t)
 }else if(s===16){
   backdrop({ray:'#49bfe6',paper:'#0f5f84',deep:'#041524'},960,560,pulse>>1,30);
   actor(f,0,cloth)
 }else if(s===17){
   crop('sky',.70,.30,.42);tint('#04101c3d');
   const h=actor(f,0,cloth),[x,y]=h.hand[1],e=1-pow(1-u,2),X=mix(x,1830,e),Y=mix(y,-10,e);
   if(u>0){
     poly([[x-4,y],[x+4,y],[X+17*e,Y],[X-17*e,Y+9]],'#0a1a26','#b9e6f6',3);
     group(X,Y,1.2+3.4*e,38+90*u,()=>poly([[-19,-11],[-9,-34],[0,-51],[11,-34],[17,-8],[4,-15],[2,0],[-5,0],[-7,-17]],'#2a4a5a','#d5f4ff',2));
     lightSplash(x,y,330,0,1-u,4)
   }
   haze(t)
 }else if(s===18){
   // The lamps die in three hits, back to front.
   alarm=f.k>=6;
   const point=plate(f,'aisle');
   const down=f.k<2?0:f.k<4?.28:f.k<6?.55:0;if(down)tint('rgba(1,6,18,'+down+')');
   sentry(700,880,215,38,3,t,.2,u);sentry(1270,900,226,-34,2,t,.2,u);
   for(const [n,a,b] of [[2,.380,.425],[2,.629,.425],[4,.337,.32],[4,.664,.32],[6,.278,.139],[6,.733,.139]]){const q=point(a,b);spark(...q,(f.k-n)/7,14)}
   haze(t,true)
 }else if(s===19)panelPage(f,cloth);
 else if(s===20)runner(3,f,1);
 else if(s===21)runner(2,f,-1);
 else if(s===22){
   plate(f,'aisle');tint('#01071752');glow(960,300,820,'#4fb4dd',.30);
   actor(f,0,cloth);haze(t,true)
 }else if(s===23){
   plate(f,'aisle');tint('#0107173a');glow(960,470,900,'#3aa3d0',.26);
   const lunge=(kind,x,y,m,S)=>{
     const o={x:x+m*150*(1-pow(1-u,2)),y:y-250*u+150*u*u,size:S,yaw:m*62,persp:f.persp,pose:{lean:24,nod:-16,turn:m*-6,la:30,lb:84,ra:118-14*u,rb:158-22*u,lt:66,lk:-22,rt:-34,rk:-72,flare:.1}};
     const h=actor(o,kind,null,'body');baton(h.hand[1][0],h.hand[1][1],S/320,m>0?-96+44*u:-84-44*u);actor(o,kind,null,'hands')
   };
   lunge(3,190,800,1,360);lunge(2,1560,790,-1,372);
   actor(f,0,cloth);haze(t,true)
 }else if(s===24){
   backdrop({ray:'#2aa5d4',paper:'#0b4767',deep:'#030b14'},935,480,pulse>>1,28);
   actor(f,0)
 }
}
function paint(n){
 const [f,cloth]=film[n],c=cuts[f.cut],k=f.k,since=c.hit<0?-1:k-c.hit,T=TONES[c.tone],focus=FOCUS[c.name]||[960,500];
 pulse=n;alarm=c.dark;
 bolt=c.storm>=0&&k>=c.storm?[1,.55,.25,.7,.42,.22,.1][k-c.storm]||0:0;
 const inked=c.ink>0&&since>=0&&since<c.ink;
 mono=inked?{...T,at:focus}:null;
 const jolt=since>=0?26*Math.exp(-since*.36):0,sx=jolt*(rand(n)-.5),sy=jolt*(rand(n+7)-.5);
 const a=f.tilt*D,ca=cos(a)*f.lens,sa=sin(a)*f.lens,seen=([x,y])=>[W/2+sx+(x-f.cx)*ca-(y-f.cy)*sa,H/2+sy+(x-f.cx)*sa+(y-f.cy)*ca];
 g.save();g.lineJoin='bevel';g.lineCap='butt';box(0,0,W,H,'#030710');
 g.save();g.translate(W/2+sx,H/2+sy);g.rotate(a);g.scale(f.lens,f.lens);g.translate(-f.cx,-f.cy);
 if(f.shot>=12)runComic(f,cloth);else runScene(f,cloth);
 g.restore();
 // Everything below is printed on the frame, not in the set.
 const at=seen(focus),beat=n>>1;
 if(c.burst&&(since>=0||c.hit<0)){
   const e=c.hit<0?1:max(0,1-(since-(c.ink||0))/9);
   if(inked)radialLines(...at,400,54,'#04070d',beat);
   else if(e>0){g.save();g.globalAlpha=c.burst*e*.60;radialLines(...at,430,60,'#e4f8ff',beat);g.restore()}
 }
 if(c.streak){g.save();g.globalAlpha=.42*c.streak;streaks(c.angle+f.tilt,34,'#d3f2ff',beat);g.restore()}
 if(since>=0&&c.ink&&!inked&&c.name!=='splash-page'){const q=since-c.ink;lightSplash(...at,430,c.tone,max(0,1-q/9),n);splatter(...at,520,c.tone,q/15,c.hit)}
 if(c.name==='ignite'&&since>=-1){const e=seen(heroEye);lightSplash(...e,520,0,max(0,1-(since+1)/9),3);splatter(...e,640,0,since/16,8)}
 if(c.name==='eyes'&&since>=0){lightSplash(...seen(heroEye),420,0,max(0,1-since/9),5)}
 if(c.name==='crest')lightSplash(...seen([f.x+.15*f.size,f.y-.50*f.size]),300,0,.75*sin(PI*k/c.n),2);
 if(c.word&&since>=0&&since<18){
   const P={'THOOM!':[405,205,1.02,-10],'KRANG!':[1360,800,1.14,-7],'WHAM!':[470,235,1.24,-11]}[c.word];
   lettering(c.word,P[0],P[1],P[2]*(since>14?1-.22*(since-14):1),P[3],c.tone,since)
 }
 const lit=c.flash*max(0,1-(c.hit<0?k:since-c.ink)/4);
 if(lit>0&&(c.hit<0||since>=c.ink)){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=lit;box(0,0,W,H,T.glow);g.restore()}
 // A whip pan smears the end of one cut into the start of the next.
 const before=f.cut>0?cuts[f.cut-1].whip:0,left=c.n-1-k,w=c.whip&&left<3?3-left:before&&k<2?2-k:0;
 if(w){
   const m=smearing.getContext('2d');m.drawImage(canvas,0,0,960,540);
   g.save();g.globalAlpha=.34;for(let j=1;j<=6;j++)g.drawImage(smearing,(j%2?1:-1)*j*17*w,0,W,H);g.restore()
 }
 if(!inked)g.drawImage(screentone,0,0,W,H);
 g.save();g.translate(-(n%12)*11,-(n%19)*9);box(0,0,W+192,H+192,noise);g.restore();
 if(n>=715)box(0,0,W,H,'#000309');
 g.restore();mono=null;alarm=false;bolt=0
}
