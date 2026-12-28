import test from 'node:test';import assert from 'node:assert/strict';
import {softHeadroom,headroomCurve,HEADROOM_KNEE,HEADROOM_CEILING,createOutputGuard} from '../src/output-guard.js';
test('emergency sample guard is linear at normal levels, symmetric, continuous, bounded and never amplifies',()=>{
 let prior=0;for(let i=0;i<=4000;i++){const x=i/1000,y=softHeadroom(x);assert(y>=prior-1e-10&&y<=Math.min(x,HEADROOM_CEILING)+1e-10);assert.equal(softHeadroom(-x),-y);if(x<=HEADROOM_KNEE)assert.equal(x,y);prior=y}assert(softHeadroom(1)===HEADROOM_CEILING);assert(softHeadroom(99)===HEADROOM_CEILING);assert.equal(softHeadroom(NaN),0);const curve=headroomCurve();assert.equal(curve.length,4097);assert.equal(curve[2048],0);assert(Math.abs(curve[0]+HEADROOM_CEILING)<1e-7);for(let i=0;i<curve.length;i++){assert.equal(curve[i],-curve[curve.length-1-i]||0);if(i)assert(curve[i]>=curve[i-1])}
});
test('guard creates one ordinary no-oversample node and attaches target without rerouting prior dynamics',()=>{
 let target;const n={connect:t=>target=t},end={};assert.equal(createOutputGuard({createWaveShaper:()=>n},end),n);assert.equal(target,end);assert.equal(n.oversample,'none');assert.equal(n.curve.length,4097)
});
