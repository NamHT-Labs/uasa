// The drawing tool: correct pictures, understandable refusals, no surprises from the text in them.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { settle } from '../skills/uasa/tools/diagram/layout.mjs';
import { TYPES } from '../skills/uasa/tools/diagram/spec.mjs';
import { wrap } from '../skills/uasa/tools/diagram/theme.mjs';
import { drawFlow } from '../skills/uasa/tools/diagram/flow.mjs';
import { drawSequence } from '../skills/uasa/tools/diagram/sequence.mjs';
import { draw } from '../skills/uasa/tools/diagram.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const examples = join(root, 'examples/clinic-booking/diagrams');
const flow = (extra = {}) => ({ type: 'architecture', title: 'T', nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], edges: [{ from: 'a', to: 'b' }], ...extra });
const refusal = (spec) => { try { draw(spec); return ''; } catch (error) { return error.message; } };

test('the examples cover every type, are drawn without overlaps, and their pictures are up to date', () => {
  const types = new Set();
  for (const file of readdirSync(examples).filter((name) => name.endsWith('.json'))) {
    const spec = JSON.parse(readFileSync(join(examples, file), 'utf8'));
    const { svg, problems } = draw(spec);
    types.add(spec.type);
    assert.deepEqual(problems, [], file);
    assert.equal(readFileSync(join(examples, file.replace('.json', '.svg')), 'utf8'), svg, `draw ${file} again`);
  }
  assert.deepEqual([...types].sort(), [...TYPES].sort());
});

test('random graphs: boxes and groups never overlap, and nearly all pictures are clean', () => {
  let seed = 11;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  let clean = 0;
  const runs = 150;
  for (let run = 0; run < runs; run++) {
    const count = 3 + Math.floor(random() * 14);
    const areas = Math.floor(random() * 4);
    const nodes = Array.from({ length: count }, (_, i) => ({ id: `n${i}`, label: `Node ${'x'.repeat(random() * 14)}`, ...(areas && random() > 0.3 && { group: `g${Math.floor(random() * areas)}` }) }));
    const edges = nodes.slice(1).map((node, i) => ({ from: `n${Math.floor(random() * (i + 1))}`, to: node.id, ...(random() > 0.4 && { label: 'some label' }) }));
    for (let i = 0; i < count * 0.4; i++) edges.push({ from: `n${Math.floor(random() * count)}`, to: `n${Math.floor(random() * count)}` });
    const groups = Array.from({ length: areas }, (_, i) => ({ id: `g${i}`, label: `Group ${i}` })).filter(({ id }) => nodes.some((node) => node.group === id));
    const { svg, problems } = draw({ type: 'workflow', title: 'T', nodes, edges, groups });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    assert.deepEqual(problems.filter((text) => /" overlap$|without belonging/.test(text) && !text.startsWith('the labels')), []);
    if (problems.length === 0) clean++;
  }
  assert.ok(clean >= runs * 0.97, `${clean} of ${runs} are clean`);
});

test('text is text: nothing in a label becomes markup', () => {
  const evil = '</text><script>alert(1)</script>"\'&';
  const nodes = [{ id: 'a"><script>', label: evil, sub: evil, detail: evil }, { id: 'b', label: 'B' }];
  const { svg, html } = draw(flow({ title: evil, subtitle: evil, nodes, edges: [{ from: 'a"><script>', to: 'b', label: evil }] }));
  assert.doesNotMatch(svg, /<script/);
  assert.equal(html.match(/<script/g).length, 1, 'only the script of the page itself');
  assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
  assert.doesNotMatch(html, /(?:src|href)="https?:/);
});

test('a step cannot be two things, and an unknown tone never reaches the page', () => {
  const evil = '"/><script>alert(1)</script>';
  const people = { type: 'sequence', title: 'T', participants: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] };
  const hidden = { ...people, steps: [{ from: 'a', to: 'b', label: 'x' }, { note: 'n', steps: [{ from: 'a', to: 'b', label: 'x', tone: evil }] }] };
  assert.match(refusal(hidden), /step 2: unknown field "steps"/);
  assert.match(refusal({ ...people, steps: [{ frame: 'alt', label: 'l', steps: [{ from: 'a', to: 'b', label: 'x', tone: evil }] }] }), /unknown tone/);
  // Also without the check in front.
  assert.doesNotMatch(drawSequence({ ...people, steps: [{ from: 'a', to: 'b', label: 'x', tone: evil }] }).svg, /<script/);
  assert.doesNotMatch(drawFlow(flow({ edges: [{ from: 'a', to: 'b', tone: evil }, { from: 'b', to: 'b', tone: evil }] })).svg, /<script/);
});

test('the page allows exactly its own script', () => {
  const { html } = draw(flow());
  const [, script] = html.match(/<script>([\s\S]*?)<\/script>/);
  const hash = createHash('sha256').update(script).digest('base64');
  assert.ok(html.includes(`script-src 'sha256-${hash}'`));
  assert.doesNotMatch(html, /script-src[^;]*unsafe-inline/);
});

test('loops, circles and lines in both directions are drawn', () => {
  const { svg, problems } = draw(flow({ type: 'states', edges: [{ from: 'a', to: 'b', label: 'go' }, { from: 'b', to: 'a', label: 'back' }, { from: 'b', to: 'b', label: 'again' }] }));
  assert.equal(svg.match(/class="arrow/g).length, 3);
  assert.deepEqual(problems, []);
});

test('refuses with a sentence that says what to change', () => {
  assert.match(refusal(flow({ edges: [{ from: 'a', to: 'c' }] })), /to "c" does not exist/);
  assert.match(refusal(flow({ nodes: [{ id: 'a', label: 'A', kind: 'databse' }, { id: 'b', label: 'B' }] })), /unknown kind "databse"\. Known: .*store/);
  assert.match(refusal(flow({ edges: [] })), /"a" is connected to nothing/);
  assert.match(refusal(flow({ nodes: Array.from({ length: 25 }, (_, i) => ({ id: `n${i}`, label: 'x' })) })), /25 boxes are too many/);
  assert.match(refusal(flow({ colour: 'red' })), /unknown field "colour"/);
  assert.match(refusal({ type: 'pie', title: 'x' }), /type has to be one of/);
  assert.match(refusal({ type: 'timeline', title: 'x', lanes: [{ label: 'a', items: [{ label: 'b', from: 3, to: 2 }] }] }), /ends before it begins/);
  assert.match(refusal({ type: 'sequence', title: 'x', participants: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], steps: [{ from: 'a', to: 'z', label: 'x' }] }), /"z" is no participant/);
});

test('settle keeps order and distance, and stays close to the wishes', () => {
  assert.deepEqual(settle([0, 100], [10, 10], 5), [0, 100]);
  const placed = settle([50, 50, 0], [10, 20, 10], 4);
  placed.slice(1).forEach((value, i) => assert.ok(value - placed[i] >= ([10, 20, 10][i] + [10, 20, 10][i + 1]) / 2 + 4 - 1e-9));
});

test('wraps at words, also Vietnamese ones, and marks what was cut', () => {
  assert.deepEqual(wrap('Đặt lịch khám cho bệnh nhân', 90, 13).lines.join(' '), 'Đặt lịch khám cho bệnh nhân');
  assert.equal(wrap('one two three four five six', 30, 13, 400, 2).cut, true);
});

test('on the command line: files, exit codes, and no overwriting of the description', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uasa diagram '));
  const run = (...args) => spawnSync('node', [join(root, 'skills/uasa/tools/diagram.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
  try {
    writeFileSync(join(dir, 'x.json'), JSON.stringify(flow()));
    assert.equal(run('x.json').status, 0);
    assert.deepEqual(readdirSync(dir).sort(), ['x.html', 'x.json', 'x.svg']);
    writeFileSync(join(dir, 'bad.json'), '{');
    assert.equal(run('bad.json').status, 1);
    assert.equal(run().status, 2);
    assert.match(run('--kinds').stdout, /kind store +Data store/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
