// Playback. The picture follows the audio clock, or the system clock if sound
// never starts. Detail drops a step if this machine falls behind, and returns to
// full whenever the film is paused or exported.
const FPS=30,COUNT_=INDEX.length,TOTAL=COUNT_/FPS,screenEl=$("cinema"),cover=$("cover"),controls=$("controls"),scrub=$("seek"),subEl=$("subs");
let ac=null,mixdown=null,source=null,gain=null,playhead=0,anchor=0,running=false,muted=false,ready=false,rendered=-1,timer=0,drag=false,raf=0,silent=false,watch=0,missed=0,detail=1,master=null,subs=true,speed=1,stopAt=TOTAL,loopFrom=-1,bonesOn=false,busy=false;
const clock=()=>ac&&!silent?ac.currentTime:performance.now()*.001,now=()=>running?min(stopAt,max(0,(clock()-anchor)*speed)):playhead,clockText=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
const lineAt=t=>LINES.find(l=>t>=l.a&&t<l.b);
function showSub(t){const l=subs&&lineAt(t),s=l?l.text:'';if(subEl.textContent!==s){subEl.textContent=s;subEl.classList.toggle('vo',!!(l&&l.vo))}}
function drawSubtitle(g,t,w,h){const l=lineAt(t);if(!l)return;const k=h/1080;g.font=(l.vo?'italic ':'')+'600 '+Math.round(44*k)+'px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=9*k;g.strokeStyle='rgba(12,14,30,.92)';g.strokeText(l.text,w/2,h*.925);g.fillStyle='#fff6e2';g.fillText(l.text,w/2,h*.925)}
// Joints and the two shared points of contact, for checking a pose.
function skeleton(n){const f=frame(n);if(n>=4764)return;look(f.eye,f.aim,f.fov,f.roll);mode(false);const J=[[0,1],[1,2],[2,3],[1,4],[4,8],[8,10],[1,5],[5,9],[9,11],[0,12],[12,14],[14,16],[16,18],[0,13],[13,15],[15,17],[17,19]];gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
 for(const a of f.actors){const M_=pose(a).M,P=i=>[M_[i][3],M_[i][7],M_[i][11]];for(const [i,j] of J)beam(P(i),P(j),.004,i%2?'#ff3ad0':'#25e6ff',1,2.4,0,false);for(const j of [0,1])glow(pose(a).palm(j),.014,'#ffffff',1,7,1,false)}flush()}
function show(t,force=false){
 const i=min(COUNT_-1,max(0,floor(t*FPS+.00001)));showSub(i/FPS);if(!force&&i===rendered&&t!==TOTAL)return;
 if(running&&speed===1&&rendered>=0&&i>rendered){missed=missed*.94+(i-rendered-1);if(missed>3.2&&detail>.6){detail=detail>.9?.8:.6;missed=0;setDetail(detail)}}
 paint(i);if(bonesOn)skeleton(i);rendered=i;scrub.value=i;scrub.style.setProperty('--done',100*t/TOTAL+'%');$('counter').textContent=clockText(t)+' / '+clockText(TOTAL)
}
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
function ui(){
 $('play').innerHTML=icon(running?'M5 3H10V21H5ZM14 3H19V21H14Z':'M6 3L21 12L6 21Z');
 $('sound').innerHTML=icon('M2 9H6L12 4V20L6 15H2Z '+(muted?'M15 9L16.5 7.5L19 10L21.5 7.5L23 9L20.5 12L23 15L21.5 16.5L19 14L16.5 16.5L15 15L17.5 12Z':'M15 8Q20 12 15 16V13Q16.5 12 15 11Z M17 4Q28 12 17 20V17Q24 12 17 7Z'));
 $('sound').setAttribute('aria-label',muted?'Unmute':'Mute');$('cc').style.opacity=subs?1:.45;$('cc').setAttribute('aria-pressed',subs)
}
function reveal(){clearTimeout(timer);if(!cover.classList.contains('out'))return;controls.classList.remove('out');screenEl.classList.remove('hide');if(running&&!drag)timer=setTimeout(()=>{if(!controls.matches(':hover')&&running){controls.classList.add('out');screenEl.classList.add('hide')}},1550)}
function stopAudio(){if(source){source.stop();source.disconnect();source=null}}
function startAudio(){if(!ac||!mixdown)return;source=ac.createBufferSource();source.buffer=mixdown;source.playbackRate.value=speed;source.connect(gain);source.start(0,playhead)}
function sharp(){if(detail<1){detail=1;setDetail(1);return true}return false}
function pause(){playhead=now();running=false;clearTimeout(watch);cancelAnimationFrame(raf);stopAudio();ui();show(playhead,sharp());reveal()}
function advance(){if(!running)return;const t=now();show(t);if(t>=stopAt-1e-6){pause();if(loopFrom>=0){playhead=loopFrom;play()}return}raf=requestAnimationFrame(advance)}
function play(){
 if(!ready||running||busy)return;if(playhead>=stopAt)playhead=loopFrom>=0?loopFrom:0;cover.classList.add('out');cover.disabled=true;
 if(!ac)try{ac=new AudioContext({sampleRate:master.rate});gain=ac.createGain();gain.connect(ac.destination);gain.gain.value=muted?0:1;mixdown=ac.createBuffer(2,master.L.length,master.rate);mixdown.copyToChannel(master.L,0);mixdown.copyToChannel(master.R,1)}catch(err){ac=null;console.warn('Audio unavailable',err)}
 if(ac)ac.resume();silent=false;missed=0;rendered=-1;anchor=clock()-playhead/speed;startAudio();running=true;ui();reveal();
 if(ac){const began=ac.currentTime;watch=setTimeout(()=>{if(!running||ac.currentTime!==began)return;stopAudio();silent=true;anchor=clock()-playhead/speed;console.warn('Audio device did not start, playing silent')},2000)}
 advance()
}
function jump(t){if(busy)return;const resume=running;if(running)pause();cover.classList.add('out');cover.disabled=true;playhead=min(TOTAL,max(0,t));show(playhead,true);reveal();if(resume&&playhead<stopAt)play()}
function toggle(){running?pause():play()}
function mute(){muted=!muted;if(gain)gain.gain.setTargetAtTime(muted?0:1,ac.currentTime,.012);ui();reveal()}
function captions(){subs=!subs;showSub(now());ui();reveal()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else screenEl.requestFullscreen?.()}
function replay(){stopAt=TOTAL;loopFrom=-1;speed=1;jump(0);play()}
// Save the film. Takes several minutes, and the tab must stay open.
async function save(withSubs=subs){
 if(!ready||busy)return;if(running)pause();sharp();busy=true;const say=$('status');
 try{const b=await saveMovie({subtitles:withSubs,progress:u=>{say.textContent='Saving the film as an MP4. '+Math.round(u*100)+'%. Keep this tab open.'}}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=withSubs?'ZERO_subtitled.mp4':'ZERO.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);say.textContent='Saved to your Downloads folder.'}
 catch(e){say.textContent='Could not save. '+e.message}busy=false;show(playhead,true);setTimeout(()=>{say.textContent=''},6000)
}
$('play').onclick=toggle;$('restart').onclick=replay;$('sound').onclick=mute;$('full').onclick=fullscreen;$('cc').onclick=captions;$('save').onclick=()=>save();
cover.onclick=play;canvas.onclick=toggle;scrub.max=COUNT_;screenEl.onpointermove=reveal;screenEl.onpointerleave=()=>{if(running){controls.classList.add('out');screenEl.classList.add('hide')}};
scrub.onpointerdown=()=>{drag=running;pause()};scrub.oninput=()=>jump(Number(scrub.value)/FPS);window.addEventListener('pointerup',()=>{if(drag){drag=false;play()}});window.addEventListener('pointercancel',()=>{drag=false});
window.onkeydown=e=>{if(!ready||e.altKey||e.metaKey||e.ctrlKey)return;const key=e.key.toLowerCase();if(e.repeat&&' mfrcb'.includes(key)){e.preventDefault();return}
 if(key===' ')toggle();else if(key==='m')mute();else if(key==='c')captions();else if(key==='f')fullscreen();else if(key==='r')replay();else if(key==='b'){bonesOn=!bonesOn;show(now(),true)}else if(key==='arrowleft'||key==='arrowright')jump(now()+(key==='arrowleft'?-1:1)*(e.shiftKey?1/FPS:1));else return;e.preventDefault()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(running)pause();$('status').textContent='The graphics driver restarted. Reload the page to continue.'});
// Addresses for inspection: #frame=1104  #shot=07&speed=0.5  #range=840-1380&bones=1
function visit(){
 const q=new URLSearchParams(location.hash.slice(1));if(![...q.keys()].length)return false;if(running)pause();speed=min(4,max(.05,Number(q.get('speed'))||1));bonesOn=q.get('bones')==='1';if(q.has('subs'))subs=q.get('subs')!=='0';let a=null,b=COUNT_;
 if(q.has('frame')){stopAt=TOTAL;loopFrom=-1;jump(Number(q.get('frame'))/FPS);ui();return true}
 if(q.has('shot')){const s=SHOTS.find(s=>s.id===Number(q.get('shot')));if(s){a=s.a;b=s.b}}else if(q.has('range')){[a,b]=q.get('range').split('-').map(Number)}
 if(a!==null&&a>=0&&b>a){stopAt=min(COUNT_,b)/FPS;loopFrom=a/FPS;jump(loopFrom);ui();return true}ui();return false
}
window.addEventListener('hashchange',visit);
window.ZERO={fps:FPS,frames:COUNT_,ready:false,renderFrame(i){if(!ready||!Number.isInteger(i)||i<0||i>=COUNT_)throw new RangeError('Expected frame 0 through '+(COUNT_-1));if(running)pause();sharp();jump(i/FPS);return canvas},audio(){return master},currentFrame(){return rendered},playing(){return running},save};
// The score is mixed on a second core. Recorded lines are laid over it.
function compose(){return new Promise(done=>{const here=()=>setTimeout(()=>done(mixFilm()),30);try{const src='const {sin,cos,PI,pow,max,min,abs,sqrt,exp,floor,tanh}=Math;'+rand+';const LINES='+JSON.stringify(LINES)+';'+mixFilm+';const m=mixFilm();postMessage(m,[m.L.buffer,m.R.buffer])',url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(url);w.onmessage=e=>{w.terminate();URL.revokeObjectURL(url);done(e.data)};w.onerror=e=>{e.preventDefault();w.terminate();here()}}catch{here()}})}
async function addVoices(m){for(const [k,b64] of Object.entries(VOICES)){const s=atob(b64),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);const d=await new OfflineAudioContext(1,1,m.rate).decodeAudioData(b.buffer),x=d.getChannelData(0),y=d.numberOfChannels>1?d.getChannelData(1):x,o=Math.round(LINES[k-1].a*m.rate);let p=.01;for(const v of x)p=max(p,abs(v));const g=.85/p;for(let i=0;i<x.length&&o+i<m.L.length;i++){const v=(x[i]+y[i])*.5*g;m.L[o+i]=max(-.98,min(.98,m.L[o+i]+v));m.R[o+i]=max(-.98,min(.98,m.R[o+i]+v))}}return m}
(async function load(){
 try{const score=compose();await new Promise(r=>setTimeout(r,20));thread();setDetail(1);paintSkies();actorsReady();buildPlaces();paint(4612);ui();$('status').textContent='Mixing the sound…';master=await addVoices(await score);ready=true;window.ZERO.ready=true;$('status').textContent='';cover.disabled=false;visit()}
 catch(e){$('status').textContent='Could not load the film. '+e.message;console.error(e.stack||e)}
})();
