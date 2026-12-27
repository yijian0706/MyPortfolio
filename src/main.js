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

const open = $('.open');
if (open) near(open, () => {
  const c = $('.open canvas'), g = c.getContext('2d'), LAST = 47, shots = [];
  const size = () => { const k = Math.min(devicePixelRatio, 2); c.width = c.clientWidth * k; c.height = c.clientHeight * k; draw(); };
  function draw() {
    const { top, height } = open.getBoundingClientRect(), run = height - innerHeight, u = calm || run <= 0 ? 1 : Math.min(1, Math.max(0, -top / run));
    let i = Math.round(Math.min(1, u * 1.15) * LAST); while (i > 0 && !shots[i]?.naturalWidth) i--; // not loaded yet: the closest earlier one
    const s = shots[i]; if (!s?.naturalWidth) return;
    // The headset fills about half of the frame; fit that part under the text.
    const W = c.width, H = c.height, f = Math.min(W * .9 / (s.naturalWidth * .68), H * .54 / (s.naturalHeight * .46)), w = s.naturalWidth * f, h = s.naturalHeight * f;
    g.fillStyle = '#050608'; g.fillRect(0, 0, W, H); g.drawImage(s, W / 2 - w * .55, H * .67 - h * .49, w, h);
  }
  for (let i = 0; i <= LAST; i++) { if (calm && i < LAST && i) continue; const s = new Image(); s.onload = draw; s.src = `/veil/${String(i).padStart(2, '0')}.webp`; shots[i] = s; }
  size(); addEventListener('resize', size); if (!calm) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
});
