// One finished frame. paint(n) can draw any frame, in any order.
const wrap=(x,l)=>x-floor(x/l)*l,PART_=1236,TOUCH_=1104;
const s_=(f,a,b)=>f.shot>=a&&f.shot<=b;
// ---- The small cloud. Puffs of flat light and shade, and its private rain.
function cloudlet(p,s,f,o={}){
 const P=[[0,.02,0,.155],[-.13,-.005,.02,.105],[.14,0,-.01,.115],[-.05,.07,-.03,.105],[.065,.06,.03,.10],[-.21,-.02,-.01,.065],[.225,-.02,.02,.070],[.02,-.02,.08,.085]];
 P.forEach(([x,y,z,r],i)=>{const k=1+.05*sin(f*.07+i*1.7),t=o.pull||0;stamp(SETS.puff,[mm(MV(p[0]+x*s,p[1]+y*s*(1+t*3.0*max(0,y+.02)*8)+t*.5*max(0,y)*s,p[2]+z*s),SC(r*s*k*(1-.25*t),r*s*.80*k*(1+t*1.4),r*s*k))],{tint:o.tint||[.86,.90,.98],line:.8,ghost:o.ghost})})
}
function drizzle(p,s,f,k,floorY=0,n=26,c='#d8f0fa'){
 mode(true);for(let i=0;i<n;i++){const x=p[0]+(rand(i)-.5)*.42*s,z=p[2]+(rand(i+40)-.5)*.24*s,h=p[1]-.06*s-floorY,u=wrap(f*.055/max(.4,h)*1.35+rand(i+80),1),y=p[1]-.06*s-u*h;if(y<floorY)continue;beam([x,y,z],[x,y-.055,z],.0042,c,.75*k,1.1,0,false)}
}
// ---- Force. Amber runs in from the point of contact to the collarbone. Going
// out, it runs the other way.
function current(r,arm,f,k,way,o={}){
 if(k<=0)return;mode(true);const j=arm,M_=r.M,P=[r.palm(j),[M_[10+j][3],M_[10+j][7],M_[10+j][11]],[M_[8+j][3],M_[8+j][7],M_[8+j][11]],[M_[6+j][3],M_[6+j][7],M_[6+j][11]],at(M_[1],[0,.30,.06])],L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+len(sub(P[i],P[i-1])));const T=L[L.length-1],pt=d=>{d=min(T-.0001,max(0,d));let i=1;while(L[i]<d)i++;return lerp3(P[i-1],P[i],(d-L[i-1])/(L[i]-L[i-1]))};
 const reach=o.reach??1;
 for(let n=0;n<5;n++){const off=(n-2)*.013,ph=rand(n+3);let prev=null;for(let i=0;i<=22;i++){const u=i/22;if(u>reach)break;const p=pt(u*T),to=norm(sub(cam.E,p)),q=pt(min(1,u+.03)*T),sd=norm(cross(sub(q,p),to)),w=add(p,add(mul(to,.062),mul(sd,off*(1+.5*sin(u*9+n*2+f*.25))+.004*sin(u*31+f*.5+n))));const d=wrap(u*2.2-way*f*.085+ph,1),a=k*(.25+.75*pow(1-abs(d*2-1),2));if(prev){beam(prev,w,.0046,n%2?'#ffc94a':'#ff9d1c',a,1.3,0,false);beam(prev,w,.022,'#ff9a20',a*.22,3,4,true)};prev=w}}
 glow(P[0],.16,'#ffb340',.35*k)
}
// One clear ring of pressed air round Veer's fist. Never flame.
function pressure(p,ax,r,k,flat=0){
 if(k<=0)return;mode(true);const x=norm(cross(ax,[0,1,0])),y=cross(x,ax),N=40,pt=(i,s)=>{const t=i*2*PI/N;return add(p,add(mul(x,cos(t)*r*s),mul(y,sin(t)*r*s)))};
 for(let i=0;i<N;i++){const a=(.55+.45*sin(i*.9))*k;beam(pt(i,1),pt(i+1,1),.010*(1-flat*.5),'#eafcff',.85*a,1.4,0,false);facet([pt(i,1),pt(i+1,1),pt(i+1,.84),pt(i,.84)],'#bfeaf5',.20*k);beam(pt(i,.84),pt(i+1,.84),.004,'#ffffff',.5*a,1,0,false)}
}
function steam(p,t,n,r,c='#ffffff',a=.5){if(t<0||t>1)return;mode(true);for(let i=0;i<n;i++){const q=rand(i)*6.28,u=min(1,t*(1+.4*rand(i+5)));glow([p[0]+cos(q)*r*u*.6,p[1]+u*r*(1+rand(i+2)),p[2]+sin(q)*r*.4*u],r*(.25+.5*u),c,a*(1-u),5,1,false)}}
// ---- Light and weather for each place.
function mood(f){
 const s=f.shot,p=f.place,o={};if(p===1&&s===29){streetMood(f);return}
 if(p===1)dress({at:[1.8,.6,-.4],reach:6.4,fog:[.86,.86,.80,.0030],sky:0,...o})
 else if(p===2)dress({key:norm([-.55,.80,-.35]),at:[.1,1,0],reach:.85,keyC:[1.06,1.0,.90],shade:[.60,.66,.76],skin:[.66,.56,.58],sky:0})
 else if(p===4)roofMood(f);else if(p===5)raceMood(f);else if(p===6)orbitMood(f);else if(p===8)cloudMood(f);
 else if(p===3)dress({at:[f.eye[0]+.2,1.4,-1],reach:7,fog:[.86,.86,.80,.0030],sky:0})
 else dress(o)
 if(s===5)dress({at:[-.4,.9,0],reach:2.4,fog:[.90,.86,.74,.010],sky:0,key:norm([.50,.72,.50]),keyC:[1.10,.90,.58],shade:[.78,.60,.44],skin:[.80,.58,.44],rimC:[.42,.30,.12],cast:.0,face:1})
}
function landingScene(f){
 const t=f.f,q=f.extra;stamp(SETS.harbour,[ONE],{line:0,bias:3});stamp(SETS.town,[ONE],{line:.8,bias:3});stamp(SETS.landing);
 const hit=t>=1302?exp(-(t-1302)*.12)*sin((t-1302)*.9):0,B_=[[4.86,.68,1.05],[5.44,.42,.95],[4.36,.92,.9],[5.22,1.02,.85]];
 B_.forEach(([x,z,s],i)=>stamp(SETS.basket,[mm(MV(x,0,z),RZ(i===0?0:hit*9*(i%2?1:-1)),RY(i*40),SC(s*(i===0?1.15:1)))]))
}
function landingMarks(f,R){
 const t=f.f,sag=t<1262?0:t<1272?.62*smooth(t,1261,1271):.62*exp(-(t-1272)*.16)*cos((t-1272)*.42);mode(true,true);awning(max(-.18,sag),4.62,-.46,t*.05);
 // One orange goes on without him.
 if(t>=1264){const u=(t-1264)/30,T=.80;if(u<T){const p=[4.9+(6.75-4.9)*u/T,1.75+2.05*u-4.9*u*u*.62,-.9+(-3.55+.9)*u/T];stamp(SETS.orange,[mm(MV(...p),RX(u*500))])}}
}
function glass(t){ // The old square window, and its delayed tinkle.
 const wx=6.75,wy=1.35;if(t<1288)return;mode(true);const u=(t-1288)/30,c=[wx,wy+.52,-3.50];
 for(let i=0;i<11;i++){const a=i*.571+.2,r=.10+.07*rand(i),r2=.3+.25*rand(i+4);beam(add(c,[cos(a)*r,sin(a)*r,0]),add(c,[cos(a)*r2,sin(a)*r2,0]),.008,'#dff2f5',.9,1.2,0,false)}
 facet(Array.from({length:10},(_,i)=>{const a=i*.628,r=.12+.05*(i%2);return add(c,[cos(a)*r,sin(a)*r,.002])}),'#0d1420');
 for(let i=0;i<16;i++){const q=max(0,u-.06*rand(i+2)),y=c[1]+(rand(i)-.5)*.3+.5*rand(i+7)*q-4.9*q*q;if(y<.02)continue;const p=[c[0]+(rand(i+3)-.5)*(.3+1.2*q),y,c[2]+.1+1.1*q*rand(i+5)],s=.03+.04*rand(i+9),a=i*50+q*700;facet([add(p,[cos(a*D)*s,sin(a*D)*s,0]),add(p,[cos((a+130)*D)*s,sin((a+130)*D)*s,.02]),add(p,[cos((a+230)*D)*s,sin((a+230)*D)*s,0])],'#e8f8fa',.9)}
}
// Soft contact shadows stay beneath the heel and ball, even on a lifted
// toe. Fade them with clearance from the ground or the top of the crate.
function soleShadows(f,R){
 for(let i=0;i<R.length;i++)for(const j of [0,1]){
  const b=BUILDS[f.actors[i].kind],F=R[i].M[16+j],T=R[i].M[18+j];
  const a=at(F,[0,-b.ankle,-.042*b.foot]),z=at(T,[0,-.014,.057*b.foot]);
  const d=norm([z[0]-a[0],0,z[2]-a[2]]),side=[d[2],0,-d[0]];
  for(const u of [.13,.69]){
   const q=lerp3(a,z,u),height=f.place===4&&q[0]>4.72&&q[0]<5.5&&q[2]>-.45&&q[2]<.55?.45:0;
   const lift=abs(q[1]-height),strength=1-smooth(lift,.006,.125);
   if(strength<=0)continue;
   const r=(.082+lift*.35)*b.foot;
   const p=(x,y)=>add([q[0],height+.0036,q[2]],add(mul(side,x*r),mul(d,y*r*1.49)));
   facet([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],'#211d31',strength*.49,5,false,[-1,-1,1,1]);
  }
 }
}
function paint(n){
 const f=frame(n),t=f.f;if(n>=4764){titlePage(f);develop({uDots:0,uVig:.25,uBloomK:.1,uSeed:n%97});return}
 look(f.eye,f.aim,f.fov,f.roll);if(f.place===7)dress({});mood(f);direct(f);const ink_=inked(f);if(ink_)light.mono=ink_.lit;open();
 const R=f.actors.map(pose),end={uSeed:n%97};if(ink_){mode(false);burstPage(ink_,960,540,n>>1,ink_.at);flush()}else{if(f.place===7)barrelScene(f),solids=[];sky(t/30)}
 if(f.place===1&&!ink_)landingScene(f);
 f.actors.forEach(a=>actor(a,f.shot===18&&t>2676&&!a.kind?{tint:mix3c([1,1,1],[1.75,1.5,1.2],smooth(t,2676,2696))}:{}));if(f.cape){cape(f);clasps(f.actors[0],R[0])}
 if(f.place===1&&f.shot!==29||s_(f,11,11)||s_(f,13,15)||s_(f,17,17))cloudlet(f.cloud,.78,t,{pull:f.place===4?smooth(t,2016,2070)*(1-smooth(t,2300,2310))*.9:0});if(f.place===2)wardScene(f);if(f.place===3)climbScene(f);if(f.place===4)roofScene(f);if(f.place===5)raceScene(f);if(f.place===6)orbitScene(f);if(f.place===7)barrelScene(f);if(f.place===8)cloudScene(f);
 if(f.shot===23&&f.place===4)shelterTin(f);if(s_(f,4,5))stamp(SETS.tin,[mm(MV(...f.extra.slice(0,3)),RY(90))]);if(f.shot===29&&f.place===1)stamp(SETS.phone,[mm(R[1].M[11],MV(0,-.085,.030))]);if(s_(f,6,9)){const h=R[3].M[11];if(t<1246||t>1290)stamp(SETS.phone,[mm(h,MV(0,-.075,.030),RY(0),RX(0),MV(0,-.02,0))])}
 if(f.actors[0]?.extra)0;
 mode(true,true);if(f.place===1)landingMarks(f,R);let after=null;if(f.shot===11)after=washing(f.extra[6],t);
 drawSolids(target.ms);flush();
 mode(true);if(!ink_&&(f.place===1||f.place===4))soleShadows(f,R);f.actors.forEach(creases);f.actors.forEach(visage);capeLines(f);flush();
 if(f.place===2)wardMarks(f,R);if(f.place===3){climbMarks(f,R);bubbleHead(f,R)}
 if(s_(f,4,5)){const wet=f.cloud[1];drizzle(f.cloud,.78,t,1,t>600?f.actors[1].pos[1]+.86:f.actors[1].pos[1]+.52);if(t>=660)outside(t)}
 if(f.shot===30)drizzle(f.cloud,.78,t,1,f.actors[1].pos[1]+.55);if(f.shot===29&&f.place===1)streetMarks(f);
 if(f.place===1&&t>=840&&t<1530){
  drizzle(f.cloud,.78,t,f.rain,f.actors[1].pos[1]+.55);glass(t);
  const a=f.actors[0],v=f.actors[2];
  if(t>=1066&&t<1126){const c=at(pose(v).M[11],[0,-.118,.01]),ax=norm(dir(pose(v).M[11],[0,-1,0])),sq=smooth(t,1103.5,1107);pressure(add(c,mul(ax,mix(-.05,.0,sq))),ax,mix(.20,.115,smooth(t,1070,1088))*(1+.9*sq),smooth(t,1066,1078)*(1-smooth(t,1108,1120)),sq)}
  if(a.flow>0)current(R[0],1,t,min(1,a.flow),1,{reach:smooth(t,1104,1126)});if(a.flow<0)current(R[0],1,t*1.6,1-smooth(t,1236,1243),-1);
  if(t>=1478)steam(R[0].palm(1),(t-1478)/26,7,.10)
 }
 if(after)after();if(f.place===4)roofMarks(f,R,end);if(f.place===5)raceMarks(f,R,end);if(f.place===6)orbitMarks(f,R,end);if(f.place===7)barrelMarks(f);if(f.place===8)cloudMarks(f,R,end);
 if(!ink_)accents(f,R,end);flush();end.uFocus=[f.focus||1,ink_?0:f.blur];const wh=whip(f);if(wh&&!ink_&&!(end.uShock)){end.uWhip=wh;end.uFocus=[1,0]}if(ink_)Object.assign(end,{uDots:.1,uVig:.1,uContrast:0});develop(end)
}

// The thin curtain of her rain, seen from under the cloth.
function outside(t){mode(true);for(let i=0;i<46;i++){const x=-.28+(rand(i)-.5)*.62,z=-.42-.10*rand(i+5),u=wrap(t*.060+rand(i+30),1),y=1.52-u*1.1;beam([x,y,z],[x,y-.07,z],.005,'#f4fbf4',.65,1.3,0,false)}}
// ---- The roof: late sun, then the shadow, then carmine from above.
function roofMood(f){
 const t=f.f,s=f.shot,sun={key:norm([.66,.50,.52]),keyC:[1.10,.95,.76],shade:[.52,.55,.72],skin:[.62,.51,.54],fog:[.92,.82,.68,.0032],sky:1,at:[1.2,.5,-.6],reach:7},
  dark={key:norm([.10,.96,-.24]),keyC:[.80,.43,.38],shade:[.33,.33,.48],skin:[.44,.35,.42],rim:norm([.2,.5,-.85]),rimC:[.55,.16,.13],bounce:[.05,.06,.12],fog:[.34,.13,.14,.0050],sky:2,skyTint:[1,1,1],at:[1.2,.5,-.6],reach:7,cast:.55};
 if(s<14){const q=s===12?{at:[3.4,1,0],reach:3.6}:{};dress({...sun,...q});return}
 if(s===14){const u=smooth(t,2096,2122),x=mix(9,-9,clamp((t-2086)/34)),m=(a,b)=>a.map((v,i)=>mix(v,b[i],u));dress({...sun,at:[4.1,.8,0],reach:3.2,ecl:[-1,.22,.10,-x],keyC:m(sun.keyC,[.86,.60,.52]),shade:m(sun.shade,dark.shade),skin:m(sun.skin,dark.skin),fog:m(sun.fog,dark.fog),skyTint:m([1,1,1],[.42,.28,.32]),rimC:m([.16,.20,.22],dark.rimC)});if(t>=2122)light.ecl=[0,0,0,999];return}
 dress({...dark,at:s===18?[0,.5,0]:[1.2,.6,-.4]})
}
function laser(a,b,k,o={}){ // Warm core, narrow gold falloff.
 if(k<=0)return;const w=o.w||.012;beam(a,b,w*6,'#ff9a1e',.30*k,4,4,true,.30*k);beam(a,b,w*2.4,'#ffc545',.75*k,2.4,0,true);beam(a,b,w,'#fffbe8',k,1.6,0,false)
}
function puddle(t,x,z){
 const edge=(a,r)=>[x+r*cos(a),.005,z+.65*r*sin(a)],center=edge(0,0);
 const point=(i,r)=>{const a=i*PI/24;return edge(a,r*(1+.07*sin(5*a)+.047*sin(8*a+.9)+.037*sin(3*a)))};
 for(let i=0;i<48;i++){
  facet([center,point(i,.172),point(i+1,.172)],'#374653',.69);
  facet([center,point(i,.166),point(i+1,.166)],'#9cc5ce',.73);
  if(i>26&&i<34||i>7&&i<15||i===40)beam(point(i,.164),point(i+1,.164),.0022,'#ffefd8',.81,.8,0,false);
 }
 // The reflected boot breaks up as the first drops hit the roof.
 for(let i=0;i<11;i++){
  const y=.009*i-.06,off=.010*sin(i*7+t*.13);
  beam([x-.112+off,.005,z+y],[x+.072+off,.005,z+y+.001],.007,'#824143',.3*(1-smooth(t,2008,2026)),.8,0,false);
 }
 for(const [j,t0] of [1992,1997,2003].entries()){
  const u=(t-t0)/26;if(u<=0||u>=1)continue;
  const wave=i=>add(edge(i*PI/18,.009+.12*sqrt(u)),[.028*sin(j*3.7),0,.013*cos(j*1.9)]);
  for(let i=0;i<36;i++)beam(wave(i),wave(i+1),.003,'#eaf6fa',.84*(1-u),.85,0,false)
 }
}
function roofMarks(f,R,end){
 const t=f.f,s=f.shot;mode(true);
 if(s===11||s===13||s===14&&t<2030)drizzle(f.cloud,.78,t,f.rain,f.actors[1].pos[1]+.56);
 if(s===11){ // The sheet drops, fills the lens, and is gone.
  const u=clamp((t-1668)/12);if(u>0)wipe(mix(-.2,1.15,u*u),-1,t)}
 if(s===12){
  if(t<1692)wipe(mix(.15,1.3,clamp((t-1680)/11)),1,t);
  const a=f.actors[0];if(a.flow>0)for(const j of [0,1])current(R[0],j,t,a.flow,1,{reach:smooth(t,1698,1716)});
  if(t>=1698&&t<1710){const q=f.extra,u=(t-1698)/12;for(let i=0;i<9;i++){const g=i*.7,d=[0,cos(g),sin(g)],p=[q[6]-.24,1.30,0];beam(add(p,mul(d,.10+.25*u)),add(p,mul(d,.18+.42*u)),.007,'#fff3d8',1-u,1.3,0,false)}}
  const k=band(t,1771,1774,1785,1788);if(k>0){const u=clamp((t-1778)/7),l=lerp3([.96,.04,0],[.33,.60,0],u),c=[cos(TURN*D),sin(TURN*D)],p=[SIGN_[0]+l[0]*c[0],SIGN_[1]+l[1],SIGN_[2]-l[0]*c[1]];for(const e of R[0].eyes)laser(e,p,k,{w:.008});glow(p,.55,'#ffd070',.8*k);glow(p,.12,'#ffffff',k);for(let i=0;i<14;i++){const g=rand(i+floor(t))*6.28,r=.15+.5*rand(i*3+t);beam(p,add(p,[cos(g)*r,sin(g)*r-.1,.1]),.012,'#ffcf66',k,1.3,0,true)}R[0].eyes.forEach(e=>{glow(e,.05,'#ffe9a8',k);glow(e,.22,'#ffb43c',.35*k)})}
  const ig=band(t,1754,1770,1784,1789);if(ig>0)R[0].eyes.forEach(e=>glow(e,.035,'#ffd05a',.8*ig));
  if(t>=1785&&t<1792){const c=[cos(TURN*D),sin(TURN*D)],P=l=>[SIGN_[0]+l[0]*c[0],SIGN_[1]+l[1],SIGN_[2]-l[0]*c[1]];beam(P([.9,.10]),P([.38,.55]),.03,'#ff9a3a',1-(t-1786)/6,2,0,true)}
 }
 if(s===13){
  if(t>=1860&&t<1880){for(let i=0;i<16;i++){const y=.35+1.25*rand(i),z=(rand(i+7)-.5)*.6,x1=f.actors[0].pos[0]-.25-.5*rand(i+2),l=(1.2+2.2*rand(i+5))*band(t,1860,1865,1874,1880);if(l>.05)beam([x1,y,z],[max(-2.3,x1-l),y,z],.022,i%3?'#ffc04a':'#fff2cf',.75,1.6,4,false)}
   if(t<1868)for(let i=0;i<8;i++)steam([-2.3-.1*i,.02,0],(t-1860)/12,3,.22,'#f2dcc0',.5)}
  if(f.actors[0].flow<0)current(R[0],1,t*1.4,-f.actors[0].flow,-1)
 }
 if(s===14){
  puddle(t,4.44,.30);
  if(t>=1984&&t<1992){const u=(t-1984)/8;beam([4.44,1.0-u+.01,.30],[4.44,1.08-u,.30],.009,'#dff4fb',1,2,0,false)}
  if(t>=2004&&t<2075){const y=t<2011?mix(.75,.20,(t-2004)/7):t<2020?.20+.004*sin(t):.20+.9*pow((t-2020)/30,2),q=[4.44,y,.30],r=.0068;const st=t<2011?1.7:1+.25*sin(t*.6);glow(q,r*1.45,'#21485c',1,7,st,false);glow(q,r*1.1,'#bfe9f4',1,7,st,false);glow(add(q,[-.003,.004,.002]),r*.35,'#ffffff',1,7,1,false)}
  for(let i=0;i<46;i++){const t0=2030+rand(i)*60,u=(t-t0)/30;if(u<0)continue;const y=.02+1.2*u*u+.3*u;if(y>2.6)continue;const p=[3.2+2.2*rand(i+3),y,-.7+1.4*rand(i+9)];beam(p,add(p,[0,.05+.05*u,0]),.006,'#d6f0f8',.8,1.2,0,false)}
 }
 if(s===15)skyfall(f);
 if(s===16)volley(f,R);
 if(s===18){
  const a=f.actors[0];
  for(let i=0;i<64;i++){const t0=2632+rand(i)*26,u=(t-t0)/30;if(u<0)continue;const r=.25+1.5*rand(i+4),g=i*2.4,y=.01+.35*u*u*(1+rand(i+1))+(t>2660?6*pow((t-2660)/30,2)*rand(i+2):0);if(y>7)continue;const p=[-.36+cos(g)*r,y,sin(g)*r*.8-.25];if(len(sub(p,cam.E))<.95)continue;if(i%3)glow(p,.009+.014*rand(i+8),i%2?'#3a2a2c':'#8a6a5a',1,7,.8,false);else beam(p,add(p,[0,.07+.10*u,0]),.006,'#e8c8c8',.8,1.3,0,false)}
  if(a.flow<0){current(R[0],0,t*1.5,-a.flow,-1);current(R[0],1,t*1.5,-a.flow,-1)}
  const m=(t-2664)/30;if(m>0&&m<2.2)for(let i=0;i<34;i++){const g=i*.9,r=(.3+3.4*(1-exp(-m*2.4)))*(.5+.6*rand(i));glow([-.36+cos(g)*r,.10+.55*rand(i+3)*min(1,m*1.4),sin(g)*r*.7-.3],.35+.75*m,'#b98a8a',.34*(1-m/2.2)*min(1,m*8),5,.6,false)}
  if(t>=2684){const d=f.actors[0].pos,k=smooth(t,2684,2700),n=f.n+1<4800?frame(f.n+1).actors[0]?.pos:null,v=n&&frame(f.n+1).shot===18?norm(sub(n,d)):[.4,.75,-.5];glow(d,1.9,'#ff9a2a',.42*k);for(let i=0;i<5;i++){const o=[(rand(i)-.5)*.5,-.7,(rand(i+6)-.5)*.5];beam(add(d,o),add(add(d,o),mul(v,-4-5*rand(i+2))),.07,i%2?'#ffb340':'#ffe3a0',.7*k,1.6,4,true)}}
  if(t>=2663&&t<2690){const d=f.actors[0].pos;for(let i=0;i<10;i++){const o=[(rand(i)-.5)*.5,-.9-.3*rand(i+3),(rand(i+6)-.5)*.5],l=(t-2663)*.10*(1+rand(i+1));beam(add(d,o),add(d,add(o,[-.35*l,-l,.12*l])),.02,i%2?'#ffb340':'#ffe3a0',.7*band(t,2663,2666,2682,2690),1.5,4,true)}}
 }
}
// A breadth of cloth across the lens: folds, stripe and hem.
function wipe(u,way,t){
 mode(false);const n=16,X=i=>(way<0?u*W-(n-i)*W/n*1.15:u*W+i*W/n*1.1-120),edge=y=>26*sin(y*.008+t*.5);
 for(let i=0;i<n;i++){const a=X(i),b=X(i+1),c=i%3===0?'#e3d5ba':i%3===1?'#efe4cc':'#e9dcc2';poly([[a+edge(0),-10],[b+edge(0),-10],[b+edge(540)*1.4,545],[a+edge(540)*1.4,545]],c);poly([[a+edge(540)*1.4,540],[b+edge(540)*1.4,540],[b+edge(1080),1090],[a+edge(1080),1090]],c)}
 const e=way<0?X(n):X(0);for(let y=0;y<1080;y+=60){const q=k=>e+(k<540?mix(edge(0),edge(540)*1.4,k/540):mix(edge(540)*1.4,edge(1080),(k-540)/540));poly([[q(y)-5,y],[q(y)+5,y],[q(y+60)+5,y+61],[q(y+60)-5,y+61]],'#2a1d22')}
}
// The bitten moon, and a spiral of sea going up into the throat.
function skyfall(f){
 const t=f.f,C_=[60,560,-1000],Z=norm(sub(f.eye,C_)),X=norm(cross([0,1,0],Z)),Y=cross(Z,X),P=(x,y,z=0)=>add(C_,add(add(mul(X,x),mul(Y,y)),mul(Z,z)));mode(true);
 const mc=[690,470],r=92,br=56,bx=mc[0]-62,by=mc[1]-34,N=44,pts=[];for(let i=0;i<N;i++){const a=i*2*PI/N,x=mc[0]+cos(a)*r,y=mc[1]+sin(a)*r,d=hypot(x-bx,y-by);if(d<br){const g=atan2(y-by,x-bx);pts.push([bx+cos(g)*br,by+sin(g)*br])}else pts.push([x,y])}
 const o=mc;for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N];const near=(q)=>{const d=hypot(q[0]-bx,q[1]-by);return d<br+.5};facet([P(...o,-500),P(...a,-500),P(...b,-500)],'#d9c3b8');beam(P(...a,-499),P(...b,-499),near(a)&&near(b)?7:4,near(a)&&near(b)?'#5a2a2c':'#f2ddd0',1,1.6,0,false)}
 // Redraw the bite cleanly over the fan.
 const bite=Array.from({length:30},(_,i)=>{const a=i*PI/15;return P(bx+cos(a)*br,by+sin(a)*br,-498)});facet(bite,'#2b1822');for(const [x,y,q] of [[mc[0]+34,mc[1]+20,13],[mc[0]+10,mc[1]+56,9],[mc[0]+52,mc[1]-26,10]])facet(Array.from({length:12},(_,i)=>P(x+cos(i*.5236)*q,y+sin(i*.5236)*q,-497)),'#c2a69c');
 const k=smooth(t,2196,2240),a=[-210,-26,-620],b=P(0,-20,60);if(k>0)for(let s=0;s<7;s++){let p=null;for(let i=0;i<=60;i++){const u=i/60;if(u>k)break;const h=pow(u,1.15),c=lerp3(a,b,h),rr=mix(95,16,pow(u,.55)),g=s*.9+u*13-t*.09,q=add(c,[cos(g)*rr,sin(g)*rr*.28,sin(g)*rr*.5]);if(p){beam(p,q,mix(15,6,u),'#2b4a5c',.55,1.5,0,false);beam(p,q,mix(8,3,u),s%2?'#9fd0d8':'#dff4f4',.9,1.1,0,false)}p=q}}
 if(k>0)for(let i=0;i<30;i++){const u=wrap(rand(i)+t*.008,1);const g=i*2.1+t*.05,q=add(lerp3(a,b,u),[cos(g)*70*(1-u),0,sin(g)*50*(1-u)]);glow(q,6*(1-.5*u),'#e9f6f4',.8*k,7,1,false)}
}
// Fire and water, thrown with everything they have. Both slide off.
function volley(f,R){
 const t=f.f,A=f.actors,H=[140,420,-940],o=i=>{const r=R[5+i];return lerp3(r.palm(0),r.palm(1),.5)};mode(true);
 const k=band(t,2322,2334,2386,2392),grow=smooth(t,2322,2342);if(k>0&&A.length>7){
  const fire=(i,c1,c2,c3,to,w,tw)=>{const a=o(i);let p=a,q2=a;const n=34;for(let j=1;j<=n;j++){const u=j/n;if(u>grow)break;const g=u*22-t*.9,wb=tw*u*(1-u*.6)*40,b=add(lerp3(a,to,u),[cos(g)*wb,sin(g)*wb*.7,0]),W_=mix(.5,w,u);beam(p,b,W_*1.35,c1,.85*k,3,0,false);beam(p,b,W_*.85,c2,.95*k,2,0,false);beam(p,b,W_*.35,c3,k,1.2,0,false);p=b}
   if(grow>=1){for(let j=0;j<16;j++){const g=-.5+rand(j+i*20)*2.6+(i?0:1.2),l=60+190*rand(j+floor(t/2)),e=add(to,[cos(g)*l*(i?1:-1)+40*(i?1:-1),sin(g)*l*.7+40,30]);beam(to,e,mix(9,3,rand(j)),j%2?c2:c3,.8*k,1.6,4,false)}glow(to,70,c2,.5*k)}};
  fire(0,'#8f2a12','#ff8a28','#fff0b0',add(H,[-190,10,0]),30,.7);fire(2,'#1e4a66','#63b9d8','#effcff',add(H,[40,-30,0]),24,.9)
 }
 // The wake: a pale ring, rolling out over the harbour.
 const u=(t-2388)/26;if(u>0&&u<1){const r=40+520*u;let p=null;for(let i=0;i<=46;i++){const a=i*PI/23,q=[H[0]-40+cos(a)*r,H[1]+40+sin(a)*r*.8,-900+760*u];if(p)beam(p,q,14*(1-u)+3,'#e8b8ac',.8*(1-u),2,0,false);p=q}}
 if(t>=2408&&t<2424){const c=at(R[1].M[11],[0,-.12,.01]),s=(t-2412)/12;pressure(add(c,[0,.05,0]),norm([.1,1,0]),.16+.9*max(0,s),band(t,2408,2412,2415,2424),clamp(s*2))}
 if(t>=2414&&t<2428){const q=(t-2414)/14,c=[1.45,1.98,.15];for(let i=0;i<12;i++){const g=i*.52,d=[cos(g),.35+.5*abs(sin(g)),sin(g)*.6];beam(add(c,mul(d,.2+1.1*q)),add(c,mul(d,.4+1.6*q)),.02,'#f4e2c8',1-q,1.5,0,false)}steam(c,q,9,.6,'#d9c3a8',.5)}
}
// Small per-frame facts that the drawings need.
function direct(f){const t=f.f,a=f.actors[0];f.fold=t<840?mix(.4,1,smooth(t,572,588)):t<2310?.4:1;if(!a||a.kind)return;
 if(f.shot===12)a.eyeGlow=band(t,1752,1770,1784,1790);if(f.shot===20)a.eyeGlow=band(t,2918,2930,2974,2982);if(f.shot===27)a.eyeGlow=band(t,3922,3940,4026,4040);
 if(f.shot===22)a.mirror=band(t,3222,3240,3262,3276)+band(t,3326,3336,3350,3360)*.6;
 if(t>=3790&&t<4500)a.scorch=t>=3836?0:t<3800?3:t<3811?2:t<3822?1:0;
 if(t>=4350)a.scorch=0}
// The press. Two inked frames on each great blow of the battle, nowhere else.
function inked(f){const n=f.n,t=f.f;if(n<3060||n>=4200)return null;const A={lit:[1,.93,.72],paper:'#ffb640',deep:'#8a2f12',ray:'#fff0c4'},B_={lit:[1,.90,.86],paper:'#ff5a3a',deep:'#5a1018',ray:'#ffd0b8'};
 const p=f.actors[0]&&pose(f.actors[0]);if(t>=3714&&t<3716)return {...A,at:onPage(p.palm(1))};if(t>=3097&&t<3099)return {...B_,at:onPage(p.head)};if(t>=4116&&t<4118)return {...A,at:onPage(p.palm(1))};return null}
function burstPage(T,cx,cy,seed,at_){const x=at_?at_[0]:cx,y=at_?at_[1]:cy;poly([[0,0],[W,0],[W,H],[0,H]],T.deep);spot(x,y,1500,1500,T.paper,1,5,false);spot(x,y,560,560,T.ray,.85,5,false);for(let i=0;i<26;i++){const a=(i+rand(i+seed%3))*2*PI/26,w=(.25+.5*rand(i+40))*PI/26,r=90+190*rand(i+9);poly([[x+r*cos(a),y+r*sin(a)],[x+2300*cos(a-w),y+2300*sin(a-w)],[x+2300*cos(a+w),y+2300*sin(a+w)]],T.ray,.40)}}
function speedLines(x,y,inner,n,c,a,seed){for(let i=0;i<n;i++){const t=(i+.8*rand(i+seed))*2*PI/n,w=.004+.012*rand(i+seed+31),r=inner*(.86+.75*rand(i+seed+77));poly([[x+r*cos(t),y+r*sin(t)*.82],[x+2100*cos(t-w),y+2100*sin(t-w)],[x+2100*cos(t+w),y+2100*sin(t+w)]],c,a,ADD)}}
function streaks(angle,n,c,a,seed){const s=sin(angle*D),t=cos(angle*D),R=(x,y)=>[W/2+x*t-y*s,H/2+x*s+y*t];for(let i=0;i<n;i++){const y=(rand(i+seed)-.5)*2300,e=min(1,abs(y)/420),x=(rand(i+seed+50)-.5)*2300,l=(380+1000*rand(i+seed+90))*(.35+.65*e),h=(1+4.4*rand(i+seed+17))*(.35+.65*e);poly([R(x-l/2,y),R(x+l*.2,y-h),R(x+l/2,y),R(x+l*.2,y+h)],c,a,ADD)}}
function accents(f,R,end){
 const t=f.f,s=f.shot,b=f.n>>1;if(f.place!==4&&f.place!==5&&f.place!==6)return;mode(false);
 if(s===18&&t>=2663&&t<2692)streaks(-62,22,'#ffd9b0',.16*band(t,2663,2667,2682,2692),b);
 if(s===19&&t<2884){const k=.5+.5*abs(sin(t*.07));streaks(-16,18,'#ffdccb',.10*k,b)}
 if(s===21&&t>=3099&&t<3122)streaks(36,26,'#cfe0ff',.20*(1-(t-3099)/23),b);
 if(s===25&&t>=3716&&t<3772){const p=onPage(R[0].palm(1));speedLines(p[0],p[1],300,40,'#ffe2a6',.24*(1-smooth(t,3716,3740)),b);streaks(0,26,'#dfe8ff',.20*band(t,3722,3732,3752,3774),b)}
 if(s===28&&t>=4118&&t<4134){const p=onPage(R[0].palm(1));speedLines(p[0],p[1],280,40,'#ffe2a6',.30*(1-(t-4118)/16),b)}
 const shock=(t0,x,y,k)=>{const u=t-t0;if(u>=0&&u<13)Object.assign(end,{uCentre:[x/W,1-y/H],uShock:[.03+u*.060,.13+.004*u,.007*k*(1-u/13)],uSplit:.008*k*exp(-u*.35)})};
 if(R[0]){const q=onPage(R[0].palm(1));shock(3716,q[0],q[1],1);shock(4118,q[0],q[1],1);if(s===21&&t>=3099&&t<3108)end.uRush=.05*(1-(t-3099)/9)}
 if(s===28&&t>=4158){const q=onPage(at(MAW,[0,0,-62]));shock(4162,q[0],q[1],1.1)}
}
function shelterTin(f){const t=f.f,x=f.extra,b=smooth(t,3470,3496);stamp(SETS.open,[mm(MV(...x.slice(6,9)),RX(0))]);if(!SETS.lid)SETS.lid=tinLid().cast();
 stamp(SETS.lid,[mm(MV(x[6],x[7]+.002+.050*b+.004*sin(t*2.3)*band(t,3462,3474,3520,3530),x[8]),RZ(7*b*sin(t*.9)),RX(11*b))])}
// ---- 29, at street level. The sun comes back across the roofs.
function streetMood(f){const u=smooth(f.f,4262,4312),x=mix(-34,16,u),m=(a,b)=>a.map((v,i)=>mix(v,b[i],u));dress({at:[-.4,.9,-1],reach:6,sky:0,key:norm([.60,.66,.46]),keyC:[1.08,.97,.84],shade:m([.34,.33,.48],[.50,.58,.74]),skin:m([.44,.36,.43],[.60,.52,.56]),skyTint:m([.52,.38,.42],[1,1,1]),fog:[...m([.44,.24,.24],[.90,.84,.74]),.0030],ecl:[-1,0,.15,-x-4],rimC:m([.35,.14,.12],[.16,.20,.22])});if(u>=1)light.ecl=[0,0,0,-999]}
function streetMarks(f){mode(true);const p=[-9,20,-30],k=.75+.25*sin(f.f*.5);glow(p,2.6,'#ffb640',.55*k);glow(p,.8,'#fff0c0',k);beam(add(p,[-2.4,0,0]),add(p,[2.4,0,0]),.16,'#ffe6a8',.7*k,1.3,1,true);beam(add(p,[0,-1.6,0]),add(p,[0,1.6,0]),.16,'#ffe6a8',.6*k,1.3,1,true)}
// Shutter blur. When the camera itself turns fast, the picture smears with it.
function whip(f){if(window.__still||f.n<1||f.n>=4764)return null;const g=frame(f.n-1);if(g.shot!==f.shot||g.place!==f.place||len(sub(g.eye,f.eye))>6)return null;
 const d=norm(sub(f.aim,f.eye)),keep=cam;look(g.eye,g.aim,g.fov,g.roll);const q=project(add(g.eye,mul(d,50)));cam=keep;if(q[3]<1)return [.10,0];const x=q[0]*.5,y=q[1]*.5,l=hypot(x,y);if(l<.030)return null;const k=min(.10,(l-.030)*.75+.008)/l*(f.shot===22?.4:1);return [-x*k,-y*k]}
