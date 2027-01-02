// Every tool from the command line: what it prints, and with which code it ends.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync, symlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT, folder, git, repository, run, write } from './helpers.mjs';

const CHECKER = join(ROOT, 'src/checker/cli.mjs');
const ends = (result, status, ...patterns) => {
  assert.equal(result.status, status, result.stdout + result.stderr);
  for (const pattern of patterns) assert.match(result.stdout + result.stderr, pattern);
};

test('check-blueprint: help, unknown option, a good project and a bad one', () => {
  ends(run(CHECKER, ['--help']), 0, /Usage: node check-blueprint/, /UASA_GUARD=off/);
  ends(run(CHECKER, ['--nope']), 2, /Unknown option --nope/);
  ends(run(CHECKER, [join(ROOT, 'examples/clinic-booking')]), 0, /The parts fit together/);
  ends(run(CHECKER, [folder()]), 1, /error +There is no folder project-blueprint/, /to fix/);
  ends(run(CHECKER, ['--code', folder()]), 1, /traceability\.yaml/);
});

test('check-blueprint: a fault of the guard itself does not let the call pass', () => {
  const closed = folder({ 'project-blueprint/status.yaml': 'gates: { G3: { state: pending } }\n' });
  const guard = (call) => run(CHECKER, ['--hook'], { input: JSON.stringify(call) });
  // "edits" that is no list makes the guard fail where it reads the change.
  const strange = (cwd) => ({ cwd, tool_name: 'MultiEdit', tool_input: { file_path: 'project-blueprint/status.yaml', edits: 5 } });
  ends(guard(strange(closed)), 0, /"deny"/, /gate guard failed/);
  assert.equal(guard(strange(folder({ 'project-blueprint/keep': '' }))).stdout.includes('deny'), false);
  // Where it cannot even tell whether there is a gate, the exit code blocks.
  ends(guard({ cwd: 5, tool_name: 'Write', tool_input: { file_path: 'a.js' } }), 2, /UASA gate guard failed/);
});

const FLOW = { type: 'workflow', title: 'Order', nodes: [{ id: 'a', label: 'Cart' }, { id: 'b', label: 'Paid' }], edges: [{ from: 'a', to: 'b', label: 'pays' }] };

test('diagram: help, the kinds, a picture, and what has to be corrected', () => {
  ends(run('diagram.mjs', ['--help']), 0, /Usage: node diagram/);
  ends(run('diagram.mjs'), 2, /Usage/);
  ends(run('diagram.mjs', ['--kinds']), 0, /kind /, /tone /);
  const root = folder({ 'a.json': FLOW, 'broken.json': '{', 'wrong.json': { type: 'workflow' } });
  ends(run('diagram.mjs', [join(root, 'a.json')]), 0, /wrote .*a\.svg/, /wrote .*a\.html/);
  assert.match(readFileSync(join(root, 'a.svg'), 'utf8'), /^<svg|<\?xml/);
  ends(run('diagram.mjs', [join(root, 'a.json'), '--out', join(root, 'b.svg')]), 0, /wrote .*b\.svg/);
  assert.equal(existsSync(join(root, 'b.html')), false);
  ends(run('diagram.mjs', [join(root, 'a.json'), '--out', join(root, 'a.png')]), 1, /has to end in \.svg or \.html/);
  ends(run('diagram.mjs', [join(root, 'broken.json')]), 1, /to correct/);
  ends(run('diagram.mjs', [join(root, 'wrong.json')]), 1, /to correct +title is missing/);
});

test('diagram: says when lines cross or something overlaps', () => {
  const nodes = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, label: `Box ${id}` }));
  const edges = ['a', 'b', 'c'].flatMap((from) => ['d', 'e', 'f'].map((to) => ({ from, to, label: 'a rather long label of a line' })));
  const root = folder({ 'x.json': { type: 'dataflow', title: 'Crossing', nodes, edges } });
  const result = run('diagram.mjs', [join(root, 'x.json')]);
  assert.ok([0, 3].includes(result.status), result.stderr);
  assert.match(result.stdout, /lines cross|overlap/);
});

test('slo: help, wrong input, the budget as text and as data', () => {
  ends(run('slo.mjs', ['--help']), 0, /Usage: node slo/);
  ends(run('slo.mjs'), 2, /Usage/);
  ends(run('slo.mjs', ['101']), 2, /./);
  ends(run('slo.mjs', ['99.9']), 0, /Objective 99\.9 % over 30 days/, /Error budget/);
  ends(run('slo.mjs', ['99', '--days', '7', '--per-hour', '100000']), 0, /over 7 days/, /failed requests/);
  ends(run('slo.mjs', ['99.9', '--per-hour', '10']), 0, /too little traffic/);
  ends(run('slo.mjs', ['50']), 0, /cannot fire/);
  const data = JSON.parse(run('slo.mjs', ['99.9', '--json']).stdout);
  assert.equal(data.target, 99.9);
  assert.ok(data.alerts.length > 0);
});

test('migration-check: help, findings with their end code, data and wrong use', () => {
  ends(run('migration-check.mjs', ['--help']), 0, /Usage: node migration-check/);
  ends(run('migration-check.mjs', ['--dialect', 'oracle']), 2, /postgres or mysql/);
  ends(run('migration-check.mjs', [folder()]), 0, /Read 0 migration files/, /Nothing to read/);
  const root = folder({ 'db/migrations/1.sql': 'DROP TABLE users;', 'db/migrations/2.sql': 'CREATE TABLE a (id int);' });
  ends(run('migration-check.mjs', [root]), 1, /fix +`db\/migrations\/1\.sql` line 1, table `users`/, /use --since/);
  assert.equal(JSON.parse(run('migration-check.mjs', [root, '--json']).stdout).files.length, 2);
  ends(run('migration-check.mjs', [root, '--since', 'main']), 2, /needs a Git repository/);
  const clean = repository({ 'db/migrations/1.sql': 'CREATE TABLE a (id int);' });
  ends(run('migration-check.mjs', [clean]), 0, /Nothing found of what this tool can see/);
  write(clean, { 'db/migrations/2.sql': 'ALTER TABLE a DROP COLUMN id;' });
  ends(run('migration-check.mjs', [clean, '--since', 'main']), 1, /that are new since `main`/, /2\.sql/);
});

test('delivery-check: help, findings, data and a folder that is not there', () => {
  ends(run('delivery-check.mjs', ['--help']), 0, /Usage: node delivery-check/);
  ends(run('delivery-check.mjs', [join(folder(), 'missing')]), 2, /./);
  ends(run('delivery-check.mjs', [folder()]), 0, /Read 0 workflow/, /not the same as safe/);
  const root = folder({ Dockerfile: 'FROM node\n', 'infra/main.tf': 'terraform { required_providers {} }\n', 'infra/state.tfstate': '{}' });
  ends(run('delivery-check.mjs', [root]), 1, /runs as root/, /state of Terraform/, /terraform\.lock\.hcl/, /\.dockerignore/);
  assert.ok(JSON.parse(run('delivery-check.mjs', [root, '--json']).stdout).findings.length > 2);
});

test('change-risk and hotspots: help, data, and a folder without history', () => {
  ends(run('change-risk.mjs', ['--help']), 0, /Usage: node change-risk/);
  ends(run('change-risk.mjs', [folder()]), 1, /no Git repository/);
  const root = repository({ 'a.js': 'x' });
  git(root, 'checkout', '-qb', 'work');
  ends(run('change-risk.mjs', [root]), 0, /Nothing changed compared with/);
  write(root, { 'src/auth.js': 'eval(x)\n', 'README.md': 'x', 'package-lock.json': '{}', 'dist/x.min.js': 'a' });
  ends(run('change-risk.mjs', [root, '--base', 'main']), 0, /Read first/, /Without a sign/, /Written by tools/);
  assert.equal(JSON.parse(run('change-risk.mjs', [root, '--json']).stdout).base, 'main');
  ends(run('change-risk.mjs', [root, '--base', 'nowhere']), 1, /no branch, tag or commit/);

  ends(run('hotspots.mjs', ['--help']), 0, /Usage: node hotspots/);
  ends(run('hotspots.mjs', [folder()]), 1, /no Git repository/);
  ends(run('hotspots.mjs', [root, '--since', '1 year ago', '--limit', '3']), 0, /Heat \| File/, /history is short/);
  assert.equal(JSON.parse(run('hotspots.mjs', [root, '--json']).stdout).commits, 1);
});

test('hotspots: files that change together across folders, named by their folder', () => {
  const root = repository({ 'web/cart/index.js': '0', 'api/orders/index.js': '0', 'test/cart.test.js': '0' });
  for (let i = 1; i <= 5; i++) {
    write(root, { 'web/cart/index.js': `if (${i}) {}`, 'api/orders/index.js': `if (${i}) {}` });
    git(root, 'commit', '-qam', `${i}`);
  }
  ends(run('hotspots.mjs', [root]), 0, /changed together/, /web\/cart\/index\.js.*yes/, /api\/orders\/index\.js.*\*\*no\*\*/);
});

test('radar: help, facts, data, and a report that is not written over', () => {
  ends(run('radar.mjs', ['--help']), 0, /Usage: node radar/);
  const root = folder({ 'a.js': '', 'b.js': '', 'c.js': '' });
  assert.equal(JSON.parse(run('radar.mjs', [root, '--facts']).stdout).code, '3 files');
  assert.ok(JSON.parse(run('radar.mjs', [root, '--json']).stdout).proposals.length > 0);
  ends(run('radar.mjs', [root, '--write', 'docs/radar.md']), 0, /wrote docs\/radar\.md/);
  ends(run('radar.mjs', [root, '--write', 'docs/radar.md']), 1, /exists and may contain your notes/);
  ends(run('radar.mjs', [root, '--write', '../outside.md']), 1, /outside/);
});

test('scaffold: list, show, new and every wrong use', () => {
  ends(run('scaffold.mjs'), 0, /scaffold - start a project/);
  ends(run('scaffold.mjs', ['nope']), 2, /Unknown command "nope"/);
  ends(run('scaffold.mjs', ['list']), 0, /ts-api +api +typescript/);
  ends(run('scaffold.mjs', ['list', '--language', 'cobol']), 0, /No starter matches/);
  const listed = JSON.parse(run('scaffold.mjs', ['list', '--json', '--type', 'api']).stdout);
  assert.ok(listed.every(({ type, missingTools }) => type === 'api' && Array.isArray(missingTools)));
  ends(run('scaffold.mjs', ['show', 'java-api']), 0, /Use when:/, /--set group=/);
  ends(run('scaffold.mjs', ['show', 'nope']), 1, /Unknown starter/);
  ends(run('scaffold.mjs', ['show']), 1, /Unknown starter/);
  ends(run('scaffold.mjs', ['new', 'ts-api']), 1, /Usage: scaffold new/);
  ends(run('scaffold.mjs', ['new', 'ts-api', join(folder(), 'x'), '--set', 'bad']), 1, /--set expects key=value/);
  ends(run('scaffold.mjs', ['verify']), 1, /Usage: scaffold verify/);

  const dir = join(folder(), 'shop');
  ends(run('scaffold.mjs', ['new', 'ts-api', dir, '--dry-run']), 0, /package\.json/);
  assert.equal(existsSync(dir), false);
  ends(run('scaffold.mjs', ['new', 'ts-api', dir, '--no-git', '--description', 'A shop']), 0, /Created \d+ files/, /npm install/);
  assert.equal(existsSync(join(dir, '.git')), false);
  ends(run('scaffold.mjs', ['new', 'ts-api', dir]), 1, /already exist/);
  const designed = folder({ 'project-blueprint/decisions/0001-x.md': '# x' });
  ends(run('scaffold.mjs', ['new', 'ts-api', designed, '--name', 'shop']), 0, /Decisions are kept in project-blueprint\/decisions/);
});

test('scaffold: names the programs that are missing, and "verify" fails where they are', () => {
  // A path with Git only: no package manager, no Java. Nothing is installed or fetched.
  const bin = folder();
  symlinkSync(execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim(), join(bin, 'git'));
  const env = { ...process.env, PATH: bin };
  ends(run('scaffold.mjs', ['new', 'java-api', join(folder(), 'shop')], { env }), 0, /Not installed on this machine[\s\S]*java/);
  ends(run('scaffold.mjs', ['verify', 'ts-cli'], { env }), 1, /FAIL setup: npm install/, /Failed: ts-cli/);
  ends(run('scaffold.mjs', ['verify', 'ts-cli', '--keep'], { env }), 1, /kept in /);
  ends(run('scaffold.mjs', ['verify', '--all'], { env }), 1, /go-api/);
  ends(run('scaffold.mjs', ['new', 'ts-api', join(folder(), 'x'), '--blueprint', 'design']), 1, /has no folder decisions/);
});

test('scaffold: a value for an option, and what "verify" says when everything holds', () => {
  const dir = join(folder(), 'shop');
  ends(run('scaffold.mjs', ['new', 'java-api', dir, '--set', 'group=com.acme', '--no-git']), 0, /Created/);
  assert.ok(existsSync(join(dir, 'src/main/java/com/acme/shop')));

  // A stand-in for npm: everything passes, and the check of the architecture refuses from its second run on,
  // with the reason of every probe. The real tools are proven by "scaffold verify" itself.
  const { probes } = JSON.parse(readFileSync(join(ROOT, 'skills/uasa/starters/ts-cli/starter.json'), 'utf8'));
  const bin = folder({ reasons: probes.map(({ expect }) => expect).join('\n') });
  write(bin, { npm: `#!/bin/sh\nif [ "$2" = lint ]; then if [ -e "${bin}/seen" ]; then cat "${bin}/reasons"; exit 1; fi; : > "${bin}/seen"; fi\n` });
  chmodSync(join(bin, 'npm'), 0o755);
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
  ends(run('scaffold.mjs', ['verify', 'ts-cli'], { env }), 0, /All 1 passed/);
});
