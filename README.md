# TrailGuard

A low-cost wearable safety band for hikers in Pakistan. It sends a guardian the hiker's GPS location after an SOS press or a fall: over WiFi today, and over a LoRa trail network with no WiFi or mobile signal in the next version.

This repository is the project's website:

- **index.html**: the home page, the interactive 3D band, how it works, the business plan and roadmap, go-to-market, risks, the team, and band pre-orders with Easypaisa payment
- **live.html**: live GPS position and mode read from Blynk

Team (Section B): Ridah Ali (lead), Abdul Sami Nizamani (founder), Maryam Farhan.

Business content comes from the TrailGuard Business Plan (December 2026). All prices and projections are planning estimates.

## Run it locally

The pages use JavaScript modules, so open them through a local web server, not by double-clicking the file. For example, in VS Code use the **Live Server** extension, or, with Python installed, run this in the folder:

```
python -m http.server 8000
```

Then open `http://localhost:8000`. On GitHub Pages it works without any setup.

## Put it online with GitHub Pages

1. Push this folder to `https://github.com/saminiz/Trailguard`.
2. On GitHub, go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
3. After a minute or two the site is live at `https://saminiz.github.io/Trailguard/`.

## Edit the content

Everything you're likely to change is in **`js/config.js`**:

| What | Where |
| --- | --- |
| Blynk server, token, pins (V1 lat, V2 lon, V5 mode) | `BLYNK` |
| GitHub and YouTube links | `LINKS` |
| Band prices (basic, student, Plus, rental) | `PRICES` |
| Member bios, LinkedIn and GitHub links | `TEAM` (empty links are hidden) |

Abdul Sami's bio comes from the business plan. Ridah's and Maryam's bios are **drafts** written from the project proposal. Please correct them.

### About the Blynk token

The site reads Blynk straight from the browser, so the device token is visible in the public code. Anyone who reads it can also send values to the device. To limit that, you can make a separate Blynk device just for the website.

Heart rate, SpO₂ and battery show "coming soon" until the band sends them to Blynk. To add them, create datastreams in Blynk, add the pins to `BLYNK.pins`, and show them in `js/live.js`.

## Credits

- Based on the open Instructables build "TrailGuard: the Band That Watches Over You" (ayushmaan45, CC BY-NC-SA), extended by our team.
- 3D: [three.js](https://threejs.org). Map: [Leaflet](https://leafletjs.com) and © OpenStreetMap contributors.
- Photos: Unsplash (see `assets/img/CREDITS.md`).
