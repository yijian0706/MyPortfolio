// The AI office page: the house with a clock to turn, and one job played from start to finish.
import { sky, wishes } from './day.js';
import { SHOTS, TEAM, nameTags, plan } from './index.js';
import { createOffice } from './office.js';

const JOB = [ // who is at it, what the page says, how many seconds it stays
  { who: 'chief', shot: 'chief', text: 'I ask for a website. The chief reads it and decides who does what.', time: 7 },
  { who: 'site-builder', shot: 'builder', text: 'The builder gets my notes and builds the pages.', time: 8 },
  { who: 'site-qa', shot: 'checker', text: 'The checker opens every page in five screen sizes and lists what is wrong.', time: 8 },
  { who: 'site-builder', shot: 'builder', text: 'The builder fixes the list. They go back and forth twice at most.', time: 7 },
  { who: 'site-builder', shot: 'builder', text: 'Now it stands up and waits. Nothing goes live until I say yes.', waits: true },
];

const WHOLE = { near: 0, yaw: .42, pitch: .66 };

export async function openVisit(stage, calm) {
  const $ = s => stage.querySelector(s), clock = $('input'), now = $('output'), say = $('.story'), go = $('.go'), marks = [...stage.querySelectorAll('.marks button')];
  const intro = say.textContent, ask = go.textContent;
  const office = await createOffice({ canvas: $('canvas'), room: $('.room'), team: TEAM, calm }), tags = nameTags($('.people'), () => states());
  let step = -1, left = 0, rush = 0, phase = '';

  function states() {
    const { busy, meeting, now } = plan(office.hour()), job = JOB[step];
    if (now !== phase) { if (phase) rush = 7; phase = now; }
    office.set(Object.fromEntries(TEAM.map(a => { const on = job?.who === a.id; return [a.id, { busy: job ? on && !job.waits : busy, waiting: !!(on && job.waits), meeting: !job && meeting, speaks: !job && meeting, picked: a === tags.picked }]; })));
  }
  function time(h) {
    const was = office.hour(); office.time(h, wishes(h) === wishes(was));
    const text = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h * 60 % 60)).padStart(2, '0')}`;
    clock.value = h; clock.setAttribute('aria-valuetext', text); now.textContent = text;
    marks.forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.h - h) < .01));
    stage.classList.toggle('dark', sky(h).dark > .3); states();
  }
  function show(i) {
    step = i; const job = JOB[i]; left = job?.time || 0; rush = job ? 5 : rush;
    say.textContent = job ? job.text : intro; go.textContent = job ? job.waits ? 'Yes, put it live' : 'Stop' : ask;
    stage.classList.toggle('close', !!job); office.look(job ? { ...SHOTS[job.shot], near: 1 } : WHOLE); states();
  }
  clock.oninput = () => { time(+clock.value); };
  for (const b of marks) b.onclick = () => { time(+b.dataset.h); };
  go.onclick = () => {
    if (step < 0) { time(10); return show(0); }
    const done = JOB[step].waits; show(-1); if (done) say.textContent = 'Done, and everyone goes back to their day.';
  };

  time(10); office.look(WHOLE); office.arrive();
  let before = performance.now();
  office.onFrame(dt => {
    const now = performance.now(), real = Math.min(1, (now - before) / 1000); before = now; // dt is cut short when frames are far apart
    rush = Math.max(0, rush - dt); office.pace(rush && !calm ? 5 : 1);
    if (left && !(left = Math.max(0, left - real))) show(step + 1);
    tags.write(office); stage.classList.add('ready');
  });
}
