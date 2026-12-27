// Keep authored cue times unchanged. Only extend the shorter stream at the end.
export function outputDuration(duration,audio){
 return Math.max(duration,audio?.duration??0);
}
export function pictureTime(t,duration,fps=30){
 return t<duration?t:Math.max(0,Math.ceil(duration*fps)-1)/fps;
}
export function planarBlock(audio,offset,length){
 const samples=new Float32Array(length*audio.numberOfChannels);
 if(offset<audio.length){
  for(let channel=0;channel<audio.numberOfChannels;channel++)
   samples.set(audio.getChannelData(channel).subarray(offset,offset+length),channel*length);
 }
 return samples;
}

// Ignore late decode results when another choice or project has replaced them.
export function audioSelection(update){
 let generation=0;
 function reset(){
  generation++;
  update(null,'','narration',false);
 }
 async function select(file,decode){
  const ticket=++generation;
  update(null,'','narration',!!file);
  if(!file)return;
  try{
   const data=await decode(file);
   if(ticket===generation)update(data,file.name,'narration',false);
  }catch(error){
   if(ticket!==generation)return;
   reset();
   throw error;
  }
 }
 return {reset,select};
}
