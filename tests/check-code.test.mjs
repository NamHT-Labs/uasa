// The comparison of blueprint and code.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { stringify } from 'yaml';
import { checkCode, finishedTasks } from '../src/checker/check-code.mjs';

let project;
beforeEach(() => { project = mkdtempSync(join(tmpdir(), 'uasa-code-')); });
afterEach(() => rmSync(project, { recursive: true, force: true }));

function check(change = () => {}) {
  const trace = {
    version: 1,
    requirements: [
      { id: 'FR-01', priority: 'must', components: ['Booking'], tasks: ['T-01'], tests: ['AT-01', 'AT-02'] },
      { id: 'FR-02', priority: 'must', components: ['Reports'], tasks: ['T-02'], tests: ['AT-03'] },
      { id: 'FR-03', priority: 'wont', components: [], tests: ['AT-09'] },
    ],
    places: { Booking: 'src/modules/booking', Reports: 'src/modules/reports' },
  };
  const files = {
    'src/modules/booking/book.ts': 'export {};',
    'src/modules/reports/week.ts': 'export {};',
    'test/booking.test.ts': "it('AT-01 books'); it('AT-02 refuses');",
    'project-blueprint/plan.md': '| Id | Task | Done |\n|---|---|---|\n| T-01 | book | `npm test`: 2 passed |\n| T-02 | report | |\n',
  };
  change(files, trace);
  files['project-blueprint/traceability.yaml'] ??= stringify(trace);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(project, path)), { recursive: true });
    writeFileSync(join(project, path), content);
  }
  return checkCode(project);
}

test('code that follows the blueprint: what is not built yet is a note, no error', () => {
  const { errors, warnings, notes } = check();
  assert.deepEqual([errors, warnings], [[], []]);
  assert.match(notes.join('\n'), /Not built yet.*: FR-02$/m);
});

const faults = {
  'a finished requirement without its test': [(files) => { files['test/booking.test.ts'] = "it('AT-01')"; }, /FR-01 counts as finished, but no test file names AT-02/],
  'a test named only in production code': [(files) => { files['test/booking.test.ts'] = "it('AT-01')"; files['src/modules/booking/book.ts'] = '// AT-02'; }, /no test file names AT-02/],
  'verified, although nothing tests it': [(_, trace) => { trace.requirements[1].verified = 'yes'; }, /FR-02 counts as finished/],
  'a module nobody asked for': [(files) => { files['src/modules/billing/fee.ts'] = ''; }, /src\/modules\/billing is in the code, but no component/],
  'an identifier the blueprint does not know': [(files) => { files['src/modules/booking/book.ts'] = '// FR-77'; }, /book\.ts names FR-77/],
  'no code at all': [(files) => { for (const path of Object.keys(files)) if (!path.startsWith('project-blueprint')) delete files[path]; }, /There is no code yet/],
};
for (const [name, [change, expected]] of Object.entries(faults)) {
  test(`finds ${name}`, () => assert.match(check(change).errors.join('\n'), expected));
}

test('components without code, without a place and without a reason are warnings', () => {
  const { warnings } = check((files, trace) => {
    delete files['src/modules/reports/week.ts'];
    trace.requirements[0].components.push('Login');
    trace.places.Old = 'src/modules/booking/old';
  });
  assert.match(warnings.join('\n'), /Reports should be in src\/modules\/reports/);
  assert.match(warnings.join('\n'), /Login has no entry under "places"/);
  assert.match(warnings.join('\n'), /Old has a place in the code, but no requirement/);
});

test('identifiers are found in the usual spellings and are not confused', () => {
  const spell = (text, path = 'test/x.test.ts') => check((files, trace) => {
    trace.requirements = [{ id: 'FR-01', priority: 'must', tasks: ['T-01'], tests: ['AT-01'], components: ['Booking', 'Reports'] }];
    delete files['test/booking.test.ts'];
    files[path] = text;
  }).errors.length;
  assert.equal(spell('def test_at_01_books():', 'tests/test_book.py'), 0);
  assert.equal(spell('void at01_books() {}', 'src/test/java/BookTest.java'), 0);
  rmSync(project, { recursive: true }); mkdirSync(project);
  assert.equal(spell("it('AT-011')", 'test/y.test.ts'), 2, 'AT-011 is another, unknown identifier');
});

test('files that Git ignores do not count', () => {
  execFileSync('git', ['init', '-q'], { cwd: project });
  const { errors } = check((files) => { files['.gitignore'] = 'src/modules/generated/\n'; files['src/modules/generated/x.ts'] = ''; });
  assert.deepEqual(errors, []);
});

test('reads finished tasks from the plan', () => {
  assert.deepEqual(finishedTasks('| Id | Done |\n|--|--|\n| T-01 | x |\n| T-02 | |\n| T-03 | no |\n\n| Id | Days |\n|--|--|\n| T-04 | 3 |'), ['T-01']);
});
