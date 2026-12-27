// Degree offsets in cents relative to equal temperament. A4 stays anchored to
// the concert-pitch setting; the chosen root sets interval relationships.
const offsets=ratios=>ratios.map((r,i)=>Math.round((1200*Math.log2(r)-100*i)*100)/100);
export const SCALE_PRESETS=[
 ['equal','12-tone equal',Array(12).fill(0)],
 ['just','5-limit just',offsets([1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8])],
 ['pythagorean','Pythagorean',offsets([1,256/243,9/8,32/27,81/64,4/3,729/512,3/2,128/81,27/16,16/9,243/128])],
 ['quarter','Neutral-degree example',[0,0,-50,0,0,0,0,0,0,-50,0,0]],
 ['custom','Custom 12-degree offsets',null]
];
export const SCALE_BANK_LIMIT=8;
export const defaultScale=()=>({preset:'equal',root:0,custom:Array(12).fill(0)});
const validOffsets=x=>Array.isArray(x)&&x.length===12&&x.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=100);
export function normalizeScale(x){if(x==null)return defaultScale();if(!x||typeof x!=='object'||!SCALE_PRESETS.some(([id])=>id===x.preset)||!Number.isInteger(x.root)||x.root<0||x.root>11||!validOffsets(x.custom))throw Error('Invalid scale tuning');return {preset:x.preset,root:x.root,custom:[...x.custom]}}
export function normalizeScaleBank(x){if(x==null)return [];if(!Array.isArray(x)||x.length>SCALE_BANK_LIMIT)throw Error('Invalid scale bank');const names=new Set();return x.map(e=>{if(!e||typeof e.name!=='string'||!e.name.trim()||e.name.length>40||names.has(e.name.trim().toLowerCase()))throw Error('Invalid scale name');names.add(e.name.trim().toLowerCase());return {name:e.name.trim(),scale:normalizeScale(e.scale)}})}
export function scaleOffsets(scale){const s=scale||defaultScale();return [...(SCALE_PRESETS.find(([id])=>id===s.preset)?.[2]??s.custom)]}
export function noteCents(note,scale){const s=scale||defaultScale(),v=scaleOffsets(s),degree=n=>((n-s.root)%12+12)%12;return v[degree(note)]-v[degree(69)]}
export function tunedFrequency(note,concert=440,scale){return concert*2**((note-69)/12+noteCents(note,scale)/1200)}
export function editScaleDegree(scale,degree,value){const s=normalizeScale(scale);if(!Number.isInteger(degree)||degree<0||degree>11||typeof value!=='number'||!Number.isFinite(value)||Math.abs(value)>100)throw Error('Invalid degree offset');const custom=scaleOffsets(s);custom[degree]=value;return {...s,preset:'custom',custom}}
export function saveScale(bank,name,scale){const base=String(name).trim().slice(0,40);if(!base)throw Error('Enter a scale name');if(bank.length>=SCALE_BANK_LIMIT)throw Error('Scale bank full');let n=base,i=2;while(bank.some(x=>x.name.toLowerCase()===n.toLowerCase())){const suffix=' ('+i+++')';n=base.slice(0,40-suffix.length)+suffix}return [...bank,{name:n,scale:normalizeScale(scale)}]}
