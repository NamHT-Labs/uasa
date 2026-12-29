// Who says what to whom, and in which order.

import { KINDS, chip, escape, page, round, textWidth, toneClass, wrap } from './theme.mjs';

const HEAD = 58;
const ROW = 46;

export function drawSequence(spec) {
  const people = spec.participants.map((p) => {
    const title = wrap(p.label, 150, 13.5, 620, 2).lines;
    const sub = p.sub ? wrap(p.sub, 150, 11.5, 400, 1).lines : [];
    return { kind: 'service', ...p, title, subLines: sub, width: Math.max(118, Math.max(...title.map((t) => textWidth(t, 13.5, 620)), ...sub.map((t) => textWidth(t, 11.5))) + 60) };
  });
  const at = new Map(people.map((p, i) => [p.id, i]));

  // Distances: enough for the boxes, and for the text of every message.
  const gaps = people.slice(1).map((p, i) => (people[i].width + p.width) / 2 + 34);
  const messages = [];
  const collect = (steps) => steps.forEach((step) => (step.frame ? [collect(step.steps), ...(step.else ?? []).map((branch) => collect(branch.steps))] : step.from && messages.push(step)));
  collect(spec.steps);
  const need = (message) => {
    const lines = wrap(message.label, 230, 12, 500, 3).lines;
    return Math.max(...lines.map((line) => textWidth(line, 12, 500))) + 34;
  };
  for (const message of [...messages].sort((a, b) => Math.abs(at.get(a.from) - at.get(a.to)) - Math.abs(at.get(b.from) - at.get(b.to)))) {
    const [low, high] = [at.get(message.from), at.get(message.to)].sort((a, b) => a - b);
    if (low === high) {
      if (low < gaps.length) gaps[low] = Math.max(gaps[low], need(message) + 40);
      continue;
    }
    const has = gaps.slice(low, high).reduce((sum, gap) => sum + gap, 0);
    const missing = need(message) - has;
    if (missing > 0) for (let i = low; i < high; i++) gaps[i] += missing / (high - low);
  }
  const x = [people[0].width / 2 + 10];
  gaps.forEach((gap, i) => x.push(x[i] + gap));
  const selfAtEnd = messages.filter((m) => m.from === m.to && at.get(m.from) === people.length - 1).map((m) => need(m) + 20);
  const width = x.at(-1) + Math.max(people.at(-1).width / 2 + 10, ...selfAtEnd);

  const back = [];
  const front = [];
  const open = new Map(); // active participants: where their bars began
  const bars = [];
  let y = HEAD + 26;

  const text = (lines, cx, bottom, tone, anchor = 'middle') => lines.map((line, i) => {
    const w = textWidth(line, 12, 500) + 10;
    const top = bottom - (lines.length - i) * 15;
    const left = anchor === 'middle' ? cx - w / 2 : cx - 5;
    return `<rect class="pill" x="${round(left)}" y="${round(top)}" width="${round(w)}" height="15" rx="4"/><text class="edge-label" style="font-size:12px${tone === 'danger' ? ';fill:var(--rose)' : tone === 'success' ? ';fill:var(--green)' : ''}" text-anchor="${anchor}" x="${round(cx)}" y="${round(top + 12)}">${escape(line)}</text>`;
  }).join('');

  const draw = (steps, depth) => {
    for (const step of steps) {
      if (step.frame) {
        const inset = 8 + depth * 9;
        const top = y;
        const parts = [{ label: step.label, steps: step.steps }, ...(step.else ?? [])];
        const lines = [];
        parts.forEach((part, i) => {
          if (i > 0) lines.push(`<path class="life" d="M${inset} ${round(y)}H${round(width - inset)}"/>`);
          const badge = i === 0 ? textWidth(step.frame, 11, 650) + 16 : 0;
          if (i === 0) lines.push(`<rect x="${inset}" y="${round(top)}" width="${round(badge)}" height="20" rx="6" style="fill:var(--amber-t)"/><text class="group-label" x="${inset + 8}" y="${round(top + 14)}" style="fill:var(--amber);text-transform:none;font-size:11px">${escape(step.frame)}</text>`);
          lines.push(`<text class="sub soft" x="${round(inset + badge + 8)}" y="${round(y + 14.5)}">[${escape(part.label ?? 'otherwise')}]</text>`);
          y += 28;
          draw(part.steps, depth + 1);
          y -= 12;
        });
        back.push(`<rect class="group" x="${inset}" y="${round(top)}" width="${round(width - inset * 2)}" height="${round(y - top)}" rx="10" style="fill:none"/>`, ...lines);
        y += 16;
        continue;
      }
      if (step.note) {
        const over = (step.over ?? [people[0].id]).map((id) => x[at.get(id)]);
        const lines = wrap(step.note, 250, 11.5, 400, 4).lines;
        const w = Math.max(Math.max(...over) - Math.min(...over) + 90, Math.max(...lines.map((line) => textWidth(line, 11.5))) + 24);
        const cx = Math.min(Math.max((Math.max(...over) + Math.min(...over)) / 2, w / 2 + 2), width - w / 2 - 2);
        front.push(`<rect x="${round(cx - w / 2)}" y="${round(y)}" width="${round(w)}" height="${lines.length * 15 + 12}" rx="7" style="fill:var(--amber-t);stroke:var(--amber);stroke-width:.8"/>${lines.map((line, i) => `<text class="sub" text-anchor="middle" x="${round(cx)}" y="${round(y + 18 + i * 15)}">${escape(line)}</text>`).join('')}`);
        y += lines.length * 15 + 28;
        continue;
      }
      const [a, b] = [x[at.get(step.from)], x[at.get(step.to)]];
      const tone = toneClass(step.tone ?? (step.kind === 'async' ? 'async' : 'normal'));
      const lines = wrap(step.label, 230, 12, 500, 3).lines;
      const dash = step.kind === 'return' ? ' style="stroke-dasharray:3 4"' : '';
      if (a === b) {
        front.push(`<path class="edge ${tone}" d="M${round(a + 5)} ${round(y + 4)}h26q8 0 8 8v8q0 8-8 8h-18"/><path class="arrow ${tone}" d="M${round(a + 6)} ${round(y + 28)}l9-4.4v8.8z"/>${text(lines, a + 48, y + 8 + lines.length * 7.5 + 8, tone, 'start')}`);
        y += Math.max(ROW, lines.length * 15 + 26);
        continue;
      }
      y += lines.length * 15 - 9;
      const right = b > a ? 1 : -1;
      if (step.kind === 'return' && open.has(step.from)) {
        bars.push([step.from, open.get(step.from), y + 4]);
        open.delete(step.from);
      }
      front.push(`<path class="edge ${tone}"${dash} d="M${round(a + right * 5)} ${round(y)}H${round(b - right * 12)}"/><path class="arrow ${tone}" d="M${round(b - right * 5)} ${round(y)}l${-9 * right}-4.4v8.8z"/>${text(lines, (a + b) / 2, y - 5, tone)}`);
      if (step.kind !== 'return' && step.kind !== 'async' && !open.has(step.to)) open.set(step.to, y - 4);
      y += 34;
    }
  };
  draw(spec.steps, 0);
  for (const [id, from] of open) bars.push([id, from, Math.min(from + 30, y - 6)]);

  const bottom = y + 6;
  const life = people.map((p, i) => `<path class="life" d="M${round(x[i])} ${HEAD}V${round(bottom)}"/>`);
  const active = bars.map(([id, from, to]) => `<rect x="${round(x[at.get(id)] - 5)}" y="${round(from)}" width="10" height="${round(Math.max(12, to - from))}" rx="4" style="fill:var(--${KINDS[people[at.get(id)].kind][0]}-t);stroke:var(--${KINDS[people[at.get(id)].kind][0]});stroke-width:1.1"/>`);
  const heads = people.map((p, i) => {
    const left = x[i] - p.width / 2;
    const block = p.title.length * 16 + p.subLines.length * 14;
    let line = (HEAD - 8 - block) / 2 + 12;
    const texts = [...p.title.map((t) => ['label', t, 16]), ...p.subLines.map((t) => ['sub soft', t, 14])].map(([c, t, h]) => {
      const out = `<text class="${c}" x="${round(left + 44)}" y="${round(line)}">${escape(t)}</text>`;
      line += h;
      return out;
    });
    return `<g class="node" data-id="${escape(p.id)}"><rect class="shadow" x="${round(left + 1)}" y="3" width="${round(p.width)}" height="${HEAD - 8}" rx="11"/><rect class="card" x="${round(left)}" y="0" width="${round(p.width)}" height="${HEAD - 8}" rx="11"/>${chip(p.kind, left + 10, (HEAD - 8 - 26) / 2)}${texts.join('')}</g>`;
  });
  return { svg: page({ ...spec, width, height: bottom, body: [...life, ...back, ...active, ...front, ...heads].join('\n') }), problems: [], crossings: 0 };
}
