// Motion tests measure the rig only. Give Node the small browser surface the
// character builder needs to create its painted face; no pixels are checked.
const paint=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):key==='getImageData'?()=>({}):()=>{},set:()=>true});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:()=>paint})};
globalThis.location??={search:''};
