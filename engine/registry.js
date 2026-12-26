// Character definitions are immutable and versioned independently of story data.
export const registry = Object.freeze([
 ['HAFIZ_001','Hafiz','hero','192d50','39e1de','1c2330','e3a475',1,'sweep'],
 ['MAMA_002','Mama','scarf','f1dbb6','79ab98','6d9989','e6ab82',1.04,'hijab'],
 ['PAPA_003','Papa','square','935e40','ffcb74','34282c','c68862',1.12,'crop'],
 ['HANA_004','Hana','bows','ef879e','ffcf48','442d31','edb58a',.79,'twins'],
 ['ATQO_005','Atqo','bomber','536541','ddd8b8','272129','d99971',1.07,'part'],
 ['RAKA_006','Raka','round','de692c','ffe1a3','623928','b87850',.97,'curl'],
 ['NAUFAL_007','Naufal','phones','167c80','9ce5da','222b33','ce926c',1.01,'crop'],
 ['BU_RATNA_008','Bu Ratna','brooch','803956','f3b65b','a85273','ce9268',1.05,'hijab'],
 ['PAK_BAYU_009','Pak Bayu','guard','42546c','efae51','30262a','b57855',1.1,'cap'],
 ['BU_SARI_010','Bu Sari','apron','f7cf75','bd5841','5d3933','dc9b73',1.02,'bun'],
 ['NISA_011','Nisa','star','9975be','ffe37f','322635','e8af86',.96,'bob'],
 ['BIMO_012','Bimo','sport','ae3541','fff0ce','39222b','bd7b57',.94,'spike']
].map(([id,name,detail,shirt,accent,hair,skin,height,cut])=>Object.freeze({id,name,detail,shirt:'#'+shirt,accent:'#'+accent,hair:'#'+hair,skin:'#'+skin,height,cut})));
export function identity(id){
 const v=registry.find(c=>c.id===id);
 if(!v)throw Error('Unknown identity '+id);
 return v;
}
export function checkRoster(p){
 if(p.universe===undefined){
   if(p.cast?.some(c=>c.identity!==undefined))throw Error('Use universe: hafiz-v1 for registered characters');
   return p;
 }
 if(p.universe!=='hafiz-v1'||p.motionRig!=='articulated')throw Error('Use hafiz-v1 with articulated rig');
 wardrobe(p.wardrobe);
 if(p.wardrobe&&p.outfit!==undefined)throw Error('Choose wardrobe or outfit');
 const used=new Set();
 for(const c of [{identity:'HAFIZ_001',outfit:p.outfit},...(p.cast??[])]){
   wardrobe(c.wardrobe);
   if(c.wardrobe&&c.outfit!==undefined)throw Error('Choose wardrobe or outfit');
   if(c.npc!==undefined){
    if(!fields(c,['id','npc','wardrobe','outfit'])||typeof c.id!=='string')throw Error('NPC requires independent id');
    castProfile(c);
    if(c.outfit!==undefined&&!['default','school','sleep','sport'].includes(c.outfit))throw Error('Unknown outfit');
    continue;
   }
   identity(c.identity);
   if(used.has(c.identity))throw Error('Duplicate identity '+c.identity);
   used.add(c.identity);
   if(Object.keys(c).some(k=>!['identity','outfit','id','wardrobe'].includes(k)))throw Error('Character identity is locked. Use outfit.');
   if(c.outfit!==undefined&&!['default','school','sleep','sport'].includes(c.outfit))throw Error('Unknown outfit');
 }
 return p;
}

const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const fields=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
function wardrobe(w){
 if(w===undefined)return;
 if(!fields(w,['style','top','trim','pants','shoes'])||!['shirt','blazer','apron','hoodie'].includes(w.style)||
    Object.entries(w).some(([k,v])=>k!=='style'&&!color(v)))throw Error('Invalid wardrobe');
}
export function castProfile(c){
 if(c.npc===undefined)return identity(c.identity);
 const n=c.npc;
 if(!fields(n,['cut','skin','scarf','height','glasses'])||!['crop','part','curl','spike','bob','bun','hijab'].includes(n.cut)||
  (n.skin!==undefined&&!color(n.skin))||(n.scarf!==undefined&&(n.cut!=='hijab'||!color(n.scarf)))||
  (n.height!==undefined&&(!Number.isFinite(n.height)||n.height<.8||n.height>1.15))||
  (n.glasses!==undefined&&typeof n.glasses!=='boolean'))throw Error('Invalid NPC profile');
 const seed=Array.from(c.id).reduce((s,ch)=>(s*31+ch.charCodeAt(0))%997,0);
 return Object.freeze({id:'NPC_'+c.id+'_'+String(seed).padStart(3,'0'),name:c.id,detail:n.glasses?'round':'guest',
  cut:n.cut,skin:n.skin??'#df9d6a',hair:n.scarf??'#467b82',height:n.height??1,shirt:c.wardrobe?.top??'#386584',accent:c.wardrobe?.trim??'#ffcd80'});
}
