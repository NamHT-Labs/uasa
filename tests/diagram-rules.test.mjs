// Every rule of a diagram description: what is wrong, and what the message asks for. And the timeline.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draw } from '../skills/uasa/tools/diagram.mjs';
import { specProblems } from '../skills/uasa/tools/diagram/spec.mjs';

const nodes = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const edges = [{ from: 'a', to: 'b' }];
const flow = (more) => ({ type: 'workflow', title: 'T', nodes, edges, ...more });
const people = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const message = { from: 'a', to: 'b', label: 'asks' };
const sequence = (more) => ({ type: 'sequence', title: 'T', participants: people, steps: [message], ...more });
const timeline = (items, more) => ({ type: 'timeline', title: 'T', lanes: [{ label: 'L', items }], ...more });
const many = (count, make) => Array.from({ length: count }, (_, i) => make(i));

const wrong = [
  [null, /one object/],
  [[], /one object/],
  [{ type: 'pie', title: 'T' }, /type has to be one of/],
  [flow({ colour: 'red' }), /top level: unknown field "colour"/],
  [flow({ title: ' ' }), /title is missing/],
  [flow({ title: 'x'.repeat(91) }), /title is too long/],
  [flow({ subtitle: 5 }), /subtitle is missing/],
  [flow({ legend: 'yes' }), /legend has to be false/],
  [flow({ direction: 'up' }), /direction has to be right or down/],
  [flow({ nodes: [] }), /nodes are missing/],
  [flow({ nodes: many(25, (i) => ({ id: `n${i}`, label: 'N' })), edges: [] }), /too many to read/],
  [flow({ nodes: [{ label: 'A' }, ...nodes] }), /node without an id/],
  [flow({ nodes: [...nodes, { id: 'a', label: 'again' }] }), /node "a" exists twice/],
  [flow({ nodes: [{ id: 'a', label: 'A', kind: 'cloud9', sub: '' }, nodes[1]] }), /sub of "a" is missing[\s\S]*unknown kind "cloud9"/],
  [flow({ nodes: [{ id: 'a', label: 'A', group: 'g' }, nodes[1]] }), /group "g", which does not exist/],
  [flow({ groups: [{ id: 'g', label: 'G' }] }), /group "g" is empty/],
  [flow({ edges: [{ from: 'a', to: 'z', tone: 'pink', label: '' }] }), /to "z" does not exist[\s\S]*label of line 1 is missing[\s\S]*unknown tone "pink"/],
  [flow({ edges: [] }), /connected to nothing/],
  [{ type: 'erd', title: 'T', nodes: [{ id: 'a', label: 'A' }] }, /needs columns with a name/],
  [{ type: 'erd', title: 'T', nodes: [{ id: 'a', label: 'A', columns: many(17, (i) => ({ name: `c${i}` })) }] }, /show at most 16/],
  [sequence({ participants: 'x' }), /at least two participants/],
  [sequence({ participants: many(9, (i) => ({ id: `p${i}`, label: 'P' })) }), /too many to read; at most 8/],
  [sequence({ steps: [] }), /sequence has no steps/],
  [sequence({ steps: ['x'] }), /step 1 has to be an object/],
  [sequence({ steps: [{ from: 'a', to: 'z', label: 'x', kind: 'shout', tone: 'pink' }] }), /is no participant[\s\S]*call, return or async[\s\S]*unknown tone/],
  [sequence({ steps: [{ frame: 'maybe', label: 'x', steps: [message], else: [{ label: 'y', steps: [] }] }] }), /alt, opt, loop or par[\s\S]*else 1 has no steps/],
  [sequence({ steps: [{ note: 'n', over: ['z'] }] }), /nobody is called "z"/],
  [sequence({ steps: many(29, () => message) }), /29 messages are too many/],
  [{ type: 'timeline', title: 'T' }, /needs lanes/],
  [timeline([]), /lane "L" is empty/],
  [timeline([{ label: 'x' }]), /needs from and to, or at/],
  [timeline([{ label: 'x', from: 3, to: 1 }]), /ends before it begins/],
  [timeline([{ label: 'x', at: 1 }, { label: 'y', at: '2026-01-31' }]), /either numbers or dates/],
];

test('every fault of a description is named, with what to do', () => {
  for (const [spec, expected] of wrong) assert.match(specProblems(spec).join('\n'), expected, JSON.stringify(spec)?.slice(0, 80));
});

test('a correct description has no fault', () => {
  assert.deepEqual(specProblems(flow({ legend: false, direction: 'down', subtitle: 's', groups: [{ id: 'g', label: 'G' }], nodes: [{ ...nodes[0], group: 'g' }, nodes[1]] })), []);
  assert.deepEqual(specProblems(sequence({ steps: [{ frame: 'alt', label: 'x', steps: [message], else: [{ steps: [message] }] }, { note: 'n', over: ['a', 'b'] }] })), []);
});

const picture = (spec) => draw(spec).svg;

test('a timeline draws days, months and numbers on a readable scale', () => {
  const days = picture(timeline([{ label: 'build', from: '2026-01-01', to: '2026-01-06', detail: 'five days' }, { label: 'go live', at: '2026-01-07', kind: 'done' }]));
  assert.match(days, /01-0[1-7]/);
  assert.match(days, /<title>five days<\/title>/);
  const months = picture(timeline([{ label: 'first', from: '2026-01-01', to: '2026-06-30' }, { label: 'second, which overlaps the first and has a long name', from: '2026-02-01', to: '2026-02-03' }, { label: 'third', from: '2026-07-01', to: '2027-06-30' }]));
  assert.match(months, /2026-0\d</);
  assert.match(picture(timeline([{ label: 'a', from: 0, to: 4000 }], { unit: 'week' })), /week 0/);
  assert.match(picture(timeline([{ label: 'one moment', at: 3 }])), /one moment/);
  assert.match(picture(timeline([{ label: 'a', from: 0, to: 2 }])), />0</);
});
