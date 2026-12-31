// Soundtrack. A seeded stereo master in memory doubles as the export mix.
// Each event is placed against the same sample clock, including on seek.
function mixFilm(){
 const rate=32000,N=30*rate,T=2*PI,L=new Float32Array(N),R=new Float32Array(N);
 let seed=2917;
 function hiss(){seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1}
 function addSound(start,dur,vol,pan,fn){
   const a=Math.floor(start*rate),b=Math.min(N,a+Math.round(dur*rate)),left=vol*sqrt(1-pan),right=vol*sqrt(1+pan);
   for(let i=a;i<b;i++){
     const t=(i-a)/rate,q=t/dur;
     let v=fn(t,q)*min(1,t*440,(dur-t)*55);
     if(i>=0){L[i]+=left*v;R[i]+=right*v}
   }
 }
 const cue=s=>film.findIndex(f=>f[0].shot===s)/24;
 function air(at,dur,v,pan,cut=.055,swipe=0){
    let lo=0,hi=0;
    addSound(at,dur,v,pan,(t,q)=>{
      let a=cut*(1+swipe*q);
      lo+=a*(hiss()-lo);hi+=(lo-hi)*a*.18;
      return (lo-hi)*sin(PI*q)**1.6
    })
 }
 function bass(at,f,dur,v,pan=0){
    addSound(at,dur,v,pan,(t,q)=>{
      let p=T*t*f+.17*sin(7*t),env=min(1,t*26)*pow(1-q,1.8);
      return env*(sin(p)+.35*sin(2.003*p)+.17*sin(3*p+.03*sin(p*4))+.08*sin(5.03*p))
    })
 }
 function chime(at,f,dur,v,pan=0){
    addSound(at,dur,v,pan,(t,q)=>{
      const p=T*f*t;
      return (sin(p)+.45*sin(2.01*p)+.17*sin(3.7*p)+.24*sin(.993*p))*Math.exp(-q*4.4)
    })
 }
 function impact(t,v=1,pan=0){
    addSound(t,.85,v*.51,pan,(x,q)=>sin(T*(47*x+2.82*(1-Math.exp(-x*49))))*Math.exp(-x*7.3));
    air(t-.022,.12,v*.61,pan,.49);
    air(t-.06,.33,v*.33,pan,.12);
    bass(t+.035,36.7,1.14,v*.25)
 }
 function clang(t,v,pan){
    air(t-.012,.048,v,pan,.85);
    for(let [i,f] of [419,1143,1652,2783].entries())chime(t+i*.0008,f,.62+i*.16,v/(10+i*2),pan)
 }
 function rush(t,v,pan){
   air(t-.50,.56,v*.75,-pan,.025,4);
   air(t-.18,.47,v*.66,pan,.083,1.2);
   air(t-.08,.2,v*.25,pan,.35)
 }
 // Wind, cloth, distant traffic and a port foghorn.
 for(let i=0;i<13;i++){
   air(i*1.46-1.5,4.1,.4,i%2?.63:-.63,.012+.018*rand(i));
   air(i*1.43-1.3,4.7,.036,i%2?-.83:.83,.58)
 }
 for(let t of [.83,2.52,4.4,5.44,9.07,11.49,12.16,12.81,14.34,16.9,17.44,18.62,24.19,25.37]){
   air(t-.2,.52,.28,-.37,.13);air(t,.175,.18,.34,.19)
 }
 addSound(.24,3.7,.09,-.54,(t,q)=>sin(PI*q)**2*(sin(T*73.4*t)+.38*sin(T*110.1*t)+.11*sin(T*147.18*t)));
 // Bowed pedal and detuned fifths. The final phrase doubles the pulse.
 const chord=[[0,36.708],[4,43.654],[8,32.703],[11,36.708],[14,27.5],[16.25,38.891],[19,36.708],[22.75,29.135],[25.67,36.708],[28.79,27.5]];
 for(let i=0;i<chord.length;i++){
    const [at,f]=chord[i],d=(chord[i+1]?.[0]||29.83)-at;
    for(let m of [-1,1])addSound(at-.25,d+.65,.085,m*.57,(t,q)=>{
       let p=T*f*t*(1+m*.002),h=sin(PI*q)**.66;
       return h*(sin(p)+.57*sin(3*p)+.22*sin(6*p+.6*sin(t*3.7))+.15*sin(4*p)+.08*sin(10*p))*(.88+.12*sin(t*6))
    })
 }
 for(let i=0;i<23;i++){
   let t=3.5+i*.5;
   bass(t,i%4===3?55:36.7,.32,i%4===0?.16:.085);
   if(i%2===0)air(t-.025,.077,.14,i%4?.3:-.3,.25)
 }
 for(let i=0;i<40;i++){
   let t=19+i*.265625;
   bass(t,[73.416,55,73.416,77.782,73.416,55,65.406,55][i%8],.43,.061+(i%4===0?.057:0),sin(i)*.28);
   if(i%4===0)bass(t,36.708,.88,.16);
   if(i>23)air(t-.048,.083,.15,sin(i)*.59,.27);
 }
 for(let [t,f] of [[1.24,293.66],[3.56,220],[5.76,349.23],[6.8,440],[8,233.08],[11.3,146.83],[14.15,220],[18.59,440],[23.68,293.66],[24.3,587.33],[28.82,155.56]])chime(t,f,2.85,.085,sin(t)*.54);
 // Visor, footfalls, jumps, cable reel and the warehouse.
 for(let t of [6.66,24.17]){
    addSound(t,.62,.07,.05,(x,q)=>sin(T*(510*x+640*x*x))*pow(1-q,3));air(t,.38,.12,.4,.5)
 }
 for(let t of [9.13,9.71,10.27,11.27,15.27,19.9,20.46,26.85,27.2,28.96,29.19,29.39,29.57]){
    impact(t,.23,sin(t)*.55);air(t,.19,.21,sin(t)*.55,.29)
 }
 for(let t of [cue(1),cue(2)+.55,cue(3)+.5,cue(5)+.27,cue(9)-.1,cue(10)+.50,cue(11),29.75])impact(t,t===14?1.18:.7);
 for(let [t,v,m] of [[5.1,.51,-.6],[11.73,1.1,.54],[13.97,1.2,.4],[17.56,.82,-.52],[18.78,.87,.15],[21.53,.27,.55],[23.64,.48,-.51],[25.98,1,.65],[26.53,.73,-.59],[27.4,.65,.42],[27.94,.99,.61],[28.88,.44,-.57]])rush(t,v,m);
 for(let t of [14.1,14.31]){impact(t,.51,t===14.1?-.59:.52);air(t,.44,.29,.1,.52)}
 clang(14.54,.36,.66);clang(16.56,.54,-.34);clang(16.84,.92,.39);
 addSound(16.83,1.48,.07,.2,(t,q)=>sin(PI*q)*(sin(T*(187*t+214*t*t))+.31*sin(T*1127*t))*(.65+.35*sin(t*91)));
 for(let i=0;i<21;i++)air(16.9+i*.054,.039,.13,.27,.39);
 air(18.33,4.6,.17,.38,.031);air(21.36,6.8,.15,-.38,.06);
 for(let t of [19.24,20.13,21.83,22.37,22.48,25.55,27.42,28.55,28.79])clang(t,t===27.42?.96:.36,sin(t)*.46)
 impact(22.37,.29);impact(27.43,.71);impact(27.94,.95);impact(28.53,.6,.57);
 // Cross-fed early reflections and a short stereo tail.
 for(let i=0;i<N;i++){
   const v=.76*clamp((30-i/rate)*8);
   if(i>7103){L[i]+=.20*R[i-4863]+.14*L[i-7103];R[i]+=.17*L[i-6151]+.10*R[i-3181]}
   L[i]=Math.tanh(1.54*L[i])*v;R[i]=Math.tanh(1.54*R[i])*v
 }
 return {rate,L,R}
}
