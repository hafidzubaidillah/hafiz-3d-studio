import {assemble,MODELS} from './audio-core.mjs?v=4';
const $=id=>document.getElementById(id);
let url,result,current=null;
const status=s=>$('status').textContent=s;
function invalidate(){result=null;$('save').disabled=true;$('out').value='';$('summary').textContent='';$('transcript').value='';}
function busy(on){for(const id of ['run','file','mode','language','script'])$(id).disabled=on;$('cancel').disabled=!on;}
function finish(task){if(task.worker)task.worker.terminate();if(current===task){current=null;busy(false);}}
$('file').onchange=()=>{invalidate();if(url)URL.revokeObjectURL(url);const f=$('file').files[0];if(f){url=URL.createObjectURL(f);$('player').src=url;}else $('player').removeAttribute('src');};
for(const id of ['script','mode','language'])$(id).onchange=invalidate;
$('cancel').onclick=()=>{if(!current)return;const task=current;task.cancelled=true;finish(task);status('Analisis dibatalkan.');};
function renderResult(task,speech,model,error){
  if(current!==task||task.cancelled)return;
  result=assemble({...task.meta,analysis:task.analysis,speech,model,script:task.script,language:task.language,error});
  $('transcript').value=result.transcription.text;
  $('summary').textContent=result.duration+' detik · '+result.transcription.words.length+' kata bertimestamp'+(result.scriptAlignment?' · '+Math.round(result.scriptAlignment.coverage*100)+'% kata naskah cocok':'');
  $('out').value=JSON.stringify(result);
  $('save').disabled=false;
  status(error?'Transkripsi gagal: '+error+'. JSON aktivitas audio tetap tersedia. Coba mode ringan.':speech?'Selesai. Periksa teks sebelum dikirim ke Claude.':'Selesai. Mode aktivitas tidak mengenali kata.');
  finish(task);
}
$('transcript').oninput=()=>{if(!result)return;result.transcription.reviewedText=$('transcript').value;result.transcription.reviewedTextTiming='untimed_user_edit';$('out').value=JSON.stringify(result);};
$('run').onclick=async()=>{
  const f=$('file').files[0];if(!f){status('Pilih audio terlebih dahulu.');return;}
  invalidate();busy(true);
  const task={script:$('script').value.trim(),mode:$('mode').value,language:$('language').value,cancelled:false};current=task;
  let ctx;
  try{
    if(f.size>50*1024*1024)throw Error('Maksimum 50 MiB');
    status('Membaca audio…');ctx=new AudioContext();
    const b=await ctx.decodeAudioData(await f.arrayBuffer());
    if(current!==task)return;
    if(b.duration>600)throw Error('Maksimum 600 detik');
    if(!b.duration)throw Error('Audio kosong');
    task.meta={source:f.name,duration:b.duration,sampleRate:b.sampleRate,channels:b.numberOfChannels};
    status('Menyiapkan audio mono 16 kHz…');
    const offline=new OfflineAudioContext(1,Math.ceil(b.duration*16000),16000);
    const source=offline.createBufferSource();source.buffer=b;source.connect(offline.destination);source.start();
    const pcm=(await offline.startRendering()).getChannelData(0);
    if(current!==task)return;
    const worker=task.worker=new Worker('audio-worker-v4.js?v=4',{type:'module'});
    const failed=message=>{if(current!==task)return;if(task.analysis)renderResult(task,null,MODELS[task.mode]||null,message);else{status(message);finish(task);}};
    worker.onmessage=({data})=>{
      if(current!==task)return;
      if(data.status==='progress')status(data.message);
      else if(data.status==='activity')task.analysis=data.analysis;
      else if(data.status==='done')renderResult(task,data.speech,data.model,null);
      else if(data.status==='error')failed(data.message);
    };
    worker.onerror=()=>failed('Worker gagal dijalankan.');
    worker.onmessageerror=()=>failed('Data worker tidak dapat dibaca.');
    worker.postMessage({pcm,duration:b.duration,mode:task.mode,language:task.language},[pcm.buffer]);
  }catch(e){if(current===task){status(e.message);finish(task);}}
  finally{if(ctx)await ctx.close().catch(()=>{});}
};
$('save').onclick=()=>{if(!result)return;const u=URL.createObjectURL(new Blob([JSON.stringify(result)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='audio-analysis.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
