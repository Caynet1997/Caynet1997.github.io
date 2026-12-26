// One viewport-sized WebGL surface behind all content, independent of page length.
;(() => {
  'use strict'
  const common = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float compact;
uniform float gutter;
// Pointer and impact positions use WebGL's bottom-left origin.
uniform vec3 cursor;       // x, y, hover strength
uniform vec3 tap;          // x, y, seconds after release
uniform vec2 trail[6];
uniform float travel;
uniform sampler2D backdrop;
vec2 offsetFrom(vec2 point) {
  return (gl_FragCoord.xy-point*resolution)/resolution.y;
}
const float PI=3.14159265;
mat2 rotate(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.0999,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
             mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
float fbm(vec2 p){
  float h=0.,a=.51;
  for(int i=0;i<5;i++){
    h+=a*noise(p);
    p=mat2(1.64,1.2,-1.2,1.64)*p+17.2;
    a*=.5;
  }
  return h;
}
float disc(float d,float r){
  float edge=1.2/resolution.y;
  return 1.-smoothstep(r-edge,r+edge,d);
}
vec2 scenePoint(float x){
  if (gutter>0.) x=1.-.61*gutter;
  return vec2((gl_FragCoord.x-resolution.x*mix(x,.53,compact))/resolution.y,gl_FragCoord.y/resolution.y);
}
// Frame the subject independently of the sky, with room above for mobile copy.
float subjectScale(float wide,float narrow,float maximum){
  return min(maximum,mix(wide,narrow,compact)*resolution.x/resolution.y);
}
float stars(vec2 uv,float scale,float threshold){
  vec2 u=uv*scale, id=floor(u);
  float h=hash(id);
  vec2 d=fract(u)-.15-.7*vec2(hash(id+4.74),hash(id+8.55));
  float r=length(d)*resolution.y/scale;
  float b=smoothstep(threshold,1.,h)*(.7+.3*sin(time*(.7+h)+34.*h));
  return (1.-smoothstep(.15,1.35,r)+.18*exp(-.7*r))*b;
}
`
  const backgrounds = {
    orbit: `
// Store the expensive cloud field once. The sky drifts beneath the stars.
void main(){
  vec2 sky=scenePoint(.745)-vec2(0.,mix(.566,.465,compact));
  vec2 fog=sky*1.4;
  float clouds=fbm(fog*2.1+1.6*fbm(fog*3.4));
  float dust=fbm(fog*8.+clouds*1.7);
  float lane=exp(-3.5*abs(sky.y-.31*sky.x-.56*(clouds-.5)));
  vec3 col=vec3(.009,.022,.060)+vec3(.037,.055,.129)*clouds;
  col+=lane*mix(vec3(.07,.16,.41),vec3(.68,.35,.20),smoothstep(.37,.79,dust))*
    pow(sat(clouds*1.35),2.)*(dust+.2);
  gl_FragColor=vec4(col,1.);
}
`,
    ink: `
// A landscape wash. Layers are painted from distant ridges toward the shore.
float ridge(float x,float seed){
  vec2 z=vec2(x,seed);
  return .58*noise(z)+.24*noise(z*2.77)+.105*noise(z*6.5)
         +.05*noise(z*15.2)+.023*noise(z*37.)+.012*noise(z*103.);
}
float forest(vec2 p,float seed,float size){
  vec2 t=p/size;
  float key=floor(t.x);
  float rnd=hash(vec2(key,seed));
  float y=t.y/(.52+1.12*rnd);
  float x=abs(fract(t.x)-.5+.1*sin(rnd*16.)*y);
  float needles=.072*noise(vec2(floor(t.x*23.),floor(t.y*74.)));
  float w=(1.-y)*(.43+.16*cos(y*44.+rnd*7.))+needles;
  return (1.-smoothstep(w,w+.04,x))*step(y,1.)*step(-.2,y);
}
void main(){
  vec2 p=scenePoint(.762);
  float level=clamp(.765-.44*resolution.x/resolution.y,.40,.565);
  vec2 subject=(p-vec2(0.,mix(.69,level,compact)))/subjectScale(gutter>0.?min(.49,2.2*gutter):.49,1.01,1.);
  p.x*=mix(1.24,1.52,compact);
  vec2 uv=gl_FragCoord.xy/resolution;
  float x=p.x,y=p.y;
  float grit=hash(gl_FragCoord.xy)-.5;
  float paper=fbm(p*7.)-.52;
  vec3 base=vec3(.965,.935,.851)+vec3(.085,.092,.089)*paper;
  vec3 col=base;
  vec3 pine=vec3(.045,.102,.102);
  vec3 ink=vec3(.085,.202,.211);
  float sun=length(subject);
  col=mix(col,vec3(.825,.245,.136)+.09*paper,disc(sun+.0014*grit,.108));
  float mist=fbm(p*vec2(2.6,17.)+vec2(0.,3.));
  col=mix(col,base,sat((mist-.46)*2.3)*exp(-abs(y-.635)*16.));
  // Ragged mountain crests and streaks of dry pigment.
  float coast=.142;
  float left=smoothstep(-1.05,-.10,x);
  float px=x+.003*grit;
  float brush=fbm(vec2(x*65.+y*12.,y*6.)+paper);
  for(int i=0;i<5;i++){
    float k=float(i);
    float u=px*(4.+k*.39)+2.5*k;
    float h=ridge(u,4.53+k*7.7);
    float bank=smoothstep(.02,.51,abs(x+.11-.055*k));
    float center=.248+.087*bank+.49*h-.069*k;
    center+=.15*smoothstep(.08,.34,x);
    center-=.16*(1.-left)+.126*compact;
    float depth=center-y;
    float slope=h+.4*brush+.33*paper;
    float opacity=(.22+.14*k)*smoothstep(.0,.5,y+.08);
    float fade=smoothstep(-.04,.28+.03*k,depth+(mist-.5)*.28);
    vec3 pigment=mix(ink,pine,sat(.15*k+slope-.55));
    vec3 wash=mix(base,pigment,opacity*(.77+.34*brush+.22*paper));
    wash=mix(wash,base,.85*fade);
    float mask=smoothstep(-.003,.003,depth+.008*(brush-.5));
    if(i>=2)mask=max(mask,forest(vec2(x, -depth),k,.006+k*.002));
    col=mix(col,wash,mask*smoothstep(coast-.006,coast+.01,y));
  }
  if(y<coast){
    float ripple=noise(vec2(x*33.,y*560.));
    float stain=ridge(x*5.+ripple*.062,5.9);
    vec3 river=mix(base,ink,(.09+.35*stain)*(.78+.38*ripple));
    col=mix(river,base,.28*exp(-abs(x)*4.));
    col+=vec3(.06,.056,.042)*step(.82,ripple);
  }
  // Dark forest at the edge of the scroll.
  float shore=ridge(px*4.,.93)*.35+.35*smoothstep(.06,.72,x)-.18;
  float trees=forest(vec2(x,y-shore),15.,.052);
  trees=max(trees,forest(vec2(x+.497,y-shore+.025),.8,.083));
  float near=max(trees,smoothstep(-.002,.003,shore-y));
  col=mix(col,mix(pine,ink,brush)+vec3(.16,.17,.13)*(paper+grit*.32),near*smoothstep(.11,.5,x+shore*.3));
  col=mix(base,col,mix(smoothstep(.1,.61,uv.x),1.,max(compact,1.-smoothstep(.23,.59,y))));
  col+=.041*grit+.017*(noise(p*205.)-.44);
  float water=(1.-near*smoothstep(.11,.5,x+shore*.3))*step(y,coast);
  gl_FragColor=vec4(col,water);
}
`
  }
  const scenes = {
    pixel: `
float glowBug(vec2 v,float radius){
  float d=max(abs(v.x),abs(v.y))/radius;
  return 1.-step(1.,d)+.68*exp(-.85*d);
}
// Half of a nine-column pixel heart, mirrored across the centre.
float heart(vec2 p){
  vec2 cell=floor(p+.5);
  float x=abs(cell.x),y=cell.y;
  if(y>3.||y< -4.||x>4.)return 0.;
  if(y==3.)return step(1.5,x)*step(x,3.);
  if(y==2.)return step(.5,x);
  return step(x,min(4.,y+4.));
}
// A transparent, pixel-aligned firefly pass above the existing artwork.
void main(){
  vec2 p=floor(gl_FragCoord.xy/2.)*2./resolution.y;
  float a=0.;
  for(int i=0;i<2;i++){
    vec2 u=p*(5.+4.*float(i))+vec2(.8,.55)*float(i);
    vec2 id=floor(u); float seed=hash(id+19.);
    vec2 offset=.28*vec2(sin(time*.46+seed*46.),cos(time*.35+seed*32.));
    vec2 d=abs(fract(u)-.5-offset);
    float glow=.5+.5*sin(seed*41.+time*1.25);
    float light=step(.68,seed)*glow*glow;
    a+=light*(step(max(d.x,d.y),.023)+.4*exp(-length(d)*21.));
  }
  vec2 uv=gl_FragCoord.xy/resolution;
  a*=.92*smoothstep(.04,.65,uv.x+compact*.45)*(1.-smoothstep(.74,.98,uv.y));
  if(compact>.5 && uv.y>.58) a+=stars(p,60.,.85)*smoothstep(.58,.84,uv.y);
  vec3 rgb=vec3(1.,.88,.55);
  // Delayed points gather along the mouse path in a swarm of gold and mint.
  if(cursor.z>.005){
    vec2 d=(p-cursor.xy*resolution/resolution.y);
    if(dot(d,d)<.12) {
      for(int i=0;i<6;i++){
        float k=float(i);
        float phase=k*2.4+time*(1.37+.13*k);
        vec2 v=p-trail[i]*resolution/resolution.y;
        vec2 r=(.015+k*.007)*vec2(cos(phase),sin(phase*1.29));
        float g=glowBug(v-r,.0038)*(.77+.23*sin(phase*4.))
               +glowBug(v+r*.76,.0022)*.69;
        rgb=mix(rgb,vec3(.44,1.,.8),sat(g)*mod(k,2.));
        a+=g*cursor.z;
      }
    }
  }
  if(tap.z<1.65){
    float t=tap.z;
    vec2 d=p-tap.xy*resolution/resolution.y;
    if(abs(d.x)<.24 && abs(d.y)<.34) {
      float burst=1.-exp(-t*4.8);
      float fade=1.-smoothstep(.68,1.65,t);
      for(int j=0;j<8;j++){
        float angle=float(j)*PI*.25+.16;
        vec2 v=d-.135*burst*vec2(cos(angle),sin(angle));
        v.y+=.097*t*t;
        float star=glowBug(v,.0045);
        a+=star*fade;
        rgb=mix(rgb,vec3(1.,.97,.46),sat(star));
      }
      for(int j=0;j<3;j++){
        float k=float(j)-1.;
        vec2 v=d-vec2(.084*burst*k+.009*sin(t*6.+k),.034+.135*t-.055*abs(k)*burst);
        float scale=(.0068-.0025*abs(k))*(.52+.48*burst);
        float h=heart(v/scale);
        vec3 red=mix(vec3(1.,.28,.4),vec3(1.,.59,.69),step(.5,abs(k)));
        if(v.x< -scale && v.y>scale)red=vec3(1.,.88,.84);
        rgb=mix(rgb,red,h);
        a+=fade*(h+.29*exp(-length(v)*42.));
      }
    }
  }
  // Premultiply here so even fully transparent pixels carry no additive light.
  float opacity=sat(a);
  gl_FragColor=vec4(rgb*opacity,opacity);
}
`,
    orbit: `
// Tilted ring plane and parallel rays through a slowly turning gas giant.
float tracks(float r){
  if (r<1.15 || r>2.39) return 0.;
  float strips=.35+.5*noise(vec2(r*172.,1.))+.18*sin(r*563.);
  return strips*(smoothstep(1.28,1.36,r)*(1.-smoothstep(1.83,1.87,r))
    +.63*smoothstep(1.91,1.92,r)*(1.-smoothstep(2.24,2.26,r))
    +.25*disc(abs(r-2.32),.015)+.42*disc(abs(r-1.22),.027));
}
vec3 moon(vec3 bg,vec2 q,float radius,vec3 sun){
  q/=radius;
  float d=length(q);
  if((d-1.)*radius*resolution.y>1.3)return bg;
  vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));
  float v=pow(max(0.,dot(n,sun)+.04),.65);
  vec3 surface=vec3(.017,.036,.074)+vec3(.72,.8,.92)*v*(.64+.45*fbm(q*4.));
  return mix(bg,surface,disc(d*radius,radius));
}
void main(){
  vec2 sky=scenePoint(.745)-vec2(0.,mix(.566,.465,compact));
  vec2 p=sky/subjectScale(gutter>0.?min(.346,1.17*gutter):.346,.66,.83);
  vec2 parallax=(cursor.xy-.5)*cursor.z;
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 layer=.95*uv+.025+.016*vec2(sin(.052*time),cos(.043*time))+.012*parallax;
  vec3 col=texture2D(backdrop,layer).rgb;
  col+=vec3(.85,.91,1.)*(stars(sky+.019*parallax,74.,.83)*.85
    +stars(sky+17.+.041*parallax,183.,.92)*.42);
  p-=vec2(.126,.085)*parallax;
  vec2 s=rotate(-.31-.19*parallax.x)*p/.328;
  float d=length(s);
  vec3 sun=normalize(vec3(-.67+.26*parallax.x,.64+.25*parallax.y,.32));
  vec2 flare=p-vec2(-.295,.149);
  float glint=max(.0002,length(flare));
  col+=vec3(.15,.36,.64)*exp(-abs(d-1.)*4.7)*sat(.6+dot(s,sun.xy)*.65);
  col+=vec3(1.,.75,.42)*.008/(glint+.004);
  // A stratified atmosphere, with wind shearing the edges of each band.
  if(d<1.01){
    vec3 n=vec3(s,sqrt(max(0.,1.-d*d)));
    float lat=asin(clamp(n.y*.97-n.z*.22,-1.,1.));
    float lon=atan(n.x,n.z+.04)+time*.024;
    vec2 wind=vec2(lon-.4*sin(lat*8.)+.11*sin(11.*lat+time*.21),lat);
    float warp=fbm(wind*vec2(5.,13.)+.02*time);
    float y=lat+.063*(warp-.5)+.012*sin(lon*9.+lat*4.);
    float strata=fbm(vec2(lon*.76,30.*y));
    float belt=sin(y*17.+strata*2.)*.22+.5*strata+.25;
    vec3 vapor=mix(vec3(.08,.21,.35),vec3(.40,.65,.78),smoothstep(.08,.69,belt));
    vapor=mix(vapor,vec3(.94,.81,.62),smoothstep(.5,.87,belt));
    vapor+=.18*(strata-.5)+.11*(warp-.5);
    float lighting=pow(sat(dot(n,sun)),.68);
    float shade=1.;
    if(n.y<0.){
      float dist=-n.y/sun.y;
      shade-=.63*tracks(length(n.xz+sun.xz*dist));
    }
    vec3 globe=vapor*lighting*shade+vec3(.014,.046,.092)*(1.+strata*.48);
    float edge=pow(1.-n.z,3.)*sat(.18+dot(n,sun)*1.3);
    globe+=vec3(.50,.84,1.)*edge*1.45;
    globe+=vec3(.92,.89,.70)*pow(sat(dot(n,sun)),4.)*.38;
    col=mix(col,globe,disc(d*.328,.328));
  }
  // Near half of the disc passes in front of the planet. Far half is occluded.
  float angle=.237+.139*parallax.y;
  float r=length(vec2(s.x,s.y/angle));
  if(s.y<0.||d>1.){
    vec3 surface=vec3(s.x,0.,-s.y/angle);
    float behind=min(0.,dot(surface,sun));
    float shade=smoothstep(.89,1.07,length(surface-sun*behind));
    vec3 rings=mix(vec3(.35,.53,.68),vec3(1.2,1.02,.76),.5+.45*sin(r*8.));
    rings*=.15+.98*shade;
    col=mix(col,rings,sat(tracks(r)*1.26));
  }
  col=moon(col,p-.108*parallax-vec2(-.54+.02*sin(.1*time),.194+.012*cos(.14*time)),.055,sun);
  col=moon(col,p-.156*parallax-vec2(.448,-.216+.015*sin(.13*time)),.025,sun);
  col+=vec3(1.,.69,.36)*(.34*exp(-glint*13.)+.025/(glint+.008)
    +.34*exp(-abs(flare.y)*310.-abs(flare.x)*6.));
  // A comet descends through the selected point. The tail is tapered in flight space.
  if(tap.z<1.65){
    vec2 path=normalize(vec2(tap.x<.5?1.:-1.,-.51));
    vec2 d=offsetFrom(tap.xy);
    float t=tap.z;
    float head=(t-.38)*.87;
    float along=head-dot(d,path);
    float across=abs(dot(d,vec2(-path.y,path.x)));
    float dist=length(vec2(along,across));
    float life=smoothstep(0.,.13,t)*(1.-smoothstep(.92,1.65,t));
    if(abs(along)<.72 && across<.14){
      float tail=smoothstep(-.01,.012,along)*(1.-smoothstep(.02,.64,along));
      float width=.0018+.014*max(0.,along);
      vec3 ice=vec3(.33,.74,1.);
      float edge=(1.-smoothstep(.08,.14,across))*(1.-smoothstep(.61,.72,abs(along)));
      col+=edge*life*(ice*tail*(.95*exp(-across/width)+.31*exp(-across/(4.*width)))
          +vec3(1.,.91,.76)*(.95*exp(-180.*dist)+.0035/(dist+.0008)));
    }
    if(t>.34){
      float radius=(t-.34)*.24;
      float edge=abs(length(d)-radius);
      col+=vec3(.44,.79,1.)*exp(-edge*310.)*exp(-radius*13.)*.84;
    }
  }
  col*=.96+.04*cos(.25*time);
  col+=(hash(gl_FragCoord.xy)-.5)*.022;
  gl_FragColor=vec4(col,1.);
}
`,
    ink: `
float bird(vec2 p,float t){
  float h=abs(p.x);
  float y=sin(h*2.65)*(.49+.28*sin(t))+.095*h;
  float line=abs(p.y-y);
  return (1.-smoothstep(.01,.115,line))*(1.-smoothstep(.74,1.,h));
}
// Distance along a tapered brush segment, with a little dry-brush scatter.
float stroke(vec2 p,vec2 a,vec2 b,float radius) {
  vec2 d=b-a;
  float u=sat(dot(p-a,d)/max(1e-7,dot(d,d)));
  float r=length(p-a-d*u)/(radius*(1.-.15*u));
  return 1.-smoothstep(.36,1.19,r);
}
void main(){
  vec2 p=scenePoint(.762);
  float level=clamp(.765-.44*resolution.x/resolution.y,.40,.565);
  vec2 subject=(p-vec2(0.,mix(.69,level,compact)))/subjectScale(gutter>0.?min(.49,2.2*gutter):.49,1.01,1.);
  vec2 uv=gl_FragCoord.xy/resolution;
  vec4 wash=texture2D(backdrop,uv);
  vec3 col=wash.rgb;
  vec3 pine=vec3(.045,.102,.102);
  float y=p.y;
  if(y>.14 && y<.77) {
    float mist=noise(p*vec2(3.2,24.)+vec2(.073*time,4.))*noise(p*vec2(1.4,9.)-.031*time);
    float cloud=smoothstep(.14,.29,y)*(1.-smoothstep(.45,.77,y));
    col=mix(col,vec3(.97,.94,.86),mist*cloud*.45);
  }
  if(wash.a>.01){
    float shimmer=noise(vec2(p.x*40.+.37*time,y*570.));
    col+=vec3(.15,.145,.13)*wash.a*(shimmer-.5);
  }
  if(abs(subject.x+.28)<.235 && abs(subject.y)<.23) {
    // Small flight of swifts above the mist.
    for(int j=0;j<6;j++){
      float k=float(j);
      vec2 pos=vec2(-.379+k*.037+.048*sin(time*.13),.032+sin(2.4*k)*.026+.062*abs(k-2.)/3.+.013*sin(time*.29+k));
      col=mix(col,pine,bird((subject-pos)/(.012+.004*cos(k)),time*2.+k*3.)*.96);
    }
  }
  if(cursor.z>.008){
    vec2 d=offsetFrom(cursor.xy);
    if(dot(d,d)<.24){
      vec2 scale=resolution/resolution.y;
      float grit=hash(gl_FragCoord.xy);
      vec2 point=uv*scale+.0017*(grit-.5);
      vec2 prev=cursor.xy*scale;
      float pigment=0.;
      for(int i=0;i<6;i++){
        vec2 next=trail[i]*scale;
        float w=1.-float(i)/6.;
        pigment=max(pigment,stroke(point,prev,next,.002+.009*w)*sqrt(w));
        prev=next;
      }
      pigment*=1.-smoothstep(.025,.24,dot(d,d));
      float bleed=exp(-length(d)*32.);
      col=mix(col,pine,cursor.z*sat(pigment*(.61+.26*grit)+.22*bleed));
    }
  }
  if(tap.z<2.15){
    float t=tap.z;
    vec2 v=offsetFrom(tap.xy);
    float lake=1.-smoothstep(.10,.17,tap.y);
    vec2 d=vec2(v.x,v.y*mix(1.,2.3,lake));
    float r=length(d);
    if(r<.4){
      float spread=1.-exp(-3.8*t);
      float fiber=noise(d*93.)*.32+noise(d*39.)*.41+noise(d*16.)*.27;
      float stain=r+.086*(fiber-.5)*spread;
      float fade=1.-smoothstep(.42,2.15,t);
      float core=1.-smoothstep(.018,.032+spread*.059,stain);
      float rim=abs(stain-(.031+.052*spread));
      float pulse=abs(r-.165*t-.034+.004*fiber);
      float second=abs(r-.116*t-.014+.002*fiber);
      float rings=(.57*exp(-pulse*295.)+.37*exp(-second*350.))*fade;
      float spots=smoothstep(.83,.935,noise(d*143.))*(1.-smoothstep(.068,.14,r))*smoothstep(.06,.10,r);
      float ink=core*(1.06-.42*fiber)+.22*exp(-rim*148.)+.7*spots*spread;
      col=mix(col,pine,sat(ink*fade)*(1.-.74*lake));
      col=mix(col,vec3(.29,.43,.42),sat(rings)*mix(.21,1.,lake));
      col+=vec3(.21,.20,.16)*exp(-abs(pulse-.006)*330.)*fade*lake;
    }
  }
  gl_FragColor=vec4(col,1.);
}
`,
    neon: `
// Sunset, angular ridgelines and a perspective grid on a moving causeway.
float ridge(float x,float seed){
  float f=0.,a=.56;
  for(int i=0;i<5;i++){
    f+=a*mix(hash(vec2(floor(x),seed)),hash(vec2(floor(x)+1.,seed)),fract(x));
    x=x*2.25+41.;a*=.48;
  }
  return f;
}
float line(float d,float w){return 1.-smoothstep(w,w+1.1/resolution.y,abs(d));}
void main(){
  vec2 p=scenePoint(.748);
  p.y-=mix(.409,.34,compact);
  p/=subjectScale(gutter>0.?min(.49,1.64*gutter):.49,.68,.96);
  p.y+=.312;
  const float floorY=.312;
  float steer=(cursor.x-.5)*2.*cursor.z;
  float boost=smoothstep(0.,.12,tap.z)*(1.-smoothstep(.32,1.65,tap.z));
  float corner=max(0.,floorY-p.y);
  p.x-=steer*(.065+.19*corner+.76*corner*corner);
  float x=p.x,y=p.y;
  vec2 q=p-vec2(0.,.57);
  float r=length(q);
  vec3 aqua=vec3(.055,.79,1.);
  vec3 pink=vec3(1.,.051,.52);
  vec3 sky=vec3(.046,.008,.133);
  vec3 col=mix(sky,vec3(.274,.032,.462),smoothstep(.93,1.145,1.67-y));
  col+=vec3(.51,.059,.275)*exp(-abs(y-.351)*7.);
  col+=vec3(.96,.212,.08)*exp(-r*5.);
  if(y>.51)col+=vec3(.97,.47,1.)*(stars(p,38.,.8)+.5*stars(p,90.,.93))*smoothstep(.51,.8,y);
  float wave=q.y+.26;
  float cut=fract(wave*30.-time*.17);
  float bands=smoothstep(.0,.04,cut)*smoothstep(0.,.04,.35+wave*2.35-cut);
  vec3 sun=mix(pink,vec3(1.,.949,.31),smoothstep(.045,.49,wave));
  col=mix(col,sun,disc(r,.25)*mix(bands,1.,smoothstep(.26,.285,wave)));
  col+=vec3(.84,.15,.05)*.28*exp(-abs(r-.25)*23.);
  // Layered, faceted ridges. Each crest has a bright upper edge.
  if (y>floorY && y<.94) for(int i=0;i<3;i++){
    float k=float(i);
    float h=ridge(x*(7.+3.*k)+11.*k,k+8.);
    float ridgeY=floorY+.01+(.11+.41*smoothstep(.09,.66,abs(x)))*h-.031*k;
    float dy=ridgeY-y;
    vec3 m=mix(vec3(.21,.027,.32),vec3(.036,.012,.113),k*.47);
    m+=vec3(.34,.042,.35)*pow(sat(1.-dy*4.),2.)*(.34+.8*h);
    m+=vec3(.48,.05,.14)*exp(-abs(x)*6.);
    m+=vec3(.64,.1,.53)*exp(-abs(dy)*188.);
    col=mix(col,m,smoothstep(-.002,.002,dy));
  }
  float city=hash(vec2(floor(x*91.),.9));
  float top=floorY+.016+city*city*(.033+.09*smoothstep(.04,.39,abs(x)));
  if(y<top && y>=floorY){
    float dots=step(.52,hash(floor(p*vec2(390.,246.))))*step(.53,fract(x*390.))*step(.43,fract(y*246.));
    col=vec3(.066,.018,.14)+.28*dots*mix(pink,aqua,city);
    col+=pink*.77*line(top-y,.001);
  }
  if(y<floorY){
    float z=floorY-y;
    float along=1./(z+.008);
    float across=x*along;
    float halo=exp(-abs(x)*4.);
    col=vec3(.056,.009,.145)+vec3(.36,.015,.23)*halo*exp(-z*4.);
    float row=abs(fract(.47*along+travel*.74)-.5)*pow(z+.008,2.)/.47;
    float column=abs(fract(across*.83)-.5)*(z+.008)/.83;
    float mesh=min(row,column);
    vec3 tint=mix(pink,vec3(.28,.15,1.),smoothstep(.33,1.64,abs(x)));
    col+=(.64*line(mesh,.0006)+.24*exp(-mesh*145.))*tint*smoothstep(.012,.093,z);
    float roadX=abs(x)-(.022+z*1.27);
    col=mix(col,vec3(.049,.009,.113)+pink*.14*halo*exp(-z*2.),1.-smoothstep(-.001,.001,roadX));
    col+=aqua*(line(roadX,.001+.009*z)+.6*exp(-abs(roadX)*130.));
    col+=pink*(line(roadX+.033*z+.009,.001)*.95+.4*exp(-abs(roadX+.02)*94.));
    float stripe=abs(x)-(.01+.28*z);
    col+=vec3(.92,.66,1.)*line(stripe,.014*z)*smoothstep(.05,.15,z)*step(.45,fract(along*.69+travel*1.08));
    col+=pink*.8*exp(-z*46.);
    if(boost>.0) {
      float rush=fract(along*.19+travel*1.43);
      float beam=exp(-57.*abs(roadX+.06*z));
      col+=boost*(aqua*(beam*.76+.11*halo)+pink*.65*beam*rush);
      float ripple=abs(z-tap.z*tap.z*.88);
      col+=boost*vec3(.32,.61,.85)*exp(-ripple*36.);
    }
  }
  col+=vec3(1.,.44,.1)*exp(-abs(y-floorY)*67.-abs(x)*5.);
  // Perspective speed lines sweep outwards from the vanishing point.
  if(boost>.0){
    vec2 v=p-vec2(0.,floorY);
    float dist=length(v);
    float a=atan(v.y,v.x+.00001)*22.;
    float seed=hash(vec2(floor(a),1.5));
    float pos=fract(dist*.87-.97*travel+seed);
    float rush=exp(-abs(fract(a)-.5)*59.)*smoothstep(.71,.98,pos);
    col+=mix(aqua,pink,seed)*rush*boost*smoothstep(.14,.58,dist)*1.5;
    vec2 origin=abs(offsetFrom(tap.xy));
    float wave=abs(origin.x+origin.y-.19*tap.z);
    col+=aqua*exp(-490.*wave)*boost*(1.-smoothstep(.16,.6,tap.z));
  }
  col*=1.-.06*cos(gl_FragCoord.y*PI*.75);
  col+=(hash(gl_FragCoord.xy)-.5)*.025;
  gl_FragColor=vec4(col,1.);
}
`
  }
  const canvas = document.querySelector('#sky')
  if (!canvas) return
  const root = document.documentElement
  const container = canvas.parentElement
  const article = document.querySelector('.inside')
  const panorama = document.querySelector('#panorama')
  const constrained = navigator.connection?.saveData || navigator.deviceMemory <= 2
  const compiled = new Map()
  const vertex = 'attribute vec2 xy; void main(){gl_Position=vec4(xy,0.,1.);}'
  let gl, triangle, program, texture, buffer, layerKey
  let skin, visible=true, lost=false, running=false, reading=false, sleeping=false
  let width=0, height=0, timer=0, frame=0, last=0, due=0, elapsed=0, travel=0
  const target = {x:.5, y:.5, at:-Infinity}
  const cursor = new Float32Array([.5,.5,0])
  const trail = new Float32Array(12)
  const tap = new Float32Array([.5,.5,3])
  let tapped=-Infinity

  function compile(type,source) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      const reason=gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw Error(reason)
    }
    return shader
  }
  function link(key,source) {
    if (compiled.has(key)) return compiled.get(key)
    const p=gl.createProgram()
    try {
      for (const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,common+source]]) {
        const s=compile(kind,src)
        gl.attachShader(p,s)
        gl.deleteShader(s)
      }
      gl.bindAttribLocation(p,0,'xy')
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
      const entry={p}
      for (const name of ['resolution','compact','gutter','time','cursor','tap','travel','trail']) {
        entry[name]=gl.getUniformLocation(p,name==='trail'?'trail[0]':name)
      }
      compiled.set(key,entry)
      return entry
    } catch (err) {
      gl.deleteProgram(p)
      throw err
    }
  }
  function init() {
    if (!gl) gl=canvas.getContext('webgl',{
      alpha:true, antialias:false, depth:false, stencil:false,
      premultipliedAlpha:true, powerPreference:'low-power'
    })
    if (!gl) return false
    if (!triangle) {
      triangle=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,triangle)
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    }
    return true
  }
  function use(pass,w,h,compact,gutter) {
    gl.useProgram(pass.p)
    gl.viewport(0,0,w,h)
    gl.uniform2f(pass.resolution,w,h)
    gl.uniform1f(pass.compact,compact)
    gl.uniform1f(pass.gutter,gutter)
  }
  // Reuse one RGBA texture for the landscape or the diffuse nebula. A pause,
  // overlay or focus change doesn't invalidate a layer with the same framing.
  function paintLayer(w,h,compact,gutter) {
    if (!backgrounds[skin]) return
    if (skin==='orbit') {
      w=Math.ceil(w/2)
      h=Math.ceil(h/2)
    }
    const key=[skin,w,h,compact,gutter].join(':')
    if (layerKey===key) return
    const pass=link(skin+'-base',backgrounds[skin])
    if (!texture) {
      texture=gl.createTexture()
      buffer=gl.createFramebuffer()
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    }
    layerKey=null
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    try {
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Incomplete scene layer')
      use(pass,w,h,compact,gutter)
      gl.drawArrays(gl.TRIANGLES,0,3)
      layerKey=key
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.bindTexture(gl.TEXTURE_2D,texture)
    }
  }
  function size() {
    const rect=canvas.getBoundingClientRect()
    width=rect.width
    height=rect.height
    if (!width || !height) return false
    reading=!!article && !panorama?.open
    const budget=constrained ? 410000 : skin==='pixel' ? 520000 :
      reading ? 680000 : panorama?.open ? 1050000 : 820000
    const scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(budget/(width*height)))
    const w=Math.max(1,Math.round(width*scale)), h=Math.max(1,Math.round(height*scale))
    if (canvas.width!==w || canvas.height!==h) {
      canvas.width=w
      canvas.height=h
    }
    const compact=matchMedia('(max-width:610px)').matches?1:0
    const side=reading ? (width-article.offsetWidth)/2 : 0
    const gutter=side>=112 ? side/width : 0
    paintLayer(w,h,compact,gutter)
    program=link(skin,scenes[skin])
    use(program,w,h,compact,gutter)
    return true
  }

  function release() {
    target.at=-Infinity
  }
  function clearInput() {
    release()
    cursor[2]=0
    tapped=-Infinity
  }
  // Observe the page rather than putting an input-catching canvas over links.
  // Only store the latest sample. No layout reads or WebGL work per movement.
  const ignore='a,button,input,summary,.site-head,footer,.inside,.home section,.hero h1,.hero p'
  function point(event,hit) {
    if (!running || (!hit && event.isPrimary===false) || event.button>0 || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target.closest?.(ignore) || (!hit && event.buttons && !panorama?.open)) {
      release()
      return
    }
    if (hit && (!event.detail || !window.getSelection()?.isCollapsed)) return
    target.x=Math.max(0,Math.min(1,event.clientX/width))
    target.y=Math.max(0,Math.min(1,1-event.clientY/height))
    target.at=performance.now()
    if (cursor[2]<.01 || Math.abs(target.x-cursor[0])+Math.abs(target.y-cursor[1])>.48) {
      cursor[0]=target.x
      cursor[1]=target.y
      for(let i=0;i<trail.length;i+=2) {
        trail[i]=target.x
        trail[i+1]=target.y
      }
    }
    if (hit) {
      tap[0]=target.x
      tap[1]=target.y
      tapped=target.at
    }
    if (sleeping || hit) due=0
    if (timer && (sleeping || hit)) {
      clearTimeout(timer)
      queueFrame()
    }
  }
  document.addEventListener('pointermove',e=>point(e,false),{passive:true})
  document.addEventListener('click',e=>point(e,true),{passive:true})
  document.addEventListener('pointerleave',release)
  document.addEventListener('pointercancel',release)
  window.addEventListener('blur',release)
  function updateInput(now,dt) {
    const follow=1-Math.exp(-dt*(skin==='ink'?38:15))
    const hovering=now-target.at<1150
    cursor[0]+=(target.x-cursor[0])*follow
    cursor[1]+=(target.y-cursor[1])*follow
    cursor[2]+=((hovering?1:0)-cursor[2])*(1-Math.exp(-dt*(hovering?19:5.1)))
    tap[2]=Math.min(3,Math.max(0,(now-tapped)/1000))
    gl.uniform3fv(program.cursor,cursor)
    gl.uniform3fv(program.tap,tap)
    if (program.trail && cursor[2]>.001) {
      const drag=1-Math.exp(-dt*(skin==='ink'?34:15))
      for(let i=trail.length-1;i>=0;i--) {
        trail[i]+=((i<2?cursor[i]:trail[i-2])-trail[i])*drag
      }
      gl.uniform2fv(program.trail,trail)
    }
    if (program.travel) {
      const speed=1+cursor[2]*(cursor[1]*2.4-.65)+5*Math.max(0,1-tap[2]/1.45)
      travel=(travel+dt*speed)%100
      gl.uniform1f(program.travel,travel)
    }
    return hovering || cursor[2]>.015 || tap[2]<2.15
  }
  function queueFrame() {
    timer=0
    frame=requestAnimationFrame(draw)
  }
  function draw(now) {
    frame=0
    if (!running) return
    if (now<due-1.4) return queueFrame()
    const dt=last?Math.min(.26,Math.max(.001,(now-last)/1000)):0
    last=now
    elapsed+=dt
    const engaged=updateInput(now,dt)
    gl.uniform1f(program.time,elapsed)
    gl.drawArrays(gl.TRIANGLES,0,3)
    if (canvas.style.visibility!=='visible') canvas.style.visibility='visible'
    // Sleep between frames instead of polling every display refresh. Motion
    // wakes the next animation frame immediately; never schedule a second loop.
    sleeping=!engaged
    const rate=engaged ? (constrained?22:30) : reading ? 6 : skin==='neon' ? 15 : 12
    due=now+1000/rate
    const wait=due-performance.now()-9
    if (wait>4) timer=setTimeout(queueFrame,wait)
    else queueFrame()
  }
  function refresh() {
    if (timer) clearTimeout(timer)
    if (frame) cancelAnimationFrame(frame)
    running=false
    frame=timer=last=due=0
    const id=root.dataset.skin || 'pixel'
    if (skin!==id || lost) {
      canvas.style.visibility='hidden'
      clearInput()
      elapsed=travel=0
    }
    if (!visible || document.hidden || lost || root.dataset.motion!=='on' ||
        document.querySelector('#viewer[open],#search[open]')) {
      clearInput()
      return
    }
    try {
      if (!init()) {
        root.dataset.graphics='static'
        return
      }
      skin=id
      if (!size()) return
      delete root.dataset.graphics
      running=true
      draw(performance.now())
    } catch(err) {
      console.warn('Shader unavailable',err)
      root.dataset.graphics='static'
      canvas.style.visibility='hidden'
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true
    refresh()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false
    compiled.clear()
    triangle=buffer=texture=layerKey=null
    refresh()
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      if (visible===entry.isIntersecting) return
      visible=entry.isIntersecting
      refresh()
    }).observe(container)
  }
  if ('ResizeObserver' in window) new ResizeObserver(([entry])=>{
    if (width===entry.contentRect.width && height===entry.contentRect.height) return
    if (root.dataset.motion!=='on') canvas.style.visibility='hidden'
    refresh()
  }).observe(container)
  else window.addEventListener('resize',refresh)
  const dialogs = new MutationObserver(()=>{
    clearInput()
    refresh()
  })
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog,{attributes:true,attributeFilter:['open']})
  }
  window.addEventListener('devlog:scene',refresh)
  document.addEventListener('visibilitychange',refresh)
  refresh()
})()
