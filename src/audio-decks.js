// A local media element per deck; files and live playback permissions are never
// serialized. Only gain/pitch-preserve/speed/crossfade preferences are saved.
export const defaultDeckPrefs=()=>({crossfade:0,decks:[{level:.8,speed:1,preserve:true},{level:.8,speed:1,preserve:true}]});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(n,lo,hi,def)=>typeof n==='number'&&Number.isFinite(n)?clamp(n,lo,hi):def;
export function normalizeDeckPrefs(raw){const d=defaultDeckPrefs();return {crossfade:num(raw?.crossfade,-1,1,d.crossfade),decks:d.decks.map((x,i)=>({level:num(raw?.decks?.[i]?.level,0,1,x.level),speed:num(raw?.decks?.[i]?.speed,.5,1.5,x.speed),preserve:typeof raw?.decks?.[i]?.preserve==='boolean'?raw.decks[i].preserve:true}))}}
export function crossfadeGains(value){const x=(num(value,-1,1,0)+1)*Math.PI/4;return [Math.cos(x),Math.sin(x)].map(v=>v<1e-10?0:v)}
export function validLoop(a,b,duration){return Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(duration)&&a>=0&&b<=duration&&b-a>=.15}
export const formatDeckTime=n=>!Number.isFinite(n)||n<0?'0:00':Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
export function pitchSupport(media){return ['preservesPitch','webkitPreservesPitch','mozPreservesPitch'].find(k=>k in media)||null}
export class LocalAudioDecks{
 constructor({synth,prefs,enableAudio,onChange=()=>{},onError=()=>{},onInterruption=()=>{},makeMedia=()=>new Audio(),createURL=f=>URL.createObjectURL(f),revokeURL=u=>URL.revokeObjectURL(u),setTimer=fn=>setInterval(fn,40),clearTimer=id=>clearInterval(id)}){
  Object.assign(this,{synth,enableAudio,onChange,onError,onInterruption,makeMedia,createURL,revokeURL,setTimer,clearTimer});this.prefs=normalizeDeckPrefs(prefs);this.master=1;this.recording=false;this.timer=null;this.decks=Array.from({length:2},()=>({file:null,media:null,url:null,source:null,mix:null,record:null,duration:0,position:0,loopA:0,loopB:0,loop:false,armed:false,token:0,playing:false,opening:false,pitch:null}))
 }
 signal(i){this.onChange(i)}
 interrupt(i,reason){const d=this.decks[i];if(this.recording&&d.armed&&(d.playing||d.opening))this.onInterruption(i,reason)}
 release(i){const d=this.decks[i];d.token++;d.opening=false;d.playing=false;if(d.media){d.media.onloadedmetadata=d.media.ontimeupdate=d.media.onended=d.media.onerror=null;try{d.media.pause();d.media.removeAttribute('src');d.media.load()}catch{}}for(const n of [d.source,d.mix,d.record])try{n?.disconnect()}catch{}if(d.url)this.revokeURL(d.url);d.media=d.url=d.source=d.mix=d.record=null}
 open(i){const d=this.decks[i];if(d.media)return d.media;if(!d.file)throw Error('Choose a local audio file first');const m=this.makeMedia();d.media=m;d.pitch=pitchSupport(m);m.preload='metadata';m.autoplay=false;m.loop=false;d.url=this.createURL(d.file);this.apply(i);
  m.onloadedmetadata=()=>{if(d.media!==m)return;if(!Number.isFinite(m.duration)||m.duration<=0){this.fail(i,'Unsupported audio duration');return}d.duration=m.duration;if(!validLoop(d.loopA,d.loopB,d.duration)){d.loopA=0;d.loopB=d.duration;d.loop=false}if(d.position>0)try{m.currentTime=Math.min(d.position,d.duration)}catch{}this.signal(i)};
  m.ontimeupdate=()=>{if(d.media===m)this.tick(i)};
  m.onended=()=>{if(d.media!==m)return;if(d.loop&&validLoop(d.loopA,d.loopB,d.duration)){try{m.currentTime=d.loopA;void m.play().catch(()=>this.fail(i,'Loop could not resume'))}catch{this.fail(i,'Loop could not resume')}}else{d.position=d.duration;this.interrupt(i,'file ended');this.release(i);d.armed=false;this.signal(i);this.updateTimer()}};
  m.onerror=()=>{if(d.media===m)this.fail(i,'This audio type could not be played by your browser')};
  m.src=d.url;return m
 }
 fail(i,message){this.interrupt(i,'playback error');this.release(i);this.decks[i].armed=false;this.updateTimer();this.signal(i);this.onError(message)}
 load(i,file){if(!file||typeof file.size!=='number'||file.size<=0||file.size>250e6)throw Error('Select an audio file up to 250 MB');this.stop(i,true,'file replaced');const d=this.decks[i];d.file=file;d.duration=0;d.loopA=d.loopB=0;d.loop=false;try{this.open(i);this.signal(i)}catch(e){this.fail(i,e.message)}}
 attach(i){const d=this.decks[i];if(d.source)return;const c=this.synth.ctx;d.source=c.createMediaElementSource(d.media);d.mix=c.createGain();d.record=c.createGain();d.mix.gain.value=0;d.record.gain.value=0;d.source.connect(d.mix);d.mix.connect(this.synth.liveMix);d.mix.connect(d.record);d.record.connect(this.synth.captureMix);this.apply(i,true)}
 async play(i){const d=this.decks[i];if(!d.file||d.playing||d.opening)return;d.opening=true;const token=++d.token;this.signal(i);try{if(!await this.enableAudio())throw Error('Audio output could not start');if(d.token!==token)return;const m=this.open(i);this.attach(i);if(d.duration&&d.position>=d.duration-.03){d.position=d.loop?d.loopA:0;m.currentTime=d.position}if(d.loop&&validLoop(d.loopA,d.loopB,d.duration)&&(d.position<d.loopA||d.position>=d.loopB)){d.position=d.loopA;m.currentTime=d.position}await m.play();if(d.token!==token)return;d.playing=true;this.updateTimer()}catch(e){if(d.token===token)this.fail(i,e.message||'Audio playback could not start')}finally{if(d.token===token){d.opening=false;this.signal(i)}}}
 pause(i){const d=this.decks[i];d.token++;d.opening=false;if(d.media){d.media.pause();d.position=d.media.currentTime||0}d.playing=false;this.updateTimer();this.signal(i)}
 stop(i,unload=false,reason='stopped'){const d=this.decks[i];this.interrupt(i,reason);this.release(i);d.position=0;d.armed=false;if(unload){d.file=null;d.duration=0;d.loopA=d.loopB=0;d.loop=false;d.pitch=null}this.updateTimer();this.signal(i)}
 stopAll(unload=false,reason='stopped'){for(let i=0;i<2;i++)this.stop(i,unload,reason)}
 seek(i,value){const d=this.decks[i];if(!d.duration||!Number.isFinite(value))return;d.position=clamp(value,0,d.duration);if(d.media)try{d.media.currentTime=d.position}catch{}this.signal(i)}
 setLoop(i,a,b){const d=this.decks[i];if(!validLoop(a,b,d.duration))throw Error('Loop must be at least 0.15 seconds and inside the file');d.loopA=a;d.loopB=b;this.signal(i)}
 toggleLoop(i){const d=this.decks[i];if(!validLoop(d.loopA,d.loopB,d.duration))throw Error('Set valid A/B loop points first');d.loop=!d.loop;this.signal(i)}
 tick(i){const d=this.decks[i];if(!d.media)return;d.position=d.media.currentTime||0;if(d.playing&&d.loop&&validLoop(d.loopA,d.loopB,d.duration)&&d.position>=d.loopB){try{d.media.currentTime=d.loopA;d.position=d.loopA}catch{}}this.signal(i)}
 updateTimer(){if(this.decks.some(d=>d.playing)){if(this.timer==null)this.timer=this.setTimer(()=>{for(let i=0;i<2;i++)if(this.decks[i].playing)this.tick(i)})}else if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}}
 apply(i,immediate=false){const d=this.decks[i],p=this.prefs.decks[i];if(d.media){try{d.media.playbackRate=p.speed;if(d.pitch)d.media[d.pitch]=p.preserve}catch{}}if(d.mix){const t=this.synth.ctx.currentTime,level=p.level*this.master*crossfadeGains(this.prefs.crossfade)[i],arm=d.armed&&this.recording?1:0;for(const [node,x,force] of [[d.mix,level,immediate||level===0],[d.record,arm,immediate||arm===0]]){node.gain.cancelScheduledValues(t);if(force)node.gain.setValueAtTime(x,t);else node.gain.setTargetAtTime(x,t,.025)}}}
 setPrefs(prefs){this.prefs=normalizeDeckPrefs(prefs);for(let i=0;i<2;i++)this.apply(i)}
 setMaster(master){this.master=num(master,0,1,1);for(let i=0;i<2;i++)this.apply(i)}
 setArmed(i,on){this.decks[i].armed=!!(on&&this.decks[i].file);this.apply(i);this.signal(i)}
 setRecording(on){this.recording=!!on;for(let i=0;i<2;i++)this.apply(i)}
}

export const DECK_INTERRUPTION_REASONS=['stopped','ejected','file replaced','file ended','playback error','app hidden','page left','setup recall','project restore','panic stop'];
export function normalizeDeckNotice(raw){if(!raw||typeof raw!=='object'||!Array.isArray(raw.decks)||!Array.isArray(raw.reasons))return null;const decks=[...new Set(raw.decks.filter(i=>i===0||i===1))].sort(),reasons=[...new Set(raw.reasons.filter(r=>DECK_INTERRUPTION_REASONS.includes(r)))];return decks.length&&reasons.length?{decks,reasons}:null}
export function appendDeckNotice(notice,index,reason){return normalizeDeckNotice({decks:[...(notice?.decks||[]),index],reasons:[...(notice?.reasons||[]),reason]})}
