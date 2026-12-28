import test from 'node:test';
import assert from 'node:assert/strict';
import { asleep, shift, sky } from './day.js';
import { PRIVATE, SPOTS, route, walkable } from './plan.js';

test('the day: light at every minute, work in office hours, one meeting, sleep at night', () => {
  for (let m = 0; m < 1440; m++) {
    const h = m / 60, all = [0, 1, 2, 3, 4, 5, 6].map(i => shift(i, h)), busy = all.filter(s => s.busy).length;
    assert.ok(Object.values(sky(h)).every(v => typeof v === 'string' ? /^#[0-9a-f]{6}$/.test(v) : Number.isFinite(v)));
    assert.equal(all.some(s => s.meeting), h >= 15 && h < 15.5);
    if (asleep(h) || h >= 18 || h < 9) assert.equal(busy, 0); else if (h < 12) assert.equal(busy, 4);
  }
});
test('everyone can reach their own desk and bed, the meeting and the kitchen', () => {
  PRIVATE.forEach((r, i) => { for (const s of [r.bed, SPOTS[`meet${i}`], SPOTS.fridge]) { const to = s.from || s.at; assert.ok(walkable(to)); assert.ok(route(r.desk.from, to)); } });
});
