// Wake lock is explicitly enabled for the current visible document only.
export class VisibleWakeLock{
 constructor({getAPI=()=>navigator.wakeLock,isVisible=()=>!document.hidden,onChange=()=>{}}={}){Object.assign(this,{getAPI,isVisible,onChange});this.sentinel=null;this.pending=false;this.token=0;this.status='Off';this.listener=null}
 get supported(){try{return typeof this.getAPI()?.request==='function'}catch{return false}}
 get active(){return !!this.sentinel&&!this.sentinel.released}
 signal(status){this.status=status;this.onChange()}
 async enable(){if(this.active||this.pending)return;if(!this.supported)return this.signal('Screen wake lock unavailable in this browser');if(!this.isVisible())return this.signal('App must be visible');const token=++this.token;this.pending=true;this.signal('Requesting screen wake lock…');
  try{const s=await this.getAPI().request('screen');if(token!==this.token||!this.isVisible()){try{await s.release()}catch{}if(token===this.token){this.pending=false;this.signal('Released · app hidden')}return}this.pending=false;if(s.released){this.signal('Released by browser · enable again if wanted');return}this.sentinel=s;this.listener=()=>{if(this.sentinel===s){this.sentinel=null;this.listener=null;this.signal('Released by browser · enable again if wanted')}};s.addEventListener?.('release',this.listener);this.signal(s.released?'Released by browser':'Screen awake · on')}
  catch{if(token===this.token){this.pending=false;this.signal('Wake lock denied or unavailable · tap to retry')}}
 }
 release(reason='Off'){this.token++;this.pending=false;const s=this.sentinel;if(s){s.removeEventListener?.('release',this.listener);this.sentinel=null;this.listener=null;try{Promise.resolve(s.release()).catch(()=>{})}catch{}}this.signal(reason)}
 toggle(){if(this.active||this.pending)this.release();else void this.enable()}
 hidden(){if(this.active||this.pending)this.release('Released · app hidden; enable again if wanted')}
}
