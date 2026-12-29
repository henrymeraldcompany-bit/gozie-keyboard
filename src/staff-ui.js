import {scoreWindow} from './score.js?v=64';
import {buildStaffMeasure,chooseStaffClef,staffZoom} from './staff-score.js?v=64';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bottom=150,lineGap=12;
const yPos=p=>bottom-p*lineGap/2;
const line=(x1,y1,x2,y2,cls='staff-ink')=>'<line class="'+cls+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
const clefSVG=clef=>clef==='bass'?'<g transform="translate(30 120)" class="staff-clef" aria-label="Bass clef"><path d="M -9 -10 C -6 -25 18 -21 19 -7 C 20 8 3 19 -9 23 C 3 15 12 5 12 -7 C 12 -17 2 -21 -4 -13 C 5 -14 5 -3 -2 0 C -9 2 -13 -4 -9 -10 Z"/><circle cx="27" cy="-11" r="2.8"/><circle cx="27" cy="1" r="2.8"/></g>':'<g transform="translate(37 138)" class="staff-clef" aria-label="Treble clef"><path d="M 6 36 C 20 51 -1 57 -4 44 C -6 36 5 32 9 40 C 10 43 8 46 6 46 C 14 45 15 39 11 33 L -1 -30 C -5 -51 9 -61 15 -49 C 24 -34 12 -19 -4 -4 C -22 13 -19 32 -2 34 C 20 38 28 14 14 5 C 2 -3 -10 7 -7 18 C -5 24 2 26 6 21 C -1 22 -4 17 -2 12 C 1 5 12 6 17 13 C 24 25 12 35 0 30 C -10 26 -11 16 -4 6 C 6 -8 25 -25 20 -43 C 15 -60 1 -53 1 -36 L 13 35 Z"/></g>';
const noteName=n=>n.pitch.label;
function rhythmText(v){return (v.dot?'Dotted ':'')+({whole:'whole',half:'half',quarter:'quarter',eighth:'eighth',sixteenth:'sixteenth'}[v.kind]||v.kind)+' note'}
function restGlyph(r,x){
 const y=126,title='Rest · '+r.ticks+' ticks'+(r.measure?' · whole-measure rest':'');
 let shape='';
 if(r.kind==='whole')shape='<rect x="'+(x-8)+'" y="'+(y-12)+'" width="16" height="6" class="staff-fill"/>';
 else if(r.kind==='half')shape='<rect x="'+(x-8)+'" y="'+(y-6)+'" width="16" height="6" class="staff-fill"/>';
 else if(r.kind==='quarter')shape='<path class="staff-ink staff-rest-path" d="M '+(x-4)+' '+(y-17)+' l 10 12 -8 8 7 10 -4 7 -7 -5 6 -7 -7 -9 6 -7 Z"/>';
 else shape='<g class="staff-rest-path"><circle class="staff-fill" cx="'+(x-5)+'" cy="'+(y-14)+'" r="3.8"/><path class="staff-ink" d="M '+(x-5)+' '+(y-13)+' Q '+(x+3)+' '+(y-8)+' '+(x+8)+' '+(y-15)+' L '+(x-3)+' '+(y+14)+'"/>'+(r.flags===2?'<circle class="staff-fill" cx="'+(x-8)+'" cy="'+(y-1)+'" r="3.5"/><path class="staff-ink" d="M '+(x-8)+' '+y+' Q '+x+' '+(y+5)+' '+(x+4)+' '+(y-2)+'"/>':'')+'</g>';
 return '<g role="img" aria-label="'+esc(title)+'" class="staff-rest" data-staff-rest-tick="'+r.tick+'" data-staff-rest-length="'+r.ticks+'"><title>'+esc(title)+'</title>'+shape+(r.dot?'<circle class="staff-fill" cx="'+(x+15)+'" cy="'+(y-3)+'" r="2.1"/>':'')+'</g>'
}
function tie(x,y,to,up,cls){const bend=up?8:-8;return '<path class="staff-tie '+cls+'" d="M '+(x+7)+' '+(y+bend)+' Q '+((x+to)/2)+' '+(y+bend*2.1)+' '+(to-7)+' '+(y+bend)+'"/>'}
function renderGroup(g,next,xAt,bar,edgeX){
 const x=xAt(g.tick),heads=[...g.heads].sort((a,b)=>a.pitch.position-b.pitch.position),mean=heads.reduce((n,p)=>n+p.pitch.position,0)/heads.length,up=Math.min(...heads.map(p=>yPos(p.pitch.position)))<42?false:Math.max(...heads.map(p=>yPos(p.pitch.position)))>208?true:mean<4;
 // Adjacent seconds use alternating notehead sides, otherwise conventional
 // aligned chord stems. Accidentals stagger by adjacent staff positions.
 let previous=null,flipped=false;const placed=heads.map(n=>{flipped=previous!==null&&n.pitch.position===previous+1?!flipped:false;previous=n.pitch.position;return {...n,x:x+(flipped?(up?10:-10):0),y:yPos(n.pitch.position)}});
 // Augmentation dots on staff lines move to adjacent spaces. Reserve
 // space-note dots first so dotted seconds never overlap each other.
 if(g.dot){const used=new Set();for(const n of placed)if(n.pitch.position%2!==0){n.dotY=yPos(n.pitch.position);used.add(n.pitch.position)}for(const n of placed)if(n.dotY===undefined){let space=n.pitch.position+1;if(used.has(space))space=n.pitch.position-1;while(used.has(space))space+=2;used.add(space);n.dotY=yPos(space)}}
 const accidentalCols=[];for(const n of placed)if(n.accidental){let col=0;while(accidentalCols[col]!==undefined&&Math.abs(accidentalCols[col]-n.pitch.position)<5)col++;accidentalCols[col]=n.pitch.position;n.accidentalX=x-19-col*10-(up?4:0)}
 const ledger=new Set();for(const n of placed)for(const l of n.pitch.ledgers)ledger.add(l);
 const stemX=x+(up?7:-7),upper=Math.min(...placed.map(n=>n.y)),lower=Math.max(...placed.map(n=>n.y)),stemEnd=up?upper-34:lower+34;
 let svg=[...ledger].map(p=>line(Math.min(...placed.map(n=>n.x))-12,yPos(p),Math.max(...placed.map(n=>n.x))+12,yPos(p),'staff-ledger')).join('');
 if(g.kind!=='whole'){svg+=line(stemX,up?lower:upper,stemX,stemEnd,'staff-stem');for(let i=0;i<g.flags;i++){const f=stemEnd+(up?i*9:-i*9),dy=up?1:-1;svg+='<path class="staff-flag" d="M '+stemX+' '+f+' q 10 '+(7*dy)+' 12 '+(16*dy)+' q 1 '+(8*dy)+' -4 '+(14*dy)+'"/>'}}
 for(const n of placed){const source=n.source,title=noteName(n)+' · source MIDI '+source.note+' · tick '+source.tick+' · length '+source.length+' · velocity '+source.velocity+' · displayed '+rhythmText(g);
  svg+='<g class="staff-note" role="img" aria-label="'+esc(title)+'" data-score-pitch="'+source.note+'" data-score-note-start="'+source.tick+'" data-score-note-length="'+source.length+'" data-staff-position="'+n.pitch.position+'" data-staff-tick="'+g.tick+'" data-staff-length="'+g.ticks+'" data-staff-tie-in="'+n.tieIn+'" data-staff-tie-out="'+n.tieOut+'"><title>'+esc(title)+'</title><ellipse class="staff-head '+(g.kind==='whole'||g.kind==='half'?'staff-open':'staff-filled')+'" cx="'+n.x+'" cy="'+n.y+'" rx="'+(g.kind==='whole'?8.8:7.4)+'" ry="5.1" transform="rotate(-17 '+n.x+' '+n.y+')"/>';
  if(n.accidental)svg+='<text class="staff-accidental" x="'+n.accidentalX+'" y="'+(n.y+5)+'" data-staff-accidental="'+n.accidental+'">'+n.accidental+'</text>';
  if(g.dot)svg+='<circle class="staff-fill staff-dot" cx="'+(Math.max(...placed.map(p=>p.x))+14)+'" cy="'+n.dotY+'" r="2.15"/>';
  if(n.tieOut){const target=next?.tick===g.tick+g.ticks&&next.heads.some(m=>m.source.id===source.id)?xAt(next.tick):edgeX;svg+=tie(n.x,n.y,target,up,'staff-tie-out')}
  if(n.tieIn&&g.tick===bar.start)svg+=tie(xAt(bar.start)-34,n.y,n.x,up,'staff-tie-in');
  svg+='</g>'
 }
 return '<g class="staff-chord" data-staff-group="'+g.tick+'">'+svg+'</g>'
}
export function renderStaffGrid(song,channel,tick){
 const window=scoreWindow(song,channel,tick),clef=chooseStaffClef(window.notes,song.scoreClef),zoom=staffZoom(song.scoreZoom)/100;
 const plans=window.bars.map(bar=>buildStaffMeasure(bar,window.notes,clef,{drums:channel===9,hidden:window.hidden>0}));
 // Share the actual vertical extent for both measures. Reserve the clef,
 // staff, ledgers, flags and tie margins, not empty extreme-register space.
 let top=clef==='treble'?68:88,lowerEdge=clef==='treble'?205:165;
 for(const m of plans)for(const group of m.groups){const ys=group.heads.map(n=>yPos(n.pitch.position)),upper=Math.min(...ys),lower=Math.max(...ys),mean=group.heads.reduce((a,n)=>a+n.pitch.position,0)/group.heads.length,up=upper<42?false:lower>208?true:mean<4;
  top=Math.min(top,upper-18,group.kind!=='whole'&&up?upper-44:upper-18);lowerEdge=Math.max(lowerEdge,lower+18,group.kind!=='whole'&&!up?lower+44:lower+18)}
 const h=Math.ceil(lowerEdge-top),measures=plans.map(m=>{
  const bar=m.bar,span=bar.end-bar.start,units=Math.max(1,Math.min(48,Math.ceil(span/120))),density=Math.max(1,...m.groups.map(g=>g.heads.length)),x0=106+density*7,stepX=Math.max(48,32+density*10),x1=x0+units*stepX,width=x1+25,xAt=t=>x0+(t-bar.start)*units*stepX/span,play=tick>=bar.start&&tick<bar.end,px=xAt(Math.max(bar.start,Math.min(bar.end,tick)));
  const lines=Array.from({length:5},(_,i)=>line(12,bottom-i*lineGap,x1,bottom-i*lineGap,'staff-line')).join(''),barline=line(x1,bottom,x1,bottom-4*lineGap,'staff-barline'),meter='<text class="staff-meter" x="68" y="120">'+bar.signature.numerator+'</text><text class="staff-meter" x="68" y="142">'+bar.signature.denominator+'</text>';
  const rests=m.rests.map(r=>restGlyph(r,r.measure?(x0+x1)/2:xAt(r.tick))).join(''),heads=m.groups.map((g,i)=>renderGroup(g,m.groups[i+1],xAt,bar,x1)).join('');
  const partial=span<bar.beatTicks*bar.signature.numerator?' · partial measure':'';
  return '<div class="staff-measure" data-staff-bar="'+bar.number+'" data-staff-start="'+bar.start+'" data-staff-end="'+bar.end+'" data-staff-x0="'+x0+'" data-staff-x1="'+x1+'" style="width:'+Math.round(width*zoom)+'px"><div class="staff-measure-title">Bar '+bar.number+' · '+bar.signature.numerator+'/'+bar.signature.denominator+partial+' · '+(clef==='treble'?'Treble':'Bass')+(m.adjusted?' · '+m.adjusted+' visually quantized':'')+'</div><svg viewBox="0 '+top+' '+width+' '+h+'" width="'+Math.round(width*zoom)+'" height="'+Math.round(h*zoom)+'" role="group" aria-label="Bar '+bar.number+' '+clef+' staff" class="staff-paper">'+lines+clefSVG(clef)+meter+barline+(m.reason?'':rests+heads)+line(px,top+2,px,lowerEdge-2,'staff-playhead'+(play?'':' staff-head-hidden'))+'</svg>'+(m.reason?'<p class="staff-unavailable" role="status">'+esc(m.reason)+'</p>':'')+'</div>'
 }).join('');
 return {start:window.start,end:window.end,html:'<div class="score-scroll staff-scroll"><div class="staff-system">'+measures+'</div></div>'}
}
export function updateStaffPlayhead(grid,tick){
 for(const bar of grid.querySelectorAll('.staff-measure')){const start=Number(bar.dataset.staffStart),end=Number(bar.dataset.staffEnd),x0=Number(bar.dataset.staffX0),x1=Number(bar.dataset.staffX1),active=tick>=start&&tick<end,head=bar.querySelector('.staff-playhead'),x=x0+(x1-x0)*Math.max(0,Math.min(1,(tick-start)/Math.max(1,end-start)));if(head){head.classList.toggle('staff-head-hidden',!active);head.setAttribute('x1',x);head.setAttribute('x2',x)}for(const n of bar.querySelectorAll('.staff-note')){const t=Number(n.dataset.scoreNoteStart),end=t+Number(n.dataset.scoreNoteLength),segment=Number(n.dataset.staffTick),segmentEnd=segment+Number(n.dataset.staffLength),startOfHead=n.dataset.staffTieIn==='true'?Math.max(t,segment):t,endOfHead=n.dataset.staffTieOut==='true'?Math.min(end,segmentEnd):end;n.classList.toggle('staff-sounding',tick>=startOfHead&&tick<endOfHead)}
  if(active&&grid.dataset.staffActiveBar!==bar.dataset.staffBar){grid.dataset.staffActiveBar=bar.dataset.staffBar;const scroll=grid.querySelector('.staff-scroll'),system=grid.querySelector('.staff-system');if(scroll&&system)scroll.scrollLeft=Math.max(0,bar.offsetLeft-system.offsetLeft)}
 }
}
