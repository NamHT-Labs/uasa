// What the skills tell an agent to run has to exist: the tool, the command of the tool and every option.
// And each of the skills has a case that checks whether it is picked.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT, TOOLS, run } from './helpers.mjs';

const markdown = readdirSync(join(ROOT, 'skills'), { recursive: true })
  .filter((path) => path.endsWith('.md') && !path.includes('/starters/'))
  .map((path) => [path, readFileSync(join(ROOT, 'skills', path), 'utf8')]);

/** Each `node <…>/tools/x.mjs …` of a skill, up to the end of the line or of the code. */
const commands = markdown.flatMap(([path, text]) =>
  [...text.matchAll(/node [^`\n]*?tools\/([\w-]+\.mjs)([^`\n]*)/g)].map(([, tool, rest]) => ({ path, tool, rest })),
);

test('every command a skill names exists, with each of its options', () => {
  assert.ok(commands.length >= 20, `only ${commands.length} commands found`);
  const help = new Map();
  for (const { path, tool, rest } of commands) {
    assert.ok(existsSync(join(TOOLS, tool)), `${path}: ${tool} does not exist`);
    if (!help.has(tool)) help.set(tool, run(tool, ['--help']).stdout);
    assert.match(help.get(tool), /Usage|scaffold -/, `${tool} has no help`);
    for (const [option] of rest.matchAll(/--[a-z][a-z-]*/g)) {
      assert.ok(help.get(tool).includes(option), `${path}: ${tool} has no option ${option}`);
    }
    const word = tool === 'scaffold.mjs' ? rest.trim().split(/\s+/)[0] : null;
    if (word && !word.startsWith('-')) assert.match(help.get(tool), new RegExp(`scaffold ${word}\\b`), `${path}: scaffold ${word}`);
  }
});

test('every tool is named by some skill', () => {
  const named = new Set(commands.map(({ tool }) => tool));
  const tools = readdirSync(TOOLS).filter((name) => name.endsWith('.mjs') && name !== 'shared.mjs');
  assert.deepEqual(tools.filter((name) => !named.has(name) && !markdown.some(([, text]) => text.includes(`tools/${name}`))), []);
});

test('every skill has a case that expects it to be picked', () => {
  const expected = readdirSync(join(ROOT, 'evals/routing'))
    .map((name) => join(ROOT, 'evals/routing', name, 'graders/picked.md'))
    .filter(existsSync)
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  const skills = readdirSync(join(ROOT, 'skills'));
  assert.deepEqual(skills.filter((name) => !new RegExp(`\\b${name}\\b(?!-)`).test(expected)), []);
});
