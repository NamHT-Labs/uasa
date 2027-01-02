// Compares the code of a project with its blueprint: are the promised tests there, does every component
// have its place, does every module have a reason, are tables and calls the ones that were designed?
// It reads names, not behaviour.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, posix } from 'node:path';
import { parse } from 'yaml';
import { gitIn } from '../../skills/uasa/tools/shared.mjs';
import { compareCalls, compareTables } from './contracts.mjs';
import { cells } from './markdown.mjs';

const IGNORED = /(^|\/)(node_modules|vendor|dist|build|target|coverage|\.git|\.venv|\.next|__pycache__)\//;
const CODE = new Set('.c .cc .cpp .cs .dart .ex .exs .feature .go .java .js .jsx .kt .kts .mjs .cjs .php .py .rb .rs .scala .sql .swift .ts .tsx .vue .svelte'.split(' '));
const IS_TEST = /(^|\/)(tests?|specs?|__tests__|e2e|\.maestro|integration_test|androidTest|\w+Tests|features\/(step_definitions|support))\/|\.feature$|[._-](test|spec|tests)\.[a-z]+$|(^|\/)test_[^/]+$|(Test|Tests|Spec|IT)\.[a-z]+$/;
const IS_FLOW = /(^|\/)\.maestro\/.+\.ya?ml$/; // a Maestro journey is a test written in YAML
const IS_CONTRACT = /^(openapi|swagger)([._-].*)?\.(ya?ml|json)$|[._-](openapi|swagger)\.(ya?ml|json)$/i;
const TEST_FOLDER = /^(__tests__|__mocks__|tests?|specs?|fixtures)$/;
const MAX_BYTES = 1_000_000;

const isSource = (path) => CODE.has(extname(path).toLowerCase()) || IS_FLOW.test(path);

/** Code and contracts. Asks Git, so that ignored files do not count; walks the folder where there is no repository. */
function projectFiles(project, blueprint) {
  const git = gitIn(project, ['ls-files', '-z', '-co', '--exclude-standard'], { must: true });
  const walk = (dir) =>
    readdirSync(join(project, dir), { withFileTypes: true }).flatMap((entry) => {
      const path = posix.join(dir, entry.name);
      if (IGNORED.test(`${path}/`)) return [];
      return entry.isDirectory() ? walk(path) : [path];
    });
  const all = git.status === 0 ? git.stdout.split('\0').filter(Boolean) : walk('.');
  return all.filter((path) => {
    if (path.startsWith(`${blueprint}/`) || IGNORED.test(path)) return false;
    if (!isSource(path) && !IS_CONTRACT.test(basename(path))) return false;
    const stat = statSync(join(project, path), { throwIfNoEntry: false });
    return stat?.isFile() && stat.size <= MAX_BYTES;
  });
}

/** Tasks with something in the column "Done" of a table in plan.md. */
export function finishedTasks(plan) {
  const found = [];
  let done = -1;
  for (const line of plan.split('\n')) {
    if (!line.includes('|')) done = -1;
    else if (cells(line).some((cell) => /^done\??$/i.test(cell))) done = cells(line).findIndex((cell) => /^done\??$/i.test(cell));
    else if (done >= 0) {
      const row = cells(line);
      const id = row[0].match(/^\**(T-\d{2,})\**$/)?.[1];
      if (id && row[done] && !/^(-|no|open|\[ \])$/i.test(row[done])) found.push(id);
    }
  }
  return found;
}

export function checkCode(project) {
  const errors = [];
  const warnings = [];
  const notes = [];
  const load = (path, name) => {
    try {
      return parse(readFileSync(path, 'utf8'));
    } catch (error) {
      errors.push(`${name} cannot be read: ${error.message.split('\n')[0]}`);
      return null;
    }
  };
  const settings = existsSync(join(project, 'uasa.yaml')) ? load(join(project, 'uasa.yaml'), 'uasa.yaml') : {};
  const folder = settings?.output ?? 'project-blueprint';
  const read = (name) => (existsSync(join(project, folder, name)) ? readFileSync(join(project, folder, name), 'utf8') : '');
  if (!read('traceability.yaml')) return { errors: [`${folder}/traceability.yaml is missing, so there is nothing to compare`], warnings, notes };

  const trace = load(join(project, folder, 'traceability.yaml'), 'traceability.yaml');
  if (!Array.isArray(trace?.requirements)) return { errors: errors.length ? errors : ['traceability.yaml has no list of requirements'], warnings, notes };
  const found = projectFiles(project, folder);
  const files = found.filter(isSource);
  const code = files.map((path) => ({ path, isTest: IS_TEST.test(path), text: readFileSync(join(project, path), 'utf8') }));
  const tests = code.filter((file) => file.isTest);
  notes.push(`${files.length} code files, ${tests.length} of them tests`);
  if (files.length === 0) return { errors: ['There is no code yet'], warnings, notes };

  const mentions = (list, id) => list.some(({ path, text }) => new RegExp(`(?:(?<![A-Za-z0-9])|(?<=Test))${id.replace('-', '[-_]?')}(?![0-9])`, 'i').test(`${path}\n${text}`));

  checkTests();
  checkIdentifiers();
  checkComponents();
  checkContracts();
  return { errors, warnings, notes };

  function checkTests() {
    const finished = new Set(finishedTasks(read('plan.md') + read('blueprint.md')));
    const waiting = [];
    for (const { id, priority, tasks = [], tests: promised = [], verified } of trace.requirements) {
      if (priority === 'wont') continue;
      const missing = promised.filter((test) => !mentions(tests, test));
      if (missing.length === 0) continue;
      const isBuilt = verified || (tasks.length > 0 && tasks.every((task) => finished.has(task)));
      if (isBuilt) errors.push(`${id} counts as finished, but no test file names ${missing.join(', ')}`);
      else waiting.push(id);
    }
    if (waiting.length > 0) notes.push(`Not built yet, or their tests do not carry the identifier: ${waiting.join(', ')}`);
  }

  function checkIdentifiers() {
    const known = new Set([...trace.requirements.map((r) => r.id), ...(trace.questions ?? []).map((q) => q.id), ...trace.requirements.flatMap((r) => r.tests ?? [])]);
    for (const { path, text } of code) {
      for (const id of new Set(text.match(/\b(?:FR|QR|CON|AT)-\d{2,}\b/g))) {
        if (!known.has(id)) errors.push(`${path} names ${id}, which is not in the blueprint`);
      }
    }
  }

  function checkComponents() {
    const places = Object.entries(trace.places ?? {});
    if (places.length === 0) {
      notes.push('traceability.yaml has no "places", so components were not compared with folders');
      return;
    }
    const used = new Set(trace.requirements.filter((r) => r.priority !== 'wont').flatMap((r) => r.components ?? []));
    const mapped = places.map(([, path]) => path.replace(/\/+$/, ''));
    for (const [component, path] of places) {
      if (!used.has(component)) warnings.push(`${component} has a place in the code, but no requirement names it`);
      if (!files.some((file) => file === path || file.startsWith(`${path.replace(/\/+$/, '')}/`))) warnings.push(`${component} should be in ${path}, but there is no code yet`);
    }
    for (const component of used) if (!trace.places[component]) warnings.push(`${component} has no entry under "places"`);

    // A folder next to the known modules is a module too, and somebody should be able to say what for.
    for (const parent of new Set(mapped.map((path) => dirname(path)).filter((path) => path !== '.'))) {
      const siblings = new Set(files.filter((file) => file.startsWith(`${parent}/`) && file.slice(parent.length + 1).includes('/')).map((file) => file.slice(parent.length + 1).split('/')[0]).filter((name) => !TEST_FOLDER.test(name)).map((name) => `${parent}/${name}`));
      for (const sibling of siblings) {
        if (!mapped.some((path) => path === sibling || path.startsWith(`${sibling}/`))) errors.push(`${sibling} is in the code, but no component of the blueprint is there`);
      }
    }
  }

  function checkContracts() {
    const contracts = found.filter((path) => IS_CONTRACT.test(basename(path)) && !/(^|\/)(tests?|__tests__|fixtures)\//.test(path)).map((path) => ({ path, text: readFileSync(join(project, path), 'utf8') }));
    const small = read('blueprint.md'); // a small project has its whole design in one file
    const schema = code.filter((file) => !file.isTest);
    for (const result of [compareTables(read('data.md') || small, schema), compareCalls(read('api.md') || small, contracts)]) {
      errors.push(...result.errors);
      warnings.push(...result.warnings);
      notes.push(...result.notes);
    }
  }
}
