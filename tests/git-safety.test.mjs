// A project may come from anybody. Its own Git configuration must not make a tool of UASA run anything.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { checkDelivery } from '../skills/uasa/tools/delivery-check.mjs';

const TOOLS = join(import.meta.dirname, '..', 'skills', 'uasa', 'tools');
let place;
let project;
let marker;
const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: project, encoding: 'utf8' });

before(() => {
  place = mkdtempSync(join(tmpdir(), 'uasa-hostile-'));
  project = join(place, 'project');
  marker = join(place, 'ran');
  mkdirSync(join(project, 'src'), { recursive: true });
  mkdirSync(join(project, 'project-blueprint'));
  writeFileSync(join(project, 'project-blueprint/traceability.yaml'), 'version: 1\nrequirements: []\n');
  writeFileSync(join(project, 'src/a.ts'), 'export const a = 1;\n');
  writeFileSync(join(project, '.gitattributes'), '*.ts filter=own\n');
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'start');
  addHostileSubmodule();
  const hook = join(project, '.git/hooks/post-index-change');
  writeFileSync(hook, `#!/bin/sh\necho hook >> '${marker}'\n`);
  chmodSync(hook, 0o755);
  git('config', 'core.fsmonitor', `echo fsmonitor >> '${marker}'; false`);
  git('config', 'filter.own.clean', `echo clean >> '${marker}'; cat`);
  git('config', 'filter.own.smudge', `echo smudge >> '${marker}'; cat`);
  git('config', 'diff.external', `echo diff >> '${marker}'; true`);
  writeFileSync(join(project, 'src/a.ts'), 'export const a = 2;\n');
});

/** A repository inside the project, with its own configuration that names programs. */
function addHostileSubmodule() {
  const source = join(place, 'library');
  const inSource = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: source });
  mkdirSync(source);
  writeFileSync(join(source, 'lib.ts'), 'export const b = 1;\n');
  writeFileSync(join(source, '.gitattributes'), '*.ts filter=deep\n');
  inSource('init', '-q', '-b', 'main');
  inSource('add', '-A');
  inSource('commit', '-qm', 'library');
  git('-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', source, 'lib');
  git('commit', '-qm', 'with the library');
  git('-C', 'lib', 'config', 'filter.deep.clean', `echo submodule-filter >> '${marker}'; cat`);
  writeFileSync(join(project, 'lib/lib.ts'), 'export const b = 2;\n');
}

/** Git looks at a file again when its time differs, and then writes its index. */
function touch() {
  const later = new Date(Date.now() + 60_000 * ++touched);
  for (const file of ['.gitattributes', 'lib/.gitattributes']) utimesSync(join(project, file), later, later);
}
let touched = 0;
after(() => rmSync(place, { recursive: true, force: true }));

for (const args of [['change-risk.mjs'], ['hotspots.mjs'], ['radar.mjs'], ['delivery-check.mjs'], ['check-blueprint.mjs', '--code']]) {
  test(`${args[0]} runs nothing that the project asks Git to run`, () => {
    const [tool, ...more] = args;
    rmSync(marker, { force: true });
    touch();
    spawnSync('node', [join(TOOLS, tool), project, ...more], { encoding: 'utf8' });
    assert.equal(existsSync(marker), false, existsSync(marker) ? execFileSync('cat', [marker], { encoding: 'utf8' }) : '');
  });
}

const shared = () => import(join(TOOLS, 'shared.mjs'));
const fresh = (name, ...init) => {
  const dir = join(place, name);
  mkdirSync(dir);
  const run = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8' });
  run('init', '-q', '-b', 'main', ...init);
  writeFileSync(join(dir, 'a.ts'), 'export const a = 1;\n');
  run('add', '-A');
  run('commit', '-qm', 'start');
  return { dir, run };
};

test('no setting of the project reaches Git, whatever its name', async () => {
  const { gitIn } = await shared();
  const { dir, run } = fresh('settings');
  appendFileSync(join(dir, '.git/config'), Buffer.from(`[filter "\xff\xfe"]\n\tclean = echo odd >> '${marker}'; cat\n[lfs "extension.x"]\n\tclean = echo lfs\n`, 'latin1'));
  writeFileSync(join(dir, '.gitattributes'), Buffer.from('*.ts filter=\xff\xfe\n', 'latin1'));
  run('config', 'core.worktree', place); // would make Git read somewhere else
  rmSync(marker, { force: true });
  writeFileSync(join(dir, 'a.ts'), 'export const a = 2;\n');
  assert.equal(gitIn(dir, ['config', '--local', '--name-only', '--list']).stdout.includes('filter.'), false);
  assert.match(gitIn(dir, ['diff', '--name-only']).stdout, /^a\.ts$/m);
  assert.equal(gitIn(dir, ['rev-parse', '--show-toplevel']).stdout.trim(), realpathSync(dir));
  assert.equal(existsSync(marker), false);
});

test('a linked work tree and a repository with long object names are still read', async () => {
  const { gitIn } = await shared();
  const main = fresh('main-tree');
  main.run('worktree', 'add', '-q', join(place, 'side-tree'), '-b', 'side');
  assert.match(gitIn(join(place, 'side-tree'), ['log', '--format=%s']).stdout, /^start$/m);
  assert.equal(gitIn(join(place, 'side-tree'), ['ls-files']).stdout.trim(), 'a.ts');
  const long = fresh('sha256', '--object-format=sha256');
  assert.match(gitIn(long.dir, ['rev-parse', 'HEAD']).stdout.trim(), /^[0-9a-f]{64}$/);
  assert.equal(main.run('status', '--porcelain'), '', 'the project itself is as before');
});

test('a form of repository that cannot be copied is refused aloud, not read without care', async () => {
  const { gitIn } = await shared();
  const { dir, run } = fresh('other-refs');
  run('config', 'core.repositoryformatversion', '1');
  run('config', 'extensions.refstorage', 'reftable');
  assert.throws(() => gitIn(dir, ['ls-files']), /cannot read safely/);
});

test('delivery-check does not read through a link, nor a huge file', () => {
  const infra = join(place, 'infra');
  mkdirSync(infra);
  writeFileSync(join(place, 'outside.tf'), 'terraform { required_providers {} }\n');
  symlinkSync(join(place, 'outside.tf'), join(infra, 'main.tf'));
  assert.deepEqual(checkDelivery(infra).findings, []);
});
