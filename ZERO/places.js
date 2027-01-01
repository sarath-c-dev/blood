// The places. Everything is modelled in ink-lined blocks, so the camera can go
// anywhere and the sun casts true shadows.
const SETS={};
const C={blue:'#7fa3b8',blueD:'#5f8299',cream:'#f0dfc0',creamD:'#d9c19a',clay:'#d98a62',rose:'#dba493',teal:'#5ea8a4',ochre:'#e0b063',white:'#f5ecdb',brass:'#c98f35',wood:'#9a6a48',woodD:'#6f4a36',pane:'#3c5a72',paneL:'#8fc3cf',ink:'#1c2036',sea:'#3f8f9f',leaf:'#4f8a5b',steel:'#71808f',red:'#c8513a'};
const M=(x,y,z,ry=0)=>ry?mm(MV(x,y,z),RY(ry)):MV(x,y,z);
const block=(c,x0,x1,y0,y1,z0,z1,col,o)=>c.box(M((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],col,o);
const inkline=(c,x0,x1,y0,y1,z0,z1)=>block(c,x0,x1,y0,y1,z0,z1,C.ink,{mat:6});
function pipe(c,p,q,r,col,o={}){const a=norm(sub(q,p)),x=norm(cross(a,abs(a[1])>.9?[1,0,0]:[0,1,0])),z=cross(a,x);c.loft([p,q].map(e=>({c:e,u:mul(x,r),v:mul(z,r),col,mat:3,...o})),{N:o.N||8})}
function rail(c,x0,x1,y0,y1,z,o={}){ // Brass, with posts.
 const n=max(1,Math.round(hypot(x1-x0,y1-y0)/1.15));pipe(c,[x0,y0+.96,z],[x1,y1+.96,z],.026,C.brass);pipe(c,[x0,y0+.52,z],[x1,y1+.52,z],.014,C.brass);
 for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),y=mix(y0,y1,i/n);pipe(c,[x,y,z],[x,y+.96,z],.018,C.brass);if(!o.plain)c.blob(M(x,y+1.0,z),[.036,.036,.036],{N:8,K:5,col:C.brass,mat:3})}
}
function windowOn(c,x,y,z,w,h,o={}){ // On a wall that faces +Z.
 const f=o.frame||C.white;block(c,x-w/2-.07,x+w/2+.07,y-.07,y+h+.07,z,z+.05,f);block(c,x-w/2,x+w/2,y,y+h,z+.045,z+.055,o.pane||C.pane,{mat:13});
 block(c,x-.018,x+.018,y,y+h,z+.05,z+.07,f);block(c,x-w/2,x+w/2,y+h*.5-.018,y+h*.5+.018,z+.05,z+.07,f);block(c,x-w/2-.12,x+w/2+.12,y-.12,y-.05,z,z+.14,f)
}
// One building of the far town. Front faces +Z. Detail stays coarse.
function house(c,x,y,z,w,h,d,col,seed){
 const r=i=>rand(seed*7.3+i);block(c,x-w/2,x+w/2,y-14,y+h,z-d,z,col);block(c,x-w/2-.25,x+w/2+.25,y+h,y+h+.4,z-d-.25,z+.25,r(1)>.5?C.white:C.creamD);
 const fl=max(1,floor(h/3.1)),nx=max(2,floor(w/2.3));
 for(let j=0;j<fl;j++)for(let i=0;i<nx;i++){const q=seed*13+j*5+i*3,px=x-w/2+(i+.5)*w/nx,py=y+j*3.1+.9;if(rand(q)<.14)continue;block(c,px-.48,px+.48,py,py+1.35,z,z+.05,rand(q+1)>.82?C.paneL:C.pane,{mat:13});
  if(z>-61){
   block(c,px-.55,px+.55,py-.072,py,z,z+.16,C.creamD);
   block(c,px-.025,px+.025,py,py+1.35,z+.05,z+.075,C.creamD);
   if(rand(q+12)>.42)block(c,px-.48,px+.48,py+.85,py+.9,z+.05,z+.08,C.creamD);
   if(rand(q+10)>.75)for(const side of [-1,1])c.box(M(px+side*.70,py+.68,z+.04),[.17,.68,.035],C.teal,{mat:11});
  }
  if(rand(q+2)>.72)c.box(mm(M(px,py+1.62,z+.45),RX(28)),[.72,.04,.55],[C.cream,C.red,C.ochre,C.teal][floor(rand(q+3)*4)]);if(rand(q+4)>.80){block(c,px-.8,px+.8,py-.35,py-.22,z,z+.9,C.white);for(const s of [-.78,0,.78])block(c,px+s-.02,px+s+.02,py-.25,py+.35,z+.84,z+.88,C.brass,{mat:3});block(c,px-.8,px+.8,py+.33,py+.38,z+.83,z+.89,C.brass,{mat:3})}}
 if(r(5)>.45){const tx=x+(r(6)-.5)*w*.5,tz=z-d*.5;c.loft([ring(tx,y+h+.4,tz,.9,.9,{col:C.steel,mat:5}),ring(tx,y+h+1.5,tz,1.25,1.25,{col:r(7)>.5?C.blueD:C.steel,mat:5}),ring(tx,y+h+3,tz,1.25,1.25,{col:r(7)>.5?C.blueD:C.steel,mat:5}),ring(tx,y+h+3.5,tz,.3,.3,{col:C.steel,mat:5})],{N:12})}
 if(z>-61){
  const x1=x-w/2+.23;
  block(c,x1-.045,x1+.045,y-4,y+h,z,z+.13,C.blueD);
  block(c,x-w/2,x+w/2,y+h-.17,y+h-.08,z,z+.14,C.creamD);
  if(r(10)>.56){
   const mast=x+w*.32;
   pipe(c,[mast,y+h,z-1],[mast,y+h+3.3,z-1],.038,C.steel,{N:5});
   for(let j=0;j<3;j++)block(c,mast-.58,mast+.58,y+h+2.50+j*.32,y+h+2.55+j*.32,z-1.03,z-.97,C.steel,{mat:3});
  }
 }
 if(r(8)>.62){block(c,x+w*.5-.2,x+w*.5+2.6,y+h-1.4,y+h-1.1,z-3.4,z-.2,C.white);for(let i=0;i<3;i++)block(c,x+w*.5+.2+i*.8,x+w*.5+.55+i*.8,y+h-1.1,y+h-1.06,z-3.2,z-.4,C.red,{mat:0})}
}
// Veyra: terraces that step down to a harbour, far to the left.
function town(){
 const c=new Clay(),P=[C.cream,C.rose,C.clay,C.ochre,C.white,C.teal,C.blue,C.creamD];
 for(let row=0;row<6;row++){const z=-24-row*21,n=12+row*3;for(let i=0;i<n;i++){const s=row*31+i,x=-34-row*16+i*(8.3+row*.5)+rand(s)*3;const slope=-15+.24*(x+20)+row*3.2-(x<-30?6:0);if(x<-62-row*4&&row<5)continue;house(c,x,slope+rand(s+3)*2.5,z-rand(s+1)*7,5.5+rand(s+2)*3.6,6+rand(s+4)*9,7,P[floor(rand(s+5)*P.length)],s+1)}}
 for(let i=0;i<46;i++){const row=i%6,z=-20-row*21+3,x=-50+rand(i+70)*150,y=-13+.24*(x+20)+row*3.2;c.blob(M(x,y+1.5,z),[2.4+rand(i)*1.8,2.2+rand(i+5)*1.6,2],{N:9,K:5,col:i%3?C.leaf:'#3f7560',mat:8})}
 return c.cast()
}
function harbour(){
 const c=new Clay();block(c,-900,700,-27,-26,-900,-28,C.sea,{mat:0});
 const hill=(x,z,w,h,col)=>c.loft([ring(x,-26,z,w,w*.5,{col,mat:0}),ring(x+w*.1,-26+h*.5,z,w*.66,w*.33,{col,mat:0}),ring(x+w*.06,-26+h*.86,z,w*.30,w*.15,{col,mat:0}),ring(x,-26+h,z,w*.07,w*.04,{col,mat:0})],{N:11});
 hill(-420,-760,260,120,'#6f97a6');hill(-120,-820,300,90,'#7ba2ae');hill(260,-800,330,150,'#6f97a6');hill(-700,-600,180,80,'#6a919f');
 const boat=(x,z,s,a)=>{const m=mm(M(x,-26,z,a),SC(s));c.box(mm(m,MV(0,1.2,0)),[9,1.2,2.6],C.white,{mat:0});c.box(mm(m,MV(-1,3.2,0)),[5.5,1,2],C.cream,{mat:0});c.box(mm(m,MV(-2,4.8,0)),[2.4,.7,1.5],C.white,{mat:0});c.box(mm(m,MV(0,2.1,0)),[9.1,.18,2.7],C.red,{mat:0});c.box(mm(m,MV(-3,7,0)),[.5,1.6,.5],C.red,{mat:0});c.box(mm(m,MV(5,7,0)),[.12,5,.12],C.woodD,{mat:0})};
 boat(-95,-170,1.2,12);boat(-170,-260,1.3,-20);boat(-60,-300,1.1,40);boat(-240,-180,1,5);
 for(let i=0;i<40;i++){const x=-60-rand(i)*330,z=-120-rand(i+9)*420,w=6+rand(i+4)*22;block(c,x-w,x+w,-26,-25.95,z-.35,z+.35,'#9fd0cf',{mat:0})}
 return c.cast()
}
// Terracotta pot with a foot, a rolled lip and soil below the rim.
// Each leaf is folded along its midrib and droops under its own weight.
function planter(c,x,z,s,paint=C.clay){
 const pot=[[0,.138],[.028,.151],[.036,.147],[.312,.201],[.324,.215],[.332,.223],[.39,.223],[.404,.212],[.399,.191],[.363,.186]];
 c.loft(pot.map(([y,r],i)=>ring(x,y*s,z,r*s,r*s,{col:i===9?'#493628':i===4||i===6?dark(paint,.83):paint,mat:5})),{N:26});
 const seed=x*11+z;
 for(let i=0;i<17;i++){
  const a=i*2.4+seed,h=.47+.22*rand(i+seed),u=i/17,r=.095+.26*u,w=(.042+.038*rand(60+i+seed))*s;
  const S=[sin(a),0,cos(a)],T=[cos(a),0,-sin(a)];
  const pos=(q,side)=>add([x,s*(.364+h*q-(.088+.41*u)*q*q-.018*abs(side)*sin(q*PI)),z],
    add(mul(S,s*r*(.12+.88*q*q)),mul(T,w*(side*pow(max(0,sin(q*PI)),.72)+.3*sin(q*3+i)))));
  const col=shadeOf('#236050','#87b352',rand(seed+i*5));
  for(let j=0;j<6;j++){
   const b=j/6,d=(j+1)/6;
   for(const m of [-1,1])c.card([pos(b,0),pos(d,0),pos(d,m),pos(b,m)],shadeOf(col,'#c1d778',.035*j+.05*m),{mat:8,both:1});
  }
 }
}
function citrus(c,x,y,z,seed,hero=false){
 const t=rand(seed)*PI*2,r=hero?1:.94+rand(seed+7)*.085;
 const rot=mm(M(x,y,z,t/D),RX(10+rand(seed+6)*32)),col=shadeOf('#e96b1e','#ffb537',rand(seed+34));
 c.blob(rot,[.062*r,.058*r,.062*r],{N:hero?24:12,K:hero?14:8,col,mat:14,bump:q=>1+.018*sin(q*PI*3)});
 const p=(x,y,z)=>at(rot,[x,y*r,z]);
 c.blob(mm(rot,M(0,.057*r,0)),[.011,.0038,.010],{N:7,K:4,col:'#68582a',mat:8});
 if(hero||rand(seed+4)>.55){
  pipe(c,p(0,.054,0),p(.004,.067,.002),.0026,'#686329',{mat:8,N:5});
  for(const m of [-1,1])c.card([p(.003,.063,0),p(.025,.074,.014*m),p(.051,.060,0),p(.024,.077,0)],m>0?'#507835':'#7a9b41',{both:1,mat:8});
 }
}
// The top landing: blue concrete, a fruit stall, a square window.
function landing(){
 const c=new Clay();
 block(c,-3.2,10,-.34,0,-3.6,3.2,C.blue);block(c,-3.24,10,-.40,-.30,3.18,3.26,C.blueD);
 for(let x=-2.4;x<10;x+=1.6)inkline(c,x-.006,x+.006,-.01,.0025,-3.5,3.2);for(const z of [-1.8,.0,1.8])inkline(c,-3.2,10,-.01,.0025,z-.006,z+.006);
 // Steps rising to the landing from the left.
 for(let i=1;i<=15;i++){block(c,-3.2-i*.32,-2.88-i*.32,-.17*i-.5,-.17*i,-2.2,2.3,i%2?C.blue:'#86aabd');block(c,-2.90-i*.32,-2.87-i*.32,-.17*i-.03,-.17*i+.004,-2.2,2.3,C.brass,{mat:0})}
 rail(c,-3.2,-7.7,0,-2.39,-2.1);rail(c,-3.1,.1,0,0,-3.45);
 block(c,-3.5,-3.1,-.3,1.12,-2.35,-1.95,C.blueD);block(c,-3.56,-3.04,1.12,1.2,-2.41,-1.89,C.white);
 // The house behind: cream plaster, a blue door, and the old square window.
 block(c,.35,13,-.3,5.2,-7,-3.6,C.cream);block(c,.35,13,-.02,.55,-3.62,-3.54,C.rose);block(c,.25,13.1,5.2,5.55,-7.1,-3.4,C.white);block(c,.35,13,3.05,3.17,-3.62,-3.5,C.creamD);
 block(c,1.05,2.05,0,2.15,-3.6,-3.53,C.teal);for(const x of [1.18,1.62])for(const y of [.25,1.2])block(c,x,x+.30,y,y+.72,-3.54,-3.50,'#4b8f8c');block(c,.95,2.15,2.15,2.28,-3.6,-3.45,C.white);
 for(const x of [1.016,2.084])block(c,x-.041,x+.041,0,2.15,-3.605,-3.468,C.creamD);
 block(c,1.018,2.082,0,.035,-3.61,-3.39,C.white);
 c.box(M(1.91,1.03,-3.515),[.032,.101,.018],C.woodD,{mat:3});
 pipe(c,[1.91,1.06,-3.50],[1.91,1.06,-3.435],.023,C.brass);
 pipe(c,[1.91,1.06,-3.435],[1.79,1.06,-3.435],.016,C.brass);
 for(const y of [.30,1.05,1.87])pipe(c,[1.067,y-.055,-3.492],[1.067,y+.055,-3.492],.019,C.brass);
 for(const x of [.62,8.4])for(const y of [.40,2.2,3.65,5])pipe(c,[x,y-.023,-3.5],[x,y+.023,-3.5],.062,C.steel);
 windowOn(c,3.0,3.55,-3.6,.9,1.1,{pane:C.pane});windowOn(c,5.2,3.55,-3.6,.9,1.1,{pane:C.pane});windowOn(c,7.4,3.55,-3.6,.9,1.1);
 const wx=6.75,wy=1.35,ws=1.0;block(c,wx-ws/2-.10,wx+ws/2+.10,wy-.10,wy+ws+.10,-3.6,-3.52,C.woodD);block(c,wx-ws/2,wx+ws/2,wy,wy+ws,-3.53,-3.515,'#2a3a4c',{mat:13});block(c,wx-ws/2-.16,wx+ws/2+.16,wy-.18,wy-.10,-3.6,-3.38,C.white);
 pipe(c,[.62,-.2,-3.5],[.62,5.2,-3.5],.05,C.steel,{mat:5});pipe(c,[8.4,-.2,-3.5],[8.4,5.2,-3.5],.05,C.steel,{mat:5});
 // Potted plants and a bench keep the wall alive.
 for(const [x,z,s] of [[2.5,-3.2,1],[8.9,-3.1,1.25],[-2.7,-3.05,.9]])planter(c,x,z,s);
 // The stall: poles, counter, crates of oranges.
 for(const x of [3.66,5.54])for(const z of [-1.42,.22]){
  const y=z<0?2.06:1.72;
  pipe(c,[x,0,z],[x,y,z],.027,C.wood,{mat:11});
  for(const h of [.04,.77,y-.06])pipe(c,[x,h-.028,z],[x,h+.028,z],.033,'#95693a');
 }
 block(c,3.74,5.46,.0,.74,-1.36,-.74,C.woodD,{mat:11});
 for(let i=0;i<11;i++){
  const x=3.82+i*.156;
  c.box(M(x,.38,-.733),[.075,.36,.012],shadeOf(C.wood,C.ochre,.26*rand(i)),{mat:11});
 }
 for(const y of [.09,.685])block(c,3.72,5.48,y-.046,y+.046,-.75,-.698,C.woodD,{mat:11});
 block(c,3.66,5.54,.74,.80,-1.44,-.66,C.wood,{mat:11});
 for(const [j,x] of [4.02,4.60,5.18].entries()){
  const box=mm(M(x,.91,-1.05),RX(14));
  for(const dx of [-.208,.208])block(c,x+dx-.023,x+dx+.023,.79,.87,-1.26,-.85,C.woodD,{mat:11});
  block(c,x-.25,x+.25,.79,.94,-1.265,-1.22,C.woodD,{mat:11});
  c.box(box,[.263,.022,.252],C.woodD,{mat:11});
  for(const side of [-1,1]){
   c.box(mm(box,M(.251*side,.037,0)),[.014,.070,.257],C.wood,{mat:11});
   for(const h of [.015,.075])c.box(mm(box,M(0,h,.249*side)),[.265,.026,.011],h>.05?'#c88850':'#b07344',{mat:11});
   for(const h of [.015,.075])c.blob(mm(box,M(.243*side,h,.261)),[.006,.006,.003],{col:'#604435',mat:3,N:6,K:3});
  }
  for(let i=0;i<16;i++){
   const seed=17*j+i,dx=(i%4-1.5)*.116,dz=(floor(i/4)-1.5)*.117;
   citrus(c,...at(box,[dx,.082+.013*rand(seed),dz]),seed);
  }
  for(let i=0;i<5;i++)citrus(c,...at(box,[(i%3-1)*.119,.174,(floor(i/3)-.7)*.121]),100+j*5+i);
 }
 return c.cast()
}
function basket(){
 const c=new Clay(),radius=y=>.171+.109*pow(y/.35,.80);
 const row=(y,r,col)=>ring(0,y,0,r,r,{col,mat:11});
 c.loft([row(0,.17,'#89502c'),row(.11,radius(.11),'#ae753e'),row(.35,.28,'#ad743d')],{N:28,caps:[1,0]});
 c.loft([row(.025,.164,'#774828'),row(.045,.168,'#69442b')],{N:28});
 for(let i=0;i<28;i++){
  const edge=(j,y,r)=>[sin(j*PI/14)*r,y,cos(j*PI/14)*r];
  c.card([edge(i,.35,.277),edge(i+1,.35,.277),edge(i+1,.04,.165),edge(i,.04,.165)],i%2?'#83512e':'#906134',{mat:11,both:1});
  const a=i*PI/14,p=y=>[sin(a)*radius(y),y,cos(a)*radius(y)];
  pipe(c,p(.01),p(.34),.007,'#ca9150',{N:5,mat:11});
 }
 for(let i=0;i<14;i++){
  const y=.013+i*.025,r=radius(y),t=i===13?.013:.006;
  c.loft([row(y-t,r,'#a1733e'),row(y,r+t,'#a07341'),row(y+t,r+t*.5,i%2?'#d09a5b':'#bf8547')],{N:28,caps:[0,0]});
 }
 return c.cast()
}
function orange(){const c=new Clay();citrus(c,0,0,0,11,true);return c.cast()}
// Striped canvas, redrawn each frame because it gives under weight.
function awning(sag,sx,sz,wind){
 const nx=18,nz=9,x0=3.58,x1=5.62,z0=-1.52,z1=.34,g=(i,j)=>{const u=i/nx,v=j/nz,x=mix(x0,x1,u),z=mix(z0,z1,v),e=sin(PI*clamp(u))*sin(PI*clamp(v*.92+.04)),d=hypot((x-sx)/.62,(z-sz)/.52);return [x,mix(2.09,1.74,v)-.07*e-sag*exp(-d*d)*pow(max(0,e),.35)+.012*sin(wind*2.1+u*6+v*3)*e,z]};
 for(let i=0;i<nx;i++){const col=floor(i/2)%2?'#f5ead2':'#d3553c';for(let j=0;j<nz;j++)cloth([g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],col)}
 for(let i=0;i<nx;i++){const col=floor(i/2)%2?'#f5ead2':'#d3553c',p=g(i,nz),q=g(i+1,nz),w=.02*sin(wind*3+i);cloth([p,q,add(q,[0,-.16,.03+w]),add(p,[0,-.16,.03+w])],col);beam(add(p,[0,-.16,.03+w]),add(q,[0,-.16,.03+w]),.012,C.ink,1,1.4,0,false)}
 for(let i=0;i<nx;i++)for(const j of [0,nz])beam(g(i,j),g(i+1,j),.012,C.ink,1,1.4,0,false);for(let j=0;j<nz;j++)for(const i of [0,nx])beam(g(i,j),g(i,j+1),.012,C.ink,1,1.4,0,false)
}
// A lit scrap of cloth for the brush. It writes depth like any solid.
function cloth(P,c,thin=.25){
 let n=norm(cross(sub(P[1],P[0]),sub(P[3],P[0])));const to=norm(sub(cam.E,P[0]));const back=dot(n,to)<0;if(back)n=mul(n,-1);const l=dot(n,light.key),behind=max(0,-l),k=l>.12?1:l>-.2?.45:0,b=hex(c),s=light.shade,K=light.keyC;
 facet(P,[0,1,2].map(i=>b[i]*(mix(s[i],K[i],k)+thin*behind*K[i])*light.tint[i]))
}
let buildPlaces=function(){SETS.town=town();SETS.harbour=harbour();SETS.landing=landing();SETS.basket=basket();SETS.orange=orange();SETS.puff=new Clay().blob(M(0,0,0),[1,1,1],{N:22,K:14,col:'#ffffff',mat:15}).cast()};
// ---- The ward: a cot, a brass hoop, a dial that keeps falling back to zero.
function ward(){
 const c=new Clay();block(c,-3,3,-.1,0,-3,3,'#86b3b4');for(let i=-9;i<9;i++)for(let j=-9;j<9;j++)if((i+j)%2)block(c,i*.33,i*.33+.33,-.002,.004,j*.33,j*.33+.33,'#9cc6c4');
 block(c,-.30,.24,.84,.90,-.42,.52,C.white,{mat:0});for(const x of [-.30,.24])block(c,x-.014,x+.014,.84,1.10,-.42,.52,'#bcd9d8',{mat:0});for(const z of [-.42,.52])block(c,-.31,.25,.84,1.10,z-.014,z+.014,'#bcd9d8',{mat:0});
 c.loft([ring(-.03,.90,.05,.235,.44,{col:'#c9d8d6',e:4}),ring(-.03,.955,.05,.235,.44,{col:'#c9d8d6',e:4}),ring(-.03,.965,.05,.215,.42,{col:'#d3e0dc',e:4})],{N:28});
 c.blob(M(-.05,.975,-.10),[.15,.022,.095],{N:18,K:6,col:'#a9cfd0'});
 // Blanket over his legs.
 c.blob(M(-.055,1.0,.34),[.135,.062,.20],{N:20,K:9,col:'#f0b44a'});for(let i=0;i<4;i++)block(c,-.165+i*.065,-.140+i*.065,1.03,1.050,.20,.50,'#f7dca0',{mat:0});
 // The scanner's case, beside the cot.
 // Enamel housing with a stepped brass bezel. Keep the glass below the
 // needle plane so the hand and the six test lamps stay visible.
 const X=.345,Z=.02,cz=Z-.035;
 const chassis=(y,rx,rz,col,mat=3)=>ring(X,y,Z,rx,rz,{e:5,col,mat});
 c.loft([chassis(.90,.103,.151,'#284453'),chassis(.91,.108,.158,'#284453'),
  chassis(1.027,.108,.158,'#3f6f78',12),chassis(1.034,.110,.159,'#254251'),
  chassis(1.041,.108,.157,C.brass),chassis(1.048,.102,.151,'#b68b49'),
  chassis(1.050,.098,.147,'#487279',12)],{N:44});
 c.loft([[1.049,.080,'#203644'],[1.052,.080,'#263c45'],[1.056,.078,'#946631'],
  [1.059,.074,'#e0b764'],[1.059,.070,'#c39b58'],[1.056,.067,'#77502a'],
  [1.055,.065,'#463632'],[1.056,.064,'#e4dac5']].map(([y,r,col],i)=>
   ring(X,y,cz,r,r,{col,mat:i===7?7:3})),{N:64});
 for(const x of [-.080,.080])for(const z of [-.113,.113]){
  c.loft([ring(X+x,1.050,Z+z,.0065,.0065,{col:'#1b373b'}),ring(X+x,1.053,Z+z,.0052,.0052,{col:'#b4b9af',mat:3})],{N:16});
  c.box(M(X+x,1.0533,Z+z,x*z>0?34:-54),[.0038,.0004,.0008],'#37454a',{mat:6});
 }
 for(let i=0;i<6;i++){
  const x=X-.0675+i*.027;
  c.loft([[.012,1.050],[.012,1.052],[.0105,1.054],[.008,1.054],[.007,1.053]]
   .map(([r,y],j)=>ring(x,y,Z+.062,r,r,{col:j===4?'#19313b':'#b28c50',mat:j===4?13:3})),{N:16});
 }
 c.box(M(X,1.052,Z+.111),[.044,.002,.032],'#b39764',{mat:3});
 c.box(M(X,1.054,Z+.111),[.042,.001,.030],'#263138',{mat:12});
 pipe(c,[X-.09,1.02,Z-.04],[.13,1.170,-.014],.009,C.brass);
 return c.cast()
}
function hoop(){const c=new Clay(),N=30,r=.082,t=.0085;for(let i=0;i<N;i++){const f=k=>{const a=k*2*PI/N;return [cos(a)*r,sin(a)*r,0]},a=f(i),b=f(i+1),o=norm(add(a,b));c.loft([a,b].map(p=>({c:p,u:mul(norm(p),t),v:[0,0,t*1.5],col:C.brass,mat:3})),{N:8,caps:[0,0]})}for(let i=0;i<6;i++){const a=i*PI/3+.5;c.blob(M(cos(a)*r,sin(a)*r,0),[.012,.012,.016],{N:8,K:5,col:'#8a5a24',mat:3})}return c.cast()}
function wardScene(f){stamp(SETS.ward);const on=band(f.f,246,252,310,320);stamp(SETS.hoop,[mm(MV(.042,1.196,-.012),RX(-64),RZ(f.f*.4))],{glow:1,tint:lerp3([1,1,1],[1.5,1.35,.95],on)})}
function wardMarks(f,R){
 const t=f.f,X=.345,Z=.02,y=1.0575,P=(x,z)=>[X+x,y,Z+z],cy=-.035;mode(true);
 // Ticks, and the needle. Each test climbs a little, then drops to nothing.
 const scale=(theta,r)=>P(sin(theta)*r,cy-cos(theta)*r);
 for(let i=0;i<=50;i++){
  const a=(-120+4.8*i)*D,major=i%5===0,l=major?(i%25?.007:.012):.003;
  beam(scale(a,.058),scale(a,.058-l),major?.0015:.00065,'#392e27',major?1:.80,.85,0,false);
  if(i<50)beam(scale(a,.061),scale(a+4.8*D,.061),.00155,i>40?'#b43728':'#966c39',.90,1,0,false);
 }
 for(const m of [-1,1])beam(P(.006*m,cy+.032),P(.027*m,cy+.032),.00085,'#936433',.9,1,0,false);
 const wob=(a,n)=>{const u=(t-a)/n;return u<0||u>1?0:u<.45?smooth(u,0,.45)*(.55+.1*sin(t*1.9)):.6*exp(-(u-.45)*9)*(1+.25*sin(u*40))};
 const v=t<156?wob(126,30):t<172?wob(152,20):t<188?wob(168,20):t<236?wob(188,18):1.02*smooth(t,246,252)+.03*sin(t*1.7),a=(-120+240*v)*D;
 beam(P(-sin(a)*.012,cy+cos(a)*.012),P(sin(a)*.050,cy-cos(a)*.050),.0042,'#c8402c',1,1.6,0,false,1,.0010);glow(P(0,cy),.008,'#5a3a22',1,7,1,false);glow(P(0,cy),.0056,'#c08c48',1,7,1,false);glow(P(-.001,cy-.001),.0022,'#f0d697',1,7,1,false);
 // Six small hollow circles, and one large nought.
 const n=t<150?1:t<156?1:t<172?2+(t>=164):t<188?4+(t>=180):6,ring_=(x,z,r,c,w,a2=1)=>{for(let i=0;i<48;i++){const p=(i-.12)*PI/24,q=(i+1.12)*PI/24;beam(P(x+cos(p)*r,z+sin(p)*r),P(x+cos(q)*r,z+sin(q)*r),w,c,a2,1,0,false)}};
 for(let i=0;i<6;i++)ring_(-.0675+i*.027,.062,.0092,i<n?'#fff6de':'#5f8a90',i<n?.0034:.0014,i<n?1:.6);
 facet([P(-.040,.082),P(.040,.082),P(.040,.140),P(-.040,.140)],'#12262c');const big=t>=196||t>=188&&t%4<2?1:t<156?.5:.35;for(let i=0;i<56;i++){const p=(i-.15)*PI/28,q=(i+1.15)*PI/28,e=(u,r)=>P(cos(u)*.0135*r,.111+sin(u)*.0225*r);beam(e(p,1),e(q,1),.0062,'#ffb648',big,1.6,0,false);beam(e(p,1),e(q,1),.016,'#ff9a28',.25*big,2,4,true)}
 // The nurse's finger wakes the hoop, and her nail sprouts a daisy.
 const on=band(t,246,252,310,320);if(on>0){glow([.042,1.196,-.012],.16,'#ffe2a0',.45*on);glow([.042,1.196,-.012],.10,'#fff3cf',.35*on)}
 const g=smooth(t,249,263);if(g>0){const M_=R[0].M[B.finger+20],base=at(M_,[0,-.016,-.009]),up=norm(add(mul([M_[1],M_[5],M_[9]],-.35),[0,1,0])),b=add(base,mul(up,.030*g)),e=norm(cross(up,[0,0,1])),h=cross(e,up),pop=g*(1+.25*sin(PI*g));beam(base,b,.0022,'#5f9a4a',1,1.4,0,false);
  for(let i=0;i<11;i++){const q=i*2*PI/11+.2,d=add(mul(e,cos(q)),mul(h,sin(q))),s=mul(norm(cross(d,up)),.0032*pop);facet([add(b,mul(d,.003)),add(add(b,mul(d,.011*pop)),s),add(b,mul(d,.0165*pop)),sub(add(b,mul(d,.011*pop)),s)],i%2?'#ffffff':'#efe9f4');}glow(add(b,mul(up,.002)),.0058*pop,'#f5b52e',1,7,1,false)}
}
// ---- The stairs. They go on for rather too long.
function stairway(){
 const c=new Clay(),n=150;block(c,-14,0,-.4,0,-2.7,1.35,C.blue);block(c,-14,0,-.46,-.34,1.33,1.41,C.blueD);for(let x=-13;x<0;x+=1.5)inkline(c,x-.006,x+.006,-.01,.0025,-2.7,1.35);
 for(let i=0;i<n;i++){const x=i*.32,y=.17*(i+1),l=i>42&&i%24<5;block(c,x,x+.32,y-.9,y,-1.25,1.35,i%2?C.blue:'#86aabd');block(c,x-.012,x+.018,y-.03,y+.003,-1.25,1.35,C.brass,{mat:0})}
 // Rails: round and brass, one in front at the start, one all the way behind.
 rail(c,0,48,.17,25.6,-1.18,{plain:1});rail(c,-13,-.1,0,0,-2.6);
 {const N=26;for(let i=0;i<N;i++){const f=k=>{const a=k*2*PI/N;return [-2.02+cos(a)*.34,.98+sin(a)*.34,-2.6]},a=f(i),b=f(i+1);c.loft([a,b].map(p=>({c:p,u:mul(norm(sub(p,[-2.02,.98,-2.6])),.022),v:[0,0,.022],col:C.brass,mat:3})),{N:7,caps:[0,0]})}}
 // Walls and doors that climb with the steps.
 const P=[C.cream,C.rose,C.ochre,C.teal,C.white,C.clay];
 for(let i=0;i<9;i++){const x=-13+i*5.3,g=max(0,x)*.53,w=5.0;block(c,x,x+w,g-3,g+4.6+1.2*rand(i+2),-9,-4.9,P[i%6]);block(c,x-.1,x+w+.1,g+4.6+1.2*rand(i+2),g+4.85+1.2*rand(i+2),-9.1,-4.75,C.white);windowOn(c,x+1.3,g+1.1,-4.9,.9,1.2);windowOn(c,x+3.6,g+1.1,-4.9,.9,1.2)}
 block(c,-14,0,-.4,0,-4.9,-2.7,'#86aabd');block(c,0,7.5,-.4,1.2,-4.9,-1.25,C.blueD);
 block(c,.3,2.6,-1,.40,1.85,2.9,C.blueD);block(c,.24,2.66,.40,.47,1.79,2.96,C.white);
 // The balcony, with landing stripes.
 block(c,.9,3.5,2.40,2.52,-4.9,-3.60,C.white);for(let i=0;i<4;i++)block(c,1.05+i*.62,1.38+i*.62,2.52,2.526,-4.7,-3.66,C.red,{mat:0});for(let i=0;i<=9;i++)pipe(c,[.94+i*.28,2.52,-3.63],[.94+i*.28,3.36,-3.63],.011,C.brass);pipe(c,[.92,3.38,-3.63],[3.48,3.38,-3.63],.022,C.brass);block(c,1.7,2.6,2.52,4.5,-4.92,-4.86,C.teal);
 // Crossing posts in midair: a school crossing for people who fly.
 for(const x of [-3.0,-.6,1.8,4.2]){pipe(c,[x,x>0?1:0,-3.55],[x,4.3,-3.55],.035,C.white,{mat:5});for(let i=0;i<5;i++)block(c,x-.045,x+.045,1.1+i*.66,1.42+i*.66,-3.59,-3.51,C.red,{mat:0});c.blob(M(x,4.42,-3.55),[.15,.15,.15],{N:12,K:8,col:'#ffc23c',mat:8})}
 pipe(c,[-3,4.18,-3.55],[4.2,4.18,-3.55],.012,C.ink,{mat:0});for(let i=0;i<14;i++){const x=-2.8+i*.52;c.card([[x,4.18,-3.55],[x+.34,4.18,-3.55],[x+.17,3.90,-3.52]],[C.red,C.ochre,C.teal,C.white][i%4],{both:1})}
 // Tea stall.
 block(c,-2.05,-.95,0,.78,-1.78,-1.28,C.teal);block(c,-2.12,-.88,.78,.83,-1.84,-1.22,C.wood);block(c,-1.62,-1.26,.83,.90,-1.66,-1.36,C.ink,{mat:0});c.loft([[.93,.085],[.97,.115],[1.05,.105],[1.11,.060],[1.115,.02],[1.14,.02]].map(([y,r])=>ring(-1.44,y,-1.51,r,r,{col:C.steel,mat:3})),{N:14});pipe(c,[-1.35,1.0,-1.51],[-1.22,1.10,-1.51],.016,C.steel);for(let i=0;i<4;i++)c.loft([ring(-1.95+i*.085,.83,-1.42,.024,.024,{col:'#d8efe8',mat:0}),ring(-1.95+i*.085,.90,-1.42,.032,.032,{col:'#d8efe8',mat:0})],{N:9});
 for(const x of [-2.1,-.9])pipe(c,[x,0,-1.82],[x,2.2,-1.82],.022,C.wood,{mat:0});for(let i=0;i<7;i++)c.box(mm(M(-2.14+.2*i,2.14,-1.5),RX(20)),[.1,.012,.46],i%2?C.white:C.teal,{mat:0});
 for(const [x,z,s] of [[-4.6,-2.2,1.1],[-.35,-1.9,.8],[-6.8,-2.2,1.2]])planter(c,x,z,s);
 return c.cast()
}
function climbScene(f){stamp(SETS.harbour,[MV(0,-6,0)],{line:0,bias:3});stamp(SETS.town,[MV(8,-3,-6)],{line:.8,bias:3});stamp(SETS.stairs,[ONE],{bias:2})}
function climbMarks(f,R){
 const t=f.f;mode(true);
 // Thumb flame, then the stove.
 const k=band(t,318,324,372,384),tip=R[2]&&at(R[2].M[B.finger+17],[0,-.024,0]);if(k>0&&tip){for(let i=0;i<4;i++)glow(add(tip,[0,.012*i*(1+.3*sin(t*.9+i)),0]),.020-.004*i,i?'#ffcf5a':'#fff3c8',k,5,1.6,true);glow(tip,.12,'#ffb040',.45*k)}
 const s=smooth(t,344,352);if(s>0)for(let i=0;i<9;i++){const a=i*.7,h=.030+.012*sin(t*.8+i*2);const p=[-1.44+cos(a)*.085,.905,-1.51+sin(a)*.085];beam(p,add(p,[0,h*s,0]),.018,'#7fd0ff',.9,1.5,0,true,.2,.003);}
 if(s>0)glow([-1.44,.92,-1.50],.20,'#6fc4ff',.25*s);if(t>364)steam([-1.20,1.11,-1.51],wrap((t-364)/46,1),7,.16,'#ffffff',.5);
 // The ribbon of water.
 const w=(t-300)*.07,sw=.16*sin(w),K=band(t,300,306,482,490),cr=[[2.9,-9,-7.4],[3.5,-2,-6.4],[3.9,2.6,-4.6],[3.2,3.9+.1*sin(w),-3.7],[2.1+sw,3.98,-3.72],[1.2+sw*1.4,3.5+.12*cos(w),-3.9],[1.05,2.75,-4.2],[1.7,2.56,-4.35]];
 const N=70,pt=u=>{const x=u*(cr.length-1),i=min(cr.length-2,floor(x)),g=q=>cr[min(cr.length-1,max(0,q))];return add(spline(g(i-1),g(i),g(i+1),g(i+2),x-i),[.05*sin(u*40-t*.3),.05*cos(u*33-t*.34),0])};let p=pt(0);for(let i=1;i<=N;i++){const q=pt(i/N),r=.085*(1-.35*i/N)*(1+.25*sin(i*.9-t*.42));beam(p,q,r+.022,'#245f78',.9*K,2,0,false);beam(p,q,r,'#79cfe0',.95*K,1.5,0,false);beam(add(p,[0,r*.22,.02]),add(q,[0,r*.22,.02]),r*.28,'#f0fdff',.9*K,1,0,false);p=q}
 for(let i=0;i<14;i++){const u=wrap(t*.03+rand(i),1);glow([1.2+rand(i+3)*.9,2.56+.35*sin(PI*u)*rand(i+5),-4.3+.4*rand(i)],.018,'#dff8fb',.9*(1-u),7,1,false)}
}
// One soap bubble, shaped like the man who sneezed it.
function bubbleHead(f,R){
 const t=f.f;if(t<415||t>456)return;const p=f.extra.slice(0,3),s=1.55*smooth(t,414,426),out=t>=450,k=out?1-(t-450)/6:1,a0=-.12+.06*sin(t*.2);mode(true);
 const X=norm(cross(cam.F,[0,1,0])),Y=cross(X,cam.F),T=(x,y)=>{const c=cos(a0),n=sin(a0),q=[x*c-y*n,x*n+y*c];return add(p,add(mul(X,q[0]*s),mul(Y,q[1]*s)))};
 const prof=[[.000,.135],[.045,.128],[.078,.100],[.088,.062],[.084,.036],[.092,.020],[.112,-.012],[.108,-.022],[.088,-.026],[.094,-.044],[.088,-.054],[.092,-.066],[.080,-.082],[.074,-.104],[.050,-.116],[.020,-.108],[-.010,-.090],[-.040,-.070],[-.074,-.050],[-.094,-.005],[-.096,.050],[-.078,.098],[-.040,.128]];
 if(out){for(let i=0;i<14;i++){const a=i*.449,r=.11+.05*(t-450);beam(T(cos(a)*r,sin(a)*r),T(cos(a)*(r+.03),sin(a)*(r+.03)),.007,'#f4ffff',k,1.4,0,false)}return}
 facet([...prof.map(q=>T(...q))],'#d6f7f5',.46);const hue=['#ff9ec4','#9fe8ff','#fff3a8','#b7ffcf'];for(let i=0;i<prof.length;i++){const q=prof[i],r=prof[(i+1)%prof.length];beam(T(...q),T(...r),.0085,'#1f4a5c',.75,1.4,0,false);beam(T(q[0]*.95,q[1]*.95),T(r[0]*.95,r[1]*.95),.0065,hue[floor(i/3+t*.15)%4],.95,1.2,0,false)}
 // His moustache, his ear, his astonishment.
 beam(T(.062,.030),T(.074,.028),.010,'#1f4a5c',.7,1.4,0,false);beam(T(.056,.052),T(.080,.056),.006,'#1f4a5c',.7,1.2,0,false);beam(T(.066,-.030),T(.090,-.034),.011,'#1f4a5c',.6,1.4,0,false);for(let i=0;i<9;i++){const a=i*.7;beam(T(-.018+cos(a)*.016,.008+sin(a)*.022),T(-.018+cos(a+.7)*.016,.008+sin(a+.7)*.022),.005,'#1f4a5c',.5,1,0,false)}
 beam(T(-.060,.075),T(-.030,.104),.014,'#ffffff',.95,2,0,false);beam(T(-.074,.045),T(-.070,.058),.012,'#ffffff',.9,2,0,false)
}
// ---- Hand props.
// The lunch tin is the same prop on the landing and under the darkening sky.
function tinLid(c=new Clay()){
 const red='#d95535';
 c.loft([[.000,.085,.064,'#612e28'],[.003,.086,.065,'#f48556'],[.008,.086,.065,red],[.009,.084,.063,'#9c3225'],
 [.025,.083,.062,red],[.033,.078,.057,red],[.036,.070,.050,'#ed7145'],[.036,.058,.038,red],
 [.033,.056,.036,'#ab3e2b'],[.033,.054,.034,red]].map(([y,x,z,col])=>ring(0,y,0,x,z,{e:3.4,col,mat:12})),{N:36});
 for(const m of [-1,1]){
  c.box(M(0,.006,m*.065),[.014,.012,.0025],C.brass,{mat:3});
  pipe(c,[-.016,.012,m*.068],[.016,.012,m*.068],.003,'#b99860');
 }
 return c
}
function tin(open){
 const c=new Clay(),s='#b7c7cb';
 c.loft([[-.052,.076,.056,'#526573'],[-.049,.082,.061,s],[-.046,.083,.062,s],
 [-.041,.083,.062,'#8797a0'],[-.039,.082,.061,s],[-.014,.083,.062,s],[-.011,.084,.063,'#94a6a8'],
 [-.008,.084,.063,s],[-.006,.084,.063,'#455056'],[-.003,.085,.064,s],[0,.084,.063,s],
 [.0005,.079,.058,'#566974'],[-.003,.077,.056,'#263847']]
 .map(([y,x,z,col])=>ring(0,y,0,x,z,{e:3.4,col,mat:3})),{N:36});
 for(const m of [-1,1]){
  for(const z of [-.032,.032])c.box(M(m*.083,-.022,z),[.002,.009,.005],'#7c908f',{mat:3});
  pipe(c,[m*.087,-.021,-.038],[m*.087,-.021,.038],.003,'#ded6b2');
  c.box(M(0,-.014,m*.064),[.012,.009,.002],C.brass,{mat:3});
 }
 if(!open)tinLid(c);
 return c.cast()
}
function phone(){
 const c=new Clay(),shell=(z,w,h,col,mat)=>({c:[0,0,z],u:[w,0,0],v:[0,h,0],e:8,col,mat});
 c.loft([shell(-.005,.036,.076,'#27343e',12),shell(-.004,.038,.078,'#39434d',3),
 shell(.003,.038,.078,'#536471',3),shell(.005,.037,.077,'#121622',12),shell(.0055,.034,.073,'#233c55',13)],{N:32});
 for(const y of [.041,.061]){
  c.blob(M(.022,y,-.006),[.009,.009,.0025],{N:12,K:5,col:C.steel,mat:3});
  c.blob(M(.022,y,-.008),[.006,.006,.0015],{N:12,K:5,col:'#091c30',mat:13});
 }
 c.box(M(0,.069,.006),[.010,.0014,.0006],'#17212d',{mat:6});
 return c.cast()
}
const buildCity=buildPlaces;
buildPlaces=function(){buildCity();SETS.ward=ward();SETS.hoop=hoop();SETS.stairs=stairway();SETS.tin=tin(false);SETS.phone=phone()};
// ---- The harbour roof.
function rooftop(){
 const c=new Clay(),X0=-5.4,X1=7.4;block(c,X0,X1,-.5,0,-3.6,3.4,C.clay);for(let x=X0;x<X1;x+=.55)inkline(c,x-.004,x+.004,-.01,.002,-3.6,3.4);for(let z=-3.3;z<3.4;z+=.55)inkline(c,X0,X1,-.01,.002,z-.004,z+.004);
 for(let i=0;i<34;i++){const x=X0+.28+floor(rand(i)*22)*.55,z=-3.02+floor(rand(i+50)*11)*.55;block(c,x-.27,x+.27,-.01,.003,z-.27,z+.27,i%2?'#e3a077':'#c97b55')}
 block(c,X0-7,X1+2,-9,-.5,-3.5,3.3,C.cream);
 // Parapets: waist high on the left, a low lip at the back.
 block(c,X0,X0+.62,0,.84,-3.6,1.2,C.white);block(c,X0-.05,X0+.67,.84,.90,-3.65,1.25,C.cream);block(c,X0,X1,0,.34,-3.6,-3.34,C.white);block(c,X0,X1,.34,.40,-3.66,-3.28,C.cream);
 rail(c,X0+.7,X1,.34,.34,-3.46,{plain:1});
 // Washing line posts.
 for(const x of [-.35,2.35]){pipe(c,[x,0,-1.05],[x,2.42,-1.05],.03,C.wood,{mat:0});block(c,x-.03,x+.03,2.34,2.42,-1.4,-.7,C.wood,{mat:0})}
 // Gantry for the sandbag.
 const g_=new Clay();pipe(g_,[5.9,0,-3.1],[5.9,3.8,-3.1],.06,C.steel,{mat:5});pipe(g_,[5.9,3.7,-3.1],[4.40,3.7,.10],.05,C.steel,{mat:5});pipe(g_,[5.9,2.9,-3.1],[5.5,3.7,-2.25],.035,C.steel,{mat:5});SETS.gantry=g_.cast();
 // Stair canopy of concrete: a slab on two walls, dark inside.
 block(c,-4.5,-4.2,0,2.25,-3.3,-1.5,C.blue);block(c,-2.5,-2.2,0,2.25,-3.3,-1.5,C.blue);block(c,-4.8,-1.9,2.25,2.47,-3.4,-1.15,C.white);block(c,-4.2,-2.5,0,2.25,-3.32,-3.2,'#3f5f75');for(let i=0;i<5;i++)block(c,-4.2,-2.5,-.17*i-.2,-.17*i+.01,-2.0-i*.26,-1.74-i*.26,i%2?C.blueD:C.blue);
 // Water tank on legs, and a few things people leave on roofs.
 for(const [x,z] of [[-1.4,-3.1],[-.4,-3.1],[-1.4,-2.2],[-.4,-2.2]])pipe(c,[x,0,z],[x,1.5,z],.05,C.steel,{mat:5});const k_=new Clay();k_.loft([ring(-.9,1.5,-2.65,.78,.78,{col:C.blueD,mat:5}),ring(-.9,2.0,-2.65,.80,.80,{col:C.blueD,mat:5}),ring(-.9,2.02,-2.65,.84,.84,{col:C.steel,mat:5}),ring(-.9,2.10,-2.65,.84,.84,{col:C.steel,mat:5}),ring(-.9,2.9,-2.65,.80,.80,{col:C.blueD,mat:5}),ring(-.9,3.2,-2.65,.25,.25,{col:C.steel,mat:5})],{N:20});for(const y of [1.58,2.77,2.88]){
  k_.loft([ring(-.9,y,-2.65,.816,.816,{col:C.steel,mat:3}),ring(-.9,y+.035,-2.65,.816,.816,{col:C.steel,mat:3})],{N:32,caps:[0,0]});
 }
 pipe(k_,[-.9,3.19,-2.65],[-.9,3.27,-2.65],.28,C.steel,{N:24});
 pipe(k_,[-.14,2.55,-2.65],[.065,2.55,-2.65],.047,C.steel);
 pipe(k_,[.048,2.56,-2.65],[.048,.26,-2.65],.043,C.steel);
 for(const h of [.3,1.49,2.46])pipe(k_,[.048,h,-2.65],[.048,h+.055,-2.65],.055,C.brass);
 SETS.tank=k_.cast();
 // Stacked wooden crates with recessed ends, rails, nail heads and slats.
 for(let i=0;i<3;i++){
  const y=.15*i,wood={mat:11};
  block(c,4.74,5.48,y+.004,y+.143,-.43,.53,i%2?'#955e3e':'#ad744b',wood);
  for(const side of [-1,1]){
   const x=5.11+side*.38;
   for(const h of [.020,.126]){
    c.box(M(x,y+h,.05),[.012,.017,.50],C.woodD,wood);
    c.box(M(5.11,y+h,.05+side*.49),[.38,.017,.012],C.wood,wood)
   }
   for(const z of [-.398,.498]){
    c.box(M(x,y+.074,z),[.013,.058,.03],C.wood,wood);
    for(const h of [.043,.104])c.blob(M(x+side*.012,y+h,z),[.003,.006,.006],{N:7,K:4,col:'#56565b',mat:3});
   }
   c.box(M(x-side*.009,y+.08,.05),[.004,.014,.075],'#382623',wood)
  }
 }
 for(let i=0;i<6;i++)c.box(M(5.11,.445,-.36+.164*i),[.386,.005,.080],i%2?C.wood:'#ad744b',{mat:11});
 for(const [x,z,s] of [[3.1,-3.0,1.2],[1.9,-3.05,.8]])planter(c,x,z,s,C.blueD);
 return c.cast()
}
function sandbag(){const c=new Clay();c.loft([[-.40,.10],[-.36,.20],[-.20,.235],[.05,.240],[.24,.225],[.34,.15],[.38,.07],[.42,.05]].map(([y,r])=>ring(0,y,0,r,r,{col:'#b99a66',mat:0})),{N:18});c.loft([ring(0,.30,0,.185,.185,{col:C.red}),ring(0,.335,0,.160,.160,{col:C.red})],{N:18});return c.cast()}
function signboard(){const a=new Clay(),b=new Clay(),S='#9db4bc',put=(c,P)=>c.card(P,S,{both:1,mat:0}).card(P.map(p=>[p[0]*.93,p[1]*.90,p[2]+.02]),'#c9d8da',{mat:0});
 put(a,[[-.9,-.55,0],[.9,-.55,0],[.9,.10,0],[.38,.55,0],[-.9,.55,0]]);put(b,[[.9,.10,0],[.9,.55,0],[.38,.55,0]]);pipe(a,[-.6,-5,-.06],[-.6,.5,-.06],.05,C.steel,{mat:5});pipe(a,[.6,-5,-.06],[.6,.05,-.06],.05,C.steel,{mat:5});return [a.cast(),b.cast()]}
const SIGN_=[10.4,2.55,2.0],TURN=-84;
{const was=buildPlaces;buildPlaces=function(){was();SETS.roof=rooftop();SETS.bag=sandbag();[SETS.sign,SETS.corner]=signboard();SETS.open=tin(true);SETS.egg=new Clay().blob(M(0,0,0),[.022,.028,.022],{N:12,K:9,col:'#fbf0da',mat:7}).cast();SETS.stone=new Clay().box(M(0,0,0),[.5,.5,.5],C.cream).cast();buildBeast()}}
function roofScene(f){
 const t=f.f,s=f.shot,x=f.extra;stamp(SETS.harbour,[ONE],{line:0,bias:3});stamp(SETS.town,[ONE],{line:.8,bias:3});stamp(SETS.roof,[ONE],{bias:1.8});{const g=s===15?band(t,2150,2170,2290,2310)*.012:0;stamp(SETS.tank,[MV(g*sin(t*2.9),0,g*cos(t*3.7))])}
 stamp(SETS.sign,[mm(MV(...SIGN_),RY(TURN))]);{const u=(t-1785)/30,y=u<0?0:-4.9*u*u;stamp(SETS.corner,[mm(MV(...SIGN_),RY(TURN),MV(0,y,u>0?.25*u:0),RZ(u>0?-130*u:0))])}
 if(s<13)stamp(SETS.gantry);if(s===12)stamp(SETS.bag,[mm(MV(x[6],x[7],0),RZ(atan2(x[6]-4.45,3.65-x[7])/D))]);
 if(s===13){const q=x.slice(6,9),w=t>1876?9*exp(-(t-1876)*.05)*sin((t-1876)*.55):2*sin(t*.4);stamp(SETS.open,[mm(MV(...q),RZ(t>1857&&t<1876?6*sin(t):0))]);stamp(SETS.egg,[mm(MV(q[0],q[1]+.018,q[2]),RZ(w*2.2),RX(w),MV(0,.014,0))])}
 if(s>=15&&s<=18){const P=[60,560,-1000],Z=norm(mul(P,-1)),X=norm(cross([0,1,0],Z)),Y=cross(Z,X),k=8.6;glow(add(P,mul(Z,-60)),820,'#ff5a3a',.34);glow(add(P,mul(Z,-60)),640,'#ffb08a',.22);flush();beast(mm(axes(X,Y,Z,P),RZ(8),SC(k)),x,{ghost:1,noShade:1,line:1.5,fog:[.34,.12,.13,.00016],ivory:[1.55,1.6,1.5]})}
 if(s===16&&t>=2392){const q=x.slice(6,9);[[0,0,0,.52],[.42,.5,.2,.30],[-.36,.72,-.15,.34],[.12,1.1,.1,.24]].forEach(([a,b,c,z],i)=>{const g=t>=2414?(t-2414)/30:0,p=[q[0]+a*(1+4*g),max(z*.4,q[1]+b-g*i*1.5),q[2]+c*(1+3*g)];if(p[1]>-3)stamp(SETS.stone,[mm(MV(...p),RX(t*(7+i*3)),RY(t*5+i*60),SC(z,z*.7,z*.85))])})}
}
// Washing. The hem lifts where Tara holds it.
function washing(lift,t){
 const x0=-.12,x1=2.12,top=2.34,bot=.74,nx=22,ny=12,cx=.86,g=(i,j)=>{const u=i/nx,v=j/ny,x=mix(x0,x1,u),e=exp(-pow((x-cx)/.60,2)),b=bot+lift*.93*e,w=.030*sin(u*19+t*.07)*v+.020*sin(u*7-t*.05+v*4)*v;return [x+(.05*sin(u*9)*lift*v),mix(top-.03*sin(PI*((u*6)%1)),b,v),-1.05+w+lift*.34*e*sin(PI*v)]},V=[],G=[];
 for(let j=0;j<=ny;j++){G.push([]);for(let i=0;i<=nx;i++)G[j].push(g(i,j))}
 const N=G.map((a,y)=>a.map((_,x)=>norm(cross(sub(G[y][min(nx,x+1)],G[y][max(0,x-1)]),sub(G[max(0,y-1)][x],G[min(ny,y+1)][x])))));
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=j>=ny-1||j===1?[94,168,164]:[245,236,216];for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])V.push({p:G[j+a][i+b],n:N[j+a][i+b],c,m:10})}
 stamp(sheetOf('sheet',V),[ONE],{two:1,line:0,bias:2});mode(true);const k=[.10,.08,.12],L=(p,q)=>beam(p,q,.007,k,1,1.4,0,false,1,.007,.0005);return ()=>{mode(true);for(let i=1;i<=nx;i++){L(G[0][i-1],G[0][i]);L(G[ny][i-1],G[ny][i])}for(let j=1;j<=ny;j++){L(G[j-1][0],G[j][0]);L(G[j-1][nx],G[j][nx])}beam([-.35,2.38,-1.05],[2.35,2.38,-1.05],.008,'#3a3442',1,1.2,0,false);for(const i of [1,7,14,21])beam(add(G[0][i],[0,.05,.01]),add(G[0][i],[0,-.05,.01]),.018,C.red,1,1.5,0,false)}
}
