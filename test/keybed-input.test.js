import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keyDepth,pointerVelocity,normalizeKeyTouchMode,normalizeKeyTouchCurve,normalizeKeyFixedVelocity,eligibleColdStrike,coldStrikeDuration,COLD_STRIKE_LIMIT_MS,PC_KEY_CHARS,pcKeyAnchor,pcNoteForKey,keyboardInputId,keyNavTarget,beginTouchExpression,updateTouchExpression} from '../src/keybed-input.js';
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

test('touch calibration preserves exact balanced mapping, supports quiet range and bounded fixed level',()=>{
 for(let i=0;i<=100;i++){const d=i/100;assert.equal(pointerVelocity({depth:d,curve:'balanced'}),.30+.68*d**.82);for(const curve of ['balanced','light','firm','wide']){const v=pointerVelocity({depth:d,curve});assert(v>=.06&&v<=.98+1e-8);if(i>0)assert(v>pointerVelocity({depth:(i-1)/100,curve}))}}
 const at=curve=>pointerVelocity({depth:.45,curve});assert(at('light')>at('balanced')&&at('balanced')>at('firm'));assert(pointerVelocity({depth:.1,curve:'wide'})<.2);assert.equal(pointerVelocity({mode:'fixed',curve:'light',fixedVelocity:60,depth:.1}),.6);assert.equal(pointerVelocity({mode:'fixed',curve:'firm',fixedVelocity:60,depth:.95}),.6);
 assert.equal(pointerVelocity({mode:'pressure',curve:'light',depth:.1,pointerType:'touch',pressure:.8}),pointerVelocity({curve:'light',depth:.8}));assert.equal(pointerVelocity({mode:'pressure',curve:'firm',depth:.2,pointerType:'touch',pressure:.5}),pointerVelocity({curve:'firm',depth:.2}));assert.equal(pointerVelocity({mode:'pressure',curve:'wide',depth:.2,pointerType:'mouse',pressure:.8}),pointerVelocity({curve:'wide',depth:.2}));
 for(const v of [undefined,0,101,1.5,'60',NaN,Infinity])assert.equal(normalizeKeyFixedVelocity(v),84);assert.equal(normalizeKeyFixedVelocity(1),1);assert.equal(normalizeKeyFixedVelocity(100),100);assert.equal(normalizeKeyTouchCurve('not a curve'),'balanced');
});
test('calibration is durable, registration-scoped and safely migrated without changing legacy touch sound',()=>{
 const p=emptyProject();assert.equal(p.settings.keyTouchCurve,'balanced');assert.equal(p.settings.keyFixedVelocity,84);p.settings.keyTouchCurve='wide';p.settings.keyFixedVelocity=57;assert.equal(validateProject(p).settings.keyTouchCurve,'wide');assert.equal(validateProject(p).settings.keyFixedVelocity,57);delete p.settings.keyTouchCurve;delete p.settings.keyFixedVelocity;assert.equal(validateProject(p).settings.keyTouchCurve,'balanced');assert.equal(validateProject(p).settings.keyFixedVelocity,84);
 const cur={...defaultState(),keyTouchCurve:'firm',keyFixedVelocity:61},saved={...defaultState(),keyTouchCurve:'light',keyFixedVelocity:75};let result=registrationRecall(cur,saved,{enabled:true,categories:['keyboard']});assert.equal(result.keyTouchCurve,'firm');assert.equal(result.keyFixedVelocity,61);result=registrationRecall(cur,saved,{enabled:true,categories:['voices']});assert.equal(result.keyTouchCurve,'light');assert.equal(result.keyFixedVelocity,75);result=registrationRecall(cur,saved,{enabled:false,categories:[]});assert.equal(result.keyTouchCurve,'light');assert.equal(result.keyFixedVelocity,75);
});

test('original computer keyboard notes and every valid visible range have deterministic full chromatic shortcuts',()=>{
 assert.equal(pcKeyAnchor(false,84,24),60);assert.equal(pcNoteForKey('A'),60);assert.equal(pcNoteForKey('W'),61);assert.equal(pcNoteForKey(';'),60+PC_KEY_CHARS.length-1);assert.equal(pcNoteForKey(''),null);assert.equal(pcNoteForKey('Space'),null);assert.equal(pcNoteForKey('q'),null);
 for(const count of [24,36,61,76,88])for(let start=21;start+count<=109;start++){
  const a=pcKeyAnchor(true,start,count);assert(a>=start&&a+PC_KEY_CHARS.length<=start+count);
  assert.deepEqual([...PC_KEY_CHARS].map(c=>pcNoteForKey(c,a)),Array.from({length:PC_KEY_CHARS.length},(_,i)=>a+i));
 }
 assert.equal(pcKeyAnchor(true,48,24),48);assert.equal(pcKeyAnchor(true,49,24),49);assert.equal(pcKeyAnchor(true,54,24),60);
});
test('accessible keyboard navigation is chromatic and bounded; keyboard input IDs distinguish independent presses',()=>{
 assert.equal(keyNavTarget('ArrowRight',60,48,24),61);assert.equal(keyNavTarget('ArrowLeft',60,48,24),59);assert.equal(keyNavTarget('ArrowDown',48,48,24),48);assert.equal(keyNavTarget('ArrowUp',71,48,24),71);assert.equal(keyNavTarget('Home',60,48,24),48);assert.equal(keyNavTarget('End',60,48,24),71);assert.equal(keyNavTarget('Tab',60,48,24),null);
 assert.equal(keyboardInputId('pc','KeyA','a'),keyboardInputId('pc','KeyA','A'));assert.equal(keyboardInputId('pc','','A'),keyboardInputId('pc','','a'));assert.notEqual(keyboardInputId('pc','Space',' '),keyboardInputId('accessible','Space',' '));
});

test('per-contact aftertouch waits for credible non-default sensor input, rises relative to the baseline and resets',()=>{
 assert.equal(beginTouchExpression('mouse',.8),null);assert.equal(beginTouchExpression('touch',.5).baseline,null);assert.equal(beginTouchExpression('pen',1).baseline,null);
 const unsupported=beginTouchExpression('touch',.5);assert.equal(updateTouchExpression(unsupported,'touch',.5),unsupported);assert.equal(updateTouchExpression(unsupported,'mouse',.8),unsupported);assert.equal(updateTouchExpression(unsupported,'touch',1),unsupported);
 const supported=updateTouchExpression(unsupported,'touch',.25);assert.deepEqual(supported,{type:'touch',baseline:.25,level:0});const strong=updateTouchExpression(supported,'touch',.85);assert.equal(strong.level,.8);assert.equal(supported.level,0);assert.equal(updateTouchExpression(strong,'touch',.5).level,.33);assert.equal(updateTouchExpression(strong,'touch',.1).level,0);assert.equal(updateTouchExpression(strong,'touch',NaN),strong);
 const pen=beginTouchExpression('pen',.9);assert.equal(updateTouchExpression(pen,'pen',1).level,.5);assert.equal(updateTouchExpression(pen,'touch',.99),pen);
});
test('screen aftertouch opt-in defaults off in legacy projects, persists and respects keyboard Freeze',()=>{
 const p=emptyProject();delete p.settings.touchAftertouch;assert.equal(validateProject(p).settings.touchAftertouch,false);p.settings.touchAftertouch=true;assert.equal(validateProject(p).settings.touchAftertouch,true);p.settings.touchAftertouch='true';assert.throws(()=>validateProject(p));
 const current={...defaultState(),touchAftertouch:true},saved={...defaultState(),touchAftertouch:false};
 assert.equal(registrationRecall(current,saved,{enabled:true,categories:['keyboard']}).touchAftertouch,true);assert.equal(registrationRecall(current,saved,{enabled:false,categories:[]}).touchAftertouch,false);
});
