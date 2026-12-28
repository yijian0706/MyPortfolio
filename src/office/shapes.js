// Small helpers: build many simple solids and merge them into one mesh, so the graphics card draws it in one go.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
// What a colour is made of: 1 wood, 2 marble, 3 metal, 4 fabric, 5 lacquer. Anything not listed is plain paint. The grain and veins are computed, no pictures to load.
export const FEEL = new Map();
// Soft dark edges where furniture and walls meet the floor: a map of the house from above, drawn once.
export const shade = { map: { value: null }, size: { value: new THREE.Vector2(1, 1) }, up: { value: new THREE.Vector2(-99, 0) } }; // up: behind this z the floor is this much higher
export function coat(material) {
  material.onBeforeCompile = s => {
    s.uniforms.shadeMap = shade.map; s.uniforms.shadeSize = shade.size; s.uniforms.shadeUp = shade.up;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float feel; varying float vFeel; varying vec3 vAt, vHouse;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFeel = feel; vAt = position; vHouse = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vFeel; varying vec3 vAt, vHouse; uniform sampler2D shadeMap; uniform vec2 shadeSize, shadeUp;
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
      float corner = 1. - texture2D(shadeMap, vec2(vHouse.x, -vHouse.z) / shadeSize + .5).r; diffuseColor.rgb *= 1. - corner * exp(-max(vHouse.y - (vHouse.z < shadeUp.x && vHouse.y > shadeUp.y - .2 ? shadeUp.y : 0.), 0.) * 5.) * vec3(.6, .66, .68);`)
      // a lamp lights only its own room: skip the ones that do not reach this dot
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/(getPointLightInfo\([^;]*;[^]*?)(RE_Direct\()/, '$1if (directLight.visible) $2'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = kind == 1 ? .5 : kind == 2 ? .24 : kind == 3 ? .34 : kind == 4 ? .95 : kind == 5 ? .16 : .72;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kind == 3 ? .5 : 0.;');
  };
  return material;
}
export const paint = coat(new THREE.MeshStandardMaterial({ vertexColors: true }));
function put(g, color, [x, y, z], [rx = 0, ry = 0, rz = 0] = [], s = [1, 1, 1]) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('feel', new THREE.BufferAttribute(new Float32Array(n).fill(FEEL.get(color) || 0), 1));
  return g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(...s)));
}
// Positions are the middle of the solid.
export const box = (w, h, d, color, pos, rot, r = .03) => put(r ? new RoundedBoxGeometry(w, h, d, r < .045 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), color, pos, rot);
export const tube = (r1, r2, h, color, pos, rot, n = r1 < .06 ? 8 : 26, scale) => put(new THREE.CylinderGeometry(r1, r2, h, n), color, pos, rot, scale);
export const ball = (r, color, pos, scale, rot, cut, n = r < .1 ? 10 : 24) => put(new THREE.SphereGeometry(r, n, n * .625 | 0, 0, Math.PI * 2, 0, cut || Math.PI), color, pos, rot, scale);
export const pill = (r, h, color, pos, rot, scale) => put(new THREE.CapsuleGeometry(r, h, r < .03 ? 3 : 6, r < .03 ? 8 : 18), color, pos, rot, scale);
export const ring = (r, t, color, pos, rot, arc, scale) => put(new THREE.TorusGeometry(r, t, t < .01 ? 5 : 8, r < .07 ? 18 : 32, arc || Math.PI * 2), color, pos, rot, scale);
export function solid(list, material = paint) {
  const m = new THREE.Mesh(mergeGeometries(list.flat(9)), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const glow = (list, color) => { const m = solid(list, new THREE.MeshBasicMaterial({ color })); m.castShadow = m.receiveShadow = false; return m; };
