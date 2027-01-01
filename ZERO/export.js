// Saves the film as an MP4 with the browser's own encoders. Nothing to install.
// H.264 picture, AAC sound, written here box by box.
const bytes=(...a)=>{let n=0;const P=a.map(x=>typeof x==='string'?Uint8Array.from(x,c=>c.charCodeAt(0)):x instanceof Uint8Array?x:Uint8Array.from(x));for(const p of P)n+=p.length;const o=new Uint8Array(n);n=0;for(const p of P){o.set(p,n);n+=p.length}return o},
 u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],u16=v=>[v>>>8&255,v&255],u24=v=>[v>>>16&255,v>>>8&255,v&255],u64=v=>[...u32(Math.floor(v/4294967296)),...u32(v>>>0)],
 mbox=(type,...a)=>{const b=bytes(...a);return bytes(u32(b.length+8),type,b)},fbox=(type,ver,flags,...a)=>mbox(type,[ver],u24(flags),...a),list32=a=>{const o=new Uint8Array(a.length*4),d=new DataView(o.buffer);a.forEach((v,i)=>d.setUint32(i*4,v));return o};
// video: {w,h,fps,avcC,colour,sizes,keys}. audio: {rate,asc,sizes,skip,length}.
function movieHead(video,audio,mdatAt){
 const V=video.sizes.length,sec=V/video.fps,MS=1000,A=audio?audio.sizes.length:0,perV=video.fps,chunksV=[],chunksA=[];let at=mdatAt,i=0,j=0,s=0;
 const order=[];while(i<V||j<A){const nv=min(perV,V-i);if(nv>0){chunksV.push({at,n:nv});for(let k=0;k<nv;k++){order.push(['v',i]);at+=video.sizes[i++]}}s++;const want=audio?min(A,i>=V?A:Math.ceil((s*audio.rate+audio.skip)/1024)):0,na=want-j;if(na>0){chunksA.push({at,n:na});for(let k=0;k<na;k++){order.push(['a',j]);at+=audio.sizes[j++]}}}
 const stsc=C=>{const r=[];C.forEach((c,k)=>{if(!k||C[k-1].n!==c.n)r.push(k+1,c.n,1)});return fbox('stsc',0,0,u32(r.length/3),list32(r))},stco=C=>fbox('stco',0,0,u32(C.length),list32(C.map(c=>c.at))),
  mat=list32([65536,0,0,0,65536,0,0,0,1073741824]),dinf=mbox('dinf',fbox('dref',0,0,u32(1),fbox('url ',0,1))),hd=(t,n)=>fbox('hdlr',0,0,u32(0),t,u32(0),u32(0),u32(0),n+'\0'),
  c=video.colour,avc1=mbox('avc1',[0,0,0,0,0,0],u16(1),new Uint8Array(16),u16(video.w),u16(video.h),u32(4718592),u32(4718592),u32(0),u16(1),new Uint8Array(32),u16(24),[255,255],mbox('avcC',video.avcC),mbox('colr','nclx',u16(c.p),u16(c.t),u16(c.m),[c.full?128:0])),
  vtrak=mbox('trak',fbox('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(Math.round(sec*MS)),u32(0),u32(0),u16(0),u16(0),u16(0),u16(0),mat,u32(video.w*65536),u32(video.h*65536)),mbox('mdia',fbox('mdhd',0,0,u32(0),u32(0),u32(video.fps*1000),u32(V*1000),u16(21956),u16(0)),hd('vide','Picture'),mbox('minf',fbox('vmhd',0,1,u16(0),u16(0),u16(0),u16(0)),dinf,mbox('stbl',fbox('stsd',0,0,u32(1),avc1),fbox('stts',0,0,u32(1),u32(V),u32(1000)),fbox('stss',0,0,u32(video.keys.length),list32(video.keys.map(k=>k+1))),stsc(chunksV),fbox('stsz',0,0,u32(0),u32(V),list32(video.sizes)),stco(chunksV)))));
 let atrak=new Uint8Array(0);
 if(audio){const d=bytes([4],[13+2+audio.asc.length+0],[64,21],u24(0),u32(256000),u32(192000),[5],[audio.asc.length],audio.asc),es=bytes([3],[3+d.length+3],u16(2),[0],d,[6,1,2]),
  mp4a=mbox('mp4a',[0,0,0,0,0,0],u16(1),u32(0),u32(0),u16(2),u16(16),u32(0),u32(audio.rate*65536),fbox('esds',0,0,es));
  atrak=mbox('trak',fbox('tkhd',0,3,u32(0),u32(0),u32(2),u32(0),u32(Math.round(audio.length/audio.rate*MS)),u32(0),u32(0),u16(0),u16(1),u16(256),u16(0),mat,u32(0),u32(0)),mbox('edts',fbox('elst',0,0,u32(1),u32(Math.round(audio.length/audio.rate*MS)),u32(audio.skip),u16(1),u16(0))),mbox('mdia',fbox('mdhd',0,0,u32(0),u32(0),u32(audio.rate),u32(A*1024),u16(21956),u16(0)),hd('soun','Sound'),mbox('minf',fbox('smhd',0,0,u16(0),u16(0)),dinf,mbox('stbl',fbox('stsd',0,0,u32(1),mp4a),fbox('stts',0,0,u32(1),u32(A),u32(1024)),stsc(chunksA),fbox('stsz',0,0,u32(0),u32(A),list32(audio.sizes)),stco(chunksA)))))}
 const total=at-mdatAt,mvhd=fbox('mvhd',0,0,u32(0),u32(0),u32(MS),u32(Math.round(sec*MS)),u32(65536),u16(256),u16(0),u32(0),u32(0),mat,new Uint8Array(24),u32(3));
 return {head:bytes(mbox('ftyp','isom',u32(512),'isomiso2avc1mp41'),mbox('moov',mvhd,vtrak,atrak),u32(total+8),'mdat'),order}
}
function movie(video,audio){let h=movieHead(video,audio,0);h=movieHead(video,audio,h.head.length);return h}
const COLOUR={bt709:1,smpte170m:6,bt470bg:5,'iec61966-2-1':13,rgb:0,'bt2020-ncl':9,smpte432:12,bt2020:9,linear:8,pq:16,hlg:18};
// Encodes frames a up to b. give(kind,chunkBytes,isKey) receives them in order.
async function encodeVideo(a,b,o,give){
 const w=o.width||1920,h=Math.round(w*9/16/2)*2,slow=o.slow||1;let info=null,fail=null,due=0;const two=document.createElement('canvas');two.width=w;two.height=h;const g=two.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';
 const enc=new VideoEncoder({output(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);if(m?.decoderConfig?.description&&!info){const s=m.decoderConfig.colorSpace||{};info={w,h,fps:30,avcC:Array.from(new Uint8Array(m.decoderConfig.description)),colour:{p:COLOUR[s.primaries]??1,t:COLOUR[s.transfer]??1,m:COLOUR[s.matrix]??1,full:!!s.fullRange}}}give('v',d,c.type==='key',c.timestamp)},error(e){fail=e}});
 enc.configure({codec:w>1280?'avc1.640028':'avc1.64001f',width:w,height:h,framerate:30,bitrate:o.bitrate||(w>1280?9e6:4e6),latencyMode:'quality',avc:{format:'avc'}});
 for(let n=a;n<b;n++){
  paint(n);if(o.bones)skeleton(n);g.drawImage(canvas,0,0,w,h);if(o.subtitles)drawSubtitle(g,n/30,w,h);
  for(let r=0;r<slow;r++){const f=new VideoFrame(two,{timestamp:Math.round(due*1e6/30),duration:33333});enc.encode(f,{keyFrame:due%60===0});f.close();due++}
  while(enc.encodeQueueSize>3)await new Promise(r=>setTimeout(r,1));if(fail)throw fail;if(n%15===0){o.progress?.((n-a)/(b-a));await new Promise(r=>setTimeout(r,0))}
 }
 await enc.flush();enc.close();if(fail)throw fail;return info
}
async function encodeAudio(L,R,rate,give){
 let asc=null,fail=null;const enc=new AudioEncoder({output(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);if(m?.decoderConfig?.description&&!asc)asc=Array.from(new Uint8Array(m.decoderConfig.description));give('a',d)},error(e){fail=e}});
 enc.configure({codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate:192000});
 for(let i=0;i<L.length;i+=rate){const n=min(rate,L.length-i),d=new Float32Array(n*2);d.set(L.subarray(i,i+n));d.set(R.subarray(i,i+n),n);const a=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i*1e6/rate),data:d});enc.encode(a);a.close();while(enc.encodeQueueSize>8)await new Promise(r=>setTimeout(r,1));if(fail)throw fail}
 await enc.flush();enc.close();if(fail)throw fail;return asc
}
// Samples of run-in before the sound begins. Measured: this encoder adds none.
const AAC_RUNIN=0;
async function saveMovie(o={}){
 const a=o.from??0,b=o.to??COUNT_,V={sizes:[],keys:[],parts:[]},A={sizes:[],parts:[]};
 const info=await encodeVideo(a,b,o,(k,d,key)=>{if(key)V.keys.push(V.sizes.length);V.sizes.push(d.length);V.parts.push(new Blob([d]))});
 let audio=null;if(!o.slow||o.slow===1){const r=master.rate,i0=Math.round(a/30*r),i1=Math.round(b/30*r),L=master.L.subarray(i0,i1),R=master.R.subarray(i0,i1);const asc=await encodeAudio(L,R,r,(k,d)=>{A.sizes.push(d.length);A.parts.push(new Blob([d]))});audio={rate:r,asc,sizes:A.sizes,skip:AAC_RUNIN,length:L.length}}
 const {head,order}=movie({...info,sizes:V.sizes,keys:V.keys},audio);return new Blob([head,...order.map(([k,i])=>k==='v'?V.parts[i]:A.parts[i])],{type:'video/mp4'})
}
