// The sets. Walls and floors carry the paintings by projection. Everything the
// camera passes close to is real geometry.
function wall(list){
 const v=[];
 for(const {P,n,m=0} of list)for(const i of [0,1,2,0,2,3])v.push(...P[i],m,...n);
 const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,16);
 return {vao,n:v.length/7}
}
const flatY=(x0,x1,z0,z1,y,m,up=1)=>({P:[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],n:[0,up,0],m});
const SET={};
function buildSets(){
 const Z=-18;
 SET.yardFloor=wall([flatY(-70,70,Z,70,0,6.96)]);
 SET.yardFront=wall([{P:[[-70,0,Z],[70,0,Z],[70,34,Z],[-70,34,Z]],n:[0,0,1],m:32}]);
 const a=-74,b=82,x=7.4,h=11;
 SET.hall=wall([flatY(-x,x,a,b,0,7.6),flatY(-x,x,a,b,h,22.8,-1),
  {P:[[-x,0,a],[-x,0,b],[-x,h,b],[-x,h,a]],n:[1,0,0],m:13.3},{P:[[x,0,a],[x,0,b],[x,h,b],[x,h,a]],n:[-1,0,0],m:13.3},
  {P:[[-x,0,a],[x,0,a],[x,h,a],[-x,h,a]],n:[0,0,1],m:86},{P:[[-x,0,b],[x,0,b],[x,h,b],[-x,h,b]],n:[0,0,-1],m:86}]);
 SET.perch=wall([flatY(-10,10,-3.6,12,0,0)]);
 SET.roof=wall([flatY(-16,16,-11,11,0,0)]);
 const towers=(seed,count,near,far,base,top,clear)=>{
  const out=[];
  for(let i=0;i<count;i++){
   const r=near+(far-near)*sqrt(rand(seed+i*3)),t=i*2.39996+rand(seed+i)*.5,X=r*sin(t),Zz=r*cos(t),w=5+9*rand(seed+i*7),d=5+9*rand(seed+i*11),y=base+(top-base)*(.35+.65*rand(seed+i*5))*(1-.25*r/far);
   if(clear&&clear(X,Zz,max(w,d)))continue;
   for(const [W2,D2,Y0,Y1] of [[w,d,base-60,y],[w*.62,d*.62,y,y+5+7*rand(seed+i*13)]]){
    const x0=X-W2,x1=X+W2,z0=Zz-D2,z1=Zz+D2;
    out.push({P:[[x0,Y0,z1],[x1,Y0,z1],[x1,Y1,z1],[x0,Y1,z1]],n:[0,0,1],m:i},{P:[[x0,Y0,z0],[x1,Y0,z0],[x1,Y1,z0],[x0,Y1,z0]],n:[0,0,-1],m:i},{P:[[x0,Y0,z0],[x0,Y0,z1],[x0,Y1,z1],[x0,Y1,z0]],n:[-1,0,0],m:i},{P:[[x1,Y0,z0],[x1,Y0,z1],[x1,Y1,z1],[x1,Y1,z0]],n:[1,0,0],m:i},flatY(x0,x1,z0,z1,Y1,i))
   }
  }
  return wall(out)
 };
 SET.city=towers(5,90,26,230,-60,34,(X,Z2,w)=>abs(X+Z2*.25)<w+11&&Z2<60||hypot(X,Z2)<w+12);
 SET.near=towers(31,46,34,150,-70,6,(X,Z2,w)=>hypot(X,Z2)<w+22||Z2<0&&abs(X+.45*Z2)<w+8)
}
const VIEWS={yard:{tex:'yard',from:[0,1.7,14],map:[.509,.609,.9,1.6]},hall:{tex:'aisle',from:[0,1.6,12],map:[.5024,.661,.9,1.6]}};
let ether={};
function sky(){
 flush();const {p,u}=skyShader;gl.useProgram(p);aimSet(u);gl.uniform3fv(u.uMoon,[ether.moon,ether.moon>1.2?0:.5,0]);gl.uniform4fv(u.uGrade,ether.sky);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,art.sky);gl.uniform1i(u.uSky,0);
 gl.bindVertexArray(blank);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)
}
function build(set,kind,view,clock){
 flush();const {p,u}=setShader;gl.useProgram(p);aimSet(u);gl.uniform1i(u.uKind,kind);gl.uniform1f(u.uClock,clock);gl.uniform3fv(u.uMoon,[1,.5,0]);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,art.sky);gl.uniform1i(u.uSky,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,art[view?view.tex:'sky']);gl.uniform1i(u.uTex,0);
 if(view){gl.uniform3fv(u.uFrom,view.from);gl.uniform4fv(u.uMap,view.map)}
 gl.uniform4fv(u.uGrade,kind===3?ether.sky:ether.set);gl.uniform4fv(u.uFog,ether.fog);
 gl.bindVertexArray(set.vao);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,set.n)
}
const thing=(mesh,suit,p,yaw,s,o)=>stamp(mesh,[mm(MV(...p),RY(yaw),SC(...s))],suit,o);
const crates=[[-4.7,-4.6,8,1.5],[-4.4,-6.2,-5,1.3],[4.9,-4.2,-12,1.5],[5.3,-2.4,6,1.2],[4.6,-7.0,3,1.6],[-5.6,3.6,14,1.4],[5.7,4.2,-9,1.4],[-5.2,-10,4,1.7],[5.0,-11,-6,1.6]];
function scenery(place,c,clock){
 sky();
 if(place==='yard'){
  build(SET.yardFront,0,VIEWS.yard,clock);build(SET.yardFloor,0,VIEWS.yard,clock);
  if(light.mono)return;
  thing(PROP.container,6,[-13.5,0,-9],84,[6.2,2.7,2.5]);thing(PROP.container,7,[-13.8,2.7,-9.4],80,[6.2,2.7,2.5]);thing(PROP.container,7,[13.6,0,-8],-82,[6.2,2.7,2.5]);thing(PROP.container,6,[14.2,0,-1],-88,[6.2,2.7,2.5]);thing(PROP.container,6,[-14.6,0,3],92,[6.2,2.7,2.5]);
  thing(PROP.crate,5,[-6.4,0,-11],12,[1.5,1.1,1.2]);thing(PROP.crate,5,[6.9,0,-10.5],-20,[1.5,1.1,1.2]);thing(PROP.crate,5,[6.6,1.1,-10.5],-6,[1.1,.9,1])
 }else if(place==='hall'){
  build(SET.hall,1,VIEWS.hall,clock);
  if(light.mono)return;
  crates.forEach(([x,z,r,s],i)=>{thing(PROP.crate,5,[x,0,z],r,[s,s*.72,s*.8]);if(i%2===0)thing(PROP.crate,5,[x+.05,s*.72,z-.04],r+9,[s*.8,s*.6,s*.7])});
  for(const z of [-7,5])thing(PROP.girder,7,[0,8.6,z],0,[14.8,.55,.5]);
  if(['worker','reveal','peek','rifle'].includes(c.name))thing(PROP.crate,5,[-.2,0,-.85],4,[1.9,.82,.8])
 }else if(place==='perch'){
  build(SET.near,3,null,clock);build(SET.perch,2,null,clock);if(light.mono)return;
  thing(PROP.block,7,[0,.25,-3.35],0,[20,.5,.62]);thing(PROP.block,7,[0,.52,-3.35],0,[20,.07,.74]);thing(PROP.container,7,[6.2,0,1.5],12,[2.4,1.5,1.8]);thing(PROP.block,7,[-6.4,1.4,2.4],0,[.9,2.8,.9]);thing(PROP.block,7,[-6.4,3.1,2.4],0,[1.3,.6,1.3])
 }else if(place==='roof'){
  build(SET.near,3,null,clock);build(SET.roof,2,null,clock);if(light.mono)return;
  for(const s of [-1,1]){thing(PROP.block,7,[0,.3,s*11],0,[32.6,.6,.5]);thing(PROP.block,7,[s*16,.3,0],90,[22.4,.6,.5])}
  thing(PROP.container,7,[8.5,0,-6.4],8,[3,1.7,2]);thing(PROP.container,7,[-9.4,0,-7],-6,[2.6,1.5,2]);thing(PROP.block,7,[-11.5,2.2,4.6],0,[.24,4.4,.24]);thing(PROP.block,7,[11.6,3,-8.2],0,[.2,6,.2])
 }else if(place==='city')build(SET.city,3,null,clock)
}
