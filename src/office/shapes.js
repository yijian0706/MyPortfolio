// Small helpers: build many simple solids and merge them into one mesh, so the graphics card draws it in one go.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
// What a colour is made of: 1 wood, 2 marble, 3 metal, 4 fabric, 5 lacquer. Anything not listed is plain paint. The grain and veins are computed, no pictures to load.
export const FEEL = new Map();
// Soft dark edges where furniture and walls meet the floor: a map of the house from above, drawn once.
export const shade = { map: { value: null }, size: { value: new THREE.Vector2(1, 1) }, up: { value: new THREE.Vector2(-99, 0) } }; // up: behind this z the floor is this much higher
// The house is built piece by piece when the page opens: rise goes from 0 to 1. grow = the foot of each piece in steps of 2 mm, and its kind: 0 small, 1 wall, 2 ground. Everything grows up from its foot, downstairs first, then upstairs.
export const rise = { value: 1 };
function build(s) {
  s.uniforms.rise = rise; s.uniforms.shadeUp = shade.up;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 grow; uniform float rise; uniform vec2 shadeUp;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      if (rise < 1.) {
        vec3 foot = grow.xyz * .002, at = (modelMatrix * vec4(foot, 1.)).xyz; bool small = grow.w < .5;
        float up = at.y > shadeUp.y - .5 && at.z < shadeUp.x + .3 ? 1. : 0., high = clamp(at.y - up * shadeUp.y, 0., 2.5), from = up * .4 + (grow.w > 1.5 ? 0. : high * .09 + (small ? .1 : .03));
        float k = clamp((rise - from) / .22, 0., 1.); k = 1. - pow(1. - k, 3.);
        transformed = foot + (transformed - foot) * (small ? vec3(k) : vec3(step(.001, k), k, step(.001, k)));
      }`);
}
export function coat(material) {
  material.onBeforeCompile = s => {
    build(s); s.uniforms.shadeMap = shade.map; s.uniforms.shadeSize = shade.size;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float feel; varying float vFeel; varying vec3 vAt, vHouse;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFeel = feel; vAt = position; vHouse = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vFeel; varying vec3 vAt, vHouse; uniform sampler2D shadeMap; uniform vec2 shadeSize, shadeUp; uniform float rise;
      float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
      float fine(vec2 p) { return smoothstep(1.1, .35, max(fwidth(p.x), fwidth(p.y))); } // fades a pattern out before it is too small to draw`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      int kind = int(vFeel + .5); float seed = dot(vColor.rgb, vec3(91., 37., 53.)); vec3 a = vAt;
      if (kind == 1) { vec2 g = vec2(a.x * 1.1 + seed * 7., (a.z + a.y * 1.3) * 11. + seed * 13.); g.y += noise(g * vec2(1.6, .25)) * 2.4;
        float grain = noise(g) - .5, thin = (noise(g * vec2(1.5, 5.)) - .5) * fine(g * vec2(1.5, 5.)); diffuseColor.rgb *= 1. + grain * .3 + thin * .22; }
      else if (kind == 2) { vec2 g = a.xz * .85 + a.y + seed * 3.; float w = noise(g * 1.4) + .5 * noise(g * 3.1) + .25 * noise(g * 6.7);
        float vein = 1. - smoothstep(0., .055, abs(w - .86)), faint = 1. - smoothstep(0., .12, abs(w - 1.12)); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .72, .72), vein * .38 + faint * .14) * (.97 + .05 * w); }
      else if (kind == 4) { vec2 g = vec2(a.x + a.y * .5, a.z + a.y) * 46.; diffuseColor.rgb *= 1. + (noise(g) - .5) * .1 * fine(g) + (noise(g * .09) - .5) * .05; }
      float corner = 1. - texture2D(shadeMap, vec2(vHouse.x, -vHouse.z) / shadeSize + .5).r; corner *= smoothstep(.5, 1., rise); diffuseColor.rgb *= 1. - corner * exp(-max(vHouse.y - (vHouse.z < shadeUp.x && vHouse.y > shadeUp.y - .2 ? shadeUp.y : 0.), 0.) * 5.) * vec3(.6, .66, .68);`)
      // a lamp lights only its own room: skip the ones that do not reach this dot
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/(getPointLightInfo\([^;]*;[^]*?)(RE_Direct\()/, '$1if (directLight.visible) $2'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = kind == 1 ? .5 : kind == 2 ? .24 : kind == 3 ? .34 : kind == 4 ? .95 : kind == 5 ? .16 : .72;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kind == 3 ? .5 : 0.;');
  };
  return material;
}
export const paint = coat(new THREE.MeshStandardMaterial({ vertexColors: true }));
function put(g, color, [x, y, z], [rx = 0, ry = 0, rz = 0] = [], s = [1, 1, 1]) {
  // One plain loop over the numbers: three's own helpers take four times as long, and the page waits for this.
  const c = new THREE.Color(color), from = g.attributes.position.array, face = g.attributes.normal.array, index = g.index?.array, n = index ? index.length : from.length / 3;
  const m = M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(...s)).elements, [sx, sy, sz] = s.map(k => 1 / (k * k)), at = new Float32Array(n * 3), normal = new Float32Array(n * 3), tint = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * 3, k = (index ? index[i] : i) * 3, a = from[k], b = from[k + 1], d = from[k + 2], e = face[k] * sx, f = face[k + 1] * sy, h = face[k + 2] * sz;
    at[o] = m[0] * a + m[4] * b + m[8] * d + m[12]; at[o + 1] = m[1] * a + m[5] * b + m[9] * d + m[13]; at[o + 2] = m[2] * a + m[6] * b + m[10] * d + m[14];
    const u = m[0] * e + m[4] * f + m[8] * h, v = m[1] * e + m[5] * f + m[9] * h, t = m[2] * e + m[6] * f + m[10] * h, l = Math.sqrt(u * u + v * v + t * t) || 1;
    normal[o] = u / l; normal[o + 1] = v / l; normal[o + 2] = t / l; tint[o] = c.r; tint[o + 1] = c.g; tint[o + 2] = c.b;
  }
  const out = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', at, 3], ['normal', normal, 3], ['color', tint, 3], ['feel', new Float32Array(n).fill(FEEL.get(color) || 0), 1]]) out.setAttribute(name, new THREE.BufferAttribute(list, size));
  return out;
}
const made = new Map(), once = (make, ...size) => { const k = size.join(), all = made.get(make) || made.set(make, new Map()).get(make); if (!all.has(k)) all.set(k, new make(...size)); return all.get(k); }; // the same shape is worked out once
// Positions are the middle of the solid.
export const box = (w, h, d, color, pos, rot, r = .03) => put(r ? once(RoundedBoxGeometry, w, h, d, r < .045 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : once(THREE.BoxGeometry, w, h, d), color, pos, rot);
export const tube = (r1, r2, h, color, pos, rot, n = r1 < .06 ? 8 : 26, scale) => put(once(THREE.CylinderGeometry, r1, r2, h, n), color, pos, rot, scale);
export const ball = (r, color, pos, scale, rot, cut, n = r < .1 ? 10 : 24) => put(once(THREE.SphereGeometry, r, n, n * .625 | 0, 0, Math.PI * 2, 0, cut || Math.PI), color, pos, rot, scale);
export const pill = (r, h, color, pos, rot, scale) => put(once(THREE.CapsuleGeometry, r, h, r < .03 ? 3 : 6, r < .03 ? 8 : 18), color, pos, rot, scale);
export const ring = (r, t, color, pos, rot, arc, scale) => put(once(THREE.TorusGeometry, r, t, t < .01 ? 5 : 8, r < .07 ? 18 : 32, arc || Math.PI * 2), color, pos, rot, scale);
// Working out the house takes most of a second. Between two pieces of work the page gets a moment to move and react.
let since = 0;
export async function breathe() { if (performance.now() - since > 12) { await new Promise(done => setTimeout(done)); since = performance.now(); } }
export function solid(list, material = paint) {
  const parts = list.flat(9), g = mergeGeometries(parts), grow = new Int16Array(g.attributes.position.count * 4); let i = 0;
  for (const p of parts) {
    const a = p.attributes.position.array; let x0 = 1e9, x1 = -1e9, y0 = 1e9, z0 = 1e9, z1 = -1e9;
    for (let k = 0; k < a.length; k += 3) { const x = a[k], y = a[k + 1], z = a[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const wide = Math.max(x1 - x0, z1 - z0), x = (x0 + x1) * 250, y = y0 * 500, z = (z0 + z1) * 250, kind = wide > 12 ? 2 : wide > 2.2 ? 1 : 0;
    for (let k = 0; k < a.length; k += 3) { grow[i++] = x; grow[i++] = y; grow[i++] = z; grow[i++] = kind; }
  }
  g.setAttribute('grow', new THREE.BufferAttribute(grow, 4));
  const m = new THREE.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const glow = (list, color) => { const m = solid(list, new THREE.MeshBasicMaterial({ color })); m.material.onBeforeCompile = build; m.castShadow = m.receiveShadow = false; return m; };
