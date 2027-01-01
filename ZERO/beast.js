// The Dredger: a black shell, three jointed jaws, an ivory ram in its sleeve,
// two red tendons and the heart straight behind. Local +Z runs out of the throat.
const BEAST={};
function buildBeast(){
 const c=new Clay(),K='#1b1a26',K2='#2c2636',R0=58,DEEP=34;
 // Each jaw is a third of the dome: a base plate and a tip that folds inward.
 const dome=(t,p,o=0)=>{const a=t*PI/2,r=(R0+o)*cos(a),z=(DEEP+o*.8)*sin(a)+2;return [r*sin(p),r*cos(p),z]};
 for(let j=0;j<3;j++){
  const mid=j*2*PI/3,half=PI/3*.985,put=(t0,t1,bone,nt)=>{
   const np=28,G=[];for(let a=0;a<=nt;a++){const t=mix(t0,t1,a/nt),row=[];for(let b=0;b<=np;b++){const q=b/np*2-1,rib=1.6*pow(max(0,cos(q*PI*3)),2)+.32*sin(t*65+q*3)+((a===0||a===nt)?-.6:0);row.push([dome(t,mid+q*half,rib),dome(t,mid+q*half*.97,-5)])}G.push(row)}
   const tri=(p,q,r,col)=>{const n=norm(cross(sub(q,p),sub(r,p)));for(const v of [p,q,r])c.v(v,n,n,hex(col).map(x=>x*255),bone,bone,col==='#5a1f24'||col==='#7a2428'?0:9,0)};
   const quad4=(p,q,r,s,out,col)=>{const n=cross(sub(q,p),sub(s,p));if(dot(n,out)<0)[q,s]=[s,q];tri(p,q,r,col);tri(p,r,s,col)};
   for(let a=0;a<nt;a++)for(let b=0;b<np;b++){const A=G[a][b],B_=G[a][b+1],C_=G[a+1][b+1],D_=G[a+1][b],o=add(A[0],[0,0,14]);quad4(A[0],B_[0],C_[0],D_[0],o,b%9===0?K2:a===0||a===nt-1?'#362b3c':K);quad4(A[1],B_[1],C_[1],D_[1],mul(o,-1),'#5a1f24')}
   for(let b=0;b<np;b++)for(const a of [0,nt])quad4(G[a][b][0],G[a][b+1][0],G[a][b+1][1],G[a][b][1],sub(G[a][b][0],G[a?0:nt][b][0]),K2);
   for(let a=0;a<nt;a++)for(const b of [0,np])quad4(G[a][b][0],G[a+1][b][0],G[a+1][b][1],G[a][b][1],sub(G[a][b][0],G[a][b?0:np][0]),'#7a2428');
   // Jointed ivory hooks. Taper each tooth from a dark socket to a
   // polished point, curling it back into the throat of the Dredger.
   for(let a=0;a<nt;a++)for(const s of [-1,1]){
    const t=mix(t0,t1,(a+.50)/nt),p=dome(t,mid+s*half*.97,-2),e=dome(mix(t0,t1,(a+.7)/nt),mid+s*half*1.12,-7);
    const axis=norm(sub(e,p)),w=norm(cross(axis,[0,0,1])),v=cross(w,axis);
    const scale=(.74+.23*rand(j*20+a))*mix(1,.58,t);
    c.loft([[0,2.67,'#732d2b'],[.10,2.56,'#a05843'],[.17,2.21,'#c1ae92'],
     [.38,1.76,'#dccdb0'],[.68,.94,'#e6d8bc'],[1,.075,'#f9edd6']].map(([u,r,col])=>({
      c:add(lerp3(p,e,u),mul(v,1.4*sin(PI*u))),u:mul(w,r*scale),v:mul(v,r*.65*scale),col,mat:7,a:bone
     })),{N:9});
   }
  };
  put(.02,.50,1+j*2,7);put(.515,.985,2+j*2,7)
 }
 // The body behind, ribbed, with a carmine throat.
 c.loft([[2,58.5],[-4,61],[-14,62],[-16,58],[-30,60],[-32,56],[-50,55],[-52,50],[-74,45],[-76,40],[-104,30],[-106,26],[-140,15],[-176,4]].map(([z,r],i)=>({c:[0,0,z],u:[r,0,0],v:[0,r,0],col:i%2?K:K2,mat:9})),{N:34,caps:[0,1]});
 for(let i=0;i<9;i++){const a=i*2*PI/9+.3;for(const z of [-10,-40,-64]){const r=z===-10?60:z===-40?54:44,p=[sin(a)*r,cos(a)*r,z],e=add(mul(p,1.24),[0,0,-16]);c.loft([{c:p,u:[cos(a)*3.4,-sin(a)*3.4,0],v:[0,0,6]},{c:lerp3(p,e,.6),u:[cos(a)*1.8,-sin(a)*1.8,0],v:[0,0,3]},{c:e,u:[cos(a)*.2,-sin(a)*.2,0],v:[0,0,.3]}].map(q=>({...q,col:K2,mat:9})),{N:6})}}
 {const I=[[2,57.5],[-10,50],[-12,52],[-26,43],[-28,45],[-46,34],[-48,36],[-66,24],[-78,10],[-79,1]];for(let i=1;i<I.length;i++){const [z0,r0]=I[i-1],[z1,r1]=I[i],col=hex(['#2a1018','#3d141c','#2a1018','#521920','#34121a','#6d2024','#45161c','#8a2826','#b83a2c'][i-1]).map(x=>x*255);for(let k=0;k<36;k++){const a=k*PI/18,b=(k+1)*PI/18,P=[[sin(a)*r0,cos(a)*r0,z0],[sin(b)*r0,cos(b)*r0,z0],[sin(b)*r1,cos(b)*r1,z1],[sin(a)*r1,cos(a)*r1,z1]],n=norm([-sin(a),-cos(a),.9]);for(const e of [0,2,1,0,3,2])c.v(P[e],n,[0,0,0],col,0,0,0,0)}}}
 // Sleeve: a collar on three ribs, open enough to see the heart behind.
 c.loft([[-2,13.4],[-2,17],[5,17],[6.5,15.6],[6.5,13.4]].map(([z,r],i)=>({c:[0,0,z],u:[r,0,0],v:[0,r,0],col:i===3?'#d8453a':'#3a2f40',mat:9})),{N:30,caps:[0,0]});
 for(let i=0;i<3;i++){const a=(i+.5)*2*PI/3+PI/2,s=sin(a),k=cos(a);c.loft([[3,15.3],[-14,17],[-40,21],[-66,26]].map(([z,r])=>({c:[s*r,k*r,z],u:[k*2.1,-s*2.1,0],v:[s*1.5,k*1.5,0],col:'#3a2f40',mat:9})),{N:7})}
 BEAST.shell=c.cast();
 // The ram: blunt, ivory, ringed with old wear. Its face is z = 0.
 const q=new Clay(),I='#efe3c6',I2='#d9c8a2',I3='#c4b088';
 q.loft([[-60,8],[-59,10.1],[-52,10.4],[-51.6,10.0],[-51,10.4],[-38,10.5],[-37.6,10.1],[-37,10.5],[-24,10.5],[-23.6,10.1],[-23,10.5],[-10,10.5],[-9.6,10.2],[-9,10.5],[-2.6,10.6],[-1.5,11.5],[-.30,11.5],[-.06,11.47],[0,11.42]].map(([z,r],i)=>({c:[0,0,z],u:[r,0,0],v:[0,r,0],col:[3,6,9,12].includes(i)?I3:i%3?I:I2,mat:7})),{N:72,caps:[1,0]});
 for(let k=0;k<7;k++){const r0=11.42*(1-k/7),r1=11.42*(1-(k+1)/7);for(let i=0;i<72;i++){const a=i*PI/36,b=(i+1)*PI/36,C_=hex(k===1||k===4?I3:k%2?I2:I).map(x=>x*255),P=[[sin(a)*r0,cos(a)*r0,0],[sin(b)*r0,cos(b)*r0,0],[sin(b)*r1,cos(b)*r1,0],[sin(a)*r1,cos(a)*r1,0]];for(const e of [[0,2,1],[0,3,2]])for(const i2 of e){const p=P[i2];q.v(p,[0,0,1],norm([p[0]*.02,p[1]*.02,1]),C_,0,0,7,0)}}}
 BEAST.ram=q.cast();
 const h=new Clay();h.loft(Array.from({length:10},(_,j)=>{const t=PI*(.04+.92*j/9),r=9*sin(t)*(1+.10*(j%2));return {c:[0,0,-9*cos(t)],u:[r,0,0],v:[0,r,0],col:j%2?'#ff4a34':'#c81f22',mat:4}}),{N:10});BEAST.heart=h.cast();
}
// T carries the creature into the world: three rows of four.
function beast(T,x,o={}){
 const [a1,a2,a3,ram,heart,crush]=x,z_=crush?max(.004,pow(1-crush,1.6)):1;if(crush)T=mm(T,MV(0,0,-62),SC(z_),MV(0,0,62));const B_=[T],[j1,j2,j3]=[a1,a2,a3].map(v=>mix(v,-.10,smooth(crush,0,.55)));
 [j1,j2,j3].forEach((v,j)=>{const a=j*2*PI/3,rim=[sin(a)*58,cos(a)*58,2],out=RZ(-a/D),inn=RZ(a/D);
  // Hinge at the rim, then the joint halfway along.
  const open=mm(MV(...rim),out,RX(-78*v),inn,MV(...mul(rim,-1))),t=.505*PI/2,knee=[sin(a)*58*cos(t),cos(a)*58*cos(t),34*sin(t)+2],fold=mm(MV(...knee),out,RX(46*v),inn,MV(...mul(knee,-1)));
  B_.push(mm(T,open),mm(T,open,fold))});
 if(crush>=.995)return;if(o.only!=='ram')stamp(BEAST.shell,B_,{line:o.line??1.6,bias:o.bias??2,ghost:o.ghost,fog:o.fog,noShade:o.noShade});
 if(ram>-900)stamp(BEAST.ram,[mm(T,MV(0,0,ram))],{tint:o.ivory,line:o.line??1.4,ghost:o.ghost,fog:o.fog,noShade:o.noShade});
 stamp(BEAST.heart,[mm(T,MV(0,0,-62),SC(heart*(1-.5*crush)))],{glow:1.15,line:0,ghost:1,fog:o.fog})
}
// Tendons: from the ram's base to the throat. cut is 0 whole, else frames since.
const ANCHOR=[[22,24,-44],[22,-24,-44]],TIE=[[7.0,6.6],[7.0,-6.6]];
function tendon(T,i,ram,cut,f,w=1){
 const A=ANCHOR[i],Z=[TIE[i][0],TIE[i][1],ram-59],P=(u)=>{const s=add(lerp3(A,Z,u),mul([.5,i?-1:1,0],(1-clamp((ram-60)/40))*4*sin(PI*u)));const q=f*.3;return add(s,[.35*sin(u*14+q),.35*cos(u*11+q*1.2),0])};mode(true);
 const line=(pt,a,b,k)=>{let p=at(T,pt(a));const n=22;for(let i=1;i<=n;i++){const q=at(T,pt(mix(a,b,i/n)));beam(p,q,2.3*w,'#3a0a10',k,2.5,0,false);beam(p,q,1.7*w,'#e0262a',k,1.8,0,false);beam(p,q,.55*w,'#ff9a7a',k,1,0,false);beam(p,q,6*w,'#ff3a2a',.20*k,3,4,true);p=q}};
 if(!cut){line(P,0,1,1);return}
 // Cut: each end whips back where it came from and its light goes out.
 const u=cut/30,c=.80,a=c*max(.05,exp(-u*3.2)),z=1-(1-c)*max(.2,exp(-u*3)),k=max(.18,1-u*.9),curl=(pt,e,g)=>v=>{const p=pt(v),d=abs(v-e)*40;return add(p,[g*6*sin(v*9+u*16)*min(1,u*4)*(1-abs(v-e)*.5),g*7*cos(v*8+u*13)*min(1,u*4),0])};
 line(curl(P,0,1),0,a,k);line(curl(P,1,.35),z,1,k*.8)
}
// One black hook of a jaw, for the blow he does not see coming.
function buildClaw(){const c=new Clay(),K='#1b1a26',n=16,R=[];for(let i=0;i<=n;i++){const u=i/n,a=u*.95,r=mix(5.2,.35,pow(u,.8))*(1+.10*(i%2));const p=[sin(a*a)*15,-38*u,0];R.push({c:p,u:[r,0,0],v:[0,0,r*.72],col:i%2?'#2c2636':K,mat:9,e:2.6})}c.loft(R,{N:14});for(let i=3;i<n;i++){const p=R[i].c,r=R[i].u[0];c.loft([{c:add(p,[-r*.9,0,0]),u:[.1,.8,0],v:[0,0,.6]},{c:add(p,[-r*1.7,-2.0,0]),u:[.02,.05,0],v:[0,0,.05]}].map(q=>({...q,col:'#d8cfb8',mat:7})),{N:6})}BEAST.claw=c.cast()}
