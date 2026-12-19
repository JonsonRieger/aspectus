// O estúdio e as marcas são avaliados no espaço do carro. O relógio é reversível.
export const vCar = /* glsl */ `
attribute float accessibility;
uniform float mirror;
uniform float clock;
varying vec3 P,N,L; varying float ambient;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 vec3 n=normalize(mat3(modelMatrix)*normal);
 P=w.xyz; P.y*=mirror;
 N=n; N.y*=mirror;
 L=position;ambient=accessibility;
 #ifdef PAINT
 float loc=length((P-vec3(.975,.708,1.06))*vec3(4.0,6.5,4.6));
 float dent=.034*exp(-loc*loc*2.)*(1.-smoothstep(.675,.718,clock));
 P.x-=dent;w.x-=dent;
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}
`
export const fCar=/* glsl */`
varying vec3 P,N,L; varying float ambient;
uniform vec3 base;
uniform vec3 eye;
uniform float shine, clock,cut,reflectance,mirror;
uniform vec2 pixels;
uniform sampler2D noiseMap;
float sat(float f){return clamp(f,0.,1.);}
float noise(vec2 q){return texture2D(noiseMap,q).r;}
float field(vec2 q){return noise(q/83.)*.48+noise(q/27.)*.29+noise(q/9.)*.16+.07*noise(q/3.);}
float box(vec2 d,vec2 size,float feather){
 vec2 m=abs(d)-size;
 return 1.-smoothstep(0.,feather,max(m.x,m.y));
}
float stripe(float x,float width,float blur){return 1.-smoothstep(width,width+blur,abs(x));}
float panel(vec3 p,vec3 d,float blur){
 // Construção óptica de janelas, bandeiras, calhas e faixas de inspeção.
 float l=.011;
 vec2 h=p.xz+d.xz*(3.5-p.y)/max(.001,d.y);
 float b=blur*(1.+length(h)*.099);
 if(d.y>.001){
  l+=.048*box(h-vec2(-1.,0.),vec2(3.4,4.8),.4+b*2.);
  l+=8.15*box(vec2(abs(h.x)-2.,h.y),vec2(.106,5.05),.055+b);
  l+=.94*box(vec2(abs(h.x)-2.65,h.y),vec2(.32,4.8),.055+b);
  l+=2.45*box(vec2(h.x,abs(h.y)-3.35),vec2(2.4,.114),.045+b);
  l+=1.6*box(h+vec2(.7,0.),vec2(.54,3.15),.12+b);
 }
 vec3 wx=p+d*(4.9-sign(d.x)*p.x)/max(.001,abs(d.x));
 vec3 wz=p+d*(6.-sign(d.z)*p.z)/max(.001,abs(d.z));
 l+=2.7*box(vec2(wx.z,wx.y-2.95),vec2(4.8,.036),.018+blur);
 l+=.33*box(vec2(wx.z,wx.y-2.45),vec2(4.9,.48),.22+blur);
 l+=2.45*box(vec2(wx.z,wx.y-1.71),vec2(5.4,.064),.055+blur);
 l+=.8*box(vec2(wx.z,wx.y-1.47),vec2(4.6,.045),.036+blur);
 l+=2.1*box(vec2(abs(wz.x)-2.6,wz.y-1.94),vec2(.31,1.68),.1+blur);
 l+=.3*box(vec2(wz.x,wz.y-2.65),vec2(4.1,.76),.66+blur);
 l+=1.2*box(vec2(wz.x,wz.y-2.84),vec2(4.12,.083),.07+blur);
 l+=.23*exp(-abs(d.y-.14)*10.)+.19*exp(-abs(d.y+.064)*24.);
 if(d.y<0.)l+=.082*(.35+smoothstep(.01,.38,p.y))*(1.-exp(d.y*5.));
 return l;
}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 float edge=1.-sat(dot(v,n));
 float fr=pow(edge,4.);
 vec3 r=reflect(-v,n);
 float stepX=gl_FragCoord.x/pixels.x;
 bool compare=cut>=0.;
 float t=compare?(stepX>cut?1.:.0001):clock;
 float soil=0.,suds=0.,water=0.,scratch=0.;
 float sweep=(1.-smoothstep(.79,.87,t))*smoothstep(.6,.667,t);
 vec2 surface=vec2(P.z,P.x*.766+P.y*1.2);
 #if defined(PAINT) || defined(GLASS) || defined(WHEELS)
 float nx=field(surface*24.);
 float speck=noise(surface*1.43);
 float dirt=field(surface*7.2+vec2(P.y*.84,0.));
 float runs=field(surface*vec2(35.,2.));
 float density=.7*dirt+.22*nx+.08*runs;
 float wake=(1.-smoothstep(.12,.73,abs(P.z+1.045)))*(1.-smoothstep(.1,.72,P.y));
 float track=field(surface*vec2(2.9,14.)+vec2(0.,P.z*5.2));
 float stain=density-.286*P.y+.15*(speck-.5)+.057*sin(P.z*5.+P.y*8.)+.10*wake+.34*(track-.45);
 float onset=smoothstep(.242,.45,t)*4.3-1.8;
 float area=1.28-P.y+.195*P.z;
 float trail=area+.37*(nx-.5)+.14*(runs-.5);
 float wetFront=1.8-smoothstep(.392,.629,t)*3.35;
 float soap=smoothstep(-.105,.045,onset-trail);
 float rinsed=smoothstep(-.08,.045,1.-wetFront-trail);
 soil=(1.-soap)*(1.-rinsed)*(.26+.61*smoothstep(.223,.422,stain)+.13*speck);
 suds=soap*(1.-rinsed);
 water=rinsed*(1.-smoothstep(.59,.69,t));
 #ifdef GLASS
 soil*=.27;
 #endif
 #ifdef WHEELS
 soil*=.68;
 #endif
 #ifdef PAINT
 vec2 q=(P.zy-vec2(1.019,.632))*vec2(1.,5.);
 float sc=q.y+.37*q.x+.06*sin(11.*q.x)+.007*speck;
 float scar=stripe(sc,.005,.02)+.47*stripe(sc-.057,.003,.013)+.58*stripe(sc+.11+.16*q.x,.003,.011);
 float buff=smoothstep(.72,.795,t);
 scratch=scar*stripe(q.x,.14,.12)*step(.76,P.x)*(1.-smoothstep(-.03,.036,buff*.63-.238+q.x));
 vec2 uv=(P.zy-vec2(1.06,.708))*vec2(4.6,6.5);
 n=normalize(n-vec3(0.,uv.y,uv.x)*.48*exp(-dot(uv,uv)*2.)*(1.-smoothstep(.675,.718,t))*step(.79,P.x));
 vec2 dropUV=surface*46.,cell=floor(dropUV),a=fract(dropUV)-.5;
 a+=(texture2D(noiseMap,(cell+.5)/256.).gb-.5)*.57;
 float drop=(1.-smoothstep(.075,.144,length(a)))*water;
 n=normalize(n+vec3(a.x,a.y,a.y)*2.6*drop);
 #endif
 #endif
 r=reflect(-v,n);
 float light=panel(P,r,shine+soil*.3);
 float ndl=sat(dot(n,normalize(vec3(-.56,1.,-.34))));
 float soft=.19+.46*ndl+.24*sat(n.y)+.24*sat(dot(n,normalize(vec3(.81,.76,.62))));
 float occl=.28+.72*smoothstep(.03,.84,P.y);
 vec3 white=vec3(.925,.979,1.);
 vec3 c=base*(soft+.25*edge)*occl;
 c+=white*light*reflectance*(.82+fr*.75);
 #ifdef PAINT
 float strip=stripe(P.z+P.y*.48-3.03+(t-.63)*12.7,.026,.038)*sweep;
 float spot=stripe(P.z+P.y*.48-3.03+(t-.63)*12.7,.064,.62)*sweep;
 vec3 paint=vec3(.003,.108,.059);
 float hemi=pow(sat(n.y*.7+.32),2.);
 float pearl=.21*pow(sat(dot(r,normalize(vec3(-1.,1.,-.38)))),13.)+.29*pow(sat(dot(r,normalize(vec3(.3,.62,.96)))),11.);
 c=paint*(.018+.048*soft+.11*hemi+.64*pearl+.22*edge+.21*min(1.,light)+.16*spot)*occl;
 c+=paint*light*.55;
 c+=white*((.038+.23*fr)*light+.009*edge+.005*hemi);
 c+=white*(strip*.87+.065*spot+scratch*.82);
 #endif
 #ifdef GLASS
 c=vec3(.002,.004,.005)+white*(light*(.03+.094*fr)+.003*fr);
 #endif
 #ifdef TIRE
 float along=length(L.yz);
 float ring=sin(832.*along)*.5+.5;
 c=base*(soft+.23*ring+.16*noise(L.yz*3.))*(.64+.44*edge)+white*light*.003;
 #endif
 #ifdef DISC
 float rad=length(L.yz);
 c*=.9+.4*fract(rad*382.);
 c*=.25+.75*smoothstep(.032,.054,length(fract(L.yz*23.)-.5));
 #endif
 #ifdef TAIL
 c=vec3(.23,.001,.003)+min(.7,light*.087)+vec3(.63,.014,.002)*pow(sat(n.z),3.);
 #endif
 #ifdef BEAM
 c=vec3(2.3,2.84,3.6);
 #endif
 #ifdef BADGE
 c=vec3(1.,.54,.004)*(soft+.07)+light*.11;
 #endif
 #if defined(PAINT) || defined(GLASS) || defined(WHEELS)
 vec3 grime=vec3(.245,.164,.091)*(.29+.55*nx+.64*speck)*(.24+.89*soft)*(.36+occl*.67);
 float fleck=smoothstep(.389,.493,stain+.34*(speck-.51));
 c=mix(c,grime,soil*(.205+.727*fleck));
 if(suds>.001){
 float runoff=field(surface*vec2(72.,2.8)-vec2(0.,t*10.));
 float bubbles=.46*nx+.28*speck+.31*runs+.24*(runoff-.5);
 float streaks=sin(surface.y*25.+runoff*4.+t*10.)*.04;
 float pockets=field(surface*8.+vec2(0.,t*10.));
 float film=smoothstep(.265,.59,bubbles+.56*(pockets-.49)+streaks);
 vec3 foam=white*soft*(.23+bubbles*.98)*(.63+.37*occl);
 c=mix(c,foam,suds*film);
 }
 #endif
 // Compressão de realces em espaço linear.
 c=max(c,vec3(0.));
 float ao=clamp(ambient*1.14,0.,1.);
 c*=.065+.935*ao*ao;
 c=pow(1.-exp(-c*1.52),vec3(.547));
 #ifdef GLASS
 gl_FragColor=vec4(c,.82+.15*edge);
 #else
 gl_FragColor=vec4(c,1.);
 #endif
}
`
