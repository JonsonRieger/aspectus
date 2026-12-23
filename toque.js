// Cada bloco tem 12 quadros do filme a 24 fps. A faixa leve cobre até
// dois segundos, para continuar desenhando durante um gesto rápido ou uma busca fria.
export function sequencia(shots,starts,saveData,onFailure){
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d',{alpha:false})
 if(!ctx)return null
 canvas.width=640
 canvas.height=360
 canvas.className='toque'
 canvas.hidden=true
 const low=new Map(),full=new Map(),loading=new Set(),errors=new Set()
 let frame=-1,scene=0,strip=0,block=0,direction=1,shown=-1,lastChange=0
 let lightQueue=[],queue=[],timer,disabled=false

 function draw(){
  if(frame<0||disabled)return
  const exact=full.get(block),img=exact||low.get(strip)
  if(!img){
   if(errors.has(strip)&&errors.has('d'+block)){
    disabled=true
    canvas.hidden=true
    onFailure()
   }
   return
  }
  const first=(exact?block:strip)*12
  const cell=Math.floor((frame-first)/(exact?1:4))
  const target=first+cell*(exact?1:4)
  if(target===shown&&(!exact||canvas.dataset.quality==='full'))return
  const w=img.naturalWidth/4,h=img.naturalHeight/3
  ctx.drawImage(img,(cell%4)*w,Math.floor(cell/4)*h,w,h,0,0,canvas.width,canvas.height)
  if(canvas.parentNode!==shots[scene])shots[scene].append(canvas)
  canvas.dataset.frame=String(target)
  canvas.dataset.quality=exact?'full':'quick'
  canvas.hidden=false
  shown=target
 }

 function fetchNext(list,quick){
  const cache=quick?low:full
  for(const n of list){
   const key=quick?n:'d'+n
   if(cache.has(n)||errors.has(key)||loading.has(key))continue
   if(loading.size>=3||(!quick&&loading.size>=2))return
   const img=new Image()
   loading.add(key)
   img.decoding='async'
   img.fetchPriority=quick&&n===strip?'high':n===block?'auto':'low'
   img.onload=()=>{
    loading.delete(key)
    if(disabled)return
    if((quick?lightQueue:queue).includes(n)){
     cache.set(n,img)
     // Limite a janela decodificada. O HTTP cache atende o retorno mais distante.
     if(cache.size>3){
      const pivot=quick?strip:block
      const far=[...cache.keys()].sort((a,b)=>Math.abs(b-pivot)-Math.abs(a-pivot))[0]
      cache.delete(far)
     }
     draw()
    }
    pump()
   }
   img.onerror=()=>{loading.delete(key);errors.add(key);draw();pump()}
   img.src='media/toque/'+(quick?'rapido-':'')+n+'.webp'
  }
 }
 function pump(){
  if(disabled)return
  fetchNext(lightQueue.slice(0,1),true)
  fetchNext(queue.slice(0,1),false)
  fetchNext(lightQueue.slice(1),true)
  fetchNext(queue.slice(1),false)
 }
 const boundaries=starts.map(t=>t*2)
 const strips=[]
 for(let i=0;i<shots.length;i++)for(let b=boundaries[i];b<boundaries[i+1];b+=4)strips.push(b)
 function refine(){
  queue=[block]
  if(!saveData&&block+direction>=0&&block+direction<boundaries[shots.length])queue.push(block+direction)
  pump()
 }
 function show(t,i,playback=false){
  const f=Math.min(boundaries[i+1]*12-1,Math.floor(t*24+1e-6))
  if(frame===f)return
  const now=performance.now()
  const fast=!playback&&frame>=0&&Math.abs(f-frame)>Math.max(1,(now-lastChange)*.06)
  direction=frame>f?-1:1
  lastChange=now
  frame=f
  scene=i
  block=Math.floor(f/12)
  const start=boundaries[i]
  strip=start+4*Math.floor((block-start)/4)
  const adjacent=strips[strips.indexOf(strip)+direction]
  lightQueue=[strip]
  if(!saveData&&adjacent!==undefined)lightQueue.push(adjacent)
  clearTimeout(timer)
  draw()
  if(fast||(!playback&&saveData)){
   queue=[]
   pump()
   timer=setTimeout(refine,90)
  }else refine()
 }
 function hide(){
  clearTimeout(timer)
  frame=shown=-1
  lightQueue=[];queue=[]
  canvas.hidden=true
 }
 function warm(){
  if(frame<0&&!disabled&&!saveData){lightQueue=[0];pump()}
 }
 return {show,hide,warm}
}
