import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildBand, makeRenderer, addLights, PARTS } from "./band3d.js";
import { TEAM, LINKS, PRICES } from "./config.js";
import { fetchBand } from "./blynk.js";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;

/* ── mobile nav ───────────────────────── */
const toggle = document.querySelector(".nav-toggle");
const links = document.getElementById("nav-links");
toggle?.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links?.addEventListener("click", (e) => { if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", false); } });

/* ── shared: render only while on screen ── */
function runWhenVisible(el, tick) {
  let visible = false, raf = 0;
  const loop = (t) => { tick(t); raf = visible ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(el);
}

function fit(renderer, camera, el) {
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(el);
  resize();
  return resize;
}

/* ── hero: the band floating in the mist ── */
const heroEl = document.getElementById("hero-band");
if (heroEl) {
  const renderer = makeRenderer(heroEl);
  const scene = new THREE.Scene();
  addLights(scene);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 2.2, 11);
  const band = buildBand();
  band.group.rotation.set(0.35, -0.6, 0.15);
  const holder = new THREE.Group();
  holder.add(band.group);
  scene.add(holder);

  const place = () => {
    const w = heroEl.clientWidth, h = heroEl.clientHeight;
    const wide = w > 900;
    // keep the band in the upper-right empty space, clear of the headline
    holder.position.set(wide ? Math.min(4.2, 1.9 * (w / h)) : 0, wide ? 0.9 : 0.2, 0);
    holder.scale.setScalar(wide ? 0.85 : 0.62);
  };
  fit(renderer, camera, heroEl);
  place(); addEventListener("resize", place);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.target.set(0, 0.6, 0);
  controls.minPolarAngle = Math.PI * 0.25;
  controls.maxPolarAngle = Math.PI * 0.7;
  if (coarse) { controls.enabled = false; renderer.domElement.style.pointerEvents = "none"; }

  runWhenVisible(heroEl, (t) => {
    if (!reduceMotion) {
      holder.rotation.y += 0.0035;
      holder.position.y += Math.sin(t / 900) * 0.0015;
    }
    controls.update();
    renderer.render(scene, camera);
  });
}

/* ── explorer ─────────────────────────── */
const stageEl = document.getElementById("band-stage");
if (stageEl) {
  const renderer = makeRenderer(stageEl);
  const scene = new THREE.Scene();
  addLights(scene);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(4.5, 4, 7.5);
  const band = buildBand();
  scene.add(band.group);
  fit(renderer, camera, stageEl);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.target.set(0, 0.8, 0);
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 1.2;

  const nameEl = document.getElementById("part-name");
  const pinsEl = document.getElementById("part-pins");
  const textEl = document.getElementById("part-text");
  const list = document.getElementById("part-list");
  const openBtn = document.getElementById("open-case");
  const spinBtn = document.getElementById("spin");

  let openTarget = 0, openNow = 0;
  const setOpenTarget = (v) => { openTarget = v; openBtn.setAttribute("aria-pressed", v === 1); openBtn.textContent = v ? "Close the case" : "Open the case"; };

  function select(key) {
    const p = PARTS[key];
    nameEl.textContent = p.name; pinsEl.textContent = p.pins; textEl.textContent = p.text;
    band.highlight(key);
    if (p.inside) setOpenTarget(1);
    list.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", b.dataset.key === key));
  }

  for (const [key, p] of Object.entries(PARTS)) {
    const b = document.createElement("button");
    const short = { esp32: "ESP32", mpu: "MPU6050", max: "MAX30102", oled: "OLED", gps: "GPS", lora: "LoRa", battery: "Battery", buzzer: "Buzzer", sos: "SOS", mode: "Mode", strap: "Case & strap" };
    b.type = "button"; b.dataset.key = key; b.textContent = short[key];
    b.addEventListener("click", () => select(key));
    list.appendChild(b);
  }

  openBtn.addEventListener("click", () => setOpenTarget(openTarget ? 0 : 1));
  spinBtn.addEventListener("click", () => {
    controls.autoRotate = !controls.autoRotate;
    spinBtn.setAttribute("aria-pressed", controls.autoRotate);
  });
  spinBtn.setAttribute("aria-pressed", controls.autoRotate);

  // click to pick a part (ignore drags)
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(band.pickables, false).find((h) => {
      let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true;
    });
    if (hit) select(hit.object.userData.part);
  });

  select("esp32");
  setOpenTarget(0);

  runWhenVisible(stageEl, () => {
    openNow += (openTarget - openNow) * (reduceMotion ? 1 : 0.08);
    band.setOpen(Math.min(1, Math.max(0, openNow)));
    controls.update();
    renderer.render(scene, camera);
  });
}

/* ── team ─────────────────────────────── */
const people = document.getElementById("people");
if (people) {
  const initials = (n) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);
  for (const m of TEAM) {
    const el = document.createElement("article");
    el.className = "person";
    const linkHtml = [["LinkedIn", m.linkedin], ["GitHub", m.github]]
      .filter(([, url]) => url)
      .map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join("");
    el.innerHTML = `
      <div class="avatar" aria-hidden="true">${initials(m.name)}</div>
      <h3>${m.name}</h3>
      <div class="reg">Reg. no. ${m.reg}</div>
      <div class="role">${m.role}</div>
      <p>${m.bio}</p>
      ${linkHtml ? `<div class="links">${linkHtml}</div>` : ""}`;
    people.appendChild(el);
  }
  const icon = {
    gh: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>',
  };
  document.getElementById("team-links").innerHTML = `
    <a class="btn btn-ghost" href="${LINKS.github}" target="_blank" rel="noopener">${icon.gh} Project code on GitHub</a>
    <a class="btn btn-ghost" href="${LINKS.youtube}" target="_blank" rel="noopener">${icon.yt} Our YouTube channel</a>`;
}

/* ── pre-order prices ─────────────────── */
const priceList = document.getElementById("price-list");
if (priceList) {
  for (const p of PRICES) {
    const row = document.createElement("div");
    row.className = "price-row";
    const left = document.createElement("div");
    const name = document.createElement("b"); name.textContent = p.name;
    const detail = document.createElement("span"); detail.textContent = p.detail;
    left.append(name, detail);
    const amount = document.createElement("div");
    amount.className = "amount"; amount.textContent = p.price;
    row.append(left, amount);
    priceList.appendChild(row);
  }
}

/* ── mini live status on home ─────────── */
const miniDot = document.getElementById("mini-dot");
if (miniDot) {
  const status = document.getElementById("mini-status");
  fetchBand()
    .then((d) => {
      miniDot.classList.toggle("on", d.online);
      status.textContent = d.online ? `Band online · mode ${d.mode || "unknown"}` : "Band offline right now — the live page shows its last known position.";
    })
    .catch(() => { status.textContent = "Couldn't reach Blynk right now."; });
}
