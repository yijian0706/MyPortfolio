import * as THREE from 'three';

// A photo studio for reflections: a plain room with soft boxes [w, h, x, y, z, power].
function studio(renderer, room, boxes) {
  const s = new THREE.Scene(); s.background = new THREE.Color(room);
  for (const [w, h, x, y, z, p] of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(p, p, p), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const gen = new THREE.PMREMGenerator(renderer), map = gen.fromScene(s, .015).texture; gen.dispose(); return map;
}

// A closed band of glass with half a twist: radius R, half width w, half thickness h.
function band(R, w, h, seg = 420, ring = 64) {
  const pos = [], idx = [], round = v => Math.sign(v) * Math.abs(v) ** .55;
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, tw = a / 2 + .5;
    for (let j = 0; j < ring; j++) {
      const b = j / ring * Math.PI * 2, x = round(Math.cos(b)) * w, y = round(Math.sin(b)) * h, u = x * Math.cos(tw) - y * Math.sin(tw);
      pos.push(Math.cos(a) * (R + u), Math.sin(a) * (R + u), x * Math.sin(tw) + y * Math.cos(tw));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring, c = a + ring, d = b + ring; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // The last ring meets the first one upside down; share normals so no seam shows.
  const n = g.attributes.normal, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let j = 0; j < ring; j++) { const e = seg * ring + j, s = (j + ring / 2) % ring; p.fromBufferAttribute(n, s).add(q.fromBufferAttribute(n, e)).normalize(); n.setXYZ(s, p.x, p.y, p.z); n.setXYZ(e, p.x, p.y, p.z); }
  return g;
}

export async function glass(box, calm) {
  const canvas = box.querySelector('canvas'), text = box.dataset.words ?? box.querySelector('.giant').textContent, css = getComputedStyle(box), paper = css.backgroundColor, ink = css.color, dark = box.classList.contains('dark');
  await document.fonts.load('750 100px "Mona Sans Variable"');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60); cam.position.z = 10;
  scene.background = new THREE.Color(paper);
  scene.environment = dark
    ? studio(r, 0x15171b, [[10, 2, 0, 8, 2, 4], [1.4, 9, -8, 0, 3, 3.5], [1.2, 9, 8, 1, 2, 3], [2, 8, -5, 0, -7, 1.2], [2, 8, 6, 0, -7, 1]])
    : studio(r, 0xb9bcc2, [[10, 2, 0, 8, 2, 5], [1.4, 9, -8, 0, 3, 5], [1.2, 9, 8, 1, 2, 4], [12, 5, 0, -8, 0, .05], [2, 8, -5, 0, -7, .04], [2, 8, 6, 0, -7, .04]]);
  const ring = new THREE.Mesh(band(1.12, .4, .15), new THREE.MeshPhysicalMaterial({ roughness: .02, transmission: 1, thickness: 1.1, ior: 1.42, dispersion: 6, clearcoat: 1, envMapIntensity: .9, attenuationColor: 0xcfd9e6, attenuationDistance: 5 }));
  scene.add(ring);

  // The words sit on a plane behind the glass, so the glass can bend them.
  const words = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()); words.position.z = -1.4; scene.add(words);
  let narrow, ratio, mid;
  function draw() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), lines = narrow ? text.split(' ') : [text], font = s => { g.font = `750 ${s}px "Mona Sans Variable"`; g.fontStretch = 'expanded'; g.letterSpacing = `${-s * .036}px`; };
    c.width = Math.min(4096, r.capabilities.maxTextureSize); font(1000);
    const s = Math.min(c.width * (narrow ? .94 : .87) / Math.max(...lines.map(l => g.measureText(l).width)) * 1000, c.width * (narrow ? .42 : .3));
    c.height = Math.round(s * (lines.length * .9 + .4)); ratio = c.height / c.width;
    g.fillStyle = paper; g.fillRect(0, 0, c.width, c.height); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; font(s);
    lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * s * .88));
    words.material.map?.dispose(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; words.material.map = t; words.material.needsUpdate = true;
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (narrow !== (narrow = cam.aspect < .9)) draw();
    const wide = 2 * Math.tan(Math.PI / 15) * 11.4 * cam.aspect * .98;
    mid = narrow ? .5 : .15; words.scale.set(wide, wide * ratio, 1); words.position.y = mid;
  }
  let x = 0, y = 0, mx = 0, my = 0;
  const t0 = performance.now();
  function frame(now) {
    const t = calm ? 0 : (now - t0) / 1000, open = calm ? 1 : 1 - (1 - Math.min(1, t / 2)) ** 4;
    x += (mx - x) * .05; y += (my - y) * .05;
    ring.scale.setScalar((narrow ? Math.min(.55, cam.aspect * .85) : .84) * (.6 + .4 * open));
    ring.position.set(x * .8, mid - y * .4, 0);
    ring.rotation.set(-.55 + y * .5, .72 - Math.sin(t * .3) * .3 + x * .8, .3 + Math.sin(t * .19) * .5);
    r.render(scene, cam);
  }
  size(); frame(t0); box.classList.add('ready');
  addEventListener('resize', () => { size(); if (calm) frame(0); });
  if (calm) return;
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });
  new IntersectionObserver(([e]) => r.setAnimationLoop(e.isIntersecting ? frame : null)).observe(canvas);
}
