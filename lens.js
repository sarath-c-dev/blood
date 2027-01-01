// The lens. A small WebGL 2 renderer: a real 3D camera, inked meshes, one batch
// for light and lines, and a finishing pass for bloom, blur, shock and print.
// World units are metres. +Y is up. At azimuth 0 the camera looks along -Z.
const $=id=>document.getElementById(id),canvas=$('movie');
const W=1920,H=1080,D=Math.PI/180,{sin,cos,tan,PI,pow,max,min,abs,sqrt,hypot,floor,exp,atan2,tanh}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
function rand(n){const m=sin(n*41.379+1.57)*10378.394;return m-floor(m)}
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=p=>mul(p,1/(sqrt(dot(p,p))||1)),lerp3=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl){$('status').textContent='This film needs WebGL 2. Please open it in a current Edge or Chrome.';throw Error('WebGL 2 is not available')}
const hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)/255);
function program(vs,fs){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('Shader: '+gl.getShaderInfoLog(s));
  gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('Link: '+gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const name=gl.getActiveUniform(p,i).name.replace('[0]','');u[name]=gl.getUniformLocation(p,name)}
 return {p,u}
}
// Shared by every world shader. uP is focal x, focal y, and a frame shift.
const CAMERA=`uniform vec3 uE,uR,uU,uF;uniform vec4 uP;
vec4 lens(vec3 w,float bias){vec3 q=w-uE;float z=dot(q,uF),d=max(z-bias,.02);
 return vec4(uP.x*dot(q,uR)+uP.z*z,uP.y*dot(q,uU)+uP.w*z,bias==0.?1.0002*z-.12002:(1.0002-.12002/d)*z,z);}
`;
// ---- Inked meshes. Every face is lit once, in flat comic steps.
const inkShader=program(CAMERA+`layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aHull;layout(location=3) in vec4 aTag;layout(location=4) in float aLine;
uniform vec4 uB[54];uniform vec3 uPal[9];uniform float uHull,uGlow,uDim,uMono;uniform vec4 uWarm;uniform vec3 uCool,uLit,uMid;uniform vec4 uFog;
flat out vec3 vC;out float vE;flat out float vL;
void main(){
 int b=int(aTag.x+.5)*3;vec4 p=vec4(aPos,1.);mat3 r=mat3(uB[b].xyz,uB[b+1].xyz,uB[b+2].xyz);
 vec3 w=vec3(dot(uB[b],p),dot(uB[b+1],p),dot(uB[b+2],p)),n=normalize(aNor*r);
 gl_Position=lens(w,uHull>0.?-.012:aTag.w);vE=aTag.z;vL=aLine;
 if(uHull>0.){vec3 h=aHull*r;vec2 d=vec2(dot(h,uR),dot(h,uU));float l=length(d);
  gl_Position.xy+=d/max(l,.001)*min(1.,l*1.6)*uHull*vec2(2./1920.,2./1080.)*gl_Position.w;vC=vec3(.012,.022,.036);vL=0.;return;}
 float u=dot(n,uR),v=-dot(n,uU),f=-dot(n,uF);int m=int(aTag.y+.5);vec3 c=uPal[m];
 float d=-u*.58-v*.78+f*.08;
 if(m>=5&&m!=7){vC=c*(m==8?1.35:1.12)*uGlow;return;}
 if(uMono>.5){vC=d>.50?uLit:d>.10&&m>=2?uMid:vec3(.014,.024,.045);return;}
 float lit=.28+(d>-.16?.17:0.)+(d>.22?.21:0.)+(d>.62?.30:0.)+d*.15;
 float spec=pow(max(0.,-.51*u-.67*v+.54*f),18.)*.55,rim=pow(1.-max(0.,f),3.)*(.34+.42*max(0.,-v)+.30*max(0.,-u))*(vL>0.?.35:1.);
 float hot=pow(max(0.,u*.89-v*.37+f*.18),6.)*uWarm.a,k=m<2?.5:1.;
 vC=c*lit*uDim+(spec+rim)*k*uCool+hot*k*uWarm.rgb;
 float z=gl_Position.w;vC=mix(vC,uFog.rgb,clamp(1.-exp(-z*uFog.a),0.,.9));
}`,`flat in vec3 vC;in float vE;flat in float vL;out vec4 o;
void main(){vec3 c=vC;if(vL>0.){float px=vE/max(fwidth(vE),1e-5);c=mix(vec3(.012,.022,.036),c,smoothstep(vL-.6,vL+.6,px));}o=vec4(c,1.);}`);
// ---- Sets. The paintings are projected onto real walls and floors, so the
// camera can travel through them. The deck, towers and sky are painted here.
const SKY=`uniform sampler2D uSky;uniform vec3 uMoon;
vec3 heaven(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));vec2 m=vec2(.3206,.284);
 vec2 uv=m+vec2(az+.43,-(el-.427)*1.777)/(2.4*uMoon.x);return textureLod(uSky,uv,uMoon.y).rgb;}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float grainy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const setShader=program(CAMERA+`layout(location=0) in vec4 aPos;layout(location=1) in vec3 aNor;out vec3 vW;out float vM;flat out vec3 vN;
void main(){vW=aPos.xyz;vM=aPos.w;vN=aNor;gl_Position=lens(vW,0.);}`,SKY+`uniform vec3 uE;uniform int uKind;uniform sampler2D uTex;uniform vec3 uFrom;uniform vec4 uMap;uniform vec4 uGrade;uniform vec4 uFog;uniform float uClock;
in vec3 vW;in float vM;flat in vec3 vN;out vec4 o;
void main(){vec3 c;vec3 q=vW-uE;float far=length(q);
 if(uKind<2){float dz=uFrom.z-vW.z;dz=vM+abs(dz-vM);vec2 uv=vec2(uMap.x+uMap.z*(vW.x-uFrom.x)/dz,uMap.y-uMap.w*(vW.y-uFrom.y)/dz);
  if(uKind==0&&vN.y<.5){float top=clamp(-uv.y/.25+.15,0.,1.);uv.y=max(uv.y,.004);c=mix(texture(uTex,uv).rgb,heaven(q/far),smoothstep(.15,.9,top));}
  else c=texture(uTex,uv).rgb;}
 else if(uKind==2){ // Wet roof deck.
  vec2 p=vW.xz;vec2 g=abs(fract(p/vec2(2.4,1.8))-.5);float seam=smoothstep(.485,.497,max(g.x,g.y)),n=grainy(p*1.7)*.6+grainy(p*7.)*.4;
  c=mix(vec3(.055,.085,.115),vec3(.105,.150,.185),n)*(1.-.65*seam);
  float pool=smoothstep(.50,.62,grainy(p*.55+3.));vec3 r=reflect(q/far,normalize(vec3((grainy(p*2.6+uClock*.35)-.5)*.055,1.,(grainy(p*2.6-uClock*.35)-.5)*.055)));
  float fres=.25+.75*pow(1.-max(0.,-q.y/far),3.);c=mix(c,heaven(r)*.9,(.30+.62*pool)*fres);}
 else { // Towers with lit windows.
  float face=abs(vN.x)>.5?vW.z:vW.x;vec2 g=vec2(face/1.9,vW.y/2.7),i=floor(g),f=fract(g);float on=step(.74,hash(i+vM));
  float pane=step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.80);
  c=vN.y>.5?vec3(.05,.08,.10):mix(vec3(.030,.052,.072),vec3(.060,.095,.122),abs(vN.z)*.7+.15*hash(i.xx));
  c=mix(c,mix(vec3(.02,.035,.05),mix(vec3(1.,.62,.22),vec3(1.,.80,.46),hash(i.yx)),on*(.55+.45*hash(i*3.1))),vN.y>.5?0.:pane);
  c*=.75+.25*step(.06,f.y);}
 c*=uGrade.rgb;c=mix(c,uFog.rgb,clamp(1.-exp(-far*uFog.a),0.,.97));o=vec4(c,1.);}`);
const skyShader=program(`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p;gl_Position=vec4(p,.99999,1.);}`,SKY+`uniform vec3 uR,uU,uF;uniform vec4 uP;uniform vec4 uGrade;in vec2 vP;out vec4 o;
void main(){vec3 d=normalize(uF+uR*(vP.x-uP.z)/uP.x+uU*(vP.y-uP.w)/uP.y);o=vec4(heaven(d)*uGrade.rgb,1.);}`);
// ---- Light, lines and letters. One interleaved batch. Kind selects the brush.
const brushShader=program(`layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUV;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aKind;out vec2 vU;out vec4 vC;flat out ivec2 vK;
void main(){gl_Position=vec4(aPos,1.);vU=aUV;vC=aCol;vK=ivec2(aKind.xy);}`,`in vec2 vU;in vec4 vC;flat in ivec2 vK;uniform sampler2D uType;out vec4 o;
void main(){vec3 c=vC.rgb;float a=vC.a;
 if(vK.x==1){float r=length(vU);a*=r<.27?mix(1.,.4,r/.27):.4*max(0.,1.-(r-.27)/.73);}
 else if(vK.x==2){vec4 t=texture(uType,vU);c*=t.rgb;a*=t.a;}
 else if(vK.x==3){float r=length(vU);vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/13.;float d=length(fract(g)-.5);a*=smoothstep(.06,-.02,d-.62*pow(max(0.,1.-r),.7));}
 else if(vK.x==4)a*=pow(max(0.,1.-abs(vU.y)),1.5)*(1.-vU.x);
 else if(vK.x==5)a*=smoothstep(1.,.15,length(vU));
 else if(vK.x==6){float r=length(vU);a*=smoothstep(.70,.93,r)*smoothstep(1.,.95,r);}
 o=vec4(c*a,vK.y==1?0.:a);}`);
// ---- Finish. Everything the camera and the printing press do to the picture.
const FULL=`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const brightShader=program(FULL,`uniform sampler2D uTex;in vec2 vP;out vec4 o;void main(){vec3 s=vec3(0.);vec2 e=vec2(1./960.,1./540.);
 for(int i=0;i<4;i++){vec3 c=texture(uTex,vP+e*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb;float m=max(c.r,max(c.g,c.b));s+=c*smoothstep(.62,.98,m);}o=vec4(s*.25,1.);}`);
const blurShader=program(FULL,`uniform sampler2D uTex;uniform vec2 uStep;in vec2 vP;out vec4 o;void main(){vec3 s=texture(uTex,vP).rgb*.16;
 float w[5]=float[](.145,.115,.080,.050,.030);for(int i=0;i<5;i++){vec2 d=uStep*(float(i)*1.7+1.2);s+=(texture(uTex,vP+d).rgb+texture(uTex,vP-d).rgb)*w[i];}o=vec4(s,1.);}`);
const finishShader=program(FULL,`uniform sampler2D uTex,uBloom;uniform vec2 uCentre,uWhip;uniform float uRush,uSplit,uBloomK,uDots,uSeed,uFade,uSat,uContrast,uVig;uniform vec3 uShock;uniform vec4 uFlash;uniform vec3 uShade,uGain;in vec2 vP;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vP,ar=vec2(1.7778,1.);float n=hash(gl_FragCoord.xy+uSeed);
 vec2 r=(uv-uCentre)*ar;float d=length(r);
 if(uShock.z>0.){float k=(d-uShock.x)/uShock.y;if(abs(k)<1.)uv-=normalize(r+1e-5)/ar*uShock.z*(1.-k*k)*sign(k+.25);}
 vec2 s=uWhip+(uv-uCentre)*uRush;vec3 c;
 if(dot(s,s)>1e-6){c=vec3(0.);for(int i=0;i<12;i++)c+=texture(uTex,uv-s*((float(i)+n)/12.-.5)).rgb;c/=12.;}else c=texture(uTex,uv).rgb;
 if(uSplit>0.){vec2 e=(uv-.5)*uSplit;c.r=mix(c.r,texture(uTex,uv+e-s*.2).r,.85);c.b=mix(c.b,texture(uTex,uv-e+s*.2).b,.85);}
 c+=texture(uBloom,uv).rgb*uBloomK;
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c*=uGain;c+=uShade*(1.-smoothstep(0.,.45,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uContrast);
 vec2 q=(vP-vec2(.5,.52))*vec2(1.25,1.);float v=dot(q,q);
 vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/8.5;float dotty=length(fract(g)-.5),tone=clamp((.42-l)*1.5+v*1.4-.18,0.,.92)*uDots;
 c*=1.-.62*smoothstep(.09,-.05,dotty-tone*.60);
 c*=1.-uVig*smoothstep(.10,.62,v);c+=(n-.5)*.035;c=mix(c,uFlash.rgb,uFlash.a);o=vec4(c*uFade,1.);}`);
// ---- Targets.
let RW=0,RH=0;const target={};
function tex(w,h,filter=gl.LINEAR){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function frameOf(t){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f}
// Picture detail as a share of 1920 x 1080. Export always uses 1.
function setDetail(q){
 const w=Math.round(W*q/2)*2,h=Math.round(H*q/2)*2;if(w===RW)return;RW=w;RH=h;
 for(const k of ['colour','depth'])if(target[k])gl.deleteRenderbuffer(target[k]);if(target.scene)gl.deleteTexture(target.scene);
 const n=min(4,gl.getParameter(gl.MAX_SAMPLES));
 target.ms=target.ms||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target.ms);
 target.colour=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,target.colour);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,target.colour);
 target.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,target.depth);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,target.depth);
 target.scene=tex(w,h);if(target.flat)gl.deleteFramebuffer(target.flat);target.flat=frameOf(target.scene);
 if(!target.b0){target.b0=tex(480,270);target.b1=tex(480,270);target.f0=frameOf(target.b0);target.f1=frameOf(target.b1)}
}
const art={};
function hang(key,image){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
 const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);art[key]=t
}
// ---- Camera.
let cam=null;
function look(eye,at,fov,roll,shift=[0,0],zoom=1){
 const F=norm(sub(at,eye));let R=norm(cross(F,abs(F[1])>.995?[0,0,-1]:[0,1,0])),U=cross(R,F);
 const c=cos(roll*D),s=sin(roll*D);[R,U]=[add(mul(R,c),mul(U,s)),sub(mul(U,c),mul(R,s))];
 const f=zoom/tan(fov*D/2);cam={E:eye,F,R,U,P:[f*H/W,f,...shift]}
}
function aimSet(u){gl.uniform3fv(u.uE,cam.E);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uF,cam.F);gl.uniform4fv(u.uP,cam.P)}
// World to clip space: x, y, depth, distance.
function project(p){const q=sub(p,cam.E),z=dot(q,cam.F),k=1/max(z,.02);return [(cam.P[0]*dot(q,cam.R))*k+cam.P[2],(cam.P[1]*dot(q,cam.U))*k+cam.P[3],1.0002-.12002*k,z]}
// ---- The brush batch.
const LIMIT=60000,STRIDE=28,ink=new ArrayBuffer(LIMIT*STRIDE),inkF=new Float32Array(ink),inkC=new Uint32Array(ink);let used=0,deep=false,solid=false;
const brushVAO=gl.createVertexArray(),brushVBO=gl.createBuffer();
gl.bindVertexArray(brushVAO);gl.bindBuffer(gl.ARRAY_BUFFER,brushVBO);gl.bufferData(gl.ARRAY_BUFFER,ink.byteLength,gl.DYNAMIC_DRAW);
[[0,3,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,12],[2,4,gl.UNSIGNED_BYTE,true,20],[3,4,gl.UNSIGNED_BYTE,false,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],a[2],a[3],STRIDE,a[4])});
const paintbox=new Map();
function dye(c,a=1){
 if(typeof c!=='string')return ((clamp(a)*255)<<24|(clamp(c[2])*255)<<16|(clamp(c[1])*255)<<8|(clamp(c[0])*255))>>>0;
 let v=paintbox.get(c);if(!v){v=hex(c);paintbox.set(c,v)}return dye(v,a)
}
// deep: test against the world. solid: also write depth, as cloth does.
function mode(d,s=false){if(d!==deep||s!==solid){flush();deep=d;solid=s}}
function flush(){
 if(!used)return;
 gl.useProgram(brushShader.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,art.type);gl.uniform1i(brushShader.u.uType,0);
 gl.bindVertexArray(brushVAO);gl.bindBuffer(gl.ARRAY_BUFFER,brushVBO);gl.bufferSubData(gl.ARRAY_BUFFER,0,inkF.subarray(0,used*7));
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
 if(deep){gl.enable(gl.DEPTH_TEST);gl.depthMask(solid)}else gl.disable(gl.DEPTH_TEST);
 gl.drawArrays(gl.TRIANGLES,0,used);gl.depthMask(true);used=0
}
function vert(p,u,v,c,k){if(used>=LIMIT-6)flush();const i=used++*7;inkF[i]=p[0];inkF[i+1]=p[1];inkF[i+2]=p[2];inkF[i+3]=u;inkF[i+4]=v;inkC[i+5]=c;inkC[i+6]=k}
function quad(a,b,c,d,col,k=0,uv=[-1,-1,1,1],col2=col){vert(a,uv[0],uv[1],col,k);vert(b,uv[2],uv[1],col,k);vert(c,uv[2],uv[3],col2,k);vert(a,uv[0],uv[1],col,k);vert(c,uv[2],uv[3],col2,k);vert(d,uv[0],uv[3],col2,k)}
const ADD=256; // Second byte of kind: light adds, ink covers.
// Overlay drawing uses pixels of a 1920 x 1080 page.
const page=(x,y)=>[x/960-1,1-y/540,0];
function poly(P,c,a=1,k=0){const v=dye(c,a),o=page(...P[0]);for(let i=2;i<P.length;i++){vert(o,0,0,v,k);vert(page(...P[i-1]),0,0,v,k);vert(page(...P[i]),0,0,v,k)}}
function strokePage(P,c,w,a=1,shut=true){for(let i=0;i<P.length-(shut?0:1);i++){const p=P[i],q=P[(i+1)%P.length],l=hypot(q[0]-p[0],q[1]-p[1])||1,x=(q[0]-p[0])/l*w/2,y=(q[1]-p[1])/l*w/2;poly([[p[0]-x-y,p[1]-y+x],[p[0]-x+y,p[1]-y-x],[q[0]+x+y,q[1]+y-x],[q[0]+x-y,q[1]+y+x]],c,a)}}
function spot(x,y,rx,ry,c,a,kind=1,light=true,turn=0){
 if(a<=.003)return;const s=sin(turn),t=cos(turn),f=(u,v)=>page(x+u*rx*t-v*ry*s,y+u*rx*s+v*ry*t);
 quad(f(-1,-1),f(1,-1),f(1,1),f(-1,1),dye(c,a),kind+(light?ADD:0))
}
// World light: a camera-facing disc of radius r metres.
function glow(p,r,c,a,kind=1,squash=1,light=true){
 if(a<=.003)return;const q=project(p);if(q[3]<.08)return;
 const x=min(3,cam.P[0]*r/q[3]),y=min(3*1.78,cam.P[1]*r/q[3])*squash,z=min(.9999,q[2]-.0004);
 quad([q[0]-x,q[1]-y,z],[q[0]+x,q[1]-y,z],[q[0]+x,q[1]+y,z],[q[0]-x,q[1]+y,z],dye(c,a),kind+(light?ADD:0))
}
// A line through the world, w metres wide and never thinner than px pixels.
function beam(p,q,w,c,a=1,px=1.2,kind=0,light=true,a2=a){
 let A=project(p),B=project(q);if(A[3]<.1&&B[3]<.1)return;
 if(A[3]<.1){p=lerp3(p,q,(.1-A[3])/(B[3]-A[3]));A=project(p)}else if(B[3]<.1){q=lerp3(q,p,(.1-B[3])/(A[3]-B[3]));B=project(q)}
 const dx=(B[0]-A[0])*W,dy=(B[1]-A[1])*H,l=hypot(dx,dy)||1,X=-dy/l,Y=dx/l,wa=max(px/H,cam.P[1]*w/A[3]/2),wb=max(px/H,cam.P[1]*w/B[3]/2),k=kind+(light?ADD:0);
 const o=(P,s,t)=>[P[0]+X*t*s*H/W,P[1]+Y*t*s,P[2]-.0002];
 vert(o(A,1,wa),0,1,dye(c,a),k);vert(o(A,-1,wa),0,-1,dye(c,a),k);vert(o(B,-1,wb),1,-1,dye(c,a2),k);vert(o(A,1,wa),0,1,dye(c,a),k);vert(o(B,-1,wb),1,-1,dye(c,a2),k);vert(o(B,1,wb),1,1,dye(c,a2),k)
}
function facet(P,c,a=1,kind=0,light=false,uv){const q=P.map(project);if(q.some(v=>v[3]<.08))return;const v=dye(c,a),k=kind+(light?ADD:0);if(q.length===4&&uv){quad(q[0],q[1],q[2],q[3],v,k,uv);return}for(let i=2;i<q.length;i++){vert(q[0],0,0,v,k);vert(q[i-1],0,0,v,k);vert(q[i],0,0,v,k)}}
// ---- Passes.
function open(){gl.bindFramebuffer(gl.FRAMEBUFFER,target.ms);gl.viewport(0,0,RW,RH);gl.disable(gl.STENCIL_TEST);gl.clearColor(.01,.018,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)}
// Cut a comic panel. Everything drawn until uncut() stays inside the shape.
function cutout(P){flush();gl.enable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.colorMask(false,false,false,false);mode(false);poly(P,'#ffffff');flush();gl.colorMask(true,true,true,true);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)}
function uncut(){flush();gl.disable(gl.STENCIL_TEST);gl.clear(gl.DEPTH_BUFFER_BIT)}
function screen(s,t,fb,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.useProgram(s.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(s.u.uTex,0)}
const blank=gl.createVertexArray();
function develop(o){
 flush();gl.bindFramebuffer(gl.READ_FRAMEBUFFER,target.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target.flat);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
 gl.bindVertexArray(blank);for(const k of [gl.DEPTH_TEST,gl.BLEND,gl.CULL_FACE,gl.STENCIL_TEST])gl.disable(k);
 const full=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 screen(brightShader,target.scene,target.f0,480,270);full();
 screen(blurShader,target.b0,target.f1,480,270);gl.uniform2f(blurShader.u.uStep,1/480,0);full();
 screen(blurShader,target.b1,target.f0,480,270);gl.uniform2f(blurShader.u.uStep,0,1/270);full();
 const {u}=finishShader;screen(finishShader,target.scene,null,canvas.width,canvas.height);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,target.b0);gl.uniform1i(u.uBloom,1);
 const v={uCentre:[.5,.5],uWhip:[0,0],uRush:0,uSplit:0,uBloomK:.60,uDots:.50,uSeed:0,uFade:1,uSat:1.08,uContrast:.20,uVig:.58,uShock:[0,.1,0],uFlash:[1,1,1,0],uShade:[0,.006,.014],uGain:[1,1,1],...o};
 for(const k in v){const a=v[k];if(!u[k])continue;if(typeof a==='number')gl.uniform1f(u[k],a);else gl['uniform'+a.length+'fv'](u[k],a)}
 full()
}
