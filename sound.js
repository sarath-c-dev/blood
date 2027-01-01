// The score and every effect, mixed in memory. 180 beats a minute at 24 frames
// a second makes a beat 8 frames and a bar 32, the same grid as the edit.
// Music follows the acts. Effects follow the cuts by name, so a re-edit keeps
// sound and picture together. This function also runs alone in a worker.
function mixFilm(){
 // A sine table. The mix needs tens of millions of them.
 const TAB=new Float32Array(8192);for(let i=0;i<8192;i++)TAB[i]=Math.sin(i*PI/4096);const sin=x=>TAB[(x*1303.7972938)&8191];
 const rate=32000,T=2*PI,start={},struck={},order=[];let total=0;
 for(const c of cuts){start[c.name]=total/24;if(c.hit>=0)struck[c.name]=(total+c.hit)/24;order.push([c,total/24]);total+=c.n}
 const N=Math.round(total/24*rate),L=new Float32Array(N),R=new Float32Array(N),BEAT=1/3,BAR=4/3,S16=BEAT/4;
 let seed=2917;const hiss=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1},saw=p=>2*(p-floor(p))-1;
 // Every sound is rendered once and reused.
 const kept={};
 function make(key,dur,gen){let b=kept[key];if(b)return b;const n=floor(dur*rate),s={a:0,b:0,c:0,z:0};b=kept[key]=new Float32Array(n);for(let i=0;i<n;i++){const t=i/rate;b[i]=gen(t,t/dur,s)*min(1,t*900,(dur-t)*70)}return b}
 function put(b,t,v,pan=0){const o=floor(t*rate),l=v*sqrt(1-pan),r=v*sqrt(1+pan);for(let i=max(0,-o),n=min(b.length,N-o);i<n;i++){L[o+i]+=l*b[i];R[o+i]+=r*b[i]}}
 const noise=(s,cut)=>{s.a+=cut*(hiss()-s.a);s.b+=(s.a-s.b)*cut*.16;return s.a-s.b};
 // ---- Drums.
 const kick=()=>make('kick',.32,(t,q,s)=>sin(T*(46*t+2.8*(1-exp(-t*56))))*exp(-t*10.5)+.5*noise(s,.6)*exp(-t*150)),
  snare=()=>make('snare',.24,(t,q,s)=>1.15*noise(s,.66)*exp(-t*17)+.42*sin(T*(192*t+1.2*(1-exp(-t*62))))*exp(-t*25)),
  ghost=()=>make('ghost',.10,(t,q,s)=>noise(s,.5)*exp(-t*42)),
  hat=()=>make('hat',.05,(t,q,s)=>{const n=hiss(),h=n-s.z;s.z=n;return h*exp(-t*85)}),
  ride=()=>make('ride',.22,(t,q,s)=>{const n=hiss(),h=n-s.z;s.z=n;return (h*.5+.4*sin(T*5170*t)*sin(T*3310*t))*exp(-t*19)}),
  crash=()=>make('crash',2.2,(t,q,s)=>{const n=hiss(),h=n-.72*s.z;s.z=n;return h*exp(-t*2.3)}),
  tom=f=>make('tom'+f,.36,(t,q,s)=>sin(T*(f*t+1.3*(1-exp(-t*36))))*exp(-t*9)+.2*noise(s,.3)*exp(-t*60)),
  tick=()=>make('tick',.03,(t,q)=>sin(T*1900*t)*exp(-t*170));
 // ---- Voices.
 const sub=(f,d)=>make('sub'+f+'_'+d,d,(t,q)=>(sin(T*f*t)+.25*sin(T*2*f*t))*(1-q*.5)),
  reese=(f,d)=>make('reese'+f+'_'+d,d,(t,q,s)=>{const c=.05+.16*exp(-t*7)+.05*sin(t*19);s.a+=c*(saw(f*t)+saw(f*1.011*t)+.7*saw(f*.5*t)-s.a);s.b+=.5*(s.a-s.b);return s.b*(1-q*.55)}),
  brass=(f,d,k=.22)=>make('brass'+f+'_'+d+k,d,(t,q,s)=>{const c=.018+k*min(1,t*24)*exp(-t*2.8);s.a+=c*(saw(f*t)+saw(f*1.0057*t)+saw(f*.9943*t)-s.a);s.b+=c*(s.a-s.b);return s.b*min(1,t*60)*pow(1-q,.8)}),
  pad=(f,d)=>make('pad'+f+'_'+d,d,(t,q)=>{const w=1+.0025*sin(t*31);return (sin(T*f*w*t)+.5*sin(T*2.003*f*t)+.26*sin(T*3*f*t+sin(t*5))+.12*sin(T*4.99*f*t))*sin(PI*min(1,q*1.02))**.55}),
  pluck=f=>make('pluck'+f,.17,t=>(.45*saw(f*t)+sin(T*f*t)+.45*sin(T*2*f*t))*exp(-t*19)),
  bell=(f,d)=>make('bell'+f+'_'+d,d,(t,q)=>(sin(T*f*t)+.45*sin(T*2.01*f*t)+.17*sin(T*3.7*f*t)+.24*sin(T*.993*f*t))*exp(-q*4.6)),
  sweep=d=>make('sweep'+d,d,(t,q,s)=>{s.a+=(.015+.5*q*q)*(hiss()-s.a);return s.a*q*q*1.3+.30*saw(92*t*(1+.9*q))*q*q*q});
 const D2=73.416,Eb=77.782,F=87.307,G=97.999,A=110,Bb=116.541,C=65.406,minor=1.1892,major=1.2599;
 function chord(t,f,third,d,v,k){put(brass(f,d,k),t,v,-.1);put(brass(f*1.4983,d,k),t,v*.62,.35);put(brass(f*2*third,d,k),t,v*.5,-.42);put(brass(f*2,d,k),t,v*.5,.2)}
 function braam(t,f,d,v){put(brass(f/2,d,.15),t,v*1.5,-.4);put(brass(f*.502,d,.15),t,v*1.5,.4);put(brass(f,d,.12),t,v*.9,0);put(sub(f/2,d),t,v*.42,0)}
 const roll=(end,beats,v)=>{const n=beats*8;for(let i=0;i<n;i++)put(snare(),end-(n-i)*BEAT/8,v*(.10+.62*(i/n)**2),i%2?.12:-.12)};
 const rise=(end,d,v)=>put(sweep(d),end-d-.03,v,0);
 // ---- Grooves, one bar at a time.
 const step=(b,i)=>b*BAR+i*S16;
 function breaks(b,root,k=1,busy=0){
  for(const i of [0,10])put(kick(),step(b,i),.78*k);if(busy||b%2)put(kick(),step(b,b%4===3?7:3),.42*k);
  for(const i of [4,12])put(snare(),step(b,i),.68*k,.04);for(const i of busy?[7,9,14,15]:[7,15])put(ghost(),step(b,i),.40*k,-.2);
  for(let i=0;i<16;i+=busy?1:2)put(hat(),step(b,i),(i%4===2?.30:.15)*k,i%3?.4:-.35);if(busy)for(let i=2;i<16;i+=4)put(ride(),step(b,i),.17*k,.45);
  for(const [i,n,m] of [[0,3,1],[3,2,1],[6,2,1.4983],[8,2,1],[10,3,2],[14,2,b%4===3?1.4983:1.1892]])put(reese(+(root/2*m).toFixed(2),+(n*S16).toFixed(3)),step(b,i),.40*k,0);
  put(sub(root/2,.5),step(b,0),.34*k)
 }
 function creep(b,root,k=1){for(const i of [0,6])put(kick(),step(b,i),.34*k);put(tick(),step(b,4),.30*k,.5);put(tick(),step(b,12),.24*k,-.5);for(let i=0;i<16;i+=2)put(hat(),step(b,i),(i%8===6?.14:.06)*k,i%4?.4:-.4);put(sub(root/2,.9),step(b,0),.40*k);put(reese(root/2,.17),step(b,11),.16*k)}
 function march(b,root,k=1){for(const [i,f,v] of [[0,82,.9],[3,98,.5],[6,82,.6],[8,73,.9],[11,98,.5],[13,110,.45],[14,98,.55]])put(tom(f),step(b,i),v*.62*k,i%2?.4:-.35);put(kick(),step(b,0),.7*k);put(kick(),step(b,8),.55*k);put(sub(root/2,1.2),step(b,0),.36*k)}
 const run=(b,notes,v)=>{for(let i=0;i<16;i++)put(pluck(notes[i%notes.length]),step(b,i),v*(i%4?.75:1),sin(i*2.1+b)*.6)};
 const dm=[293.66,349.23,440,587.33,440,349.23,466.16,440],hi=[587.33,440,698.46,587.33,880,698.46,466.16,587.33];
 const bars=(a,b,f)=>{for(let i=a;i<b;i++)f(i,i-a)},wheel=[D2,D2,Bb/2,C];
 const at=(n,f=0)=>start[n]+f/24,hit=n=>struck[n],barOf=t=>t/BAR;
 // ---- Act one. A pulse under the rain, until the visor wakes.
 for(const f of [D2/2,D2,A/2])put(pad(f,17),-.3,.085,f===D2?.4:-.3);
 bars(0,4,b=>{put(kick(),step(b,0),.36);put(kick(),step(b,2),.20);put(sub(D2/2,1.1),step(b,0),.26)});
 rise(hit('ignite'),1.6,.42);braam(hit('ignite'),D2,2.2,.62);put(crash(),hit('ignite'),.16);
 bars(5,9,(b,i)=>{creep(b,wheel[i%4],1);run(b,dm,.060+.012*i)});
 chord(at('red'),D2,minor,.5,.42);chord(at('olive'),F,major,.5,.42);chord(at('hood'),Eb,major,.8,.55);
 for(const f of [D2,A,D2*2,F*2])put(pad(f,1.9),at('moon'),.13,f>100?.4:-.3);put(bell(880,2),at('moon'),.10,.3);
 {const e=hit('impact');rise(e,2.6,.62);roll(e-.12,6,.62);for(let i=0;i<8;i++)put(tom([110,98,82,73][i%4]),e-1.45+i*.165,.30+.05*i,i%2?.5:-.5)}
 // ---- Act two. The drop.
 braam(hit('impact'),D2,2.6,.95);put(crash(),hit('impact'),.26);
 bars(14,23,(b,i)=>{breaks(b,wheel[i%4],.95,i>3?1:0);if(i%2===0)chord(step(b,0),wheel[i%4]*(wheel[i%4]<60?2:1),i%4===2?major:minor,.34,.44);if(i>3)run(b,dm,.085)});
 chord(at('alone'),D2,minor,1.6,.60);put(crash(),at('runners'),.14);bars(23,24,b=>breaks(b,A/2*2,.8,1));
 // ---- Act three. Quiet feet.
 bars(24,31,(b,i)=>creep(b,[D2,D2,Eb,D2][i%4],.95));for(const f of [D2/2,D2,Eb])put(pad(f,9),at('mantle'),.075,f===Eb?.5:-.3);
 for(const n of ['lamp-one','lamp-two','lamp-three'])braam(at(n),D2/2*[1,1.0595,1.1225][n==='lamp-one'?0:n==='lamp-two'?1:2],.5,.55);
 rise(hit('awake'),.9,.35);braam(hit('awake'),D2,1.4,.62);roll(at('arena'),4,.55);rise(at('arena'),2,.45);
 // ---- Act four. One against five.
 braam(at('arena'),D2,1.4,.7);put(crash(),at('arena'),.24);
 bars(34,42,(b,i)=>{breaks(b,[D2,D2,F,Eb][i%4],1.05,1);run(b,i%2?hi:dm,.080);if(i%2)chord(step(b,8),[D2,D2,F,Eb][i%4],i%4===2?major:minor,.30,.46)});
 [D2,F,G,A].forEach((f,i)=>{const t=at('panels',i*8);chord(t,f,i===3?major:minor,.42,.85,.3);put(kick(),t,1);put(snare(),t,.7);put(crash(),t,.10+.05*i);put(tom(92),t+BEAT*.5,.5,-.4)});
 chord(at('panels',32),A,major,.6,.8,.32);put(crash(),at('panels',32),.2);bars(43,45,b=>breaks(b,D2,1.05,1));
 rise(hit('quake'),1.5,.62);roll(hit('quake')-.12,3,.55);braam(hit('quake'),D2,2.6,1.05);put(crash(),hit('quake'),.28);
 bars(48,50,b=>creep(b,D2,1));
 bars(50,54,(b,i)=>{breaks(b,[Eb,D2,Eb,F][i],1.02,1);run(b,hi,.07)});
 // He falls, and the music goes with him.
 for(const f of [D2/2,Eb/2])put(pad(f,5),at('silence'),.085,f===D2/2?-.4:.4);
 rise(hit('again'),1.4,.40);braam(hit('again'),D2,1.8,.75);bars(56,58,(b,i)=>{march(b,D2,.6+.25*i)});rise(at('storm'),1.1,.45);roll(at('storm'),2,.5);
 // ---- Act five. The roof.
 braam(at('storm'),D2,2.0,.85);for(const f of [D2,A,D2*2])put(pad(f,4.6),at('storm'),.12,f===A?.5:-.3);
 {const a=Math.ceil(barOf(at('storm'))),z=floor(barOf(at('midair')));bars(a,z+1,(b,i)=>march(b,i%2?Eb:D2,.62+.07*i))}
 rise(hit('midair'),1.6,.6);roll(hit('midair')-.12,3,.55);braam(hit('midair'),D2,2.4,1.05);put(crash(),hit('midair'),.28);for(const f of [D2*2,A*2,F*4])put(pad(f,2.1),hit('midair')+.1,.085,f>300?.5:-.4);
 {const a=Math.ceil(barOf(at('x-block'))-.01),z=floor(barOf(at('disarm')));bars(a,z,(b,i)=>{breaks(b,[D2,D2,Bb/2,C,D2,Eb][i%6],1.08,1);run(b,i%2?hi:dm,.095);if(i%2===0)chord(step(b,0),[D2,D2,Bb,C*2,D2,Eb][i%6],minor,.32,.46)})}
 put(pad(D2/2,3.2),at('kneels'),.12);put(bell(1174.7,3),at('kneels'),.075,.2);rise(hit('catch'),1.6,.55);braam(hit('catch'),D2,1.8,1.0);put(crash(),hit('catch'),.24);
 rise(at('m1'),.62,.5);{const t0=at('m1'),n=Math.round((at('windup')-t0)/S16);for(let i=0;i<n;i++){const t=t0+i*S16;put(i%4===2?snare():kick(),t,i%4===2?.6:.58);put(hat(),t,.26,i%2?.4:-.4);put(reese(+((i%16<8?D2:F)/2).toFixed(2),.08),t,.40);put(pluck(hi[i%8]),t,.11,sin(i)*.6)}[D2,F,G,A].forEach((f,i)=>chord(t0+i*BEAT*4,f,minor,.34,.55))}
 rise(hit('final'),1.1,.8);braam(hit('final'),D2,3.4,1.35);put(crash(),hit('final'),.34);put(kick(),hit('final'),1.2);chord(hit('final'),D2*2,minor,1.8,.7,.3);
 for(const f of [D2*2,A*2,D2*4,F*4])put(pad(f,3.6),hit('final')+.12,.085,sin(f));
 // ---- Act six. Rain, breath, and the name.
 [[Bb,major],[F,major],[C*2,major],[D2,minor]].forEach(([f,m],i)=>{const t=at('settle')+i*2.05;for(const [k,p] of [[.5,-.2],[1,.3],[1.4983,-.45],[2*m,.5]])put(pad(+(f*k).toFixed(2),2.7),t,.105,p);put(bell(f*4,2.4),t,.050,i%2?.4:-.4);put(kick(),t,.30);put(kick(),t+BEAT*2,.16)});
 for(const [f,k] of [[Bb,major],[D2*2,minor]])for(const j of [1,1.4983,k*2])put(pad(+(f*j).toFixed(2),2.6),at('moon-again')+(f===Bb?0:1.15),.115,sin(j*5));
 rise(hit('title'),1.4,.55);roll(hit('title')-.1,3,.42);braam(hit('title'),D2,3.6,1.15);put(crash(),hit('title'),.30);chord(hit('title'),D2*2,minor,2.6,.55,.24);for(const f of [D2,A,D2*2,F*2])put(pad(f,5),hit('title')+.1,.105,sin(f));
 for(let i=0;i<4;i++)put(kick(),hit('title')+1.33*(i+1),.34-.06*i);
 // ---- Duck the music under the blows, and let it stop where the story stops.
 const cutouts=[[hit('impact')-.115,hit('impact')],[hit('quake')-.11,hit('quake')],[hit('midair')-.11,hit('midair')],[hit('final')-.13,hit('final')],[hit('title')-.08,hit('title')]],fades=[[at('hurt-d',6),at('silence',4),at('again',4)],[hit('disarm')+.05,at('kneels',4),at('raises',6)]];
 for(const [a,b] of cutouts)for(let i=floor(a*rate),e=floor(b*rate)-60;i<e;i++){L[i]*=.05;R[i]*=.05}
 for(const [a,b,c] of fades)for(let i=floor(a*rate),e=floor(c*rate);i<e;i++){const t=i/rate,k=t<b?mixTo(1,.42,(t-a)/(b-a)):.42;L[i]*=k;R[i]*=k}
 function mixTo(a,b,u){return a+(b-a)*min(1,max(0,u))}
 for(const [c,s] of order)if(c.hit>=0&&(c.strike||c.shock)){const t=s+c.hit/24,d=c.ink>1?.62:.40,w=c.ink>1?.34:.18;for(let i=floor(t*rate),e=min(N,floor((t+w)*rate));i<e;i++){const k=1-d*pow(1-(i/rate-t)/w,1.4);L[i]*=k;R[i]*=k}}
 for(let i=0;i<N;i++){L[i]*=.62;R[i]*=.62}
 // ---- Effects.
 const boom=()=>make('boom',1.1,(t,q,s)=>sin(T*(42*t+3.2*(1-exp(-t*46))))*exp(-t*5.2)*.75+noise(s,.5)*exp(-t*24)+.5*s.a*exp(-t*8)),
  thump=()=>make('thump',.38,(t,q,s)=>sin(T*(58*t+2.0*(1-exp(-t*60))))*exp(-t*13)*.8+1.1*noise(s,.42)*exp(-t*34)),
  smack=()=>make('smack',.20,(t,q,s)=>noise(s,.72)*exp(-t*30)+.35*sin(T*(150*t+1.1*(1-exp(-t*80))))*exp(-t*28)),
  ring=()=>make('ring',1.1,(t,q,s)=>(sin(T*419*t)+.8*sin(T*1143*t)+.65*sin(T*1652*t)+.5*sin(T*2783*t)+.3*sin(T*4120*t))*exp(-t*5.4)*.30+noise(s,.85)*exp(-t*70)),
  whoosh=(d,c)=>make('whoosh'+d+c,d,(t,q,s)=>noise(s,c*(.5+1.6*q))*sin(PI*q)**1.7*1.8),
  shot=()=>make('shot',.24,(t,q,s)=>noise(s,.8)*exp(-t*36)*1.2+sin(T*(88*t+1.5*(1-exp(-t*70))))*exp(-t*22)*.7),
  zip=()=>make('zip',.26,(t,q)=>sin(T*(2600*t-3300*t*t))*exp(-t*13)*.5),
  shards=()=>make('shards',1.2,(t,q,s)=>{let v=noise(s,.9)*exp(-t*20);for(let i=0;i<9;i++){const d=t-i*.055*(1+.3*sin(i*7));if(d>0)v+=.20*sin(T*(2100+i*397)*d)*exp(-d*17)}return v}),
  thunder=()=>make('thunder',2.6,(t,q,s)=>{s.c+=.035*(hiss()-s.c);return (noise(s,.7)*exp(-t*11)*.8+s.c*2.3*exp(-t*1.5)*(.7+.3*sin(t*17)))}),
  wind=()=>make('wind',5,(t,q,s)=>noise(s,.018+.008*sin(t*2.2))*sin(PI*q)*3.4),rainbed=()=>make('rain',4,(t,q,s)=>noise(s,.62)*sin(PI*q)**.5*.16),
  wake=()=>make('wake',.9,(t,q,s)=>sin(T*(420*t+560*t*t))*(1-q)**2.4*.55+noise(s,.55)*exp(-t*10)*.5+.35*sin(T*1174.7*t)*exp(-t*4)),
  cable=()=>make('cable',.9,(t,q,s)=>sin(PI*q)*(sin(T*(190*t+330*t*t))*.4+.18*sin(T*1127*t))*(.6+.4*sin(t*95))+noise(s,.5)*(sin(t*118)>.4?.32:0)*sin(PI*q)),
  horn=()=>make('horn',.62,(t,q)=>(sin(T*311*t)+.5*sin(T*622*t)+.35*saw(311*t))*sin(PI*q)*.55),clack=()=>make('clack',.12,(t,q,s)=>noise(s,.8)*(exp(-t*120)+.8*exp(-abs(t-.055)*260))),
  growl=()=>make('growl',1.0,(t,q,s)=>{s.a+=.05*(saw(41*t)+saw(41.7*t)-s.a);return s.a*sin(PI*q)*1.1}),drip=()=>make('drip',.16,t=>sin(T*(900*t+1500*t*t))*exp(-t*34)*.5),
  power=()=>make('power',1.3,(t,q,s)=>(saw(60*t*(1+2.4*q))*.35+noise(s,.4)*q)*q*q*1.5);
 const big=(t,v,p=0)=>{put(boom(),t,v,p);put(smack(),t,v*.6,-p)};
 for(let i=0;i<30;i++){const t=i*4-1,c=order.findLast(o=>o[1]<=max(0,t+2))[0];put(wind(),t,c.place==='hall'?.10:.30,i%2?.5:-.5);if(c.place!=='hall')put(rainbed(),t,.85,i%2?-.3:.3)}
 for(const [c,s] of order){
  const p=sin(s*3.1)*.55,h=c.hit>=0?s+c.hit/24:s,k=c.sound,len=c.n/24;
  // Every cut moves some air. Whips, streaks and blows move more.
  put(whoosh(.30,.10),s-.16,.10+.20*c.streak+.26*c.whip+.10*c.burst,p);if(c.limb||c.theirs)put(whoosh(.22,.17),h-.19,.46,-p);
  if(c.storm>=0){put(thunder(),s+c.storm/24+.02,c.fx==='strike'||c.ink>4?1.0:.52,p*.5)}
  if(k==='slam'){big(h,1.25);put(thunder(),h+.02,.45);put(ring(),h,.16);for(let i=0;i<5;i++)put(thump(),h+.42+i*.13,.34,i%2?.6:-.6)}
  else if(k==='punch'){put(smack(),h,.95,p*.4);put(thump(),h,.80);if(c.ink>1)big(h,.85)}
  else if(k==='kick'){put(thump(),h,1.05,p*.4);put(smack(),h,.70);if(c.ink>1)big(h,.80)}
  else if(k==='clang'){put(ring(),h,.95,p*.5);put(smack(),h,.55);put(thump(),h,.50);if(c.ink>1)big(h,.70)}
  else if(k==='final'){big(h,1.55);put(ring(),h,.35);put(thunder(),h,.85)}
  else if(k==='crash'){big(s+.05,.85,p);for(let i=0;i<7;i++)put(i%2?clack():thump(),s+.10+i*.062,.62-.05*i,i%2?.6:-.6);put(shards(),s+.08,.16)}
  else if(k==='visor'){put(wake(),h,c.wake<0?.95:.40,.05)}
  else if(k==='swish'){put(whoosh(.30,.20),h-.15,.85,p)}
  else if(k==='steps'){for(let i=0;i<len/.143;i++)put(thump(),s+i*.143,.30,i%2?.35:-.35)}
  else if(k==='thud'){put(boom(),s+.22,.75,p)}
  else if(k==='glass'){put(shards(),s+.02,.95);put(whoosh(.55,.12),s,.6)}
  else if(k==='lamp'){put(boom(),s+.03,.62,p);put(shards(),s+.03,.50,p);put(zip(),s+.05,.30)}
  else if(k==='reel'){put(cable(),s,.62,p)}
  else if(k==='hook'){put(shot(),h,.7);put(cable(),h,.5);put(ring(),h+.36,.25,.5)}
  else if(k==='clack'){put(clack(),s+.05,.85,p)}
  else if(k==='boss'){put(growl(),s,.60)}
  else if(k==='heart'){for(let i=0;i<len/.52;i++){put(kick(),s+i*.52,.85);put(kick(),s+i*.52+.15,.50)}}
  else if(k==='silence'){put(bell(1318.5,2.2),s,.055);for(let i=0;i<2;i++){put(kick(),s+.25+i*.62,.60);put(kick(),s+.41+i*.62,.34)}for(let i=0;i<5;i++)put(drip(),s+.2+i*.23,.10,i%2?.7:-.7)}
  else if(k==='slow'){put(whoosh(.9,.045),s,1.0,p);put(sub(36.708,1.1),s,.45)}
  else if(k==='alarm'){for(let i=0;i<2;i++)put(horn(),s+i*.75,.30,i?.4:-.4)}
  else if(k==='panels'){for(let i=0;i<4;i++){put(whoosh(.2,.2),s+i/3-.12,.7,-.6+i*.4);put(thump(),s+i/3,.75,-.6+i*.4)}}
  else if(k==='charge'){put(power(),s-.55,.75);put(wake(),s+.1,.4)}
  else if(k==='skid'){put(whoosh(.55,.30),s,.9,p);put(ring(),s+.1,.12)}
  else if(k==='ricochet'){for(let i=0;i<5;i++){put(zip(),s+.12+i*.075,.42,i%2?.6:-.6);put(ring(),s+.12+i*.075,.10)}}
  else if(k==='title'){big(h,1.25);put(thunder(),h+.05,.6)}
  if(c.fx==='guns'||c.fx==='bullets'||c.fx==='deflect'||k==='guns')for(let i=0;i*.111<len;i++)put(shot(),s+i*.111+.01,c.fx==='bullets'?.26:.52,(i%3-1)*.5);
  if(c.fx==='bullets')for(let i=0;i<6;i++)put(zip(),s+.30+i*.13,.28,i%2?.8:-.8);
  if(c.alarm&&k!=='alarm'&&floor(s/1.5)!==floor((s-len)/1.5))put(horn(),s,.10,p)
 }
 // ---- Master. Lift everything above the sub so it drives on small speakers.
 let la=0,ra=0,lb=0,rb=0;
 for(let i=0;i<N;i++){const l=L[i],r=R[i];la+=.040*(l-la);ra+=.040*(r-ra);lb+=.38*(l-lb);rb+=.38*(r-rb);L[i]=.60*la+1.45*(l-la)+1.15*(l-lb);R[i]=.60*ra+1.45*(r-ra)+1.15*(r-rb)}
 for(let i=0;i<N;i++){
  const t=i/rate,v=.82*min(1,max(0,(N/rate-t)/1.6));
  if(i>7103){const l=L[i],r=R[i];L[i]=l+.13*R[i-4863]+.09*L[i-7103];R[i]=r+.12*L[i-6151]+.08*R[i-3181]}
 }
 for(let i=0;i<N;i++){const v=.82*min(1,max(0,(N-i)/rate/1.6));L[i]=tanh(1.04*L[i])*v;R[i]=tanh(1.04*R[i])*v}
 return {rate,L,R}
}
