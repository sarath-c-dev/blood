// The cast. Each person is modelled once in a resting pose and hung on the
// bones that rig.blood solved. Faces are drawn fresh in every frame.
let CLIP=null;const CAST=[],STITCH=[];
function actorsReady(){
 for(const k of [0,1,2,3,4])CAST[k]=person(k);CLIP=new Clay().loft([[-.006,.016],[.004,.018],[.009,.011]].map(([y,r])=>ring(0,y,0,r,r,{col:"#c98f35",mat:3})),{N:12}).cast();
 for(let i=0;i<3;i++){const c=new Clay();c.box(mm(MV(-.0395,-.25*.825-i*.0125,.010-i*.0015),RY(-14),RX(8)),[.0022,.0026,.0120],'#fff3d6',{mat:4});STITCH.push(c.cast())}
}
function cast(k){return CAST[k]||(CAST[k]=person(k))}
// ---- Joints. The twenty solved bones gain fingers, a jaw, and half-way joints at
// the elbow, knee, hip, wrist and waist that share out every bend.
const half_=(A,Z,P)=>{const y=norm([A[1]+Z[1],A[5]+Z[5],A[9]+Z[9]]),z0=[A[2]+Z[2],A[6]+Z[6],A[10]+Z[10]],x=norm(cross(y,z0)),z=cross(x,y);return [x[0],y[0],z[0],P[3],x[1],y[1],z[1],P[7],x[2],y[2],z[2],P[11]]};
// The same person k frames ago, if the film was already in this scene.
function before(a,k){if(a.n-k<FIRST)return null;const g=frame(a.n-k);if(g.f!==a.story-k||g.place!==a.place)return null;const q=g.actors[a.i];return q&&q.kind===a.kind?q:null}
// Follow-through. Anything loose is a weight on a spring: it answers every change
// of speed a moment late, overshoots, and settles. get picks the point it hangs from.
function loose(a,get,most,soft=.35,w=.75,z=.24){
 const P=[get(a)];for(let k=1;k<=11;k++){const q=before(a,k);P.push(q?get(q):null)}let n=1;while(n<P.length&&P[n])n++;if(n<3)return [0,0,0];const vx=sub(P[n-2],P[n-1]);for(let k=n;k<P.length;k++)P[k]=sub(P[k-1],vx);
 let o=[0,0,0];const d=w*sqrt(1-z*z);for(let k=0;k<10;k++){const h=exp(-z*w*k)*sin(d*k)/d,A=add(sub(P[k],mul(P[k+1],2)),P[k+2]||P[k+1]);if(k<10&&P[k+2])o=sub(o,mul(A,h))}
 o=mul(o,soft);const l=len(o);return l>1e-6?mul(o,most*tanh(l/most)/l):o
}
const spot_=(M,p)=>at(M,p),shiftM=(M,o)=>{const q=M.slice();q[3]+=o[0];q[7]+=o[1];q[11]+=o[2];return q};
function pose(a){
 if(a.rig)return a.rig;
 const k=a.kind,b=BUILDS[k],M=a.b,R=REST[k],h=b.hand,S=[],L=LOOK[k],big=L.loose||0;
 for(const j of [0,1]){
  const s=j?-1:1,H=M[10+j],[c,d,t]=j?[a.rc,a.rd,a.rh]:[a.lc,a.ld,a.lh],q=B.finger+j*15;
  const dv=norm(lerp3([s*.74,-.62,.26],[s*.10,-.78,.62],t)),zt=lerp3([-s*.5,0,1],[-s*.85,.1,.25],t),y=mul(dv,-1),z=norm(sub(zt,mul(y,dot(zt,y)))),x=cross(y,z);
  M[q]=mm(H,axes(x,y,z,mul([s*THUMB[0],THUMB[1],mix(THUMB[2],.013,t)],h)));M[q+1]=mm(M[q],MV(0,-THUMB[3]*h,0),RX(-mix(7,44,t)));M[q+2]=mm(M[q+1],MV(0,-THUMB[4]*h,0),RX(-mix(9,40,t)));
  const point=j&&a.tag>.5&&a.tag<1.5,hook=(j?a.tag>1.5:a.tag<-.5)?abs(a.tag)/2:0;
  // A relaxed hand is never flat: each finger curls a little more than the last.
  DIGIT.forEach((g,i)=>{const easy=c*(1-c)*4;let e=min(1,c*(1+.05*i)+easy*.05*(i-1.2));if(point&&i===0)e=.04;if(hook)e=mix(e,i===3?c*.62:1,hook);const fan=[11,3.5,-4,-13][i]*d+[2.5,.6,-1.2,-3.2][i]*(1-c)-(hook&&i===3?14*hook:0),n=q+3+i*3;
   M[n]=mm(H,MV(s*g[0]*h,g[1]*h,0),RZ(s*fan),RX(-mix(3,76,e)));M[n+1]=mm(M[n],MV(0,-g[2]*h,0),RX(-mix(5,102,pow(e,.88))));M[n+2]=mm(M[n+1],MV(0,-g[3]*h,0),RX(-mix(3,58,pow(e,.95))))});
  M[B.elbow+j]=half_(M[6+j],M[8+j],M[8+j]);M[B.knee+j]=half_(M[12+j],M[14+j],M[14+j]);M[B.hip+j]=half_(M[0],M[12+j],M[12+j]);M[B.wrist+j]=half_(M[8+j],M[10+j],M[10+j]);
  // The end of the sleeve keeps going when the arm stops.
  const F=M[8+j],ax=[-F[1],-F[5],-F[9]],o=loose(a,q=>[q.b[10+j][3],q.b[10+j][7],q.b[10+j][11]],big?.045:.010,big?.42:.10);M[B.cuff+j]=shiftM(mm(M[8+j],MV(0,-b.fore,0)),add(mul(ax,dot(o,ax)*.9),mul(o,.18)))
 }
 const jp=sub(R[B.jaw],R[3]);M[B.jaw]=mm(M[3],MV(...jp),RX(13*a.open));M[B.belly]=half_(M[0],M[1],M[1]);
 const hl=L.style==='bob'?.050:L.style==='curls'||L.style==='quiff'||L.style==='mop'?.014:.006,ho=loose(a,q=>spot_(q.b[3],[0,.15*b.head,0]),hl*b.head,L.style==='bob'?.55:.22,.62,.20),g=L.style==='bob'?M[3][5]:1;
 // Hair hangs: when the head tips, the loose ends swing toward the ground.
 const down=L.style==='bob'?mul(sub([0,-1,0],[-M[3][1],-M[3][5],-M[3][9]]),.055*b.head):[0,0,0];M[B.hair]=shiftM(mm(M[3],MV(0,.15*b.head,0)),add(ho,down));
 // Ribs fill and empty.
 const br=1+.030*(a.breath||0),W_=M[1].slice();for(const i of [2,6,10])W_[i]*=br;for(const i of [0,4,8])W_[i]*=1+(br-1)*.5;
 M[B.hem]=shiftM(M[0],loose(a,q=>[q.b[0][3],q.b[0][7],q.b[0][11]],big?.030:.008,big?.5:.15));
 for(let i=0;i<64;i++){const m=i===1?W_:M[i],r=R[i],o=m.slice();o[3]-=m[0]*r[0]+m[1]*r[1]+m[2]*r[2];o[7]-=m[4]*r[0]+m[5]*r[1]+m[6]*r[2];o[11]-=m[8]*r[0]+m[9]*r[1]+m[10]*r[2];S[i]=o}
 const palm=j=>at(M[10+j],[0,-.052*h,.017*h]);
 return a.rig={S,M,palm,head:at(M[3],[0,.118*b.head,.03]),eyes:[1,-1].map(s=>at(M[3],mul([s*.0335,.114,.094],b.head)))}
}
// Cloth creases that appear as a joint closes, drawn fresh in every frame.
function creases(a){
 const k=a.kind;if(k>4||k===12)return;const r=pose(a),M=r.M,b=BUILDS[k],L=LOOK[k],bk=mix(1,b.bulk,.9),lo=L.loose||0;if(project(at(M[1],[0,0,0]))[3]>15)return;
 const C=(h,q)=>{const c=dark(h,.40);return [0,1,2].map(i=>c[i]/255*light.tint[i]*mix(.55,1,q))},ang=(A,Z)=>acos_(A[1]*Z[1]+A[5]*Z[5]+A[9]*Z[9])/D;
 const fan=(T,rad,y0,bend,from,sgn,col,n)=>{const f=clamp((bend-from)/70);if(f<=0)return;for(let i=0;i<n;i++){const v=(i-(n-1)/2)*.020*bk+y0,w0=.95-.16*abs(i-(n-1)/2);let p=null;for(let q=0;q<=6;q++){const t=(q/6*2-1)*w0*f**.5,z=cos(t)*rad*sgn*(1.0+.02*i),x=sin(t)*rad,P=at(T,[x,v+.010*sin(t*2.2+i)*bk,z+sgn*.0012]);const e=1-pow(abs(q/3-1),2.2);if(p)beam(p,P,.0036*bk*f*(.35+.65*e),col,.85*f,1.1,0,false,.85*f,.0036*bk*f*(.35+.65*e),.0012);p=P}}};
 for(const j of [0,1]){
  fan(M[B.elbow+j],(.0455+lo)*bk,0,ang(M[6+j],M[8+j]),28,1,C(L.top,1),3);
  if(!L.skirt){fan(M[B.knee+j],.0600*b.bulk,0,ang(M[12+j],M[14+j]),34,-1,C(L.legs,1),3);fan(M[B.hip+j],.0880*b.bulk,-.03*bk,ang(M[0],M[12+j]),32,1,C(L.legs,1),3)}
 }
}
const acos_=v=>Math.acos(max(-1,min(1,v)));
function actor(a,o={}){const r=pose(a);stamp(cast(a.kind),r.S,o);
 if(a.kind===0){const g=a.charge,lit=i=>clamp(g*3-i);for(let i=0;i<3;i++){if(a.scorch>i)continue;const v=a.stitch?a.stitch[i]:lit(i);stamp(STITCH[i],[mm(r.M[B.cuff+1],MV(0,BUILDS[0].fore,0))],{glow:1,line:0,tint:lerp3([.80,.76,.70],[1.35,1.02,.50],v),ghost:1})}}
 return r}
// ---- Faces, drawn in the plane of the face and laid on the skull.
function visage(a){
 const r=pose(a),L=LOOK[a.kind],s=BUILDS[a.kind].head,M=r.M[3],J=r.M[B.jaw],jo=sub(REST[a.kind][B.jaw],REST[a.kind][3]);
 const fz=[M[2],M[6],M[10]],fx=[M[0],M[4],M[8]],c0=at(M,[0,.10*s,.05*s]),to=norm(sub(cam.E,c0));if(dot(fz,to)<-.32)return;if(project(c0)[3]>46)return;
 const near=dot(fx,to),profile=1-smooth(dot(fz,to),.06,.48);
 const P=(x,y0,l=.0013)=>{
  const y=L.baby?y0*.83+.004:y0;
  // Turn the lip corners into the cheek. The visible half of the mouth
  // must still read when viewed edge-on.
  const lip=profile*band(y0,.017,.030,.058,.068);
  const u=x+near*lip*.0075,z=surf(u,y,L)+l-lip*.0055*pow(clamp(abs(x)/.021),2);
  const w=jawed(y,z),p=mul([u,y,z],s),h=at(M,p);
  const q=w>0?lerp3(h,at(J,sub(p,jo)),w):h;
  return lip?add(q,mul(to,.006*s*lip)):q
 };
 const lit=smooth(dot(norm(add(mul(fz,.8),[0,.25,0])),light.key),-.25,.45)*(light.face??1),tone=mix3c(light.skin,light.keyC,lit),wt=mix3c(mul(add(light.shade,light.skin),.58),light.keyC,lit);
 const skinC=(h,k=1)=>{const c=hex(h);return [0,1,2].map(i=>c[i]*tone[i]*k*light.tint[i])},plain=h=>{const c=hex(h);return [0,1,2].map(i=>c[i]*wt[i]*light.tint[i])};
 const inkC=[.10*light.tint[0],.065*light.tint[1],.085*light.tint[2]];
 const fill=(Q,c,al=1)=>{const V=Q.map(q=>project(P(q[0],q[1])));if(V.some(v=>v[3]<.07))return;const d=dye(c,al);for(let i=2;i<V.length;i++){vert(V[0],0,0,d,0);vert(V[i-1],0,0,d,0);vert(V[i],0,0,d,0)}};
 const strip=(A,Z,c,al=1)=>{const U=A.map(q=>project(P(q[0],q[1]))),V=Z.map(q=>project(P(q[0],q[1])));if(U.some(v=>v[3]<.07))return;const d=dye(c,al);for(let i=1;i<U.length;i++){vert(U[i-1],0,0,d,0);vert(V[i-1],0,0,d,0);vert(V[i],0,0,d,0);vert(U[i-1],0,0,d,0);vert(V[i],0,0,d,0);vert(U[i],0,0,d,0)}};
 const stroke=(Q,w,c,al=1)=>{const A=[],Z=[];Q.forEach((q,i)=>{const p=Q[max(0,i-1)],n=Q[min(Q.length-1,i+1)],dx=n[0]-p[0],dy=n[1]-p[1],l=hypot(dx,dy)||1,k=(typeof w==='function'?w(i/(Q.length-1)):w)/2;A.push([q[0]-dy/l*k,q[1]+dx/l*k]);Z.push([q[0]+dy/l*k,q[1]-dx/l*k])});strip(A,Z,c,al)};
 const E=L.eye,side=dot(light.key,fx)>0?-1:1,taper=t=>sin(PI*min(.98,max(.06,t)));
 // The bridge and cheeks are modelled in the skull. Just the two nostrils,
 // shallow creases and reflected light on the tip sit above the mesh.
 const dark=skinC(L.skin,.60);
 for(const m of [-1,1]){
  stroke([[m*.0038,.0738],[m*.0063,.0745],[m*.0085,.0751],[m*.0108,.0742]],t=>.0019*taper(t),inkC,.73);
  stroke([[m*.012,.0745],[m*.0136,.0762],[m*.0132,.0795]],t=>.0010*taper(t),dark,.45)
 }
 stroke([[-side*.001,.084],[-side*.003,.083],[-side*.004,.081]],t=>.0019*taper(t),skinC(L.skin,1.34),.36);
 if(a.kind===2)fill([[-.030,.030],[-.014,.020],[.014,.020],[.030,.030],[.026,.012],[0,.006],[-.026,.012]],dark,.13);
 // Eyes.
 for(const m of [1,-1]){
  const open=clamp(m>0?a.lu:a.ru)+(max(0,(m>0?a.lu:a.ru)-1))*.9,low=a.low,cx=m*.0335,cy=.113,hw=.0162*(.6+.4*E),hu=.0091*E,hl=.0059*(.5+.5*E);
  const X=u=>cx+m*(u*2-1)*hw,base=u=>cy+.0016*(u-.3),lo_=u=>base(u)-hl*(1-.95*low)*pow(sin(PI*clamp(u*.96+.02)),.75),hi_=u=>{const f=base(u)+hu*pow(sin(PI*clamp(pow(u,.86)*.97+.015)),.72)*max(1,open);return mix(lo_(u),f,min(1,open))},N=18,us=Array.from({length:N+1},(_,i)=>i/N),O=min(1,open);
  if(O>.06){
   strip(us.map(u=>[X(u),hi_(u)]),us.map(u=>[X(u),lo_(u)]),plain('#eae3d9'));
   strip(us.map(u=>[X(u),hi_(u)]),us.map(u=>[X(u),max(lo_(u),hi_(u)-.0032*E)]),plain('#847f90'),.45);
   const ix=cx+a.gx/34*.0078*(.7+.3*E),iy=cy+.0010+a.gy/26*.0052,ri=.00725*(.45+.55*E),uOf=x=>clamp(((x-cx)*m/hw+1)/2);
   const disc=(x0,y0,r,c,n=18)=>{const A=[],Z=[];for(let i=0;i<=n;i++){const t=-1+2*i/n,x=x0+r*t,u=uOf(x);if(abs(x-cx)>hw*.985)continue;const h=sqrt(max(0,1-t*t))*r,t1=min(y0+h,hi_(u)),b1=max(y0-h,lo_(u));if(t1>b1){A.push([x,t1]);Z.push([x,b1])}}if(A.length>1)strip(A,Z,c)};
   const eg=a.eyeGlow||0,iris=plain(L.iris),hx=dot(light.key,fx)>0?1:-1;
   disc(ix,iy,ri,inkC);
   disc(ix,iy,ri*.86,lerp3(iris,[1,.72,.2],eg));
   disc(ix,iy-.00145,ri*.67,lerp3(plain('#845030'),[1,.85,.45],eg));
   disc(ix,iy+.0006,ri*.61,lerp3(iris,[1,.76,.28],eg));
   disc(ix,iy,ri*(.56-.12*lit),eg>.5?[1,.97,.8]:[.052,.034,.046]);
   disc(ix+hx*ri*.35,iy+ri*.38,ri*.225,[1,.98,.90],10);
   disc(ix-hx*ri*.46,iy-ri*.43,ri*.11,plain('#adc8d2'),8);
   stroke(us.slice(3,-3).map(u=>[X(u),lo_(u)+.0003]),t=>.00095*taper(t),plain('#fff1d3'),.65);
   if(a.mirror>0){const k=a.mirror;disc(ix,iy,ri*.80*k,[.10,.02,.05]);disc(ix,iy,ri*.60*k,[.86,.16,.12]);disc(ix,iy,ri*.34*k,[.97,.90,.74]);for(let q=0;q<3;q++){const g=q*2.094+.5;stroke([[ix+cos(g)*ri*.36*k,iy+sin(g)*ri*.36*k],[ix+cos(g)*ri*.84*k,iy+sin(g)*ri*.84*k]],.0016,[.08,.02,.04])}}
  }
  // The lid itself: skin that follows the lash line down over the eye.
  if(open<1.02){const full=u=>base(u)+hu*pow(sin(PI*clamp(pow(u,.86)*.97+.015)),.72)+.0022;strip(us.map(u=>[X(u),full(u)]),us.map(u=>[X(u),hi_(u)]),skinC(L.skin,.84))}
  const top=us.map(u=>[X(u)+(u>.9?m*.0012:0),hi_(u)+.0006]);stroke([...top,[X(1)+m*.0034,hi_(1)+.0006]],t=>mix(.0015,.0036,smooth(t,0,.45))*(t>.9?1-(t-.9)*7:1)*(.8+.2*E),inkC);
  stroke(us.slice(3).map(u=>[X(u),lo_(u)-.0004]),t=>.0012*taper(t*.9+.1),inkC,.68);
  if(O>.3)stroke(us.slice(1,-1).map(u=>[X(u),hi_(u)+.0042+.0012*O]),t=>.0011*taper(t),inkC,.5);
  if(L.round&&!L.baby)for(let q=0;q<3;q++){const u=.80+.09*q;stroke([[X(u),hi_(u)+.0010],[X(u)+m*(.0020+.0012*q),hi_(u)+.0042-.0006*q]],t=>.0013*(1-.7*t),inkC)}
  // Brow.
  const bi=m>0?a.li:a.ri,bo=m>0?a.lo:a.ro,bw=L.baby?.0026:L.round?.0047:.0058,Q=[];for(let i=0;i<=9;i++){const t=i/9;Q.push([m*(mix(.0125,.0520,t)+(bi<0?.0025*bi*(1-t):0)),.1335+.0045*(E-1)+mix(.0088*bi,.0080*bo,t)+.0052*sin(PI*pow(t,1.25))*(1-.35*max(0,-bi))])}
  const w=t=>bw*(t<.12?.7+2.5*t:mix(1,.28,smooth(t,.35,1)));if(a.kind===0&&m>0){stroke(Q.slice(0,7),t=>w(t*.66),plain(L.brow));stroke([lerp2(Q[6],Q[7],.62),Q[8],Q[9]],t=>w(.74+t*.26),plain(L.brow))}else stroke(Q,w,plain(L.brow));
  if(!L.baby)for(let q=0;q<6;q++){const i=q+.6,A_=lerp2(Q[floor(i)],Q[floor(i)+1],i%1),e=bw*.5*(1-q*.08);stroke([[A_[0]-m*.0010,A_[1]-e*.2],[A_[0]+m*.0018,A_[1]+e*1.25]],t=>.0011*(1-.8*t),plain(L.brow))}
 }
 // Mouth.
 const o=a.open*.0168,wd=(L.baby?.0110:L.round?.0165:.0200)*(1+.34*a.wide-.44*a.round),sm=a.smile,my=.0462,n=18,cv=u=>my+.0062*sm*(u*u-.35)+.0006*(1-u*u),xs=Array.from({length:n+1},(_,i)=>-1+2*i/n);
 if(o>.0016){
  const t=u=>cv(u)+.30*o*sqrt(max(0,1-u*u)),d=u=>cv(u)-.72*o*pow(max(0,1-u*u),.5);
  const colour=mix3c(skinC(L.skin),plain('#a2443b'),.42);
  strip(xs.map(u=>[u*wd,t(u)+.0032*(1-u*u)]),xs.map(u=>[u*wd,t(u)]),mul(colour,.75),.72);
  strip(xs.map(u=>[u*wd,d(u)]),xs.map(u=>[u*wd,d(u)-.0041*(1-u*u)]),colour,.82);
  strip(xs.map(u=>[u*wd,t(u)]),xs.map(u=>[u*wd,d(u)]),plain('#43151a'));
  if(o>.004){const h=min(.0058,.40*o);strip(xs.slice(1,-1).map(u=>[u*wd*.94,t(u)-.0006]),xs.slice(1,-1).map(u=>[u*wd*.94,max(d(u),t(u)-h*pow(1-u*u,.4))]),plain('#e2d7c7'))}
  if(o>.009)strip(xs.slice(2,-2).map(u=>[u*wd*.8,min(t(u),d(u)+.34*o*pow(1-u*u,.5))]),xs.slice(2,-2).map(u=>[u*wd*.8,d(u)]),plain('#b4524a'));
  stroke(xs.map(u=>[u*wd,t(u)]),q=>.0019*(.5+.5*taper(q)),inkC);stroke(xs.map(u=>[u*wd,d(u)]),q=>.0015*(.3+.7*taper(q)),inkC,.9)
 }else{const lip=mix3c(skinC(L.skin,.92),[.50*light.tint[0],.19*light.tint[1],.17*light.tint[2]],.45);strip(xs.map(u=>[u*wd*.86,cv(u)+.0036*(1-u*u)*(1-.30*exp(-u*u*40))]),xs.map(u=>[u*wd*.86,cv(u)]),lip,.60);strip(xs.map(u=>[u*wd*.80,cv(u)]),xs.map(u=>[u*wd*.80,cv(u)-.0050*pow(1-u*u,.8)]),lip,.48);stroke([[-side*wd*.34,my-.0030],[-side*wd*.08,my-.0034]],q=>.0015*taper(q),skinC(L.skin,1.35),.5);stroke(xs.map(u=>[u*wd,cv(u)]),q=>.0021*(.35+.65*taper(q)),inkC)}
 stroke([-.5,-.2,.2,.5].map(u=>[u*wd,my-.0100-.8*o-.0006*abs(u)]),q=>.0021*taper(q),dark,.45);
 if(sm>.35)for(const m of [-1,1])stroke([[m*(wd+.0030),my+.0062*sm*.9+.002],[m*(wd+.0046),my+.0010]],.0012,inkC,.6);
 if(L.tash)for(const m of [-1,1])fill([[0,.0665],[m*.012,.0655],[m*.026,.0570],[m*.030,.0535],[m*.014,.0560],[0,.0585]],plain(L.brow))
}
const mix3c=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],lerp2=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
// ---- Reading the negative.
let REEL=null;
function thread(){const s=atob(NEGATIVE),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);REEL=new Int16Array(b.buffer)}
function readFrame(n){
 let i=INDEX[n-FIRST];const S=()=>REEL[i++],L=()=>{const h=S();return (h*32768+S())/10000},V=()=>[L(),L(),L()];
 const f={n,shot:S(),f:S(),place:S(),eye:V(),aim:V(),fov:S()/200,roll:S()/100,focus:S()/100,blur:S()/1000,cloud:V(),rain:S()/1000};const nx=S();f.extra=[];for(let k=0;k<nx;k++)f.extra.push(L());const count=S();f.actors=[];
 for(let j=0;j<count;j++){
  const a={kind:S(),pos:V(),b:[]};
  for(let k=0;k<20;k++){const p=[a.pos[0]+S()/10000,a.pos[1]+S()/10000,a.pos[2]+S()/10000];let x=S()/32000,y=S()/32000,z=S()/32000,w=S()/32000;const l=1/hypot(x,y,z,w);x*=l;y*=l;z*=l;w*=l;
   a.b.push([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0],2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1],2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]])}
  a.n=n;a.i=j;a.story=f.f;a.place=f.place;for(const k of ['lc','ld','lh','rc','rd','rh','li','lo','ri','ro','lu','ru','low','smile','open','wide','round','gx','gy','charge','flow','tag','breath'])a[k]=S()/8000;a.gx*=20;a.gy*=20;f.actors.push(a)
 }
 const nc=S();if(nc>0){const o=V();f.cape=[];for(let k=0;k<nc;k++)f.cape.push([o[0]+S()/5000,o[1]+S()/5000,o[2]+S()/5000])}
 return f
}
const recent=new Map();
function frame(n){let f=recent.get(n);if(!f){f=readFrame(n);recent.set(n,f);if(recent.size>60)recent.delete(recent.keys().next().value)}return f}
// ---- Cloth. The simulated sheet, refined and lit like everything else.
const DYN={};
function sheetOf(name,verts){ // verts: {p,n,c} triangles
 const d=DYN[name]||(DYN[name]={vao:gl.createVertexArray(),b:gl.createBuffer(),cap:0}),n=verts.length,buf=new ArrayBuffer(n*44),F=new Float32Array(buf),U=new Uint8Array(buf);
 for(let i=0;i<n;i++){const v=verts[i];F.set(v.p,i*11);F.set(v.n,i*11+3);F.set(v.n,i*11+6);U[i*44+36]=v.c[0];U[i*44+37]=v.c[1];U[i*44+38]=v.c[2];U[i*44+39]=255;U[i*44+42]=v.m||0}
 gl.bindVertexArray(d.vao);gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);
 if(!d.cap){[[0,3,gl.FLOAT,false,0],[1,3,gl.FLOAT,false,12],[2,3,gl.FLOAT,false,24],[3,4,gl.UNSIGNED_BYTE,true,36],[4,4,gl.UNSIGNED_BYTE,false,40]].forEach(([i,k,t,z,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,t,z,44,o)});d.cap=1}
 d.n=n;return d
}
const spline=(a,b,c,d,t)=>[0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t));
const CCOLS=11,CROWS=13;
function cape(f){
 const P=f.cape,S=2,nx=(CCOLS-1)*S,ny=(CROWS-1)*S,g=(r,c)=>P[min(CROWS-1,max(0,r))*CCOLS+min(CCOLS-1,max(0,c))],G=[];
 const split=f.fold>.7?6:-9,row=(r,x,side)=>{const c=floor(x/S),t=(x%S)/S;if(!t)return g(r,c);const lo=r>7&&split>=0&&c>=7?7:0,hi=r>7&&split>=0&&c<=6?6:CCOLS-1,k=q=>g(r,min(hi,max(lo,q)));return spline(k(c-1),k(c),k(c+1),k(c+2),t)};
 const R=[];for(let r=0;r<CROWS;r++){const a=[];for(let x=0;x<=nx;x++)a.push(row(r,x));R.push(a)}
 for(let y=0;y<=ny;y++){const r=floor(y/S),t=(y%S)/S;G.push(R[0].map((_,x)=>t?spline(R[max(0,r-1)][x],R[r][x],R[min(CROWS-1,r+1)][x],R[min(CROWS-1,r+2)][x],t):R[r][x]))}
 const N=G.map((a,y)=>a.map((p,x)=>norm(cross(sub(G[y][min(nx,x+1)],G[y][max(0,x-1)]),sub(G[max(0,y-1)][x],G[min(ny,y+1)][x])))));
 const V=[],base=[242,164,40],hem=[214,128,28],patch=[226,140,52],open=(y,x)=>split>=0&&y>=8*S-1&&x===6*S+1||split>=0&&y>=8*S-1&&x===6*S;
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){if(open(y,x))continue;const c=y>=ny-1?hem:y>=5*S&&y<7*S&&x>=2*S+1&&x<4*S+1?patch:base;for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])V.push({p:G[y+a][x+b],n:N[y+a][x+b],c,m:10})}
 stamp(sheetOf('cape',V),[ONE],{two:1,line:0,bias:2.5,tint:f.shot===18&&f.f>2684?[1.5,1.35,1.1]:null});
 f.capeGrid=G;f.capeN=nx;f.capeM=ny;f.capeSplit=split>=0?[6*S,8*S-1]:null
}
function capeLines(f){
 const G=f.capeGrid;if(!G)return;const nx=f.capeN,ny=f.capeM,c=[.16*light.tint[0],.085*light.tint[1],.07*light.tint[2]],L=(p,q,w=.0052,k=1.5)=>beam(p,q,w,c,1,k,0,false,1,w,.0006);mode(true);
 for(let y=1;y<=ny;y++){L(G[y-1][0],G[y][0]);L(G[y-1][nx],G[y][nx])}for(let x=1;x<=nx;x++){if(f.capeSplit&&x-1>=f.capeSplit[0]&&x-1<f.capeSplit[0]+2)continue;L(G[ny][x-1],G[ny][x])}for(let x=1;x<=nx;x++)L(G[0][x-1],G[0][x],.004,1.1);
 if(f.capeSplit){const [x,y0]=f.capeSplit;for(let y=y0+1;y<=ny;y++){L(G[y-1][x],G[y][x]);L(G[y-1][x+2],G[y][x+2])}}
 // The square repair, with its stitches.
 const S=2,a=5*S,b=7*S,l=2*S+1,r=4*S+1,st='#fff0cf';for(let x=l;x<r;x++)for(const y of [a,b])beam(lerp3(G[y][x],G[y][x+1],.2),lerp3(G[y][x],G[y][x+1],.75),.004,st,.95,1,0,false,.95,.004,.0008);for(let y=a;y<b;y++)for(const x of [l,r])beam(lerp3(G[y][x],G[y+1][x],.2),lerp3(G[y][x],G[y+1][x],.75),.004,st,.95,1,0,false,.95,.004,.0008)
}
function clasps(a,R){for(const s of [1,-1])stamp(CLIP,[mm(R.M[1],MV(s*.128,.338,.012),RX(-24),RZ(s*-20))],{line:.7})}
