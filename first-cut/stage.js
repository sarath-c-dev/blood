// Composited in 1920 x 1080 space. Offscreen grain and motes are seeded once.
const art={};
function rand(n){let m=sin(n*41.379+1.57)*10378.394;return m-Math.floor(m)}
const grain=document.createElement("canvas");grain.width=grain.height=192;
{let c=grain.getContext("2d"),d=c.createImageData(192,192);for(let i=0;i<d.data.length;i+=4){
   d.data[i]=d.data[i+1]=d.data[i+2]=rand(i)>0.48?229:4;d.data[i+3]=~~(rand(i+1)*18)
 }c.putImageData(d,0,0)}
const noise=g.createPattern(grain,'repeat');
function group(x,y,scale,rotation,draw){g.save();g.translate(x,y);g.rotate(rotation*D);g.scale(scale,scale);draw();g.restore()}
function plate(f,key){
 const z=f.zoom,w=W*z,h=H*z;
 let x=(W-w)/2+f.pan,y=(H-h)/2+f.rise;
 y=min(0,max(H-h,y));
 if(key==='sky'){
   // The reverse side of the skyline fills the far end of the orbit.
   g.save();g.translate(x+w*2,y);g.scale(-1,1);g.drawImage(art[key],0,0,w+2,h);g.restore()
 }
 x=min(0,key==='sky'?x:max(W-w,x));
 g.drawImage(art[key],x,y,w+1,h);
 if(key==='yard'){
   let intensity=.35+.045*sin(37*f.t)+.015*sin(113*f.t);
   glow(x+.528*w,y+.418*h,145*z,'#f76708',intensity);
   glow(x+.528*w,y+.42*h,330*z,'#ff681a',.17,.032)
 }
 if(key==='aisle'){
   for(let px of [.278,.733])glow(x+px*w,y+.139*h,140*z,'#ff7624',.33)
 }
 return (u,v)=>[x+w*u,y+h*v]
}
function haze(t,inside=false){
 let n=inside?115:197;
 for(let i=1;i<=n;i++){
   let z=rand(i*8),x=((rand(i)*2813+(inside?20:-177)*(0.4+z)*t+16000)%2080)-80;
   let y=(rand(i+332)*1801+(inside?-43:214)*(0.5+z)*t+12560)%1140-30;
   if(inside){x+=48*sin(t*2+i);ellipse(x,y,.56+z*1.7,.53+z*1.7,'rgba(255,213,165,'+(.1+.4*z)+')')}
   else line([[x,y],[x+(6+z*13),y-11-23*z]],'rgba(183,226,250,'+(.035+.155*z)+')',.38+z*1.48)
 }
}
function shadow(x,y,w,r=0.2){
 g.save();g.translate(x,y);g.scale(1,r);
 const s=g.createRadialGradient(0,0,1,0,0,w);s.addColorStop(0,'#000208ec');s.addColorStop(.6,'#00040a9a');s.addColorStop(1,'#02040900');
 box(-w,-w,w*2,w*2,s);g.restore()
}
function streetRoof(y,edge=2300,dx=0){
  poly([[-100,y-4],[edge,y-4],[edge+153,y+150],[edge+150,1410],[-100,1410]],'#080f18','#688295',3);
  poly([[-100,y],[edge,y],[edge+143,y+105],[-100,y+105]],grad(0,y,0,y+105,'#375163','#0b1c2c','#162a39'));
  for(let i=0;i<20;i++){
    let x=i*230-150+dx%230;
    if(x<edge)line([[x,y],[x+81,y+105]],'#07141e',6)
  }
  for(let i=0;i<118;i++){
    let x=rand(i)*(min(edge,W)),v=rand(i+7)*101;
    line([[x,y+v],[x+rand(i+23)*83,y+v]],'#9bdbff33',rand(i+2)*2.5)
  }
  line([[-10,y+106],[edge+141,y+106]],'#070b10',8);
  line([[-10,y+112],[edge+141,y+112]],'#547389',3)
}
function girder(x,y,w,h,angle=0){
 group(x,y,1,angle,()=>{
   box(0,0,w,h,grad(0,0,0,h,'#263343','#090f17','#0f1620','#050812'));
   box(0,0,w,h*.11,'#182738');box(0,0,w,3,'#8195a1');box(0,h*.11,w,3,'#02060c');
   box(0,h*.86,w,h*.14,'#1b2731');box(0,h*.86,w,2,indoor?'#ba7340':'#56889b');
   for(let i=34;i<w;i+=206){
     box(i,1,11,h-3,'#090e14');box(i+12,1,2,h-3,'#415064');
     for(let v of [.28,.72]){
       ellipse(i-13,h*v,h*.056,h*.056,'#060a12');ellipse(i-14,h*v-2,h*.036,h*.032,'#404552')
     }
   }
 })
}
function cargo(x,y,s,mark=true){
 group(x,y,s,0,()=>{
    const O='#03090e';
    poly([[-175,0],[-175,-144],[-139,-171],[151,-171],[175,-144],[175,0]],'#101922',O,5);
    box(-168,-137,336,132,grad(0,-140,0,0,'#38434a','#242824','#131b22'));
    box(-150,-119,300,98,'#121a1b');box(-145,-114,290,89,'#303331');
    box(-174,-148,349,19,'#12191c');box(-169,-148,341,3,'#a48668');
    for(let i=-1;i<=1;i++)box(-82,-89+20*i,164,8,'#111c1e');
    for(let m of [-1,1]){
      box(m*117-12,-148,24,145,'#0d1517');box(m*117-10,-140,18,132,'#434444');
      box(m*117-9,-140,4,129,'#776957');box(m*117-16,-138,32,36,'#0b1217');
      box(m*117-10,-133,20,23,'#635f4c');
      for(let j=0;j<6;j++)box(m*117-11,-64+j*8,22,4,'#141f22')
    }
    if(mark){
      poly([[-19,-34],[0,-64],[19,-34]],'#d48a38');poly([[-10,-39],[0,-55],[10,-39]],'#171719')
    }
 })
}
function carbine(x,y,s,angle=0,flip=1){
 group(x,y,s,angle,()=>{
  g.scale(flip,1);
  const outline='#01060b';
  poly([[-218,16],[-218,-28],[-150,-25],[-130,-15],[-79,-18],[-69,-36],[83,-36],[101,-28],[148,-27],[148,8],[63,11],[32,20],[-82,20],[-118,3],[-147,3],[-203,26]],'#121e28',outline,6);
  box(103,-19,124,16,'#080d13');box(212,-23,42,23,'#141d26');box(206,-24,48,4,'#68737b');
  box(-157,-29,261,6,'#59646a');box(-73,-38,168,6,'#7b8381');
  poly([[-97,10],[-59,17],[-83,76],[-112,72]],'#101922',outline,5);
  poly([[-14,10],[20,10],[45,72],[11,82],[-6,44]],'#202b31',outline,6);
  for(let j=0;j<6;j++)box(43+j*15,-19,9,8,'#03070b');
  box(-63,-24,62,24,'#27313a');box(-41,-17,34,5,'#080910');
  box(-49,-60,49,26,'#050910');box(-58,-61,58,5,'#617079');box(-55,-53,7,8,'#e6631e');
  box(-203,-17,54,5,'#666056')
 })
}
function baton(x,y,s,a){
  group(x,y,s,a,()=>{
   box(-21,-11,286,22,'#030810');box(34,-9,231,15,'#455059');box(72,-9,181,4,'#ffd39b');
   for(let j=1;j<=3;j++)box(j*14,-13,6,26,'#8b5a38');
   box(240,-10,11,20,'#ff9e27');glow(244,0,46,'#ff590d',.5)
  })
}
// Pelvis height over the planted foot. Mirrors stand() in main.blood.
const stand=p=>max(.447*cos(p.lt*D)+max(.10,.45*cos(p.lk*D)+.082),.447*cos(p.rt*D)+max(.10,.45*cos(p.rk*D)+.082));
// Both gloves are solved onto the grips, then redrawn over the weapon.
function armed(a,kind,gun,w=1){
 const {x,y,s,angle=0,flip=1}=gun,c=cos(angle*D)*s,q=sin(angle*D)*s,at=(u,v,z)=>({x:x+c*flip*u-q*v,y:y+q*flip*u+c*v,z,w});
 const reach=[];reach[flip>0?0:1]=at(-92,46,.29);reach[flip>0?1:0]=at(62,14,.31);
 const split=w>.5&&a.size>130,h=actor({...a,reach},kind,null,split?'body':'all');
 carbine(x,y,s,angle,flip);
 if(split)actor({...a,reach},kind,null,'hands');
 return h
}
function sentry(x,floor,S,yaw,k,t,move=0,look=0){
 const ph=t*8+k,flip=yaw>0?1:-1,pose={
   la:45,lb:61,ra:3,rb:104,turn:sin(ph*.34)*9-24*look,nod:6-48*look,
   lt:10+27*move*sin(ph),lk:-5+19*move*sin(ph)-20*move,rt:-2-27*move*sin(ph),rk:-16-20*move*sin(ph),lean:5+10*move
 },y=floor-S*stand(pose)-S*.006*(1+sin(t*3));
 shadow(x,floor,S*.85);
 armed({x,y,size:S,yaw,pose},k,{x:x+S*(.12*flip+.10*sin(yaw*D)),y:y-S*.30,s:S*.0022,angle:flip*(15+2*sin(t*1.7+k)),flip})
}
// Dry concrete throws a low ring of dust, not water.
function dust(x,y,t){
 if(t<0||t>.9)return;
 const u=t/.9;
 for(let i=0;i<14;i++){const m=(i-6.5)/6.5;glow(x+m*(90+430*sqrt(u)),y-(18+52*rand(i))*u,60+130*u,'#8f8577',.17*(1-u),.42)}
}
// The roof opening, seen from below, with both glazed leaves hanging inward.
function hatch(x,y,s,t){
 group(x,y,s,0,()=>{
  const Q=[[-300,-14],[300,-14],[232,214],[-232,214]];
  g.save();path(Q);g.clip();g.drawImage(art.sky,art.sky.width*.12,art.sky.height*.02,art.sky.width*.30,art.sky.height*.30,-320,-20,640,250);g.restore();
  glow(20,90,330,'#8fdcff',.30,.6);
  for(const m of [-1,1]){
    const A=[m*300,-14],B=[m*232,214],C=[m*(356+4*sin(t*9)),322],E=[m*452,40],P=(u,v)=>[mix(mix(A[0],E[0],u),mix(B[0],C[0],u),v),mix(mix(A[1],E[1],u),mix(B[1],C[1],u),v)];
    poly([A,B,C,E],'#4d8fae3d','#050d15',15);
    for(const v of [.33,.67])line([P(0,v),P(1,v)],'#07121b',8);
    line([P(.5,0),P(.5,1)],'#07121b',8);poly([A,B,C,E],'#0000','#6d9db2',2);
    poly([P(.08,.05),P(.40,.05),P(.40,.28),P(.08,.28)],'#a7e6ff2e')
  }
  path(Q);g.strokeStyle='#040b12';g.lineWidth=26;g.stroke();g.strokeStyle='#7fb0c6';g.lineWidth=2.5;g.stroke()
 })
}
function spark(x,y,u,n=26,blue=false){
 if(u<=0||u>=1)return;
 for(let i=0;i<n;i++){
   let a=rand(i+3)*PI*2,l=rand(i)*420+48,dx=l*cos(a),dy=l*sin(a)-99;
   const X=x+dx*u,Y=y+dy*u+281*u*u;
   line([[X,Y],[X-dx*(1-u)*.11,Y-(dy+562*u)*(1-u)*.11]],blue?'#91f4ff':i%2?'#fff4cb':'#ff9730',max(.4,3*(1-u)))
 }
 glow(x,y,370*(1-u),blue?'#37ccff':'#ff6509',.72*(1-u),.46)
}
function splash(x,y,t){
  if(t<0||t>1)return;
  g.save();g.globalAlpha=1-t;
  for(let i=0;i<85;i++){
    const v=rand(i+12)*520+130,h=rand(i)*1250-620;
    const a=x+h*t,b=y-t*v+t*t*1248;
    if(b<=y+8)line([[a,b],[a-h*.026,b+.026*(v-2496*t)]],'#badceaad',1+rand(i+3)*3);
  }
  g.beginPath();g.ellipse(x,y,650*t,73*t,0,0,2*PI);g.strokeStyle='#92d3ed';g.lineWidth=4*(1-t);g.stroke();g.restore()
}
function rope(P,Q,u){
 const q=[mix(P[0],Q[0],u),mix(P[1],Q[1],u)];
 line([P,q],'#030b12',6);line([[P[0]+2,P[1]],q],'#9bc3da',1.6);
 group(...q,1,25,()=>{poly([[-19,-11],[-9,-34],[0,-51],[11,-34],[17,-8],[4,-15],[2,0],[-5,0],[-7,-17]],'#192d38','#87b0c2',2)})
}
function runScene(f,cloth){
 const {t,shot:s,action:u}=f;
 indoor=s>=5;
 const key=s<1||s===2?'sky':s<=4?'yard':'aisle';
 const point=plate(f,key);
 box(0,0,W,H,indoor?'#020d1e3a':'#040e1a28');
 if(s===0) {
    let edge=f.y+.954*f.size;
    streetRoof(edge,2340,f.pan*1.8);
    shadow(f.x,edge+4,.57*f.size);
    glow(f.x,440,732,'#5ca7cf',.19);
    actor(f,0,cloth);
    // Wind-blown mist drifts across the near roof.
    glow(282+204*t,1080,988,'#5085a8',.19,.22)
 } else if(s===1) {
    for(let m of [-1,1]){
      const [x,y]=point(.53+m*(.121-.018*u),.745);
      sentry(x,y,92*f.zoom,-m*29,m<0?1:2,t,.25)
    }
    girder(-50,942+191*u,2300,64,-3);
    actor(f,0,cloth)
 } else if(s===2) {
    const l=smooth(t,11.53,12.21);
    streetRoof(930+642*l,862-876*l,-890*l);
    if(t<11.8){g.save();g.globalAlpha=1-smooth(t,11.5,11.62);shadow(f.x,938,266);g.restore()}
    if(t>12.85){
      for(let j=0;j<4;j++)girder(1800-j*679,2195-(t-12.85)*2330+j*57,1634,142,-18)
    }
    actor(f,0,cloth);
    if(u>.63)glow(1205,955,615,'#10658a',.24*u)
 } else if(s===3) {
    // A mirrored pair of impacts. Stagger the guards and let the weapons slide.
    for(let m of [-1,1]){
      const k=m<0?1:2,d=smooth(t,13.97+(m+1)*.045,14.42+(m+1)*.04),alarm=smooth(t,13.58,13.90),S=258;
      const x=980+m*(308+d*303),floor=898+d*65,pose={lean:7-9*d,nod:6-34*alarm*(1-d),
             la:mix(45,152,d),lb:mix(61,166,d),ra:mix(3,-22,d),rb:mix(104,-9,d),lt:14+26*d,lk:-9-22*d,rt:-3+7*d,rk:-14+17*d};
      const y=mix(floor-S*stand(pose),floor-S*.13,d);
      shadow(x,floor+12,399,.18);
      const gx=x-m*S*(.20+.02*alarm),gy=y-S*(.30+.17*alarm),gun=d>0?
        {x:mix(980-m*0+m*(308-55),980+m*318,d),y:mix(floor-S*1.42,972,d*d)-90*sin(PI*d),angle:-m*(-22+376*d),s:S*.0022,flip:-m}:
        {x:gx,y:gy,angle:-m*(15-37*alarm),s:S*.0022,flip:-m};
      armed({x,y,size:S,yaw:m*(-36-20*d),roll:m*92*d,pose},k,gun,d>0?0:1);
    }
    shadow(f.x,958,456,.14);
    actor({...f,floor:976},0,cloth);
    splash(f.x,956,t-13.97);splash(f.x-155,945,t-14.12);
    if(t>=13.958&&t<14.04)box(0,0,W,H,'#baeaff5c')
 } else if(s===4) {
    const top=point(.57,.082),grip=smooth(t,16.25,16.65),off=smooth(t,16.98,17.4);
    if(off<1){g.save();g.globalAlpha=1-off;shadow(605,1030,320,.14);g.restore()}
    const arm=actor({...f,reach:[null,{x:top[0],y:top[1],w:grip}]},0,cloth);
    if(u>.001)rope(arm.hand[1],top,u);
    spark(top[0],top[1],(t-16.83)*2.6,16)
 } else if(s===5) {
    const v=point(.507,0),beam=826;
    box(0,0,W,H,'#01081678');
    hatch(v[0],v[1],1.12,t);
    glow(v[0],150,760,'#6dcaff',.34);
    poly([[v[0]-250,60],[v[0]+250,60],[v[0]+520,H],[v[0]-560,H]],grad(0,60,0,980,'#7fd3f536','#4f9cc414','#4f9cc400'));
    girder(-70,beam+150,2132,96,4);
    girder(-60,beam,2170,150,-.5);
    if(t>18.82)shadow(f.x,beam+8,300,.06);
    const h=actor(f,0,cloth);
    if(t<18.84)line([[v[0]+6,-30],h.hand[1]],'#a9d3e6',3);
    girder(1790,-80,1300,150,83)
 } else if(s===6||s===7) {
    // A slow truck past pallets, followed by a matching insert on the case.
    let d=clamp((t-19)/2.5);
    const scale=s===7?1.86+.10*u:.69+.51*d;
    let X=s===7?925+50*u:1000-d*63,Y=s===7?1172:802+78*d;
    for(let i=0;i<3;i++)cargo(1460+175*i+123*d,771,1.04);
    sentry(1250+231*d,764+120*d,164+45*d,-33,2,t,.34);
    sentry(625-89*d,747+60*d,151+44*d,43,3,t,.21);
    cargo(438-164*d,892,1.37);cargo(432-164*d,686,1.34);
    group(X,Y,scale,0,()=>{
      shadow(20,8,470,.17);
      const lift=pow(sin(PI*u),.85),gun={x:4+26*u,y:-292-104*lift+42*smooth(u,.86,1),s:.70,angle:-9*lift,flip:1};
      actor({x:352,y:-262,size:268,yaw:-46,pose:{lean:15,la:32,lb:83,ra:9,rb:67,nod:16+5*sin(t*3)},
        reach:[{x:236,y:-292,z:.2},{x:292,y:-282,z:.36}]},4);
      const q=.29,c=cos(gun.angle*D)*gun.s,z=sin(gun.angle*D)*gun.s,at=(m,n)=>({x:gun.x+c*m-z*n,y:gun.y+z*m+c*n,z:q});
      const chief={bust:true,x:-8+22*u,y:-282,size:291,yaw:15-22*u,pose:{lean:12-5*lift,turn:4-9*u,nod:25-9*lift},reach:[at(-92,46),at(62,14)]};
      actor(chief,4,null,'body');
      poly([[-220,-221],[-173,-282],[237,-282],[294,-221]],'#0a1014','#826444',7);
      poly([[-208,-223],[-183,-262],[262,-262],[286,-223]],'#1d1c1a');
      carbine(40,-240,.72,0,-1);
      carbine(gun.x,gun.y,gun.s,gun.angle,1);
      actor(chief,4,null,'hands');
      // The front wall covers anything lowered into the case.
      g.save();g.beginPath();g.rect(-400,-222,900,300);g.clip();cargo(33,0,1.48);g.restore();
      box(-226,-226,522,30,'#1a252a');box(-226,-226,522,4,'#bb9a6c');
      for(let z=-1;z<=1;z+=2)box(40+z*169,-234,27,34,'#62615c');
      glow(0,-509,496,'#fbb763',.16,.69)
    });
    if(s===6){
      cargo(1722+458*d,1134,2.16);
      girder(590-2290*d,-250,1890,212,90);
      girder(2240-485*d,-250,1860,133,90)
    }
 } else if(s===8) {
    actor({x:938,y:1610,size:1308,yaw:-36,pose:{turn:12-19*u,nod:12-49*u,la:34,lb:105,ra:3,rb:83}},2);
    carbine(803,1088,2.9,-6,-1);
    glow(1477,274,688,'#e98a34',.19)
 } else if(s===9) {
    box(0,0,W,H,'#01071769');glow(905,453,818,'#549ec4',.32);
    girder(238,-50,1640,75,58);girder(1500,-68,1700,85,126);
    const beam=754+86*u;
    girder(-60,beam,2170,160,-.5);
    shadow(1115,beam-5,477,.05);
    actor(f,0,cloth);
    girder(1820+145*u,-215,1712,174,80)
 } else if(s===10) {
    cargo(80,945,1.7);cargo(1664,843,1.34);
    // One swing is caught on the raised forearm, then a straight right lands.
    const HIT=27.93,FLOOR=953,S=326,foe=t=>{
      const walk=smooth(t,26.10,27.32),swing=smooth(t,27.06,27.42),shove=smooth(t,27.60,27.88),fly=smooth(t,27.92,28.66),
        gait=min(1,5*walk*(1-walk))*sin((t-26.1)*9.4)*25,x=1501-428*walk+575*fly;
      const pose={lean:5+16*swing-34*smooth(t,27.92,28.12),turn:-11*fly,nod:-6-6*walk-22*fly,la:11-56*swing,lb:68-62*swing,
        ra:102+28*fly,rb:156-14*fly,lt:28+gait+8*fly,lk:-12-abs(gait)*.6-34*fly,rt:-18-gait+22*fly,rk:-36+gait*.5+30*fly,spread:.1};
      const y=mix(FLOOR-S*stand(pose),FLOOR+8-S*.15,pow(fly,1.35))-58*sin(PI*fly);
      return {x,y,pose,fly,swing,
        hand:[x+18-168*swing+84*shove,y-S*1.19+76*swing-12*shove],angle:-76-74*swing+48*shove}
    };
    const o=foe(t),held=t<HIT;
    shadow(o.x,957,393,.2);shadow(f.x+20,956,430,.15);
    const enemy={x:o.x,y:o.y,size:S,yaw:-69+42*o.fly,roll:80*o.fly,pose:o.pose,
      reach:[null,{x:o.hand[0],y:o.hand[1],z:.22,w:1-smooth(t,HIT,28.12)}]};
    const e=actor(enemy,1,null,held?'body':'all');
    if(held){baton(e.hand[1][0],e.hand[1][1],1.11,o.angle);actor(enemy,1,null,'hands')}
    else{
      const z=t-HIT,p=foe(HIT);
      baton(p.hand[0]+920*z,min(930,p.hand[1]-1120*z+2350*z*z),1.11,p.angle+690*min(z,.76))
    }
    const guard=smooth(t,27.04,27.36)*(1-smooth(t,27.72,27.92)),shove=smooth(t,27.60,27.86);
    const punch=smooth(t,27.70,27.925)*(1-smooth(t,28.04,28.34)),mark=[958,478];
    actor({...f,floor:962,reach:[{x:756+44*shove,y:204+14*shove,z:.30,w:guard},{x:mark[0]-10,y:mark[1],z:.05,w:punch}]},0,cloth);
    dust(f.x,950,t-26.47);
    spark(762,238,(t-27.40)*3.2,32,true);
    spark(...mark,(t-27.91)*2.68,34);
 } else {
    for(let m of [-1,1]){
      const v=(t-28.79)*12,p=sin(v+m),X=961+m*(300+400*u),Y=800+165*u,S=182+226*u,pose={
       lean:23,nod:-21,la:42+48*p,lb:89+33*p,ra:34-24*p,rb:74-45*p,
       lt:22-42*p,lk:-33-41*p,rt:22+42*p,rk:-33+41*p
      };
      shadow(X,Y,S);
      let guard=actor({x:X,y:Y-S*(stand(pose)+.05*abs(cos(v+m))),size:S,yaw:-29*m,pose},m<0?3:2);
      baton(...guard.hand[0].slice(0,2),S/341,m<0?-75:-126);
    }
    actor(f,0,cloth)
 }
 haze(t,indoor);
}
function paint(n){
 let [f,cloth]=film[n];
 g.save();g.lineJoin='bevel';g.lineCap='butt';g.fillStyle='#030710';g.fillRect(0,0,W,H);
 let amp=f.shake;
 // Constant overscan. Switching it on with the shake would jump the frame.
 g.translate(-16,-9);g.scale(1.017,1.017);
 if(amp)g.translate(amp*(rand(n)-.5),amp*(rand(n+7)-.5));
 runScene(f,cloth);g.restore();
 let shade=g.createRadialGradient(958,515,285,960,533,1180);
 shade.addColorStop(0,'#00050a00');shade.addColorStop(.68,'#00071336');shade.addColorStop(1,'#00020ac9');
 box(0,0,W,H,shade);
 g.save();g.translate(-(n%12)*11,-(n%19)*9);box(0,0,W+192,H+192,noise);g.restore();
 if(n>=715)box(0,0,W,H,'#000309')
}
