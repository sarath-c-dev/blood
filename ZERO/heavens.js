// Above the city: the race, orbit, the long barrel of the ram, and the clouds.
function deck(n,ext,r0,r1,seed,hole=0,col='#eadbd6'){const c=new Clay();for(let i=0;i<n;i++){const a=i*2.39996,d=hole+(ext-hole)*sqrt((i+.5)/n),r=mix(r0,r1,rand(seed+i));c.blob(mm(MV(cos(a)*d+(rand(seed+i*3)-.5)*r,-r*.42+(rand(seed+i*5)-.5)*r*.35,sin(a)*d+(rand(seed+i*7)-.5)*r),RY(i*40)),[r*1.25,r*.72,r],{N:10,K:6,col,mat:0})}return c.cast()}
function spout(){const c=new Clay(),R=[];for(let i=0;i<=44;i++){const u=i/44,r=4.6*(1+.16*sin(i*1.9)+.10*sin(i*.7))*(1+.9*pow(1-u,6));const a=i*.5;R.push({c:[.9*sin(a*.6),-27+250*u,.9*cos(a*.5)],u:[r*cos(a),0,r*sin(a)],v:[-r*sin(a),0,r*cos(a)],e:2.7,col:k=>k%4===0?'#e6f6f4':k%4<3?'#4f9fb4':'#7cc4cf',mat:0})}return c.loft(R,{N:16}).cast()}
function mast(){const c=new Clay();pipe(c,[0,0,0],[0,26,0],.34,'#8a5a3c',{mat:0,N:10});for(const y of [9,16,22])pipe(c,[0,y,-5+y*.1],[0,y,5-y*.1],.16,'#6f4a36',{mat:0});c.card([[.1,9.3,-3.6],[.1,9.3,3.6],[.1,15.6,3],[.1,15.6,-3]],'#e8d9b8',{both:1});for(let i=0;i<5;i++)pipe(c,[0,4+i*4.4,0],[3+i*.4,i*3,6-i],.05,'#3a2a2c',{mat:0});return c.cast()}
{const was=buildPlaces;buildPlaces=function(){was();SETS.deck=deck(300,150,5,13,3);SETS.near=deck(260,60,1.6,4.6,91);SETS.ringed=deck(300,130,5,12,17,27);SETS.spout=spout();SETS.mast=mast();SETS.rock=new Clay().blob(M(0,0,0),[1,.7,.85],{N:7,K:5,col:'#8a7f8a',mat:5}).cast();buildClaw()}}
const MAW=axes([0,0,1],[0,1,0],[-1,0,0],[95,-.8,-11.29]);
// ---- 19.
function raceMood(f){const u=smooth(f.f,2876,2896);dress({key:norm([-.1,.95,-.2]),keyC:mix3c([.92,.52,.45],[.95,.82,.86],u),shade:mix3c([.34,.34,.50],[.30,.36,.56],u),skin:mix3c([.46,.36,.43],[.46,.40,.50],u),rim:norm([.3,-.6,.5]),rimC:mix3c([.50,.20,.16],[.28,.46,.72],u),bounce:[.06,.08,.16],fog:[...mix3c([.34,.13,.14],[.20,.20,.34],u),mix(.0042,.0016,u)],sky:2,skyTint:mix3c([1,1,1],[.55,.62,1.1],u),at:f.actors[0].pos,reach:2.4,cast:.5})}
function raceScene(f){
 const t=f.f,p=f.actors[0].pos,hi=t>=2887;
 if(!hi){stamp(SETS.harbour,[MV(60,0,-10)],{line:0,noShade:1});stamp(SETS.town,[MV(70,-4,-14)],{line:.7,noShade:1});stamp(SETS.town,[mm(MV(40,-14,30),RY(180))],{line:.7,noShade:1});
  stamp(SETS.spout,[mm(MV(62,0,6.5),RY(t*-7))],{line:1.2,noShade:1});stamp(SETS.spout,[mm(MV(93,0,-9.5),RY(t*6))],{line:1.2,noShade:1});
  // The mast comes down across his path. He goes under it.
  const u=(t-2838)/30;stamp(SETS.mast,[mm(MV(139,51.2-1.2*max(0,u),-4.6),RY(8),RX(mix(20,97,smooth(t,2822,2860))))],{line:1.2,noShade:1});
  for(let i=0;i<10;i++){const q=[rand(i)*190,20+60*rand(i+3)+(t-2760)*.28,-26+60*rand(i+7)];if(abs(q[2])<5)q[2]+=9;stamp(SETS.rock,[mm(MV(...q),RX(t*3+i*40),RY(i*70+t*2),SC(.5+1.5*rand(i+1)))],{noShade:1,line:1})}}
 else {stamp(SETS.harbour,[mm(MV(520,-1400,900),SC(2.6,1,2.6))],{line:0,noShade:1,tint:[.34,.62,.95],fog:[.10,.16,.32,.00030]});stamp(SETS.town,[mm(MV(188,-1380,62),SC(1.1))],{line:.5,noShade:1,tint:[1.5,1.3,1.3],fog:[.12,.16,.30,.00018]})}
 const low=hi?{tint:[.80,.74,.86]}:{tint:[.72,.50,.54]};if(hi)stamp(SETS.ringed,[MV(188,104,0)],{line:.9,noShade:1,...low});for(const [x,z] of hi?[[430,0],[-60,0],[190,250],[190,-250]]:[[176,0],[60,120],[60,-130],[290,60],[290,-90]])stamp(SETS.deck,[mm(MV(x,104,z),RX(hi?0:180),RY(x))],{line:hi?.9:.6,noShade:1,...low})
}
function raceMarks(f,R,end){
 const t=f.f,p=f.actors[0].pos,v=norm(sub(frame(min(f.n+1,FIRST+COUNT_-1)).actors[0]?.pos||p,frame(max(FIRST,f.n-1)).actors[0]?.pos||p));mode(true);
 // Short directional strokes, in the world, along his line.
 const k=1-smooth(t,2884,2894);for(let i=0;i<34;i++){const s=cross(v,[0,1,0]),a=rand(i)*6.28,r=1.6+7*rand(i+3),o=add(mul(norm(s),cos(a)*r),[0,sin(a)*r,0]),d=-24+48*wrap(rand(i+9)-t*.055,1),q=add(add(p,mul(v,d)),o);beam(q,add(q,mul(v,-2.2-3*rand(i+5))),.030,i%3?'#e9b8ae':'#ffffff',.42*k,1.1,4,false)}
 for(let i=0;i<4;i++){const o=[0,(rand(i)-.5)*.5,(rand(i+4)-.5)*.5];beam(add(add(p,mul(v,-1.1)),o),add(add(p,mul(v,-2.6-1.2*rand(i+2))),o),.022,i?'#ffb340':'#ffe3a0',.34*k,1.2,4,true)}
 // Spray where he shaves the columns.
 for(const [x,z,t0] of [[62,2.0,2805],[93,-4.6,2828]]){const u=(t-t0)/16;if(u>-.2&&u<1)for(let i=0;i<26;i++){const a=rand(i)*6.28,g=max(0,u+.2),q=[x+cos(a)*3*g-2*g,p[1]-2+4*rand(i+2)+sin(a)*3*g,z+(z>0?-1:1)*2.5*g*rand(i+5)];glow(q,.10+.12*rand(i+6),'#e9fbfb',.85*(1-max(0,u)),7,1,false)}}
 // The cloud deck swallows the lens for a breath.
 const w=band(t,2876,2884,2890,2899);if(w>0){mode(false);const c=mix3c([.62,.40,.42],[.66,.66,.80],smooth(t,2880,2893));poly([[0,0],[W,0],[W,H],[0,H]],c,.93*w);for(let i=0;i<18;i++){const a=i*2.4+t*.13,q=420+420*rand(i);spot(960+cos(a)*q*1.3,540+sin(a)*q*.8-(t-2885)*26,360,240,i%2?[.80,.60,.62]:[.86,.84,.94],.5*w,5,false)}}
}
// ---- Orbit.
function orbitMood(f){
 const t=f.f,s=f.shot,a=f.actors[0],g=a?a.charge:0;
 const ball=s===24&&f.n<3600?[...norm([-.46,-.12,-.88]),.245]:s===28&&t>=4134?[...norm([-.25,-.86,-.45]),.98]:s===21?[...norm([0,-.80,-.60]),.95]:s===1||s===24?[...norm([.30,-.94,.12]),1.13]:[...norm([-.18,-.90,-.42]),1.02];
 const key=s===1||s===24&&f.n>=3600?norm([-.55,.62,-.45]):norm([-.35,.62,.70]);
 const amber=t>=3714&&t<4128?clamp(g):0;
 dress({key,keyC:mix3c([.94,.92,.97],[1.04,.90,.70],amber),shade:mix3c([.27,.31,.50],[.42,.34,.38],amber),skin:mix3c([.42,.38,.50],[.56,.42,.38],amber),rim:norm([.1,-.95,.25]),rimC:[.20,.46,.92],bounce:[.05,.12,.30],fog:[0,0,0,0],sky:4,ball,sun:[-.4,.75,.5],at:a?a.pos:[0,0,0],reach:1.9,cast:.55})
}
const faceX=f=>95-f.extra[3];
function orbitScene(f){
 const t=f.f,x=f.extra,far=f.shot===21;beast(MAW,x,{noShade:1,ghost:1,line:1.3,ivory:mix3c([.93,.90,.88],[.90,.81,.70],clamp(f.actors[0]?.charge||0)*(t>=3714&&t<4128?1:0))});
 if(far){const P=[-4.02,9.72,29.86],q=norm([-.707,.68,.16]),Q=sub(P,mul(q,30.4)),y=mul(q,-1),z=norm(sub([0,0,1],mul(y,y[2]))),X_=cross(y,z),g=clamp((t-3080)/17),a=t<3097?-38*(1-pow(g,1.35)):78*(1-exp(-(t-3097)/8));stamp(BEAST.claw,[mm(MV(...Q),RZ(a),axes(X_,y,z),MV(-9.3,0,0))],{noShade:1,line:1.6,ghost:1})}
 // Slow wreckage gives his speed something to pass.
 const C_=cam.E,Lw=150;for(let i=0;i<22;i++){const p=[0,1,2].map(j=>C_[j]-Lw/2+wrap(rand(i*3+j)*Lw*9-C_[j]+(j===0?t*.02:0),Lw));const d=sub(p,C_);if(len(d)<16||p[0]>40&&f.shot!==28)continue;stamp(SETS.rock,[mm(MV(...p),RX(i*40+t*.8),RY(i*77+t*.5),SC(.15+.8*rand(i+2)))],{noShade:1,line:.8,ghost:1})}
}
function fractures(f,k,heat){ // Concentric cracks of amber, running out from his hands.
 const X=faceX(f)-.02,t=f.f,c0=[0,0];mode(true);const P=(r,a)=>{const y=sin(a)*r,z=cos(a)*r*-1+0;return [X,y,z]},inR=p=>hypot(p[1]+.8,p[2]+11.29)<11.38,R_=.25+13*k;
 const line=(p,q,w,a)=>{if(inR(p)&&inR(q)){beam(p,q,w*2.6,'#ff8a1a',.35*a,2.4,4,true);beam(p,q,w,'#ffc24a',a,1.5,0,false);beam(p,q,w*.4,'#fff2c4',a,1,0,false)}};
 for(let i=0;i<15;i++){let a=i*.4189+.3*rand(i),p=P(.13,a);for(let j=1;j<=13;j++){const r=.13*pow(1.42,j)*(1+.1*rand(i*7+j));if(r>R_)break;a+=(rand(i*13+j*3)-.5)*.34;const q=P(r,a),h=clamp((R_-r)/1.2)*(.45+.55*pow(.5+.5*sin(r*3-t*.42),2))*heat;line(p,q,.012+.011*r,h);p=q}}
 for(let j=0;j<8;j++){const r=.35*pow(1.62,j);if(r>R_)break;for(let i=0;i<40;i++){if(rand(i*3+j*11)<.24)continue;const a=i*PI/20,b=(i+1)*PI/20,g=q=>r*(1+.05*sin(q*9+j*2));line(P(g(a),a),P(g(b),b),.008+.010*r,clamp((R_-r)/1.1)*.85*heat)}}
}
function orbitMarks(f,R,end){
 const t=f.f,s=f.shot,a=f.actors[0],x=f.extra,X=faceX(f);mode(true);
 const H_=at(MAW,[0,0,-62]),live=1-x[5];if(x[5]<.9){glow(H_,26,'#ff3a24',.50*live);glow(H_,13,'#ff9a6a',.35*live)}
 if(t<4116||t>=4116)for(const i of [0,1]){const cut=t<[3972,4014][i]?0:t-[3972,4014][i]+.5;if(x[5]<.05&&cut<70)tendon(MAW,i,x[3],cut,t,s===22?1.15:1)}
 if(s===20){
  const k=band(t,2928,2932,2974,2979),p=x.slice(6,9);if(k>0){for(const e of R[0].eyes)laser(e,p,k,{w:.011});glow(p,3.4,'#ffd070',.9*k);glow(p,.9,'#ffffff',k);
   // It skips off the plate and away into nothing.
   const d=norm([-.72,.40+.25*sin(t*.11),.50]),q=add(p,mul(d,160));beam(p,q,2.0,'#ff9a1e',.35*k,3,4,true);beam(p,q,.55,'#ffd070',.8*k,1.8,4,true,.0);for(let i=0;i<20;i++){const g=rand(i+floor(t)*3)*6.28,r=2+7*rand(i*5+t),e=add(p,add(mul(d,r),[0,sin(g)*r*.7,cos(g)*r*.7]));beam(p,e,.10,'#ffdf95',.9*k,1.2,4,true)}}
  const near=band(t,2976,2982,2996,3004);if(near>0){const p2=R[0].head;beam(add(p2,[9,-3,2]),add(p2,[-14,3.6,2.8]),.16,'#ffd070',near,2,0,true);beam(add(p2,[9,-3,2]),add(p2,[-14,3.6,2.8]),.9,'#ff9a1e',.4*near,3,4,true)}
  // Through the seam, two soft red cables, flexing.
  const g=band(t,3021,3026,3038,3045);if(g>0)for(const o of [-2.6,2.2]){let p=null;for(let i=0;i<=20;i++){const v=i/20,r=mix(52,15,v),z=mix(-2,20,sin(v*PI*.5)),w=1.6*sin(v*7+t*.42+o)*g,q=at(MAW,[-.866*r+.5*(o+w),.5*r+.866*(o+w),z]);if(p){beam(p,q,2.0,'#3a0a10',g,2.5,0,false);beam(p,q,1.5,'#e0262a',g,2,0,false);beam(p,q,.5,'#ffb09a',g,1,0,false);beam(p,q,5,'#ff3a2a',.25*g,3,4,true)}p=q}}}
 if(s===21&&t>=3097){const u=(t-3097)/20,p=[-4.2+.1,9.72,30.0];if(u<1){for(let i=0;i<22;i++){const g=i*.57,d=[cos(g),sin(g),.3*sin(i)];beam(add(p,mul(d,.3+2.2*u)),add(p,mul(d,.5+3.6*u)),.05,i%3?'#ffb340':'#fff0c8',1-u,1.6,0,true)}}
  const fl=.5+.5*sin(t*1.3);glow(at(R[0].M[1],[.12,.12,.05]),.5,'#ffae3a',.55*fl*(1-smooth(t,3130,3205)));for(let i=0;i<5;i++)beam(at(R[0].M[1],[.13,.02+.05*i,.06]),at(R[0].M[1],[.02,.06+.05*i,.13]),.006,'#ffb340',fl*(1-smooth(t,3130,3205)),1.3,0,false);
  const b=(t-3099)/26;if(b>0&&b<1)steam(add(R[0].head,[.1,-.05,.1]),b,6,.30,'#dfeaff',.5)}
 if(s===22&&t>3212&&t<3236){const b=(t-3212)/24;steam(add(R[0].head,[.12,-.05,0]),b,5,.12,'#dfeaff',.4)}
 if(t>=3714&&t<4116){const k=t<3716?.04:clamp((t-3716)/34),q=t>4040?1:clamp((t-3716)/6);fractures(f,pow(k,.75),q*(t<3900?1:.62))}
 if(a){
  if(a.flow>0){current(R[0],1,t,a.flow,1,{reach:t<3740?smooth(t,3715,3736):1});if(t>3804)current(R[0],0,t,a.flow,1)}
  if(a.flow<0){current(R[0],1,t*1.6,-a.flow,-1);current(R[0],0,t*1.6,-a.flow,-1)}
  if(t>=3714&&t<4116){const c=R[0].palm(1);glow(c,.20,'#ffc050',.42*a.charge);glow(c,.5,'#ff9a28',.14*a.charge);if(f.n>=3852&&f.n<3878){glow(c,7,'#ffb340',.5);glow(c,2,'#fff2c8',.9)};if(t>3804)glow(R[0].palm(0),.30,'#ffc050',.45*a.charge)}
  // The stitches go. Under them the cuff is one line of gold.
  if(t>=3790&&t<4128){const F_=R[0].M[9],g=smooth(t,3796,3836)*(t<4102?1:1-smooth(t,4102,4124)),p=at(F_,[-.0405,-.250*.795,.012]),q=at(F_,[-.0405,-.250*.945,.008]);beam(p,q,.030,'#ff9a28',.55*g,4,0,true);beam(p,q,.011,'#ffe9a8',g,2.4,0,false);for(let i=0;i<3;i++){const u=(t-(3800+i*11))/14;if(u>0&&u<1)for(let j=0;j<7;j++){const h=rand(j+i*9)*6.28,o=at(F_,[-.043,-.206-i*.0125,.010]);beam(o,add(o,[cos(h)*.10*u-.05*u,sin(h)*.10*u+.05*u,.04*u]),.003,'#ffcf70',1-u,1.2,0,true)}}}
 }
 if(s===27){const k=band(t,3938,3944,4026,4034),p=x.slice(6,9);if(k>0){for(const e of R[0].eyes)laser(e,p,k,{w:.010});glow(p,2.2,'#ffd070',.8*k);glow(p,.6,'#ffffff',k)}
  for(const [i,t0] of [[0,3972],[1,4014]]){const u=(t-t0)/22;if(u>=0&&u<1){const q=at(MAW,lerp3(ANCHOR[i],[TIE[i][0],TIE[i][1],x[3]-59],.8));glow(q,7*(1-u*.5),'#ff8a4a',.8*(1-u));for(let j=0;j<18;j++){const h=rand(j+i*30)*6.28,e=rand(j+5)*2-1;beam(add(q,[e*6*u,cos(h)*7*u,sin(h)*7*u]),add(q,[e*8*u,cos(h)*9*u,sin(h)*9*u]),.22,j%2?'#ff5a3a':'#ffd0a0',1-u,1.5,0,true)}}}}
 if(s===28){
  if(t>=4112&&t<4134){const u=clamp((t-4114)/12),c=add(lerp3(R[0].palm(0),R[0].palm(1),.5),[.02,0,0]);for(let j=0;j<3;j++){const r=.3+(3.2+j*1.6)*max(0,u-j*.14);if(r>.31){let p=null;for(let i=0;i<=40;i++){const h=i*PI/20,q=[c[0]+.35+2.6*max(0,u-j*.14),c[1]+cos(h)*r,c[2]+sin(h)*r];if(p){beam(p,q,.20*(1-u)+.05,j?'#ffb340':'#fff0bc',1-u*.85,2.2,0,true);beam(p,q,.8,'#ff8a1a',.25*(1-u),3,4,true)}p=q}}}glow(c,1.5,'#ffc860',.8*(1-u))}
  if(t>=4134){ // The ram goes home. One point of white, and everything folds round it.
   const tip=at(MAW,[0,0,x[3]-60]);if(t<4160)for(let i=0;i<16;i++){const h=i*.4,o=[0,cos(h)*12.4-.8,sin(h)*12.4-11.25];beam([faceX(f)-2,o[1],o[2]],[faceX(f)-2-30*rand(i)-12,o[1],o[2]],.7,i%2?'#ffb340':'#ffe7a8',.7,1.5,4,true)}
   const u=(t-4158)/40;if(u>0){const g=u<.25?u/.25:max(0,1-(u-.25)/.75);glow(H_,8+46*g,'#ffe8c0',.9*g);glow(H_,4+12*g,'#ffffff',min(1,g*1.6));beam(add(H_,[-90*g,0,0]),add(H_,[90*g,0,0]),1.6,'#fff4dc',.8*g,1.5,1,true)}
   glow(a.pos,1.6,'#ffb340',.55);glow(a.pos,.5,'#fff0c0',.7)}}
}
// ---- 23. Down the barrel. At the far end, a harbour.
const DOWN=axes([1,0,0],[0,0,1],[0,-1,0],[0,0,0]);
function barrelScene(f){const x=f.extra;dress({key:norm([.75,.35,.45]),keyC:[.98,.80,.74],shade:[.26,.26,.42],skin:[.4,.4,.5],rimC:[.4,.6,1.0],rim:[0,-1,0],fog:[.14,.30,.48,.00022],sky:4,ball:[0,-1,0,1.46],cast:0,at:[0,0,0]});
 stamp(SETS.town,[mm(MV(22.5,-167,7.0),SC(.105))],{line:.5,tint:[1.35,1.2,1.15]});beast(DOWN,x,{line:1.3,ivory:[.86,.80,.78]})}
function barrelMarks(f){const t=f.f,c=[24,-170,1],r=17.5;mode(true);facet(Array.from({length:48},(_,i)=>add(c,[cos(i*PI/24)*r,-1,sin(i*PI/24)*r])),'#2f7f92');let p=null;for(let i=0;i<=72;i++){const a=i*PI/36,q=add(c,[cos(a)*r,0,sin(a)*r]);if(p){beam(p,q,.55,'#e9fbff',.9,2,0,false);if(i%6<3)beam(add(c,mul(sub(p,c),1.16)),add(c,mul(sub(q,c),1.16)),1.2,'#ff5a3a',.9,2.4,0,false)}p=q}
 // The staircase, a tiny bright zigzag.
 p=null;for(let i=0;i<=9;i++){const q=add(c,[-5.5+i*1.25,.1,(i%2?1.25:-1.25)+2.2-i*.55]);if(p)beam(p,q,.34,'#fff0b8',1,2.2,0,false);p=q}
 for(let i=0;i<30;i++){const u=wrap(rand(i)+t*.012,1),a=i*2.4,rr=mix(26,8,u);const q=add(c,[cos(a+u*3)*rr,160*u,sin(a+u*3)*rr]);beam(q,add(q,[0,5,0]),.10,'#d6ecf4',.5,1.2,0,false)}}
// ---- The cloud sea, and the last page.
function cloudMood(f){const s=f.shot,a=f.actors[0];if(s===29){const u=smooth(f.f,4200,4250);dress({key:norm([.5,.62,.3]),keyC:mix3c([.88,.60,.56],[1.02,.88,.74],u),shade:mix3c([.42,.34,.46],[.62,.52,.64],u),fog:[...mix3c([.55,.28,.28],[1,.80,.64],u),.0022],sky:3,skyTint:mix3c([.55,.36,.40],[1,1,1],u),cast:0});return}
 const u=smooth(f.f,4530,4605);dress({key:norm([.62,.46,.42]),keyC:mix3c([.80,.80,.84],[1.06,.91,.76],u),shade:mix3c([.56,.58,.66],[.68,.55,.64],u),skin:mix3c([.62,.56,.60],[.70,.54,.54],u),rim:norm([.3,.5,-.8]),rimC:mix3c([.1,.1,.1],[.50,.34,.18],u),bounce:[.20,.14,.12],fog:[...mix3c([.74,.74,.78],[1,.82,.68],u),mix(.055,.0030,u)],sky:3,skyTint:mix3c([.80,.80,.86],[1,1,1],u),at:a?a.pos:[0,0,0],reach:1.8,cast:.7})}
function cloudScene(f){
 const t=f.f,s=f.shot;
 if(s===29){for(const [x,z,r] of [[0,0,0],[260,-60,70],[-260,-60,140],[120,-300,30],[-140,-310,200],[0,150,90]])stamp(SETS.deck,[mm(MV(x,0,z),RY(r))],{line:.8,noShade:1,tint:[1,.95,.93]});
  // One ring, rolling out from where it fell in on itself.
  const r=14+150*(1-pow(1-(t-4200)/62,2.2));for(let i=0;i<54;i++){const a=i*2*PI/54,q=[cos(a)*r,9+2*sin(i*1.7),-70+sin(a)*r*.85];stamp(SETS.puff,[mm(MV(...q),RY(i*40),SC(7.5+2*rand(i),4.6+1.4*rand(i+3),6.5))],{line:.9,noShade:1,tint:[1.06,.98,.90]})}return}
 const p=f.actors[0].pos,dy=min(-3.9,p[1]-4.6);if(t>=4540){for(const [x,z,sc,y] of [[0,0,1,0],[62,-44,1.2,.6],[-62,-46,1.1,.4],[20,-96,1.8,1.4],[110,-100,2,1.4],[-100,-120,2.1,1.6]])stamp(SETS.near,[mm(MV(x+10,dy+y,z),RY(x*3),SC(sc))],{line:.8,noShade:1})}
 if(t>=4540)for(const [x,z] of [[0,-230],[190,-260],[-200,-250],[420,-200]])stamp(SETS.deck,[mm(MV(x,dy-1,z),RY(x),SC(1.2,1.5,1.2))],{line:.6,noShade:1});
 if(t<4764){const q=band(t,4636,4646,4650,4662);cloudlet(f.cloud,.78,t,{pull:.35*q,tint:t>4560?[.66,.71,.84]:null});if(t>4634&&t<4664)for(let i=0;i<9;i++){const a=i*.7,u=smooth(t,4634,4650);stamp(SETS.puff,[mm(MV(f.cloud[0]+cos(a)*(.5+.5*u),p[1]-2.35+.40*sin(u*PI)*rand(i+1),f.cloud[2]+sin(a)*(.5+.4*u)),SC(.42,.30,.38))],{line:.8,noShade:1})}}
}
function cloudMarks(f,R,end){
 const t=f.f,s=f.shot;
 if(s===29){mode(true);// The harbour's water lets go and falls as one wide shower.
  const k=smooth(t,4204,4222);for(let i=0;i<150;i++){const x=(rand(i)-.5)*120,z=-70+(rand(i+3)-.5)*70,u=wrap(rand(i+7)+t*.030,1),y=120-130*u;beam([x,y,z],[x-.6,y+13,z],.42,i%3?'#5fa5b8':'#eafaff',.95*k*(1-smooth(t,4250,4262)*.3),1.2,4,false)}
  const g=1-smooth(t,4200,4236);glow([0,150,-90],70,'#fff2d8',.8*g);return}
 mode(true);if(f.rain>0){const y=f.actors[1].pos[1]+.50;drizzle(f.cloud,.78,t,f.rain,y)}
 const grey=1-smooth(t,4548,4598);if(grey>0){mode(false);poly([[0,0],[W,0],[W,H],[0,H]],[.76,.76,.80],.62*grey);for(let i=0;i<12;i++){const x=wrap(rand(i)*2600-t*(9+6*rand(i+3)),2700)-400;spot(x,rand(i+5)*1080,420,210,[.90,.90,.93],.5*grey,5,false)}mode(true)}
 if(s===31&&f.actors[1]){const h=pose(f.actors[1]).palm(1),k=band(t,4598,4606,4640,4660);for(let i=0;i<9;i++){const u=wrap(rand(i)+t*.02,1),q=add(h,[.35-.9*u,.10*sin(i*2+u*4),(rand(i+2)-.5)*.25]);beam(q,add(q,[-.16,0,0]),.004,'#fff8e6',.6*k,1.1,4,false)}}
 end.cut=.96;end.uBloomK=.16;
 if(s===32){const n=at(R[1].M[3],[0,.082*.95,.118*.95]);if(t>=4684&&t<4692){const u=(t-4684)/8;const q=add(n,[0,.9*(1-u),0]);beam(q,add(q,[0,.05,0]),.007,'#e9fbff',1,2,0,false)}if(t>=4692&&t<4701){const u=(t-4692)/9;for(let i=0;i<7;i++){const a=i*.7;glow(add(n,[.05*u,cos(a)*.07*u+.03*u-.10*u*u,sin(a)*.09*u]),.0032,'#eafcff',1-u*.6,7,1,false)}if(t<4700)glow(add(n,[.006,0,0]),.008,'#dff6ff',.9,7,.8,false)}}
}
// ZERO, lettered by hand in warm ivory. The last raindrop finds the O.
function titlePage(f){
 const t=f.f,k=t-4764;open();mode(false);poly([[0,0],[W,0],[W,H],[0,H]],'#141b38');spot(960,520,1250,760,'#22305e',.75,5,false);
 const I='#f4e6c8',ink=(P,w)=>{for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i],u=(i-.5)/(P.length-1),h=(typeof w==='function'?w(u):w)*(1+.022*sin(i*1.9)),l=hypot(x1-x0,y1-y0)||1,a=-(y1-y0)/l*h/2,b=(x1-x0)/l*h/2;poly([[x0+a,y0+b],[x1+a,y1+b],[x1-a,y1-b],[x0-a,y0-b]],I);spot(x1,y1,h*.505,h*.505,I,1,7,false)}spot(...P[0],(typeof w==='function'?w(0):w)*.5,(typeof w==='function'?w(0):w)*.5,I,1,7,false)},S=(a,b,n=16,wob=5,se=0)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return [mix(a[0],b[0],u)+wob*sin(u*5+se),mix(a[1],b[1],u)+wob*sin(u*4+se+1)]});
 const T=370,Bt=690;
 ink(S([455,T+8],[690,T-4],14,4,1),50);ink(S([684,T],[462,Bt-4],16,5,2),46);ink(S([458,Bt],[706,Bt-6],14,4,3),52);
 ink(S([806,T-2],[798,Bt+2],16,4,4),50);ink(S([806,T+2],[985,T-6],12,4,5),46);ink(S([802,532],[946,526],10,3,6),42);ink(S([800,Bt],[992,Bt-4],12,4,7),48);
 ink(S([1096,T],[1090,Bt+4],16,4,8),50);{const P=[];for(let i=0;i<=20;i++){const a=-PI/2+i*PI/20;P.push([1116+cos(a)*132,T+84+sin(a)*88])}ink([[1096,T-2],...P,[1100,T+172]],46)}ink(S([1130,T+176],[1258,Bt+6],14,5,9),48);
 {const P=[];for(let i=0;i<=44;i++){const a=-PI/2+.06+i*2*PI/44*.995;P.push([1452+cos(a)*(128+3*sin(i*.9)),530+sin(a)*(164+4*cos(i*.7))])}ink(P,u=>46+8*sin(u*6.28+1))}
 const y=k<8?-40:k<18?mix(-40,530,pow((k-8)/10,1.8)):530;if(k>=8){if(k<18){poly([[1452,y-64],[1462,y-18],[1442,y-18]],'#bfe8f2');spot(1452,y-10,13,15,'#bfe8f2',1,7,false)}else{const u=k-18,s=u<3?1.5-.16*u:1+.05*sin(u*.5)*exp(-u*.12);spot(1452,530,19*s,19/s**.5,'#bfe8f2',1,7,false);spot(1446,524,5,5,'#ffffff',.95,7,false);const r=20+u*3.1;if(u<22)spot(1452,530,r,r,'#bfe8f2',.75*(1-u/22),6,false)}}
 flush()
}
