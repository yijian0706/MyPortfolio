// The floor plan the people really walk by, seen from above. Press anywhere and the walker finds its way there.
import { BACK, FRONT, L, PRIVATE, ROOMS, SOLID, SPOTS, WALLS, WING, route, walkable } from './plan.js';

const PLACES = { bed: PRIVATE[0].bed.from, coffee: SPOTS.coffee.at, meeting: [5.2, 2.2], piano: SPOTS.piano.from, garden: SPOTS.gardenA.from };
const STANDING = [[1.2, 5.4], [-1, -3.7], [6.6, 5.4]]; // people in the way
const NAMES = ['Builder', 'Checker', 'Rebuilder', 'Tech', 'Student', 'Stylist', 'Chief'];
const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function openMap(box, calm) {
  const canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), floor = document.createElement('canvas');
  let s = 1, pos = [...PLACES.bed], way = [], line = [], rest = .6, auto = !calm, turn = 0, seen = false, before = 0;
  const X = x => (x - L) * s, Z = z => (z - BACK) * s;

  function drawFloor() {
    const w = canvas.clientWidth, d = Math.min(devicePixelRatio, 2); s = w / (WING - L);
    for (const e of [canvas, floor]) { e.width = w * d; e.height = (FRONT - BACK) * s * d; }
    c.setTransform(d, 0, 0, d, 0, 0); const f = floor.getContext('2d'); f.setTransform(d, 0, 0, d, 0, 0);
    const gap = s < 20 ? .4 : .2; f.fillStyle = '#b4bfc5';
    for (let z = BACK + .1; z < FRONT; z += gap) for (let x = L + .1; x < WING; x += gap) if (walkable([x, z])) { f.beginPath(); f.arc(X(x), Z(z), s * gap * .13, 0, 7); f.fill(); }
    f.fillStyle = '#d7b48c';
    for (const [x, z, a, b] of SOLID) if (Math.min(a, b) > .15) { f.beginPath(); f.roundRect(X(x - a / 2), Z(z - b / 2), a * s, b * s, .08 * s); f.fill(); }
    f.strokeStyle = '#0c0d0f'; f.lineWidth = Math.max(1.5, .1 * s); f.lineCap = 'round'; f.beginPath();
    for (const [x, z, a, b] of WALLS) { f.moveTo(X(x), Z(z)); f.lineTo(X(a), Z(b)); } f.stroke();
    if (s > 24) { // room names, as far as there is space for them
      f.font = `600 ${.44 * s}px 'Mona Sans Variable', sans-serif`; f.textAlign = 'center'; f.lineJoin = 'round'; f.lineWidth = .26 * s; f.strokeStyle = '#fff'; f.fillStyle = '#0c0d0f';
      ROOMS.forEach((r, i) => { const x = X((r.x[0] + r.x[1]) / 2), y = Z(r.z[0] + 2.45); f.strokeText(NAMES[i], x, y); f.fillText(NAMES[i], x, y); });
    }
  }
  function dot(p, r, color) { c.beginPath(); c.arc(X(p[0]), Z(p[1]), Math.max(4, r * s), 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = Math.max(1.5, .06 * s); c.strokeStyle = '#fff'; c.stroke(); }
  function draw() {
    c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(floor, 0, 0, canvas.clientWidth, (FRONT - BACK) * s);
    if (line.length > 1) {
      c.beginPath(); line.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); c.strokeStyle = '#c8401f'; c.lineWidth = Math.max(2, .11 * s); c.lineJoin = c.lineCap = 'round'; c.stroke();
      const e = line.at(-1); c.beginPath(); c.arc(X(e[0]), Z(e[1]), Math.max(6, .36 * s), 0, 7); c.stroke();
    }
    for (const p of STANDING) dot(p, .24, '#5c6970');
    dot(pos, .32, '#c8401f');
  }
  function walk(to) {
    const found = route(pos, to, STANDING); if (!found) return;
    way = found; line = [[...pos], ...found]; if (calm) { pos = [...found.at(-1) || pos]; way = []; } draw();
  }
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(.05, (now - before) / 1000); before = now; if (!seen) return;
    if (way.length) {
      let go = 3.4 * dt;
      while (go > 0 && way.length) { const to = way[0], d = away(pos, to); if (d <= go) { pos = [...to]; way.shift(); go -= d; } else { pos = [pos[0] + (to[0] - pos[0]) / d * go, pos[1] + (to[1] - pos[1]) / d * go]; go = 0; } }
      if (!way.length) rest = 1.2; draw();
    } else if (auto && (rest -= dt) < 0) { const list = ['coffee', 'garden', 'meeting', 'piano', 'bed']; walk(PLACES[list[turn++ % list.length]]); }
  }
  canvas.onclick = e => { const r = canvas.getBoundingClientRect(); auto = false; walk([L + (e.clientX - r.left) / s, BACK + (e.clientY - r.top) / s]); };
  for (const b of box.querySelectorAll('button')) b.onclick = () => { auto = false; walk(PLACES[b.dataset.to]); };
  new ResizeObserver(() => { drawFloor(); draw(); }).observe(canvas);
  document.fonts.ready.then(() => { drawFloor(); draw(); });
  if (calm) walk(PLACES.coffee);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas); requestAnimationFrame(loop);
}
