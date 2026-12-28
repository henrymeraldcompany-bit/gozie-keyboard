// Portable, original accompaniment note data. These modes explicitly replace
// a melodic track's trigger-derived notes for one selected section bar.
export const NOTE_TRACKS=['bass','chord','pad','phrase'];
export const NOTE_TRACK_PARTS={bass:5,chord:6,pad:7,phrase:8};
export const NOTE_TRACK_BASE={bass:36,chord:48,pad:60,phrase:60};
export const NOTE_MODES=[['degree','Chord degree'],['bass','Slash-bass offset'],['fixed','Fixed MIDI pitch']];
export const MAX_TRACK_NOTES=64,MAX_STYLE_NOTES=1024;
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,num=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
export function normalizeStyleNote(raw,steps){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['step','mode','value','octave','velocity','length'].includes(k))||!int(raw.step,0,steps-1)||!NOTE_MODES.some(([id])=>id===raw.mode)||!int(raw.octave,-3,3)||!int(raw.velocity,1,127)||!num(raw.length,.0625,16))throw Error('Invalid style note');
 const bounds=raw.mode==='degree'?[-8,8]:raw.mode==='bass'?[-12,12]:[0,127];if(!int(raw.value,...bounds))throw Error('Invalid style note pitch');
 return {step:raw.step,mode:raw.mode,value:raw.value,octave:raw.octave,velocity:raw.velocity,length:raw.length};
}
export function normalizeNoteTrack(raw,steps){if(!Array.isArray(raw)||raw.length>MAX_TRACK_NOTES)throw Error('Too many style track notes');const out=raw.map(n=>normalizeStyleNote(n,steps));const seen=new Set();for(const n of out){const k=[n.step,n.mode,n.value,n.octave].join(':');if(seen.has(k))throw Error('Duplicate style note at this step');seen.add(k)}return out.sort((a,b)=>a.step-b.step||a.mode.localeCompare(b.mode)||a.value-b.value||a.octave-b.octave)}
export function normalizeNoteTracks(raw,steps){if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid style note tracks');const out={};for(const [track,notes] of Object.entries(raw)){if(!NOTE_TRACKS.includes(track))throw Error('Invalid melodic note track');out[track]=normalizeNoteTrack(notes,steps)}return out}
export function checkNoteLimit(sections){const total=Object.values(sections).reduce((n,tracks)=>n+Object.values(tracks).reduce((sum,notes)=>sum+notes.length,0),0);if(total>MAX_STYLE_NOTES)throw Error('Style note limit reached (1,024)');return sections}
export function styleNotePitch(track,n,chord){if(!chord)return null;const base=NOTE_TRACK_BASE[track];let pitch;if(n.mode==='fixed')pitch=n.value;
 else if(n.mode==='bass')pitch=base+chord.bass+n.value;
 else{const tones=chord.intervals;if(!tones?.length)return null;const i=((n.value%tones.length)+tones.length)%tones.length;pitch=base+chord.root+tones[i]+12*Math.floor(n.value/tones.length)}
 return Math.max(0,Math.min(127,pitch+n.octave*12))
}
export function styleNoteEvents(track,notes,step,chord){if(!chord)return [];return notes.filter(n=>n.step===step).flatMap(n=>{const pitch=styleNotePitch(track,n,chord);return pitch==null?[]:[{part:NOTE_TRACK_PARTS[track],n:pitch,duration:n.length,velocity:n.velocity/127}]})}
