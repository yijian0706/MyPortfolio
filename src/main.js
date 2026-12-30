const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const e of $$('[data-year]')) e.textContent = new Date().getFullYear();
function tick() {
  const h = (Date.now() / 36e5 + 8) % 24; // Malaysia is UTC+8 all year
  for (const e of $$('[data-clock]')) e.textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h * 60 % 60)).padStart(2, '0')}`;
}
tick(); setInterval(tick, 10e3);

const nav = $('#nav');
nav.addEventListener('click', e => { if (e.target.closest('a') && nav.matches(':popover-open')) nav.hidePopover(); });

// The bar steps aside while reading down and returns, solid, on the way up.
let last = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, bar = $('.top').classList; if (Math.abs(y - last) < 6 && y > 0) return;
  bar.toggle('away', y > last && y > 80); bar.toggle('solid', y < last && y > 80); last = y;
}, { passive: true });

const film = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) isIntersecting ? target.play().catch(() => {}) : target.pause(); }, { threshold: .25 });
for (const v of $$('video')) if (calm) v.controls = true; else film.observe(v);

// Runs once, shortly before the element comes into view.
function near(el, run) { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { rootMargin: '100% 0px' }); o.observe(el); }

// Each tool walks through its own steps on the real screen while it is in view. Pressing a step stops the walk.
for (const tool of $$('.tool')) {
  const steps = [...tool.querySelectorAll('button')], view = tool.querySelector('.view'), img = view.querySelector('img'), chat = view.querySelector('.chat');
  let at = 0, timer;
  const show = i => {
    at = i; const { x, y, z } = steps[i].dataset, from = v => Math.max(1 - z, Math.min(0, .5 - v * z)) * 100;
    img.style.transform = `translate(${from(x)}%, ${from(y)}%) scale(${z})`;
    view.classList.toggle('sent', !!chat && i === steps.length - 1);
    steps.forEach((s, n) => s.setAttribute('aria-pressed', n === i));
  };
  const stop = () => { clearInterval(timer); tool.classList.remove('plays'); };
  const watch = new IntersectionObserver(([e]) => {
    stop(); if (!e.isIntersecting) return;
    tool.classList.add('plays'); timer = setInterval(() => show((at + 1) % steps.length), 4500);
  }, { threshold: .6 });
  steps.forEach((s, i) => s.onclick = () => { watch.disconnect(); stop(); show(i); });
  show(0); if (!calm) watch.observe(view);
}

const hero = $('.hero');
if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('past', !e.isIntersecting)).observe(hero);

// Without WebGL the big words stay as plain text.
for (const box of $$('.glass')) near(box, () => import('./glass.js').then(m => m.glass(box, calm)).catch(console.error));

// Working out the house keeps the computer busy for a moment, so the page is painted first.
const painted = new Promise(done => requestAnimationFrame(() => setTimeout(done)));

// The home page is one day in the office. Without WebGL the sections stand on a plain background.
if ($('.stage')) Promise.all([import('./office/index.js'), painted]).then(([m]) => m.openOffice($('.stage'), calm)).catch(console.error);

// The AI office page. Without WebGL a picture of the house takes its place.
if ($('.visit')) Promise.all([import('./office/visit.js'), painted]).then(([m]) => m.openVisit($('.visit'), calm)).catch(e => { console.error(e); $('.visit').classList.add('flat', 'close'); $('.visit img').hidden = false; });
if ($('.walkway')) near($('.walkway'), () => import('./office/map.js').then(m => m.openMap($('.walkway'), calm)));
