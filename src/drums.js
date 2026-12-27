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
export function makeDrumPCM(note,kitId='studio',sampleRate=44100){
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
