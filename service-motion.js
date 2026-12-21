// Camera-locked scenes. Each mask uses local coordinates in a 512px photo.
const photo=document.createElement('canvas');
photo.width=photo.height=512;
let loadedScene=-1,mechanics;
function renderParts(c,id,t){
 if(mechanics===undefined)mechanics=createMechanics();
 return mechanics?.(c,id,t)
}
function drawService(c,id,t,sheet){
 if(loadedScene!==id){
  photo.getContext('2d').drawImage(sheet,id%3*512,Math.floor(id%6/3)*512,512,512,0,0,512,512);
  loadedScene=id
 }
 const {sin,cos,PI}=Math, tau=2*PI;
 const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
 const pulse=(t,a,b,d)=>ease((t-a)/d)-ease((t-b)/d);
 function mask(path,paint){
  c.save();c.clip(typeof path==='string'?new Path2D(path):path);paint();c.restore()
 }
 function oval(x,y,rx,ry=rx){
  const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);return p
 }
 function pivot(x,y,radians){
  c.translate(x,y);c.rotate(radians);c.translate(-x,-y)
 }
 function light(x,y,r,strength,color='235,245,255'){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+color+','+strength+')');
  g.addColorStop(1,'rgba('+color+',0)');
  c.save();c.globalCompositeOperation='screen';c.fillStyle=g;
  c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function patch(x,y,w,h,dx,dy){
  c.drawImage(photo,x+dx,y+dy,w,h,x,y,w,h)
 }
 // Sample a short exposure of the real impeller, preserving the outer casing.
 function impeller(){
  const angle=13*t+1.7*sin(2*t);
  mask(oval(293.6,190,62.8,63.6),()=>{
   for(let j=0;j<5;j++){
    c.save();pivot(293.6,190,angle-j*.044);
    c.globalAlpha=1/(j+1);c.drawImage(photo,224,120,141,141,224,120,141,141);c.restore()
   }
  });
  mask(oval(294,190,20),()=>c.drawImage(photo,0,0))
 }
 function gauge(x,y,angle,sweep){
  c.save();pivot(x,y,angle);
  // The pivot stays fixed. Restore the face just below the old needle.
  c.translate(x,y);
  mask('M4 -7 L-48 -3 L-48 3 L4 10 Z',()=>{
   c.translate(0,-10);c.translate(-x,-y);pivot(x,y,-angle);c.drawImage(photo,0,0)
  });
  if(sweep===null){c.restore();return}
  c.rotate(sweep);
  mask('M0 -4 L-60 0 L0 4 Z',()=>{
   c.translate(-x,-y);pivot(x,y,-angle);c.drawImage(photo,0,0)
  });
  c.restore();mask(oval(x,y,7),()=>c.drawImage(photo,0,0))
 }
 // The condenser fan is behind the protective grille. Use screen blending
 // so the dark gaps catch reflected light while the metal wires stay visible.
 function condenser(){
  const angle=t*6.7+.4*sin(3*t);
  c.save();c.translate(37,284);c.scale(.716,1);
  const ring=oval(0,0,119);ring.addPath(oval(0,0,33));c.clip(ring,'evenodd');
  c.globalCompositeOperation='screen';c.rotate(angle);
  for(let i=0;i<3;i++){
   c.rotate(tau/3);
   const g=c.createLinearGradient(-48,0,54,0);
   for(const [u,a] of [[0,0],[.33,.11],[.68,.36],[1,0]])g.addColorStop(u,'rgba(120,151,173,'+a+')');
   c.fillStyle=g;c.fill(new Path2D('M-22 -23 Q-57 -51 -18 -125 L70 -101 Q30 -76 15 -21 Z'))
  }
  c.restore()
 }
 // Water accumulates on the lip before detaching. Free fall uses constant
 // acceleration with the exposure sampled over the last few milliseconds.
 function water(x,y,period,offset,scale){
  const u=(t+offset)%period;
  const fall=Math.max(0,u-(period-.27));
  const size=scale*(.18+.82*ease(u/(period-.27)));
  for(let j=0;j<4;j++){
   const age=Math.max(0,fall-j*.002);
   const height=age*age*4700;
   const stretch=1+.42*Math.exp(-age*20);
   c.save();c.globalAlpha=1/(j+1);
   c.translate(x,y+height+size*12);c.scale(size,size*stretch);
   mask(oval(0,0,11,13),()=>c.drawImage(photo,207,318,24,26,-12,-13,24,26));
   c.restore()
  }
 }
 // Articulated swing flap rotating about its rear hinge.
 function louver(x,y,width,height,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle='#6a7276';c.fillRect(0,0,width,height);
  const opening=.76+.24*cos(t*1.55);
  c.scale(1,opening);c.filter='blur(1.3px)';
  c.beginPath();c.rect(0,0,width,height);c.clip();
  c.rotate(-angle);c.translate(-x,-y);c.drawImage(photo,0,0);
  c.restore()
 }
 function remote(){
  const press=pulse(t%2.85,.34,.87,.24);
  // Small thumb movement into the switch, with a moving contact shadow.
  c.save();
  c.translate(-4*press,-8*press);
  const thumb='M265 361 Q269 338 296 341 Q322 338 344 367 L378 413 L365 445 L308 437 Q263 386 265 361 Z';
  c.shadowColor='rgba(34,14,4,.36)';c.shadowBlur=7;c.shadowOffsetY=3;
  c.fillStyle='#935c45';c.fill(new Path2D(thumb));
  mask(thumb,()=>c.drawImage(photo,0,0));
  c.restore()
 }
 c.save();
 switch(id){
  case 0:if(!renderParts(c,id,t))impeller();break;
  case 1:{
   gauge(138,182,.35,null);gauge(294,186,2.135,null);
   if(renderParts(c,id,t))break;
   const response=.31*ease(t/.95)-.23*ease((t-1.36)/1.45)+.052*sin(t*2.8)+.008*sin(23*t);
   gauge(138,182,.35,response);gauge(294,186,2.135,-.77*response);break
  }
  case 2:if(!renderParts(c,id,t))condenser();break;
  case 3:
   louver(227,143,216,12,-.091);
   if(t%5.4>2.15){
    // Reuse the original LCD segments, including their surface reflections.
    patch(201,345,49,87,-46,0)
   }
   break;
  case 4:
   mask('M211 246 L228 246 L235 450 L198 450 Z',()=>patch(195,245,47,210,47,0));
   if(renderParts(c,id,t))break;
   water(218,239,1.05,.18,1.05);water(189,215,1.73,.95,.72);break;
  case 5:{
   const pull=7*(1-cos(t*1.54));
   const panel='M31 113 L398 156 L501 387 L361 419 L121 447 Z';
   mask(panel,()=>c.drawImage(photo,-4,-12));
   c.save();c.translate(.28*pull,pull);
   const glove='M314 414 Q371 396 363 380 Q373 346 406 393 L477 391 L512 438 L512 512 L363 512 L332 455 Z';
   mask(panel,()=>c.drawImage(photo,0,0));mask(glove,()=>c.drawImage(photo,0,0));c.restore();break
  }
  case 6:{
   louver(86,119,332,10,0);
   const rattle=sin(t*53)*(.45+1.65*Math.pow(sin(t*2.6),4));
   mask('M70 100 L432 100 L427 135 L338 135 Q273 116 213 135 L78 135 Z',()=>c.drawImage(photo,0,rattle));
   break
  }
  case 7:remote();break;
  case 8:{
   louver(0,421,412,17,0);
   const dark=pulse(t%2.32,.85,1.31,.13);
   c.globalAlpha=dark*.97;
   const cover=c.createLinearGradient(0,159,0,262);
   for(const [stop,color] of [[0,'#11161d00'],[.2,'#11161d'],[.78,'#10141a'],[1,'#10141a00']])cover.addColorStop(stop,color);
   c.fillStyle=cover;c.fillRect(153,162,265,98);
   break
  }
  case 9:{
   c.save();c.translate(238,376);c.rotate(tau*Math.floor(t*1.6)/12);
   mask(oval(0,0,15),()=>c.drawImage(photo,-238,-376));c.restore();
   mask('M175 216 L392 245 L370 416 L143 392Z',()=>{
    light(132+175*(1-cos(t*1.37)),294,98,.19)
   });break
  }
  case 10:{
   // Meltwater glints along the frozen coil.
   if(renderParts(c,id,t)){light(285+100*sin(t*1.1),236,96,.17);break}
   const phase=t%1.9;
   const y=426+2800*Math.pow(Math.max(0,phase-1.68),2);
   c.save();c.translate(163,y);c.scale(.25+.65*ease(phase/1.65),.24+.79*ease(phase/1.65));
   mask(oval(0,0,8,10),()=>c.drawImage(photo,-161,-424));c.restore();
   light(285+100*sin(t*1.1),236,96,.17);break
  }
  case 11:{
   const theta=.055*sin(t*1.5)-.016*sin(t*3.4);
   // Pivot the inspection torch around the technician's grip.
   mask('M298 252L352 231L370 267L326 285Z',()=>patch(290,226,86,68,2,-32));
   c.save();pivot(292,278,theta);
   mask('M283 261L338 228Q346 225 354 239L359 259L295 289Z',()=>c.drawImage(photo,0,0));
   c.restore();
   mask('M353 150 L495 128 L495 261 L359 280 Z',()=>{
    light(413+11*cos(t*1.5),218+theta*160,76,.69);
    light(413+11*cos(t*1.5),218+theta*160,28,.41)
   });break
  }
 }
 c.restore()
}
