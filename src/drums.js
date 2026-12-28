// Original algorithmic percussion; no recordings or third-party sample data.
// General MIDI note numbers 35–81 retain their usual instrument identities.
const rows=[
 ['Acoustic bass drum','kick',48,.38],['Bass drum 1','kick',57,.34],['Side stick','stick',950,.09],
 ['Acoustic snare','snare',172,.19],['Hand clap','clap',1300,.20],['Electric snare','snare',220,.14],
 ['Low floor tom','tom',75,.35],['Closed hi-hat','hat',6800,.09],['High floor tom','tom',91,.30],
 ['Pedal hi-hat','hat',4500,.12],['Low tom','tom',108,.27],['Open hi-hat','hat',7400,.65],
 ['Low-mid tom','tom',128,.25],['Hi-mid tom','tom',146,.24],['Crash cymbal 1','cymbal',3900,1.05],
 ['High tom','tom',173,.23],['Ride cymbal 1','ride',4800,.74],['Chinese cymbal','cymbal',2850,.72],
 ['Ride bell','bell',820,.42],['Tambourine','shaker',5600,.25],['Splash cymbal','cymbal',6500,.42],
 ['Cowbell','bell',640,.26],['Crash cymbal 2','cymbal',3100,1.22],['Vibraslap','rattle',680,.40],
 ['Ride cymbal 2','ride',3600,.83],['High bongo','hand',380,.15],['Low bongo','hand',260,.18],
 ['Mute high conga','hand',220,.09],['Open high conga','hand',202,.30],['Low conga','hand',142,.34],
 ['High timbale','rim',480,.22],['Low timbale','rim',310,.29],['High agogo','bell',1040,.31],
 ['Low agogo','bell',770,.33],['Cabasa','shaker',2900,.13],['Maracas','shaker',6500,.18],
 ['Short whistle','whistle',1950,.17],['Long whistle','whistle',1570,.54],['Short guiro','scrape',2900,.16],
 ['Long guiro','scrape',2100,.55],['Claves','stick',1910,.08],['High wood block','stick',1320,.11],
 ['Low wood block','stick',880,.15],['Mute cuica','cuica',560,.15],['Open cuica','cuica',390,.34],
 ['Mute triangle','triangle',1630,.12],['Open triangle','triangle',1420,.92],
];
export const DRUM_NOTES=rows.map(([name,kind,freq,seconds],i)=>({note:i+35,name,kind,freq,seconds}));
export const DRUM_KITS=[
 {id:'studio',name:'Studio acoustic',pitch:1,tail:1,noise:1,metal:1,attack:1,body:1},
 {id:'electro',name:'Electro punch',pitch:.85,tail:.68,noise:.64,metal:1.33,attack:1.55,body:1.32},
 {id:'brush',name:'Soft jazz brush',pitch:.96,tail:1.15,noise:1.45,metal:.65,attack:.44,body:.62},
 {id:'world',name:'World percussion',pitch:1.18,tail:.90,noise:.80,metal:.89,attack:1.1,body:1.2},
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(x,d,min,max)=>typeof x==='number'&&Number.isFinite(x)?clamp(x,min,max):d;
export const defaultDrumSetup=()=>({kit:'studio',edits:{}});
export const validDrumNote=n=>Number.isInteger(n)&&n>=35&&n<=81;
export const drumName=n=>validDrumNote(n)?DRUM_NOTES[n-35].name:'Fallback · '+DRUM_NOTES[mapDrumNote(n)-35].name;
export function normalizeDrumSetup(raw) {
 const setup=defaultDrumSetup();
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return setup;
 if(DRUM_KITS.some(k=>k.id===raw.kit))setup.kit=raw.kit;
 if(raw.model==='classic')setup.model='classic';
 if(raw.edits&&typeof raw.edits==='object'&&!Array.isArray(raw.edits)){
  for(const [key,v] of Object.entries(raw.edits)){
   const n=Number(key);if(!validDrumNote(n)||String(n)!==key||!v||typeof v!=='object')continue;
   const tune=num(v.tune,0,-12,12),level=num(v.level,1,0,1.5);
   if(tune!==0||level!==1)setup.edits[n]={tune,level};
  }
 }
 return setup;
}
export const drumEdit=(setup,n)=>setup.edits[n]??{tune:0,level:1};
// Out-of-map notes keep legacy pads audible with a bounded, deterministic mapping.
export const mapDrumNote=n=>validDrumNote(n)?n:35+((Math.round(Number(n)||0)-35)%47+47)%47;
export function makeClassicDrumPCM(note,kitId='studio',sampleRate=44100){
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Invalid audio sample rate');
 const n=mapDrumNote(note),{kind,freq,seconds}=DRUM_NOTES[n-35],kit=DRUM_KITS.find(k=>k.id===kitId)||DRUM_KITS[0];
 const duration=Math.min(1.7,seconds*kit.tail),count=Math.max(16,Math.ceil(duration*sampleRate));
 const pcm=new Float32Array(count),tau=2*Math.PI,f=freq*kit.pitch;
 let seed=(n*0x9e3779b1+DRUM_KITS.indexOf(kit)*0x165667b1)>>>0,last=0,low=0,phase=0,max=0;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1};
 const sin=Math.sin,E=Math.exp;
 const decay=(t,time,rate=6)=>E(-rate*t/Math.max(.01,time));
 for(let i=0;i<count;i++){
  const t=i/sampleRate,noise=rand();low+=(noise-low)*.2;const bright=noise-low,grain=noise-last;last=noise;
  let v=0;
  const click=kit.attack*decay(t,.014,4)*bright;
  switch(kind){
   case 'kick':{
    phase+=tau*(f+135*kit.attack*E(-t*45))/sampleRate;
    v=.78*kit.body*sin(phase)*decay(t,duration,6)+.15*sin(2*phase)*decay(t,.045)+.11*click;break}
   case 'snare':{
    const tone=sin(tau*f*t)+.4*sin(tau*f*1.63*t),body=decay(t,duration,8);
    v=.33*kit.body*tone*body+.68*kit.noise*(.6*bright+.4*low)*decay(t,duration,4.5)+.12*click;break}
   case 'clap':{
    const strikes=[0,.013,.029].reduce((a,x)=>a+(t>=x?decay(t-x,.025,6):0),0);
    v=.67*kit.noise*bright*(strikes+.45*decay(t,duration,5))+.1*sin(tau*f*t)*decay(t,.045);break}
   case 'tom':{
    phase+=tau*f*(1+.27*kit.attack*E(-t*26))/sampleRate;
    v=.68*kit.body*(sin(phase)+.19*sin(1.61*phase)*decay(t,.055))*decay(t,duration,6)+.15*click+.08*low*decay(t,.04);break}
   case 'hat':case 'cymbal':case 'ride':{
    const freq2=f/(kind==='hat'?2.4:2.1),metal=(sin(tau*freq2*t)+.45*sin(tau*freq2*1.371*t)+.36*sin(tau*freq2*1.917*t))*.38;
    const env=decay(t,duration,4.2),b=kind==='ride'?.44:kind==='hat'?.19:.28;
    v=(b*kit.metal*metal+.57*kit.noise*bright)*env+.10*click;
    if(kind==='ride')v+=.15*sin(tau*f*.31*t)*decay(t,.25,4);break}
   case 'bell':case 'triangle':{
    const ratios=kind==='triangle'?[1,1.53,2.08,2.74]:[1,1.51,2.22,2.73];
    v=ratios.reduce((a,r,j)=>a+sin(tau*f*r*t)*decay(t,duration,4+j*1.7)/(1+j),0)*.47*kit.metal+.12*click;break}
   case 'hand':case 'rim':{
    phase+=tau*f*(1+.16*E(-t*35))/sampleRate;
    const r=kind==='rim'?1.77:1.45;
    v=.65*kit.body*(sin(phase)+.26*sin(r*phase)*decay(t,.085))*decay(t,duration,6)+(.17*kit.noise*bright+.12*click)*decay(t,.07,3);break}
   case 'stick':v=.64*kit.body*(sin(tau*f*t)+.3*sin(tau*f*2.17*t))*decay(t,duration,8)+.27*click;break;
   case 'shaker':{
    const a=(.48+.52*sin(tau*(n===54?31:43)*t)**2),metal=sin(tau*f*.65*t)+.35*sin(tau*f*1.11*t);
    v=.69*kit.noise*(.85*bright+.15*grain)*a*decay(t,duration,4)+.12*kit.metal*metal*decay(t,duration,5);break}
   case 'rattle':v=(.55*kit.noise*bright+.32*sin(tau*f*t))*Math.pow(.5+.5*sin(tau*34*t),3)*decay(t,duration,4);break;
   case 'whistle':{
    phase+=tau*f*(1+.025*sin(tau*18*t)+.07*E(-t*30))/sampleRate;
    v=(.72*sin(phase)+.1*bright*kit.noise)*Math.min(1,t/.014)*decay(t,duration,2.5);break}
   case 'scrape':v=.76*kit.noise*(bright+.15*sin(tau*f*t))*Math.pow(.5+.5*sin(tau*48*t),2)*decay(t,duration,3);break;
   case 'cuica':{
    phase+=tau*f*(1+.35*sin(tau*10*t))/sampleRate;
    v=(.63*sin(phase)+.22*sin(phase*2)+.12*kit.noise*low)*decay(t,duration,4);break}
  }
  // Short attack/tail ramps prevent discontinuities; bounded peak preserves headroom.
  const fade=Math.min(1,i/Math.max(1,sampleRate*.001), (count-1-i)/Math.max(1,sampleRate*.012));
  pcm[i]=v*fade;max=Math.max(max,Math.abs(pcm[i]));
 }
 const gain=Math.min(1.12,.89/Math.max(.1,max));
 for(let i=0;i<count;i++)pcm[i]*=gain;
 pcm[0]=pcm[count-1]=0;return pcm;
}
// The original engine remains byte-for-byte available in Classic mode.
// Only these membrane/cymbal families use new velocity-shaped voices.
const expressiveDrum=n=>[35,36,38,40,41,42,43,44,45,46,47,48,50].includes(n);
export function drumVelocityLayer(note,velocity=.8,model='expressive'){
 if(model==='classic'||!expressiveDrum(mapDrumNote(note)))return -1;
 return Math.max(0,Math.min(4,Math.round(clamp(Number.isFinite(velocity)?velocity:.8,0,1)*4)));
}
export function drumBufferKey(note,kitId,velocity,model='expressive'){
 const n=mapDrumNote(note),layer=drumVelocityLayer(n,velocity,model);
 return kitId+':'+n+':'+(layer<0?'classic':layer);
}
export function makeDrumPCM(note,kitId='studio',sampleRate=44100,velocity=.8,model='expressive'){
 const n=mapDrumNote(note),layer=drumVelocityLayer(n,velocity,model);
 if(layer<0)return makeClassicDrumPCM(n,kitId,sampleRate);
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Invalid audio sample rate');
 const {kind,freq,seconds}=DRUM_NOTES[n-35],kit=DRUM_KITS.find(k=>k.id===kitId)||DRUM_KITS[0];
 // Quantize only timbre, not the actual output gain. The same cache key
 // always reproduces the same force, sweep and original deterministic noise.
 const force=layer/4,f=freq*kit.pitch,tau=2*Math.PI,E=Math.exp,sin=Math.sin,nyquist=sampleRate/2;
 const duration=Math.min(1.7,seconds*kit.tail),count=Math.max(16,Math.ceil(duration*sampleRate)),pcm=new Float32Array(count);
 let seed=(n*0x9e3779b1+DRUM_KITS.indexOf(kit)*0x165667b1)>>>0,noiseLow=0,noiseMid=0,noiseHigh=0,phase=0,peak=0,sum=0;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1};
 // Fixed-Hz filter constants are sample-rate invariant, with high bands
 // bounded by the actual digital Nyquist frequency.
 const alpha=hz=>1-E(-tau*Math.min(hz,nyquist*.88)/sampleRate),aLow=alpha(kind==='kick'?230:kind==='tom'?530:650),aMid=alpha(kind==='hat'?1900:1700),aHigh=alpha(kind==='hat'?(3100+force*6100):(2800+force*5600));
 const mode=(hz)=>hz<nyquist*.88?1:0;
 // Skip any oscillator above the guarded frequency band.
 const harmonic=(phaseRatio,actualHz)=>mode(actualHz)?sin(phaseRatio):0;
 const hatRatios=[.47,.59,.74,.91,1.12,1.37],hatAmps=[.2,.24,.16,.135,.11,.08];
 const hatModes=kind==='hat'?hatRatios.map((r,j)=>({hz:f*r,amp:hatAmps[j]*mode(f*r),phase:j*1.39,rate:4+j*.8})).filter(x=>x.amp):[];
 const damp=(t,time,rate=6)=>E(-rate*t/Math.max(.005,time));
 for(let i=0;i<count;i++){
  const t=i/sampleRate,noise=rand();noiseLow+=aLow*(noise-noiseLow);noiseMid+=aMid*(noise-noiseMid);noiseHigh+=aHigh*(noise-noiseHigh);
  const bodyNoise=noiseMid-noiseLow,upperNoise=noiseHigh-noiseMid,air=noise-noiseHigh;
  let v=0;
  if(kind==='kick'){
   const sweep=40+115*force*kit.attack,inst=f+sweep*E(-t*(43+force*18));phase+=tau*inst/sampleRate;
   const fundamental=sin(phase)*damp(t,duration,5.8);
   const shell=harmonic(phase*2.04,inst*2.04)*damp(t,.065,4.5),edge=harmonic(phase*3.11,inst*3.11)*damp(t,.027,4);
   const strike=(bodyNoise*.24+upperNoise*.76+air*.15)*damp(t,.020,5);
   v=kit.body*(.83*fundamental+(.055+.14*force)*shell+(.008+.06*force)*edge)+kit.attack*(.06+.45*force)*strike;
  }else if(kind==='snare'){
   const inst=f*(1+(.025+.06*force)*E(-t*40));phase+=tau*inst/sampleRate;
   const membrane=(.85*sin(phase)+(.34+.24*force)*harmonic(phase*1.63,inst*1.63)*damp(t,.08,3)+(.07+.14*force)*harmonic(phase*2.16,inst*2.16)*damp(t,.045,4))*damp(t,duration,7);
   const wire=(.52*bodyNoise+.48*upperNoise+(.12+.62*force)*air)*damp(t,duration*(.82+.18*force),4.6);
   const stick=(upperNoise+.26*air)*damp(t,.013,4.8);
   v=.39*kit.body*membrane+(.44+.29*force)*kit.noise*wire+(.05+.23*force)*kit.attack*stick;
  }else if(kind==='tom'){
   const inst=f*(1+(.09+.27*force*kit.attack)*E(-t*(27+7*force)));phase+=tau*inst/sampleRate;
   const modes=.82*sin(phase)+(.12+.12*force)*harmonic(phase*1.52,inst*1.52)*damp(t,.11,3.5)+(.035+.12*force)*harmonic(phase*2.17,inst*2.17)*damp(t,.048,4.5);
   const strike=(.45*bodyNoise+.55*upperNoise)*damp(t,.02,4.1);
   v=kit.body*modes*damp(t,duration,5.9)+(.06+.31*force)*kit.attack*strike+.04*kit.noise*noiseLow*damp(t,.04,4);
  }else if(kind==='hat'){
   const open=n===46,pedal=n===44,env=damp(t,duration*(.82+.18*force),open?4.0:5.0);
   let metal=0;for(const m of hatModes)metal+=m.amp*sin(tau*m.hz*t+m.phase)*damp(t,duration,m.rate);
   // Harder strike excites the upper modes and high-frequency noise;
   // closed/pedal tails stay short, open retains its resonant wash.
   const wash=(.25+(pedal?.15:0))*bodyNoise+(.68-.26*force)*upperNoise+(.10+.78*force)*air;
   const strike=(upperNoise+.5*air)*damp(t,.013,4.2);
   v=(.35+.17*force)*kit.metal*metal+(.52+.14*force)*kit.noise*wash*env+(.06+.20*force)*kit.attack*strike;
  }
  const fade=Math.min(1,i/Math.max(1,sampleRate*.0007),(count-1-i)/Math.max(1,sampleRate*.012));
  pcm[i]=v*fade;peak=Math.max(peak,Math.abs(pcm[i]));sum+=pcm[i]*pcm[i];
 }
 // Match layer energy per family and kit so a harder strike cannot get
 // quieter merely by crossing a velocity-layer boundary. Actual MIDI/
 // touch output gain remains continuous; no automatic gain on the mix.
 const target=kind==='hat'?.065*Math.sqrt(kit.noise):kind==='snare'?.065*Math.sqrt((kit.body+kit.noise)/2):.11*Math.sqrt(kit.body);
 const gain=Math.min(target/Math.max(.000001,Math.sqrt(sum/count)),.89/Math.max(.000001,peak));for(let i=0;i<count;i++)pcm[i]*=gain;pcm[0]=pcm[count-1]=0;return pcm;
}
