(()=>{
'use strict';
const host=$('#model'),T=window.THREE;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!T)return;
let renderer;
try{
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
}catch(e){
 renderer=null;
}
if(renderer)host.append(renderer.domElement);
const time={value:0},power={value:1};
const studio=new T.Scene(),front=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,20);
front.position.z=5;
const swing={value:0};
// Shared by the moulded blade, its contact shadow and the air stream.
// Project a curved 37 px chord around the photographed hinge. The right
// end is nearer the camera and projects a little larger than the left.
const profile=`
 uniform float swing;
 vec3 bladePoint(float u, float v){
  vec2 pivot=mix(vec2(887.,262.),vec2(1301.,230.),u);
  float a=radians(26.+31.*swing);
  float depth=v*mix(37.,39.,u);
  float camber=3.6*v*(1.-v);
  float z=depth*cos(a)-camber*sin(a);
  float y=depth*sin(a)+camber*cos(a);
  vec2 p=pivot+vec2(mix(-.392,-.19,u)*z, y+.035*z);
  return vec3(p.x/1774.-.5,.5-p.y/887.,z/1774.);
 }
`;
// A soft shadow covers the fixed edge of the open vent in the source photo.
// The small change in depth at the front lip catches light from the window.
function vaneSurface(shadow){
 const material=new T.ShaderMaterial({
  uniforms:{swing},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:profile+`
   varying vec2 st;
   void main(){
    st=uv;
    float u=uv.x,v=uv.y;
    vec3 p=bladePoint(u,v);
    ${shadow?`
    // Cast the end shadow onto the fixed left cheek as the blade pivots away.
    float endShade=min(1.,v*2.55)*(3.+9.*swing);
    p.x-=endShade*(1.-smoothstep(.0,.12,u))/1774.;
    p.y-=v*(4.+5.*swing)/887.;
    `:`
    float bevel=smoothstep(.93,1.,v);
    p.y-=bevel*1.2/887.;
    p.z+=bevel*.001;
    `}
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform float swing;
   varying vec2 st;
   void main(){
    float u=st.x,v=st.y;
    float edge=min(u,1.-u);
    ${shadow?`
    float fade=1.-smoothstep(.53,1.,v);
    gl_FragColor=vec4(.16,.13,.11,.75*fade*smoothstep(0.,.009,edge));
    `:`
    float light=.97-.12*u-.10*swing;
    light-=.28*pow(1.-v,3.)+.14*(1.-smoothstep(.0,.018,edge));
    light+=.08*smoothstep(.4,.91,v);
    light+=.095*exp(-pow(abs(v-.9)*26.,2.));
    light-=.31*smoothstep(.935,.995,v);
    vec3 ivory=mix(vec3(1.,.956,.90),vec3(.95,.92,.875),swing*.48);
    gl_FragColor=vec4(ivory*light,1.);
    `}
   }`
 });
 material.forceSinglePass=true;
 const surface=new T.Mesh(new T.PlaneGeometry(1,1,24,40),material);
 surface.frustumCulled=false;
 surface.renderOrder=shadow?1:2;
 studio.add(surface);
}
vaneSurface(true);
vaneSurface(false);
for(let layer=0;layer<3;layer++){
 const mist=new T.ShaderMaterial({
  uniforms:{time,power,swing,layer:{value:layer}},transparent:true,depthWrite:false,
  fragmentShader:`
   varying vec2 st;
   uniform float time,layer,power;
   float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
   }
   float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    float t=st.y;
    float u=st.x+.012*t*sin(t*10.-time*1.5+layer*2.);
    vec2 q=vec2(15.*u+14.*layer,2.2*t-time*.84);
    float density=.58*noise(q)+.3*noise(q*2.)+.12*noise(q*4.);
    float edge=smoothstep(0.,.095,st.x)*smoothstep(0.,.095,1.-st.x);
    float fade=edge*smoothstep(0.,.072,t)*(1.-smoothstep(.33,1.,t));
    // Fine highlights follow the same widening paths as the diffuse cool air.
    float phase=u*54.+.42*sin(t*6.-time*1.65+layer*2.+u*15.);
    float strand=pow(.5+.5*cos(phase),65.)*smoothstep(.32,.75,density);
    vec3 tint=mix(vec3(.23,.77,1.),vec3(.91,1.,1.),smoothstep(.26,.76,density+strand*.4));
    gl_FragColor=vec4(tint,power*fade*(.024+.3*density*density+.105*strand));
   }`,
  vertexShader:profile+`
   uniform float time,layer;
   varying vec2 st;
   void main(){
    st=uv;
    float u=uv.x,t=uv.y;
    // The initial width and slope match the opening, then the stream fans
    // out towards the window, sofa and lamp in the foreground.
    float side=u-.5;
    float curl=.022*sin(9.*u+5.*t-time*1.28+layer);
    vec3 lip=bladePoint(u,1.);
    float x=lip.x,y=lip.y;
    x+=t*(side*(.69+.11*layer+.68*t)-.17-.14*t+.045*swing+curl);
    y-=t*(.80+.096*layer+.046*swing-.98*side*side+curl);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,t*.8+layer*.12,1.);
   }`
 });
 mist.side=T.DoubleSide;mist.forceSinglePass=true;
 const plume=new T.Mesh(new T.PlaneGeometry(1,1,40,36),mist);plume.frustumCulled=false;studio.add(plume)
}
renderer?.domElement.addEventListener('webglcontextlost',event=>{
 event.preventDefault();host.classList.remove('ready');dirty=true
});
renderer?.domElement.addEventListener('webglcontextrestored',()=>{dirty=true});
let last=0,shown='',visible=true,started,dirty=true,progress=1;
let rampStart=0,rampFrom=1;
// Use elapsed time so the vent settles even on devices rendering only a few frames a second.
$('#fan').addEventListener('click',()=>{
 rampFrom=progress;
 rampStart=performance.now();
 dirty=true;
});
function resize(){
 const w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return;
 renderer?.setPixelRatio(Math.min(2,devicePixelRatio,2048/w));
 renderer?.setSize(w,h,false);
 dirty=true
}
new ResizeObserver(resize).observe(host);resize();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(host);
const clamp=T.MathUtils.clamp;
function frame(ms){
 requestAnimationFrame(frame);
 if(!visible||ms-last<24)return;
 const still=reduced.matches;
 const state=temperature+':'+blowing+':'+still;
 if(!dirty&&shown===state&&(still||(!blowing&&progress===0)))return;
 last=ms;
 if(started===undefined)started=ms;
 const t=still?0:(ms-started)*.001;
 shown=state;
 const elapsed=Math.max(0,ms-rampStart)*.001;
 progress=still?Number(blowing):clamp(rampFrom+(blowing?1:-1)*elapsed*.81,0,1);
 power.value=T.MathUtils.smoothstep(progress,.46,1)*(1-(temperature-18)*.026);
 // Fan speed controls the swing amplitude, never the cooling vent opening.
 const running=T.MathUtils.smoothstep(progress,0,1);
 // A geared motor coasts into each reversal. A stopped fan leaves the vent open.
 swing.value=still?0:(.5-.5*Math.cos(t*.82))*running;
 time.value=t;
 if(renderer&&!renderer.getContext().isContextLost()){
  renderer.render(studio,front);
  if(dirty)host.classList.add("ready")
 }

 dirty=false
}
requestAnimationFrame(frame);
})();

