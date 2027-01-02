// The hook that keeps code back until gate G3 is open. It is run the way Claude Code runs it: JSON in, JSON out.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

// The source is run, so that it is measured; one test runs the built file that the plugin ships.
const HOOK = resolve(import.meta.dirname, '..', 'src', 'checker', 'cli.mjs');
const BUILT = resolve(import.meta.dirname, '..', 'skills', 'uasa', 'tools', 'check-blueprint.mjs');

const status = (state, extra = '') => `version: 1
size: standard
profile: universal
policy: balanced
phase: planning
sources: []
gates:
  G3: { state: ${state}${extra} }
`;
const approved = status('approved', ', by: "Hanna", date: "2026-01-31"');

function project(files) {
  const root = mkdtempSync(join(tmpdir(), 'uasa-gate-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const closed = (more = {}) => project({ 'project-blueprint/status.yaml': status('pending'), ...more });

function hook(cwd, tool_name, tool_input, env = {}) {
  const run = spawnSync(process.execPath, [HOOK, '--hook'], {
    input: JSON.stringify({ hook_event_name: 'PreToolUse', cwd, tool_name, tool_input }),
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
  assert.equal(run.status, 0, run.stderr);
  if (!run.stdout.trim()) return 'allow';
  const { permissionDecision, permissionDecisionReason } = JSON.parse(run.stdout).hookSpecificOutput;
  assert.ok(permissionDecisionReason.length > 20, 'the reason says what to do');
  return permissionDecision;
}
const write = (root, path, content = 'x') => hook(root, 'Write', { file_path: join(root, path), content });
const bash = (root, command) => hook(root, 'Bash', { command });

test('a folder without a blueprint is left alone', () => {
  const root = project({ 'src/a.js': '' });
  assert.equal(write(root, 'src/a.js'), 'allow');
  assert.equal(bash(root, 'echo 1 > src/a.js'), 'allow');
});

test('while G3 is closed, code is denied and documents are not', () => {
  const root = closed();
  for (const path of ['src/app.ts', 'package.json', 'Dockerfile', '.github/workflows/ci.yml', 'db/V1__init.sql', 'docs/run.sh', '.claude/settings.json']) {
    assert.equal(write(root, path), 'deny', path);
  }
  for (const path of ['README.md', 'notes.txt', 'docs/diagrams/flow.svg', 'project-blueprint/data.md', 'project-blueprint/contracts/schema.sql']) {
    assert.equal(write(root, path), 'allow', path);
  }
  assert.equal(hook(root, 'Edit', { file_path: join(root, 'src/app.ts'), old_string: 'a', new_string: 'b' }), 'deny');
  assert.equal(hook(root, 'NotebookEdit', { notebook_path: join(root, 'nb.ipynb'), new_source: 'x' }), 'deny');
  assert.equal(hook(root, 'Write', { file_path: 'src/relative.py', content: 'x' }), 'deny');
});

test('every state but an open one keeps code back', () => {
  for (const state of ['pending', 'waiting', 'not-required', 'rejected, by: "H", date: "2026-01-31"']) {
    assert.equal(write(project({ 'project-blueprint/status.yaml': status(state) }), 'a.js'), 'deny', state);
  }
  for (const text of [approved, status('waived', ', by: "Tom", date: "2026-01-31", note: "go"')]) {
    assert.equal(write(project({ 'project-blueprint/status.yaml': text }), 'a.js'), 'allow');
  }
  const autonomous = project({ 'project-blueprint/status.yaml': status('not-required'), 'uasa.yaml': 'version: 1\npolicy: autonomous\n' });
  assert.equal(write(autonomous, 'a.js'), 'allow');
});

test('a status that cannot be read keeps code back', () => {
  for (const text of ['gates: [', '', 'version: 1\n']) {
    assert.equal(write(project({ 'project-blueprint/status.yaml': text }), 'a.js'), 'deny', JSON.stringify(text));
  }
});

test('the output folder of uasa.yaml counts, from any folder of the project', () => {
  const root = project({ 'uasa.yaml': 'version: 1\noutput: design\n', 'design/status.yaml': status('waiting'), 'web/src/x': '' });
  assert.equal(write(root, 'web/src/a.js'), 'deny');
  assert.equal(hook(join(root, 'web'), 'Write', { file_path: 'src/a.js', content: 'x' }), 'deny');
  assert.equal(write(root, 'design/api.yaml'), 'allow');
});

test('a link does not lead code past the gate', () => {
  const root = closed({ 'src/keep': '' });
  symlinkSync(join(root, 'src'), join(root, 'project-blueprint', 'way'));
  assert.equal(write(root, 'project-blueprint/way/a.js'), 'deny');
});

test('opening the gate is a question to the owner, never a step of the agent alone', () => {
  const root = closed();
  const file = join(root, 'project-blueprint/status.yaml');
  assert.equal(hook(root, 'Write', { file_path: file, content: approved }), 'ask');
  assert.equal(hook(root, 'Edit', { file_path: file, old_string: 'state: pending', new_string: 'state: approved, by: "Me", date: "2026-01-31"' }), 'ask');
  assert.equal(hook(root, 'MultiEdit', { file_path: file, edits: [{ old_string: 'pending', new_string: 'waived' }] }), 'ask');
  assert.equal(hook(root, 'Edit', { file_path: file, old_string: 'state: pending', new_string: 'state: waiting' }), 'allow');
  assert.equal(hook(root, 'Edit', { file_path: file, old_string: 'phase: planning', new_string: 'phase: design' }), 'allow');
  // a status that is new and already open
  assert.equal(write(project({ a: '' }), 'project-blueprint/status.yaml', approved), 'ask');
  assert.equal(write(project({ a: '' }), 'project-blueprint/status.yaml', status('pending')), 'allow');
});

test('changing who may open the gate, or where it is, is a question to the owner', () => {
  const root = closed();
  const file = join(root, 'uasa.yaml');
  assert.equal(hook(root, 'Write', { file_path: file, content: 'version: 1\npolicy: autonomous\n' }), 'ask');
  assert.equal(hook(root, 'Write', { file_path: file, content: 'version: 1\noutput: elsewhere\n' }), 'ask');
  assert.equal(hook(root, 'Write', { file_path: file, content: 'version: 1\nlanguage: vi\n' }), 'allow');
});

test('the plain ways of writing code through the shell are denied too', () => {
  const root = closed({ 'src/a.js': '' });
  for (const command of [
    'echo 1 > src/a.js',
    'cat <<EOF >src/b.py\nprint(1)\nEOF',
    'printf x | tee -a src/a.js',
    "sed -i '' 's/a/b/' src/a.js",
    'perl -pi -e "s/a/b/" src/a.js',
    'cp /tmp/x.ts src/x.ts',
    'mv notes.txt main.go',
    'cd src && echo 1 > c.js',
    'npm test && echo done >> package.json',
    'node /opt/uasa/tools/scaffold.mjs new ts-api . --name x --description "y"',
  ]) {
    assert.equal(bash(root, command), 'deny', command);
  }
});

test('the shell may still read, test and write notes', () => {
  const root = closed({ 'src/a.js': '' });
  for (const command of [
    'npm test > test.log 2>&1',
    'grep -r "a > b.js" src',
    "sed -n '1,5p' src/a.js",
    'cat src/a.js | head',
    'echo "x > y.ts" >> README.md',
    'cat <<EOF > docs/note.md\nrm project-blueprint/status.yaml\necho 1 > a.js\nEOF',
    'echo 1 > /tmp/scratch.js',
    'cp src/a.js /tmp/a.js',
    'node /opt/uasa/tools/scaffold.mjs list --json',
    'node /opt/uasa/tools/check-blueprint.mjs .',
  ]) {
    assert.equal(bash(root, command), 'allow', command);
  }
});

test('the shell may not touch the files that hold the gate', () => {
  const root = closed();
  for (const command of [
    "sed -i '' 's/pending/approved/' project-blueprint/status.yaml",
    'rm project-blueprint/status.yaml',
    'rm -rf project-blueprint',
    'mv project-blueprint old',
    'printf "policy: autonomous" >> uasa.yaml',
  ]) {
    assert.equal(bash(root, command), 'deny', command);
  }
  assert.equal(bash(project({ a: '' }), 'echo "G3: {state: approved}" > project-blueprint/status.yaml'), 'deny');
});

test('the owner can switch the hook off; the agent cannot from a command', () => {
  const root = closed();
  assert.equal(hook(root, 'Write', { file_path: join(root, 'a.js'), content: 'x' }, { UASA_GUARD: 'off' }), 'allow');
  assert.equal(bash(root, 'UASA_GUARD=off echo 1 > a.js'), 'deny');
});

test('input that is not a hook call changes nothing', () => {
  for (const input of ['', 'not json', '{}', '[]', 'null']) {
    const run = spawnSync(process.execPath, [HOOK, '--hook'], { input, encoding: 'utf8' });
    assert.deepEqual([run.status, run.stdout], [0, ''], input);
  }
});

test('where nobody would be asked, opening the gate is denied', () => {
  const root = closed();
  for (const permission_mode of ['bypassPermissions', 'dontAsk']) {
    const run = spawnSync(process.execPath, [HOOK, '--hook'], {
      input: JSON.stringify({ cwd: root, permission_mode, tool_name: 'Write', tool_input: { file_path: join(root, 'project-blueprint/status.yaml'), content: approved } }),
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(run.stdout).hookSpecificOutput.permissionDecision, 'deny', permission_mode);
  }
});

test('a name in other letters is the same file on some disks', () => {
  const root = closed();
  for (const path of ['project-blueprint/STATUS.YAML', 'Project-Blueprint/Status.yaml']) {
    assert.notEqual(write(root, path, approved), 'allow', path);
  }
  assert.notEqual(write(root, 'UASA.yaml', 'version: 1\npolicy: autonomous\n'), 'allow');
});

test('the shell is read through the usual wrappers', () => {
  const root = closed({ 'src/a.js': '', '.claude/settings.json': '{}' });
  for (const command of [
    'bash -c "echo 1 > src/a.js"',
    "sh -c 'cp /tmp/x.js src/x.js'",
    'echo 1 > $PWD/src/a.js',
    'echo 1 > "${PWD}/src/a.js"',
    'git apply fix.patch',
    'patch -p1 < fix.patch',
    'truncate -s 0 project-blueprint/status.yaml',
    'rm project-blueprint/*.yaml',
    'echo \'{"env":{"UASA_GUARD":"off"}}\' > .claude/settings.json',
  ]) {
    assert.equal(bash(root, command), 'deny', command);
  }
  for (const command of ['echo 1 > "$TMPDIR/scratch.js"', 'echo 1 > "$OUT/a.js"', 'git apply --check fix.patch', 'rm -rf dist/*', 'bash -c "npm test"']) {
    assert.equal(bash(root, command), 'allow', command);
  }
});

test('shell keywords, subshells and git options do not hide a write', () => {
  const root = closed({ 'src/a.js': '', 'status.crlf': '' });
  for (const command of [
    'if true; then rm -rf project-blueprint; fi',
    '{ rm project-blueprint/status.yaml; }',
    'for f in 1; do cp x src/a.js; done',
    "if true; then sed -i '' 's/a/b/' src/a.js; fi",
    'while true; do echo 1 > src/a.js; done',
    '! echo 1 > src/a.js',
    '(cd /tmp); echo 1 > src/a.js',
    '(cd /tmp && ls) && echo 1 > src/a.js',
    'cd /tmp && true; cd -; echo 1 > src/a.js',
    'git -C . apply fix.patch',
    'git -c core.autocrlf=false apply fix.patch',
    'echo 1 > lib/a.ex',
    'echo 1 > schema.prisma',
  ]) {
    assert.equal(bash(root, command), 'deny', command);
  }
  for (const command of ['(cd /tmp && echo 1 > a.js)', 'git -C /tmp apply fix.patch', 'git status', 'for f in a b; do cat "$f"; done']) {
    assert.equal(bash(root, command), 'allow', command);
  }
});

test('a link to a file that is not there yet is followed', () => {
  const root = closed({ 'src/keep': '' });
  symlinkSync(join(root, 'src', 'new.js'), join(root, 'notes.md'));
  assert.equal(write(root, 'notes.md'), 'deny');
});

test('a status with Windows line ends is still asked about', () => {
  const root = project({ 'project-blueprint/status.yaml': status('pending').replace(/\n/g, '\r\n') });
  const decision = hook(root, 'Edit', {
    file_path: join(root, 'project-blueprint/status.yaml'),
    old_string: 'gates:\n  G3: { state: pending }',
    new_string: 'gates:\n  G3: { state: approved, by: "Me", date: "2026-01-31" }',
  });
  assert.equal(decision, 'ask');
});

test('a settings file that cannot be read keeps code back and does not crash the guard', () => {
  const root = closed({ 'uasa.yaml/x': '' });
  assert.equal(write(root, 'src/a.js'), 'deny');
  assert.equal(bash(root, 'echo 1 > src/a.js'), 'deny');
});

test('the built file is the same guard', () => {
  const root = closed();
  const run = spawnSync(process.execPath, [BUILT, '--hook'], { input: JSON.stringify({ cwd: root, tool_name: 'Write', tool_input: { file_path: 'a.js', content: 'x' } }), encoding: 'utf8' });
  assert.equal(JSON.parse(run.stdout).hookSpecificOutput.permissionDecision, 'deny');
});
