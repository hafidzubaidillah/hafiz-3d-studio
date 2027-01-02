import test from 'node:test'
import assert from 'node:assert/strict'
import {subtitleFrame,pagesFor,pageAt} from '../engine/subtitles.mjs'

function canvasMock(){
 const drawn=[]
 const ctx={
  measureText:s=>({width:Array.from(s).length*30}),
  clearRect(){drawn.length=0},beginPath(){},rect(){},fill(){},
  fillText(text,x,y){drawn.push({text,x,y})}
 }
 return {getContext:()=>ctx,drawn}
}

test('plain subtitle stays in bounds and hides actor labels',()=>{
 const canvas=canvasMock(),frame=subtitleFrame(canvas)
 const cue={actor:'hafiz',start:2,end:5,text:'Tunggu aku!'}
 for(const aspect of [9/16,16/9]){
  const box=frame(cue,3,aspect)
  assert.ok(box.dirty&&box.w<1&&box.bottom+box.h<1)
  assert.equal(canvas.drawn.length,1)
  assert.equal(canvas.drawn[0].text,cue.text)
  assert.equal(canvas.drawn[0].x,canvas.width/2)
  assert.equal(frame(cue,4,aspect).dirty,false)
 }
 assert.equal(frame(null,4,1),null)
 assert.equal(frame({...cue,text:'  '},4,1),null)
})

test('paging retains the whole cue, supports seeking and keeps words readable',()=>{
 const ctx=canvasMock().getContext()
 for(const text of ['Pagi ini kita pergi ke sekolah bersama. '.repeat(3).trim(),'A'.repeat(120)]){
  const pages=pagesFor(ctx,text,true)
  assert.ok(pages.length>1)
  for(const rows of pages){
   assert.ok(rows.length<=2)
   for(const row of rows)assert.ok(ctx.measureText(row).width<=956)
  }
  assert.equal(pages.flat().join('').replaceAll(' ',''),text.replaceAll(' ',''))
  const cue={start:2,end:7}
  assert.equal(pageAt(pages,cue,7),pages.at(-1))
  assert.equal(pageAt(pages,cue,2),pages[0])
 }
})
