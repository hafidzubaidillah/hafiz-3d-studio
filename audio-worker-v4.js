import {activity,MODELS} from './audio-core.mjs?v=4';
self.onmessage=async({data})=>{
  const send=(status,extra={})=>self.postMessage({status,...extra});
  let asr;
  try{
    send('progress',{message:'Mengukur aktivitas audio…'});
    const analysis=activity(data.pcm,data.duration);
    send('activity',{analysis});
    if(data.mode==='energy'){send('done',{speech:null,model:null});return;}
    const model=MODELS[data.mode]||MODELS.balanced;
    send('progress',{message:'Memuat '+model+' (unduhan pertama memerlukan internet)…'});
    const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
    env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
    asr=await pipeline('automatic-speech-recognition',model,{quantized:true,progress_callback:p=>{
      if(p.status==='progress')send('progress',{message:'Memuat '+(p.file||'model')+': '+Math.round(p.progress||0)+'%'});
    }});
    send('progress',{message:'Mengenali kata… proses dapat memakan beberapa menit.'});
    const opts={task:'transcribe',chunk_length_s:25,stride_length_s:5,return_timestamps:'word',num_beams:1};
    if(data.language!=='auto')opts.language=data.language==='id'?'indonesian':'english';
    const speech=await asr(data.pcm,opts);
    send('done',{speech,model});
  }catch(e){send('error',{message:String(e?.message||e)});}
  finally{if(asr)await asr.dispose().catch(()=>{});}
};
