// Emergency sample-peak soft guard after all existing dynamics stages.
// No latency-inducing oversampling/lookahead. Not a true-peak limiter:
// intersample reconstruction can still exceed the sample ceiling.
export const HEADROOM_KNEE=.75,HEADROOM_CEILING=.95;
export function softHeadroom(sample){
 if(!Number.isFinite(sample))return 0;
 const m=Math.abs(sample);if(m<=HEADROOM_KNEE)return sample;
 const u=Math.min(1,(m-HEADROOM_KNEE)/(1-HEADROOM_KNEE));
 return Math.sign(sample)*(HEADROOM_KNEE+(1-HEADROOM_KNEE)*(u-u**5/5));
}
export function headroomCurve(size=4097){
 const curve=new Float32Array(size);for(let i=0;i<size;i++)curve[i]=softHeadroom(2*i/(size-1)-1);return curve;
}
export function createOutputGuard(context,target){
 const node=context.createWaveShaper();node.curve=headroomCurve();node.oversample='none';node.connect(target);return node;
}
