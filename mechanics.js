// One transparent renderer for the moving mechanical parts in the active slide.
// Orthographic units correspond to the original 512px image coordinates.
function createMechanics(){
 const T=window.THREE;
 if(!T)return null;
 let renderer;
 try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 }catch{return null}
 renderer.setSize(512,512,false);
 const camera=new T.OrthographicCamera(0,512,512,0,1,1200);
 camera.position.z=600;
 const scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xe6f5ff,0x778aab,1.7));
 const key=new T.DirectionalLight(0xffffff,2.5);
 key.position.set(-3,5,4);scene.add(key);
 const groups={};
 for(const id of [0,1,2,4,10]){
  groups[id]=new T.Group();scene.add(groups[id])
 }
 function mesh(parent,geo,material,x=0,y=0,z=0){
  const m=new T.Mesh(geo,material);
  m.position.set(x,y,z);parent.add(m);return m
 }
 const matte=new T.MeshStandardMaterial({color:0x202c35,roughness:.48,metalness:.2,side:T.DoubleSide});
 const cap=new T.MeshStandardMaterial({color:0x415369,roughness:.38,metalness:.32});
 function fan(parent,count,radius,hub){
  const rotor=new T.Group();parent.add(rotor);
  const g=new T.PlaneGeometry(1,1,14,16),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i)+.5;
   const r=hub+(radius-hub)*v;
   const a=(u*(.69+.12*v)+.27*v*v)*Math.PI*2/count;
   p.setXYZ(i,r*Math.cos(a),r*Math.sin(a),radius*(u*(.42-.22*v)+.095*Math.cos(u*3)))
  }
  g.computeVertexNormals();
  for(let i=0;i<count;i++)mesh(rotor,g,matte).rotation.z=i*2*Math.PI/count;
  return rotor
 }
 const meter=groups[0];meter.position.set(294,322,0);
 mesh(meter,new T.CircleGeometry(64,70),new T.MeshBasicMaterial({color:0x0a1119}),0,0,-24);
 const impeller=fan(meter,8,62,16);
 const hub=mesh(meter,new T.SphereGeometry(20,36,18),cap,0,0,14);
 hub.scale.z=.34;
 mesh(meter,new T.TorusGeometry(19,1,10,48),matte,0,0,16);
 const motor=groups[2];motor.position.set(37,228,0);motor.scale.x=.71;
 const condenser=fan(motor,3,117,33);
 const needles=[138,294].map((x,i)=>{
  const pointer=new T.Group();groups[1].add(pointer);pointer.position.set(x,i?326:330,0);
  const pin=mesh(pointer,new T.ConeGeometry(3.4,59,10),matte,-26,0);
  pin.rotation.z=Math.PI*.5;
  mesh(pointer,new T.SphereGeometry(6.4,24,16),cap,0,0,2);
  mesh(pointer,new T.SphereGeometry(2,16,10),matte,0,0,8);
  return pointer
 });
 // Fresnel reflections, a cool reflected ceiling and refracted floor light.
 const water=new T.ShaderMaterial({
  transparent:true,
  vertexShader:`
   varying vec3 n;
   void main(){
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 n;
   void main(){
    vec3 N=normalize(n);
    vec3 R=reflect(vec3(0.,0.,-1.),N);
    float rim=pow(1.-clamp(N.z,0.,1.),2.);
    float glint=pow(max(0.,dot(R,normalize(vec3(-.55,.69,.38)))),28.);
    float windowLight=smoothstep(.62,.94,-R.y);
    vec3 col=mix(vec3(.08,.2,.27),vec3(.63,.85,1.),.36-.34*N.y);
    col+=vec3(.89,.96,1.)*(rim+.85*windowLight+glint);
    gl_FragColor=vec4(col,.45+.55*min(1.,glint+rim+windowLight));
   }`
 });
 const bead=new T.SphereGeometry(1,24,20);
 const drops=[mesh(groups[4],bead,water),mesh(groups[4],bead,water),mesh(groups[10],bead,water)];
 function fall(m,x,y,r,u,interval){
  const phase=u%interval;
  const detach=interval-.27;
  const elapsed=Math.max(0,phase-detach);
  const f=T.MathUtils.smoothstep(phase,0,detach);
  const size=r*(.18+.82*f);
  const length=1+.52*f*Math.exp(-elapsed*34);
  m.scale.set(size/Math.sqrt(length),size*length,size);
  m.position.set(x,512-y-size*length-4700*elapsed*elapsed,0)
 }
 return (c,id,t)=>{
  if(!groups[id]||renderer.getContext().isContextLost())return false;
  for(const group of Object.values(groups))group.visible=groups[id]===group;
  impeller.rotation.z=-8.4*t-.82*Math.sin(2*t);
  condenser.rotation.z=-6.7*t-.4*Math.sin(3*t);
  const s=T.MathUtils.smoothstep;
  const pressure=.34*s(t,0,.95)-.26*s(t,1.36,2.8)+.055*Math.sin(t*2.8)+.008*Math.sin(23*t);
  needles[0].rotation.z=-.35-pressure;
  needles[1].rotation.z=-2.135+.77*pressure;
  fall(drops[0],218,236,12,t+.18,1.05);
  fall(drops[1],189,211,8,t+.95,1.73);
  fall(drops[2],163,423,8,t,1.9);
  renderer.render(scene,camera);
  c.save();
  if(id===2){c.globalCompositeOperation='screen';c.globalAlpha=.88}
  c.drawImage(renderer.domElement,0,0);c.restore();
  return true
 }
}
