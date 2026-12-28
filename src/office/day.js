// One day of 24 hours, by the clock of this computer: what people like to do when, and how the light is. No drawing here.
// [from this hour, what they pick from]; something listed twice is picked twice as often.
const DAY = [
  [0, ['sleep']],
  [7, ['coffee', 'breakfast', 'eat', 'cook', 'rest', 'own']],
  [9, ['garden', 'own', 'own', 'read', 'read', 'rest', 'rest', 'phone', 'lie', 'coffee', 'fridge']],
  [12, ['lunch', 'lunch', 'eat', 'cook', 'phone']],
  [13, ['noon', 'noon', 'nap', 'read', 'phone', 'tv']],
  [14.5, ['garden', 'garden', 'tv', 'own', 'own', 'read', 'read', 'rest', 'rest', 'phone', 'lie', 'coffee', 'fridge', 'piano']],
  [18, ['dinner', 'dinner', 'eat', 'cook', 'sofa', 'tv']],
  [19.5, ['sofa', 'sofa', 'tv', 'tv', 'piano', 'read', 'phone', 'own', 'lie']],
  [22, ['read', 'phone', 'tv']],
  [23, ['sleep']],
];
const at = (list, h) => list.findLast(x => x[0] <= h);
export const wishes = h => at(DAY, (h + 24) % 24)[1];
export const asleep = h => wishes(h)[0] === 'sleep';

// hour, sun or moon: strength, colour, x, height; sky light: strength, colour; dark = lamps on (0 to 1); the background behind the house; window glass
const SKY = [
  [0, .75, '#9db8ff', -9, 11.5, .62, '#6f86cf', 1, '#1d2b52', '#090f22', '#1b2c5c'],
  [5.8, .75, '#9db8ff', -9, 11.5, .62, '#6f86cf', 1, '#1d2b52', '#090f22', '#1b2c5c'],
  [6.5, .1, '#ffb78a', 9, 6, .95, '#b9a9dc', .8, '#5d5a8c', '#262a52', '#8d86b8'],
  [7.3, 1.7, '#ffb27a', 9, 6, 1.5, '#e4d3e6', .15, '#c08a86', '#4d4a74', '#f2c3a8'],
  [8.5, 2.3, '#ffdcae', 8, 9, 2.1, '#e6f1ff', 0, '#5a9aa8', '#25525f', '#c5ecff'],
  [12.5, 2.6, '#fff1da', -2, 14, 2.4, '#eef6ff', 0, '#5fa6b4', '#2a5f6d', '#c5ecff'],
  [16.5, 2.5, '#ffe3b4', -8, 9.5, 2.2, '#eef3ff', 0, '#4f8f9c', '#23505d', '#c5ecff'],
  [18.3, 2, '#ffa562', -9.5, 6.5, 1.6, '#f0cdbd', .25, '#c47c62', '#4a3050', '#ffc08a'],
  [19.2, .15, '#ff9a78', -9.5, 6.5, 1, '#a99bd6', .85, '#5e4a7c', '#20204a', '#6f5f9c'],
  [20, .75, '#9db8ff', -9, 11.5, .7, '#7f93d6', 1, '#24325e', '#0c1329', '#22346a'],
  [24, .75, '#9db8ff', -9, 11.5, .62, '#6f86cf', 1, '#1d2b52', '#090f22', '#1b2c5c'],
];
const mix = (a, b, u) => typeof a === 'number' ? a + (b - a) * u : '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
export function sky(h) {
  const i = Math.max(1, SKY.findIndex(k => k[0] > h)), a = SKY[i - 1], b = SKY[i], u = (h - a[0]) / (b[0] - a[0]);
  const [, sun, sunColor, x, y, air, airColor, dark, near, far, glass] = a.map((v, k) => mix(v, b[k], u));
  return { sun, sunColor, x, y, air, airColor, dark, near, far, glass };
}
// What the page plays back: desk work in office hours, all together at three. Every hour and a half somebody else is busy.
export function shift(i, h) {
  const meeting = h >= 15 && h < 15.5, open = h >= 9 && h < 18 && !(h >= 12 && h < 13.5);
  return { meeting, busy: open && !meeting && (i * 5 + Math.floor(h / 1.5) * 3) % 7 < 4 };
}
