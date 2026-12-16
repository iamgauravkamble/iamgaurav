(()=>{
const work=document.querySelector('#work'),proof=work.querySelector('.proof'),zoom=work.querySelector('#zoom');
const tabs=[...work.querySelectorAll('[data-ad]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Each row pairs one source image with its own reported figures.
const library={
 meta:[
  ['meta0','Meta Ads Manager','October 2026','6.43×','return on ad spend','Meta attributed ₹44.62 lakh in purchases to ₹6.94 lakh in ad spend.'],
  ['meta1','Meta Ads Manager','October 2026','1,376','website purchases','Each purchase cost ₹579.57 in ad spend on average. Meta recorded ₹23.20 lakh in purchase value.']
 ],
 google:[
  ['google3','BS Auto','May 2025 – Mar 2026','4.81×','return on ad spend','Google Ads recorded 1,044 purchases worth ₹15.29 lakh on ₹3.18 lakh in ad spend.'],
  ['google1','Cotton Culture','Apr – May 2025','7.67×','return on ad spend in May','In April, each ₹1 spent brought in ₹6.26 in sales. In May, that rose to ₹7.67.'],
  ['google2','Access Cab Hire','Oct 2023 – Mar 2026','14,619','requests for directions','Each request cost about ₹42. It signals interest in a ride, but doesn’t confirm a booking.'],
  ['google4','Invisible Grills','Oct 2025 – Mar 2026','63','phone leads','Of 1,646 ad clicks, 3.83% led to a call. Each lead cost ₹1,055 on average.']
 ]
};
let platform='meta',revision=0;
const index={meta:0,google:0};
proof.innerHTML='<div class="result-stage"></div><div class="browse"><button aria-label="Previous report">‹</button><div><b></b><small></small></div><button aria-label="Next report">›</button></div>';
const stage=proof.querySelector('.result-stage'),controls=proof.querySelector('.browse'),large=zoom.querySelector('img');
function bringIn(card,dir){
 const timing={duration:660,easing:'cubic-bezier(.18,.85,.22,1)',fill:'backwards'};
 const edge=dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)';
 card.querySelector('button').animate([
  {clipPath:edge,transform:'translateX('+dir*14+'%) rotate('+dir*3+'deg) scale(.89)'},
  {clipPath:'inset(0)',transform:'none'}
 ],timing);
 card.querySelectorAll('.result-copy>*').forEach((el,i)=>el.animate([
  {clipPath:'inset(0 0 100% 0)',transform:'translateY(28px) rotateX(-36deg)'},
  {clipPath:'inset(-10% -3%)',transform:'none'}
 ],{...timing,delay:65+i*65}));
}
async function draw(dir=1){
 const token=++revision,list=library[platform],n=index[platform];
 const [file,name,date,value,label,description]=list[n];
 const card=document.createElement('div');
 card.className='result-card';
 card.innerHTML='<button class="photo-open"><img draggable="false" alt=""><span aria-hidden="true">⤢</span></button><div class="result-copy"><div class="result-name"></div><strong></strong><h3></h3><p></p></div>';
 const img=card.querySelector('img'),button=card.querySelector('button');
 img.alt=name+' · '+date+' · '+value+' '+label;
 button.setAttribute('aria-label','Enlarge '+img.alt);
 img.src='reports/'+file+'.png';
 card.querySelector('.result-name').textContent=name;
 card.querySelector('strong').textContent=value;
 card.querySelector('h3').textContent=label;
 card.querySelector('p').textContent=description;
 button.onclick=()=>{large.alt=img.alt;large.src=img.src;zoom.showModal()};
 try{await img.decode()}catch{if(token===revision)button.textContent='Report image unavailable'}
 if(token!==revision)return;
 const old=stage.querySelector('.result-card:not([inert])');
 const restore=old?.contains(document.activeElement);
 const motion=!reduced.matches && !!card.animate;
 for(const stale of stage.querySelectorAll('[inert]'))stale.remove();
 if(old){
  old.inert=true;
  if(motion){
   old.style.position='absolute';
   old.style.inset='0';
   old.animate([{transform:'none',opacity:1},{transform:'translateX('+(-dir*19)+'%) scale(.91)',opacity:0}],{duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove();
  }else old.remove();
 }
 stage.append(card);
 if(restore)button.focus({preventScroll:true});
 work.dataset.platform=platform;
 controls.hidden=list.length<2;
 controls.querySelector('b').textContent=(platform==='meta'?'Meta Ads dashboard':'Google Ads report')+' · '+date;
 controls.querySelector('small').textContent=(n+1)+' / '+list.length;
 if(zoom.open){large.src=img.src;large.alt=img.alt}
 if(motion&&old&&!zoom.open)bringIn(card,dir);
}
function step(dir){
 const count=library[platform].length;
 if(count<2)return;
 index[platform]=(index[platform]+dir+count)%count;
 draw(dir);
}
for(const tab of tabs)tab.onclick=()=>{
 if(platform===tab.dataset.ad)return;
 platform=tab.dataset.ad;
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
 draw(platform==='google'?1:-1);
};
zoom.querySelector('button').onclick=()=>zoom.close();
proof.querySelectorAll('.browse button').forEach((b,i)=>b.onclick=()=>step(i?1:-1));
work.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
let touch;
work.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
work.addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=touch.clientX-e.changedTouches[0].clientX;
 if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY)*1.4)step(Math.sign(dx));
 touch=null;
},{passive:true});
draw();
if(window.gsap && window.ScrollTrigger){
 const motion=gsap.matchMedia();
 motion.add('(prefers-reduced-motion:no-preference)',()=>{
   const shell=work.querySelector('.gallery-shell');
   gsap.timeline({scrollTrigger:{trigger:shell,start:'top bottom',end:'bottom top',scrub:.24,invalidateOnRefresh:true}})
     .fromTo(shell,{y:32,scale:.94,rotation:1.2},{y:0,scale:1,rotation:0,duration:.26,ease:'power2.out'})
     .to(shell,{y:-24,scale:.95,rotation:-1.1,duration:.22,ease:'power2.in'},.78);
 });
 addEventListener('pagehide',event=>{if(!event.persisted)motion.revert()});
}
for(const glass of document.querySelectorAll('.pill,.primary,.social,.switcher,.cert-controls button,.platforms,.browse button,footer a,.skip,.map button')){
 glass.classList.add('polished');
 glass.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return;
  const r=glass.getBoundingClientRect();
  glass.style.setProperty('--glint',((e.clientX-r.left)/r.width*100)+'%');
 });
}
const haze=document.querySelector('.haze'),area=haze.parentElement;
let x=0,y=0,px=0,py=0,raf=0;
function follow(){
  px+=(x-px)*.16;py+=(y-py)*.16;
  haze.firstElementChild.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%)';
  raf=Math.abs(x-px)+Math.abs(y-py)>.3?requestAnimationFrame(follow):0;
}
function stop(){haze.classList.remove('tracking');cancelAnimationFrame(raf);raf=0}
area.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||reduced.matches)return;
  const r=area.getBoundingClientRect();
  x=e.clientX-r.left;y=e.clientY-r.top;
  if(!haze.classList.contains('tracking')){px=x;py=y;haze.classList.add('tracking')}
  if(!raf)raf=requestAnimationFrame(follow);
});
area.addEventListener('pointerleave',stop);
reduced.addEventListener('change',stop);
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>work.classList.toggle('outside',!entry.isIntersecting)).observe(work);
})();

for(const title of document.querySelectorAll('.decisions summary')){
  title.addEventListener('click',event=>{
    if(matchMedia('(min-width:901px)').matches && title.parentElement.open)event.preventDefault();
  });
}

