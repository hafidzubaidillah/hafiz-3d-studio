import {activity,MODELS} from './audio-core.mjs?v=4';
self.onmessage=async({data})=>{
  const send=(status,extra={})=>self.postMessage({status,...extra});
  let asr;
  try{
    if(data.mode==='energy'){
      send('activity',{analysis:activity(data.pcm,data.duration)});
      send('done',{speech:null,model:null});return;
    }
    const model=MODELS[data.mode]||MODELS.fast;
    send('progress',{message:'Memuat '+model+'…'});
    const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
    env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
    asr=await pipeline('automatic-speech-recognition',model,{quantized:true,progress_callback:p=>{
      if(p.status==='progress')send('progress',{message:'Memuat '+(p.file||'model')+': '+Math.round(p.progress||0)+'%'});
    }});
    send('progress',{message:'Mengenali kata…'});
    const opts={task:'transcribe',chunk_length_s:25,stride_length_s:5,return_timestamps:'word',num_beams:1};
    if(data.language!=='auto')opts.language=data.language==='id'?'indonesian':'english';
    const speech=await asr(data.pcm,opts);
    // The page terminates this one-shot worker immediately after receiving the result.
    send('done',{speech,model});
  }catch(e){send('error',{message:String(e?.message||e)});}
};
