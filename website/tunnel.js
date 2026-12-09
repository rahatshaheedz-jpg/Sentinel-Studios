// Endless image tunnel for the hero, ported from the LUXE hero-03 template (React + three) to plain JS.
// Camera drifts forward; press and hold on the hero to speed up.
import * as THREE from "./vendor/three.module.min.js";

const SEGMENT_DEPTH = 1, NUM_SEGMENTS = 15, LINE_RADIUS = 0.003, SCROLL_TO_Z = 0.05, CAMERA_CHASE = 0.1, FADE_IN = 1;
const FOG_FAR = NUM_SEGMENTS * SEGMENT_DEPTH * 0.95;

export function mountTunnel(frame, { images, background, lineColor, lineOpacity = 50, grid = 4, speed = 9, boost = 30 }) {
  const canvas = frame.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // same breakpoints as the template's useTunnelConfig
  const w = innerWidth, tunnelSize = w < 768 ? 5 : w < 1280 ? 6 : 10, fade = w < 768 ? 88 : w < 1280 ? 96 : 100;
  const cfg = { speed: reduce ? 0 : speed / 100, boost: reduce ? 0 : boost / 10 };

  const sizeScale = Math.max(1, tunnelSize) / 10;
  const tunnelWidth = 2 * sizeScale, tunnelHeight = 1.8 * sizeScale;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const fogFar = Math.max(2.5, FOG_FAR * (1.2 - 0.65 * Math.min(sizeScale, 1.25)));
  scene.fog = new THREE.Fog(new THREE.Color(background), Math.min(fogFar * (1 - fade / 100), fogFar - 0.01), fogFar);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const lineMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(lineColor), transparent: true, opacity: lineOpacity / 100 });
  const loader = new THREE.TextureLoader();
  const fading = [];
  const imageMats = images.map((url) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide });
    loader.load(url, (tex) => {
      tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex; mat.needsUpdate = true; fading.push(mat);
    }); // a dead URL costs a blank slab, not a broken tunnel
    return mat;
  });
  const placeholderMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide });

  const hw = tunnelWidth / 2, hh = tunnelHeight / 2, cols = grid, rows = grid;
  const colW = tunnelWidth / cols, rowH = tunnelHeight / rows;
  const geoFloor = new THREE.PlaneGeometry(colW, SEGMENT_DEPTH), geoWall = new THREE.PlaneGeometry(SEGMENT_DEPTH, rowH);
  const tubeGeo = (to) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), to), 1, LINE_RADIUS, 8);
  const geoTubeZ = tubeGeo(new THREE.Vector3(0, 0, -SEGMENT_DEPTH));
  const geoTubeX = tubeGeo(new THREE.Vector3(tunnelWidth, 0, 0));
  const geoTubeY = tubeGeo(new THREE.Vector3(0, tunnelHeight, 0));
  const tube = (geo, x, y) => { const m = new THREE.Mesh(geo, lineMaterial); m.position.set(x, y, 0); return m; };

  // slot order: floor/ceiling per column, then left/right per row
  const SLOTS = [], z0 = -SEGMENT_DEPTH / 2;
  for (let i = 0; i < cols; i++) {
    const x = -hw + i * colW + colW / 2;
    SLOTS.push({ geo: geoFloor, pos: [x, -hh, z0], rot: [-Math.PI / 2, 0, 0] });
    SLOTS.push({ geo: geoFloor, pos: [x, hh, z0], rot: [Math.PI / 2, 0, 0] });
  }
  for (let i = 0; i < rows; i++) {
    const y = -hh + i * rowH + rowH / 2;
    SLOTS.push({ geo: geoWall, pos: [-hw, y, z0], rot: [0, Math.PI / 2, 0] });
    SLOTS.push({ geo: geoWall, pos: [hw, y, z0], rot: [0, -Math.PI / 2, 0] });
  }
  // neighbours on the same wall, so two images never touch
  const adj = SLOTS.map(() => []);
  for (let i = 0; i < cols - 1; i++) for (const k of [0, 1]) { adj[2 * i + k].push(2 * (i + 1) + k); adj[2 * (i + 1) + k].push(2 * i + k); }
  for (let i = 0; i < rows - 1; i++) for (const k of [0, 1]) { const a = 2 * cols + 2 * i + k, b = a + 2; adj[a].push(b); adj[b].push(a); }

  let imageIndex = 0, populateIndex = 0;
  function populate(group) {
    const slabs = group.userData.slabs;
    for (const s of slabs) s.visible = false;
    if (populateIndex++ % 2 !== 0) return; // every other ring stays empty
    const order = slabs.map((_, i) => i).sort(() => Math.random() - 0.5);
    const used = new Set();
    for (const idx of order) {
      if (adj[idx].some((n) => used.has(n))) continue;
      used.add(idx);
      slabs[idx].visible = true;
      slabs[idx].material = imageMats[imageIndex++ % imageMats.length]; // template used 3*i, which skips images when the count is a multiple of 3
    }
  }
  function createSegment(z) {
    const g = new THREE.Group();
    g.position.z = z;
    for (let i = 0; i <= cols; i++) { const x = -hw + i * colW; g.add(tube(geoTubeZ, x, -hh), tube(geoTubeZ, x, hh)); }
    for (let i = 1; i < rows; i++) { const y = -hh + i * rowH; g.add(tube(geoTubeZ, -hw, y), tube(geoTubeZ, hw, y)); }
    g.add(tube(geoTubeX, -hw, -hh), tube(geoTubeX, -hw, hh), tube(geoTubeY, -hw, -hh), tube(geoTubeY, hw, -hh));
    g.userData.slabs = SLOTS.map((s) => {
      const m = new THREE.Mesh(s.geo, placeholderMat);
      m.position.set(...s.pos); m.rotation.set(...s.rot); m.visible = false; g.add(m); return m;
    });
    populate(g);
    return g;
  }
  const segments = [];
  for (let i = 0; i < NUM_SEGMENTS; i++) { const g = createSegment(-i * SEGMENT_DEPTH); scene.add(g); segments.push(g); }

  const resize = () => {
    camera.aspect = Math.max(1, frame.clientWidth) / Math.max(1, frame.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(frame.clientWidth, frame.clientHeight, false);
  };
  new ResizeObserver(resize).observe(frame);
  resize();

  let scrollPos = 0, last = 0, pressed = false, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(frame); // no GPU work once scrolled past
  const animate = (now) => {
    requestAnimationFrame(animate);
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    if (!visible) return;
    scrollPos += pressed && cfg.boost > 0 ? cfg.boost : cfg.speed;
    camera.position.z += CAMERA_CHASE * (-SCROLL_TO_Z * scrollPos - camera.position.z);
    const z = camera.position.z;
    for (const seg of segments) {
      if (seg.position.z > z + SEGMENT_DEPTH) {
        seg.position.z = Math.min(0, ...segments.map((s) => s.position.z)) - SEGMENT_DEPTH;
        populate(seg);
      }
    }
    for (let i = fading.length - 1; i >= 0; i--) {
      fading[i].opacity = Math.min(1, fading[i].opacity + dt / FADE_IN);
      if (fading[i].opacity >= 1) fading.splice(i, 1);
    }
    renderer.render(scene, camera);
  };
  requestAnimationFrame(animate);

  frame.addEventListener("pointerdown", () => { pressed = true; });
  addEventListener("pointerup", () => { pressed = false; });
  frame.addEventListener("pointerleave", () => { pressed = false; });
}
