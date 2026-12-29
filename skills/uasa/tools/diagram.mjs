#!/usr/bin/env node
// Draws a diagram from a JSON description. No dependencies, no network.

import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { drawFlow } from './diagram/flow.mjs';
import { wrapHtml } from './diagram/html.mjs';
import { drawSequence } from './diagram/sequence.mjs';
import { TYPES, specProblems } from './diagram/spec.mjs';
import { KINDS, TONES } from './diagram/theme.mjs';
import { drawTimeline } from './diagram/timeline.mjs';

const HELP = `Usage: node diagram.mjs <description.json> [--out <file.svg | file.html>]...
       node diagram.mjs --kinds

Types: ${TYPES.join(', ')}
Without --out it writes <description>.svg and <description>.html next to the description.
Exit code 1: the description has to be corrected. 3: drawn, but something overlaps; see the messages.`;

/** Returns the picture and what a reader would stumble over. */
export function draw(spec) {
  const wrong = specProblems(spec);
  if (wrong.length > 0) throw Object.assign(new Error(wrong.join('\n')), { problems: wrong });
  const draw = { sequence: drawSequence, timeline: drawTimeline }[spec.type] ?? drawFlow;
  const { svg, problems, crossings } = draw(spec);
  return { svg, html: wrapHtml(spec, svg), problems, crossings };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: 'string', multiple: true }, kinds: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.kinds) return console.log([...Object.entries(KINDS).map(([id, [, , name]]) => `kind ${id.padEnd(9)} ${name}`), ...Object.entries(TONES).map(([id, name]) => `tone ${id.padEnd(9)} ${name}`)].join('\n'));
  if (values.help || positionals.length !== 1) {
    console.log(HELP);
    process.exitCode = values.help ? 0 : 2;
    return;
  }
  const [input] = positionals;
  let result;
  try {
    result = draw(JSON.parse(readFileSync(input, 'utf8')));
  } catch (error) {
    console.error((error.problems ?? [error.message]).map((line) => `to correct  ${line}`).join('\n'));
    process.exitCode = 1;
    return;
  }
  for (const file of values.out ?? ['.svg', '.html'].map((end) => input.replace(/\.json$/, '') + end)) {
    if (!/\.(svg|html)$/.test(file)) throw new Error(`${file} has to end in .svg or .html`);
    writeFileSync(file, file.endsWith('.svg') ? result.svg : result.html);
    console.log(`wrote       ${file}`);
  }
  if (result.crossings > 0) console.log(`note        ${result.crossings} lines cross`);
  result.problems.forEach((line) => console.log(`overlap     ${line}`));
  if (result.problems.length > 0) process.exitCode = 3;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('diagram.mjs')) main();
