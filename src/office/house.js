// What makes it a house of two floors: the floor slab, the stairs with their railings, the outside walls under the upstairs rooms, and the garden.
import { BACK, E, FRONT, GARDEN, HALL, L, LIVING, RISE, STAIRS, WING } from './plan.js';
import { ball, box, pill, ring, tube } from './shapes.js';

const CREAM = '#fbf5ea', WALL = '#f6ecde', OAK = '#dcb482', OAK2 = '#c4955f', TRIM = '#e9b994', GLASS = '#8fc3d4', LEAF = ['#5f9a62', '#78ad6c', '#4d8556'], EDGE = HALL[1], TOP = RISE - .3;
const many = (n, f) => Array.from({ length: n }, (_, k) => f(k)), pair = f => [-1, 1].map(f);
// Posts and a handrail from one point to another; both ends may have their own height.
function railing([x0, y0, z0], [x1, y1, z1], gap = .2) {
  const flat = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(flat / gap)), at = k => [x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, z0 + (z1 - z0) * k / n], long = Math.hypot(flat, y1 - y0), along = x1 !== x0, tilt = Math.atan2(y1 - y0, flat);
  const bar = (y, t, c) => box(along ? long : t, .05, along ? t : long, c, [(x0 + x1) / 2, (y0 + y1) / 2 + y, (z0 + z1) / 2], along ? [0, 0, tilt] : [-tilt, 0, 0], .01);
  return [bar(.86, .08, OAK), bar(.1, .04, CREAM), many(n + 1, k => { const [x, y, z] = at(k), post = k % 6 === 0 || k === n; return box(post ? .06 : .022, post ? .9 : .76, post ? .06 : .022, post ? OAK2 : CREAM, [x, y + (post ? .45 : .48), z], [], 0); })];
}
function stairs() {
  const [a, b] = STAIRS.x, [top, end] = STAIRS.z, n = 14, deep = (end - top) / n, mid = (a + b) / 2;
  return [many(n, k => { const y = RISE * (1 - (k + .5) / n), z = top + (k + .5) * deep; return [box(b - a - .14, y - .04, deep, CREAM, [mid, (y - .04) / 2, z], [], 0), box(b - a - .12, .05, deep + .04, OAK, [mid, y - .025, z + .02], [], .01), box(.8, .012, deep + .045, '#d98f6b', [mid, y + .004, z + .021], [], 0), pair(s => box(.03, .014, deep + .046, '#f7e3c8', [mid + s * .34, y + .005, z + .0215], [], 0))]; }),
    pair(s => railing([s < 0 ? a : b, RISE, top], [s < 0 ? a : b, 0, end], .15))];
}
// a window or a door on the outside, on the wall at x or z
const pane = (x, y, z, w, h, side) => { const b = (dw, dh, t, c) => box(side ? t : dw, dh, side ? dw : t, c, [x, y, z], [], 0); return [b(w + .14, h + .14, .2, CREAM), b(w, h, .22, GLASS), b(.05, h, .24, CREAM), b(w, .05, .24, CREAM)]; };
function outside() {
  const mid = (L + WING) / 2, deep = EDGE - BACK, z = (BACK + EDGE) / 2, wide = WING - L;
  return [box(wide + .3, TOP, .16, WALL, [mid, TOP / 2, BACK - .08], [], 0), pair(s => box(.16, TOP, deep, WALL, [s < 0 ? L - .08 : WING + .08, TOP / 2, z], [], 0)), box(wide + .3, .4, .2, '#e9d8be', [mid, .2, BACK - .08], [], 0), pair(s => box(.2, .4, deep, '#e9d8be', [s < 0 ? L - .08 : WING + .08, .2, z], [], 0)),
    many(8, k => pane(L + 1.9 + k * 3.74, 1.35, BACK - .08, 1.3, 1.1)), pair(s => many(2, k => pane(s < 0 ? L - .08 : WING + .08, 1.35, BACK + 2 + k * 3.9, 1.5, 1.1, true))),
    // the slab the upstairs stands on; a gap where the stairs arrive is not needed, they end at its edge
    box(wide + .4, .24, deep + .16, '#e2b985', [mid, RISE - .18, z], [], .03), box(wide + .44, .06, deep + .2, TRIM, [mid, RISE - .3, z], [], .01),
    railing([L + .1, RISE, EDGE], [STAIRS.x[0], RISE, EDGE]), railing([STAIRS.x[1], RISE, EDGE], [WING - .1, RISE, EDGE])];
}
const lounger = ([x, z]) => [box(.8, .1, .72, OAK, [x, .26, z], [], .02), pair(s => [box(.08, .1, .74, OAK, [x + s * .37, .56, z], [], .02), pair(k => box(.06, .52, .06, OAK2, [x + s * .37, .27, z + k * .3], [], .01))]), box(.66, .13, .6, CREAM, [x, .38, z + .02], [], .05), box(.66, .5, .14, CREAM, [x, .62, z - .29], [-.2, 0, 0], .06), box(.36, .26, .1, '#f0b070', [x, .6, z - .16], [-.3, 0, 0], .045)];
const tree = ([x, z], k) => [tube(.33, .27, .36, k ? '#c98350' : CREAM, [x, .18, z], [], 26), tube(.3, .3, .02, '#6b4d38', [x, .355, z], [], 22), tube(.045, .06, .8, OAK2, [x, .74, z]), many(9, n => { const a = n * 2.4, o = .26 * (n % 3 ? 1 : .2); return ball(.3, LEAF[n % 3], [x + Math.cos(a) * o, 1.25 + (n % 4) * .16, z + Math.sin(a) * o], [1, .85, 1], [], 0, 14); }), many(7, n => ball(.045, k ? '#f2a03d' : '#ffffff', [x + Math.cos(n * 1.9) * .43, 1.2 + n % 4 * .15, z + Math.sin(n * 1.9) * .43]))];
function garden() {
  const [px, pz] = GARDEN.pool, mid = (E + WING) / 2, wide = WING - E, hedge = (x, z, w, d) => [box(w, .42, d, LEAF[0], [x, .21, z], [], .1), many(Math.round(Math.max(w, d) / .3), k => { const u = -Math.max(w, d) / 2 + .15 + k * .3; return ball(.16, LEAF[k % 3], [x + (w > d ? u : 0), .4, z + (w > d ? 0 : u)], [1, .7, 1]); })];
  return [box(wide, .03, FRONT - LIVING, '#9cc67f', [mid, -.045, (LIVING + FRONT) / 2], [], 0), many(8, k => box(wide - .04, .03, .185, k % 2 ? '#d9ae7a' : '#e2ba88', [mid, -.03, LIVING + .14 + k * .2], [], .006)),
    many(4, k => tube(.24, .24, .02, '#efe6d8', [13.1 + k * .05, -.022, 5.2 + k * .62], [], 20)), many(26, k => { const x = E + .4 + (k * 1.73) % (wide - .8), z = 5.15 + (k * .97) % 3; return Math.abs(x - px) < 1.7 && Math.abs(z - pz) < 1.2 ? [] : [ball(.035, ['#fff', '#f6b8a8', '#f8d568'][k % 3], [x, .03, z]), box(.01, .05, .01, LEAF[1], [x, 0, z], [], 0)]; }),
    box(2.9, .1, 1.9, '#f3ead9', [px, .01, pz], [], .04), box(2.5, .11, 1.5, '#6cc3d6', [px, .012, pz], [], .02), many(5, k => box(.5 + k % 3 * .2, .004, .025, '#c9eef4', [px - .8 + k * .4, .07, pz - .5 + (k * .37) % 1], [], 0)), ring(.26, .075, '#f0826a', [px + .6, .1, pz + .25], [Math.PI / 2, 0, 0]), many(4, k => ring(.26, .077, CREAM, [px + .6, .1, pz + .25], [Math.PI / 2, 0, k * Math.PI / 2], .35)),
    GARDEN.chairs.map(lounger), tube(.2, .2, .03, CREAM, [14.7, .42, 5.9], [], 26), tube(.03, .12, .4, OAK2, [14.7, .2, 5.9]), many(2, k => [tube(.03, .024, .11, '#f6cf7a', [14.63 + k * .14, .49, 5.88 + k * .06], [], 14), tube(.005, .005, .09, '#e0604a', [14.64 + k * .14, .57, 5.88 + k * .06], [0, 0, -.2], 6)]),
    tube(.03, .03, 2, OAK2, [14.7, 1, 5.35]), tube(.03, 1.05, .42, CREAM, [14.7, 1.98, 5.35], [], 8), tube(.52, 1.055, .22, '#f0b070', [14.7, 1.875, 5.35], [], 8), GARDEN.trees.map(tree),
    hedge(mid, FRONT - .15, wide - .1, .26), hedge(WING - .15, (LIVING + FRONT) / 2 + .1, .26, FRONT - LIVING - .4)];
}
export const house = () => [stairs(), outside(), garden()];
