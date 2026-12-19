import {acabamento,roda} from './oficina.js'
import {ao} from './oclusao.js'
import {fechar} from './capota.js'
import * as T from './lib/three.module.min.js'
import {GLTFLoader} from './lib/GLTFLoader.js'
import {DRACOLoader} from './lib/DRACOLoader.js'
import {trilho,registrar} from './lib/camera.mjs'
import {vCar,fCar} from './pintura.js'
import {vRoom,fRoom} from './estudio.js'
const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const slots={
 pad:['',0xfff8dc,.015,.46],clay:['',0xc17d4a,.008,.34],red:['',0xb51809,.033,.13],rubber:['',0x1e1e1d,.001,.44],dark:['',0x111417,.012,.14],carbon:['',0x13171b,.06,.21],
 pillar:['',0x101517,.036,.024],tint:['GLASS',0x0a0c0e,.038,.046],body:['PAINT',0,0,.018],glass:['GLASS',0,0,.028],wheel:['WHEELS',0x171c1d,.12,.14],
 tire:['TIRE',0x252626,.015,.45],rim:['WHEELS',0x5e6468,.38,.068],brake:['DISC',0x62605b,.042,.19],
 caliper:['BADGE',0xfeba16,.04,.06],centre:['BADGE',0xffb104,.12,.08],nuts:['',0x666868,.19,.14],
 lights:['BEAM',0xffffff,.32,.04],leds:['BEAM',0xffffff,.22,.08],
 lights_red:['TAIL',0x9a0b11,.16,.08],brakes:['TAIL',0xa60202,.13,.086],
 trim:['',0x262425,.005,.48],chrome:['',0x81847f,.38,.06],plastic_gray:['',0x232629,.013,.26],
 metal:['',0x525353,.069,.21],leather:['',0x171819,.003,.42],grills:['',0x101113,.001,.55],
 interior_light:['',0x161a1b,.008,.22],interior_dark:['',0x0a0c0c,.004,.31],yellow_trim:['BADGE',0xfee408,.04,.08]
}
function randomizer(){
 let n=2498335
 return ()=>{n=Math.imul(n,1664525)+1013904223|0;return (n>>>0)/4294967296}
}
function noise(){
 const buf=new Uint8Array(256*256*4),rnd=randomizer()
 for(let j=0;j<buf.length;j++)buf[j]=rnd()*256
 const m=new T.DataTexture(buf,256,256,T.RGBAFormat)
 m.wrapS=m.wrapT=T.RepeatWrapping;m.generateMipmaps=true;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.needsUpdate=true
 return m
}
const keys=[
 // progress, position, aim, vertical framing at 16:10, screen center, tilt
 [0,[-4.72,1.23,-5.23],[0,.59,-.05],33.4,.709,.548,0],
 [.084,[-4.27,.92,-4.4],[0,.54,-.16],33.4,.694,.556,0],
 [.156,[-3.29,.67,-2.63],[-.59,.47,-.85],26.1,.59,.54,-.039],
 [.237,[-2.33,.53,-1.04],[-.87,.43,-1.16],33,.412,.536,-.052],
 [.29,[-2.44,.89,-.48],[-.86,.46,-1.06],33,.411,.51,-.016],
 [.366,[-3.39,2.03,-.08],[-.41,.52,-.3],34,.437,.524,.04],
 [.464,[-3.4,4.57,1.1],[0,.58,.02],33,.59,.543,.061],
 [.549,[-1.33,4.55,3.67],[0,.58,.05],32,.639,.52,.024],
 [.627,[1.97,1.42,4.18],[.23,.56,.75],30,.594,.556,0],
 [.67,[3.02,.27,3.25],[.44,.71,1.08],26,.394,.523,-.02],
 [.704,[2.5,.582,2.28],[.84,.684,1.02],29,.376,.53,-.03],
 [.754,[2.03,.83,1.87],[.947,.633,1.012],30,.416,.516,-.023],
 [.807,[2.42,.835,.59],[.78,.62,.907],31,.395,.53,0],
 [.9,[5.15,1.47,-1.96],[0,.59,0],30,.634,.575,.03],
 [1,[4.8,1.25,-5.08],[0,.594,-.12],34.7,.632,.553,0]
]
function ramp(p,i){
 let j=keys.findIndex(k=>k[0]>=p)
 if(j<=0)return keys[0][i]
 const a=keys[j-1],b=keys[j]
 return mix(a[i],b[i],ease(a[0],b[0],p))
}
function cameraPath(aspect){
 const mobile=clamp((1.18-aspect)/.59),wide=Math.max(1,aspect/1.75)
 return trilho(T,keys.map(([p,pos,alvo,angle,x,y,roll])=>{
  const magnify=p>.14&&p<.35||p>.67&&p<.81
  const v=Math.tan(T.MathUtils.degToRad(angle/2))
  const windowW=magnify?.85:1.055
  const extra=(1+mobile*(magnify?.34:.012))*(p===0||p===1?1.041+.069*mobile:1)
  const a=2*Math.atan(v*Math.max(1,1.575/(aspect*(1+.57*mobile)*windowW))*extra/Math.pow(wide,.68))
  return {p,pos,alvo,fov:T.MathUtils.radToDeg(a),roll:roll*(1-.48*mobile)}
 }))
}
function spark(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64)
 ;[[0,1],[.09,.67],[.18,.285],[.38,.088],[.68,.025],[1,0]].forEach(([p,v])=>grad.addColorStop(p,'rgba(202,227,255,'+v+')'))
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
function atomizar(uniforms){
 const r=randomizer(),a=[]
 for(let j=0;j<7300;j++)a.push(r(),r(),r())
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
 uniform float clock,mirror;
 uniform vec2 pixels;
 varying float alpha;
 void main(){
 float phase=smoothstep(.28,.592,clock);
 float radius=position.x;
 float tm=fract(position.z+clock*6.);
 float az=position.y*6.283185;
 float x=cos(az)*radius,y=sin(az)*radius;
 float height=1.28+1.74*tm-3.15*tm*tm;
 vec3 w=vec3(-1.31+phase*2.2+x*(.69+tm),max(.014,height+y*.54),-1.98+phase*4.04+y*1.44);
 w.y*=mirror;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 gl_PointSize=min(10.,(.0012+position.x*.006)*pixels.y/max(1.,gl_Position.w*.42));
 alpha=smoothstep(.282,.371,clock)*(1.-smoothstep(.508,.622,clock))*(.47+.5*position.z)*smoothstep(.012,.18,w.y);
 }`,fragmentShader:`
 varying float alpha;
 void main(){gl_FragColor=vec4(.91,.972,1.,alpha*(1.-smoothstep(.08,.48,length(gl_PointCoord-.5))));}`})
 const obj=new T.Points(g,mat);obj.frustumCulled=false
 return obj
}
export async function iniciar(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 renderer.autoClear=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.035,55),surface=new T.Scene()
 const noiseMap=noise(),draco=new DRACOLoader().setDecoderPath('./lib/').setWorkerLimit(3)
 const [lighting,result,studio]=await Promise.all([fetch('./media/luz.bin').then(r=>r.arrayBuffer()),new GLTFLoader().setDRACOLoader(draco).loadAsync('./media/italia.glb'),new T.TextureLoader().loadAsync('./media/bay.webp')])
 draco.dispose()
 const car=result.scene
 const reflectionMap=new T.WebGLRenderTarget(512,300,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const U={studio:{value:studio},eye:{value:cam.position},mirror:{value:1},unproject:{value:new T.Matrix4()},clock:{value:0},cut:{value:-1},pixels:{value:new T.Vector2()},noiseMap:{value:noiseMap},reflectionMap:{value:reflectionMap.texture},advance:{value:0}}
 const materials={}
 function finish(n){
  if(materials[n])return materials[n]
  const [flag,color,k,b]=slots[n]??['',0x15181a,.004,.27]
  const m=new T.ShaderMaterial({uniforms:{...U,base:{value:new T.Color(color)},reflectance:{value:k},shine:{value:b}},defines:flag?{[flag]:1}:{},vertexShader:vCar,fragmentShader:fCar,transparent:n==='glass',depthWrite:n!=='glass'})
  m.defaultAttributeValues={accessibility:[.97]};if(n==='tint'||n==='pillar')m.side=T.DoubleSide
  return materials[n]=m
 }
 car.traverse(m=>{
  if(!m.isMesh)return
  const name=m.name.replace(/_[0-9]+$/,'').replace(/rim_.*/,'rim')
  m.material=finish(name)
  const [at,size]=ao[m.name]
  m.geometry.setAttribute('accessibility',new T.BufferAttribute(new Uint8Array(lighting,at,size),1,true))
 })
 fechar(car,finish);car.updateMatrixWorld(true)
 const wheels=['fl','fr','rl','rr'].map(n=>car.getObjectByName('wheel_'+n))
 const clamps=[]
 for(let wheel of wheels){
  const s=Math.sign(wheel.position.x),z=wheel.position.z
  const path=new T.Shape([[-.092,-.042],[.065,-.042],[.105,-.006],[.071,.025],[.012,.04],[-.07,.033],[-.103,.012]].map(([x,y])=>new T.Vector2(x,y)))
  const block=new T.Mesh(new T.ExtrudeGeometry(path,{depth:.046,bevelSize:.008,bevelThickness:.006,bevelSegments:4}),finish('caliper'))
  block.position.set(wheel.position.x+s*.033,wheel.position.y+.021,z+(z>0?-.165:.165))
  block.rotation.set(.08,0,0);block.rotateY(s*Math.PI/2);block.rotateZ(Math.PI/2)
  car.add(block);clamps.push(block);roda(car,wheel,finish,block)
 }
 const tool=acabamento(car,finish)
 const sprites=[],lamp=spark()
 for(let x of [-.678,.678]){
  for(let size of [[1.02,.74,.96],[1.75,.065,.7]]){
   const glare=new T.Sprite(new T.SpriteMaterial({map:lamp,blending:T.AdditiveBlending,opacity:size[2],transparent:true,depthWrite:false}))
   glare.position.set(x,.607,-1.887);glare.scale.set(size[0],size[1],1);scene.add(glare);sprites.push(glare)
  }
 }
 const mist=atomizar(U);scene.add(car,mist)
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:vRoom,fragmentShader:fRoom,depthTest:false,depthWrite:false}))
 backdrop.frustumCulled=false;surface.add(backdrop)
 const points=[]
 const body=car.getObjectByName('body'),pos=body.geometry.getAttribute('position')
 for(let i=0;i<112;i++){
  const mark=new T.Object3D();mark.name='verniz-'+i
  mark.position.fromBufferAttribute(pos,Math.floor(i*pos.count/112))
  body.add(mark);points.push(mark)
 }
 let width,height,path,mobile,mode=0
 function resize(w,h){
  if(w===width&&h===height)return
  width=w;height=h
  const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt(2850000/(w*h)))
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
  renderer.getDrawingBufferSize(U.pixels.value)
  reflectionMap.setSize(Math.max(16,Math.floor(w*ratio*.42)),Math.max(16,Math.floor(h*ratio*.42)))
  mobile=clamp((1.18-w/h)/.59)
  path=cameraPath(w/h);cam.aspect=w/h
 }
 function draw(p,{split=-1,angle=-136,qa=false}={}){
  const rect=canvas.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  resize(Math.round(rect.width),Math.round(rect.height))
  U.clock.value=p;U.cut.value=split
  cam.clearViewOffset()
  let pose
  if(split<0){
   pose=path(cam,p)
   let x=mix(ramp(p,4),.5+.034*(1-ease(0,.23,p))-.036*ease(.81,1,p),mobile)
   let y=mix(ramp(p,5),.589,mobile)
   cam.setViewOffset(width,height,width*(.5-x),height*(.5-y),width,height)
  }else{
   const a=angle*Math.PI/180
   cam.position.set(6.7*Math.sin(a),1.32,6.7*Math.cos(a));cam.lookAt(0,.61,0)
   cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.176,.425/cam.aspect)))
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  U.unproject.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  const travel=split<0?3.96*(1-Math.pow(1-clamp(p/.292),1.48)):0
  U.advance.value=travel;tool(split<0?p:0)
  for(let w of wheels)w.rotation.x=-Math.PI/2-travel/.358
  for(let g of sprites)g.visible=cam.position.z< -1.9
  mist.visible=split<0&&p>.28&&p<.625
  renderer.setRenderTarget(reflectionMap);renderer.setClearColor(0,0);renderer.clear()
  car.scale.y=-1;U.mirror.value=-1;renderer.render(scene,cam)
  car.scale.y=1;U.mirror.value=1
  renderer.setRenderTarget(null);renderer.clear();renderer.render(surface,cam);renderer.render(scene,cam)
  if(qa){
   const r=registrar(T,cam,car,points,pose,renderer)
   r.pin=clamps[0].position.toArray();r.roda=wheels[0].rotation.x;r.distancia=travel
   return r
  }
  return {p}
 }
 return {draw,renderer}
}
