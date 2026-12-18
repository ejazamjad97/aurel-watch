import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.9;

const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 9);

const key = new THREE.DirectionalLight(0xfff1d6, 2.2); key.position.set(4, 6, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xffc98a, 1.4); rim.position.set(-6, 2, -4); scene.add(rim);
scene.add(new THREE.AmbientLight(0x3a2c1c, 0.6));

/* ---------- materials ---------- */
const gold = new THREE.MeshPhysicalMaterial({ color: 0xe7c48a, metalness: 1, roughness: 0.22, clearcoat: 0.4, clearcoatRoughness: 0.1 });
const goldBrushed = new THREE.MeshPhysicalMaterial({ color: 0xd9b479, metalness: 1, roughness: 0.38 });
const goldPolished = new THREE.MeshPhysicalMaterial({ color: 0xf0d39b, metalness: 1, roughness: 0.08 });
const leather = new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: 0.72, metalness: 0.0 });
const stitch = new THREE.MeshStandardMaterial({ color: 0xcdb48a, roughness: 0.6 });
const crystalMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.14, depthWrite: false,
  clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2, side: THREE.DoubleSide
});

/* ---------- dial texture ---------- */
const DIALS = {
  midnight: { a: '#2b4374', b: '#0c1426', ink: '#e9d7ae', track: 'rgba(233,215,174,.55)' },
  emerald:  { a: '#21775a', b: '#082519', ink: '#efd9a8', track: 'rgba(239,217,168,.55)' },
  ivory:    { a: '#fbf4e4', b: '#d9ccb0', ink: '#1f160a', track: 'rgba(40,30,15,.7)' },
  onyx:     { a: '#3a3a3a', b: '#070707', ink: '#e3cfa0', track: 'rgba(227,207,160,.5)' },
};
const dialCanvas = document.createElement('canvas');
dialCanvas.width = dialCanvas.height = 1024;
const dialTex = new THREE.CanvasTexture(dialCanvas);
dialTex.colorSpace = THREE.SRGBColorSpace;
dialTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

function drawDial(name) {
  const d = DIALS[name], g = dialCanvas.getContext('2d'), c = 512;
  g.clearRect(0, 0, 1024, 1024);
  const rad = g.createRadialGradient(c * 0.85, c * 0.75, 30, c, c, 512);
  rad.addColorStop(0, d.a); rad.addColorStop(1, d.b);
  g.fillStyle = rad; g.beginPath(); g.arc(c, c, 512, 0, Math.PI * 2); g.fill();
  // sunburst brushing
  g.save(); g.translate(c, c);
  for (let i = 0; i < 720; i++) {
    g.rotate(Math.PI * 2 / 720);
    g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 512); g.stroke();
  }
  g.restore();
  // minute track
  g.save(); g.translate(c, c);
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2;
    g.save(); g.rotate(a);
    g.strokeStyle = d.track; g.lineWidth = i % 5 ? 3 : 6;
    g.beginPath(); g.moveTo(0, -488); g.lineTo(0, i % 5 ? -470 : -462); g.stroke();
    g.restore();
  }
  g.strokeStyle = d.track; g.lineWidth = 1.5;
  g.beginPath(); g.arc(0, 0, 450, 0, Math.PI * 2); g.stroke();
  g.restore();
  // text
  g.fillStyle = d.ink; g.textAlign = 'center';
  g.font = '500 58px "Cormorant Garamond", Georgia, serif';
  g.fillText('A U R E L', c, 330);
  g.font = '400 20px Inter, Arial, sans-serif';
  g.fillText('M A I S O N   ·   G E N È V E', c, 368);
  g.font = 'italic 400 30px "Cormorant Garamond", Georgia, serif';
  g.fillText('Automatique', c, 710);
  g.font = '400 17px Inter, Arial, sans-serif';
  g.fillText('7 2  H E U R E S', c, 742);
  dialTex.needsUpdate = true;
}
drawDial('midnight');

/* ---------- caseback texture ---------- */
function casebackTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const g = cv.getContext('2d'), c = 256;
  const rg = g.createRadialGradient(c, c, 10, c, c, 256);
  rg.addColorStop(0, '#f1d6a2'); rg.addColorStop(1, '#b88f52');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  g.save(); g.translate(c, c);
  for (let i = 0; i < 360; i++) { g.rotate(Math.PI / 180); g.strokeStyle = i % 2 ? '#ffffff14' : '#00000012'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 256); g.stroke(); }
  g.restore();
  g.strokeStyle = '#6d5126'; g.lineWidth = 2;
  [230, 200, 120].forEach(r => { g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); });
  g.fillStyle = '#5a4320'; g.textAlign = 'center';
  g.font = '600 26px Georgia, serif'; g.fillText('AUREL', c, c - 40);
  g.font = '16px Arial'; g.fillText('CALIBRE AU-01 · AUTOMATIC', c, c + 6);
  g.fillText('100 M · SAPPHIRE', c, c + 32);
  g.font = 'italic 18px Georgia, serif'; g.fillText('No. 018 / 250', c, c + 70);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- watch model (built face-up: dial normal +Y, 12 o'clock toward -Z) ---------- */
const watch = new THREE.Group();          // moved/rotated by scroll
const face = new THREE.Group();           // turns face-up model toward camera
face.rotation.x = Math.PI / 2;
watch.add(face);
scene.add(watch);

const parts = {};                          // explode-able layers
function layer(name) { const g = new THREE.Group(); face.add(g); parts[name] = g; g.userData.base = 0; return g; }

// case (lathe)
const caseProfile = [
  [0.00, -0.17], [0.80, -0.17], [0.93, -0.15], [1.01, -0.09], [1.05, 0.00],
  [1.04, 0.07], [1.00, 0.11], [0.97, 0.12], [0.88, 0.12], [0.88, 0.09], [0.0, 0.09]
].map(([x, y]) => new THREE.Vector2(x, y));
const caseL = layer('case');
caseL.add(new THREE.Mesh(new THREE.LatheGeometry(caseProfile, 128), goldBrushed));
// caseback
const back = new THREE.Mesh(new THREE.CircleGeometry(0.8, 96), new THREE.MeshPhysicalMaterial({ map: casebackTexture(), metalness: 1, roughness: 0.3 }));
back.rotation.x = Math.PI / 2; back.position.y = -0.171; caseL.add(back);
// lugs
const lugGeo = new THREE.BoxGeometry(0.17, 0.13, 0.48);
lugGeo.translate(0, 0, 0.24);
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
  const l = new THREE.Mesh(lugGeo, gold);
  l.position.set(sx * 0.56, -0.01, sz * 0.82);
  l.rotation.y = sz > 0 ? 0 : Math.PI;
  l.rotation.x = 0.22;
  if (sz < 0) l.rotation.x = 0.22;
  caseL.add(l);
});
// crown at 3 o'clock (+X)
const crown = new THREE.Group();
const crownBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 48), goldPolished);
crownBody.rotation.z = Math.PI / 2; crown.add(crownBody);
for (let i = 0; i < 24; i++) {
  const k = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.018), gold);
  const a = i / 24 * Math.PI * 2; k.position.set(0, Math.cos(a) * 0.112, Math.sin(a) * 0.112); crown.add(k);
}
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 24), gold);
stem.rotation.z = Math.PI / 2; stem.position.x = -0.1; crown.add(stem);
crown.position.set(1.15, -0.02, 0); caseL.add(crown);

// strap (custom ribbon along a curve, constant side vector = X)
function strapGeometry(points, width, thick) {
  const curve = new THREE.CatmullRomCurve3(points);
  const N = 60, pos = [], idx = [];
  const side = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPoint(t), tan = curve.getTangent(t);
    const n = new THREE.Vector3().crossVectors(tan, side).normalize();
    const w = width * (1 - 0.18 * t);
    const corners = [[-w / 2, thick / 2], [w / 2, thick / 2], [w / 2, -thick / 2], [-w / 2, -thick / 2]];
    corners.forEach(([sx, sn]) => { const v = p.clone().addScaledVector(side, sx).addScaledVector(n, sn); pos.push(v.x, v.y, v.z); });
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { geo: g, curve };
}
const strapL = layer('strap');
[1, -1].forEach(dir => {
  const pts = [[0, -0.05, 1.18], [0, -0.12, 1.55], [0, -0.42, 2.05], [0, -0.95, 2.4], [0, -1.65, 2.55], [0, -2.4, 2.5]]
    .map(([x, y, z]) => new THREE.Vector3(x, y, z * dir));
  const { geo, curve } = strapGeometry(pts, 0.9, 0.075);
  strapL.add(new THREE.Mesh(geo, leather));
  // stitching dashes along both edges
  for (let i = 1; i < 34; i++) {
    const t = i / 34; const p = curve.getPoint(t); const tan = curve.getTangent(t);
    const w = 0.9 * (1 - 0.18 * t);
    [-1, 1].forEach(s => {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.045), stitch);
      const n = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(1, 0, 0)).normalize();
      st.position.copy(p).add(new THREE.Vector3(s * (w / 2 - 0.06), 0, 0)).addScaledVector(n, 0.04);
      st.lookAt(st.position.clone().add(tan)); strapL.add(st);
    });
  }
});
// spring bars
[1, -1].forEach(dir => {
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.02, 16), gold);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, -0.04, 1.2 * dir); strapL.add(bar);
});

// dial
const dialL = layer('dial');
const dial = new THREE.Mesh(new THREE.CircleGeometry(0.88, 128), new THREE.MeshPhysicalMaterial({ map: dialTex, roughness: 0.42, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.2 }));
dial.rotation.x = -Math.PI / 2; dial.position.y = 0.092; dialL.add(dial);

// applied indices
const indexL = layer('indices');
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const double = i === 0;
  const mk = (off) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(i % 3 === 0 ? 0.05 : 0.04, 0.03, i % 3 === 0 ? 0.17 : 0.12), goldPolished);
    const r = i % 3 === 0 ? 0.69 : 0.72;
    m.position.set(Math.sin(a) * r + Math.cos(a) * off, 0.11, -Math.cos(a) * r + Math.sin(a) * off);
    m.rotation.y = -a; indexL.add(m);
  };
  if (double) { mk(-0.035); mk(0.035); } else mk(0);
}

// hands
const handsL = layer('hands');
function handGeo(len, base, tip, depth, tail = 0) {
  const s = new THREE.Shape();
  s.moveTo(-base / 2, -tail); s.lineTo(base / 2, -tail); s.lineTo(tip / 2, len * 0.82); s.lineTo(0, len); s.lineTo(-tip / 2, len * 0.82); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); return g;
}
const hourHand = new THREE.Mesh(handGeo(0.48, 0.07, 0.05, 0.012, 0.08), goldPolished); hourHand.position.y = 0.13;
const minuteHand = new THREE.Mesh(handGeo(0.7, 0.055, 0.035, 0.012, 0.1), goldPolished); minuteHand.position.y = 0.145;
const secondGroup = new THREE.Group(); secondGroup.position.y = 0.16;
const secMat = new THREE.MeshPhysicalMaterial({ color: 0xc23b2a, metalness: 0.5, roughness: 0.3 });
const sec = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.98), secMat); sec.position.z = -0.32; secondGroup.add(sec);
const secCw = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 24), secMat); secCw.position.z = 0.14; secondGroup.add(secCw);
const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 24), goldPolished); pin.position.y = 0.15;
handsL.add(hourHand, minuteHand, secondGroup, pin);

// bezel (polished)
const bezelL = layer('bezel');
const bezelProfile = [[0.86, 0.12], [0.98, 0.12], [1.0, 0.15], [0.97, 0.2], [0.9, 0.215], [0.86, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
bezelL.add(new THREE.Mesh(new THREE.LatheGeometry(bezelProfile, 128), goldPolished));

// crystal (domed sapphire)
const crystalL = layer('crystal');
const dome = new THREE.SphereGeometry(2.6, 96, 16, 0, Math.PI * 2, 0, Math.asin(0.88 / 2.6));
dome.translate(0, -2.6 + 0.24 + 0.0, 0);
const crystal = new THREE.Mesh(dome, crystalMat); crystal.position.y = -Math.cos(Math.asin(0.88 / 2.6)) * 0 ; crystalL.add(crystal);

const explodeOffsets = { strap: -0.5, case: -0.2, dial: 0.2, indices: 0.6, hands: 1.0, bezel: 1.45, crystal: 1.95 };

/* ---------- gold dust particles ---------- */
const N = 420, pp = new Float32Array(N * 3), seeds = new Float32Array(N);
for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - .5) * 16; pp[i * 3 + 1] = (Math.random() - .5) * 10; pp[i * 3 + 2] = (Math.random() - .5) * 8 - 2; seeds[i] = Math.random() * 100; }
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,225,160,1)'); r.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.07, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
scene.add(dust);

/* ---------- scroll choreography ---------- */
// keyframe per section: x, y, rotX, rotY, rotZ, scale, explode
const KF = [
  { x: 1.65, y: -0.05, rx: 0.32, ry: -0.55, rz: 0.12, s: 0.8, e: 0 },   // hero
  { x: -1.6, y: 0.0, rx: -0.15, ry: 2.75, rz: -0.1, s: 0.78, e: 0 },   // calibre (shows caseback)
  { x: 1.5, y: -0.35, rx: -0.95, ry: -0.45, rz: 0.35, s: 0.72, e: 1 },  // craft (exploded, layers rise)
  { x: -1.6, y: 0.0, rx: 0.06, ry: 0.0, rz: 0.0, s: 0.86, e: 0 },      // dials (front)
  { x: 1.6, y: 0.0, rx: 0.45, ry: -0.9, rz: 0.2, s: 0.76, e: 0 },      // specs
  { x: -1.6, y: 0.0, rx: 0.25, ry: 0.5, rz: -0.12, s: 0.78, e: 0 },    // reserve
];
const cur = { ...KF[0] };
let target = { ...KF[0] };
const isMobile = () => window.innerWidth < 900;
const sections = [...document.querySelectorAll('main .panel')];

function computeTarget() {
  const mid = window.scrollY + window.innerHeight * 0.5;
  let i = 0;
  for (let k = 0; k < sections.length; k++) if (sections[k].offsetTop + sections[k].offsetHeight * 0.5 <= mid) i = k;
  const a = sections[i], b = sections[Math.min(i + 1, sections.length - 1)];
  const aMid = a.offsetTop + a.offsetHeight * 0.5, bMid = b.offsetTop + b.offsetHeight * 0.5;
  let t = b === a ? 0 : THREE.MathUtils.clamp((mid - aMid) / (bMid - aMid), 0, 1);
  t = t * t * (3 - 2 * t);
  const A = KF[Math.min(i, KF.length - 1)], B = KF[Math.min(i + 1, KF.length - 1)];
  const o = {}; for (const k in A) o[k] = A[k] + (B[k] - A[k]) * t;
  if (isMobile()) { o.x = 0; o.y = 1.7 + o.y * 0.3; o.s *= 0.6; }
  target = o;
}
window.addEventListener('scroll', computeTarget, { passive: true });

// pointer parallax
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', e => { mouse.tx = (e.clientX / window.innerWidth - .5); mouse.ty = (e.clientY / window.innerHeight - .5); });

/* ---------- dial swatches ---------- */
document.querySelectorAll('.swatch').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); drawDial(b.dataset.dial);
}));

/* ---------- reveal & form ---------- */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.25 });
sections.forEach(s => io.observe(s));
document.getElementById('reserveForm').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('formNote').textContent = 'Thank you. This is a concept showcase, so no request was sent.';
});

/* ---------- resize & loop ---------- */
function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  computeTarget();
}
window.addEventListener('resize', resize);

const clock = new THREE.Clock();
let fixedTime = null;                       // set ?t=10:09:30 for screenshots
const qt = new URLSearchParams(location.search).get('t');
if (qt) { const [h, m, s] = qt.split(':').map(Number); fixedTime = h * 3600 + m * 60 + (s || 0); }

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05), el = clock.elapsedTime;
  const k = 1 - Math.pow(0.0025, dt);       // smooth follow
  for (const p in cur) cur[p] += (target[p] - cur[p]) * k;
  mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;

  watch.position.set(cur.x, cur.y + Math.sin(el * 0.8) * 0.04, 0);
  watch.rotation.set(cur.rx + mouse.y * 0.12, cur.ry + mouse.x * 0.25 + Math.sin(el * 0.35) * 0.05, cur.rz);
  watch.scale.setScalar(cur.s);
  for (const n in explodeOffsets) parts[n].position.y = explodeOffsets[n] * cur.e;

  // real time hands
  let secs;
  if (fixedTime !== null) secs = fixedTime;
  else { const d = new Date(); secs = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000; }
  const TAU = Math.PI * 2;
  hourHand.rotation.y = -((secs / 3600) % 12) / 12 * TAU;
  minuteHand.rotation.y = -((secs / 60) % 60) / 60 * TAU;
  secondGroup.rotation.y = -(secs % 60) / 60 * TAU;

  const pos = pGeo.attributes.position.array;
  for (let i = 0; i < N; i++) { pos[i * 3 + 1] += dt * 0.08; if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -5; pos[i * 3] += Math.sin(el * 0.3 + seeds[i]) * dt * 0.02; }
  pGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

computeTarget();
for (const p in cur) cur[p] = target[p];
document.fonts && document.fonts.ready.then(() => drawDial(document.querySelector('.swatch.active').dataset.dial));
tick();
requestAnimationFrame(() => setTimeout(() => document.body.classList.add('ready'), 350));
