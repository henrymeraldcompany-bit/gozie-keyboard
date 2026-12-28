// Original modal approximations of plucked strings and struck electric tines.
// Derived from general string excitation/decay principles, not instrument recordings.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
const resonance=(f,centre,width)=>1/(1+((f-centre)/width)**2);
export const EXPRESSIVE_MODELS=['steel','tine','fingerbass'];
export function instrumentProfile(model,note,velocity,articulation=1,color=1,sampleRate=44100,fundamental=440*2**((note-69)/12)){
 if(!EXPRESSIVE_MODELS.includes(model))return null;
 const n=clamp(note,0,127),v=clamp(velocity,0,1),a=clamp(articulation,0,1),c=clamp(color,0,4),r=clamp((n-36)/60,0,1),hard=1-a*(1-v)*.85;
 let partials=[],noise,noiseHz,noiseDecay;
 const add=(ratio,level,decay,body,fall)=>{if(fundamental*ratio<sampleRate*.44&&level>.00004)partials.push({ratio,level,decay,body,fall})};
 if(model==='tine'){
  const d=3.5*2**(-(n-48)/36),bright=.14+.86*hard**1.6;
  // Fundamental tine motion plus small asymmetric/magnetic sidebands and
  // higher inharmonic strike modes, which damp faster than the body.
  const modes=[[1,1,1,.90,.10],[2,.19,.51,.70,.07],[3,.30,.41,.56,.06],[4,.08,.23,.40,.04],[5.18,.21,.15,.30,.027],[7.13,.14,.09,.22,.018],[9.31,.065,.06,.18,.013]];
  for(const [ratio,l,tail,b,fall] of modes)add(ratio,l*(ratio===1?1:bright*(1+.13*c)),Math.max(.055,d*tail),b,fall);
  noise=.016+.045*hard*v;noiseHz=2100+1700*hard;noiseDecay=.008;
 }else{
  const bass=model==='fingerbass',pick=bass?.21-.035*hard+.008*c:.185-.055*hard+.009*c;
  const stiffness=bass?.000018:.000055+.00010*r*r,d=(bass?2.6:2.05)*2**(-(n-48)/(bass?43:34));
  // Pluck displacement ∝ sin(pi*k*position)/k². Bridge/pickup
  // emphasizes velocity (one frequency factor); harder attacks also excite
  // higher modes. Body response is a broad, pitch-dependent resonance.
  const base=Math.abs(Math.sin(Math.PI*pick));
  for(let k=1;k<=8;k++){
   const ratio=k*Math.sqrt((1+stiffness*k*k)/(1+stiffness)),f=fundamental*ratio;
   const displacement=Math.abs(Math.sin(Math.PI*k*pick))/base;
   const bridge=bass?1+.22*resonance(f,240,130):1+.35*resonance(f,210,110)+.28*resonance(f,470,200)+.19*resonance(f,1050,390);
   const bright=k===1?1:(.30+.70*hard)**((k-1)*(bass?.65:.45))*(1+.06*c*(k-1));
   const level=displacement/Math.pow(k,bass?1.34:1.12)*bridge*bright;
   add(ratio,level,Math.max(.055,d/(1+.35*(k-1)**1.28)*(1-.09*v*(k-1)/7)),Math.max(.27,.89-.078*(k-1)),.045/(1+.2*(k-1)));
  }
  noise=(bass?.018:.038)+(bass?.055:.115)*hard*v**1.3;noiseHz=(bass?850:1750)+(bass?1000:2200)*hard;noiseDecay=bass?.009:.014;
 }
 const norm=Math.max(1,partials.reduce((t,p)=>t+p.level,0)*.77);
 return {partials:partials.map(p=>({...p,level:p.level/norm})),noise:noise*(.55+.45*a),noiseHz:Math.min(sampleRate*.4,noiseHz),noiseDecay,noiseSeconds:.047};
}
