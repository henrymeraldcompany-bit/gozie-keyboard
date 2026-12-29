// Voice-part expression preferences are saved; live wheel/pressure and device
// ownership deliberately remain session-only.
export const EXPRESSION_PARAMS={
 modDepth:[0,150,1,'Wheel vibrato depth (cents)'],modRate:[.3,12,.1,'Expression vibrato rate (Hz)'],
 pressureVibrato:[0,100,1,'Pressure vibrato depth (cents)'],pressureGain:[0,1,.05,'Pressure level boost (+0–6 dB)'],
 wheelFilter:[-3,3,.1,'Wheel brightness (cutoff octaves)'],pressureFilter:[-3,3,.1,'Pressure brightness (cutoff octaves)'],velocityFilter:[-3,3,.1,'Strike brightness (cutoff octaves)'],
 velocityCurve:[.5,2,.05,'Velocity curve (1 linear)'],glide:[0,.25,.005,'Mono overlap glide (s)']
};
export const defaultExpression=()=>({modDepth:0,modRate:5.5,pressureVibrato:0,pressureGain:0,wheelFilter:0,pressureFilter:0,velocityFilter:0,velocityCurve:1,legato:false,continuousLegato:false,glide:.045});
const unit=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
export function resolveExpression(raw){const d=defaultExpression(),out={legato:raw?.legato===true,continuousLegato:raw?.continuousLegato===true};for(const [k,[lo,hi]] of Object.entries(EXPRESSION_PARAMS)){const v=raw?.[k];out[k]=typeof v==='number'&&Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d[k]}return out}
export function expressionSignal(raw,wheel=0,pressure=0,velocity=1){const p=resolveExpression(raw);return {cutoffOctaves:p.wheelFilter*unit(wheel)+p.pressureFilter*unit(pressure)+p.velocityFilter*(unit(velocity)-1),depth:p.modDepth*unit(wheel)+p.pressureVibrato*unit(pressure),rate:p.modRate,gain:1+p.pressureGain*unit(pressure)}}
export function expressiveCutoff(base,sampleRate,octaves){return Math.max(20,Math.min(sampleRate*.49,base*2**octaves))}
export function expressiveVelocity(velocity,raw){return unit(velocity)**resolveExpression(raw).velocityCurve}
export class MidiExpressionTracker{
 constructor(){this.channel=new Map();this.poly=new Map();this.modOwner=null}
 key(port,channel,note){return JSON.stringify(note==null?[port,channel]:[port,channel,note])}
 setChannel(port,channel,value){this.channel.set(this.key(port,channel),unit(value))}
 setPoly(port,channel,note,value){this.poly.set(this.key(port,channel,note),unit(value))}
 forgetPoly(port,channel,note){this.poly.delete(this.key(port,channel,note))}
 pressure({port,channel,rawNote}){return this.poly.get(this.key(port,channel,rawNote))??this.channel.get(this.key(port,channel))??0}
 ownMod(port,channel){this.modOwner={port,channel}}
 clear(port,channel){const match=(p,c)=>(port==null||p===port)&&(channel==null||c===channel);for(const map of [this.channel,this.poly])for(const key of map.keys()){const [p,c]=JSON.parse(key);if(match(p,c))map.delete(key)}if(this.modOwner&&match(this.modOwner.port,this.modOwner.channel)){this.modOwner=null;return true}return false}
}

// Retain the original excitation and waveform only within a safe local pitch
// interval; wide/alias-prone or changed-patch transitions must strike afresh.
export function continuousPitchAllowed(from,to,sampleRate,highestRatio){
 return [from,to,sampleRate,highestRatio].every(x=>Number.isFinite(x)&&x>0)&&to/from>=.5&&to/from<=2&&to*highestRatio<sampleRate*.33;
}

// Playback-rate anchor is explicit, including interruption of another glide.
// AudioParam.value is not a reliable scheduled value for a future timestamp.
export function continuousRateAt(ramp,t){
 if(t<=ramp.start)return ramp.from;
 if(t>=ramp.end||ramp.end<=ramp.start)return ramp.to;
 return ramp.from*(ramp.to/ramp.from)**((t-ramp.start)/(ramp.end-ramp.start));
}
