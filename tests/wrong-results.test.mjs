// Faults of the tools that a review of 30 December 2026 found: each gave a wrong result in an ordinary project.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { checkCode } from '../src/checker/check-code.mjs';
import { checkBlueprint } from '../src/checker/check.mjs';
import { designedTables } from '../src/checker/contracts.mjs';
import { changeRisk } from '../skills/uasa/tools/change-risk.mjs';
import { checkDelivery } from '../skills/uasa/tools/delivery-check.mjs';
import { gitIn } from '../skills/uasa/tools/shared.mjs';
import { budget } from '../skills/uasa/tools/slo.mjs';

let project;
beforeEach(() => { project = mkdtempSync(join(tmpdir(), 'uasa-wrong-')); });
afterEach(() => rmSync(project, { recursive: true, force: true }));

const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: project, encoding: 'utf8' });
function write(files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(project, path)), { recursive: true });
    writeFileSync(join(project, path), content);
  }
}
const commit = (files, message = 'work') => { write(files); git('add', '-A'); git('commit', '-qm', message); };
function repository(files) {
  git('init', '-q', '-b', 'main');
  commit(files);
  git('checkout', '-qb', 'change');
}
const signsOf = (result) => Object.fromEntries(result.files.map(({ path, signs }) => [path, signs.map(({ why }) => why).join(' | ')]));

// --- check-blueprint --code

const BLUEPRINT = {
  'project-blueprint/traceability.yaml': 'version: 1\nrequirements:\n  - {id: FR-01, priority: must, components: [Booking], tasks: [T-01], tests: [AT-01], verified: "yes"}\nplaces:\n  Booking: src/booking\n',
};

test('a folder named features holds code, not tests', () => {
  write({ ...BLUEPRINT, 'src/features/booking/book.ts': '// TODO AT-01 is not written yet\n' });
  assert.match(checkCode(project).errors.join(), /FR-01 counts as finished, but no test file names AT-01/);
});
test('a .feature file is a test, and a contract under spec/ is a contract', () => {
  write({ ...BLUEPRINT, 'src/booking/a.ts': '', 'features/book.feature': 'Scenario: AT-01\n', 'spec/openapi.yaml': 'paths:\n  /admin/drop:\n    post: {}\n  /bookings:\n    get: {}\n', 'project-blueprint/api.md': '| Call |\n|---|\n| `GET /bookings` |\n' });
  const { errors } = checkCode(project);
  assert.deepEqual(errors, ['POST /admin/drop is in openapi.yaml, but not in api.md']);
});
test('Go names its tests TestAT01, and __tests__ is no module', () => {
  write({ ...BLUEPRINT, 'src/booking/book.go': '', 'src/booking/book_test.go': 'func TestAT01(t *testing.T) {}\n', 'src/__tests__/x.test.ts': '' });
  assert.deepEqual(checkCode(project).errors, []);
});
test('headings with numbers or the word table still name the table', () => {
  const tables = designedTables('### 3.1 appointments\n\n| Column |\n|---|\n| id |\n\n## Users table\n\n| Column |\n|---|\n| id |\n');
  assert.deepEqual([...tables.keys()], ['appointments', 'users']);
});

// --- change-risk

test('a secret and a command are seen also in folders that tools usually write', () => {
  repository({ 'a.txt': 'x' });
  write({ 'build/deploy.sh.ts': `const k = 'AKIA${'A'.repeat(16)}';\n`, 'src/vendor/auth.ts': 'eval(input);\n', 'dist/app.min.js': 'eval(x)\n' });
  const result = changeRisk(project);
  assert.match(signsOf(result)['build/deploy.sh.ts'], /looks like a secret/);
  assert.match(signsOf(result)['src/vendor/auth.ts'], /runs something/);
  assert.deepEqual(result.generated.map(({ path }) => path), ['dist/app.min.js']);
});

const dangers = {
  'an f-string query': ['a.py', 'q = f"select * from users where id = {uid}"', /puts a query together/],
  'a Sprintf query': ['a.go', 'q := fmt.Sprintf("SELECT * FROM users WHERE id = %s", id)', /puts a query together/],
  'a query over several lines': ['a.ts', 'db.query(`\n  select *\n  from users\n  where id = ${id}\n`)', /puts a query together/],
  'exec of a child process': ['a.ts', 'cp.exec(userInput);', /runs something/],
  'a new kind of GitHub token': ['a.ts', `const t = 'github_pat_${'a1'.repeat(30)}';`, /looks like a secret/],
  'a project key': ['a.ts', `const t = 'sk-proj-${'a1'.repeat(24)}';`, /looks like a secret/],
};
for (const [name, [path, content, expected]] of Object.entries(dangers)) {
  test(`sees ${name}`, () => {
    repository({ 'x.txt': 'x' });
    write({ [path]: content });
    assert.match(signsOf(changeRisk(project))[path], expected);
  });
}
test('sees that calls which required something are gone', () => {
  repository({ 'src/a.ts': 'requireOwner(u, o);\nrequireAdmin(u);\nensureLoggedIn(u);\nsave();\n' });
  write({ 'src/a.ts': 'save();\n' });
  assert.match(signsOf(changeRisk(project))['src/a.ts'], /a check was here and is gone/);
});
test('an error message is no query, and a moved test file is not gone', () => {
  repository({ 'test/user.test.ts': "it('a', () => expect(1).toBe(1));\nit('b', () => expect(2).toBe(2));\n" });
  write({ 'src/a.ts': 'throw new Error(`Failed to update user ${id}`);\n', 'tests/unit/user.test.ts': "it('a', () => expect(1).toBe(1));\nit('b', () => expect(2).toBe(2));\n" });
  rmSync(join(project, 'test'), { recursive: true });
  const found = signsOf(changeRisk(project));
  assert.equal(found['src/a.ts'], '');
  assert.equal(found['test/user.test.ts'], '');
});
test('a clone without history says so instead of blaming the branch for the work of others', () => {
  repository({ 'a.ts': 'x' });
  commit({ 'b.ts': 'y' });
  git('checkout', '-q', 'main');
  commit({ 'src/auth.ts': 'if (!allowed(u)) throw 1;\n' });
  const shallow = `${project}-shallow`;
  try {
    execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', 'change', `file://${project}`, shallow]);
    execFileSync('git', ['fetch', '-q', '--depth', '1', 'origin', 'main:refs/remotes/origin/main'], { cwd: shallow });
    assert.throws(() => changeRisk(shallow), /history/);
  } finally {
    rmSync(shallow, { recursive: true, force: true });
  }
});

// --- reading Git

test('a split index is read, and a repository that cannot be read is not walked as a plain folder', () => {
  git('init', '-q', '-b', 'main');
  commit({ '.env': 'TOKEN=abcd\n', 'a.ts': 'x' });
  git('update-index', '--split-index');
  assert.match(checkDelivery(project).findings.map(({ file }) => file).join(), /\.env/);
  writeFileSync(join(project, '.git/index'), 'broken');
  assert.throws(() => checkDelivery(project), /Git/);
});
test('settings that only say how files are written are kept', () => {
  git('init', '-q', '-b', 'main');
  git('config', 'core.autocrlf', 'true');
  commit({ 'a.ts': 'one\r\ntwo\r\n' });
  assert.equal(gitIn(project, ['diff', '--stat']).stdout, git('diff', '--stat'));
});

// --- delivery-check

const found = (files) => { write(files); return checkDelivery(project).findings.map(({ level, file, why }) => `${level} ${file} ${why}`).join('\n'); };
const HEAD = 'on: push\npermissions: {}\njobs:\n  a:\n    timeout-minutes: 1\n    steps:\n';

test('no alarm: a user set in an earlier stage, numbers in settings, a patch without containers, safe fields, a module', () => {
  assert.equal(found({
    Dockerfile: 'FROM node:22-alpine AS base\nUSER node\nFROM base\nENV MAX_TOKENS=4096 TOKEN_TTL_SECONDS=3600 PASSWORD_MIN_LENGTH=1000\n',
    '.dockerignore': 'x\n',
    'k8s/replicas.yaml': 'kind: Deployment\nmetadata:\n  name: app\nspec:\n  replicas: 3\n',
    '.github/workflows/ci.yml': `${HEAD}      - run: echo \${{ github.event.repository.name }} \${{ github.event.pull_request.base.ref }} \${{ github.event.pull_request.number }}\n`,
    'infra/.terraform.lock.hcl': '',
    'infra/main.tf': 'terraform {\n  required_providers {}\n}\n',
    'infra/modules/vpc/versions.tf': 'terraform {\n  required_providers {}\n}\n',
  }), '');
});
test('other forms of workflows are read', () => {
  const text = found({
    '.github/workflows/a.yml': 'on:\n    - pull_request_target\njobs:\n    one:\n        permissions: {}\n        runs-on: x\n        steps:\n            - run: echo \'${{ toJSON(github.event) }}\'\n            - run: echo ${{ github.event.pull_request.head.repo.default_branch }}\n    two:\n        timeout-minutes: 1\n        runs-on: x\n',
    '.github/actions/greet/action.yml': 'runs:\n  using: composite\n  steps:\n    - uses: evil/x@main\n    - run: echo "${{ github.event.issue.title }}"\n      shell: bash\n',
  });
  assert.match(text, /a\.yml "pull_request_target"/);
  assert.equal(text.match(/a\.yml text from outside/g)?.length, 2);
  assert.match(text, /a\.yml a job without "timeout-minutes"/);
  assert.match(text, /a\.yml no "permissions"/, 'the second job has none');
  assert.match(text, /action\.yml an action of somebody else/);
  assert.match(text, /action\.yml text from outside/);
  assert.doesNotMatch(text, /action\.yml no "permissions"/);
});
const misses = {
  'a privileged CronJob': [{ 'k.yaml': 'kind: CronJob\nspec:\n  containers:\n    - image: a:latest\n      securityContext: {privileged: true}\n        \n' }, /fixed version/],
  'a comment after the kind': [{ 'k.yaml': 'kind: Deployment # api\nspec:\n  containers:\n    - image: a:latest\n' }, /fixed version/],
  'storage asked for is no memory limit': [{ 'k.yaml': 'kind: StatefulSet\nspec:\n  containers:\n    - image: a:1\n      readinessProbe: {}\n  volumeClaimTemplates:\n    - spec:\n        resources:\n          requests:\n            storage: 1Gi\n' }, /no "resources"/],
  'USER inside a heredoc is not the user': [{ Dockerfile: 'FROM nginx:1.27\nCOPY <<EOF /etc/nginx/nginx.conf\nuser nginx;\nEOF\n' }, /runs as root/],
  'a tracked container file in build/': [{ 'build/Dockerfile': 'FROM ubuntu:latest\nUSER app\n' }, /build\/Dockerfile the base image/],
};
for (const [name, [files, expected]] of Object.entries(misses)) {
  test(`finds ${name}`, () => {
    git('init', '-q');
    assert.match(found(files), expected);
  });
}

// --- slo

test('the budget counts whole requests, and no ticket fires while the objective is met', () => {
  assert.equal(budget(99.9, { perHour: 1000 }).failedRequests, 720);
  for (const days of [7, 28]) assert.ok(budget(99.9, { days }).alerts[2].ratio >= 0.000999999, `${days} days`);
});

// --- found by the review of 1.9.0 before its release

test('only the settings of the owner can open the gate without an approval', () => {
  cpSync(join(import.meta.dirname, '..', 'examples', 'clinic-booking'), project, { recursive: true });
  const path = join(project, 'project-blueprint', 'status.yaml');
  const status = readFileSync(path, 'utf8').replace(/^phase: .*$/m, 'phase: implementation').replace(/^policy: .*$/m, 'policy: autonomous').replace(/G3:[^\n]*(\n {4}[^\n]*)*/, 'G3: { state: not-required }');
  writeFileSync(path, status);
  assert.match(checkBlueprint(project).errors.join('\n'), /gate G3 is "not-required"/, 'the status file is written by the agent');
  writeFileSync(join(project, 'uasa.yaml'), 'version: 1\npolicy: autonomous\n');
  assert.doesNotMatch(checkBlueprint(project).errors.join('\n'), /gate G3/);
});

test('nothing hides behind what only looks like a heredoc', () => {
  git('init', '-q');
  for (const line of ['RUN echo "a<<b"', 'RUN cat <<<value', 'RUN echo $((1<<shift))', 'LABEL note=<<EOF', 'RUN <<NEVERENDS']) {
    assert.match(found({ Dockerfile: `FROM node:24\nUSER node\n${line}\nUSER root\n`, '.dockerignore': '' }), /runs as root/, line);
  }
});

test('outside text is seen behind a string with braces', () => {
  git('init', '-q');
  assert.match(found({ '.github/workflows/a.yml': `${HEAD}      - run: echo "\${{ format('{0}', github.event.issue.title) }}"\n` }), /text from outside/);
});

test('a test file that is moved out of the tests is gone', () => {
  const body = "it('a', () => expect(1).toBe(1));\n";
  repository({ 'test/one.test.ts': body, 'test/two.test.ts': body });
  rmSync(join(project, 'test/one.test.ts'));
  rmSync(join(project, 'test/two.test.ts'));
  write({ 'notes/one.txt': body, 'tests/two.test.ts': body });
  const found = signsOf(changeRisk(project));
  const gone = ['test/one.test.ts', 'test/two.test.ts'].filter((path) => /a whole file of tests is gone/.test(found[path]));
  assert.equal(gone.length, 1, 'one arrival excuses one deletion, and only among tests');
});

test('a heredoc is read as BuildKit reads it: quotes, escapes, continued lines, any end word', () => {
  git('init', '-q');
  const root = (body) => /runs as root/.test(found({ Dockerfile: `FROM node:24\n${body}\n`, '.dockerignore': '' }));
  // Not a heredoc: what follows are real instructions.
  assert.ok(root('USER node\nRUN echo "say \\" <<EOF here"\nUSER root\nEOF'), 'an escaped quote');
  assert.ok(root('USER node\nRUN echo "x \\\n<<EOF"\nUSER root\nEOF'), 'a text over two lines');
  assert.ok(root('USER node\nRUN ["echo", "<<EOF"]\nUSER root\nEOF'), 'the form without a shell');
  // A heredoc: a USER inside it is only text.
  assert.ok(root('COPY <<END-OF /x\nUSER app\nEND-OF'), 'a word with a hyphen');
  assert.ok(root('RUN 3<<-"my.end" cat\nUSER app\nmy.end'), 'with a number and quotes');
  assert.ok(root('RUN <<A <<B\nUSER a\nA\nUSER b\nB'), 'two of them');
});

test('names dependencies that nothing watches, and a missing lock file', () => {
  git('init', '-q');
  const manifest = { 'package.json': '{"dependencies": {"a": "1"}}' };
  assert.match(found(manifest), /look package\.json nothing watches[\s\S]*look package\.json no lock file/);
  assert.equal(found({ '.github/dependabot.yml': 'version: 2\n', 'package-lock.json': '{}', 'packages/x/package.json': '{"devDependencies": {"b": "1"}}', 'lib/package.json': '{"dependencies": {}}' }), '');
});

test('where git itself does not run, the tools say so instead of treating a repository as none', () => {
  git('init', '-q', '-b', 'main');
  commit({ 'db/migrations/1.sql': 'DROP TABLE a;' });
  const bin = join(project, '..', `${project.split('/').pop()}-bin`);
  mkdirSync(bin);
  writeFileSync(join(bin, 'git'), '#!/bin/sh\necho "git: error: could not create cache file" >&2\nexit 72\n', { mode: 0o755 });
  try {
    for (const tool of ['migration-check', 'change-risk', 'hotspots']) {
      const run = spawnSync(process.execPath, [join(import.meta.dirname, '..', 'skills/uasa/tools', `${tool}.mjs`), project], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
      assert.notEqual(run.status, 0, tool);
      assert.match(run.stderr, /Git could not read this repository[\s\S]*cache file/, `${tool}: ${run.stdout}${run.stderr}`);
    }
  } finally {
    rmSync(bin, { recursive: true, force: true });
  }
});
