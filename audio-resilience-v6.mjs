export function devicePolicy({mobile=false,memory=0}={}){
  const constrained=mobile||((memory>0)&&(memory<=4));
  return {constrained,defaultMode:constrained?'fast':'balanced',maxDuration:constrained?180:600,allowedModes:constrained?['fast','energy']:['fast','balanced','accurate','energy']};
}
// 10-second owned windows plus a little context. Prefer a quiet boundary within 2 seconds.
export function planChunks(duration,energy=[],from=0,window=10){
  const chunks=[];let start=from;
  while(start<duration){
    let end=Math.min(duration,start+window);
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
  return {...result,analysisVersion:6,processedUntil,transcription:{...result.transcription,status:complete?result.transcription.status:'partial'},complete};
}

// The checkpoint is data, not executable code. Reject incompatible or malformed inputs.
export function validatePartial(x){
  if(x?.format!=='hafiz-audio-analysis-v1'||x.complete!==false||x.transcription?.status!=='partial')throw Error('Pilih JSON analisis yang belum selesai.');
  if(typeof x.source!=='string'||!Number.isFinite(x.duration)||x.duration<=0||x.duration>600||
     !Number.isFinite(x.processedUntil)||x.processedUntil<0||x.processedUntil>x.duration+.001)throw Error('Durasi checkpoint tidak valid.');
  const t=x.transcription;
  if(!Array.isArray(t.words)||t.words.length>20000||typeof t.text!=='string'||t.text.length>250000)throw Error('Transkripsi checkpoint tidak valid.');
  let last=0;
  for(const w of t.words){if(typeof w.text!=='string'||w.text.length>1000||!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start<last-.001||w.end<=w.start||w.end>x.processedUntil+.001)throw Error('Timestamp checkpoint tidak valid.');last=w.end;}
  return x;
}
export function resumeSpeech(x){
  validatePartial(x);
  return {text:x.transcription.text,chunks:x.transcription.words.map(w=>({text:w.text,timestamp:[w.start,w.end]}))};
}
export function matchCheckpoint(x,meta){
  validatePartial(x);
  if(x.source!==meta.source||Math.abs(x.duration-meta.duration)>.15)throw Error('Pilih MP3 asli dengan nama dan durasi yang sama.');
  if(x.sourceHash&&x.sourceHash!==meta.sourceHash)throw Error('Isi MP3 berbeda dari checkpoint.');
  return true;
}
// Repeated tokens may be speech or a Whisper hallucination. Flag, never silently delete.
export function repeatWarnings(words){
  const flagged=[];let run=[];
  const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const flush=()=>{if(run.length>=4)flagged.push({text:norm(run[0].text),count:run.length,start:run[0].start,end:run.at(-1).end});run=[];};
  for(const w of words){if(run.length&&norm(w.text)!==norm(run[0].text))flush();if(norm(w.text))run.push(w);else flush();}
  flush();return flagged;
}
