// Pure boundary policy, shared by the internal and external-clock schedulers.
export const dedicatedFill=section=>/^fill[0-3]$/.test(section);
export const fillDestination=section=>dedicatedFill(section)?Number(section.at(-1)):null;
export const mainSection=section=>/^main[0-3]$/.test(section);
export function boundaryTransition({section,variation,pending,bar,sectionReturn,autoFill=false}){
 if(pending){
  if(mainSection(pending)){
   const destination=Number(pending.at(-1));
   if(autoFill&&section==='main'&&destination!==variation)return {kind:'section',section:'fill'+destination};
   // Already in a transition: don't chain an automatic fill.
   return {kind:'main',variation:destination};
  }
  return {kind:'section',section:pending};
 }
 if(section!=='main'&&bar>=sectionReturn){
  if(section.startsWith('ending'))return {kind:'stop'};
  return {kind:'main',variation:fillDestination(section)??variation};
 }
 return {kind:'continue'};
}
