import * as T from './lib/three.module.min.js'
const pi=Math.PI
function smooth(a,b,x){const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export function acabamento(scene,mat){
 const tool=new T.Group(),head=new T.Group()
 scene.add(tool);tool.add(head)
 function cylinder(host,r1,r2,len,dist,key,x=0,y=0){
  const part=new T.Mesh(new T.CylinderGeometry(r1,r2,len,54),mat(key))
  part.rotation.z=-pi/2;part.position.set(dist,x,y);host.add(part);return part
 }
 cylinder(head,.096,.105,.027,.013,'pad')
 cylinder(head,.097,.097,.006,.028,'clay')
 cylinder(head,.097,.091,.014,.037,'rubber')
 cylinder(head,.061,.091,.009,.047,'carbon')
 cylinder(head,.042,.058,.014,.057,'rubber')
 cylinder(head,.028,.028,.026,.073,'rim')
 for(let i=0;i<10;i++){
  const a=pi*.2*i
  cylinder(head,.006,.006,.003,.053,'metal',Math.cos(a)*.077,Math.sin(a)*.077)
 }
 cylinder(tool,.057,.042,.043,.097,'dark')
 cylinder(tool,.064,.057,.012,.123,'red')
 cylinder(tool,.065,.064,.049,.153,'dark')
 cylinder(tool,.054,.064,.013,.183,'carbon')
 cylinder(tool,.031,.054,.009,.192,'dark')
 const pole=new T.Group();tool.add(pole);pole.position.set(.144,0,0);pole.rotation.z=.84
 cylinder(pole,.048,.055,.172,.094,'red')
 cylinder(pole,.033,.048,.043,.19,'carbon')
 cylinder(pole,.032,.033,.12,.27,'rubber')
 for(let i=0;i<15;i++)cylinder(pole,.035,.035,.003,.218+i*.007,'dark')
 cylinder(pole,.043,.032,.03,.342,'red')
 cylinder(pole,.038,.043,.053,.383,'carbon')
 cylinder(pole,.012,.031,.055,.425,'dark')
 cylinder(pole,.009,.009,.68,.75,'rubber')
 const handle=cylinder(tool,.023,.02,.32,.156,'dark',.046,-.185);handle.rotation.y=pi*.5
 return t=>{
  tool.visible=t>.68&&t<.845
  if(!tool.visible)return
  let approach=1-smooth(.681,.721,t),leave=smooth(.792,.845,t)
  const q=smooth(.72,.795,t)
  tool.position.set(.948+approach*.66+leave*.64,.63+.014*Math.sin(q*9.424)+.85*(approach+leave),1.335-.63*q)
  tool.rotation.z=.033+approach*.23+leave*.19
  head.rotation.x=t*1160
 }
}
export function roda(car,wheel,mat,block){
 const dir=Math.sign(wheel.position.x)
 // Disco, cubo e aros solidários. O suporte permanece no chassi.
 for(let j=0;j<3;j++){
  const ring=new T.Mesh(new T.TorusGeometry(.264-j*.009,.00125,6,80),mat('metal'))
  ring.rotation.y=pi/2;ring.position.x=dir*(Math.abs(wheel.position.x)>.84?.12:.133)
  wheel.add(ring)
 }
 for(let j=0;j<2;j++){
  const hub=new T.Mesh(new T.CylinderGeometry(j?.022:.032,j?.022:.032,j?.004:.008,38),mat(j?'dark':'chrome'))
  hub.rotation.z=pi*.5
  hub.position.x=(.111+.006*j+(wheel.position.z>0?.013:0))*dir
  wheel.add(hub)
 }
 for(let j=0;j<3;j++){
  const bar=new T.Mesh(new T.BoxGeometry(.002,.022,.005),mat('caliper'))
  bar.position.set((.121+(wheel.position.z>0?.013:0))*dir,0,(j-1)*.009);bar.rotation.x=.31;wheel.add(bar)
 }
 for(let j=0;j<2;j++){
  const bolt=new T.Mesh(new T.CylinderGeometry(.008,.008,.005,8),mat('metal'))
  bolt.rotation.x=pi*.5;bolt.position.set(j?.057:-.059,-.012,.054);block.add(bolt)
 }
 for(let j=0;j<3;j++){
  const stripe=new T.Mesh(new T.BoxGeometry(.073,.003,.003),mat('dark'))
  stripe.position.set(-.006,.005+j*.008,.055);block.add(stripe)
 }
}
