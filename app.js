const $=selector=>document.querySelector(selector);
const paths={
 tools:'M14 6a6 6 0 0 0-7 7l-5 5 4 4 5-5a6 6 0 0 0 7-7l-4 3-3-3 3-4Z',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 10h18M9 15l2 2 4-4',
 chat:'M21.5 11.75A9.5 9.5 0 0 1 7.6 20.2L2 22l1.7-5.45a9.5 9.5 0 1 1 17.8-4.8ZM8 7.5c-2 2 2 8 7 9l1.5-2-3-1.5-1 1a9 9 0 0 1-3-3l1-1-1.5-3Z',
 phone:'M22 17v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7l.7 3A2 2 0 0 1 9.2 9L8 10.2a16 16 0 0 0 5.8 5.8l1.3-1.3a2 2 0 0 1 2-.5l3.2.8A2 2 0 0 1 22 17Z',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 menu:'M3 5h18M3 12h18M3 19h18',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 fan:'M12 10C6-1 23 0 17 7l-3 4C25 5 24 22 17 16l-4-3C19 24 2 23 8 16l3-4C0 18 1 1 8 7Z'
};
const serviceList=$('.service-list');
const repairs=Array.from(serviceList.children,li=>[li.querySelector('b').textContent,li.querySelector('small').textContent]);
const item=$('#item'),modal=$('dialog');
const form=$('form'), fields=form.elements;
function updateProblem(){
 const other=item.value==='Other AC problem';
 $('#extra').hidden=!other;
 fields.description.disabled=!other;
 fields.description.required=other;
}
item.onchange=updateProblem;
function enquire(problem){
 item.value=problem;
 updateProblem();
 modal.showModal();
 schedule();
 modal.scrollTop=0;
}
repairs.forEach(([title,summary],n)=>{
 item.add(new Option(title));
 const card=document.createElement('button');
 card.className=n<6?'card':'card faults';
 card.innerHTML='<div><b>'+title+'</b><small>'+summary+'</small><i data-icon="arrow"></i></div><div class="service-photo" aria-hidden="true" style="--x:'+n%3*50+'%;--y:'+Math.floor(n%6/3)*100+'%"></div>';
 card.onclick=()=>{if(!swiped){if(n===index)enquire(title);else selectService(n)}};
 $('.slides').append(card)
});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[el.dataset.icon]+'"/></svg>');
const cards=[...document.querySelectorAll('.card')],track=$('.slides');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const film=document.createElement('canvas');
film.width=film.height=512;
const context=film.getContext('2d');
let index=1,hover=false,visible=false,swiped=false,drag=null;
let timer,animation,start,previousFrame=0;
serviceList.remove();track.hidden=false;
const sheets=[0,6].map(i=>{
 const photo=cards[i].querySelector('.service-photo');
 const url=getComputedStyle(photo,'::before').backgroundImage;
 const image=new Image();
 image.src=url.slice(5,-2);
 return image
});
const count=cards.length;
function schedule(){
 clearTimeout(timer);
 cancelAnimationFrame(animation);
 if(motion.matches||!visible||modal.open)return;
 animation=requestAnimationFrame(draw);
 if(!hover&&!$('#services :focus-visible')){
  timer=setTimeout(()=>selectService(index+1),5800)
 }
}
function draw(now){
 if(now-previousFrame<30){animation=requestAnimationFrame(draw);return}
 previousFrame=now;
 context.clearRect(0,0,512,512);
 const sheet=sheets[index<6?0:1];
 if(sheet.naturalWidth)drawService(context,index,(now-start)/1000,sheet);
 animation=requestAnimationFrame(draw)
}
function selectService(next){
 index=(next+count)%count;
 const moveFocus=track.contains(document.activeElement);
 cards.forEach((card,i)=>{
  const d=(i-index+count*1.5)%count-count/2;
  card.style.setProperty('--offset',Math.max(-2,Math.min(2,d)));
  card.classList.toggle('current',!d);
  card.tabIndex=d?-1:0;
  card.setAttribute('aria-hidden',Math.abs(d)>1);
  card.setAttribute('aria-label',(d?'Show ':'Book a repair — ')+repairs[i][0]);
 });
 if(moveFocus)cards[index].focus({preventScroll:true});
 $('#position').textContent=(index+1)+' / '+count;
 $('#position').setAttribute('aria-label',repairs[index][0]+', '+(index+1)+' of '+count);
 context.clearRect(0,0,512,512);
 cards[index].querySelector('.service-photo').append(film);
 start=performance.now();
 schedule()
}
$('#prev').onclick=()=>selectService(index-1);
$('#next').onclick=()=>selectService(index+1);
$('#services').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();selectService(index+(e.key==='ArrowRight'?1:-1))
 }
};
track.onpointerdown=e=>{
 swiped=false;
 if(!e.isPrimary)return;
 drag=[e.clientX,e.clientY];
 clearTimeout(timer);
 e.target.closest('.card')?.setPointerCapture(e.pointerId)
};
track.onpointerup=e=>{
 if(!drag)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){
  swiped=true;selectService(index-Math.sign(dx));setTimeout(()=>swiped=false,300)
 }else schedule()
};
track.onpointercancel=()=>{drag=null;schedule()};
track.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){hover=true;schedule()}};
track.onmouseleave=()=>{hover=false;schedule()};
$('#services').onfocusin=()=>schedule();
$('#services').onfocusout=()=>setTimeout(schedule,0);
modal.addEventListener('close',schedule);
motion.onchange=()=>{context.clearRect(0,0,512,512);schedule()};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(track);
selectService(index);
// Build a continuous ridge with smaller variations at each subdivision.
function mountainPath(profile,seed){
 let d='M0 '+profile[0];
 function trace(x,y,end,height,roughness){
  if(end-x<=3){d+='L'+end+' '+Math.round(height);return}
  seed=(1664525*seed+1013904223)>>>0;
  const m=(x+end)/2;
  const h=(y+height)/2+(seed/4294967296-.5)*roughness;
  trace(x,y,m,h,roughness*.58);
  trace(m,h,end,height,roughness*.58);
 }
 for(let i=1;i<profile.length;i++)trace((i-1)*192,profile[i-1],i*192,profile[i],68);
 return d+'V450H0Z';
}
function buildHorizon(band,index){
 const scene=document.createElement('div');
 scene.className='horizon';
 scene.setAttribute('aria-hidden','true');
 const profiles=[
  [88,48,113,69,142,93,29,118,77],
  [92,128,76,166,191,146,128,59,134],
  [102,184,196,238,223,207,158,137,118],
  [136,201,266,288,312,254,236,163,101]
 ];
 profiles.forEach((profile,i)=>{
  const ridge=document.createElementNS('http://www.w3.org/2000/svg','svg');
  ridge.setAttribute('viewBox','0 0 1536 360');
  ridge.setAttribute('preserveAspectRatio','none');
  const id='mist-'+index+'-'+i;
  const outline=mountainPath(index%2?profile.reverse():profile,935+i*376+index*457);
  ridge.innerHTML='<defs><linearGradient id="'+id+'" x2="0" y2="1">'+
   '<stop stop-color="currentColor"/><stop offset=".78" stop-color="currentColor" stop-opacity=".24"/></linearGradient></defs>'+
   '<path d="'+outline+'" fill="url(#'+id+')"/>';
  scene.append(ridge);
 });
 band.prepend(scene);
}
const bands=[...document.querySelectorAll('.sky,section,footer')];
bands.forEach(buildHorizon);

// Older browsers use the same normalised position as CSS view timelines.
if(!CSS.supports('animation-timeline: view()')){
 let pending=false;
 function paintBackgrounds(){
  pending=false;
  if(motion.matches)return;
  const height=innerHeight;
  const bounds=bands.map(node=>node.getBoundingClientRect());
  bounds.forEach(({top,bottom,height:size},i)=>{
   if(bottom<0||top>height)return;
   const progress=(height-top)/(height+size);
   bands[i].style.setProperty('--progress',progress.toFixed(4));
  });
 }
 function queueBackgrounds(){
  if(pending||motion.matches)return;
  pending=true;
  requestAnimationFrame(paintBackgrounds);
 }
 window.addEventListener('scroll',queueBackgrounds,{passive:true});
 window.addEventListener('resize',queueBackgrounds);
 motion.addEventListener('change',queueBackgrounds);
 queueBackgrounds();
}
$('#close').onclick=()=>modal.close();
function validate(field){
 const value=field.value.trim();
 let error='';
 if(field.required&&!value)error='Please complete this field.';
 else if(field.name==='whatsapp'&&!/^\+?[0-9]{10,15}$/.test(value.replace(/[\s()-]/g,''))){
  error='Enter a WhatsApp number with 10 to 15 digits, including the country code if needed.';
 }
 field.setCustomValidity(error);
}
form.oninput=e=>validate(e.target);
form.onsubmit=e=>{
 e.preventDefault();
 for(const field of form.elements)if(field.willValidate)validate(field);
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const lines=['Hello The Cool Hub, I’d like to book an AC repair.',
  'Full name: '+data.get('fullName').trim(),
  'WhatsApp number: '+data.get('whatsapp').trim(),
  'Email ID: '+data.get('email').trim(),
  'Full address: '+data.get('address').trim(),
  'AC problem: '+data.get('problem')];
 if(data.has('description'))lines.push('Details: '+data.get('description').trim());
 window.open('https://wa.me/919930781174?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
};
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('.menu').click()};
let temperature=18,blowing=true;
function adjust(delta){
 temperature=Math.max(16,Math.min(30,temperature+delta));
 $('output').textContent=temperature+'°C';
 $('.fallback span').textContent=temperature+'°';
 $('#down').disabled=temperature===16;$('#up').disabled=temperature===30;
}
$('#down').onclick=()=>adjust(-1);
$('#up').onclick=()=>adjust(1);
$('#fan').onclick=()=>{
 blowing=!blowing;
 $('#fan').setAttribute('aria-pressed',blowing);
 $('.demo').classList.toggle('off',!blowing)
};
$('.waves').innerHTML=Array.from({length:32},(_,i)=>
 '<path d="M-20 '+(248+i*4)+' C380 '+(415-i*4)+' 645 '+(170+i*8)+' 940 '+(240+i*2)+' S1310 '+(170-i*5)+' 1470 '+(25+i*6)+'"/>').join('');
