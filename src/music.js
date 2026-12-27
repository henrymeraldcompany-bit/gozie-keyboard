import {defaultDrumSetup} from './drums.js?v=11';
export const NOTE_NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
export const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const noteName=n=>NOTE_NAMES[((n%12)+12)%12]+(Math.floor(n/12)-1);
export const frequency=(n,tune=440)=>tune*2**((n-69)/12);
export const CHORD_TYPES={major:[0,4,7],minor:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],aug:[0,4,8],m7b5:[0,3,6,10],dim7:[0,3,6,9],6:[0,4,7,9],m6:[0,3,7,9],add9:[0,2,4,7]};
export const makeChord=(root=0,type='major',bass=root)=>({root,type,bass,label:NOTE_NAMES[root]+({major:'',minor:'m'}[type]??type),intervals:CHORD_TYPES[type]||CHORD_TYPES.major});
export function detectChord(notes,mode='fingered'){
 const pcs=[...new Set(notes.map(n=>((n%12)+12)%12))];if(!pcs.length)return null;
 const bass=((Math.min(...notes)%12)+12)%12;
 if(mode==='single'||pcs.length===1)return makeChord(bass,'major');
 const candidates=[];
 for(const root of pcs)for(const [type,intervals] of Object.entries(CHORD_TYPES)){
  const tones=intervals.map(i=>(root+i)%12),matches=tones.filter(x=>pcs.includes(x)).length;
  if(matches===pcs.length&&matches===tones.length)candidates.push({root,type,score:(root===bass?2:0)+tones.length*.1});
 }
 candidates.sort((a,b)=>b.score-a.score);
 if(candidates.length){const c=candidates[0];return makeChord(c.root,c.type,mode==='onbass'?bass:c.root)}
 return pcs.length===2?makeChord(bass,pcs.includes((bass+3)%12)?'minor':'major'):null;
}
export const VOICES=[
 ['Concert Piano','Keys','piano',.008,.3,.18,.24,0],['Warm Piano','Keys','piano',.01,.55,.28,.38,1],['Bright Piano','Keys','piano',.005,.22,.12,.18,2],
 ['Electric Piano','Keys','fm',.015,.65,.25,.3,1],['Bell EP','Keys','fm',.008,.45,.18,.5,3],['Clavinet','Keys','pluck',.003,.13,.05,.12,2],
 ['Jazz Organ','Organ','organ',.012,.1,.85,.1,1],['Full Organ','Organ','organ',.01,.12,.9,.12,3],['Pipe Organ','Organ','organ',.07,.25,.8,.8,2],
 ['Acoustic Guitar','Guitar','pluck',.005,.24,.14,.18,1],['Nylon Guitar','Guitar','pluck',.003,.18,.12,.2,0],['Electric Guitar','Guitar','pluck',.005,.4,.26,.25,3],
 ['Finger Bass','Bass','bass',.008,.25,.5,.12,1],['Synth Bass','Bass','bass',.005,.15,.6,.11,3],['Upright Bass','Bass','bass',.009,.2,.33,.18,0],
 ['String Ensemble','Strings','strings',.18,.4,.7,.7,1],['Solo Strings','Strings','strings',.08,.2,.72,.3,2],['Warm Choir','Vocal','choir',.22,.5,.7,.6,1],
 ['Brass Ensemble','Brass','brass',.06,.2,.6,.22,2],['Trumpet','Brass','brass',.018,.22,.65,.15,3],['Soft Flute','Wind','flute',.04,.13,.8,.16,0],
 ['Reed Lead','Wind','reed',.025,.2,.65,.18,2],['Sax Lead','Wind','reed',.04,.22,.65,.23,3],['Accordion','Wind','reed',.02,.18,.8,.15,1],
 ['Analog Pad','Synth','pad',.38,.4,.78,1,1],['Glass Pad','Synth','fm',.22,.6,.69,.8,2],['Saw Lead','Synth','lead',.015,.18,.65,.17,3],
 ['Square Lead','Synth','lead',.01,.16,.65,.16,1],['Celesta','Mallet','fm',.004,.35,.13,.5,0],['Marimba','Mallet','pluck',.002,.1,.04,.18,0],
 ['Vibraphone','Mallet','fm',.006,.6,.18,.8,1],['Air Bells','Mallet','fm',.004,.8,.14,1.2,3]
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
 {name:'Acoustic Folk',genre:'Acoustic',tempo:96,beats:4,kick:[0,8],snare:[4,12],hat:[2,6,10,14],bass:[0,8],chord:[0,2,4,6,8,10,12,14]}
].map((s,id)=>({...s,id}));
export const PARTS=['Right 1','Right 2','Right 3','Left','Drums','Bass','Chords','Pad','Phrase','Metronome'];
export const defaultParts=()=>PARTS.map((name,i)=>({name,voice:[0,15,6,9,0,12,9,24,20,0][i],enabled:[true,false,false,true,true,true,true,true,true,true][i],volume:[.8,.53,.52,.65,.8,.65,.53,.36,.35,.45][i],pan:0,octave:0,muted:false,solo:false}));
export const defaultState=()=>({parts:defaultParts(),drumKit:defaultDrumSetup(),style:0,tempo:108,variation:0,master:.68,reverb:.23,delay:.07,transpose:0,octave:0,tune:440,split:60,splitEnabled:true,acmp:true,fingering:'fingered',sustain:false,harmony:false,arpeggio:false,mono:false,metro:false,dynamics:.8,custom:{},loop:[makeChord(0),makeChord(7),makeChord(9,'minor'),makeChord(5)]});
export function patternEvents(style,step,variation,chord,section='main',custom={},sectionBar=0){
 const length=style.beats*4,start=step%length,ev=[];
 const isIntro=section.startsWith('intro'),isEnd=section.startsWith('ending'),type=Number(section.at(-1))||1;
 const intensity=section==='break'?.55:isEnd?.9:isIntro?.76:1;
 const hit=(track)=>((custom[track]||style[track]||[]).includes(start));
 const add=(part,n,duration,velocity)=>ev.push({part,n,duration,velocity:velocity*intensity});
 if(section==='break'){if(start===0)add(4,36,.35,.9);return ev}
 const finalEnd=isEnd&&(type!==3||sectionBar>=1);
 if(finalEnd&&type===1){if(start===0){add(4,36,.2,.85);add(4,49,.4,.5);if(chord){add(5,36+chord.bass,style.beats*.8,.7);for(const x of chord.intervals)add(6,48+chord.root+x,style.beats*.8,.58)}}return ev}
 const introSparse=isIntro&&type===1;const introBuild=isIntro&&type===3&&sectionBar===0;const finale=finalEnd&&type>=2;
 if((introSparse?start===0:hit('kick'))||finale&&start===length-4)add(4,36,.18,.82);
 if((!introSparse&&!introBuild&&hit('snare'))||section==='fill'&&start>=length-4||finale&&start>=length-4)add(4,38,.14,.66);
 if((introSparse||introBuild?start%4===0:hit('hat'))||variation>=2&&!isIntro&&!isEnd&&start%2===1)add(4,42,.07,.31+(start%4===0?.12:0));
 if(!chord)return ev;
 const {root,bass,intervals}=chord,tones=intervals.map(x=>48+root+x);
 if(introSparse?start===0:hit('bass'))add(5,36+(start%8===0?bass:(root+(variation>0&&start%3===0?7:0))%12),.65,.75);
 if(introSparse?start===0:!introBuild&&hit('chord'))for(const n of tones)add(6,n,introSparse?style.beats*.7:variation>1?.32:.52,.44);
 if(start===0&&(variation>0||introBuild||isEnd))for(const n of tones)add(7,n+12,style.beats*.85,.28);
 if(variation>=2&&!introSparse&&start%4===2)add(8,tones[Math.floor(start/4)%tones.length]+12,.36,.33);
 if(finale&&start===length-4){add(5,36+bass,.9,.8);for(const n of tones)add(6,n,.9,.56)}
 return ev;
}
export const vlq=n=>{let out=[n&127];while((n>>>=7))out.unshift((n&127)|128);return out};
export function exportMIDI(events,tempo=120){
 const e=[];for(const n of events){const tick=Math.max(0,Math.round(n.start*tempo/60*480)),end=Math.max(tick+1,Math.round((n.start+n.duration)*tempo/60*480)),ch=clamp(n.channel??0,0,15);e.push({t:tick,b:[0x90+ch,clamp(n.note,0,127),clamp(Math.round(n.velocity*127),1,127)]},{t:end,b:[0x80+ch,clamp(n.note,0,127),0]})}
 e.sort((a,b)=>a.t-b.t||a.b[0]-b.b[0]);let last=0,data=[0,255,81,3,...[Math.round(60000000/tempo)>>16,Math.round(60000000/tempo)>>8,Math.round(60000000/tempo)].map(x=>x&255)];for(const x of e){data.push(...vlq(x.t-last),...x.b);last=x.t}data.push(0,255,47,0);const len=data.length;return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,(len>>>24)&255,(len>>>16)&255,(len>>>8)&255,len&255,...data]);
}
