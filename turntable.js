// Project calibrated image pairs onto a partial body shell. Measurements are in
// image units. Orbit limits avoid exposing surfaces outside the camera plates.
// Each longitudinal station records the silhouette, belt, lower edge and depth.
const stations=[
 // u    roof  belt  base   zRoof  zBelt zBase
 [530,554,580,665,208,222,220],[535,529,558,676,183,240,228],
 [553,506,543,681,175,273,272],[573,480,535,684,145,310,316],
 [599,432,532,685,106,354,360],[620,406,529,686,80,385,391],
 [643,390,526,692,62,416,423],[665,384,523,708,45,444,448],
 [705,379,521,715,32,482,482],[744,377,519,702,27,510,511],
 [789,374,516,695,23,544,545],[842,373,513,694,15,583,580],
 [852,356,512,694,-40,590,584],[873,343,511,694,-55,604,595],
 [894,342,510,694,-63,612,603],[901,354,508,694,-64,615,607],
 [913,347,507,694,-89,619,610],[949,318,505,694,-162,624,619],
 [989,286,502,695,-237,622,619],[1021,268,500,695,-292,613,614],
 [1055,258,499,695,-345,600,607],[1090,252,497,695,-410,584,598],
 [1135,246,495,695,-469,557,571],[1195,241,491,695,-507,501,522],
 [1235,238,488,703,-525,450,467],[1260,237,482,718,-527,409,415],
 [1287,237,470,724,-525,360,361],[1310,239,452,721,-524,322,321],
 [1338,242,440,710,-520,270,263],[1360,248,431,687,-510,223,203],
 [1378,256,415,651,-505,176,153],[1410,270,405,644,-508,101,70],
 [1450,294,390,634,-526,-27,-51],[1488,323,386,627,-540,-158,-169],
 [1514,341,384,648,-561,-251,-267],[1556,344,382,667,-608,-405,-406],
 [1589,346,395,667,-624,-499,-509],[1596,352,400,662,-624,-524,-527],
 [1598,407,430,661,-550,-529,-530],[1618,421,445,650,-585,-574,-570],
 [1633,450,480,622,-624,-612,-613],[1641,494,515,593,-632,-631,-628],
 [1643,523,540,567,-640,-640,-639]]
function shell(){
 const data=[],ids=[]
 let n=0
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],steps=Math.ceil((b[0]-a[0])/8)
  for(let j=0;j<steps+(i===stations.length-1?1:0);j++){
   const [x,top,belt,foot,d0,d1,d2]=a.map((v,k)=>v+(b[k]-v)*j/steps)
   for(let r=0;r<=40;r++){
    const upper=r<=25,v=upper?r/25:(r-25)/15
    const y=upper?top+(belt-top)*v:belt+(foot-belt)*v
    const f=Math.min(1,Math.max(0,(x-852)/105))*Math.max(0,Math.min(1,(1455-x)/136))
    const curve=v+.052*Math.sin(Math.PI*v)-f*.086*Math.sin(2*Math.PI*v)
    const z=upper?d0+(d1-d0)*curve:d1+(d2-d1)*v+Math.sin(v*Math.PI)*10
    data.push(x,y,z)
    if(n&&r){const idx=n*41+r;ids.push(idx-42,idx-41,idx,idx,idx-1,idx-42)}
   }
   n++
  }
 }
 return {data,ids}
}
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
uniform vec2 screen;
uniform vec4 view;
uniform vec3 camera;
uniform int mode;
out vec2 uv;
out float fade;
void main(){
 fade=1.;
 if(mode==0){
  gl_Position=vec4(pos.xy,0.,1.);
  uv=vec2(.5+pos.x*.5,.5-pos.y*.5);
  return;
 }
 float z=pos.z;
 float f=2920.;
 vec2 p=(pos.xy-vec2(1085.,488.))*(f-z)/f;
 float s=sin(camera.x),c=cos(camera.x);
 float u=p.x*c-z*s;
 float d=p.x*s+z*c;
 float a=camera.y;
 float v=p.y*cos(a)-d*sin(a);
 d=d*cos(a)+p.y*sin(a);
 if(mode==2){
  fade=clamp(1.-(215.-p.y)/327.,0.,1.);
  v=407.-p.y-d*sin(a)+12.;
 }
 vec2 xy=vec2(u,v)*f/(f-d);
 xy.x+=camera.z;
 vec2 pix=xy*view.x+view.yz;
 gl_Position=vec4(pix/screen*vec2(2.,-2.)+vec2(-1.,1.),-d/1600.,1.);
 uv=pos.xy/vec2(1672.,941.);
}`
const fragment=`#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
in float fade;
uniform sampler2D dusty;
uniform sampler2D finalPaint;
uniform sampler2D backdrop;
uniform vec2 screen;
uniform vec4 view;
uniform vec3 camera;
uniform int mode;
out vec4 color;
void main(){
 if(mode==0){
  vec2 bg=(uv-.5)*vec2(1.,screen.y/screen.x*1.777);
  bg/=max(1.,screen.y/screen.x*1.777);
  bg=bg*.79+vec2(.59+camera.x*.34,.45);
  vec3 studio=texture(backdrop,bg).rgb;
  vec2 p=(uv*screen-view.yz)/view.x;
  vec2 q=p-vec2(0.,213.);
  float shadow=1.-smoothstep(.35,1.1,length(q/vec2(630.,70.)));
  studio*=1.-shadow*.97;
  color=vec4(studio*.79,1.);
  return;
 }
 vec2 t=uv;
 if(mode==2)t.x+=.002*sin(gl_FragCoord.y*.78)*(.5+sin(gl_FragCoord.y*.15));
 float x=gl_FragCoord.x/screen.x;
 vec3 before=texture(dusty,t).rgb;
 vec3 after=texture(finalPaint,t).rgb;
 vec3 surface=mix(before,after,step(view.w,x));
 float gloss=smoothstep(.17,.90,surface.g);
 float sweep=exp(-160.*pow(abs(uv.x-.65-camera.x*1.7),2.));
 surface+=vec3(.57,.94,.81)*sweep*gloss*.25;
 float light=exp(-abs(view.w-x)*66.);
 surface+=vec3(.55,1.,.85)*light*.15;
 if(mode==2)color=vec4(surface,.34*fade*fade);
 else color=vec4(surface,1.);
}`
export function createTurntable(canvas,images){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2 unavailable')
 const shader=gl.createProgram()
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const unit=gl.createShader(kind);gl.shaderSource(unit,source);gl.compileShader(unit)
  if(!gl.getShaderParameter(unit,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(unit))
  gl.attachShader(shader,unit);gl.deleteShader(unit)
 }
 gl.linkProgram(shader)
 if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(shader))
 gl.useProgram(shader)
 const uniform=Object.fromEntries(['dusty','finalPaint','backdrop','camera','mode','screen','view'].map(k=>[k,gl.getUniformLocation(shader,k)]))
 images.forEach((img,i)=>{
  const tex=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)
  gl.uniform1i(uniform[['dusty','finalPaint','backdrop'][i]],i)
 })
 function mesh(data,ids){
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW)
  return mode=>{gl.uniform1i(uniform.mode,mode);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,ids.length,gl.UNSIGNED_SHORT,0)}
 }
 const model=shell()
 const car=mesh(model.data,model.ids),room=mesh([-1,-1,0,1,-1,0,-1,1,0,1,1,0],[0,1,2,1,3,2])
 return function render(w,h,p,split,portrait){
  const progress=p*2-1
  const yaw=(portrait?.115:.19)*progress,pitch=.045*progress
  const scale=Math.min(w*(portrait?.617:.805)/1120,h*(portrait?.83:.51)/500)*(1+.85*yaw)
  gl.viewport(0,0,w,h)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(uniform.screen,w,h)
  gl.uniform4f(uniform.view,scale,w*(portrait?.65:.5),h*(portrait?.5:.572),split)
  gl.uniform3f(uniform.camera,yaw,pitch,yaw*51-14)
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);room(0)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);car(2)
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);car(1)
 }
}
