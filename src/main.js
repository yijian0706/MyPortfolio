const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const e of $$('[data-year]')) e.textContent = new Date().getFullYear();
function tick() {
  const h = (Date.now() / 36e5 + 8) % 24; // Malaysia is UTC+8 all year
  for (const e of $$('[data-clock]')) e.textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h * 60 % 60)).padStart(2, '0')}`;
  $('.chart')?.style.setProperty('--now', h);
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

const hero = $('.hero');
if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('past', !e.isIntersecting)).observe(hero);

// Without WebGL the big words stay as plain text.
for (const box of $$('.glass')) near(box, () => import('./glass.js').then(m => m.glass(box, calm)).catch(console.error));

const house = $('.house');
if (house) {
  let office = null, wish = null;
  near(house, () => import('./office/index.js').then(m => { office = m.openOffice(house, calm); if (wish) office.pick(wish); globalThis.office = office.office; }).catch(console.error));
  const toys = [...$$('.toy')];
  for (const t of toys) t.addEventListener('click', () => { wish = t.dataset.who; office?.pick(wish); });
  // Now and then somebody in the row looks up and waves.
  if (!calm) setInterval(() => {
    if (document.hidden || document.body.classList.contains('past')) return;
    const t = toys[Math.random() * toys.length | 0].classList; t.add('hi'); setTimeout(() => t.remove('hi'), 1800);
  }, 3200);
}
