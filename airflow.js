// Project a rotating impeller into a stream of particles as the visitor scrolls.
// The camera is a function of page position, so reversing the scroll retraces the scene.
(()=>{
 const surface=document.getElementById('airflow');
 const ctx=surface.getContext('2d');
 if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sections=[...document.querySelectorAll('.sky,section,footer')];
 const tau=Math.PI*2;
 let width,height,anchors,queued=false;
 const palette=['#1873c2','#e87623','#00a6d5','#0859ad'];
 // Seed the blade surfaces, bearings and housing once.
 let seed=8421;
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const cloud=Array.from({length:2800},(_,i)=>{
  const r=random(),u=random(),v=random(),blade=i%6;
  const ring=i%5===0,hub=i%13===0;
  const radius=ring?[1.02,1.07,1.095][i%3]:hub ? .16*Math.sqrt(r):.18+.79*Math.sqrt(r);
  const angle=ring||hub?u*tau:blade*tau/6+.49*r+.61*(u-.5)*Math.sin(.14+Math.PI*.85*r)**.55;
  return {x:radius*Math.cos(angle),y:radius*Math.sin(angle),z:ring?0:(u-.5)*.28*radius,
   ring,phase:v*tau,spread:random(),depth:random(),size:.6+random()*1.35};
 });
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 function resize(){
  width=innerWidth;height=innerHeight;
  const ratio=Math.min(1.5,devicePixelRatio||1);
  surface.width=Math.round(width*ratio);surface.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  anchors=sections.map(el=>el.getBoundingClientRect().top+scrollY+el.offsetHeight*.5-height*.5);
  anchors[0]=0;
  anchors[anchors.length-1]=Math.max(1,document.documentElement.scrollHeight-height);
  for(let i=1;i<anchors.length-1;i++)anchors[i]=Math.max(anchors[i-1]+1,Math.min(anchors[i],anchors.at(-1)-(anchors.length-i)*30));
  schedule()
 }
 function paint(){
  queued=false;
  ctx.clearRect(0,0,width,height);
  if(reduced.matches||document.hidden)return;
  const y=Math.max(0,scrollY);
  let i=0;
  while(i<anchors.length-2&&y>anchors[i+1])i++;
  const f=clamp((y-anchors[i])/Math.max(1,anchors[i+1]-anchors[i]));
  const step=i+f, t=smooth(f);
  // Keep the densest parts in the margins when text is in view.
  const xs=[.82,.49,.11,.92,.83,.05,.89],ys=[.46,.46,.52,.36,.6,.54,.34];
  const cx=width*mix(xs[i],xs[i+1],t),cy=height*mix(ys[i],ys[i+1],t);
  const small=width<700;
  const radius=Math.min(width*(small ? .48:.245),height*.46);
  const fly=Math.sin(Math.PI*f)**2;
  const cloudMix=smooth((fly-.08)/.78);
  const spin=step*1.31,co=Math.cos(spin),si=Math.sin(spin);
  const yaw=.46*Math.cos(step*1.51),tilt=Math.sin(yaw),face=Math.cos(yaw);
  const size=radius*(1+fly*1.46);
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,size*1.5);
  glow.addColorStop(0,'rgba(109,197,255,.23)');glow.addColorStop(.6,'rgba(40,177,226,.19)');glow.addColorStop(1,'rgba(40,177,226,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
  // Thin curved streamlines emerge between sections as the impeller opens.
  ctx.save();
  ctx.globalAlpha=cloudMix*(small ? .13:.21);
  ctx.strokeStyle='#1a7dcc';
  ctx.lineWidth=.9;
  for(let line=0;line<14;line++){
   ctx.beginPath();
   for(let n=0;n<=90;n++){
    const x=n/90,phase=(x-.5)*6+step*2.65+line*.09;
    const yy=.51+.16*Math.sin(phase)+(line-7)*.006;
    ctx.lineTo(x*width,yy*height)
   }
   ctx.stroke()
  }
  ctx.restore();
  ctx.globalAlpha=small ? .23:.35;
  const n=small?1500:cloud.length;
  for(let k=0;k<4;k++){
   ctx.fillStyle=palette[k];ctx.beginPath();
   for(let j=k;j<n;j+=4){
    const p=cloud[j];
    const x=p.ring?p.x:p.x*co-p.y*si;
    const v=p.ring?p.y:p.x*si+p.y*co;
    const z=x*tilt+p.z*face;
    const projection=1/(1.08-z*.47-fly*.33);
    const travel=(p.spread*2-1)*1.32;
    const wave=Math.sin(travel*3+step*2.65+p.depth*1.4);
    const a=cloudMix*(.91+.09*p.depth);
    const px=mix(cx+size*(x*face-p.z*tilt)*projection,width*(.5+travel*.65),a);
    const py=mix(cy+size*v*projection,height*(.51+wave*.16+Math.sin(p.phase)*.09*p.depth),a);
    if(px<0||py<0||px>width||py>height)continue;
    const d=p.size*(small ? .78:1.03)*projection;
    ctx.rect(px,py,d,d)
   }
   ctx.fill()
  }
  ctx.globalAlpha=1;
 }
 function schedule(){
  if(!queued&&!reduced.matches){queued=true;requestAnimationFrame(paint)}
 }
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',resize);
 const observer=new ResizeObserver(resize);
 sections.forEach(el=>observer.observe(el));
 resize()
})();
