// Soundtrack. A seeded stereo master in memory doubles as the export mix.
// Music runs at 144 beats per minute, ten frames to the beat, so every cut in
// the edit table is on the grid. Effects are placed by cut name, not by time.
function mixFilm(){
 const rate=32000,N=30*rate,T=2*PI,BEAT=10/24;
 const music=[new Float32Array(N),new Float32Array(N)],fx=[new Float32Array(N),new Float32Array(N)];
 let bus=fx,seed=2917,from=0;
 const start={},impactAt={};for(const c of cuts){start[c.name]=from/24;if(c.hit>=0)impactAt[c.name]=(from+c.hit)/24;from+=c.n}
 const at=(name,frames=0)=>start[name]+frames/24,hit=name=>impactAt[name],beat=n=>n*BEAT;
 function hiss(){seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1}
 function addSound(start,dur,vol,pan,fn){
   const a=Math.floor(start*rate),b=min(N,a+Math.round(dur*rate)),left=vol*sqrt(1-pan),right=vol*sqrt(1+pan),[L,R]=bus;
   for(let i=a;i<b;i++){
     const t=(i-a)/rate,q=t/dur,v=fn(t,q)*min(1,t*440,(dur-t)*55);
     if(i>=0){L[i]+=left*v;R[i]+=right*v}
   }
 }
 // Effects.
 function air(at,dur,v,pan,cut=.055,swipe=0){
   let lo=0,hi=0;
   addSound(at,dur,v,pan,(t,q)=>{const a=cut*(1+swipe*q);lo+=a*(hiss()-lo);hi+=(lo-hi)*a*.18;return (lo-hi)*sin(PI*q)**1.6})
 }
 function crackle(at,dur,v,pan,cut,fall){
   let lo=0,hi=0;
   addSound(at,dur,v,pan,t=>{lo+=cut*(hiss()-lo);hi+=(lo-hi)*cut*.12;return (lo-hi)*Math.exp(-t*fall)})
 }
 function chime(at,f,dur,v,pan=0){
   addSound(at,dur,v,pan,(t,q)=>{const p=T*f*t;return (sin(p)+.45*sin(2.01*p)+.17*sin(3.7*p)+.24*sin(.993*p))*Math.exp(-q*4.4)})
 }
 function boom(t,v=1,pan=0){
   addSound(t,1.0,v*.56,pan,x=>sin(T*(43*x+3.0*(1-Math.exp(-x*46))))*Math.exp(-x*5.6));
   crackle(t,.26,v*.95,pan,.52,26);crackle(t,.55,v*.70,-pan,.13,9)
 }
 function clang(t,v,pan){
   crackle(t,.07,v,pan,.85,55);
   for(const [i,f] of [419,1143,1652,2783].entries())chime(t+i*.0008,f,.62+i*.16,v/(8+i*2),pan)
 }
 function rush(t,v,pan){air(t-.30,.40,v*.75,-pan,.03,4);air(t-.12,.32,v*.66,pan,.09,1.2)}
 function visor(t,v){addSound(t,.62,.10*v,.05,(x,q)=>sin(T*(510*x+640*x*x))*pow(1-q,3));crackle(t,.4,.30*v,-.1,.5,12);chime(t,587.33,1.5,.10*v,.2)}
 // Instruments.
 const saw=p=>2*(p-Math.floor(p))-1;
 function kick(t,v=1){addSound(t,.30,.62*v,0,x=>sin(T*(47*x+2.5*(1-Math.exp(-x*52))))*Math.exp(-x*11));crackle(t,.03,.34*v,0,.6,120)}
 function snare(t,v=1){crackle(t,.20,.62*v,.08,.62,21);addSound(t,.13,.26*v,-.05,x=>sin(T*(196*x+1.1*(1-Math.exp(-x*60))))*Math.exp(-x*26))}
 function hat(t,v=1,pan=.3){let last=0;addSound(t,.045,.16*v,pan,x=>{const n=hiss(),h=n-last;last=n;return h*Math.exp(-x*90)})}
 function crash(t,v=1){let last=0;addSound(t,1.7,.15*v,-.15,x=>{const n=hiss(),h=n-.7*last;last=n;return h*Math.exp(-x*2.9)})}
 function tom(t,f,v,pan){addSound(t,.34,.46*v,pan,x=>sin(T*(f*x+1.2*(1-Math.exp(-x*34))))*Math.exp(-x*9.5))}
 function bass(t,f,d,v){let lp=0;addSound(t,d,.34*v,0,(x,q)=>{lp+=(.035+.20*Math.exp(-x*22))*(saw(f*x)+.6*saw(f*1.006*x)-lp);return (lp+.45*sin(T*f*x))*(1-q*.6)})}
 function brass(t,f,d,v,pan=0,bright=.24){
   let a=0,b=0;addSound(t,d,.20*v,pan,(x,q)=>{const s=saw(f*x)+saw(f*1.0055*x)+saw(f*.9945*x),c=.02+bright*min(1,x*26)*Math.exp(-x*3.1);a+=c*(s-a);b+=c*(a-b);return b*min(1,x*70)*pow(1-q,.8)})
 }
 const chord=(t,root,third,d,v,bright)=>{brass(t,root,d,v,-.1,bright);brass(t,root*1.4983,d,v*.7,.35,bright);brass(t,root*third*2,d,v*.55,-.4,bright);brass(t,root*2,d,v*.6,.2,bright)};
 function braam(t,f,d,v){for(const m of [-1,1]){brass(t,f*(1+m*.004),d,v*1.5,m*.5,.15);brass(t,2*f*(1-m*.003),d,v*.9,-m*.4,.12)}addSound(t,d,.34*v,0,(x,q)=>sin(T*f*x)*pow(1-q,1.4))}
 function arp(t,f,v,pan){addSound(t,.12,.10*v,pan,(x,q)=>(saw(f*x)*.4+sin(T*f*x)+.4*sin(T*2*f*x))*Math.exp(-x*22))}
 function riser(t,d,v){
   let lo=0;addSound(t,d,.42*v,0,(x,q)=>{const a=.02+.5*q*q;lo+=a*(hiss()-lo);return lo*q*q});
   for(const m of [-1,1])addSound(t,d,.085*v,m*.5,(x,q)=>saw(110*(1+m*.004)*x*(1+.75*q))*q*q*q)
 }
 function roll(b,n,v){const m=n*8;for(let i=0;i<m;i++)snare(beat(b+i/8),v*(.10+.58*(i/m)**2))}
 const D=36.708,F=43.654,A=55,Bb=29.135,C=32.703,G=48.999,minor=1.1892,major=1.2599;
 // One bar of drive. kind 0 is muted, 1 is full, 2 adds the double-time snare.
 function drive(b,n,root,kind,v=1){
   for(let i=0;i<n*4;i++){
     const t=beat(b+i/4),s=i%16,step=[1,1,2,1,1,1.4983,1,2,1,1,2,1,1.1892,1,1.4983,1][s];
     bass(t,root*step*(root<34?2:1),.11,v*(i%4===0?1:.68)*(kind?1:.62));
     if(kind||i%2===0)hat(t,v*(i%4===2?1:.5),i%2?.35:-.3);
     if(s===0||s===8||(kind&&(s===6||s===11)))kick(t,v*(kind?1:.6));
     if(kind&&(s===4||s===12||(kind===2&&(s===14||s===15||s===7))))snare(t,v*(s===4||s===12?.85:.34))
   }
 }
 bus=music;
 // The roof. A low pulse until the visor wakes, then the clock starts.
 for(const m of [-1,1])addSound(0,beat(22),.050,m*.5,(x,q)=>(sin(T*D*2*(1+m*.002)*x)+.5*sin(T*D*3*x)+.25*sin(T*D*4*(1-m*.003)*x))*min(1,x*.8)*(.72+.28*sin(T*x/BEAT/2)));
 for(let i=0;i<8;i++){kick(beat(i),.42+.03*i);kick(beat(i+.25),.20)}
 braam(beat(8),D,1.9,.9);crash(beat(8),.7);
 drive(8,6,D,0,.80);
 // The leap builds, stops for a breath, and lands on beat 22.
 riser(beat(14),beat(7.6),1);drive(14,4,Bb,0,.9);for(let i=0;i<8;i++)tom(beat(18+i*.4),[110,98,82,73][i%4],.45+.05*i,i%2?.5:-.5);roll(20,1.6,.9);
 chord(beat(15.5),D*2,minor,.75,.8);chord(beat(18.5),Bb*2,major,.7,.75);
 braam(beat(22),D,2.4,1.2);crash(beat(22),1.2);
 drive(23,3,D,1);drive(26,2,Bb,1);
 for(const [b,r,q] of [[24,D,minor],[25.5,D,minor],[26,Bb,major],[27.5,C,major]])chord(beat(b),r*2,q,.42,.85);
 drive(28,4,F,1);drive(32,2.5,C,1);
 for(const [b,r,q] of [[28,F,major],[29,F,major],[30.5,C,major],[32,D,minor],[34,A,major]])chord(beat(b),r*2,q,.40,.80);
 for(let i=0;i<26;i++)arp(beat(28+i/4),[293.66,349.23,440,587.33,440,349.23][i%6],.9,sin(i)*.6);
 // The warehouse. Drums drop to a hush, then the power goes.
 drive(34.5,5.5,D,0,.85);
 for(const m of [-1,1])addSound(beat(40),beat(8),.075,m*.6,(x,q)=>(sin(T*D*(1+m*.004)*x)+.5*sin(T*D*2.997*x)+.3*sin(T*A*2*x))*min(1,x*3)*(1-.3*q));
 for(let i=0;i<4;i++){kick(beat(40.5+i),.50);kick(beat(40.75+i),.26)}
 braam(beat(44),D,1.7,.95);crash(beat(44),.6);riser(beat(44),beat(3.7),1.05);roll(45.7,2,.9);
 // The fight.
 braam(beat(48),D,1.8,1.1);crash(beat(48),1.1);
 drive(49,3,D,2,1.05);drive(52,2,Bb,2,1.05);drive(54.75,2.25,G,2,1.05);
 for(const [b,r,q] of [[49.5,D,minor],[50.5,D,minor],[51,D,minor],[52.5,Bb,major],[53.5,A,major],[54,D,minor],[56,G,minor]])chord(beat(b),r*2,q,.36,.9);
 for(let i=0;i<30;i++)arp(beat(49+i/4),[587.33,440,698.46,587.33,440,349.23,466.16,587.33][i%8],1,sin(i*2)*.6);
 // Four panels, four stabs, then everyone runs.
 for(const [i,r] of [D,F,G,A].entries()){chord(beat(57+i),r*2,i===3?major:minor,.62,1.1,.30);kick(beat(57+i),1.1);snare(beat(57+i),.8);crash(beat(57+i),.35+.15*i);tom(beat(57.5+i),92,.6,-.4);tom(beat(57.75+i),73,.7,.4)}
 drive(61,3,D,2,1.08);chord(beat(61),D*2,minor,.4,.9);chord(beat(62),F*2,major,.4,.9);chord(beat(63),A*2,major,.4,.9);
 braam(beat(64),Bb,1.4,.95);drive(64,3,Bb,0,1);drive(67,1.5,A,1,1);
 roll(68,1.75,1);riser(beat(66),beat(3.75),1.1);
 braam(beat(70),D,.95,1.5);crash(beat(70),1.4);kick(beat(70),1.3);chord(beat(70),D*2,minor,.9,1.2,.32);
 bus=fx;
 // Wind outside, then the air of the building.
 for(let i=0;i<7;i++){air(i*1.7-1.2,3.6,.30,i%2?.6:-.6,.014+.016*rand(i));air(i*1.7-.8,3.2,.030,i%2?-.8:.8,.58)}
 air(at('skylight'),6,.16,.35,.03);air(at('eyes'),12,.13,-.35,.04);
 for(const n of ['vigil','rise']){const t=at(n,n==='vigil'?20:10);crackle(t,.30,.55,.5,.7,14);crackle(t+.05,1.6,.95,.2,.035,2.4);boom(t+.06,.34,.3)}
 // Every cut moves some air. The bigger moves move more.
 for(const c of cuts)rush(start[c.name]+.02,.20+.42*c.whip+.30*c.burst+.24*c.streak,sin(start[c.name]*3)*.6);
 visor(hit('ignite'),1.2);boom(hit('ignite'),.55);chime(at('crest'),440,1.1,.07,-.2);
 for(const n of ['guard-red','guard-olive','look-up'])clang(at(n,2),.20,n==='guard-red'?-.5:.5);
 rush(at('moon'),.9,-.5);air(at('dive'),.86,.85,0,.05,7);
 boom(hit('land'),1.45);clang(hit('land'),.35,-.3);
 for(const [k,v,p] of [[11,.50,-.6],[15,.46,.6]])boom(at('land',5+k),v,p);
 clang(at('land',23),.26,-.6);clang(at('land',29),.22,.6);
 clang(hit('aim'),.85,.3);crackle(hit('aim'),.5,.75,.2,.4,9);rush(hit('aim')+.1,.8,.6);
 addSound(at('reel'),1.22,.075,.2,(t,q)=>sin(PI*q)*(sin(T*(187*t+260*t*t))+.31*sin(T*1127*t))*(.65+.35*sin(t*91)));
 for(let i=0;i<22;i++)crackle(at('reel')+i*.054,.03,.26,.27,.5,90);
 boom(hit('skylight'),.50);clang(hit('skylight'),.22,.2);
 clang(at('weapon',2),.24,-.2);clang(at('weapon',9),.30,.3);boom(hit('case'),.55);clang(hit('case'),.60,.1);
 for(const [i,k] of [2,4,6].entries()){boom(at('lights-out',k),.40+.12*i,i-1>0?.4:-.4);crackle(at('lights-out',k),.16,.55,.4-.4*i,.7,24)}
 addSound(at('lights-out',6),.9,.13,0,(t,q)=>sin(T*(210*t-95*t*t))*(1-q)**2);
 // The beacon and its horn turn together, every thirty-six frames.
 for(let n=432;n<690;n+=36)addSound(n/24,.52,.045,n%72?.5:-.5,(t,q)=>(sin(T*311*t)+.5*sin(T*622*t)+.3*saw(311*t))*sin(PI*q));
 visor(hit('eyes'),1.3);rush(at('drop',4),1,.5);
 boom(hit('floor'),1.25);rush(at('swing',8),1.1,.5);
 clang(hit('block'),1.15,.2);boom(hit('block'),.85,.1);visor(at('glare'),.6);
 rush(at('wind-up',7),.9,-.4);boom(hit('hit'),1.55);crackle(hit('hit'),.22,1.0,.1,.33,19);
 clang(at('hit',14),.30,.5);boom(at('crash',3),.75,.5);clang(at('crash',6),.42,.6);
 for(let i=0;i<4;i++){air(at('panels',i*10)-.10,.14,.42,.5-i*.33,.45);boom(at('panels',i*10),.55+.1*i)}
 for(const n of ['charge-hood','charge-olive'])for(let i=0;i<3;i++)boom(at(n,1+i*3.8),.34+.1*i,n==='charge-hood'?-.4:.4);
 air(at('turn'),.5,.8,-.3,.12);for(let i=0;i<6;i++)boom(at('standoff',3+i*4.6),.22+.03*i,i%2?.5:-.5);
 visor(at('stare',1),.9);rush(at('splash-page',8),1,.4);
 boom(hit('splash-page'),1.6);clang(hit('splash-page'),.7,.1);
 // Mix. Hits punch a short hole in the music, and each stop is a real stop.
 const L=new Float32Array(N),R=new Float32Array(N),duck=new Float32Array(N).fill(1);
 const press=(t,depth,back)=>{const a=Math.floor(t*rate);for(let i=max(0,a);i<min(N,a+back*rate);i++)duck[i]=min(duck[i],1-depth*(1-(i-a)/(back*rate))**1.5)};
 for(const [n,d] of [['ignite',.35],['land',.45],['floor',.40],['block',.72],['hit',.72],['splash-page',.25]])press(hit(n),d,.42);
 for(const n of ['land','floor','splash-page']){const a=Math.floor((hit(n)-.105)*rate),b=Math.floor((hit(n)-.004)*rate);for(let i=a;i<b;i++)duck[i]*=.06}
 // Lift everything above the sub so the score still drives on laptop speakers.
 let la=0,ra=0,lb=0,rb=0;
 for(let i=0;i<N;i++){
   const l=.66*music[0][i]*duck[i]+.62*fx[0][i],r=.66*music[1][i]*duck[i]+.62*fx[1][i];
   la+=.040*(l-la);ra+=.040*(r-ra);lb+=.38*(l-lb);rb+=.38*(r-rb);
   L[i]=.62*la+1.75*(l-la)+1.5*(l-lb);R[i]=.62*ra+1.75*(r-ra)+1.5*(r-rb)
 }
 // Cross-fed early reflections and a short stereo tail.
 for(let i=0;i<N;i++){
   const v=.80*clamp((30-i/rate)*8);
   if(i>7103){const l=L[i],r=R[i];L[i]=l+.14*R[i-4863]+.09*L[i-7103];R[i]=r+.12*L[i-6151]+.08*R[i-3181]}
   music[0][i]=Math.tanh(1.25*L[i])*v;music[1][i]=Math.tanh(1.25*R[i])*v
 }
 return {rate,L:music[0],R:music[1]}
}
