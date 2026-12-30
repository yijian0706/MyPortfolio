// The living office: who walks where and does what, the camera, and the name tags that stay ordinary buttons.
import * as THREE from 'three';
import { asleep, sky, wishes } from './day.js';
import { createPerson } from './person.js';
import { buildRoom } from './room.js';
import { box, breathe, glow, rise, solid } from './shapes.js';
import { BACK, FRONT, HALL, L, LIVING, MEETING, PRIVATE, RISE, ROOMS, SPOTS, WING, level, route, walkable } from './plan.js';

// What someone does when there is no work. where = desk, own and chair are in their own room, the rest is shared; cup = only while holding a coffee.
const TABLE = ['dineA', 'dineB', 'dineC', 'dineD'];
const IDLE = {
  own: { where: ['own'], pose: 'reach', time: [9, 16] },
  lie: { text: 'Resting', where: ['chair'], pose: 'lounge', time: [22, 40] },
  read: { text: 'Reading', where: ['chair'], pose: 'read', time: [24, 42], prop: 'book' },
  phone: { text: 'On the phone', where: ['chair'], pose: 'phoneSit', time: [14, 24], prop: 'phone' },
  rest: { text: 'Stretching', where: ['desk'], pose: 'stretch', time: [14, 24] },
  nap: { text: 'Dozing off', where: ['desk'], pose: 'nap', time: [25, 45] },
  sipHome: { text: 'Having coffee', where: ['chair'], pose: 'loungeSip', time: [20, 34], prop: 'cup', cup: true },
  coffee: { text: 'Making coffee', where: ['coffee'], pose: 'use', time: [6, 9], after: 'cup' },
  fridge: { text: 'Looking for a snack', where: ['fridge'], pose: 'reach', time: [5, 8] },
  sleep: { text: 'Asleep', where: ['bed'], pose: 'sleep', time: [35, 70] },
  sofa: { text: 'Watching TV', where: ['sofaA', 'sofaB', 'sofaC', 'sofaD'], pose: 'lounge', time: [25, 45] },
  noon: { text: 'Taking a nap', where: ['bed'], pose: 'sleep', time: [60, 120] },
  breakfast: { text: 'Having breakfast', where: TABLE, pose: 'eat', time: [30, 60] },
  lunch: { text: 'Having lunch', where: TABLE, pose: 'eat', time: [40, 80] },
  dinner: { text: 'Having dinner', where: TABLE, pose: 'eat', time: [40, 80] },
  water: { text: 'Getting some water', where: ['fridge'], pose: 'reach', time: [5, 8] },
  garden: { text: 'In the garden', where: ['gardenA', 'gardenB'], pose: 'lounge', time: [25, 45] },
  tv: { text: 'Watching TV', where: ['couch'], pose: 'lounge', time: [25, 45] },
  cook: { text: 'Cooking', where: ['stove'], pose: 'use', time: [12, 20] },
  eat: { text: 'Eating', where: ['stool'], pose: 'eat', time: [25, 45] },
  piano: { text: 'Playing the piano', where: ['piano'], pose: 'piano', time: [18, 32] },
};
// The thing in each room, and what its owner likes most.
const OWN = { 'site-builder': { text: 'Drawing on the whiteboard', pose: 'draw' }, 'site-qa': { text: 'Watering the plants' }, 'site-rebuilder': { text: 'Reading a map', pose: 'look' }, 'site-tech': { text: 'Checking the servers', pose: 'look' }, 'site-study': { text: 'Looking for a book' }, 'style-study': { text: 'Painting', pose: 'draw' }, chief: { text: 'Checking on everyone', pose: 'look' } };
const LIKES = { 'site-builder': 'coffee', 'site-qa': 'own', 'site-rebuilder': 'nap', 'site-tech': 'phone', 'site-study': 'read', 'style-study': 'own', chief: 'read' };
const LATER = [-.4, .2, .5, -.2, .35, 0, -.5]; // hours: some are early birds, some go to bed late
const TALK = ['barA', 'barB'];
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const turnTo = (a, b, max) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + Math.max(-max, Math.min(max, d)); };

export async function createOffice({ canvas, room, team, calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 80), look = new THREE.Vector3(0, 0, 1);
  const air = new THREE.HemisphereLight('#eef6ff', '#cfae8c', 2.3), ground = air.groundColor.clone(); scene.add(air);
  let fixed = null; const hour = () => { if (fixed != null) return fixed; return (Date.now() / 36e5 + 8) % 24; };
  // something for marble, brass and lacquer to reflect: a bright room with two windows and a lamp
  const studio = new THREE.Scene(), panel = (color, much, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(much), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.background = new THREE.Color('#8d8780'); panel('#fff6e6', 6, 5, 3, -5, 5, 3); panel('#e6f1ff', 4, 4, 4, 5, 4, -4); panel('#ffffff', 2.5, 6, 1.2, 0, 6, -1); panel('#5b4a3c', 1, 14, 14, 0, -5, 0);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studio, .03).texture; pm.dispose();
  const sun = new THREE.DirectionalLight('#ffe9c8', 2.5); sun.position.set(-9, 11.5, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; sun.shadow.intensity = .8;
  Object.assign(sun.shadow.camera, { left: -17, right: 21, top: 21, bottom: -15, near: 1, far: 44 }); scene.add(sun);
  const ground0 = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ color: '#25364a', opacity: .2 })); ground0.rotation.x = -Math.PI / 2; ground0.position.y = -.42; ground0.receiveShadow = true; scene.add(ground0);
  for (const m of [solid([box(1, 1, 1, '#fff', [0, 0, 0])]), glow([box(1, 1, 1, '#fff', [0, 0, 0])], '#fff')]) renderer.compile(m, cam, scene); // the graphics card gets ready while we work out the house
  const set = await buildRoom(); let whole = false; scene.add(set.group);

  // ---------- people
  const people = []; for (const p of team.map((a, i) => ({ a, desk: i })).filter(p => !p.a.room)) {
    await breathe(); const body = createPerson(p.a.id); scene.add(body.root);
    people.push(Object.assign(p, { body, pos: [0, 0], face: 0, way: [], spot: null, key: null, act: null, left: 0, y: 0, seated: 0, speed: 0, dist: 0, clock: rnd(0, 50), cup: false, busy: false, waiting: false, picked: false, hello: 0, partner: null, last: '', doing: '' }));
  }
  // three letters z that rise from somebody asleep
  const letter = (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; x.font = '900 60px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#24304f'; x.strokeText('z', 32, 28); x.fillStyle = '#fff'; x.fillText('z', 32, 28); return new THREE.CanvasTexture(c); })();
  for (const p of people) p.zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: letter, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  function snore(p) {
    const on = p.body.asleep() && (p.lying > .8 || p.act?.pose === 'nap' && p.seated > .9);
    p.zs.forEach((s, k) => {
      if (!(s.visible = on && !(calm && k))) return;
      const u = calm ? .4 : (p.clock * .28 + k / 3) % 1, [x, y, z] = p.lying > .8 ? [p.pos[0] + .3, .95, p.pos[1] - 1.1] : [p.pos[0] + .2, 1.25, p.pos[1] + .3];
      s.position.set(x + u * .3 + Math.sin(u * 7) * .04, p.y + y + u * .55, z); s.scale.setScalar(.12 + u * .16); s.material.opacity = Math.min(1, u * 6, (1 - u) * 3);
    });
  }
  const at = (p, key) => PRIVATE[p.desk][key] || SPOTS[key];
  const taken = (key, p) => !!SPOTS[key] && people.some(o => o !== p && o.key === key);
  function go(p, key, act, time = Infinity) {
    if (p.partner) { const o = p.partner; p.partner = o.partner = null; if (o.act?.talk) o.left = 0; }
    if (p.key !== key || !p.spot) { p.key = key; p.next = at(p, key); p.way = null; }
    p.act = act; p.left = time * 1.3; p.clock = rnd(0, 6);
  }
  const TYPE = { text: 'Working', pose: 'type' }, ASK = { text: 'Waiting for you', pose: 'ask' };
  const TABLE6 = { text: '', pose: 'attend' };
  const MEET = { talk: true, meet: true, text: '' };
  // The two learners talk their finds over at the bar table; whoever is chatting there makes room.
  function meet(p) {
    const o = people.find(o => o !== p && o.meet); if (!o) return;
    for (const q of people) if (q !== p && q !== o && TALK.includes(q.key)) q.left = 0;
    go(p, TALK[0], MEET); go(o, TALK[1], MEET); p.cup = o.cup = false; p.partner = o; o.partner = p;
  }
  function choose(p) {
    const h = hour() + LATER[p.desk % LATER.length], night = asleep(h);
    if (calm) return go(p, night ? 'bed' : 'desk', night ? IDLE.sleep : IDLE.rest);
    const mates = people.filter(o => o !== p && !o.busy && !o.waiting && !o.picked && !o.meet && !o.partner && !o.cup && o.act && o.act !== TYPE && !o.key.startsWith('sofa') && !['nap', 'sleep', 'eat', 'piano'].includes(o.act.pose));
    if (!night && !p.cup && p.last !== 'talk' && mates.length && !taken('barA', p) && !taken('barB', p) && Math.random() < .12) {
      const o = pick(mates), s = rnd(16, 28);
      go(p, TALK[0], { talk: true, text: `Chatting with the ${o.a.name.toLowerCase()}` }, s); go(o, TALK[1], { talk: true, text: `Chatting with the ${p.a.name.toLowerCase()}` }, s);
      p.partner = o; o.partner = p; p.last = o.last = 'talk'; return;
    }
    const free = k => IDLE[k].where.some(w => !taken(w, p)), wish = p.cup ? ['sipHome'] : wishes(h);
    let list = wish.filter(k => free(k) && (night || k !== p.last)); if (!list.length) list = ['lie'];
    const k = night && p.act && Math.random() < .015 && free('water') ? 'water' : Math.random() < .2 && list.includes(LIKES[p.a.id]) ? LIKES[p.a.id] : pick(list), act = k === 'own' ? { ...IDLE.own, ...OWN[p.a.id] } : IDLE[k];
    p.last = k; go(p, pick(act.where.filter(w => !taken(w, p))), act, rnd(...act.time));
  }
  function place(p) { // already there when the page opens
    p.spot = p.next; p.way = []; p.pos = [...p.spot.at]; p.face = p.spot.face; p.seated = p.spot.sit ? 1 : 0;
  }
  function think(p) {
    if (p.waiting) { if (p.act !== ASK) go(p, 'desk', ASK); }
    else if (p.meet && !calm) { if (p.act !== MEET) meet(p); }
    else if (p.meeting && !p.busy && !calm) { if (p.act !== TABLE6) { p.cup = false; go(p, `meet${p.desk}`, TABLE6); } }
    else if (p.busy) { if (p.act !== TYPE) { p.cup = false; go(p, 'desk', TYPE); } }
    else if (!p.act || p.act === TYPE || p.act === ASK || p.act === MEET || p.act === TABLE6 || p.left <= 0) { if (p.act?.after) p.cup = true; if (p.act?.cup) p.cup = false; choose(p); }
  }
  function move(p, dt) {
    const held = p.picked && !p.busy && !p.waiting; // you are talking to them: they stop and look at you
    let want = 0;
    if (p.next && p.spot !== p.next) {
      if (p.spot?.sit && p.seated > 0) { if (!held) sit(p, p.spot, -dt); return; } // stand up first
      if (p.spot) { p.spot = null; }
      if (!p.way) { p.best = Infinity; p.still = 0; }
      p.way ??= route(p.pos, p.next.from || p.next.at, people.filter(o => o !== p && !o.way?.length && !o.seated).map(o => o.pos)) || [p.next.from || p.next.at];
      if (!p.way.length) { p.spot = p.next; p.speed = 0; return; }
      const to = p.way[0], d = away(p.pos, to), top = p.busy || p.waiting ? 1.7 : 1.05, rest = d + p.way.slice(1).reduce((s, q, i) => s + away(q, p.way[i]), 0);
      // no nearer for a while: somebody blocks the way, so walk round them
      if (rest < p.best - .1) { p.best = rest; p.still = 0; } else if (!held && (p.still += dt) > 1.5 + p.desk * .3) { p.best = Infinity; p.still = 0; p.way = route(p.pos, p.next.from || p.next.at, people.filter(o => o !== p && !o.seated).map(o => o.pos)) || p.way; return; }
      want = held ? 0 : Math.min(top, .35 + rest * 1.6);
      // someone in the way: the one with the lower desk number goes first, the other waits a moment
      if (people.some(o => o !== p && o.speed > .1 && o.desk < p.desk && away(o.pos, p.pos) < .7 && (o.pos[0] - p.pos[0]) * Math.sin(p.face) + (o.pos[1] - p.pos[1]) * Math.cos(p.face) > 0)) want = Math.min(want, .25);
      p.speed += Math.max(-4 * dt, Math.min(2.6 * dt, want - p.speed));
      const heading = Math.atan2(to[0] - p.pos[0], to[1] - p.pos[1]), off = Math.abs(turnTo(0, heading - p.face, 9)), step = Math.min(d, p.speed * dt * Math.max(.12, Math.cos(Math.min(1.5, off))));
      p.face = turnTo(p.face, heading, 7 * dt);
      if (d > 1e-4) { p.pos[0] += (to[0] - p.pos[0]) / d * step; p.pos[1] += (to[1] - p.pos[1]) / d * step; p.dist += step; }
      for (const o of people) if (o !== p && !o.seated) { const e = away(o.pos, p.pos); if (e < .42 && e > .01) { const k = (.42 - e) * .3, q = [p.pos[0] + (p.pos[0] - o.pos[0]) / e * k, p.pos[1] + (p.pos[1] - o.pos[1]) / e * k]; if (walkable(q)) p.pos = q; } }
      if (d - step < .02) p.way.shift();
      return;
    }
    p.speed = 0;
    if (p.spot?.sit && p.act !== ASK) { if (p.seated < 1) { sit(p, p.spot, dt); return; } }
    else if (p.spot?.sit && p.seated > 0) { sit(p, p.spot, -dt); return; } // asks standing next to the desk
    const o = p.partner, face = held && !p.seated || p.act === ASK ? eye.yaw : p.act?.talk && o ? Math.atan2(o.pos[0] - p.pos[0], o.pos[1] - p.pos[1]) : p.seated || p.spot ? p.spot.face : p.face;
    p.face = turnTo(p.face, face, 5 * dt);
    if (!held && !(p.act?.talk && o && (o.way === null || o.way.length))) p.left -= dt;
  }
  // from the free floor into the seat and back; the turn happens on the way
  function sit(p, s, dt) {
    p.seated = Math.max(0, Math.min(1, p.seated + dt / (s.lie ? 2.2 : .75))); const ease = x => x * x * (3 - 2 * x), u = ease(p.seated);
    if (s.lie) { const a = ease(Math.min(1, p.seated * 2)), b = ease(Math.max(0, p.seated * 2 - 1)), mix = (k) => s.from[k] + (s.edge[k] - s.from[k]) * a + (s.at[k] - s.edge[k]) * b; p.pos = [mix(0), mix(1)]; p.face = turnTo(p.face, b > 0 ? s.edgeFace * (1 - b) : s.edgeFace, Math.abs(dt) * 6); return; }
    p.pos = [s.from[0] + (s.at[0] - s.from[0]) * u, s.from[1] + (s.at[1] - s.from[1]) * u]; p.face = turnTo(p.face, s.face, Math.abs(dt) * 6);
  }
  function show(p, dt) {
    const there = p.spot && p.spot === p.next && (!p.spot.sit || p.act === ASK ? !p.seated || p.act !== ASK : p.seated > .55), held = p.picked && !p.busy && !p.waiting;
    let pose = 'stand'; const talk = p.act?.talk && p.partner;
    if (there) pose = talk ? (p.partner.spot === p.partner.next ? ((p.clock / 3.4 | 0) % 2 === (p.key === TALK[0] ? 0 : 1) ? 'talk' : 'listen') : 'stand') : p.act?.pose || 'stand';
    if (talk && there) p.clock = p.key === TALK[1] ? p.partner.clock : p.clock;
    // one speaks at a time, in turn, also when several are preparing at once
    const speakers = p.act === TABLE6 && there ? people.filter(o => o.speaks && o.seated > .9) : [], speaks = !!speakers.length && speakers[(time / 7 | 0) % speakers.length] === p;
    if (speaks) pose = 'present';
    if (held) pose = p.seated > .55 ? (p.act === TABLE6 ? 'attend' : p.key === 'desk' ? 'stretch' : 'lounge') : 'stand';
    p.clock += dt; p.hello = Math.max(0, p.hello - dt);
    for (const [k, m] of Object.entries(p.body.props)) m.visible = there && !held && p.act?.prop === k || k === 'cup' && p.cup;
    if (p.cup && p.speed > .05) pose = 'sip';
    const lying = p.spot?.lie ? Math.max(0, p.seated * 2 - 1) ** 2 * (3 - 2 * Math.max(0, p.seated * 2 - 1)) : 0; p.lying = lying;
    if (p.spot?.lie && p.seated > 0) pose = lying > .15 ? 'sleep' : 'stretch';
    p.y = level(p.pos); p.body.root.position.set(p.pos[0], p.y + lying * .66, p.pos[1]); p.body.root.rotation.set(-lying * Math.PI / 2, p.face, 0, 'YXZ'); p.body.tuck(lying > .8); set.cover(p.desk, lying > .8, calm ? 0 : p.clock);
    p.body.animate(dt, held && p.seated ? 0 : p.clock, pose, p.dist, p.speed, p.hello > 0, calm); snore(p);
    p.doing = p.next && p.spot !== p.next && !p.seated ? (p.act?.talk ? (p.meet ? 'Walking over' : 'Walking over') : p.act === TABLE6 ? 'Off to the meeting' : p.busy ? 'Back to the desk' : 'Walking') : speaks ? 'Speaking' : p.act?.text || '';
  }

  // ---------- camera: the page says where to look, a drag turns the house until the page moves on
  // near = 0 shows the whole house, 1 frames `span` metres around x, y, z
  const eye = { yaw: .29, pitch: .7, zoom: 1, near: 0, span: 12, x: 0, y: 0, z: 0 }; let goal = { ...eye }, loose = false, moving = false;
  function follow(dt) {
    if (loose) return;
    const k = calm ? 1 : 1 - Math.exp(-dt * 6); moving = false;
    for (const n in eye) { const d = goal[n] - eye[n]; if (Math.abs(d) > .002) moving = true; eye[n] += d * k; }
  }
  const R = new THREE.Vector3(), U = new THREE.Vector3(), v = new THREE.Vector3(), view = { s: 0, ax: 0, ay: 0 }; let size = [0, 0], sharp = 1.35, late = 0, cx = 0, cy = 0;
  const outline = [[L, BACK, RISE], [WING, BACK, RISE], [L, HALL[1], RISE], [WING, HALL[1], RISE], [L, FRONT, 0], [WING, FRONT, 0]].map(([x, z, y]) => [x + (x < 0 ? -.3 : .3), z + (z > 0 ? .3 : z === BACK ? -.3 : 0), y]);
  const flat = (x, y, z) => { v.set(x, y, z); return [v.dot(R), v.dot(U)]; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function frame(dt) {
    const w = room.clientWidth, h = room.clientHeight, css = getComputedStyle(room), pad = ['Left', 'Right', 'Top', 'Bottom'].map(k => parseFloat(css[`padding${k}`]));
    if (w !== size[0] || h !== size[1]) { size = [w, h]; renderer.setPixelRatio(Math.min(devicePixelRatio * sharp, 2)); renderer.setSize(w, h, false); view.s = 0; }
    look.setFromSphericalCoords(1, Math.PI / 2 - eye.pitch, eye.yaw);
    cam.position.copy(look); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); R.setFromMatrixColumn(cam.matrixWorld, 0); U.setFromMatrixColumn(cam.matrixWorld, 1);
    const corners = outline.flatMap(([a, b, y]) => [flat(a, y + (a < 0 && look.x > 0 || b < BACK && look.z > 0 ? 2.5 : 1.3), b), flat(a, -.4, b)]);
    const [x0, x1, y0, y1] = [0, 1].flatMap(k => [Math.min(...corners.map(c => c[k])), Math.max(...corners.map(c => c[k]))]);
    const aw = w - pad[0] - pad[1], ah = h - pad[2] - pad[3], mix = (a, b) => a + (b - a) * eye.near, whole = Math.min(aw / (x1 - x0), ah / (y1 - y0)) * eye.zoom, close = Math.min(aw, ah * 1.3) / eye.span, to = { s: Math.exp(mix(Math.log(whole), Math.log(close))), ax: pad[0] + aw / 2, ay: pad[2] + ah / 2 }, f = view.s && !calm ? 1 - Math.exp(-dt * 9) : 1;
    for (const k in to) view[k] += (to[k] - view[k]) * f;
    const [px, py] = flat(eye.x, eye.y, eye.z); cx = mix((x0 + x1) / 2, px); cy = mix((y0 + y1) / 2, py);
    cam.left = -view.ax / view.s; cam.right = (w - view.ax) / view.s; cam.top = view.ay / view.s; cam.bottom = -(h - view.ay) / view.s;
    cam.position.copy(look).multiplyScalar(40).addScaledVector(R, cx).addScaledVector(U, cy); cam.updateProjectionMatrix();
    set.face(look);
  }
  const screen = (x, y, z) => { const [a, b] = flat(x, y, z); return [view.ax + (a - cx) * view.s, view.ay - (b - cy) * view.s]; };
  const hands = new Map(); let grabbed = false; // hands = every mouse or finger that is down
  const middle = () => { const p = [...hands.values()], n = p.length; return [p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n, n > 1 ? away(p[0], p[1]) : 0]; };
  room.addEventListener('pointerdown', e => { if (!hands.size) grabbed = false; hands.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); });
  addEventListener('pointermove', e => {
    const p = hands.get(e.pointerId); if (!p) return;
    if (!grabbed && Math.hypot(e.clientX - p[2], e.clientY - p[3]) < 5) return; // a click on somebody, not a drag
    if (!grabbed) { grabbed = true; p[0] = e.clientX; p[1] = e.clientY; }
    if (!room.hasPointerCapture(e.pointerId)) room.setPointerCapture(e.pointerId); // also keeps the drag from ending as a click on a name
    const a = middle(); p[0] = e.clientX; p[1] = e.clientY; const b = middle(), dx = b[0] - a[0], dy = b[1] - a[1];
    loose = true; eye.yaw -= dx / size[0] * 2 * Math.PI; eye.pitch = clamp(eye.pitch + dy / size[1] * Math.PI, .3, 1.4);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => hands.delete(e.pointerId));

  // ---------- name tags
  const seats = team.filter(a => a.room).map(a => ({ a, pos: [MEETING.x[0] + 1.6, MEETING.z[1] + .1], h: .4 }));
  function tags() {
    room.style.setProperty('--body', `${1.35 * view.s * Math.max(.5, Math.cos(eye.pitch))}px`);
    const inside = t => t.xy[0] > 0 && t.xy[0] < size[0] && t.xy[1] > 0 && t.xy[1] < size[1] + 60, list = [...people.map(p => ({ a: p.a, p, xy: p.lying > .5 ? screen(p.pos[0], p.y + 1, p.pos[1] - 1.2) : screen(p.pos[0], p.y + (p.seated > .5 ? 1.42 : 1.62), p.pos[1]) })), ...seats.map(s => ({ a: s.a, xy: screen(s.pos[0], s.h, s.pos[1]) }))].sort((x, y) => y.xy[1] - x.xy[1]);
    const done = [];
    for (const t of list) {
      const on = inside(t); t.a.button.style.visibility = on ? '' : 'hidden'; if (!on) continue;
      const tag = t.a.button.firstChild, w = tag.offsetWidth + 4, h = tag.offsetHeight + 3; let y = t.xy[1];
      for (let k = 0; k < 6; k++) { const hit = done.find(o => Math.abs(o.x - t.xy[0]) < (o.w + w) / 2 && y > o.y - o.h && y - h < o.y); if (!hit) break; y = hit.y - hit.h; }
      done.push({ x: t.xy[0], y, w, h });
      const x = Math.max(w / 2, Math.min(size[0] - w / 2, t.xy[0]));
      t.a.button.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; t.a.button.style.zIndex = t.p?.picked ? 999 : Math.round(t.xy[1]);
    }
  }

  // ---------- day and night
  let light = sky(hour()), litAt = -9;
  function daylight() {
    litAt = time; light = sky(hour());
    sun.intensity = light.sun; sun.color.set(light.sunColor); sun.position.set(light.x, light.y, 5.5);
    air.intensity = light.air * .82; scene.environmentIntensity = light.air * .2; air.color.set(light.airColor); air.groundColor.copy(ground).lerp(air.color, light.dark * .7);
    for (const k of ['near', 'far']) room.parentElement.style.setProperty(`--${k}`, light[k]); set.glass(light.glass, light.dark);
  }
  let before = 0, time = 0, odd = false;
  function step(dt) { time += dt; for (const p of people) { think(p); move(p, dt); } for (const p of people) show(p, dt); }
  // the house goes up in four seconds, then its people and their names appear
  const soft = (a, b) => { const u = clamp((rise.value - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  function grow() {
    sun.shadow.intensity = .8 * soft(.6, 1); set.panes(soft(.7, 1)); for (const p of people) p.body.root.scale.setScalar(Math.max(.001, soft(.76, .92)));
    if (rise.value > .92) room.parentElement.classList.add('built');
  }
  rise.value = calm ? 1 : 0; grow();
  function draw(dt) {
    if (rise.value < 1) { rise.value = Math.min(whole ? 1 : .39, rise.value + dt / 4); grow(); }
    if (time - litAt > 5) daylight();
    const h = hour(), own = [...ROOMS, MEETING].map((r, i) => people.some(p => (p.desk === i || r === MEETING) && !p.lying && p.pos[0] > r.x[0] && p.pos[0] < r.x[1] && p.pos[1] > r.z[0] && p.pos[1] < r.z[1]));
    set.present(people.some(p => p.act === TABLE6 && p.seated > .9));
    follow(dt); frame(dt); set.tick(calm ? 0 : time, dt, people.map(p => p.busy), people.map(p => p.pos), people.some(p => p.key?.startsWith('sofa') && p.seated > .9), light.dark, own, h > 17 && h < 23.2 || people.some(p => p.pos[1] > LIVING), ROOMS.map((r, i) => people.some(p => p.desk === i && p.key === 'couch' && p.seated > .9))); tags(); renderer.shadowMap.needsUpdate = odd = !odd; renderer.render(scene, cam); } // shadows every second picture: half the work, not visible
  let onFrame = () => {}, seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(room);
  function loop(now) { // 30 pictures a second, 60 while you drag, fewer while you work in another window, none when the tab is hidden
    requestAnimationFrame(loop);
    if (!seen || now - before < (hands.size || moving || rise.value < 1 ? 12 : calm ? 500 : document.hasFocus() ? 31 : 48)) return;
    const dt = Math.min(.1, (now - before) / 1000); before = now;
    if (sharp > 1 && document.hasFocus() && (late = Math.max(0, late + (dt > .06 ? 1 : -.5))) > 40) { sharp = 1; size = [0, 0]; } // a slow computer draws fewer dots instead of stuttering
    for (let i = 0; i < pace; i++) step(dt);
    draw(dt); onFrame(dt);
  }
  let started = false, pace = 1;
  const upstairs = () => set.upstairs().then(() => { whole = true; }); if (calm) await upstairs();
  await renderer.compileAsync(scene, cam); // the graphics card gets ready without holding up the page
  return {
    // states: { id: { busy, waiting, picked } }
    set(states) {
      for (const p of people) { const s = states[p.a.id]; if (s.picked && !p.picked) p.hello = 2.2; Object.assign(p, s); }
      if (!started) { started = true; for (const p of people) { think(p); } for (const p of people) place(p); requestAnimationFrame(loop); if (!calm) upstairs(); }
    },
    doing: id => people.find(p => p.a.id === id)?.doing || '',
    onFrame: f => { onFrame = f; },
    peek: () => ({ eye: { ...eye }, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, people: people.map(p => ({ id: p.a.id, pos: p.pos, seated: p.seated, speed: p.speed, doing: p.doing, key: p.key })) }),
    hour, time: (h, keep) => { fixed = h; litAt = -9; if (!keep) for (const p of people) if (!p.busy) p.left = 0; }, // keep: nobody drops what they are doing
    pace: n => { pace = n; },
    look(to) { if (Object.keys(to).some(k => Math.abs(to[k] - goal[k]) > 1e-4)) loose = false; Object.assign(goal, to); moving = true; },
    arrive() { Object.assign(eye, goal); view.s = 0; },
    skip(seconds) { for (let i = 0; i < seconds * 30; i++) step(1 / 30); },
  };
}
