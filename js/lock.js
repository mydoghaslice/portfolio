/* The opening: a working pin tumbler lock, cut in half so you can see inside.
   The key really does set the pins. Each pin rides on the key's cuts, and the
   plug only turns when all five gaps sit on the shear line. */
import * as T from "../vendor/three.module.min.js";

const $ = s => document.querySelector(s);
const canvas = $("#bench"), pin = $(".pin"), stage = $(".stage"), labels = $("#labels");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const BLUE = 0x2f3bd0, WHITE = 0xf4f5ff, RED = 0xef431f, INK = 0x12133a;

const R = 47, SHEAR = 46, TOP = 138, COIL = 60, REST = -20, PEAK = 20, LEN = 256, OUT = -225;
// length: how long the coloured key pin is. The matching key cut is SHEAR - length.
const PINS = [["projects", "Projects", 34], ["toolkit", "Toolkit", 54], ["about", "About", 40], ["certifications", "Certifications", 58], ["contact", "Contact", 46]]
  .map(([id, go, length], i) => ({ id, go, length, x: 40 + i * 44, lift: 0 }));

// top edge of the key blade, measured from its shoulder
const edge = [[0, PEAK]];
PINS.forEach(p => { const c = SHEAR - p.length, x = p.x + 4; edge.push([x - 17, PEAK], [x - 5, c], [x + 5, c], [x + 17, PEAK]); });
edge.push([240, PEAK - 4], [256, REST]);
function keyTop(u) {
  if (u < 0 || u > 256) return u < 0 ? PEAK : -99;
  for (let i = 1; i < edge.length; i++) if (u <= edge[i][0]) {
    const [a, b] = [edge[i - 1], edge[i]];
    return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1);
  }
  return REST;
}

const line = new T.LineBasicMaterial({ color: INK });
function solid(g, color, extra) {
  const o = new T.Group();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: .55, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...extra }));
  m.castShadow = m.receiveShadow = !extra;
  o.add(m, new T.LineSegments(new T.EdgesGeometry(g, 35), line));
  return o;
}
const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const extrude = (s, depth) => new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });

function build(root) {
  // lower half of the case: a block with the bore for the plug scooped out
  const low = new T.Shape(); // drawn in (z, y), then turned to run along x
  low.moveTo(0, -72); low.lineTo(0, -R); low.absarc(0, 0, R, -Math.PI / 2, -Math.PI * 1.5, true);
  low.lineTo(-78, R); low.lineTo(-78, -72); low.closePath();
  const lowG = extrude(low, LEN); lowG.rotateY(-Math.PI / 2); lowG.scale(-1, 1, 1);
  // mirroring flips the faces, so put their winding back
  const lp = lowG.attributes.position;
  for (let i = 0; i < lp.count; i += 3) { const a = [lp.getX(i), lp.getY(i), lp.getZ(i)]; lp.setXYZ(i, lp.getX(i + 1), lp.getY(i + 1), lp.getZ(i + 1)); lp.setXYZ(i + 1, ...a); }
  lowG.computeVertexNormals();
  root.add(solid(lowG, BLUE));
  // tower with five chambers
  const tow = new T.Shape(); tow.moveTo(0, R); tow.lineTo(0, 150); tow.lineTo(LEN, 150); tow.lineTo(LEN, R);
  [...PINS].reverse().forEach(p => { tow.lineTo(p.x + 14, R); tow.lineTo(p.x + 14, TOP); tow.lineTo(p.x - 14, TOP); tow.lineTo(p.x - 14, R); });
  tow.closePath();
  root.add(solid(extrude(tow, 16).translate(0, 0, -16), BLUE), solid(box(LEN, 150 - R, 62, LEN / 2, (150 + R) / 2, -47), 0x2530a8));

  // plug: clear, so the key and pins stay visible inside it
  const plug = new T.Group(); root.add(plug);
  const tube = (r, l, x) => new T.CylinderGeometry(r, r, l, 56).rotateZ(Math.PI / 2).translate(x, 0, 0);
  const clear = { transparent: true, opacity: .26, depthWrite: false };
  plug.add(solid(tube(R - 1, LEN, LEN / 2), WHITE, clear), solid(tube(R + 11, 9, -5), WHITE, { transparent: true, opacity: .5, depthWrite: false }));
  plug.add(solid(box(3, 66, 11, -10, -4, 0), INK), solid(tube(16, 20, LEN + 10), WHITE), solid(box(11, 84, 26, LEN + 25, 30, 0), RED));

  // key
  const k = new T.Shape(); k.moveTo(0, -34); k.lineTo(0, PEAK); edge.forEach(([x, y]) => k.lineTo(x, y)); k.lineTo(240, -34); k.closePath();
  const bow = new T.Shape(); bow.moveTo(0, -34); bow.lineTo(0, 26); bow.lineTo(-18, 26);
  bow.absarc(-72, 0, 58, Math.asin(26 / 58), Math.PI * 2 - Math.asin(34 / 58), false); bow.closePath();
  const hole = new T.Path(); hole.absarc(-92, 0, 17, 0, Math.PI * 2, true); bow.holes.push(hole);
  const key = new T.Group(); plug.add(key);
  key.add(solid(extrude(k, 8).translate(0, 0, -4), WHITE), solid(extrude(bow, 12).translate(0, 0, -6), WHITE));

  // pins and springs
  class Coil extends T.Curve { getPoint(t, v = new T.Vector3()) { const a = t * Math.PI * 12; return v.set(Math.cos(a) * 8.5, t * COIL, Math.sin(a) * 8.5); } }
  const coil = new T.TubeGeometry(new Coil(), 150, 1.5, 5);
  PINS.forEach(p => {
    p.low = solid(new T.LatheGeometry([[0, 0], [11, 9], [11, p.length], [0, p.length]].map(a => new T.Vector2(...a)), 28), RED);
    p.top = solid(new T.CylinderGeometry(11, 11, 28, 28).translate(0, 14, 0), WHITE);
    p.coil = new T.Mesh(coil, new T.MeshStandardMaterial({ color: 0xdfe2ff, roughness: .4 }));
    p.hit = new T.Mesh(box(42, 190, 60, 0, 55, 0)); p.hit.visible = false; p.hit.position.x = p.x;
    p.tip = new T.Object3D(); p.tip.position.set(p.x, 150, -8);
    p.low.position.x = p.top.position.x = p.coil.position.x = p.x;
    plug.add(p.low); root.add(p.top, p.coil, p.hit, p.tip);
  });
  return { plug, key };
}

function start() {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 100, 8000);
  scene.add(new T.HemisphereLight(0xffffff, 0xc9a24a, 2.1));
  const sun = new T.DirectionalLight(0xffffff, 2.5);
  sun.position.set(-240, 520, 520); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -480, right: 480, top: 400, bottom: -400, near: 50, far: 1500 });
  sun.shadow.normalBias = 1; scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShadowMaterial({ opacity: .24 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -73; floor.receiveShadow = true; scene.add(floor);
  const spin = new T.Group(), root = new T.Group(); spin.add(root); scene.add(spin);
  const { plug, key } = build(root);

  // labels are real links, so the lock also works by keyboard and screen reader
  PINS.forEach((p, i) => {
    const a = document.createElement("a"); a.href = "#" + p.id;
    for (const [c, t] of [["go", p.go], ["part", "Pin " + (i + 1)]]) { const s = document.createElement("span"); s.className = c; s.textContent = t; a.append(s); }
    for (const [ev, v] of [["pointerenter", p], ["pointerleave", null], ["focus", p], ["blur", null]]) a.addEventListener(ev, () => { hot = v; wake(); });
    if (document.getElementById(p.id).hidden) a.hidden = true;
    labels.append(a); p.a = a;
  });

  let W = 1, H = 1, hot = null, px = 0, py = 0, yaw = 0, drag = null, raf = 0, visible = true;
  const cur = { k: calm ? OUT : OUT - 160, turn: 0, yaw: 0, x: 0, y: 0 };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const progress = () => clamp(scrollY / Math.max(1, stage.offsetHeight - H));
  const HERO = .1; // before this the pins are links

  function size() {
    W = pin.clientWidth; H = pin.clientHeight;
    gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); wake();
  }
  function frame() {
    raf = 0;
    const p = progress(), t = smooth(clamp((p - .05) / .25)), wide = W > 860 || W > H * 1.4;
    const toK = mix(OUT, 0, smooth(clamp((p - .1) / .45))), toTurn = smooth(clamp((p - .6) / .18)) * Math.PI / 2;
    const info = smooth(clamp((p - .22) / .14));
    pin.style.setProperty("--t", t.toFixed(3));
    pin.style.setProperty("--i", info.toFixed(3));
    pin.classList.toggle("apart", p > HERO);
    const s = calm ? 1 : .13;
    cur.k += (toK - cur.k) * s;
    if (Math.abs(toK - cur.k) < .15) cur.k = toK;
    // the plug cannot turn until the key is home
    const allowed = cur.k > -.5 ? toTurn : 0;
    cur.turn += (allowed - cur.turn) * s;
    cur.yaw += (yaw - cur.yaw) * s; cur.x += (px - cur.x) * s; cur.y += (py - cur.y) * s;
    let busy = Math.abs(toK - cur.k) / 50 + Math.abs(allowed - cur.turn) + Math.abs(yaw - cur.yaw) + Math.abs(px - cur.x) + Math.abs(py - cur.y) > .002 || (toTurn > 0 && allowed === 0);

    key.position.x = -4 + cur.k;
    plug.rotation.x = cur.turn;
    PINS.forEach(q => {
      const up = q === hot && p <= HERO ? 22 : 0;
      q.lift += (up - q.lift) * (calm ? 1 : .2); if (Math.abs(up - q.lift) > .1) busy = true;
      const foot = Math.max(REST, keyTop(q.x + 4 - cur.k)) + q.lift, joint = foot + q.length;
      q.low.position.y = foot;
      q.top.position.y = joint;
      q.coil.position.y = joint + 28; q.coil.scale.y = Math.max(4, TOP - joint - 28) / COIL;
      q.a.classList.toggle("hot", q === hot && p <= HERO);
      q.a.classList.toggle("set", Math.abs(joint - SHEAR) < 1.2);
    });
    spin.rotation.set(cur.y * .06, clamp(-.42 + cur.yaw + cur.x * .16, -1.15, 1.15), 0);

    // framing: the key starts far out on the left; phones crop its handle
    const half = Math.tan(cam.fov * Math.PI / 360), g = clamp(p / .5);
    const need = wide ? mix(980, 880, g) : mix(450, 500, g);
    const dist = Math.max(need / 2 / half / cam.aspect, (wide ? mix(560, 520, g) : 420) / 2 / half);
    root.position.x = wide ? mix(20, -80, g) : mix(-95, -80, g);
    cam.position.set(0, dist * .3, dist * .954); cam.lookAt(0, 20, 0);
    cam.setViewOffset(W, H, wide ? -W * .19 * t : 0, wide ? -H * mix(.17, .16, t) : -H * mix(.1, .25, t), W, H);
    gl.render(scene, cam);

    // labels step down from left to right, so they never cover each other
    const v = new T.Vector3(), step = H < 720 ? 37 : W > 860 ? 45 : 39;
    let room = true; // short screens have no space for labels; the menu has the same links
    PINS.forEach((q, i) => {
      if (q.a.hidden) return;
      q.tip.getWorldPosition(v).project(cam);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, w = q.a.offsetWidth, h = q.a.offsetHeight, rise = 16 + (4 - i) * step;
      if (y - rise - h < 54 && p <= HERO) room = false;
      const left = clamp(x - 12, 6, W - w - 6);
      q.a.style.transform = `translate(${left.toFixed(1)}px,${(y - rise - h).toFixed(1)}px)`;
      q.a.style.setProperty("--lx", (x - left - 1).toFixed(1) + "px");
      q.a.style.setProperty("--ly", rise.toFixed(1) + "px");
    });
    if (H < 480) labels.style.visibility = "hidden"; else if (p <= HERO) labels.style.visibility = room ? "" : "hidden"; else if (labels.style.visibility && H >= 600) labels.style.visibility = "";
    labels.style.opacity = wide ? 1 : 1 - smooth(clamp((p - .12) / .08));
    if (busy && visible) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // pointer: tilt, drag to turn, click a pin to go there
  const ray = new T.Raycaster(), pt = new T.Vector2();
  function under(e) {
    const r = canvas.getBoundingClientRect();
    pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(PINS.filter(p => !p.a.hidden).map(p => p.hit))[0];
    return hit ? PINS.find(p => p.hit === hit.object) : null;
  }
  canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, yaw, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (drag) { const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); yaw = clamp(drag.yaw + d * .006, -.8, 1.5); }
    else if (e.pointerType === "mouse") {
      if (!calm) { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; }
      hot = progress() <= HERO ? under(e) : null; canvas.style.cursor = hot ? "pointer" : "";
    }
    wake();
  });
  canvas.addEventListener("pointerup", e => {
    if (drag && drag.moved < 6 && progress() <= HERO) { const p = under(e); if (p) p.a.click(); }
    drag = null; wake();
  });
  canvas.addEventListener("pointercancel", () => drag = null);
  canvas.addEventListener("pointerleave", () => { if (!drag) { hot = null; wake(); } });
  addEventListener("scroll", () => { if (visible) wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(stage);
  new ResizeObserver(size).observe(pin);
  size();
}

try { start(); } catch (err) {
  console.warn("3D lock unavailable, showing the picture instead.", err);
  window.flatBench();
}
