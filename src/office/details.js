// Everything small that makes the home look lived in: keys on the laptops, stitches, slippers, cutlery, notes on the fridge. It never moves, so it joins the one big mesh.
import { BACK as B, BAR, COFFEE, DINING, E, HALL, ISLAND, KITCHEN, L, LIVING, MEETING, PIANO, RISE, ROOMS, TV, level } from './plan.js';
import { ball, box, pill, ring, tube } from './shapes.js';

const WOOD = '#dcb482', WOOD2 = '#c4955f', INK = '#2a3045', BRASS = '#e2b36a', METAL = '#9a9cab', PAPER = '#fbfaf6', LINE = '#9aa3b5', FLAT = [Math.PI / 2, 0, 0];
const lift = (list, y) => list.flat(9).map(p => p.translate(0, y, 0));
const many = (n, f) => Array.from({ length: n }, (_, k) => f(k)), pair = f => [-1, 1].map(f);
export const fringe = (x, z, w, d, c) => pair(s => many(Math.round(d / .07), k => box(.07, .012, .022, c, [x + s * (w / 2 + .03), -.02, z - d / 2 + .035 + k * d / Math.round(d / .07)], [0, (k % 3 - 1) * .18, 0], 0)));
// A thin moulding on a wall that faces the viewer.
const frame = (x0, x1, y0, y1, z, c, t = .018) => [y0, y1].map(y => box(x1 - x0, t, .018, c, [(x0 + x1) / 2, y, z], [], 0)).concat([x0, x1].map(x => box(t, y1 - y0, .018, c, [x, (y0 + y1) / 2, z], [], 0)));
const mug = (x, y, z, c, r = .034) => [tube(r, r * .85, .08, c, [x, y + .04, z], [], 16), tube(r * .85, r * .85, .006, '#6b3f22', [x, y + .079, z], [], 14), ring(r * .62, .007, c, [x + r * 1.25, y + .042, z])];
const diamond = (x, z, s, c, inner) => [box(s, .006, s, c, [x, 0, z], [0, Math.PI / 4, 0], 0), box(s * .72, .008, s * .72, inner, [x, 0, z], [0, Math.PI / 4, 0], 0), box(s * .36, .01, s * .36, c, [x, 0, z], [0, Math.PI / 4, 0], 0)];
const books = (x, y, z, list) => { let h = y; return list.map(([w, t, d, c, a]) => { const o = [box(w, t, d, c, [x, h + t / 2, z], [0, a, 0], .006), box(w - .015, t * .6, d - .01, PAPER, [x + .006, h + t / 2, z + .006], [0, a, 0], 0)]; h += t; return o; }); };

function atDesk([x, z], c) {
  const y = .71;
  return [
    many(4, r => many(11, k => box(.031, .007, .026, '#dfe5ee', [x - .19 + k * .038, y + .067, z - .2 + r * .036], [], 0))), box(.12, .004, .055, '#aeb8c8', [x, y + .06, z - .235], [], 0), box(.46, .285, .004, '#1d2b45', [x, y + .172, z + .086], [.24, 0, 0], 0),
    many(6, k => box([.2, .28, .16, .24, .12, .2][k], .012, .004, ['#ffc12b', '#8fd0e8', '#ffffff', '#e58fa8', '#8fd0e8', '#7fd6a1'][k], [x - .1 + (k % 3) * .02, y + .26 - k * .035, z + .1045 - k * .0085], [.24, 0, 0], 0)), tube(.022, .022, .004, '#eef2f6', [x, y + .165, z + .1035], [Math.PI / 2 + .24, 0, 0], 16),
    box(.22, .006, .19, INK, [x + .4, y + .004, z - .16], [], 0), ball(.034, PAPER, [x + .4, y + .018, z - .16], [.8, .6, 1.2]), box(.004, .012, .025, c, [x + .4, y + .036, z - .18], [], 0),
    tube(.052, .052, .008, WOOD2, [x + .36, y + .004, z + .16], [], 18), mug(x + .36, y + .006, z + .16, c),
    tube(.045, .04, .1, INK, [x - .72, y + .05, z + .26], [], 16), many(4, k => tube(.006, .006, .16, ['#e4574c', '#ffc12b', '#2f73dd', '#2f9d5c'][k], [x - .735 + k * .011, y + .12, z + .25 + k % 2 * .02], [k * .08 - .1, 0, .2 - k * .13])),
    many(6, k => box([.12, .19, .17, .19, .15, .1][k], .003, .007, k ? LINE : c, [x - .5 - (k ? 0 : .03), y + .027, z - .11 + k * .042], [0, -.1, 0], 0)), box(.075, .02, .075, '#ffd84a', [x - .27, y + .01, z + .28], [0, .2, 0], 0), box(.075, .008, .075, '#ff9fb0', [x - .18, y + .005, z + .3], [0, -.15, 0], 0),
    [.17, .36, .55].map(h => box(.36, .16, .014, '#e6c496', [x + .58, h, z + .331], [], .004)), box(1.02, .24, .012, '#e6c496', [x - .2, .46, z + .317], [], .004),
    tube(.1, .08, .22, METAL, [x - .6, .11, z - .2], [], 20), many(4, k => ball(.045, PAPER, [x - .63 + k % 2 * .06, .2 + (k >> 1) * .03, z - .23 + (k >> 1) * .06], [1, .8, .9])),
    pair(s => [box(.05, .03, .26, INK, [x + s * .27, .53, z - .77], [], .012), box(.03, .15, .04, METAL, [x + s * .27, .46, z - .86], [], 0)]), box(.05, .3, .03, METAL, [x, .5, z - 1.03], [-.12, 0, 0], 0), [-.1, .1].map(o => box(.36, .008, .008, INK, [x, .72 + o, z - .965 - o * .12], [-.12, 0, 0], 0)),
  ];
}
function atBed([x, z], [, rug, fabric, accent]) {
  const n = x + 1.03, m = z - .85, y = .502;
  return [
    many(5, k => box(.007, .006, 1.02, fabric, [x - .56 + k * .28, .551, z + .1], [], 0)), many(4, k => box(1.6, .006, .007, fabric, [x, .551, z - .12 + k * .22], [], 0)), many(5, i => many(4, k => ball(.011, BRASS, [x - .56 + i * .28, .553, z - .12 + k * .22], [1, .5, 1]))),
    [-.03, .03].map(o => box(1.56, .005, .01, accent, [x, .566, z - .4 + o], [], 0)), pair(s => many(9, k => box(.012, .07, .022, rug, [x + s * .836, .44, z + .6 + k * .044], [0, 0, s * .12], 0))), many(3, k => box(1.6, .005, .018, rug, [x, .567, z + .68 + k * .1], [], 0)),
    [-.62, -.31, 0, .31, .62].flatMap(o => [.82, 1.04].map(h => ball(.017, BRASS, [x + o, h, z - .967], [1, 1, .5]))), pair(s => box(.5, .006, .006, accent, [x + s * .38, .615, z - .54], [-.25, 0, 0], 0)), ball(.02, BRASS, [x + .02, .7, z - .47], [1, 1, .5]),
    pair(s => [ball(.075, accent, [x + 1.03 + s * .075, .025, z + .5], [.62, .34, 1.45]), ball(.06, rug, [x + 1.03 + s * .075, .045, z + .56], [.85, .55, .8])]),
    [.17, .36].map(h => [box(.34, .16, .014, '#c08a5e', [n, h, m + .192], [], .006), ball(.016, BRASS, [n, h, m + .206])]),
    tube(.045, .045, .035, accent, [n + .12, y + .05, m + .12], FLAT, 18), tube(.037, .037, .038, PAPER, [n + .12, y + .05, m + .121], FLAT, 18), box(.004, .026, .003, INK, [n + .12, y + .06, m + .142], [], 0), box(.018, .004, .003, INK, [n + .128, y + .05, m + .142], [], 0), pair(s => ball(.015, BRASS, [n + .12 + s * .026, y + .1, m + .12])),
    books(n - .1, y, m + .1, [[.14, .024, .17, fabric, .1], [.12, .02, .15, '#f3c64a', -.12]]),
  ];
}
const socket = (x, y, z) => [box(.09, .09, .012, PAPER, [x, y, z], [], 0), pair(s => box(.01, .022, .015, INK, [x + s * .015, y, z], [], 0))];
const clock = (x, y, z, h, m) => [tube(.13, .13, .03, BRASS, [x, y, z], FLAT, 26), tube(.115, .115, .034, PAPER, [x, y, z], FLAT, 26), many(12, k => box(.007, .02, .006, INK, [x + Math.sin(k * .5236) * .097, y + Math.cos(k * .5236) * .097, z + .018], [0, 0, -k * .5236], 0)), [[h, .055, .012], [m, .085, .008]].map(([a, l, w]) => box(w, l, .006, INK, [x + Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, z + .021], [0, 0, -a], 0)), ball(.01, '#e04b40', [x, y, z + .023])];

function suites(STYLE) {
  return ROOMS.map((r, i) => {
    const s = STYLE[i], back = r.z[0] === B, out = [atDesk(r.desk, s[3]), atBed(r.bed, s)];
    // door frame, mat in the hall, light switch
    out.push(r.door.map(x => box(.07, 1.3, .22, WOOD2, [x, .65, r.doorZ], [], 0)), [.68, .6].map((w, k) => box(w, .012 + k * .006, .3 - k * .08, k ? s[1] : s[2], [(r.door[0] + r.door[1]) / 2, -.022, r.doorZ + .28], [], 0)));
    if (back) { // potted herbs on the sills, ties round the curtains, a panel under the brass line
      for (const [a, b] of r.wins) out.push([.32, .68].map((u, k) => { const x = a + (b - a) * u; return [tube(.045, .035, .075, k ? '#e4744f' : PAPER, [x, .918, B + .07], [], 14), many(4, n => ball(.03, ['#3b9565', '#7da850'][k], [x + (n - 1.5) * .024, .975 + n % 2 * .03, B + .065], [.55, 1.4, .55], [0, 0, (1.5 - n) * .3]))]; }), [a - .06, b + .06].map(x => box(.31, .045, .13, s[3], [x, 1.12, B + .045], [], 0)));
    }
    return lift(out, level(r.bed));
  });
}
function hall() {
  const out = [], z = HALL[0] + .08; // the long wall you see behind the corridor
  for (const r of ROOMS) if (r.z[0] === B) { const a = r.x[0] + .2, b = r.door[0] - .2, w = (b - a) / 3; out.push(box(b - a + .35, .1, .03, PAPER, [(a + b) / 2, .05, z], [], 0), socket(a + w, .2, z + .005)); }
  return lift(out, RISE);
}
function kitchenBits() {
  const [kx, z] = KITCHEN, X = x => x + kx - 6, y = .872, wall = LIVING + .085, out = [];
  for (let r = 0; r < 4; r++) for (let x = X(4.42) + r % 2 * .09, k = 0; x < X(8.05); x += .18, k++) out.push(box(.17, .092, .02, ['#dfe9e2', '#cfe0d8', '#e9eee6', '#bfd6cc'][(k * 7 + r * 3) % 4], [x + .085, .93 + r * .1, wall], [], 0));
  const f = z + .397, fx = X(3.95);
  out.push(box(.13, .15, .006, '#ffd84a', [fx + .1, 1.5, f], [0, 0, .06], 0), many(3, k => box(.09, .006, .008, '#8a7430', [fx + .1, 1.53 - k * .03, f], [0, 0, .06], 0)), box(.12, .14, .006, PAPER, [fx + .28, 1.42, f], [0, 0, -.08], 0), ball(.03, '#7da850', [fx + .28, 1.41, f + .003], [1, 1, .15]), [['#e4574c', .1, 1.57], ['#2f73dd', .28, 1.485], ['#ffc12b', -.05, 1.35], ['#e58fa8', .02, 1.3]].map(([c, a, b]) => ball(.016, c, [fx + a, b, f + .006])), box(.2, .26, .012, '#17171f', [fx + .05, .88, f], [], .004), box(.12, .03, .016, '#8fd0e8', [fx + .05, .97, f], [], 0));
  out.push(many(3, k => ball(.014, ['#e04b40', '#5dffa0', PAPER][k], [X(4.83) + k * .05, 1.24, z + .165])), ring(.03, .006, METAL, [X(5.08), 1.23, z + .163]), tube(.035, .03, .07, METAL, [X(5.22), y + .035, z + .12], [], 16), many(3, k => [tube(.047, .047, .014, WOOD2, [X(5.45) + k * .13, y + .1, z], [], 16), ball(.012, BRASS, [X(5.45) + k * .13, y + .112, z])]));
  out.push(tube(.026, .026, .012, INK, [X(6.4), .906, z], [], 14), tube(.026, .03, .11, '#7fc4b8', [X(6.17), y + .055, z - .26], [], 14), tube(.008, .008, .04, PAPER, [X(6.17), y + .13, z - .26]), box(.09, .035, .06, '#ffd84a', [X(6.64), y + .02, z - .27], [0, .2, 0], .008));
  out.push(box(.24, .02, .34, WOOD, [X(6.92), y + .01, z + .02], [0, .1, 0], .008), many(4, k => tube(.032, .032, .01, '#e4574c', [X(6.9), y + .026, z - .06 + k * .045], [.35, 0, 0], 14)), box(.014, .008, .15, METAL, [X(6.99), y + .025, z - .01], [0, .15, 0], 0), box(.018, .016, .09, INK, [X(7.008), y + .028, z + .11], [0, .15, 0], 0));
  out.push(tube(.05, .045, .12, PAPER, [X(5.87), y + .06, z - .22], [], 16), many(4, k => [tube(.007, .007, .2, WOOD, [X(5.85) + k * .015, y + .16, z - .22 + (k - 1.5) * .02], [(k - 1.5) * .12, 0, .15 - k * .1]), ball(.022, WOOD, [X(5.85) + k * .015 - (.15 - k * .1) * .1, y + .27, z - .22 + (k - 1.5) * .033], [.8, 1.3, .4])]));
  out.push(pair(s => ring(.085, .005, '#e2604a', [X(7.45) + s * .17, y + .024, z], FLAT)), tube(.125, .125, .012, '#8f4434', [X(7.62), 1.056, z]), ball(.02, BRASS, [X(7.62), 1.075, z]), pair(s => box(.05, .02, .03, '#8f4434', [X(7.62) + s * .135, 1, z], [], 0)), many(4, k => tube(.02, .02, .014, METAL, [X(7.24) + k * .06, y + .022, z + .2], [], 14)));
  out.push(box(.72, .46, .02, '#1b1a22', [X(7.55), .39, z + .37], [], .008), box(.52, .26, .01, '#4b3a34', [X(7.55), .36, z + .382], [], 0), many(2, k => box(.5, .008, .012, METAL, [X(7.55), .32 + k * .08, z + .384], [], 0)), box(.56, .02, .03, METAL, [X(7.55), .55, z + .395], [], 0), box(.16, .27, .018, PAPER, [X(4.85), .54, z + .4], [], 0), many(3, k => box(.16, .014, .02, '#b8604a', [X(4.85), .45 + k * .03, z + .4], [], 0)), box(3.6, .07, .01, '#1e312e', [X(6.25), .05, z + .355], [], 0));
  [4.85, 5.75, 6.65].forEach(x => out.push(frame(X(x) - .33, X(x) + .33, .17, .58, z + .366, '#3d6660', .012)));
  const [ix, iz] = ISLAND, t = .92;
  out.push(many(4, k => [frame(ix - .86 + k * .575 - .24, ix - .86 + k * .575 + .24, .16, .76, iz + .224, '#3d6660', .014), box(.14, .02, .025, BRASS, [ix - .86 + k * .575, .7, iz + .235], [], 0)]), many(5, k => tube(.11, .09, .012, k % 2 ? '#dfe9e2' : PAPER, [ix - .32, t + .008 + k * .013, iz - .22], [], 22)), many(3, k => box(.34, .008, .24, '#c9a77a', [ix - .8 + k * .8, t + .004, iz + .3], [], 0)), mug(ix - .7, t + .008, iz + .28, '#b8604a'), box(.2, .012, .15, INK, [ix + .02, t + .012, iz + .3], [0, .2, 0], .004), box(.18, .004, .13, '#8fd0e8', [ix + .02, t + .02, iz + .3], [0, .2, 0], 0),
    [[.65, 1.135, 0], [.77, 1.135, .04], [.7, 1.14, -.07]].map(([a, h, b]) => tube(.004, .004, .03, WOOD2, [ix + a, h, iz + b])), many(3, k => pill(.02, .1, '#f3c64a', [ix + .8, 1.06 + k * .012, iz - .05 + k * .03], [Math.PI / 2, .5, 0])), [-.8, 0, .8].map(o => [tube(.185, .19, .03, '#2f5b57', [ix + o, .69, iz + .8]), ball(.016, BRASS, [ix + o, .706, iz + .8], [1, .5, 1])]));
  return out;
}
function livingBits() {
  const [tx, tz] = TV, [cx, cz] = COFFEE, [px, pz] = PIANO, [dx, dz] = DINING, [bx, bz] = BAR, out = [];
  out.push([-.93, 0, .93].map(o => box(.2, .022, .03, BRASS, [tx + o, .36, tz + .25], [], 0)), box(1.1, .07, .09, '#23232c', [tx - .1, .54, tz + .15], [], .02), many(9, k => box(.09, .04, .004, '#3a3a46', [tx - .54 + k * .11, .54, tz + .197], [], 0)), box(.3, .06, .22, PAPER, [tx - 1.12, .535, tz + .02], [], .015), box(.2, .006, .01, '#5dffa0', [tx - 1.12, .55, tz + .132], [], 0), pill(.026, .06, INK, [tx - .82, .53, tz + .15], [0, .3, Math.PI / 2]), ball(.012, '#e04b40', [tx + 1, .6, tz - .025]));
  // stitches on the sofas, a blanket over the back, buttons on the pillows
  out.push(pair(s => [box(.72, .008, .008, '#c9b99f', [-10.06, .503, 5.8 + s * .68 - .58], [], 0), box(.72, .008, .008, '#c9b99f', [-10.06, .503, 5.8 + s * .68 + .58], [], 0), box(.008, .008, 1.16, '#c9b99f', [-9.7, .495, 5.8 + s * .68], [], 0), box(1.1, .008, .008, '#c9b99f', [-6.2 + s * .6, .503, 7.18], [], 0), box(1.1, .008, .008, '#c9b99f', [-6.2 + s * .6, .503, 7.86], [], 0)]), many(5, k => box(.01, .36, .008, '#cbbda6', [-7.2 + k * .5, .46, 8.162], [], 0)), ball(.022, BRASS, [-10.23, .68, 4.75]), ball(.022, BRASS, [-10.23, .68, 6.87]));
  out.push(box(.62, .02, .32, '#b8604a', [-5.4, .72, 8.02], [], .008), box(.62, .32, .02, '#b8604a', [-5.4, .56, 8.172], [], .008), box(.62, .22, .02, '#b8604a', [-5.4, .62, 7.868], [], .008), [.5, .57, .64].map(y => box(.625, .016, .024, '#f1cdb6', [-5.4, y, 8.172], [], 0)), many(16, k => box(.012, .06, .012, '#f1cdb6', [-5.69 + k * .0385, .375, 8.175], [0, 0, (k % 3 - 1) * .1], 0)));
  out.push(box(.045, .02, .16, INK, [cx + .05, .442, cz + .2], [0, .4, 0], .006), many(4, k => ball(.007, k ? PAPER : '#e04b40', [cx + .03 + k * .014, .455, cz + .155 + k * .032])), pair(s => [tube(.055, .055, .008, PAPER, [cx + .55, .435, cz + s * .22], [], 18), mug(cx + .55, .438, cz + s * .22, s < 0 ? '#27514c' : '#b8604a', .03)]), many(4, k => box(.18 - k * .03, .003, .012, k ? LINE : '#b8604a', [cx - .34, .497, cz - .06 + k * .03], [0, -.1, 0], 0)), tube(.09, .06, .05, WOOD2, [cx - .02, .455, cz - .22], [], 20), many(5, k => ball(.022, ['#e4574c', '#ffc12b', '#7da850'][k % 3], [cx - .02 + Math.cos(k * 1.26) * .04, .485, cz - .22 + Math.sin(k * 1.26) * .04])), books(cx - .25, .11, cz, [[.34, .04, .24, '#27514c', .05], [.3, .035, .22, '#d0a65a', -.08], [.26, .03, .2, '#8e3f3a', .12]]), box(.3, .12, .3, '#c9a77a', [cx + .28, .17, cz], [], .02));
  for (const [x, z] of [[-9.2, LIVING + .45], [-4.35, 7.95]]) out.push(ring(.221, .008, BRASS, [x, 1.372, z], FLAT), ring(.121, .007, BRASS, [x, 1.628, z], FLAT), tube(.003, .003, .2, BRASS, [x + .1, 1.29, z]), ball(.013, BRASS, [x + .1, 1.18, z]));
  // the rug: a grid of small diamonds
  out.push(many(5, i => many(3, j => (i + j) % 2 ? diamond(-8.6 + i * .85, 4.75 + j * 1, .26, '#b9a88f', '#e4d9c8') : diamond(-8.6 + i * .85, 4.75 + j * 1, .4, '#8d7a68', '#cfc3b2'))));
  // piano: gaps between the keys, notes, pedals, a metronome
  out.push(many(27, k => box(.24, .003, .005, '#8f8b86', [px - .84, .696, pz - .66 + k * .0505], [], 0)), many(5, r => box(.004, .003, .34, INK, [px - .5975 - r * .009, .885 + r * .036, pz], [0, 0, .25], 0)), many(9, k => ball(.009, INK, [px - .603 - (k * 3 % 5) * .009, .895 + (k * 3 % 5) * .036, pz - .15 + k * .037], [.5, 1, 1.2])), [-.09, 0, .09].map(o => box(.13, .014, .035, BRASS, [px - .72, .06, pz + o], [], .005)), box(.05, .5, .3, '#1b1a22', [px - .62, .3, pz], [], 0), tube(.02, .055, .16, WOOD2, [px + .45, .87, pz + .12], [0, .78, 0], 4), box(.006, .12, .006, BRASS, [px + .41, .88, pz + .15], [0, 0, .25], 0), pair(s => many(3, k => ball(.013, BRASS, [px - 1.25 + s * .09, .486, pz - .22 + k * .22], [1, .5, 1]))));
  // the table is set
  const t = .757; out.push(box(2.1, .005, .2, '#b8604a', [dx, t, dz], [], 0), pair(s => many(6, k => box(.05, .004, .012, '#f1cdb6', [dx + s * 1.07, t, dz - .08 + k * .032], [], 0))), pair(s => [tube(.028, .034, .02, BRASS, [dx + s * .3, t + .01, dz]), tube(.012, .012, .17, PAPER, [dx + s * .3, t + .1, dz]), ball(.012, '#ffb52e', [dx + s * .3, t + .2, dz], [.7, 1.7, .7]), tube(.018, .022, .06, s < 0 ? PAPER : INK, [dx + s * .13, t + .03, dz + .05], [], 12), ball(.017, METAL, [dx + s * .13, t + .064, dz + .05])]));
  for (const o of [-.55, .55]) for (const k of [-1, 1]) { const x = dx + o, z = dz + k * .28; out.push(ring(.135, .005, '#7ba39a', [x, .77, z], FLAT), box(.075, .006, .2, '#7ba39a', [x - .21, t, z], [], 0), box(.01, .005, .13, METAL, [x - .21, t + .006, z + k * .02], [], 0), many(3, n => box(.005, .005, .045, METAL, [x - .219 + n * .009, t + .006, z - k * .065], [], 0)), box(.012, .005, .17, METAL, [x + .185, t + .002, z + k * .02], [], 0), ball(.045, '#a5562a', [x + .02, .785, z], [1.1, .45, .8]), many(3, n => ball(.022, '#4f9a4f', [x - .05 + n * .02, .79, z + .045 - n % 2 * .025])), ball(.02, '#e4574c', [x - .035, .787, z - .04]), many(3, n => box(.4, .006, .006, '#234643', [x, .58 + n * .12, dz + k * (1.002 + (n - 1) * .012)], [], 0))); }
  out.push([[-.28, .12], [.22, -.24]].map(([a, b], i) => [tube(.06, .06, .008, PAPER, [bx + a, .909, bz + b], [], 18), mug(bx + a, .912, bz + b, ['#2f73dd', '#ef8a2f'][i], .032)]), tube(.09, .05, .05, '#7ba39a', [bx - .16, .93, bz - .2], [], 20), many(7, k => ball(.02, ['#c98a4b', '#e0ad3c'][k % 2], [bx - .16 + Math.cos(k) * .045, .96, bz - .2 + Math.sin(k) * .045], [1, .7, 1])), box(.13, .02, .13, '#f1cdb6', [bx + .18, .915, bz + .24], [0, .4, 0], 0));
  out.push(box(2.4 - L, .11, .03, PAPER, [(2.4 + L) / 2, .055, LIVING + .09], [], 0), box(E - 5.9, .11, .03, PAPER, [(E + 5.9) / 2, .055, LIVING + .09], [], 0), socket(-5.4, .2, LIVING + .1), socket(6.05, .2, LIVING + .1));
  return out;
}
function meetingBits() {
  const { table: [x, z], screen: [sx, sz], buffet: [bx, bz], door } = MEETING, y = .762, out = [], hz = HALL[1] + .085;
  const C = ['#2f6bc4', '#c9483d', '#2f8f57', '#7450d2', '#128f9f', '#e5822f'];
  [-1.5, 0, 1.5].flatMap(o => [-1, 1].map(k => [o, k])).forEach(([o, k], i) => { const a = x + o, b = z + k * .42;
    out.push(many(5, n => box([.1, .16, .14, .17, .09][n], .003, .008, n ? LINE : C[i], [a, y + .018, b + (n - 2) * .034], [0, .06 * k, 0], 0)), tube(.027, .027, .13, '#bfe3ee', [a - .36, y + .065, b - k * .02], [], 14), tube(.016, .016, .025, C[i], [a - .36, y + .142, b - k * .02], [], 12), box(.028, .04, .056, PAPER, [a - .36, y + .06, b - k * .02], [], 0), ring(.02, .005, PAPER, [a - .222, y + .05, z + k * .34]), box(.2, .055, .012, WOOD, [a + .02, y + .028, b - k * .16], [k * .25, 0, 0], 0), box(.1, .012, .016, C[i], [a + .02, y + .03, b - k * .16], [k * .25, 0, 0], 0), box(.38, .006, .006, '#5f87a3', [a, .455, z + k * .75], [], 0), many(2, n => box(.4, .008, .008, '#5f87a3', [a, .68 + n * .2, z + k * 1.232], [], 0))); });
  out.push(tube(.1, .12, .035, INK, [x + .75, y + .025, z], [], 24), many(3, k => ball(.01, '#5dffa0', [x + .75 + Math.cos(k * 2.1) * .06, y + .045, z + Math.sin(k * 2.1) * .06])), tube(.11, .07, .06, WOOD2, [x - .8, y + .035, z], [], 22), many(6, k => ball(.026, ['#e4574c', '#ffc12b', '#8fd0e8'][k % 3], [x - .8 + Math.cos(k * 1.05) * .05, y + .075, z + Math.sin(k * 1.05) * .05])), box(.03, .004, .3, BRASS, [x + 2.03, .78, z], [], 0), tube(.007, .007, .16, INK, [x + 2.1, .785, z - .08], [Math.PI / 2, 0, .2]), mug(x + 2.1, .765, z - .3, PAPER));
  out.push(box(.1, .025, 1.6, METAL, [sx + .06, .58, sz], [], 0), many(3, k => tube(.012, .012, .12, ['#e04b40', '#2f73dd', '#2f9d5c'][k], [sx + .08, .6, sz - .3 + k * .2], FLAT)), ball(.012, '#5dffa0', [sx + .04, .63, sz + 1.1]));
  // the wall towards the hall: panels and clocks of three cities
  const a = 4.2, b = E - .2, w = (b - a) / 5; out.push(many(5, k => frame(a + k * w + .06, a + (k + 1) * w - .06, .2, .7, hz, '#cfc3b0')), box(b - a + .3, .1, .03, PAPER, [(a + b) / 2, .05, hz], [], 0), box(b - a + .3, .02, .03, BRASS, [(a + b) / 2, .78, hz], [], 0), [[.6, 0], [5.2, 3.1], [2.6, 1.6]].map(([h, m], k) => clock(7.5 + k * .8, 1.6, hz + .01, h, m)), door.map(d => box(.08, 1.3, .22, WOOD2, [d, .65, LIVING], [], 0)));
  out.push(many(3, k => ball(.014, ['#e04b40', '#5dffa0', PAPER][k], [bx - .57 + k * .06, 1.05, bz - .145])), box(.2, .03, .1, METAL, [bx - .5, .78, bz - .17], [], 0), tube(.13, .1, .015, PAPER, [bx + .2, .76, bz], [], 22), many(6, k => tube(.032, .032, .014, ['#c98a4b', '#8a5a34'][k % 2], [bx + .2 + Math.cos(k * 1.05) * .065, .776, bz + Math.sin(k * 1.05) * .065], [0, 0, .12], 12)), pair(s => box(.16, .02, .025, BRASS, [bx + s * .42, .56, bz - .25], [], 0)));
  return out;
}
export const details = STYLE => [suites(STYLE), hall(), kitchenBits(), livingBits(), meetingBits()];
