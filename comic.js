// The comic pass: weather, fire, broken glass, speed, ink and lettering.
// paint(n) puts one finished frame on the canvas. Any frame, in any order.
const MIDS=[[45,110,140],[196,44,24],[128,142,58],[78,90,130],[172,104,46],[80,90,80],[150,64,44],[60,84,108]].map(v=>v.map(x=>x/255));
const TONES=[
 {paper:'#4fd4ff',ray:'#dff9ff',deep:'#0a527a',lit:[.95,.99,1],glow:'#27c8ff',text:'#d9f8ff'},
 {paper:'#ffb32a',ray:'#fff0bd',deep:'#a8480a',lit:[1,.98,.93],glow:'#ff9a1f',text:'#ffe14a'},
 {paper:'#ff5733',ray:'#ffd1a8',deep:'#86120e',lit:[1,.96,.92],glow:'#ff5320',text:'#ffe14a'},
 {paper:'#a9dcee',ray:'#e2f7ff',deep:'#4f97b6',lit:[1,1,1],glow:'#8fe6ff',text:'#ffffff'}
];
// ---- Reading the negative.
let REEL=null;const START=[];
function thread(){
 const s=atob(negative),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);REEL=new Int16Array(b.buffer);
 let a=0;for(const c of cuts){START.push(a);a+=c.n}
}
function read(n){
 let i=n*SLOTS;const S=()=>REEL[i++],L=()=>{const h=S();return (h*32768+S())/10000},V=()=>[L(),L(),L()],A=()=>S()/50;
 const f={n,cut:S(),k:S(),t:S()/2000,clock:S()/200,eye:V(),aim:V(),fov:A(),roll:A()},count=S();f.actors=[];
 for(let j=0;j<6;j++){
  if(j>=count){i+=31;continue}
  const a={kind:S(),prop:S(),glow:S()/1000,aim:S()/1000,pos:V(),yaw:A(),tum:A(),roll:A(),p:{}};for(const k of POSE)a.p[k]=A();f.actors.push(a)
 }
 if(f.actors[0]?.kind===0){const o=f.actors[0].pos;f.cape=[];for(let j=0;j<154;j++)f.cape.push([o[0]+S()/5000,o[1]+S()/5000,o[2]+S()/5000])}
 return f
}
const recent=new Map();
function frame(n){let f=recent.get(n);if(!f){f=read(n);recent.set(n,f);if(recent.size>90)recent.delete(recent.keys().next().value)}return f}
// Where the energy of a cut sits, in the world.
const contacts=[];
function contact(ci){
 if(contacts[ci]!==undefined)return contacts[ci];
 const c=cuts[ci];if(c.hit<0)return contacts[ci]=null;
 const f=frame(START[ci]+c.hit),me=f.actors[0];let p=null;
 if(c.strike&&c.limb)p=rig(me).tips[c.limb];else if(c.strike&&f.actors[1]){const t=rig(f.actors[1]).tips;p=c.theirs==='baton'?lerp3(t.grip,t.baton,.45):t[c.theirs]}
 if(!p&&me)p=c.wake<0?rig(me).tips.eye:[me.pos[0],.08,me.pos[2]];
 return contacts[ci]=p
}
// ---- Lettering, drawn once onto a sheet.
const LETTERS={T:[100,'M0 0H100V34H68V140H32V34H0Z'],H:[100,'M0 0H34V50H66V0H100V140H66V84H34V140H0Z'],O:[100,'M22 0H78L100 22V118L78 140H22L0 118V22Z M36 34V106H64V34Z'],M:[120,'M0 0H36L60 56L84 0H120V140H88V62L70 104H50L32 62V140H0Z'],K:[104,'M0 0H34V52L62 0H102L66 66L104 140H64L42 92L34 104V140H0Z'],R:[102,'M0 0H74L98 20V64L80 80L102 140H66L48 88H34V140H0Z M34 30V60H64V30Z'],A:[108,'M34 0H74L108 140H72L66 112H42L36 140H0Z M48 84H60L54 44Z'],N:[102,'M0 0H34L68 74V0H102V140H70L34 66V140H0Z'],G:[100,'M22 0H80L100 22V50H66V34H36V106H66V90H52V62H100V118L78 140H22L0 118V22Z'],W:[132,'M0 0H34L42 84L56 30H76L90 84L98 0H132L112 140H76L66 96L56 140H20Z'],B:[100,'M0 0H76L98 18V56L84 69L100 84V122L78 140H0Z M34 30V54H62V30Z M34 82V110H64V82Z'],C:[96,'M22 0H76L96 20V52H62V34H36V106H62V88H96V120L76 140H22L0 118V22Z'],S:[96,'M20 0H96V32H36V54H78L96 72V122L78 140H0V108H60V86H18L0 68V18Z'],'!':[42,'M4 0H42L34 92H12Z M10 106H36V140H10Z']};
const WORDS={'THOOM!':[0,0,0],'KRANG!':[1,0,1],'WHAM!':[0,1,2],'KRAK!':[1,1,1],'BOOM!':[0,2,0],'CRASH!':[1,2,2]};
function letterpress(){
 const s=document.createElement('canvas');s.width=s.height=2048;const g=s.getContext('2d');
 for(const [text,[cx,cy,tone]] of Object.entries(WORDS)){
  const T=TONES[tone],w=[...text].reduce((n,c)=>n+LETTERS[c][0]+13,-13);
  g.save();g.beginPath();g.rect(cx*1024,cy*512,1024,512);g.clip();g.translate(cx*1024+512,cy*512+256);g.scale(1.12,1.12);g.transform(1,0,-.16,1,0,0);
  const P=[];for(let i=0;i<34;i++){const a=i*2*PI/34,r=(i%2?1:1.30+.26*rand(i+tone*7+cx*3+cy));P.push([w*.53*r*cos(a),112*r*sin(a)])}
  const path=(d=0)=>{g.beginPath();P.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]+d,q[1]+d));g.closePath()};
  path(13);g.fillStyle='#02060ccc';g.fill();path();g.fillStyle=T.paper;g.fill();g.lineWidth=11;g.strokeStyle='#04070d';g.stroke();
  let n=-w/2;[...text].forEach((c,i)=>{const [adv,d]=LETTERS[c],p=new Path2D(d);g.save();g.translate(n,-70+9*(i%2?1:-1));g.rotate((rand(i+3)-.5)*.09);
   g.save();g.translate(9,11);g.fillStyle=g.strokeStyle='#04070d';g.lineWidth=20;g.stroke(p);g.fill(p);g.restore();g.strokeStyle='#04070d';g.lineWidth=17;g.stroke(p);g.fillStyle='#ffffff';g.fill(p,'evenodd');g.save();g.clip(p,'evenodd');g.fillStyle=T.text;g.fillRect(-10,78,160,80);g.restore();g.restore();n+=adv+13});
  g.restore()
 }
 // The title comes from the cover art.
 const d=document.querySelector('#cover path').getAttribute('d'),p=new Path2D(d);
 g.save();g.translate(1024,1536+256);g.scale(2.45,2.45);g.transform(1,0,-.087,1,0,0);g.translate(-380,-50);
 g.save();g.translate(4,5);g.fillStyle='#02060c';g.strokeStyle='#02060c';g.lineWidth=9;g.lineJoin='miter';g.stroke(p);g.fill(p,'evenodd');g.restore();
 g.strokeStyle='#02060c';g.lineWidth=6;g.stroke(p);const q=g.createLinearGradient(0,0,0,100);q.addColorStop(0,'#ffffff');q.addColorStop(.52,'#eefaff');q.addColorStop(.53,'#a9dff0');q.addColorStop(1,'#5fb4d0');g.fillStyle=q;g.fill(p,'evenodd');g.restore();
 hang('type',s);gl.bindTexture(gl.TEXTURE_2D,art.type);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
}
function sheet(x,y,w,h,turn,uv,a=1){const s=sin(turn),t=cos(turn),f=(u,v)=>page(x+u*w*t-v*h*s,y+u*w*s+v*h*t);quad(f(-1,-1),f(1,-1),f(1,1),f(-1,1),dye('#ffffff',a),2,uv)}
// The word takes the emptier side, judged once at the moment of contact.
const sides=[];
function sideOf(ci,p){if(!sides[ci]){const h=frame(START[ci]+cuts[ci].hit);look(h.eye,h.aim,h.fov,h.roll);const q=p?onPage(p):[0,0,1];sides[ci]=[q[0]<960,q[1]<500]}return sides[ci]}
function word(c,side,age){
 const [cx,cy]=WORDS[c.word],pop=age<1?1.30:age<2?.90:age<3?1.06:1+.005*age,out=age>15?max(0,1-(age-15)/4):1,[right,low]=side;
 sheet(right?1385:535,low?820:255,510*pop*out,255*pop*out,(right?-.12:-.17),[cx*.5,cy*.25,cx*.5+.5,cy*.25+.25])
}
// ---- Ink and speed, in page space.
function burstPage(T,x,y,seed,n=26){
 poly([[0,0],[W,0],[W,H],[0,H]],T.deep);spot(x,y,1500,1500,T.paper,1,5,false);spot(x,y,620,620,T.ray,.95,5,false);
 for(let i=0;i<n;i++){const a=(i+rand(i+seed%3))*2*PI/n,w=(.25+.5*rand(i+40))*PI/n,r=60+190*rand(i+9);poly([[x+r*cos(a),y+r*sin(a)],[x+2300*cos(a-w),y+2300*sin(a-w)],[x+2300*cos(a+w),y+2300*sin(a+w)]],T.ray,.42)}
}
function radial(x,y,inner,n,c,a,seed,add=true){for(let i=0;i<n;i++){const t=(i+.8*rand(i+seed))*2*PI/n,w=.004+.013*rand(i+seed+31),r=inner*(.86+.75*rand(i+seed+77));poly([[x+r*cos(t),y+r*sin(t)*.82],[x+2100*cos(t-w),y+2100*sin(t-w)],[x+2100*cos(t+w),y+2100*sin(t+w)]],c,a,add?ADD:0)}}
function streaks(angle,n,c,a,seed){const s=sin(angle*D),t=cos(angle*D),R=(x,y)=>[W/2+x*t-y*s,H/2+x*s+y*t];for(let i=0;i<n;i++){const y=(rand(i+seed)-.5)*2300,e=min(1,abs(y)/420),x=(rand(i+seed+50)-.5)*2300,l=(380+1000*rand(i+seed+90))*(.35+.65*e),h=(1+4.4*rand(i+seed+17))*(.35+.65*e);poly([R(x-l/2,y),R(x+l*.2,y-h),R(x+l/2,y),R(x+l*.2,y+h)],c,a,ADD)}}
function splashLight(x,y,r,tone,k,seed){
 if(k<=0)return;const T=TONES[tone];spot(x,y,r*1.2,r*1.2,T.glow,.55*k);spot(x,y,r*(1.05+.4*(1-k)),r*(1.05+.4*(1-k)),T.paper,.55*k,3);
 for(let i=0;i<13;i++){const a=(i+.9*rand(i+seed))*2*PI/13,l=r*(.45+1.05*rand(i+seed+5)),w=.45+.6*rand(i+seed+8);poly([[x+l*cos(a),y+l*sin(a)],[x+30*cos(a-w),y+30*sin(a-w)],[x+30*cos(a+w),y+30*sin(a+w)]],T.ray,.55*k,ADD)}
 spot(x,y,r*2.8,r*.045,T.ray,.75*k);spot(x,y,r*.20,r*.20,'#ffffff',.85*k)
}
const onPage=p=>{const q=project(p);return [(q[0]+1)*960,(1-q[1])*540,q[3]]};
// ---- Weather and particles, in the world. Time is scene time, so slow motion
// and freezes hold every drop, spark and shard in the air.
const wrap=(x,l)=>x-floor(x/l)*l;
function rain(clock,heavy=1){
 const n=floor(430*heavy),L=15,v=[-2.6,-14,.8],C=add(cam.E,mul(cam.F,5));
 for(let i=0;i<n;i++){
  const p=[0,1,2].map(j=>C[j]-L/2+wrap(rand(i*3+j)*L*7+v[j]*(1+.3*rand(i))*clock-C[j],L));if(p[1]<.02)continue;
  beam(p,add(p,mul(v,-.030)),.006,'#bfe6fa',.10+.32*rand(i+9),.8)
 }
}
function ripples(clock,k=1){for(let i=0;i<46;i++){const u=wrap(clock*2.4+rand(i),1),e=floor(clock*2.4+rand(i)),x=cam.E[0]+cam.F[0]*6+(rand(i+e*7)-.5)*13,z=cam.E[2]+cam.F[2]*6+(rand(i+e*13+5)-.5)*13,r=.05+.20*u;facet([[x-r,.012,z-r],[x+r,.012,z-r],[x+r,.012,z+r],[x-r,.012,z+r]],'#a8dcf2',.42*(1-u)*k,6,true,[-1,-1,1,1])}}
function sparks(p,t,n,c,seed,v=6,r=.012){
 if(t<0||t>1.1)return;
 for(let i=0;i<n;i++){
  const a=rand(seed+i)*2*PI,e=(rand(seed+i*3+1)-.28)*2,s=v*(.25+.95*rand(seed+i*5+2)),d=[cos(a)*s,e*s*.8,sin(a)*s],g=q=>{const h=1-exp(-q*3.2);return [p[0]+d[0]*h/3.2,max(.02,p[1]+d[1]*h/3.2-4.6*q*q),p[2]+d[2]*h/3.2]},life=.35+.7*rand(seed+i*7);
  if(t<life)beam(g(t),g(max(0,t-.028)),r,i%4?c:'#ffffff',(1-t/life)*.95,1.3)
 }
}
function chunks(p,t,n,suit,seed,v=5,s=1){
 if(t<0)return;
 for(let i=0;i<n;i++){
  const a=rand(seed+i)*2*PI,u=v*(.35+.9*rand(seed+i*3)),up=v*(.55+.8*rand(seed+i*5)),r=(.05+.15*rand(seed+i*7))*s,land=(up+sqrt(up*up+19.6*max(.05,p[1])))/9.8,q=min(t,land),y=max(r*.5,p[1]+up*q-4.9*q*q);
  stamp(PROP.block,[mm(MV(p[0]+cos(a)*u*q,y,p[2]+sin(a)*u*q),RX(q*(300+500*rand(i))),RY(q*400*rand(i+4)),SC(r*(1+rand(i)),r*.6,r))],suit,{line:1.5})
 }
}
function puff(p,t,n,r,c,a,seed,rise=.4){if(t<0||t>1.6)return;mode(true);for(let i=0;i<n;i++){const u=rand(seed+i)*2*PI,k=1-exp(-t*3.5),d=r*k*(.35+.9*rand(seed+i*3));glow([p[0]+cos(u)*d,p[1]+.12+rise*k*rand(seed+i*5),p[2]+sin(u)*d],.28+.55*k,c,a*max(0,1-t/1.6)*(.4+.6*rand(seed+i)),5,.8,false)}}
function crater(p,t,k){
 if(t<0)return;mode(true);const g=min(1,t*22+k*.34);
 for(let i=0;i<13;i++){let a=(i+.6*rand(i+3))*2*PI/13,q=[p[0],.014,p[2]];const l=(.5+1.5*rand(i+8))*g;for(let j=0;j<4;j++){a+=(rand(i*4+j)-.5)*.75;const w=[q[0]+cos(a)*l/3,.014,q[2]+sin(a)*l/3];beam(q,w,.055*(1-j/4.4),'#03060b',.95,1,0,false);beam(q,w,.018*(1-j/4.4),'#59d8ff',.55*max(0,1-t*1.1),.8);q=w}}
 const r=.4+7*(1-exp(-t*3-k*.03));facet([[p[0]-r,.03,p[2]-r],[p[0]+r,.03,p[2]-r],[p[0]+r,.03,p[2]+r],[p[0]-r,.03,p[2]+r]],'#bdeeff',.75*max(0,1-t*1.2-k*.035),6,true,[-1,-1,1,1])
}
function bolt(a,b,seed,k){
 mode(true);let p=a;const n=11,side=norm(cross(sub(b,a),cam.F));
 for(let i=1;i<=n;i++){const u=i/n,q=add(lerp3(a,b,u),mul(side,i<n?(rand(seed+i)-.5)*.22*hypot(...sub(b,a))/3:0));beam(p,q,.9,'#59c4ff',.30*k,9);beam(p,q,.12,'#ffffff',k,3);if(i===4||i===7)beam(q,add(q,add(mul(sub(b,a),.13),mul(side,(rand(seed+i*3)-.5)*9))),.07,'#d8f4ff',.8*k,2);p=q}
}
// A ribbon of light behind a fast limb, sampled back through scene time.
function trail(f,index,tip,root,c,k=1){
 const path=[];let n=f.n;
 for(let j=0;j<7;j++){while(n>START[f.cut]&&frame(n).t>f.t-j*.028+.001)n--;const a=frame(n).actors[index];if(!a||frame(n).cut!==f.cut)break;const t=rig(a).tips;path.push([t[tip],lerp3(t[root],t[tip],mix(.62,.97,j/6))])}
 if(path.length<3)return;mode(true);
 const cr=(P,i,u)=>{const g=j=>P[min(P.length-1,max(0,j))],o=[0,0,0],[a,b,d,e]=[g(i-1),g(i),g(i+1),g(i+2)];for(let q=0;q<3;q++)o[q]=.5*(2*b[q]+(d[q]-a[q])*u+(2*a[q]-5*b[q]+4*d[q]-e[q])*u*u+(3*b[q]-a[q]-3*d[q]+e[q])*u*u*u);return o},A=path.map(q=>q[0]),B=path.map(q=>q[1]),m=(path.length-1)*4;
 for(let i=0;i<m;i++){const at=(P,j)=>cr(P,floor(j/4),(j%4)/4),a=1-i/m,v=min(1,hypot(...sub(at(A,i),at(A,i+1)))*14);facet([at(A,i),at(B,i),at(B,i+1),at(A,i+1)],c,.40*a*v*k,0,true);beam(at(A,i),at(A,i+1),.02,'#ffffff',.85*a*v*k,1.6)}
}
function gunfire(f,r,i){
 const a=f.actors[i],t=f.t*9+i*.37,u=t-floor(t);if(a.prop!==2||a.aim<.9)return;
 const m=r.tips.muzzle,g=r.B[17],d=[g[2],g[6],g[10]];mode(true);
 if(u<.42){const k=1-u/.42;glow(m,.95,'#ff9a2a',.75*k);glow(m,.30,'#fff6d8',k);for(let j=0;j<6;j++){const s=add(m,add(mul(d,.25+.5*rand(j+floor(t)*3)),[(rand(j+floor(t))-.5)*.5,(rand(j+floor(t)*5)-.5)*.5,(rand(j*3+floor(t))-.5)*.5]));beam(m,s,.05,'#ffe7a8',.9*k,2,4)}}
 const s=add(m,mul(d,u*16));beam(s,add(s,mul(d,-2.2)),.02,'#ffd98a',.85,1.6,4)
}
const pal=(...v)=>v;
// ---- One frame.
function mood(c,f,since,lit){
 const place=c.place,big=c.moon>1.2,pulse=.5+.5*cos(f.n*.175),night=1-c.dark,quick=place==='roof'&&c.n<=28?.60:1,sky=big?.66+.10*lit:quick*(.84+.30*lit)*(place==='hall'?1:night);
 ether={moon:c.moon,sky:[sky,sky,sky*1.04,1],set:[1,1,1,1],fog:[.030,.075,.105,.0045]};
 let o={warm:[.92,.455,.15,.22],cool:[.53,.79,.92],fog:[.03,.075,.105,.004],dim:big?1-c.dark:1-c.dark*.62};
 if(place==='yard'){ether.set=[1.10,1.10,1.12,1].map(x=>x*night*(1+.35*lit));o.warm[3]=.62}
 if(place==='hall'){const k=1.16*night+.05;ether.set=c.alarm?[.66*k,.72*k,.94*k,1]:[k,k,k,1];ether.fog=[.018,.045,.070,.010];o.fog=[.018,.045,.07,.008];o.warm=c.alarm?pal(1,.24,.16,.40+.75*pulse):pal(.92,.455,.15,.75*night+.05)}
 if(place==='city'){ether.fog=[.050,.135,.180,.0062];o.fog=[.05,.13,.17,.002]}
 if(place==='roof'||place==='perch'){ether.set=[1.5,1.5,1.55,1].map(x=>x*(1+.5*lit));ether.fog=[.040,.105,.145,.0052]}
 if(lit)o.cool=o.cool.map(x=>x*(1+.8*lit));
 if(c.place==='roof'||c.place==='perch'){o.dim*=1.42;o.cool=o.cool.map(x=>x*1.18)}
 dress(o)
}
function drawActors(f,rigs,c){
 mode(true);
 for(const a of f.actors){const y=c.place==='perch'?.565:.015,h=max(0,a.pos[1]-y-.2),r=.62+.25*h,k=.62*exp(-h*.55);if(c.place!=='city'&&!light.mono)facet([[a.pos[0]-r,y,a.pos[2]-r],[a.pos[0]+r,y,a.pos[2]-r],[a.pos[0]+r,y,a.pos[2]+r],[a.pos[0]-r,y,a.pos[2]+r]],'#010409',k,5,false,[-1,-1,1,1])}
 f.actors.forEach((a,i)=>actor(a,rigs[i]));if(f.cape)cape(f.cape);
 mode(true);
 f.actors.forEach((a,i)=>{
  const t=rigs[i].tips,H=rigs[i].B[2],face=-(H[2]*cam.F[0]+H[6]*cam.F[1]+H[10]*cam.F[2]);if(face<.12)return;
  const g=a.glow*smooth(face,.12,.5);if(a.kind===0){glow(t.eye,.17,'#00caff',.42*g);glow(t.eye,.46,'#4fdcff',.55*g,1,.05);if(a.glow>1.08)glow(t.eye,1.1,'#9fefff',(a.glow-1)*1.3*smooth(face,.2,.6),1,.03)}
  else if(a.kind!==4)glow(t.eye,.15,SUIT[a.kind]&&a.kind===3?'#ff6a1c':'#ff9a30',.34*g)
 })
}
function stagecraft(c,f,rigs,since,hitT,p){
 const fx=c.fx,k=f.k,me=f.actors[0],tips=rigs[0]?.tips;mode(true);
 if(c.debris&&(hitT>=0)){const q=p||me.pos;chunks([q[0],max(.1,q[1]*.5),q[2]],hitT,c.debris,c.place==='hall'?5:7,f.cut,4.6)}
 mode(true);
 if(fx==='search'||fx==='shade')for(const s of [-1,1]){const a=sin(f.clock*.9+s)*.5,o=[s*11,8.5,-15],e=[s*2+a*9,0,2+a*3];beam(o,e,2.6,'#cfeeff',.16,2,4,true,.05);glow(o,.9,'#e8f8ff',.8);facet([[e[0]-1.9,.02,e[2]-1.3],[e[0]+1.9,.02,e[2]-1.3],[e[0]+1.9,.02,e[2]+1.3],[e[0]-1.9,.02,e[2]+1.3]],'#bfe6fa',.32,5,true,[-1,-1,1,1])}
 if(fx==='crates')rigs.forEach((r,i)=>{if(f.actors[i].kind===4)thing(PROP.crate,5,[lerp3(r.tips.handL,r.tips.handR,.5)[0]+.25,.95,r.tips.chest[2]],90,[.62,.42,.5])});
 if(fx==='crater'){crater(p||[me.pos[0],0,me.pos[2]],hitT,max(0,since));puff(p||me.pos,hitT,22,2.6,'#6b7d88',.34,f.cut)}
 if(fx==='dust'||fx==='smash')puff([me.pos[0],0,me.pos[2]],k/24+.05,18,1.8,c.place==='hall'?'#7c7468':'#6b7d88',.34,f.cut);
 if(fx==='smash'||fx==='wreck'){const e=frame(START[f.cut]+c.n-1).actors[0].pos;for(let i=0;i<5;i++){const a=PI*(.95+i*.28),r=1.45+.55*rand(i+f.cut);thing(PROP.crate,5,[e[0]+cos(a)*r,0,e[2]+sin(a)*r],i*47,[.95,.62,.7])}mode(true)}
 if(fx==='guns'||fx==='bullets'||fx==='deflect'||fx==='rope')f.actors.forEach((a,i)=>gunfire(f,rigs[i],i));
 if(fx==='bullets')for(let i=0;i<9;i++){const x=5.2-46*(f.t+.09-i*.021),y=1.02+.62*rand(i+2),z=(rand(i+5)-.5)*1.1;if(x>6||x<-14)continue;beam([x,y,z],[x+1.9,y,z],.028,'#cfeeff',.55,1.4,4);glow([x,y,z],.075,'#ffe6a6',1);glow([x,y,z],.34,'#ffb347',.45);for(let j=1;j<4;j++)glow([x+j*.42,y,z],.11+.035*j,'#bfe8ff',.30-.06*j,6)}
 if(fx==='deflect')for(let i=0;i<5;i++)sparks(add(me.pos,[.55,.1+.55*rand(i),(rand(i+3)-.5)*.9]),f.t+.12-i*.075,16,'#ffc46a',i*31,5);
 if(fx==='hook'&&tips&&f.t>0){const h=tips.handR,e=add(h,mul(norm([.55,1.5,-1.1]),f.t*46));beam(h,e,.02,'#cfefff',.95,2,0);glow(h,.7,'#6fe0ff',max(0,1-f.t*4));sparks(h,f.t,22,'#bff2ff',5,4);thing(PROP.block,0,e,f.t*900,[.12,.12,.3])}
 if(fx==='wire'){const u=min(1,(k+2)/9),a=[1.2,1.2,0],b=[0,12.4,-17.6],e=lerp3(a,b,u);beam(a,e,.03,'#d8f4ff',.95,2.4);glow(e,.6,'#8fe6ff',.8);if(u===1)sparks(b,(k-7)/24,30,'#ffc46a',9,6)}
 if(fx==='rope'&&tips){const h=tips.handR;beam(h,[h[0]*.2,h[1]+16,h[2]-.8],.018,'#cfe8f4',.9,1.8);if(me.kind!==0)return}
 if(fx==='rope'){const h=rigs[0].tips.handR;beam(h,[h[0],h[1]+16,h[2]],.018,'#cfe8f4',.9,1.8)}
 if(fx==='splash')rigs.forEach((r,i)=>{for(const q of ['footL','footR']){const t=r.tips[q];if(t[1]<.13)for(let j=0;j<9;j++){const a=rand(j+f.n)*6.28,s=.12+.35*rand(j*3+f.n);beam([t[0],.03,t[2]],[t[0]+cos(a)*s,.03+s*.7*rand(j),t[2]+sin(a)*s],.012,'#cfeefc',.6,1.2,4)}}});
 if(fx==='pane'){for(let i=0;i<4;i++){const x=.7+i*.95;facet([[x,.10,-1.5],[x+.86,.10,-1.5],[x+.86,.10,1.5],[x,.10,1.5]],'#ffb765',.42,0,true)}glow([2.6,.3,0],2.4,'#ff9a45',.40);beam([2.6,.1,0],[2.6,5,0],2.4,'#ffb060',.13,2,4);thing(PROP.block,7,[2.6,.05,1.56],0,[4.2,.18,.14]);thing(PROP.block,7,[2.6,.05,-1.56],0,[4.2,.18,.14])}
 if(fx==='glass'){for(let i=0;i<64;i++){const t=f.t+.02,a=rand(i)*6.28,v=1.2+3.4*rand(i+3),q=max(0,t),y=me.pos[1]+.9+1.4*rand(i+7)+(rand(i+2)*3)*q-4.9*q*q*(.6+.4*rand(i)),r=.05+.17*rand(i+11),o=[cos(a)*(.3+v*q),y,sin(a)*(.3+v*q)],R=mm(MV(...o),RX(i*50+q*500*rand(i+1)),RY(i*80+q*380));facet([at(R,[-r,0,-r*.4]),at(R,[r,0,-r*.7]),at(R,[r*.2,0,r])],i%3?'#8fdcf5':'#e9fbff',.55+.4*abs(R[5]),0,true)}for(const s of [-.8,0,.8])beam([s,11,0],[s*2.4,0,1],1.5,'#8fd8f5',.15,2,4,true,.03)}
 if(fx==='girder')thing(PROP.girder,7,[0,5.05,0],0,[11,.55,.5]);
 if(fx==='lamp'){const q=frame(f.n).aim;for(const s of [-3.6,3.6]){const o=[s,q[1]+1.6,q[2]];if(k<4)glow(o,2.6,'#ffb45a',.9*(1-k/4));sparks(o,(k-1)/24,46,'#ffc46a',f.cut+s,7)}}
 if(fx==='smoke'||fx==='wreck')for(let i=0;i<16;i++){const a=i*2.4,r=1+2.6*rand(i);glow([cos(a)*r+.4*sin(f.clock*.7+i),.35+.9*rand(i+3),sin(a)*r],1.15,c.alarm?'#5a3a3c':'#4a5a66',.15,5,.7,false)}
 if(fx==='charge'&&tips){const h=tips.handR,u=k/c.n;glow(h,.30+.55*u,'#27c8ff',.35+.35*u);glow(h,.10+.12*u,'#ffffff',.5+.4*u);for(let i=0;i<34;i++){const a=rand(i)*6.28,e=(rand(i+4)-.5)*3,r=1.7*wrap(rand(i+9)-u*1.8,1),d=[cos(a)*r,e*r*.5,sin(a)*r];beam(add(h,d),add(h,mul(d,1.22)),.014,'#a8f0ff',.8*(1-r/1.7)+.1,1.4)}const e=floor(k/3);for(let i=0;i<3;i++)bolt(h,add(h,[(rand(i+e)-.5)*.9,(rand(i*3+e)-.3)*.9,(rand(i*5+e)-.5)*.9]),e*7+i,.34)}
 if(fx==='skid'&&tips)for(const q of ['footL','footR','handL'])sparks([tips[q][0]+.1,.05,tips[q][2]],wrap(f.t*3+q.length*.1,.4),20,'#ffc46a',f.n*3+q.length,5);
 if(fx==='strike'&&k>=3&&k<11)bolt([9,42,-26],[11.6,6,-8.2],floor(k/3)*13,[1,.85,.68,.52,.38,.26,.16,.08][k-3]);
 if(fx==='police')for(const [s,col] of [[-1,'#ff2a2a'],[1,'#2a6bff']]){const q=pow(max(0,sin(f.clock*6.5+(s>0?PI:0))),2);glow([s*9,2.4,7],9,col,.40*q);glow([s*9,.6,-9],7,col,.30*q)}
 if(fx==='drops'&&p&&since>=0){for(let i=0;i<70;i++){const a=rand(i)*6.28,e=rand(i+3)*2-1,s=(.3+2.1*rand(i+6))*(1-exp(-(hitT*3+since*.04+.15))),q=[p[0]+cos(a)*s,p[1]+e*s*.8-1.2*hitT*hitT,p[2]+sin(a)*s];glow(q,.012+.022*rand(i+8),'#e6faff',.95,5);beam(q,lerp3(q,p,.06),.01,'#aee9ff',.5,1,4)}}
 // Sparks and trails follow every blow without being asked.
 if(c.strike&&p&&since>=0)sparks(p,hitT+since*.004,c.sound==='clang'?64:34,c.sound==='clang'?'#ffc05a':c.limb?'#9fefff':'#ff9a5a',f.cut*7,c.sound==='clang'?7.5:4.6);
 if(c.limb&&f.t<.25)trail(f,0,c.limb,c.limb==='footR'?'kneeR':c.limb==='handR'?'elbowR':'elbowL','#5fe0ff');
 f.actors.forEach((a,i)=>{if(a.kind&&a.prop===1&&(c.theirs==='baton'||fx==='swing')&&i===(c.actorsFoe??(f.actors[0].kind?0:1)))trail(f,i,'baton','grip','#ffae5a')});
 if(c.theirs&&c.theirs!=='baton'&&!c.limb)trail(f,1,c.theirs,c.theirs==='footR'?'kneeR':'elbowR','#ff9a5a')
}
function panels(c,f){
 mode(false);poly([[0,0],[W,0],[W,H],[0,H]],'#04080f');spot(1300,200,900,900,'#1b6a8a',.5,3,false);spot(300,900,800,800,'#7a2a1a',.45,3,false);
 const S=[[[26,26],[520,26],[404,1054],[26,1054]],[[552,26],[984,26],[868,1054],[436,1054]],[[1016,26],[1448,26],[1332,1054],[900,1054]],[[1480,26],[1894,26],[1894,1054],[1364,1054]]],from=[[0,-1],[0,1],[0,-1],[1,0]];
 f.actors.forEach((a,i)=>{
  const q=f.k-i*8;if(q<0)return;
  const e=q>=5?0:pow(1-(q+1)/6,2)-.05*sin(q*1.3),slam=f.k>=32?max(0,1-(f.k-32)/12):0,dx=from[i][0]*1100*e+(rand(f.n+i)-.5)*20*slam,dy=from[i][1]*1150*e+(rand(f.n+i+9)-.5)*20*slam,P=S[i].map(([x,y])=>[x+dx,y+dy]),cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cy=430+dy,T=TONES[[0,2,1,3][i]];
  cutout(P);mode(false);burstPage({ray:T.paper,paper:T.deep,deep:'#03070e'},cx,cy,(f.k>>1)+i*5,22);flush();
  const r=rig({...a}),h=r.tips.head,az=(i?-1:1)*(66-q*.35),d=1.55-.004*q;look(add(h,[sin(az*D)*d,-.10,cos(az*D)*d]),add(h,[0,-.10,0]),42,i%2?4:-4,[cx/960-1,1-cy/540]);
  actor(a,r);if(!i&&f.cape)cape(f.cape);mode(true);glow(r.tips.eye,.42,i?'#ff8a30':'#27c8ff',.6,1,.08);
  mode(false);radial(cx,cy,430,30,T.ray,.30,(f.k>>1)+i*11);if(q<4)poly(P,'#ffffff',.26*(1-q/4),ADD);if(slam)splashLight(cx,cy-40,300,[0,2,1,3][i],.22*slam,i*7);
  uncut();mode(false);strokePage(P,'#02050a',24);strokePage(P,'#f2fbff',9)
 })
}
function paint(n){
 const f=frame(n),ci=f.cut,c=cuts[ci],k=f.k,since=c.hit<0?-1:k-c.hit,inked=c.ink>0&&since>=0&&since<c.ink,T=TONES[c.tone],strike=c.storm>=0&&k>=c.storm?[1,.80,.58,.40,.26,.15,.07][k-c.storm]||0:0;
 const p=contact(ci),hitT=c.hit>=0?(since>=0?f.t:-1):f.t+.02;
 open();mood(c,f,since,strike);look(f.eye,f.aim,f.fov,f.roll);
 const spotAt=p?onPage(p):[960,500,1],seen=p&&spotAt[2]>.1?spotAt:[960,500,1];
 let end={uSeed:n%97};
 if(c.fx==='panels'){dress({warm:[1,.4,.2,.5]});panels(c,f)}
 else if(c.fx==='end'){look(f.eye,f.aim,f.fov,0);sky();build(SET.city,3,null,f.clock);rain(f.clock);mode(false);title(99,1);end.uFade=max(0,1-k/18)}
 else{
  const rigs=f.actors.map(a=>rig(a));
  if(inked){light.mono={lit:T.lit,mids:MIDS};mode(false);burstPage(T,seen[0],seen[1],n>>1);flush()}else scenery(c.place,c,f.clock);
  if(strike&&!inked&&c.place!=='hall'&&c.fx!=='strike'){const u=norm([cam.F[0],0,cam.F[2]]),o=add(cam.E,add(mul(u,120),mul(cam.R,26*(ci%2?1:-1))));bolt([o[0],75,o[2]],[o[0]+cam.R[0]*14,6,o[2]+cam.R[2]*14],ci*9+(k-c.storm>2?50:0),strike)}
  drawActors(f,rigs,c);
  if(!inked){
   if(rigs.length||c.fx)stagecraft(c,f,rigs,since,hitT,p);
   mode(true);if(c.place!=='hall'){rain(f.clock,c.place==='roof'?1.35:c.place==='city'?.8:1);if(c.place!=='city'&&f.eye[1]<9)ripples(f.clock)}
   else for(let i=0;i<70;i++){const L=9,C=add(cam.E,mul(cam.F,3.5)),q=[0,1,2].map(j=>C[j]-L/2+wrap(rand(i*3+j)*L*5+[.12,-.10,.07][j]*f.clock*(1+rand(i))-C[j],L));glow(q,.010+.012*rand(i+5),'#ffe2bd',.35*(1-c.dark*.6),5)}
   if(c.alarm)for(const s of [-1,1]){const a=n*.175+(s>0?PI:0),o=[s*6.6,8.4,-5],q=pow(max(0,cos(a)),2);glow(o,3.2,'#ff2a18',.18+.55*q);if(q>.03)beam(o,[o[0]+sin(a)*16-s*4,0,o[2]+6],3.4,'#ff3a22',.26*q,2,4,true,.05)}
  }
  mode(false);const beat=n>>1;
  if(c.burst){const e=c.hit<0?1:since<0?0:max(0,1-(since-c.ink)/9);if(inked)radial(seen[0],seen[1],420,54,'#04070d',1,beat,false);else if(e>0)radial(seen[0],seen[1],440,58,'#dff6ff',c.burst*e*.36,beat)}
  if(c.streak&&!inked)streaks(c.angle,34,'#d3f2ff',.26*c.streak,beat);
  if(since>=0&&!inked&&(c.ink||c.strike||c.wake<0)){const q=since-c.ink,big=c.ink||c.wake<0;splashLight(seen[0],seen[1],c.wake<0?420:c.fx==='crater'?190:big?300:125,c.wake<0?0:c.strike&&!c.limb&&c.sound!=='clang'?2:c.tone,max(0,1-q/(big?6:4))*(big?.72:.62),ci)}
  if(c.fx==='title'){title(k,1)}
  if(inked)end={...end,uDots:.12,uVig:.12,uContrast:0,uBloomK:.25,uSat:1.05}
 }
 // Finishing moves.
 const age=since<0?99:since,after=since-c.ink,centre=[seen[0]/W,1-seen[1]/H];
 end.uCentre=centre;end.uSplit=.0012+.020*c.split*exp(-age*.33);end.uRush=c.rush+(c.strike||c.shock?.10*exp(-age*.45):0);
 if(c.shock&&age<14)end.uShock=[.03+age*.062,.10+.004*age,.045*c.shock*(1-age/14)];
 const before=ci>0?cuts[ci-1].whip:0,left=c.n-1-k,w=c.whip&&left<3?3-left:before&&k<2?2-k:0;end.uWhip=w?[.050*w,0]:c.streak&&!inked?[cos(c.angle*D)*.007*c.streak,-sin(c.angle*D)*.007*c.streak]:[0,0];
 const flash=c.flash*(since>=0&&after>=0?max(0,1-after/4):0);end.uFlash=[...hex(c.wake<0?'#27c8ff':T.glow),flash];
 if(!inked){if(c.place==='yard'){end.uGain=[1.05,1,.97];end.uShade=[0,.007,.018]}else if(c.alarm){end.uGain=[1.08,.96,1.0];end.uShade=[.010,.002,.020]}else end.uShade=[0,.008,.020]}
 if(c.still&&c.wake>=0){end.uSat=.45;end.uVig=.85}
 if(n>=COUNT-6)end.uFade=0;
 develop(end);
 if(c.word&&since>=0&&since<19){mode(false);word(c,sideOf(ci,p),since);flush()}
}
function title(k,a){spot(960,500,1250,330,'#01060d',.62*min(1,(k+1)/3),5,false);const pop=k<1?1.5:k<2?1.12:k<3?.97:1+.0004*k;sheet(960,500,900*pop,225*pop,0,[0,.75,1,1],a*min(1,(k+1)/2));spot(960,500,1100*min(1,k/6),7,'#9fefff',.7*max(.25,1-k/40));if(k<14)splashLight(960,500,560,0,1-k/14,3)}
