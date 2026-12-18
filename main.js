import { makeFilm, makeOrbit } from './camera.js'
import { soundTrack } from './sound.js'

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const clamp=x=>Math.min(1,Math.max(0,x))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let cinematic=false, frame=0, last=0, playing=false, autoT=0, current=0
let start=0, span=0, second=0, arc=0, target=0, playHead=0, lastShot=-1, manual=false
const reel=$('#filme'),stage=$('.stage'),scenes=$$('.scene'),result=$('#resultado'),compare=$('.comparison')
const menuBtn=$('.menuBtn'), header=$('#header'),transport=$('.transport'),divider=$('#divide')
const render=makeFilm($('#fx'),refresh), rotate=makeOrbit($('#orbit'),refresh)
const music=soundTrack($('.sound'))
const names=['A chegada','Rodas e pneus','Lavagem técnica','Inspeção','Correção de pintura','Vitrificação']
const markers=[0,1.24,2.34,3.43,4.38,5.51]
const boundaries=[.76,1.75,2.99,3.93,4.99]
const chapterButtons=names.map((name,i)=>{
 const el=document.createElement('button')
 el.setAttribute('aria-label','Cena '+(i+1)+' — '+name)
 el.onclick=()=>go(markers[i])
 $('#chapters').append(el);return el
})
function openMenu(open){
 menuBtn.setAttribute('aria-expanded',String(open))
 menuBtn.setAttribute('aria-label',open?'Fechar navegação':'Abrir navegação')
 header.classList.toggle('open',open)
}
menuBtn.onclick=()=>openMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menuBtn.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape' && header.classList.contains('open')){openMenu(false);menuBtn.focus()}})
function stop(){
 if(!playing)return
 playing=false
 transport.setAttribute('aria-label','Reproduzir filme')
 transport.querySelector('use').setAttribute('href','#play')
}
function go(t){
 stop()
 const y=t>6?second+arc*.48:start+span*t/6
 scrollTo({top:y,behavior:'smooth'})
}
function toggleFilm(){
 if(playing){stop();return}
 playing=true;autoT=playHead>5.93?0:playHead
 stage.classList.add('started')
 transport.setAttribute('aria-label','Pausar filme')
 transport.querySelector('use').setAttribute('href','#pause')
 transport.focus({preventScroll:true});refresh()
}
$('.scrollCue').onclick=()=>go(markers[current+1]??7)
$('[data-start]').onclick=toggleFilm
transport.onclick=toggleFilm
for(const event of ['wheel','touchstart','pointerdown'])window.addEventListener(event,e=>{if(!e.target.closest?.('.transport,.sound,[data-start]'))stop()},{passive:true})
window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End',' ','PageDown','PageUp','Escape','Tab'].includes(e.key)&&!e.target.closest('button'))stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.suspend()}else refresh()})
const nav=$$('#menu a')
for(const el of $$('a[href^="#"]:not([data-book])')){
 el.onclick=e=>{
  e.preventDefault();stop()
  if($('#book').open)$('#book').close()
  const id=el.getAttribute('href')
 const top=id==='#processo'&&cinematic?start+span*markers[1]/6:id==='#resultado'&&cinematic?second+arc*.50:Math.max(0,$(id).getBoundingClientRect().top+scrollY-(id==='#processo'?65:0))
  scrollTo({top,behavior:cinematic?'smooth':'instant'})
  if(el.classList.contains('skip'))$('#selector button').focus({preventScroll:true})
 }
}
function setSplit(x){
 divider.value=String(Math.round(x))
 compare.style.setProperty('--div',x+'%')
 const w=$('.split').clientWidth/compare.clientWidth
 const img=$('.compareImages')
 let position=((x-50)*w+50)*.01*compare.clientWidth
 const bounds=img.getBoundingClientRect()
 const f=clamp((position-bounds.left)/bounds.width)
 const photo=$('#before').getBoundingClientRect()
 const edge=clamp((position-photo.left)/photo.width)
 $('#after').style.clipPath='inset(0 0 0 '+(x===0||x===100?x:edge*100)+'%)'
 return x===0||x===100?x/100:f
}
divider.oninput=()=>{manual=true;refresh()}
divider.addEventListener('pointerdown',()=>{manual=true;stop()})
$$('[data-pos]').forEach(b=>b.onclick=()=>{manual=true;divider.value=b.dataset.pos;refresh()})
function resize(){
 cinematic=!reduce.matches&&innerHeight>=330&&innerWidth>=300
 document.documentElement.classList.toggle('cinematic',cinematic)
 start=reel.offsetTop;span=Math.max(1,reel.offsetHeight-stage.offsetHeight)
 second=result.offsetTop;arc=Math.max(1,result.offsetHeight-compare.offsetHeight)
 target=clamp((scrollY-start)/span)*6;playHead=target
 if(!cinematic){
  stop();compare.classList.remove('rendered')
  for(let el of scenes){el.style.cssText='';el.inert=false}
  lastShot=-1
 }
 refresh()
}
function refresh(){if(!frame)frame=requestAnimationFrame(tick)}
let lastSection=-1
function tick(time){
 frame=0
 const dt=Math.min(50,time-(last||time-16));last=time
 if(playing){
   autoT+=dt/1000/(autoT<.22?3.8:autoT<6?6.35:3.5)
   const progress=Math.min(1,Math.max(0,autoT-6))
   window.scrollTo(0,autoT<=6?start+autoT/6*span:start+span+(second+arc*.5-start-span)*progress*progress*(3-2*progress))
   if(autoT>=7)stop()
 }
 const y=scrollY
 if(y>=second||!cinematic)music.suspend()
 const activeIndex=y>=$('#aspectus').offsetTop-innerHeight*.33?4:y>=$('#servicos').offsetTop-innerHeight*.33?3:y>=second-innerHeight*.32?2:y>=(cinematic?start+span*.12:$('#processo').getBoundingClientRect().top+y-innerHeight*.36)?1:0
 if(lastSection!==activeIndex){lastSection=activeIndex;nav.forEach((a,i)=>{a.classList.toggle('current',i===activeIndex);if(i===activeIndex)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
 header.classList.toggle('past',y>innerHeight*.14)
 if(!cinematic){setSplit(+divider.value);return}
 target=clamp((y-start)/span)*6
 const gap=target-playHead
 playHead+=Math.abs(gap)>.74||Math.abs(gap)<.0007?gap:gap*(1-Math.exp(-dt/58))
 const t=playHead
 current=boundaries.filter(v=>v<=t).length
 if(current!==lastShot){
  lastShot=current
  $('#now').textContent='0'+(current+1)
  chapterButtons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))
  if(current>0)stage.classList.add('started')
  else if(!playing)stage.classList.remove('started')
  music.cue(current)
 }
 if(y<=second){
  scenes.forEach((el,i)=>{
   const enter=i?clamp((t-boundaries[i-1]+.015)/.22):1
   const exit=i===5?0:clamp((t-boundaries[i]+.32)/.29)
   const opacity=Math.max(0,enter-exit)
   el.inert=opacity<.6
   el.style.visibility=opacity?'visible':'hidden'
   el.style.opacity=opacity
   el.style.translate='0 '+(40*(1-enter)-32*exit)+'px'
   el.style.clipPath=enter===1?'none':'inset(0 0 '+(100-enter*100)+'% 0)'
  })
  render(t)
 }
 const q=clamp((y-second)/arc)
 if(y>second-innerHeight-120 && y<second+arc+innerHeight){
  const pos=manual?+divider.value:50+30*Math.cos(q*Math.PI)*Math.pow(Math.abs(Math.cos(q*Math.PI)),1.6)
  const split=setSplit(pos)
  rotate(q,split)
 }
 const studio=$('.studio').getBoundingClientRect()
 if(studio.top<innerHeight&&studio.bottom>0){
  const p=(innerHeight-studio.top)/(innerHeight+studio.height)
  $('.studio img').style.transform='scale('+(1.14-p*.12)+') translateY('+((p-.5)*6)+'%)'
 }
 if(playing||Math.abs(target-t)>.0001)refresh()
}
window.addEventListener('scroll',refresh,{passive:true})
window.addEventListener('resize',resize)
reduce.addEventListener('change',resize)
document.fonts.ready.then(resize)
window.addEventListener('pageshow',resize)

const services=[
 ['Pintura opaca','Polimento técnico','O reflexo perdeu a definição? Buscamos recuperar o brilho com a combinação de boina e composto indicada para o verniz.','macro',23,42],
 ['Amassados','Martelinho de ouro','Em pequenas deformações com a pintura intacta, avaliamos a recuperação da chapa sem repintar a peça.','dent',44,55],
 ['Interior','Higienização interna','Limpamos bancos, carpetes e áreas de contato com produtos adequados ao couro, ao tecido e aos plásticos.','seat',55,32],
 ['Rodas','Limpeza de rodas','Removemos resíduos de freio e tratamos a face, o interior das rodas e os pneus conforme o acabamento.','wheel',78,60],
 ['Riscos e marcas','Proteção com PPF','Verificamos a profundidade dos riscos e a correção possível. A película transparente ajuda a proteger as áreas mais expostas do carro.','film',10.5,55],
 ['Proteção','Vitrificação','Preparamos a pintura e aplicamos uma camada cerâmica para facilitar a lavagem e preservar o acabamento.','drops',71,39],
 ['Sujeira externa','Lavagem técnica','Pré-lavagem com espuma, limpeza cuidadosa das frestas e secagem com microfibra para evitar marcas na pintura.','foam',88,46]
]
const chosen=new Set()
let selected=0
const toggles=[], modes=[], pins=[]
const general='Quero uma avaliação geral'
for(const [i,[name,title,copy,img,x,y]] of services.entries()){
 let mode=document.createElement('button'),pin=document.createElement('button')
 mode.className='mode';mode.textContent=name
 pin.className='spot';pin.setAttribute('aria-label',name)
 pin.style.cssText='--x:'+x+'%;--y:'+y+'%'
 mode.onclick=pin.onclick=()=>show(i)
 $('#selector').append(mode);$('.spots').append(pin)
 pins.push(pin);modes.push(mode)
}
function show(i){
 selected=i
 const [name,title,copy,img]=services[i]
 $('.svcCopy span').textContent=name;$('.svcCopy h3').textContent=title;$('.svcCopy p').textContent=copy
 $('.svcNo').textContent='0'+(i+1)+' / 0'+services.length
 const tile={dent:'0 0',seat:'100% 0',film:'0 100%'}[img]
 const photo=$('.svcPhoto')
 photo.style.backgroundImage='url(media/'+(tile?'services':img)+'.webp)'
 photo.style.backgroundPosition=tile||'center';photo.classList.toggle('tile',!!tile)
 if(!reduce.matches)photo.animate([{opacity:.3,transform:'scale(1.12)'},{opacity:1,transform:'scale(1)'}],{duration:620,easing:'cubic-bezier(.17,1,.3,1)'})
 ;[modes,pins].forEach(group=>group.forEach((item,j)=>{
  item.classList.toggle('active',i===j);item.setAttribute('aria-pressed',String(i===j))
 }))
 sync()
}
function sync(){
 const on=chosen.has(selected)
 $('.addIssue').setAttribute('aria-pressed',String(on))
 $('.addIssue b').textContent=on?'✓':'+'
 $('.addIssue span').textContent=on?'Remover da avaliação':'Incluir na avaliação'
 modes.forEach((button,i)=>button.classList.toggle('chosen',chosen.has(i)))
 $('#selection').textContent=chosen.size?Array.from(chosen,i=>services[i][0]).join('  ·  '):'Prefere deixar a escolha com a equipe?'
 toggles.forEach((check,i)=>check.checked=i===services.length?!chosen.size:chosen.has(i))
}
function toggle(i){if(chosen.has(i))chosen.delete(i);else chosen.add(i);sync()}
$('.addIssue').onclick=()=>toggle(selected)
;[...services.map(a=>a[0]),general].forEach((name,i)=>{
 const label=document.createElement('label')
 const input=document.createElement('input');input.type='checkbox'
 input.onchange=()=>{if(name===general){chosen.clear();sync()}else toggle(i)}
 const span=document.createElement('span');span.textContent=name
 label.append(input,span);$('#checks').append(label);toggles.push(input)
})
show(0)

const dlg=$('#book'),form=$('#request'),model=form.elements.modelo,year=form.elements.ano,day=form.elements.data,hour=form.elements.hora
let step=0
const today=new Date()
year.max=today.getFullYear()+1
const stamp=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const tomorrow=new Date(today);tomorrow.setDate(today.getDate()+1)
day.min=stamp(tomorrow)
const future=new Date(today);future.setDate(today.getDate()+90);day.max=stamp(future)
function page(s){
 step=s
 ;[$('#vehicle'),$('#schedule'),$('#summary')].forEach((el,i)=>{el.hidden=s!==i;el.disabled=s!==i})
 $('#count').textContent=['01 / 02','02 / 02','Simulação concluída'][s]
 $('#bookTitle').textContent=['Seu carro.','Sua visita.','Sua avaliação.'][s]
 $('#bookTitle').focus({preventScroll:true});dlg.scrollTop=0
}
$$('[data-book]').forEach(el=>el.onclick=e=>{
 e.preventDefault();stop();openMenu(false);music.suspend();sync();dlg.showModal();page(0)
})
$$('[data-dismiss]').forEach(b=>b.onclick=()=>dlg.close())
dlg.addEventListener('click',e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()})
$$('.back').forEach(btn=>btn.onclick=()=>page(step-1))
day.oninput=()=>day.setCustomValidity(day.value&&new Date(day.value+'T12:00:00').getDay()===0?'Escolha um dia de segunda a sábado.':'')
model.oninput=()=>model.setCustomValidity(model.value.trim()?'':'Informe o modelo do seu carro.')
form.onsubmit=e=>{
 e.preventDefault()
 if(step===0){page(1);return}
 const items=chosen.size?Array.from(chosen,i=>services[i][0]).join(', '):'Avaliação geral'
 $('#summary p').textContent=model.value.trim()+' · '+year.value+'\n\n'+items+'\n\nPreferência de visita\n'+day.value.split('-').reverse().join('/')+' às '+hour.value+'\nQuedas do Iguaçu, PR'
 page(2)
}
$('#save').onclick=()=>{
 const url=URL.createObjectURL(new Blob(['Aspectus — Simulação sem reserva real\n\n'+$('#summary p').textContent],{type:'text/plain;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='Aspectus-avaliacao.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1500)
}
resize()
if(cinematic&&!reduce.matches)for(const el of $$('.intro>*'))el.animate([{opacity:0,transform:'translateY(20px)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(0 -8% -20% -8%)'}],{duration:840,delay:140+90*$$('.intro>*').indexOf(el),fill:'backwards',easing:'cubic-bezier(.2,.7,.12,1)'})
