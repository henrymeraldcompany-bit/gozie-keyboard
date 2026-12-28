import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keyDepth,pointerVelocity,normalizeKeyTouchMode,eligibleColdStrike,coldStrikeDuration,COLD_STRIKE_LIMIT_MS} from '../src/keybed-input.js';
import {defaultState} from '../src/music.js';
import {emptyProject,validateProject} from '../src/project.js';
import {registrationRecall} from '../src/registration-memory.js';
test('position velocity uses local key length under normal or clockwise-rotated geometry, fixed and pressure fallbacks',()=>{
 const r={top:10,right:210,width:200,height:100};assert.equal(keyDepth(r,110,90),.8);assert.equal(keyDepth(r,50,50,true),.8);assert.equal(keyDepth(r,210,50,true),0);assert.equal(keyDepth(r,-1,0,true),1);assert.equal(keyDepth(null,0,0),.5);
 const v=d=>pointerVelocity({depth:d});assert(v(.1)<v(.9));assert(v(.1)>=.3&&v(.9)<1);assert.equal(pointerVelocity({mode:'fixed',depth:.1,pressure:.9}),.84);
 const pressure=(p,type='touch')=>pointerVelocity({mode:'pressure',depth:.5,pointerType:type,pressure:p});assert.equal(pressure(.5),v(.5));assert.equal(pressure(1),v(.5));assert.equal(pressure(.2,'mouse'),v(.5));assert(pressure(.2)<pressure(.8));assert(pressure(.2,'pen')<pressure(.8,'pen'));
});
test('only latest prompt cold first tap may sound; cancellation, old context, old strike, hidden or expired input never queues sound',()=>{
 const h={serial:4,epoch:2,downAt:100,releasedAt:115,cancelled:false},env={serial:4,epoch:2,now:180,hidden:false};assert(eligibleColdStrike(h,env));assert.equal(coldStrikeDuration(h),.045);assert.equal(coldStrikeDuration({...h,releasedAt:400}),.105);assert(!eligibleColdStrike({...h,cancelled:true},env));assert(!eligibleColdStrike(h,{...env,serial:5}));assert(!eligibleColdStrike(h,{...env,epoch:3}));assert(!eligibleColdStrike(h,{...env,hidden:true}));assert(!eligibleColdStrike(h,{...env,ordinary:false}));assert(!eligibleColdStrike(h,{...env,now:h.downAt+COLD_STRIKE_LIMIT_MS+1}));assert(!eligibleColdStrike({...h,releasedAt:null},env));
});
test('touch preference migrates and persists without changing existing split/voices; keyboard Freeze preserves current value',()=>{
 const p=emptyProject();p.settings.keyTouchMode='fixed';p.settings.splitEnabled=true;p.settings.parts[3].voice=9;const out=validateProject(p);assert.equal(out.settings.keyTouchMode,'fixed');assert.equal(out.settings.parts[3].voice,9);assert(out.settings.splitEnabled);delete p.settings.keyTouchMode;assert.equal(validateProject(p).settings.keyTouchMode,'position');assert.equal(normalizeKeyTouchMode('unknown'),'position');
 const current={...defaultState(),keyTouchMode:'pressure'},saved={...defaultState(),keyTouchMode:'fixed'};assert.equal(registrationRecall(current,saved,{enabled:true,categories:['keyboard']}).keyTouchMode,'pressure');assert.equal(registrationRecall(current,saved,{enabled:false,categories:[]}).keyTouchMode,'fixed');
});
