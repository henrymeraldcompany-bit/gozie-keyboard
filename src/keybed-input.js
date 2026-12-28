// Screen geometry, not a claim of true finger-strike velocity sensing.
export const KEY_TOUCH_MODES=[['position','Key position · expressive'],['pressure','Reported pressure or position'],['fixed','Fixed level · 84%']];
export const normalizeKeyTouchMode=x=>KEY_TOUCH_MODES.some(([id])=>id===x)?x:'position';
const unit=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):.5;
export function keyDepth(rect,x,y,rotated=false){if(!rect||!(rect.width>0)||!(rect.height>0))return .5;return unit(rotated?(rect.right-x)/rect.width:(y-rect.top)/rect.height)}
export function pointerVelocity({mode='position',depth=.5,pointerType='touch',pressure=.5}={}){
 if(mode==='fixed')return .84;const d=unit(depth);
 // Mouse pressure is always synthetic; the Pointer Events default .5 (or
 // endpoint-only readings) is not evidence of usable pressure sensing.
 const reported=mode==='pressure'&&['touch','pen'].includes(pointerType)&&Number.isFinite(pressure)&&pressure>0&&pressure<1&&Math.abs(pressure-.5)>.005;
 return .30+.68*(reported?unit(pressure):d)**.82;
}
export const COLD_STRIKE_LIMIT_MS=320;
export function eligibleColdStrike(strike,{serial,now,hidden=false,epoch,ordinary=true}){
 return !!(ordinary&&!hidden&&strike?.releasedAt!=null&&!strike.cancelled&&strike.serial===serial&&strike.epoch===epoch&&now-strike.downAt<=COLD_STRIKE_LIMIT_MS&&now>=strike.releasedAt);
}
export const coldStrikeDuration=strike=>Math.max(.045,Math.min(.105,(strike.releasedAt-strike.downAt)/1000));
