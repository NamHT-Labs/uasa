import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { generate } from '../skills/uasa/tools/scaffold/generate.mjs';

let parent;
let dir;

function hook(name, input, ...args) {
  const script = join(dir, '.claude/hooks', name);
  const result = spawnSync('node', [script, ...args], { input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout ? JSON.parse(result.stdout) : null;
}

const write = (path, content = 'x') => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
};
const denied = (path, content = 'x') =>
  hook('protect-files.mjs', { tool_input: { file_path: join(dir, path), content } })?.hookSpecificOutput;
const setConfig = (change) => {
  const file = join(dir, '.claude/hooks/project.json');
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), ...change }));
};
/** Moves a file's time forward, because a test is faster than the clock of the file system. */
const touch = (path, seconds) => {
  const time = Date.now() / 1000 + seconds;
  utimesSync(join(dir, path), time, time);
};

// "npm run coverage" gives the project, so that it can measure the hooks where they run.
const given = process.env.UASA_HOOKS_PROJECT;
before(() => {
  if (given) return void (dir = given);
  parent = mkdtempSync(join(tmpdir(), "uasa hooks'-")); // a space and a quote, as in real folder names
  dir = join(parent, 'shop');
  generate({ starterId: 'ts-api', dir, name: 'shop', date: '2026-01-02' });
});
after(() => parent && rmSync(parent, { recursive: true, force: true }));
beforeEach(() => {
  rmSync(join(dir, '.claude/.state'), { recursive: true, force: true });
  setConfig({ ready: null, onEdit: 'test ! -f BROKEN && test -f {file}', onStop: 'echo why; test ! -f BROKEN' });
  rmSync(join(dir, 'BROKEN'), { force: true });
});

test('protects environment files, lock files and build output', () => {
  for (const path of ['.env', '.ENV', '.env.production', 'new/folder/.env', 'apps/api/.env', 'package-lock.json', 'dist/main.js', '.git/config']) {
    assert.equal(denied(path)?.permissionDecision, 'deny', path);
  }
  for (const path of ['.env.example', 'src/environment.ts', 'src/distance.ts', '.gitignore']) {
    assert.equal(denied(path), undefined, path);
  }
});

test('refuses secrets in every kind of edit, and lets ordinary text pass', () => {
  const key = ['-----BEGIN RSA', 'PRIVATE KEY-----'].join(' ');
  assert.match(denied('src/a.ts', key).permissionDecisionReason, /private key/);
  const input = { file_path: join(dir, 'src/a.ts'), old_string: 'a', new_string: `const t = '${'ghp_' + 'a1B2'.repeat(10)}'` };
  assert.match(hook('protect-files.mjs', { tool_input: input }).hookSpecificOutput.permissionDecisionReason, /GitHub token/);
  assert.equal(denied('src/a.ts', 'const risk = "sk-learn"; // AKIA is a prefix'), undefined);
});

test('a rule with onlyCommitted allows new files and protects committed ones', () => {
  setConfig({ protected: [{ pattern: '^db/', reason: 'Add a new one.', onlyCommitted: true }] });
  write('db/1.sql');
  assert.equal(denied('db/1.sql'), undefined);
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir });
  git('add', 'db/1.sql');
  git('commit', '-qm', 'x');
  assert.match(denied('db/1.sql').permissionDecisionReason, /Add a new one/);
});

test('reports a broken edit only for source files, and not before the installation', () => {
  const edit = (path) => hook('check-edit.mjs', { tool_input: { file_path: join(dir, path) } });
  assert.equal(edit('src/app.ts'), null);
  write('BROKEN');
  assert.equal(edit('src/app.ts').decision, 'block');
  assert.equal(edit('README.md'), null);
  assert.equal(hook('check-edit.mjs', { tool_input: { file_path: '/etc/hosts.ts' } }), null);
  setConfig({ ready: 'node_modules' });
  assert.equal(edit('src/app.ts'), null);
});

test('a hostile file name is a name and never a command', () => {
  const names = ['src/$(touch PWNED).ts', 'src/`touch PWNED`.ts', "src/a'; touch PWNED; '.ts", 'src/a"; touch PWNED; ".ts', 'src/a;touch PWNED.ts', 'src/app/[id]/(group)/page.ts'];
  for (const name of names) {
    write(name);
    const answer = hook('check-edit.mjs', { tool_input: { file_path: join(dir, name) } }); // onEdit asks whether {file} exists
    assert.equal(answer, null, name);
    setConfig({ protected: [{ pattern: '.', reason: 'x', onlyCommitted: true }] });
    assert.equal(denied(name), undefined, name);
  }
  assert.equal(existsSync(join(dir, 'PWNED')), false);
});

test('stop: silent without changes, blocks on red, lets go after three failures, remembers green', () => {
  const stop = (retry = false) => hook('check-before-stop.mjs', { stop_hook_active: retry });
  hook('check-before-stop.mjs', {}, '--baseline');
  write('BROKEN');
  assert.equal(stop(), null, 'nothing changed since the session started');

  touch('src/app.ts', 5);
  const first = stop();
  assert.equal(first.decision, 'block');
  assert.match(first.reason, /why/);
  assert.equal(stop(true).decision, 'block');
  assert.match(stop(true).systemMessage, /NOT green/);
  assert.equal(stop().decision, 'block', 'a new turn counts from one again');

  rmSync(join(dir, 'BROKEN'));
  touch('src/app.ts', -5);
  assert.equal(stop(true), null);
  write('BROKEN');
  assert.equal(stop(), null, 'green is remembered until a source file changes');

  rmSync(join(dir, 'test/config.test.ts'));
  execFileSync('git', ['add', '-A'], { cwd: dir });
  assert.equal(stop(), null, 'an untracked file that disappeared was never part of the project');
});

test('stop: a red check that is repaired is remembered as green', () => {
  const stop = () => hook('check-before-stop.mjs', {});
  hook('check-before-stop.mjs', {}, '--baseline');
  write('BROKEN');
  touch('src/app.ts', 5);
  assert.equal(stop().decision, 'block');
  rmSync(join(dir, 'BROKEN'));
  touch('src/app.ts', 10);
  assert.equal(stop(), null);
  touch('src/app.ts', -5); // as before the green run
  write('BROKEN');
  assert.equal(stop(), null);
});

test('refuses a secret in each edit of a series', () => {
  const answer = hook('protect-files.mjs', { tool_input: { file_path: join(dir, 'src/a.ts'), edits: [{ new_string: 'ok' }, { new_string: `k = 'AKIA${'A'.repeat(16)}'` }] } });
  assert.match(answer.hookSpecificOutput.permissionDecisionReason, /AWS access key/);
  assert.equal(hook('protect-files.mjs', {}), null);
});

test('stop: a deleted file counts as a change, and without Git or a shell nothing is held up', () => {
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir });
  const stop = () => hook('check-before-stop.mjs', {});
  write('src/gone.ts');
  git('add', '-A');
  git('commit', '-qm', 'gone');
  hook('check-before-stop.mjs', {}, '--baseline');
  hook('check-before-stop.mjs', {}, '--baseline'); // a second session keeps the first mark
  write('BROKEN');
  rmSync(join(dir, 'src/gone.ts'));
  assert.equal(stop().decision, 'block');
  rmSync(join(dir, '.claude/.state'), { recursive: true, force: true });
  assert.equal(stop().decision, 'block', 'without a mark every source file is new');

  // No "git" and no "sh" on the path: the hooks stay out of the way.
  const bare = (name) => spawnSync(process.execPath, [join(dir, '.claude/hooks', name)], { input: JSON.stringify({ tool_input: { file_path: join(dir, 'src/a.ts') } }), encoding: 'utf8', env: { PATH: '' } });
  rmSync(join(dir, '.claude/.state'), { recursive: true, force: true });
  const mark = spawnSync(process.execPath, [join(dir, '.claude/hooks/check-before-stop.mjs'), '--baseline'], { encoding: 'utf8', env: { PATH: '' } });
  assert.equal(mark.status, 0, mark.stderr); // a mark is also made where Git is missing
  for (const name of ['check-before-stop.mjs', 'check-edit.mjs']) assert.deepEqual([bare(name).status, bare(name).stdout], [0, ''], name);
  git('checkout', '-q', '--', 'src/gone.ts');
  git('rm', '-qr', '--cached', '.');
  git('commit', '-qm', 'reset');
  git('add', '-A');
  git('commit', '-qm', 'again');
});

test('the plugin hook speaks only in a folder without code, and needs no Node.js', () => {
  const script = join(dirname(fileURLToPath(import.meta.url)), '../hooks/session-start.sh');
  const start = (cwd) => execFileSync('/bin/sh', [script], { cwd, encoding: 'utf8', env: { PATH: '' } });
  const empty = join(mkdtempSync(join(tmpdir(), 'uasa-empty-')), 'empty');
  mkdirSync(join(empty, '.git'), { recursive: true });
  assert.match(start(empty), /uasa:uasa/);
  writeFileSync(join(empty, 'brief for you.pdf'), '');
  assert.match(start(empty), /uasa:uasa/);
  assert.equal(start(dir), '');
});
