// Group ownership is session-only; plain recorded MIDI notes remain portable.
// Hard cancellation uses the audio clock, not a timer or estimated beat.
export class ScheduledRecordingEvents {
 constructor(){this.groups=new WeakMap()}
 add(events,event,group){this.groups.set(event,group);events.push(event)}
 cancel(events,cut,group){
  let write=0;
  for(const event of events){
   if(this.groups.has(event)&&(group===undefined||this.groups.get(event)===group)){
    if(event.start>=cut)continue;
    const remaining=cut-event.start;
    if(event.duration>remaining){
     // Archive schema requires >=1 ms; a shorter onset is not representable.
     if(remaining<.001)continue;
     event.duration=remaining;
    }
   }
   events[write++]=event;
  }
  events.length=write;
 }
}
