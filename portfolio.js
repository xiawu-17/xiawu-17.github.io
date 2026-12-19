const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const header = one('header');
const menu = one('.menu');
function toggleMenu(open) {
  header.classList.toggle('opened', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!header.classList.contains('opened'));
header.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('opened')) { toggleMenu(false); menu.focus(); }
});
document.addEventListener('click', (e) => { if (!header.contains(e.target)) toggleMenu(false); });

function loadImage(url, alt, priority = 'auto') {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.alt = alt;
    image.draggable = false;
    image.decoding = 'async';
    image.fetchPriority = priority;
    image.onload = async () => {
      if (!image.naturalWidth) return reject(new Error('Empty image'));
      try {
        if (image.decode) await image.decode();
        resolve(image);
      } catch (error) { reject(error); }
    };
    image.onerror = () => reject(new Error('Image unavailable'));
    image.src = url;
  });
}

function swipe(el, cb) {
  let start, suppressClick = false;
  el.addEventListener('pointerdown', (e) => { start = e.isPrimary ? [e.clientX, e.clientY] : null; });
  el.addEventListener('pointercancel', () => { start = null; });
  el.addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    suppressClick = true;
    cb(dx < 0 ? 1 : -1);
    setTimeout(() => { suppressClick = false; }, 350);
  });
  el.addEventListener('click', (e) => {
    if (suppressClick) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
}

const photoStage = one('.photo');
const photoStatus = one('.photo-issue');
const canSlide = photos.length > 1;
if (!canSlide) one('.dots').remove();
const photoDots = !canSlide ? [] : photos.map(([, alt], i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Show photograph ' + (i + 1) + ': ' + alt);
  button.setAttribute('aria-pressed', String(i === 0));
  button.classList.toggle('active', i === 0);
  button.onclick = () => showPhoto(i);
  one('.dots').append(button);
  return button;
});
let photoIndex = 0, wantedPhoto = 0, photoRequest = 0;
const photoCache = new Map();
const original = photoStage.querySelector('img');
if (original.complete && original.naturalWidth) photoCache.set(photos[0][0], Promise.resolve(original));
async function showPhoto(i) {
  const to = wantedPhoto = (i + photos.length) % photos.length;
  const ticket = ++photoRequest;
  if (to === photoIndex && photoStage.lastElementChild?.naturalWidth) { photoStatus.textContent = ''; return; }
  const [url, alt] = photos[to];
  try {
    if (!photoCache.has(url)) photoCache.set(url, loadImage(url, alt));
    const image = await photoCache.get(url);
    if (ticket !== photoRequest) return;
    image.classList.add('visible');
    document.documentElement.dataset.scene = photos[to][2];
    const previous = photoStage.lastElementChild;
    previous.getAnimations().forEach(animation => animation.cancel());
    photoStage.replaceChildren(previous, image);
    if (previous !== image && !matchMedia('(prefers-reduced-motion: reduce)').matches && image.animate) {
      const title = one('.intro');
      title.getAnimations().forEach(animation => animation.cancel());
      title.animate([{opacity:0}, {opacity:0, offset:.2}, {opacity:1}], {duration:460,easing:'ease-out'});
      const fade = image.animate([{opacity:0}, {opacity:1}], {duration:500,easing:'ease-out'});
      fade.onfinish = () => { if (image === photoStage.lastElementChild && previous !== image) previous.remove(); };
    } else photoStage.replaceChildren(image);
    photoIndex = to;
    photoStatus.textContent = '';
    photoDots.forEach((button, j) => {
      button.classList.toggle('active', j === to);
      button.setAttribute('aria-pressed', String(j === to));
    });
  } catch {
    wantedPhoto = photoIndex;
    photoCache.delete(url);
    if (ticket === photoRequest) { wantedPhoto = photoIndex; photoStatus.textContent = 'This photograph could not load.'; }
  }
}
if (canSlide) swipe(photoStage, (d) => showPhoto(wantedPhoto + d));
if (canSlide) one('#home').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  showPhoto(wantedPhoto + (e.key === 'ArrowRight' ? 1 : -1));
});

const brief = {
  metro: 'How much can heat exposure vary at stations with similar development potential?',
  breaks: 'What makes a break possible during a busy shift?',
};
for (const [i, p] of projects.entries()) {
  const link = document.createElement('a');
  link.className = 'study';
  link.href = '#' + p.id;
  const thumb = document.createElement('div');
  thumb.className = 'thumb';
  thumb.id = p.id + '-cover';
  const image = new Image();
  image.loading = 'lazy';
  image.decoding = 'async';
  image.alt = '';
  image.src = p.cover || 'images/' + p.id + '-small.png';
  thumb.append(image);
  const label = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = p.title;
  label.append(heading);
  if (brief[p.id]) {
    const text = document.createElement('p');
    text.textContent = brief[p.id];
    label.append(text);
  }
  const action = document.createElement('span');
  action.className = 'view-project';
  action.textContent = 'View project';
  label.className = 'study-copy';
  label.append(action);
  link.setAttribute('aria-haspopup','dialog');
  link.append(thumb, label);
  one(i < 3 ? '#research' : '#planning').append(link);
}

const detail = one('#case'), zoom = one('#zoom'), expand = one('#expand');
const slides = one('#slides'), caption = one('#caption'), count = one('#figureCount');
const status = one('#imageStatus');
let active, index = -1, requested = 0, opener, requestId = 0;
const figureCache = new Map();
function figure([url, alt], priority) {
  if (!figureCache.has(url)) {
    figureCache.set(url, loadImage(url, alt, priority).catch((error) => {
      figureCache.delete(url);
      throw error;
    }));
  }
  return figureCache.get(url);
}
async function show(n) {
  if (!active) return;
  const project = active, id = ++requestId, total = project.images.length;
  const to = requested = ((n % total) + total) % total;
  if (to === index) { status.textContent = ''; return; }
  status.textContent = index < 0 ? 'Loading figure…' : '';
  try {
    const image = project.layoutFigure ? await project.layoutFigure(to) : await figure(project.images[to], 'high');
    // Cached images may have been evicted from the browser's decoded image cache.
    if (image.decode) await image.decode();
    if (id !== requestId || active !== project || !detail.open) return;
    slides.replaceChildren(image);
    image.classList.add('visible');
    index = to;
    expand.disabled = false;
    caption.textContent = project.images[to][1];
    count.textContent = (to + 1) + ' / ' + total;
    status.textContent = '';
    if (!navigator.connection?.saveData && total > 1) {
      const next = (to + 1) % total;
      (project.layoutFigure ? project.layoutFigure(next) : figure(project.images[next], 'low')).catch(() => {});
    }
  } catch {
    if (id !== requestId) return;
    requested = index >= 0 ? index : to;
    status.textContent = 'Figure could not load. Try again or choose another image.';
  }
}
function route() {
  const p = projects.find((v) => '#' + v.id === location.hash);
  if (!p) {
    active = null; requestId++;
    if (zoom.open) zoom.close();
    if (detail.open) { detail.close(); opener?.focus({preventScroll: true}); }
    return;
  }
  if (active === p && detail.open) return;
  if (zoom.open) zoom.close();
  active = p;
  index = -1;
  expand.disabled = true;
  slides.replaceChildren();
  caption.textContent = '';
  count.textContent = '– / ' + p.images.length;
  one('.casetop span').textContent = projects.indexOf(p) < 3 ? 'Geospatial research' : 'Field research & planning';
  one('#projectTitle').textContent = p.title;
  one('.role').textContent = p.role;
  one('.credit').textContent = p.credit;
  one('#copy').replaceChildren(...p.paragraphs.map((s) => {
    const paragraph = document.createElement('p'); paragraph.textContent = s; return paragraph;
  }));
  if (p.figureCredit) {
    const credit = document.createElement('small');
    credit.className = 'figure-source';
    credit.textContent = p.figureCredit;
    one('#copy').append(credit);
  }
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  show(0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !projects.some((p) => '#' + p.id === a.hash)) return;
  e.preventDefault();
  opener = a;
  history.pushState({project: true}, '', a.hash);
  route();
});
function closeCase() {
  if (history.state?.project) history.back();
  else {
    history.replaceState(null, '', '#projects');
    route();
    one('#projects').scrollIntoView();
  }
}
detail.oncancel = (e) => { e.preventDefault(); closeCase(); };
detail.onclick = (e) => { if (e.target === detail) closeCase(); };
one('#case .close').onclick = closeCase;
one('.prev').onclick = () => show(requested - 1);
one('.next').onclick = () => show(requested + 1);
swipe(expand, (d) => show(requested + d));
expand.onclick = () => {
  const current = one('#slides img');
  if (!current || zoom.open) return;
  const image = one('#zoom img');
  image.src = current.src;
  image.alt = current.alt;
  one('#zoom div').classList.remove('big');
  zoom.showModal();
};
one('#zoom img').onclick = () => {
  const box = one('#zoom div');
  box.classList.toggle('big');
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
};
one('#zoom .close').onclick = () => zoom.close();
document.addEventListener('keydown', (e) => {
  if (!detail.open || zoom.open || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault();
  show(requested + (e.key === 'ArrowRight' ? 1 : -1));
});
// Cold visits and refreshes start with the cover, even for legacy project URLs.
// Keep section anchors and in-page back/forward navigation intact.
const incomingProject = projects.some(p => location.hash === '#' + p.id);
if (incomingProject || !location.hash || location.hash === '#home') {
  const initialMode = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  if (incomingProject) history.replaceState(null, '', location.pathname + location.search);
  const resetCover = () => window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  resetCover();
  window.addEventListener('pageshow', event => {
    // Chrome may restore saved scroll positions after pageshow dispatch.
    requestAnimationFrame(() => {
      if (!event.persisted && (!location.hash || location.hash === '#home')) resetCover();
      history.scrollRestoration = initialMode;
    });
  }, {once: true});
}
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);

function mark() {
  if (detail.open) return;
  header.classList.toggle('over', scrollY < 38);
  const nav = all('nav a');
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const current = atEnd ? nav.at(-1) : nav.filter((a) => one(a.hash).getBoundingClientRect().top < innerHeight * .34).at(-1);
  for (const a of nav) {
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('resize', mark);
window.addEventListener('scroll', mark, {passive: true});
mark();

const cvDialog = one('#cv');
one('#openCV').onclick = () => {
  cvDialog.showModal();
  cvDialog.scrollTop = 0;
};
one('#cv .close').onclick = () => cvDialog.close();
cvDialog.onclick = (event) => {
  if (event.target === cvDialog) cvDialog.close();
};
