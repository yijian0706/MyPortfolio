// The office floor plan and how to walk through it. Metres; x to the right, z towards the viewer. No drawing here.
// L, WING = left and right edge, BACK, FRONT = back and front edge. Everything behind HALL[1] is upstairs, RISE higher; the stairs come down to the living room. Right of E is the garden.
export const L = -10.8, E = 12.6, WING = 19.2, BACK = -10.6, HALL = [-4.6, -2.7], LIVING = 3.3, FRONT = 8.4, RISE = 2.6, STAIRS = { x: [2.4, 4], z: [-2.7, 1.5] };
// How high the floor is at a spot. Walking is worked out on the flat plan: no two places lie above each other.
export const level = ([x, z]) => z < HALL[1] ? RISE : x > STAIRS.x[0] && x < STAIRS.x[1] && z < STAIRS.z[1] ? RISE * (STAIRS.z[1] - z) / (STAIRS.z[1] - STAIRS.z[0]) : 0;
const DOWN = 0, UP = Math.PI, LEFT = -Math.PI / 2, RIGHT = Math.PI / 2; // facing: DOWN looks at the viewer
// One private studio per person, in TEAM order: four upstairs, three downstairs. All have the same furniture; own = the thing that is theirs.
const suite = (x, z, w, s) => ({ x: [x, x + w], z: [z, z + 6], bed: [x + 2.1, z + 1.15], wardrobe: [x + .62, z + .33], plant: [x + .42, z + 1.55], tv: [x + .32, z + 3.25], coffee: [x + 1.3, z + 3.25], sofa: [x + 2.85, z + 3.25], lamp: [x + .35, z + 4.25], chair: [x + 2, z + 5.4],
  divider: [x + s + 4.55, z + 1.22], fridge: [x + s + 4.87, z + .37], counter: [x + s + 5.87, z + .36], side: [x + w - .36, z + 1.3], table: [x + s + 5.2, z + 2.75], desk: [x + s + 4.95, z + 5], shelf: [x + w - .24, z + 4.85], bench: [x + s + 5, z + 5.73] });
const behind = x => ({ ...suite(x, BACK, 7.5, .9), door: [x + 2.75, x + 3.7], doorZ: HALL[0], own: [x + 4.2, BACK + .2], ownFace: DOWN, wins: [[x + 1.45, x + 2.75], [x + 6.3, x + 7.2]] });
const front = x => ({ ...suite(x, HALL[1], 6.6, 0), door: [x + 2.6, x + 3.55], doorZ: LIVING, own: [x + .36, HALL[1] + 5.2], ownFace: RIGHT, wins: [] });
export const ROOMS = [behind(L), behind(L + 7.5), behind(L + 15), behind(L + 22.5), front(L), front(L + 6.6), front(E)];
// One big room for the daily meeting, next to the stairs, with its door to the living room.
export const MEETING = { x: [4, E], z: [HALL[1], LIVING], door: [4.4, 5.9], table: [9, .3], screen: [4.5, .3], buffet: [11.3, 2.95] };
export const TV = [-5.7, LIVING + .32], COFFEE = [-6.3, 5.7], PIANO = [-2.75, 4.75], BAR = [-.5, 6.9], DINING = [3.6, 6.35], ISLAND = [9.4, 6.1], KITCHEN = [9.3, LIVING + .42], GARDEN = { chairs: [[14, 5.9], [15.4, 5.9]], pool: [17.4, 7], trees: [[18.6, 3.95], [13.2, 7.85]] };
// Inner walls as [x0, z0, x1, z1], with the doors already cut out.
export const WALLS = [
  ...ROOMS.flatMap(r => [[r.x[0], r.doorZ, r.door[0], r.doorZ], [r.door[1], r.doorZ, r.x[1], r.doorZ], [r.x[1], r.z[0], r.x[1], r.z[1]]]),
  [L, HALL[1], STAIRS.x[0], HALL[1]], [STAIRS.x[1], HALL[1], WING, HALL[1]], [WING, HALL[0], WING, HALL[1]],
  [4, HALL[1], 4, LIVING], [4, LIVING, MEETING.door[0], LIVING], [MEETING.door[1], LIVING, E, LIVING], [E, HALL[1], E, LIVING], [E, LIVING, E, 4.4], [E, 5.8, E, FRONT],
];
// [x, z, width, depth] of everything nobody can walk through
export const SOLID = [
  ...ROOMS.flatMap(r => { const { desk: [x, z], bed: [a, b], table: [t, u] } = r; return [[x, z, 1.75, .8], [x, z - .75, .5, .5], [...r.own, ...(r.ownFace === DOWN ? [1.5, .5] : [.5, 1.5])], [...r.chair, .85, .85], [a, b, 1.65, 2.2], [a + 1.03, b - .85, .4, .4], [...r.wardrobe, 1.05, .55], [...r.plant, .5, .5],
    [...r.tv, .45, 1.6], [...r.coffee, .76, .76], [...r.sofa, .9, 1.85], [...r.divider, .1, .9], [...r.fridge, .6, .62], [...r.counter, 1.4, .62], [...r.side, .6, 1.3], [t, u, .8, .8], [t - .72, u, .42, .42], [t + .72, u, .42, .42], [...r.shelf, .36, 1.2], [...r.bench, 1.5, .36]]; }),
  ...WALLS.map(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, c - a || .14, d - b || .14]),
  [...MEETING.table, 4.9, 1.25], ...[-1.5, 0, 1.5].flatMap(o => [-.95, .95].map(k => [MEETING.table[0] + o, MEETING.table[1] + k, .5, .5])), [MEETING.table[0] + 2.85, MEETING.table[1], .6, .6], [MEETING.table[0] - 2.85, MEETING.table[1], .5, .5], [...MEETING.screen, .3, 2.6], [...MEETING.buffet, 1.7, .45], [12.1, -2.2, .7, .7], [4.5, -2.2, .7, .7], ...GARDEN.chairs.map(c => [...c, .85, .85]), [14.7, 5.9, .4, .4], [...GARDEN.pool, 2.9, 1.9], ...GARDEN.trees.map(t => [...t, .7, .7]),
  [...TV, 2.8, .5], [-10.2, 5.8, 1.1, 3], [-6.2, 7.65, 3, 1], [...COFFEE, 1.4, .8], [PIANO[0], PIANO[1], 1.7, 1.6], [PIANO[0] - 1.25, PIANO[1], .45, .8], [...BAR, 1, 1],
  [...DINING, 2.3, 1], ...[-.55, .55].flatMap(o => [-.8, .8].map(k => [DINING[0] + o, DINING[1] + k, .5, .5])), [...ISLAND, 2.7, .95], ...[-.8, 0, .8].map(o => [ISLAND[0] + o, ISLAND[1] + .8, .42, .42]), [KITCHEN[0] - .15, KITCHEN[1], 4.5, .8], [6.5, LIVING + .5, .7, .7],
];
// Where people do things. at = where the body ends up, from = the free floor next to it.
export const SPOTS = {
  // seats in the meeting, one for each person
  ...Object.fromEntries([-1.5, 0, 1.5].flatMap(o => [-1, 1].map(k => [o, k])).map(([o, k], i) => [`meet${i}`, { at: [MEETING.table[0] + o, MEETING.table[1] + k * .9], from: [MEETING.table[0] + o, MEETING.table[1] + k * 1.6], face: k < 0 ? DOWN : UP, sit: true }])),
  meet6: { at: [MEETING.table[0] - 2.8, MEETING.table[1]], from: [MEETING.table[0] - 2.85, MEETING.table[1] + .85], face: RIGHT, sit: true }, // the 总管 at the head of the table
  coffee: { at: [8.1, 4.6], face: UP }, fridge: { at: [7.1, 4.6], face: UP },
  sofaA: { at: [-10, 5.1], from: [-9.2, 5.1], face: RIGHT, sit: true }, sofaB: { at: [-10, 6.5], from: [-9.2, 6.5], face: RIGHT, sit: true },
  sofaC: { at: [-6.8, 7.4], from: [-6.8, 6.65], face: UP, sit: true }, sofaD: { at: [-5.6, 7.4], from: [-5.6, 6.65], face: UP, sit: true },
  dineA: { at: [DINING[0] - .55, DINING[1] - .75], from: [DINING[0] - .55, DINING[1] - 1.4], face: DOWN, sit: true }, dineB: { at: [DINING[0] + .55, DINING[1] - .75], from: [DINING[0] + .55, DINING[1] - 1.4], face: DOWN, sit: true },
  dineC: { at: [DINING[0] - .55, DINING[1] + .75], from: [DINING[0] - .55, DINING[1] + 1.4], face: UP, sit: true }, dineD: { at: [DINING[0] + .55, DINING[1] + .75], from: [DINING[0] + .55, DINING[1] + 1.4], face: UP, sit: true },
  piano: { at: [PIANO[0] - 1.2, PIANO[1]], from: [PIANO[0] - 1.2, PIANO[1] + .75], face: RIGHT, sit: true },
  gardenA: { at: [14, 6], from: [14, 6.8], face: DOWN, sit: true }, gardenB: { at: [15.4, 6], from: [15.4, 6.8], face: DOWN, sit: true },
  barA: { at: [BAR[0] - .8, BAR[1]], face: RIGHT }, barB: { at: [BAR[0], BAR[1] - .8], face: DOWN },
};
export const PRIVATE = ROOMS.map(({ desk: [x, z], own, ownFace, chair, sofa, coffee, table, counter, bed: [a, b] }) => ({
  desk: { at: [x, z - .7], from: [x + .72, z - .85], face: DOWN, sit: true },
  own: ownFace === DOWN ? { at: [own[0], own[1] + .62], face: UP } : { at: [own[0] + .62, own[1]], face: LEFT },
  chair: { at: [chair[0], chair[1] - .1], from: [chair[0], chair[1] - .8], face: UP, sit: true },
  couch: { at: [sofa[0] - .2, sofa[1]], from: [coffee[0] + .75, sofa[1]], face: LEFT, sit: true },
  stool: { at: [table[0] - .67, table[1]], from: [table[0] - .72, table[1] + .65], face: RIGHT, sit: true },
  stove: { at: [counter[0] - .3, counter[1] + .72], face: UP },
  // sits down on the edge first, then lies down; at = the feet
  bed: { at: [a, b + .6], edge: [a + .62, b + .1], from: [a + 1.2, b + .1], face: DOWN, edgeFace: RIGHT, sit: true, lie: true },
}));

const CELL = .2, NX = Math.round((WING - L) / CELL), NZ = Math.round((FRONT - BACK) / CELL), BODY = .24;
const cx = i => (i + .5) * CELL + L, cz = j => (j + .5) * CELL + BACK;
const free = new Uint8Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = cx(i), z = cz(j);
  free[j * NX + i] = +(x > L + .35 && x < WING - .35 && z > BACK + .3 && z < FRONT - .3 && !SOLID.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + BODY && Math.abs(z - b) < d / 2 + BODY));
}
const cell = ([x, z]) => [Math.min(NX - 1, Math.max(0, Math.floor((x - L) / CELL))), Math.min(NZ - 1, Math.max(0, Math.floor((z - BACK) / CELL)))];
export const walkable = p => { const [i, j] = cell(p); return !!free[j * NX + i]; };
function nearest(p) {
  const [i, j] = cell(p); let best = -1, d = 1e9;
  for (let k = 0; k < free.length; k++) if (free[k]) { const e = (k % NX - i) ** 2 + ((k / NX | 0) - j) ** 2; if (e < d) { d = e; best = k; } }
  return best;
}
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .01); for (let k = 0; k <= n; k++) if (!walkable([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])) return false; return true; };
// Shortest way around the furniture; `avoid` = people standing still, worth a small detour.
export function route(from, to, avoid = []) {
  const s = nearest(from), t = nearest(to), g = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), open = new Set([s]), h = k => Math.hypot(k % NX - t % NX, (k / NX | 0) - (t / NX | 0));
  g[s] = 0;
  while (open.size) {
    let c = -1, f = 1e9; for (const k of open) { const v = g[k] + h(k); if (v < f) { f = v; c = k; } }
    if (c === t) break; open.delete(c);
    const ci = c % NX, cj = c / NX | 0;
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      const i = ci + di, j = cj + dj, k = j * NX + i;
      if (!di && !dj || i < 0 || j < 0 || i >= NX || j >= NZ || !free[k] || di && dj && !(free[cj * NX + i] && free[j * NX + ci])) continue;
      const v = g[c] + Math.hypot(di, dj) + (avoid.some(p => Math.hypot(p[0] - cx(i), p[1] - cz(j)) < .55) ? 6 : 0);
      if (v < g[k]) { g[k] = v; prev[k] = c; open.add(k); }
    }
  }
  if (g[t] >= 1e9) return null;
  const way = []; for (let k = t; k !== -1; k = prev[k]) way.unshift([cx(k % NX), cz(k / NX | 0)]);
  const start = walkable(from) ? from : way[0], out = []; let a = start; // cut corners that can be walked straight
  const blocked = (p, q) => avoid.some(o => { const x = q[0] - p[0], z = q[1] - p[1], u = Math.max(0, Math.min(1, ((o[0] - p[0]) * x + (o[1] - p[1]) * z) / (x * x + z * z || 1))); return Math.hypot(p[0] + x * u - o[0], p[1] + z * u - o[1]) < .5; });
  for (let k = 0; k < way.length; k++) if (k + 1 === way.length || !clear(a, way[k + 1]) || blocked(a, way[k + 1])) out.push(a = way[k]);
  return walkable(to) && (!out.length || clear(out.at(-2) || start, to)) ? [...out.slice(0, -1), to] : [...out, to];
}
