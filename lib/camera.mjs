// Espaço comum para Three.js e o importador do Blender. Metros, eixo Y para cima.
// T aberto por injeção para que o projeto use somente uma instância da biblioteca.
export function trilho(T,chaves){
 if(!Array.isArray(chaves)||chaves.length<2||chaves[0].p!==0||chaves.at(-1).p!==1)throw Error('Defina a trajetória de 0 a 1')
 const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
 for(let [i,k] of chaves.entries())if(!Number.isFinite(k.p)||(i&&k.p<=chaves[i-1].p)||!vec(k.pos)||!vec(k.alvo)||!(k.fov>1&&k.fov<160)||!Number.isFinite(k.roll??0))throw Error('Câmera inválida na chave '+i)
 const pts=k=>chaves.map(v=>new T.Vector3(...v[k]))
 // Hermite temporal com tangente compartilhada entre segmentos, inclusive com intervalos desiguais.
 function curva(a,u,i){
  const fim=a.length-1,j=Math.max(0,i-1),k=Math.min(fim,i+2),dt=chaves[i+1].p-chaves[i].p
  const t1=(a[i+1]-a[j])*dt/(chaves[i+1].p-chaves[j].p)
  const t2=(a[k]-a[i])*dt/(chaves[k].p-chaves[i].p)
  return (1-3*u*u+2*u**3)*a[i]+(3*u*u-2*u**3)*a[i+1]+u*(1-u)**2*t1+u*u*(u-1)*t2
 }
 const pos=pts('pos'),alvo=pts('alvo')
 return function aplicar(cam,p){
  if(!Number.isFinite(p))throw Error('Progresso inválido')
  p=Math.min(1,Math.max(0,p))
  const i=chaves.findIndex((v,j)=>j>0&&v.p>=p)-1,u=(p-chaves[i].p)/(chaves[i+1].p-chaves[i].p)
  const ler=a=>curva(a,u,i),v=a=>new T.Vector3(...['x','y','z'].map(k=>ler(a.map(q=>q[k]))))
  cam.position.copy(v(pos));const aim=v(alvo)
  if(cam.position.distanceTo(aim)<1e-5)throw Error('A câmera atravessou o alvo')
  cam.up.set(0,1,0);cam.lookAt(aim);const roll=ler(chaves.map(q=>q.roll??0))
  cam.rotateZ(roll);cam.fov=ler(chaves.map(q=>q.fov));cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  return {p,pos:cam.position.toArray(),alvo:aim.toArray(),fov:cam.fov,roll}
 }
}
export function registrar(T,cam,modelo,marcas,pose,renderer){
 // Definir marcas sobre peças rígidas e rastreáveis no próprio objeto. Não usar o fundo.
 modelo.updateWorldMatrix(true,true)
 const pontos=marcas.map(m=>{
  const w=m.getWorldPosition(new T.Vector3()),v=w.clone().applyMatrix4(cam.matrixWorldInverse),q=w.clone().project(cam)
  return {id:m.name,x:(1+q.x)/2,y:(1-q.y)/2,z:-v.z,visivel:Math.abs(q.x)<=1&&Math.abs(q.y)<=1&&Math.abs(q.z)<1}
 })
 let malhas=0,vertices=0
 const tipos=new Set()
 modelo.traverseVisible(m=>{if(m.isMesh){malhas++;vertices+=m.geometry.getAttribute('position')?.count||0;tipos.add(m.geometry.type)}})
 const centro=modelo.getWorldPosition(new T.Vector3()),pov=modelo.worldToLocal(cam.getWorldPosition(new T.Vector3()))
 return {...pose,centro:centro.toArray(),pov:pov.toArray(),pontos,malhas,vertices,tipos:[...tipos],triangulos:renderer.info.render.triangles}
}
export function animar(mixer,clipe,p){
 const acao=mixer.clipAction(clipe)
 acao.setLoop(2200,1);acao.clampWhenFinished=true
 acao.reset().play()
 mixer.setTime(Math.max(0,Math.min(1,p))*clipe.duration)
}
export function descartar(raiz){
 const itens=new Set()
 raiz.traverse(m=>{
  if(m.geometry)itens.add(m.geometry)
  for(const mat of (Array.isArray(m.material)?m.material:[m.material]).filter(Boolean)){
   itens.add(mat);for(const v of Object.values(mat))if(v?.isTexture)itens.add(v)
  }
  if(m.skeleton)itens.add(m.skeleton)
 })
 for(const i of itens)i.dispose()
}
