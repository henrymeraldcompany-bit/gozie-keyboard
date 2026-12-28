// AudioWorklet runs only local wet vocal DSP on the Web Audio rendering thread.
import {VocalFXDSP} from './vocal-fx-dsp.js?v=42';
class GozieVocalFXProcessor extends AudioWorkletProcessor{
 constructor(){super();this.dsp=new VocalFXDSP(sampleRate);this.disposed=false;this.port.onmessage=e=>{if(e.data?.type==='dispose'){this.disposed=true;this.dsp.dispose();this.port.postMessage({type:'disposed'})}else if(e.data?.type==='prefs')this.dsp.configure(e.data.prefs)}}
 process(inputs,outputs){const out=outputs[0]?.[0];if(!out)return !this.disposed;const source=inputs[0]?.[0];if(this.disposed){out.fill(0);return false}for(let i=0;i<out.length;i++)out[i]=this.dsp.process(source?.[i]??0);return true}
}
registerProcessor('gozie-vocal-fx',GozieVocalFXProcessor);
