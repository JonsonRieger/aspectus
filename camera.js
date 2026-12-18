import {createTurntable} from './turntable.js'
const PI=Math.PI,TAU=2*PI
const cap=x=>Math.max(0,Math.min(1,x))
function ease(a,b,t){const x=cap((t-a)/(b-a));return x*x*(3-2*x)}
const mix=(a,b,p)=>a+(b-a)*p
const compact=matchMedia('(max-width:700px),(max-aspect-ratio:9/10)')
const W=1672,H=941
function makeBuffer(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}
function fit(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/Math.max(1,w*h)))
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
 }
 return [canvas.width,canvas.height]
}
const cache={}
function picture(name){
 const low=innerWidth<=650&&['hero','after','foam','macro','drops','wheel'].includes(name)
 const src='media/'+name+(low?'-sm':'')+'.webp'
 if(!cache[src]){
  const img=new Image()
  img.decoding='async';img.src=src
  cache[src]=img.decode().then(()=>img)
 }
 return cache[src]
}
// Rim, rotating cross-drilled brake rotor and stationary caliper share the same axle.
function wheelAssembly(plate){
 // Work in the 902×928 close-up's coordinate system. The brake is fixed to
 // the upright. Reconstruct its hidden paint once, before the first frame.
 const layer=()=>makeBuffer(902,928),rotor=layer(),brake=layer(),alloy=layer()
 const x=452,y=462
 const base=rotor.getContext('2d'),fixed=brake.getContext('2d'),metal=alloy.getContext('2d')
 base.drawImage(plate,-620,0,W,H)
 fixed.drawImage(rotor,0,0)
 const paint=fixed.getImageData(0,0,902,928),rgba=paint.data
 for(let col=588;col<780;col++){
  for(const [cy,width] of [[318-(col-600)*.828,25],[453-(col-600)*.163,20],[505+(col-600)*.591,23]]){
   const a=Math.floor(cy-width),b=Math.ceil(cy+width)
   for(let j=a+1;j<b;j++)for(let ch=0;ch<3;ch++){
    const ix=4*col+ch
    rgba[j*3608+ix]=mix(rgba[a*3608+ix],rgba[b*3608+ix],(j-a)/(b-a))
   }
  }
 }
 fixed.putImageData(paint,0,0)
 fixed.save()
 fixed.translate(694,434);fixed.rotate(1.52)
 const enamel=fixed.createLinearGradient(0,-30,0,30)
 ;['#a66c04','#e4b317','#f9c72a','#e2a412','#955b00'].forEach((v,i)=>enamel.addColorStop(i/4,v))
 fixed.fillStyle=enamel;fixed.beginPath();fixed.roundRect(-127,-30,254,60,27);fixed.fill()
 fixed.fillStyle='#201506';fixed.font='700 25px Arial';fixed.textAlign='center'
 fixed.fillText('P O R S C H E',0,9)
 fixed.restore()
 fixed.globalCompositeOperation='destination-in'
 fixed.fillStyle='#fff'
 fixed.fill(new Path2D('M599 173 Q626 161 674 207 L706 262 715 295 753 327 772 433 776 472 761 502 770 548 733 615 Q706 683 637 725 L630 628 638 511 631 350 606 302Z'))
 // The opposite sector exposes the brake disc behind the caliper.
 base.save()
 base.beginPath();base.moveTo(x,y);base.arc(x,y,361,-1.09,1.09);base.closePath();base.clip()
 base.translate(x,y);base.rotate(.055);base.scale(-1,1);base.drawImage(plate,-620-x,-y,W,H);base.restore()
 // All ten spokes pass in front of the stationary caliper.
 const rays=new Path2D('M342 38 L373 35 427 296 490 297 555 40 593 52 538 314 554 337 763 164 784 194 580 374 610 425 868 380 873 417 610 471 593 506 829 645 805 684 561 556 520 596 652 839 617 854 474 603 419 603 240 836 209 818 373 581 342 542 72 659 52 621 299 495 293 456 28 400 37 365 303 413 322 366 130 181 166 153 363 325 388 308Z')
 metal.save();metal.clip(rays);metal.drawImage(rotor,0,0);metal.restore()
 return function(c,t){
  const phase=ease(.65,1.54,t)
  if(phase>.9999)return
  const angle=-TAU*1.72*(1-phase)
  c.save();c.translate(620+x,y)
  c.globalAlpha*=1-ease(.998,1,phase)
  c.beginPath();c.arc(0,0,431,0,TAU);c.clip()
  c.save();c.rotate(angle);c.drawImage(rotor,-x,-y);c.restore()
  c.drawImage(brake,-x,-y)
  c.rotate(angle);c.drawImage(alloy,-x,-y)
  c.restore()
 }
}

// The machine follows its contact patch. The reflection moves in the same tangent plane.
const machine=new Path2D('M774 409 L776 335 Q720 319 755 240 L791 136 Q812 71 902 42 Q986 0 1177 52 L1212 0 H1672 V485 L1600 470 1512 425 1354 405 1192 370 1144 336 1140 411 Q1210 439 1206 531 L1213 600 Q1166 690 695 609 L450 491 460 417 675 391Z')
const desk=new Path2D('M0 169 L200 180 Q628 186 1287 377 L1672 588 V941 H0 Z')
function polish(c,p,t){
 c.drawImage(p.hood,0,0,W,H)
 const x=mix(-120,352,ease(3.91,4.87,t)),y=27*Math.sin((t-4.15)*8)+.105*x
 c.save();c.clip(desk)
 const clear=ease(4.14,4.87,t)
 c.strokeStyle='#e4fff9';c.lineWidth=1.15
 c.globalAlpha=(1-clear)*.3
 for(let i=0;i<155;i++){
  const cx=320+Math.sin(i*35)*275,cy=600+Math.cos(i*13)*130
  c.beginPath();c.arc(cx,cy,60+130*Math.cos(i)**2,i,i+.23+i%11/8);c.stroke()
 }
 c.restore()
 c.save();c.translate(x,y)
 c.clip(machine)
 c.drawImage(p.macro,0,0,W,H);c.restore()
 c.save()
 c.globalCompositeOperation='screen'
 const gleam=c.createLinearGradient(270+x,0,520+x,0)
 gleam.addColorStop(0,'#fff0');gleam.addColorStop(.5,'#efffff3b');gleam.addColorStop(1,'#fff0')
 c.fillStyle=gleam;c.clip(desk);c.fillRect(0,0,W,H);c.restore()
}
function water(c,a,b,p,down=false){
 c.drawImage(a,0,0,W,H)
 if(p<=0)return
 if(p>=1){c.drawImage(b,0,0,W,H);return}
 const f=p*1.46-.22
 const edge=x=>f*H+.075*(x-W*.55)+Math.sin(x*.013+p*11)*20+Math.cos(x*.044-p*15)*14+
   (down?92:46)*Math.pow(.5+.5*Math.sin(x*.083),4)*Math.cos(x*.003+p*3)+Math.sin(x*.22+p)*7
 c.save();c.beginPath();c.moveTo(-20,-80)
 for(let x=-20;x<=1700;x+=4)c.lineTo(x,edge(x))
 c.lineTo(1700,-80);c.closePath();c.clip()
 c.drawImage(b,0,0,W,H);c.restore()
 c.save();c.globalCompositeOperation='screen'
 const alpha=Math.sin(p*PI)
 for(let i=0;i<650;i++){
  const x=(i*149.3421)%1685
  const d=(.5+.5*Math.sin(i*19.46+p*21))**3
  const y=edge(x)-170*d+28*Math.sin(i*9.4)
  c.globalAlpha=alpha*(1-d)*.77*ease(80,490,x)
  c.fillStyle='#dfedff'
  const size=i%9===0?3:1.6
  c.fillRect(x,y,size,size+d*9)
 }
 c.globalAlpha=.34*alpha
 const fog=c.createLinearGradient(0,f*H-170,0,f*H+110)
 fog.addColorStop(0,'#e6f9ff00');fog.addColorStop(.5,'#cee7ffee');fog.addColorStop(1,'#d3f0ff00')
 c.fillStyle=fog;c.fillRect(0,0,W,H);c.restore()
}
function inspect(c,p,t){
 const s=ease(2.99,3.70,t)
 c.drawImage(p.dirty,0,0,W,H)
 const x=(1.1-s*1.2)*W
 c.save()
 c.beginPath();c.rect(x,0,2100,H);c.clip();c.drawImage(p.side,0,0,W,H);c.restore()
 c.save();c.globalCompositeOperation='screen'
 const flash=c.createLinearGradient(x-130,0,x+130,0)
 ;['#50ffc000','#51efc12c','#dafff98c','#51efc126','#50ffc000'].forEach((v,i)=>flash.addColorStop(i/4,v))
 c.fillStyle=flash;c.fillRect(x-130,120,260,660)
 c.strokeStyle='#bdffeb';c.lineWidth=3;c.beginPath()
 for(let y=155;y<765;y+=3){
  let bend=(18*Math.sin(y*.013)+13*Math.exp(-((y-522)**2)/1400))*(1-Math.abs(y-460)/400)
  c.lineTo(x+bend,y)
 }
 c.stroke();c.restore()
 // Reflection of an inspection board on a shallow dent. Its changing normal
 // bends the stripes, then returns to the original tangent as the panel settles.
 const move=ease(3.42,3.95,t)
 if(move>0){
  const depth=1-ease(3.62,3.84,t)
  const cx=801,cy=512
  c.save()
  c.globalCompositeOperation='screen'
  const lamp=c.createRadialGradient(cx,cy,12,cx,cy,115)
  lamp.addColorStop(0,'#edfff8');lamp.addColorStop(.53,'#b6e9d5');lamp.addColorStop(1,'#75cdb000')
  c.strokeStyle=lamp;c.lineWidth=2.3
  c.globalAlpha=ease(3.44,3.59,t)*(1-ease(3.8,3.94,t))*.81
  c.beginPath()
  for(let i=-12;i<=12;i++){
   for(let d=-99;d<=105;d+=2){
    let u=i*10+32*move-8+d*.14+d*d*.00048
    let f=1-depth*.97*Math.exp(-(u*u+d*d)/1050)
    let px=cx+u*f
    if(d===-99)c.moveTo(px,cy+d);else c.lineTo(px,cy+d)
   }
  }
  c.stroke();c.restore()
 }
}
function drops(c,img,p){
 c.drawImage(img,0,0,W,H)
 // Local refraction, occlusion and specular highlights move together on the slope.
 for(let i=0;i<52;i++){
  const a=(p*.89+(i*29.557)%1)%1,r=4+Math.sin(33*i)**4*22
  const x=(i*483.97)%2040-a*468,y=80+a*880
  if(x<385||x>1665||Math.hypot(x-1110,y-432)<175)continue
  c.save();c.translate(x,y);c.rotate(-.3);c.scale(1,.68)
  c.globalAlpha=ease(0,.15,a)*(1-ease(.85,1,a))
  c.beginPath();c.arc(0,0,r,0,TAU);c.clip()
  const k=img.width/W
  c.drawImage(img,(x-r*.66)*k,(y-75)*k,r*1.3*k,r*1.3*k,-r,-r,r*2,r*2)
  const rim=c.createRadialGradient(0,-1,r*.33,0,0,r)
  rim.addColorStop(0,'#01150d2b');rim.addColorStop(.8,'#02150e82');rim.addColorStop(1,'#95e2b1ab')
  c.fillStyle=rim;c.fillRect(-r,-r,r*2,r*2)
  c.strokeStyle='#fff';c.lineWidth=r*.13;c.beginPath();c.arc(0,0,r*.78,3.6,4.62);c.stroke()
  c.restore()
 }
}
export function makeFilm(canvas,invalidate){
 const c=canvas.getContext('2d',{alpha:false}),plates={}
 let spin,last=-1,dirty=true,loading=false
 const base=document.querySelector('.mainShot')
 const filmShade=document.querySelector('.filmShade')
 async function load(){
  if(loading)return
  loading=true
  for(const group of [['hero','wheel'],['foam','after'],['dirty','side'],['macro','hood','drops']]){
   await Promise.all(group.map(async key=>{
    try{plates[key]=await picture(key);if(key==='wheel')spin=wheelAssembly(plates.wheel)}
    catch{plates[key]=plates.hero||document.querySelector('#hero')}
   }))
   dirty=true;invalidate()
  }
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelector('#hero').decode().catch(()=>{}).then(load)
 function setFrame(w,h,portrait,focusX,focusY,zoom,roll=0,centerX=.65,centerY=.52){
  const k=portrait?Math.min(w*1.83/W,h*.55/H):Math.max(w/W,h/H)
  c.translate((portrait?.5:centerX)*w,(portrait?.699:centerY)*h)
  c.rotate(roll);c.scale(k*zoom,k*zoom);c.translate(-focusX,-focusY)
 }
 return t=>{
  load()
  const prev=canvas.width,prevH=canvas.height,[w,h]=fit(canvas)
  if(!dirty&&last===t&&prev===w&&prevH===h)return
  last=t;dirty=false
  const mobile=compact.matches&&h>w*.89
  const p=plates
  if(t<.003||!p.hero||!p.wheel){canvas.style.opacity=0;filmShade.style.background='';return}
  const enter=ease(0,.54,t)
  const scan=ease(2.87,3.12,t)*(1-ease(3.78,4.07,t))
  canvas.style.opacity=ease(0,.17,t)
  const wash=ease(1.65,2,t)*(1-ease(2.78,3.03,t))
  filmShade.style.background=mobile?
   'linear-gradient(#010202 0%,#010202 33%,#010202ed 41%,transparent 58%,transparent 79%,#010202 100%)':
   'linear-gradient(#0009,transparent 23%,transparent 74%,#010403de),linear-gradient(90deg,rgba(0,0,0,'+(.5+.38*enter-.7*scan)+') '+(wash*25)+'%,transparent '+(50-9*scan+wash*5)+'%)'
  const draw=(id,alpha)=>{
   if(alpha<.002)return
   c.save();c.globalAlpha=alpha
   c.fillStyle='#010202';c.fillRect(0,0,w,h)
   if(id===0){
    const rect=base.getBoundingClientRect()
    const k=rect.width/W,zoom=1+2.77*ease(.07,1,t)**1.7
    const x=rect.left*canvas.width/canvas.clientWidth+rect.width/canvas.clientWidth*w*.77
    const y=rect.top*canvas.height/canvas.clientHeight+rect.height/canvas.clientHeight*h*.615
    c.translate(mix(x,w*(mobile?.5:.645),enter),mix(y,h*(mobile?.71:.5),enter))
    c.scale(k*w/canvas.clientWidth*zoom,k*w/canvas.clientWidth*zoom)
    c.rotate(-.12*enter)
    c.drawImage(p.hero,-1287,-579,W,H)
   }else if(id===1){
    const u=ease(.55,1.94,t)
    setFrame(w,h,mobile,1074,463,mobile?.6+.15*u:.86+.39*u,-.09+.12*u,.63,.5)
    c.drawImage(p.wheel,0,0,W,H)
    if(spin)spin(c,t)
   }else if(id===2){
    const u=ease(1.64,2.65,t), push=ease(2.71,3.15,t)
    setFrame(w,h,mobile,mix(1200,1088,u),488,(1.54-.56*u+push*.35)*(mobile?.79:1),.065*(1-u),.733,.53)
    if(t<2.23)water(c,p.hero,p.foam||p.hero,ease(1.74,2.21,t))
    else water(c,p.foam||p.hero,p.after||p.hero,ease(2.27,2.82,t),true)
   }else if(id===3){
    const move=ease(3.40,3.94,t)
    const k=Math.min(w*(mobile?1.01:.84)/W,h*(mobile?.65:.875)/H)*(1+move*(mobile?4.8:3.56))
    c.translate(w*.5,h*(mobile?.66:.625));c.scale(k,k);c.rotate(-.085*move)
    c.translate(-836+move*35,-470-move*42)
    if(p.dirty&&p.side)inspect(c,p,t);else c.drawImage(p.after||p.hero,0,0,W,H)
   }else if(id===4){
    const z=ease(3.8,5.17,t)
    setFrame(w,h,mobile,855+210*z,505,(1.24-.22*z)*(mobile?.97:1.07),.025-.047*z,.59,.519)
    if(p.macro&&p.hood)polish(c,p,t);else c.drawImage(p.macro||p.after||p.hero,0,0,W,H)
   }else{
    const z=ease(4.89,6,t)
    setFrame(w,h,mobile,1124,448,1.44-.34*z,.11*(1-z),.69,.52)
    drops(c,p.drops||p.after||p.hero,z)
   }
   c.restore()
  }
  const cuts=[[.57,.88],[1.58,1.88],[2.83,3.09],[3.78,4.04],[4.8,5.1]]
  let scene=0
  while(scene<cuts.length&&t>=cuts[scene][1])scene++
  draw(scene,1)
  if(!mobile&&t>3.38&&t<4){
   const shade=c.createLinearGradient(0,h*.18,0,h*.54)
   shade.addColorStop(0,'#000');shade.addColorStop(1,'#0000')
   c.save();c.globalAlpha=ease(3.38,3.58,t)*(1-ease(3.77,4,t))*.91
   c.fillStyle=shade;c.fillRect(0,0,w,h);c.restore()
  }
  if(cuts[scene]&&t>cuts[scene][0]){
   const u=ease(...cuts[scene],t)
   draw(scene+1,u)
   c.save();c.globalCompositeOperation='screen'
   c.globalAlpha=Math.sin(PI*u)**2*(scene===1?.85:.35)
   const x=(1.35-u*1.7)*w
   const light=c.createLinearGradient(x-w*.55,0,x+w*.55,0)
   light.addColorStop(0,'#66878000');light.addColorStop(.56,'#defdff');light.addColorStop(1,'#c7fff400')
   c.fillStyle=light;c.fillRect(0,0,w,h);c.restore()
  }
  if(mobile){
   const grad=c.createLinearGradient(0,h*.4,0,h)
   grad.addColorStop(0,'#010202');grad.addColorStop(.175,'#010202f8');grad.addColorStop(.33,'#01020200');grad.addColorStop(.70,'#01020200');grad.addColorStop(.86,'#010202')
   c.fillStyle=grad;c.fillRect(0,0,w,h)
  }
 }
}
export function makeOrbit(canvas,invalidate){
 const parent=canvas.closest('.comparison')
 let view,loading=false,fail=false
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();parent.classList.remove('rendered');fail=true;view=null})
 canvas.addEventListener('webglcontextrestored',()=>{fail=false;loading=false;invalidate()})
 const fallback=error=>{console.warn('Usando o comparador em duas dimensões.',error);fail=true;parent.classList.remove('rendered')}
 return (p,f)=>{
  if(fail)return
  if(!loading){
   loading=true
   Promise.all(['hero','after','bay'].map(picture)).then(images=>{
    view=createTurntable(canvas,images);invalidate()
   }).catch(fallback)
  }
  if(!view)return
  const [w,h]=fit(canvas)
  try{view(w,h,p,f,compact.matches);parent.classList.add('rendered')}catch{fallback()}
 }
}
