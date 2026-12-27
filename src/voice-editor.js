import {VOICES} from './music.js?v=12';
export const MODELS=['piano','fm','organ','pluck','bass','strings','pad','choir','flute','brass','reed','lead','custom'];
export const WAVES=['sine','triangle','square','sawtooth'];
export const PATCH_PARAMS={
 attack:[.002,2,.002,'Attack (s)'],decay:[.005,3,.005,'Decay (s)'],sustain:[0,1,.01,'Sustain'],release:[.02,4,.02,'Release (s)'],
 cutoff:[80,18000,10,'Low-pass cutoff (Hz)'],resonance:[.1,12,.1,'Resonance'],color:[0,4,.1,'Harmonic color'],
 fmRatio:[.5,8,.1,'FM ratio'],fmIndex:[0,8,.1,'FM depth'],vibrato:[0,100,1,'Vibrato (cents)'],vibratoRate:[.2,12,.1,'Vibrato rate (Hz)'],
 detune:[0,50,1,'Oscillator spread (cents)'],velocity:[0,1,.01,'Velocity sensitivity'],osc2:[0,1,.01,'Second oscillator level']
};
export const MIX_PARAMS={low:[-15,15,.5,'Low EQ (dB)'],mid:[-15,15,.5,'Mid EQ (dB)'],high:[-15,15,.5,'High EQ (dB)'],reverbSend:[0,1,.01,'Reverb send'],delaySend:[0,1,.01,'Delay send']};
const bounded=(v,def,[min,max])=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):def;
export function resolvePatch(voice,edit={}){
 const base=VOICES[voice]||VOICES[0],x=edit&&typeof edit==='object'?edit:{};
 const defaults={...base,cutoff:18000,resonance:.707,fmRatio:base.color>=2?3:2,fmIndex:1.4+base.color*.6,vibrato:0,vibratoRate:5,detune:0,velocity:1,osc2:.3};
 const out={...defaults};
 for(const [k,range] of Object.entries(PATCH_PARAMS))out[k]=bounded(x[k],defaults[k],range);
 out.model=MODELS.includes(x.model)?x.model:base.model;out.wave=WAVES.includes(x.wave)?x.wave:'triangle';out.wave2=WAVES.includes(x.wave2)?x.wave2:'sine';return out;
}
export function resolveMix(edit={}){
 const x=edit&&typeof edit==='object'?edit:{},defaults={low:0,mid:0,high:0,reverbSend:1,delaySend:1};
 return Object.fromEntries(Object.entries(MIX_PARAMS).map(([k,range])=>[k,bounded(x[k],defaults[k],range)]));
}
export function normalizePatchBank(input){
 if(!Array.isArray(input))return [];
 return input.slice(0,32).filter(p=>p&&typeof p.name==='string'&&p.name.trim()&&Number.isInteger(p.voice)&&VOICES[p.voice]).map(p=>({name:p.name.trim().slice(0,48),voice:p.voice,patch:resolvePatch(p.voice,p.patch)}));
}
