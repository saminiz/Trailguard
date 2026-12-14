// Procedural 3D model of the TrailGuard band (Three.js).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// What each clickable part is, from the project proposal.
export const PARTS = {
  esp32: {
    name: "ESP32", pins: "In V1 today · WiFi + Bluetooth",
    text: "The brain of the band. It reads the buttons and sensors, decides when to raise an alert, and sends it — over WiFi to Blynk today, over the LoRa radio from V2.", inside: true,
  },
  mpu: {
    name: "MPU6050 motion sensor", pins: "Plus band · arrives in V1.5",
    text: "An accelerometer and gyroscope that spot an impact followed by no movement — the sign of a fall. A cancel window lets the hiker stop a false alarm before it's sent.", inside: true,
  },
  max: {
    name: "MAX30102 heart rate & SpO₂", pins: "Plus band · arrives in V1.5",
    text: "Sits against the wrist and shows heart rate and SpO₂ on the display. These are wellness readings, not medical measurements.", inside: false,
  },
  oled: {
    name: "OLED display", pins: "Plus band · arrives in V1.5",
    text: "Shows the mode, vitals and battery, and confirms when an SOS has been acknowledged by the trail network.", inside: false,
  },
  gps: {
    name: "GPS module", pins: "In V1 today",
    text: "Puts exact coordinates in every alert. In HIKING mode the position streams every 10 seconds so the guardian can follow the hike live.", inside: true,
  },
  lora: {
    name: "LoRa radio", pins: "Arrives in V2 · no SIM, no monthly fee",
    text: "Sends a short packet — band ID, GPS position and battery — that solar relay nodes pass along the trail to a gateway. It works with no WiFi or mobile signal, and has no carrier cost.", inside: true,
  },
  battery: {
    name: "Protected Li-ion battery", pins: "USB-C charging",
    text: "A protected cell and charging module, so the band is safe to charge and carry. Battery level travels in every SOS packet.", inside: true,
  },
  buzzer: {
    name: "Buzzer", pins: "Cancel window",
    text: "Sounds before a fall alert goes out, so the hiker can cancel a false alarm.", inside: true,
  },
  sos: {
    name: "SOS button", pins: "In V1 today",
    text: "Hold for 1.5 seconds to send an SOS with your location. The hold stops accidental presses.", inside: false,
  },
  mode: {
    name: "Mode button", pins: "In V1 today",
    text: "Switches between NORMAL and HIKING. In HIKING mode the location streams every 10 seconds.", inside: false,
  },
  strap: {
    name: "Strap and 3D-printed case", pins: "About 25–45 g of filament per case",
    text: "A printed case on a soft strap for the pilot. Injection moulding only makes sense at several thousand units.", inside: false,
  },
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, ...opts });
}

function screenTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#06090a"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#cfe8ff";
  g.font = "bold 30px monospace"; g.fillText("HIKING", 16, 40);
  g.font = "22px monospace";
  g.fillText("HR 78  SpO2 97", 16, 78);
  g.fillText("BAT 82%   GPS", 16, 110);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Returns { group, pickables, setOpen(t 0..1), highlight(key) }
export function buildBand() {
  const group = new THREE.Group();
  const pickables = [];
  const tag = (mesh, key) => { mesh.userData.part = key; pickables.push(mesh); return mesh; };

  // Strap: flat ring, axis along Z
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 1.72, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 1.56, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const strapGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.95, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 96 });
  strapGeo.translate(0, 0, -0.475);
  const strap = tag(new THREE.Mesh(strapGeo, mat("#2c3a26", { roughness: 0.85 })), "strap");
  group.add(strap);

  // Case: base shell + lid
  const caseMat = mat("#4A6332", { roughness: 0.55 });
  const base = tag(new THREE.Mesh(new RoundedBoxGeometry(2.05, 0.36, 1.3, 4, 0.12), caseMat.clone()), "strap");
  base.position.set(0, 1.86, 0);
  group.add(base);

  const lid = tag(new THREE.Mesh(new RoundedBoxGeometry(2.05, 0.3, 1.3, 4, 0.12), caseMat.clone()), "strap");
  lid.position.set(0, 2.17, 0);
  group.add(lid);

  // OLED on the lid
  const oled = tag(new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.52), new THREE.MeshStandardMaterial({ map: screenTexture(), emissive: "#ffffff", emissiveMap: null, emissiveIntensity: 0.0, roughness: 0.25 })), "oled");
  oled.material.emissiveMap = oled.material.map; oled.material.emissiveIntensity = 0.9;
  oled.rotation.x = -Math.PI / 2;
  oled.position.set(-0.2, 0.152, 0);
  lid.add(oled);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.66), mat("#14190f", { roughness: 0.4 }));
  bezel.rotation.x = -Math.PI / 2; bezel.position.set(-0.2, 0.151, 0);
  lid.add(bezel);

  // Buttons on the long sides
  const sos = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 24), mat("#A0461F", { roughness: 0.4 })), "sos");
  sos.rotation.x = Math.PI / 2; sos.position.set(0.55, 2.0, 0.68);
  group.add(sos);
  const mode = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 24), mat("#B5C08F", { roughness: 0.4 })), "mode");
  mode.rotation.x = Math.PI / 2; mode.position.set(-0.4, 2.0, 0.68);
  group.add(mode);
  // USB-C port
  const usb = tag(new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.1, 0.06, 2, 0.04), mat("#111", { metalness: 0.6 })), "battery");
  usb.position.set(1.03, 1.95, 0); usb.rotation.y = Math.PI / 2;
  group.add(usb);

  // MAX30102 under the case, facing the wrist
  const max = tag(new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.08, 0.42, 2, 0.03), mat("#1a1a1a")), "max");
  max.position.set(0, 1.53, 0);
  group.add(max);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshBasicMaterial({ color: "#ff3b2f" }));
  led.rotation.x = Math.PI / 2; led.position.set(0.08, -0.042, 0);
  max.add(led);

  // Internal parts: [key, mesh, closed position, open position]
  const internals = [];
  const addInside = (key, mesh, open) => {
    tag(mesh, key);
    const closed = new THREE.Vector3(open.x * 0.6, 1.86, open.z * 0.6);
    mesh.position.copy(closed);
    mesh.visible = false;
    group.add(mesh);
    internals.push({ mesh, closed, open });
  };

  const battery = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.12, 0.85, 3, 0.05), mat("#b9bdb6", { metalness: 0.7, roughness: 0.3 }));
  addInside("battery", battery, new THREE.Vector3(0, 2.4, 0));

  const esp = new THREE.Group();
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.52), mat("#1d2b45"));
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.38), mat("#c9ccc8", { metalness: 0.8, roughness: 0.25 }));
  shield.position.set(-0.18, 0.065, 0);
  esp.add(pcb, shield);
  esp.traverse((o) => { if (o.isMesh) { o.userData.part = "esp32"; pickables.push(o); } });
  esp.position.set(-0.4, 2.75, 0); esp.visible = false; group.add(esp);
  internals.push({ mesh: esp, closed: new THREE.Vector3(-0.25, 1.86, 0), open: new THREE.Vector3(-0.4, 2.75, 0) });

  addInside("mpu", new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.26), mat("#2e4a8f")), new THREE.Vector3(0.55, 2.75, 0.3));

  const gps = new THREE.Group();
  const gpsBoard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.46), mat("#2a5a3a"));
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), mat("#c9a96e", { roughness: 0.5 }));
  patch.position.y = 0.06;
  gps.add(gpsBoard, patch);
  gps.traverse((o) => { if (o.isMesh) { o.userData.part = "gps"; pickables.push(o); } });
  gps.position.set(0.5, 3.1, -0.22); gps.visible = false; group.add(gps);
  internals.push({ mesh: gps, closed: new THREE.Vector3(0.3, 1.86, -0.13), open: new THREE.Vector3(0.5, 3.1, -0.22) });

  // LoRa radio: small board with a coil antenna
  const lora = new THREE.Group();
  const loraBoard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.3), mat("#7a2a1f"));
  const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 12), mat("#d8b45a", { metalness: 0.8, roughness: 0.3 }));
  coil.rotation.z = Math.PI / 2; coil.position.set(0.3, 0.03, 0);
  lora.add(loraBoard, coil);
  lora.traverse((o) => { if (o.isMesh) { o.userData.part = "lora"; pickables.push(o); } });
  lora.position.set(-0.55, 3.1, 0.2); lora.visible = false; group.add(lora);
  internals.push({ mesh: lora, closed: new THREE.Vector3(-0.33, 1.86, 0.12), open: new THREE.Vector3(-0.55, 3.1, 0.2) });
  addInside("buzzer", new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 24), mat("#151515")), new THREE.Vector3(0.05, 3.1, 0.35));

  const lidClosedY = 2.17, lidOpenY = 3.55;

  function setOpen(t) {
    const e = t * t * (3 - 2 * t);
    lid.position.y = lidClosedY + (lidOpenY - lidClosedY) * e;
    for (const m of [lid.material, base.material]) {
      m.transparent = e > 0.01;
      m.opacity = 1 - 0.7 * e;
      m.depthWrite = e < 0.5;
    }
    oled.material.transparent = e > 0.01;
    oled.material.opacity = 1 - 0.6 * e;
    for (const p of internals) {
      p.mesh.position.lerpVectors(p.closed, p.open, e);
      p.mesh.visible = e > 0.04;
    }
  }

  let lit = [];
  function highlight(key) {
    for (const m of lit) { m.material.emissive?.set(m.userData.baseEmissive ?? 0x000000); }
    lit = [];
    if (!key) return;
    for (const m of pickables) {
      if (m.userData.part !== key || m === oled) continue;
      if (!m.userData.cloned) { m.material = m.material.clone(); m.userData.cloned = true; m.userData.baseEmissive = m.material.emissive.getHex(); }
      m.material.emissive.set("#5f3a12");
      lit.push(m);
    }
  }

  setOpen(0);
  group.position.y = -1.2;
  return { group, pickables, setOpen, highlight };
}

export function makeRenderer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  return renderer;
}

export function addLights(scene) {
  scene.add(new THREE.HemisphereLight("#e8efe0", "#2c3a26", 1.6));
  const sun = new THREE.DirectionalLight("#fff1dc", 2.2);
  sun.position.set(4, 6, 5);
  scene.add(sun);
  const rim = new THREE.DirectionalLight("#b5c08f", 1.0);
  rim.position.set(-5, 2, -4);
  scene.add(rim);
}
