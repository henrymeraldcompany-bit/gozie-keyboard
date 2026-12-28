import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ScheduledRecordingEvents} from '../src/recording-events.js';
import {exportMIDI} from '../src/music.js';
import {parseMIDI} from '../src/sequencer.js';
const note=(start,duration,note=60,part=5)=>({start,duration,note,velocity:.8,channel:part===4?9:part,part});
test('hard group cancellation trims active, drops lookahead, leaves completed and unrelated notes',()=>{
 const r=new ScheduledRecordingEvents(),events=[];
 const complete=note(0,.25,48),active=note(.5,3,49),future=note(1.075,1,50),drum=note(.9,.25,36,4),pad=note(.8,3,55,8);
 for(const x of [complete,active,future,drum])r.add(events,x,'arranger');
 r.add(events,pad,'pad:0');events.push(note(1.5,.25,64,0));
 r.cancel(events,1,'arranger');
 assert.deepEqual(events.map(x=>x.note),[48,49,36,55,64]);
 assert.equal(active.duration,.5);assert(Math.abs(drum.duration-.1)<1e-9);assert.equal(complete.duration,.25);assert.equal(pad.duration,3);
 const midi=parseMIDI(exportMIDI(events,120),'fixture');
 assert.equal(midi.events.length,5);assert.equal(midi.events.find(x=>x.note===49).length,480);assert.equal(midi.events.find(x=>x.note===55).length,2880);
 assert(!JSON.stringify(events).includes('arranger'));
});
test('panic cancels all scheduled ownership, not independently completed live notes or future resumed groups',()=>{
 const r=new ScheduledRecordingEvents(),events=[];
 r.add(events,note(1,1,60),'pad:0');r.add(events,note(.9995,2,61),'keyboard-arp');
 r.add(events,note(.2,2,62),'song');events.push(note(.5,.2,63,0));
 r.cancel(events,1);
 assert.deepEqual(events.map(x=>x.note),[62,63]);assert.equal(events[0].duration,.8);
 r.add(events,note(1.2,3,65),'arranger');r.cancel(events,2,'pad:0');assert.equal(events.at(-1).duration,3);
 // Later cancellation after a graceful ending cannot extend or rewrite past notes.
 r.cancel(events,5,'arranger');assert.equal(events.at(-1).duration,3);
});
