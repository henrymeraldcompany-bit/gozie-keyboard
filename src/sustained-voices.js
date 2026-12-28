// Original continuous instrument approximations using bounded, band-limited
// procedural periodic wavetables. No instrument recordings or proprietary coefficient sets.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
const bump=(f,centre,width)=>1/(1+((f-centre)/width)**2);
export const SUSTAINED_MODELS=['bowed','sax','drawbar','windflute','windbrass','windreed'];
export const MAX_SUSTAINED_WAVES=96;
export function sustainedProfile(model,note,velocity,articulation=1,color=1,sampleRate=44100,fundamental=440*2**((note-69)/12)){
 if(!SUSTAINED_MODELS.includes(model))return null;
 const n=clamp(note,0,127),v=clamp(velocity,0,1),a=clamp(articulation,0,1),c=clamp(color,0,4),register=clamp((n-36)/60,0,1),hard=1-a*(1-v)*.82;
 let main=[],second=[],secondRatio=1,secondCents=0,noise=0,noiseHz=1600,noiseTail=0,motion=0,motionRate=4,brightnessStart=0,brightnessHold=0,brightnessTime=.05;
 // Reserve bandwidth for maximum bend, modulation, detune and glide.
 const limit=(h,f=1)=>fundamental*h*f<sampleRate*.33;
 if(model==='bowed'){
  const ensemble=c<1.6,base=[1,.66,.49,.36,.29,.23,.17,.13,.10,.078,.055,.043];
  main=base.map((q,i)=>{const h=i+1,f=h*fundamental,body=1+.30*bump(f,350,220)+.45*bump(f,1900,850),brightness=(.32+.68*hard)**(i*.39)*(1+c*.045*i);return limit(h)?q*(i?body*brightness:1)*(i%2?-1:1):0});
  // A second, weaker, detuned upper spectrum produces slow ensemble
  // beating without a duplicate fundamental or an arbitrary pitch layer.
  if(ensemble){second=main.map((q,i)=>i?q*.24:0);secondCents=3.1+register*1.7}
  noise=(.025+.065*hard)*(.65+.35*a);noiseHz=1200+1100*hard+350*register;motion=ensemble?.050:.030;motionRate=ensemble?3.7:4.6;
  brightnessStart=Math.max(fundamental*1.7,1200+1500*hard);brightnessHold=Math.max(fundamental*2.1,2800+3500*hard);brightnessTime=.065+.05*(1-register);
 }else if(model==='sax'){
  // Reed nonlinearity supplies both odd and even harmonics. Broad,
  // independent bore/bell formants and embouchure pressure shape brightness.
  const base=[1,.55,.51,.35,.25,.19,.14,.12,.08,.065,.048,.033];
  main=base.map((q,i)=>{const h=i+1,f=h*fundamental,formant=1+.46*bump(f,750,370)+.60*bump(f,1800,900),bright=(.28+.72*hard)**(i*.46)*(1+c*.04*i);return limit(h)?q*(i?formant*bright:1):0});
  noise=(.035+.075*hard)*(.60+.40*a);noiseHz=1650+1500*hard;motion=.035;motionRate=4.8;
  brightnessStart=Math.max(fundamental*1.65,800+1550*hard);brightnessHold=Math.max(fundamental*2.2,2100+3500*hard);brightnessTime=.034+.02*(1-register);
 }else if(model==='windflute'){
  // A cylindrical air-column approximation. The fundamental dominates
  // at soft breath pressure; stronger pressure excites upper harmonics.
  // This is a generic original jet/bore timbre, not a named recording.
  const breathy=c>=1.5,base=breathy?[1,.25,.15,.08,.05,.032,.018,.012,.008,.005,.003,.002]:[1,.22,.10,.055,.025,.016,.010,.006,.004,.002,.001,0];
  main=base.map((q,i)=>{const h=i+1,f=h*fundamental,formant=1+.22*bump(f,1100,650)+.13*bump(f,2500,1000),bright=(.17+.83*hard)**(i*.67)*(1+c*.025*i);return limit(h)?q*(i?formant*bright:1)*(i%2?-1:1):0});
  noise=(breathy?.095:.025)+(breathy?.100:.045)*hard;noiseHz=(breathy?1600:2100)+1300*hard+400*register;motion=breathy?.038:.019;motionRate=breathy?4.3:3.5;
  // Opening breath gradually admits upper harmonics; sustain body never
  // decays to silence while held. The shared ADSR/bend/glide applies.
  brightnessStart=Math.max(fundamental*1.5,650+1150*hard);
  brightnessHold=Math.max(fundamental*2.1,1900+3300*hard);brightnessTime=.045+.025*(1-register);
 }else if(model==='windbrass'){
  // Generic lip/reed excitation into a flared bore: increasing pressure
  // introduces upper harmonics and progressively opens the bell spectrum.
  // Softer ensemble spectrum and a small detuned upper layer (no duplicate
  // fundamental) differ from the more focused solo trumpet.
  const ensemble=c<2.5,base=ensemble?[1,.48,.34,.23,.16,.11,.075,.052,.034,.025,.015,.01]:[1,.58,.41,.29,.205,.148,.102,.067,.045,.030,.018,.01];
  main=base.map((q,i)=>{const h=i+1,f=h*fundamental,bell=1+.32*bump(f,900,450)+.48*bump(f,2200,950),bright=(.14+.86*hard)**(i*.60)*(1+c*.018*i);return limit(h)?q*(i?bell*bright:1)*(i%2?-1:1):0});
  if(ensemble){second=main.map((q,i)=>i&&limit(i+1,1.01)?q*.15:0);secondCents=3.2+register*1.4}
  noise=(.018+.044*hard)*(.65+.35*a);noiseHz=1550+1350*hard+300*register;motion=ensemble?.045:.025;motionRate=ensemble?3.8:4.9;
  brightnessStart=Math.max(fundamental*1.65,900+1150*hard);
  brightnessHold=Math.max(fundamental*2.15,2400+3550*hard);brightnessTime=(ensemble?.060:.035)+.020*(1-register);
 }else if(model==='windreed'){
  // Original single- and double-reed approximations. The nearly cylindrical
  // clarinet bore emphasizes odd harmonics in the lower register. The
  // conical double reed admits both parities and a nasal upper formant.
  const single=c<1.5,base=single?[1,.08,.58,.055,.30,.035,.16,.025,.08,.014,.041,.008]:[1,.46,.44,.34,.245,.19,.135,.09,.054,.036,.022,.012];
  const evenLift=single?1+register*1.1:1;
  main=base.map((q,i)=>{const h=i+1,f=h*fundamental,formant=single?1+.18*bump(f,1200,610)+.28*bump(f,2600,900):1+.24*bump(f,900,420)+.53*bump(f,2300,850),bright=(.24+.76*hard)**(i*.62)*(1+c*.025*i),parity=h%2===0?evenLift:1;return limit(h)?q*(i?formant*bright*parity:1)*(h%4===3?-1:1):0});
  noise=(single?.024:.045)+(single?.038:.066)*hard;noiseHz=(single?1650:2050)+1350*hard+300*register;motion=single?.022:.034;motionRate=single?3.9:4.8;
  brightnessStart=Math.max(fundamental*1.65,(single?760:1100)+1050*hard);
  brightnessHold=Math.max(fundamental*2.2,(single?2200:2850)+3200*hard);brightnessTime=(single?.035:.029)+.018*(1-register);
 }else{
  // General drawbar ratios, not the registrations of a named organ.
  // A secondary oscillator at f/2 carries only the sub-octave and
  // fifth coupler; the exact played fundamental remains in main.
  const full=c>=2.4,base=full?[1,.64,.51,.38,.28,.20,0,.14]:[1,.46,.30,.19,.10,.06,0,.035];
  main=base.map((x,i)=>limit(i+1)?x:0);second=[full?.27:.14,0,full?.20:.11];second=second.map((x,i)=>limit(i+1,.5)?x:0);secondRatio=.5;
  noise=(.025+.055*(a*v+(1-a)*.5));noiseHz=2300;noiseTail=.009;motion=full?.115:.065;motionRate=full?5.8:1.1;
 }
 const sum=main.reduce((z,x)=>z+Math.abs(x),0)+second.reduce((z,x)=>z+Math.abs(x),0),norm=Math.max(1,sum*.77);
 return {main:main.map(x=>x/norm),second:second.map(x=>x/norm),secondRatio,secondCents,noise,noiseHz:Math.min(sampleRate*.40,noiseHz),noiseTail,motion,motionRate,brightnessStart:Math.min(sampleRate*.44,brightnessStart),brightnessHold:Math.min(sampleRate*.44,brightnessHold),brightnessTime}
}
export const TABLE_LENGTH=2048;
// Compile fixed sine basis once; per-note synthesis is multiply/add only.
// The final sample and first sample share the same periodic boundary.
const BASIS=Array.from({length:12},(_,h)=>Float32Array.from({length:TABLE_LENGTH},(_,i)=>Math.sin(2*Math.PI*(h+1)*i/TABLE_LENGTH)));
export function sustainedPCM(partials){const pcm=new Float32Array(TABLE_LENGTH);for(let h=0;h<Math.min(partials.length,BASIS.length);h++){const a=partials[h];if(!a)continue;const sin=BASIS[h];for(let i=0;i<TABLE_LENGTH;i++)pcm[i]+=a*sin[i]}return pcm}
export const sustainedRate=(hz,length,rate)=>hz*length/rate;
export class SustainedWaveCache{
 constructor(context,max=MAX_SUSTAINED_WAVES){this.context=context;this.max=max;this.entries=new Map()}
 get(partials){const key=JSON.stringify(partials),hit=this.entries.get(key);if(hit){this.entries.delete(key);this.entries.set(key,hit);return hit}
  const wave=this.context.createBuffer(1,TABLE_LENGTH,this.context.sampleRate);wave.copyToChannel(sustainedPCM(partials),0);this.entries.set(key,wave);if(this.entries.size>this.max)this.entries.delete(this.entries.keys().next().value);return wave}
}
