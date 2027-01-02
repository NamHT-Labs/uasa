// "scaffold verify" on small starters made here: it has to say when one works, and when it only seems to.
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { generate } from '../skills/uasa/tools/scaffold/generate.mjs';
import { listStarters, loadStarter, manifestProblems, missingTools } from '../skills/uasa/tools/scaffold/catalog.mjs';
import { verify } from '../skills/uasa/tools/scaffold/verify.mjs';
import { folder } from './helpers.mjs';

// The "architecture test" of this starter: a file named bad.txt breaks the rule.
const ARCH = "if (require('fs').existsSync('src/bad.txt')) { console.log('rule one broken'); process.exit(1) }\n";
const manifest = (more = {}) => ({
  title: 'Small', type: 'cli', language: 'javascript', pattern: 'none', whenToUse: 'tests', whenNotToUse: 'else', source: '^src/',
  stack: ['node'], requires: ['node'], bases: [], commands: { setup: 'node -e 0', dev: 'node -e 0', test: 'node -e 0', arch: 'node arch.cjs', check: 'node arch.cjs' },
  probes: [{ path: 'src/bad.txt', content: 'x', expect: 'rule one broken' }], ...more,
});
const starters = (more) => folder({ 'small/starter.json': manifest(more), 'small/files/arch.cjs': ARCH, 'small/files/src/ok.txt': 'x' });
const check = (more, options = {}) => verify({ starterId: 'small', date: '2026-01-31', root: starters(more), ...options });

test('a starter passes when its commands run and each probe is refused for its reason', () => {
  const lines = [];
  const result = check({}, { log: (line) => lines.push(line) });
  assert.equal(result.ok, true, lines.join('\n'));
  assert.deepEqual(result.steps.map(({ label }) => label.split(':')[0]), ['setup', 'check', 'arch', 'arch rejects src/bad.txt']);
  assert.equal(result.dir, null);
});

test('it fails when a command fails, and does not probe a project that does not build', () => {
  const result = check({ commands: { ...manifest().commands, setup: 'node -e "process.exit(3)"' } });
  assert.equal(result.ok, false);
  assert.equal(result.steps.length, 1);
});

test('it fails when a probe is let through, or refused for another reason', () => {
  assert.equal(check({ probes: [{ path: 'src/other.txt', content: 'x', expect: 'rule one broken' }] }).ok, false);
  assert.equal(check({ probes: [{ path: 'src/bad.txt', content: 'x', expect: 'rule two' }] }).ok, false);
});

test('a probe never writes over a file of the project, and the folder is kept on request', () => {
  assert.throws(() => check({ probes: [{ path: 'src/ok.txt', content: 'x', expect: 'x' }] }), /would overwrite/);
  const { dir } = check({}, { keep: true });
  assert.ok(existsSync(join(dir, 'arch.cjs')));
  rmSync(join(dir, '..'), { recursive: true, force: true });
});

test('catalog: a manifest with faults names them all, and missing programs are found', () => {
  const problems = manifestProblems({ source: '(', protected: [{ pattern: '[' }], probes: [{}] }).join('\n');
  for (const expected of [/"title" is missing/, /"stack" is missing/, /"requires" is missing/, /commands\.setup/, /"probes" is missing/, /not a valid regular expression/]) assert.match(problems, expected);
  assert.throws(() => loadStarter('small', starters({ title: '' })), /small\/starter\.json: "title" is missing/);
  assert.deepEqual(missingTools({ requires: ['node', 'no-such-program'] }, process.env.PATH), ['no-such-program']);
  assert.deepEqual(missingTools({ requires: ['node'] }, ''), ['node']);
  assert.equal(listStarters({ type: 'cli', language: 'javascript' }, starters()).length, 1);
});

test('generate: a starter that needs a framework generator wants an empty folder and its programs', () => {
  const needs = (more, dir = join(folder(), 'x')) => () => generate({ starterId: 'small', dir, name: 'x', date: '2026-01-31', root: starters(more) });
  assert.throws(needs({ generator: 'node -e 0', requires: ['no-such-program'] }), /needs no-such-program/);
  assert.throws(needs({ generator: 'node -e "process.exit(1)"' }), /failed/);
  assert.throws(needs({ generator: 'node -e 0' }, folder({ 'main.js': '' })), /needs a folder without code/);
});
