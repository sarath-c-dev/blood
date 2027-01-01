// Playback. The picture follows the audio clock, or the system clock if audio
// never starts. Detail drops a step if this machine falls behind, and returns
// to full whenever the film is paused or exported.
const FPS=24,TOTAL=COUNT/FPS,screenEl=$("cinema"),cover=$("cover"),controls=$("controls"),scrub=$("seek");
let ac=null,mixdown=null,source=null,gain=null,playhead=0,anchor=0,running=false,muted=false,ready=false,rendered=-1,timer=0,drag=false,raf=0,silent=false,watch=0,missed=0,detail=1;
const clock=()=>ac&&!silent?ac.currentTime:performance.now()*.001;
const now=()=>running?min(TOTAL,max(0,clock()-anchor)):playhead;
const clockText=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
function show(t,force=false){
  const i=min(COUNT-1,max(0,floor(t*FPS+.00001)));
  if(!force&&i===rendered&&t!==TOTAL)return;
  if(running&&rendered>=0&&i>rendered){missed=missed*.94+(i-rendered-1);if(missed>3.2&&detail>.6){detail=detail>.9?.8:.6;missed=0;setDetail(detail)}}
  paint(i);rendered=i;
  scrub.value=i;scrub.style.setProperty('--done',100*t/TOTAL+'%');
  $('counter').textContent=clockText(t)+' / '+clockText(TOTAL)
}
function icon(d){return '<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
function ui(){
 $('play').innerHTML=icon(running?'M5 3H10V21H5ZM14 3H19V21H14Z':'M6 3L21 12L6 21Z');
 $('sound').innerHTML=icon('M2 9H6L12 4V20L6 15H2Z '+(muted?'M15 9L16.5 7.5L19 10L21.5 7.5L23 9L20.5 12L23 15L21.5 16.5L19 14L16.5 16.5L15 15L17.5 12Z':'M15 8Q20 12 15 16V13Q16.5 12 15 11Z M17 4Q28 12 17 20V17Q24 12 17 7Z'));
 $('sound').setAttribute('aria-label',muted?'Unmute':'Mute')
}
function reveal(){
 clearTimeout(timer);
 if(!cover.classList.contains('out'))return;
 controls.classList.remove('out');screenEl.classList.remove('hide');
 if(running&&!drag)timer=setTimeout(()=>{if(!controls.matches(':hover')&&running){controls.classList.add('out');screenEl.classList.add('hide')}},1550)
}
function stopAudio(){if(source){source.stop();source.disconnect();source=null}}
function startAudio(){if(!ac||!mixdown)return;source=ac.createBufferSource();source.buffer=mixdown;source.connect(gain);source.start(0,playhead)}
function sharp(){if(detail<1){detail=1;setDetail(1);return true}return false}
function pause(){
 playhead=now();running=false;clearTimeout(watch);cancelAnimationFrame(raf);stopAudio();ui();show(playhead,sharp());reveal()
}
function advance(){
 if(!running)return;
 const t=now();show(t);
 if(t>=TOTAL){pause();return}
 raf=requestAnimationFrame(advance)
}
function play(){
 if(!ready||running)return;
 if(playhead>=TOTAL)playhead=0;
 cover.classList.add('out');cover.disabled=true;
 if(!ac)try{
   ac=new AudioContext();
   gain=ac.createGain();gain.connect(ac.destination);gain.gain.value=muted?0:1;
   mixdown=ac.createBuffer(2,master.L.length,master.rate);
   mixdown.copyToChannel(master.L,0);mixdown.copyToChannel(master.R,1)
 }catch(err){ac=null;console.warn('Audio unavailable',err)}
 if(ac)ac.resume();
 silent=false;missed=0;rendered=-1;anchor=clock()-playhead;startAudio();running=true;ui();reveal();
 if(ac){
  const began=ac.currentTime;
  watch=setTimeout(()=>{
   if(!running||ac.currentTime!==began)return;
   stopAudio();silent=true;anchor=clock()-playhead;console.warn('Audio device did not start, playing silent')
  },2000)
 }
 advance()
}
function jump(t){
 const resume=running;
 if(running)pause();
 cover.classList.add('out');cover.disabled=true;
 playhead=min(TOTAL,max(0,t));show(playhead,true);reveal();
 if(resume&&playhead<TOTAL)play()
}
function toggle(){running?pause():play()}
function mute(){muted=!muted;if(gain)gain.gain.setTargetAtTime(muted?0:1,ac.currentTime,.012);ui();reveal()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else screenEl.requestFullscreen?.()}
function replay(){jump(0);play()}
$('play').onclick=toggle;$('restart').onclick=replay;$('sound').onclick=mute;$('full').onclick=fullscreen;
cover.onclick=play;canvas.onclick=toggle;scrub.max=COUNT;
screenEl.onpointermove=reveal;screenEl.onpointerleave=()=>{if(running){controls.classList.add('out');screenEl.classList.add('hide')}};
scrub.onpointerdown=()=>{drag=running;pause()};scrub.oninput=()=>jump(Number(scrub.value)/FPS);
window.addEventListener('pointerup',()=>{if(drag){drag=false;play()}});
window.addEventListener('pointercancel',()=>{drag=false});
window.onkeydown=e=>{
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return;
 const key=e.key.toLowerCase();
 if(e.repeat&&' mfr'.includes(key)){e.preventDefault();return} // A held key acts once.
 if(key===' ')toggle();else if(key==='m')mute();else if(key==='f')fullscreen();else if(key==='r')replay();
 else if(key==='arrowleft'||key==='arrowright')jump(now()+(key==='arrowleft'?-1:1)*(e.shiftKey?1/FPS:1));
 else return;e.preventDefault()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(running)pause();$('status').textContent='The graphics driver restarted. Reload the page to continue.'});
let master;
window.Nightfall={fps:FPS,frames:COUNT,ready:false,
 renderFrame(i){if(!ready||!Number.isInteger(i)||i<0||i>=COUNT)throw new RangeError('Expected frame 0 through '+(COUNT-1));if(running)pause();sharp();jump(i/FPS);return canvas},
 audio(){return master},currentFrame(){return rendered},playing(){return running}
};
// The score is mixed on a second core. Without workers it is mixed here.
function compose(){
 return new Promise(done=>{
  const here=()=>setTimeout(()=>done(mixFilm()),30);
  try{
   const src='const {sin,cos,PI,pow,max,min,abs,sqrt,exp,floor,tanh}=Math;const clamp=x=>min(1,max(0,x));'+rand+';const cuts='+JSON.stringify(cuts)+';'+mixFilm+';const m=mixFilm();postMessage(m,[m.L.buffer,m.R.buffer])';
   const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(url);
   w.onmessage=e=>{w.terminate();URL.revokeObjectURL(url);done(e.data)};w.onerror=e=>{e.preventDefault();w.terminate();here()}
  }catch{here()}
 })
}
(async function load(){
 try{
  const score=compose();
  await Promise.all(Object.entries(paintings).map(async ([key,url])=>{const im=new Image();im.src=url;await im.decode();hang(key,im)}));
  letterpress();for(let i=0;i<5;i++)CAST[i]=sculpt(i);props();buildSets();thread();setDetail(1);
  paint(START[1]+22);ui();$('status').textContent='Mixing the score…';master=await score;ready=true;window.Nightfall.ready=true;
  $('status').textContent='';cover.disabled=false
 }catch(e){$('status').textContent='Could not load the film. '+e.message;console.error(e)}
})();
