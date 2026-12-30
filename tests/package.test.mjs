// The package itself: form, links, size, and that it covers what it promises.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv/dist/2020.js';
import { parse } from 'yaml';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(repository, 'skills/uasa'); // the skill that holds the method
const read = (path) => readFileSync(join(root, path), 'utf8');
const readTop = (path) => readFileSync(join(repository, path), 'utf8');
const markdownIn = (dir) => readdirSync(join(repository, dir), { recursive: true }).map(String).filter((file) => file.endsWith('.md')).map((file) => `${dir}/${file}`);
const skills = readdirSync(join(repository, 'skills')).filter((name) => existsSync(join(repository, 'skills', name, 'SKILL.md')));
const narrow = skills.filter((name) => name !== 'uasa');
const words = (text) => text.split(/\s+/).length;
const list = (dir, end = '.md') => readdirSync(join(root, dir)).filter((file) => file.endsWith(end)).map((file) => `${dir}/${file}`);
const frontmatter = (path, reader = read) => parse(reader(path).match(/^---\n([\s\S]*?)\n---\n/)[1]);

const USED = ['core', 'workflows', 'agents', 'knowledge', 'profiles', 'templates', 'governance', 'adapters'];
const documents = ['SKILL.md', ...USED.flatMap((dir) => list(dir))];

test('SKILL.md follows the Agent Skills specification', () => {
  const { name, description, compatibility } = frontmatter('SKILL.md');
  assert.equal(name, 'uasa');
  assert.match(description, /^Use when /);
  assert.ok(description.length <= 1024, `${description.length} characters`);
  assert.ok(compatibility.length <= 500);
  assert.ok(words(read('SKILL.md')) < 800, 'the entry has to stay light');
});

test('the parts that are always read stay small', () => {
  assert.ok(words(read('core/operating-principles.md')) < 900);
  for (const path of [...list('workflows'), ...list('knowledge')]) {
    assert.ok(words(read(path)) < 1300, `${path} has ${words(read(path))} words`);
  }
});

test('every skill is in the folder of its name and has its own occasion', () => {
  assert.equal(skills.length, 23);
  assert.equal(new Set(skills.map((name) => frontmatter(`skills/${name}/SKILL.md`, readTop).description)).size, skills.length);
  for (const name of skills) {
    const meta = frontmatter(`skills/${name}/SKILL.md`, readTop);
    assert.equal(meta.name, name);
    assert.match(meta.description, /^Use when /, name);
    assert.ok(meta.description.length <= 1024, name);
  }
});

test('the narrow skills are short, lead into the method, and say what comes out', () => {
  for (const name of narrow) {
    const text = readTop(`skills/${name}/SKILL.md`);
    assert.ok(words(text) < 350, `${name} has ${words(text)} words`);
    assert.match(text, /If you cannot read `\.\.\/uasa\/SKILL\.md`, say that/, name);
    assert.match(text, /\]\(\.\.\/uasa\/workflows\//, name);
    assert.match(text, /\*\*Result:\*\*/, name);
  }
});

test('all versions agree', () => {
  const { version } = JSON.parse(readTop('package.json'));
  for (const name of skills) assert.equal(frontmatter(`skills/${name}/SKILL.md`, readTop).metadata.version, version, name);
  for (const path of ['.claude-plugin/plugin.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json', 'gemini-extension.json']) {
    assert.equal(JSON.parse(readTop(path)).version, version, path);
  }
  assert.match(readTop('CHANGELOG.md'), new RegExp(`^## ${version.replaceAll('.', '\\.')}`, 'm'));
});

/** GitHub's rule for the anchor of a heading. */
const anchors = (text) => [...text.matchAll(/^#+ (.+)$/gm)].map(([, title]) => title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'));

test('every link leads to a file and heading, and none leaves the skills', () => {
  const inSkills = [...documents.map((path) => `skills/uasa/${path}`), 'skills/uasa/starters/README.md', ...narrow.map((name) => `skills/${name}/SKILL.md`)];
  const around = ['README.md', 'README.vi.md', 'AGENTS.md', 'CHANGELOG.md', 'SECURITY.md', ...markdownIn('docs'), ...markdownIn('examples'), 'tests/COMPATIBILITY.md', ...markdownIn('tests/evaluation')];
  for (const path of [...inSkills, ...around]) {
    const text = readTop(path).replace(/```[\s\S]*?```|`[^`\n]*\]\([^`\n]*`/g, '').replace(/\{\{[^}]*\}\}/g, 'x');
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(target)) continue;
      if (path.includes('/templates/') && /^decisions\//.test(target)) continue; // a file of the blueprint
      const [file, anchor] = decodeURI(target).split('#');
      const full = file ? resolve(repository, dirname(path), file) : join(repository, path);
      assert.ok(existsSync(full), `${path} -> ${target}`);
      if (inSkills.includes(path)) assert.ok(full.startsWith(join(repository, 'skills')), `${path} leaves the skills: ${target}`);
      if (anchor) assert.ok(anchors(readFileSync(full, 'utf8')).includes(anchor), `${path} -> ${target}: no such heading`);
    }
  }
});

test('the documentation names every skill', () => {
  for (const path of ['README.md', 'README.vi.md', 'docs/skills.md', 'docs/vi/huong-dan.md']) {
    assert.deepEqual(skills.filter((name) => !new RegExp(`\\b${name}\\b(?!-)`).test(readTop(path))), [], path);
  }
});

test('every file can be reached from SKILL.md', () => {
  const reached = new Set();
  const visit = (path) => {
    if (reached.has(path) || !existsSync(join(root, path))) return;
    reached.add(path);
    if (!path.endsWith('.md')) return;
    for (const [, target] of read(path).matchAll(/\]\(([^)\s#]+)/g)) {
      if (!/^[a-z]+:/i.test(target)) visit(relative(root, resolve(root, dirname(path), target)));
    }
  };
  visit('SKILL.md');
  const all = USED.flatMap((dir) => readdirSync(join(root, dir)).map((file) => `${dir}/${file}`)).filter((path) => !path.endsWith('.DS_Store'));
  const lost = [...all, 'starters/README.md'].filter((path) => !reached.has(path));
  assert.deepEqual(lost, []);
});

test('the nine roles have portable frontmatter: name and description only', () => {
  const roles = list('agents');
  assert.equal(roles.length, 9);
  for (const path of roles) {
    const meta = frontmatter(path);
    assert.deepEqual(Object.keys(meta), ['name', 'description'], path);
    assert.equal(meta.name, basename(path, '.md'));
    assert.match(meta.description, /Use (when|after|for|before)/, path);
  }
});

test('knowledge covers every style, pattern and principle that was promised', () => {
  const promised = {
    'knowledge/architecture-styles.md': ['layered', 'clean', 'hexagonal', 'onion', 'modular monolith', 'microservices', 'event-driven', 'serverless', 'service-oriented', 'cqrs', 'event sourcing', 'mvc', 'mvp', 'mvvm', 'database per service'],
    'knowledge/principles.md': ['single responsibility', 'open/closed', 'liskov', 'interface segregation', 'dependency inversion', 'dry', 'kiss', 'yagni', 'separation of concerns', 'high cohesion, low coupling', 'composition over inheritance', 'security by design', 'least privilege', 'idempotent', 'twelve-factor'],
    'knowledge/design-patterns.md': ['factory method', 'abstract factory', 'builder', 'singleton', 'prototype', 'adapter', 'bridge', 'composite', 'decorator', 'facade', 'flyweight', 'proxy', 'chain of responsibility', 'command', 'interpreter', 'iterator', 'mediator', 'memento', 'observer', 'state', 'strategy', 'template method', 'visitor'],
    'knowledge/enterprise-patterns.md': ['repository', 'unit of work', 'service layer', 'data mapper', 'specification', 'domain event', 'saga', 'outbox', 'dependency injection'],
  };
  for (const [path, topics] of Object.entries(promised)) {
    const text = read(path).toLowerCase();
    assert.deepEqual(topics.filter((topic) => !text.includes(topic)), [], path);
  }
  const index = read('knowledge/index.md');
  for (const kind of ['Architecture style', 'Architecture pattern', 'Design pattern', 'Principle']) assert.ok(index.includes(kind));
});

test('profiles and the templates with settings are valid', () => {
  const ajv = new Ajv({ allErrors: true, strict: false });
  const schema = (name) => ajv.compile(JSON.parse(read(`schemas/${name}.schema.json`)));
  const valid = (validate, path) => assert.ok(validate(parse(read(path))), `${path}: ${ajv.errorsText(validate.errors)}`);
  const profile = schema('profile');
  assert.equal(list('profiles', '.yaml').length, 6);
  for (const path of list('profiles', '.yaml')) valid(profile, path);
  valid(schema('uasa'), 'templates/uasa.yaml');
  valid(schema('status'), 'templates/status.yaml');
  valid(schema('traceability'), 'templates/traceability.yaml');
});

test('every case for the evals is complete, and Git keeps its material', () => {
  // A folder with a prompt is a case; a folder without one is a group of cases.
  const casesIn = (dir) => readdirSync(join(repository, dir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'results')
    .flatMap(({ name }) => (existsSync(join(repository, dir, name, 'prompt.md')) ? [`${dir}/${name}`] : casesIn(`${dir}/${name}`)));
  const cases = casesIn('evals');
  assert.equal(cases.filter((path) => path.startsWith('evals/routing/')).length, 26);
  assert.equal(cases.length, 36);
  for (const path of cases) {
    assert.ok(readdirSync(join(repository, path, 'graders')).length > 0, path);
    assert.doesNotMatch(readTop(`${path}/prompt.md`), /uasa/i, `${path} gives the skill away`);
    if (existsSync(join(repository, path, 'case.yaml'))) assert.ok(existsSync(join(repository, path, parse(readTop(`${path}/case.yaml`)).context.scaffold_script)), path);
  }
  // Each skill that is an entry is the answer to at least one request.
  const picked = cases.filter((path) => existsSync(join(repository, path, 'graders/picked.md'))).map((path) => readTop(`${path}/graders/picked.md`).match(/\)\?(uasa[\w-]*)"/)?.[1]);
  assert.deepEqual(narrow.filter((name) => !picked.includes(name)), []);
  if (!existsSync(join(repository, '.git'))) return;
  const ignored = execFileSync('git', ['ls-files', '-o', '-i', '--exclude-standard', 'evals'], { cwd: repository, encoding: 'utf8' });
  assert.deepEqual(ignored.split('\n').filter((path) => path && !path.startsWith('evals/results/')), []);
});

test('the release can be checked, and its actions are fixed to a commit', () => {
  for (const [, action] of readTop('.github/workflows/release.yml').matchAll(/uses: (\S+)/g)) assert.match(action, /@[0-9a-f]{40}$/);

  // The commands of SECURITY.md, on a copy: untouched, with a changed file, with one that was added.
  const place = mkdtempSync(join(tmpdir(), 'uasa-copy-'));
  try {
    const sh = (command) => execFileSync('bash', ['-c', command], { cwd: place, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    cpSync(join(repository, 'skills/uasa-ops'), join(place, 'uasa-ops'), { recursive: true });
    cpSync(join(repository, 'skills/uasa/core'), join(place, 'uasa/core'), { recursive: true });
    sh('find uasa uasa-* -type f ! -name .DS_Store -print0 | xargs -0 shasum -a 256 > list.sha256');
    writeFileSync(join(place, 'uasa/.uasa-copy'), 'mark of the installer');
    const [check, compare] = readTop('SECURITY.md').match(/^cd <skills>\n(shasum .*)\n(find .*)$/m).slice(1).map((line) => line.replaceAll('<list>', join(place, 'list.sha256')));
    assert.equal(sh(check) + sh(compare), '');
    writeFileSync(join(place, 'uasa/added.md'), 'one more');
    assert.throws(() => sh(compare), /Command failed/);
    writeFileSync(join(place, 'uasa-ops/SKILL.md'), 'changed');
    assert.throws(() => sh(check), /Command failed/);
  } finally {
    rmSync(place, { recursive: true, force: true });
  }
});

test('nothing refers to one platform outside the adapters', () => {
  for (const path of documents.filter((file) => !file.startsWith('adapters/'))) {
    assert.doesNotMatch(read(path), /AskUserQuestion|CLAUDE_PLUGIN_ROOT|\$ARGUMENTS|TodoWrite|activate_skill/, path);
  }
});

test('an agent that searches deeply finds the skills and nothing else', () => {
  const found = readdirSync(repository, { recursive: true })
    .map(String)
    .filter((path) => !/^(node_modules|\.git)\//.test(path) && /(^|\/)(SKILL|AGENTS|CLAUDE|GEMINI)\.md$/.test(path));
  assert.deepEqual(found.sort(), ['AGENTS.md', ...skills.map((name) => `skills/${name}/SKILL.md`)].sort());
});

test('the example is proven: every case of the script has a result', () => {
  const dir = 'examples/clinic-booking/contracts';
  const cases = readTop(`${dir}/case-walk.sh`).match(/^(expect|refused) '/gm).length;
  const output = readTop(`${dir}/case-walk.output.txt`);
  assert.equal(output.match(/^ok /gm).length, cases);
  assert.match(output, /All cases hold\.\s*$/);
});

test('the lists of starters are complete', () => {
  const ids = readdirSync(join(root, 'starters')).filter((id) => existsSync(join(root, 'starters', id, 'starter.json')));
  assert.equal(ids.length, 14);
  for (const path of ['skills/uasa/starters/README.md', 'README.md', 'README.vi.md', 'docs/vi/huong-dan.md', 'tests/COMPATIBILITY.md']) {
    assert.deepEqual(ids.filter((id) => !readTop(path).includes(`\`${id}\``)), [], path);
  }
});

test('the old name is gone, except where the change is explained', () => {
  for (const path of ['README.md', 'README.vi.md', 'AGENTS.md', ...markdownIn('skills')]) assert.doesNotMatch(readTop(path), /\bforge\b/i, path);
});

test('the bundled checker is up to date', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uasa-'));
  try {
    const { build } = JSON.parse(readTop('package.json')).scripts;
    const file = join(dir, 'check.mjs');
    execFileSync(`${join(repository, 'node_modules/.bin')}/${build.replace('--outfile=skills/uasa/tools/check-blueprint.mjs', `--outfile="${file}"`)}`, { cwd: repository, shell: true });
    assert.ok(readFileSync(file, 'utf8') === read('tools/check-blueprint.mjs'), 'run npm run build');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
