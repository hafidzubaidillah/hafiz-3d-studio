const round = n => Math.round(n * 10000) / 10000;
const clamp = (x, d) => round(Math.max(0, Math.min(d, x)));
export const MODELS = {fast:'Xenova/whisper-tiny', balanced:'Xenova/whisper-base', accurate:'Xenova/whisper-small'};
export function activity(pcm, duration, rate=16000) {
  const energy=[], step=Math.round(rate*.1);
  for(let i=0;i<pcm.length;i+=step){
    const end=Math.min(i+step,pcm.length); let sum=0, peak=0;
    for(let j=i;j<end;j++){const v=pcm[j];sum+=v*v;peak=Math.max(peak,Math.abs(v));}
    const start=clamp(i/rate,duration), stop=clamp(end/rate,duration);
    if(stop>start)energy.push({start,end:stop,rms:round(Math.sqrt(sum/(end-i))),peak:round(peak)});
  }
  const max=energy.reduce((m,x)=>Math.max(m,x.rms),0);
  const threshold=round(Math.max(.003,max*.06)), segments=[];
  for(const x of energy){const active=x.rms>=threshold,prev=segments.at(-1);
    if(prev&&prev.active===active)prev.end=x.end;else segments.push({start:x.start,end:x.end,active});}
  return {energy,segments,activityThreshold:threshold};
}
export function normalizeWords(chunks, duration) {
  const words=[], untimed=[], warnings={invalid:0,clamped:0,overlapping:0,outOfOrder:0,duplicates:0,nonSpeech:0};
  let lastEnd=0,lastStart=0;
  for(const c of chunks||[]){
    const text=String(c?.text||'').trim();
    if(!text)continue;
    if(/^\s*(\[[^\]]+\]|\([^)]*\)|[♪♫]+)\s*$/u.test(text)){warnings.nonSpeech++;continue;}
    let [a,b]=Array.isArray(c.timestamp)?c.timestamp:[];
    if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||b<=0||a>=duration){
      warnings.invalid++;untimed.push(text);continue;
    }
    if(words.length&&a<lastStart-.001){warnings.outOfOrder++;untimed.push(text);continue;}
    if(a<0||b>duration)warnings.clamped++;
    a=clamp(a,duration);b=clamp(b,duration);
    if(a<lastEnd){ if(text.toLowerCase()===words.at(-1)?.text.toLowerCase()&&b<=lastEnd+.12){warnings.duplicates++;continue;}
      warnings.overlapping++;a=lastEnd;}
    if(b<=a){warnings.invalid++;untimed.push(text);continue;}
    words.push({text,start:a,end:b});lastStart=a;lastEnd=b;
  }
  return {words,untimed,warnings};
}
export function groupWords(words){
  const segments=[];let group=[];
  function flush(){if(!group.length)return;segments.push({start:group[0].start,end:group.at(-1).end,text:group.map(w=>w.text).join(' ')});group=[];}
  for(const w of words){if(group.length&&(w.start-group.at(-1).end>.65||w.end-group[0].start>8||group.length>=18))flush();group.push(w);if(/[.!?]$/.test(w.text))flush();}
  flush();return segments;
}
// Exact token anchors only. Unmatched text has no invented timestamp.
const tokens=s=>String(s||'').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
const key=s=>s.normalize('NFKC').toLowerCase();
export function alignScript(script, words){
  const lines=String(script||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const list=[];
  for(const line of lines){const m=line.match(/^([^:]{1,40}):\s+(.+)$/u);for(const text of tokens(m?m[2]:line))list.push({text,speaker:m?m[1].trim():null,start:null,end:null});}
  const heard=words.flatMap(w=>tokens(w.text).map(text=>({text,start:w.start,end:w.end})));
  const n=list.length,m=heard.length;
  if(!n)return null;
  if(n*m>12000000)return {method:'not_aligned_size_limit',coverage:0,words:list};
  const cols=m+1,dp=new Uint16Array((n+1)*cols), a=list.map(x=>key(x.text)),b=heard.map(x=>key(x.text));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i*cols+j]=a[i]===b[j]?1+dp[(i+1)*cols+j+1]:Math.max(dp[(i+1)*cols+j],dp[i*cols+j+1]);
  let i=0,j=0,count=0;
  while(i<n&&j<m){if(a[i]===b[j]){list[i].start=heard[j].start;list[i].end=heard[j].end;count++;i++;j++;}else if(dp[(i+1)*cols+j]>=dp[i*cols+j+1])i++;else j++;}
  return {method:'exact_token_sequence_match',coverage:round(count/n),matched:count,total:n,words:list};
}
export function assemble({source,duration,sampleRate,channels,analysis,speech,model,script,language,error}){
  const {words,untimed,warnings}=normalizeWords(speech?.chunks,duration);
  return {format:'hafiz-audio-analysis-v1',analysisVersion:4,source,duration:round(duration),sampleRate,channels,windowSeconds:.1,...analysis,
    transcription:{status:speech?(words.length?'complete':'no_timed_words'):'unavailable',language,model,text:String(speech?.text||'').trim(),words,segments:groupWords(words),untimed,warnings,error:error||null},
    script:script||null,scriptAlignment:script?alignScript(script,words):null,
    limitations:'Audio activity includes music and noise. ASR text and word timestamps are estimates, not verified. Script anchors are exact token matches, not forced alignment; missing times are null. Speaker labels are supplied by user, not detected. No phoneme, emotion or speaker identification.'};
}
