// The cast. The armour of the first films, cast once as rigid inked parts and
// hung on a skeleton. Bones follow the same rules as reach() in moves.blood.
const BONE={pelvis:0,torso:1,head:2,thigh:3,shin:5,foot:7,upper:9,fore:11,hand:13,pad:15,prop:17};
const SUIT=[
 [[45,67,86],[81,114,136],[140,172,188],'#6cf2ff','#04b4f4','#8ff4ff'],
 [[92,34,30],[172,50,32],[224,106,50],'#ffd98a','#ff5100','#ffd070'],
 [[58,72,54],[112,122,70],[180,160,80],'#ffe27a','#ffa612','#ffdc60'],
 [[44,44,58],[72,70,92],[196,108,64],'#ffb052','#ff3a10','#ff9a3c'],
 [[60,54,46],[164,100,46],[205,160,78],'#d3e0dc','#ff9922','#ffe7b0'],
 [[44,50,46],[62,68,60],[130,116,80],'#ffb347','#ff7a1a','#ffb347'],
 [[70,34,26],[112,48,34],[150,84,58],'#ffb347','#ff7a1a','#ffb347'],
 [[34,46,60],[52,70,88],[96,120,138],'#ff3a22','#ff3a22','#ff3a22']
].map(([a,b,c,g1,g2,eye])=>new Float32Array([[11,18,26],[24,36,48],a,b,c].flatMap(v=>v.map(x=>x/255)).concat(hex(g1),hex(g2),hex('#030b14'),hex(eye))));
const M_=k=>typeof k==='number'?k+2:{g1:5,g2:6,glass:7,eye:8}[k];
// ---- Moulding.
function mold(){
 const hulls=[],plates=[];
 function put(out,p,n,h,bone,mat,e,bias,line){out.push(...p,...n,...h,bone,mat,e,bias,line)}
 function face(bone,P,k,{line=0,bias=0,out,hull}={}){
  let n=[0,0,0];const m=P.length,c=mul(P.reduce(add),1/m);
  for(let i=0;i<m;i++)n=add(n,cross(sub(P[i],c),sub(P[(i+1)%m],c)));n=norm(n);
  if(dot(n,out)<0){P=[...P].reverse();hull=hull&&[...hull].reverse();n=mul(n,-1)}
  const list=hull?hulls:plates,z=[0,0,0],mat=M_(k),v=(i,e)=>put(list,P[i],n,hull?hull[i]:z,bone,mat,e,bias,line);
  if(line||m>4){const hc=hull?norm(hull.reduce(add)):z;for(let i=0;i<m;i++){put(list,c,n,hc,bone,mat,1,bias,line);v(i,0);v((i+1)%m,0)}}
  else for(let i=2;i<m;i++){v(0,1);v(i-1,1);v(i,1)}
 }
 function shell(bone,rings,k,N=12,tf=q=>q,cap=1.3){
  const lo=rings[0][0],hi=rings[rings.length-1][0],mid=(lo+hi)/2,span=(hi-lo)||1,col=j=>Array.isArray(k)?k[min(j,k.length-1)]:k,o=tf([0,0,0]),dir=q=>sub(tf(q),o);
  const R=rings.map(([h,rx,rz,cz=0,dx=0])=>Array.from({length:N},(_,i)=>{const a=(i+.5)*2*PI/N;return {p:tf([dx+rx*sin(a),h,cz+rz*cos(a)]),h:norm(dir([sin(a),(h-mid)/span*.9,cos(a)]))}}));
  const flat=(r,y,c)=>face(bone,r.map(v=>v.p),c,{line:cap,out:dir([0,y,0]),hull:r.map(v=>v.h)});
  flat(R[0],-1,col(0));flat(R[R.length-1],1,col(k.length-1||0));
  for(let j=1;j<R.length;j++)for(let i=0;i<N;i++){const l=(i+1)%N,q=[R[j-1][i],R[j-1][l],R[j][l],R[j][i]],a=(i+1)*2*PI/N;face(bone,q.map(v=>v.p),col(j-1),{out:dir([sin(a),.001,cos(a)]),hull:q.map(v=>v.h)})}
 }
 function panel(bone,P,k,{line=1.3,bias=.006,tf=q=>q,both=false}={}){
  const u=P.reduce((s,q)=>s+q[0],0),w=P.reduce((s,q)=>s+q[2],0),o=tf([0,0,0]),out=sub(tf([u,.0001,w]),o),Q=P.map(tf);
  face(bone,Q,k,{line,bias,out});if(both)face(bone,Q,k,{line,bias,out:mul(out,-1)})
 }
 function box(bone,[x0,x1],[y0,y1],[z0,z1],k,line=1.4,tf=q=>q){
  const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],V=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],o=tf([0,0,0]);
  for(const f of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]]){const P=f.map(i=>V[i]),m=mul(P.reduce(add),.25);face(bone,P.map(tf),k,{line,out:sub(tf(sub(m,c)),o),hull:P.map(p=>norm(sub(tf(sub(p,c)),o)))})}
 }
 function cast(){
  const data=new Float32Array(hulls.length+plates.length);data.set(hulls);data.set(plates,hulls.length);
  const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,3,24],[3,4,36],[4,1,52]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,56,o)});
  return {vao,hull:hulls.length/14,all:data.length/14}
 }
 return {face,shell,panel,box,cast}
}
function sculpt(kind){
 const hero=kind===0,worker=kind===4,m_=mold(),{shell,panel}=m_;
 const pair=(m,P)=>P.map(([u,v,w])=>[u*m,v,w]);
 function limb(bone,L,r,shin,arm){
  const R=rows=>rows.map(([h,a,b])=>[h*L,a*r,b*r]);
  shell(bone,R([[-1,.67,.64],[-.10,.73,.69],[0,.59,.59]]),-2,8);
  shell(bone,R([[-.89,.74,.75],[-.81,.80,.80],[-.40,1.04,1.05],[-.19,1.06,1.10],[-.12,.86,.93]]),[2,0,1,2],10);
  for(const m of [-1,1]){
   const q=P=>P.map(([u,v,w])=>[u*m*r,-v*L,w*r]);
   panel(bone,q([[0,.15,1.05],[.62,.21,.98],[.65,.42,.9],[.32,.80,.78],[0,.86,.83]]),shin?1:0,{bias:.008});
   panel(bone,q([[.73,.23,.81],[1.13,.31,.23],[.86,.68,.12],[.57,.77,.64]]),0,{bias:.004});
   if(shin&&hero)panel(bone,q([[.72,.27,.90],[.84,.31,.79],[.47,.71,.76]]),'g1',{bias:.014,line:0})
  }
  shell(bone,R([[-.95,.78,.79],[-.88,.86,.82]]),-1,8)
 }
 const ball=(bone,r,k,at=[0,0,0])=>shell(bone,[[-r*.88,r*.56,r*.56],[0,r,r],[r*.88,r*.58,r*.58]],k,8,q=>add(at,q));
 for(const m of [-1,1]){
  const i=m<0?0:1;
  limb(BONE.thigh+i,.447,.116,false);limb(BONE.shin+i,.45,.091,true);ball(BONE.shin+i,.087,0);
  shell(BONE.shin+i,[[-.107,.052,.035,.047],[-.014,.09,.055,.064],[.074,.073,.048,.051]],1,7);
  shell(BONE.foot+i,[[-.082,.093,.166,.06],[-.055,.094,.172,.06],[-.006,.085,.162,.06],[.082,.067,.086,-.005]],[-2,0,1],8);
  limb(BONE.upper+i,.30,.086,false,true);ball(BONE.fore+i,.073,-1);limb(BONE.fore+i,.277,.088,true,true);
  ball(BONE.hand+i,.082,-1);
  for(let j=0;j<4;j++)shell(BONE.hand+i,[[-.016,.053,.044],[.011,.057,.048],[.016,.049,.044]],j%2?-1:0,6,q=>add(q,[.017*m,.046-j*.033,.033]),1);
  ball(BONE.hand+i,.037,0,[-.048*m,.023,.055]);
  const pad=BONE.pad+i;
  shell(pad,[[-.113,.115,.113],[-.082,.14,.147],[.046,.134,.153],[.114,.092,.102],[.129,.053,.057]],[-1,0,1,2],10);
  panel(pad,pair(m,[[.114,-.043,.078],[.153,-.034,.048],[.148,.055,.042],[.082,.113,.057],[.064,.09,.105]]),1);
  panel(pad,pair(m,[[-.07,.067,.123],[.045,.098,.118],[.14,.043,.080],[.111,.016,.103],[-.065,.026,.15]]),2,{bias:.01});
  panel(pad,pair(m,[[.014,-.003,.158],[.10,-.029,.128],[.083,-.044,.13],[.017,-.023,.158]]),hero?'g1':'g2',{bias:.02,line:0})
 }
 const T=BONE.torso,Hd=BONE.head;
 shell(0,[[-.143,.118,.08],[-.07,.196,.129],[.091,.182,.119]],0);
 shell(0,[[.02,.209,.144],[.098,.20,.14]],-2);
 for(const s of [1,-1])shell(0,[[.025,.065,.025],[.097,.065,.025]],1,6,q=>add(q,[0,0,.138*s]));
 shell(T,[[.066,.156,.107],[.35,.186,.134],[.5,.241,.142],[.653,.218,.14],[.72,.105,.10]],-2);
 for(let j=0;j<4;j++){
  const h=.091+j*.068,r=.157+j*.012;shell(T,[[h,r,.122],[h+.052,r+.01,.143],[h+.065,r+.004,.14]],[0,1],10);
  for(const m of [-1,1])panel(T,pair(m,[[.004,h-.01,.137],[.128,h+.014,.10],[.141,h+.055,.105],[.02,h+.046,.154]]),j%2?-1:0,{bias:.012})
 }
 shell(T,[[.339,.192,.145],[.484,.263,.18],[.596,.266,.171],[.658,.227,.144],[.719,.102,.103]],[0,1,0,0]);
 for(const m of [-1,1]){
  panel(T,pair(m,[[.006,.559,.191],[.139,.625,.165],[.239,.574,.103],[.207,.434,.119],[.036,.385,.163]]),0,{bias:.02});
  panel(T,pair(m,[[.017,.579,.191],[.128,.664,.128],[.242,.617,.099],[.237,.585,.133],[.122,.596,.177],[.019,.528,.212]]),2,{bias:.026});
  panel(T,pair(m,[[.024,.416,.18],[.189,.467,.152],[.223,.52,.128],[.184,.436,.143],[.028,.384,.176]]),1,{bias:.026});
  if(hero){
   panel(T,pair(m,[[0,.539,.224],[.066,.59,.199],[.101,.584,.197],[.006,.496,.224]]),'g1',{bias:.045,line:0});
   panel(T,pair(m,[[0,.496,.218],[.041,.524,.216],[0,.439,.213]]),'g2',{bias:.046,line:0})
  }else if(!worker)for(let j=0;j<3;j++)panel(T,pair(m,[[.024,.425+j*.044,.205],[.167,.45+j*.044,.156],[.153,.479+j*.044,.156],[.02,.457+j*.044,.205]]),-1,{bias:.045});
  // Back plates and a spine light, now that the camera can go behind.
  panel(T,pair(m,[[.012,.62,-.160],[.16,.60,-.142],[.205,.50,-.140],[.10,.36,-.158],[.012,.33,-.165]]),0,{bias:.02});
  if(!hero)panel(T,pair(m,[[.03,.56,-.172],[.12,.548,-.16],[.115,.528,-.16],[.03,.536,-.174]]),'g2',{bias:.03,line:0})
 }
 shell(T,[[.636,.168,.155],[.69,.149,.15],[.769,.124,.129]],[0,-2]);
 for(let j=0;j<3;j++)shell(T,[[.68+j*.03,.124,.127],[.69+j*.03,.124,.125]],1,10);
 // Helmet, brow, cheeks and the inset visor.
 shell(Hd,[[-.15,.065,.077,.031],[-.107,.10,.113,.015],[-.042,.119,.133,.007],[.046,.123,.143],[.109,.101,.122,-.007],[.149,.056,.073,-.013],[.156,.019,.033,-.008]],[-1,0,-2,1,1,2],16);
 if(worker)shell(Hd,[[.021,.159,.188,.014],[.045,.153,.18,.013],[.064,.139,.151],[.135,.116,.124],[.166,.063,.083]],[0,2,1,1]);
 for(const m of [-1,1]){
  const mask=(P,k,bias,line=1.3)=>panel(Hd,pair(m,P),k,{bias,line});
  mask([[0,.053,.145],[.073,.069,.124],[.116,.033,.068],[.103,-.035,.097],[.014,-.061,.144],[0,-.03,.157]],'glass',.012);
  if(hero){
   mask([[0,.151,.047],[.047,.145,.055],[.086,.109,.087],[.076,.066,.13],[.013,.042,.157],[0,.062,.156]],1,.010);
   mask([[0,.156,.030],[.016,.150,.058],[.015,.108,.118],[0,.102,.124]],2,.018);
   mask([[.007,.036,.165],[.068,.094,.118],[.113,.05,.091],[.078,.036,.143],[.008,.009,.17]],0,.025);
   mask([[.008,.023,.169],[.077,.053,.143],[.11,.048,.089],[.073,.038,.148],[.009,.011,.172]],2,.033,0);
   mask([[.001,-.044,.171],[.029,-.070,.165],[.093,-.035,.117],[.119,-.014,.063],[.090,-.096,.093],[.048,-.143,.132],[.006,-.14,.132]],0,.021);
   mask([[.022,-.076,.167],[.107,-.029,.107],[.073,-.091,.129],[.032,-.109,.152]],1,.03);
   mask([[.025,-.107,.153],[.068,-.088,.133],[.039,-.137,.132],[.01,-.147,.125]],-1,.035);
   mask([[0,.008,.174],[.019,-.019,.165],[.029,-.071,.172],[.013,-.131,.146],[0,-.142,.137]],1,.042);
   mask([[.005,-.018,.18],[.008,-.044,.181],[.006,-.114,.161]],2,.05,0);
   mask([[.023,-.034,.166],[.091,.010,.122],[.077,-.017,.147],[.03,-.044,.162]],'eye',.049,0);
   for(let j=0;j<3;j++){const y=-.078-j*.011;mask([[.044,y,.151],[.071-j*.005,y+.014,.139],[.07-j*.005,y+.009,.14],[.044,y-.005,.153]],'glass',.046,0)}
  }else{
   if(!worker)mask([[0,.117,.088],[.077,.12,.082],[.134,.074,.073],[.116,.024,.105],[.009,.031,.169]],kind===3?-1:1,.014);
   mask([[0,.003,.174],[.11,.019,.114],[.094,-.007,.134],[0,-.021,.178]],'eye',.042,0);
   mask([[0,-.028,.17],[.087,-.043,.116],[.060,-.123,.115],[.014,-.139,.118]],-1,.021);
   for(let j=0;j<3;j++)mask([[.009,-.046-j*.018,.168],[.054,-.053-j*.018,.15],[.055,-.062-j*.018,.147],[.008,-.055-j*.018,.165]],0,.04,0);
   if(kind===1||kind===3)mask([[.082,-.031,.144],[.12,-.022,.089],[.116,-.114,.061],[.068,-.114,.114]],1,.028)
  }
  mask([[.105,.067,.085],[.123,.074,.016],[.109,.032,-.084],[.119,-.064,-.052],[.121,-.079,.038],[.092,-.053,.122]],0,.006);
  for(let j=0;j<4;j++){const r=[.066,.057,.046,.027][j];mask(Array.from({length:10},(_,i)=>[.13+j*.002,sin(PI*i/5)*r-.009,cos(PI*i/5)*r-.006]),[1,-2,0,-1][j],.008+j*.003)}
  mask([[.142,.025,.004],[.142,.017,.015],[.142,-.036,-.02],[.142,-.017,-.023]],'g1',.024,0);
  mask([[.004,.106,-.109],[.076,.07,-.107],[.119,.004,-.065],[.093,-.059,-.093],[.035,-.087,-.116],[.004,-.076,-.127]],0,.013);
  mask([[0,.118,-.098],[.017,.108,-.104],[.013,-.05,-.143],[0,-.062,-.143]],1,.018);
  if(kind===3){
   m_.panel(Hd,[[0,.213,0],[m*.137,.093,.063],[m*.173,-.169,.105],[m*.188,-.211,-.143],[0,.12,-.197]],0,{bias:.004,both:true});
   m_.panel(Hd,[[0,.213,0],[0,.071,.208],[m*.132,.033,.132],[m*.137,.093,.063]],1,{bias:.029,both:true})
  }
 }
 return m_.cast()
}
const PROP={};
function props(){
 let m=mold();m.shell(17,[[-.64,.012,.012],[-.62,.021,.021],[-.50,.021,.021]],'g1',8);m.shell(17,[[-.50,.017,.017],[-.10,.017,.017]],2,8);m.shell(17,[[-.10,.024,.024],[.10,.026,.026],[.13,.018,.018]],-1,8);PROP.baton=m.cast();
 m=mold();const b=(x,y,z,k)=>m.box(17,x,y,z,k,1.2);
 b([-.030,.030],[-.045,.055],[-.14,.24],0);b([-.024,.024],[-.02,.04],[.24,.42],-1);b([-.012,.012],[-.004,.020],[.42,.60],-2);b([-.018,.018],[-.012,.028],[.55,.62],2);b([-.026,.026],[-.10,.035],[-.44,-.14],-1);b([-.020,.020],[-.20,-.045],[.02,.10],1);b([-.018,.018],[-.16,-.045],[-.12,-.07],-1);b([-.016,.016],[.055,.105],[-.05,.10],-2);b([-.032,.032],[.0,.012],[.0,.20],'g2');PROP.rifle=m.cast();
 m=mold();m.box(0,[-.5,.5],[0,1],[-.5,.5],0,2.2);
 for(const s of [1,-1]){const Z=s*.507;m.panel(0,[[-.40,.12,Z],[.40,.12,Z],[.40,.80,Z],[-.40,.80,Z]],1,{line:1.6});for(const x of [-.33,.33])m.panel(0,[[x-.05,.02,Z*1.012],[x+.05,.02,Z*1.012],[x+.05,.99,Z*1.012],[x-.05,.99,Z*1.012]],-1,{bias:.012});
  m.panel(0,[[-.07,.36,Z*1.01],[.07,.36,Z*1.01],[0,.52,Z*1.01]],'g2',{bias:.014,line:0});
  const X=s*.507;m.panel(0,[[X,.12,-.40],[X,.12,.40],[X,.80,.40],[X,.80,-.40]],1,{line:1.6})}
 PROP.crate=m.cast();
 m=mold();m.box(0,[-.5,.5],[0,1],[-.5,.5],1,2.4);for(let i=0;i<13;i++)for(const s of [1,-1]){const x=-.46+i*.0767;m.panel(0,[[x-.018,.05,s*.505],[x+.018,.05,s*.505],[x+.018,.95,s*.505],[x-.018,.95,s*.505]],0,{line:1,bias:.004})}PROP.container=m.cast();
 m=mold();m.box(0,[-.5,.5],[-.5,.5],[-.5,.5],1,1.8);PROP.block=m.cast();
 m=mold();m.box(0,[-.5,.5],[.86,1],[-.5,.5],1,2);m.box(0,[-.5,.5],[0,.14],[-.5,.5],1,2);m.box(0,[-.5,.5],[.14,.86],[-.12,.12],0,1.4);for(let i=0;i<9;i++)m.box(0,[-.48+i*.12-.006,-.48+i*.12+.006],[.14,.86],[-.42,.42],-1,1);PROP.girder=m.cast()
}
const CAST=[];
// ---- Skeleton. Matrices are three rows of four.
const RX=a=>{const c=cos(a*D),s=sin(a*D);return [1,0,0,0,0,c,-s,0,0,s,c,0]},RY=a=>{const c=cos(a*D),s=sin(a*D);return [c,0,s,0,0,1,0,0,-s,0,c,0]},RZ=a=>{const c=cos(a*D),s=sin(a*D);return [c,-s,0,0,s,c,0,0,0,0,1,0]},MV=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],SC=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0];
function mm(...list){return list.reduce((a,b)=>{const o=new Array(12);for(let r=0;r<12;r+=4)for(let c=0;c<4;c++)o[r+c]=a[r]*b[c]+a[r+1]*b[4+c]+a[r+2]*b[8+c]+(c===3?a[r+3]:0);return o})}
const at=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const POSE=['lean','twist','side','turn','nod','la','lb','ra','rb','lo','ro','lt','lk','rt','rk','ls','rs','grip'];
function between(O,E,hinge){const b=norm(sub(O,E)),x=norm(sub(hinge,mul(b,dot(hinge,b)))),z=cross(x,b);return [x[0],b[0],z[0],O[0],x[1],b[1],z[1],O[1],x[2],b[2],z[2],O[2]]}
function rig(a){
 const p=a.p,B=[],root=mm(MV(...a.pos),RY(a.yaw),RX(a.tum),RZ(a.roll),SC(a.size||1)),limb=(m,splay,ang)=>mm(RZ(m*splay),RX(-ang));
 const T=mm(root,RY(p.twist),RZ(p.side),RX(p.lean));B[0]=root;B[1]=T;
 B[2]=mm(root,MV(...at(mm(RY(p.twist),RZ(p.side),RX(p.lean)),[0,.862,.015])),RY(p.twist*.4+p.turn),RZ(p.side*.4),RX(p.nod));
 const tips={};
 let gun=null;
 if(a.prop===2){const g=a.aim;gun=mm(root,RY(p.twist*.6),MV(mix(.03,.10,g),mix(.27,.555,g)+p.lean*.001,mix(.33,.40,g)),RY(mix(-52,0,g)+p.turn*g),RX(mix(26,p.nod*.4,g)))}
 for(const m of [-1,1]){
  const i=m<0?0:1,[t,k,s]=i?[p.rt,p.rk,p.rs]:[p.lt,p.lk,p.ls],[u,f,o]=i?[p.ra,p.rb,p.ro]:[p.la,p.lb,p.lo];
  const hip=mm(root,MV(m*.111,-.025,0)),thigh=mm(hip,limb(m,s,t));B[3+i]=thigh;
  const knee=at(mm(MV(m*.111,-.025,0),limb(m,s,t)),[0,-.447,0]),shinR=limb(m,s,k),shin=mm(root,MV(...knee),shinR);B[5+i]=shin;
  const ankle=at(mm(MV(...knee),shinR),[0,-.45,0]),point=k*smooth(abs(k),42,80);B[7+i]=mm(root,MV(...ankle),RZ(m*s*smooth(abs(s),25,60)),RX(-point),RY(.13*m/D));
  tips[i?'footR':'footL']=at(B[7+i],[0,-.05,.12]);tips[i?'kneeR':'kneeL']=at(shin,[0,0,.05]);
  const sh=at(mm(RY(p.twist),RZ(p.side),RX(p.lean)),[m*.266,.585,0]);
  let up=mm(root,MV(...sh),RY(p.twist),limb(m,o,u)),fo,hd;
  const el=at(mm(MV(...sh),RY(p.twist),limb(m,o,u)),[0,-.30,0]),fr=mm(RY(p.twist),limb(m,o*.5,f));
  fo=mm(root,MV(...el),fr);hd=mm(root,MV(...at(mm(MV(...el),fr),[0,-.354,0])),fr);
  if(gun){ // Both gloves are solved onto the weapon.
   const S=at(root,sh),goal=at(gun,i?[0,-.075,-.09]:[0,-.03,.25]),n0=sub(goal,S),d=min(.652,max(.10,sqrt(dot(n0,n0)))),n=norm(n0),c=(.09-.1253+d*d)/(2*d);
   const pole=sub(at(root,[m*.6,-.9,-.35]),at(root,[0,0,0])),sd=norm(sub(pole,mul(n,dot(pole,n)))),E=add(S,add(mul(n,c),mul(sd,sqrt(max(0,.09-c*c))))),G=add(S,mul(n,d)),h=cross(sub(E,S),sub(G,E)),hinge=dot(h,h)>1e-6?h:cross(pole,n);
   up=between(S,E,hinge);fo=between(E,G,hinge);hd=between(G,add(G,sub(G,E)),hinge)
  }
  B[9+i]=up;B[11+i]=fo;B[13+i]=hd;B[15+i]=mm(root,MV(...sh),RY(p.twist),RZ(p.side),RX(p.lean),RZ(-.18*m/D));
  tips[i?'handR':'handL']=at(hd,[0,0,0]);tips[i?'elbowR':'elbowL']=at(fo,[0,0,0])
 }
 B[17]=gun||mm(B[14],RX(-p.grip));
 tips.eye=at(B[2],[0,-.013,.165]);tips.head=at(B[2],[0,0,0]);tips.chest=at(T,[0,.52,.20]);tips.pelvis=at(root,[0,0,0]);tips.muzzle=at(B[17],[0,.008,.64]);tips.baton=at(B[17],[0,-.60,0]);tips.grip=at(B[17],[0,-.12,0]);
 return {B,tips}
}
const upload=new Float32Array(216);
// Set once per view: how the light falls and whether this is an impact frame.
let light={};
function dress(o){light={warm:[.92,.455,.15,.20],cool:[.53,.79,.92],fog:[.02,.05,.08,.0],dim:1,mono:null,...o}}
function stamp(mesh,B,suit,{glow=1,mid=null,line=2.4}={}){
 flush();const {p,u}=inkShader;gl.useProgram(p);aimSet(u);
 for(let i=0;i<B.length;i++)upload.set(B[i],i*12);gl.uniform4fv(u.uB,upload,0,B.length*12);
 gl.uniform3fv(u.uPal,SUIT[suit]);gl.uniform1f(u.uGlow,glow);gl.uniform1f(u.uDim,light.dim);gl.uniform4fv(u.uWarm,light.warm);gl.uniform3fv(u.uCool,light.cool);gl.uniform4fv(u.uFog,light.fog);
 const T=light.mono;gl.uniform1f(u.uMono,T?1:0);if(T){gl.uniform3fv(u.uLit,T.lit);gl.uniform3fv(u.uMid,mid||T.mids[suit])}
 gl.bindVertexArray(mesh.vao);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);
 if(line){gl.cullFace(gl.FRONT);gl.uniform1f(u.uHull,line*RH/H*(RH<H?1.15:1));gl.drawArrays(gl.TRIANGLES,0,mesh.hull)}
 gl.cullFace(gl.BACK);gl.uniform1f(u.uHull,0);gl.drawArrays(gl.TRIANGLES,0,mesh.all)
}
function actor(a,r=rig(a)){
 stamp(CAST[a.kind],r.B,a.kind,{glow:a.glow});
 if(a.prop===1)stamp(PROP.baton,r.B,a.kind?a.kind:1,{glow:1,line:1.6});else if(a.prop===2)stamp(PROP.rifle,r.B,7,{glow:.9,line:1.6});
 return r
}
// The cape arrives as an 11 by 14 sheet, already simulated in cape.blood.
const COLS=11,ROWS=14;
function cape(P){
 const S=2,wide=(COLS-1)*S+1,grid=[],cr=(a,b,c,d,t)=>{const o=[0,0,0];for(let i=0;i<3;i++)o[i]=.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);return o};
 for(let r=0;r<ROWS;r++){const row=[],q=c=>P[r*COLS+min(COLS-1,max(0,c))];for(let i=0;i<wide;i++){const c=floor(i/S),t=(i%S)/S;row.push(t?cr(q(c-1),q(c),q(c+1),q(c+2),t):q(c))}grid.push(row)}
 const V=grid.map(r=>r.map(project)),T=light.mono;mode(true,true);
 for(let r=1;r<ROWS;r++)for(let i=1;i<wide;i++){
  const a=grid[r-1][i-1],b=grid[r-1][i],c=grid[r][i],d=grid[r][i-1],va=V[r-1][i-1],vb=V[r-1][i],vc=V[r][i],vd=V[r][i-1];
  if(va[3]<.1||vb[3]<.1||vc[3]<.1||vd[3]<.1)continue;
  let n=norm(cross(sub(c,a),sub(d,b)));const back=dot(n,cam.F)>0;if(back)n=mul(n,-1);
  const u=dot(n,cam.R),v=-dot(n,cam.U),f=-dot(n,cam.F),e=-u*.58-v*.78+f*.10,fold=.5+.5*sin(i*1.9+r*.10),k=clamp(.30+.62*e+.22*fold),rim=pow(1-max(0,f),3)*.30;
  const col=T?(k>.80?T.lit:[.014,.024,.045]):[(.016+.072*k)*light.dim+rim*light.cool[0]+(u>.55?light.warm[0]*light.warm[3]*.22:0),(.034+.125*k)*light.dim+rim*light.cool[1]*.8+(u>.55?light.warm[1]*light.warm[3]*.22:0),(.068+.185*k)*light.dim+rim*light.cool[2]*.8];
  const q=dye(col);vert(va,0,0,q,0);vert(vb,0,0,q,0);vert(vc,0,0,q,0);vert(va,0,0,q,0);vert(vc,0,0,q,0);vert(vd,0,0,q,0)
 }
 const edge=(get,n,c,w)=>{for(let i=1;i<n;i++)beam(get(i-1),get(i),w,c,1,1.3,0,false)};
 edge(i=>grid[i][0],ROWS,T?T.lit:'#8fc7dc',.012);edge(i=>grid[i][wide-1],ROWS,T?T.lit:'#8fc7dc',.012);edge(i=>grid[ROWS-1][i],wide,'#0a121c',.018);
 flush()
}
