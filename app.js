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
 const selected=repairs[item.selectedIndex-1];
 $('#selected-title').textContent=selected?.[0]||'';
 $('#selected-summary').textContent=selected?.[1]||'';
 const other=item.value==='Other AC problem';
 $('#extra').hidden=!other;
 fields.description.disabled=!other;
 fields.description.required=other;
}
item.onchange=updateProblem;
function enquire(problem){
 stopHover();
 item.value=problem;
 updateProblem();
 modal.showModal();
 schedule();
 modal.scrollTop=0;
}
repairs.forEach(([title],n)=>{
 item.add(new Option(title));
 const card=document.createElement('button');
 card.className=n<6?'card':'card faults';
 card.type='button';
 card.setAttribute('aria-haspopup','dialog');
 const scene=document.createElement('span');
 scene.className='service-photo';
 scene.setAttribute('aria-hidden','true');
 scene.style.setProperty('--x',(n%3)*50+'%');
 scene.style.setProperty('--y',Math.floor(n%6/3)*100+'%');
 const caption=document.createElement('b');
 caption.textContent=title;
 card.append(scene,caption);
 card.onclick=event=>{
  if(swiped&&event.detail)return;
  if(n!==index)selectService(n);
  enquire(title);
 };
 $('.slides').append(card)
});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[el.dataset.icon]+'"/></svg>');
const cards=[...document.querySelectorAll('.card')],track=$('.slides');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const film=document.createElement('canvas');
film.width=film.height=512;
const context=film.getContext('2d');
let index=1,visible=false,swiped=false,drag=null,hoverDirection=0;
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
const steps=repairs.map(([title],n)=>{
 const step=document.createElement('button');
 step.type='button';
 step.setAttribute('aria-label','Show '+title);
 step.onclick=()=>{stopHover();selectService(n)};
 $('.steps').append(step);
 return step;
});
function schedule(){
 cancelAnimationFrame(animation);
 if(motion.matches||!visible||modal.open||document.hidden)return;
 animation=requestAnimationFrame(draw);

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
 const moveFocus=track.contains(document.activeElement)&&!modal.open&&!hoverDirection;
 cards.forEach((card,i)=>{
  const d=(i-index+count*1.5)%count-count/2;
  card.style.setProperty('--offset',Math.max(-2,Math.min(2,d)));
  card.classList.toggle('current',!d);
  card.classList.toggle('adjacent',Math.abs(d)===2);
  steps[i].setAttribute('aria-pressed',String(!d));
  card.tabIndex=Math.abs(d)<=1?0:-1;
  card.inert=Math.abs(d)>1;
  card.setAttribute('aria-hidden',Math.abs(d)>1);
  card.setAttribute('aria-label','Book a repair — '+repairs[i][0]);
 });
 if(moveFocus)cards[index].focus({preventScroll:true});
 $('#position').textContent=(index+1)+' / '+count;
 $('#position').setAttribute('aria-label',repairs[index][0]+', '+(index+1)+' of '+count);
 context.clearRect(0,0,512,512);
 cards[index].querySelector('.service-photo').append(film);
 start=performance.now();
 schedule()
}
// One step per dwell interval. The centre stays still so a repair can be selected.
function stopHover(){
 clearTimeout(timer);
 hoverDirection=0;
}
function hoverStep(){
 if(!hoverDirection||!visible||drag||modal.open||document.hidden)return stopHover();
 selectService(index+hoverDirection);
 if(!motion.matches)timer=setTimeout(hoverStep,1850)
}
function followMouse(e){
 if(e.pointerType!=='mouse'||drag||modal.open||e.buttons)return;
 const rect=track.getBoundingClientRect();
 const x=e.clientX-rect.left-rect.width/2;
 const direction=Math.abs(x)>cards[index].offsetWidth*.54?Math.sign(x):0;
 if(direction===hoverDirection)return;
 stopHover();
 hoverDirection=direction;
 if(direction)timer=setTimeout(hoverStep,700);
}
track.addEventListener('pointerenter',followMouse);
track.addEventListener('pointerleave',stopHover);
window.addEventListener('blur',stopHover);
window.addEventListener('scroll',stopHover,{passive:true});
$('#services').onkeydown=e=>{
 stopHover();
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();
 selectService(index+(e.key==='ArrowRight'?1:-1));
 if(e.target.closest('.steps'))steps[index].focus({preventScroll:true})
};
track.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 stopHover();
 swiped=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),width:cards[index].offsetWidth};
 e.target.closest('.card')?.setPointerCapture(e.pointerId)
};
track.onpointermove=e=>{
 if(!drag)return followMouse(e);
 if(e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!swiped&&(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)))return;
 swiped=true;
 track.classList.add('dragging');
 const amount=Math.max(-1,Math.min(1,dx/drag.width));
 track.style.setProperty('--drag',amount);
};
function finishDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x;
 const threshold=performance.now()-drag.time<300?24:drag.width*.23;
 const advance=e.type==='pointerup'&&swiped&&Math.abs(dx)>threshold;
 track.classList.remove('dragging');
 track.style.removeProperty('--drag');
 drag=null;
 if(advance)selectService(index-Math.sign(dx));
}
track.onpointerup=track.onpointercancel=finishDrag;
modal.addEventListener('close',schedule);
document.addEventListener('visibilitychange',()=>{stopHover();schedule()});
motion.onchange=()=>{stopHover();context.clearRect(0,0,512,512);schedule()};
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(!visible)stopHover();
 schedule()
}).observe(track);
selectService(index);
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
const closeMenu=()=>{if($('nav').classList.contains('open'))$('.menu').click()};
matchMedia('(max-width:850px)').addEventListener('change',closeMenu);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('nav').classList.contains('open')){closeMenu();$('.menu').focus()}
});
document.addEventListener('click',event=>{if(!event.target.closest('header'))closeMenu()});
$('nav').onclick=closeMenu;
let temperature=20,blowing=true;
// Segments clockwise from the top, then the centre bar of each LED digit.
const segments=['M2 1h8','M11 2v6','M11 11v6','M2 18h8','M1 11v6','M1 2v6','M2 9.5h8'];
const digits=['012345','12','01643','01623','5612','05623','056432','012','0123456','015623'];
const displayDigits=document.querySelectorAll('.display path');
function adjust(delta){
 temperature=Math.max(16,Math.min(30,temperature+delta));
 $('output').textContent=temperature+'°C';
 displayDigits.forEach((path,i)=>{
  const lit=digits[String(temperature)[i]];
  path.setAttribute('d',Array.from(lit,part=>segments[part]).join(' '));
 });
 $('#down').disabled=temperature===16;$('#up').disabled=temperature===30;
}
$('#down').onclick=()=>adjust(-1);
$('#up').onclick=()=>adjust(1);
$('#fan').onclick=()=>{
 blowing=!blowing;
 $('#fan').setAttribute('aria-pressed',blowing);
 $('.demo').classList.toggle('off',!blowing)
};
