// Original physically-inspired approximations. Each profile's partial ratios,
// decay constants and spectra are defined from generic acoustic principles.
const modal=[
 [[1, .8,1],[2.006,.36,.65],[3.012,.22,.38],[4.026,.13,.24],[5.04,.07,.17],[6.06,.04,.1]],
 [[1,.62,1],[2.756,.42,.8],[5.40,.24,.45],[8.93,.1,.2],[13.34,.05,.08]],
 [[1,.9,1],[4.01,.26,.30],[9.15,.09,.1]],
 [[1,.7,1],[2.71,.3,1.3],[5.09,.22,.8],[8.33,.13,.6]]
];
const string=[
 [1,.52,.29,.14,.09,.05,.035,.02],
 [1,.65,.42,.26,.17,.11,.08,.055],
 [1,.38,.23,.08,.06,.035,.025,.015],
 [1,.34,.24,.13,.08,.035,.025,.015]
];
const drawbars=[[.23,.12,.7,.21,.13,.06,.03,.02,.015],[.36,.18,.62,.23,.19,.12,.09,.06,.04],[.45,.28,.58,.40,.24,.17,.13,.085,.04],[.52,.34,.62,.40,.32,.25,.19,.12,.09]];
const air=[[1,.12,.045,.02,.012,.005],[1,.06,.48,.025,.19,.015,.085],[.64,.52,.30,.28,.15,.1,.06],[.91,.48,.32,.19,.09,.06]];
export function physicalProfile(model,color,velocity,articulation=1){
 const i=Math.max(0,Math.min(3,Math.round(color))),v=Math.max(0,Math.min(1,velocity)),a=Math.max(0,Math.min(1,articulation));
 const brightness=1-a*(1-v)*.75;
 let partials,noise=0,noiseHz=2000,noiseDecay=0,rotary=false;
 if(model==='modal'){partials=modal[i].map(([ratio,level,decay],j)=>({ratio,level:level*(j?brightness:1),decay:decay*[.52,1.15,.18,2.1][i]}));noise=.05+.08*v;noiseDecay=.035;noiseHz=2300+i*500}
 else if(model==='string'){partials=string[i].map((level,j)=>({ratio:(j+1)*(1+j*j*.00008*(i+1)),level:level*(j?brightness**(j/3):1),decay:[.75,1.05,.35,1.8][i]/(1+j*.48)}));noise=(.04+.12*v)*(i===1?1.4:1);noiseDecay=.023;noiseHz=1800+i*400}
 else if(model==='rotary'){partials=drawbars[i].map((level,j)=>({ratio:[.5,1.5,1,2,3,4,5,6,8][j],level}));rotary=true}
 else if(model==='air'){partials=air[i].map((level,j)=>({ratio:j+1,level:level*(j?brightness**(j/3):1)}));noise=[.17,.07,.1,.06][i]*(.6+v*.4);noiseHz=[2500,1700,2700,1200][i]}
 else return null;
 const sum=partials.reduce((n,p)=>n+p.level,0);
 return {partials:partials.map(p=>({...p,level:p.level/Math.max(1,sum*.82)})),noise,noiseHz,noiseDecay,rotary}
}
// A deterministic loop of locally synthesized noise, not a sound recording.
export function breathNoise(rate){let x=0x5983;const data=new Float32Array(Math.floor(rate*.5));for(let i=0;i<data.length;i++){x^=x<<13;x^=x>>>17;x^=x<<5;data[i]=(x>>>0)/2147483648-1}return data}
