import * as T from './lib/three.module.min.js'
// Painéis contínuos a partir das cotas do arco frontal e dos contrafortes traseiros.
export function fechar(car,acabamento){
 const roof=acabamento('body'),black=acabamento('pillar'),windowM=acabamento('tint')
 function grid(m,n,fn,mat,rev=false){
  let list=[],tri=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   list.push(...fn(i/m,j/n));let a=j*(m+1)+i
   if(i<m&&j<n)tri.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)
  }
  if(rev)tri.reverse()
  const geom=new T.BufferGeometry()
  geom.setIndex(tri);geom.setAttribute('position',new T.Float32BufferAttribute(list,3));geom.setAttribute('accessibility',new T.Float32BufferAttribute(Array(list.length/3).fill(.93),1))
  geom.computeVertexNormals()
  const panel=new T.Mesh(geom,mat);car.add(panel)
 }
 function rubber(p,r=.009){
  const path=new T.CatmullRomCurve3(p.map(pos=>new T.Vector3(...pos)))
  car.add(new T.Mesh(new T.TubeGeometry(path,42,r,8),black))
 }
 const lerp=(a,b,p)=>a+(b-a)*p
 const crown=(x,t)=>1.235+.039*Math.sin(t*Math.PI)-.047*t*t-.064*x*x-.023*x**8
 function pos(x,t){return [x*(.614+.024*Math.sin(t*Math.PI)-.012*t),crown(x,t),-.168+.866*t+.037*x*x*t]}
 grid(34,22,(u,v)=>pos(2*u-1,v),roof)
 for(const side of [-1,1]){
  const glass=(u,v)=>{
   let z=lerp(lerp(-.82,-.18,v),.691+.05*v,u)
   let t=Math.max(0,Math.min((z+.168)/.89,1))
   const x=lerp(.783,.614+.024*Math.sin(t*Math.PI)-.012*t,v)+.017*Math.sin(Math.PI*v)
   const y=lerp(.779+(z+.82)*.117,crown(1,t),v)
   return [side*x,y,z]
  }
  grid(18,9,(x,v)=>glass(1-x,v),windowM,side>0)
  grid(4,16,(u,v)=>glass(.82+.18*u,v),black,side<0)
  rubber(Array.from({length:16},(_,i)=>pos(side,i/15)),.017)
  rubber([glass(.828,0),glass(.828,.56),glass(.828,1)],.014)
  rubber([glass(0,0),glass(0,.5),glass(0,1)],.016)
  rubber([glass(0,0),glass(.49,0),glass(1,0)],.009)
 }
 grid(24,9,(u,v)=>{
  const [x,y,z]=pos(u*2-1,1)
  return [x*(1.+v*.08),lerp(y,1.009,v),z+v*.618]
 },windowM)
 rubber(Array.from({length:22},(_,i)=>pos(i/10.5-1,1)),.01)
}
