// The home page is a walk through the office from my own computer, without the parts that talk to real agents.
// Scrolling moves the camera from room to room and the clock from morning to night.
import { asleep, wishes } from './day.js';
import { createOffice } from './office.js';
import { rise } from './shapes.js';
import { LIVING, MEETING, RISE, ROOMS } from './plan.js';

export const TEAM = [ // the order gives everyone their room
  { id: 'site-builder', name: 'Builder', job: 'I build and redesign the websites.' },
  { id: 'site-qa', name: 'Checker', job: 'I look at every page in five screen sizes.' },
  { id: 'site-rebuilder', name: 'Rebuilder', job: 'I bring old sites back from the archive.' },
  { id: 'site-tech', name: 'Tech', job: 'I look after domains, SSL and servers.' },
  { id: 'site-study', name: 'Student', job: 'I study layouts and share what works.' },
  { id: 'style-study', name: 'Stylist', job: 'I study colour, type and motion.' },
  { id: 'chief', name: 'Chief', job: 'I hand out the work and check it.' },
];
const middle = ({ x, z }, y = 0) => ({ x: (x[0] + x[1]) / 2, y: y + .5, z: (z[0] + z[1]) / 2 });
// What the camera frames in each data-room, and what time it is there. See look() in office.js.
export const SHOTS = {
  house: { hour: 9, name: 'Good morning', x: 5.2, y: 3.4, z: -1, span: 25, yaw: .42, pitch: .66 },
  builder: { hour: 10.2, name: "Builder's room", ...middle(ROOMS[0], RISE), span: 8.6, yaw: .5, pitch: .72 },
  checker: { near: 1, ...middle(ROOMS[1], RISE), span: 8.6, yaw: .5, pitch: .72 },
  chief: { near: 1, ...middle(ROOMS[6]), span: 8, yaw: -.42, pitch: .74 },
  stylist: { hour: 11.5, name: "Stylist's room", ...middle(ROOMS[5]), span: 8, yaw: -.42, pitch: .74 },
  student: { hour: 13, name: "Student's room", ...middle(ROOMS[4]), span: 8, yaw: .5, pitch: .74 },
  tech: { hour: 14.3, name: "Tech's room", ...middle(ROOMS[3], RISE), span: 8.6, yaw: -.42, pitch: .72 },
  meeting: { hour: 15.2, name: 'Daily meeting', ...middle(MEETING), span: 9, yaw: .4, pitch: .74 },
  living: { hour: 18.7, name: 'Living room', x: -1.5, y: .5, z: (LIVING + 8.4) / 2, span: 16.5, yaw: .3, pitch: .66 },
  night: { hour: 23.7, name: 'Good night', x: 2, y: 0, z: -1, span: 25, yaw: .29, pitch: .7 },
};
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const mix = (a, b, u) => a + (b - a) * u;

// What the team is up to at this hour.
export function plan(h) {
  const meeting = h > 14.75 && h < 17, busy = h > 8 && h < 17 && !meeting;
  return { meeting, busy, now: meeting ? 'meeting' : busy ? 'work' : asleep(h) ? 'night' : 'evening' };
}
// A button with a name over everybody's head. Pressing one makes them stop and say what their job is.
export function nameTags(box, changed) {
  const tags = { picked: null, write(office) { for (const a of TEAM) { const t = a === tags.picked ? a.job : office.doing(a.id); if (a.line.textContent !== t) a.line.textContent = t; } } };
  for (const a of TEAM) {
    const tag = el('span', 'tag'); a.line = el('small', '');
    a.button = el('button', 'who'); a.button.type = 'button'; a.button.setAttribute('aria-pressed', false);
    tag.append(el('b', '', a.name), a.line); a.button.append(tag);
    a.button.onclick = () => { tags.picked = tags.picked === a ? null : a; for (const b of TEAM) b.button.setAttribute('aria-pressed', b === tags.picked); changed(); };
    box.append(a.button);
  }
  return tags;
}

export async function openOffice(stage, calm) {
  const $ = s => stage.querySelector(s), [time, place] = $('.hud').children;
  let phase = '', rush = 0, shown = '';
  const office = await createOffice({ canvas: $('canvas'), room: $('.room'), team: TEAM, calm }), tags = nameTags($('.people'), () => states());
  function states() {
    const { meeting, busy, now } = plan(office.hour());
    if (now !== phase) { if (phase) rush = 7; phase = now; } // fast forward while everyone walks to the next place
    office.set(Object.fromEntries(TEAM.map(a => [a.id, { busy, meeting, speaks: meeting, picked: a === tags.picked }])));
  }

  const stops = [...document.querySelectorAll('[data-room]')].map(e => ({ e, shot: { near: 1, span: 12, x: 0, y: 0, z: 0, ...SHOTS[e.dataset.room] } }));
  function walk() {
    for (const { e, shot } of stops) if (['house', 'night'].includes(e.dataset.room)) shot.near = +(innerWidth > 760); // a phone shows the whole house
    // Each room is held while its text is on screen; the camera travels in the empty stretch between two texts.
    const vh = innerHeight, mid = vh * .5; let i = 0, u = 0;
    stops.forEach(({ e }, k) => {
      if (!k) return; const top = e.getBoundingClientRect().top, t = Math.max(0, Math.min(1, (mid + vh * .32 - top) / (vh * .64)));
      if (t > 0) { i = k; u = t * t * (3 - 2 * t); }
    });
    if (calm) u = Math.round(u);
    const a = stops[Math.max(0, i - 1)].shot, b = stops[i].shot, to = {};
    for (const k of ['yaw', 'pitch', 'span', 'x', 'y', 'z', 'near']) to[k] = mix(a[k], b[k], u);
    if (!a.near) for (const k of ['x', 'y', 'z', 'span']) to[k] = b[k]; // from the whole house straight into the room
    if (!b.near) for (const k of ['x', 'y', 'z', 'span']) to[k] = a[k];
    to.near -= a.near && b.near ? .55 * Math.sin(Math.PI * u) : 0; // steps back on the way to see where it goes
    const h = mix(a.hour, b.hour, u), was = office.hour();
    stage.classList.toggle('far', to.near < .5); office.look(to);
    if (Math.abs(h - was) > .004) office.time(h, wishes(h) === wishes(was));
    const name = (u > .5 ? b : a).name; if (place.textContent !== name) place.textContent = name;
    states();
  }
  addEventListener('scroll', walk, { passive: true }); addEventListener('resize', walk);
  office.time(9, true); walk(); office.arrive();
  office.onFrame(dt => {
    rush = Math.max(0, rush - dt); office.pace(rush && !calm ? 5 : 1);
    const h = office.hour() - 3 * (1 - rise.value), now = // the clock runs up to the hour while the house is built
      `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h * 60 % 60)).padStart(2, '0')}`;
    if (shown !== now) time.textContent = shown = now;
    tags.write(office);
    stage.classList.add('ready');
  });
  return { office };
}
