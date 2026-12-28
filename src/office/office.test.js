import test from 'node:test';
import assert from 'node:assert/strict';
import { asleep, sky } from './day.js';
import { PRIVATE, SPOTS, route, walkable } from './plan.js';

test('the day: light at every minute, sleep at night', () => {
  for (let m = 0; m < 1440; m++) {
    const h = m / 60;
    assert.ok(Object.values(sky(h)).every(v => typeof v === 'string' ? /^#[0-9a-f]{6}$/.test(v) : Number.isFinite(v)));
  }
  assert.ok(asleep(23.4) && !asleep(18.6));
});
test('everyone can reach their own desk and bed, the meeting and the kitchen', () => {
  PRIVATE.forEach((r, i) => { for (const s of [r.bed, SPOTS[`meet${i}`], SPOTS.fridge]) { const to = s.from || s.at; assert.ok(walkable(to)); assert.ok(route(r.desk.from, to)); } });
});
