import { BLYNK } from "./config.js";
import { fetchBand } from "./blynk.js";

const $ = (id) => document.getElementById(id);

// mobile nav
const toggle = document.querySelector(".nav-toggle");
const links = $("nav-links");
toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", links.classList.toggle("open")));

// Map — starts over the Margalla Hills until the band reports a fix
const map = L.map("map", { zoomControl: true }).setView([33.741, 73.087], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const icon = L.divIcon({
  className: "",
  html: '<div style="width:22px;height:22px;border-radius:50%;background:#A0461F;border:4px solid #EEF0EA;box-shadow:0 0 0 6px rgba(160,70,31,.3)"></div>',
  iconSize: [22, 22], iconAnchor: [11, 11],
});
let marker = null;

// Trail of recent positions, kept in this browser
const KEY = "trailguard-trail";
let trail = JSON.parse(localStorage.getItem(KEY) || "[]");
const line = L.polyline(trail, { color: "#B5C08F", weight: 4, opacity: 0.9 }).addTo(map);
let centred = false;

$("every").textContent = `Refreshes every ${BLYNK.refreshSeconds} seconds`;

async function update() {
  try {
    const d = await fetchBand();
    $("error").classList.remove("show");
    $("dot").classList.toggle("on", d.online);
    $("status").textContent = d.online ? "Band online" : "Band offline — showing last values Blynk received";
    $("mode").textContent = d.mode || "Not reported";
    $("updated").textContent = d.at.toLocaleTimeString();

    const alarm = /fall|sos/i.test(d.mode);
    $("alert").classList.toggle("show", alarm);
    if (alarm) $("alert").textContent = `Alert from the band: ${d.mode}. Check on the hiker now.`;

    const hasFix = d.lat != null && d.lon != null && !(d.lat === 0 && d.lon === 0);
    if (hasFix) {
      const p = [d.lat, d.lon];
      $("pos").textContent = `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`;
      const g = $("gmaps"); g.href = `https://maps.google.com/?q=${d.lat},${d.lon}`; g.hidden = false;
      if (!marker) marker = L.marker(p, { icon, title: "TrailGuard band" }).addTo(map);
      else marker.setLatLng(p);
      const last = trail[trail.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) {
        trail.push(p); trail = trail.slice(-300);
        localStorage.setItem(KEY, JSON.stringify(trail));
        line.setLatLngs(trail);
      }
      if (!centred) { map.setView(p, 16); centred = true; }
    } else {
      $("pos").textContent = "No GPS fix yet";
    }
  } catch (err) {
    $("dot").classList.remove("on");
    $("status").textContent = "Can't reach Blynk";
    const box = $("error");
    box.textContent = `The page couldn't read from Blynk (${err.message}). Check that the device token and server in js/config.js are right, and that you're online. Retrying automatically.`;
    box.classList.add("show");
  }
}

update();
setInterval(update, BLYNK.refreshSeconds * 1000);
