// Boxes and lines: architecture, workflow, data flow, states, tables.

import { layout, placeLabels, problems } from './layout.mjs';
import { KINDS, TONES, chip, escape, page, round, textWidth, toneClass, wrap } from './theme.mjs';

const arrowHead = ([x, y], [fromX, fromY], tone) => {
  const angle = (Math.atan2(y - fromY, x - fromX) * 180) / Math.PI;
  return `<path class="arrow ${tone}" transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})" d="M0 0l-9-4.4v8.8z"/>`;
};

function measure(node) {
  if (node.columns) {
    const rows = node.columns.map((column) => ({ name: column.name, type: column.type ?? '', key: column.key ?? '' }));
    const names = Math.max(...rows.map((row) => textWidth(row.name, 11.5) * 1.12), 60);
    const types = Math.max(...rows.map((row) => textWidth(row.type, 11) * 1.02), 0);
    const width = Math.max(names + types + 76, textWidth(node.label, 13.5, 620) + 64, 190);
    return { ...node, rows, width, height: 46 + rows.length * 22 + 8 };
  }
  const title = wrap(node.label, 168, 13.5, 620, 3).lines;
  const sub = node.sub ? wrap(node.sub, 176, 11.5, 400, 3).lines : [];
  const text = Math.max(...title.map((line) => textWidth(line, 13.5, 620)), ...sub.map((line) => textWidth(line, 11.5)));
  return { ...node, title, subLines: sub, width: Math.max(132, text + 62), height: Math.max(52, title.length * 17 + sub.length * 15 + 22) };
}

function drawNode(node) {
  const [hue] = KINDS[node.kind];
  const { x, y, width, height } = node;
  const frame = `<rect class="shadow" x="${round(x + 1)}" y="${round(y + 3)}" width="${round(width)}" height="${round(height)}" rx="11"/><rect class="card" x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" rx="11"${node.focus ? ` style="stroke:var(--${hue});stroke-width:2"` : ''}/>`;
  let inner;
  if (node.rows) {
    const rows = node.rows.map((row, i) => {
      const at = y + 46 + i * 22;
      const key = row.key ? `<text class="sub" x="${round(x + 14)}" y="${round(at + 15)}" style="fill:var(--${row.key === 'PK' ? 'amber' : 'blue'});font-weight:650;font-size:9.5px">${escape(row.key)}</text>` : '';
      return `${i % 2 ? '' : `<rect x="${round(x + 6)}" y="${round(at)}" width="${round(width - 12)}" height="22" rx="4" style="fill:var(--group)"/>`}${key}<text class="mono" x="${round(x + 40)}" y="${round(at + 15)}">${escape(row.name)}</text><text class="sub soft" text-anchor="end" x="${round(x + width - 14)}" y="${round(at + 15)}">${escape(row.type)}</text>`;
    });
    inner = `${chip(node.kind, x + 10, y + 10)}<text class="label" x="${round(x + 46)}" y="${round(y + 28)}">${escape(node.label)}</text>${rows.join('')}`;
  } else {
    const block = node.title.length * 17 + node.subLines.length * 15;
    let line = y + (height - block) / 2 + 13;
    const texts = [];
    for (const text of node.title) [texts.push(`<text class="label" x="${round(x + 48)}" y="${round(line)}">${escape(text)}</text>`), (line += 17)];
    for (const text of node.subLines) [texts.push(`<text class="sub soft" x="${round(x + 48)}" y="${round(line - 1)}">${escape(text)}</text>`), (line += 15)];
    inner = chip(node.kind, x + 12, y + (height - 26) / 2) + texts.join('');
  }
  const hint = node.detail ? `<title>${escape(node.detail)}</title>` : '';
  return `<g class="node" data-id="${escape(node.id)}">${hint}${frame}${inner}</g>`;
}

const d = (curves) => curves.map(([a, b, c, e], i) => `${i === 0 ? `M${round(a[0])} ${round(a[1])}` : ''}C${[b, c, e].map((p) => `${round(p[0])} ${round(p[1])}`).join(' ')}`).join('');

function drawEdge(edge) {
  const tone = toneClass(edge.tone);
  const last = edge.curves.at(-1);
  // The line stops a little before the box, so that the tip of the arrow is sharp.
  const end = last[3];
  const angle = Math.atan2(end[1] - last[2][1], end[0] - last[2][0]);
  const short = [end[0] - Math.cos(angle) * 7, end[1] - Math.sin(angle) * 7];
  const curves = [...edge.curves.slice(0, -1), [last[0], last[1], [last[2][0] - Math.cos(angle) * 4, last[2][1] - Math.sin(angle) * 4], short]];
  // Beside the line, on the side away from where it goes.
  const many = (text, [x, y], [toX, toY], [farX, farY]) => {
    if (!text) return '';
    const side = Math.abs(toX - x) >= Math.abs(toY - y) ? [Math.sign(toX - x) * 13, farY < y ? 15 : -7] : [farX < x ? 11 : -11, Math.sign(toY - y) * 17];
    return `<text class="edge-label" text-anchor="middle" x="${round(x + side[0])}" y="${round(y + side[1])}" style="font-weight:680">${escape(text)}</text>`;
  };
  const table = edge.fromMany !== undefined || edge.toMany !== undefined;
  return `<g class="link" data-from="${escape(edge.from)}" data-to="${escape(edge.to)}"><path class="edge ${tone}" d="${d(table ? edge.curves : curves)}"/>${table ? '' : arrowHead(end, last[2], tone)}${table ? many(edge.fromMany, edge.curves[0][0], edge.curves[0][1], end) + many(edge.toMany, end, last[2], edge.curves[0][0]) : ''}</g>`;
}

const drawLabel = (edge) => {
  if (!edge.label_) return '';
  const { x, y, width, height } = edge.label_;
  const lines = edge.labelLines;
  return `<g class="link" data-from="${escape(edge.from)}" data-to="${escape(edge.to)}"><rect class="pill" x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" rx="6"/>${lines.map((line, i) => `<text class="edge-label soft" text-anchor="middle" x="${round(x + width / 2)}" y="${round(y + 13 + i * 14)}"${edge.tone === 'danger' ? ' style="fill:var(--rose)"' : edge.tone === 'success' ? ' style="fill:var(--green)"' : ''}>${escape(line)}</text>`).join('')}</g>`;
};

const drawLoop = (edge, node) => {
  const [x, y] = [node.x + node.width - 34, node.y];
  const text = edge.label ? `<text class="edge-label soft" text-anchor="middle" x="${round(x + 9)}" y="${round(y - 27)}">${escape(edge.label)}</text>` : '';
  return `<g class="link" data-from="${escape(node.id)}" data-to="${escape(node.id)}"><path class="edge ${toneClass(edge.tone)}" d="M${round(x)} ${round(y)}C${round(x - 6)} ${round(y - 28)} ${round(x + 26)} ${round(y - 28)} ${round(x + 19)} ${round(y - 7)}"/>${arrowHead([x + 18, y], [x + 21, y - 12], toneClass(edge.tone))}${text}</g>`;
};

export function drawFlow(spec) {
  const nodes = spec.nodes.map((node) => measure({ kind: spec.type === 'erd' ? 'table' : spec.type === 'states' ? 'state' : 'service', ...node }));
  const edges = (spec.edges ?? []).map((edge) => {
    if (!edge.label) return edge;
    if (edge.from === edge.to) return { ...edge, loopWidth: textWidth(edge.label, 11.5, 500) + 8 };
    const labelLines = wrap(edge.label, 128, 11.5, 500, 3).lines;
    return { ...edge, labelLines, labelSize: { width: Math.max(...labelLines.map((line) => textWidth(line, 11.5, 500))) + 14, height: labelLines.length * 14 + 5 } };
  });
  // Without a wish, the direction that gives the calmer and better proportioned picture.
  const attempts = (spec.direction ? [spec.direction] : ['right', 'down']).map((direction) => {
    const drawing = layout({ nodes, edges, groups: spec.groups, direction });
    placeLabels(drawing, edges.filter((edge) => edge.from === edge.to));
    const shape = Math.abs(Math.log(drawing.width / Math.max(drawing.height, 1) / 1.5));
    return { drawing, cost: problems(drawing).length * 4 + drawing.crossings * 0.35 + shape + (drawing.width > 1300 ? (drawing.width - 1300) / 400 : 0) };
  });
  const { drawing } = attempts.sort((a, b) => a.cost - b.cost)[0];
  const loops = edges.filter((edge) => edge.from === edge.to);
  const lift = loops.length && drawing.nodes.some((node) => node.y < 40) ? 40 : 0;
  const body = [
    ...drawing.groups.map((g) => `<rect class="group" x="${round(g.x)}" y="${round(g.y)}" width="${round(g.width)}" height="${round(g.height)}" rx="16"/>`),
    ...drawing.edges.map(drawEdge),
    ...loops.map((edge) => drawLoop(edge, drawing.nodes.find((node) => node.id === edge.from))),
    ...drawing.groups.map((g) => `<rect x="${round(g.x + 10)}" y="${round(g.y + 7)}" width="${round(textWidth(g.label.toUpperCase(), 11.5, 650) * 1.07 + 12)}" height="19" rx="5" style="fill:var(--group)"/><text class="group-label soft" x="${round(g.x + 16)}" y="${round(g.y + 21)}">${escape(g.label)}</text>`),
    ...drawing.nodes.map(drawNode),
    ...drawing.edges.map(drawLabel),
  ].join('\n');
  const kinds = [...new Set(nodes.map((node) => node.kind))];
  const tones = [...new Set(edges.map((edge) => edge.tone ?? 'normal'))];
  const names = spec.legend ?? {};
  const legend = spec.type === 'erd' || spec.legend === false ? [] : [
    ...(kinds.length > 1 ? kinds.map((kind) => ({ kind, text: names[kind] ?? KINDS[kind][2] })) : []),
    ...(tones.length > 1 ? tones.map((tone) => ({ tone, text: names[tone] ?? TONES[tone] })) : []),
  ];
  return {
    svg: page({ ...spec, width: drawing.width, height: drawing.height + lift, body: lift ? `<g transform="translate(0 ${lift})">${body}</g>` : body, legend }),
    problems: problems(drawing),
    crossings: drawing.crossings,
  };
}
