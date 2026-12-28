import {VOICES,clamp} from './music.js?v=56';
const ev=(step,value,velocity=90,length=2)=>({step,value,velocity,length});
const p=(name,voice,mode,length,events)=>({name,voice,mode,length,events,repeat:false,sync:false});
export const PAD_BANK_NAMES=['Performance','Rhythmic','Ambient','Bass & Perc'];
export function defaultPads(){return {bank:0,banks:[
 [p('Bell',28,'chord',8,[ev(0,3),ev(1,4),ev(2,5),ev(5,4)]),p('Strum',9,'chord',8,[ev(0,0,95,5),ev(1,1,83,5),ev(2,2,78,4)]),p('Arp',24,'chord',16,[0,1,2,3,2,1,0,2].map((v,i)=>ev(i*2,v,78,2))),p('Perc',0,'drum',8,[ev(0,42),ev(2,38),ev(4,42),ev(6,36)])],
 [p('Clav',5,'chord',16,[ev(0,0),ev(3,2),ev(6,1),ev(8,3),ev(11,2),ev(14,1)]),p('Offbeat',6,'chord',16,[2,6,10,14].flatMap(i=>[ev(i,0,83,1),ev(i,2,76,1)])),p('Pulse',13,'chord',8,[ev(0,-3,90,2),ev(2,-1,79,2),ev(4,-3,90,2),ev(7,0,72,1)]),p('Hat',0,'drum',16,[0,2,4,6,8,10,12,14].map((i,j)=>ev(i,j%2?44:42,j%2?55:82,1)))],
 [p('Glass',25,'chord',16,[ev(0,3,72,8),ev(4,4,64,9),ev(8,5,76,7)]),p('Air',20,'chord',16,[ev(1,2,65,4),ev(6,3,72,3),ev(10,4,68,5)]),p('Choir',17,'chord',16,[ev(0,0,68,12),ev(0,1,65,12),ev(0,2,62,12)]),p('Shaker',0,'drum',16,[2,5,8,11,14].map(i=>ev(i,42,50,1)))],
 [p('Bass',12,'chord',16,[ev(0,-3,96,3),ev(4,-1,84,3),ev(8,-3,90,3),ev(14,-2,80,2)]),p('Octave',26,'chord',8,[ev(0,0,85),ev(2,3,78),ev(4,0,85),ev(6,3,76)]),p('Rim',0,'drum',16,[ev(3,37,78,1),ev(7,37,65,1),ev(10,38,90,2),ev(14,37,74,1)]),p('Kick fill',0,'drum',8,[ev(0,36),ev(3,36,75),ev(4,38),ev(6,36),ev(7,38,62,1)])]
]}}
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
export function normalizePads(input){
 if(input==null)return defaultPads();if(!input||!int(input.bank,0,3)||!Array.isArray(input.banks)||input.banks.length!==4)throw Error('Invalid pad banks');
 return {bank:input.bank,banks:input.banks.map(bank=>{if(!Array.isArray(bank)||bank.length!==4)throw Error('Invalid pad bank');return bank.map(x=>{if(!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>20||!int(x.voice,0,VOICES.length-1)||!['chord','fixed','drum','audio'].includes(x.mode)||![4,8,12,16,24,32].includes(x.length)||!Array.isArray(x.events)||x.events.length>128||typeof x.repeat!=='boolean'||typeof x.sync!=='boolean')throw Error('Invalid pad');if(x.mode==='audio'){if(x.events.length||x.sample!=null&&(!x.sample||typeof x.sample.id!=='string'||!(/^[A-Za-z0-9_-]{1,64}$/).test(x.sample.id))||x.audioLevel!=null&&(!Number.isFinite(x.audioLevel)||x.audioLevel<0||x.audioLevel>1))throw Error('Invalid Audio Link pad');return {...p(x.name.trim(),x.voice,'audio',x.length,[]),repeat:x.repeat,sync:x.sync,audioLevel:x.audioLevel??.8,sample:x.sample?{id:x.sample.id}:null}}const events=x.events.map(e=>{if(!e||!int(e.step,0,x.length-1)||!int(e.value,x.mode==='chord'?-12:0,x.mode==='chord'?15:127)||!int(e.velocity,1,127)||!int(e.length,1,32))throw Error('Invalid pad note');return {...ev(e.step,e.value,e.velocity,e.length)}}).sort((a,b)=>a.step-b.step||a.value-b.value);return {...p(x.name.trim(),x.voice,x.mode,x.length,events),repeat:x.repeat,sync:x.sync}})})};
}
export function padPitch(mode,value,chord){if(mode!=='chord')return value;const len=chord.intervals.length,degree=((value%len)+len)%len,octave=Math.floor(value/len);return clamp(60+chord.root+chord.intervals[degree]+octave*12,0,127)}
export function togglePadNote(pad,step,value,velocity=90,length=2){if(pad.mode==='audio')return false;const existing=pad.events.find(e=>e.step===step&&e.value===value);if(existing){pad.events=pad.events.filter(e=>e!==existing);return true}if(pad.events.length>=128)return false;pad.events.push(ev(step,value,velocity,length));pad.events.sort((a,b)=>a.step-b.step||a.value-b.value);return true}

// Audio Link stores a stable asset reference, never audio bytes or a pitched
// instrument mapping. Missing assets are valid references but cannot play.
export function audioPadAsset(pad,bank){return pad?.mode==='audio'&&pad.sample?bank.find(a=>a.id===pad.sample.id)||null:null}
export function setPadMode(pad,mode){if(!['chord','fixed','drum','audio'].includes(mode))throw Error('Invalid pad mode');if(pad.mode===mode)return pad;const {sample,audioLevel,...rest}=pad;return {...rest,mode,events:[],...(mode==='audio'?{sample:null,audioLevel:.8}:{})}}
export function assignAudioPad(pad,id,bank){if(pad.mode!=='audio')throw Error('Choose Audio Link mode');if(id==null||id==='')return {...pad,sample:null};if(!bank.some(a=>a.id===id))throw Error('Choose an available local sample');return {...pad,sample:{id}}}
