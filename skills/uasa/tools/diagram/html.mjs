// One file that opens anywhere: zoom, focus on a box, light and dark, export. No network, no libraries.

import { createHash } from 'node:crypto';
import { escape } from './theme.mjs';

const SCRIPT = `
const stage = document.getElementById('stage');
const svg = stage.querySelector('svg');
const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
let view = { x: 0, y: 0, k: 1 };
const show = () => (svg.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')');
const fit = () => {
  const k = Math.min(stage.clientWidth / W, stage.clientHeight / H, 1.4);
  view = { k, x: (stage.clientWidth - W * k) / 2, y: Math.max(0, (stage.clientHeight - H * k) / 2) };
  show();
};
const zoom = (factor, x, y) => {
  const k = Math.min(6, Math.max(0.1, view.k * factor));
  view = { k, x: x - ((x - view.x) * k) / view.k, y: y - ((y - view.y) * k) / view.k };
  show();
};
stage.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY); }, { passive: false });
let drag = null;
stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: false }; });
addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
  drag.moved = true; stage.classList.add('moving');
  view.x += e.clientX - drag.x; view.y += e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; show();
});
let focused = null;
const focus = (id) => {
  focused = id === focused ? null : id;
  const links = [...svg.querySelectorAll('.link')];
  const near = new Set([focused]);
  links.forEach((l) => { if (l.dataset.from === focused) near.add(l.dataset.to); if (l.dataset.to === focused) near.add(l.dataset.from); });
  links.forEach((l) => l.classList.toggle('faded', !!focused && l.dataset.from !== focused && l.dataset.to !== focused));
  svg.querySelectorAll('.node').forEach((n) => n.classList.toggle('faded', !!focused && links.length > 0 && !near.has(n.dataset.id)));
};
addEventListener('pointerup', (e) => {
  if (drag && !drag.moved) { const node = e.target.closest?.('.node[data-id]'); if (node) focus(node.dataset.id); else if (focused && stage.contains(e.target)) focus(focused); }
  drag = null; stage.classList.remove('moving');
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && focused) focus(focused); if (e.key === '0') fit(); if (e.key === '+') zoom(1.2, innerWidth / 2, innerHeight / 2); if (e.key === '-') zoom(1 / 1.2, innerWidth / 2, innerHeight / 2); });
addEventListener('resize', fit);
const isDark = () => (svg.dataset.theme ? svg.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
document.getElementById('fit').onclick = fit;
document.getElementById('theme').onclick = () => { const next = isDark() ? 'light' : 'dark'; svg.dataset.theme = next; document.documentElement.style.colorScheme = next; };
const save = (blob, end) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (document.title.replace(/[^\\p{L}\\p{N}]+/gu, '-').toLowerCase() || 'diagram') + end; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const source = () => { const copy = svg.cloneNode(true); copy.removeAttribute('style'); copy.querySelectorAll('.faded').forEach((n) => n.classList.remove('faded')); return new XMLSerializer().serializeToString(copy); };
document.getElementById('svg').onclick = () => save(new Blob([source()], { type: 'image/svg+xml' }), '.svg');
document.getElementById('png').onclick = () => {
  const image = new Image();
  image.onload = () => { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2); g.drawImage(image, 0, 0, W, H); c.toBlob((b) => save(b, '.png')); };
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source().replace('class="uasa"', 'class="uasa" data-theme="' + (isDark() ? 'dark' : 'light') + '"').replace(/( data-theme="[a-z]+")(.*?) data-theme="[a-z]+"/, '$1$2'));
};
fit();
`;
/** The browser runs exactly this script and nothing else, whatever a description contains. */
const ALLOWED = `sha256-${createHash('sha256').update(SCRIPT).digest('base64')}`;

export const wrapHtml = (spec, svg) => `<!doctype html>
<html lang="${escape(spec.language ?? 'en')}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src '${ALLOWED}'; img-src data: blob:; base-uri 'none'; form-action 'none'">
<title>${escape(spec.title)}</title>
<style>
:root{color-scheme:light dark}
html,body{height:100%;margin:0}
body{background:light-dark(#fbfcfe,#0f141b);font:13px ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
#stage{position:absolute;inset:0;overflow:hidden;cursor:grab;touch-action:none}
#stage.moving{cursor:grabbing}
#stage svg{position:absolute;left:0;top:0;transform-origin:0 0;background:none}
nav{position:fixed;right:14px;top:14px;display:flex;gap:6px}
button{font:inherit;color:light-dark(#16202e,#e8edf4);background:light-dark(#fff,#171e28);border:1px solid light-dark(#dbe1ea,#2c3645);border-radius:8px;padding:6px 11px;cursor:pointer}
button:hover{border-color:light-dark(#8290a3,#7d8ba0)}
button:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
@media print{nav{display:none}body{overflow:visible}#stage,#stage svg{position:static;transform:none!important}}
</style>
</head>
<body>
<div id="stage">${svg}</div>
<nav aria-label="Diagram"><button id="fit">Fit</button><button id="theme">Light / dark</button><button id="svg">SVG</button><button id="png">PNG</button></nav>
<script>${SCRIPT}</script>
</body>
</html>
`;
