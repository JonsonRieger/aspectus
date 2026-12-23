import {sequencia} from './toque.js'
import {soundTrack} from './sound.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const hero=$('#filme'),stage=$('#stage'),canvas=$('#car'),header=$('header'),compare=$('#resultado'),music=soundTrack($('#som')),chapters=$$('.chapter')
const control=$('.hamburg'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
const bound=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=bound(x);return x*x*(3-2*x)}
const starts=[0,8,16,19,27],total=starts[starts.length-1],shots=$$('.shot'),videos=$$('.shot video'),buttons=$$('#chapters button')
const playButtons=$$('[data-play]'),notice=$('#loadStatus')
const lightData=navigator.connection?.saveData
let index=-1,time=0,playing=false,raf=0,wait=0,desired=0,wantsOrbit=false
let split=.5,angle=-135,engine=null,orbital=false,paint=true
const length=()=>hero.offsetHeight-stage.offsetHeight
const scrollTime=()=>bound(scrollY/Math.max(1,length()))*total
// O mesmo relógio de 27 s para mouse, gestos e reprodução.
function sceneAt(t){
 for(let i=shots.length-1;i>0;i--)if(t>=starts[i])return i
 return 0
}
const motion=$('#motion')
let scrollEnabled=!reduce.matches,frames=null,byFrames=false,clockTime=0,stall=0
function useFrames(){
 if(!frames)return
 clearTimeout(stall)
 byFrames=true
 clockTime=performance.now()
 for(const v of videos)v.pause()
 status()
 frames.show(time,index,playing)
 request()
}
function mediaFallback(){
 frames=null
 byFrames=false
 position(time)
 if(playing)playCurrent()
}
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0||innerWidth<=820
if(touch)frames=sequencia(shots,starts,lightData,mediaFallback)
function request(){if(!raf)raf=requestAnimationFrame(tick)}
function openMenu(open){
 header.classList.toggle('open',open)
 control.setAttribute('aria-expanded',String(open))
 control.ariaLabel=open?'Fechar menu':'Abrir menu'
 if(open)stop()
}
control.onclick=()=>openMenu(!header.classList.contains('open'))
for(const a of $$('a[href^="#"]:not([data-book])'))a.addEventListener('click',e=>{
 if(!a.hash)return
 const target=$(a.hash)
 if(!target)return
 e.preventDefault();openMenu(false);stop()
 if(location.hash!==a.hash)history.pushState(null,'',a.hash)
 target.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'})
 if(a.classList.contains('skip')){target.tabIndex=-1;target.focus({preventScroll:true})}
 if(!scrollEnabled&&(a.hash==='#inicio'||a.hash==='#filme'))position(0)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){openMenu(false);control.focus()}})

// Os cortes seguem o relógio do vídeo, em 24 fps.
function load(i){
 const v=videos[i]
 if(!v||v.hasAttribute('src'))return
 v.muted=true;v.playsInline=true
 v.preload='auto'
 v.src=v.dataset.src
}
function status(text=''){
 clearTimeout(wait)
 notice.textContent=''
 if(text)wait=setTimeout(()=>{notice.textContent=text},660)
}
function seek(){
 const v=videos[index]
 if(frames||!v||!v.readyState||playing||v.seeking||v.error)return
 if(Math.abs(v.currentTime-desired)>.018){
  v.currentTime=desired
 }else{
  if(v.readyState>=2&&time>0)v.classList.add('loaded')
  status()
 }
}
function buttonsState(on){
 for(const b of playButtons){
  b.querySelector('use').setAttribute('href',on?'#pause':'#play')
  b.ariaLabel=on?'Pausar o filme':time>26.95?'Rever o filme':time>0?'Continuar o filme':'Reproduzir o filme'
  if(b.querySelector('b'))b.querySelector('b').textContent=on?'Pausar':'Ver filme'
 }
}
function stop(){
 if(!playing)return
 playing=false
 clearTimeout(stall)
 byFrames=false
 videos.forEach(v=>v.pause())
 buttonsState(false)
 status()
 request()
}
function playError(i){
 if(i!==index)return
 if(frames){
  if(playing)useFrames()
  else if(time>0)frames.show(time,index)
  return
 }
 stop()
 status(videos[i].error?'Cena indisponível. Use os capítulos para continuar.':'Toque para continuar a reprodução.')
}
function checkPlayback(i){
 clearTimeout(stall)
 if(frames)stall=setTimeout(()=>{
  if(i===index&&playing&&!byFrames)useFrames()
 },1450)
}
function playCurrent(){
 const i=index,v=videos[i]
 v.muted=true
 checkPlayback(i)
 status('Preparando cena…')
 if(v.error){playError(i);return}
 if(v.readyState&&Math.abs(v.currentTime-desired)>.035)v.currentTime=desired
 v.play().catch(()=>{if(playing&&!byFrames)playError(i)})
}
for(const [i,v] of videos.entries()){
 v.addEventListener('loadedmetadata',()=>{
  if(index===i&&(!frames||playing&&!byFrames)&&Math.abs(v.currentTime-desired)>.018)v.currentTime=desired
 })
 v.addEventListener('loadeddata',()=>{
  if(i===index&&!playing)seek()
 })
 v.addEventListener('seeked',()=>{if(i===index)seek()})
 v.addEventListener('playing',()=>{
  if(i!==index||!playing||byFrames){v.pause();return}
  clearTimeout(stall)
  v.classList.add('loaded')
  if(frames)frames.hide()
  status()
 })
 v.addEventListener('waiting',()=>{if(i===index&&playing&&!byFrames){checkPlayback(i);status('Preparando cena…')}})
 v.addEventListener('error',()=>playError(i))
 v.addEventListener('ended',()=>{
  if(!playing||byFrames||index!==i)return
  if(i===3){stop();position(total,true);music.suspend();return}
  position(starts[i+1],true)
  playCurrent()
 })
}
function visuals(t){
 const x=starts[index],end=starts[index+1]
 const intro=1-smooth((t-.85)/1.1)
 const details=index===0?smooth((t-2.3)/1.3):index===3?smooth((t-21.5)/1.8):smooth((t-x)/.26)
 const alpha=details*(index===3?1:1-smooth((t-end+.47)/.47))
 stage.style.setProperty('--intro',intro)
 stage.style.setProperty('--detail',alpha)
 stage.classList.toggle('ongoing',intro<.5||playing)
 const captions=[intro,0,0,0,0]
 captions[index+1]=alpha
 for(let i=0;i<chapters.length;i++){
  const val=captions[i],node=chapters[i]
  if(node.style.opacity!==String(val)){
   node.style.opacity=val
   node.style.transform=val===1?'none':'translateY('+((1-val)*(i?12:-16))+'px)'
   node.classList.toggle('active',val>.5)
   if(val<=.5&&node.contains(document.activeElement)&&playing)$('.disc').focus({preventScroll:true})
   node.inert=val<=.5
  }
 }
 for(let i=0;i<4;i++)buttons[i].style.setProperty('--p',bound((t-starts[i])/(starts[i+1]-starts[i])))
 if(!index)stage.style.setProperty('--track',(96-46*smooth(t/5.3))+'%')
 if(index===3)shots[3].classList.toggle('showLast',t>23)
 if(!playing)$('.disc').ariaLabel=t>26.95?'Rever o filme':t>0?'Continuar o filme':'Reproduzir o filme'
}
function position(t,writeScroll=false){
 const next=sceneAt(t),changed=next!==index
 time=t
 const duration=starts[next+1]-starts[next]
 desired=Math.max(0,Math.min(t-starts[next],duration-1/24))
 if(changed){
  index=next
  stage.dataset.scene=String(index)
  for(let i=0;i<4;i++){
   if(i!==index)videos[i].pause()
   shots[i].classList.toggle('active',i===index)
   buttons[i].setAttribute('aria-current',i===index?'step':'false')
  }
  music.cue([0,2,3,4][index])
  status()
  if(Math.abs(videos[index].currentTime-desired)>.23)videos[index].classList.remove('loaded')
 }
 if(frames&&(!playing||byFrames)){
  // O toque desenha os quadros reais sem depender de play(), autoplay ou seeked.
  if(t===0&&!playing){frames.hide();videos[0].classList.remove('loaded')}
  else frames.show(t,index,playing)
 }else if(playing||t>0){
  load(index)
  if(!lightData&&(playing||desired>duration*.28))load(index+1)
  if(!lightData&&changed&&index>0&&desired<.8)load(index-1)
 }
 if(!playing&&!frames){
  if(t===0){videos[0].classList.remove('loaded');if(!videos[0].error)status()}
  else if(videos[index].error){if(changed)playError(index)}
  else seek()
 }
 visuals(t)
 if(writeScroll&&scrollEnabled)scrollTo(0,Math.round(t/total*length()))
}
for(const [i,b] of buttons.entries()){
 b.onclick=()=>{
  stop()
  position(starts[i]+(i ? .09 : 0),true)
  request()
 }
}
for(const b of playButtons)b.onclick=()=>{
 if(playing){stop();return}
 const t=time>26.95?0:time
 if(videos[index].error){videos[index].removeAttribute('src');videos[index].load()}
 playing=true
 byFrames=false
 position(t,true)
 buttonsState(true);playCurrent();request()
}
const sections=[$('#aspectus'),$('#servicos'),compare],navLinks=$$('nav a')
let link='',lastPosition=-1
function tick(){
 raf=0
 const end=length()
 if(scrollY!==lastPosition){
  lastPosition=scrollY
  inFilm=scrollY<end
  const now=sections.find(el=>el.getBoundingClientRect().top<innerHeight*.38)?.id||'filme'
  if(link!==now){link=now;for(const a of navLinks)a.classList.toggle('current',a.hash==='#'+now)}
  header.classList.toggle('solid',scrollY>Math.max(50,end+30))
  if(scrollY>end+stage.offsetHeight*.66){stop();music.suspend()}
 }
 if(playing&&byFrames){
  const now=performance.now(),elapsed=Math.min(100,now-clockTime)
  clockTime=now
  position(Math.min(total,time+elapsed/1000),true)
  if(time>=total){stop();music.suspend()}
  else request()
 }else if(playing){
  const v=videos[index]
  if(v.readyState>=2&&!v.seeking&&!v.ended){
   const t=starts[index]+Math.min(v.currentTime,starts[index+1]-starts[index]-.001)
   if(Math.abs(t-time)>.006)position(t,true)
  }
  request()
 }else if(scrollEnabled&&scrollY<end+stage.offsetHeight){
  const t=scrollTime()
  if(Math.abs(time-t)>.001)position(t)
 }
 if(orbital&&engine&&paint){
  engine.draw(1,{split,angle})
  paint=false
 }
}
let lastWidth=innerWidth,inFilm=false
function layout(){
 const turned=touch&&lastWidth!==innerWidth
 lastWidth=innerWidth
 hero.toggleAttribute('data-dirigida',scrollEnabled)
 if(turned&&inFilm&&scrollEnabled&&time>0&&time<total)scrollTo(0,Math.round(time/total*length()))
 motion.hidden=!reduce.matches
 motion.setAttribute('aria-pressed',String(scrollEnabled))
 motion.textContent=scrollEnabled?'Desativar animações':'Animar ao rolar'
 lastPosition=-1;paint=true;request()
}
function setMotion(on){
 stop()
 const visible=scrollY<length()+stage.offsetHeight
 const before=compare.getBoundingClientRect().top
 scrollEnabled=on
 layout()
 if(visible)position(0,true)
 else scrollBy(0,compare.getBoundingClientRect().top-before)
}
motion.onclick=()=>setMotion(!scrollEnabled)
const preference=()=>setMotion(!reduce.matches)
if(reduce.addEventListener)reduce.addEventListener('change',preference)
else reduce.addListener(preference)
addEventListener('resize',layout,{passive:true})
for(const evt of ['scroll','pageshow'])addEventListener(evt,request,{passive:true})
for(const evt of ['wheel','touchmove'])addEventListener(evt,stop,{passive:true})
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape'].includes(e.key))stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.suspend()}else request()})
document.body.classList.add('ready')
layout();position(0);request()
if(!reduce.matches&&!lightData&&scrollY<innerHeight){
 const prepare=()=>{if(scrollEnabled&&scrollY<innerHeight){if(frames)frames.warm();else load(0)}}
 if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1500});else setTimeout(prepare,600)
}

// O comparador só ocupa a GPU quando o visitante abre o modo orbital.
const views=$('.views'),photo=$('#photo'),orbit=$('#orbit'),msg=$('#modelStatus')
function mode(active){
 orbital=active;paint=true
 $('#viewer').classList.toggle('interactive',active)
 photo.setAttribute('aria-pressed',String(!active))
 orbit.setAttribute('aria-pressed',String(active))
 $('.rotator').hidden=!active
 request()
}
function lightMode(){
 msg.textContent='A vista 3D está indisponível neste navegador. A comparação em fotografia continua ativa.'
 mode(false);views.hidden=true
 $('.sectionHead .orbit').hidden=true
}
photo.onclick=()=>{wantsOrbit=false;mode(false);msg.textContent=''}
orbit.onclick=async()=>{
 if(orbital)return
 wantsOrbit=true
 if(!engine){
  orbit.setAttribute('aria-busy','true');orbit.disabled=true
  msg.textContent='Carregando a Ferrari em 3D…'
  try{
   const mod=await import('./cena.js')
   engine=await mod.iniciar(canvas)
   msg.textContent=''
  }catch{lightMode();return}
  finally{orbit.removeAttribute('aria-busy');orbit.disabled=false}
 }
 if(wantsOrbit){
  mode(true)
  const box=$(".inspection")
  if(box.getBoundingClientRect().bottom>innerHeight)box.scrollIntoView({block:"end",behavior:reduce.matches?"instant":"smooth"})
 }
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lightMode()})
canvas.addEventListener('webglcontextrestored',()=>{views.hidden=false;msg.textContent='';$('.sectionHead .orbit').hidden=false})
views.hidden=false
const fraction=$('.choose'),rotation=$('#angle')
function comparePaint(){
 split=Number(fraction.value)*.01
 $('#viewer').style.setProperty('--split',fraction.value+'%')
 fraction.setAttribute('aria-valuetext',fraction.value+'% antes, '+(100-fraction.value)+'% depois')
 angle=Number(rotation.value)-135
 rotation.setAttribute('aria-valuetext',rotation.value+' graus')
 paint=true;request()
}
fraction.oninput=rotation.oninput=comparePaint
for(const b of $$('[data-fraction]'))b.onclick=()=>{fraction.value=b.dataset.fraction;comparePaint()}
for(const b of $$('[data-angle]'))b.onclick=()=>{
 let v=Number(rotation.value)+Number(b.dataset.angle)
 rotation.value=v>180?v-360:v< -180?v+360:v
 comparePaint()
}
$('#reset').onclick=()=>{rotation.value=0;fraction.value=50;comparePaint()}
comparePaint()
const services=[
 ['Pintura opaca','Polimento técnico','O reflexo perdeu a definição? Buscamos recuperar o brilho com a combinação de boina e composto indicada para o verniz.','macro',32,49],
 ['Amassados','Martelinho de ouro','Em pequenas deformações com a pintura intacta, avaliamos a recuperação da chapa sem repintar a peça.','dent',75,58],
 ['Interior','Higienização interna','Limpamos bancos, carpetes e áreas de contato com produtos adequados ao couro, ao tecido e aos plásticos.','seat',56,34],
 ['Rodas','Limpeza de rodas','Removemos resíduos de freio e tratamos a face, o interior das rodas e os pneus conforme o acabamento.','wheel',59,72],
 ['Riscos e marcas','Proteção com PPF','Verificamos a profundidade dos riscos e a correção possível. A película transparente ajuda a proteger as áreas mais expostas do carro.','film',20,67],
 ['Proteção','Vitrificação','Preparamos a pintura e aplicamos uma camada cerâmica para facilitar a lavagem e preservar o acabamento.','drops',85,41],
 ['Sujeira externa','Lavagem técnica','Pré-lavagem com espuma, limpeza cuidadosa das frestas e secagem com microfibra para evitar marcas na pintura.','foam',81,71]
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
 const images={services:'media/services.webp',macro:'media/verniz.webp',foam:'media/espuma.webp',wheel:'media/wheel.webp',drops:'media/drops.webp'}
 photo.style.backgroundImage='url("'+images[tile?'services':img]+'")'
 photo.style.backgroundPosition=tile||'center';photo.classList.toggle('tile',!!tile)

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
dlg.addEventListener('click',e=>{const r=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()})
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
