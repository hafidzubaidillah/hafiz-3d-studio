// Onset envelope at 100 Hz. Estimate a steady pulse using autocorrelation.
export function detectBeat(audio){
 const hz=100,data=audio.getChannelData(0),hop=Math.round(audio.sampleRate/hz);
 const size=Math.min(3000,Math.floor(data.length/hop));
 if(size<280)return null;
 const onset=new Float32Array(size);
 let last=0,energy=0;
 for(let i=0;i<size;i++){
  let sum=0;
  for(let j=i*hop;j<(i+1)*hop;j+=3)sum+=data[j]**2;
  const rms=Math.sqrt(3*sum/hop);
  onset[i]=Math.max(0,rms-last);last=rms;energy+=onset[i]**2;
 }
 if(energy<.001)return null;
 let best=0,period=0;
 for(let bpm=70;bpm<=180;bpm++){
  let score=0;
  const lag=6000/bpm;
  for(let k=1;k<=4;k++){
   const shift=Math.round(k*lag);
   for(let i=shift+1;i<size;i++)score+=onset[i]*(onset[i-shift]+.4*(onset[i-shift+1]+onset[i-shift-1]))/k;
  }
  if(score>best){best=score;period=lag}
 }
 if(best/energy<.38)return null;
 let start=0,max=0;
 for(let i=0;i<period;i++){
  let strength=0;
  for(let p=i;p<size;p+=period)strength+=onset[Math.floor(p)];
  if(strength>max){max=strength;start=i}
 }
 return {bpm:Math.round(6000/period),offset:start/100};
}
// Original instrumental loop. All sound is synthesized locally, including drums.
export function makeBeat(bpm=120,beats=16){
 const sr=48000,dt=60/bpm,out=new Float32Array(Math.round(beats*dt*sr));
 let state=27311;
 const wave=(x)=>Math.sin(2*Math.PI*x),note=m=>440*2**((m-69)/12);
 function play(at,len,fn){
  const start=Math.round(at*dt*sr),n=Math.round(len*dt*sr);
  for(let j=0;j<n&&start+j<out.length;j++){
   const t=j/sr;state=(Math.imul(state,1664525)+1013904223)>>>0;
   out[start+j]+=fn(t,state/2147483648-1)*Math.min(1,j/40,(n-j)/440);
  }
 }
 const chords=[[50,57,60,65],[46,53,57,62],[53,60,64,69],[48,55,58,64]];
 for(let i=0;i<beats;i++){
  const ch=chords[Math.floor(i/4)%4];
  play(i,.72,t=>.76*wave(52*t+2.82*(1-Math.exp(-45*t)))*Math.exp(-12*t));
  if(i%2)for(const f of [0,.017,.033])play(i+f,.45,(t,r)=>(.202*r+.065*wave(182*t))*Math.exp(-18*t));
  for(const f of [0,.5,...(i%4===3?[.75]:[])])play(i+f,.18,(t,r)=>r*(f?.151:.055)*Math.exp(-51*t));
  for(const f of [0,...(i%4===2?[.75]:[])]){
   const freq=note(ch[0]-12+(f?7:0));
   play(i+f,.65,t=>.35*(wave(freq*t)+.31*wave(freq*2*t))*Math.exp(-6*t));
  }
  for(const m of ch)play(i+(i%2?.5:.25),.48,t=>.082*wave(note(m)*t+.16*wave(2*note(m)*t))*Math.exp(-10*t));
  const lead=[72,74,77,81,77,74,69,70,72,76,77,81,79,76,72,67][i%16];
  for(const f of [0,.75])play(i+(i%2?.25:0)+f,.61,t=>(f?.039:.148)*wave(note(lead)*t+.37*wave(note(lead)*3*t)*Math.exp(-22*t))*Math.exp(-9*t));
 }
 for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i]*1.24)*.93;
 return out;
}
export function wav(audio){
 const sr=audio.sampleRate,channels=audio.numberOfChannels;
 const samples={length:audio.length*channels};
 const raw=new ArrayBuffer(44+samples.length*2),v=new DataView(raw);
 for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k));
 for(const [i,n] of [[4,raw.byteLength-8],[16,16],[24,sr],[28,2*sr],[40,raw.byteLength-44]])v.setUint32(i,n,true);
 for(const [i,n] of [[20,1],[22,channels],[32,2],[34,16]])v.setUint16(i,n,true);
 for(let c=0;c<channels;c++){
  const ch=audio.getChannelData(c);
  for(let i=0;i<audio.length;i++)v.setInt16(44+(i*channels+c)*2,Math.round(Math.max(-1,Math.min(ch[i],1))*32767),true);
 }
 return raw;
}
