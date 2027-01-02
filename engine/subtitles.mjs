// Reference canvas shared by WebGL playback, export and the wardrobe preview.
export const width=1024,height=192
const limit=956
const font=portrait=>(portrait?'600 57px':'600 43px')+' Arial, sans-serif'

export function pagesFor(ctx,text,portrait){
 ctx.font=font(portrait)
 const fits=s=>ctx.measureText(s).width<=limit
 const lines=[]
 let line=''
 for(const word of text.trim().split(/\s+/u)){
  const joined=line?line+' '+word:word
  if(fits(joined)){line=joined;continue}
  if(line)lines.push(line)
  line=''
  if(fits(word)){line=word;continue}
  // Split URLs or unspaced text without squeezing the glyphs.
  const units=typeof Intl.Segmenter==='function'?
   Array.from(new Intl.Segmenter().segment(word),v=>v.segment):Array.from(word)
  for(const unit of units){
   if(line&&!fits(line+unit)){lines.push(line);line=''}
   line+=unit
  }
 }
 if(line)lines.push(line)
 const pages=[]
 for(let i=0;i<lines.length;i+=2)pages.push(lines.slice(i,i+2))
 return pages
}

export function pageAt(pages,cue,time){
 const length=rows=>rows.join(' ').length
 const total=pages.reduce((n,rows)=>n+length(rows),0)
 let offset=total*(time-cue.start)/(cue.end-cue.start)
 for(const rows of pages){
  offset-=length(rows)
  if(offset<0)return rows
 }
 return pages.at(-1)
}

export function paint(ctx,rows,portrait){
 ctx.clearRect(0,0,width,height)
 ctx.font=font(portrait)
 const step=portrait?69:54
 const w=Math.min(width,Math.ceil(Math.max(...rows.map(s=>ctx.measureText(s).width)))+52)
 const h=step*rows.length+20
 ctx.fillStyle='rgba(0,0,0,0.72)'
 ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect((width-w)/2,height-h,w,h,12)
 else ctx.rect((width-w)/2,height-h,w,h)
 ctx.fill()
 ctx.fillStyle='#fff'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 rows.forEach((s,i)=>ctx.fillText(s,width/2,height-h+10+step*(i+.5),limit))
}

export function subtitleFrame(canvas){
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 let previous,vertical,pages,last
 return (cue,time,aspect)=>{
  if(!cue||typeof cue.text!=='string'||!cue.text.trim())return null
  const portrait=aspect<1
  if(previous!==cue.text||vertical!==portrait){
   previous=cue.text;vertical=portrait;pages=pagesFor(ctx,previous,portrait)
  }
  const rows=pageAt(pages,cue,time)
  const dirty=rows!==last
  if(dirty){paint(ctx,rows,portrait);last=rows}
  const w=portrait?.78:.66
  return {dirty,w,h:w*aspect*height/width,bottom:portrait?.21:.075}
 }
}
