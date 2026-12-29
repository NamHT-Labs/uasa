import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { listIds, loadStarter, manifestProblems, missingTools } from '../skills/uasa/tools/scaffold/catalog.mjs';
import { buildTokens, generate, planFiles } from '../skills/uasa/tools/scaffold/generate.mjs';

let dir;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'uasa-scaffold-')); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const date = '2026-01-02';
const make = (extra = {}) => generate({ starterId: 'ts-api', dir: join(dir, 'shop'), name: 'shop', date, ...extra });

test('writes a project and starts a git repository without committing', () => {
  make();
  assert.ok(existsSync(join(dir, 'shop/.claude/settings.json')));
  assert.ok(existsSync(join(dir, 'shop/.git')));
  assert.throws(() => execFileSync('git', ['log'], { cwd: join(dir, 'shop'), stdio: 'pipe' }));
});

test('never overwrites: one conflict means nothing is written', () => {
  mkdirSync(join(dir, 'shop'));
  writeFileSync(join(dir, 'shop/README.md'), 'mine');
  assert.throws(() => make(), /README\.md/);
  assert.equal(readFileSync(join(dir, 'shop/README.md'), 'utf8'), 'mine');
  assert.deepEqual(readdirSync(join(dir, 'shop')), ['README.md']);
});

test('a link in the folder never carries files somewhere else', () => {
  const outside = join(dir, 'outside');
  mkdirSync(outside);
  mkdirSync(join(dir, 'shop'));
  symlinkSync(join(outside, 'x.md'), join(dir, 'shop/README.md')); // leads to a file that does not exist
  assert.throws(() => make(), /already exist[\s\S]*README\.md/);
  unlinkSync(join(dir, 'shop/README.md')); // rmSync leaves a link that leads nowhere
  symlinkSync(outside, join(dir, 'shop/src'));
  assert.throws(() => make(), /leads these files outside[\s\S]*src\/main\.ts/);
  assert.deepEqual(readdirSync(outside), []);
  assert.deepEqual(readdirSync(join(dir, 'shop')), ['src']);
});

test('dry run writes nothing', () => {
  assert.ok(make({ dryRun: true }).files.length > 10);
  assert.equal(existsSync(join(dir, 'shop')), false);
});

test('rejects unknown options, unsafe descriptions and unknown starters', () => {
  assert.throws(() => make({ options: { nope: '1' } }), /no option "nope"/);
  assert.throws(() => make({ description: 'say "hi"' }), /one line/);
  assert.throws(() => make({ starterId: 'cobol' }), /Known: .*ts-api/);
  assert.throws(() => make({ starterId: '_shared' }), /Unknown starter/);
});

test('a manifest without probes is refused', () => {
  assert.match(manifestProblems({ commands: {} }).join(), /"probes" is missing/);
});

test('with a blueprint, its decisions are the only ones', () => {
  mkdirSync(join(dir, 'shop/project-blueprint/decisions'), { recursive: true });
  writeFileSync(join(dir, 'shop/brief.md'), 'mine');
  const { files, blueprint } = make();
  assert.equal(blueprint, 'project-blueprint');
  assert.deepEqual(files.filter((file) => file.path.includes('decisions')), []);
  const agents = readFileSync(join(dir, 'shop/AGENTS.md'), 'utf8');
  assert.match(agents, /project-blueprint\/README\.md/);
  assert.match(agents, /record in \[project-blueprint\/decisions\]/);
  assert.equal(readFileSync(join(dir, 'shop/brief.md'), 'utf8'), 'mine');
});

test('without a blueprint nothing speaks of one', () => {
  make();
  assert.doesNotMatch(readFileSync(join(dir, 'shop/AGENTS.md'), 'utf8'), /blueprint/i);
  assert.throws(() => make({ dir: join(dir, 'other'), blueprint: 'docs/design' }), /no folder decisions/);
});

test('a framework generator accepts documents, but no code', () => {
  mkdirSync(join(dir, 'r/project-blueprint/decisions'), { recursive: true });
  writeFileSync(join(dir, 'r/brief.pdf'), '');
  const rails = () => generate({ starterId: 'rails-api', dir: join(dir, 'r'), name: 'r', date, dryRun: true });
  assert.ok(rails().files.length > 10);
  writeFileSync(join(dir, 'r/app.rb'), '');
  assert.throws(rails, /without code; .* contains app\.rb/);
});

test('names the tools that are not installed', () => {
  const starter = { requires: ['node', 'no-such-tool'] };
  assert.deepEqual(missingTools(starter), ['no-such-tool']);
  assert.deepEqual(missingTools(starter, ''), ['node', 'no-such-tool']);
});

test('composed starters keep one set of root files and share the contract', () => {
  const { files } = generate({ starterId: 'ts-fullstack', dir: join(dir, 'f'), name: 'shop', date, dryRun: true });
  const paths = files.map((file) => file.path);
  assert.deepEqual(paths.filter((path) => path.endsWith('.gitignore')), ['.gitignore']);
  assert.equal(paths.some((path) => path.startsWith('apps/') && path.includes('.claude')), false);
  const api = JSON.parse(files.find((file) => file.path === 'apps/api/package.json').content);
  assert.equal(api.name, '@shop/api');
  assert.deepEqual(Object.keys(api.dependencies), ['@shop/contracts', 'fastify', 'zod']);
});

for (const id of listIds()) {
  test(`${id}: renders completely, with valid Claude files`, () => {
    const starter = loadStarter(id);
    const files = planFiles(starter, buildTokens(starter, { name: 'my-shop', description: 'Bán hàng', date }));
    const byPath = new Map(files.map((file) => [file.path, file]));

    for (const { path, content } of files) {
      assert.doesNotMatch(path, /dot_|\.tmpl|__(name|package)/, path);
      assert.doesNotMatch(content, /(?<!\$)\{\{[>A-Za-z]/, `${path} still has a token`);
      if (path.endsWith('.json')) assert.doesNotThrow(() => JSON.parse(content), `${path} is not JSON`);
    }
    for (const path of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md', '.gitignore', '.github/workflows/ci.yml',
      'docs/ARCHITECTURE.md', 'docs/decisions/0001-architecture.md', '.claude/skills/add-module/SKILL.md']) {
      assert.ok(byPath.has(path), `${path} is missing`);
    }
    for (const [path, { content }] of byPath) {
      if (/^\.claude\/(agents\/.*|skills\/.*\/SKILL)\.md$/.test(path)) {
        assert.match(content, /^---\nname: [a-z-]+\ndescription: .{40,}\n/, `${path} has no usable frontmatter`);
      }
    }
    // Every hook that the settings start has to exist.
    const settings = JSON.parse(byPath.get('.claude/settings.json').content);
    const scripts = Object.values(settings.hooks).flat().flatMap((group) => group.hooks).map((hook) => hook.args[0]);
    for (const script of scripts) assert.ok(byPath.has(script.replace('${CLAUDE_PROJECT_DIR}/', '')), script);

    const source = new RegExp(starter.source);
    assert.ok(files.some((file) => source.test(file.path)), 'the source pattern matches no file');
  });
}

test('keeps the executable bit', () => {
  const { files } = generate({ starterId: 'java-api', dir: join(dir, 'j'), name: 'j', date });
  assert.ok(files.find((file) => file.path === 'mvnw').executable);
  assert.ok(statSync(join(dir, 'j/mvnw')).mode & 0o100);
});
