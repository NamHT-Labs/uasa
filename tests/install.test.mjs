// install.sh: links and copies, and leaves alone what is not ours.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skills = readdirSync(join(root, 'skills')).filter((name) => existsSync(join(root, 'skills', name, 'SKILL.md')));
let home;
beforeEach(() => { home = mkdtempSync(join(tmpdir(), 'uasa home ')); });
afterEach(() => rmSync(home, { recursive: true, force: true }));
const install = (...args) => spawnSync('/bin/sh', [join(root, 'install.sh'), ...args], { env: { PATH: '/usr/bin:/bin', HOME: home }, encoding: 'utf8' });

test('links every skill, can be repeated, and removes them again', () => {
  const target = join(home, '.agents/skills');
  for (let run = 0; run < 2; run++) {
    assert.equal(install().status, 0);
    assert.deepEqual(readdirSync(target).sort(), [...skills].sort());
  }
  assert.ok(lstatSync(join(target, 'uasa')).isSymbolicLink());
  // From one skill the core has to be reachable as a neighbour.
  assert.ok(existsSync(join(target, 'uasa-review/../uasa/core/operating-principles.md')));
  assert.equal(install('--remove').status, 0);
  assert.deepEqual(readdirSync(target), []);
  assert.ok(existsSync(join(root, 'skills/uasa/SKILL.md')), 'removing links must not touch the source');
});

test('copies into a project', () => {
  const project = join(home, 'my project');
  mkdirSync(project);
  assert.equal(install('--project', project).status, 0);
  const copy = join(project, '.agents/skills/uasa');
  assert.ok(!lstatSync(copy).isSymbolicLink());
  assert.equal(readFileSync(join(copy, 'SKILL.md'), 'utf8'), readFileSync(join(root, 'skills/uasa/SKILL.md'), 'utf8'));
  assert.equal(install('--project', project).status, 0, 'an own copy is updated');
  assert.equal(install('--project', project, '--remove').status, 0);
  assert.deepEqual(readdirSync(join(project, '.agents/skills')), []);
});

test('never touches a skill of somebody else', () => {
  const foreign = join(home, '.claude/skills/uasa-review');
  mkdirSync(foreign, { recursive: true });
  writeFileSync(join(foreign, 'SKILL.md'), 'mine');
  for (const args of [['--claude'], ['--claude', '--remove']]) {
    const result = install(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /left alone: .*uasa-review/);
    assert.equal(readFileSync(join(foreign, 'SKILL.md'), 'utf8'), 'mine');
  }
});

test('refuses wrong use', () => {
  assert.equal(install('--project').status, 2);
  assert.equal(install('--project', join(home, 'nowhere')).status, 2);
  assert.equal(install('--what').status, 2);
  assert.match(install('--help').stdout, /--project/);
});
