// Reads the band's latest values from the Blynk HTTP API.
import { BLYNK } from "./config.js";

const api = (path, params = "") =>
  `${BLYNK.server.replace(/\/$/, "")}/external/api/${path}?token=${encodeURIComponent(BLYNK.token)}${params}`;

export async function fetchBand() {
  const { lat, lon, mode } = BLYNK.pins;
  const [valuesRes, onlineRes] = await Promise.all([
    fetch(api("get", `&${lat}&${lon}&${mode}`), { cache: "no-store" }),
    fetch(api("isHardwareConnected"), { cache: "no-store" }),
  ]);
  if (!valuesRes.ok) throw new Error(`Blynk answered ${valuesRes.status}`);
  const v = await valuesRes.json();
  const online = onlineRes.ok ? (await onlineRes.text()).trim() === "true" : false;
  const num = (x) => (x === "" || x == null || isNaN(Number(x)) ? null : Number(x));
  return {
    lat: num(v[lat]),
    lon: num(v[lon]),
    mode: v[mode] == null ? "" : String(v[mode]),
    online,
    at: new Date(),
  };
}
