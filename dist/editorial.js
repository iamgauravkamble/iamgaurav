// Independent enhancements keep the anchor links and disclosures usable without GSAP.
(() => {
const $ = s=>document.querySelector(s);
const all = s=>Array.from(document.querySelectorAll(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('.menu'), nav=$('#links'), island=$('.island'), current=menu.querySelector('span');
let hoverTimer,closeTimer;
function toggleMenu(open,keyboard=false){
  clearTimeout(hoverTimer);
  clearTimeout(closeTimer);
  island.classList.toggle('open',open);
  nav.inert=!open;
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation · '+current.textContent);
  if(open && keyboard)nav.firstElementChild.focus({preventScroll:true});
}
menu.onclick=e=>toggleMenu(!island.classList.contains('open'),e.detail===0);
island.addEventListener('pointerenter',e=>{
  clearTimeout(closeTimer);
  if(e.pointerType==='mouse')hoverTimer=setTimeout(()=>toggleMenu(true),180);
});
island.addEventListener('pointerleave',e=>{
  clearTimeout(hoverTimer);
  if(e.pointerType==='mouse' && !nav.contains(document.activeElement))
    closeTimer=setTimeout(()=>toggleMenu(false),220);
});
document.addEventListener('pointerdown',e=>{if(!island.contains(e.target))toggleMenu(false)});
island.addEventListener('focusout',e=>{if(!island.contains(e.relatedTarget))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && island.classList.contains('open')){
    toggleMenu(false);
    menu.focus({preventScroll:true});
  }
});
toggleMenu(false);
document.documentElement.classList.add('interactive');
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
  const dest=document.getElementById(a.hash.slice(1));
  if(!dest)return;
  e.preventDefault();
  toggleMenu(false);
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  dest.tabIndex=-1;
  dest.focus({preventScroll:true});
  if(typeof smoothScroll!=='undefined' && smoothScroll) smoothScroll.scrollTo(dest,{duration:1.12});
  else dest.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
});
addEventListener('popstate',()=>{
  toggleMenu(false);
  if(typeof smoothScroll!=='undefined' && smoothScroll) smoothScroll.scrollTo(scrollY,{immediate:true});
});
const groups={intro:'intro',results:'work',work:'work',brands:'work',expertise:'expertise',experience:'experience',skills:'expertise',approach:'expertise',certifications:'expertise',human:'experience',faq:'contact',contact:'contact'};
const sections=all('section[id]');
let pending=false;
function indicate(){
  pending=false;
  const active=scrollY+innerHeight>=document.documentElement.scrollHeight-3?'contact':groups[sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.42).at(-1)?.id]||'intro';
  for(const a of nav.children){
    if(a.hash==='#'+active)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  island.style.setProperty('--progress',Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))));
  const name=nav.querySelector('[aria-current]')?.textContent||'Home';
  if(name!==current.textContent){
    current.textContent=name;
    if(!island.classList.contains('open')){
      menu.setAttribute('aria-label','Open navigation · '+name);
      if(!reduced.matches){
        current.animate([{transform:'translateY(75%)',opacity:0},{transform:'translateY(-6%)',opacity:1,offset:.7},{transform:'none'}],{duration:400});
        island.animate([{scale:'1'},{scale:'1.07 1.03',offset:.35},{scale:'.99',offset:.76},{scale:'1'}],{duration:440});
      }
    }
  }
}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(indicate)}},{passive:true});
indicate();
const map=$('.map');
map.removeAttribute('aria-hidden');
const tip=document.createElement('p');
tip.className='tool-info';
tip.setAttribute('aria-live','polite');
map.after(tip);
const notes=[
  'I use Facebook and Instagram to test offers, audiences and ad creative.',
  'Search campaigns let me match an ad to what someone is trying to find.',
  'I compare different messages for the same offer to understand what earns a response.',
  'I use cost per lead or purchase to decide which campaign gets the next round of budget.'
];
all('.map b').forEach((node,index)=>{
  const button=document.createElement('button');
  button.textContent=node.textContent;
  node.replaceChildren(button);
  button.setAttribute('aria-pressed','false');
  button.onclick=()=>{
    for(const item of all('.map button'))item.setAttribute('aria-pressed',String(item===button));
    tip.textContent=notes[index];
  };
  if(!index)button.click();
});
const viewer=$('#viewer');
if(viewer.showModal){
  for(const a of all('.credential')){
    a.setAttribute('aria-label','Preview '+a.querySelector('h3').textContent);
    a.parentElement.addEventListener('click',e=>{
      if(!a.contains(e.target) || e.defaultPrevented || !a.classList.contains('current') || e.ctrlKey || e.metaKey)return;
      e.preventDefault();
      const img=viewer.querySelector('img');
      img.src=a.querySelector('img').src;
      img.alt=a.querySelector('img').alt;
      $('#course').textContent=a.querySelector('h3').textContent;
      viewer.querySelector('a').href=a.href;
      viewer.showModal();
    },false);
  }
  viewer.querySelector('button').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
}
for(const d of all('details')){
  d.addEventListener('toggle',()=>{
    if(d.open && !reduced.matches) for(const p of d.querySelectorAll('p,ul')) p.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
  });
}
for(const a of all('.pill,.actions .link,.primary')){
  a.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    const r=a.getBoundingClientRect();
    a.style.translate=(e.clientX-r.left-r.width/2)*.11+'px '+(e.clientY-r.top-r.height/2)*.17+'px';
  };
  a.onpointerleave=()=>a.style.translate='';
}
// Alternate view retains the original dealt wall and shares its source images.
const wall=$('.brand-grid'), brands=$('#brands'), strip=document.createElement('div');
strip.className='strip';
const marks=all('.brand-grid img');
for(const set of [marks.slice(0,6),marks.slice(6)]){
  const lane=document.createElement('div'), belt=document.createElement('div');
  lane.tabIndex=0;
  lane.setAttribute('role','group');
  lane.setAttribute('aria-label',set.map(m=>m.alt).join(', '));
  for(let i=0;i<2;i++)for(const mark of set){
    const img=mark.cloneNode();img.alt='';belt.append(img);
  }
  lane.append(belt);strip.append(lane);
}
const switcher=document.createElement('button');
switcher.className='switcher';
switcher.textContent='Moving view';
switcher.onclick=()=>{
  const moving=brands.classList.toggle('moving');
  switcher.textContent=moving?'Grid view':'Moving view';
  wall.inert=moving;
};
wall.before(switcher,strip);
reduced.addEventListener('change',()=>{if(reduced.matches && brands.classList.contains('moving'))switcher.click()});
const visibility=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>target.classList.toggle('outside',!isIntersecting)));
for(const el of [brands,$('.credentials'),$('.campaign')])visibility.observe(el);
const values=all('.metrics strong b');
const counts=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const value=entry.target, final=value.textContent;
    counts.unobserve(value);
    if(reduced.matches)continue;
    const start=performance.now(), number=Number(final.match(/\d+/)[0]);
    value.parentElement.setAttribute('aria-label',final+'+');
    function count(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/950);
      value.textContent=final.replace(/\d+/,Math.round(number*(1-(1-t)**3)));
      if(t<1)requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
},{threshold:.25});
values.forEach(v=>counts.observe(v));
if(!window.gsap || !window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
const media=gsap.matchMedia();
media.add('(prefers-reduced-motion:no-preference)',()=>{
  for(const el of all('.portraits,.map,.metrics')){
    const trigger={trigger:el,start:'top 95%',end:'top 48%',scrub:.35,invalidateOnRefresh:true};
    gsap.fromTo(el,{'--draw':0},{'--draw':1,ease:'none',scrollTrigger:trigger});
  }
  for(const el of all('.portraits img')){
    gsap.fromTo(el,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:.45}});
  }
});
let refresh;
const remeasure=()=>{clearTimeout(refresh);refresh=setTimeout(()=>ScrollTrigger.refresh(),120)};
document.fonts.ready.then(remeasure);
addEventListener('load',remeasure,{once:true});
for(const d of all('details'))d.addEventListener('toggle',remeasure);
addEventListener('pageshow',remeasure);
addEventListener('pagehide',e=>{
  if(e.persisted)return;
  clearTimeout(refresh);media.revert();counts.disconnect();visibility.disconnect();
});
})();
