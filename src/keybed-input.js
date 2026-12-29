// Screen geometry, not a claim of true finger-strike velocity sensing.
export const KEY_TOUCH_MODES=[['position','Key position · expressive'],['pressure','Reported pressure or position'],['fixed','Fixed level']];
export const KEY_TOUCH_CURVES=[['balanced','Balanced · original'],['light','Light · easier loud playing'],['firm','Firm · more travel for loud notes'],['wide','Wide · quiet pianissimo to full sound']];
export const normalizeKeyTouchCurve=x=>KEY_TOUCH_CURVES.some(([id])=>id===x)?x:'balanced';
export const normalizeKeyFixedVelocity=x=>Number.isInteger(x)&&x>=1&&x<=100?x:84;
export const normalizeKeyTouchMode=x=>KEY_TOUCH_MODES.some(([id])=>id===x)?x:'position';
const unit=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):.5;
export function keyDepth(rect,x,y,rotated=false){if(!rect||!(rect.width>0)||!(rect.height>0))return .5;return unit(rotated?(rect.right-x)/rect.width:(y-rect.top)/rect.height)}
export function pointerVelocity({mode='position',curve='balanced',fixedVelocity=84,depth=.5,pointerType='touch',pressure=.5}={}){
 if(mode==='fixed')return normalizeKeyFixedVelocity(fixedVelocity)/100;const d=unit(depth);
 // Mouse pressure is always synthetic; the Pointer Events default .5 (or
 // endpoint-only readings) is not evidence of usable pressure sensing.
 const reported=mode==='pressure'&&['touch','pen'].includes(pointerType)&&Number.isFinite(pressure)&&pressure>0&&pressure<1&&Math.abs(pressure-.5)>.005;
 const x=reported?unit(pressure):d,profile=normalizeKeyTouchCurve(curve);
 if(profile==='wide')return .06+.92*x**.88;
 if(profile==='light')return .30+.68*x**.42;
 if(profile==='firm')return .30+.68*x**1.65;
 return .30+.68*x**.82;
}
export const COLD_STRIKE_LIMIT_MS=320;
export function eligibleColdStrike(strike,{serial,now,hidden=false,epoch,ordinary=true}){
 return !!(ordinary&&!hidden&&strike?.releasedAt!=null&&!strike.cancelled&&strike.serial===serial&&strike.epoch===epoch&&now-strike.downAt<=COLD_STRIKE_LIMIT_MS&&now>=strike.releasedAt);
}
export const coldStrikeDuration=strike=>Math.max(.045,Math.min(.105,(strike.releasedAt-strike.downAt)/1000));

// Keep the original character mapping by default; compact ranges can opt
// into a fully visible chromatic window. No musical material is generated.
export const PC_KEY_CHARS='awsedftgyhujkolp;';
export function pcKeyAnchor(follow,start,count){
 if(!follow)return 60;
 const first=Math.max(21,Math.min(109-PC_KEY_CHARS.length,Math.round(Number(start)||48))),size=Math.max(PC_KEY_CHARS.length,Math.min(109-first,Math.round(Number(count)||36)));
 const c=Math.ceil(first/12)*12;
 return c+PC_KEY_CHARS.length<=first+size?c:first;
}
export function pcNoteForKey(key,anchor=60){
 const value=String(key??'').toLowerCase(),index=value.length===1?PC_KEY_CHARS.indexOf(value):-1;
 return index>=0&&Number.isInteger(anchor)&&anchor>=0&&anchor+index<=127?anchor+index:null;
}
export const keyboardInputId=(prefix,code,key)=>prefix+':'+(code||String(key||'').toLowerCase());
export function keyNavTarget(key,n,start,count){
 if(!Number.isInteger(n)||!Number.isInteger(start)||!Number.isInteger(count)||count<1)return null;
 const end=start+count-1;
 if(key==='ArrowLeft'||key==='ArrowDown')return Math.max(start,n-1);
 if(key==='ArrowRight'||key==='ArrowUp')return Math.min(end,n+1);
 if(key==='Home')return start;
 if(key==='End')return end;
 return null;
}

// Touch/pen aftertouch is relative to the first credible reading, not a
// manufactured position-to-pressure conversion. The ubiquitous .5 default
// is ignored until this individual contact reports a non-default pressure.
const crediblePressure=p=>Number.isFinite(p)&&p>0&&p<1&&Math.abs(p-.5)>.005;
export function beginTouchExpression(type,pressure){
 if(!['touch','pen'].includes(type))return null;
 return {type,baseline:crediblePressure(pressure)?pressure:null,level:0};
}
export function updateTouchExpression(current,type,pressure){
 if(!current||current.type!==type||!Number.isFinite(pressure)||pressure<0||pressure>1)return current;
 if(current.baseline===null)return crediblePressure(pressure)?{...current,baseline:pressure}:current;
 const level=Math.round(Math.max(0,Math.min(1,(pressure-current.baseline)/Math.max(.2,1-current.baseline)))*100)/100;
 return level===current.level?current:{...current,level};
}
