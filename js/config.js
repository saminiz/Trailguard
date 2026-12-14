// ─────────────────────────────────────────────────────────────
//  TrailGuard site settings — edit this file, not the pages.
// ─────────────────────────────────────────────────────────────

export const BLYNK = {
  server: "https://sgp1.blynk.cloud",
  // NOTE: this token is public once the site is on GitHub.
  // Anyone who reads it can also write values to the device.
  token: "tv7nLfhZYYUp62FZoIO9wF7WuDoBDCQO",
  pins: { lat: "V1", lon: "V2", mode: "V5" },
  refreshSeconds: 5,
};

export const LINKS = {
  github: "https://github.com/saminiz/Trailguard",
  youtube: "https://www.youtube.com/channel/UCtGrjn4JMX--vF6IJ97Ikng",
};

// Pre-order prices (from the business plan — planning estimates).
// Paid through the Easypaisa QR. No monthly fee.
export const PRICES = [
  { name: "Basic band", price: "PKR 9,000", detail: "SOS button, GPS and the LoRa trail radio." },
  { name: "Student price", price: "about PKR 8,000", detail: "The basic band, shown with a valid student ID." },
  { name: "Plus band", price: "PKR 12,000", detail: "Adds fall detection, a display and heart rate." },
  { name: "Rent per hike", price: "PKR 300–500", detail: "For clubs, outdoor shops and tour operators. Discounted packs of 10 bands also available." },
];

// Team profiles. Bios are DRAFTS written from the project proposal —
// correct them. Add LinkedIn / GitHub profile URLs; empty links are hidden.
export const TEAM = [
  {
    name: "Ridah Ali",
    reg: "2600851",
    role: "Team lead · system design",
    bio: "Leads TrailGuard and owns the overall system design: how the band senses a fall, decides it is real, and gets the alert out. Interested in embedded systems and safety tech for the outdoors, and wants to take TrailGuard from a benchtop prototype to field trials on Margalla Hills trails.",
    linkedin: "",
    github: "",
  },
  {
    name: "Abdul Sami Nizamani",
    reg: "2600824",
    role: "Founder",
    bio: "Mechatronics Engineering undergraduate at Air University, Islamabad, and founder of TrailGuard. Works in C++, Python, Arduino, SolidWorks, AutoCAD and MATLAB, and is taking the band from a WiFi prototype to a LoRa trail network, starting with one Margalla Hills trail.",
    linkedin: "",
    github: "https://github.com/saminiz",
  },
  {
    name: "Maryam Farhan",
    reg: "2600818",
    role: "Hardware · sensors & power",
    bio: "Works on the hardware: wiring the sensors on a shared I²C bus, the corrected power design with a protected Li-Po and boost converter, and the 3D-printed case. Interested in electronics and product design, and wants to shrink the build onto a custom PCB.",
    linkedin: "",
    github: "",
  },
];
