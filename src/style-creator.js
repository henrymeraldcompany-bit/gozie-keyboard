// Original accompaniment editor. Legacy style-wide track overrides remain
// the source of factory-derived variations until a particular section is edited.
export const STYLE_TRACKS=['kick','snare','hat','crash','bass','chord','pad','phrase'];
export const LEGACY_TRACKS=['kick','snare','hat','bass','chord'];
export const STYLE_SECTIONS=[
 ['main0','Main A'],['main1','Main B'],['main2','Main C'],['main3','Main D'],
 ['intro1','Intro I'],['intro2','Intro II'],['intro3a','Intro III · bar 1'],['intro3b','Intro III · bar 2'],
 ['fill','Fill'],['break','Break'],['ending1','Ending I'],['ending2','Ending II'],['ending3a','Ending III · bar 1'],['ending3b','Ending III · bar 2'],
];
const validKey=k=>STYLE_SECTIONS.some(([id])=>id===k);
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>Object.hasOwn(x,k);
const cloneTracks=tracks=>Object.fromEntries(Object.entries(tracks||{}).map(([k,v])=>[k,[...v]]));
function checkedTracks(raw,allowed,length,legacy=false){
 if(!object(raw))throw Error('Invalid style tracks');
 const out={};
 for(const [k,v] of Object.entries(raw)){
  if(!allowed.includes(k)||!Array.isArray(v)||v.length>16||v.some(n=>!Number.isInteger(n)||n<0||n>=(legacy?16:length)))throw Error('Invalid style step');
  // Historical 3/4 files could include unreachable steps 13–16. They never
  // sounded, so discard only these unreachable values during migration.
  out[k]=[...new Set(v.filter(n=>n<length))].sort((a,b)=>a-b);
 }
 return out;
}
export function normalizeCustomStyles(raw,styles){
 if(!object(raw))throw Error('Invalid style patterns');
 const out={};
 for(const [id,entry] of Object.entries(raw)){
  if(!/^(0|[1-9][0-9]*)$/.test(id)||!styles[Number(id)]||!object(entry))throw Error('Invalid style');
  const length=styles[Number(id)].beats*4;
  if(!own(entry,'base')&&!own(entry,'sections')){out[id]={base:checkedTracks(entry,LEGACY_TRACKS,length,true),sections:{}};continue}
  if(Object.keys(entry).some(k=>k!=='base'&&k!=='sections')||!object(entry.sections??{}))throw Error('Invalid style sections');
  const sections={};
  for(const [key,tracks] of Object.entries(entry.sections??{})){
   if(!validKey(key))throw Error('Invalid style section');
   sections[key]=checkedTracks(tracks,STYLE_TRACKS,length);
  }
  out[id]={base:checkedTracks(entry.base??{},LEGACY_TRACKS,length),sections};
 }
 return out;
}
function entryOf(raw){return raw?.base||raw?.sections?{base:raw.base||{},sections:raw.sections||{}}:{base:raw||{},sections:{}}}
export function sectionKey(section,variation=0,bar=0){
 if(section==='main')return 'main'+Math.max(0,Math.min(3,Math.floor(variation)||0));
 if(section==='intro3'||section==='ending3')return section+(bar>=1?'b':'a');
 return validKey(section)?section:'main0';
}
export function sectionTransport(key,variation=0){
 if(!validKey(key))throw Error('Invalid style section');
 if(key.startsWith('main'))return {section:'main',variation:Number(key.slice(-1)),bar:0,button:key};
 const multi=/^(intro3|ending3)(a|b)$/.exec(key);
 if(multi)return {section:multi[1],variation,bar:multi[2]==='b'?1:0,button:multi[1]};
 return {section:key,variation,bar:0,button:key};
}
const eventTrack=e=>e.part===4?({36:'kick',38:'snare',42:'hat',49:'crash'}[e.n]):({5:'bass',6:'chord',7:'pad',8:'phrase'}[e.part]);
const probeChord={root:0,bass:0,intervals:[0,4,7]};
export function factoryPatternEvents(style,step,variation,chord,section='main',custom={},sectionBar=0){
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

// Exact original factory trigger graph is retained for untouched tracks.
export function sectionGrid(style,key,variation=0,custom={}){
 const {section,variation:v,bar}=sectionTransport(key,variation),entry=entryOf(custom),overrides=entry.sections[key]||{};
 const grid=Object.fromEntries(STYLE_TRACKS.map(t=>[t,[]]));
 for(let i=0;i<style.beats*4;i++){
  const tracks=new Set(factoryPatternEvents(style,i,v,probeChord,section,entry.base,bar).map(eventTrack));
  for(const t of tracks)if(t&&grid[t])grid[t].push(i);
 }
 for(const t of STYLE_TRACKS)if(own(overrides,t))grid[t]=[...overrides[t]];
 return grid;
}
export function sectionIsCustom(custom,key){return Object.keys(entryOf(custom).sections[key]||{}).length>0}
function withSection(custom,style,key,tracks){
 if(!validKey(key))throw Error('Invalid style section');
 const old=entryOf(custom[style.id]),sections={...old.sections,[key]:checkedTracks(tracks,STYLE_TRACKS,style.beats*4)};
 return {...custom,[style.id]:{base:cloneTracks(old.base),sections}};
}
export function toggleStyleStep(custom,style,key,track,step,variation=0){
 if(!STYLE_TRACKS.includes(track)||!Number.isInteger(step)||step<0||step>=style.beats*4)throw Error('Invalid style step');
 const old=entryOf(custom[style.id]),steps=sectionGrid(style,key,variation,old)[track],next=steps.includes(step)?steps.filter(i=>i!==step):[...steps,step];
 return withSection(custom,style,key,{...(old.sections[key]||{}),[track]:next});
}
export function copyStyleSection(custom,style,source,target,variation=0){
 if(source===target)return custom;
 return withSection(custom,style,target,sectionGrid(style,source,variation,custom[style.id]));
}
export function clearStyleSection(custom,style,key){
 return withSection(custom,style,key,Object.fromEntries(STYLE_TRACKS.map(t=>[t,[]])));
}
export function resetStyleSection(custom,style,key){
 if(!validKey(key))throw Error('Invalid style section');
 const old=entryOf(custom[style.id]),sections={...old.sections};delete sections[key];
 const next={...custom};
 if(Object.keys(sections).length||Object.keys(old.base).length)next[style.id]={base:cloneTracks(old.base),sections};else delete next[style.id];
 return next;
}
export function resetWholeStyle(custom,style){const next={...custom};delete next[style.id];return next}
function editedTrackEvents(style,step,variation,chord,section,bar,track){
 const out=[],isIntro=section.startsWith('intro'),isEnd=section.startsWith('ending'),type=Number(section.at(-1))||1;
 const intensity=section==='break'?.55:isEnd?.9:isIntro?.76:1;
 const finalEnd=isEnd&&(type!==3||bar>=1),finalChord=finalEnd&&(type===1||step===style.beats*4-4);
 const add=(part,n,duration,velocity)=>out.push({part,n,duration,velocity:velocity*intensity});
 if(track==='kick'){add(4,36,section==='break'?.35:.18,.82);return out}
 if(track==='snare'){add(4,38,.14,.66);return out}
 if(track==='hat'){add(4,42,.07,.31+(step%4===0?.12:0));return out}
 if(track==='crash'){add(4,49,.4,.5);return out}
 if(!chord)return out;
 const {root,bass,intervals}=chord,tones=intervals.map(x=>48+root+x);
 if(track==='bass')add(5,36+(finalChord||step%8===0?bass:(root+(variation>0&&step%3===0?7:0))%12),finalEnd&&type===1?style.beats*.8:finalChord?.9:.65,.75);
 if(track==='chord')for(const n of tones)add(6,n,finalEnd&&type===1?style.beats*.8:finalChord?.9:isIntro&&type===1?style.beats*.7:variation>1?.32:.52,.44);
 if(track==='pad')for(const n of tones)add(7,n+12,style.beats*.85,.28);
 if(track==='phrase')add(8,tones[Math.floor(step/4)%tones.length]+12,.36,.33);
 return out;
}
export function patternEvents(style,step,variation,chord,section='main',custom={},sectionBar=0){
 const entry=entryOf(custom),key=sectionKey(section,variation,sectionBar),override=entry.sections[key]||{},local=step%(style.beats*4);
 const factory=factoryPatternEvents(style,step,variation,chord,section,entry.base,sectionBar);
 if(!Object.keys(override).length)return factory;
 const out=factory.filter(e=>!own(override,eventTrack(e)));
 for(const track of STYLE_TRACKS)if(own(override,track)&&override[track].includes(local))out.push(...editedTrackEvents(style,local,variation,chord,section,sectionBar,track));
 return out;
}
