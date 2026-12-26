// One viewport-sized WebGL surface behind all content, independent of page length.
;(() => {
  'use strict'
  const common = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float compact;
uniform float gutter;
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
  const scenes = {
    pixel: `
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
  a+=compact*stars(p,60.,.85)*smoothstep(.58,.84,uv.y);
  gl_FragColor=vec4(1.,.88,.55,sat(a));
}
`,
    orbit: `
// Tilted ring plane and parallel rays through a slowly turning gas giant.
float tracks(float r){
  float strips=.35+.5*noise(vec2(r*172.,1.))+.18*sin(r*563.);
  return strips*(smoothstep(1.28,1.36,r)*(1.-smoothstep(1.83,1.87,r))
    +.63*smoothstep(1.91,1.92,r)*(1.-smoothstep(2.24,2.26,r))
    +.25*disc(abs(r-2.32),.015)+.42*disc(abs(r-1.22),.027));
}
vec3 moon(vec3 bg,vec2 q,float radius,vec3 sun){
  q/=radius;
  float d=length(q);
  vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));
  float v=pow(max(0.,dot(n,sun)+.04),.65);
  vec3 surface=vec3(.017,.036,.074)+vec3(.72,.8,.92)*v*(.64+.45*fbm(q*4.));
  return mix(bg,surface,disc(d*radius,radius));
}
void main(){
  vec2 sky=scenePoint(.745)-vec2(0.,mix(.566,.465,compact));
  vec2 p=sky/subjectScale(gutter>0.?min(.346,1.17*gutter):.346,.66,.83);
  vec2 fog=sky*1.4+vec2(.016*time,.004*time);
  float clouds=fbm(fog*2.1+1.6*fbm(fog*3.4));
  float dust=fbm(fog*8.+clouds*1.7);
  float lane=exp(-3.5*abs(sky.y-.31*sky.x-.56*(clouds-.5)));
  vec3 col=vec3(.009,.022,.060)+vec3(.037,.055,.129)*clouds;
  col+=lane*mix(vec3(.07,.16,.41),vec3(.68,.35,.20),smoothstep(.37,.79,dust))*
    pow(sat(clouds*1.35),2.)*(dust+.2);
  col+=vec3(.85,.91,1.)*(stars(sky,74.,.83)*.85+stars(sky+17.,183.,.92)*.42);
  vec2 s=rotate(-.31)*p/.328;
  float d=length(s);
  vec3 sun=normalize(vec3(-.67,.64,.32));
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
  float r=length(vec2(s.x,s.y/.237));
  if(s.y<0.||d>1.){
    vec3 surface=vec3(s.x,0.,-s.y/.237);
    float behind=min(0.,dot(surface,sun));
    float shade=smoothstep(.89,1.07,length(surface-sun*behind));
    vec3 rings=mix(vec3(.35,.53,.68),vec3(1.2,1.02,.76),.5+.45*sin(r*8.));
    rings*=.15+.98*shade;
    col=mix(col,rings,sat(tracks(r)*1.26));
  }
  col=moon(col,p-vec2(-.54+.02*sin(.1*time),.194+.012*cos(.14*time)),.055,sun);
  col=moon(col,p-vec2(.448,-.216+.015*sin(.13*time)),.025,sun);
  col+=vec3(1.,.69,.36)*(.34*exp(-glint*13.)+.025/(glint+.008)
    +.34*exp(-abs(flare.y)*310.-abs(flare.x)*6.));
  col*=.96+.04*cos(.25*time);
  col+=(hash(gl_FragCoord.xy)-.5)*.022;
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
float bird(vec2 p,float t){
  float h=abs(p.x);
  float y=sin(h*2.65)*(.49+.28*sin(t))+.095*h;
  float line=abs(p.y-y);
  return (1.-smoothstep(.01,.115,line))*(1.-smoothstep(.74,1.,h));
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
  float mist=fbm(p*vec2(2.6,17.)+vec2(time*.039,3.));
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
    float ripple=noise(vec2(x*33.+time*.28,y*560.));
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
  // Small flight of swifts above the mist.
  for(int j=0;j<6;j++){
    float k=float(j);
    vec2 pos=vec2(-.379+k*.037+.048*sin(time*.13),.032+sin(2.4*k)*.026+.062*abs(k-2.)/3.+.013*sin(time*.29+k));
    col=mix(col,pine,bird((subject-pos)/(.012+.004*cos(k)),time*2.+k*3.)*.96);
  }
  col=mix(base,col,mix(smoothstep(.1,.61,uv.x),1.,max(compact,1.-smoothstep(.23,.59,y))));
  col+=.041*grit+.017*(noise(p*205.)-.44);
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
  float x=p.x,y=p.y;
  const float floorY=.312;
  vec2 q=p-vec2(0.,.57);
  float r=length(q);
  vec3 aqua=vec3(.055,.79,1.);
  vec3 pink=vec3(1.,.051,.52);
  vec3 sky=vec3(.046,.008,.133);
  vec3 col=mix(sky,vec3(.274,.032,.462),smoothstep(.93,1.145,1.67-y));
  col+=vec3(.51,.059,.275)*exp(-abs(y-.351)*7.);
  col+=vec3(.96,.212,.08)*exp(-r*5.);
  col+=vec3(.97,.47,1.)*(stars(p,38.,.8)+.5*stars(p,90.,.93))*smoothstep(.51,.8,y);
  float wave=q.y+.26;
  float cut=fract(wave*30.-time*.17);
  float bands=smoothstep(.0,.04,cut)*smoothstep(0.,.04,.35+wave*2.35-cut);
  vec3 sun=mix(pink,vec3(1.,.949,.31),smoothstep(.045,.49,wave));
  col=mix(col,sun,disc(r,.25)*mix(bands,1.,smoothstep(.26,.285,wave)));
  col+=vec3(.84,.15,.05)*.28*exp(-abs(r-.25)*23.);
  // Layered, faceted ridges. Each crest has a bright upper edge.
  for(int i=0;i<3;i++){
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
  if(y<top){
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
    float row=abs(fract(.47*along+time*.74)-.5)*pow(z+.008,2.)/.47;
    float column=abs(fract(across*.83)-.5)*(z+.008)/.83;
    float mesh=min(row,column);
    vec3 tint=mix(pink,vec3(.28,.15,1.),smoothstep(.33,1.64,abs(x)));
    col+=(.64*line(mesh,.0006)+.24*exp(-mesh*145.))*tint*smoothstep(.012,.093,z);
    float roadX=abs(x)-(.022+z*1.27);
    col=mix(col,vec3(.049,.009,.113)+pink*.14*halo*exp(-z*2.),1.-smoothstep(-.001,.001,roadX));
    col+=aqua*(line(roadX,.001+.009*z)+.6*exp(-abs(roadX)*130.));
    col+=pink*(line(roadX+.033*z+.009,.001)*.95+.4*exp(-abs(roadX+.02)*94.));
    float stripe=abs(x)-(.01+.28*z);
    col+=vec3(.92,.66,1.)*line(stripe,.014*z)*smoothstep(.05,.15,z)*step(.45,fract(along*.69+time*1.08));
    col+=pink*.8*exp(-z*46.);
  }
  col+=vec3(1.,.44,.1)*exp(-abs(y-floorY)*67.-abs(x)*5.);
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
  const vertex = 'attribute vec2 xy; void main(){gl_Position=vec4(xy,0.,1.);}'
  let gl, triangle, program, drawn, frame=0, last=0, elapsed=0, visible=true, lost=false
  const compiled = new Map()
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
  function prepare(id) {
    if (!gl) {
      gl = canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'low-power'})
      if (!gl) return false
    }
    if (!triangle) {
      triangle=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,triangle)
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    }
    if (!compiled.has(id)) {
      const p=gl.createProgram()
      for (const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,common+scenes[id]]]) {
        const s=compile(kind,src)
        gl.attachShader(p,s)
        gl.deleteShader(s)
      }
      gl.bindAttribLocation(p,0,'xy')
      gl.linkProgram(p)
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)) {
        const reason=gl.getProgramInfoLog(p)
        gl.deleteProgram(p)
        throw Error(reason)
      }
      const uniform=name=>gl.getUniformLocation(p,name)
      compiled.set(id,{p,resolution:uniform('resolution'),time:uniform('time'),compact:uniform('compact'),gutter:uniform('gutter')})
    }
    program=compiled.get(id)
    gl.useProgram(program.p)
    return true
  }
  const article = document.querySelector('.inside')
  const panorama = document.querySelector('#panorama')
  function size() {
    const {width,height}=canvas.getBoundingClientRect()
    if (!width || !height) return
    const factor=Math.min(devicePixelRatio||1,1.75,Math.sqrt(1050000/(width*height)))
    const w=Math.round(width*factor),h=Math.round(height*factor)
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h)
    gl.uniform2f(program.resolution,w,h)
    gl.uniform1f(program.compact,matchMedia('(max-width: 610px)').matches?1:0)
    // On wider reading layouts, frame the focal point beside the text.
    const side = article && !panorama?.open ? (width-article.offsetWidth)/2 : 0
    gl.uniform1f(program.gutter,side>=112 ? side/width : 0)
  }
  function draw(now) {
    const interval = article && !panorama?.open ? 79 : 39
    if (!last || now-last>=interval) {
      if(last) elapsed+=Math.min(now-last,120)/1000
      gl.uniform1f(program.time,elapsed)
      gl.drawArrays(gl.TRIANGLES,0,3)
      canvas.style.visibility='visible'
      last=now
    }
    frame=requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame=last=0
    const id=root.dataset.skin || 'pixel'
    if(drawn!==id || lost) canvas.style.visibility='hidden'
    if (!visible || document.hidden || lost || root.dataset.motion!=='on' ||
        document.querySelector('#viewer[open],#search[open]')) return
    try {
      if (!prepare(id)) {
        root.dataset.graphics='static'
        return
      }
      delete root.dataset.graphics
      if (drawn!==id) elapsed=0
      drawn=id
      size()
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
    triangle=null
    refresh()
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      refresh()
    }).observe(container)
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    if (root.dataset.motion!=='on') canvas.style.visibility='hidden'
    refresh()
  }).observe(container)
  else window.addEventListener('resize',refresh)
  const dialogs = new MutationObserver(refresh)
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog,{attributes:true,attributeFilter:['open']})
  }
  window.addEventListener('devlog:scene',refresh)
  document.addEventListener('visibilitychange',refresh)
  refresh()
})()
