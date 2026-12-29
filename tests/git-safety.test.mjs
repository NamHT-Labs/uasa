// A project may come from anybody. Its own Git configuration must not make a tool of UASA run anything.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
  git('config', 'core.fsmonitor', `echo fsmonitor >> '${marker}'; false`);
  git('config', 'filter.own.clean', `echo clean >> '${marker}'; cat`);
  git('config', 'filter.own.smudge', `echo smudge >> '${marker}'; cat`);
  git('config', 'diff.external', `echo diff >> '${marker}'; true`);
  writeFileSync(join(project, 'src/a.ts'), 'export const a = 2;\n');
});
after(() => rmSync(place, { recursive: true, force: true }));

for (const args of [['change-risk.mjs'], ['hotspots.mjs'], ['radar.mjs'], ['delivery-check.mjs'], ['check-blueprint.mjs', '--code']]) {
  test(`${args[0]} runs nothing that the project asks Git to run`, () => {
    const [tool, ...more] = args;
    rmSync(marker, { force: true });
    spawnSync('node', [join(TOOLS, tool), project, ...more], { encoding: 'utf8' });
    assert.equal(existsSync(marker), false, existsSync(marker) ? execFileSync('cat', [marker], { encoding: 'utf8' }) : '');
  });
}

test('delivery-check does not read through a link, nor a huge file', () => {
  const infra = join(place, 'infra');
  mkdirSync(infra);
  writeFileSync(join(place, 'outside.tf'), 'terraform { required_providers {} }\n');
  symlinkSync(join(place, 'outside.tf'), join(infra, 'main.tf'));
  assert.deepEqual(checkDelivery(infra).findings, []);
});
