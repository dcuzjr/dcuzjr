// Builds an old green-CRT monitor SVG: it powers on once, its lines type themselves out,
// then it types "cls", clears and loops.
// Usage (from the repo root): node make/make-terminal.js terminal.svg make/vt323-latin-400-normal.woff2
// Font: VT323 by The VT323 Project Authors, SIL Open Font License 1.1 (make/OFL.txt).
const fs = require("fs");
const out = process.argv[2];
const fontFile = process.argv[3];

const lines = [
  { t: "C:\\> whoami", cmd: true },
  { t: "dcuzjr (aka B345TM0D3) :: Independent Software Developer" },
  { t: "" },
  { t: "C:\\> type about.txt", cmd: true },
  { t: "Self-employed developer. Founder of Forever Young RP," },
  { t: "a FiveM roleplay server in development on Qbox." },
  { t: "" },
  { t: "C:\\> type focus.txt", cmd: true },
  { t: " > Server-side scripting and integrations for Qbox" },
  { t: " > Lightweight web interfaces (Svelte, vanilla JavaScript)" },
  { t: " > Practical tools for time, pay and workflow tracking" },
  { t: "" },
  { t: "C:\\> stack", cmd: true },
  { t: "Lua · JavaScript · Svelte · HTML · CSS · Git · Cloudflare" },
  { t: "" },
  { t: "C:\\> cls", prompt: true },
];

const W = 900, H = 650;
const font = fontFile
  ? { family: "'Term', monospace", size: 25.5, charW: 10.2, curTop: 17, curH: 20 } // VT323: 0.4em wide
  : { family: '"Courier New", Courier, "Liberation Mono", monospace', size: 17, charW: 10.2, curTop: 14, curH: 19 };
const fontSize = font.size, charW = font.charW, lineH = 27;
const x0 = 64, y0 = 92;
const scr = { x: 30, y: 30, w: W - 60, h: 500, rx: 26 };
const promptW = 5 * charW; // "C:\> " shows at once, the command after it is typed by hand
const cmdSpeed = 0.075, outSpeed = 0.016, afterCmd = 0.45, afterOut = 0.12, afterBlank = 0.25;
const startAt = 1.1, holdAtEnd = 5, afterCls = 0.5;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f = (n) => n.toFixed(2);

let t = startAt;
let body = "";
let tail = 0;
lines.forEach((ln, i) => {
  const y = y0 + i * lineH;
  if (!ln.t) { t += afterBlank; return; }
  const textW = ln.t.length * charW;
  const full = textW + 4;
  const start = ln.cmd || ln.prompt ? promptW : 0;
  const speed = ln.cmd || ln.prompt ? cmdSpeed : outSpeed;
  const typed = Math.round((full - start) / charW);
  const dur = Math.max(typed * speed, 0.001);
  const steps = [];
  for (let k = 0; k <= typed; k++) steps.push((start + k * charW).toFixed(1));
  steps[steps.length - 1] = (full + 2).toFixed(1);
  const typeAt = ln.prompt ? t + holdAtEnd : t;
  const id = `c${i}`;
  body += `
  <clipPath id="${id}"><rect x="${x0 - 2}" y="${y - lineH + 6}" height="${lineH}" width="0">
    <set attributeName="width" to="0" begin="loop.begin"/>
    <set attributeName="width" to="${start.toFixed(1)}" begin="loop.begin+${f(t)}s"/>
    <animate attributeName="width" values="${steps.join(";")}" calcMode="discrete" begin="loop.begin+${f(typeAt)}s" dur="${f(dur)}s" fill="freeze"/>
  </rect></clipPath>
  <text x="${x0}" y="${y}" textLength="${textW.toFixed(1)}" lengthAdjust="spacing" clip-path="url(#${id})" class="${ln.cmd || ln.prompt ? "cmd" : "out"}">${esc(ln.t)}</text>`;
  if (ln.prompt) {
    const xs = [];
    for (let k = 0; k <= 3; k++) xs.push((x0 + promptW + k * charW).toFixed(1));
    body += `
  <rect class="cursor" x="${xs[0]}" y="${y - font.curTop}" width="${charW}" height="${font.curH}" opacity="0">
    <set attributeName="opacity" to="0" begin="loop.begin"/>
    <set attributeName="x" to="${xs[0]}" begin="loop.begin"/>
    <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" begin="loop.begin+${f(t)}s" repeatCount="indefinite"/>
    <animate attributeName="x" values="${xs.join(";")}" calcMode="discrete" begin="loop.begin+${f(typeAt)}s" dur="${f(3 * cmdSpeed + 0.01)}s" fill="freeze"/>
  </rect>`;
    tail = typeAt + dur + afterCls;
  } else {
    t += dur + (ln.cmd ? afterCmd : afterOut);
  }
});
const cycle = f(tail);

const fontFace = fontFile
  ? `@font-face { font-family: 'Term'; src: url(data:font/woff2;base64,${fs.readFileSync(fontFile).toString("base64")}) format('woff2'); }\n      `
  : "";

const midY = scr.y + scr.h / 2;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="dcuzjr terminal">
  <defs>
    <radialGradient id="screen" cx="50%" cy="45%" r="75%">
      <stop offset="0" stop-color="#0b2412"/><stop offset="0.65" stop-color="#05140a"/><stop offset="1" stop-color="#010603"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="50%" r="72%">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.8"/>
    </radialGradient>
    <radialGradient id="glare" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.11"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="case" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#46463f"/><stop offset="0.5" stop-color="#2e2e2a"/><stop offset="1" stop-color="#1a1a18"/>
    </linearGradient>
    <linearGradient id="bevel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7a7a70" stop-opacity="0.7"/><stop offset="0.12" stop-color="#7a7a70" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#55554d"/><stop offset="1" stop-color="#2b2b27"/>
    </linearGradient>
    <linearGradient id="stand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c1c1a"/><stop offset="1" stop-color="#2f2f2b"/>
    </linearGradient>
    <radialGradient id="knob" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#6a6a61"/><stop offset="1" stop-color="#1e1e1b"/>
    </radialGradient>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="2" fill="#000" opacity="0.14"/>
    </pattern>
    <filter id="glow" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur stdDeviation="${fontFile ? 1.6 : 2.2}" result="blur"/>
      <feComponentTransfer in="blur" result="b"><feFuncA type="linear" slope="0.5"/></feComponentTransfer>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="line" x="-5%" y="-800%" width="110%" height="1700%"><feGaussianBlur stdDeviation="3"/></filter>
    <clipPath id="glass"><rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}"/></clipPath>
    <clipPath id="power"><rect x="${scr.x}" y="${midY - 1}" width="${scr.w}" height="2" rx="${scr.rx}">
      <animate attributeName="y" values="${midY - 1};${scr.y}" begin="0.45s" dur="0.32s" calcMode="spline" keySplines="0.2 0 0.2 1" fill="freeze"/>
      <animate attributeName="height" values="2;${scr.h}" begin="0.45s" dur="0.32s" calcMode="spline" keySplines="0.2 0 0.2 1" fill="freeze"/>
    </rect></clipPath>
    <style>
      ${fontFace}text { font-family: ${font.family}; font-size: ${fontSize}px; white-space: pre; font-variant-ligatures: none; }
      .cmd { fill: #b0ffc6; font-weight: ${fontFile ? "normal" : "bold"}; }
      .out { fill: #5cff85; }
      .cursor { fill: #b0ffc6; }
      .badge { font-family: "Segoe UI", Helvetica, Arial, sans-serif; font-size: 13px; font-weight: bold; letter-spacing: 4px; fill: #c9c9bd; }
    </style>
  </defs>
  <rect width="0" height="0"><animate id="loop" attributeName="width" from="0" to="0" begin="0s;loop.end" dur="${cycle}s"/></rect>

  <!-- stand -->
  <path d="M 385 596 L 515 596 L 540 630 L 360 630 Z" fill="url(#stand)"/>
  <ellipse cx="${W / 2}" cy="633" rx="190" ry="11" fill="#262623"/>
  <ellipse cx="${W / 2}" cy="631" rx="186" ry="8" fill="#34342f"/>

  <!-- case -->
  <rect x="6" y="6" width="${W - 12}" height="594" rx="34" fill="url(#case)"/>
  <rect x="7" y="7" width="${W - 14}" height="592" rx="33" fill="none" stroke="url(#bevel)" stroke-width="2"/>
  <rect x="${scr.x - 8}" y="${scr.y - 8}" width="${scr.w + 16}" height="${scr.h + 16}" rx="${scr.rx + 6}" fill="#0b0b0a"/>
  <rect x="${scr.x - 8}" y="${scr.y - 8}" width="${scr.w + 16}" height="${scr.h + 16}" rx="${scr.rx + 6}" fill="none" stroke="#55554c" stroke-opacity="0.45" stroke-width="1.5"/>

  <!-- chin: knobs, badge, power light -->
  <circle cx="70" cy="566" r="10" fill="url(#knob)"/><line x1="70" y1="559" x2="70" y2="564" stroke="#9a9a8e" stroke-width="2"/>
  <circle cx="102" cy="566" r="10" fill="url(#knob)"/><line x1="107" y1="561" x2="104" y2="564" stroke="#9a9a8e" stroke-width="2"/>
  <rect x="${W / 2 - 70}" y="553" width="140" height="26" rx="4" fill="url(#plate)" stroke="#61615a" stroke-width="1"/>
  <text class="badge" x="${W / 2 + 2}" y="571" text-anchor="middle">DCUZJR</text>
  <circle cx="${W - 70}" cy="566" r="5" fill="#173a20">
    <set attributeName="fill" to="#3dff6e" begin="0.1s"/>
    <animate attributeName="opacity" values="1;0.65;1" dur="2.4s" begin="0.1s" repeatCount="indefinite"/>
  </circle>
  <circle cx="${W - 70}" cy="566" r="9" fill="#3dff6e" opacity="0" filter="url(#line)">
    <set attributeName="opacity" to="0.35" begin="0.1s"/>
  </circle>

  <!-- screen, switched off -->
  <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="#0d130f"/>

  <!-- screen, switched on -->
  <g clip-path="url(#power)">
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="url(#screen)"/>
    <g filter="url(#glow)">${body}
    </g>
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="url(#scan)"/>
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="#33ff66" opacity="0.02">
      <animate attributeName="opacity" values="0.02;0.035;0.02;0.028;0.02" dur="3.7s" repeatCount="indefinite"/>
    </rect>
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="#d9ffe3" opacity="0">
      <animate attributeName="opacity" values="0;0.22;0" begin="0.6s" dur="0.5s" fill="freeze"/>
    </rect>
  </g>

  <!-- power-on line -->
  <rect x="${W / 2}" y="${midY - 1.5}" width="0" height="3" fill="#e6fff0" opacity="0">
    <set attributeName="opacity" to="1" begin="0.15s"/>
    <animate attributeName="x" values="${W / 2};${scr.x + 10}" begin="0.15s" dur="0.3s" calcMode="spline" keySplines="0.3 0 0.2 1" fill="freeze"/>
    <animate attributeName="width" values="0;${scr.w - 20}" begin="0.15s" dur="0.3s" calcMode="spline" keySplines="0.3 0 0.2 1" fill="freeze"/>
    <animate attributeName="opacity" values="1;0" begin="0.5s" dur="0.35s" fill="freeze"/>
  </rect>
  <rect x="${W / 2}" y="${midY - 4}" width="0" height="8" fill="#7dffa0" opacity="0" filter="url(#line)">
    <set attributeName="opacity" to="0.8" begin="0.15s"/>
    <animate attributeName="x" values="${W / 2};${scr.x + 10}" begin="0.15s" dur="0.3s" calcMode="spline" keySplines="0.3 0 0.2 1" fill="freeze"/>
    <animate attributeName="width" values="0;${scr.w - 20}" begin="0.15s" dur="0.3s" calcMode="spline" keySplines="0.3 0 0.2 1" fill="freeze"/>
    <animate attributeName="opacity" values="0.8;0" begin="0.5s" dur="0.35s" fill="freeze"/>
  </rect>

  <!-- curved glass: dark edges, glare, sheen -->
  <g clip-path="url(#glass)">
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="url(#vignette)"/>
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="none" stroke="#000" stroke-opacity="0.55" stroke-width="22" filter="url(#soft)"/>
    <ellipse cx="250" cy="105" rx="280" ry="95" fill="url(#glare)" transform="rotate(-10 250 105)"/>
    <rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" rx="${scr.rx}" fill="url(#sheen)"/>
  </g>
</svg>
`;
fs.writeFileSync(out, svg);
console.log("written", out, "cycle", cycle + "s", "bytes", svg.length);
