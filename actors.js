// Articulated suits. Coordinates in metres, +Y up, +Z toward the lens.
// Faces are projected anew for every pose. Side plates rotate with their joints.
const $=id=>document.getElementById(id),canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
const g=canvas.getContext('2d',{alpha:false});
const W=1920,H=1080,D=Math.PI/180,{sin,cos,PI,pow,max,min,abs,sqrt,hypot}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t, smooth=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
function path(P,close=true){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let j=1;j<P.length;j++)g.lineTo(P[j][0],P[j][1]);if(close)g.closePath()}
function poly(P,c,l,w=1){path(P);g.fillStyle=c;g.fill();if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke()}}
function line(P,c,w=1){path(P,false);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
// Offset an outline by r pixels. Filled plates batch on the GPU, strokes do not,
// so ink lines and seam cover are drawn as slightly larger fills underneath.
function inflate(P,r){
 const n=P.length,out=[];let area=0;
 for(let i=0,j=n-1;i<n;j=i++)area+=P[j][0]*P[i][1]-P[i][0]*P[j][1];
 const s=area<0?-r:r;
 for(let i=0;i<n;i++){
   const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];
   let ux=b[1]-a[1],uy=a[0]-b[0],vx=c[1]-b[1],vy=b[0]-c[0],u=sqrt(ux*ux+uy*uy)||1,v=sqrt(vx*vx+vy*vy)||1;
   ux/=u;uy/=u;vx/=v;vy/=v;
   const k=s/max(.42,1+ux*vx+uy*vy);
   out.push([b[0]+(ux+vx)*k,b[1]+(uy+vy)*k])
 }
 out.area=abs(area)*.5;return out
}
function fillPath(P,c){path(P);g.fillStyle=c;g.fill()}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()}
function grad(x,y,a,b,...colors){let f=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f}
function glow(x,y,r,c,a=1,squash=1){
 if(!(r>0))return;g.save();g.translate(x,y);g.scale(1,squash);g.globalCompositeOperation='lighter';g.globalAlpha*=clamp(a);
 let f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,c);f.addColorStop(.27,c+'66');f.addColorStop(1,c+'00');box(-r,-r,2*r,2*r,f);g.restore()
}
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]], mul=(p,n)=>[p[0]*n,p[1]*n,p[2]*n],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],lerp3=(p,q,n)=>add(p,mul(sub(q,p),n)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=p=>mul(p,1/(sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])||1));
const ry=(p,a)=>[cos(a)*p[0]+sin(a)*p[2],p[1],-sin(a)*p[0]+cos(a)*p[2]],rx=(p,a)=>[p[0],cos(a)*p[1]-sin(a)*p[2],sin(a)*p[1]+cos(a)*p[2]],rz=(p,a)=>[cos(a)*p[0]-sin(a)*p[1],sin(a)*p[0]+cos(a)*p[1],p[2]];
function rgb(r,g,b){return 'rgb('+min(255,max(0,~~r))+','+min(255,max(0,~~g))+','+min(255,max(0,~~b))+')'}
const palettes=[
 [[45,67,86],[81,114,136],[133,165,182],'#74f7ff','#04bdff'],
 [[75,32,29],[160,48,30],[218,101,45],'#fff2b6','#ff5100'],
 [[53,65,51],[103,111,66],[171,151,75],'#fff4a2','#ffa612'],
 [[37,45,66],[65,73,98],[140,122,100],'#ffd385','#ff4610'],
 [[52,48,41],[156,94,42],[195,151,71],'#d3e0dc','#ff9922']
];
let indoor=false,heroEye=[960,540];
// A held prop sits between part 'body' and part 'hands' (forearms and gloves).
// bust skips legs that the set hides.
// reach steers the hands to stage points [left,right], each {x,y,z?,w?}.
function actor(a,kind=0,cloth=null,part='all'){
 let {x,y,size:S,yaw=0,pitch=0,roll=0,light=1,reach=[],bust=false,persp=0,dim=1}=a;
 // The visible area in local coordinates. Actors also stand inside groups.
 const M=g.getTransform(),I=M.inverse(),wide=canvas.width,tall=canvas.height,px=[I.e,I.e+I.a*wide,I.e+I.c*tall,I.e+I.a*wide+I.c*tall],py=[I.f,I.f+I.b*wide,I.f+I.d*tall,I.f+I.b*wide+I.d*tall];
 const X0=min(...px),X1=max(...px),Y0=min(...py),Y1=max(...py);
 const all=part!=='hands',arms=part!=='body',none={eye:[x,y],hand:[[x,y],[x,y]],feet:[],knees:[],elbows:[[x,y],[x,y]],head:[x,y]};
 if(!S||x<X0-S*2.4||x>X1+S*2.4||y<Y0-S*2||y>Y1+2*S)return none;
 const p=Object.assign({lean:1,turn:0,nod:0,la:-10,lb:12,ra:-8,rb:8,lt:6,lk:-5,rt:0,rk:-10,spread:.07,flare:.05},a.pose);
 const hero=kind===0,worker=kind===4,LOD=S*hypot(M.a,M.b)*W/canvas.width,detail=LOD>(kind?300:200),near=LOD>900,fingers=LOD>420,suit=palettes[kind],ink='#040a12';
 const faces=[],A=yaw*D,B=pitch*D,C=roll*D,ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B),cc=cos(C),sc=sin(C);
 const view=([i,j,k])=>{const h=i*ca+k*sa,z=k*ca-i*sa,v=j*cb-z*sb;return [h*cc+v*sc,h*sc-v*cc,z*cb+j*sb]};
 // persp is a lens distance. Parts near the camera swell, far parts shrink.
 const swell=persp?z=>1/(1-min(.80,max(-1.5,z*persp))):()=>1;
 const project=q=>{const v=view(q),k=S*swell(v[2]);return [x+k*v[0],y+k*v[1],v[2],v[0],v[1]]};
 // The view is a rotation with a flipped Y axis, so its transpose undoes it.
 const axes=[view([1,0,0]),view([0,1,0]),view([0,0,1])];
 const unproject=(sx,sy,z)=>{const k=S*swell(z);return axes.map(e=>e[0]*(sx-x)/k+e[1]*(sy-y)/k+e[2]*z)};
 const torso=pt=>rx(pt,p.lean*D);
 const headO=torso([0,.862,.015]),head=q=>add(headO,ry(rx(q,D*(p.nod+p.lean)),p.turn*D));
 const color=(n,k,flat)=>{
   let [u,v,w]=n;
   let rgb0=k===-2?[11,18,26]:k===-1?[23,35,47]:suit[k];
   // Faceted diffuse steps, an icy backlight, and an orange practical.
   let d=-u*.58-v*.78+w*.08;
   // An impact frame is three flat inks: black, the suit, and paper white.
   if(mono)return d>.50?mono.lit:d>.12&&k>=0?mono.mid[kind]:'#04070d';
   let lit=.30+(d>-.16?.18:0)+(d>.22?.22:0)+(d>.62?.32:0)+d*.15;
   let spec=pow(max(0,-.51*u-.67*v+.54*w),18)*.5;
   let rim=pow(1-max(0,w),3)*(.37+.42*max(0,-v)+.26*max(0,-u))*(flat?.3:1);
   let hot=pow(max(0,u*.89-v*.37+w*.18),8)*(indoor?.98:.13);
   let cool=spec+rim;
   if(k<0){cool*=.53;hot*=.48}
   lit*=dim;
   return alarm?rgb(rgb0[0]*lit+cool*135+hot*255,rgb0[1]*lit+cool*201+hot*62,rgb0[2]*lit+cool*235+hot*44)
     :rgb(rgb0[0]*lit+cool*135+hot*234,rgb0[1]*lit+cool*201+hot*116,rgb0[2]*lit+cool*235+hot*38)
 };
 // P holds projected points: screen x, y, depth, then view x, y for the normal.
 function face(P,k,edge='',bias=0,emission=0,width=.002,flat=false){
   let d=0,c=k;
   for(const t of P)d+=t[2];
   if(typeof k==='number'){
     const [a,b,e]=P,ax=b[3]-a[3],ay=b[4]-a[4],az=b[2]-a[2],bx=e[3]-a[3],by=e[4]-a[4],bz=e[2]-a[2];
     let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=sqrt(nx*nx+ny*ny+nz*nz)||1;
     if(nz<0)l=-l;
     c=color([nx/l,ny/l,nz/l],k,flat)
   }
   faces.push({P,d:d/P.length+bias,c,edge,width,emission})
 }
 // Plates on the far side of their limb are hidden, and must not glow through.
 function panel(T,P,k,edge=ink,b=.006,em=0,w=.002){
   let u=0,v=0;for(const q of P){u+=q[0];v+=q[2]}
   const o=view(T([0,0,0])),c=view(T([u/P.length,0,v/P.length])),out=(c[2]-o[2])*P.length/(hypot(u,v)||1);
   if(out<-.18)return;
   face(P.map(q=>project(T(q))),k,edge,b,out>.05?em:0,w,true)
 }
 // Horizontal rings around a local Y axis. Slightly bevel every plate lip.
 const nseg=detail?12:8;
 function shell(T,rings,k,N=nseg,lip=0){
   // Tight framing leaves most of a body outside the picture. Skip it early.
   const lo=rings[0],hi=rings[rings.length-1],p=project(T([0,lo[0],0])),q=project(T([0,hi[0],0])),R=S*.42*max(1,swell(max(p[2],q[2])));
   if(max(p[0],q[0])+R<X0||min(p[0],q[0])-R>X1||max(p[1],q[1])+R<Y0||min(p[1],q[1])-R>Y1)return;
   let prev;
   const up=view(T([0,1,0]))[2]-view(T([0,0,0]))[2];
   for(let j=0;j<rings.length;j++){
     const [h,rx,rz,cz=0,dx=0]=rings[j],r=[];
     for(let i=0;i<N;i++){
       const phi=(i+.5)*2*PI/N;
       r.push(project(T([dx+rx*sin(phi),h,cz+rz*cos(phi)])))
     }
     if(!j&&up<0)face(r,Array.isArray(k)?k[0]:k,ink,-.002);
     if(prev)for(let i=0;i<N;i++){
       const l=(i+1)%N,a=prev[i],b=prev[l],e=r[i];
       if((b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0])>0.0001)continue;
       face([a,b,r[l],e],Array.isArray(k)?k[j-1]:k, lip&&j===1?'#0a1420':'',0,0,.0011)
     }
     prev=r;
   }
   if(up>0)face(prev,Array.isArray(k)?k[k.length-1]:k,ink,0)
 }
 const fixed=O=>q=>add(O,q);
 const suitJoint=(O,r,k=-2)=>shell(fixed(O),[[-r*.88,r*.56,r*.56],[0,r,r],[r*.88,r*.58,r*.58]],k,8);
 function axle(O,E){
   let b=norm(sub(O,E)),h=norm(cross([1,0,0],b)),r=cross(b,h);
   return ([u,v,w])=>add(lerp3(O,E,-v),add(mul(r,u),mul(h,w)));
 }
 // Two-bone solve. At zero weight it returns the authored pose unchanged.
 function bend(sh,elbow,end,goal,m){
   const w=clamp(goal.w??1),l1=hypot(...sub(elbow,sh)),l2=hypot(...sub(end,elbow));
   if(w<=0)return [elbow,end];
   const to=lerp3(end,unproject(goal.x,goal.y,goal.z??view(end)[2]),w);
   const n=norm(sub(to,sh)),d=min((l1+l2)*.998,max(abs(l1-l2)+.04,hypot(...sub(to,sh))));
   const pole=add(mul(norm(sub(elbow,sh)),1-w),mul([m*.45,-.85,-.3],w)),side=norm(sub(pole,mul(n,pole[0]*n[0]+pole[1]*n[1]+pole[2]*n[2])));
   const c=(l1*l1-l2*l2+d*d)/(2*d);
   return [add(sh,add(mul(n,c),mul(side,sqrt(max(0,l1*l1-c*c))))),add(sh,mul(n,d))]
 }
 function segment(O,E,r,shin,arm=false){
   const T=axle(O,E);
   shell(T,[[-1,.67*r,.64*r],[-.10,.73*r,.69*r],[0,.59*r,.59*r]],-2,8);
   if(!detail){
     shell(T,[[-.91,.68*r,.78*r],[-.27,r,r],[-.08,.87*r,.82*r]],shin?1:0,7);return
   }
   shell(T,[[-.89,.74*r,.75*r],[-.81,.80*r,.80*r],[-.40,1.04*r,1.05*r],[-.19,1.06*r,1.10*r],[-.12,.86*r,.93*r]],[2,0,1,2],8);
   for(const m of [-1,1]){
     const q=P=>P.map(([u,v,w])=>[u*m*r,-v,w*r]);
     panel(T,q([[0,.15,1.05],[.62,.21,.98],[.65,.42,.9],[.32,.80,.78],[0,.86,.83]]),shin?1:0,ink,.008);
     panel(T,q([[.73,.23,.81],[1.13,.31,.23],[.86,.68,.12],[.57,.77,.64]]),0,ink,.004);
     if(shin&&hero)panel(T,q([[.72,.27,.86],[.83,.31,.75],[.46,.71,.72]]),suit[3],'',.011,.07);
   }
   if(near||arm)shell(T,[[-.95,.78*r,.79*r],[-.88,.86*r,.82*r]],-1,8);
 }
 let hand=[],feet=[],knees=[],elbows=[];
 for(let m of [-1,1]){
   let i=m<0?0:1;
   let hip=[m*.111,-.025,0];
   let step=(q,angle,l,dx=0)=>add(q,[m*dx,-cos(D*angle)*l,sin(D*angle)*l]);
   let knee=step(hip,i?p.rt:p.lt,.447,p.spread*.55),ankle=step(knee,i?p.rk:p.lk,.45,p.spread*.45);
   knees.push(project(knee));feet.push(project(ankle));
   if(all&&!bust){
   segment(hip,knee,.116,false);suitJoint(knee,.087,0);segment(knee,ankle,.091,true);
   const K=fixed(knee);
   shell(K,[[-.107,.052,.035,.047],[-.014,.09,.055,.064],[.074,.073,.048,.051]],1,7);
   const foot=([u,v,w])=>add(ankle,ry([u,v,w],.13*m));
   shell(foot,[[-.082,.093,.166,.06],[-.055,.094,.172,.06],[-.006,.085,.162,.06],[.082,.067,.086,-.005]],[-2,0,1],8);
   }
   const sh=torso([m*.266,.585,0]);
   let elbow=step(sh,i?p.ra:p.la,.30,p.flare),end=step(elbow,i?p.rb:p.lb,.354,.013);
   if(reach[i])[elbow,end]=bend(sh,elbow,end,reach[i],m);
   const wrist=lerp3(elbow,end,.782);
   elbows.push(project(elbow));hand.push(project(end));
   if(all){segment(sh,elbow,.086,false,true);suitJoint(elbow,.073,-1)}
   if(arms){segment(elbow,wrist,.088,true,true);suitJoint(end,.082,-1)}
   if(arms&&detail){
     const b=norm(sub(elbow,end)),h=norm(cross([1,0,0],b)),r=cross(b,h);
     const palm=([u,v,w])=>add(end,add(mul(r,u),add(mul(b,v),mul(h,w))));
     if(!fingers)shell(palm,[[-.066,.049,.050,.030],[.050,.057,.054,.033],[.064,.047,.046,.033]],0,6);
     else for(let j=0;j<4;j++){
       const fn=q=>palm(add(q,[.017*m,.046-j*.033,.033]));
       shell(fn,[[-.016,.053,.044],[.011,.057,.048],[.016,.049,.044]],j%2?-1:0,6)
     }
     suitJoint(palm([-.048*m,.023,.055]),.037,0);
   }
   if(!all)continue;
   let pad=([u,v,w])=>add(sh,rz([u,v,w],-.18*m));
   shell(pad,[[-.113,.115,.113],[-.082,.14,.147],[.046,.134,.153],[.114,.092,.102],[.129,.053,.057]],[-1,0,1,2],10);
   if(detail) {
     let P=ps=>ps.map(([u,v,w])=>[u*m,v,w]);
     panel(pad,P([[.114,-.043,.078],[.153,-.034,.048],[.148,.055,.042],[.082,.113,.057],[.064,.09,.105]]),1);
     panel(pad,P([[-.07,.067,.123],[.045,.098,.118],[.14,.043,.080],[.111,.016,.103],[-.065,.026,.15]]),2,ink,.01);
     panel(pad,P([[.014,-.003,.158],[.10,-.029,.128],[.083,-.044,.13],[.017,-.023,.158]]),hero?suit[3]:suit[4],'',.016,.12);
   }
 }
 const front=view(sub(head([0,0,1]),headO))[2];
 if(all){
 // Pelvis, belt and overlapping abdominal plates.
 shell(q=>q,[[-.143,.118,.08],[-.07,.196,.129],[.091,.182,.119]],0);
 shell(q=>q,[[.02,.209,.144],[.098,.20,.14]],-2);
 for(let j=0;j<8;j++){
   let T=q=>ry(add(q,[0,.062,.138]),PI*j/4);
   if(j%4)continue;
   shell(T,[[-.037,.065,.025],[.035,.065,.025]],1,6)
 }
 shell(torso,[[.066,.156,.107],[.35,.186,.134],[.5,.241,.142],[.653,.218,.14],[.72,.105,.10]],-2);
 if(detail)for(let j=0;j<4;j++){
    let h=.091+j*.068,r=.157+j*.012;
    shell(torso,[[h,r,.122],[h+.052,r+.01,.143],[h+.065,r+.004,.14]],[0,1],10,1);
    for(let m of [-1,1])panel(torso,[[.004*m,h-.01,.137],[m*.128,h+.014,.10],[m*.141,h+.055,.105],[m*.02,h+.046,.154]],j%2?-1:0,ink,.009)
 }
 shell(torso,[[.339,.192,.145],[.484,.263,.18],[.596,.266,.171],[.658,.227,.144],[.719,.102,.103]],[0,1,0,0],12);
 for(let m of [-1,1]){
    const P=pts=>pts.map(([u,v,w])=>[u*m,v,w]);
    panel(torso,P([[.006,.559,.191],[.139,.625,.165],[.239,.574,.103],[.207,.434,.119],[.036,.385,.163]]),0,ink,.018);
    panel(torso,P([[.017,.579,.191],[.128,.664,.128],[.242,.617,.099],[.237,.585,.133],[.122,.596,.177],[.019,.528,.212]]),2,ink,.02);
    panel(torso,P([[.024,.416,.18],[.189,.467,.152],[.223,.52,.128],[.184,.436,.143],[.028,.384,.176]]),1,ink,.022);
    if(hero){
      panel(torso,P([[0,.539,.224],[.066,.59,.199],[.101,.584,.197],[.006,.496,.224]]),suit[3],'',.039,.33);
      panel(torso,P([[0,.496,.218],[.041,.524,.216],[0,.439,.213]]),suit[4],'',.04,.26)
    }else if(!worker){
      for(let j=0;j<3;j++)panel(torso,P([[.024,.425+j*.044,.205],[.167,.45+j*.044,.156],[.153,.479+j*.044,.156],[.02,.457+j*.044,.205]]),-1,ink,.041)
    }
 }
 shell(torso,[[.636,.168,.155],[.69,.149,.15],[.769,.124,.129]],[0,-2],12);
 if(detail)for(let j=0;j<3;j++)shell(torso,[[.68+j*.03,.124,.127],[.69+j*.03,.124,.125]],1,10);

 // Helmet and the inset visor. The raised cheeks leave a thin V of glass.
 const Hm=(ps,k,edge=ink,b=.01,em=0,w=.0013)=>panel(head,ps,k,edge,b,em,w);
 shell(head,[[-.15,.065,.077,.031],[-.107,.10,.113,.015],[-.042,.119,.133,.007],[.046,.123,.143],[.109,.101,.122,-.007],[.149,.056,.073,-.013],[.156,.019,.033,-.008]],[-1,0,-2,1,1,2],near?16:12);
 if(worker){
    shell(head,[[.021,.159,.188,.014],[.045,.153,.18,.013],[.064,.139,.151],[.135,.116,.124],[.166,.063,.083]],[0,2,1,1],12);
 }
 for(let m of [-1,1]){
    const P=pts=>pts.map(([u,v,w])=>[u*m,v,w]);
    const mask=(pts,k,edge=ink,b=.01,em=0,w=.0013)=>Hm(P(pts),k,edge,b,em,w);
    if(front>-.06 || m*view(sub(head([1,0,0]),headO))[2]>.42){
      mask([[0,.053,.145],[.073,.069,.124],[.116,.033,.068],[.103,-.035,.097],[.014,-.061,.144],[0,-.03,.157]],'#030b14',ink,.012);
      if(hero){
        mask([[0,.151,.047],[.047,.145,.055],[.086,.109,.087],[.076,.066,.13],[.013,.042,.157],[0,.062,.156]],1,ink,.008);
        mask([[0,.156,.030],[.016,.150,.058],[.015,.108,.118],[0,.102,.124]],2,'#182c3b',.016);
        mask([[.007,.036,.165],[.068,.094,.118],[.113,.05,.091],[.078,.036,.143],[.008,.009,.17]],0,ink,.025);
        mask([[.008,.023,.169],[.077,.053,.143],[.11,.048,.089],[.073,.038,.148],[.009,.011,.172]],2,'',.033);
        mask([[.001,-.044,.171],[.029,-.070,.165],[.093,-.035,.117],[.119,-.014,.063],[.090,-.096,.093],[.048,-.143,.132],[.006,-.14,.132]],0,ink,.021);
        mask([[.022,-.076,.167],[.107,-.029,.107],[.073,-.091,.129],[.032,-.109,.152]],1,ink,.03);
        mask([[.025,-.107,.153],[.068,-.088,.133],[.039,-.137,.132],[.01,-.147,.125]],-1,ink,.035);
        mask([[0,.008,.174],[.019,-.019,.165],[.029,-.071,.172],[.013,-.131,.146],[0,-.142,.137]],1,ink,.042);
        mask([[.005,-.018,.18],[.008,-.044,.181],[.006,-.114,.161]],2,'',.05);
        mask([[.023,-.034,.166],[.091,.010,.122],[.077,-.017,.147],[.03,-.044,.162]],light>.4?'#e1ffff':'#397a9b','',.049,light);
        mask([[.023,-.033,.166],[.086,.006,.126],[.065,-.019,.152],[.026,-.037,.17]],suit[3],'',.05,light*.57);
        if(near)for(let j=0;j<3;j++){
          let y0=-.078-j*.011;
          mask([[.044,y0,.151],[.071-j*.005,y0+.014,.139],[.07-j*.005,y0+.009,.14],[.044,y0-.005,.153]],'#061222','',.044)
        }
      } else {
        if(!worker)mask([[0,.117,.088],[.077,.12,.082],[.134,.074,.073],[.116,.024,.105],[.009,.031,.169]],kind===3?-1:1,ink,.014);
        mask([[0,.003,.174],[.11,.019,.114],[.094,-.007,.134],[0,-.021,.178]],suit[3],'',.042,.85);
        mask([[0,-.028,.17],[.087,-.043,.116],[.060,-.123,.115],[.014,-.139,.118]],-1,ink,.021);
        for(let j=0;j<3;j++)mask([[.009,-.046-j*.018,.168],[.054,-.053-j*.018,.15],[.055,-.062-j*.018,.147],[.008,-.055-j*.018,.165]],0,'',.04);
        if(kind===1||kind===3)mask([[.082,-.031,.144],[.12,-.022,.089],[.116,-.114,.061],[.068,-.114,.114]],1,ink,.028)
      }
    }
    if(m*view(sub(head([1,0,0]),headO))[2]>-.03){
      mask([[.105,.067,.085],[.123,.074,.016],[.109,.032,-.084],[.119,-.064,-.052],[.121,-.079,.038],[.092,-.053,.122]],0,ink,.006);
      for(let j=0;j<4;j++){
        const r=[.066,.057,.046,.027][j];
        mask(Array.from({length:10},(_,i)=>[.13+j*.002,sin(PI*i/5)*r-.009,cos(PI*i/5)*r-.006]),[1,-2,0,-1][j],ink,.008+j*.003);
      }
      mask([[.14,.025,.004],[.14,.017,.015],[.14,-.036,-.02],[.14,-.017,-.023]],suit[3],'',.024,.20*light);
    }
    if(front<.16){
      mask([[.004,.106,-.109],[.076,.07,-.107],[.119,.004,-.065],[.093,-.059,-.093],[.035,-.087,-.116],[.004,-.076,-.127]],0,ink,.013);
      // A plain spine and two neck louvres. Nothing here may read as a face.
      mask([[0,.118,-.098],[.017,.108,-.104],[.013,-.05,-.143],[0,-.062,-.143]],1,ink,.018);
      for(let j=0;j<2;j++)mask([[.024,-.058-j*.022,-.128],[.078,-.046-j*.022,-.104],[.074,-.055-j*.022,-.104],[.024,-.068-j*.022,-.128]],-1,ink,.02);
    }
 }
 if(kind===3){
   for(let m of [-1,1]){
     face([[0,.213,0],[m*.137,.093,.063],[m*.173,-.169,.105],[m*.188,-.211,-.143],[0,.12,-.197]].map(q=>project(head(q))),0,ink,-.05);
     panel(head,[[0,.213,0],[0,.071,.208],[m*.132,.033,.132],[m*.137,.093,.063]],1,ink,.029)
   }
 }
 }
 // Cloth grid with independent left and right folds, bright piping and an asymmetric hem.
 // Strips join the armour depth sort, so the cape passes the shoulder without a pop.
 const fTime=a.t||0;
 function cape(){
   const base=torso([0,.685,-.096]),grid=[],bias=-.11*ca,COLS=22,cuts=[0,4,8,12,16];
   for(let j=0;j<=16;j++){
     const v=j/16,s=cloth[j],row=[];
     for(let i=0;i<=COLS;i++){
       const w=i/11-1,flap=sin(5.2*w+fTime*3-v*7),ripple=sin(w*13+sin(v*4+fTime*2)*1.2+v*2);
       let hem=v**5*(.05*flap+.09*abs(w)+.05*sin(i*2.37)),
           cx=s.x+w*(.237+v*.50)+v*.054*flap,
           cy=s.y+hem+.050*v*ripple+.037*(1-abs(w))+.11*v*abs(w)*sin(fTime*3+4*w-v*5),
           cz=s.z-.039-.14*(1-w*w)-(.033+.048*v)*ripple+.10*v*flap;
       if(j===0){cy=.024-.031*abs(w);cz=-.022-.014*ripple}
       // The upper mantle follows the hero's inclined back.
       cy+=.16*(1-cos(p.lean*D))*smooth(v,0,.45);
       cz-=.37*sin(p.lean*D)*smooth(v,0,.38);
       const q=project(add(base,[cx,cy,cz]));
       // Cloth that reaches the ground gathers there instead of sinking.
       if(a.floor&&q[1]>a.floor)q[1]=a.floor+.10*(q[1]-a.floor);
       row.push(q)
     }
     grid.push(row)
   }
   const tone=(i,v)=>{
     const l=.46+.40*sin(.95*i+v*2-sin(fTime*2.2-v*3))+.12*sin(2.7*i+v*3);
     return mono?(l>.80?mono.lit:'#04070d'):rgb((5+14*l)*dim,(11+25*l)*dim,(20+38*l)*dim)
   };
   for(let n=1;n<cuts.length;n++)for(let i=1;i<=COLS;i++){
     const A=cuts[n-1],B=cuts[n],quads=[];let d=0;
     for(let j=A;j<B;j++){
       const q=[grid[j][i-1],grid[j][i],grid[j+1][i],grid[j+1][i-1]];
       d+=q[0][2]+q[1][2]+q[2][2]+q[3][2];
       // Match the winding of every quad. A fold then covers itself with no hole.
       const turn=(q[2][0]-q[0][0])*(q[3][1]-q[1][1])-(q[2][1]-q[0][1])*(q[3][0]-q[1][0]);
       quads.push(turn<0?q.reverse():q)
     }
     const lines=[],run=c=>{const r=[];for(let j=A;j<=B;j++)r.push(grid[j][c]);return r};
     if(i===1)lines.push([run(0),'#84bfd6',max(1,S*.004)]);
     if(i===COLS)lines.push([run(COLS),'#395368',max(1,S*.004)]);
     if(i===2||i===COLS-1)lines.push([run(i),'#51728b',max(.7,S*.002)]);
     if(B===16&&i%4===1)lines.push([grid[16].slice(i-1,min(i+4,COLS+1)),'#395368',max(1,S*.004)]);
     const u=grid[A][i],l=grid[B][i];
     faces.push({quads,lines,d:d/(4*(B-A))+bias,c:grad(u[0],u[1],l[0]+.01,l[1],tone(i,A/16),tone(i,(A+B)/32),tone(i,B/16))})
   }
 }
 if(cloth&&all)cape();
 faces.sort((i,j)=>i.d-j.d);
 const shines=[];
 for(let face of faces){
   if(face.quads){
     g.beginPath();
     for(let q of face.quads){q=inflate(q,.7);g.moveTo(q[0][0],q[0][1]);for(let j=1;j<4;j++)g.lineTo(q[j][0],q[j][1]);g.closePath()}
     g.fillStyle=face.c;g.fill();
     for(const l of face.lines)line(...l);
     continue
   }
   const P=face.P;
   let xmin=1e9,xmax=-1e9,ymin=1e9,ymax=-1e9;
   for(const q of P){xmin=min(xmin,q[0]);xmax=max(xmax,q[0]);ymin=min(ymin,q[1]);ymax=max(ymax,q[1])}
   if(xmax<X0||xmin>X1||ymax<Y0||ymin>Y1)continue;
   const outer=inflate(P,face.edge?max(.55,S*face.width*.62):.45);
   if(outer.area<1.3)continue; // An edge-on plate would leave a bright splinter.
   if(face.edge){fillPath(outer,face.edge);fillPath(P,face.c)}else fillPath(outer,face.c);
   if(face.emission>0)shines.push([(xmin+xmax)*.5,(ymin+ymax)*.5,face.emission,max(5,(xmax-xmin)*1.18)])
 }
 for(let [xx,yy,k,r] of shines)glow(xx,yy,r,suit[4],k,.6);
 const eye=project(head([0,-.013,.159]));
 if(hero)heroEye=eye;
 if(all&&front>.28&&hero&&light>.48){
   glow(eye[0],eye[1],S*.22,'#00caff',.29*light,.50);
   glow(eye[0],eye[1],S*.44,'#1fbfff',.32*light,.02)
 }
 return {eye,hand,feet,knees,elbows,head:project(headO)};
}
