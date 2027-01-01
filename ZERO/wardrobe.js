// The wardrobe: how each person is built. Skin and cloth are swept as one
// surface over several joints, then seams, pockets, folds and locks of hair are
// sewn on to that surface so they bend with it.
const B={pelvis:0,chest:1,neck:2,head:3,clav:4,upper:6,fore:8,hand:10,thigh:12,shin:14,foot:16,toe:18,finger:20,jaw:50,belly:51,elbow:52,knee:54,wrist:56,hair:58,hem:59,cuff:60,hip:62};
const rgb8=c=>typeof c==='string'?hex(c).map(x=>x*255):c,dark=(c,k=.42)=>rgb8(c).map((x,i)=>x*k+[10,12,26][i]*(1-k)*.9),shadeOf=(a,b,t)=>{const p=rgb8(a),q=rgb8(b);return p.map((x,i)=>mix(x,q[i],t))};
class Clay{
 constructor(){this.f=[];this.c=[]}
 v(p,n,h,c,a,b,m,w,ao=1){this.f.push(p[0],p[1],p[2],n[0],n[1],n[2],h[0],h[1],h[2]);this.c.push(c[0],c[1],c[2],Math.round(ao*255),a,b,m,Math.round(w*255))}
 // Rings swept into a skin. Each ring: centre c, two half-axes u and v, a shape
 // exponent e, a colour, a material and up to two bones. wf may give the bones
 // point by point. ao darkens hollows. Returns the surface, for sewing on to.
 loft(R,{N=12,caps=[1,1]}={}){
  R=R.map(r=>({e:2,mat:0,a:0,w:0,ao:1,...r,b:r.b??r.a??0,rgb:typeof r.col==='function'?i=>rgb8(r.col(i,N)):(q=>()=>q)(rgb8(r.col||'#888888'))}));
  const G=R.map(r=>Array.from({length:N},(_,i)=>{const t=(i+.5)*2*PI/N,s=sin(t),k=cos(t),q=2/r.e,x=sign(s)*pow(abs(s),q),z=sign(k)*pow(abs(k),q);let p=add(r.c,add(mul(r.u,x),mul(r.v,z)));if(r.floor!==undefined)p[1]=max(r.floor,p[1]);if(r.bulge)p=r.bulge(p,t);return p}));
  const Q=G.map((g,j)=>g.map((p,i)=>{const t=sub(g[(i+1)%N],g[(i+N-1)%N]),s=sub(G[min(j+1,G.length-1)][i],G[max(0,j-1)][i]);let n=norm(cross(t,s));if(dot(n,sub(p,R[j].c))<0)n=mul(n,-1);return n}));
  const W_=G.map((g,j)=>g.map(p=>R[j].wf?R[j].wf(p):[R[j].a,R[j].b,R[j].w]));
  const ax=norm(sub(R[R.length-1].c,R[0].c)),H=Q.map((q,j)=>q.map(n=>j===0&&caps[0]?norm(sub(n,mul(ax,.8))):j===R.length-1&&caps[1]?norm(add(n,mul(ax,.8))):n));
  for(let j=1;j<R.length;j++)for(let i=0;i<N;i++){const k=(i+1)%N,c=R[j].rgb(i),m=R[j].mat,f=(J,I)=>{const w=W_[J][I];this.v(G[J][I],Q[J][I],H[J][I],c,w[0],w[1],m,w[2],R[J].ao)};
   const o=dot(cross(sub(G[j-1][k],G[j-1][i]),sub(G[j][i],G[j-1][i])),Q[j][i])>=0;
   if(o){f(j-1,i);f(j-1,k);f(j,k);f(j-1,i);f(j,k);f(j,i)}else{f(j-1,i);f(j,k);f(j-1,k);f(j-1,i);f(j,i);f(j,k)}}
  for(const [j,s] of [[0,-1],[R.length-1,1]]){if(!caps[s<0?0:1])continue;const n=mul(ax,s),r=R[j],c=r.rgb(0);for(let i=0;i<N;i++){const k=(i+1)%N,o=dot(cross(sub(G[j][i],r.c),sub(G[j][k],r.c)),n)>0,A=o?i:k,Z=o?k:i,wa=W_[j][A],wz=W_[j][Z];this.v(r.c,n,n,c,wa[0],wa[1],r.mat,wa[2],r.ao);this.v(G[j][A],n,H[j][A],c,wa[0],wa[1],r.mat,wa[2],r.ao);this.v(G[j][Z],n,H[j][Z],c,wz[0],wz[1],r.mat,wz[2],r.ao)}}
  const Y=R.map(r=>r.c);
  // A point on the surface: g along the rings (ring number, or a height), t round it.
  const S=(g,t,lift=0,byHeight=true)=>{let J=g;if(byHeight){const up=Y[Y.length-1][1]>Y[0][1];J=0;while(J<Y.length-2&&(up?Y[J+1][1]<g:Y[J+1][1]>g))J++;const d=Y[J+1][1]-Y[J][1];J+=abs(d)<1e-6?0:clamp((g-Y[J][1])/d)}
   J=min(Y.length-1.0001,max(0,J));const j=floor(J),fj=J-j,I=((t/(2*PI)*N-.5)%N+N)%N,i=floor(I)%N,fi=I-floor(I),k=(i+1)%N,mixp=(A)=>lerp3(lerp3(A[j][i],A[j][k],fi),lerp3(A[j+1][i],A[j+1][k],fi),fj),n=norm(mixp(Q)),p=add(mixp(G),mul(n,lift));
   const wa=W_[j][fi<.5?i:k],wz=W_[j+1][fi<.5?i:k];let w;if(wa[0]===wz[0]&&wa[1]===wz[1])w=[wa[0],wa[1],mix(wa[2],wz[2],fj)];else if(wa[0]===wz[1]&&wa[1]===wz[0])w=[wa[0],wa[1],mix(wa[2],1-wz[2],fj)];else if(wa[2]===0&&(wz[0]===wa[0]))w=[wz[0],wz[1],wz[2]*fj];else if(wa[2]===0&&wz[1]===wa[0])w=[wz[0],wz[1],mix(1,wz[2],fj)];else if(wz[2]===0&&wa[0]===wz[0])w=[wa[0],wa[1],wa[2]*(1-fj)];else if(wz[2]===0&&wa[1]===wz[0])w=[wa[0],wa[1],mix(wa[2],1,fj)];else w=fj<.5?wa:wz;
   return {p,n,w}};S.cast=()=>this.cast();return S
 }
 // A drawn line on a surface: a thin ribbon that thins at both ends.
 line(S,pts,w,col,{lift=.0016,mat=6,taper=1,n=3,byHeight=true}={}){
  const P=[];for(let i=1;i<pts.length;i++)for(let k=i===1?0:1;k<=n;k++){const u=k/n;P.push(S(mix(pts[i-1][0],pts[i][0],u),mix(pts[i-1][1],pts[i][1],u),lift,byHeight))}
  const c=rgb8(col),L=P.map((q,i)=>{const t=sub(P[min(P.length-1,i+1)].p,P[max(0,i-1)].p),s=norm(cross(t,q.n)),u=i/(P.length-1),k=w/2*(taper?mix(1,.25,pow(abs(u*2-1),2.2)*taper):1);return [add(q.p,mul(s,k)),sub(q.p,mul(s,k))]});
  for(let i=1;i<P.length;i++){const A=[L[i-1][0],L[i-1][1],L[i][1],L[i][0]],q=[P[i-1],P[i-1],P[i],P[i]],o=dot(cross(sub(A[1],A[0]),sub(A[3],A[0])),P[i].n)>0;for(const e of o?[0,1,2,0,2,3]:[0,2,1,0,3,2])this.v(A[e],q[e].n,q[e].n,c,q[e].w[0],q[e].w[1],mat,q[e].w[2])}
  return this
 }
 // A piece of cloth sewn on: y from y0 to y1, round from t0 to t1, with a seam.
 sew(S,y0,y1,t0,t1,col,{lift=.004,nx=4,ny=3,mat=0,seam,w=.0022,skip='',byHeight=true}={}){
  const c=rgb8(col),g=(i,j)=>S(mix(y0,y1,j/ny),mix(t0,t1,i/nx),lift*(i===0||j===0||i===nx||j===ny?.55:1),byHeight);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],o=dot(cross(sub(q[1].p,q[0].p),sub(q[3].p,q[0].p)),q[0].n)>0;for(const e of o?[0,1,2,0,2,3]:[0,2,1,0,3,2])this.v(q[e].p,q[e].n,q[e].n,c,q[e].w[0],q[e].w[1],mat,q[e].w[2])}
  if(seam){const o={lift:lift+.0012,taper:.3,byHeight};if(!skip.includes('b'))this.line(S,[[y0,t0],[y0,t1]],w,seam,o);if(!skip.includes('t'))this.line(S,[[y1,t0],[y1,t1]],w,seam,o);if(!skip.includes('l'))this.line(S,[[y0,t0],[y1,t0]],w,seam,o);if(!skip.includes('r'))this.line(S,[[y0,t1],[y1,t1]],w,seam,o)}
  return this
 }
 blob(M,[rx,ry,rz],o={}){
  const {N=12,K=7,bump}=o,R=[];
  for(let j=0;j<=K;j++){const t=PI*(.03+.94*j/K),s=sin(t),y=-cos(t),k=bump?bump(j/K):1;R.push({c:at(M,[0,y*ry,0]),u:dir(M,[rx*s*k,0,0]),v:dir(M,[0,0,rz*s*k]),...o})}
  const S=this.loft(R,{N});this.last=S;return this
 }
 // A lock of hair: a tapering sweep through a few points.
 lock(P,w,o={}){const n=P.length;this.last=this.loft(P.map((p,i)=>{const t=norm(sub(P[min(n-1,i+1)],P[max(0,i-1)])),x=norm(cross(t,o.out||[0,0,1])),z=cross(x,t),k=i===0?.75:i===n-1?.08:1-.35*(i/(n-1));return {c:p,u:mul(x,w*k),v:mul(z,w*.55*k),mat:2,...o}}),{N:o.N||7});return this}
 box(M,[x,y,z],c,o={}){
  const C=rgb8(c),V=[];for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1])V.push([i*x,j*y,k*z]);
  for(const [f,n] of [[[0,2,3,1],[0,0,-1]],[[4,5,7,6],[0,0,1]],[[0,1,5,4],[0,-1,0]],[[2,6,7,3],[0,1,0]],[[0,4,6,2],[-1,0,0]],[[1,3,7,5],[1,0,0]]]){const q=dir(M,n),nn=norm(q);for(const i of [0,1,2,0,2,3]){const p=V[f[i]];this.v(at(M,p),nn,norm(dir(M,[sign(p[0]),sign(p[1]),sign(p[2])])),C,o.a||0,o.b??(o.a||0),o.mat??5,o.w||0)}}
  return this
 }
 card(P,c,o={}){const C=rgb8(c),m=mul(P.reduce(add),1/P.length);let n=norm(cross(sub(P[1],P[0]),sub(P[2],P[0])));for(let i=0;i<P.length;i++){const q=[m,P[i],P[(i+1)%P.length]];for(const p of q)this.v(p,n,n,C,o.a||0,o.b??(o.a||0),o.mat??0,o.w||0);if(o.both)for(const p of [q[0],q[2],q[1]])this.v(p,mul(n,-1),mul(n,-1),C,o.a||0,o.b??(o.a||0),o.mat??0,o.w||0)}return this}
 cast(){
  const n=this.c.length/8,buf=new ArrayBuffer(n*44),F=new Float32Array(buf),U=new Uint8Array(buf);
  for(let i=0;i<n;i++){for(let j=0;j<9;j++)F[i*11+j]=this.f[i*9+j];for(let j=0;j<8;j++)U[i*44+36+j]=this.c[i*8+j]}
  const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
  [[0,3,gl.FLOAT,false,0],[1,3,gl.FLOAT,false,12],[2,3,gl.FLOAT,false,24],[3,4,gl.UNSIGNED_BYTE,true,36],[4,4,gl.UNSIGNED_BYTE,false,40]].forEach(([i,k,t,z,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,t,z,44,o)});
  this.f=this.c=null;return {vao,n}
 }
}
const ring=(x,y,z,rx,rz,o)=>({c:[x,y,z],u:[rx,0,0],v:[0,0,rz],...o});
// ---- Looks. 0 Aadi, 1 Tara, 2 Veer, 3 and 4 his friends, 5 up the neighbours.
const LOOK=[
 {skin:'#8d5638',top:'#3b5896',trim:'#2b4074',legs:'#3b5896',cuff:'#2b4074',shoe:'#f1ead8',sole:'#c9b795',glove:'#4a3430',hair:'#1d1719',brow:'#1d1719',eye:1.10,iris:'#3a2016',style:'curls',suit:1},
 {skin:'#98613f',top:'#93dcc2',trim:'#5fb59b',legs:'#3f4f74',cuff:'#5fb59b',shoe:'#dc4231',sole:'#8f2a24',hair:'#2b1c1e',brow:'#2b1c1e',eye:1.42,iris:'#40241a',style:'bob',boots:1,hood:1,round:1},
 {skin:'#b17a50',top:'#bb4a30',trim:'#f0e1c5',legs:'#3d4656',cuff:'#8f3424',shoe:'#ece6d8',sole:'#b0483a',hair:'#211819',brow:'#211819',eye:1.0,iris:'#3a2417',style:'quiff',loose:.016,shirt:'#efe6d2',stripe:1,strong:1},
 {skin:'#a36c47',top:'#4f9a8f',trim:'#f0e1c5',legs:'#70604f',cuff:'#3b756d',shoe:'#4a4a55',sole:'#d9cdb4',hair:'#2a1f1c',brow:'#2a1f1c',eye:1.0,iris:'#3a2417',style:'cap',loose:.008},
 {skin:'#86533a',top:'#dfb458',trim:'#a9762f',legs:'#40506a',cuff:'#b98a3a',shoe:'#efe7d6',sole:'#8e7a5d',hair:'#191416',brow:'#191416',eye:1.0,iris:'#30190f',style:'mop',loose:.010},
 {skin:'#a8744c',top:'#4aa6a6',trim:'#e9f2ee',legs:'#4aa6a6',cuff:'#e9f2ee',shoe:'#e9f2ee',sole:'#9bb',hair:'#2a1b1b',brow:'#2a1b1b',eye:1.05,iris:'#3a2417',style:'bun'},
 {skin:'#9a6644',top:'#e7dcc4',trim:'#c98a3a',legs:'#8a5a3c',cuff:'#c98a3a',shoe:'#5a4030',sole:'#3a2a20',hair:'#8f8a86',brow:'#77726e',eye:.95,iris:'#3a2417',style:'short',loose:.010,tash:1},
 {skin:'#a5704a',top:'#f0b44a',trim:'#d3562f',legs:'#4a5f8a',cuff:'#d3562f',shoe:'#d3562f',sole:'#7a2a20',hair:'#211819',brow:'#211819',eye:1.3,iris:'#3a2417',style:'mop',round:1},
 {skin:'#8f5a3c',top:'#c2476b',trim:'#f2c46a',legs:'#c2476b',cuff:'#f2c46a',shoe:'#7a4a3a',sole:'#4a2a20',hair:'#1d1517',brow:'#1d1517',eye:1.1,iris:'#3a2417',style:'bun',skirt:1},
 {skin:'#95603f',top:'#e4573a',trim:'#ffe2a8',legs:'#34425e',cuff:'#ffe2a8',shoe:'#34425e',sole:'#20283a',hair:'#211819',brow:'#211819',eye:1.0,iris:'#3a2417',style:'short',suit:1},
 {skin:'#a8744c',top:'#3f86c2',trim:'#dff2ff',legs:'#2c4666',cuff:'#dff2ff',shoe:'#2c4666',sole:'#1a2a40',hair:'#2a1b1b',brow:'#2a1b1b',eye:1.05,iris:'#3a2417',style:'bun',suit:1},
 {skin:'#7d4b33',top:'#6a7f4a',trim:'#e6dcb8',legs:'#4f4438',cuff:'#4f6038',shoe:'#3a3030',sole:'#201818',hair:'#171214',brow:'#171214',eye:1.0,iris:'#2a160e',style:'short',loose:.010},
 {skin:'#8d5638',top:'#f4ecd8',trim:'#e0cfa6',legs:'#f4ecd8',cuff:'#e0cfa6',shoe:'#f4ecd8',sole:'#e0cfa6',hair:'#1d1719',brow:'#4a3028',eye:1.62,iris:'#3a2016',style:'down',round:1,baby:1}
];

// ---- The head. Height, half width, front and back, in head space.
const SKULL=[[-.006,.016,.066,-.006],[.002,.030,.083,-.012],[.014,.044,.091,-.022],[.030,.056,.093,-.040],[.050,.065,.092,-.060],[.072,.071,.091,-.078],[.096,.077,.090,-.090],[.118,.079,.087,-.097],[.140,.080,.089,-.100],[.165,.0795,.086,-.098],[.190,.073,.074,-.090],[.212,.058,.053,-.071],[.228,.035,.028,-.043],[.236,.006,.002,-.008]];
function skull(y,L){
 const T=SKULL;let i=0;while(i<T.length-2&&T[i+1][0]<=y)i++;const a=T[max(0,i-1)],b=T[i],c=T[i+1],d=T[min(T.length-1,i+2)],u=clamp((y-b[0])/(c[0]-b[0]));
 const q=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);let w=q(1),f=q(2),z=q(3);
 if(L.baby){w*=1.16+.16*exp(-pow((y-.060)/.035,2));f*=1.02}if(L.round){w*=1.05+.06*exp(-pow((y-.055)/.03,2));f*=.985}if(L.strong)w*=1+.08*exp(-pow((y-.022)/.022,2));return [w,f,z]
}
// Shared by the mesh and expression tracks, in metres. Keep the eye sockets,
// cheeks and lips on the actual surface as the camera swings into profile.
const falloff=(x,y)=>exp(-x*x-y*y);
function relief(x,y,L){
 const X=abs(x),Y=L.baby?(y-.004)/.83:y,k=L.baby?.43:L.round?.76:L.strong?1.08:1;
 const bridge=.0092*falloff(x/.0088,(Y-.101)/.026);
 const tip=.0168*falloff(x/.0118,(Y-.082)/.0105);
 const nostril=.0062*falloff((X-.010)/.0060,(Y-.077)/.006);
 const socket=falloff((X-.032)/.019,(Y-.115)/.011);
 const brow=falloff((X-.032)/.027,(Y-.135)/.010);
 const cheek=falloff((X-.041)/.023,(Y-.088)/.018);
 const lips=falloff(x/.019,(Y-.046)/.009),chin=falloff(x/.025,(Y-.018)/.010);
 return k*(bridge+tip+nostril-.0026*socket+.0027*brow+.0048*lips+.0021*chin)
       +(L.round?.0054:.0038)*cheek-.0017*falloff(x/.018,(Y-.032)/.006);
}
const surf=(x,y,L)=>{const [w,f]=skull(y,L),k=min(.999,abs(x)/w);return f*pow(1-pow(k,2.4),1/2.4)+relief(x,y,L)};
const jawed=(y,z)=>(1-smooth(y,.034,.056))*smooth(z,-.03,.03);
// Three bones to a finger. Index first: place across the palm, then lengths.
const DIGIT=[[.0285,-.086,.036,.023,.021],[.0095,-.090,.040,.026,.022],[-.0105,-.088,.037,.024,.021],[-.0280,-.081,.029,.018,.019]],THUMB=[.021,-.014,.008,.036,.029,.024];
const REST=BUILDS.map(b=>{const R=[],hp=b.spine+b.neckb;R[0]=[0,0,0];R[1]=[0,b.spine,0];R[2]=[0,hp,-.006];R[3]=[0,hp+b.neck,.006];R[B.jaw]=add(R[3],[0,.080*b.head,-.012*b.head]);R[B.belly]=R[1];R[B.hair]=add(R[3],[0,.15*b.head,0]);R[B.hem]=R[0];
 for(const j of [0,1]){const s=j?-1:1,sh=[s*b.shoulder,b.spine+b.shy,-.012],el=add(sh,[0,-b.upper,0]),wr=add(el,[0,-b.fore,0]),h=[s*b.hip,-b.hipy,0],k=add(h,[0,-b.thigh,0]),an=add(k,[0,-b.shin,0]);
  R[4+j]=sh;R[6+j]=sh;R[8+j]=el;R[10+j]=wr;R[12+j]=h;R[14+j]=k;R[16+j]=an;R[18+j]=add(an,[0,-b.ankle+.014,.112*b.foot]);R[B.elbow+j]=el;R[B.knee+j]=k;R[B.wrist+j]=wr;R[B.cuff+j]=wr;R[B.hip+j]=h;
  const q=B.finger+j*15,t=add(wr,mul([s*THUMB[0],THUMB[1],THUMB[2]],b.hand));R[q]=t;R[q+1]=add(t,[0,-THUMB[3]*b.hand,0]);R[q+2]=add(R[q+1],[0,-THUMB[4]*b.hand,0]);
  DIGIT.forEach((d,i)=>{const p=add(wr,mul([s*d[0],d[1],0],b.hand));R[q+3+i*3]=p;R[q+4+i*3]=add(p,[0,-d[2]*b.hand,0]);R[q+5+i*3]=add(p,[0,-(d[2]+d[3])*b.hand,0])})}
 return R});
// ---- Hands. Palm, heel of the thumb, three-part fingers, nails and creases.
function handMesh(c,k,j,L){
 const b=BUILDS[k],R=REST[k],h=b.hand,s=j?-1:1,w=R[10+j],sk=L.skin,g_=L.glove,col=g_||sk,m=g_?0:1,a=B.hand+j,q=B.finger+j*15,ink=dark(col,.45),F_=k<=2||k===12||k===5;
 const S=c.loft([[.014,.0205,.0165,0],[.004,.0235,.0170,0],[-.014,.0290,.0175,.001],[-.034,.0355,.0165,.002],[-.056,.0395,.0152,.001],[-.074,.0405,.0138,0],[-.086,.0385,.0118,0],[-.094,.0340,.0090,0]].map(([y,x,z,o],i)=>({c:add(w,mul([s*(i>1&&i<5?.002:0),y,o],h)),u:[x*h,0,0],v:[0,0,z*h],e:2.5,a,b:i<2?B.wrist+j:a,w:i===0?.6:i===1?.25:0,col,mat:m,ao:i===0?.75:1})),{N:16});
 const tube=(p0,rows,col1,mat1,N=9)=>c.loft(rows.map(([y,r,a1,b1,w1,o={}])=>({c:add(p0,[0,y*h,(o.z||0)*h]),u:[r*h,0,0],v:[0,0,r*h*(o.f||.94)],a:a1,b:b1,w:w1,col:o.col||col1,mat:o.mat??mat1,ao:o.ao??1})),{N});
 const finger=(Q,len,r,gl1)=>{const [A,M_,Z]=[Q,Q+1,Q+2],p=R[Q],[l1,l2,l3]=len,k1={col:gl1||sk,mat:gl1?0:1},e=-l1,f=-(l1+l2),t=-(l1+l2+l3);
  return tube(p,[[.013,r*.92,a,A,.3,{...k1,ao:.8}],[.002,r*1.02,a,A,.6,k1],[-.006,r,A,A,0,k1],[e*.42,r*.97,A,A,0,k1],[e*.50,r*.98,A,A,0,k1],...(gl1?[[e*.505,r*.90,A,A,0,{ao:.7}]]:[]),[e*.80,r*.92,A,M_,.16],[e*.94,r*.96,A,M_,.42],[e-.001,r*.97,A,M_,.52],[e-l2*.12,r*.93,A,M_,.72],[e-l2*.35,r*.88,M_,M_,0],[f+l2*.22,r*.84,M_,Z,.20],[f,r*.86,M_,Z,.52],[f-l3*.20,r*.82,M_,Z,.84],[f-l3*.55,r*.79,Z,Z,0],[f-l3*.84,r*.64,Z,Z,0],[t,r*.30,Z,Z,0]],sk,1)};
 DIGIT.forEach((d,i)=>{const r=i===3?.0089:.0101,T=finger(q+3+i*3,d.slice(2),r,g_),y=v=>R[q+3+i*3][1]+v*h,l=d[2]+d[3]+d[4];if(!F_)return;
  c.sew(T,y(-l+.0035),y(-l+.0125),PI-.62,PI+.62,shadeOf(sk,'#ffd9c4',.42),{lift:.0011,nx:3,ny:2,mat:1});for(const v of [-d[2],-(d[2]+d[3])])c.line(T,[[y(v),PI-.75],[y(v),PI+.75]],.0011*h,dark(sk,.55),{lift:.0009});c.line(T,[[y(-d[2]-.002),-.7],[y(-d[2]-.002),.7]],.0010*h,dark(sk,.6),{lift:.0009})});
 // Thumb, with the heel it grows from.
 const t0=R[q],L1=-THUMB[3],L2=L1-THUMB[4],L3=L2-THUMB[5],tk={col,mat:m},Tm=tube(t0,[[.016,.0120,a,q,.35,tk],[.004,.0148,a,q,.6,{...tk,z:.001}],[-.012,.0150,a,q,.85,{...tk,z:.001}],[L1*.72,.0128,q,q,0,tk],[L1*.90,.0118,q,q+1,.35],[L1,.0116,q,q+1,.52],[L1-.006,.0112,q,q+1,.80],[L1-THUMB[4]*.55,.0104,q+1,q+1,0],[L2+.004,.0106,q+1,q+2,.30],[L2,.0108,q+1,q+2,.52],[L2-.007,.0106,q+1,q+2,.85],[L2-THUMB[5]*.6,.0098,q+2,q+2,0],[L2-THUMB[5]*.88,.0076,q+2,q+2,0],[L3,.0036,q+2,q+2,0]],sk,1,10);
 if(F_){c.sew(Tm,t0[1]+(L3+.0045)*h,t0[1]+(L3+.0150)*h,PI-.62,PI+.62,shadeOf(sk,'#ffd9c4',.42),{lift:.0012,nx:3,ny:2,mat:1});
  // Palm creases, and the back: knuckles or a glove's padding.
  const Y=v=>w[1]+v*h;c.line(S,[[Y(-.030),s*.95],[Y(-.046),s*.45],[Y(-.070),s*.62]],.0019*h,ink);c.line(S,[[Y(-.052),s*.85],[Y(-.058),0],[Y(-.050),-s*.85]],.0016*h,ink);c.line(S,[[Y(-.070),s*.25],[Y(-.073),-s*.3],[Y(-.063),-s*.9]],.0016*h,ink);
  if(g_){c.sew(S,Y(-.088),Y(-.066),PI-.86,PI+.86,shadeOf(g_,'#8a6a58',.35),{lift:.0032*h,seam:ink,w:.0016});for(const v of [-.55,0,.55])c.line(S,[[Y(-.087),PI+v],[Y(-.067),PI+v]],.0013,ink,{lift:.0046*h});c.sew(S,Y(-.006),Y(.006),PI-1.5,PI+1.5,shadeOf(g_,'#000000',.25),{lift:.0026,nx:6,ny:1,seam:ink,w:.0014});c.box(mm(MV(w[0],Y(0),w[2]-.0195*h),RZ(0)),[.0052,.0048,.0018],'#c98f35',{a,mat:3})}
  else for(let i=0;i<4;i++)c.line(S,[[Y(-.083),PI+s*(.62-.42*i)-.10],[Y(-.086),PI+s*(.62-.42*i)+.10]],.0015*h,ink)}
}
// ---- Head, ears and hair.
function headMesh(c,L,o,s,kind){
 const H0=L.hair,hi=kind<=4||kind===12,N=hi?76:52,rows=hi?58:38;
 const Y=Array.from({length:rows+1},(_,i)=>mix(-.005,.2355,i/rows));
 const P=(t,y,lift=0,fix)=>{const [w,f,b]=skull(fix??y,L),u=t-.42*sin(t),S=sin(u),C=cos(u),q=2/2.4,x=(w+lift)*sign(S)*pow(abs(S),q),z=(C>0?f+lift:-b+lift)*sign(C)*pow(abs(C),q);return [x,y,z+(C>0&&!lift?relief(x,y,L):0)]};
 const T=Array.from({length:N},(_,i)=>(i+.5)*2*PI/N-PI),normals=G=>G.map((g,j)=>g.map((p,i)=>norm(cross(sub(g[(i+1)%N],g[(i+N-1)%N]),sub(G[min(G.length-1,j+1)][i],G[max(0,j-1)][i])))));
 const put=(G,Q,colour,mat,wf,ao)=>{for(let j=1;j<G.length;j++)for(let i=0;i<N;i++){const k=(i+1)%N,q=[[j-1,i],[j-1,k],[j,k],[j,i]],cc=typeof colour==='function'?rgb8(colour(j,i)):colour;for(const e of [0,1,2,0,2,3]){const [J,I]=q[e],p=G[J][I],w=wf?wf(p,J,I):[B.head,B.head,0];c.v(add(o,mul(p,s)),Q[J][I],Q[J][I],cc,w[0],w[1],mat,w[2],ao?ao(p):1)}}};
 const G=Y.map(y=>T.map(t=>P(t,y))),Q=normals(G);
 // Tint and occlusion are per vertex so there are no painted-on cheek edges.
 const skin=rgb8(L.skin),face=G.map(row=>row.map(([x,y,z])=>{
  const X=abs(x),Y=L.baby?(y-.004)/.83:y,front=smooth(z,.012,.070);
  const flush=front*((L.round?.20:.125)*falloff((X-.043)/.021,(Y-.081)/.017)
                         +.11*falloff(x/.015,(Y-.081)/.011));
  const shadow=front*(.22*falloff((X-.032)/.022,(Y-.118)/.012)
                   +.24*falloff(x/.015,(Y-.071)/.0045)+.18*falloff(x/.018,(Y-.034)/.005)
                   +.20*smooth(y,L.hood?.117:.137,L.hood?.154:.177));
  return {color:shadeOf(skin,'#d75841',flush),ao:1-shadow-.28*(1-smooth(y,-.004,.019))};
 }));
 for(let j=1;j<G.length;j++)for(let i=0;i<N;i++){
  const next=(i+1)%N;
  for(const [v,u] of [[j-1,i],[j-1,next],[j,next],[j-1,i],[j,next],[j,i]]){
   const p=G[v][u],n=Q[v][u],t=face[v][u];
   c.v(add(o,mul(p,s)),n,n,t.color,B.head,B.jaw,1,jawed(p[1],p[2]),t.ao)
  }
 }
 for(const m of [-1,1]){const M_=mm(MV(...add(o,mul([m*.0795,.103,-.012],s))),RZ(m*-10),RY(m*22));c.blob(M_,[.0095*s,.0245*s,.0155*s],{N:16,K:10,a:B.head,col:L.skin,mat:1});if(hi){const E=c.last,y0=at(M_,[0,0,0])[1],a0=m>0?PI/2:-PI/2;c.sew(E,y0-.009*s,y0+.012*s,a0-.59,a0+.59,shadeOf(L.skin,'#6e3029',.46),{mat:1,lift:.0006*s});c.line(E,[[y0+.016*s,a0+m*.9],[y0+.019*s,a0],[y0+.006*s,a0-m*.9],[y0-.012*s,a0-m*.5]],.0021*s,dark(L.skin,.5),{lift:.0012});c.line(E,[[y0+.006*s,a0+m*.6],[y0-.004*s,a0-m*.1],[y0-.013*s,a0+m*.5]],.0017*s,dark(L.skin,.5),{lift:.0012})}}
 // Hair. A cap that follows the skull, then the masses, then loose locks.
 const sheen=shadeOf(H0,'#a08479',.34),deep=dark(H0,.5),cap=(line,thick,fix,rows=12,colour,wf)=>{const g=[];for(let j=0;j<=rows;j++)g.push(T.map(t=>{const u=t-.42*sin(t),q=j/rows,l=line(abs(u),u),y=mix(l,.2362,pow(q,.9));return P(t,y+.006*sin(q*PI/2),thick(abs(u),q,u),fix?max(y,fix):undefined)}));const Q=normals(g);put(g,Q,colour||rgb8(H0),2,wf);
  return (v,t,lift=0)=>{const J=min(rows-.001,max(0,v*rows)),j=floor(J),fj=J-j;let best=0,bd=9;for(let i=0;i<N;i++){const u=T[i]-.42*sin(T[i]),d=abs(atan2(sin(u-t),cos(u-t)));if(d<bd){bd=d;best=i}}const p=lerp3(g[j][best],g[j+1][best],fj),n=norm(lerp3(Q[j][best],Q[j+1][best],fj));return {p:add(o,mul(add(p,mul(n,lift/s)),s)),n,w:wf?wf(p,j,best):[B.head,B.head,0]}}};
 const E3=(x,y,z)=>add(o,mul([x,y,z],s)),sway=k=>({a:B.head,b:B.hair,w:k});
 const mass=(x,y,z,r,o2={})=>{const M_=mm(MV(...E3(x,y,z)),RY(o2.ry||0),RZ(o2.rz||0),RX(o2.rx||0));c.blob(M_,r.map(v=>v*s),{N:14,K:9,col:H0,mat:2,bump:o2.bump,...sway(o2.w??.25)});return c.last};
 const curl=(S,y,t,r,f=1)=>{const P_=[];for(let i=0;i<=7;i++){const a=i*.72*f,q=r*(1-.10*i);P_.push([y+cos(a)*q*s,t+sin(a)*q*s/.045])}c.line(S,P_,.0026*s,sheen,{lift:.0018*s,mat:2,n:1})};
 const S=L.style,wob=t=>1+.048*sin(t*17);
 if(S==='curls'){
  // Faded sides, then a blunt wedge of curls: six masses, each with its coils.
  cap(u=>u<1.05?.168:mix(.150,.062,smooth(u,1.05,2.1)),(u,q)=>.0035+.0125*smooth(q,.15,.7),0,12,(j,i)=>{const u=abs(T[i]-.42*sin(T[i])),f=u>.95?1-smooth(j,0,5):0;return shadeOf(H0,L.skin,f*.42)});
  const D_=[[.018,.232,.054,[.064,.034,.046],{rz:-12,rx:14}],[-.040,.221,.042,[.044,.035,.050],{rz:24}],[.058,.206,.018,[.037,.046,.056],{rz:-30}],[0,.234,-.022,[.072,.037,.060],{}],[-.057,.197,-.020,[.035,.050,.058],{rz:18}],[.010,.181,-.078,[.070,.058,.037],{}]];
  D_.forEach(([x,y,z,r,q],i)=>{const M_=mass(x,y,z,r,{...q,bump:wob,w:.45}),cy=E3(x,y,z)[1];for(let k=0;k<5;k++){const t=(i*1.3+k*1.257)%(2*PI);curl(M_,cy+(.10+.28*(k%2))*r[1]*s,t,.0095,k%2?1:-1)}});
  // Small coils break the edge, so it never reads as a helmet.
  for(let i=0;i<11;i++){const t=-1.42+i*.284,v=rand(i*3+2),x=sin(t)*.078,z=cos(t)*.080+.002,y=.192+.012*sin(i*2.1)-.014*smooth(abs(t),.9,1.4);c.blob(mm(MV(...E3(x,y,z)),RY(t/D),RX(24+20*v),RZ(50*v-25)),[(.019+.008*v)*s,(.017+.006*rand(i))*s,.0125*s],{N:10,K:7,col:H0,mat:2,...sway(.35)});curl(c.last,E3(0,y,0)[1]+.002,t>0?.5:-.5,.0062,i%2?1:-1)}
  // Smaller curls at the temples and along the hairline catch side light.
  for(let i=0;i<24;i++){
   const theta=-1.62+i*.14,h=.183+.011*sin(i*1.18)+.009*rand(i+25)-.018*smooth(abs(theta),.83,1.6);
   const rad=.008+.005*rand(i+15),p=[];
   for(let j=0;j<8;j++){
    const a=j*.62+rand(i)*2,r=rad*(1-.07*j),t=theta+.12*cos(a);
    p.push(E3(.082*sin(t),h+r*sin(a),.092*cos(t)+.003*cos(a)));
   }
   c.lock(p,.0038*s,{col:shadeOf(H0,sheen,.08+.26*rand(i+9)),out:[sin(theta),0,cos(theta)],...sway(.34)})
  }
  for(let i=0;i<11;i++){const t=1.75+i*.26,x=sin(t)*.088,z=cos(t)*.100;c.blob(mm(MV(...E3(x,.150+.014*sin(i*1.9),z)),RY(t/D)),[.0135*s,.0150*s,.0115*s],{N:8,K:6,col:H0,mat:2,...sway(.3)})}
 }else if(S==='bob'){
  const swing=p=>[B.head,B.hair,.90*(1-smooth(p[1],.016,.125))],C_=cap((u,t)=>u<.95?.146:mix(.120,.010+.006*sin(t*7)+.003*sin(t*17),smooth(u,.95,1.29)),(u,q,t)=>mix(.012,.010,q)+.011*sin(q*PI)+(u>1?.0018*sin(t*19):0),.112,18,null,swing);
  // Strands down the sides and back, and a soft band of light.
  for(let i=0;i<30;i++){const t=1.02+(i/29)*(2*PI-2.04),l=.10+.16*rand(i);c.line((v,a,lift)=>C_(v,a,lift),[[.03,t],[l+.28,t+.02],[l+.55,t+.03*sin(i)]],.0017*s,i%4?deep:sheen,{lift:.0016*s,mat:i%4?6:2,byHeight:false,n:4})}
  for(let i=0;i<25;i++){
   const t=1.10+i*.17,q=rand(152+i),X=sin(t),Z=cos(t);
   const p=(v,u=0)=>E3(X*(.097+u),v,Z*(.111+u));
   c.lock([p(.165,-.007),p(.124,.002),p(.073,.003),p(.033,.001),p(.002+.013*q,-.008)],(.005+.005*q)*s,
    {col:shadeOf(H0,sheen,.18*rand(i+80)),out:[X,0,Z],...sway(.70)});
   c.line(c.last,[[.4,.5],[1.3,.36],[2.2,.54],[3.6,.2]],.0014*s,sheen,{lift:.00065*s,mat:2,byHeight:false,n:3});
  }
  // A blunt fringe in seven locks, and two that curl in at the jaw.
  for(let i=0;i<9;i++){const t=(i-4)*.215,x=sin(t)*.086,z=cos(t)*.098;c.lock([E3(x*.72,.212,z*.80),E3(x*.96,.180,z*1.02),E3(x*1.03,.152,z*1.05),E3(x*.99+.0045*sin(i*1.7),.140-.007*rand(i+55),z*1.005)],.0150*s,{col:i%3===1?shadeOf(H0,sheen,.22):H0,out:norm([x,0,z]),...sway(.18)})}
  for(const m of [-1,1]){c.lock([E3(m*.088,.130,.044),E3(m*.099,.080,.046),E3(m*.098,.036,.046),E3(m*.084,.006,.052)],.0150*s,{col:H0,out:[m,0,.3],a:B.head,b:B.hair,w:.8});c.box(mm(MV(...E3(m*.101,.155,.036)),RY(m*66),RZ(m*18)),[.019*s,.0048*s,.0042*s],'#c9713a',{a:B.head,mat:3});c.box(mm(MV(...E3(m*.102,.144,.037)),RY(m*66),RZ(m*18)),[.017*s,.0026*s,.0040*s],'#a85a2c',{a:B.head,mat:3})}
 }else if(S==='quiff'){
  cap(u=>u<1.0?.172:mix(.150,.056,smooth(u,1.0,2.0)),(u,q)=>.0035+.0075*q,0,12,(j,i)=>{const u=abs(T[i]-.42*sin(T[i])),f=u>.9?1-smooth(j,0,5):0;return shadeOf(H0,L.skin,f*.36)});
  // Combed up and back in long locks.
  for(const [x,w,h,f,q,col] of [[-.058,.021,.000,.000,.010,0],[-.034,.026,.010,.010,.016,1],[-.006,.029,.018,.016,.022,0],[.022,.029,.016,.014,.026,0],[.046,.025,.006,.006,.022,1],[.064,.018,-.008,-.004,.012,0],[-.018,.020,.024,.006,.030,1],[.010,.020,.026,.004,.034,0]]){const u=x/.064;c.lock([E3(x*1.06,.180,.078-.020*u*u),E3(x+q*.15,.214+h*.4,.092-.022*u*u+f),E3(x*.94+q*.6,.246+h,.082-.018*u*u+f),E3(x*.88+q,.258+h*.9,.040),E3(x*.86+q*1.1,.250+h*.5,-.012),E3(x*.90+q*.7,.222,-.062)],w*s,{col:col?shadeOf(H0,sheen,.26):H0,out:[u*.5,.6,.6],N:9,...sway(.34)});c.line(c.last,[[1,.3],[2.4,.5],[3.8,.4]],.0020*s,sheen,{lift:.0016*s,mat:2,byHeight:false,n:3})}
  mass(0,.214,-.044,[.068,.042,.050],{w:.1});for(const m of [-1,1]){c.lock([E3(m*.072,.196,.030),E3(m*.080,.206,-.010),E3(m*.074,.190,-.055)],.017*s,{col:H0,out:[m,.2,0],...sway(.15)});c.lock([E3(m*.0815,.140,.030),E3(m*.0830,.112,.026),E3(m*.0815,.088,.026)],.0065*s,{col:H0,out:[m,0,0],...sway(0)})}
 }else if(S==='cap'){cap(u=>mix(.150,.070,smooth(u,1.2,2.1)),(u,q)=>.005);const C='#d3562f',K_=c.loft([.158,.166,.185,.212,.234,.246].map((y,i)=>({c:E3(0,y,-.006),u:[[.089,.0895,.087,.076,.050,.012][i]*s,0,0],v:[0,0,[.101,.1015,.098,.084,.054,.012][i]*s],a:B.head,col:C})),{N:18});for(let i=0;i<6;i++){const t=i*PI/3;c.line(K_,[[E3(0,.166,0)[1],t],[E3(0,.212,0)[1],t],[E3(0,.244,0)[1],t]],.0022*s,dark(C))}c.line(K_,[[E3(0,.166,0)[1],0],[E3(0,.166,0)[1],PI],[E3(0,.166,0)[1],2*PI]],.0024*s,dark(C),{taper:0,n:14});c.blob(MV(...E3(0,.247,-.006)),[.008*s,.005*s,.008*s],{N:8,K:5,col:C,a:B.head});c.loft([[.060,.062,.012],[.100,.060,.011],[.132,.050,.008],[.146,.030,.005]].map(([z,w,h])=>({c:E3(0,.166-.10*(z-.06),z),u:[w*s,0,0],v:[0,h*s*.5,0],a:B.head,col:C})),{N:12})}
 else if(S==='mop'){cap(u=>u<1?.150-.008*cos(u*7):mix(.118,.040,smooth(u,1,2)),(u,q)=>.010+.010*q);mass(.03,.226,.020,[.058,.032,.062],{rz:-10,bump:wob});mass(-.036,.222,.006,[.052,.034,.066],{rz:14,bump:wob});for(let i=0;i<9;i++){const t=(i-4)*.24,x=sin(t)*.088,z=cos(t)*.094;c.lock([E3(x*.7,.218,z*.8),E3(x,.186,z*1.05),E3(x*1.04+.006,.150-.006*(i%2),z*1.06)],.0155*s,{col:i%3?H0:shadeOf(H0,sheen,.25),out:norm([x,0,z]),...sway(.25)})}}
 else if(S==='bun'){const C_=cap(u=>u<1?.160:mix(.130,.050,smooth(u,1,2)),(u,q)=>.007+.004*q);for(let i=0;i<14;i++){const t=-1.2+i*.185;c.line((v,a,l)=>C_(v,a,l),[[.05,t],[.5,t*1.2],[.9,t*1.6]],.0018*s,i%3?deep:sheen,{lift:.0015*s,mat:i%3?6:2,byHeight:false,n:4})}mass(0,.190,-.110,[.042,.042,.036],{w:.2})}
 else if(S==='down')cap(u=>u<1?.182:mix(.160,.090,smooth(u,1,2)),(u,q)=>.003);
 else{const C_=cap(u=>u<1?.166:mix(.140,.060,smooth(u,1,2)),(u,q)=>.005+.006*q,0,12,(j,i)=>{const u=abs(T[i]-.42*sin(T[i]));return shadeOf(H0,L.skin,u>.9?(1-smooth(j,0,4))*.35:0)});for(let i=0;i<9;i++){const t=(i-4)*.26;c.line((v,a,l)=>C_(v,a,l),[[.12,t],[.45,t*1.05],[.75,t*1.2]],.0020*s,sheen,{lift:.0016*s,mat:2,byHeight:false,n:4})}}
}
// ---- A whole person, clothed.
function person(k){
 const L=LOOK[k],b=BUILDS[k],R=REST[k],c=new Clay(),lo=L.loose||0,bk=b.bulk,U=(b.spine+b.neckb)/.465,sw=b.shoulder/.168,top=L.top,fine=k<=4,
  ink=dark(top,.34),tk=dark(top,.55),legc=L.legs,lk=dark(legc,.38),skk=dark(L.skin,.5),thread=shadeOf(top,'#ffffff',.5);
 const front=(i,N)=>{const t=(i+.5)*2*PI/N;return abs(atan2(sin(t),cos(t)))},open=L.shirt?(i,N)=>{const f=front(i,N);return f<.30?L.shirt:top}:top;
 // Trunk: hips, a waist that turns half as far, ribs, and a yoke that follows
 // the collarbones out to the shoulders.
 const PE=B.pelvis,BE=B.belly,CH=B.chest,T=(y,rx,rz,a,b2,w,col,o={})=>({c:[0,y*U,(o.z||0)*bk],u:[(rx+lo*(o.l??1))*bk*mix(1,sw/bk,o.s||0),0,0],v:[0,0,(rz+lo*(o.l??1)*.9)*bk],e:o.e||2.3,a,b:b2,w,col,mat:0,ao:o.ao??1,wf:o.wf,bulge:(p,t)=>{const dr=(.0028+lo*.17)*sin(t*8+y*45)*band(y,.06,.11,.17,.26);return [p[0]+sin(t)*dr,p[1],p[2]+cos(t)*dr]}}),yoke=f=>p=>{const q=abs(p[0])/b.shoulder;return [CH,p[0]>0?B.clav:B.clav+1,f*smooth(q,.35,.95)]},pel=L.skirt?top:legc;
 const torso=c.loft([T(-.108,.058,.060,PE,PE,0,pel,{l:0,ao:.6}),T(-.088,.110,.090,PE,PE,0,pel,{l:0,ao:.75}),T(-.055,.131,.106,PE,PE,0,pel,{l:0}),T(-.020,.139,.110,PE,PE,0,pel,{l:0}),T(.012,.134,.106,PE,BE,.10,pel,{l:0}),
  ...(L.suit?[T(.040,.127,.101,PE,BE,.25,pel,{l:0}),T(.0405,.129,.103,PE,BE,.25,L.trim,{l:0}),T(.070,.123,.099,PE,BE,.55,L.trim,{l:0}),T(.0705,.120,.096,PE,BE,.55,top,{l:0})]:[T(-.012+(lo?0:.03),.131,.106,PE,B.hem,lo?.9:.2,pel,{l:1.1,ao:.55}),T(-.010+(lo?0:.03),.133,.107,PE,B.hem,lo?.9:.2,L.cuff,{l:1.3}),T(.022+(lo?0:.03),.131,.105,PE,B.hem,lo?.55:.15,L.cuff,{l:1.25}),T(.024+(lo?0:.03),.134,.108,PE,BE,.25,top,{l:1.45})]),
  T(.095,.1165,.0955,PE,BE,.90,open),T(.128,.1155,.0955,BE,CH,.35,open),T(.165,.1205,.0980,BE,CH,.80,open),T(.215,.1320,.1045,CH,CH,0,open,{s:.3,z:.003}),T(.270,.1440,.1095,CH,CH,0,open,{s:.6,z:.005}),T(.325,.1510,.1080,CH,CH,0,open,{s:.85,z:.004,wf:yoke(.15)}),T(.372,.1545,.1000,CH,CH,0,open,{s:1,z:.001,wf:yoke(.45),e:2.2}),T(.408,.1600,.0880,CH,CH,0,open,{s:1,z:-.003,wf:yoke(.8),e:2.1}),T(.438,.1540,.0735,CH,CH,0,open,{s:1,z:-.006,wf:yoke(.95),e:2.0}),T(.458,.1240,.0650,CH,CH,0,open,{s:1,z:-.008,wf:yoke(.7),e:2}),T(.474,.0900,.0600,CH,CH,0,open,{s:.8,z:-.008,wf:yoke(.3),e:2}),T(.487,.0680,.0570,CH,CH,0,open,{s:.5,z:-.007,e:2,ao:.8})],{N:28,caps:[1,0]});
 const Y=v=>v*U,tl=(P,w=.0022,col=ink,o)=>c.line(torso,P.map(([y,t])=>[Y(y),t]),w,col,o);
 // Collar, throat and neck. The neck is set a little forward, as necks are.
 const ny=R[2][1],hy=R[3][1],cr=L.hood?0:1;
 const collar=c.loft([ring(0,ny-.006*U,-.004,.0690*bk,.0620*bk,{a:CH,col:L.trim,ao:.8}),ring(0,ny+.012,-.005,.0635*bk,.0600*bk,{a:CH,col:L.trim}),ring(0,ny+.034*cr+.004,-.008,.0615*bk,.0590*bk,{a:CH,b:B.neck,w:.25,col:L.trim}),ring(0,ny+.036*cr+.005,-.008,.0560*bk,.0535*bk,{a:CH,b:B.neck,w:.25,col:dark(L.trim,.6)}),ring(0,ny+.012,-.006,.0500*bk,.0480*bk,{a:CH,col:dark(L.trim,.4),ao:.6})],{N:20,caps:[0,0]});
 const nr=.0455*mix(1,bk,.8),neck=c.loft([ring(0,ny-.04,-.008,nr*1.20,nr*1.12,{a:CH,col:L.skin,mat:1,ao:.6}),ring(0,ny+.004,-.008,nr*1.05,nr*1.02,{a:CH,b:B.neck,w:.6,col:L.skin,mat:1,ao:.72}),ring(0,ny+.030,-.006,nr*.97,nr*.98,{a:B.neck,col:L.skin,mat:1,ao:.84}),ring(0,hy-.012,-.002,nr*.95,nr*1.02,{a:B.neck,b:B.head,w:.5,col:L.skin,mat:1,ao:.72}),ring(0,hy+.05,-.010,nr*.98,nr*1.10,{a:B.head,col:L.skin,mat:1,ao:.6})],{N:16});
 if(fine)for(const m of [-1,1])c.line(neck,[[hy-.006,m*1.15],[ny+.030,m*.62],[ny+.006,m*.24]],.0020,skk);
 headMesh(c,L,R[3],b.head,k);
 // Seams, pockets and fastenings.
 if(L.suit){
  for(const t of [-.055,.055])tl([[.075,t],[.20,t],[.33,t],[.44,t],[.484,t]],.0018);c.line(collar,[[ny-.002,0],[ny+.030,0]],.0022,ink);for(let i=0;i<13;i++)tl([[.085+i*.030,-.03],[.085+i*.030,.03]],.0013,tk,{taper:0,n:1});
  c.box(mm(MV(...torso(Y(.440),0,.006).p),RX(18)),[.0042,.0095,.0022],'#c98f35',{a:CH,mat:3});
  tl([[.0715,-PI],[.0715,-PI/2],[.0715,0],[.0715,PI/2],[.0715,PI]],.0022,ink,{taper:0,n:8});tl([[.0400,-PI],[.0400,-PI/2],[.0400,0],[.0400,PI/2],[.0400,PI]],.0022,ink,{taper:0,n:8});
  c.box(mm(MV(0,Y(.055),.1055*bk)),[.0165*bk,.0125*bk,.0035],'#c98f35',{a:PE,b:BE,w:.4,mat:3});c.box(mm(MV(0,Y(.055),.1085*bk)),[.0095*bk,.0062*bk,.0020],dark(L.trim,.6),{a:PE,b:BE,w:.4,mat:0});
  // A courier's chest pocket with a flap, straps for the cape, and a back yoke.
  c.sew(torso,Y(.268),Y(.332),.30,.78,shadeOf(top,'#ffffff',.07),{lift:.0050,seam:ink});c.sew(torso,Y(.318),Y(.340),.28,.80,L.trim,{lift:.0085,seam:ink});c.blob(MV(...torso(Y(.325),.54,.010).p),[.0045,.0045,.0030],{N:8,K:5,a:CH,col:'#c98f35',mat:3});
  for(const m of [-1,1]){c.sew(torso,Y(.395),Y(.470),m*1.20,m*1.62,L.trim,{lift:.0045,seam:ink});tl([[.335,m*.88],[.378,m*1.05],[.412,m*1.15]],.0021);tl([[.108,m*1.05],[.17,m*1.22],[.25,m*1.34]],.0017,tk);tl([[-.010,m*.72],[-.040,m*.95],[-.072,m*1.16]],.0026,lk)}
  tl([[.376,PI-1.35],[.366,PI-.7],[.362,PI],[.366,PI+.7],[.376,PI+1.35]],.0021);tl([[.36,PI],[.22,PI],[.09,PI]],.0015,tk);for(const m of [-1,1])tl([[.352,PI+m*.55],[.24,PI+m*.50],[.10,PI+m*.46]],.0015,tk)
 }else if(k===2||k===3||k===4||L.loose){
  const z0=.30;for(const m of [-1,1]){tl([[.03,m*z0],[.15,m*z0],[.30,m*z0],[.42,m*(z0+.05)],[.480,m*(z0+.16)]],.0030);if(fine){for(let i=0;i<15;i++)tl([[.045+i*.027,m*(z0+.035)],[.045+i*.027,m*(z0+.075)]],.0016,'#d8c9a4',{taper:0,n:1});c.sew(torso,Y(.075),Y(.150),m*.66,m*.74,tk,{lift:.0035,nx:1,seam:ink})}tl([[.335,m*.95],[.380,m*1.08],[.415,m*1.16]],.0021)}
  if(fine)for(let i=0;i<34;i++){const t=i*2*PI/34;if(abs(atan2(sin(t),cos(t)))<.34)continue;tl([[-.006+(lo?0:.03),t],[.018+(lo?0:.03),t]],.0014,dark(L.cuff,.55),{taper:0,n:1})}
  if(L.shirt){tl([[.462,-.50],[.452,-.22],[.449,0],[.452,.22],[.462,.50]],.0026,dark(L.shirt,.62));for(const m of [-1,1])tl([[.20,m*.05],[.12,m*.16]],.0016,dark(L.shirt,.72))}
  tl([[.392,PI-1.3],[.386,PI-.6],[.384,PI],[.386,PI+.6],[.392,PI+1.3]],.0020);if(L.stripe)for(const y of [.318,.338])c.sew(torso,Y(y),Y(y+.011),PI-1.25,PI+1.25,L.trim,{lift:.0028,nx:10,ny:1})
 }else if(L.hood){
  tl([[.055,0],[.18,0],[.32,0],[.47,0]],.0030);for(let i=0;i<13;i++)tl([[.07+i*.030,-.045],[.07+i*.030,.045]],.0014,tk,{taper:0,n:1});for(const m of [-1,1]){c.sew(torso,Y(.085),Y(.165),m*.34,m*.92,shadeOf(top,'#ffffff',.10),{lift:.0042,seam:ink,skip:''});tl([[.335,m*.95],[.380,m*1.08],[.415,m*1.16]],.0021);
   // Two cords with knotted ends.
   const p0=torso(Y(.468),m*.34,.006).p,p1=torso(Y(.385),m*.27,.008).p,p2=torso(Y(.330),m*.25,.009).p;c.lock([p0,lerp3(p0,p1,.5),p1,p2],.0030,{a:CH,col:'#f4ecd8',mat:0,N:6});c.blob(MV(...p2),[.0048,.0070,.0048],{N:7,K:5,a:CH,col:'#f4ecd8'})}
  for(let i=0;i<24;i++){const t=i*2*PI/24;tl([[.028,t],[.050,t]],.0014,dark(L.cuff,.55),{taper:0,n:1})}
  c.loft([-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(t=>({c:[t*.080*bk,ny+.014-.014*t*t,(-.050-.026*(1-t*t)+.040*t*t*t*t)*bk],u:[0,.030*(1.1-.55*t*t),0],v:[0,0,.034*(1.1-.5*t*t)],a:CH,col:top,ao:.95})),{N:11});
  const H_=c.loft([[.020,.070,.030],[.000,.078,.040],[-.050,.066,.036],[-.100,.036,.022],[-.122,.008,.008]].map(([y,x,z])=>({c:[0,ny+y*U*1.1,-.100*bk+y*.10],u:[x*bk,0,0],v:[0,0,z*bk],a:CH,col:top})),{N:14});c.line(H_,[[ny-.01,PI],[ny-.07,PI],[ny-.125,PI]],.0022,ink)
 }
 // A narrow welt along the shoulder, stitches at the collar and a zipper
 // pull that sits against the fabric even when the shoulders rotate.
 if(fine){
  for(const m of [-1,1]){
   tl([[.336,m*.90],[.378,m*1.07],[.412,m*1.17]],.0027,shadeOf(top,'#f5e0bf',.26),{mat:0,lift:.002});
   for(let i=0;i<12;i++){
    const t=(i+.2)*PI/12;
    c.line(collar,[[ny+.008,m*t],[ny+.008,m*(t+.115)]],.00125,shadeOf(L.trim,'#f2e6c4',.43),{taper:0,n:1,mat:0})
   }
  }
  if(k===0||L.hood){
   const h=L.hood?.40:.438;
   c.sew(torso,Y(.076),Y(h),-.043,.043,dark(top,.62),{lift:.003,nx:2,ny:12});
   for(let i=0;i<28;i++){
    const y=mix(.082,h-.007,i/27);
    tl([[y,-.026],[y+.001,.026]],.00165,shadeOf(top,'#f3e2c7',.48),{lift:.0043,mat:0,n:1,taper:0})
   }
   c.sew(torso,Y(h-.034),Y(h-.006),-.040,.040,'#c99246',{mat:3,lift:.007,ny:3,nx:2});
   c.sew(torso,Y(h-.029),Y(h-.022),-.020,.020,ink,{mat:6,lift:.008,ny:1,nx:1})
  }
 }
 // Folds at the waist, where cloth gathers.
 if(fine)for(const m of [-1,1]){tl([[.100,m*1.30],[.112,m*.95],[.106,m*.66]],.0022,tk);tl([[.128,m*1.45],[.142,m*1.10]],.0018,tk);tl([[.110,PI+m*.9],[.122,PI+m*.45]],.0019,tk)}
 for(const j of [0,1]){
  const s=j?-1:1,S=R[6+j],E=R[8+j],Wr=R[10+j],up=B.upper+j,fo=B.fore+j,el=B.elbow+j,cl=B.clav+j,cu=B.cuff+j,wr=B.wrist+j,g=mix(1,bk,.9),uy=t=>S[1]-b.upper*t,fy=t=>E[1]-b.fore*t;
  const A=(y,r,a,b2,w,col,o={})=>({c:[S[0]+s*.002+(o.x||0)*s,y,S[2]+(o.z||0)*g],u:[(r+lo*(o.l??1))*g,0,0],v:[0,0,(r*(o.f||1)+lo*(o.l??1))*g],a,b:b2,w,col,mat:o.mat||0,ao:o.ao??1,
   bulge:(p,t)=>{
    const d=(E[1]-y)/b.fore;
    const fold=band(d,-.38,-.17,.14,.44)*(.6+.4*cos(t))+.6*band(d,.49,.64,.74,.77);
    const dr=(.0034+lo*.18)*fold*sin(36*d+2*sin(t*2)+s);
    return [p[0]+sin(t)*dr,p[1],p[2]+cos(t)*dr]
   }});
  const stripe=L.stripe?(i,N)=>{const t=(i+.5)*2*PI/N;return sin(t)*s>.955?L.trim:top}:top;
  // Sleeve. The cap of the shoulder is buried in the yoke and rides the
  // collarbone; the elbow turns through its own half-way joint.
  const arm=c.loft([A(uy(-.112),.014,cl,up,.30,top,{l:.2,x:-.010}),A(uy(-.095),.031,cl,up,.40,stripe,{l:.4,x:-.007}),A(uy(-.055),.0430,cl,up,.58,stripe,{l:.7,x:-.005}),A(uy(-.005),.0500,cl,up,.80,stripe,{x:-.003}),A(uy(.075),.0525,up,up,0,stripe),A(uy(.20),.0515,up,up,0,stripe),A(uy(.38),.0485,up,up,0,stripe),A(uy(.56),.0470,up,up,0,stripe),A(uy(.72),.0450,up,el,.12,stripe),A(uy(.83),.0445,up,el,.45,stripe),A(uy(.92),.0450,up,el,.82,stripe,{z:-.0015}),A(E[1],.0455,el,el,0,stripe,{z:-.0025}),A(fy(.08),.0450,fo,el,.82,stripe,{z:-.0015}),A(fy(.17),.0455,fo,el,.45,stripe),A(fy(.28),.0460,fo,el,.12,stripe),A(fy(.44),.0440,fo,fo,0,stripe),A(fy(.60),.0410,fo,cu,.25,stripe),A(fy(.765),.0385,fo,cu,.85,stripe),A(fy(.767),.0365,fo,cu,.85,L.cuff,{ao:.7}),A(fy(.778),.0405,fo,cu,1,L.cuff,{l:.8}),A(fy(.925),.0385,fo,cu,1,L.cuff,{l:.7}),A(fy(.935),.0365,fo,cu,1,L.cuff,{l:.55}),A(fy(.925),.0300,fo,cu,1,dark(L.cuff,.4),{l:.3,ao:.5}),A(fy(.80),.0260,fo,cu,1,dark(L.cuff,.3),{l:0,ao:.4})],{N:18,caps:[1,0]});
  const al=(P,w=.0020,col=tk,o)=>c.line(arm,P,w,col,o),In=-s*PI/2;
  c.loft([A(fy(.70),.0250,fo,fo,0,L.glove||L.skin,{l:0,mat:L.glove?0:1,ao:.5}),A(fy(.90),.0236,fo,wr,.25,L.glove||L.skin,{l:0,mat:L.glove?0:1,ao:.7}),A(fy(.97),.0226,fo,wr,.75,L.glove||L.skin,{l:0,mat:L.glove?0:1}),A(fy(1.0),.0226,wr,wr,0,L.glove||L.skin,{l:0,mat:L.glove?0:1}),A(fy(1.035),.0222,wr,B.hand+j,.7,L.glove||L.skin,{l:0,mat:L.glove?0:1})],{N:14,caps:[0,0]});
  // Armhole seam, folds inside the elbow, an elbow patch and ribbed cuffs.
  al([[uy(-.055),s*2.5],[uy(.03),s*1.9],[uy(.075),s*PI/2],[uy(.03),s*1.2],[uy(-.055),s*.6]],.0019,ink);al([[uy(.90),-.75],[uy(.875),0],[uy(.905),.75]],.0022);al([[fy(.10),-.80],[fy(.13),0],[fy(.09),.80]],.0022);al([[uy(.80),-.5],[uy(.775),.25]],.0018);al([[fy(.235),-.3],[fy(.265),.45]],.0018);al([[fy(.50),.9],[fy(.56),.2]],.0016);al([[uy(.44),In-.5],[uy(.50),In+.3]],.0016);
  if(L.suit)c.sew(arm,uy(.80),fy(.20),PI-.95,PI+.95,L.trim,{lift:.0032,ny:6,nx:5,seam:ink,w:.0018});if(L.suit&&j)c.sew(arm,uy(.24),uy(.46),PI/2*s-.42,PI/2*s+.42,shadeOf(top,'#ffffff',.07),{lift:.0036,seam:ink,w:.0018});
  al([[fy(.772),-PI],[fy(.772),0],[fy(.772),PI]],.0022,ink,{taper:0,n:9});if(fine&&!L.suit)for(let i=0;i<18;i++){const t=i*2*PI/18;al([[fy(.785),t],[fy(.918),t]],.0013,dark(L.cuff,.55),{taper:0,n:1})}if(L.suit)al([[fy(.855),-PI],[fy(.855),0],[fy(.855),PI]],.0014,dark(L.cuff,.6),{taper:0,n:9});
  handMesh(c,k,j,L);
  // Trouser leg, with hip and knee joints of their own.
  const P=R[12+j],K=R[14+j],An=R[16+j],th=B.thigh+j,sh=B.shin+j,hp=B.hip+j,kn=B.knee+j,ty=t=>P[1]-b.thigh*t,sy=t=>K[1]-b.shin*t,lc=L.skirt?L.skin:legc,lm=L.skirt?1:0,cuffed=!L.boots&&!L.skirt;
  const G=(y,r,a,b2,w,o={})=>({c:[P[0]+(o.x||0)*s*bk,y,((y<K[1]?-.004:0)+(o.z||0))*bk],u:[r*bk,0,0],v:[0,0,r*bk*(o.f||1)],a,b:b2,w,col:o.col||lc,mat:lm,ao:o.ao??1,bulge:(p,t)=>{
   const d=(K[1]-y)/b.shin;
   const fold=band(d,-.29,-.14,.088,.26)*(.57-.43*cos(t))+.75*band(d,.59,.74,.83,.86);
   const dr=.0041*bk*fold*sin(34*d+1.9*sin(t*2)+s);
   return [p[0]+sin(t)*dr,p[1],p[2]+cos(t)*dr]
  }});
  const shaft=c.loft([G(ty(-.20),.040,0,hp,.3,{ao:.7}),G(ty(-.10),.070,0,hp,.6),G(ty(-.01),.0850,hp,hp,0,{f:1.05}),G(ty(.09),.0885,th,hp,.62,{f:1.04}),G(ty(.20),.0875,th,hp,.25,{f:1.02}),G(ty(.34),.0820,th,th,0),G(ty(.50),.0745,th,th,0),G(ty(.66),.0680,th,th,0),G(ty(.80),.0625,th,kn,.18),G(ty(.89),.0605,th,kn,.50,{z:.001}),G(ty(.95),.0605,th,kn,.82,{z:.003}),G(K[1],.0600,kn,kn,0,{z:.004}),G(sy(.055),.0585,sh,kn,.82,{z:.003}),G(sy(.12),.0580,sh,kn,.50,{z:.001}),G(sy(.21),.0590,sh,kn,.15,{z:-.002}),G(sy(.34),.0615,sh,sh,0,{z:-.005}),G(sy(.50),.0580,sh,sh,0,{z:-.004}),G(sy(.68),.0530,sh,sh,0),G(sy(.83),.0510,sh,sh,0),...(L.boots?[G(sy(.90),.0500,sh,sh,0)]:cuffed?[G(sy(.868),.0515,sh,sh,0),G(sy(.870),.0545,sh,sh,0,{col:L.suit?L.trim:shadeOf(legc,'#ffffff',.14)}),G(sy(.985),.0550,sh,sh,0,{col:L.suit?L.trim:shadeOf(legc,'#ffffff',.14)}),G(sy(.975),.0470,sh,sh,0,{col:dark(legc,.4),ao:.5})]:[G(sy(.99),.0400,sh,sh,0)])],{N:18,caps:[0,L.skirt?1:0]});
  const ll=(P_,w=.0022,col=lk,o)=>c.line(shaft,P_,w,col,o);
  if(!L.skirt){
   ll([[ty(.02),s*1.50],[ty(.35),s*1.55],[ty(.75),s*1.55],[sy(.15),s*1.55],[sy(.50),s*1.55],[sy(.86),s*1.55]],.0017,dark(legc,.58),{n:4});
   if(fine){ll([[ty(.045),-.85],[ty(.085),-.1],[ty(.050),.75]],.0023);ll([[ty(.125),-.5],[ty(.150),.35]],.0019);ll([[ty(.90),PI-.8],[ty(.925),PI],[ty(.895),PI+.8]],.0023);ll([[sy(.06),PI-.8],[sy(.045),PI],[sy(.065),PI+.8]],.0023);ll([[ty(.83),PI-.4],[ty(.80),PI+.4]],.0018);ll([[sy(.76),-.7],[sy(.785),.2]],.0019);ll([[sy(.80),PI-.5],[sy(.775),PI+.5]],.0019)}
   if(L.suit){c.sew(shaft,ty(.83),sy(.20),-.86,.86,L.trim,{lift:.0036,nx:5,ny:7,seam:lk,w:.0020});ll([[ty(.91),-.62],[ty(.925),0],[ty(.91),.62]],.0016,dark(L.trim,.6),{lift:.0052});ll([[sy(.085),-.60],[sy(.070),0],[sy(.085),.60]],.0016,dark(L.trim,.6),{lift:.0052});c.sew(shaft,ty(.34),ty(.60),s*1.15,s*2.0,shadeOf(legc,'#ffffff',.07),{lift:.0040,seam:lk,w:.0019});c.sew(shaft,ty(.33),ty(.39),s*1.12,s*2.03,L.trim,{lift:.0062,seam:lk,w:.0017})}
   else if(fine&&!L.boots){ll([[ty(.03),s*.75],[ty(.10),s*1.15],[ty(.17),s*1.48]],.0023);c.sew(shaft,ty(.03),ty(.24),PI-.60,PI+.55,shadeOf(legc,'#ffffff',.05),{lift:.0030,seam:lk,w:.0017})}
   if(cuffed)ll([[sy(.872),-PI],[sy(.872),0],[sy(.872),PI]],.0022,lk,{taper:0,n:9});
  }
  if(L.skirt&&!j){const D_=c.loft([[.0,.14],[-.2,.19],[-.42,.24],[-.62,.27]].map(([y,r])=>({...ring(0,y*U,0,r*bk,r*bk*.86,{a:0,col:top}),bulge:(p,t)=>[p[0]*(1+.06*sin(t*9)),p[1],p[2]*(1+.06*sin(t*9))]})),{N:36});for(let i=0;i<9;i++)c.line(D_,[[-.06*U,i*.7],[-.60*U,i*.7+.05]],.0022,tk)}
  // Shoes: upper, tongue and laces, toe cap, and a tread that bends at the ball.
  const f=b.foot,fl=An[1]-b.ankle,ft=B.foot+j,to=B.toe+j,X=An[0]+s*.004,Z=An[2],sk2=dark(L.shoe,.45),Sh=(z,rx,ry,w,col,o={})=>({c:[X+s*(z>.08?-.004:0)*f,fl+.020*f+ry*f*.9,Z+z*f],u:[rx*f,0,0],v:[0,ry*f,0],e:2.35,a:ft,b:to,w,col,mat:L.boots?12:0,floor:fl+.018*f,...o});
  const shoe=c.loft([Sh(-.067,.014,.018,0,L.shoe),Sh(-.061,.028,.034,0,L.shoe),Sh(-.045,.0355,.0435,0,L.shoe),Sh(-.020,.0385,.0475,0,L.shoe),Sh(.010,.0400,.0480,0,L.shoe),Sh(.034,.0415,.0450,0,L.shoe),Sh(.058,.0430,.0385,0,L.shoe),Sh(.080,.0450,.0330,.08,L.shoe),Sh(.098,.0462,.0290,.25,L.shoe),Sh(.112,.0468,.0265,.5,L.shoe),Sh(.128,.0462,.0245,.78,L.shoe),Sh(.146,.0435,.0222,1,L.shoe),Sh(.164,.0380,.0190,1,L.shoe),Sh(.178,.0285,.0145,1,L.shoe),Sh(.187,.0160,.0090,1,L.shoe)],{N:20});
  const sl=(P_,w=.0022,col=sk2,o)=>c.line(shoe,P_,w,col,{byHeight:false,...o}),zi=z=>{const q=[-.067,-.061,-.045,-.020,.010,.034,.058,.080,.098,.112,.128,.146,.164,.178,.187];let i=0;while(i<q.length-2&&q[i+1]<z)i++;return i+clamp((z-q[i])/(q[i+1]-q[i]))};
  // On this sweep 0 is the top of the foot and PI the sole.
  const So=(z,rx,w)=>({c:[X+s*(z>.08?-.004:0)*f,fl+.0115*f,Z+z*f],u:[rx*f,0,0],v:[0,.0120*f,0],e:3.6,a:ft,b:to,w,col:L.sole}),sole=c.loft([So(-.072,.022,0),So(-.063,.035,0),So(-.040,.0415,0),So(-.005,.0425,0),So(.040,.0445,0),So(.085,.0490,.12),So(.112,.0505,.5),So(.140,.0485,.95),So(.163,.0430,1),So(.181,.0320,1),So(.192,.0170,1)],{N:14});
  if(L.boots){
   // Toe reinforcement, strip above the sole and grooves in the tread.
   for(const side of [-1,1]){
    sl([[zi(.116),side*1.6],[zi(.124),side*.9],[zi(.131),0]],.0024*f,sk2);
    c.line(sole,[[.3,side*1.12],[4,side*1.12],[7,side*1.12],[9.7,side*1.12]],.004*f,shadeOf(L.sole,L.shoe,.65),{byHeight:false,taper:0,n:6,mat:12});
   }
   for(let i=0;i<13;i++){
    const z=(-.055+i*.018)*f,w=(i===0||i===12?.030:.040)*f;
    c.box(MV(X,fl+.002*f,Z+z),[w,.002*f,.0048*f],dark(L.sole,.75),{a:ft,b:to,w:smooth(z/f,.085,.14),mat:12});
   }
  }
  if(!L.boots){
   sl([[zi(.140),-1.45],[zi(.150),0],[zi(.140),1.45]],.0024);if(k!==6){c.sew(shoe,zi(.030),zi(.118),-.40,.40,shadeOf(L.shoe,k===0?'#f2a428':'#8a93a4',.30),{lift:.0026,nx:4,ny:5,seam:sk2,w:.0017,byHeight:false});for(let i=0;i<4;i++){const z=.046+i*.019;sl([[zi(z),-.52],[zi(z+.008),.52]],.0050*f,'#fff8ea',{lift:.0052,taper:.2});sl([[zi(z+.0005),-.50],[zi(z+.0085),.50]],.0010*f,sk2,{lift:.0060,taper:.2})}sl([[zi(.036),.05],[zi(.022),.36],[zi(.030),.62]],.0034*f,'#fff8ea',{lift:.0060});sl([[zi(.036),-.05],[zi(.020),-.34],[zi(.032),-.60]],.0034*f,'#fff8ea',{lift:.0060})}
   sl([[zi(-.030),s*1.15],[zi(.020),s*1.30],[zi(.070),s*1.45]],.0024);sl([[zi(-.052),-1.5],[zi(-.046),0],[zi(-.052),1.5]],.0022);if(L.suit||L.stripe)for(const m of [-1,1])for(const d of [0,.016])sl([[zi(-.004+d),m*1.72],[zi(.026+d),m*1.05]],.0056*f,L.stripe?'#b0483a':'#f2a428',{taper:.25})
  }
  for(let i=0;i<9;i++){const z=i;c.line(sole,[[.6+i*1.0,s*PI/2-.30],[.6+i*1.0,s*PI/2+.28]],.0018,dark(L.sole,.55),{byHeight:false,taper:0,n:1,lift:.0012})}
  if(L.boots){const bt=c.loft([[.012,.046],[.030,.0495],[.060,.0490],[.095,.0500],[.128,.0535],[.1285,.0562],[.146,.0568],[.1465,.0520],[.120,.0490]].map(([y,r],i)=>({c:[An[0],An[1]+y,An[2]-.004],u:[r*f*1.04,0,0],v:[0,0,r*f*1.08],a:sh,b:kn,w:0,...(i<2?{a:ft,b:sh,w:i?.9:.4}:{}),mat:12,col:i>4&&i<7?'#f2e4cc':i>6?dark(L.shoe,.4):L.shoe,ao:i>6?.5:1})),{N:18,caps:[0,0]}),yy=v=>An[1]+v;c.line(bt,[[yy(.045),-1.2],[yy(.030),-.2],[yy(.045),.9]],.0024,sk2);c.line(bt,[[yy(.020),-.9],[yy(.012),.1],[yy(.020),1.0]],.0024,sk2);c.line(bt,[[yy(.030),PI],[yy(.125),PI]],.0022,sk2);c.line(bt,[[yy(.060),.9],[yy(.095),1.15],[yy(.120),1.2]],.0060,shadeOf(L.shoe,'#ffffff',.55),{mat:0});sl([[zi(.100),-.5],[zi(.140),-.55]],.0055*f,shadeOf(L.shoe,'#ffffff',.55),{mat:0})}
  else c.loft([ring(An[0],An[1]-.024,An[2]-.004,.0365*f,.041*f,{a:ft,col:L.shoe}),ring(An[0],An[1]+.006,An[2]-.006,.0385*f,.0435*f,{a:ft,b:sh,w:.25,col:L.shoe}),ring(An[0],An[1]+.016,An[2]-.007,.0390*f,.0440*f,{a:ft,b:sh,w:.45,col:shadeOf(L.shoe,'#8a93a4',.3)}),ring(An[0],An[1]+.014,An[2]-.006,.0330*f,.0380*f,{a:ft,b:sh,w:.45,col:sk2,ao:.5}),ring(An[0],An[1]+.050,An[2]-.004,.0330*f,.0360*f,{a:sh,col:'#e9e2d2'})],{N:16,caps:[0,0]})
 }
 return c.cast()
}
