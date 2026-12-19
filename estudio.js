// A projeção do piso, as sombras de contato e o espelho são calculados na mesma câmera da carroceria.
export const vRoom=`
varying vec2 tc;
void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const fRoom=`
varying vec2 tc;
uniform sampler2D studio,reflectionMap,noiseMap;
uniform vec3 eye;
uniform mat4 unproject;
uniform float clock,cut,advance;
uniform vec2 pixels;
float sat(float f){return clamp(f,0.,1.);}
float blurLine(float d,float k){return exp(-abs(d)*k);}
float contact(vec2 p, vec2 size,float r){
 vec2 d=abs(p)-size;
 float sdf=length(max(d,0.))+min(max(d.x,d.y),0.);
 return 1.-smoothstep(-.05,r,sdf);
}
float noise(vec2 p){return texture2D(noiseMap,p).r;}
void main(){
 vec4 proj=unproject*vec4(tc*2.-1.,1.,1.);
 vec3 dir=normalize(proj.xyz/proj.w-eye);
 float yaw=atan(dir.x,dir.z);
 float x=(yaw-.51)*.53+.625;
 float y=.472+dir.y*1.63;
 float nx=noise(tc*vec2(8.,6.));
 float grad=exp(-pow((tc.x-.72)*2.8,2.)-pow((tc.y-.56)*2.85,2.));
 vec2 wall=vec2(1.-abs(2.*fract(.5*x)-1.),clamp(y,.391,.996));
 vec3 bay=texture2D(studio,wall).rgb;
 vec3 back=mix(vec3(.039,.052,.062),bay,.8);
 back+=vec3(.16,.171,.164)*grad;
 back+=vec3(.054,.071,.066)*exp(-abs(dir.y)*8.);
 float top=smoothstep(.14,.41,dir.y);
 float fog=texture2D(studio,vec2(.52+.43*tc.x,.56+.3*tc.y)).g;
 back+=vec3(.057,.078,.068)*fog;
 // Juntas da parede e linhas de luz no teto do box.
 float line=dir.y-.57+abs(sin((yaw-.21)*1.0))*.374;
 float panel=smoothstep(.14,.44,dir.x);
 float stripe=dir.y+.275*sin(yaw-.45)-.291;
 float beam=(blurLine(stripe,510.)*.91+blurLine(stripe,69.)*.17+blurLine(stripe,17.)*.084)*(1.-smoothstep(.89,1.45,yaw))*smoothstep(.25,.44,yaw);
 float neon=(blurLine(line,320.)*.8+blurLine(line,44.)*.21+blurLine(line,8.)*.094)*panel;
 back+=vec3(.87,1.,.963)*(neon+beam);
 back*=.65+.24*grad;
 vec3 c=back;
 if(dir.y<-.001){
  vec3 floorPos=eye-dir*eye.y/dir.y;
  vec2 g=floorPos.xz;
  float dist=length(eye-floorPos);
  vec2 road=g+vec2(0.,-advance);
  float wet=noise(road*vec2(.21,1.37));
  float grain=noise(road*vec2(1.2,2.));
  vec2 map=vec2(.5+(road.x*.76-road.y*.64)*.092,.202+(road.y*.74+road.x*.63)*.042);
  map=vec2(.41+.56*(1.-abs(2.*fract(.5*map.x)-1.)),.339*(1.-abs(2.*fract(map.y*1.45)-1.)));
  vec3 asphalt=texture2D(studio,map).rgb;
  float pool=1.-smoothstep(.75,5.7,length(g*vec2(.92,.72)));
  vec3 floorCol=asphalt*(.31+.294*pool)+vec3(.015,.023,.027)+(.04*wet+.045*grain)*pool+vec3(.02,.037,.03)*grad;
  floorCol+=vec3(.036,.041,.038)*pool;
  vec2 wheels=vec2(abs(g.x)-.834,min(abs(g.y-1.495),abs(g.y+1.155)));
  float car=contact(g,vec2(.68,1.82),.82);
  float wide=contact(g,vec2(.48,1.56),1.68);
  float rubber=contact(wheels,vec2(.126,.083),.21);
  float sh=(1.-.49*wide)*(1.-.78*car)*(1.-.96*rubber);
  vec2 rv=tc+vec2((wet-.5)*.004,(grain-.5)*.009+(wet-.43)*.006);
  vec4 ref=texture2D(reflectionMap,rv,1.05);
  vec3 fl=floorCol*sh;
  fl+=ref.rgb*(.26+.34*wet)*(1.-.7*rubber);
  fl*=1.-.27*ref.a;
  float sky=smoothstep(7.5,17.,dist);
  c=mix(fl,back,sky);
 }
 c+=.009*(nx-.5);
 gl_FragColor=vec4(max(vec3(0.),c),1.);
}`
