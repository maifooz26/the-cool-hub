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
renderer?.setPixelRatio(Math.min(2,devicePixelRatio));
if(renderer)host.append(renderer.domElement);
const time={value:0},power={value:1};
const studio=new T.Scene(),front=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,20);
front.position.z=5;
const ratio={value:1},swing={value:0};
// Project the photographed blade from two fixed pivots. The corners on
// the near end travel farther than the rear ones due to perspective.
const blade=host.querySelector('.vane');
blade.style.backgroundImage='url("'+host.querySelector('img').src+'")';
const pivotL=new T.Vector2(133,761),pivotR=new T.Vector2(1523,699);
const tipL=new T.Vector2(67,834),tipR=new T.Vector2(1488,788);
const referenceL=new T.Vector2(94,683),referenceR=new T.Vector2(1515,587);
const referenceAngle=-2.17;
function hinge(pivot,tip,ref){
 const a=tip.clone().sub(pivot);
 const b=ref.clone().sub(pivot).addScaledVector(a,-Math.cos(referenceAngle)).divideScalar(Math.sin(referenceAngle));
 return theta=>pivot.clone().addScaledVector(a,Math.cos(theta)).addScaledVector(b,Math.sin(theta))
}
const leftEnd=hinge(pivotL,tipL,referenceL),rightEnd=hinge(pivotR,tipR,referenceR);
// Planar perspective map from the unit square to a projected quadrilateral.
function projection(a,b,c,d){
 const m=new T.Matrix3().set(a.x,b.x,d.x,a.y,b.y,d.y,1,1,1);
 const k=new T.Vector3(c.x,c.y,1).applyMatrix3(m.clone().invert());
 return m.multiply(new T.Matrix3().set(k.x,0,0,0,k.y,0,0,0,k.z))
}
const source=projection(pivotL,pivotR,tipR,tipL).invert();
let scale=1;
function swingFlap(theta){
 const l=leftEnd(theta),r=rightEnd(theta);
 const a=projection(pivotL,pivotR,r,l).multiply(source).elements;
 const w=1/a[8];
 const matrix=new T.Matrix4().set(
  a[0]*w,a[3]*w,0,a[6]*w*scale,
  a[1]*w,a[4]*w,0,a[7]*w*scale,
  0,0,1,0,
  a[2]*w/scale,a[5]*w/scale,0,1
 );
 blade.style.transform='matrix3d('+matrix.elements.join(',')+')';
 blade.style.filter='brightness('+(1-.15*Math.sin(theta))+')';
}
for(let layer=0;layer<3;layer++){
 const mist=new T.ShaderMaterial({
  uniforms:{time,power,ratio,swing,layer:{value:layer}},transparent:true,depthWrite:false,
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
    float u=st.x+.009*t*sin(t*11.-time*1.8+layer*3.);
    vec2 q=vec2(20.*u+12.*layer,2.7*t-time*1.2);
    float density=.54*noise(q)+.3*noise(q*2.3)+.16*noise(q*5.);
    float edge=smoothstep(0.,.14,st.x)*smoothstep(0.,.14,1.-st.x);
    float fade=edge*smoothstep(.0,.095,t)*(1.-smoothstep(.14,.96,t));
    vec3 tint=mix(vec3(.21,.74,1.),vec3(.52,.95,1.),smoothstep(.27,.68,density));
    gl_FragColor=vec4(tint,power*fade*(.028+.38*density*density));
   }`,
  vertexShader:`
   uniform float time,layer,ratio,swing;
   varying vec2 st;
   void main(){
    st=uv;
    float u=uv.x,t=uv.y;
    float x=-.373+.68*u;
    float y=.41-ratio*(.386-.024*u+.016*swing);
    float curl=.012*sin(12.*u+6.*t-time*1.4+layer);
    x+=t*((u-.62)*.23-.12+.08*swing+curl)-t*t*.19;
    y-=t*(.44+.03*layer+.045*swing)+curl*t;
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
function resize(){
 const w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return;
 scale=host.getBoundingClientRect().width*.84/1774;
 renderer?.setSize(w,h,false);ratio.value=w/h;
 dirty=true
}
new ResizeObserver(resize).observe(host);resize();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(host);
const clamp=T.MathUtils.clamp;
function frame(ms){
 requestAnimationFrame(frame);
 if(!visible||ms-last<15)return;
 const still=reduced.matches;
 const state=temperature+':'+blowing;
 if(!dirty&&shown===state&&(still||(!blowing&&progress===0)))return;
 const dt=Math.min(.1,(ms-last)*.001);last=ms;
 if(started===undefined)started=ms;
 const t=still?0:(ms-started)*.001;
 shown=state;
 progress=still?Number(blowing):clamp(progress+(blowing?1:-1)*dt*.81,0,1);
 power.value=T.MathUtils.smoothstep(progress,.46,1)*(1-(temperature-18)*.026);
 // Fan speed controls the swing amplitude, never the cooling vent opening.
 const running=T.MathUtils.smoothstep(progress,0,1);
 swing.value=still?0:Math.sin(t*.92)*running;
 swingFlap(.025-.095*running+.27*swing.value);
 time.value=t;
 if(renderer&&!renderer.getContext().isContextLost()){
  renderer.render(studio,front);
  if(dirty)host.classList.add("ready")
 }
 if(dirty)host.classList.add("hinged");
 dirty=false
}
requestAnimationFrame(frame);
})();

