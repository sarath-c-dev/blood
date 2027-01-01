// Every sound in the film, made here from nothing: 48 kHz, stereo, 160 seconds.
// Music and ambience sit on one bus and step back whenever somebody speaks.
// Effects sit on another. The function also runs by itself in a worker.
function mixFilm(){
 const TAB=new Float32Array(8192);for(let i=0;i<8192;i++)TAB[i]=Math.sin(i*PI/4096);const sin=x=>TAB[(x*1303.7972938)&8191];
 const rate=48000,T=2*PI,N=160*rate,ML=new Float32Array(N),MR=new Float32Array(N),EL=new Float32Array(N),ER=new Float32Array(N);let L=ML,R=MR;
 let seed=2917;const hiss=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1},saw=p=>2*(p-floor(p))-1,F=f=>f/30,ss=(x,a,b)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
 const kept={};
 function make(key,dur,gen){let b=kept[key];if(b)return b;const n=floor(dur*rate),s={a:0,b:0,c:0,d:0,z:0};b=kept[key]=new Float32Array(n);for(let i=0;i<n;i++){const t=i/rate;b[i]=gen(t,t/dur,s)*min(1,t*1200,(dur-t)*80)}return b}
 function put(b,t,v,pan=0){const o=floor(t*rate),l=v*sqrt(1-pan),r=v*sqrt(1+pan);for(let i=max(0,-o),n=min(b.length,N-o);i<n;i++){L[o+i]+=l*b[i];R[o+i]+=r*b[i]}}
 const music=()=>{L=ML;R=MR},fx=()=>{L=EL;R=ER};
 // A long bed, generated straight onto the bus and shaped by env(t).
 function bed(a,b,env,gen,pan=0){const s={a:0,b:0,c:0,d:0,z:0},i0=floor(a*rate),i1=min(N,floor(b*rate)),pl=sqrt(1-pan),pr=sqrt(1+pan);for(let i=i0;i<i1;i++){const t=i/rate,e=env(t);const v=gen(t,s)*e;L[i]+=v*pl;R[i]+=v*pr}}
 const noise=(s,c)=>{s.a+=c*(hiss()-s.a);s.b+=(s.a-s.b)*c*.16;return s.a-s.b};
 // ---- Instruments. A drone, a struck string, a wooden flute, a hand drum.
 const D=146.832,nt=n=>D*pow(2,n/12);
 const drone=(f,d)=>make('dr'+f.toFixed(1)+d,d,(t,q,s)=>{let v=0;const j=.5+.5*sin(T*.37*t);for(let k=1;k<9;k++)v+=sin(T*f*k*t+k*k*.3)/(k+1.5)*(.6+.4*sin(T*(.21+.09*k)*t+k));return v*.34*pow(sin(PI*min(1,q)),.4)*(.8+.2*j)}),
  string_=(f,d=1.6)=>make('st'+f.toFixed(1)+d,d,(t,q,s)=>(sin(T*f*t)+.52*sin(T*2.003*f*t)*exp(-t*2)+.30*sin(T*3.01*f*t)*exp(-t*4)+.16*sin(T*5.03*f*t)*exp(-t*8)+.10*sin(T*7.1*f*t)*exp(-t*14))*exp(-t*3.1)*.6+noise(s,.7)*exp(-t*260)*.3),
  bell=(f,d=2.2)=>make('be'+f.toFixed(1)+d,d,t=>(sin(T*f*t)+.4*sin(T*2.76*f*t)*exp(-t*3)+.16*sin(T*5.4*f*t)*exp(-t*7))*exp(-t*2.3)*.5),
  flute=(f,d,g=0)=>make('fl'+f.toFixed(1)+d+'_'+g,d,(t,q,s)=>{const v=1+.0055*sin(T*5.1*t)*min(1,t*2.2),gl=g?1+(pow(2,g/12)-1)*max(0,1-t*9):1;s.c+=T*f*v*gl/rate;s.a+=.18*(hiss()-s.a);return (sin(s.c)+.20*sin(2*s.c)+.07*sin(3*s.c)+(hiss()-s.a)*.045+s.a*.10)*min(1,t*11)*pow(1-q,.35)*.5}),
  pad=(f,d)=>make('pa'+f.toFixed(1)+d,d,(t,q)=>{const w=1+.0022*sin(t*29);return (sin(T*f*w*t)+.42*sin(T*2.004*f*t)+.20*sin(T*3*f*t+sin(t*4))+.08*sin(T*4.99*f*t))*pow(sin(PI*min(1,q)),.6)*.5}),
  choir=(f,d)=>make('ch'+f.toFixed(1)+d,d,(t,q,s)=>{let v=0;for(const k of [.994,1,1.007])v+=saw(f*k*t+k);s.a+=.055*(v-s.a);s.b+=.055*(s.a-s.b);s.c+=.010*(s.b-s.c);return (s.b-s.c*.6)*pow(sin(PI*min(1,q)),.7)*.5}),
  low=(f,d)=>make('lo'+f.toFixed(1)+d,d,(t,q)=>(sin(T*f*t)+.3*sin(T*2*f*t))*pow(sin(PI*min(1,q)),.5)),
  brass=(f,d,k=.16)=>make('br'+f.toFixed(1)+d+k,d,(t,q,s)=>{const c=.012+k*min(1,t*14)*exp(-t*1.7);s.a+=c*(saw(f*t)+saw(f*1.0055*t)+saw(f*.9947*t)-s.a);s.b+=c*(s.a-s.b);return s.b*min(1,t*34)*pow(1-q,.8)*.8}),
  drum=(f,d=.4)=>make('du'+f+d,d,(t,q,s)=>(sin(T*(f*t+1.1*(1-exp(-t*34))))*exp(-t*10)+.22*noise(s,.45)*exp(-t*50))*.9),
  slap=()=>make('slap',.12,(t,q,s)=>noise(s,.7)*exp(-t*52)+.3*sin(T*420*t)*exp(-t*60)),shaker=()=>make('shk',.07,(t,q,s)=>{const n=hiss(),h=n-s.z;s.z=n;return h*exp(-t*62)*.5}),
  heart_=()=>make('heart',.5,(t,q)=>sin(T*(46*t+1.0*(1-exp(-t*38))))*exp(-t*13)+.7*(t>.17?sin(T*(42*(t-.17)+.9*(1-exp(-(t-.17)*38))))*exp(-(t-.17)*15):0));
 // ---- Effects.
 const clap=()=>make('leather',.34,(t,q,s)=>{const c=exp(-t*64)+.55*exp(-abs(t-.011)*240)+.30*exp(-max(0,t-.02)*30)*(t>.02);return (noise(s,.82)*1.5+hiss()*.25)*c+.55*sin(T*(210*t+.9*(1-exp(-t*90))))*exp(-t*44)}),
  boom=(f=38,d=2.4)=>make('boom'+f+d,d,(t,q,s)=>sin(T*(f*t+2.6*(1-exp(-t*26))))*exp(-t*(3.4/d*1.6))+noise(s,.20)*exp(-t*12)*.6),
  thud=(f=62)=>make('thud'+f,.4,(t,q,s)=>sin(T*(f*t+1.5*(1-exp(-t*50))))*exp(-t*13)*.9+noise(s,.30)*exp(-t*36)*.9),
  whoosh=(d,c,p=1.7)=>make('wh'+d+c+p,d,(t,q,s)=>noise(s,c*(.4+1.6*q))*pow(sin(PI*q),p)*1.9),
  rush=(d,c)=>make('ru'+d+c,d,(t,q,s)=>noise(s,c*(.2+1.8*q*q))*q*q*q*2.4),
  foot=(c=.34)=>make('foot'+c,.09,(t,q,s)=>noise(s,c)*exp(-t*58)+.35*sin(T*96*t)*exp(-t*60)),scuff=()=>make('scuff',.26,(t,q,s)=>noise(s,.55)*pow(sin(PI*q),.8)*(.6+.4*sin(T*34*t))*.5),
  clothy=(d=.4)=>make('cloth'+d,d,(t,q,s)=>noise(s,.34+.2*sin(t*40))*pow(sin(PI*q),1.3)*(.55+.45*sin(t*61+2*sin(t*23)))*.9),
  tick=(f=2100,k=190)=>make('tick'+f+k,.06,t=>sin(T*f*t)*exp(-t*k)),
  drip=(f=900)=>make('drip'+f,.16,t=>sin(T*(f*t+f*.9*t*t*4))*exp(-t*34)*.6),
  tinkle=i=>make('tink'+i,.7,t=>{const f=2300+i*517%3100;return (sin(T*f*t)+.6*sin(T*f*1.51*t)+.4*sin(T*f*2.27*t))*exp(-t*(9+i%5*3))*.35}),
  metal=(f,d=.9)=>make('metal'+f+d,d,(t,q,s)=>(sin(T*f*t)+.7*sin(T*f*2.41*t)+.5*sin(T*f*3.87*t))*exp(-t*6/d)*.35+noise(s,.8)*exp(-t*90)),
  zing=d=>make('zing'+d,d,(t,q,s)=>(saw(311*t)*.3+sin(T*(1244*t+6*sin(t*70)))*.35+sin(T*1866*t)*.2+noise(s,.6)*.35)*min(1,t*60)*min(1,(d-t)*26)*.6),
  snap=()=>make('snap',.9,(t,q,s)=>noise(s,.8)*exp(-t*40)*1.2+sin(T*(160*t-70*t*t))*exp(-t*7)*.8+sin(T*(620*t-500*t*t))*exp(-t*12)*.3),
  groan=d=>make('groan'+d,d,(t,q,s)=>{const f=37+5*sin(t*1.3)+2*sin(t*3.1);s.c+=f/rate;s.a+=.05*(saw(s.c)+.8*saw(s.c*1.49)+saw(s.c*.5)-s.a);return (s.a+.35*sin(T*s.c*3.02+3*sin(t*2)))*pow(sin(PI*min(1,q)),.6)*.8}),
  creak=(d=.6)=>make('creak'+d,d,(t,q,s)=>{const f=180+120*q+40*sin(t*31);s.c+=f/rate;return (saw(s.c)*.4+noise(s,.6)*.25)*pow(sin(PI*q),.6)*(.5+.5*sin(T*23*t))*.5}),
  breath=(d,out=0)=>make('breath'+d+out,d,(t,q,s)=>{s.a+=(out?.16-.09*q:.10+.08*q)*(hiss()-s.a);s.b+=.03*(s.a-s.b);return (s.a-s.b)*pow(sin(PI*pow(q,out?.55:1.5)),1.2)*1.3}),
  gull=i=>make('gull'+i,.5,(t,q,s)=>{const f=1250+i*140+520*sin(PI*min(1,t*3.4))-500*q;s.c+=f/rate;return (sin(T*s.c)+.5*sin(T*2*s.c)+.25*sin(T*3*s.c))*pow(sin(PI*q),.8)*.22});
 // ---- Ambience of Veyra. It leaves in order when the sky goes wrong.
 music();const on=(a,b,c,d)=>t=>ss(t,a,b)*(1-ss(t,c,d)),any=(...f)=>t=>min(1,f.reduce((s,g)=>s+g(t),0));
 const city=any(on(10,10.4,36.60,36.72),on(41.3,43,69.3,70.3),on(142,144,150,151.5));
 bed(9.9,152,t=>city(t)*.11*(.7+.3*sin(t*.6)),(t,s)=>noise(s,.020+.008*sin(t*.43)),-.2); // Wind.
 bed(9.9,152,t=>any(on(10,11,36.6,36.72),on(41.5,43,67.6,68.3),on(143,145,149.5,150.5))(t)*.050*(.6+.4*sin(t*.9+2)),(t,s)=>noise(s,.006)*2.2+.10*sin(T*58*t)*sin(t*.7),.3); // Traffic, ferries.
 for(let i=0;i<34;i++){const t=[10.6,11.8,13.4,15.1,17.2,18.9,20.4,28.6,30.9,33.1,45.9,47.6,49.9,51.2,52.8,54.0,57.9,60.9,62.9,64.8,66.0,143.5,144.6,146.2,147.9,149.2][i];if(t)put(gull(i%4),t,.10+.05*rand(i),sin(i*2.3)*.8)}
 for(const t of [12.2,31.5,52.0,146.8])put(pad(73.4,2.6),t,.07,-.6);
 // ---- Rain. Her own small shower, then close on canvas.
 fx();bed(16,34,t=>on(16.2,17,21.9,22.05)(t)*.05+on(28,28.3,33.8,34)(t)*.03,(t,s)=>noise(s,.55),.1);bed(21.9,28.1,t=>on(21.95,22.1,27.95,28.05)(t)*.11,(t,s)=>noise(s,.16)*1.3);
 for(let i=0;i<300;i++){const t=22+6*rand(i);put(make('can'+i%7,.05,(u,q,s)=>noise(s,.22+.05*(i%7))*exp(-u*90)*1.2),t,.10+.18*rand(i+4),(rand(i+9)-.5)*1.2)}
 bed(46,51,t=>on(46,46.4,50.8,51)(t)*.03,(t,s)=>noise(s,.5));bed(147,150,t=>on(147,147.5,149.8,150)(t)*.035,(t,s)=>noise(s,.5));
 // ---- 01. The second time.
 fx();put(tick(2700,300),.06,.22,.4);put(tick(2100,260),.11,.15,.4);for(const t of [.02,1.02,1.92,2.72,3.36])put(heart_(),t,.75);bed(0,4,t=>ss(t,.1,1)*(1-ss(t,3.90,3.96))*.20,(t,s)=>sin(T*36.7*t)+.4*sin(T*55.1*t));put(rush(3.0,.11),.93,.55);put(rush(1.3,.30),2.62,.34);put(clothy(.5),.18,.10,-.4);put(breath(.9),.55,.16,-.2);
 // ---- 02. Six tests.
 music();[[0,12,.00],[7,0,.5],[9,0,1.0],[7,0,1.5],[4,0,2.0],[2,0,2.5],[4,0,3.0],[7,0,3.5],[12,0,4.0]].forEach(([n,,t],i)=>put(bell(nt(n+24),2),4.15+t*1.02,.085,sin(i)*.4));
 bed(4,10,t=>on(4,4.2,9.9,10)(t)*.018,(t,s)=>sin(T*120*t)+.5*noise(s,.1));
 fx();put(metal(1480,.5),4.72,.06,.3);for(const f of [152,168,188])for(let i=0;i<7;i++)put(tick(1500+i*40,240),F(f)+.20+.045*i*(1+i*.12),.11,.3);for(const [i,f] of [[0,121],[1,154],[2,164],[3,172],[4,180],[5,189]])put(tick(880+i*30,70),F(f)+.1,.13,.35);put(make('nought',.5,t=>sin(T*220*t)*exp(-t*9)*.7+sin(T*146.8*t)*exp(-t*7)*.5),F(196),.24,.3);
 for(let i=0;i<7;i++)put(bell(nt(24+[0,4,7,11,12,16,19][i]),1.2),F(246)+.05*i,.075,-.3+.1*i);put(drip(1300),F(250),.13);put(drip(1750),F(255),.13);put(clothy(.3),F(262),.09);
 // ---- 03 and 04. The long way, and local weather. Strings and a hand drum.
 music();put(drone(D/2,7),9.9,.16,-.2);put(drone(D*.75,7),10.3,.09,.3);put(drone(D/2,7),15.2,.13,.2);
 const BT=.5;[0,7,12,7,4,7,9,12, 0,7,14,12,9,7,4,2, 0,7,12,16,14,12,9,7].forEach((n,i)=>put(string_(nt(n+12)),10.05+i*BT/2,i%4?.095:.14,sin(i*1.7)*.5));
 for(let b=0;b<12;b++){const t=10.05+b*BT;if(t>21.6)break;put(drum(92,.35),t,b%2?.12:.22,-.1);if(b%2)put(slap(),t+.25,.07,.3);for(let k=0;k<2;k++)put(shaker(),t+k*.25,.05,.5)}
 [4,7,9,12,9,7,4,2,0].forEach((n,i)=>put(string_(nt(n+12),2),16.1+i*.56,.10,sin(i*2)*.4));
 fx();for(let i=0;i<12;i++)put(foot(i%2?.30:.36),F(300+15*i),i>5?.24:.20,-.1);for(let i=0;i<7;i++)put(foot(),F(475+13*i),.17,-.3+i*.03);for(let i=0;i<7;i++)put(foot(.48),F(480+9*i),.12,.6-i*.08);
 put(whoosh(1.4,.10),F(372),.10,.2);put(make('flame',.5,(t,q,s)=>noise(s,.26)*exp(-t*7)*1.2),F(344),.16,-.5);bed(10,16,t=>on(10,10.5,15.6,16)(t)*.035,(t,s)=>noise(s,.25)*(.6+.4*sin(t*9)),.55);
 put(breath(.5),F(398),.20,.5);put(make('sneeze',.34,(t,q,s)=>noise(s,.7)*exp(-t*14)*1.6),F(414),.26,.5);put(make('pop',.09,t=>sin(T*(900*t+2600*t*t))*exp(-t*60)),F(450),.34,.3);
 put(metal(1900,.4),F(528),.06,.2);put(metal(1700,.4),F(546),.07,0);put(clothy(.5),F(572),.20,-.1);put(clothy(.7),F(590),.30);put(whoosh(.6,.16),F(592),.16);for(let i=0;i<8;i++)put(drip(700+90*(i%4)),F(552+i*4),.05,.1);put(foot(.3),F(652),.14,-.2);
 // ---- 05. The promise. One flute.
 music();const promise=(t,v,k=1,o=12)=>[[0,0,.55],[4,.55,.5],[7,1.05,.9],[9,1.95,.45],[7,2.4,1.5]].forEach(([n,a,d])=>put(flute(nt(n+o),+(d*k*1.15).toFixed(2),n===7?-2:0),t+a*k,v,-.1));
 put(drone(D/2,6.4),21.9,.10);put(pad(D,6.2),21.9,.045,.3);promise(22.3,.075,1.15);fx();put(make('hook',.08,t=>sin(T*660*t)*exp(-t*40)*.5),F(824),.10);put(clothy(.25),F(788),.08);
 // ---- 06. The routine.
 music();for(let i=0;i<15;i++)put(low(D/4,.5),28.2+i*.56,.10+.006*i);for(const [n,t] of [[0,28.3],[1,30.6],[0,32.1],[6,33.3]])put(string_(nt(n),2),t,.10,.2);
 fx();for(const f of [851,862,873,868,878,893])put(foot(),F(f),.19,.45);for(const f of [872,878,884,891])put(foot(.5),F(f),.08,-.4);put(clothy(.4),F(908),.10,.2);put(clothy(.3),F(996),.10,.3);
 // ---- 07. The first catch. The air stops.
 put(scuff(),F(1066),.16,.3);put(foot(),F(1084),.34,.25);bed(F(1070),F(1104),t=>ss(t,F(1072),F(1102))*.15,(t,s)=>noise(s,.30)*(.5+.5*sin(T*(18+(t-35.7)*22)*t)),.3);put(whoosh(.30,.42,1.2),F(1095),.40,.25);put(scuff(),F(1096),.14,-.2);
 put(clap(),F(1104),1.15);put(scuff(),F(1106),.15,-.1);for(let i=0;i<3;i++)put(bell(nt(31+i*2),1.1),F(1106+i*7),.05,-.1);
 bed(F(1112),F(1230),t=>on(F(1118),F(1150),F(1222),F(1230))(t)*.05,(t,s)=>sin(T*73.4*t)+.5*sin(T*110.1*t)+.3*sin(T*146.8*t*(1+.002*sin(t*9))));for(const t of [37.55,38.55,39.5,40.35])put(heart_(),t,.34);put(clothy(.3),F(1154),.12,.2);put(creak(.4),F(1158),.05,.2);put(rush(.9,.12),F(1204),.16);
 // ---- 09. Too much.
 put(boom(48,1.4),F(1236),.60);put(whoosh(.9,.30),F(1235),.50,.2);put(clothy(.6),F(1240),.28,.3);put(thud(70),F(1262),.55,.4);put(make('canvas',.5,(t,q,s)=>noise(s,.16)*exp(-t*9)*1.6+sin(T*(64*t))*exp(-t*9)*.5),F(1262),.65,.4);put(creak(.5),F(1266),.16,.4);put(make('sproing',.7,t=>sin(T*(120*t+24*sin(T*7*t)*.12))*exp(-t*5)*.6),F(1273),.26,.4);put(whoosh(.4,.2),F(1284),.16,.45);
 put(thud(88),F(1302),.50,.5);for(let i=0;i<5;i++)put(creak(.4),F(1302+i*3),.16-.02*i,.5);put(whoosh(.5,.5,1.2),F(1274),.09,.6);put(thud(210),F(1288),.16,.7);for(let i=0;i<13;i++)put(tinkle(i),F(1297)+.9*pow(rand(i+3),1.6),.13*(1-i*.04),.65);
 for(const f of [1245,1256,1296,1305,1314,1323,1332,1340,1352])put(foot(),F(f),.24,-.3+(f-1245)*.004);put(breath(.5,1),F(1246),.14,-.3);
 // ---- 10. Proof.
 music();put(pad(D,5),46,.035);[[7,46.2],[9,47.4],[12,48.5],[11,49.6]].forEach(([n,t])=>put(string_(nt(n+12),2.2),t,.09,.2));fx();put(clothy(.5),F(1400),.12,.2);put(creak(.6),F(1402),.10,.4);put(foot(),F(1412),.16,.3);for(let i=0;i<8;i++)put(foot(.5),F(1379+i*9),.08,-.5+i*.06);put(drip(1100),F(1476),.16);put(make('hissy',.9,(t,q,s)=>(hiss()-noise(s,.5))*pow(1-q,2)*min(1,t*30)*.5),F(1478),.12);
 // ---- 11 to 13. Learning. The strings find a groove.
 music();put(drone(D/2,7.5),50.9,.12);put(drone(D/2,8),57.6,.12);
 const lick=[0,7,12,14,16,14,12,7, 5,9,12,17,16,12,9,7, 0,7,12,16,19,16,14,12, 7,11,14,19,17,14,11,7];for(let i=0;i<60;i++){const t=51.1+i*.25;if(t>65.6)break;if(t>56.5&&t<57.0||t>62.45&&t<63.1)continue;put(string_(nt(lick[i%32]+12),1.2),t,(i%4?.060:.10)*(t>61?1.25:1),sin(i*1.3)*.6)}
 for(let b=0;b<30;b++){const t=51.1+b*.5;if(t>65.5)break;if(t>56.5&&t<57.0||t>62.4&&t<63.2)continue;put(drum(92,.35),t,b%2?.13:.24,-.1);if(b%2)put(slap(),t+.25,.10,.3);put(drum(146,.25),t+.375,.07,.2)}
 promise(63.3,.07,.62);
 fx();put(foot(),F(1543),.16,-.6);put(whoosh(.5,.2),F(1543),.22,-.5);put(make('hum',1.5,(t,q)=>(sin(T*(110*t+9*t*t))+.5*sin(T*(220*t+18*t*t)))*pow(sin(PI*q),.7)*.4),F(1550),.22,-.3);for(let i=0;i<9;i++)put(whoosh(.18,.22),F(1555+i*5),.08,-.3);put(whoosh(1.0,.16),F(1592),.22,0);put(clothy(.6),F(1612),.22,.2);put(clothy(.4),F(1668),.26);put(whoosh(.7,.24),F(1670),.34);
 put(whoosh(.7,.14),F(1680),.26,.5);put(thud(54),F(1698),.80,.1);put(make('sand',.5,(t,q,s)=>hiss()*exp(-t*11)*.35),F(1698),.30,.1);for(let i=0;i<3;i++)put(bell(nt(31+i*2),1.1),F(1701+i*4),.06);put(creak(.7),F(1708),.07,.3);put(make('kindle',.9,(t,q)=>sin(T*(440*t+380*t*t))*q*q*.5),F(1748),.13);
 put(zing(.52),F(1771),.30,.3);put(make('cut',.3,(t,q,s)=>noise(s,.9)*exp(-t*9)),F(1778),.20,.6);put(whoosh(.4,.3),F(1774),.16,.5);put(metal(1260,.8),F(1786),.10,.6);put(drip(620),F(1808),.22,.7);put(make('plop',.3,(t,q,s)=>noise(s,.18)*exp(-t*16)),F(1808),.22,.7);put(foot(.5),F(1791),.16,-.1);
 put(make('zip',.5,(t,q,s)=>noise(s,.18+.6*q)*pow(sin(PI*q),.9)*1.7+.3*sin(T*(90*t+260*t*t))*(1-q)),F(1860),.52,0);put(thud(80),F(1861),.34,-.5);put(scuff(),F(1872),.30,.4);put(scuff(),F(1876),.22,.4);put(clothy(.6),F(1873),.26,.3);put(metal(2100,.5),F(1875),.14,.4);put(metal(2600,.35),F(1879),.06,.4);put(metal(1850,.3),F(1857),.05,.5);
 // ---- 14. Gulls, then traffic, then wind. Then a drop that goes the wrong way.
 put(drip(950),F(1992),.26);put(drip(1250),F(1997),.10);put(make('back',1.3,(t,q)=>sin(T*(700*t+500*t*t))*pow(q,3)*.5),F(2008),.24);music();put(pad(D*2.12,5),66.6,.022,.4);put(pad(D*2,5),66.3,.022,-.4);fx();bed(69.4,71.2,t=>ss(t,69.6,70.9)*.26*(1-ss(t,71.0,71.15)),(t,s)=>sin(T*31*t)+.5*sin(T*46.6*t));
 // ---- 15. The mouth.
 put(groan(5.6),71.0,.62);put(groan(3.1),74.4,.34,.3);put(boom(30,3),71.05,.46);for(const [f,p] of [[2166,-.4],[2186,.4],[2206,0]]){put(creak(.9),F(f),.30,p);put(thud(40),F(f+12),.50,p);put(boom(34,1.6),F(f+12),.28,p)}put(creak(1.3),F(2226),.22);bed(72,82,t=>on(73,74.6,76.8,77.1)(t)*.14+on(77,77.3,81.6,82)(t)*.10,(t,s)=>noise(s,.045+.02*sin(t*2.1))*1.6,-.2);bed(71.5,77,t=>on(72,72.6,76.5,77)(t)*.030,(t,s)=>saw(63*t)*(.5+.5*sin(T*9*t))*.4+noise(s,.5)*.2*(sin(T*9*t)>.6?1:0),-.6);
 music();for(const [n,t,d] of [[-24,71.2,6],[-23,74,4],[-17,72.4,5]])put(choir(nt(n+12),d),t,.11,n%2?.4:-.3);
 // ---- 16. Everybody tries.
 music();for(let i=0;i<10;i++)put(drum(62,.5),77.15+i*.5,i%2?.20:.34,i%2?.3:-.3);put(brass(nt(-12),1.2),77.2,.16);put(brass(nt(-11),1.2),78.4,.16);put(brass(nt(-6),1.6),79.5,.18);
 fx();bed(77.3,79.8,t=>on(77.4,77.9,79.5,79.75)(t)*.34,(t,s)=>noise(s,.05)*2+noise(s,.3)*.3,-.4);bed(77.3,79.8,t=>on(77.4,77.9,79.5,79.75)(t)*.20,(t,s)=>noise(s,.34),.4);for(let i=0;i<7;i++)put(metal(300+70*i,.9),78.1+i*.22,.05,sin(i)*.6);put(boom(36,2),F(2390),.60);put(whoosh(1.2,.10),F(2388),.50);
 put(rush(.8,.10),F(2391),.34,.3);put(clap(),F(2414),.50,.2);put(boom(58,1.0),F(2414),.50,.2);put(make('rock',.9,(t,q,s)=>noise(s,.12)*exp(-t*5)*(.5+.5*sin(t*60+5*sin(t*17)))*2),F(2414),.50,.4);for(const f of [2404,2409])put(foot(),F(f),.28,.2);
 // ---- 17. When.
 music();put(drone(D/2,5.6),81.9,.075);put(pad(D,5.4),82,.035,.3);promise(82.3,.066,1.25);fx();for(let i=0;i<5;i++)put(tick(1700+i*120,220),F(2468+i*5),.06,.05);put(metal(1900,.35),F(2494),.15,.05);put(clothy(.3),F(2508),.09);for(let i=0;i<8;i++)put(foot(.5),F(2544+i*6),.10-.008*i,-.1-.08*i);for(const f of [2563,2581,2596])put(foot(.24),F(f),.24);put(clothy(.7),F(2566),.14);
 // ---- 18. Liftoff.
 music();for(let i=0;i<14;i++)put(low(D/4,.34),87.1+i*.125*(i<8?1:1),.05+.012*i);put(choir(nt(0),3.0),88.5,.13,-.3);put(choir(nt(7),3.0),88.6,.10,.3);put(brass(nt(-12),2.4),F(2663),.24);put(brass(nt(-5),2.4),F(2663),.17,.3);
 fx();for(const t of [87.1,87.75])put(heart_(),t,.40);put(rush(1.1,.09),F(2630),.46);put(creak(.5),F(2640),.07);bed(F(2634),F(2664),t=>ss(t,F(2636),F(2662))*.16,(t,s)=>noise(s,.4)*(.5+.5*sin(T*26*t)));put(boom(40,2.6),F(2663),.95);put(thud(60),F(2661),.6);put(whoosh(2.0,.22,1.1),F(2660),.60,.2);put(clothy(.8),F(2666),.30,.3);for(let i=0;i<14;i++)put(foot(.5),F(2672)+rand(i)*.8,.07,(rand(i+2)-.5)*1.6);
 // ---- 19. How fast.
 music();const os=[0,0,7,0,3,0,7,10];for(let i=0;i<34;i++){const t=92+i*.125;put(brass(nt(os[i%8]-(i%16<8?0:2)),.16,.3),t,.10+.002*i,i%2?.3:-.3)}for(let b=0;b<17;b++){const t=92+b*.25;put(drum(b%4?84:60,.4),t,[.44,.18,.30,.22][b%4],[-.3,.3,0,.4][b%4]);if(b%2)put(slap(),t+.125,.10,.4)}for(const [n,t] of [[12,92],[15,93],[14,94],[19,95]])put(choir(nt(n),1.3),t,.12,.2);
 fx();bed(91.9,96.4,t=>on(91.95,92.1,96.15,96.35)(t)*.30,(t,s)=>noise(s,.10+.04*sin(t*3)),.1);for(const [f,p] of [[2805,.5],[2828,-.5]])put(make('spray',.8,(t,q,s)=>noise(s,.5)*pow(sin(PI*pow(q,.6)),1.4)*1.6),F(f-10),.42,p);put(creak(1.0),F(2836),.24,.2);put(whoosh(.6,.14),F(2852),.60,-.2);put(make('burst',.8,(t,q,s)=>noise(s,.06)*pow(sin(PI*pow(q,.5)),1.2)*2.4),F(2877),.62);
 for(const t of [96.3,96.95])put(heart_(),t,.62);
 // ---- 20 to 23. Orbit. Only what comes through his own bones.
 music();put(low(D/4,10),96.8,.10);put(choir(nt(-12),9),97.5,.050,.3);put(choir(nt(-11),6),100,.040,-.3);put(choir(nt(-12),10),106.6,.050);put(choir(nt(-6),5),109,.045,.3);
 fx();for(let t=97.7;t<103;t+=.78)put(heart_(),t,.34);for(const t of [97.5,99.6,101.4])put(breath(.9),t,.13,-.1);bed(F(2928),F(2980),t=>on(F(2930),F(2934),F(2974),F(2979))(t)*.20,(t,s)=>{s.d+=.05*((saw(311*t)*.3+sin(T*622*t+5*sin(t*50))*.4)-s.d);return s.d*2.4+.3*sin(T*78*t)});for(const f of [2934,2946,2958,2968])put(metal(190,1.4),F(f),.10,.4);put(whoosh(.5,.05),F(2980),.34);put(creak(.8),F(3022),.10,.4);put(rush(.6,.05),F(3079),.34,.4);
 put(boom(44,2.0),F(3097),.95);put(thud(48),F(3097),1.0);put(breath(.55,1),F(3099),.42,-.1);for(let t=104.6;t<112;t+=t<107?.62:.55)put(heart_(),t,.40);for(const t of [105.2,106.5,107.6,108.5,109.3,110.3,111.2])put(breath(.6,t>107&&floor(t*10)%2),t,.13);put(clothy(.4),F(3214),.07);for(const [f,v] of [[3226,.30],[3236,.24]])put(creak(1.0),F(f),v*.6,.4);for(let i=0;i<6;i++)put(make('beat',.4,t=>sin(T*(58*t+.6*(1-exp(-t*30))))*exp(-t*10)),F(3270+i*9),.28,.4);put(thud(36),F(3328),.44,.4);put(creak(.7),F(3306),.16,.4);
 music();put(low(nt(-36),2.6),111.9,.12);put(choir(nt(0),3.4),112,.060,-.3);put(choir(nt(6),3),112.3,.045,.3);promise(114.4,.050,1.05);fx();bed(112,114.2,t=>on(112,112.3,114.0,114.15)(t)*.10,(t,s)=>noise(s,.03)*1.6);put(metal(700,.5),F(3466),.05);for(let i=0;i<7;i++)put(metal(820+60*(i%3),.3),F(3466+i*4),.035+.005*i,.1);put(make('buckle',.5,(t,q,s)=>sin(T*(330*t+180*t*t))*exp(-t*6)*.5+noise(s,.5)*exp(-t*30)),F(3480),.20);
 // ---- 24. The choice. Almost nothing.
 put(whoosh(1.3,.06),F(3512),.34);put(whoosh(.6,.10),F(3552),.26);put(breath(1.1),F(3583),.30);put(tick(2700,300),F(3592),.16,.4);for(const t of [118.4,119.4,120.35])put(heart_(),t,.46);
 // ---- 25. The ram, and the same dry clap as the schoolyard.
 put(rush(2.5,.05),F(3637),.90,.3);bed(121,123.72,t=>ss(t,121.2,123.5)*(1-ss(t,123.60,123.68))*.34,(t,s)=>sin(T*(30*t+1.5*(t-121)*(t-121)))+.4*noise(s,.03));
 put(clap(),F(3714),1.15);put(boom(25,4.2),F(3716),1.15);
 bed(F(3722),F(3850),t=>on(F(3730),F(3770),F(3838),F(3852))(t)*.10,(t,s)=>{s.c+=(41+6*sin(t*2.2))/rate;return saw(s.c)*.35*(.6+.4*sin(t*7))+noise(s,.02)*2});put(breath(.8,1),F(3720),.26);for(let i=0;i<6;i++)put(creak(1.1),F(3742+i*20),.08+.014*i,sin(i)*.3);for(const t of [125,126,126.9,127.7])put(heart_(),t,.46);
 put(foot(.5),F(3804),.28,-.1);for(let i=0;i<3;i++){put(make('scorch',.4,(t,q,s)=>(hiss()-noise(s,.4))*exp(-t*12)*.6),F(3800+i*11),.20);put(bell(nt(38-i*3),1),F(3800+i*11),.05)}put(thud(30),F(3850),.70);
 music();for(const [n,t,d,v] of [[-12,125.8,5,.07],[-5,127,4,.07],[0,128.3,7,.10],[4,128.6,7,.08],[7,129,6.5,.08],[12,130.4,5,.08]])put(choir(nt(n),d),t,v,n%2?.35:-.25);
 // ---- 26 to 28. Hold it, cut it loose, give it back.
 for(let i=0;i<9;i++)put(drum(56,.6),130.05+i*.5,.20+.02*i);promise(128.9,.070,1.0,0);
 fx();put(make('kindle2',1.0,(t,q)=>sin(T*(330*t+300*t*t))*q*q*.6),F(3914),.20);put(zing(3.0),F(3941),.15,.2);put(snap(),F(3972),.72,.3);put(boom(46,1.4),F(3972),.42,.3);put(snap(),F(4014),.72,.3);put(boom(42,1.6),F(4014),.50,.3);
 put(rush(2.1,.07),F(4052),.55);put(creak(1.1),F(4060),.14);put(breath(1.0),F(4068),.30);music();put(low(D/4,2),F(4052),.20);fx();
 put(boom(32,3.4),F(4116),1.10);put(clap(),F(4116),.55);put(whoosh(1.6,.16,1.1),F(4117),.70,.3);put(make('away',1.5,(t,q,s)=>noise(s,.10*(1-q)+.01)*pow(1-q,1.2)*min(1,t*12)*2),F(4118),.62,.4);music();for(const [n,v] of [[-24,.30],[-12,.26],[-5,.18],[0,.18],[4,.14]])put(brass(nt(n),2.2),F(4116),v,n%5?.3:-.2);
 fx();put(thud(40),F(4160),.90,.3);put(make('cave',1.5,(t,q,s)=>(noise(s,.05+.3*q)*q*q*2.2+sin(T*(44*t+40*t*t))*q*.7)*(1-ss(q,.96,1))),F(4160),.72);put(bell(nt(36),3),F(4164),.13);
 // ---- 29. Weight comes back.
 music();for(const [n,v] of [[-24,.16],[-12,.13],[0,.10],[4,.09],[7,.09],[12,.08],[16,.06]]){put(pad(nt(n),6),F(4206),v*1.1,sin(n)*.5);put(choir(nt(n),6),F(4208),v*.7,-sin(n)*.5)}put(drone(D/2,9),141.5,.10);
 fx();put(boom(30,3),F(4203),.50);bed(140.2,146,t=>on(140.6,141.4,143.5,146)(t)*.17,(t,s)=>noise(s,.30)*.9+noise(s,.05)*.6);
 // A crowd, far off: many soft voices, no words.
 bed(141.9,150,t=>on(142.9,144.2,146.6,149.5)(t)*.085*(.75+.25*sin(t*3.1)),(t,s)=>{let v=0;for(let k=0;k<7;k++)v+=saw((212+k*31)*(1+.05*sin(t*(1.9+k*.37)+k*2))*t/(1+.0*k));s.a+=.11*(v*.12+hiss()*.55-s.a);s.b+=.11*(s.a-s.b);s.c+=.018*(s.b-s.c);return (s.b-s.c)*2.2},-.2);for(let i=0;i<22;i++)put(slap(),143.4+3.4*rand(i),.030+.03*rand(i+1),(rand(i+3)-.5)*1.7);
 // ---- 30. First passenger.
 put(whoosh(.9,.12),F(4344),.20,-.2);put(thud(74),F(4362),.44,-.1);put(foot(.24),F(4369),.34,-.1);put(metal(240,1.0),F(4373),.13,-.3);put(clothy(.7),F(4363),.22);for(let i=0;i<7;i++)put(foot(.48),F(4351+i*6.5),.11+.016*i,.7-i*.1);put(clothy(.5),F(4400),.24);put(breath(1.2,1),F(4406),.18,-.05);put(clothy(.6),F(4450),.24,.1);put(whoosh(.7,.14),F(4454),.18,.1);put(foot(.3),F(4492),.16,-.1);
 music();promise(146.5,.085,1.35);put(pad(nt(0),6),146,.05);put(pad(nt(7),6),146.3,.04,.3);
 // ---- 31. Above it.
 [[0,4,7],[-3,4,9],[5,9,12],[7,11,14]].forEach((c,i)=>{const t=150+i*1.55;c.forEach((n,k)=>{put(pad(nt(n),2.9),t,.060,[-.5,.1,.5][k]);put(choir(nt(n+12),2.9),t,.040,[.4,-.3,0][k])});put(pad(nt(c[0]-12),2.8),t,.09)});
 for(let i=0;i<46;i++){const t=150.1+i*.13;if(t>156)break;put(string_(nt([0,7,12,16,14,12,7,4][i%8]+12),1.6),t,.045+.02*ss(t,152,154),sin(i*1.9)*.7)}[[12,151.9,.8],[16,152.7,.8],[19,153.5,1.5],[21,155,.6],[19,155.5,.9]].forEach(([n,t,d])=>put(flute(nt(n),d),t,.085,-.1));
 fx();bed(150,153.6,t=>on(150,150.3,151.4,153.2)(t)*.10,(t,s)=>noise(s,.05));put(make('squeeze',.5,(t,q)=>sin(T*(300*t+500*t*t))*pow(sin(PI*q),1.3)*.4),F(4636),.16,-.4);put(make('pop2',.1,t=>sin(T*(620*t+2400*t*t))*exp(-t*52)),F(4648),.28,-.4);put(whoosh(.9,.12),F(4652),.08,-.3);
 // ---- 32. Very local. One tick of rain, and the name.
 put(drip(1400),F(4692),.34,.1);bed(155.6,158.8,t=>on(156.3,156.6,158.72,158.8)(t)*.022,(t,s)=>noise(s,.5));music();put(string_(nt(7),2),F(4750),.08);
 for(const [n,t] of [[0,0],[7,.06],[12,.12],[16,.18]])put(string_(nt(n),1.2),F(4764)+t,.13,sin(n)*.4);fx();put(drip(1050),F(4782),.42);put(bell(nt(36),.55),F(4782),.06);
 // ---- The mix. Music ducks under every line, and the two great silences are kept.
 const wall=new Float32Array(4801);for(let n=0;n<=4800;n++){const t=n/30;let k=1;for(const l of LINES)k=min(k,1-.52*ss(t,l.a-.22,l.a)*(1-ss(t,l.b,l.b+.35)));if(t>F(1103.4)&&t<F(1236))k*=.10;if(t>123.55&&t<124.2)k*=.05;wall[n]=k}
 let pk=0;for(let i=0;i<N;i++){const t=i/rate,x=t*30,n=floor(x),k=mix1(wall[n],wall[n+1],x-n),e=1-.18*(1-k),end=1-ss(t,159.72,159.98);const q=t<71?1:0,gm=1.25*(q?mix1(1,1.9,ss(t,4,5)*(1-ss(t,69,71))):t<82?.72:t>143?1.45:1),ge=q&&(t<36.7||t>43.6)?1.35:t>=71&&t<82?.74:1;let l=(ML[i]*k*gm+EL[i]*e*ge)*end,r=(MR[i]*k*gm+ER[i]*e*ge)*end;if(t<4&&t>3.965||t>123.62&&t<123.795){l*=.02;r*=.02}ML[i]=tanh(l*.92)*.94;MR[i]=tanh(r*.92)*.94}
 function mix1(a,b,u){return a+(b-a)*u}
 return {rate,L:ML,R:MR}
}
