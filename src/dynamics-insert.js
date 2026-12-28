// Real Web Audio compression with a direct non-compressed bypass path.
// Compressor nodes are allocated only for opt-in channels, preserving old
// sound and avoiding the compressor's lookahead latency when bypassed.
export const COMPRESSOR_PARAMS={
 threshold:[-60,0,1,'Threshold (dB)'],ratio:[1,20,.5,'Ratio'],attack:[.001,.5,.001,'Attack (s)'],release:[.02,1,.01,'Release (s)'],knee:[0,40,1,'Knee (dB)'],makeup:[0,12,.5,'Makeup (dB)']
};
export const MASTER_EQ_PARAMS={low:[-12,12,.5,'Low shelf (dB)'],mid:[-12,12,.5,'Mid EQ (dB)'],high:[-12,12,.5,'High shelf (dB)']};
const bounded=(v,def,[min,max])=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):def;
export const defaultCompressor=()=>({enabled:false,threshold:-24,ratio:4,attack:.008,release:.15,knee:8,makeup:0});
export function resolveCompressor(raw){const d=defaultCompressor(),out={enabled:raw?.enabled===true};for(const [k,range] of Object.entries(COMPRESSOR_PARAMS))out[k]=bounded(raw?.[k],d[k],range);return out}
export const defaultMasterFX=()=>({eq:{low:0,mid:0,high:0},compressor:defaultCompressor()});
export function resolveMasterFX(raw){return {eq:Object.fromEntries(Object.entries(MASTER_EQ_PARAMS).map(([k,range])=>[k,bounded(raw?.eq?.[k],0,range)])),compressor:resolveCompressor(raw?.compressor)}}
export function createThreeBandEQ(ctx,input){const low=ctx.createBiquadFilter(),mid=ctx.createBiquadFilter(),high=ctx.createBiquadFilter();low.type='lowshelf';low.frequency.value=180;mid.type='peaking';mid.frequency.value=1000;mid.Q.value=.85;high.type='highshelf';high.frequency.value=4200;input.connect(low).connect(mid).connect(high);return {low,mid,high}}
function setParam(param,value,t,immediate=false,time=.02){if(immediate){param.cancelScheduledValues(t);param.setValueAtTime(value,t)}else param.setTargetAtTime(value,t,time)}
export class DynamicsInsert{
 constructor(ctx,input,output){Object.assign(this,{ctx,input,output});this.dry=ctx.createGain();this.dry.gain.value=1;input.connect(this.dry).connect(output);this.node=null;this.wet=null;this.prefs=defaultCompressor();this.signature=''}
 update(raw,immediate=false){const p=resolveCompressor(raw),signature=JSON.stringify(p);if(signature===this.signature&&!immediate)return;this.signature=signature;this.prefs=p;const t=this.ctx.currentTime;
  if(!this.node&&!p.enabled)return;
  const fresh=!this.node;if(fresh){this.node=this.ctx.createDynamicsCompressor();this.wet=this.ctx.createGain();this.wet.gain.value=0;this.input.connect(this.node).connect(this.wet).connect(this.output)}
  for(const k of ['threshold','ratio','attack','release','knee'])setParam(this.node[k],p[k],t,immediate||fresh);
  setParam(this.dry.gain,p.enabled?0:1,t,immediate,.005);setParam(this.wet.gain,p.enabled?10**(p.makeup/20):0,t,immediate,.005)
 }
 get reduction(){return this.prefs.enabled&&this.node?Number(this.node.reduction)||0:0}
}
export function createMasterBus(ctx,target){const input=ctx.createGain(),eq=createThreeBandEQ(ctx,input),insert=new DynamicsInsert(ctx,eq.high,target);return {input,eq,insert}}
export function updateMasterBus(bus,raw,t,immediate=false){const p=resolveMasterFX(raw);for(const k of Object.keys(MASTER_EQ_PARAMS))setParam(bus.eq[k].gain,p.eq[k],t,immediate);bus.insert.update(p.compressor,immediate)}
