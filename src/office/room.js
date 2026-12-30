// The room itself. Everything that never moves is merged into one mesh.
import * as THREE from 'three';
import { BACK as B, BAR, COFFEE, DINING, E, FRONT, HALL, ISLAND, KITCHEN, L, LIVING, MEETING, PIANO, RISE, ROOMS, SOLID, TV, WALLS, WING, level } from './plan.js';
import { house } from './house.js';
import { details, fringe, suite } from './details.js';
import { LAMP, place, studio, tvPicture } from './studio.js';
import { breathe, coat, paint, FEEL, shade, ball, box, glow, pill, ring, solid, tube } from './shapes.js';

const WALL = '#f6ecde', TRIM = '#e9b994', WOOD = '#dcb482', WOOD2 = '#c4955f', WHITE = '#f5f1ea', METAL = '#9a9cab', BRASS = '#e2b36a', MARBLE = '#f3efe8', DARK = '#27433f', LEAF = ['#2f7d55', '#3b9565', '#276b48'];
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0];
const H = 2.3, LOW = 1.3;

function floor() {
  const slab = (x0, x1, z0, z1) => [box(x1 - x0 + .5, .35, z1 - z0 + .5, '#d9a874', [(x0 + x1) / 2, -.235, (z0 + z1) / 2], [], .08), box(x1 - x0 + .54, .05, z1 - z0 + .54, '#f3dcbc', [(x0 + x1) / 2, -.12, (z0 + z1) / 2], [], .02)];
  const out = [slab(L, WING, B, FRONT)], tones = ['#e2b985', '#dfb47e', '#e8c293', '#e5bd8a', '#ddb07a'];
  for (const [from, to, rows, y] of [[B, HALL[1], 16, RISE], [HALL[1], LIVING, 12, 0]]) for (let row = 0, z = from, deep = (to - from) / rows; row < rows; row++, z += deep) for (let x = L - rnd() * 2, end = WING; x < end;) { const l = 1.8 + rnd() * 1.6, a = Math.max(L, x), b = Math.min(end, x + l); if (b - a > .02) out.push(box(b - a - .012, .03, deep - .012, pick(tones), [(a + b) / 2, y - .045, z + deep / 2], [], 0)); x += l; }
  // marble in the living room
  for (let i = 0; i < 19; i++) for (let j = 0; j < 4; j++) out.push(box((E - L) / 19 - .01, .03, 1.265, ['#ebe5db', '#f1ece4', '#e6dfd3', '#eee8df'][(i * 7 + j * 5) % 4], [L + (i + .5) * (E - L) / 19, -.045, LIVING + .6375 + j * 1.275], [], 0));
  return out;
}
const rug = (x, z, w, d, c, edge) => [box(w, .02, d, edge, [x, -.018, z], [], 0), box(w - .2, .024, d - .2, c, [x, -.017, z], [], 0), box(w - .36, .026, d - .36, edge, [x, -.017, z], [], 0), box(w - .42, .03, d - .42, c, [x, -.017, z], [], 0), fringe(x, z, w, d, edge)];
// A wall along x at depth `at` (or along z when turned), with real window holes so the sun falls through.
function wall(from, to, at, { turn, wins = [], color = WALL, h = H, curtain } = {}) {
  const out = [], T = .16, put = (a, b, y0, y1, c = color, t = T, off = 0) => { const m = (a + b) / 2, y = (y0 + y1) / 2, o = at - T / 2 + off; if (b - a > .01) out.push(turn ? box(t, y1 - y0, b - a, c, [o, y, m], [], 0) : box(b - a, y1 - y0, t, c, [m, y, o], [], 0)); };
  let x = from;
  for (const [a, b] of [...wins, [to]]) { put(x, a, 0, h); if (b == null) break; put(a, b, 0, .85); put(a, b, 2.05, h);
    put(a - .05, b + .05, .8, .88, WHITE, .3, .06); for (const v of [a, (a + b) / 2, b]) put(v - .03, v + .03, .85, 2.05, WHITE, .1); put(a, b, 2.02, 2.08, WHITE, .1); put(a, b, 1.42, 1.47, WHITE, .06); x = b; }
  if (curtain) for (const [a, b] of wins) { put(a - .22, b + .22, 2.14, 2.18, BRASS, .05, .14); for (const [p, q] of [[a - .2, a + .08], [b - .08, b + .2]]) for (let k = 0; k < 3; k++) put(p + (q - p) * k / 3, p + (q - p) * (k + 1) / 3 - .01, .1, 2.14, curtain, .07 + k % 2 * .03, .13); }
  put(from, to, h, h + .08, TRIM, T + .05); put(from, to, .78, .81, BRASS, .02, .085); put(from, to, 0, .13, WHITE, .05, .1);
  return out;
}
const lift = (list, y) => { const all = [list].flat(9); if (y) all.forEach(p => p.translate(0, y, 0)); return all; };
const plant = (x, z, s = 1, tall, up = 0) => [tube(.24 * s, .18 * s, .4 * s, pick(['#e4744f', WHITE, '#3a5f78']), [x, up + .2 * s, z]), tube(.21 * s, .21 * s, .02, '#4a3526', [x, up + .4 * s, z]), tube(.255 * s, .25 * s, .05 * s, '#fff4e2', [x, up + .375 * s, z], [], 20), tube(.25 * s, .23 * s, .025, WOOD2, [x, up + .012, z]), ...[0, 1, 2, 3, 4].map(k => ball(.022 * s, ['#c9bfae', '#8d8072'][k % 2], [x + Math.cos(k * 1.3) * .14 * s, up + .412 * s, z + Math.sin(k * 1.3) * .14 * s], [1, .6, 1])),
  ...Array.from({ length: tall ? 13 : 10 }, (_, i) => { const a = i * 2.4, out = .12 + (i % 3) * .07, y = up + (.55 + i * (tall ? .075 : .045)) * s; return ball(.2 * s, LEAF[i % 3], [x + Math.cos(a) * out * s, y, z + Math.sin(a) * out * s], [.42, 1.15, .16], [Math.sin(a) * .7, -a + Math.PI / 2, 0]); })];

function desk([x, z], seat) {
  const top = .68, out = [box(1.7, .06, .78, WOOD, [x, top, z], [], .025), box(.05, top, .05, BRASS, [x - .78, top / 2, z - .3]), box(.05, top, .05, BRASS, [x - .78, top / 2, z + .3]), box(.42, .6, .66, WOOD2, [x + .58, .34, z]), ...[.18, .37, .56].map(y => box(.12, .02, .02, BRASS, [x + .58, y, z + .34], [], 0)), box(1.1, .32, .03, WOOD2, [x - .2, .46, z + .3])];
  // chair
  const c = z - .75;
  out.push(box(.46, .08, .46, seat, [x, .38, c], [], .035), box(.42, .44, .07, seat, [x, .72, c - .25], [-.12, 0, 0], .03), tube(.03, .03, .24, METAL, [x, .23, c]), ...[0, 1, 2, 3, 4].map(k => box(.24, .03, .04, INKY, [x + Math.cos(k * 1.257) * .12, .1, c + Math.sin(k * 1.257) * .12], [0, -k * 1.257, 0], 0)), ...[0, 1, 2, 3, 4].map(k => ball(.035, INKY, [x + Math.cos(k * 1.257) * .23, .035, c + Math.sin(k * 1.257) * .23])));
  // laptop (its back towards the viewer), papers, lamp
  out.push(box(.5, .025, .32, '#c9d1dc', [x, top + .045, z - .1], [], .01), box(.44, .006, .17, '#59627a', [x, top + .06, z - .14], [], 0), box(.5, .33, .02, '#c9d1dc', [x, top + .2, z + .1], [.24, 0, 0], .01), box(.26, .012, .34, '#ffffff', [x - .52, top + .036, z + .02], [0, .2, 0], 0), box(.24, .012, .32, '#eef2f6', [x - .5, top + .05, z], [0, -.1, 0], 0),
    tube(.09, .1, .03, BRASS, [x + .62, top + .045, z + .18]), tube(.015, .015, .4, BRASS, [x + .62, top + .23, z + .18], [0, 0, .12]), tube(.05, .11, .12, seat, [x + .55, top + .44, z + .14], [-.3, 0, -.5]));
  return out;
}
const INKY = '#2a3045';

function shelf(x, z) {
  const w = 1.5, out = [box(.06, 1.9, .42, WOOD2, [x - w / 2, .95, z]), box(.06, 1.9, .42, WOOD2, [x + w / 2, .95, z]), box(w, 1.9, .03, '#a56833', [x, .95, z - .18], [], 0)];
  for (const y of [.06, .52, .98, 1.44, 1.88]) out.push(box(w, .05, .42, WOOD, [x, y, z], [], .01));
  for (const y of [.09, .55, 1.01, 1.47]) for (let a = x - w / 2 + .1; a < x + w / 2 - .12;) { const t = .05 + rnd() * .05, h = .24 + rnd() * .12; if (rnd() < .1) { out.push(ball(.09, pick(['#ffc12b', '#5fa79c']), [a + .1, y + .1, z + .02])); a += .24; continue; } out.push(box(t, h, .26, pick(['#e4574c', '#ffc12b', '#2f73dd', '#2f9d5c', '#7450d2', '#f3f6f7', '#e4744f', '#24455a']), [a + t / 2, y + h / 2, z + .02], [0, 0, rnd() < .12 ? .12 : 0], 0)); a += t + .006; }
  return out;
}
function kitchen() {
  const [kx, z] = KITCHEN, x0 = kx - 6.15 + .15, X = x => x + x0, out = [box(3.7, .78, .7, DARK, [X(6.25), .42, z]), box(3.76, .06, .78, MARBLE, [X(6.25), .84, z], [], .015), box(.86, 1.75, .74, '#33323e', [X(3.95), .9, z + .02], [], .05), box(.88, .015, .02, BRASS, [X(3.95), 1.15, z + .4], [], 0), box(.03, .4, .04, BRASS, [X(3.63), 1.4, z + .42]), box(.03, .5, .04, BRASS, [X(3.63), .8, z + .42])];
  for (const x of [4.85, 5.75, 6.65, 7.55]) out.push(box(.82, .62, .02, '#30514c', [X(x), .42, z + .355], [], .01), box(.2, .025, .03, BRASS, [X(x), .66, z + .375], [], 0));
  out.push(box(.46, .5, .42, INKY, [X(4.95), 1.12, z - .05], [], .04), box(.3, .04, .2, METAL, [X(4.95), .9, z + .16]), box(.38, .1, .1, BRASS, [X(4.95), 1.3, z + .16], [], .02), tube(.045, .04, .09, WHITE, [X(4.95), .96, z + .16]), ...[0, 1, 2].map(k => tube(.045, .04, .09, ['#d7a65a', WHITE, '#b8604a'][k], [X(5.45) + k * .13, .92, z])), box(.62, .03, .42, '#b9b7bd', [X(6.4), .88, z], [], .01), box(.5, .02, .3, '#6f7480', [X(6.4), .895, z], [], 0), tube(.018, .018, .26, BRASS, [X(6.4), 1, z - .22]), tube(.018, .018, .16, BRASS, [X(6.4), 1.12, z - .15], [Math.PI / 2, 0, 0]), box(.7, .015, .5, INKY, [X(7.45), .88, z], [], .005), ...[-.17, .17].map(o => tube(.11, .11, .01, '#4b4a57', [X(7.45) + o, .89, z], [], 16)), tube(.12, .11, .16, '#b8604a', [X(7.62), .97, z]));
  const [ix, iz] = ISLAND; // marble island with stools
  out.push(box(2.3, .82, .6, DARK, [ix, .43, iz - .08]), box(2.7, .08, .95, MARBLE, [ix, .88, iz], [], .02), box(2.32, .03, .62, BRASS, [ix, .06, iz - .08], [], 0), tube(.2, .13, .12, WOOD, [ix + .7, .98, iz]), ball(.075, '#c9503f', [ix + .65, 1.06, iz]), ball(.075, '#e0ad3c', [ix + .77, 1.06, iz + .04]), ball(.07, '#7da850', [ix + .7, 1.07, iz - .07]), tube(.05, .06, .22, '#9fc4c2', [ix - .75, 1.03, iz - .1]), ...[0, 1, 2, 3].map(k => ball(.05, ['#e3a0a8', '#f3d9c4', '#e3a0a8', '#fff'][k], [ix - .79 + k * .03, 1.2 + k % 2 * .06, iz - .1 + (k - 1.5) * .04])));
  for (const o of [-.8, 0, .8]) out.push(tube(.2, .2, .07, '#c08a5a', [ix + o, .64, iz + .8]), tube(.022, .022, .6, BRASS, [ix + o, .32, iz + .8]), tube(.17, .18, .025, BRASS, [ix + o, .02, iz + .8]), ring(.13, .012, BRASS, [ix + o, .24, iz + .8], [Math.PI / 2, 0, 0]));
  return out;
}
const flowers = (x, y, z) => [tube(.06, .045, .16, WHITE, [x, y + .08, z]), ...[0, 1, 2, 3, 4].map(k => ball(.055, ['#d98a94', '#f1cdb6', '#c9606f', '#fff', '#e8b0a8'][k], [x + Math.cos(k * 1.26) * .07, y + .24 + k % 2 * .05, z + Math.sin(k * 1.26) * .07]))];
function living() {
  const s = '#e4d9c8', s2 = '#efe6d8', out = [...rug(-6.9, 5.75, 5.6, 3.9, '#cfc3b2', '#8d7a68')], pillow = (x, z, c, a) => box(.16, .38, .4, c, [x, .66, z], [0, a, -.25], .07);
  // television
  const [tx, tz] = TV; out.push(box(2.8, .4, .45, WOOD2, [tx, .28, tz]), box(2.84, .03, .48, BRASS, [tx, .49, tz], [], .01), ...[-.93, 0, .93].map(o => box(.86, .3, .02, '#80543a', [tx + o, .28, tz + .23], [], .01)), box(2.1, 1.16, .06, '#17171f', [tx, 1.14, tz - .06], [], .02), box(.5, .04, .2, '#17171f', [tx, .52, tz]), ...flowers(tx + 1.22, .5, tz));
  // long sofa along the wall and one with its back to you
  out.push(box(1.05, .26, 2.9, s, [-10.2, .25, 5.8], [], .08), box(.3, .62, 2.9, s, [-10.58, .52, 5.8], [], .1), ...[-1.36, 1.36].map(o => box(1.05, .46, .22, s, [-10.2, .36, 5.8 + o], [], .08)), ...[-.68, .68].map(o => box(.76, .16, 1.24, s2, [-10.06, .42, 5.8 + o], [], .06)), pillow(-10.32, 4.72, '#b8604a', .2), pillow(-10.32, 6.9, '#27514c', -.2),
    box(3, .26, 1, s, [-6.2, .25, 7.65], [], .08), box(3, .5, .28, s, [-6.2, .46, 8.02], [], .1), ...[-1.4, 1.4].map(o => box(.22, .46, 1, s, [-6.2 + o, .36, 7.65], [], .08)), ...[-.6, .6].map(o => box(1.16, .16, .74, s2, [-6.2 + o, .42, 7.52], [], .06)), ...[[-10.6, 4.45], [-9.75, 4.45], [-10.6, 7.15], [-9.75, 7.15], [-7.6, 7.25], [-4.8, 7.25], [-7.6, 8.05], [-4.8, 8.05]].map(([x, z]) => tube(.03, .02, .12, BRASS, [x, .06, z])));
  const [cx, cz] = COFFEE; out.push(box(1.4, .06, .8, MARBLE, [cx, .4, cz], [], .025), ...[-.55, .55].flatMap(a => [-.28, .28].map(b => box(.04, .38, .04, BRASS, [cx + a, .19, cz + b], [], 0))), box(1.14, .02, .6, BRASS, [cx, .1, cz], [], 0), box(.34, .03, .24, '#b8604a', [cx - .35, .45, cz], [0, .2, 0], .006), box(.3, .03, .2, WHITE, [cx - .34, .48, cz], [0, -.1, 0], .006), ...flowers(cx + .35, .43, cz - .05));
  // grand piano: keys on the left, curved body, open lid
  const [px, pz] = PIANO, K = '#1b1a22'; out.push(...rug(px - .2, pz, 3.2, 2.3, '#7c3f3a', '#c49a57'), box(.7, .26, 1.5, K, [px - .4, .66, pz], [], .04), tube(.58, .58, .26, K, [px + .22, .66, pz - .17], [], 28), box(.62, .26, .58, K, [px + .1, .66, pz - .46], [], .04), box(.24, .05, 1.36, WHITE, [px - .84, .67, pz], [], .006), ...Array.from({ length: 10 }, (_, k) => box(.13, .03, .045, K, [px - .8, .705, pz - .6 + k * .133], [], 0)), box(.26, .1, 1.5, K, [px - .84, .59, pz], [], .02), box(1.2, .03, .85, K, [px + .12, 1.06, pz - .62], [.7, 0, 0], .015), box(1.02, .01, .7, BRASS, [px + .12, 1.085, pz - .6], [.7, 0, 0], .004), box(.03, .3, .7, K, [px - .55, .93, pz], [0, 0, .25], .01), box(.01, .22, .4, WHITE, [px - .59, .95, pz], [0, 0, .25], 0), ...[[-.6, -.6], [-.6, .6], [.5, -.15]].map(([a, b]) => tube(.045, .03, .54, K, [px + a, .27, pz + b])), box(.42, .09, .78, '#5c2f2b', [px - 1.25, .44, pz], [], .035), ...[-.16, .16].flatMap(a => [-.32, .32].map(b => tube(.022, .018, .4, BRASS, [px - 1.25 + a, .2, pz + b]))));
  // dining table
  const [dx, dz] = DINING; out.push(...rug(dx, dz, 3.5, 3, '#d8cdbb', '#a28f78'), box(2.3, .07, 1, WOOD2, [dx, .72, dz], [], .03), ...[-.75, .75].map(o => box(.09, .68, .66, BRASS, [dx + o, .35, dz], [], .02)), ...flowers(dx, .75, dz), ...[-.55, .55].flatMap(o => [-1, 1].flatMap(k => [tube(.15, .15, .012, WHITE, [dx + o, .762, dz + k * .28]), tube(.09, .09, .014, '#e9d9b8', [dx + o, .766, dz + k * .28]), tube(.03, .022, .11, '#c9dfe2', [dx + o + .24, .81, dz + k * .2]), box(.46, .08, .46, '#2f5b57', [dx + o, .4, dz + k * .8], [], .035), box(.44, .46, .06, '#2f5b57', [dx + o, .7, dz + k * 1.04], [k * .1, 0, 0], .03), ...[-.18, .18].flatMap(a => [-.18, .18].map(b => tube(.018, .014, .37, BRASS, [dx + o + a, .185, dz + k * .8 + b])))])));
  // high table where they talk
  const [bx, bz] = BAR; out.push(tube(.5, .5, .05, MARBLE, [bx, .88, bz], [], 28), tube(.51, .51, .02, BRASS, [bx, .85, bz], [], 28), tube(.045, .045, .84, BRASS, [bx, .43, bz]), tube(.28, .3, .03, BRASS, [bx, .02, bz]), ...flowers(bx + .08, .9, bz));
  out.push(plant(6.5, LIVING + .5, 1.15, true), plant(-10.35, 7.95, .95, true), plant(-10.4, LIVING + .5, .95, true), plant(12.1, 7.8, 1.1, true), plant(-3.7, 7.9, .95, true));
  for (const [x, z] of [[-9.2, LIVING + .45], [-4.35, 7.95]]) out.push(tube(.15, .16, .03, BRASS, [x, .02, z]), tube(.016, .016, 1.45, BRASS, [x, .74, z]), tube(.12, .22, .26, '#fff0cf', [x, 1.5, z]));
  return out;
}
// ---------- private rooms: wall and carpet in the owner's colour, an armchair of their own, and the thing they love
const STYLE = [ // wall, rug, fabric, accent
  ...['#8fb4de', '#e59a8a', '#9dc697', '#b7a4de', '#86c6c6', '#f0b070', '#f2c64c'].map(c => ['#f6ecde', '#efe3d0', '#e3d2b8', c]), // the same calm room for everybody, one soft colour of their own
];
// Double bed with its head against the wall, bedside table with a lamp.
function bed([x, z], [, , fabric, accent]) {
  const top = z - 1.1, out = [box(1.66, .2, 2.12, WOOD2, [x, .22, z], [], .03), box(1.56, .2, 2, WHITE, [x, .4, z + .02], [], .07), ...[-.7, .7].flatMap(a => [-.9, .9].map(b => tube(.035, .025, .14, BRASS, [x + a, .07, z + b])))];
  out.push(...[-.62, -.31, 0, .31, .62].map(o => box(.3, .95, .12, fabric, [x + o, .72, top + .07], [], .05)), box(1.62, .03, .14, BRASS, [x, 1.21, top + .07], [], .01), box(1.64, .1, 1.42, '#fbf5ea', [x, .5, z + .34], [], .045), box(1.66, .11, .3, '#ffffff', [x, .51, z - .36], [], .045), box(1.67, .12, .42, accent, [x, .505, z + .78], [], .045), ...[-.38, .38].map(o => box(.62, .17, .4, '#ffffff', [x + o, .57, top + .38], [-.25, 0, 0], .075)), box(.4, .15, .26, '#c98350', [x + .02, .63, top + .56], [-.35, 0, 0], .06));
  const n = x + 1.03, m = z - .85; out.push(box(.4, .42, .38, WOOD, [n, .27, m], [], .02), box(.42, .025, .4, BRASS, [n, .49, m], [], .008), tube(.06, .07, .02, BRASS, [n, .51, m]), tube(.014, .014, .2, BRASS, [n, .61, m]), tube(.08, .13, .16, '#ffe9b8', [n, .77, m]));
  return out;
}
const OWN = [
  ([x, z]) => [box(1.5, .95, .05, METAL, [x, 1.5, z - .16]), box(1.4, .85, .03, '#ffffff', [x, 1.5, z - .14], [], 0), box(.5, .04, .02, '#e04b40', [x - .35, 1.76, z - .12], [], 0), ...[0, 1, 2].map(k => box(.4 - k * .08, .022, .02, '#59627a', [x - .4 - k * .04, 1.62 - k * .09, z - .12], [], 0)), ...[0, 1, 2, 3].map(k => box(.12, .12 + k * .12, .02, ['#2f73dd', '#2f9d5c', '#ffc12b', '#e4744f'][k], [x + .1 + k * .16, 1.2 + k * .06, z - .12], [], 0)), box(1.4, .42, .4, WHITE, [x, .22, z]), box(1.44, .04, .44, WOOD, [x, .44, z]), box(.24, .16, .2, '#ffc12b', [x - .45, .54, z], [0, .3, 0], .02), ...[0, 1, 2].map(k => tube(.035, .035, .5, ['#ffffff', '#9fc3f2', '#ffffff'][k], [x + .3 + k * .08, .49 + k * .035, z], [Math.PI / 2, 0, .2]))],
  ([x, z]) => [box(1.4, .06, .4, WOOD, [x, .5, z]), box(.05, .5, .36, WOOD2, [x - .65, .25, z]), box(.05, .5, .36, WOOD2, [x + .65, .25, z]), box(1.3, .04, .3, WOOD, [x, 1.2, z - .02]), ...[-.45, 0, .45].flatMap((o, k) => plant(x + o, z, .55, false, .53)), ...[-.3, .25].flatMap(o => plant(x + o, z - .02, .42, false, 1.22))],
  ([x, z]) => [box(1.5, .95, .03, '#e8d9b5', [x, 1.5, z - .16], [], .01), ...[[-.42, .12, .3, .2], [-.3, -.2, .16, .28], [.05, .2, .22, .16], [.1, -.12, .24, .3], [.42, .14, .36, .24], [.52, -.24, .18, .13]].map(([a, b, w, h]) => ball(.5, '#8fb489', [x + a, 1.5 + b, z - .14], [w, h, .03])), ball(.03, '#e04b40', [x + .42, 1.62, z - .12]), box(1.4, .5, .4, WOOD2, [x, .26, z]), box(1.44, .04, .44, WOOD, [x, .52, z]), tube(.09, .1, .05, WOOD2, [x + .4, .57, z]), ball(.15, '#4a90c8', [x + .4, .75, z]), ball(.153, '#59b36b', [x + .4, .75, z], [1, .45, 1], [.3, 0, .3]), box(.36, .2, .26, '#a5622f', [x - .3, .64, z], [0, .1, 0], .03)],
  ([x, z]) => [...[-.36, .36].flatMap(o => [box(.66, 1.55, .5, INKY, [x + o, .78, z + .02], [], .03), ...[0, 1, 2, 3, 4].map(k => box(.56, .19, .02, '#414b66', [x + o, .3 + k * .24, z + .28], [], .006))])],
  ([x, z]) => shelf(x, z),
  // easel with a painting, paint pots
  ([x, z]) => [box(1.1, .8, .04, WHITE, [x, 1.25, z], [-.08, 0, 0], .01), box(1, .7, .02, '#fff2dd', [x, 1.25, z + .025], [-.08, 0, 0], 0), ...[['#ef8a2f', -.28, .12, .17], ['#c2417c', .02, -.06, .2], ['#2f73dd', .3, .1, .14], ['#ffc12b', -.1, .2, .09], ['#2f9d5c', -.3, -.18, .11]].map(([c, a, b, r]) => tube(r, r, .012, c, [x + a, 1.25 + b, z + .042 - b * .08], [Math.PI / 2 - .08, 0, 0])), ...[-.4, .4].map(o => box(.05, 1.65, .05, WOOD2, [x + o, .82, z - .04], [-.08, 0, o * .15], 0)), box(1.2, .05, .16, WOOD, [x, .82, z + .08]), ...['#e04b40', '#ffc12b', '#2f73dd', '#2f9d5c'].map((c, k) => [tube(.055, .055, .1, WHITE, [x - .3 + k * .2, .895, z + .09]), tube(.045, .045, .01, c, [x - .3 + k * .2, .95, z + .09])])],
  // one screen for each of the six others, in their colour, above a cabinet with a globe and a trophy
  ([x, z]) => [box(1.56, .86, .03, '#fbf5ea', [x, 1.52, z - .175], [], .01), ...[-.7, .7].map(o => box(.05, 1.4, .04, WOOD2, [x + o, .7, z - .19], [], 0)), ...[0, 1, 2, 3, 4, 5].flatMap(k => { const a = x + (k % 3 - 1) * .5, y = 1.72 - (k / 3 | 0) * .4, c = STYLE[k][3]; return [box(.47, .36, .04, '#17171f', [a, y, z - .14], [], .01), box(.42, .31, .01, '#223049', [a, y, z - .115], [], 0), box(.42, .05, .012, c, [a, y + .13, z - .113], [], 0), ...[0, 1, 2, 3].map(n => box(.05, .06 + (k * 3 + n * 5) % 7 * .018, .012, n % 2 ? c : '#dfe6f2', [a - .13 + n * .085, y - .12 + (.06 + (k * 3 + n * 5) % 7 * .018) / 2, z - .113], [], 0))]; }), box(1.5, .62, .42, WOOD2, [x, .33, z], [], .02), box(1.54, .04, .46, MARBLE, [x, .66, z], [], .01), ...[-.5, 0, .5].flatMap(o => [box(.46, .5, .02, '#80543a', [x + o, .34, z + .21], [], .008), ball(.02, BRASS, [x + o + .15, .36, z + .225])]), tube(.07, .09, .03, WOOD2, [x + .52, .7, z]), ball(.13, '#4a90c8', [x + .52, .85, z]), ring(.15, .01, BRASS, [x + .52, .85, z], [.4, .3, 0]), tube(.07, .08, .05, '#1b1a22', [x - .5, .71, z]), tube(.015, .03, .08, BRASS, [x - .5, .77, z]), tube(.08, .035, .13, BRASS, [x - .5, .87, z], [], 20), ...[-1, 1].map(k => ring(.035, .009, BRASS, [x - .5 + k * .08, .88, z])), ...[0, 1, 2, 3].map(k => box(.3 - k * .02, .035, .2, ['#8e3f3a', '#27514c', '#d0a65a', '#2f4f7d'][k], [x - .02, .7 + k * .036, z], [0, k * .13 - .2, 0], .005))],
];

for (const [kind, colors] of [[1, [WOOD, WOOD2, '#e2b985', '#dfb47e', '#e8c293', '#e5bd8a', '#ddb07a', '#d9a874', '#80543a', '#c08a5e', '#c08a5a']], [2, [MARBLE, '#ebe5db', '#f1ece4', '#e6dfd3', '#eee8df']], [3, [BRASS, METAL]], [5, ['#1b1a22', '#17171f', '#33323e', INKY]],
  [4, [...STYLE.flatMap(c => c.slice(1)), '#7c3f3a', '#c49a57', '#cfc3b2', '#8d7a68', '#d8cdbb', '#a28f78', '#e4d9c8', '#efe6d8', '#f3ead9', '#d9c7ab', '#2f5b57', '#5c2f2b', '#31475c', '#24455a', '#8a5a34', '#ffffff', '#c98350', '#dd9c68', '#fffaf0', '#efc9a4', '#f4d6b6']]]) for (const c of colors) FEEL.set(c, kind);
// Dark where something stands on the floor, softer further away.
function floorShade() {
  const c = document.createElement('canvas'), k = 48, x = c.getContext('2d'); c.width = 2 * WING * k; c.height = -2 * B * k; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
  for (const [blur, much] of [[16, .5], [5, .55]]) { x.filter = `blur(${blur}px)`; x.globalAlpha = much * .8; SOLID.forEach(([a, b, w, d]) => x.fillRect((a - w / 2 + WING) * k, (b - d / 2 - B) * k, w * k, d * k)); }
  shade.map.value = new THREE.CanvasTexture(c); shade.size.value.set(2 * WING, -2 * B); shade.up.value.set(HALL[1], RISE);
}
const halo = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffcf87b0'); g.addColorStop(.35, '#ffb45c40'); g.addColorStop(1, '#ffb45c00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false }); };

// The meeting room: a long table for six and a chair at the head for the user, a screen, coffee on the side.
function meetingRoom() {
  const { table: [x, z], screen: [sx, sz], buffet: [bx, bz] } = MEETING, chair = (a, b, face, c, s = 1) => { const t = (u, y, v, w, h, d, col, lean = 0) => box(w * s, h, d * s, col, [a + u * Math.cos(face) + v * Math.sin(face), y, b - u * Math.sin(face) + v * Math.cos(face)], [lean, face, 0], .035); return [t(0, .4, 0, .48, .09, .48, c), t(0, .78 + (s - 1) * .5, -.24, .46, .56 * s, .07, c), ...[-.26, .26].map(o => t(o, .56, .02, .04, .04, .34, BRASS)), tube(.03, .03, .28, METAL, [a, .24, b]), tube(.2, .22, .03, INKY, [a, .06, b], [], 20)]; };
  const out = [...rug(x, z, 7, 3.9, '#31475c', '#c49a57'), box(4.9, .08, 1.25, WOOD2, [x, .72, z], [], .035), box(4.6, .012, .34, MARBLE, [x, .765, z], [], 0), box(4.94, .025, 1.29, BRASS, [x, .675, z], [], .01), ...[-1.7, 1.7].map(o => box(.5, .6, .7, WOOD2, [x + o, .34, z], [], .03)), ...[-1.7, 1.7].map(o => box(.54, .04, .74, BRASS, [x + o, .04, z], [], .01)), ...flowers(x, .77, z)];
  for (const o of [-1.5, 0, 1.5]) for (const k of [-1, 1]) out.push(chair(x + o, z + k * .95, k < 0 ? 0 : Math.PI, '#24455a'), box(.3, .012, .22, '#ffffff', [x + o, .772, z + k * .42], [0, .06 * k, 0], 0), box(.02, .012, .18, INKY, [x + o + .2, .775, z + k * .42], [0, .2, 0], 0), tube(.035, .028, .09, WHITE, [x + o - .26, .81, z + k * .34]));
  out.push(chair(x - 2.85, z, Math.PI / 2, '#2c3350', 1.1), box(.22, .012, .3, '#ffffff', [x - 2.1, .772, z], [0, .1, 0], 0), box(.18, .012, .02, INKY, [x - 2.1, .775, z + .2], [], 0)); // the 总管
  out.push(chair(x + 2.85, z, -Math.PI / 2, '#8a5a34', 1.15), box(.24, .014, .34, '#8a5a34', [x + 2.1, .772, z], [], .004)); // the user's seat
  out.push(box(.07, 1.3, 2.4, '#17171f', [sx, 1.25, sz], [], .02), ...[-.8, .8].flatMap(o => [box(.05, .62, .05, METAL, [sx, .32, sz + o]), box(.4, .03, .07, METAL, [sx, .02, sz + o])]));
  out.push(box(1.7, .7, .45, WOOD, [bx, .37, bz], [], .02), box(1.74, .03, .49, MARBLE, [bx, .735, bz], [], .01), ...[-.42, .42].map(o => box(.8, .54, .02, '#c08a5e', [bx + o, .38, bz - .23], [], .008)), box(.3, .36, .28, INKY, [bx - .5, .93, bz], [], .03), ...[0, 1, 2].map(k => tube(.045, .04, .09, WHITE, [bx - .1 + k * .13, .8, bz])), tube(.17, .11, .1, WOOD2, [bx + .55, .8, bz]), ...[-.05, .06].map((o, k) => ball(.07, ['#c9503f', '#e0ad3c'][k], [bx + .55 + o, .88, bz])), plant(12.1, -2.2, 1.05, true), plant(4.5, -2.2, .95, true));
  return out;
}

export async function buildRoom() {
  floorShade();
  const g = new THREE.Group(), out = [floor()], backWall = [], leftWall = [];
  const furniture = i => { const r = ROOMS[i]; return lift([desk(r.desk, '#fbf5ea'), bed(r.bed, STYLE[i]), studio(r, STYLE[i][3]), place(OWN[i]([0, 0]).flat(9), r.own, r.ownFace)], level(r.bed)); };
  for (const [i, r] of ROOMS.entries()) {
    await breathe(); const [tone, , , accent] = STYLE[i], back = r.z[0] === B, cz = (r.z[0] + r.z[1]) / 2, panel = '#e9d8be', up = level(r.bed);
    if (back) { backWall.push(lift([wall(r.x[0], r.x[1], B, { color: tone, wins: r.wins, curtain: '#fffaf0' }), box(7.5, .76, .02, panel, [r.x[0] + 3.75, .4, B + .012], [], 0)], RISE)); }
    else { const x = (r.x[0] + r.x[1]) / 2, z = HALL[1] + .11; out.push(box(6.46, .76, .03, panel, [x, .4, HALL[1] + .085], [], 0), box(6.46, .03, .04, BRASS, [x, .79, HALL[1] + .09], [], 0), box(.95, .62, .04, WOOD2, [r.x[0] + 3.95, 1.62, z], [], .01), box(.87, .54, .02, WHITE, [r.x[0] + 3.95, 1.62, z + .015], [], 0), ball(.5, accent, [r.x[0] + 3.84, 1.6, z + .026], [.4, .3, .01]), ball(.5, '#f3d9b8', [r.x[0] + 4.1, 1.7, z + .03], [.28, .2, .01])); }
    // the side wall seen from inside this room
    if (r.x[0] === L) { leftWall.push(lift([wall(r.z[0], r.z[1], L, { turn: true, color: tone, wins: [[r.z[0] + 2.5, r.z[0] + 4]], curtain: '#fffaf0' }), box(.02, .76, 6, panel, [L + .012, .4, cz], [], 0)], up)); }
    else out.push(lift([box(.02, LOW - .02, 5.92, tone, [r.x[0] + .08, LOW / 2, cz], [], 0), box(.03, .7, 5.92, panel, [r.x[0] + .085, .36, cz], [], 0)], up));
    if (!back) out.push(furniture(i));
  }
  leftWall.push(lift(wall(HALL[0], HALL[1], L, { turn: true }), RISE), wall(LIVING, FRONT, L, { turn: true, wins: [[4.1, 5.6], [6.2, 7.7]], curtain: '#d9c7ab' }));
  // the wall on the viewer's side of every studio is only knee-high, so you can look in
  for (const [a, b, c, d] of WALLS) { const y = level([a, (b + d) / 2 - .01]), h = b === HALL[1] && b === d ? RISE - .3 : b === d && (b === HALL[0] || a < E && b === LIVING && a < 4 || a > E - .1 && b === LIVING) ? .4 : LOW, flat = b === HALL[1] && b === d; out.push(lift([box(c - a + .14, h, d - b + .14, WALL, [(a + c) / 2, h / 2, (b + d) / 2], [], 0), flat ? [] : box(c - a + .18, .06, d - b + .18, TRIM, [(a + c) / 2, h + .03, (b + d) / 2], [], 0)], flat ? 0 : y)); }
  out.push(lift(rug((WING + L) / 2, (HALL[0] + HALL[1]) / 2, WING - L - 1, .95, '#d98f6b', '#f7e3c8'), RISE));
  for (const make of [house, kitchen, living, meetingRoom]) { await breathe(); out.push(make()); }
  // pictures and a brass line on the low walls you see from the living room
  for (const [a, b] of [[L, 2.4], [5.9, E]]) out.push(box(b - a, .025, .02, BRASS, [(a + b) / 2, .3, LIVING + .08], [], 0));

  // The two high outer walls, with what hangs on them, make way for a low wall when you look from behind them. They keep their shadow, so the light stays the same.
  const hangs = p => { p.computeBoundingBox(); const b = p.boundingBox; return b.max.z < B + .15 && b.min.y > RISE + 1.2; }, parts = out.flat(Infinity);
  const high = [0, 1].map(() => coat(paint.clone())), put = (list, material) => { const m = solid(list, material); g.add(m); return m; };
  const add = async (list, shadow) => { for (let i = 0; i < list.length; i += 400) { await breathe(); put(list.slice(i, i + 400)).castShadow = shadow; } };
  await add(parts.filter(p => !hangs(p)), true); await breathe();
  const small = [ROOMS.map((r, i) => r.z[0] === B ? [] : suite(STYLE, i)), details()].flat(Infinity); await add(small.filter(p => !hangs(p)), false); // too small for a shadow you would see, and half the work
  parts.push(...small.filter(hangs));
  put([...backWall, parts.filter(hangs)], high[0]); put(leftWall, high[1]);
  const low = [[[WING - L + .3, .16, (WING + L) / 2, B - .08, RISE]], [[.16, HALL[1] - B + .16, L - .08, (HALL[1] + B) / 2, RISE], [.16, FRONT - HALL[1] + .15, L - .08, (FRONT + HALL[1]) / 2, 0]]].map(list => { const m = solid(list.map(([w, d, x, z, y]) => [box(w, LOW, d, '#f2ebde', [x, y + LOW / 2, z], [], 0), box(w + .04, .06, d + .04, TRIM, [x, y + LOW + .03, z], [], 0)])); m.castShadow = false; g.add(m); return m; });
  const panes = [], glass = new THREE.MeshBasicMaterial({ transparent: true, opacity: .5 }), clear = new THREE.MeshBasicMaterial({ color: '#cfe6ec', transparent: true, opacity: .3, side: THREE.DoubleSide });
  for (const r of ROOMS) if (r.z[0] === B) for (const [from, to] of r.wins) { const a = (from + to) / 2, w = to - from; const m = panes[panes.length] = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), glass); m.position.set(a, RISE + 1.45, B - .1); g.add(m); }
  // doors: closed unless somebody is passing; the meeting room has two leaves
  const doors = ROOMS.map((r, i) => { const p = new THREE.Group(), w = r.door[1] - r.door[0] - .02; p.position.set(r.door[0] + .01, level(r.bed), r.doorZ); p.add(solid([box(w, LOW - .03, .06, STYLE[i][2], [w / 2, LOW / 2, 0], [], .015), box(w - .3, .4, .07, STYLE[i][0], [w / 2, .85, 0], [], .02), ball(.04, BRASS, [w - .1, .62, .06]), ball(.04, BRASS, [w - .1, .62, -.06]), box(.06, .16, .075, BRASS, [w - .1, .62, 0], [], .01), box(w - .3, .34, .074, STYLE[i][3], [w / 2, .32, 0], [], .02), ...[.2, 1.05].map(y => tube(.018, .018, .1, BRASS, [.01, y, .035])), box(.26, .09, .085, '#fbfaf6', [w / 2, 1.14, 0], [], .008), box(.05, .05, .09, STYLE[i][3], [w / 2 - .08, 1.14, 0], [], 0), box(.11, .018, .09, INKY, [w / 2 + .03, 1.14, 0], [], 0)])); g.add(p); return { p, mid: (r.door[0] + r.door[1]) / 2, z: r.doorZ, into: 1, open: 0 }; });
  const [rx, rz] = ROOMS[3].own, leds = [0, 1, 2, 3, 4].flatMap(k => [-.36, .36].map((o, n) => { const m = glow([box(.05, .035, .01, '#fff', [rx + o - .2, .3 + k * .24, rz + .295], [], 0), box(.03, .035, .01, '#fff', [rx + o - .1, .3 + k * .24, rz + .295], [], 0)], (k + n) % 3 === 1 ? '#ffc12b' : '#5dffa0'); m.position.y = RISE; g.add(m); return m; }));
  const lamps = ROOMS.map(({ desk: [x, z], bed }, i) => { const m = glow([ball(.07, '#fff', [x + .53, 1.06, z + .13]), box(.1, .1, .004, '#fff', [x, .9, z + .117], [.24, 0, 0], .002)], '#59627a'); m.position.y = level(bed); g.add(m); return m; });
  // Light after dark: one lamp for each lived-in suite, three for the living room. They reach just their own room.
  const bulb = (x, z, reach) => { const l = new THREE.PointLight('#ffc27a', 0, reach, 1.1); l.position.set(x, 2 + level([x, z]), z); g.add(l); return l; };
  const haze = halo(), lit = list => { const m = glow(list.map(([x, y, z, a, b, h]) => tube(a + .006, b + .006, h + .012, '#fff', [x, y, z])), '#ffdf9e'); for (const [x, y, z] of list) { const s = new THREE.Sprite(haze); s.position.set(x, y, z); s.scale.setScalar(1.5); m.add(s); } m.position.y = level([list[0][0], list[0][2]]); g.add(m); return m; };
  const night = [...ROOMS.map((r, i) => ({ who: i, l: bulb((r.x[0] + r.x[1]) / 2, r.z[0] + 3, 5.4), m: lit([[r.bed[0] + 1.03, .77, r.bed[1] - .85, .08, .13, .16], [r.lamp[0], LAMP[0], r.lamp[1], ...LAMP.slice(1)]]) })), { who: ROOMS.length, l: bulb(...MEETING.table, 6) },
    { l: bulb(-6.9, 5.9, 6.5), m: lit([[-9.2, 1.5, LIVING + .45, .12, .22, .26], [-4.35, 1.5, 7.95, .12, .22, .26]]) }, { l: bulb(1.4, 6, 6.5) }, { l: bulb(9.4, 5.7, 5.5) }, { l: bulb(15.6, 5.8, 5.5) }];
  // what lies over somebody in bed, and the picture on the television
  const covers = ROOMS.map(({ bed: [x, z] }, i) => { const m = solid([pill(.24, .32, STYLE[i][3], [x, .56, z - .02], [Math.PI / 2, 0, 0], [1.35, 1, .95]), pill(.2, .6, STYLE[i][3], [x, .53, z + .42], [Math.PI / 2, 0, 0], [1.4, 1, .9]), ...[-.12, .12].map(o => ball(.13, STYLE[i][3], [x + o, .66, z + .86], [.85, 1.05, .8])), pill(.17, .36, '#ffffff', [x, .6, z - .36], [0, 0, Math.PI / 2], [.62, 1, .62]), ...[-.17, 0, .17].map(o => pill(.012, .75, STYLE[i][2], [x + o, .79 - Math.abs(o) * .24, z + .06], [Math.PI / 2 + .02, 0, 0]))]); m.visible = false; m.position.y = level([x, z]); g.add(m); return m; });
  const screen = [['#2c6fa8', '#8fd0e8', '#f3c65f'], ['#7a3f8f', '#e58fa8', '#ffd98a'], ['#2f7d55', '#a6d98f', '#fff1c4']].map(([a, b, c]) => { const m = new THREE.Group(), z = TV[1] - .025; m.add(glow([box(2, 1.06, .01, a, [TV[0], 1.14, z], [], 0)], a), glow([box(2, .4, .01, b, [TV[0], .81, z + .006], [], 0)], b), glow([tube(.16, .16, .01, c, [TV[0] + .5, 1.36, z + .008], [Math.PI / 2, 0, 0])], c)); m.visible = false; g.add(m); return m; });
  const [pw, ph, px, py, pz] = tvPicture, homes = ROOMS.map(r => { const m = new THREE.Group(); m.add(glow(place([box(pw, ph, .006, '#fff', [px, py, pz], [], 0)], r.tv, Math.PI / 2), '#8fd0e8'), glow(place([box(pw, .2, .008, '#fff', [px, py - .18, pz], [], 0)], r.tv, Math.PI / 2), '#7fbf8a'), glow(place([tube(.08, .08, .008, '#fff', [px + .25, py + .12, pz + .002], [Math.PI / 2, 0, 0])], r.tv, Math.PI / 2), '#ffe08a')); m.position.y = level(r.bed); m.visible = false; g.add(m); return m; });
  for (const [k, x] of MEETING.door.entries()) { // glass in a wooden frame
    const p = new THREE.Group(), w = .74, s = k ? -1 : 1; p.position.set(x, 0, LIVING);
    p.add(solid([box(w, .1, .06, WOOD2, [s * w / 2, .08, 0], [], 0), box(w, .1, .06, WOOD2, [s * w / 2, LOW - .06, 0], [], 0), ...[.05, w - .05].map(o => box(.09, LOW - .03, .06, WOOD2, [s * o, LOW / 2, 0], [], 0)), box(.03, .34, .12, BRASS, [s * (w - .05), .7, 0], [], 0)]));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - .16, LOW - .2), clear); pane.position.set(s * w / 2, LOW / 2, 0); p.add(pane); g.add(p);
    doors.push({ p, mid: (MEETING.door[0] + MEETING.door[1]) / 2, z: LIVING, into: s, open: 0 });
  }
  const [mx, mz] = MEETING.screen, slide = new THREE.Group(); slide.visible = false; g.add(slide); // what is on the screen while they meet
  slide.add(glow([box(.01, 1.18, 2.28, '#f4f1ea', [mx + .04, 1.25, mz], [], 0)], '#f4f1ea'), glow([box(.01, .1, 1, '#24455a', [mx + .05, 1.66, mz + .45], [], 0), ...[0, 1, 2].map(k => box(.01, .05, .8 - k * .15, '#24455a', [mx + .05, 1.42 - k * .14, mz + .55 + k * .075], [], 0))], '#24455a'), glow([.3, .5, .42, .75].map((h, k) => box(.01, h, .16, '#fff', [mx + .05, .78 + h / 2, mz - .2 - k * .23], [], 0)), '#e5822f'));
  // Everything upstairs that is not a wall. It comes after the rest, so the page can start building downstairs.
  async function upstairs() {
    for (const [i, r] of ROOMS.entries()) if (r.z[0] === B) for (const [make, shadow] of [[furniture, true], [k => suite(STYLE, k), false]]) {
      await breathe(); const list = make(i).flat(Infinity), hung = list.filter(hangs); await breathe();
      put(list.filter(p => !hung.includes(p))).castShadow = shadow; if (hung.length) put(hung, high[0]);
    }
  }
  return { group: g, upstairs, present: on => { slide.visible = on; }, cover: (i, on, t) => { covers[i].visible = on; covers[i].scale.y = 1 + Math.sin(t * 1.2) * .018; },
    face(look) { [look.z, look.x].forEach((from, i) => { const seen = from > 0; high[i].colorWrite = high[i].depthWrite = seen; low[i].visible = !seen; }); for (const m of panes) m.visible = look.z > 0; },
    panes(much) { glass.opacity = .5 * much; clear.opacity = .3 * much; },
    glass(color, dark) { glass.color.set(color); for (const n of night) n.l.visible = dark > 0; }, // no lamp costs anything by day
    // awake: per suite, whether its owner is up and in it; late: whether the living room is lit
    tick(t, dt, busy, people, tv, dark, awake, late, watching) {
      homes.forEach((m, i) => { m.visible = watching[i]; });
      if (dark > 0) for (const { who, l } of night) { const on = who == null ? late : awake[who]; l.intensity += ((on ? 7 * dark : 0) - l.intensity) * Math.min(1, dt * 4); }
      for (const { l, m } of night) if (m) m.visible = dark > 0 && l.intensity > 1;
      screen.forEach((m, k) => { m.visible = tv && (t / 5 | 0) % 3 === k; });
      for (const d of doors) { const near = people.some(([x, z]) => Math.abs(x - d.mid) < .6 && Math.abs(z - d.z) < .85); d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 6); d.p.rotation.y = d.into * d.open * 1.5; }
      leds.forEach((m, k) => { m.visible = Math.sin(t * (2 + k * .7) + k * 2) > -.6; });
      lamps.forEach((m, i) => m.material.color.set(busy[i] || dark > .5 && awake[i] ? '#ffe9a3' : '#59627a'));
    } };
}
