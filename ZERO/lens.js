// The lens. WebGL 2, a real 3D camera, metres, +Y up. Everything solid goes
// through one shader: soft joints, wrapped light, a cast shadow and an ink
// outline. Light, lines and faces go through the brush.
const $=id=>document.getElementById(id),canvas=$('movie');
const W=1920,H=1080,D=Math.PI/180,{sin,cos,tan,PI,pow,max,min,abs,sqrt,hypot,floor,exp,atan2,tanh,sign}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)},band=(x,a,b,c,d)=>smooth(x,a,b)*(1-smooth(x,c,d));
function rand(n){const m=sin(n*41.379+1.57)*10378.394;return m-floor(m)}
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=p=>sqrt(dot(p,p)),norm=p=>mul(p,1/(len(p)||1)),lerp3=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl){$('status').textContent='This film needs WebGL 2. Please open it in a current Edge or Chrome.';throw Error('WebGL 2 is not available')}
const hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)/255);
function program(vs,fs){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('Shader: '+gl.getShaderInfoLog(s));gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('Link: '+gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const name=gl.getActiveUniform(p,i).name.replace('[0]','');u[name]=gl.getUniformLocation(p,name)}
 return {p,u}
}
const set=(u,k,v)=>{if(!u[k])return;if(typeof v==='number')gl.uniform1f(u[k],v);else gl['uniform'+v.length+'fv'](u[k],v)};
const CAMERA=`uniform vec3 uE,uR,uU,uF;uniform vec4 uP;
vec4 lens(vec3 w,float bias){vec3 q=w-uE;float z=dot(q,uF),d=max(z-bias,.02);
 return vec4(uP.x*dot(q,uR)+uP.z*z,uP.y*dot(q,uU)+uP.w*z,bias==0.?z-.12:(1.-.12/d)*z,z);}
`,NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float grainy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*grainy(p);p=p*2.03+17.3;a*=.5;}return s;}
`;
// ---- Solids. mat: 0 cloth, 1 skin, 2 hair, 3 metal, 4 light, 5 plaster, 6 ink,
// 7 ivory, 8 leaf and fruit, 9 black shell, 10 thin fabric, 11 wood,
// 12 glazed rubber, 13 window glass, 14 citrus peel, 15 cloud.
const BONES=64;
const SKIN=`layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aHull;layout(location=3) in vec4 aCol;layout(location=4) in vec4 aTag;
uniform vec4 uB[${BONES*3}];
vec3 bend(vec3 p,float k){vec4 q=vec4(p,k);int a=int(aTag.x+.5)*3,b=int(aTag.y+.5)*3;float w=aTag.w/255.;vec3 m=vec3(dot(uB[a],q),dot(uB[a+1],q),dot(uB[a+2],q));
 if(w>0.)m=mix(m,vec3(dot(uB[b],q),dot(uB[b+1],q),dot(uB[b+2],q)),w);return m;}
`;
const solid=program(CAMERA+SKIN+`uniform float uHull;uniform mat4 uS;uniform float uBias;
out vec3 vN,vW,vRest;out vec4 vS;out vec3 vC;out float vA;flat out int vM;
void main(){vec3 w=bend(aPos,1.),n=normalize(bend(aNor,0.));vW=w;vRest=aPos;vN=n;vC=aCol.rgb;vA=aCol.a;vM=int(aTag.z+.5);gl_Position=lens(w,uHull>0.?-.010:0.);
 vS=uS*vec4(w+n*uBias,1.);
 if(uHull>0.){vec3 h=bend(aHull,0.);vec2 d=vec2(dot(h,uR),dot(h,uU));float l=length(d),z=gl_Position.w;
  gl_Position.xy+=d/max(l,.001)*min(1.,l*1.6)*uHull*clamp(3.4/pow(max(z,.05),.55),.55,2.3)*vec2(2./1920.,2./1080.)*z;}}`,
`in vec3 vN,vW,vRest;in vec4 vS;in vec3 vC;in float vA;flat in int vM;out vec4 o;uniform float uHull,uTwo,uGlow,uCast,uMono;uniform vec3 uE,uKey,uKeyC,uShade,uSkinC,uRim,uRimC,uTint,uLit,uBounce;uniform vec4 uFog,uEcl;uniform sampler2DShadow uMap;
`+NOISE+`
float step_(float x,float e){float w=fwidth(x)*.8+.012;return smoothstep(e-w,e+w,x);}
void main(){
 float far=length(vW-uE);
 if(uHull>0.){vec3 c=vM==4?vC*.5:mix(vec3(.062,.050,.082),vC*.34,.56);if(uMono>.5)c=vec3(.02,.02,.05);c=mix(c*uTint,uFog.rgb,clamp(1.-exp(-far*uFog.a),0.,.94));o=vec4(c,1.);return;}
 if(vM==4){o=vec4(vC*uGlow,1.);return;}
 vec3 n=normalize(vN),e=(uE-vW)/far;if(uTwo>.5&&dot(n,e)<0.)n=-n;
 float l=dot(n,uKey);
 if(uMono>.5){float k=step_(l,.12);o=vec4(vM==6?vec3(.02):mix(vC*.10,mix(vC,uLit,.72),k),1.);return;}
 float s=1.;
 if(uCast>0.){vec3 q=vS.xyz*.5+.5;if(all(greaterThan(q,vec3(.002)))&&all(lessThan(q,vec3(.998)))){s=0.;float r=.00072;for(int i=0;i<4;i++)s+=texture(uMap,q+vec3(i%2==0?-r:r,i<2?-r:r,0.));s=mix(1.,s*.25,uCast);}}
 if(uEcl.w>-900.)s*=smoothstep(-.10,.10,dot(vW,uEcl.xyz)-uEcl.w);
 // Surface patterns live in bind space. Fade fine features below a pixel.
 vec3 dp=fwidth(vRest);
 float footprint=max(max(dp.x,dp.y),dp.z);
 vec3 a=abs(n),refl=reflect(-e,n);
 vec2 wall=a.y>.6?vRest.xz:a.x>.6?vRest.zy:vRest.xy;
 float v=clamp(dot(n,e),0.,1.),edge=pow(1.-v,2.6);
 float spec=max(0.,dot(n,normalize(uKey+e+vec3(.00001))));
 float lit=s*smoothstep(-.26,.74,l);
 vec3 c=vC*mix(vec3(.50,.50,.62),vec3(1.),vA);
 if(vM==6){o=vec4(mix(vC*uTint,uFog.rgb,clamp(1.-exp(-far*uFog.a),0.,.94)),1.);return;}
 if(vM==5){
  float g=grainy(wall*1.3)*.54+grainy(wall*vec2(5.1,2.3))*.30+grainy(wall*17.)*.16;
  c*=.89+.205*g+.064*(grainy(wall*110.)-.5)*(1.-smoothstep(.003,.02,footprint));
  c=mix(c,c*vec3(.88,.93,1.02),smoothstep(.58,.72,grainy(wall*.7+9.)));
 }
 if(vM==11){
  vec2 p=wall*vec2(2.5,42.);
  p.y+=1.7*grainy(wall*3.)+.4*sin(p.x*3.);
  float grain=.62*grainy(p)+.38*grainy(p*vec2(1.62,4.));
  c*=.81+.38*grain;
 }
 if(vM==0&&footprint<.009){
  vec2 uv=vec2(vRest.x+vRest.z*.68,vRest.y-vRest.z*.45);
  float weave=sin(dot(uv,vec2(1760.,-930.)))*sin(dot(uv,vec2(790.,1610.)));
  c*=1.+.055*weave*(1.-smoothstep(.0007,.0026,footprint))
       +.075*(grainy(uv*104.)-.5)*(1.-smoothstep(.003,.009,footprint));
 }
 if(vM==10){
  float back=smoothstep(-.04,.62,-l);
  lit=max(lit,back*.78);
  c*=mix(vec3(1.),vec3(1.09,1.03,.80),back);
 }
 vec3 shade=vM==1?uSkinC:uShade;
 float fill=.86+.17*(n.y*.5+.5)+.052*v;
 vec3 r=c*mix(shade*fill,uKeyC*(.90+.12*max(l,0.)),lit);
 r+=c*uBounce*max(0.,-n.y)*.55;
 float rim=smoothstep(.025,.76,edge*max(0.,dot(n,uRim)+.30));
 if(vM==1){
  // Warm termination of the key, skylight in shadow, broad skin sheen.
  float wrap=smoothstep(-.47,.83,l)*mix(.18,1.,s);
  vec3 red=vec3(.10,.022,.008)*(1.-abs(2.*wrap-1.));
  r=c*(mix(shade*(.85+.21*v),uKeyC*(.90+.14*max(l,0.)),wrap)+red);
  r+=c*(uBounce*.33*max(0.,.5-n.y)+vec3(.11,.125,.165)*v*(1.-wrap));
  r+=uKeyC*vec3(.079,.065,.053)*pow(spec,22.)*s;
 }else if(vM==2){
  float sheen=.064*pow(spec,8.)+.065*pow(spec,31.);
  r+=uKeyC*vec3(1.,.84,.79)*sheen*(.3+.7*lit)+edge*uShade*.05;
 }else if(vM==3){
  // Brushed brass and steel reflect a bright sky over a darker horizon.
  float sky=smoothstep(-.27,.26,refl.y);
  float band=exp(-abs(refl.y-.17)*12.);
  float brush=grainy(vec2(vRest.x+vRest.z,vRest.y)*vec2(22.,580.))-.5;
  r=c*mix(uShade*.83,uKeyC*(.75+.22*sky+.11*brush),.26+.74*lit);
  r+=mix(uShade,uKeyC,sky)*(.17*sky+.14*band+.11*edge)*(.42+.58*s);
  r+=uKeyC*(.21*pow(spec,16.)+.48*pow(spec,96.))*s;
 }else if(vM==7||vM==12){
  r+=uKeyC*(.085*pow(spec,12.)+.25*pow(spec,74.))*s+uShade*.11*edge;
 }else if(vM==13){
  float sky=smoothstep(-.28,.55,refl.y);
  float glint=smoothstep(.94,1.,dot(refl,uKey));
  r=mix(r,uShade*vec3(.80,1.03,1.16),.12+.43*sky+.25*edge)+uKeyC*.28*glint;
 }else if(vM==14){
  float peel=grainy((vRest.xy+vRest.z*vec2(.62,.81))*320.);
  r*=.93+.14*peel;
  r+=uKeyC*(.15*pow(spec,24.)+.14*pow(spec,77.))*(.6+.4*peel)*s;
 }else if(vM==9){
  float b=max(0.,dot(refl,uKey));
  r+=uKeyC*(.20*pow(b,9.)+.32*pow(b,52.))+uRimC*.40*edge;
  r*=.87+.24*grainy(vRest.xy*.46+vRest.z*.21);
 }else if(vM==15){
  r=c*mix(uShade*1.12,uKeyC,smoothstep(-.7,.75,l))+.055*edge;
 }
 r+=uRimC*rim*(vM==5?0.:vM==1?.50:vM==2?.56:.72);
 r*=uTint;
 r=mix(r,uFog.rgb,clamp(1.-exp(-far*uFog.a),0.,.94));o=vec4(r,1.);}`);
const caster=program(SKIN+`uniform mat4 uS;void main(){gl_Position=uS*vec4(bend(aPos,1.),1.);}`,`void main(){}`);
// ---- Skies, painted once each into a panorama.
const skyPainter=program(`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,NOISE+`in vec2 vP;out vec4 o;uniform float uKind;
// Two or three flat tones of cloud with a lit edge, as a brush would leave them.
vec4 heap(vec2 p,float cover,vec2 sun){float d=fbm(p),e=fbm(p+sun*.14);float a=smoothstep(cover,cover+.018,d);float t=clamp((d-e)*5.+.45,0.,1.);t=floor(t*3.99)/3.;return vec4(t,t,t,a);}
void main(){float az=(vP.x-.5)*6.2831853,el=(vP.y-.5)*3.1415927,h=sin(el);vec2 p=vec2(az*2.2,el*5.2);p.x+=.0;vec3 c;
 float wrap=smoothstep(3.1415,2.6,abs(az));
 if(uKind<1.5){ // Morning, then late afternoon.
  vec3 low=uKind<.5?vec3(1.,.80,.60):vec3(1.,.68,.42),midd=uKind<.5?vec3(.62,.84,.88):vec3(.72,.74,.72),top=uKind<.5?vec3(.20,.52,.68):vec3(.24,.42,.60);
  c=mix(low,midd,smoothstep(-.02,.26,h));c=mix(c,top,smoothstep(.18,.85,h));
  vec4 k=heap(p*vec2(.55,1.)+vec2(3.,1.),.515,vec2(.8,.9));k.a*=smoothstep(.0,.10,h)*wrap;c=mix(c,mix(mix(midd,vec3(.56,.66,.78),.6),vec3(1.,.95,.86),k.r),k.a*.92);
  vec4 q=heap(p*vec2(1.5,3.2)+vec2(40.,8.),.56,vec2(.8,.9));q.a*=smoothstep(.02,.06,h)*(1.-smoothstep(.14,.3,h))*wrap;c=mix(c,mix(vec3(.80,.72,.74),vec3(1.,.90,.74),q.r),q.a*.7);
  float s=distance(vec2(az,el),uKind<.5?vec2(1.05,.72):vec2(1.2,.30));c+=vec3(1.,.82,.55)*(.30*exp(-s*2.2));}
 else if(uKind<2.5){ // Under the eater.
  c=mix(vec3(.50,.17,.16),vec3(.13,.085,.135),smoothstep(-.02,.35,h));c=mix(c,vec3(.035,.035,.075),smoothstep(.3,.95,h));
  vec4 k=heap(p*vec2(.5,1.1)+vec2(7.,3.),.50,vec2(-.3,-1.));k.a*=smoothstep(.0,.12,h)*wrap;c=mix(c,mix(vec3(.10,.07,.11),vec3(.60,.20,.17),k.r),k.a*.85);}
 else { // Above the weather, gold.
  c=mix(vec3(1.,.78,.58),vec3(.98,.70,.56),smoothstep(-.3,.05,h));c=mix(c,vec3(.78,.78,.82),smoothstep(.05,.38,h));c=mix(c,vec3(.30,.50,.70),smoothstep(.3,.95,h));
  vec4 q=heap(p*vec2(.5,2.6)+vec2(21.,4.),.55,vec2(.8,.6));q.a*=smoothstep(.06,.14,h)*wrap;c=mix(c,mix(vec3(.90,.68,.66),vec3(1.,.93,.80),q.r),q.a*.75);
  float s=distance(vec2(az,el),vec2(1.1,.26));c+=vec3(1.,.70,.42)*(.16*exp(-s*2.4))+vec3(.5,.42,.28)*smoothstep(.085,.07,s);}
 o=vec4(c,1.);}`);
const skyShader=program(`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p;gl_Position=vec4(p,.9999999,1.);}`,NOISE+`uniform vec3 uR,uU,uF;uniform vec4 uP;uniform float uKind,uClock;uniform vec4 uBall;uniform vec3 uSun,uTint;uniform sampler2D uTex;in vec2 vP;out vec4 o;
// Orbit: ink, stars and one planet. uBall is its direction and angular radius.
vec3 orbit(vec3 d){
 vec3 c=mix(vec3(.012,.016,.040),vec3(.030,.024,.062),fbm(d.xy*2.3+d.z));vec3 a=abs(d);vec2 q=(a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z)*60.;float h=hash(floor(q));
 c+=vec3(.85,.90,1.)*step(.965,h)*smoothstep(.30*h,.0,length(fract(q)-.5)-.02)*(.35+.65*hash(floor(q)+7.));
 float ca=dot(d,uBall.xyz),ang=acos(clamp(ca,-1.,1.)),r=uBall.w;
 if(ang<r){float s=sin(ang)/sin(r),z=sqrt(max(0.,1.-s*s));vec3 t=normalize(d-uBall.xyz*ca+1e-5);vec3 n=normalize(t*s-uBall.xyz*z);
  vec3 e=normalize(cross(uBall.xyz,vec3(.3,.2,.93))),f=cross(e,uBall.xyz);vec2 m=vec2(dot(n,e),dot(n,f))*2.7/(1.45-.45*dot(n,uBall.xyz))+vec2(1.7,.4);
  float land=smoothstep(.515,.535,fbm(m*1.15+4.)),shelf=smoothstep(.46,.50,fbm(m*1.15+4.)),cl=fbm(m*vec2(1.7,2.9)+fbm(m*1.3)*1.6),cloud=smoothstep(.54,.57,cl);
  vec3 g=mix(vec3(.05,.20,.46),vec3(.08,.38,.58),shelf);g=mix(g,mix(vec3(.34,.42,.25),vec3(.62,.50,.30),fbm(m*4.)),land);g=mix(g,mix(vec3(.66,.78,.90),vec3(.96,.98,1.),step(.60,cl)),cloud*.92);
  float l=dot(n,uSun);g*=mix(.10,1.,smoothstep(-.10,.14,l))*mix(.72,1.06,smoothstep(.20,.30,l));g=mix(g,vec3(.28,.66,1.),pow(s,7.)*.75*smoothstep(-.3,.25,l));c=g;}
 else{float k=(ang-r)/(.030+.05*r);float l=smoothstep(-.5,.4,dot(normalize(d-uBall.xyz*ca),uSun));c+=vec3(.24,.58,1.)*(exp(-k*2.6)*.95+exp(-k*.55)*.16)*(.12+.88*l);}
 return c;}
void main(){vec3 d=normalize(uF+uR*(vP.x-uP.z)/uP.x+uU*(vP.y-uP.w)/uP.y);
 vec3 c=uKind>3.5?orbit(d):textureLod(uTex,vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5),0.).rgb;o=vec4(c*uTint,1.);}`);
// ---- The brush: light, lines, faces. Kind picks the shape of the mark.
const brushShader=program(`layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUV;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aKind;out vec2 vU;out vec4 vC;flat out ivec2 vK;
void main(){gl_Position=vec4(aPos,1.);vU=aUV;vC=aCol;vK=ivec2(aKind.xy);}`,`in vec2 vU;in vec4 vC;flat in ivec2 vK;out vec4 o;
void main(){vec3 c=vC.rgb;float a=vC.a;
 if(vK.x==1){float r=length(vU);a*=r<.27?mix(1.,.4,r/.27):.4*max(0.,1.-(r-.27)/.73);}
 else if(vK.x==3){float r=length(vU);vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/13.;float d=length(fract(g)-.5);a*=smoothstep(.06,-.02,d-.62*pow(max(0.,1.-r),.7));}
 else if(vK.x==4)a*=pow(max(0.,1.-abs(vU.y)),1.5)*(1.-vU.x);
 else if(vK.x==5)a*=smoothstep(1.,.15,length(vU));
 else if(vK.x==6){float r=length(vU);a*=smoothstep(.72,.93,r)*smoothstep(1.,.95,r);}
 else if(vK.x==7)a*=smoothstep(1.,.90,length(vU));
 o=vec4(c*a,vK.y==1?0.:a);}`);
// ---- Finish: focus, bloom, blur, shock and print.
const FULL=`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const brightShader=program(FULL,`uniform sampler2D uTex;uniform float uCut;in vec2 vP;out vec4 o;void main(){vec3 s=vec3(0.);vec2 e=vec2(1./960.,1./540.);
 for(int i=0;i<4;i++){vec3 c=texture(uTex,vP+e*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));s+=c*smoothstep(uCut,1.,m)*(.35+.65*smoothstep(.12,.45,m-n));}o=vec4(s*.25,1.);}`);
const blurShader=program(FULL,`uniform sampler2D uTex;uniform vec2 uStep;in vec2 vP;out vec4 o;void main(){vec3 s=texture(uTex,vP).rgb*.16;
 float w[5]=float[](.145,.115,.080,.050,.030);for(int i=0;i<5;i++){vec2 d=uStep*(float(i)*1.7+1.2);s+=(texture(uTex,vP+d).rgb+texture(uTex,vP-d).rgb)*w[i];}o=vec4(s,1.);}`);
const finishShader=program(FULL,`uniform sampler2D uTex,uBloom,uDepth;uniform vec2 uCentre,uWhip,uFocus;uniform float uRush,uSplit,uBloomK,uDots,uSeed,uFade,uSat,uContrast,uVig;uniform vec3 uShock;uniform vec4 uFlash;uniform vec3 uShadeC,uGain;in vec2 vP;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float depth(vec2 p){return .12/max(1.-(texture(uDepth,p).r*2.-1.),.0000002);}
float circle(float z){return clamp(abs(z-uFocus.x)/z*uFocus.y*.030,0.,.0125);}
void main(){vec2 uv=vP,ar=vec2(1.7778,1.);float n=hash(gl_FragCoord.xy+uSeed);
 vec2 r=(uv-uCentre)*ar;float d=length(r);
 if(uShock.z>0.){float k=(d-uShock.x)/uShock.y;if(abs(k)<1.)uv-=normalize(r+1e-5)/ar*uShock.z*(1.-k*k)*sign(k+.25);}
 vec2 s=uWhip+(uv-uCentre)*uRush;vec3 c;
 if(uFocus.y>0.){float z0=depth(uv),c0=circle(z0);vec3 t=texture(uTex,uv).rgb;float w=1.;for(int i=0;i<26;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/26.)*.0125;vec2 p=uv+vec2(cos(a),sin(a)*1.7778)*q;float z=depth(p),k=circle(z);if(z>z0)k=min(k,c0*1.3);float m=smoothstep(q-.0012,q+.0006,k);t+=texture(uTex,p).rgb*m;w+=m;}c=t/w;}
 else if(dot(s,s)>1e-6){c=vec3(0.);for(int i=0;i<12;i++)c+=texture(uTex,uv-s*((float(i)+n)/12.-.5)).rgb;c/=12.;}else c=texture(uTex,uv).rgb;
 if(uSplit>0.){vec2 e=(uv-.5)*uSplit;c.r=mix(c.r,texture(uTex,uv+e-s*.2).r,.85);c.b=mix(c.b,texture(uTex,uv-e+s*.2).b,.85);}
 c+=texture(uBloom,uv).rgb*uBloomK;
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c*=uGain;c+=uShadeC*(1.-smoothstep(0.,.45,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uContrast);
 vec2 q=(vP-vec2(.5,.52))*vec2(1.25,1.);float v=dot(q,q);
 vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/8.5;float dotty=length(fract(g)-.5),tone=clamp((.36-l)*1.35+v*.7-.14,0.,.85)*uDots;
 c*=1.-.45*smoothstep(.09,-.05,dotty-tone*.60);
 c*=1.-uVig*smoothstep(.12,.62,v);c+=(n-.5)*.022;c=mix(c,uFlash.rgb,uFlash.a);o=vec4(c*uFade,1.);}`);
// ---- Targets.
let RW=0,RH=0;const target={};
function tex(w,h,filter=gl.LINEAR,format=gl.RGBA8){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function frameOf(t){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f}
// Picture detail as a share of 1920 x 1080. Export always uses 1.
function setDetail(q){
 const w=Math.round(W*q/2)*2,h=Math.round(H*q/2)*2;if(w===RW)return;RW=w;RH=h;
 for(const k of ['colour','depth'])if(target[k])gl.deleteRenderbuffer(target[k]);for(const k of ['scene','zed'])if(target[k])gl.deleteTexture(target[k]);
 const n=min(4,gl.getParameter(gl.MAX_SAMPLES));
 target.ms=target.ms||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target.ms);
 target.colour=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,target.colour);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,target.colour);
 target.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,target.depth);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,target.depth);
 target.scene=tex(w,h);target.zed=tex(w,h,gl.NEAREST,gl.DEPTH24_STENCIL8);if(target.flat)gl.deleteFramebuffer(target.flat);target.flat=frameOf(target.scene);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,target.zed,0);
 if(!target.b0){target.b0=tex(480,270);target.b1=tex(480,270);target.f0=frameOf(target.b0);target.f1=frameOf(target.b1);
  target.map=tex(SHADOW,SHADOW,gl.LINEAR,gl.DEPTH_COMPONENT24);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  target.sun=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target.sun);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,target.map,0);gl.drawBuffers([gl.NONE])}
}
const SHADOW=2048,blank=gl.createVertexArray(),skies=[];
function paintSkies(){for(let k=0;k<4;k++){const t=tex(2048,1024),f=frameOf(t);gl.viewport(0,0,2048,1024);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(skyPainter.p);gl.uniform1f(skyPainter.u.uKind,k);gl.bindVertexArray(blank);gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteFramebuffer(f);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);skies.push(t)}}
// ---- Camera.
let cam=null;
function look(eye,at,fov,roll=0){
 const F=norm(sub(at,eye));let R=norm(cross(F,abs(F[1])>.998?[0,0,-1]:[0,1,0])),U=cross(R,F);
 const c=cos(roll*D),s=sin(roll*D);[R,U]=[add(mul(R,c),mul(U,s)),sub(mul(U,c),mul(R,s))];
 const f=1/tan(fov*D/2);cam={E:eye,F,R,U,P:[f*H/W,f,0,0]}
}
function aimSet(u){gl.uniform3fv(u.uE,cam.E);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uF,cam.F);gl.uniform4fv(u.uP,cam.P)}
function project(p){const q=sub(p,cam.E),z=dot(q,cam.F),k=1/max(z,.02);return [(cam.P[0]*dot(q,cam.R))*k+cam.P[2],(cam.P[1]*dot(q,cam.U))*k+cam.P[3],1-.12*k,z]}
// ---- Light. One sun, one shadow colour, one rim, and the fog they sit in.
let light={};
function dress(o){light={key:norm([.60,.66,.46]),keyC:[1.05,.98,.88],shade:[.50,.58,.74],skin:[.60,.52,.56],rim:norm([-.5,.3,-.8]),rimC:[.16,.20,.22],tint:[1,1,1],bounce:[.20,.16,.12],fog:[.80,.84,.82,.0],ecl:[0,0,0,-999],cast:1,at:[0,0,0],reach:9,mono:null,sky:0,skyTint:[1,1,1],ball:[0,-1,0,1],sun:[.6,.5,.4],...o};
 const Z=light.key,X=norm(cross([0,1,0],Z)),Y=cross(Z,X),r=light.reach,cell=2*r/SHADOW,c=[floor(dot(light.at,X)/cell)*cell,floor(dot(light.at,Y)/cell)*cell,dot(light.at,Z)],d=r*3;
 light.S=new Float32Array([X[0]/r,Y[0]/r,-Z[0]/d,0,X[1]/r,Y[1]/r,-Z[1]/d,0,X[2]/r,Y[2]/r,-Z[2]/d,0,-c[0]/r,-c[1]/r,c[2]/d,1]);light.cell=cell}
// Matrices are three rows of four.
const RX=a=>{const c=cos(a*D),s=sin(a*D);return [1,0,0,0,0,c,-s,0,0,s,c,0]},RY=a=>{const c=cos(a*D),s=sin(a*D);return [c,0,s,0,0,1,0,0,-s,0,c,0]},RZ=a=>{const c=cos(a*D),s=sin(a*D);return [c,-s,0,0,s,c,0,0,0,0,1,0]},MV=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],SC=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0];
function mm(...list){return list.reduce((a,b)=>{const o=new Array(12);for(let r=0;r<12;r+=4)for(let c=0;c<4;c++)o[r+c]=a[r]*b[c]+a[r+1]*b[4+c]+a[r+2]*b[8+c]+(c===3?a[r+3]:0);return o})}
const at=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]],dir=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]];
const axes=(x,y,z,o=[0,0,0])=>[x[0],y[0],z[0],o[0],x[1],y[1],z[1],o[1],x[2],y[2],z[2],o[2]];
const ONE=[1,0,0,0,0,1,0,0,0,0,1,0];
// ---- The list of solids in this frame. Shadows are laid first, then ink, then colour.
let solids=[];const upload=new Float32Array(BONES*12);
function stamp(mesh,B=[ONE],o={}){solids.push({mesh,B,o})}
function bones(u,B){for(let i=0;i<B.length;i++)upload.set(B[i],i*12);gl.uniform4fv(u.uB,upload,0,B.length*12)}
function drawSolids(fb){
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);
 if(light.cast>0){
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.sun);gl.viewport(0,0,SHADOW,SHADOW);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(caster.p);gl.uniformMatrix4fv(caster.u.uS,false,light.S);gl.disable(gl.CULL_FACE);
  for(const s of solids)if(!s.o.ghost){bones(caster.u,s.B);gl.bindVertexArray(s.mesh.vao);gl.drawArrays(gl.TRIANGLES,0,s.mesh.n)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,RW,RH)
 }
 const {p,u}=solid;gl.useProgram(p);aimSet(u);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,target.map);gl.uniform1i(u.uMap,0);gl.uniformMatrix4fv(u.uS,false,light.S);
 set(u,'uKey',light.key);set(u,'uKeyC',light.keyC);set(u,'uShade',light.shade);set(u,'uSkinC',light.skin);set(u,'uRim',light.rim);set(u,'uRimC',light.rimC);set(u,'uBounce',light.bounce);set(u,'uEcl',light.ecl);set(u,'uFog',light.fog);set(u,'uMono',light.mono?1:0);set(u,'uLit',light.mono||[1,1,1]);
 for(const s of solids){
  const o=s.o;bones(u,s.B);gl.bindVertexArray(s.mesh.vao);set(u,'uTint',(o.tint?o.tint.map((x,i)=>x*light.tint[i]):light.tint));set(u,'uGlow',o.glow??1);set(u,'uBias',(o.bias??1.6)*light.cell);set(u,'uTwo',o.two?1:0);set(u,'uCast',o.noShade?0:light.cast);
  if(o.fog)set(u,'uFog',o.fog);
  if(o.line!==0){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);set(u,'uHull',(o.line??1)*.78*RH/H);gl.drawArrays(gl.TRIANGLES,0,s.mesh.n)}
  if(o.two)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
  set(u,'uHull',0);gl.drawArrays(gl.TRIANGLES,0,s.mesh.n);if(o.fog)set(u,'uFog',light.fog)
 }
 solids=[]
}
function sky(clock=0){
 const {p,u}=skyShader;gl.useProgram(p);aimSet(u);set(u,'uKind',light.sky);set(u,'uTint',light.skyTint);set(u,'uBall',light.ball);set(u,'uSun',norm(light.sun));set(u,'uClock',clock);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,skies[min(3,floor(light.sky))]);gl.uniform1i(u.uTex,0);
 gl.bindVertexArray(blank);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.depthFunc(gl.LESS)
}
// ---- The brush batch.
const LIMIT=90000,STRIDE=28,ink=new ArrayBuffer(LIMIT*STRIDE),inkF=new Float32Array(ink),inkC=new Uint32Array(ink);let used=0,deep=false,solidInk=false;
const brushVAO=gl.createVertexArray(),brushVBO=gl.createBuffer();
gl.bindVertexArray(brushVAO);gl.bindBuffer(gl.ARRAY_BUFFER,brushVBO);gl.bufferData(gl.ARRAY_BUFFER,ink.byteLength,gl.DYNAMIC_DRAW);
[[0,3,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,12],[2,4,gl.UNSIGNED_BYTE,true,20],[3,4,gl.UNSIGNED_BYTE,false,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],a[2],a[3],STRIDE,a[4])});
const paintbox=new Map();
function dye(c,a=1){
 if(typeof c!=='string')return ((clamp(a)*255)<<24|(clamp(c[2])*255)<<16|(clamp(c[1])*255)<<8|(clamp(c[0])*255))>>>0;
 let v=paintbox.get(c);if(!v){v=hex(c);paintbox.set(c,v)}return dye(v,a)
}
function mode(d,s=false){if(d!==deep||s!==solidInk){flush();deep=d;solidInk=s}}
function flush(){
 if(!used)return;gl.useProgram(brushShader.p);gl.bindVertexArray(brushVAO);gl.bindBuffer(gl.ARRAY_BUFFER,brushVBO);gl.bufferSubData(gl.ARRAY_BUFFER,0,inkF.subarray(0,used*7));
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
 if(deep){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(solidInk)}else gl.disable(gl.DEPTH_TEST);
 gl.drawArrays(gl.TRIANGLES,0,used);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);used=0
}
function vert(p,u,v,c,k){if(used>=LIMIT-6)flush();const i=used++*7;inkF[i]=p[0];inkF[i+1]=p[1];inkF[i+2]=p[2];inkF[i+3]=u;inkF[i+4]=v;inkC[i+5]=c;inkC[i+6]=k}
function quad(a,b,c,d,col,k=0,uv=[-1,-1,1,1],col2=col){if(used>=LIMIT-12)flush();vert(a,uv[0],uv[1],col,k);vert(b,uv[2],uv[1],col,k);vert(c,uv[2],uv[3],col2,k);vert(a,uv[0],uv[1],col,k);vert(c,uv[2],uv[3],col2,k);vert(d,uv[0],uv[3],col2,k)}
const ADD=256;
const page=(x,y)=>[x/960-1,1-y/540,0];
function poly(P,c,a=1,k=0){const v=dye(c,a),o=page(...P[0]);for(let i=2;i<P.length;i++){vert(o,0,0,v,k);vert(page(...P[i-1]),0,0,v,k);vert(page(...P[i]),0,0,v,k)}}
function spot(x,y,rx,ry,c,a,kind=1,lit=true,turn=0){if(a<=.003)return;const s=sin(turn),t=cos(turn),f=(u,v)=>page(x+u*rx*t-v*ry*s,y+u*rx*s+v*ry*t);quad(f(-1,-1),f(1,-1),f(1,1),f(-1,1),dye(c,a),kind+(lit?ADD:0))}
function glow(p,r,c,a,kind=1,squash=1,lit=true){
 if(a<=.003)return;const q=project(p);if(q[3]<.08)return;
 const x=min(3,cam.P[0]*r/q[3]),y=min(5.3,cam.P[1]*r/q[3])*squash,z=min(.9999999,q[2]-.0004*min(1,q[3]));
 quad([q[0]-x,q[1]-y,z],[q[0]+x,q[1]-y,z],[q[0]+x,q[1]+y,z],[q[0]-x,q[1]+y,z],dye(c,a),kind+(lit?ADD:0))
}
// A line through the world, w metres wide and never thinner than px pixels.
function beam(p,q,w,c,a=1,px=1.2,kind=0,lit=true,a2=a,w2=w,lift=.0002){
 let A=project(p),B=project(q);if(A[3]<.1&&B[3]<.1)return;
 if(A[3]<.1){p=lerp3(p,q,(.1-A[3])/(B[3]-A[3]));A=project(p)}else if(B[3]<.1){q=lerp3(q,p,(.1-B[3])/(A[3]-B[3]));B=project(q)}
 const dx=(B[0]-A[0])*W,dy=(B[1]-A[1])*H,l=hypot(dx,dy)||1,X=-dy/l,Y=dx/l,wa=max(px/H,cam.P[1]*w/A[3]/2),wb=max(w2?px/H:0,cam.P[1]*w2/B[3]/2),k=kind+(lit?ADD:0);
 const o=(P,s,t)=>[P[0]+X*t*s*H/W,P[1]+Y*t*s,P[2]-lift],c1=dye(c,a),c2=dye(c,a2);if(used>=LIMIT-12)flush();
 vert(o(A,1,wa),0,1,c1,k);vert(o(A,-1,wa),0,-1,c1,k);vert(o(B,-1,wb),1,-1,c2,k);vert(o(A,1,wa),0,1,c1,k);vert(o(B,-1,wb),1,-1,c2,k);vert(o(B,1,wb),1,1,c2,k)
}
function facet(P,c,a=1,kind=0,lit=false,uv){const q=P.map(project);if(q.some(v=>v[3]<.07))return;const v=dye(c,a),k=kind+(lit?ADD:0);if(q.length===4&&uv){quad(q[0],q[1],q[2],q[3],v,k,uv);return}for(let i=2;i<q.length;i++){vert(q[0],0,0,v,k);vert(q[i-1],0,0,v,k);vert(q[i],0,0,v,k)}}
const onPage=p=>{const q=project(p);return [(q[0]+1)*960,(1-q[1])*540,q[3]]};
// ---- Passes.
function open(){gl.bindFramebuffer(gl.FRAMEBUFFER,target.ms);gl.viewport(0,0,RW,RH);gl.depthMask(true);gl.clearColor(.03,.04,.07,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)}
function screen_(s,t,fb,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.useProgram(s.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(s.u.uTex,0)}
function develop(o){
 flush();const focus=o.uFocus&&o.uFocus[1]>0;
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,target.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target.flat);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);if(focus)gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
 gl.bindVertexArray(blank);for(const k of [gl.DEPTH_TEST,gl.BLEND,gl.CULL_FACE,gl.STENCIL_TEST])gl.disable(k);
 const full=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 screen_(brightShader,target.scene,target.f0,480,270);gl.uniform1f(brightShader.u.uCut,o.cut??.88);full();
 screen_(blurShader,target.b0,target.f1,480,270);gl.uniform2f(blurShader.u.uStep,1/480,0);full();
 screen_(blurShader,target.b1,target.f0,480,270);gl.uniform2f(blurShader.u.uStep,0,1/270);full();
 const {u}=finishShader;screen_(finishShader,target.scene,null,canvas.width,canvas.height);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,target.b0);gl.uniform1i(u.uBloom,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,target.zed);gl.uniform1i(u.uDepth,2);
 const v={uCentre:[.5,.5],uWhip:[0,0],uFocus:[1,0],uRush:0,uSplit:0,uBloomK:.32,uDots:.14,uSeed:0,uFade:1,uSat:1.025,uContrast:.11,uVig:.30,uShock:[0,.1,0],uFlash:[1,1,1,0],uShadeC:[0,.004,.012],uGain:[1,1,1],...o};
 for(const k in v)if(k[0]==='u')set(u,k,v[k]);
 full();gl.activeTexture(gl.TEXTURE0)
}
