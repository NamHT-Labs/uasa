// Plans and histories: lanes with bars and moments on one scale.

import { KINDS, chip, escape, page, round, textWidth, wrap } from './theme.mjs';

const DAY = 86_400_000;
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const number = (value) => (isDate(value) ? Date.parse(`${value}T00:00:00Z`) / DAY : Number(value));

/** Ticks at round distances: weeks and months for dates, 1, 2, 5, 10 ... for numbers. */
function ticks(low, high, dates, unit) {
  const steps = dates ? [1, 7, 14, 30.4375, 91.3125, 365.25] : [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  const step = steps.find((s) => (high - low) / s <= 13) ?? steps.at(-1);
  const list = [];
  if (dates && step > 20) {
    const at = new Date(low * DAY);
    at.setUTCDate(1);
    const months = Math.round(step / 30.4375);
    for (; at.getTime() / DAY <= high; at.setUTCMonth(at.getUTCMonth() + months)) if (at.getTime() / DAY >= low) list.push([at.getTime() / DAY, at.toISOString().slice(0, 7)]);
  } else for (let value = dates ? low : Math.ceil(low / step) * step; value <= high + 1e-9; value += step) list.push([value, dates ? new Date(value * DAY).toISOString().slice(5, 10) : `${unit ? `${unit} ` : ''}${value}`]);
  return list;
}

export function drawTimeline(spec) {
  const all = spec.lanes.flatMap((lane) => lane.items).flatMap((item) => (item.at !== undefined ? [item.at] : [item.from, item.to]));
  const dates = all.some(isDate);
  const [low, high] = [Math.min(...all.map(number)), Math.max(...all.map(number))];
  const span = Math.max(high - low, 1);
  const names = spec.lanes.map((lane) => wrap(lane.label, 150, 13, 620, 2).lines);
  const left = Math.max(...names.flat().map((name) => textWidth(name, 13, 620))) + 52;
  const inner = Math.max(640, Math.min(980, span * (dates ? 12 : 78)));
  const x = (value) => left + ((number(value) - low) / span) * inner;

  const parts = [];
  let y = 34;
  const moments = [];
  spec.lanes.forEach((lane, i) => {
    const kind = lane.kind ?? 'step';
    const rows = []; // right ends, so that overlapping bars move into a new row
    const items = [...lane.items].sort((a, b) => number(a.at ?? a.from) - number(b.at ?? b.from)).map((item) => {
      const start = x(item.at ?? item.from);
      const barWidth = item.at !== undefined ? 0 : Math.max(10, x(item.to) - start - 4);
      const text = textWidth(item.label, 11.5, 560) + 18;
      const inside = barWidth >= text;
      const end = item.at !== undefined ? start + 12 + text : start + (inside ? barWidth : barWidth + text);
      let row = rows.findIndex((right) => right + 8 <= start);
      if (row < 0) row = rows.push(0) - 1;
      rows[row] = end;
      return { ...item, start, barWidth, inside, row };
    });
    const height = Math.max(rows.length * 34 + 16, names[i].length * 16 + 22, 50);
    if (i % 2 === 0) parts.push(`<rect x="0" y="${y}" width="LANE" height="${height}" rx="10" style="fill:var(--group)"/>`);
    parts.push(chip(kind, 10, y + height / 2 - 13), ...names[i].map((name, n) => `<text class="label" style="font-size:13px" x="46" y="${round(y + height / 2 - (names[i].length - 1) * 8 + n * 16 + 4.5)}">${escape(name)}</text>`));
    for (const item of items) {
      const hue = KINDS[item.kind ?? kind][0];
      const top = y + (height - rows.length * 34) / 2 + item.row * 34 + 4;
      if (item.at !== undefined) moments.push(`<g class="node"><path d="M${round(item.start)} ${round(top + 4)}l9 9-9 9-9-9z" style="fill:var(--${hue})"/><text class="sub" style="font-weight:600" x="${round(item.start + 15)}" y="${round(top + 17)}">${escape(item.label)}</text></g>`);
      else moments.push(`<g class="node">${item.detail ? `<title>${escape(item.detail)}</title>` : ''}<rect x="${round(item.start)}" y="${round(top)}" width="${round(item.barWidth)}" height="26" rx="8" style="fill:var(--${hue}-t);stroke:var(--${hue});stroke-width:1.2"/><text class="sub" style="font-weight:560" x="${round(item.inside ? item.start + 9 : item.start + item.barWidth + 7)}" y="${round(top + 17)}">${escape(item.label)}</text></g>`);
    }
    y += height + 6;
  });
  const lines = ticks(low, high, dates, spec.unit).map(([value, label]) => `<path class="life" d="M${round(left + ((value - low) / span) * inner)} 24V${y}"/><text class="sub soft" text-anchor="middle" x="${round(left + ((value - low) / span) * inner)}" y="14">${escape(label)}</text>`);
  const reach = Math.max(...moments.map(() => 0), ...spec.lanes.flatMap((lane) => lane.items).map((item) => (item.at !== undefined ? x(item.at) + 24 : x(item.to)) + (item.at !== undefined || x(item.to) - x(item.from) < textWidth(item.label, 11.5, 560) + 22 ? textWidth(item.label, 11.5, 560) + 12 : 0)));
  const full = Math.max(left + inner + 20, reach + 10);
  parts.forEach((part, i) => (parts[i] = part.replace('"LANE"', `"${round(full)}"`)));
  return { svg: page({ ...spec, width: full, height: y, body: [...parts.filter((p) => p.startsWith('<rect x="0"')), ...lines, ...parts.filter((p) => !p.startsWith('<rect x="0"')), ...moments].join('\n') }), problems: [], crossings: 0 };
}
