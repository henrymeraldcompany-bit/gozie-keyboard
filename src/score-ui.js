import {scoreWindow,meterBar,activeScoreCues,CUE_TYPES,MAX_CUE_TEXT,SCORE_MAX_TICK} from './score.js?v=21';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(rows,value)=>rows.map(([id,label])=>'<option value="'+esc(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+esc(label)+'</option>').join('');
const button=(text,id)=>'<button data-seq="'+id+'">'+text+'</button>';
const channelText=ch=>ch==null?'All channels':'Channel '+(ch+1);
function barLines(w,percent){
 return w.bars.flatMap(bar=>{
  const lines=['<i class="score-bar-line" style="left:'+percent(bar.start)+'%"></i>'];
  const stride=Math.max(1,Math.ceil(bar.signature.numerator/32));
  for(let tick=bar.start+bar.beatTicks*stride;tick<bar.end;tick+=bar.beatTicks*stride)lines.push('<i class="score-beat-line" style="left:'+percent(tick)+'%"></i>');
  return lines;
 }).join('');
}
export function renderScoreGrid(song,channel,tick,labelNote){
 const w=scoreWindow(song,channel,tick),span=w.end-w.start,percent=x=>Math.max(0,Math.min(100,(x-w.start)*100/span)),rows=w.pitches.length+1;
 const label=(n)=>labelNote(n)+' · '+n;
 return {start:w.start,end:w.end,html:'<div class="score-scroll"><div class="score-rail"><div class="score-left"><div class="score-ruler-label">Pitch / note</div><div class="score-pitch">Rest</div>'+w.pitches.map(n=>'<div class="score-pitch" title="'+esc(label(n))+'">'+esc(label(n))+'</div>').join('')+'</div><div class="score-chart"><div class="score-ruler">'+w.bars.map(b=>'<span style="left:'+percent(b.start)+'%;width:'+(percent(b.end)-percent(b.start))+'%">BAR '+b.number+' · '+b.signature.numerator+'/'+b.signature.denominator+'</span>').join('')+'</div><div class="score-lanes" style="height:'+(rows*24)+'px">'+barLines(w,percent)+w.rests.map(r=>'<span class="score-rest" role="img" aria-label="Rest from tick '+r.start+' to '+r.end+'" style="left:'+percent(r.start)+'%;width:'+(percent(r.end)-percent(r.start))+'%">REST</span>').join('')+w.notes.map(n=>{const start=Math.max(w.start,n.tick),end=Math.min(w.end,n.tick+n.length),name=label(n.note),title=name+' · Start tick '+n.tick+' · Length '+n.length+' ticks';return '<span class="score-note '+(n.tick<w.start||n.tick+n.length>w.end?'continued':'')+'" role="img" title="'+esc(title)+'" aria-label="'+esc(title)+'" data-score-pitch="'+n.note+'" data-score-note-start="'+n.tick+'" data-score-note-length="'+n.length+'" style="top:'+((1+w.pitches.indexOf(n.note))*24+3)+'px;left:'+percent(start)+'%;width:'+Math.max(.2,percent(end)-percent(start))+'%">'+esc(labelNote(n.note))+'</span>'}).join('')+'<i id="scorePlayhead" class="score-playhead" data-tick="'+Math.round(tick)+'" style="left:'+percent(tick)+'%"></i></div></div></div></div>'+(!w.notes.length?'<p>No notes on this channel in this window.</p>':'')+(w.hidden?'<p>Showing first '+w.notes.length+' of '+(w.notes.length+w.hidden)+' visible notes; all notes still play.</p>':'')};
}
export function renderScorePanel(song,channel,tick,cueSelected,labelNote){
 const grid=renderScoreGrid(song,channel,tick,labelNote),active=activeScoreCues(song.cues,channel,tick),bar=meterBar(song.meters,tick),cue=song.cues[cueSelected],channels=song.tracks.map((t,i)=>[i,'Ch '+(i+1)+' · '+t.name]);
 const cues=[[-1,'New text cue'],...song.cues.map((c,i)=>[i,Math.round(c.tick)+' · '+c.type+' · '+channelText(c.channel)+' · '+(c.text.replace(/\s+/g,' ').slice(0,50)||'(empty)')])];
 return '<div class="card score-panel"><small>TIMED SCORE &amp; LYRICS</small><h2>Note timeline</h2><div class="row"><label>Score channel <select id="seqScoreChannel" aria-label="Score MIDI channel">'+opts(channels,channel)+'</select></label>'+button('◀ Previous bar','scorePrev')+button('Next bar ▶','scoreNext')+'<span class="chip" id="scorePosition">BAR '+bar.number+' · BEAT '+bar.beat+'</span><span class="chip" id="scoreTempo">— BPM</span></div><p>Pitch rows show exact MIDI note numbers, starts and lengths. Empty spans are rests. Bar lines follow imported time signatures; this is a timed piano-roll score aid, not engraved sheet music.</p><div id="scoreGrid" data-start="'+grid.start+'" data-end="'+grid.end+'">'+grid.html+'</div></div>'+
 '<div class="card score-lyrics"><small>LYRIC &amp; CUE DISPLAY · CHANNEL-AWARE</small><p class="chip">Current lyric</p><div id="scoreLyric" class="score-lyric" aria-live="off">'+esc(active.lyric||'—')+'</div><p class="chip">Current marker, cue or text</p><div id="scoreCue" class="score-current-cue">'+esc(active.cue||'—')+'</div><p>Only text supplied in the MIDI or entered by you is shown. Lyrics remain visible until the next relevant lyric.</p></div>'+
 '<div class="card score-cue-editor"><small>EDIT USER TEXT CUES · '+song.cues.length+' EVENTS</small><div class="row"><label>Text event <select id="seqCueSelect" aria-label="Choose MIDI text event">'+opts(cues,cue?cueSelected:-1)+'</select></label>'+button('New cue','cueNew')+'</div><div class="row"><label>Type <select id="seqCueType" aria-label="Cue type">'+opts(CUE_TYPES.map(t=>[t,t==='lyric'?'Lyric':t==='marker'?'Marker':t==='cue'?'Cue point':'Text']),cue?.type||'lyric')+'</select></label><label>Channel <select id="seqCueChannel" aria-label="Cue MIDI channel">'+opts([[-1,'All channels'],...channels],cue?.channel??-1)+'</select></label><label>Tick <input id="seqCueTick" aria-label="Cue tick" type="number" min="0" max="'+SCORE_MAX_TICK+'" step="1" value="'+(cue?.tick??Math.round(tick))+'"></label>'+button('Use playhead','cueAt')+'</div><label class="field">Your text <textarea id="seqCueText" aria-label="Cue text" maxlength="'+MAX_CUE_TEXT+'" rows="3">'+esc(cue?.text||'')+'</textarea></label><div class="row">'+button(cue?'Apply cue edit':'Add text cue','cueSave')+'<button data-seq="cueDelete" '+(!cue?'disabled':'')+'>Delete cue</button></div><p>480 ticks = one quarter note. Text, lyrics, markers and cue points are preserved in project backups and MIDI export. Only lyrics and cues for your selected channel, or global events, are displayed.</p></div>';
}
export function updateScorePanel(root,song,channel,tick,tempo,labelNote){
 const grid=root.querySelector('#scoreGrid');if(!grid)return;
 const a=Number(grid.dataset.start),b=Number(grid.dataset.end);
 if(tick<a||tick>=b){
  const scroll=grid.querySelector('.score-scroll'),x=scroll?.scrollLeft||0,y=scroll?.scrollTop||0,next=renderScoreGrid(song,channel,tick,labelNote);
  grid.dataset.start=next.start;grid.dataset.end=next.end;grid.innerHTML=next.html;
  const fresh=grid.querySelector('.score-scroll');if(fresh){fresh.scrollLeft=x;fresh.scrollTop=y}
 }
 const head=grid.querySelector('#scorePlayhead');if(head){const start=Number(grid.dataset.start),end=Number(grid.dataset.end);head.dataset.tick=Math.round(tick);head.style.left=Math.max(0,Math.min(100,(tick-start)*100/Math.max(1,end-start)))+'%'}
 const bar=meterBar(song.meters,tick),position=root.querySelector('#scorePosition'),tempoLabel=root.querySelector('#scoreTempo'),current=activeScoreCues(song.cues,channel,tick);
 if(position)position.textContent='BAR '+bar.number+' · BEAT '+bar.beat+' · '+bar.signature.numerator+'/'+bar.signature.denominator;
 if(tempoLabel)tempoLabel.textContent=Math.round(60000000/tempo.us)+' BPM';
 const lyric=root.querySelector('#scoreLyric'),cue=root.querySelector('#scoreCue');if(lyric&&lyric.textContent!==(current.lyric||'—'))lyric.textContent=current.lyric||'—';if(cue&&cue.textContent!==(current.cue||'—'))cue.textContent=current.cue||'—';
}
