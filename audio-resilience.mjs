export function devicePolicy({mobile=false,memory=0}={}){
  const constrained=mobile||((memory>0)&&(memory<=4));
  return {constrained,defaultMode:constrained?'fast':'balanced',maxDuration:constrained?180:600,allowedModes:constrained?['fast','energy']:['fast','balanced','accurate','energy']};
}
// 10-second owned windows plus a little context. Prefer a quiet boundary within 2 seconds.
export function planChunks(duration,energy=[]){
  const chunks=[];let start=0;
  while(start<duration){
    let end=Math.min(duration,start+10);
    if(duration-end>3){
      let best=null;
      for(const frame of energy){if(frame.end<end-1.5||frame.end>end+1.5)continue;
        const score=frame.rms+Math.abs(frame.end-end)*.002;
        if(!best||score<best.score)best={end:frame.end,score};}
      if(best)end=best.end;
    }else end=duration;
    chunks.push({start,end,readStart:Math.max(0,start-.8),readEnd:Math.min(duration,end+.8)});
    start=end;
  }
  return chunks;
}
export function mergeChunk(acc,speech,part){
  const accepted=[];let hasTimed=false;
  for(const word of speech?.chunks||[]){
    let [a,b]=word.timestamp||[];
    if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)continue;
    hasTimed=true;
    const mid=part.readStart+(a+b)/2;
    if(mid<part.start||mid>=part.end)continue;
    a=Math.max(part.start,part.readStart+a);b=Math.min(part.end,part.readStart+b);
    if(b>a)accepted.push({text:word.text,timestamp:[a,b]});
  }
  // Keep raw text only as untimed fallback when no word timings were returned.
  const text=accepted.length?accepted.map(x=>x.text.trim()).join(' '):hasTimed?'':String(speech?.text||'').trim();
  return {text:[acc?.text,text].filter(Boolean).join(' '),chunks:[...(acc?.chunks||[]),...accepted]};
}
export function recoveryState(result,processedUntil,complete){
  return {...result,analysisVersion:5,processedUntil,transcription:{...result.transcription,status:complete?result.transcription.status:'partial'},complete};
}
