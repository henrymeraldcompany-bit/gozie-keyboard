import {Synth} from './audio.js?v=62';
import {sanitizeSong,tempoTimeline,tickToSeconds,songDuration,gmVoice} from './sequencer.js?v=62';
import {clamp} from './music.js?v=62';
export const WAV_SAMPLE_RATE=44100,MAX_RENDER_SECONDS=180,MAX_RENDER_NOTES=4000;
export function encodePCM16(channels,sampleRate=WAV_SAMPLE_RATE){
 if(!Array.isArray(channels)||![1,2].includes(channels.length)||!channels[0]?.length||channels.some(x=>x.length!==channels[0].length)||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Invalid PCM data');
 const count=channels.length,frames=channels[0].length,size=frames*count*2;if(size>0xffffffff-36)throw Error('WAV file too large');
 const bytes=new Uint8Array(44+size),view=new DataView(bytes.buffer),str=(at,s)=>{for(let i=0;i<s.length;i++)bytes[at+i]=s.charCodeAt(i)};
 str(0,'RIFF');view.setUint32(4,size+36,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,count,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*count*2,true);view.setUint16(32,count*2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,size,true);
 let offset=44;for(let i=0;i<frames;i++){for(const channel of channels){const n=Number.isFinite(channel[i])?clamp(channel[i],-1,1):0;view.setInt16(offset,Math.round(n*(n<0?32768:32767)),true);offset+=2}}
 return bytes;
}
export function planAudioRender(input,selectedChannel=null){
 const song=sanitizeSong(input);if(selectedChannel!==null&&(!Number.isInteger(selectedChannel)||selectedChannel<0||selectedChannel>15))throw Error('Invalid channel');
 const timeline=tempoTimeline(song.tempos),solo=song.tracks.some(p=>p.solo),tracks=song.tracks.map((p,i)=>({...p,enabled:true,muted:selectedChannel===null?p.muted||(solo&&!p.solo):i!==selectedChannel,solo:false}));
 const events=song.events.filter(e=>!tracks[e.channel].muted).map(e=>({note:e.note,channel:e.channel,velocity:e.velocity/127,voice:tracks[e.channel].override&&(tracks[e.channel].sample||tracks[e.channel].multisample)?undefined:tracks[e.channel].override?tracks[e.channel].voice:gmVoice(e.program),when:.05+tickToSeconds(e.tick,timeline),duration:Math.max(.025,tickToSeconds(e.tick+e.length,timeline)-tickToSeconds(e.tick,timeline))})).sort((a,b)=>a.when-b.when);
 if(!events.length)throw Error('No audible notes to export');if(events.length>MAX_RENDER_NOTES)throw Error('WAV render limited to 4,000 notes; use MIDI for larger songs');
 const seconds=tickToSeconds(songDuration(song),timeline)+3;
 if(seconds>MAX_RENDER_SECONDS)throw Error('WAV render limited to 3 minutes; export MIDI for longer songs');
 return {seconds,tracks,events,frames:Math.ceil(seconds*WAV_SAMPLE_RATE)};
}
export async function renderSequenceWAV(input,state,selectedChannel=null){
 const plan=planAudioRender(input,selectedChannel),AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)throw Error('Offline audio export is unavailable in this browser');
 const c=new AC(2,plan.frames,WAV_SAMPLE_RATE),synth=new Synth(),scene={...state,parts:[...state.parts.map(p=>({...p,enabled:false,solo:false})),...plan.tracks]};
 await synth.init(scene,c);synth.updateSong(plan.tracks);
 for(const e of plan.events){const part=e.channel+10;if(e.channel===9)synth.drum(e.note,e.velocity,e.when,Math.max(.06,Math.min(.6,e.duration)),part,'render');else synth.note(part,e.note,e.velocity,scene,{when:e.when,duration:e.duration,voice:e.voice,group:'render'})}
 const buffer=await c.startRendering();
 return encodePCM16([buffer.getChannelData(0),buffer.getChannelData(1)],buffer.sampleRate);
}
