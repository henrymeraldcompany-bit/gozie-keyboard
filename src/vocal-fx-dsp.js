// Original bounded mono DSP. No microphone access, samples or network here.
// Wet processor only: the native vocal graph provides dry/wet and safety routes.
export const VOCAL_FX_MODES=[['dry','Dry / bypass'],['harmony','Fixed-interval harmony'],['vocoder','12-band vocoder']];
export const VOCAL_CARRIERS=[['saw','Bright harmonic carrier'],['pulse','Hollow odd-harmonic carrier']];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const defaultVocalFX=()=>({fxMode:'dry',fxMix:.35,harmonyShift:7,vocoderRoot:48,vocoderCarrier:'saw'});
export function normalizeVocalFX(raw){const d=defaultVocalFX(),x=raw||{};return {fxMode:VOCAL_FX_MODES.some(([k])=>k===x.fxMode)?x.fxMode:d.fxMode,fxMix:Number.isFinite(x.fxMix)?clamp(x.fxMix,0,1):d.fxMix,harmonyShift:Number.isInteger(x.harmonyShift)&&x.harmonyShift>=-12&&x.harmonyShift<=12&&x.harmonyShift!==0?x.harmonyShift:d.harmonyShift,vocoderRoot:Number.isInteger(x.vocoderRoot)?clamp(x.vocoderRoot,36,72):d.vocoderRoot,vocoderCarrier:VOCAL_CARRIERS.some(([k])=>k===x.vocoderCarrier)?x.vocoderCarrier:d.vocoderCarrier}}
export class DelayPitchShift{
 constructor(rate){
  this.grain=Math.max(32,Math.round(rate*.055));this.margin=Math.max(8,Math.round(rate*.004));
  let size=1;while(size<this.grain+this.margin+4)size*=2;this.buffer=new Float32Array(size);this.mask=size-1;this.write=0;this.phase=0;this.ratio=1.5
 }
 reset(ratio){this.buffer.fill(0);this.write=0;this.phase=0;this.ratio=ratio}
 tap(p){const delay=this.margin+(this.ratio>=1?1-p:p)*this.grain,position=this.write-delay,i=Math.floor(position),frac=position-i;return this.buffer[i&this.mask]*(1-frac)+this.buffer[(i+1)&this.mask]*frac}
 process(x){
  this.buffer[this.write]=x;const p=this.phase,p2=(p+.5)%1,w=Math.sin(Math.PI*p)**2;
  const y=this.tap(p)*w+this.tap(p2)*(1-w);this.write=(this.write+1)&this.mask;this.phase=(p+Math.abs(this.ratio-1)/this.grain)%1;return y
 }
}
class Bandpass{
 constructor(rate,hz){const w=2*Math.PI*hz/rate,a=Math.sin(w)/(2*2.6),norm=1/(1+a);this.b0=a*norm;this.b2=-this.b0;this.a1=-2*Math.cos(w)*norm;this.a2=(1-a)*norm;this.z1=this.z2=0}
 reset(){this.z1=this.z2=0}
 process(x){const y=this.b0*x+this.z1;this.z1=this.z2-this.a1*y;this.z2=this.b2*x-this.a2*y;return y}
}
export class EnvelopeVocoder{
 constructor(rate){
  this.rate=rate;this.centers=[110,165,245,365,545,810,1200,1780,2650,3900,5600,7900].filter(hz=>hz<rate*.43);
  this.analysis=this.centers.map(hz=>new Bandpass(rate,hz));this.synthesis=this.centers.map(hz=>new Bandpass(rate,hz));this.envelopes=new Float32Array(this.centers.length);this.attack=1-Math.exp(-1/(rate*.008));this.release=1-Math.exp(-1/(rate*.065));this.phase=0;this.frequency=130.8;this.shape='saw';this.harmonics=12
 }
 reset(root,shape){for(const b of [...this.analysis,...this.synthesis])b.reset();this.envelopes.fill(0);this.phase=0;this.frequency=440*2**((root-69)/12);this.shape=shape;this.harmonics=Math.max(1,Math.min(12,Math.floor(this.rate*.42/this.frequency)))}
 process(x){
  // Original band-limited carrier; only envelope-modulated output is routed.
  this.phase=(this.phase+this.frequency/this.rate)%1;const a=2*Math.PI*this.phase;let carrier=0;
  const skip=this.shape==='pulse'?2:1;for(let h=1;h<=this.harmonics;h+=skip)carrier+=Math.sin(a*h)/h;carrier*=.55;
  let y=0;for(let i=0;i<this.analysis.length;i++){const level=Math.abs(this.analysis[i].process(x)),old=this.envelopes[i],e=old+(level-old)*(level>old?this.attack:this.release);this.envelopes[i]=e;y+=e*this.synthesis[i].process(carrier)}
  return Math.tanh(y*5)*.65
 }
}
export class VocalFXDSP{
 constructor(rate){this.pitch=new DelayPitchShift(rate);this.vocoder=new EnvelopeVocoder(rate);this.prefs=defaultVocalFX();this.configure(this.prefs,true)}
 configure(raw,force=false){const p=normalizeVocalFX(raw),old=this.prefs;this.prefs=p;if(force||old.fxMode!==p.fxMode||old.harmonyShift!==p.harmonyShift)this.pitch.reset(2**(p.harmonyShift/12));if(force||old.fxMode!==p.fxMode||old.vocoderRoot!==p.vocoderRoot||old.vocoderCarrier!==p.vocoderCarrier)this.vocoder.reset(p.vocoderRoot,p.vocoderCarrier)}
 process(x){const v=Number.isFinite(x)?clamp(x,-1,1):0;if(this.prefs.fxMode==='harmony')return clamp(this.pitch.process(v),-.85,.85);if(this.prefs.fxMode==='vocoder')return this.vocoder.process(v);return 0}
 dispose(){this.pitch.reset(1);this.vocoder.reset(48,'saw');this.prefs=defaultVocalFX()}
}
