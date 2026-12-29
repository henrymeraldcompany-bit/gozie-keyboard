import {defaultKeyboardFX} from './keyboard-effects.js?v=68';
import {defaultDrumSetup} from './drums.js?v=68';
import {defaultMidiPrefs} from './midi-routing.js?v=68';
import {defaultVocalPrefs} from './vocal.js?v=68';
import {defaultScale} from './scale-tuning.js?v=68';
import {defaultDeckPrefs} from './audio-decks.js?v=68';
import {defaultMasterFX} from './dynamics-insert.js?v=68';
export const NOTE_NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
export const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const noteName=n=>NOTE_NAMES[((n%12)+12)%12]+(Math.floor(n/12)-1);
export const frequency=(n,tune=440)=>tune*2**((n-69)/12);
export const CHORD_TYPES={major:[0,4,7],minor:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],aug:[0,4,8],m7b5:[0,3,6,10],dim7:[0,3,6,9],6:[0,4,7,9],m6:[0,3,7,9],add9:[0,2,4,7]};
export const makeChord=(root=0,type='major',bass=root)=>({root,type,bass,label:NOTE_NAMES[root]+({major:'',minor:'m'}[type]??type)+(bass!==root?'/'+NOTE_NAMES[bass]:''),intervals:CHORD_TYPES[type]||CHORD_TYPES.major});
export const FINGERING_MODES=[
 ['fingered','Fingered · easy (classic)'],
 ['strict','Fingered · strict'],
 ['single','Single finger · gestures'],
 ['onbass','Fingered on bass'],
 ['full','Full keyboard · deliberate chords']
];
export const FINGERING_HELP={
 fingered:'Classic easy mode: one held pitch gives major, two pitches infer minor if the minor third is present, and complete voicings recognize exact chords.',
 strict:'Three or more distinct pitch classes must exactly match a supported chord. Incomplete or unsupported notes leave the last chord.',
 single:'The highest held chord-zone key is the root: root alone = major; add its lower semitone = minor; lower whole tone = dominant 7; both = minor 7. Other combinations leave the previous chord.',
 onbass:'Exact voicings need at least three distinct pitches; the actual lowest key determines slash bass. A separated bass at least seven semitones beneath an exact upper voicing can be a non-chord pedal bass.',
 full:'All physically held keys participate, regardless of split. Deliberately press at least three distinct pitch classes within 110 ms and hold a complete exact voicing; single melody notes do not re-trigger chords.'
};
const pitchClass=n=>((n%12)+12)%12;
const pitches=notes=>[...new Set(notes.filter(n=>Number.isInteger(n)&&n>=0&&n<=127))].sort((a,b)=>a-b);
const classes=notes=>[...new Set(notes.map(pitchClass))];
function exactCandidates(pcs,bass,previous,legacy=false){
 const candidates=[];
 for(const root of pcs)for(const [type,intervals] of Object.entries(CHORD_TYPES)){
  const tones=intervals.map(x=>pitchClass(root+x));if(tones.length===pcs.length&&tones.every(x=>pcs.includes(x)))candidates.push({root,type,score:(root===bass?2:0)+tones.length*.1+(!legacy&&previous?.root===root&&previous?.type===type ? .5 : 0)});
 }
 candidates.sort((a,b)=>b.score-a.score);return candidates[0]||null
}
export function detectChord(notes,mode='fingered',previous=null){
 const ns=pitches(notes);if(!ns.length)return null;const pcs=classes(ns),bass=pitchClass(ns[0]);
 if(mode==='single'){
  const high=ns.at(-1),root=pitchClass(high),d=ns.slice(0,-1).map(n=>high-n);
  if(d.some(x=>x!==1&&x!==2))return null;
  return makeChord(root,d.includes(1)?(d.includes(2)?'m7':'minor'):d.includes(2)?'7':'major')
 }
 if(mode==='fingered'){
  // Keep the original permissive defaults and original input-order tie breaks.
  const oldPC=[...new Set(notes.filter(n=>Number.isInteger(n)&&n>=0&&n<=127).map(pitchClass))];
  if(oldPC.length===1)return makeChord(bass,'major');
  const c=exactCandidates(oldPC,bass,null,true);if(c)return makeChord(c.root,c.type);
  return oldPC.length===2?makeChord(bass,oldPC.includes(pitchClass(bass+3))?'minor':'major'):null
 }
 if(pcs.length<3)return null;
 if(mode==='onbass'&&ns.length>=4&&ns[1]-ns[0]>=7){
  const upper=classes(ns.slice(1));if(upper.length>=3&&!upper.includes(bass)){const c=exactCandidates(upper,pitchClass(ns[1]),previous);if(c)return makeChord(c.root,c.type,bass)}
 }
 const c=exactCandidates(pcs,bass,previous);return c?makeChord(c.root,c.type,mode==='onbass'?bass:c.root):null
}
export const VOICES=[
 ['Concert Piano','Keys','grand',.002,.34,.74,.16,0],['Warm Piano','Keys','piano',.01,.55,.28,.38,1],['Bright Piano','Keys','piano',.005,.22,.12,.18,2],
 ['Electric Piano','Keys','tine',.003,.4,.76,.17,1],['Bell EP','Keys','fm',.008,.45,.18,.5,3],['Clavinet','Keys','pluck',.003,.13,.05,.12,2],
 ['Jazz Organ','Organ','drawbar',.004,.12,.92,.08,1],['Full Organ','Organ','drawbar',.005,.14,.93,.10,3],['Pipe Organ','Organ','organ',.07,.25,.8,.8,2],
 ['Acoustic Guitar','Guitar','steel',.002,.25,.72,.12,1],['Nylon Guitar','Guitar','pluck',.003,.18,.12,.2,0],['Electric Guitar','Guitar','pluck',.005,.4,.26,.25,3],
 ['Finger Bass','Bass','fingerbass',.003,.24,.78,.10,1],['Synth Bass','Bass','bass',.005,.15,.6,.11,3],['Upright Bass','Bass','bass',.009,.2,.33,.18,0],
 ['String Ensemble','Strings','bowed',.095,.35,.90,.40,1],['Solo Strings','Strings','bowed',.047,.23,.91,.24,2],['Warm Choir','Vocal','choir',.22,.5,.7,.6,1],
 ['Brass Ensemble','Brass','windbrass',.047,.24,.90,.24,2],['Trumpet','Brass','windbrass',.019,.20,.91,.17,3],['Soft Flute','Wind','windflute',.027,.15,.92,.18,0],
 ['Reed Lead','Wind','reed',.025,.2,.65,.18,2],['Sax Lead','Wind','sax',.026,.20,.91,.16,3],['Accordion','Wind','reed',.02,.18,.8,.15,1],
 ['Analog Pad','Synth','pad',.38,.4,.78,1,1],['Glass Pad','Synth','fm',.22,.6,.69,.8,2],['Saw Lead','Synth','lead',.015,.18,.65,.17,3],
 ['Square Lead','Synth','lead',.01,.16,.65,.16,1],['Celesta','Mallet','fm',.004,.35,.13,.5,0],['Marimba','Mallet','pluck',.002,.1,.04,.18,0],
 ['Vibraphone','Mallet','fm',.006,.6,.18,.8,1],['Air Bells','Mallet','fm',.004,.8,.14,1.2,3],
 ['Hammer Dulcimer','Keys','modal',.003,.6,.12,.34,0],['Tuned Steel','Mallet','modal',.002,1.2,.15,.8,1],['Rosewood Bars','Mallet','modal',.002,.45,.04,.22,2],['Tibetan Bowl','Mallet','modal',.015,2,.35,1.4,3],
 ['Fingered Folk Strings','Guitar','string',.003,.45,.14,.24,0],['Picked Steel Strings','Guitar','string',.002,.6,.18,.34,1],['Muted Pick Bass','Bass','string',.002,.2,.07,.14,2],['Concert Harp','Strings','string',.004,1.2,.18,.65,3],
 ['Rotary Jazz Drawbars','Organ','rotary',.009,.12,.85,.15,0],['Rotary Gospel Drawbars','Organ','rotary',.009,.12,.88,.2,2],
 ['Breathy Concert Flute','Wind','windflute',.036,.2,.90,.21,2],['Chamber Clarinet','Wind','windreed',.024,.18,.92,.16,1],['Double Reed','Wind','windreed',.023,.18,.90,.17,2],['Mellow Flugel','Brass','air',.035,.2,.8,.22,3],['Classic Piano','Keys','piano',.008,.3,.18,.24,0],['Classic Electric Piano','Keys','fm',.015,.65,.25,.3,1],['Classic Acoustic Guitar','Guitar','pluck',.005,.24,.14,.18,1],['Classic Finger Bass','Bass','bass',.008,.25,.5,.12,1],['Classic String Ensemble','Strings','strings',.18,.4,.7,.7,1],['Classic Solo Strings','Strings','strings',.08,.2,.72,.3,2],['Classic Sax Lead','Wind','reed',.04,.22,.65,.23,3],['Classic Jazz Organ','Organ','organ',.012,.1,.85,.1,1],['Classic Full Organ','Organ','organ',.01,.12,.9,.12,3],['Classic Soft Flute','Wind','flute',.04,.13,.8,.16,0],['Classic Breathy Concert Flute','Wind','air',.035,.2,.8,.18,0],['Classic Brass Ensemble','Brass','brass',.06,.2,.6,.22,2],['Classic Trumpet','Brass','brass',.018,.22,.65,.15,3],['Classic Chamber Clarinet','Wind','air',.022,.2,.75,.15,1],['Classic Double Reed','Wind','air',.023,.2,.75,.16,2]
].map(([name,category,model,attack,decay,sustain,release,color],id)=>({id,name,category,model,attack,decay,sustain,release,color}));
export const STYLES=[
 {name:'Afro Groove',genre:'African',tempo:108,beats:4,kick:[0,3,6,10,12],snare:[4,9,12],hat:[0,2,3,6,8,10,11,14],bass:[0,3,6,10,12],chord:[2,6,10,14]},
 {name:'Highlife',genre:'African',tempo:116,beats:4,kick:[0,6,8,14],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,4,6,10,12,14],chord:[1,5,9,13]},
 {name:'Contemporary Pop',genre:'Pop',tempo:112,beats:4,kick:[0,6,8,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,6,8,10,12],chord:[0,6,8,14]},
 {name:'Soul Pocket',genre:'Soul',tempo:88,beats:4,kick:[0,5,8,11],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,3,7,8,11,14],chord:[2,7,10,15]},
 {name:'Gospel Praise',genre:'Gospel',tempo:123,beats:4,kick:[0,3,8,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,3,6,8,11,14],chord:[0,4,8,12]},
 {name:'Worship Ballad',genre:'Gospel',tempo:70,beats:4,kick:[0,8],snare:[4,12],hat:[0,4,8,12],bass:[0,8],chord:[0,8]},
 {name:'Latin Pulse',genre:'Latin',tempo:103,beats:4,kick:[0,6,12],snare:[3,7,10,14],hat:[0,2,4,6,8,10,12,14],bass:[0,6,10,14],chord:[2,6,10,14]},
 {name:'Jazz Swing',genre:'Jazz',tempo:124,beats:4,swing:.6,kick:[0,8],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,4,8,12],chord:[2,7,10,14]},
 {name:'Slow Waltz',genre:'Ballroom',tempo:92,beats:3,kick:[0],snare:[4,8],hat:[0,4,8],bass:[0],chord:[4,8]},
 {name:'Dance Floor',genre:'Dance',tempo:126,beats:4,kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],bass:[2,6,10,14],chord:[0,4,8,12]},
 {name:'Reggae Pocket',genre:'World',tempo:82,beats:4,kick:[4,12],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,3,8,14],chord:[2,6,10,14]},
 {name:'Acoustic Folk',genre:'Acoustic',tempo:96,beats:4,kick:[0,8],snare:[4,12],hat:[2,6,10,14],bass:[0,8],chord:[0,2,4,6,8,10,12,14]},
 {name:'Afro 12 Pulse',genre:'African',tempo:118,beats:3,kick:[0,5,8,10],snare:[3,7,11],hat:[0,2,3,5,6,8,9,11],bass:[0,2,5,8,10],chord:[3,7,9]},
 {name:'Palm Wine Pocket',genre:'African',tempo:102,beats:4,kick:[0,7,10,14],snare:[4,11,12],hat:[1,3,6,8,11,13,15],bass:[0,3,5,8,10,13],chord:[2,5,7,10,15]},
 {name:'Broken Beat',genre:'Dance',tempo:132,beats:4,kick:[0,2,7,10,13],snare:[4,12,15],hat:[2,3,6,9,11,14,15],bass:[0,2,7,10,13,15],chord:[1,6,11,14]},
 {name:'Deep House',genre:'Dance',tempo:120,beats:4,kick:[0,4,8,12],snare:[4,12,14],hat:[2,3,6,7,10,11,14,15],bass:[3,6,11,14],chord:[2,6,10,13]},
 {name:'Neo Soul',genre:'Soul',tempo:76,beats:4,swing:.56,kick:[0,5,10,15],snare:[4,12],hat:[0,3,5,7,8,11,13,15],bass:[0,3,5,10,13],chord:[1,4,7,9,12,15]},
 {name:'Gospel Shuffle',genre:'Gospel',tempo:118,beats:4,swing:.67,kick:[0,5,8,13],snare:[4,7,12],hat:[0,2,4,6,8,10,12,14],bass:[0,2,4,7,8,10,12,15],chord:[2,6,10,14]},
 {name:'Bossa Breeze',genre:'Latin',tempo:112,beats:4,kick:[0,6,8,14],snare:[3,6,10,13],hat:[0,2,4,6,8,10,12,14],bass:[0,6,8,14],chord:[0,3,6,10,13]},
 {name:'Clave Motion',genre:'Latin',tempo:124,beats:4,kick:[0,7,8,15],snare:[2,5,10,12,15],hat:[1,3,5,7,9,11,13,15],bass:[3,6,10,14],chord:[0,3,7,10,12]},
 {name:'Three Beat Swing',genre:'Jazz',tempo:144,beats:3,swing:.67,kick:[0,8],snare:[4,9],hat:[0,2,4,6,8,10],bass:[0,4,8],chord:[2,6,10]},
 {name:'Acoustic Brush Waltz',genre:'Ballroom',tempo:78,beats:3,kick:[0,10],snare:[4,8,11],hat:[0,3,4,7,8,10],bass:[0,7],chord:[4,6,8]},
 {name:'Steel String March',genre:'Acoustic',tempo:109,beats:4,kick:[0,8,11],snare:[2,4,6,10,12,14],hat:[0,2,4,6,8,10,12,14],bass:[0,4,8,12],chord:[2,4,6,10,12,14]},
 {name:'Ambient Half Time',genre:'Pop',tempo:66,beats:4,kick:[0,9,14],snare:[8,15],hat:[3,6,11,14],bass:[0,6,9,14],chord:[0,5,10]}
].map((s,id)=>({...s,id}));
export const PARTS=['Right 1','Right 2','Right 3','Left','Drums','Bass','Chords','Pad','Phrase','Metronome'];
export const defaultParts=()=>PARTS.map((name,i)=>({name,voice:[0,15,6,9,0,12,9,24,20,0][i],enabled:[true,false,false,true,true,true,true,true,true,true][i],volume:[.8,.53,.52,.65,.8,.65,.53,.36,.35,.45][i],pan:0,octave:0,muted:false,solo:false}));
export const defaultState=()=>({parts:defaultParts(),sampleBank:[],multisampleBank:[],drumKit:defaultDrumSetup(),midiPrefs:defaultMidiPrefs(),vocalPrefs:defaultVocalPrefs(),style:0,userStyle:null,tempo:108,variation:0,master:.68,masterFX:defaultMasterFX(),reverb:.23,delay:.07,transpose:0,octave:0,tune:440,scale:defaultScale(),scaleBank:[],otsOverrides:{},otsSnapshot:null,otsLink:false,autoFill:false,deckPrefs:defaultDeckPrefs(),split:60,splitEnabled:true,keyTouchMode:'position',keyTouchCurve:'balanced',keyFixedVelocity:84,touchAftertouch:false,acmp:true,fingering:'fingered',sustain:false,harmony:false,arpeggio:false,keyboardFX:defaultKeyboardFX(),mono:false,metro:false,dynamics:.8,custom:{},loop:[makeChord(0),makeChord(7),makeChord(9,'minor'),makeChord(5)]});
export {patternEvents} from './style-creator.js?v=68';
export const vlq=n=>{let out=[n&127];while((n>>>=7))out.unshift((n&127)|128);return out};
export function exportMIDI(events,tempo=120){
 const e=[];for(const n of events){const tick=Math.max(0,Math.round(n.start*tempo/60*480)),end=Math.max(tick+1,Math.round((n.start+n.duration)*tempo/60*480)),ch=clamp(n.channel??0,0,15);e.push({t:tick,b:[0x90+ch,clamp(n.note,0,127),clamp(Math.round(n.velocity*127),1,127)]},{t:end,b:[0x80+ch,clamp(n.note,0,127),0]})}
 e.sort((a,b)=>a.t-b.t||a.b[0]-b.b[0]);let last=0,data=[0,255,81,3,...[Math.round(60000000/tempo)>>16,Math.round(60000000/tempo)>>8,Math.round(60000000/tempo)].map(x=>x&255)];for(const x of e){data.push(...vlq(x.t-last),...x.b);last=x.t}data.push(0,255,47,0);const len=data.length;return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,(len>>>24)&255,(len>>>16)&255,(len>>>8)&255,len&255,...data]);
}
