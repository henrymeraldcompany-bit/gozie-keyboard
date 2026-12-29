// Original low-node-count struck-string model. Inharmonicity follows a stiff
// string approximation; hammer hardness changes the excitation spectrum,
// and shorter treble strings damp more quickly than longer bass strings.
// All coefficients are procedural, never derived from a protected recording.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export function grandPianoProfile(note,velocity,articulation=1,color=0,sampleRate=44100,fundamental=440*2**((note-69)/12)){
 const n=clamp(note,0,127),v=clamp(velocity,0,1),a=clamp(articulation,0,1),c=clamp(color,0,4),register=clamp((n-36)/60,0,1);
 const hardness=1-a*(1-v)*.85,stiffness=.00008+.00038*register**2+.000018*c,decay=3.2*2**(-(n-36)/36),partials=[];
 const spectrum=[1,.66,.47,.27,.17,.095,.054],rolloff=[1,.76,.58,.39,.25,.17,.12];
 for(let i=0;i<spectrum.length;i++){const h=i+1,ratio=h*Math.sqrt((1+stiffness*h*h)/(1+stiffness));if(fundamental*ratio>=sampleRate*.44)break;
  const brightness=i?hardness**(i*.53)*(1+c*.055*i):1,level=spectrum[i]*brightness,tail=decay*rolloff[i]*(1-.12*v*i/6);partials.push({ratio,level,body:Math.max(.27,.76-.08*register-.065*i),strikeFall:(.058+.035*(1-register))/(1+.18*i),decay:Math.max(.055,tail),cents:0})}
 // Middle/upper unison strings have subtle independent beating. Bass stays
 // mostly single-string; total tonal voices per strike are bounded at eight.
 if(n>=45&&partials.length>1){const second=partials[1],share=n<65?.22:.30,level=second.level*share;second.level-=level;partials.push({ratio:second.ratio,level,body:second.body*.83,strikeFall:second.strikeFall*.84,decay:Math.max(.12,second.decay*.87),cents:1.6+register*1.8})}
 const total=partials.reduce((t,p)=>t+p.level,0),norm=Math.max(1,total*.72);
 return {partials:partials.map(p=>({...p,level:p.level/norm})),hammer:(.035+.12*v**1.5)*(.6+.4*a),hammerHz:1600+2600*hardness+600*register,hammerDecay:.009+.005*(1-v),hammerSeconds:.047,inharmonicity:stiffness};
}
export function hammerNoise(rate){const a=new Float32Array(Math.max(1,Math.floor(rate*.05)));let x=0x7a21;for(let i=0;i<a.length;i++){x^=x<<13;x^=x>>>17;x^=x<<5;const t=i/a.length;a[i]=((x>>>0)/2147483648-1)*Math.min(1,t*48)*(1-t)**2}return a}

// Original passive, note-excited soundboard modes: not a sampled room IR or
// an exact multi-string sympathetic-resonance simulation. The filters ring
// on the actual note input, including partials and the real envelope.
export function pianoBodyProfile(note,velocity,depth,decay,sampleRate,fundamental){
 const amount=clamp(depth,0,1);if(!amount||!Number.isFinite(fundamental)||fundamental<=0||!Number.isFinite(sampleRate)||sampleRate<8000)return [];
 const n=clamp(note,0,127),v=clamp(velocity,0,1),tau=clamp(decay,.04,.28),register=clamp((n-36)/60,0,1);
 return [[1.0015,.20,1],[2.006,.12,.74],[3.016,.075,.55]].map(([ratio,level,factor])=>({hz:fundamental*ratio,level:level*amount*(.72+.28*v),seconds:tau*factor*(1-.28*register)})).filter(x=>x.hz<sampleRate*.40).map(x=>({...x,q:clamp(Math.PI*x.hz*x.seconds,1,180)}));
}
export function pianoDamperProfile(note,velocity,depth,sampleRate){
 const d=clamp(depth,0,1),n=clamp(note,0,127),v=clamp(velocity,0,1);return {level:.012*d*(.35+.65*v),hz:Math.min(sampleRate*.40,620+6*n),decay:.009+.008*(1-v),seconds:.048};
}
