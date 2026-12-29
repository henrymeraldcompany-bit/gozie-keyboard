import {staffClef,staffZoom} from './staff-score.js?v=65';
import {normalizeMultisample,multisampleProblems} from './multisample.js?v=65';
import {practiceSteps,practicePlan,WaitPractice} from './wait-practice.js?v=65';
import {sampleLabel,sampleFor} from './sample-instruments.js?v=65';
import {VOICES,noteName,clamp} from './music.js?v=65';
import {PPQ,MAX_NOTES,MAX_TICK,newSong,sanitizeSong,parseMIDI,writeMIDI,normalizedTempos,tempoTimeline,tickToSeconds,secondsToTick,songDuration,quantize,gmVoice,fromQuickRecording,regionNotes,copyRegion,pasteRegion,editRegion} from './sequencer.js?v=65';
import {renderSequenceWAV,renderStemArchive,planStemArchive} from './wav.js?v=65';
import {DRUM_KITS,drumName} from './drums.js?v=65';
import {meterBar,normalizeCues,scoreChannel,songMarkers,markerPosition,markerSection,activeScoreCues} from './score.js?v=65';
import {renderScorePanel,updateScorePanel} from './score-ui.js?v=65';
import {COMPRESSOR_PARAMS,resolveCompressor,MOD_INSERT_MODES,MOD_INSERT_PARAMS,resolveModInsert} from './dynamics-insert.js?v=65';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(items,value)=>items.map(([k,label])=>'<option value="'+esc(k)+'" '+(String(k)===String(value)?'selected':'')+'>'+esc(label)+'</option>').join('');
const button=(text,id,active=false,extra='')=>'<button data-seq="'+id+'" class="'+(active?'active':'')+'" '+extra+'>'+text+'</button>';
export function createSequencer({synth,midiOut,midiWhen,getState,enableAudio,notify,redraw,download,initial,onChange,preparePractice=()=>true,onPracticeChange=()=>{},fitPractice=()=>false}){
 let song=newSong(),library=[],channel=0,cueSelected=-1,cursor=0,bar=0,pitch=60,length=PPQ/4,velocity=90,armed=false,selected=null,playing=false,loading=false,exporting=false,stemJob=null,generation=0,timer=null,startedAudio=0,startedSong=0,timeline=tempoTimeline(song.tempos),events=[],eventIndex=0,nextId=1,element=null,markerSelected=null,markerLoop=null,markerCache=null,practice=null,practiceScope='song',practiceLesson=null;
 let regionStart='0',regionEnd=String(PPQ*4),regionDestination=String(PPQ*4),regionShift='12',regionVelocity='10',regionClip=null,regionUndo=null;
 function resetRegion(){regionStart='0';regionEnd=String(PPQ*4);regionDestination=String(PPQ*4);regionShift='12';regionVelocity='10';regionClip=null;regionUndo=null}
 if(initial){song=sanitizeSong(initial.song);library=initial.library.map(sanitizeSong);nextId=song.events.length+1;channel=song.scoreChannel;timeline=tempoTimeline(song.tempos)}
 function snapshot(){return {song,library}}
 function restore(value){resetRegion();cancelPractice(false);pause();practiceScope='song';markerSelected=null;markerLoop=null;song=sanitizeSong(value.song);library=value.library.map(sanitizeSong);nextId=song.events.length+1;cursor=0;bar=0;channel=song.scoreChannel;cueSelected=-1;armed=false;selected=null;timeline=tempoTimeline(song.tempos);refresh()}
 function persist(){onChange?.()}
 const root=()=>element?.isConnected?element:null;
 function refresh(){redraw()}
 function currentTick(){if(!playing)return cursor;return clamp(secondsToTick(startedSong+Math.max(0,synth.ctx.currentTime-startedAudio),timeline),0,songDuration(song))}
 function labelNote(n){return channel===9?n+' · '+drumName(n):noteName(n)}
  const markers=()=>{if(markerCache?.cues!==song.cues||markerCache.channel!==channel)markerCache={cues:song.cues,channel,items:songMarkers(song.cues,channel)};return markerCache.items};
 function markerBounds(){return markerSection(markers(),markerSelected,songDuration(song))}
 function canLoop(){const b=markerBounds();return b&&tickToSeconds(b.end,timeline)-tickToSeconds(b.start,timeline)>=.5}
 function updateMarkerStatus(r,tick){
  const list=markers(),pos=markerPosition(list,tick),active=activeScoreCues(song.cues,channel,tick),put=(id,value)=>{const e=r.querySelector('#'+id);if(e&&e.textContent!==value)e.textContent=value};
  put('seqActiveMarker',pos.current?.text||'—');put('seqNextMarker',pos.next?.text||'—');put('seqActiveLyric',active.lyric||'—');
  for(const [id,disabled] of [['markerPrev',!pos.previous],['markerNext',!pos.next]]){const b=r.querySelector('[data-seq="'+id+'"]');if(b)b.disabled=disabled}
  put('seqMarkerLoopStatus',markerLoop?'Loop armed · ticks '+markerLoop.start+'–'+markerLoop.end:'Loop off')
 }
  function practiceSnapshot(){return practice?.snapshot()??null}
 function updatePracticePanel(){
  const r=root(),p=practiceSnapshot();if(!r||!p)return;
  const put=(id,v)=>{const el=r.querySelector('#'+id);if(el)el.textContent=v};
  put('practiceProgress',p.index+' / '+p.total+' steps · '+p.errors+' wrong presses');
  put('practiceTarget',p.complete?'Complete':p.expected.map(noteName).join(' + '));
  put('practicePosition',p.complete?'Lesson complete':('Source tick '+p.tick+' · bar '+meterBar(song.meters,p.tick).number+' beat '+meterBar(song.meters,p.tick).beat));
  put('practiceMatched',p.matched.length+' / '+p.expected.length+' target pitches held freshly');
  put('practiceFeedback',p.complete?'All source onset groups completed. Restart or return to the editor.':p.wrong.length?'Release other pitches: '+p.wrong.map(noteName).join(', '):p.stale.length?'Release and press again: '+p.stale.map(noteName).join(', '):p.expected.length&&p.matched.length===p.expected.length?'Release and re-press one target to confirm. Releases alone never advance.':'Play all highlighted pitches together. Timing is not graded.');
  const bar=r.querySelector('#practiceMeter');if(bar){bar.max=p.total;bar.value=p.index}
  const fit=r.querySelector('[data-seq="practiceFit"]');if(fit)fit.disabled=p.complete||p.expected.some(n=>n<21||n>108)
 }
 function practiceUpdate(){onPracticeChange(practiceSnapshot());updatePracticePanel()}
 function cancelPractice(redrawNow=true){if(!practice)return;practice=null;practiceLesson=null;onPracticeChange(null);if(redrawNow)refresh()}
 function selectedLesson(){const bounds=practiceScope==='marker'?markerBounds():null;if(practiceScope==='marker'&&!bounds)return {steps:[],outside:[],bounds:null,scope:'marker',label:'Select a marker destination first'};const plan=practicePlan(song,channel,bounds);return {...plan,scope:practiceScope,label:bounds?'Marker section · ticks '+bounds.start+'–'+bounds.end+' (end excluded)':'Whole selected channel'}}
 function beginPractice(){const lesson=practiceLesson??selectedLesson();if(!lesson.steps.length)return notify(lesson.scope==='marker'?'Selected marker section has no note onsets':'Choose a channel containing MIDI notes');if(!preparePractice())return;pause();markerLoop=null;armed=false;practiceLesson=lesson;practice=new WaitPractice(lesson.steps);refresh();practiceUpdate()}
 function practicePress(n,id){if(!practice)return false;practice.press(id,n);practiceUpdate();return true}
 function practiceRelease(id){if(practice){practice.release(id);practiceUpdate()}}
 function clearPracticeHeld(){if(practice){practice.clearHeld();practiceUpdate()}}
 function renderPracticePanel(){
  const p=practiceSnapshot(),channels=song.tracks.map((t,i)=>[i,'Ch '+(i+1)+' · '+t.name+' · '+song.events.filter(e=>e.channel===i).length+' notes']);
  if(!p){const lesson=selectedLesson();return '<div class="card practice-panel"><small>GUIDED PRACTICE · WAIT FOR NOTES</small><div class="row"><label>Lesson channel <select id="seqPracticeChannel">'+opts(channels,channel)+'</select></label><label>Lesson scope <select id="seqPracticeScope">'+opts([['song','Whole channel'],['marker','Selected marker section']],practiceScope)+'</select></label>'+button('Start wait-for-notes','practiceStart',false,lesson.steps.length?'':'disabled')+'</div><p id="practicePreflight">'+esc(lesson.label)+' · '+lesson.steps.length+' onset groups'+(lesson.outside.length?' · Outside piano: '+esc(lesson.outside.map(noteName).join(', '))+' (requires external MIDI; no targets skipped)':'')+'</p><p>Choose the marker destination below for section practice. Exact simultaneous source note onsets become chord targets; notes starting before or at the end of a selected section are not included. No automatic notes, rhythm grades or song edits.</p></div>'}
  return '<div class="card practice-panel active-practice"><small>GUIDED PRACTICE · CHANNEL '+(channel+1)+'</small><p id="practiceLessonScope">'+esc(practiceLesson?.label||'Whole selected channel')+'</p><h2 id="practiceTarget">'+esc(p.complete?'Complete':p.expected.map(noteName).join(' + '))+'</h2><p id="practicePosition" class="chip"></p><div id="practiceProgress" class="statusline"></div><progress id="practiceMeter" max="'+p.total+'" value="'+p.index+'"></progress><p id="practiceMatched" class="chip"></p><p id="practiceFeedback" role="status"></p><div class="row">'+button('Show expected keys','practiceFit',false,p.complete?'disabled':'')+button('Restart','practiceStart')+button('Stop practice','practiceStop')+'</div><p>Gold outlines identify targets; green marks freshly matched pitches; red marks other held pitches. Release before repeating a note. Outside A0–C8 targets require external MIDI; connect it in Settings before practice. Input is matched by key/MIDI pitch before performance transpose; current local voices remain playable. Durations and rhythm are not graded.</p></div>';
 }
 function status(){const r=root();if(!r)return;if(practice){updatePracticePanel();return}const tick=currentTick(),a=r.querySelector('#seqStatus'),p=r.querySelector('#seqPosition'),seek=r.querySelector('#seqSeek'),isScore=song.scoreMode==='score';if(a)a.textContent=(playing?'Playing':loading?'Preparing':'Ready')+' · '+song.events.length+' notes';if(p){const b=isScore?meterBar(song.meters,tick):{number:Math.floor(tick/(PPQ*4))+1,beat:Math.floor(tick/PPQ)%4+1};p.textContent='BAR '+b.number+' · BEAT '+b.beat}updateMarkerStatus(r,tick);if(seek&&document.activeElement!==seek)seek.value=Math.round(tick/PPQ*4)/4;if(isScore){const tempo=timeline.reduce((last,x)=>x.tick<=tick?x:last,timeline[0]);updateScorePanel(r,song,channel,tick,tempo,labelNote)}} 
 function groupState(){return {...getState(),parts:[...getState().parts,...song.tracks]}}
 function schedule(e,when,duration){
  const part=10+e.channel,track=song.tracks[e.channel];if(track.muted||song.tracks.some(t=>t.solo)&&!track.solo)return;
  if(midiOut?.enabled)midiOut.duration(e.channel+1,e.note,e.velocity/127,midiWhen(when),duration,'sequencer');
  if(e.channel===9)synth.drum(e.note,e.velocity/127,when,Math.min(.6,Math.max(.06,duration)),part,'sequencer');
  else synth.note(part,e.note,e.velocity/127,groupState(),{when,duration,voice:track.override&&(track.sample||track.multisample)?undefined:track.override?track.voice:gmVoice(e.program),group:'sequencer'});
 }
 function tick(){
  if(!playing)return;
  const t=synth.ctx.currentTime;let current=startedSong+Math.max(0,t-startedAudio);
  const limit=markerLoop?tickToSeconds(markerLoop.end,timeline):Infinity;
  if(markerLoop&&current>=limit){
   const start=tickToSeconds(markerLoop.start,timeline),period=limit-start,cycles=Math.floor((current-limit)/period)+1;
   synth.stopGroup('sequencer');midiOut?.stopGroup('sequencer');
   startedAudio=startedAudio+limit-startedSong+(cycles-1)*period;startedSong=start;
   current=start+Math.max(0,t-startedAudio);eventIndex=0;
   while(eventIndex<events.length&&events[eventIndex].start<start)eventIndex++;
  }
  const horizon=Math.min(current+.12,limit);
  while(eventIndex<events.length&&events[eventIndex].start<=horizon&&events[eventIndex].start<limit){
   const e=events[eventIndex++],end=Math.min(e.end,limit);if(end<=current-(markerLoop?0:.04))continue;
   const when=Math.max(t,startedAudio+e.start-startedSong),d=end-Math.max(e.start,current);
   if(markerLoop&&d<=0)continue;schedule(e.note,when,markerLoop?d:Math.max(.025,d));
  }
  if(!markerLoop&&current>=tickToSeconds(songDuration(song),timeline)+.25){stop();return}status();
 }
 async function play(){
  cancelPractice(false);if(playing||loading)return;const token=++generation;loading=true;status();
  const ok=await enableAudio();if(token!==generation)return;loading=false;if(!ok){status();return}
  synth.stopGroup('sequencer');midiOut?.stopGroup('sequencer');synth.resetMultisampleRoundRobin(10,26);synth.updateSong(song.tracks);timeline=tempoTimeline(song.tempos);if(markerLoop&&(cursor<markerLoop.start||cursor>=markerLoop.end))cursor=markerLoop.start;else if(cursor>=songDuration(song))cursor=0;
  startedSong=tickToSeconds(cursor,timeline);startedAudio=synth.ctx.currentTime+.06;events=song.events.map(note=>({note,start:tickToSeconds(note.tick,timeline),end:tickToSeconds(note.tick+note.length,timeline)})).sort((a,b)=>a.start-b.start);eventIndex=0;while(eventIndex<events.length&&(events[eventIndex].end<=startedSong||markerLoop&&events[eventIndex].start<tickToSeconds(markerLoop.start,timeline)))eventIndex++;
  playing=true;timer=setInterval(tick,25);tick();refresh()
 }
 function pause(){if(playing)cursor=currentTick();generation++;loading=false;playing=false;clearInterval(timer);timer=null;synth.stopGroup('sequencer');midiOut?.stopGroup('sequencer');status()}
 function stop(){cancelPractice(false);pause();markerLoop=null;cursor=0;status();refresh()}
 function edit(){regionUndo=null;cancelPractice(false);if(playing||loading)pause();markerLoop=null}
 function replace(s){edit();resetRegion();practiceScope='song';markerSelected=null;song=sanitizeSong(s);nextId=song.events.length+1;cursor=0;bar=0;channel=song.scoreChannel;cueSelected=-1;selected=null;timeline=tempoTimeline(song.tempos);persist();refresh()}
 function addAt(t,n=pitch,vel=velocity,d=length){if(song.events.length>=MAX_NOTES){notify('Song is at the note limit');return false}edit();const tick=clamp(Math.round(t),0,MAX_TICK-1);song.events.push({id:nextId++,tick,length:clamp(Math.round(d),1,MAX_TICK-tick),note:clamp(Math.round(n),0,127),velocity:clamp(Math.round(vel),1,127),channel,program:song.tracks[channel].program});return true}
 function stepRecord(n,v){if(!armed)return;const t=cursor;if(addAt(t,n,Math.round(v*127),length)){cursor=Math.min(MAX_TICK, t+length);bar=Math.floor(cursor/(PPQ*4));pitch=n;persist();refresh()}}
 function loadRecording(recording){try{replace(fromQuickRecording(recording));notify('Recording opened in sequencer')}catch{notify('Recording could not be opened')}}
 async function exportStems(){if(exporting)return;let source,settings,title;try{source=sanitizeSong(song);planStemArchive(source);settings=JSON.parse(JSON.stringify(getState()));title=(source.name||'GOZIE-song').replace(/[^a-z0-9 _-]/gi,'_')}catch(e){notify(e.message);return}const job={cancel:false,label:'Preparing stems…'};stemJob=job;exporting=true;refresh();try{const archive=await renderStemArchive(source,settings,{cancelled:()=>job.cancel,onProgress:(done,total,ch)=>{job.label=ch===null?'Packaging '+total+' stems…':'Rendering '+(done+1)+' / '+total+' · CH'+String(ch).padStart(2,'0');refresh()}});if(job.cancel)return notify('Stem export canceled');download(title+'-stems.zip',archive,'application/zip');notify('Stem archive export complete')}catch(e){notify(e.message||'Stem archive export failed')}finally{stemJob=null;exporting=false;refresh()}}
 async function exportWAV(isolated){if(exporting)return;const channelAtStart=isolated?channel:null,title=(song.name||'GOZIE-song').replace(/[^a-z0-9 _-]/gi,'_'),source=sanitizeSong(song),settings=JSON.parse(JSON.stringify(getState()));exporting=true;refresh();notify('Rendering WAV…');try{const bytes=await renderSequenceWAV(source,settings,channelAtStart);download(title+(isolated?'-CH'+String(channelAtStart+1).padStart(2,'0'):'-mix')+'.wav',bytes,'audio/wav');notify('WAV export complete')}catch(err){notify(err.message||'WAV export failed')}finally{exporting=false;refresh()}}
 function renderTrackCompressor(track){const p=resolveCompressor(track.compressor);return '<div class="card dynamics-editor"><small>CHANNEL '+(channel+1)+' DYNAMICS</small><div class="row">'+button(p.enabled?'Compressor ON':'Compressor bypassed','compToggle',p.enabled,'aria-pressed="'+p.enabled+'"')+button('Reset compressor','compReset')+'</div><div class="param-grid">'+Object.entries(COMPRESSOR_PARAMS).map(([key,[min,max,step,label]])=>'<label class="param"><span>'+label+' <output>'+p[key]+'</output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[key]+'" data-seq-comp="'+key+'" aria-label="Channel compressor '+label+'"></label>').join('')+'</div><p>Independent local synth insert for sequencer playback and WAV export. Standard MIDI export does not carry GOZIE-specific audio processing.</p></div>'}
 function renderTrackMod(track){const p=resolveModInsert(track.modInsert);return '<div class="card dynamics-editor"><small>CHANNEL '+(channel+1)+' MODULATION INSERT</small><div class="row"><label>Effect <select id="seqModMode">'+opts(MOD_INSERT_MODES,p.mode)+'</select></label>'+button('Reset modulation insert','modReset')+'</div><div class="param-grid">'+Object.entries(MOD_INSERT_PARAMS).map(([key,[min,max,step,label]])=>'<label class="param"><span>'+label+' <output>'+p[key]+'</output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[key]+'" data-seq-mod="'+key+'" aria-label="'+label+'"></label>').join('')+'</div><p>Independent modulated delay in live sequence and WAV/stem renders; not stored in standard MIDI.</p></div>'}
 function renderMarkerPanel(){
  const list=markers(),pos=markerPosition(list,currentTick()),selected=list.some(m=>m.tick===markerSelected)?markerSelected:null,bounds=markerSection(list,selected,songDuration(song));
  const time=t=>{const sec=tickToSeconds(t,timeline);return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')};
  return '<div class="card seq-markers"><small>SONG MARKERS &amp; LYRIC CUES · CHANNEL '+(channel+1)+'</small><div class="marker-reads"><div><small>Current marker</small><strong id="seqActiveMarker">'+esc(pos.current?.text||'—')+'</strong></div><div><small>Next marker</small><strong id="seqNextMarker">'+esc(pos.next?.text||'—')+'</strong></div><div><small>Current lyric</small><strong id="seqActiveLyric">'+esc(activeScoreCues(song.cues,channel,currentTick()).lyric||'—')+'</strong></div></div><div class="row">'+button('Previous marker','markerPrev',false,!pos.previous?'disabled':'')+button('Next marker','markerNext',false,!pos.next?'disabled':'')+'</div><div class="row"><label class="field">Marker destination <select id="seqMarkerSelect">'+opts([['','Choose marker'],...list.map(m=>[m.tick,time(m.tick)+' · '+m.tick+' ticks · '+(m.text||'(untitled)').slice(0,100)])],selected??'')+'</select></label>'+button('Jump to marker','markerJump',false,selected==null?'disabled':'')+button('Loop marker section','markerLoop',!!markerLoop,canLoop()?'':'disabled')+button('Clear loop','markerClear',false,markerLoop?'':'disabled')+'</div><p id="seqMarkerLoopStatus" class="statusline">'+(markerLoop?'Loop armed · ticks '+markerLoop.start+'–'+markerLoop.end:'Loop off')+'</p><p>'+(bounds?'Selected section: '+time(bounds.start)+'–'+time(bounds.end)+' · ends at next visible marker or song end. ':'')+'Jump preserves play/pause state; choosing a marker does not start playback. Loops are local practice only (minimum 0.5 s), clip notes at section end and omit notes that began before the section. Stop or edit clears the loop. Notes and cue metadata are not changed.</p></div>';
 }
 function multiTrackChoices(track){const bank=getState().multisampleBank||[],rows=bank.map(x=>['multi:'+x.id,'MULTI · '+x.name]);if(track.multisample&&!bank.some(x=>x.id===track.multisample.id&&JSON.stringify(x)===JSON.stringify(track.multisample)))rows.push(['multi-active','Current snapshot · '+track.multisample.name]);return rows}
 function multiTrackValue(track){const bank=getState().multisampleBank||[];return track.multisample?(bank.some(x=>x.id===track.multisample.id&&JSON.stringify(x)===JSON.stringify(track.multisample))?'multi:'+track.multisample.id:'multi-active'):null}
 function regionNumber(v){return v.trim()===''?NaN:Number(v)}
 function regionCount(){try{return regionNotes(song.events,channel,regionNumber(regionStart),regionNumber(regionEnd)).length+' selected note onsets'}catch{return 'Enter a valid integer tick range'}}
 function renderRegion(){
  const input=(id,label,value,min,max)=>'<label class="field">'+label+' <input id="'+id+'" type="number" step="1" min="'+min+'" max="'+max+'" value="'+esc(value)+'"></label>';
  return '<div class="card seq-region"><small>REGION EDITOR · CHANNEL '+(channel+1)+'</small><div class="row">'+input('seqRegionStart','Start tick',regionStart,0,MAX_TICK-1)+input('seqRegionEnd','End tick (excluded)',regionEnd,1,MAX_TICK)+button('Current measure','regionMeasure')+button('Selected marker section','regionMarker',false,markerBounds()?'':'disabled')+'</div><p id="seqRegionCount" role="status">'+regionCount()+'</p><div class="row">'+button('Copy region','regionCopy')+input('seqRegionDestination','Paste at tick',regionDestination,0,MAX_TICK-1)+button('Paste notes','regionPaste',false,regionClip?'':'disabled')+'</div><p id="seqRegionClip">'+(regionClip?regionClip.notes.length+' copied notes · source channel '+(regionClip.channel+1):'Clipboard empty')+'</p><div class="row">'+input('seqRegionShift','Semitones',regionShift,-127,127)+button('Transpose region','regionTranspose',false,channel===9?'disabled':'')+input('seqRegionVelocity','Velocity offset',regionVelocity,-126,126)+button('Adjust velocity','regionVelocity')+button('Erase region','regionErase')+button('Undo region edit','regionUndo',false,regionUndo?'':'disabled')+'</div><p>480 ticks per quarter note. Select by note onset; whole durations stay intact. Paste adds notes at the selected tick, retaining pitch, velocity, duration and program; new same-pitch overlaps from paste or transpose are rejected. Velocity is limited to 1–127. Undo is available until another song edit; clipboard and undo reset on song replacement or reload.</p></div>';
 }
 function regionAction(a){
  try{
   if(a==='regionMeasure'||a==='regionMarker'){
    const b=a==='regionMeasure'?meterBar(song.meters,Math.min(MAX_TICK-1,currentTick())):markerBounds();if(!b)throw Error('Select a marker section first');
    regionStart=String(b.start);regionEnd=String(Math.min(MAX_TICK,b.end));refresh();return;
   }
   const start=regionNumber(regionStart),end=regionNumber(regionEnd);
   if(a==='regionCopy'){regionClip=copyRegion(song.events,channel,start,end);refresh();notify('Copied '+regionClip.notes.length+' notes');return}
   if(a==='regionUndo'){
    if(!regionUndo)return;const old=regionUndo;edit();song.events=old;selected=null;armed=false;persist();refresh();notify('Region edit undone');return;
   }
   let result;
   if(a==='regionPaste')result=pasteRegion(song.events,channel,regionClip,regionNumber(regionDestination),nextId);
   else{
    const op=a==='regionTranspose'?'transpose':a==='regionVelocity'?'velocity':'erase';
    result=editRegion(song.events,channel,start,end,op,op==='transpose'?regionNumber(regionShift):regionNumber(regionVelocity));
    if(op==='erase'&&!confirm('Erase '+result.count+' notes in channel '+(channel+1)+'?'))return;
   }
   if(!result.count)return notify('No note values changed');
   const old=song.events.map(e=>({...e}));edit();regionUndo=old;song.events=result.events;nextId=result.nextId??nextId;selected=null;armed=false;persist();refresh();notify(result.count+' notes '+(a==='regionPaste'?'pasted':a==='regionErase'?'erased':'updated'));
  }catch(e){notify(e.message||'Region edit failed')}
 }
 function regionInput(t){
  const id=t.id;if(id==='seqRegionStart')regionStart=t.value;else if(id==='seqRegionEnd')regionEnd=t.value;else if(id==='seqRegionDestination')regionDestination=t.value;else if(id==='seqRegionShift')regionShift=t.value;else if(id==='seqRegionVelocity')regionVelocity=t.value;else return false;
  const out=root()?.querySelector('#seqRegionCount');if(out)out.textContent=regionCount();return true;
 }
 function render(){
  if(practice)return renderPracticePanel();
  const pageStart=bar*PPQ*4,track=song.tracks[channel],list=song.events.filter(e=>e.channel===channel).sort((a,b)=>a.tick-b.tick||a.note-b.note),barNotes=list.filter(e=>e.tick>=pageStart&&e.tick<pageStart+PPQ*4),chosen=list.find(e=>e.id===selected),tempo=tempoTimeline(song.tempos),tempoNow=tempo.reduce((p,t)=>t.tick<=cursor?t:p,tempo[0]);
  const top='<div class="card seq-top"><small>16-CHANNEL MIDI SEQUENCER</small><h2>'+esc(song.name)+'</h2><div class="row">'+button('▶ Play','play',playing)+button('Ⅱ Pause','pause')+button('■ Stop','stop')+button('New','new')+button('Save copy','save')+button('Export MIDI','export')+'</div><div class="row seq-files"><label class="field">Import MIDI 0/1 <input id="seqFile" type="file" accept=".mid,.midi,audio/midi,audio/x-midi"></label><label class="field">Import sequence JSON <input id="seqProject" type="file" accept=".json,application/json"></label>'+button('Export sequence','exportProject')+'</div><div class="row">'+button(exporting?'Rendering WAV…':'Export mix WAV','wavMix',false,exporting?'disabled':'')+button('Export channel '+(channel+1)+' WAV','wavTrack',false,exporting?'disabled':'')+button('Export all stems ZIP','wavStems',false,exporting?'disabled':'')+(stemJob?'<span id="stemProgress" role="status">'+esc(stemJob.label)+'</span>'+button(stemJob.cancel?'Canceling…':'Cancel stems','cancelStems',false,stemJob.cancel?'disabled':''):'')+'<span class="chip">44.1 kHz · 16-bit stereo</span></div><div class="row"><input id="seqName" aria-label="Song name" maxlength="80" value="'+esc(song.name)+'">'+button('Rename','rename')+'<span id="seqStatus" class="statusline">'+(playing?'Playing':'Ready')+' · '+song.events.length+' notes</span><span class="chip" id="seqPosition">BAR '+(Math.floor(currentTick()/(PPQ*4))+1)+' · BEAT '+(Math.floor(currentTick()/PPQ)%4+1)+'</span></div><label class="field">Seek (beats) <input id="seqSeek" type="range" min="0" max="'+Math.max(4,Math.ceil(songDuration(song)/PPQ))+'" step=".25" value="'+currentTick()/PPQ+'"></label><div class="row">'+button('MIDI editor','viewEditor',song.scoreMode==='editor')+button('Score &amp; lyrics','viewScore',song.scoreMode==='score')+'</div></div>';
  if(song.scoreMode==='score')return top+renderPracticePanel()+renderMarkerPanel()+renderScorePanel(song,channel,currentTick(),cueSelected,labelNote);
  return top+renderPracticePanel()+renderMarkerPanel()+'<div class="seq-tracks"><div class="seq-track-head"><span>CH / INSTRUMENT</span><span>VOLUME</span><span>PAN</span><span>M</span><span>S</span></div>'+song.tracks.map((t,i)=>'<div class="seq-track '+(channel===i?'selected':'')+'"><button data-seq-track="'+i+'" class="'+(channel===i?'active':'')+'">'+String(i+1).padStart(2,'0')+' · '+esc(t.name)+'<small>'+esc(i===9?'Percussion':sampleLabel(t,getState().sampleBank,VOICES[t.voice].name))+' · '+song.events.filter(e=>e.channel===i).length+' notes</small></button><input type="range" aria-label="Channel '+(i+1)+' volume" data-seq-param="volume:'+i+'" min="0" max="1" step=".01" value="'+t.volume+'"><input type="range" aria-label="Channel '+(i+1)+' pan" data-seq-param="pan:'+i+'" min="-1" max="1" step=".01" value="'+t.pan+'"><button data-seq-mute="'+i+'" class="'+(t.muted?'active':'')+'" aria-label="Mute channel '+(i+1)+'">M</button><button data-seq-solo="'+i+'" class="'+(t.solo?'active':'')+'" aria-label="Solo channel '+(i+1)+'">S</button></div>').join('')+'</div>'+
  '<div class="card"><small>STEP EDITOR · CHANNEL '+(channel+1)+'</small><div class="row"><button data-seq="prevBar">◀</button><strong>Bar '+(bar+1)+'</strong><button data-seq="nextBar">▶</button><label>Voice <select id="seqVoice" aria-label="Track voice" '+(channel===9?'disabled':'')+'>'+opts(channel===9?[[-1,DRUM_KITS.find(k=>k.id===getState().drumKit?.kit)?.name||'Studio acoustic']]:[[-1,'Imported programs'],...VOICES.map(v=>[v.id,v.name]),...(getState().sampleBank||[]).map(x=>['sample:'+x.id,'SAMPLE · '+x.name]),...multiTrackChoices(track),...(track.sample&&!sampleFor(track.sample,getState().sampleBank)?[['sample:'+track.sample.id,'Missing sample · factory fallback']]:[])],channel===9?-1:track.override&&track.multisample?multiTrackValue(track):track.override&&track.sample?'sample:'+track.sample.id:track.override?track.voice:-1)+'</select></label><label>Pitch <select id="seqPitch" aria-label="Step pitch">'+opts(Array.from({length:128},(_,i)=>[i,labelNote(i)]),pitch)+'</select></label><label>Length <select id="seqLength" aria-label="Step length">'+opts([[PPQ/8,'1/32'],[PPQ/4,'1/16'],[PPQ/2,'1/8'],[PPQ,'1/4'],[PPQ*2,'1/2'],[PPQ*4,'Whole']],length)+'</select></label><label>Velocity <input id="seqVelocity" aria-label="Step velocity" type="number" min="1" max="127" value="'+velocity+'" style="width:69px"></label></div><div class="seq-steps">'+Array.from({length:16},(_,i)=>{const tick=pageStart+i*PPQ/4,on=barNotes.some(e=>e.tick===tick&&e.note===pitch);return '<button data-seq-step="'+i+'" class="'+(on?'active':'')+'" aria-label="Step '+(i+1)+' '+labelNote(pitch)+'">'+(i+1)+(on?' ●':' ·')+'</button>'}).join('')+'</div><div class="row">'+button('Add at cursor','add')+button('Step record '+(armed?'ON':'OFF'),'arm',armed)+button('Quantize channel','quantize')+button('Set tempo at cursor','tempo')+'<input id="seqTempo" aria-label="Tempo at cursor" type="number" min="20" max="300" value="'+Math.round(60000000/tempoNow.us)+'" style="width:72px"><span class="chip">'+song.tempos.length+' tempo points</span></div><p>Tap steps to toggle notes. Step record captures keyboard pitches and advances by the chosen length. Seek sets the edit cursor.</p></div>'+
  renderRegion()+renderTrackCompressor(track)+renderTrackMod(track)+'<div class="card"><small>NOTES IN BAR '+(bar+1)+'</small><div class="seq-roll">'+barNotes.slice(0,96).map(e=>'<button data-seq-note="'+e.id+'" class="'+(e.id===selected?'active':'')+'">'+esc(labelNote(e.note))+' · '+(1+(e.tick-pageStart)/PPQ).toFixed(2)+'</button>').join('')+'</div>'+(!barNotes.length?'<p>No notes in this bar.</p>':'')+(barNotes.length>96?'<p>Showing the first 96 notes in this bar.</p>':'')+(chosen?'<div class="row"><label>Beat <input id="editTick" aria-label="Note start beat" type="number" min="0" step=".25" value="'+chosen.tick/PPQ+'"></label><label>Length (beats) <input id="editLength" aria-label="Note duration beats" type="number" min=".03125" step=".125" value="'+chosen.length/PPQ+'"></label><label>Note <select id="editNote" aria-label="Note pitch">'+opts(Array.from({length:128},(_,i)=>[i,labelNote(i)]),chosen.note)+'</select></label><label>Velocity <input id="editVelocity" aria-label="Note velocity" type="number" min="1" max="127" value="'+chosen.velocity+'"></label>'+button('Apply edit','edit')+button('Delete note','delete')+'</div>':'')+'</div>'+
  '<div class="card"><small>SAVED SEQUENCES</small>'+(!library.length?'<p>No saved copies yet.</p>':library.map((s,i)=>'<div class="part"><div><strong>'+esc(s.name)+'</strong><small>'+s.events.length+' notes</small></div><button data-seq-open="'+i+'">Open</button><button data-seq-remove="'+i+'">Remove</button></div>').join(''))+'</div>';
 }
 function handleClick(e){
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!Object.keys(d).some(k=>k.startsWith('seq')))return;e.stopPropagation();const a=d.seq;
  if(a?.startsWith('region')){regionAction(a);return}
  if(a==='practiceStart'){beginPractice();return}
  if(a==='practiceStop'){cancelPractice();return}
  if(a==='practiceFit'){if(practice?.target&&!fitPractice(practice.target.notes))notify('Target includes pitches outside the displayed piano range');return}
  if(a==='markerPrev'||a==='markerNext'){const pos=markerPosition(markers(),currentTick()),m=a==='markerPrev'?pos.previous:pos.next;if(m){markerSelected=m.tick;seekTo(m.tick)}return}
  if(a==='markerJump'){if(markerBounds())seekTo(markerSelected);return}
  if(a==='markerLoop'){if(!canLoop())return notify('Choose a marker section of at least 0.5 seconds');const was=playing;pause();markerLoop=markerBounds();cursor=markerLoop.start;bar=Math.floor(cursor/(PPQ*4));if(was)void play();else refresh();return}
  if(a==='markerClear'){const was=playing;pause();markerLoop=null;if(was)void play();else refresh();return}
  if(a==='viewScore'||a==='viewEditor'){song.scoreMode=a==='viewScore'?'score':'editor';persist();refresh();return}
  if(a==='scorePrev'||a==='scoreNext'){const b=meterBar(song.meters,currentTick()),target=a==='scorePrev'?meterBar(song.meters,Math.max(0,b.start-1)).start:Math.min(songDuration(song),b.end);seekTo(target);return}
  if(a==='cueNew'){cueSelected=-1;refresh();return}
  if(a==='cueAt'){root().querySelector('#seqCueTick').value=Math.round(currentTick());return}
  if(a==='cueSave'){const r=root(),text=r.querySelector('#seqCueText').value,type=r.querySelector('#seqCueType').value,tick=Number(r.querySelector('#seqCueTick').value),ch=Number(r.querySelector('#seqCueChannel').value);if(!text.trim())return notify('Enter your text cue first');try{const value={tick,type,text,channel:ch<0?null:ch},items=[...song.cues];if(cueSelected>=0)items[cueSelected]=value;else items.push(value);const next=normalizeCues(items);edit();song.cues=next;cueSelected=next.findIndex(c=>c.tick===value.tick&&c.type===value.type&&c.text===value.text&&c.channel===value.channel);persist();refresh();notify('Text cue saved')}catch(e){notify(e.message||'Invalid text cue')}return}
  if(a==='cueDelete'){if(cueSelected<0||!confirm('Delete selected text cue?'))return;edit();song.cues=song.cues.filter((_,i)=>i!==cueSelected);cueSelected=-1;persist();refresh();return}
  if(a==='modReset'){delete song.tracks[channel].modInsert;synth.updateSong(song.tracks);persist();refresh();return}
  if(a==='compToggle'||a==='compReset'){const t=song.tracks[channel],p=resolveCompressor(t.compressor);if(a==='compReset')delete t.compressor;else t.compressor={...p,enabled:!p.enabled};synth.updateSong(song.tracks);persist();refresh();return}
  if(a==='play'){void play();return}if(a==='pause'){pause();refresh();return}if(a==='stop'){stop();return}
  if(a==='wavStems'){void exportStems();return}if(a==='cancelStems'){if(stemJob){stemJob.cancel=true;stemJob.label='Finishing current render to cancel…';refresh()}return}
  if(a==='wavMix'||a==='wavTrack'){void exportWAV(a==='wavTrack');return}
  if(a==='export'){download((song.name||'GOZIE-song').replace(/[^a-z0-9 _-]/gi,'_')+'.mid',writeMIDI(song),'audio/midi');return}
  if(a==='exportProject'){download('GOZIE-sequence.json',JSON.stringify(song),'application/json');return}
  if(a==='new'){if(song.events.length&&!confirm('Start a new sequence? Save a copy first if needed.'))return;replace(newSong());return}
  if(a==='rename'){const name=root().querySelector('#seqName').value.trim();if(name)song.name=name.slice(0,80)}
  if(a==='save'){if(library.length>=8){notify('Eight saved copies maximum; export or remove a copy.');return}library.push(sanitizeSong(song));notify('Sequence saved')}
  if(a==='prevBar')bar=Math.max(0,bar-1);if(a==='nextBar')bar=Math.min(2047,bar+1);
  if(a==='arm'){armed=!armed;notify(armed?'Step capture enabled':'Step capture disabled')}
  if(a==='add')addAt(cursor);
  if(a==='quantize'){edit();song=quantize(song,channel,length);notify('Channel quantized')}
  if(a==='tempo'){const v=Number(root().querySelector('#seqTempo').value);if(!Number.isFinite(v)||v<20||v>300)return notify('Tempo must be 20–300 BPM');edit();song.tempos=normalizedTempos([...song.tempos,{tick:cursor,us:Math.round(60000000/v)}]);timeline=tempoTimeline(song.tempos);notify('Tempo point set')}
  if(d.seqTrack!==undefined){changeChannel(Number(d.seqTrack))}
  if(d.seqMute!==undefined||d.seqSolo!==undefined){const i=Number(d.seqMute??d.seqSolo),t=song.tracks[i];if(d.seqMute!==undefined)t.muted=!t.muted;else t.solo=!t.solo;synth.updateSong(song.tracks)}
  if(d.seqStep!==undefined){edit();const t=bar*PPQ*4+Number(d.seqStep)*PPQ/4,existed=song.events.find(n=>n.channel===channel&&n.note===pitch&&n.tick===t);if(existed)song.events=song.events.filter(n=>n.id!==existed.id);else addAt(t);cursor=t}
  if(d.seqNote!==undefined)selected=Number(d.seqNote);
  if(a==='delete'){edit();song.events=song.events.filter(n=>n.id!==selected);selected=null}
  if(a==='edit'){const n=song.events.find(e=>e.id===selected);if(n){const r=root(),t=Number(r.querySelector('#editTick').value),dur=Number(r.querySelector('#editLength').value),p=Number(r.querySelector('#editNote').value),v=Number(r.querySelector('#editVelocity').value);if(![t,dur,p,v].every(Number.isFinite)||t<0||dur<=0||v<1||v>127)return notify('Invalid note values');edit();n.tick=clamp(Math.round(t*PPQ),0,MAX_TICK-1);n.length=clamp(Math.round(dur*PPQ),1,MAX_TICK-n.tick);n.note=clamp(Math.round(p),0,127);n.velocity=Math.round(v);bar=Math.floor(n.tick/(PPQ*4))}}
  if(d.seqOpen!==undefined){const s=library[Number(d.seqOpen)];if(song.events.length&&!confirm('Open saved sequence? Export unsaved edits first.'))return;if(s)replace(s);return}
  if(d.seqRemove!==undefined){if(!confirm('Remove saved copy?'))return;library.splice(Number(d.seqRemove),1)}
  persist();refresh()
 }
 function seekTo(tick){const was=playing;pause();if(markerLoop&&(tick<markerLoop.start||tick>=markerLoop.end))markerLoop=null;cursor=Math.max(0,Math.min(songDuration(song),Math.round(tick)));bar=Math.floor(cursor/(PPQ*4));if(was)void play();else refresh()}
 function changeChannel(value){const next=scoreChannel(value);if(next===channel)return;const was=playing&&!!markerLoop;if(markerLoop){pause();markerLoop=null}channel=next;markerSelected=null;song.scoreChannel=channel;selected=null;if(was)void play()}
 async function handleChange(e){
  const t=e.target;if(!t.id.startsWith('seq'))return;e.stopPropagation();if(regionInput(t))return;
  if(t.id==='seqModMode'){const track=song.tracks[channel];track.modInsert=resolveModInsert({...track.modInsert,mode:t.value});synth.updateSong(song.tracks);persist();refresh();return}
  if(t.id==='seqPracticeScope'){practiceScope=t.value==='marker'?'marker':'song';refresh();return}
  if(t.id==='seqPracticeChannel'){changeChannel(Number(t.value));persist();refresh();return}
  if(t.id==='seqScoreChannel'){changeChannel(Number(t.value));persist();refresh();return}
  if(t.id==='seqScoreNotation'||t.id==='seqScoreClef'||t.id==='seqScoreZoom'){if(t.id==='seqScoreNotation')song.scoreNotation=t.value==='staff'?'staff':'roll';else if(t.id==='seqScoreClef')song.scoreClef=staffClef(t.value);else song.scoreZoom=staffZoom(Number(t.value));persist();refresh();return}
  if(t.id==='seqMarkerSelect'){markerSelected=t.value===''?null:Number(t.value);refresh();return}
  if(t.id==='seqCueSelect'){cueSelected=Number(t.value);refresh();return}
  if(t.id==='seqVoice'){const track=song.tracks[channel];edit();if(t.value==='multi-active'){refresh();return}if(t.value.startsWith('multi:')){const asset=(getState().multisampleBank||[]).find(x=>x.id===t.value.slice(6));if(asset){if(multisampleProblems(asset,getState().sampleBank).length){notify('Multisample has missing or changed local assets');refresh();return}track.multisample=normalizeMultisample(asset);delete track.sample;track.override=true}}else if(t.value.startsWith('sample:')){const asset=(getState().sampleBank||[]).find(x=>x.id===t.value.slice(7));if(asset){track.sample={...asset.mapping};delete track.multisample;track.override=true}}else{const n=Number(t.value);track.override=n>=0;if(n>=0)track.voice=n;delete track.sample;delete track.multisample}persist();refresh()}
  if(t.id==='seqPitch')pitch=Number(t.value);if(t.id==='seqLength')length=Number(t.value);if(t.id==='seqVelocity')velocity=clamp(Number(t.value)||90,1,127);
  if(t.id==='seqPitch'||t.id==='seqLength')refresh();
  if(t.id==='seqSeek')seekTo(Number(t.value)*PPQ)
  if(t.id==='seqFile'||t.id==='seqProject'){const f=t.files[0];if(!f)return;try{if(f.size>3e6)throw Error('File exceeds 3 MB');const s=t.id==='seqFile'?parseMIDI(await f.arrayBuffer(),f.name):sanitizeSong(JSON.parse(await f.text()));replace(s);notify('Imported '+s.events.length+' notes across MIDI channels')}catch(err){notify(err.message||'Invalid file');t.value=''}}
 }
 function bind(el){element=el;el.onclick=handleClick;el.onchange=handleChange;el.oninput=e=>{if(regionInput(e.target)){e.stopPropagation();return}const mod=e.target.dataset.seqMod;if(mod&&MOD_INSERT_PARAMS[mod]){e.stopPropagation();const t=song.tracks[channel];t.modInsert=resolveModInsert({...t.modInsert,[mod]:Number(e.target.value)});e.target.closest('label').querySelector('output').textContent=t.modInsert[mod];synth.updateSong(song.tracks);persist();return}const key=e.target.dataset.seqComp;if(key&&COMPRESSOR_PARAMS[key]){e.stopPropagation();const t=song.tracks[channel];t.compressor=resolveCompressor({...t.compressor,[key]:Number(e.target.value)});e.target.closest('label').querySelector('output').textContent=t.compressor[key];synth.updateSong(song.tracks);persist();return}const d=e.target.dataset.seqParam;if(!d)return;e.stopPropagation();const [param,index]=d.split(':');song.tracks[Number(index)][param]=Number(e.target.value);synth.updateSong(song.tracks);persist()};status()}
 function unbind(el){if(element===el)element=null;el.onclick=null;el.onchange=null;el.oninput=null}
 return {render,bind,unbind,practicePress,practiceRelease,clearPracticeHeld,cancelPractice,practiceSnapshot,get practicing(){return !!practice},stepRecord,loadRecording,stop,pause,snapshot,restore,get playing(){return playing},get armed(){return armed},get busy(){return loading||exporting}};
}
