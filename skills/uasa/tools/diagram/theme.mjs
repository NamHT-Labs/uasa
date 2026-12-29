// Colours, icons and text measurement. Every kind differs by icon and name too, never by colour alone.

/** [accent light, accent dark, tint light, tint dark] */
const HUES = {
  slate: ['#475569', '#a3b1c6', '#eef2f7', '#222b38'],
  blue: ['#2563eb', '#7fb0ff', '#e8f0fe', '#16294d'],
  indigo: ['#4f46e5', '#a5a8ff', '#ecebfe', '#262452'],
  violet: ['#7c3aed', '#c4a5ff', '#f2ebfe', '#321f56'],
  green: ['#0f8a5f', '#5fd6a8', '#e3f6ee', '#0f3a2c'],
  teal: ['#0d8a8f', '#5ed3d6', '#e0f5f5', '#0d383a'],
  amber: ['#b45309', '#f6bd60', '#fdf1dd', '#43300f'],
  rose: ['#d02f55', '#ff93ab', '#fde9ee', '#4a1826'],
  pink: ['#b5279b', '#f59ae3', '#fbe8f7', '#45163c'],
  stone: ['#6b635b', '#c2b8ad', '#f3f0ec', '#322d28'],
};

const ICONS = {
  user: '<circle cx="8" cy="5" r="2.6"/><path d="M2.8 13.6c.5-3 2.6-4.4 5.2-4.4s4.7 1.4 5.2 4.4"/>',
  window: '<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.8"/><path d="M1.8 6h12.4M4 4.45h.01M6 4.45h.01"/>',
  server: '<rect x="2.2" y="2.2" width="11.6" height="4.9" rx="1.3"/><rect x="2.2" y="8.9" width="11.6" height="4.9" rx="1.3"/><path d="M4.7 4.65h.01M4.7 11.35h.01"/>',
  gear: '<circle cx="8" cy="8" r="2.3"/><path d="M8 1.7v2M8 12.3v2M1.7 8h2M12.3 8h2M3.5 3.5l1.4 1.4M11.1 11.1l1.4 1.4M12.5 3.5l-1.4 1.4M4.9 11.1l-1.4 1.4"/>',
  database: '<ellipse cx="8" cy="3.7" rx="5.4" ry="2"/><path d="M2.6 3.7v8.6c0 1.1 2.4 2 5.4 2s5.4-.9 5.4-2V3.7M2.6 8c0 1.1 2.4 2 5.4 2s5.4-.9 5.4-2"/>',
  bolt: '<path d="M9 1.6 3.4 9h4l-.6 5.4L12.6 7h-4z"/>',
  queue: '<rect x="1.6" y="4.3" width="3.4" height="7.4" rx=".9"/><rect x="6.3" y="4.3" width="3.4" height="7.4" rx=".9"/><path d="M11.6 8h3M13.2 6.4 14.8 8l-1.6 1.6"/>',
  cloud: '<path d="M4.5 12.6a3 3 0 0 1-.3-6 4 4 0 0 1 7.7 1 2.6 2.6 0 0 1-.4 5z"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2M8 9.8v1.6"/>',
  spark: '<path d="M7 2.2 8.3 6 12 7.3 8.3 8.6 7 12.4 5.7 8.6 2 7.3 5.7 6zM12.4 10.4l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/>',
  file: '<path d="M4 1.9h5.2L12.5 5v9.1H4zM9 1.9V5.2h3.4M6.2 8.3h4M6.2 11h4"/>',
  branch: '<path d="M8 1.7 14.3 8 8 14.3 1.7 8zM8 5v3.2M8 10.7h.01"/>',
  check: '<circle cx="8" cy="8" r="6.2"/><path d="m5.2 8.2 2 2 3.7-4.2"/>',
  stop: '<circle cx="8" cy="8" r="6.2"/><path d="m5.7 5.7 4.6 4.6M10.3 5.7l-4.6 4.6"/>',
  dot: '<circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="2"/>',
  table: '<rect x="2" y="2.6" width="12" height="10.8" rx="1.5"/><path d="M2 6.2h12M6.5 6.2v7.2"/>',
};

export const KINDS = {
  person: ['slate', 'user', 'Person'],
  client: ['blue', 'window', 'Interface'],
  service: ['indigo', 'server', 'Service'],
  module: ['indigo', 'branch', 'Module'],
  worker: ['violet', 'gear', 'Worker or job'],
  store: ['green', 'database', 'Data store'],
  cache: ['teal', 'bolt', 'Cache'],
  queue: ['amber', 'queue', 'Queue or events'],
  external: ['stone', 'cloud', 'Outside system'],
  security: ['rose', 'lock', 'Protection'],
  ai: ['pink', 'spark', 'AI model or agent'],
  document: ['stone', 'file', 'Document'],
  step: ['blue', 'gear', 'Step'],
  decision: ['amber', 'branch', 'Decision'],
  state: ['indigo', 'dot', 'State'],
  done: ['green', 'check', 'Good end'],
  failed: ['rose', 'stop', 'Bad end'],
  table: ['green', 'table', 'Table'],
};

export const TONES = { normal: 'Call or flow', async: 'Later, by event', danger: 'Refusal or failure', success: 'Success' };

/** Only a known tone becomes part of an attribute. */
export const toneClass = (tone) => (Object.hasOwn(TONES, tone ?? '') ? tone : 'normal');

export const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const NARROW = new Set("iljtfrI.,:;|!'()[]{} ");
const WIDE = new Set('mwMW@%&—…');
/** Width in pixels, a little generous, because every system brings another font. */
export function textWidth(text, size, weight = 400) {
  let units = 0;
  for (const c of String(text)) {
    if (/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60]|\p{Extended_Pictographic}/u.test(c)) units += 1.02;
    else if (/\p{Mark}/u.test(c)) continue;
    else if (NARROW.has(c)) units += 0.31;
    else if (WIDE.has(c)) units += 0.87;
    else if (/\p{Lu}|\d/u.test(c)) units += 0.655;
    else units += 0.555;
  }
  return units * size * (weight >= 600 ? 1.05 : 1);
}

/** Breaks at spaces; the last line that is allowed ends with an ellipsis if there is more. */
export function wrap(text, maxWidth, size, weight, maxLines = 3) {
  const lines = [''];
  for (const word of String(text).trim().split(/\s+/)) {
    const candidate = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (textWidth(candidate, size, weight) <= maxWidth || !lines.at(-1)) lines[lines.length - 1] = candidate;
    else lines.push(word);
  }
  if (lines.length <= maxLines) return { lines, cut: false };
  return { lines: [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]} …`], cut: true };
}

const variables = (dark) => {
  const base = dark
    ? { bg: '#0f141b', dots: '#1d2530', card: '#171e28', line: '#2c3645', ink: '#e8edf4', soft: '#9aa7b8', edge: '#7d8ba0', group: '#131a23', shadow: '#00000066' }
    : { bg: '#fbfcfe', dots: '#e6eaf1', card: '#ffffff', line: '#dbe1ea', ink: '#16202e', soft: '#5b6878', edge: '#8290a3', group: '#f3f6fa', shadow: '#1b2a4414' };
  const hues = Object.entries(HUES).flatMap(([name, [al, ad, tl, td]]) => [`--${name}:${dark ? ad : al}`, `--${name}-t:${dark ? td : tl}`]);
  return [...Object.entries(base).map(([key, value]) => `--${key}:${value}`), ...hues].join(';');
};

export const style = `
svg.uasa{${variables(false)};font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;background:var(--bg)}
@media (prefers-color-scheme:dark){svg.uasa:not([data-theme=light]){${variables(true)}}}
svg.uasa[data-theme=dark]{${variables(true)}}
.uasa text{fill:var(--ink)}
.uasa .soft{fill:var(--soft)}
.uasa .title{font-size:21px;font-weight:680;letter-spacing:-.2px}
.uasa .subtitle{font-size:13px}
.uasa .label{font-size:13.5px;font-weight:620}
.uasa .sub{font-size:11.5px}
.uasa .card{fill:var(--card);stroke:var(--line);stroke-width:1}
.uasa .shadow{fill:var(--shadow)}
.uasa .group{fill:var(--group);stroke:var(--line);stroke-width:1.2;stroke-dasharray:5 4}
.uasa .group-label{font-size:11.5px;font-weight:650;letter-spacing:.5px;text-transform:uppercase}
.uasa .edge{fill:none;stroke:var(--edge);stroke-width:1.6}
.uasa .edge.async{stroke-dasharray:6 5}
.uasa .edge.danger{stroke:var(--rose)}
.uasa .edge.success{stroke:var(--green)}
.uasa .arrow{fill:var(--edge)}
.uasa .arrow.danger{fill:var(--rose)}
.uasa .arrow.success{fill:var(--green)}
.uasa .edge-label{font-size:11.5px;font-weight:500}
.uasa .pill{fill:var(--bg);stroke:none}
.uasa .icon{fill:none;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.uasa .mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px}
.uasa .life{stroke:var(--line);stroke-width:1.3;stroke-dasharray:4 4}
.uasa .faded{opacity:.14}
.uasa .node,.uasa .link{transition:opacity .15s}
`.trim();

/** The square with the icon of a kind. */
export function chip(kind, x, y, size = 26) {
  const [hue, icon] = KINDS[kind];
  const scale = (size * 0.62) / 16;
  const inset = (size - 16 * scale) / 2;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="7" style="fill:var(--${hue}-t)"/><g class="icon" style="stroke:var(--${hue})" transform="translate(${round(x + inset)} ${round(y + inset)}) scale(${round(scale)})">${ICONS[icon]}</g>`;
}

export const round = (value) => Math.round(value * 100) / 100;

/** Frame, title and legend around a finished drawing. */
export function page({ title, subtitle, width, height, body, legend = [] }) {
  const margin = 32;
  const lines = subtitle ? wrap(subtitle, Math.max(width, 420), 13, 400, 3).lines : [];
  const head = 34 + lines.length * 18 + 16;
  const minimum = Math.max(textWidth(title, 21, 680), ...lines.map((line) => textWidth(line, 13)), 320);
  const inner = Math.max(width, minimum);

  let x = 0;
  let row = 0;
  const items = legend.map((item) => {
    const w = (item.kind ? 24 : 34) + textWidth(item.text, 11.5) + 20;
    if (x + w > inner && x > 0) [x, row] = [0, row + 1];
    const at = { x, y: row * 24 };
    x += w;
    return item.kind
      ? `<g transform="translate(${round(at.x)} ${at.y})">${chip(item.kind, 0, 0, 18)}<text class="sub soft" x="24" y="13">${escape(item.text)}</text></g>`
      : `<g transform="translate(${round(at.x)} ${at.y})"><path class="edge ${toneClass(item.tone)}" d="M0 9H24"/><path class="arrow ${toneClass(item.tone)}" d="M28 9l-7-3.6v7.2z"/><text class="sub soft" x="34" y="13">${escape(item.text)}</text></g>`;
  });
  const foot = items.length ? (row + 1) * 24 + 18 : 0;
  const W = Math.ceil(inner + margin * 2);
  const H = Math.ceil(head + height + foot + margin * 2);
  const left = margin + (inner - width) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="uasa" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">${escape(title)}</title><desc id="d">${escape(subtitle ?? title)}</desc>
<style>${style}</style>
<defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" style="fill:var(--dots)"/></pattern></defs>
<rect width="${W}" height="${H}" style="fill:var(--bg)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
<text class="title" x="${margin}" y="${margin + 18}">${escape(title)}</text>
${lines.map((line, i) => `<text class="subtitle soft" x="${margin}" y="${margin + 41 + i * 18}">${escape(line)}</text>`).join('')}
<g transform="translate(${round(left)} ${margin + head})">
${body}
</g>
${items.length ? `<g transform="translate(${margin} ${round(margin + head + height + 24)})">${items.join('')}</g>` : ''}
</svg>
`;
}
