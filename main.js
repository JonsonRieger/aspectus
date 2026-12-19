import {soundTrack} from './sound.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const hero=$('#filme'),stage=$('#stage'),canvas=$('#car'),header=$('header'),compare=$('#resultado'),music=soundTrack($('#som')),chapters=$$('.chapter')
const control=$('.hamburg'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
const bound=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=bound(x);return x*x*(3-2*x)}
const points=[0,.229,.446,.715,1],threshold=[0,.153,.353,.593,.842,1.12]
const names=['A chegada','As rodas','A lavagem','A inspeção','O resultado']
let engine,qaMode=false,playing=false,progress=0,preview=false,clickTime=null,cue=-1,raf=0,initialized=false
let split=.5,angle=-135
const buttons=names.map((name,i)=>{
 const button=document.createElement('button')
 button.ariaLabel='Cena '+(i+1)+' · '+name
 button.addEventListener('click',()=>{stop();jump(points[i])})
 $('#chapters').append(button)
 return button
})
function openMenu(open){
 header.classList.toggle('open',open)
 control.setAttribute('aria-expanded',String(open))
 control.ariaLabel=open?'Fechar menu':'Abrir menu'
 if(open)stop()
}
control.onclick=()=>openMenu(!header.classList.contains('open'))
function active(anchor){
 for(const link of $$('nav a'))link.classList.toggle('current',link.hash===anchor)
}
for(const a of $$('a[href^="#"]:not([data-book])'))a.addEventListener('click',e=>{
 if(!a.hash)return
 const target=$(a.hash)
 if(!target)return
 e.preventDefault();openMenu(false);stop()
 if(location.hash!==a.hash)history.pushState(null,'',a.hash)
 target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})
 if(a.classList.contains('skip')){target.tabIndex=-1;target.focus({preventScroll:true})}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){openMenu(false);control.focus()}})
const length=()=>hero.offsetHeight-stage.offsetHeight
function jump(p){scrollTo({top:Math.round(bound(p)*length()),behavior:'instant'});request()}
function stop(){
 if(!playing)return
 playing=false;clickTime=null;setButtons(false)
}
function setButtons(on){
 for(const b of $$('[data-play]')){
  b.querySelector('use').setAttribute('href',on?'#pause':'#play')
  b.ariaLabel=on?'Pausar o filme':'Reproduzir o filme'
  if(b.querySelector('b'))b.querySelector('b').textContent=on?'Pausar':'Ver filme'
 }
}
for(const b of $$('[data-play]'))b.onclick=()=>{
 if(playing){stop();return}
 if(progress>.997)progress=0
 setButtons(true);playing=true;clickTime=null;request()
}
function title(p){
 const i=threshold.findLastIndex(n=>n<=p)
 if(cue!==i){
  cue=i;music.cue(i)
  $('#now').textContent='0'+(i+1)
  stage.classList.toggle('ongoing',i!==0)
  for(let k=0;k<chapters.length;k++){
   chapters[k].classList.toggle('active',k===i)
   chapters[k].inert=k!==i
   buttons[k].setAttribute('aria-current',k===i?'step':'false')
   buttons[k].style.setProperty('--p',k<=i?'1':'0')
  }
 }
 let right=0
 for(let j=0;j<chapters.length;j++){
  const node=chapters[j],s=threshold[j],e=threshold[j+1]
  const enter=j===0?1:smooth((p-s)/.041),exit=smooth((p-e+.04)/.04)
  const alpha=enter-exit
  node.style.opacity=alpha
  node.style.transform=alpha===1?'none':'translateY('+((1-enter)*24-exit*18)+'px)'
  if(j===1||j===3)right+=alpha
 }
 stage.style.setProperty('--right',right)
 stage.style.setProperty('--soap',smooth((p-.286)/.08)-smooth((p-.526)/.073))
}
function render(p,qa=false){
 progress=bound(p)
 title(progress)
 return engine.draw(progress,{qa})
}
function tick(now){
 raf=0
 const position=scrollY
 const end=length()
 const section=['#aspectus','#servicos','#resultado'].find(k=>$(k).getBoundingClientRect().top<innerHeight*.38)
 active(section||'#filme')
 header.classList.toggle('solid',position>Math.max(60,end+30))
 if(!engine||qaMode||reduce.matches||!initialized)return
 if(playing){
  const dt=clickTime===null?0:Math.min(now-clickTime,85);clickTime=now
  progress=bound(progress+dt/23800)
  scrollTo({top:Math.round(progress*end),behavior:'instant'})
  if(progress>=1)stop()
  else request()
 }
 const comp=$('#viewer')
 const next=comp&&position>end+stage.offsetHeight*.36
 if(Boolean(next)!==preview){
  preview=!!next
  const box=$('#screen')
  if(preview){
   // Preserve exatamente o quadro final enquanto a mesma GPU assume o comparador.
   render(1)
   const still=document.createElement('canvas')
   still.id='closing';still.setAttribute('aria-hidden','true')
   still.width=canvas.width;still.height=canvas.height
   still.getContext('2d')?.drawImage(canvas,0,0);box.append(still)
  }else $('#closing')?.remove()
  box.classList.toggle('vacant',preview)
  ;(preview?comp:$('#screen')).append(canvas)
 }
 if(preview){
  const rect=comp.getBoundingClientRect()
  if(rect.bottom>0&&rect.top<innerHeight)engine.draw(1,{split,angle})
 }else render(playing?progress:Math.round(bound(position/Math.max(end,1))*100000)/100000)
}
function request(){if(!raf&&!qaMode)raf=requestAnimationFrame(tick)}
function degrade(){
 $('#closing')?.remove()
 if(preview){preview=false;$('#screen').classList.remove('vacant');$('#screen').append(canvas)}
 initialized=false;stop();document.body.classList.remove('ready')
 hero.removeAttribute('data-dirigida')
 title(0);openMenu(false)
}
function ready(){
 if(reduce.matches||!engine)return
 initialized=true;hero.setAttribute('data-dirigida','');document.body.classList.add('ready')
 tick(performance.now())
 if(new URLSearchParams(location.search).has('qa'))window.__LANDIA__={filme:{
  seek(p){stop();qaMode=true;preview=false;$('#closing')?.remove();$('#screen').classList.remove('vacant');if(canvas.parentNode!==$('#screen'))$('#screen').append(canvas);return render(p,true)},
  resume(){qaMode=false;request()}
 }}
}
async function boot(){
 if(reduce.matches)return
 if(!document.createElement('canvas').getContext('webgl2'))return
 hero.setAttribute('data-dirigida','')
 try{
  const mod=await import('./cena.js')
  engine=await mod.iniciar(canvas);ready()
 }catch(e){degrade();console.warn('Vista acessível',e.message)}
}
reduce.addEventListener('change',()=>{if(reduce.matches)degrade();else if(engine)ready();else boot()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();degrade()})
canvas.addEventListener('webglcontextrestored',ready)
for(let evt of ['resize','scroll','pageshow'])addEventListener(evt,request,{passive:true})
for(let evt of ['wheel','touchmove','keydown'])addEventListener(evt,stop,{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.suspend()}else request()})
title(0);request();boot()

const fraction=$('.choose'),rotation=$('#angle')
function comparePaint(){
 split=Number(fraction.value)*.01
 $('#viewer').style.setProperty('--split',fraction.value+'%')
 fraction.setAttribute('aria-valuetext',fraction.value+'% antes, '+(100-fraction.value)+'% depois')
 angle=Number(rotation.value)-135
 rotation.setAttribute('aria-valuetext',rotation.value+' graus')
 request()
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
 ['Pintura opaca','Polimento técnico','O reflexo perdeu a definição? Buscamos recuperar o brilho com a combinação de boina e composto indicada para o verniz.','macro',25,47],
 ['Amassados','Martelinho de ouro','Em pequenas deformações com a pintura intacta, avaliamos a recuperação da chapa sem repintar a peça.','dent',47,59],
 ['Interior','Higienização interna','Limpamos bancos, carpetes e áreas de contato com produtos adequados ao couro, ao tecido e aos plásticos.','seat',53,35],
 ['Rodas','Limpeza de rodas','Removemos resíduos de freio e tratamos a face, o interior das rodas e os pneus conforme o acabamento.','wheel',80,64],
 ['Riscos e marcas','Proteção com PPF','Verificamos a profundidade dos riscos e a correção possível. A película transparente ajuda a proteger as áreas mais expostas do carro.','film',13,60],
 ['Proteção','Vitrificação','Preparamos a pintura e aplicamos uma camada cerâmica para facilitar a lavagem e preservar o acabamento.','drops',70,43],
 ['Sujeira externa','Lavagem técnica','Pré-lavagem com espuma, limpeza cuidadosa das frestas e secagem com microfibra para evitar marcas na pintura.','foam',89,42]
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
 const images={services:'media/services.webp',macro:'media/pintura.webp',foam:'media/foam.webp',wheel:'media/wheel.webp',drops:'media/drops.webp'}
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
