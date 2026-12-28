// One low-poly person made of jointed parts. A pose is a set of joint angles; the body eases from one pose to the next.
import * as THREE from 'three';
import { ball, box, pill, ring, solid, tube } from './shapes.js';

const LOOK = {
  'site-builder': { skin: '#f0b98d', shirt: '#2f73dd', legs: '#2c3a5e', hair: '#5a3524', iris: '#6b4226', shoes: '#b9793f', gear: 'helmet' },
  'site-qa': { skin: '#efb489', shirt: '#e04b40', legs: '#3a3550', hair: '#2a2536', iris: '#3c5a2f', shoes: '#c23a3a', gear: 'glasses' },
  'site-rebuilder': { skin: '#dfa277', shirt: '#2f9d5c', legs: '#6b5236', hair: '#7a4a28', iris: '#2f6e4d', shoes: '#7a4b2a', gear: 'explorer' },
  'site-tech': { skin: '#e8b48b', shirt: '#7450d2', legs: '#2d2f45', hair: '#23202e', iris: '#4a3a8c', shoes: '#31314a', gear: 'headset' },
  'site-study': { skin: '#f0bd98', shirt: '#128f9f', legs: '#39415f', hair: '#6b3f2a', iris: '#2b6d8f', shoes: '#5d3a28', gear: 'cap' },
  'style-study': { skin: '#e9b58c', shirt: '#ef8a2f', legs: '#4a3b57', hair: '#2f2430', iris: '#7a4a1f', shoes: '#c2417c', gear: 'beret' },
  chief: { skin: '#ecb78e', shirt: '#2c3350', legs: '#232941', hair: '#6d6f7c', iris: '#3b5a8c', shoes: '#1d1c26', gear: 'crown' },
};
const INK = '#23263a', SNOW = '#fbfaf6', GOLD = '#ffc12b', LIP = '#8a3a32', both = f => [-1, 1].flatMap(f);
const GEAR = {
  crown: [tube(.17, .165, .075, '#f2b632', [0, .46, -.06], [-.16, 0, 0], 28), tube(.176, .176, .02, '#d9971c', [0, .425, -.055], [-.16, 0, 0], 28), tube(.15, .15, .01, '#8e2f3f', [0, .492, -.065], [-.16, 0, 0], 24), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(k => { const a = k * Math.PI / 4, x = Math.sin(a) * .162, z = Math.cos(a) * .162, y = .515 + z * .16; return [tube(.004, .05, .085, '#f2b632', [x, y, z - .065], [0, a, 0], 4), ball(.017, '#fff3cf', [x, y + .05, z - .065]), ball(.016, ['#e04b40', '#4a90c8'][k % 2], [Math.sin(a) * .17, .46 + z * .16, z * 1.05 - .06], [1, 1, .7])]; })],
  helmet: [ball(.258, GOLD, [0, .3, -.035], [1, .9, 1.02], [-.3, 0, 0], Math.PI / 2), tube(.275, .275, .025, '#f0a500', [0, .305, -.03], [-.3, 0, 0]), ...[-.09, 0, .09].map(x => ring(.25, x ? .014 : .024, '#ffd766', [x, .3, -.035], [-.3, Math.PI / 2, 0], Math.PI, [1, x ? .87 : .93, 1])),
    box(.2, .02, .09, '#f0a500', [0, .37, .235], [.12, 0, 0], .008), tube(.045, .05, .04, INK, [0, .45, .2], [1.1, 0, 0], 18), tube(.036, .036, .01, '#fff6cf', [0, .46, .222], [1.1, 0, 0], 18)],
  explorer: [ball(.225, '#c08a4e', [0, .33, -.05], [1, .95, 1], [-.36, 0, 0], Math.PI / 2), tube(.335, .335, .025, '#c08a4e', [0, .32, -.045], [-.36, 0, 0], 28), ring(.333, .013, '#a8743d', [0, .32, -.045], [Math.PI / 2 - .36, 0, 0]), tube(.232, .236, .055, '#6d4123', [0, .35, -.055], [-.36, 0, 0]),
    box(.05, .045, .012, '#e2b36a', [.12, .428, .135], [-.36, .5, 0], 0), ball(.05, '#d9a968', [0, .535, -.13], [.6, .25, 1.6], [-.36, 0, 0]), ball(.05, '#e4574c', [-.215, .4, .015], [.22, 1.5, .5], [-.2, 0, .35]), ball(.035, '#ffd766', [-.225, .39, .03], [.2, 1.5, .4], [.2, 0, .5])],
  headset: [ring(.255, .022, GOLD, [0, .24, 0], [], Math.PI), ring(.262, .013, INK, [0, .245, 0], [0, 0, Math.PI * .3], Math.PI * .4), ...both(k => [tube(.075, .075, .06, INK, [k * .25, .22, 0], [0, 0, Math.PI / 2]), tube(.05, .05, .012, GOLD, [k * .284, .22, 0], [0, 0, Math.PI / 2], 20), ring(.066, .014, '#4b5270', [k * .222, .22, 0], [0, Math.PI / 2, 0])]),
    pill(.009, .15, INK, [-.225, .13, .13], [1.15, 0, .3]), ball(.02, '#4b5270', [-.17, .095, .215])],
  cap: [tube(.2, .225, .15, '#343b63', [0, .4, -.052], [-.25, 0, 0]), tube(.228, .23, .025, GOLD, [0, .335, -.038], [-.25, 0, 0]), box(.44, .025, .44, '#4a5590', [0, .492, -.08], [-.25, Math.PI / 4, 0], .01), ball(.02, GOLD, [0, .51, -.085]), box(.28, .006, .01, GOLD, [.135, .506, -.082], [-.25, 0, -.02], 0), tube(.006, .006, .16, GOLD, [.27, .415, -.08], [], 6), ball(.022, GOLD, [.27, .335, -.08]), ...[-.012, 0, .012].map(x => tube(.004, .006, .07, '#e0a010', [.27 + x, .295, -.08 + x / 2], [], 5))],
  beret: [ball(.27, '#c2417c', [.03, .37, -.05], [1.08, .42, 1.05], [-.25, 0, -.16]), tube(.215, .225, .05, '#a23266', [0, .335, -.045], [-.25, 0, -.08]), ball(.028, '#a23266', [.05, .49, -.08])],
  glasses: [...both(k => [ring(.066, .009, INK, [k * .087, .217, .238]), box(.012, .014, .22, INK, [k * .2, .225, .115], [0, k * -.42, 0], 0), box(.02, .02, .012, GOLD, [k * .15, .232, .226], [0, k * .5, 0], 0)]), box(.05, .011, .011, INK, [0, .23, .246], [], 0)],
};
// Hair over the forehead and in front of the ears: [angle round the head, height, width, length, tilt]
const LOCKS = {
  crown: [[-.62, .33, 1, 1, .6], [-.28, .355, 1, 1.05, .6], [.08, .365, 1, 1.1, .55], [.42, .35, 1, 1, .4], [.7, .325, .9, .9, -.3], [-1.3, .22, .6, 1.6, 0], [1.3, .22, .6, 1.6, 0]],
  helmet: [[-.55, .33, .8, .7, .3], [-.2, .345, .8, .8, .35], [.15, .345, .8, .75, .3], [.5, .33, .8, .7, -.3], [-1.35, .24, .5, 1.1, 0], [1.35, .24, .5, 1.1, 0]],
  glasses: [[-.62, .335, 1, 1, .5], [-.3, .35, 1, 1, .4], [.02, .355, 1, .95, .3], [.34, .35, 1, 1, -.35], [.66, .335, 1, 1, -.5], [-1.22, .2, .6, 2, .06], [1.22, .2, .6, 2, -.06]],
  explorer: [[-.45, .335, .9, .6, -.4], [0, .34, .9, .6, .3], [.4, .335, .9, .6, .4], [-1.38, .21, .55, 1.4, 0], [1.38, .21, .55, 1.4, 0]],
  headset: [[-.6, .35, .9, .9, -.7], [-.25, .37, .9, 1.1, -.6], [.12, .375, .9, 1.2, -.5], [.48, .355, .9, 1, -.4], [-1.3, .27, .5, .9, 0], [1.3, .27, .5, .9, 0]],
  cap: [[-.7, .315, .8, .9, .3], [-.38, .335, .8, .7, -.2], [-.05, .335, .85, .9, .35], [.3, .335, .8, .7, -.3], [.65, .315, .8, .9, -.3], [-1.35, .22, .5, 1.3, 0], [1.35, .22, .5, 1.3, 0]],
  beret: [[-.6, .325, 1.1, 1.1, .7], [-.22, .34, 1.1, .9, .7], [.2, .34, 1, .8, .7], [.62, .32, 1, 1.1, -.3], [-1.2, .17, .75, 2, .1], [1.2, .17, .75, 2, -.1], [-1.75, .16, .9, 2, 0], [1.75, .16, .9, 2, 0]],
};
const lock = c => ([a, y, w, l, tilt]) => ball(.062, c, [Math.sin(a) * .222, y, Math.cos(a) * .213 - .012], [w, l, .4], [0, a, tilt], 0, 14);
// Lies flat on the round front of the body: x to the side, y up.
function on(x, y, w, h, c, d = .012, tilt = 0, r = 0) {
  const e = Math.max(0, Math.abs(y - .24) - .1) / .155, k = Math.sqrt(1 - Math.min(.95, e * e)), z = .127 * k * Math.sqrt(Math.max(.05, 1 - (x / .167 / k) ** 2));
  return box(w, h, d, c, [x, y, z], [-Math.sign(y - .24) * e * .8, Math.atan2(x / .028, z / .0161), tilt], r);
}
const band = (y, r, h, c) => tube(r, r, h, c, [0, y, 0], [], 26, [1.08, 1, .82]), collar = c => both(k => on(k * .042, .428, .075, .035, c, .016, k * -.55, .006));
const WEAR = {
  // suit: white shirt between two lapels, gold tie, a pocket square and a chain of six stones, one for each of the others
  chief: [on(0, .345, .1, .16, SNOW, .01), ...collar(SNOW), on(0, .395, .038, .034, '#d9a23a', .026, 0, .006), on(0, .31, .036, .15, '#d9a23a', .018), ...[.27, .31, .35].map(y => on(0, y, .037, .008, '#8e2f3f', .021, .5)), ...both(k => [on(k * .058, .35, .05, .17, '#3b4467', .02, k * .3, .006), on(k * .1, .15, .07, .012, '#3b4467', .016)]), on(.09, .31, .05, .02, '#f7e3b0', .02, .15), on(0, .19, .008, .11, '#1f2540', .013), ...[.15, .2].map(y => on(.018, y, .016, .016, '#e2b36a', .02)), ...['#2f6bc4', '#c9483d', '#2f8f57', '#7450d2', '#128f9f', '#e5822f'].map((c, k) => on(-.092 + k % 3 * .019, .3 - (k / 3 | 0) * .02, .014, .014, c, .02))],
  'site-builder': [pill(.16, .19, '#ff9d2e', [0, .235, 0], [], [1.08, 1, .82]), band(.17, .1625, .03, '#eef3c4'), band(.27, .1625, .03, '#eef3c4'), ...both(k => [on(k * .085, .345, .028, .13, '#eef3c4', .012), on(k * .085, .22, .06, .05, '#e5831a', .018)]), on(0, .25, .012, .3, '#5b6170', .014), on(.085, .25, .01, .06, '#2f73dd', .026), ...collar('#5b96ee')],
  'site-qa': [...collar(SNOW), on(0, .405, .035, .032, '#2b2f55', .024, 0, .006), on(0, .3, .038, .17, '#2b2f55', .016), ...[.25, .3, .35].map(y => on(0, y, .04, .01, '#e2b36a', .019, .5)), on(-.08, .24, .062, .078, SNOW, .016), on(-.08, .252, .03, .03, '#9fc3f2', .02), on(-.08, .219, .042, .007, INK, .02), on(-.05, .35, .008, .16, '#2f73dd', .012, -.35), on(.085, .29, .06, .055, '#c23a32', .014), ...[0, 1].map(k => on(.072 + k * .02, .322, .008, .045, ['#2f73dd', INK][k], .022))],
  'site-rebuilder': [ring(.095, .026, '#f3c64a', [0, .43, .008], [Math.PI / 2, 0, 0]), on(0, .395, .045, .045, '#e0ad2c', .035, .78, .01), ...both(k => [on(k * .09, .3, .075, .06, '#247c48', .018), on(k * .09, .323, .08, .02, '#1e6a3d', .026), on(k * .09, .318, .012, .012, '#e2b36a', .034), on(k * .09, .165, .08, .07, '#247c48', .018), on(k * .09, .193, .085, .02, '#1e6a3d', .026)]), ...[.2, .26, .32].map(y => on(0, y, .014, .014, '#e2b36a', .018)),
    ring(.2, .012, '#6d4123', [0, .235, 0], [Math.PI / 2, 1.02, 0], 0, [1.28, .72, 1]), box(.17, .13, .06, '#8a5a34', [-.03, .1, -.155], [], .02), box(.175, .05, .066, '#6d4123', [-.03, .14, -.155], [], .012), box(.02, .025, .01, '#e2b36a', [-.03, .11, -.192], [], 0)],
  'site-tech': [ring(.098, .036, '#6643bf', [0, .425, -.012], [Math.PI / 2 + .12, 0, 0]), ball(.11, '#6643bf', [0, .39, -.115], [1, .95, .55]), ...both(k => [pill(.006, .085, SNOW, [k * .04, .345, .132], [.1, 0, k * .05]), ball(.009, GOLD, [k * .042, .295, .138])]), on(0, .135, .17, .075, '#6643bf', .024, 0, .01), ...both(k => on(k * .078, .135, .008, .07, '#5636a8', .03, k * .25)), on(.01, .243, .02, .05, GOLD, .012, -.45), on(-.008, .213, .02, .05, GOLD, .012, -.45), on(.001, .228, .04, .014, GOLD, .012)],
  'site-study': [...collar(SNOW), on(0, .4, .02, .024, '#c2417c', .034), ...both(k => on(k * .026, .4, .036, .034, '#e4574c', .026, k * .3, .008)), ...both(k => on(k * .03, .34, .012, .1, '#0c6d7a', .013, k * .32)), on(0, .19, .014, .2, '#0c6d7a', .013), ...[.13, .19, .25].map(y => on(0, y, .018, .018, '#e2b36a', .02)), band(.085, .147, .03, '#0c6d7a'), on(.09, .29, .055, .045, '#0c6d7a', .014), on(.09, .305, .036, .03, SNOW, .022, .08), ...[-.1, -.075, -.05].map((x, k) => on(x, .19 + k % 2 * .02, .012, .012, '#6cc7d2', .012, .78))],
  'style-study': [ring(.092, .032, '#2f8f8a', [0, .428, .004], [Math.PI / 2, 0, 0]), on(.055, .33, .05, .16, '#2f8f8a', .026, .12, .008), ...[.29, .34, .39].map(y => on(.056 + (y - .34) * -.12, y, .052, .012, '#f3d9c4', .03, .12)), ...[-.014, 0, .014].map(x => on(.066 + x, .243, .007, .03, '#f3d9c4', .02)), on(-.02, .165, .2, .11, '#fff2dd', .014, 0, .006), on(-.02, .215, .2, .012, '#d9b384', .018), ...[[-.09, .16, '#e04b40'], [-.055, .185, '#2f73dd'], [-.03, .145, '#2f9d5c'], [.02, .18, GOLD], [.045, .15, '#c2417c'], [-.07, .3, '#c2417c'], [-.045, .27, '#2f73dd']].map(([x, y, c]) => on(x, y, .018, .015, c, .02, x * 9)), on(-.01, .235, .009, .07, '#b57d50', .022, .15), on(-.016, .272, .014, .022, '#e2b36a', .024, .15)],
};
const JOINTS = ['hl', 'hr', 'kl', 'kr', 'al', 'ar', 'ol', 'or', 'el', 'er', 'lean', 'side', 'nod', 'turn', 'y'];
const STAND = { hl: 0, hr: 0, kl: .04, kr: .04, al: .04, ar: .04, ol: .1, or: .1, el: .18, er: .18, lean: 0, side: 0, nod: 0, turn: 0, y: .56 };
const SIT = { ...STAND, hl: 1.5, hr: 1.5, kl: 1.45, kr: 1.45, al: .55, ar: .55, el: .7, er: .7, y: .5 };
const wave = (t, s, a = 1) => Math.sin(t * s) * a, beat = (t, every, len) => { const u = (t % every) / len; return u < 1 ? Math.sin(u * Math.PI) : 0; };

// t = seconds of this person's own clock. Forward and bend are positive.
export const POSES = {
  stand: t => ({ ...STAND, turn: wave(t, .5, .35), lean: wave(t, 1.6, .012), side: wave(t, .45, .03) }),
  type: t => ({ ...SIT, al: .72, ar: .72, ol: -.05, or: -.05, el: .95 + wave(t, 17, .07), er: .95 + wave(t, 14, .07), lean: .1, nod: .16 + beat(t, 9, 2) * -.2, turn: beat(t, 7, 2.5) * .22 }),
  ask: t => ({ ...STAND, ar: 2.75 + wave(t, 7, .1), or: .15 + wave(t, 7, .22), er: .25, nod: -.18, turn: wave(t, 1, .1) }),
  wave: t => ({ ar: 2.6, or: .3 + wave(t, 9, .35), er: .35, nod: -.15, turn: 0 }), // laid over standing or sitting
  use: t => ({ ...STAND, ar: 1.25 + wave(t, 2.2, .12), er: .5 + wave(t, 2.2, .15), al: .5, el: .8, nod: .2 }),
  sip: t => ({ ...STAND, ar: .75 + beat(t, 6, 2) * .75, er: 1.35 + beat(t, 6, 2) * .75, or: -.05, nod: beat(t, 6, 2) * -.18, turn: wave(t, .4, .3) }),
  draw: t => ({ ...STAND, ar: 1.7 + wave(t, 1.3, .22), or: wave(t, 2.1, .3), er: .3, nod: -.1, turn: wave(t, 1, .12) }),
  reach: t => ({ ...STAND, ar: 1.5 + beat(t, 5, 2.6) * .75, er: .35, al: .1, nod: -.12 - beat(t, 5, 2.6) * .15, turn: wave(t, .8, .3), lean: .04 }),
  look: t => ({ ...STAND, al: -.35, ar: -.35, ol: -.12, or: -.12, el: .65, er: .65, turn: wave(t, .35, .5), nod: -.05 }),
  talk: t => ({ ...STAND, ar: .75 + wave(t, 3.1, .35), al: .45 + wave(t, 2.3, .3), or: .15, ol: .15, er: 1 + wave(t, 4, .3), el: 1 + wave(t, 3.3, .25), nod: wave(t, 5, .07), turn: 0 }),
  // sitting at the meeting table
  present: t => ({ ...SIT, al: .8 + wave(t, 2.3, .25), ar: 1 + wave(t, 3.1, .35), ol: .12, or: .15, el: 1 + wave(t, 3.3, .25), er: .9 + wave(t, 4, .3), lean: .06, nod: wave(t, 5, .06), turn: wave(t, .9, .45) }),
  attend: t => ({ ...SIT, al: .8, ar: .8, ol: -.12, or: -.12, el: .95, er: .95, lean: .05, nod: .04 + beat(t, 5, .8) * .2, turn: wave(t, .37, .5) }),
  listen: t => ({ ...STAND, al: .55, ar: .55, ol: -.3, or: -.3, el: 1.6, er: 1.6, nod: beat(t, 2.6, .8) * .22, turn: 0 }),
  phone: t => ({ ...STAND, ar: .8, or: -.1, er: 1.35, nod: .42, side: wave(t, .5, .03) }),
  lounge: t => ({ ...SIT, y: .47, lean: -.2, al: .2, ar: .2, ol: .5, or: .35, el: .5, er: .7, hl: 1.45, hr: 1.62, kl: 1.3, kr: 1.0, turn: wave(t, .4, .4) }),
  loungeSip: t => ({ ...POSES.lounge(t), ar: .7 + beat(t, 6, 2) * .7, or: 0, er: 1.3 + beat(t, 6, 2) * .75 }),
  phoneSit: t => ({ ...POSES.lounge(t), ar: .75, or: -.1, er: 1.35, nod: .3, turn: 0 }),
  read: t => ({ ...SIT, y: .47, lean: -.08, al: .8, ar: .8, ol: -.12, or: -.12, el: 1.15, er: 1.15 + beat(t, 8, .9) * .5, nod: .35, hl: 1.45, hr: 1.55 }),
  sleep: t => ({ ...STAND, al: .05, ar: .1, ol: .22, or: .3, el: .1, er: .5, turn: .3 + wave(t, .15, .25), lean: wave(t, 1.2, .015) }),
  eat: t => ({ ...SIT, al: .7, el: .9, ar: .75 + beat(t, 3.4, 1.4) * .45, or: -.08, er: 1 + beat(t, 3.4, 1.4) * .95, nod: .2 - beat(t, 3.4, 1.4) * .15, turn: beat(t, 11, 3) * .4 }),
  piano: t => ({ ...SIT, al: .8 + wave(t, 5, .1), ar: .8 + wave(t, 6.3, .1), ol: .12 + wave(t, 1.7, .18), or: .12 + wave(t, 2.1, .18), el: .75 + wave(t, 9, .1), er: .75 + wave(t, 11, .1), lean: .08 + wave(t, 1.4, .06), nod: .12 + wave(t, 1.4, .1), side: wave(t, .9, .05) }),
  stretch: t => { const s = beat(t, 8, 3); return { ...SIT, lean: -.12 * s, al: .6 + 2.4 * s, ar: .6 + 2.4 * s, el: .7 - .4 * s, er: .7 - .4 * s, nod: -.25 * s, turn: wave(t, .5, .4) * (1 - s) }; },
  nap: t => ({ ...SIT, lean: .62 + wave(t, 1.3, .02), al: 1.05, ar: 1.05, ol: -.35, or: -.35, el: 1.15, er: 1.15, nod: .55, turn: .5 }),
};
const STEP = .78; // metres in one full left-right stride, so the feet do not slide
const walking = (d, v) => { const p = d / STEP * Math.PI, s = Math.min(1, v), sw = Math.sin(p) * .62 * s; return { ...STAND, hl: sw, hr: -sw, kl: .12 + Math.max(0, Math.cos(p)) * .85 * s, kr: .12 + Math.max(0, -Math.cos(p)) * .85 * s, al: -sw * .8, ar: sw * .8, el: .45, er: .45, lean: .07 * s, y: .545 + Math.abs(Math.cos(p)) * .022 * s, side: Math.sin(p) * .03 * s }; };

// How the face goes with each pose. lid: 0 open, 1 closed; gaze: where the eyes look; brow: up or down; mouth: 0 a smile, 1 wide open.
const chatter = t => .12 + Math.abs(Math.sin(t * 10.7) * Math.sin(t * 3.1)) * .55;
const glance = t => { const k = Math.floor(t / 2.7); return Math.sin(k * 12.9) * .011; };
const FACE = {
  sleep: t => ({ lid: 1, brow: -.3, mouth: .16 + Math.sin(t * 1.2) * .08 }), nap: t => ({ lid: 1, brow: -.3, mouth: .2 + Math.sin(t * 1.3) * .1 }),
  stretch: t => { const s = beat(t, 8, 3); return { lid: s, brow: s, mouth: s }; },
  type: t => ({ lid: .22, up: -.009, x: Math.sin(t * 1.9) * .008, brow: -.25 }), use: () => ({ lid: .2, up: -.008 }), draw: t => ({ x: Math.sin(t * 1.3) * .009, brow: .3 }),
  read: t => ({ lid: .3, up: -.01, x: (t * .8 % 1) * .018 - .009 }), phone: () => ({ lid: .3, up: -.01 }), phoneSit: t => ({ lid: .28, up: -.01, brow: beat(t, 7, 2) * .7, mouth: beat(t, 7, 2) * .45 }),
  piano: t => ({ lid: .45 + Math.sin(t * .7) * .55, up: -.008, brow: .3 + Math.sin(t * .7) * .4 }), lounge: () => ({ lid: .15 }),
  sip: t => ({ lid: beat(t, 6, 2) * .8 }), loungeSip: t => ({ lid: .1 + beat(t, 6, 2) * .8 }), eat: t => { const b = beat(t, 3.4, 1.4); return { lid: .1, up: -.006, mouth: b > .6 ? b : b ? 0 : Math.abs(Math.sin(t * 7)) * .16 }; },
  ask: t => ({ brow: 1, mouth: chatter(t), x: 0 }), talk: t => ({ brow: .4 + Math.sin(t * 2.1) * .5, mouth: chatter(t), x: 0 }), present: t => ({ brow: .4 + Math.sin(t * 2.1) * .5, mouth: chatter(t) }),
  listen: t => ({ x: 0, brow: beat(t, 2.6, .8) * .6 }), reach: () => ({ up: .008, brow: .5 }), wave: () => ({ lid: .12, x: 0, brow: .9, mouth: .7 }),
};

export function createPerson(id) {
  const k = LOOK[id], root = new THREE.Group(), pelvis = new THREE.Group(), spine = new THREE.Group(), head = new THREE.Group();
  const tone = (c, much) => `#${new THREE.Color(c).lerp(new THREE.Color('#7c3420'), much).getHexString()}`, shadeOf = c => `#${new THREE.Color(c).lerp(new THREE.Color('#0d0f1c'), .35).getHexString()}`, warm = tone(k.skin, .16), cuff = tone(k.shirt, .22);
  const limb = (parent, x, y, parts) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(solid(parts)); parent.add(g); return g; };
  root.add(pelvis); pelvis.add(spine); spine.add(head);
  pelvis.add(solid([pill(.13, .07, k.legs, [0, .01, 0], [0, 0, Math.PI / 2], [1, 1, .82])]));
  spine.add(solid([pill(.155, .2, k.shirt, [0, .24, 0], [], [1.08, 1, .82]), tube(.06, .07, .1, warm, [0, .46, 0]), tube(.151, .149, .036, '#4a2f22', [0, .058, 0], [], 26, [1.09, 1, .84]), box(.05, .042, .014, '#e2b36a', [0, .058, .125], [], .006), box(.028, .02, .016, '#4a2f22', [0, .058, .127], [], 0), WEAR[id]]));
  head.position.y = .47;
  head.add(solid([ball(.235, k.skin, [0, .21, 0], [1, 1.02, .96], [], 0, 30), ...both(s => [ball(.042, k.skin, [s * .232, .2, 0], [.6, 1.1, 1]), ball(.026, warm, [s * .25, .2, .008], [.5, 1.1, .9])]), ball(.026, warm, [0, .172, .226], [1, .85, .8], [], 0, 14),
    ...both(s => [ball(.036, '#e98b75', [s * .138, .142, .18], [1, .65, .35], [0, s * .6, 0])]),
    k.gear === 'explorer' || k.gear === 'cap' ? both(s => [[.115, .172], [.145, .178], [.13, .158]].map(([x, y]) => ball(.0055, tone(k.skin, .45), [s * x, y, Math.sqrt(.0505 - x * x - (y - .21) ** 2)], [1, 1, .5]))) : [],
    ball(.247, k.hair, [0, .235, -.02], [1.01, 1, 1], [-.42, 0, 0], Math.PI / 1.95), LOCKS[k.gear].map(lock(k.hair)), k.gear === 'glasses' ? [pill(.19, .16, k.hair, [0, .12, -.09], [], [1.2, 1, .7]), box(.075, .02, .02, GOLD, [.185, .325, .13], [0, .9, -.3], .008), ball(.017, '#e4574c', [.196, .33, .14])] : k.gear === 'beret' ? pill(.19, .05, k.hair, [0, .13, -.075], [], [1.22, 1, .75]) : []]));
  const gear = solid(GEAR[k.gear]); head.add(gear);
  // the face: small parts that move on their own and throw no shadow
  const face = (parts, y = 0, z = 0) => { const m = solid(parts); m.castShadow = false; m.position.set(0, y, z); head.add(m); return m; };
  const whites = face(both(s => ball(.045, '#fffdf8', [s * .087, .215, .19], [.92, .72, 1.12], [2.08, 0, 0], 1.38, 20)));
  const iris = face(both(s => [ball(.0275, k.iris, [s * .085, .215, .2115], [.92, 1.12, .42], [], 0, 16), ball(.0165, '#14121c', [s * .085, .215, .2185], [.95, 1.15, .4], [], 0, 14), ball(.0075, '#ffffff', [s * .085 + .009, .228, .2235], [1, 1, .5]), ball(.004, '#ffffff', [s * .085 - .008, .206, .2245], [1, 1, .5])]));
  const lids = face(both(s => [ball(.049, tone(k.skin, .07), [s * .087, 0, 0], [.95, 1, 1], [], Math.PI / 2, 20), ring(.0485, .0048, INK, [s * .087, 0, 0], [Math.PI / 2, 0, 0], Math.PI, [.95, 1, 1]), ...[.35, .75].map(a => pill(.003, .014, INK, [s * (.087 + Math.cos(a) * .052), 0, Math.sin(a) * .054], [Math.PI / 2, 0, s * -(1.57 - a)]))]), .215, .19); lids.scale.set(1, 1.1, .74);
  const shut = face(both(s => [ring(.037, .0052, INK, [s * .088, .222, .2235], [.1, s * .22, Math.PI + .25], Math.PI - .5), ...[.45, 1.05, 1.57, 2.1, 2.7].map(a => pill(.0032, .013, INK, [s * .088 + Math.cos(a) * .044, .222 - Math.sin(a) * .044, .2225 - Math.abs(Math.cos(a)) * .008], [0, 0, a - Math.PI / 2]))]));
  const brows = face(both(s => pill(.009, .05, k.hair, [s * .09, 0, 0], [0, s * .42, Math.PI / 2 - s * .14], [1, 1, .7])), .288, .2);
  const smile = face([ring(.042, .0075, LIP, [0, .125, .222], [0, 0, Math.PI + .5], Math.PI - 1), ...both(s => ball(.009, LIP, [s * .038, .105, .218]))]);
  const mouth = face([ball(.036, LIP, [0, 0, 0], [1.08, 1.06, .3], [], 0, 20), ball(.031, '#5a1720', [0, 0, .004], [1.05, 1.02, .3], [], 0, 18), ball(.02, '#e27a78', [0, -.016, .009], [1.05, .6, .3], [], 0, 14), box(.036, .011, .006, '#ffffff', [0, .021, .011], [], .003)], .108, .214);
  const arm = x => { const s = Math.sign(x), a = limb(spine, x, .39, [pill(.052, .15, k.shirt, [0, -.09, 0]), ring(.05, .006, cuff, [0, -.03, 0], [Math.PI / 2, 0, 0])]);
    const f = limb(a, 0, -.2, [pill(.045, .1, k.shirt, [0, -.05, 0]), tube(.05, .05, .034, cuff, [0, -.118, 0], [], 18), tube(.034, .034, .05, k.skin, [0, -.14, 0], [], 14), ball(.045, k.skin, [0, -.178, 0], [.95, 1.05, .68], [], 0, 16), ...[-1.5, -.5, .5, 1.5].map(o => pill(.0125, .026 - Math.abs(o) * .004, k.skin, [o * .0205, -.226 + Math.abs(o) * .005, .004], [-.12, 0, o * .07])), pill(.0135, .024, k.skin, [-s * .047, -.186, .012], [-.2, 0, -s * .55]),
      x < 0 ? [tube(.0375, .0375, .02, INK, [0, -.142, 0], [], 16), box(.034, .03, .01, '#e2b36a', [0, -.142, -.038], [], .004), box(.024, .02, .004, SNOW, [0, -.142, -.044], [], 0)] : []]); return [a, f]; };
  const leg = x => { const s = Math.sign(x), a = limb(pelvis, x, -.02, [pill(.07, .16, k.legs, [0, -.12, 0]), box(.006, .09, .05, shadeOf(k.legs), [s * .068, -.05, .012], [.35, 0, 0], 0)]);
    const f = limb(a, 0, -.25, [pill(.058, .14, k.legs, [0, -.1, 0]), tube(.061, .061, .028, shadeOf(k.legs), [0, -.175, 0], [], 18), tube(.04, .04, .04, SNOW, [0, -.2, 0], [], 14), box(.116, .068, .2, k.shoes, [0, -.238, .033], [], .034), box(.108, .02, .186, '#ebe6dc', [0, -.274, .036], [], .009), ball(.055, tone(k.shoes, .2), [0, -.252, .098], [1.04, .62, .72], [], 0, 14), ...[0, 1, 2].map(n => box(.05, .006, .01, SNOW, [0, -.202 - n * .001, .015 + n * .022], [0, 0, 0], 0)), ...[-1, 1].map(o => ball(.014, SNOW, [o * .016, -.196, .01], [1.2, .5, .7]))]); return [a, f]; };
  const [al, el] = arm(-.205), [ar, er] = arm(.205), [hl, kl] = leg(-.085), [hr, kr] = leg(.085);
  const prop = (to, parts) => { const m = solid(parts); m.visible = false; to.add(m); return m; };
  const page = (x, tilt) => [box(.17, .02, .21, '#ffffff', [x, -.18, .055], [.4, 0, tilt], .004), ...[0, 1, 2, 3, 4].map(n => box(.12 - n % 2 * .03, .003, .006, '#9aa3b5', [x, -.1685 + (n - 2) * .013, .06 + (n - 2) * .032], [.4, 0, tilt], 0))];
  const props = {
    cup: prop(er, [tube(.045, .038, .1, '#ffffff', [0, -.21, .06], [Math.PI / 2, 0, 0]), tube(.046, .046, .018, k.shirt, [0, -.21, .06], [Math.PI / 2, 0, 0], 20), ring(.026, .008, '#ffffff', [.06, -.21, .06], [Math.PI / 2, 0, 0]), tube(.038, .038, .012, '#6b3f22', [0, -.21, .106], [Math.PI / 2, 0, 0], 20), ball(.012, '#f3d9b8', [.008, -.205, .112], [1.3, 1, .2])]),
    phone: prop(er, [box(.07, .14, .015, INK, [0, -.25, .05], [.3, 0, 0], .008), box(.058, .12, .004, '#9fe3ff', [0, -.25, .06], [.3, 0, 0], 0), ...[-.032, -.004, .024].map((y, n) => box(.044, .02, .003, ['#ffffff', '#ffd9c9', '#ffffff'][n], [0, -.25 + y, .0635 + y * .3], [.3, 0, 0], 0))]),
    book: prop(er, [box(.2, .025, .24, '#e4574c', [-.17, -.2, .05], [.4, 0, .15], .008), box(.2, .025, .24, '#e4574c', [.02, -.2, .05], [.4, 0, -.15], .008), page(-.16, .15), page(.015, -.15), box(.012, .003, .26, GOLD, [-.075, -.17, .06], [.4, 0, 0], 0)]),
  };
  const now = { ...STAND }, mood = { lid: 0, up: 0, brow: 0, mouth: 0 };
  return {
    root, props,
    asleep: () => mood.lid > .95,
    tuck(on) { for (const m of [...pelvis.children, ...spine.children]) if (m !== spine && m !== head) m.visible = !on; gear.visible = !on; }, // in bed only the head shows
    // speed 0 = no walking; over = pose laid on top (waving while sitting)
    animate(dt, t, pose, dist, speed, over, still) {
      const to = speed > .05 ? walking(dist, speed / 1.15) : POSES[pose](t);
      if (over) Object.assign(to, POSES.wave(t));
      const f = still ? 1 : 1 - Math.exp(-dt * (speed > .05 ? 14 : 7));
      for (const j of JOINTS) now[j] += (to[j] - now[j]) * f;
      pelvis.position.y = now.y;
      hl.rotation.x = -now.hl; hr.rotation.x = -now.hr; kl.rotation.x = now.kl; kr.rotation.x = now.kr;
      al.rotation.set(-now.al, 0, -now.ol); ar.rotation.set(-now.ar, 0, now.or); el.rotation.x = -now.el; er.rotation.x = -now.er;
      spine.rotation.set(now.lean, 0, now.side); head.rotation.set(now.nod - .12, now.turn, 0);
      const look = { lid: 0, up: 0, x: glance(t), brow: 0, mouth: 0, ...FACE[over ? 'wave' : speed > .05 && pose !== 'sip' ? '' : pose]?.(t) }, fast = still ? 1 : 1 - Math.exp(-dt * 12);
      for (const j in mood) mood[j] += (look[j] - mood[j]) * (j === 'mouth' && !still ? 1 - Math.exp(-dt * 25) : fast);
      iris.position.x += (look.x - iris.position.x) * (still ? 1 : 1 - Math.exp(-dt * 22)); iris.position.y = mood.up;
      lids.rotation.x = -.95 + 2.2 * Math.max(mood.lid, beat(t, 4.3, .2)); whites.visible = iris.visible = mood.lid < .9; shut.visible = !iris.visible; // a blink every four seconds
      brows.position.y = .288 + mood.brow * .014;
      const open = mood.mouth > .08; mouth.visible = open; smile.visible = !open; mouth.scale.set(.62 + mood.mouth * .38, Math.max(.2, mood.mouth), 1);
    },
  };
}
