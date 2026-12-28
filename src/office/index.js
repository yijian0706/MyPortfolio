// The office from my own computer, without the parts that talk to real agents: only the house, its people and the clock.
import { shift, wishes } from './day.js';
import { createOffice } from './office.js';

const TEAM = [ // the order gives everyone their room
  { id: 'site-builder', img: 'builder', name: 'Builder', job: 'Builds and redesigns websites, from a single section to the whole site.' },
  { id: 'site-qa', img: 'checker', name: 'Checker', job: 'Looks at every page in five screen sizes, finds dead links and layout faults, and reports back.' },
  { id: 'site-rebuilder', img: 'rebuilder', name: 'Rebuilder', job: 'Brings old websites back from the Wayback Machine, cleaned of suspicious code.' },
  { id: 'site-tech', img: 'tech', name: 'Tech', job: 'Handles domains, DNS, SSL and servers. Writes a plan first and waits for my yes.' },
  { id: 'site-study', img: 'student', name: 'Student', job: 'Studies the layouts of my sites and of others, and writes down what works for the builder.' },
  { id: 'style-study', img: 'stylist', name: 'Stylist', job: 'Studies colour, type and motion, and passes the best ideas to the builder.' },
  { id: 'chief', img: 'chief', name: 'Chief', job: 'Hands out the work, checks the result and remembers every project we have done.' },
];
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

export function openOffice(house, calm) {
  const $ = s => house.querySelector(s), card = $('.badge'), clock = $('input'), time = $('output');
  let picked = null;
  for (const a of TEAM) {
    const tag = el('span', 'tag'); a.line = el('small', '');
    a.button = el('button', 'who'); a.button.type = 'button';
    tag.append(el('b', '', a.name), a.line); a.button.append(tag);
    a.button.onclick = () => pick(picked === a ? null : a);
    $('.people').append(a.button);
  }
  const office = createOffice({ canvas: $('canvas'), room: $('.room'), team: TEAM, calm });
  function states() {
    const h = office.hour();
    office.set(Object.fromEntries(TEAM.map((a, i) => { const { busy, meeting } = shift(i, h); return [a.id, { busy, meeting, speaks: meeting, picked: a === picked }]; })));
  }
  function pick(a) {
    if (!a && card.contains(document.activeElement)) picked?.button.focus({ preventScroll: true });
    picked = a; card.hidden = !a; house.classList.toggle('picked', !!a); states();
    for (const b of TEAM) b.button.setAttribute('aria-pressed', b === a);
    if (!a) return;
    card.querySelector('img').src = `/img/team/${a.img}-wave.webp`;
    card.querySelector('h3').textContent = a.name; card.querySelector('.job').textContent = a.job;
  }
  // A whole day in under a minute, slower during the meeting, then back to the real time.
  let moved = false, left = 0;
  const play = $('.play');
  function run(hours) { left = hours; office.pace(hours ? 6 : 1); play.textContent = hours ? 'Pause' : 'Play the day'; }
  play.hidden = calm;
  play.onclick = () => { moved = true; run(left ? 0 : 24); };
  function advance(dt) {
    const was = office.hour(), go = Math.min(left, dt * (shift(0, was).meeting ? .07 : .55)), h = (was + go) % 24;
    if (left - go < .001) { run(0); moved = false; office.time(null); return; }
    left -= go; clock.value = h; office.time(h, wishes(h) === wishes(was));
  }
  clock.oninput = () => { moved = true; run(0); office.time(+clock.value); states(); };
  card.querySelector('button').onclick = () => pick(null);
  house.addEventListener('keydown', e => { if (e.key === 'Escape' && picked) pick(null); });
  office.onFrame(dt => {
    if (left) advance(dt);
    const h = office.hour(), now = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h * 60 % 60)).padStart(2, '0')}`;
    if (time.textContent !== now) { time.textContent = now; clock.setAttribute('aria-valuetext', now); if (!moved) clock.value = h; states(); }
    for (const a of TEAM) { const t = office.doing(a.id); if (a.line.textContent !== t) a.line.textContent = t; }
    if (picked) { const p = card.querySelector('.doing'); if (p.textContent !== picked.line.textContent) p.textContent = picked.line.textContent; }
    house.classList.add('ready');
  });
  states();
  return { pick: img => pick(TEAM.find(a => a.img === img)), office };
}
