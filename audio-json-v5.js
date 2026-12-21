import {assemble,MODELS} from './audio-core.mjs?v=4';
import {devicePolicy,planChunks,mergeChunk,recoveryState} from './audio-resilience.mjs?v=5';
const $=id=>document.getElementById(id);
const policy=devicePolicy({mobile:navigator.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),memory:navigator.deviceMemory||0});
const key='hafiz-audio-recovery-v5';
let url,result,current=null,storageOK=true;
const status=s=>$('status').textContent=s;
function checkpoint(){
  if(!result)return;
  try{localStorage.setItem(key,JSON.stringify(result));storageOK=true;}catch{storageOK=false;}
  $('storageStatus').textContent=storageOK?'Salinan pemulihan disimpan di browser ini.':'Penyimpanan lokal tidak tersedia. Unduh hasil sekarang.';
}
function recover(){
  try{const raw=localStorage.getItem(key);if(!raw)return;const parsed=JSON.parse(raw);
    if(parsed?.format!=='hafiz-audio-analysis-v1')return;
    result=parsed;showResult();$('storageStatus').textContent='Salinan hasil sebelumnya tersimpan di browser ini.';status(parsed.complete?'Hasil terakhir dipulihkan.':'Hasil sementara dipulihkan setelah analisis terhenti. Belum lengkap; pilih ulang audio untuk mengulang.');
  }catch{}
}
function showResult(){
  if(!result)return;
  $('transcript').value=result.transcription.reviewedText??result.transcription.text;
  $('summary').textContent=result.source+' · '+result.duration+' detik · '+result.transcription.words.length+' kata bertimestamp'+(result.complete?'':' · sementara hingga '+Math.round(result.processedUntil||0)+' detik')+(result.scriptAlignment?' · '+Math.round(result.scriptAlignment.coverage*100)+'% kata naskah cocok':'');
  $('save').disabled=false;
  // Avoid rendering a large JSON textarea while the ASR worker uses memory.
  $('out').value='';$('preview').disabled=false;
}
function busy(on){for(const id of ['run','file','mode','language','script','clear'])$(id).disabled=on;$('cancel').disabled=!on;$('transcript').readOnly=on;}
function finish(task){if(task.worker)task.worker.terminate();task.worker=null;task.pcm=null;if(current===task){current=null;busy(false);}}
function runWorker(task,pcm,mode,duration,progress){
  return new Promise((resolve,reject)=>{
    const worker=task.worker=new Worker('audio-worker-v5.js?v=5',{type:'module'});
    const close=()=>{worker.terminate();if(task.worker===worker)task.worker=null;task.reject=null;};
    task.reject=()=>{close();reject(Error('Dibatalkan'));};
    worker.onmessage=({data})=>{
      if(current!==task)return;
      if(data.status==='progress')status(progress+data.message);
      else if(data.status==='activity')task.analysis=data.analysis;
      else if(data.status==='done'){close();resolve(data);}
      else if(data.status==='error'){close();reject(Error(data.message));}
    };
    worker.onerror=()=>{close();reject(Error('Worker gagal dijalankan.'));};
    worker.onmessageerror=()=>{close();reject(Error('Hasil worker tidak dapat dibaca.'));};
    worker.postMessage({pcm,duration,mode,language:task.language},[pcm.buffer]);
  });
}
function build(task,complete,error=null){
  if(!task.analysis)return;
  // Skip potentially expensive transcript-to-script alignment while ASR is running.
  const next=assemble({...task.meta,analysis:task.analysis,speech:task.speech,model:task.model,script:complete?task.script:null,language:task.language,error});
  next.script=task.script||null;
  result=recoveryState(next,task.processed||0,complete);
  showResult();checkpoint();
}
$('file').onchange=()=>{if(url)URL.revokeObjectURL(url);const f=$('file').files[0];if(f){url=URL.createObjectURL(f);$('player').src=url;status('Audio dipilih. Hasil terakhir tetap tersedia sampai analisis baru dimulai.');}else $('player').removeAttribute('src');};
$('cancel').onclick=()=>{if(!current)return;const task=current;task.cancelled=true;task.reject?.();finish(task);status('Analisis dibatalkan. Hasil terakhir yang tersimpan masih dapat diunduh.');};
$('clear').onclick=()=>{try{localStorage.removeItem(key);}catch{}result=null;$('save').disabled=true;$('preview').disabled=true;$('out').value='';$('transcript').value='';$('summary').textContent='';$('storageStatus').textContent='';status('Hasil lokal dihapus.');};
$('preview').onclick=()=>{if(result)$('out').value=JSON.stringify(result);};
$('transcript').oninput=()=>{if(!result||current)return;result.transcription.reviewedText=$('transcript').value;result.transcription.reviewedTextTiming='untimed_user_edit';$('out').value='';checkpoint();};
async function decode(f,maxDuration){
  let ctx;
  try{
    ctx=new AudioContext();const b=await ctx.decodeAudioData(await f.arrayBuffer());
    if(b.duration>maxDuration)throw Error('Batas perangkat ini '+maxDuration+' detik. Potong audio atau gunakan laptop.');
    if(!b.duration)throw Error('Audio kosong');
    const meta={source:f.name,duration:b.duration,sampleRate:b.sampleRate,channels:b.numberOfChannels};
    const offline=new OfflineAudioContext(1,Math.ceil(b.duration*16000),16000);
    const src=offline.createBufferSource();src.buffer=b;src.connect(offline.destination);src.start();
    const pcm=(await offline.startRendering()).getChannelData(0);
    return {meta,pcm};
  }finally{if(ctx)await ctx.close().catch(()=>{});}
}
$('run').onclick=async()=>{
  const f=$('file').files[0];if(!f){status('Pilih audio terlebih dahulu.');return;}
  const mode=policy.allowedModes.includes($('mode').value)?$('mode').value:policy.defaultMode;
  const task={script:$('script').value.trim(),mode,language:$('language').value,cancelled:false,speech:null,processed:0,model:MODELS[mode]||null};current=task;busy(true);
  try{
    if(f.size>50*1024*1024)throw Error('Maksimum 50 MiB');
    if(Number.isFinite($('player').duration)&&$('player').duration>policy.maxDuration)throw Error('Batas perangkat ini '+policy.maxDuration+' detik. Potong audio atau gunakan laptop.');
    $('player').pause();status('Membaca audio…');
    const decoded=await decode(f,policy.maxDuration);
    if(current!==task)return;
    task.meta=decoded.meta;task.pcm=decoded.pcm;
    await runWorker(task,task.pcm.slice(),'energy',task.meta.duration,'');
    if(current!==task)return;
    build(task,mode==='energy'); // recovery checkpoint before loading the model
    if(mode==='energy'){status('Selesai. JSON aktivitas audio tersedia.');return;}
    if(policy.constrained||mode==='fast'){
      const parts=planChunks(task.meta.duration,task.analysis.energy);
      for(let i=0;i<parts.length;i++){
        const part=parts[i],pcm=task.pcm.slice(Math.floor(part.readStart*16000),Math.ceil(part.readEnd*16000));
        // Snap the offset to the sample actually selected.
        part.readStart=Math.floor(part.readStart*16000)/16000;
        const {speech}=await runWorker(task,pcm,mode,part.readEnd-part.readStart,'Bagian '+(i+1)+'/'+parts.length+' · ');
        if(current!==task)return;
        task.speech=mergeChunk(task.speech,speech,part);task.processed=part.end;
        build(task,false);await new Promise(r=>setTimeout(r,150));
      }
    }else{
      const {speech}=await runWorker(task,task.pcm,mode,task.meta.duration,'');task.speech=speech;task.processed=task.meta.duration;
    }
    if(current!==task)return;
    task.pcm=null;build(task,true);status('Selesai. Periksa teks dan unduh JSON.');
  }catch(e){if(current===task){if(task.analysis){build(task,false,e.message);status('Analisis berhenti: '+e.message+'. Hasil sementara dapat diunduh.');}else status(e.message);}}
  finally{if(current===task)finish(task);}
};
$('save').onclick=()=>{if(!result)return;const u=URL.createObjectURL(new Blob([JSON.stringify(result)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=result.complete?'audio-analysis.json':'audio-analysis-partial.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
for(const opt of $('mode').options)if(!policy.allowedModes.includes(opt.value))opt.disabled=true;
$('mode').value=policy.defaultMode;
$('device').textContent=policy.constrained?'Mode HP hemat memori aktif. Whisper Tiny dibagi menjadi potongan pendek; Base/Small dinonaktifkan untuk mengurangi risiko crash. Maksimum 3 menit per audio.':'Mode desktop. Pilihan ringan juga menggunakan potongan pendek.';
recover();
