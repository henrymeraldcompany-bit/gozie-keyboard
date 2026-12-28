// Audio remains only in this document's memory. One retained take plus an
// in-progress capture at most; no project, browser storage or network writes.
export const MAX_TAKE_BYTES=32*1024*1024;
export function takeFilename(type,partial=false){const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':type.includes('wav')?'wav':type.includes('mpeg')?'mp3':'webm';return 'GOZIE-performance'+(partial?'-partial':'')+'.'+ext}
// A partial MediaRecorder container is not necessarily playable. Only retain
// interrupted output if this browser can recognize local audio metadata.
export function probePartialTake(blob,{signal,makeMedia=()=>new Audio(),createURL=b=>URL.createObjectURL(b),revokeURL=u=>URL.revokeObjectURL(u),timeout=2500}={}){return new Promise(resolve=>{
 if(signal?.aborted||!blob?.size)return resolve(false);let media,url,timer,done=false;
 const finish=ok=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);if(media){media.onloadedmetadata=media.onerror=null;try{media.pause();media.removeAttribute('src');media.load()}catch{}}if(url)revokeURL(url);resolve(!!ok)};
 const abort=()=>finish(false);
 try{media=makeMedia();media.preload='metadata';media.autoplay=false;media.onloadedmetadata=()=>finish(media.readyState>=1&&(media.duration>0||media.duration===Infinity));media.onerror=()=>finish(false);url=createURL(blob);timer=setTimeout(()=>finish(false),timeout);signal?.addEventListener('abort',abort,{once:true});media.src=url}catch{finish(false)}
})}
export class SessionAudioRecorder{
 constructor({makeRecorder=stream=>new MediaRecorder(stream),probe=probePartialTake,onChange=()=>{},onRecording=()=>{},onNotice=()=>{},createURL=b=>URL.createObjectURL(b),revokeURL=u=>URL.revokeObjectURL(u),clickDownload=(url,name)=>{const a=document.createElement('a');a.href=url;a.download=name;a.click()},setTimer=(f,ms)=>setTimeout(f,ms),clearTimer=id=>clearTimeout(id),maxBytes=MAX_TAKE_BYTES}={}){
  Object.assign(this,{makeRecorder,probe,onChange,onRecording,onNotice,createURL,revokeURL,clickDownload,setTimer,clearTimer,maxBytes});this.active=null;this.retained=null;this.status='Ready to record';this.urls=new Map()
 }
 get busy(){return !!this.active}
 get recording(){return this.active?.phase==='recording'}
 signal(){this.onChange()}
 statusText(text){this.status=text;this.signal()}
 start(stream){if(this.active)return false;let rec;
  try{rec=this.makeRecorder(stream);const a={rec,chunks:[],size:0,phase:'recording',reason:null,timer:null,probeAbort:null,finished:false};this.active=a;
   rec.ondataavailable=e=>this.chunk(a,e.data);
   rec.onerror=()=>this.interrupt(a,'Recorder reported an error');
   rec.onstop=()=>void this.finalize(a);
   rec.start(1000);this.onRecording(true);this.statusText('Recording audio · 32 MB maximum per take');return true
  }catch{if(this.active){this.detach(this.active);this.active=null;try{if(rec.state!=='inactive')rec.stop()}catch{}}this.onRecording(false);this.statusText('Audio recording could not start');return false}
 }
 chunk(a,blob){if(this.active!==a||a.finished||!blob?.size)return;if(a.size+blob.size>this.maxBytes){this.interrupt(a,'Recording memory limit reached');return}a.chunks.push(blob);a.size+=blob.size}
 detach(a){if(a.timer!==null){this.clearTimer(a.timer);a.timer=null}a.rec.ondataavailable=a.rec.onerror=a.rec.onstop=null;a.probeAbort?.abort()}
 finishing(a){if(this.active!==a||a.finished)return false;if(a.phase!=='finishing'){a.phase='finishing';this.onRecording(false);this.statusText(a.reason?'Recording interrupted · waiting for final data':'Finishing audio recording…')}if(a.timer===null)a.timer=this.setTimer(()=>{if(this.active===a&&!a.finished){a.reason??='Recorder did not finish normally';void this.finalize(a)}},3500);return true}
 interrupt(a,reason){if(this.active!==a||a.finished)return;a.reason??=reason;const already=a.phase==='finishing';if(!this.finishing(a))return;if(already)this.statusText('Recording interrupted · waiting for final data');try{if(a.rec.state!=='inactive')a.rec.stop()}catch{}}
 interruptCapture(reason='Audio interrupted'){const a=this.active;if(!a||a.finished)return false;this.interrupt(a,reason);return true}
 stop(){const a=this.active;if(!a||a.phase!=='recording')return false;if(!this.finishing(a))return false;try{if(a.rec.state!=='inactive')a.rec.stop()}catch{a.reason??='Recorder could not stop normally'}return true}
 async finalize(a){if(this.active!==a||a.finished)return;if(a.phase==='recording')a.reason??='Recorder stopped unexpectedly';a.finished=true;if(a.timer!==null){this.clearTimer(a.timer);a.timer=null}a.rec.ondataavailable=a.rec.onerror=a.rec.onstop=null;try{if(a.rec.state!=='inactive')a.rec.stop()}catch{}this.onRecording(false);
  const type=a.rec.mimeType||a.chunks.find(x=>x.type)?.type||'audio/webm',partial=!!a.reason,blob=new Blob(a.chunks,{type});a.chunks=[];a.size=0;
  if(!blob.size){this.active=null;this.statusText(partial?'Interrupted take had no recoverable audio':'No audio data was captured');return}
  if(partial){a.phase='checking';a.probeAbort=new AbortController();this.statusText('Checking interrupted audio…');let playable=false;try{playable=await this.probe(blob,{signal:a.probeAbort.signal})}catch{}if(this.active!==a)return;if(!playable){this.active=null;this.statusText('Interrupted take could not be verified as playable');return}}
  if(this.active!==a)return;this.active=null;this.clearURLs();this.retained={blob,type,partial,reason:a.reason,name:takeFilename(type,partial)};
  this.statusText(partial?'Partial take retained · '+a.reason:'Completed take retained in this session');
  if(!partial)this.downloadAgain();else this.onNotice('Partial audio available. Review it before relying on the take.')
 }
 clearURLs(){for(const [url,timer] of this.urls){this.clearTimer(timer);try{this.revokeURL(url)}catch{}}this.urls.clear()}
 downloadAgain(){if(!this.retained)return false;try{const {blob,name}=this.retained;while(this.urls.size>=3){const [url,id]=this.urls.entries().next().value;this.clearTimer(id);this.revokeURL(url);this.urls.delete(url)}const url=this.createURL(blob),timer=this.setTimer(()=>{this.urls.delete(url);try{this.revokeURL(url)}catch{}},1600);this.urls.set(url,timer);this.clickDownload(url,name);return true}catch{this.onNotice('Download could not start · retained copy is still available');return false}}
 discard(){if(!this.retained)return false;this.clearURLs();this.retained=null;if(!this.active)this.statusText('Retained audio discarded');else this.signal();return true}
 teardown(){const a=this.active;this.active=null;if(a){this.detach(a);a.chunks=[];try{if(a.rec.state!=='inactive')a.rec.stop()}catch{}}this.onRecording(false);this.clearURLs();this.retained=null;this.status='Ready to record'}
}
