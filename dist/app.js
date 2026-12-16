const film = document.querySelector('.sequence');
const screen = document.querySelector('.screen');
const portrait = screen.querySelector('img');
const portfolio = document.querySelector('.portfolio');
const signature = document.querySelector('.signature');
const last = 151;
const picture = screen.querySelector('.picture');
const captions = [...screen.querySelectorAll('.caption')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reveals = [...portfolio.querySelectorAll('.panel>.eyebrow,.panel h2,.history article,.rows details,.contact>p:not(.eyebrow),.contact>a')];
for (const element of reveals) element.dataset.reveal = '';
function eased(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}
function openingReframe(frame) {
  return 1 - eased(frame / 32);
}
function narrate(frame) {
  const left = eased((frame-35)/10) - eased((frame-81)/11) + eased((frame-119)/12);
  picture.style.setProperty('--photo-x', (33-42*left-2*openingReframe(frame))/76*100+'%');
  screen.style.setProperty('--shadow-side', left);
  picture.style.setProperty('--left-feather', (38-29*left)+'%');
  picture.style.setProperty('--right-feather', (9+29*left)+'%');
  for (const caption of captions) {
    const start = Number(caption.dataset.start);
    const end = Number(caption.dataset.end);
    const enter = start === 0 ? 1 : eased((frame-start)/5);
    const leave = end === last ? 1 : eased((end-frame)/5);
    const opacity = enter*leave;
    caption.style.setProperty('--visibility', opacity);
    caption.style.setProperty('--ink', eased((opacity-.23)/.77));
    const heading = caption.querySelector('h1,h2');
    const sweep = (1-opacity)*100;
    heading.style.clipPath = caption.classList.contains('right')
      ? 'inset(-15% -10% -25% '+(sweep-4)+'%)'
      : 'inset(-15% '+(sweep-4)+'% -25% -10%)';
    heading.style.transform = 'scale('+(1+(1-opacity)*.12)+')';
    caption.style.setProperty('--lift', (reduceMotion.matches ? 0 : (leave-enter)*14)+'px');
    caption.inert = opacity < .5;
    caption.setAttribute('aria-hidden', String(opacity < .01));
  }
}
const results = document.querySelector('#results');
const metrics = [...results.querySelectorAll('strong')];
const campaign = document.querySelector('.campaign');
const steps = [...campaign.querySelectorAll('.workflow article')];

const career = document.querySelector('.career-photo');
const certificates = [...document.querySelectorAll('.credential')];
const contact = document.querySelector('#contact');
const orbit = contact.querySelector('.orbit');

const clamp = n => Math.max(0, Math.min(1, n));

for (const emphasis of document.querySelectorAll('.caption em, .panel h2 em')) {
  emphasis.insertAdjacentHTML('beforeend', '<svg class="ink-line" aria-hidden="true" viewBox="0 0 260 30" preserveAspectRatio="none"><path pathLength="1" d="M4 23 Q96 2 246 7 Q266 9 238 12 L113 21"/></svg>');
}
for (const value of metrics) {
  const digits = document.createElement('b');
  digits.textContent = value.firstChild.textContent;
  value.firstChild.replaceWith(digits);
}
const workflow = campaign.querySelector('.workflow');
const verticalPath = matchMedia('(max-width:740px)');
function playProcess(rect) {
  const vertical = verticalPath.matches;
  const points = steps.map(step => vertical ? step.offsetTop : step.offsetLeft);
  const length = Math.max(1,points.at(-1));
  const lineTop = workflow.getBoundingClientRect().top;
  const progress = reduceMotion.matches ? 1 : vertical
    ? clamp((innerHeight * .78 - lineTop) / length)
    : clamp((innerHeight * .94 - rect.top) / Math.max(1,rect.height*.83));
  workflow.style.setProperty('--path-height',length+'px');
  workflow.style.setProperty('--beam',progress*100+'%');
  steps.forEach((step,i) => {
    const distance = progress - points[i]/length;
    const amount = eased((distance+.13)/.14);
    step.classList.toggle('lit',distance>=-.002);
    step.style.setProperty('--lit',.42+.58*amount);
    step.style.setProperty('--lift-step',(1-amount)*10+'px');
  });
}

const rail = document.querySelector('.credential-row');
const controls = document.querySelector('.cert-controls');
const counter = controls.querySelector('output');
let position = 1;
let goal = 1;
let selected = -1;
let settleFrame = 0;
let previousTime = 0;
let drag = null;
let suppressClick = false;
let wheelTimer;
let gathered = 1;

function layoutCertificates() {
  const count = certificates.length;
  const active = ((Math.round(position)%count)+count)%count;
  const spacing = rail.clientWidth * .5;
  certificates.forEach((card,index) => {
    // Wrap outside the viewport so the next card can enter from either side.
    const delta = index-position;
    const offset = delta - count * Math.round(delta/count);
    const side = Math.abs(offset);
    const focus = eased(1-side);
    const x = offset * spacing * (1 - .91*gathered);
    const lift = (1-focus)*14 + gathered*28;
    const angle = reduceMotion.matches ? 0 : -offset*(21+gathered*12);
    const scale = (.74 + focus*.26) * (1-.17*gathered);
    card.style.transform = 'translate3d('+x+'px,'+lift+'px,0) rotateY('+angle+'deg) scale('+scale+')';
    card.style.opacity = 1-eased((side-1.12)/.36);
    card.style.zIndex = String(Math.round(100-side*50));
    card.classList.toggle('current',index===active);
    card.tabIndex = index===active ? 0 : -1;
    card.setAttribute('aria-hidden',String(index!==active));
  });
  if (selected!==active) {
    selected=active;
    counter.textContent = (active+1)+' / '+count;
    counter.setAttribute('aria-label',certificates[active].querySelector('h3').textContent);
  }
}
function settle(now) {
  const elapsed = Math.min(50,Math.max(0,now-previousTime));
  previousTime = now;
  position += (goal-position)*(1-Math.exp(-elapsed/94));
  if (Math.abs(goal-position)<.001 || reduceMotion.matches) position=goal;
  layoutCertificates();
  settleFrame = position===goal ? 0 : requestAnimationFrame(settle);
}
function slideTo(next) {
  goal = next;
  if (!settleFrame) {
    previousTime = performance.now();
    settleFrame = requestAnimationFrame(settle);
  }
}
function stepBy(amount) {
  clearTimeout(wheelTimer);
  slideTo(Math.round(goal)+amount);
}
controls.querySelectorAll('button').forEach(button => {
  button.addEventListener('click',()=>stepBy(Number(button.dataset.step)));
});
rail.parentElement.addEventListener('keydown',event=>{
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const direction = event.key==='ArrowLeft' ? -1 : 1;
  if (rail.contains(document.activeElement)) controls.querySelector('[data-step="'+direction+'"]').focus({preventScroll:true});
  stepBy(direction);
});
rail.addEventListener('wheel',event=>{
  if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX)<=Math.abs(event.deltaY))) return;
  const amount = event.deltaX || event.deltaY;
  if (!amount) return;
  event.preventDefault();
  clearTimeout(wheelTimer);
  slideTo(goal + amount*(event.deltaMode===1 ? 16 : 1)/(rail.clientWidth*.48));
  wheelTimer = setTimeout(()=>slideTo(Math.round(goal)),125);
},{passive:false});
rail.addEventListener('dragstart',event=>event.preventDefault());
rail.addEventListener('pointerdown',event=>{
  if (!event.isPrimary || event.button!==0) return;
  suppressClick=false;
  clearTimeout(wheelTimer);
  cancelAnimationFrame(settleFrame);
  settleFrame=0;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:position};
});
rail.addEventListener('pointermove',event=>{
  if (drag?.id!==event.pointerId) return;
  const dx=event.clientX-drag.x;
  if (!suppressClick && (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(event.clientY-drag.y))) return;
  suppressClick=true;
  rail.setPointerCapture(event.pointerId);
  rail.classList.add('dragging');
  position=drag.start-dx/(rail.clientWidth*.5);
  layoutCertificates();
});
function release(event) {
  if (event.pointerId!==drag?.id) return;
  const distance=position-drag.start;
  drag=null;
  rail.classList.remove('dragging');
  slideTo(Math.round(position+(Math.abs(distance)>.16 ? Math.sign(distance)*.34 : 0)));
}
rail.addEventListener('pointerup',release);
rail.addEventListener('pointercancel',release);
// A touch starts with implicit capture on the image. Ignore its handoff to the rail.
rail.addEventListener('lostpointercapture',event=>{
  if (event.target === rail) release(event);
});
rail.addEventListener('click',event=>{
  const card=event.target.closest('.credential');
  if (suppressClick && event.detail) {
    event.preventDefault();
    suppressClick=false;
  } else if (card && !card.classList.contains('current')) {
    event.preventDefault();
    stepBy(event.clientX<innerWidth/2 ? -1 : 1);
  }
});
for (const button of document.querySelectorAll('.primary, footer a, .cert-controls button')) {
  button.addEventListener('pointermove',event=>{
    const rect=button.getBoundingClientRect();
    button.style.setProperty('--shine',100*(event.clientX-rect.left)/rect.width+'%');
  });
}
const railObserver = new ResizeObserver(layoutCertificates);
railObserver.observe(rail);
reduceMotion.addEventListener('change',schedule);
layoutCertificates();

function revealContent() {
  const vh = innerHeight;
  const inView = rect => rect.bottom >= -30 && rect.top <= vh+30;
  const progress = (rect, length) => eased((vh-rect.top)/length);
  const processBox = campaign.getBoundingClientRect();
  const photo = career.getBoundingClientRect();
  const timeline = career.nextElementSibling;
  const bounds = timeline.getBoundingClientRect();
  if(inView(bounds)) timeline.style.setProperty('--time',reduceMotion.matches ? 1 : clamp((vh*.68-bounds.top)/bounds.height));
  const closing = contact.getBoundingClientRect();
  const resultBox = results.getBoundingClientRect();
  const boxes = reveals.map(el => el.getBoundingClientRect());
  const numberBoxes = metrics.map(el => el.getBoundingClientRect());
  const railBox = rail.getBoundingClientRect();
  const calm = reduceMotion.matches;
  // The closing laptop shot folds into the dark results chapter.
  film.querySelector('.filmfoot').inert = resultBox.top < vh * .65;
  const fold = calm ? 0 : eased((vh - resultBox.top) / (vh * .86));
  screen.style.clipPath = 'inset(0 '+fold*7+'% 0 round '+fold*70+'px)';
  screen.style.scale = 1 - fold*.08;
  if (inView(processBox)) playProcess(processBox);
  if (inView(photo)) {
    const fraction = calm ? 1 : clamp((vh-photo.top)/(vh+photo.height));
    career.style.setProperty('--cut', (109*eased((fraction-.24)/.49))+'%');
    career.style.borderRadius = (calm ? 0 : 46*(1-eased(fraction*2.7)))+'% 0 0 0';
  }
  if (inView(resultBox)) {
    results.style.setProperty('--aperture', (130*progress(resultBox,vh*.82))+'%');
    numberBoxes.forEach((box,i) => {
      const roll = calm ? 1 : progress(box,Math.min(240,vh*.35)+i*22);
      metrics[i].firstElementChild.style.transform = 'translateY('+(1-roll)*105+'%) rotate('+(-12*(1-roll))+'deg)';
    });
  }
  boxes.forEach((box,i) => {
    const el = reveals[i];
    if (box.top>vh+80 && el.style.getPropertyValue('--reveal')==='0' && !calm) return;
    const amount = calm || el.matches(':focus-within') ? 1 : progress(box,Math.min(155,vh*.20));
    el.style.setProperty('--ink',eased((amount-.2)/.8));
    el.style.setProperty('--reveal',amount);
    el.style.setProperty('--rise',(1-amount)*14+'px');
    if (el.matches('.history article,.rows details')) {
      el.style.clipPath = 'inset(-10% '+(100*(1-amount))+'% -10% -3%)';
    }
  });
  const gather = calm ? 0 : 1-eased((vh-railBox.top)/Math.min(railBox.height*.84,vh*.62));
  if (gathered!==gather) {
    gathered=gather;
    layoutCertificates();
  }
  if (inView(closing)) {
    const turn = calm ? 1 : progress(closing,vh*.83);
    orbit.style.rotate = (turn*110-110)+'deg';
    orbit.firstElementChild.style.rotate = (110-turn*110)+'deg';
    orbit.firstElementChild.style.clipPath = 'circle('+(turn*52)+'%)';
  }
}
const cache = new Map();
let target = 0;
let displayed = 0;
let scheduled = false;
let direction = 1;
// Preserve the central image proportions and blend the outer edges into the viewport.
const canvas = picture.querySelector('canvas');
const context = canvas.getContext('2d');
const ambient = screen.querySelector('.ambient canvas').getContext('2d');
let currentImage = portrait;

function drawFrame() {
  if (!context || !currentImage.naturalWidth || !currentImage.complete) return;
  const density = Math.min(devicePixelRatio, 2, 1920 / Math.max(1,picture.clientWidth));
  const width = Math.round(picture.clientWidth * density);
  const height = Math.round(picture.clientHeight * density);
  if (!width || !height) return;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const iw = currentImage.naturalWidth;
  const ih = currentImage.naturalHeight;
  // Extend the studio backdrop using a small sample from the upper edge of this frame.
  if (ambient) {
    // Sample only the corners, keeping hair and glasses out of the studio backdrop.
    ambient.drawImage(currentImage, 0, 0, iw*.025, ih*.08, 0, 0, 1, 1);
    ambient.drawImage(currentImage, iw*.975, 0, iw*.025, ih*.08, 1, 0, 1, 1);
  }
  const cover = Math.max(width / iw, height / ih);
  const fit = Math.min(width / iw, height / ih);
  const scale = Math.max(fit, cover * 0.94);

  // Map the central 76% uniformly. Only the peripheral strips absorb the difference.
  function axis(source, dest, alignment = 0.5) {
    const visible = Math.min(source, dest / scale);
    const start = (source - visible) * alignment;
    const edge = visible * 0.12;
    const margin = (dest - visible * scale) / 2 + edge * scale;
    return {src:[start,start+edge,start+visible-edge,start+visible],
            dst:[0,Math.round(margin),dest-Math.round(margin),dest]};
  }
  const x = axis(iw, width, 0.5 + 0.19 * openingReframe(displayed));
  const y = axis(ih, height);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      context.drawImage(currentImage, x.src[col], y.src[row],
        x.src[col+1]-x.src[col], y.src[row+1]-y.src[row],
        x.dst[col], y.dst[row], x.dst[col+1]-x.dst[col], y.dst[row+1]-y.dst[row]);
    }
  }
}
portrait.addEventListener('load', drawFrame);

function frameUrl(index) {
  return 'frames/' + String(index).padStart(3, '0') + '.jpg';
}

// Follow decoded frames on the display clock, including when scrolling reverses.
let storyPosition = 0;
let motionStart = 0;
let motionFrom = 0;
let motionRequest = 0;
function syncStory(now) {
  motionRequest = 0;
  const progress = reduceMotion.matches ? 1 : Math.min(1,(now-motionStart)/56);
  storyPosition = motionFrom + (displayed-motionFrom)*eased(progress);
  narrate(storyPosition);
  if (progress < 1) motionRequest = requestAnimationFrame(syncStory);
}
function paint(index) {
  if (index === displayed) return;
  const nextImage = cache.get(index);
  if (!nextImage?.naturalWidth || !nextImage.complete) return;
  displayed = index;
  currentImage = nextImage;
  drawFrame();
  if (!context) portrait.src = frameUrl(index);
  motionStart = performance.now();
  motionFrom = Math.max(index-1, Math.min(index+1, storyPosition));
  if (motionRequest) cancelAnimationFrame(motionRequest);
  syncStory(motionStart);
}

function requestFrame(index) {
  if (index < 0 || index > last || cache.has(index)) return;
  const image = new Image();
  image.decoding='async';
  image.fetchPriority=index===target?'high':'low';
  cache.set(index, image);
  image.onload = async () => {
    try {await image.decode()} catch {}
    if (cache.get(index)!==image) return;
    if (Math.abs(index - target) < Math.abs(displayed - target)) paint(index);
  };
  image.onerror = () => {if (cache.get(index)===image) cache.delete(index)};
  image.src = frameUrl(index);
}

const brandGrid = document.querySelector('.brand-grid');
const gallery = document.querySelector('#brands');
const stage = gallery.querySelector('.brand-stage');
const marks = [...brandGrid.children];
const fullMotion = matchMedia('(min-height:560px) and (prefers-reduced-motion:no-preference)');
const trails = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
trails.classList.add('brand-trails');
trails.setAttribute('aria-hidden', 'true');
brandGrid.append(trails);
const cards = marks.map((mark, index) => {
  const path = document.createElementNS(trails.namespaceURI, 'path');
  path.setAttribute('pathLength', '1');
  trails.append(path);
  return {mark, path, index};
});

let entrance = 0;
let destination = 0;
let exitProgress = 0;
let lastTick = 0;
let brandRequest = 0;
function measureBrands() {
  gallery.classList.toggle('is-animated', fullMotion.matches);
  trails.toggleAttribute('hidden', !fullMotion.matches);
  if (!fullMotion.matches) {
    cancelAnimationFrame(brandRequest);
    brandRequest = 0;
    for (const {mark} of cards) mark.removeAttribute('style');
    return;
  }
  const width = brandGrid.clientWidth;
  const height = brandGrid.clientHeight;
  for (const card of cards) {
    const {mark, index} = card;
    card.x = mark.offsetLeft + mark.offsetWidth / 2;
    card.y = mark.offsetTop + mark.offsetHeight / 2;
    card.dx = width / 2 - card.x;
    card.dy = height * .56 - card.y;
    card.angle = index * 2 * Math.PI / cards.length;
    card.radius = Math.min(width * .31, height * .56);
    card.delay = ((index * 7) % cards.length) * .023;
    card.side = Math.abs(card.dx) < 1 ? 1 : -Math.sign(card.dx);
  }
  animateBrands();
  drawBrands();
}

function drawBrands() {
  const spread = eased(entrance / .46);
  const launchWidth = brandGrid.clientWidth * .67;
  const launchHeight = stage.offsetHeight * .29;
  for (const card of cards) {
    const {mark, path, index, dx, dy, radius, side} = card;
    // Unwind a deck into an elliptical fan before dealing each mark to its slot.
    if (reduceMotion.matches) {
      const reveal = eased((entrance - card.delay) / .68);
      const leave = eased((exitProgress - index * .036) / .64);
      const inset = 50 * (1 - reveal + leave);
      mark.style.clipPath = 'inset(0 '+inset+'% round 8px)';
      mark.style.transform = '';
      mark.style.pointerEvents = '';
      path.style.opacity = 0;
      continue;
    }
    mark.style.clipPath = '';
    const deal = eased((entrance - .26 - card.delay) / .51);
    const angle = card.angle - (1 - spread) * 1.65;
    const fanX = Math.cos(angle) * radius * spread;
    const fanY = Math.sin(angle) * radius * .67 * spread;
    const arc = Math.sin(deal * Math.PI);
    const depart = eased((exitProgress - index * .036) / .64);
    const curl = Math.sin(depart * Math.PI);
    const x = (dx + fanX) * (1 - deal) + side * radius * .18 * arc
      + side * radius * curl * .78 + (dx + side * launchWidth) * depart;
    const y = (dy + fanY) * (1 - deal) - radius * .35 * arc
      - launchHeight * depart;
    const spin = (index - 5) * (3 + 5 * spread) * (1 - deal) + side * depart * 68;
    const scale = .63 + .37 * deal + .10 * arc - .53 * depart;
    mark.style.transform = 'translate3d('+x+'px,'+y+'px,0) rotate('+spin+'deg) rotateX('+(-28*arc+66*curl)+'deg) scale('+scale+')';
    mark.style.zIndex = String(20 - index + Math.round(arc * 16 + curl * 24));
    mark.style.pointerEvents = deal === 1 && depart === 0 ? '' : 'none';
    const energy = Math.max(arc, curl);
    path.style.opacity = energy * .65;
    if (energy > 0) {
      const bend = radius * side * (depart > 0 ? .25 : .42);
      path.setAttribute('d','M '+card.x+' '+card.y+' q '+(x*.5+bend)+' '+(y*.5+radius*(depart > 0 ? .6 : -.28))+' '+x+' '+y);
      path.style.strokeDasharray = energy+' 1';
      path.style.strokeDashoffset = energy - 1;
    }
  }
}

function tickBrands(now) {
  brandRequest = 0;
  const step = Math.max(0, Math.min(50, now - lastTick)) / 1300;
  lastTick = now;
  entrance += Math.sign(destination - entrance) * Math.min(step, Math.abs(destination - entrance));
  drawBrands();
  if (entrance !== destination) brandRequest = requestAnimationFrame(tickBrands);
}

function animateBrands() {
  if (!fullMotion.matches) return;
  const rect = gallery.getBoundingClientRect();
  if (gallery.classList.contains('moving') || rect.bottom < -50 || rect.top > innerHeight+50) return;
  const height = stage.offsetHeight;
  if (rect.top < height * .47) destination = 1;
  if (rect.top > height * .68) destination = 0;
  // Hold the completed layout before the rows peel off into the next section.
  const nextExit = Math.min(1, Math.max(0, (-rect.top / height - .09) / 1.05));
  if (nextExit !== exitProgress) {
    exitProgress = nextExit;
    drawBrands();
  }
  if (!brandRequest && entrance !== destination) {
    lastTick = performance.now();
    brandRequest = requestAnimationFrame(tickBrands);
  }
}
const brandObserver = new ResizeObserver(measureBrands);
brandObserver.observe(brandGrid);
reduceMotion.addEventListener('change', measureBrands);
fullMotion.addEventListener('change', measureBrands);
measureBrands();
function update() {
  scheduled = false;
  const logoProgress = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.9)));
  signature.style.setProperty('--logo-scale', 1 - 0.44 * logoProgress);
  const bounds = signature.getBoundingClientRect();
  const background = document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
  signature.classList.toggle('on-light', Boolean(background?.closest('.light')));
  const distance = Math.max(1, film.offsetHeight - screen.offsetHeight);
  const fraction = reduceMotion.matches ? 0 : clamp(-film.getBoundingClientRect().top / distance);
  document.querySelector('.reading').style.setProperty('--read',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  film.style.setProperty('--film',fraction);
  // Leave a short hold on the frontal laptop view before the portfolio enters.
  const next = Math.min(last, Math.round(fraction * last / 0.98));
  if (next !== target) direction = Math.sign(next - target);
  target = next;

  animateBrands();
  revealContent();
  requestFrame(target);
  if (cache.get(target)?.naturalWidth) paint(target);
  if (!reduceMotion.matches && scrollY < distance+innerHeight) {
    for (let ahead=1; ahead<=(scrollY ? 7 : 3); ahead++) requestFrame(target+direction*ahead);
  }
  for (const index of cache.keys()) {
    if (index !== last && Math.abs(index - target) > 11) cache.delete(index);
  }
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(update);
}

function sizeFilm() {
  if (scrollY <= film.offsetHeight) drawFrame();
  film.style.setProperty('--film-height', screen.offsetHeight*5.5 + screen.offsetHeight + 'px');
  schedule();
}
const observer = new ResizeObserver(sizeFilm);

observer.observe(screen);
observer.observe(picture);
addEventListener('scroll', schedule, {passive:true});
addEventListener('pageshow',sizeFilm);
addEventListener('focusin',schedule);

narrate(0);
cache.set(0,portrait);
film.classList.add('ready');
rail.classList.add('ready');
sizeFilm();

// Keep the native document as the single scroll position for every scene.
let smoothScroll;
function configureScroll() {
  smoothScroll?.destroy();
  smoothScroll = null;
  if (reduceMotion.matches || !window.Lenis) return;
  smoothScroll = new Lenis({
    autoRaf: true,
    anchors: false,
    lerp: 0.115,
    syncTouch: true,
    virtualScroll: ({event, deltaX, deltaY}) => {
      if (event.defaultPrevented || document.querySelector('dialog[open],#links.expanded')) return false;
      return !rail.contains(event.target) || Math.abs(deltaY) >= Math.abs(deltaX);
    }
  });
}
configureScroll();
reduceMotion.addEventListener('change', configureScroll);

addEventListener('pagehide',event=>{
  if(event.persisted)return;
  observer.disconnect();
  brandObserver.disconnect();
  railObserver.disconnect();
  smoothScroll?.destroy();
  for(const id of [brandRequest,settleFrame,motionRequest])cancelAnimationFrame(id);
  clearTimeout(wheelTimer);
  cache.clear();
});
