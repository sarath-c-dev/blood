// Playback clock. The offline master and the visual frame index share a start.
const view=$('movie').getContext('2d',{alpha:false}),screenEl=$("cinema"),cover=$("cover"),controls=$("controls"),scrub=$("seek");
let ac=null,mixdown=null,source=null,gain=null,at=0,anchor=0,running=false,muted=false,ready=false,rendered=-1,timer=0,drag=false,raf=0,wall=false,watch=0;
// The picture follows the audio clock, or the system clock if audio never starts.
const clock=()=>ac&&!wall?ac.currentTime:performance.now()*.001;
const now=()=>running?min(30,max(0,clock()-anchor)):at;
// Frames are drawn a little ahead of time into a small ring of canvases, so one
// slow frame is absorbed instead of being seen.
const RING=10,spare=[],stock=new Map();
function shelve(i){
  paint(i);
  const c=spare.pop()||Object.assign(document.createElement('canvas'),{width:canvas.width,height:canvas.height});
  c.getContext('2d',{alpha:false}).drawImage(canvas,0,0);stock.set(i,c)
}
function clear(from,to){for(const [i,c] of stock)if(i<from||i>=to){spare.push(c);stock.delete(i)}}
function ahead(i){
  clear(i,i+RING);
  for(let j=i;j<min(720,i+RING);j++)if(!stock.has(j)){shelve(j);return true}
  return false
}
function show(t,force=false){
  const i=min(719,max(0,Math.floor(t*24+.00001)));
  if(!force&&i===rendered&&t!==30)return;
  if(!stock.has(i))paint(i);
  view.drawImage(stock.get(i)||canvas,0,0);rendered=i;
  scrub.value=Math.round(24*t);scrub.style.setProperty('--done',100*t/30+'%');
  $('counter').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:30'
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
function startAudio(){
  if(!ac||!mixdown)return;
  source=ac.createBufferSource();source.buffer=mixdown;source.connect(gain);source.start(0,at)
}
function pause(){
 at=now();running=false;clearTimeout(watch);cancelAnimationFrame(raf);stopAudio();ui();show(at);reveal()
}
function advance(){
 if(!running)return;
 let t=now();show(t);
 if(t>=30){pause();return}
 ahead(rendered+1);
 raf=requestAnimationFrame(advance)
}
function play(){
 if(!ready||running)return;
 if(at>=30)at=0;
 cover.classList.add('out');cover.disabled=true;
 if(!ac)try{
   ac=new AudioContext();
   gain=ac.createGain();gain.connect(ac.destination);gain.gain.value=muted?0:1;
   mixdown=ac.createBuffer(2,master.L.length,master.rate);
   mixdown.copyToChannel(master.L,0);mixdown.copyToChannel(master.R,1)
 }catch(err){ac=null;console.warn('Audio unavailable',err)}
 if(ac)ac.resume();
 wall=false;anchor=clock()-at;startAudio();running=true;ui();reveal();
 if(ac){
  const began=ac.currentTime;
  watch=setTimeout(()=>{
   if(!running||ac.currentTime!==began)return;
   stopAudio();wall=true;anchor=clock()-at;console.warn('Audio device did not start, playing silent')
  },2000)
 }
 advance()
}
function jump(t){
 const resume=running;
 if(running)pause();
 cover.classList.add('out');cover.disabled=true;
 at=min(30,max(0,t));show(at,true);reveal();
 if(resume&&at<30)play()
}
function toggle(){running?pause():play()}
function mute(){muted=!muted;if(gain)gain.gain.setTargetAtTime(muted?0:1,ac.currentTime,.012);ui();reveal()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else screenEl.requestFullscreen?.()}
function replay(){jump(0);play()}
$('play').onclick=toggle;$('restart').onclick=replay;$('sound').onclick=mute;$('full').onclick=fullscreen;
cover.onclick=play;$('movie').onclick=toggle;
screenEl.onpointermove=reveal;screenEl.onpointerleave=()=>{if(running){controls.classList.add('out');screenEl.classList.add('hide')}};
scrub.onpointerdown=()=>{drag=running;pause()};scrub.oninput=()=>jump(Number(scrub.value)/24);
window.addEventListener('pointerup',()=>{if(drag){drag=false;play()}});
window.addEventListener('pointercancel',()=>{drag=false});
window.onkeydown=e=>{
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return;
 let key=e.key.toLowerCase();
 if(e.repeat&&' mfr'.includes(key)){e.preventDefault();return} // A held key acts once.
 if(key===' ')toggle();else if(key==='m')mute();else if(key==='f')fullscreen();else if(key==='r')replay();
 else if(key==='arrowleft'||key==='arrowright')jump(now()+(key==='arrowleft'?-1:1)*(e.shiftKey?1/24:1));
 else return;e.preventDefault()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
let master;
window.Nightfall={fps:24,frames:720,ready:false,
 renderFrame(i){if(!ready||!Number.isInteger(i)||i<0||i>719)throw new RangeError('Expected frame 0 through 719');if(running)pause();jump(i/24);paint(i);return canvas},
 audio(){return master},currentFrame(){return rendered},playing(){return running}
};
(async function load(){
 try{
  await Promise.all(Object.entries(paintings).map(async ([key,url])=>{
   const im=new Image();im.src=url;await im.decode();art[key]=im
  }));
  show(0);ui();master=mixFilm();ready=true;window.Nightfall.ready=true;
  $('status').textContent='';cover.disabled=false;
  // Fill the ring behind the cover, one frame at a time.
  const warm=()=>{if(!running&&rendered===0&&ahead(1))requestAnimationFrame(warm)};warm()
 }catch(e){$('status').textContent='Could not load the film. '+e.message;console.error(e)}
})();
