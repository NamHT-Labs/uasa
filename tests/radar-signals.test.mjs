// Every signal of the radar: a project that needs the proposal gets it. A new signal needs its project here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { facts, propose } from '../skills/uasa/tools/radar.mjs';
import { ROOT, folder, git, repository, write } from './helpers.mjs';

const { signals } = JSON.parse(readFileSync(join(ROOT, 'skills/uasa/radar/signals.json'), 'utf8'));
const proposed = (root) => propose(facts(root), signals).map(({ id }) => id);

const code = { 'src/a.ts': 'export {}', 'src/b.ts': 'export {}', 'src/c.ts': 'export {}' };
const tested = { ...code, 'test/a.test.ts': 'x' };
const ci = { '.github/workflows/ci.yml': 'on: push' };
const manifest = (more) => ({ 'package.json': JSON.stringify(more) });
const words = (count) => 'word '.repeat(count);

const needs = {
  'secrets-in-git': () => repository({ '.env': 'A=1' }),
  'no-tests': () => folder(code),
  'foreign-skills': () => folder({ '.claude/skills/x/scripts/a.sh': 'x' }),
  'proof-with-changes': () => folder({ ...ci, 'AGENTS.md': 'x' }),
  'one-command': () => folder(code),
  'no-ci': () => folder(code),
  'ai-evals': () => folder({ 'src/chat.ts': "import OpenAI from 'openai';" }),
  'ai-agency': () => folder({ 'src/chat.ts': "import OpenAI from 'openai';\nconst tools = [];" }),
  'ai-traces': () => folder({ 'src/chat.ts': "import OpenAI from 'openai';" }),
  'ai-disclosure': () => folder({ 'src/chat.ts': "import OpenAI from 'openai';", ...manifest({ dependencies: { react: '1' } }) }),
  'mcp-update': () => folder(manifest({ dependencies: { '@modelcontextprotocol/sdk': '1' } })),
  'mcp-offer': () => folder({ 'openapi.yaml': 'openapi: 3.1.0' }),
  'agents-file': () => folder({ ...code, ...manifest({ scripts: { check: 'x' } }) }),
  'agents-file-long': () => folder({ 'AGENTS.md': words(1300) }),
  'agents-file-twice': () => folder({ 'AGENTS.md': words(200), 'CLAUDE.md': words(200) }),
  e2e: () => folder({ ...tested, ...manifest({ dependencies: { vue: '1' } }) }),
  dependencies: () => folder({ ...tested, ...ci }),
  'project-skill': () => folder({ 'scripts/a.sh': '', 'scripts/b.sh': '', 'scripts/c.sh': '' }),
};

/** A year of work: one complicated file that keeps changing, no decision records, no map. */
function old() {
  const complicated = (n) => `function f(a) {\n${Array.from({ length: 30 }, (_, i) => `    if (a > ${i} && a < ${n}) { return ${i} }`).join('\n')}\n}\n`;
  const root = repository({ ...code, 'src/hot.ts': complicated(0) });
  for (let i = 1; i <= 80; i++) {
    write(root, { 'src/hot.ts': complicated(i) });
    git(root, 'commit', '-qam', `${i}`);
  }
  return root;
}

for (const [id, make] of Object.entries(needs)) {
  test(`radar proposes "${id}" where it is needed`, () => assert.ok(proposed(make()).includes(id), proposed(make()).join()));
}

test('radar proposes what only a long history shows', () => {
  const found = proposed(old());
  for (const id of ['hotspots', 'decisions', 'system-map']) assert.ok(found.includes(id), `${id} in ${found}`);
});

test('every signal of the radar has a project that needs it', () => {
  const covered = [...Object.keys(needs), 'hotspots', 'decisions', 'system-map'].sort();
  assert.deepEqual(signals.map(({ id }) => id).sort(), covered);
});
