// The checker: a good blueprint passes, and each kind of fault is found.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { stringify } from 'yaml';
import { caseWalkRows, checkBlueprint, containsQuote, normalize } from '../src/checker/check.mjs';

let project;
beforeEach(() => { project = mkdtempSync(join(tmpdir(), 'uasa-check-')); });
afterEach(() => rmSync(project, { recursive: true, force: true }));

const good = () => ({
  'brief.md': '# Brief\n\n- Patients can **book** online\n  without calling.\n- Use the “old” server.\n',
  'project-blueprint/status.yaml': {
    version: 1, size: 'standard', profile: 'universal', policy: 'balanced', phase: 'planning',
    sources: [{ file: 'brief.md', read: 'full' }],
    gates: { G3: { state: 'waiting' } },
  },
  'project-blueprint/traceability.yaml': {
    version: 1,
    requirements: [
      { id: 'FR-01', title: 'Book online', kind: 'functional', priority: 'must', label: 'confirmed',
        source: { file: 'brief.md', quote: 'Patients can book online without calling' },
        components: ['Booking'], decisions: ['ADR-0001'], tasks: ['T-01'], tests: ['AT-01'] },
      { id: 'CON-01', title: 'Old server', kind: 'constraint', priority: 'must', label: 'confirmed',
        source: { file: 'brief.md', quote: 'Use the "old" server.' }, decisions: ['ADR-0001'] },
    ],
    questions: [{ id: 'Q-01', question: 'How long?', who: 'Hanna', blocks: ['FR-01'] }],
  },
  'project-blueprint/architecture.md': '# Architecture\n\nBooking does it. See [record](decisions/0001-one.md).\n',
  'project-blueprint/plan.md': 'T-01 build, see FR-01 and Q-01\n',
  'project-blueprint/testing.md': 'AT-01 given, when, then\n',
  'project-blueprint/data.md': '| Rule | Case | What | Holds? |\n|---|---|---|---|\n| One each | twice | refused | yes |\n',
  'project-blueprint/decisions/0001-one.md':
    '# ADR-0001\n\n- Status: proposed\n\n## Context\n## Options\n## Decision\n## Consequences\n## What would change this\n',
});

function check(change = () => {}) {
  const files = good();
  change(files, files['project-blueprint/traceability.yaml'].requirements, files['project-blueprint/status.yaml']);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(project, path)), { recursive: true });
    writeFileSync(join(project, path), typeof content === 'string' ? content : stringify(content));
  }
  return checkBlueprint(project);
}

test('a good blueprint has no errors', () => {
  assert.deepEqual(check(), { errors: [], warnings: [], notes: [] });
});

const faults = {
  'an invented quote': [(_, [first]) => { first.source.quote = 'Patients can pay online'; }, /FR-01 quotes words that are not in brief\.md/],
  'a source that was never listed': [(_, __, status) => { status.sources = []; }, /not listed under sources/],
  'an assumption without its risk': [(_, [first]) => { first.label = 'assumption'; delete first.source; }, /FR-01: must have required property 'if_wrong'/],
  'a requirement without a test': [(_, [first]) => { first.tests = []; }, /FR-01 \(must\) has no test/],
  'a requirement without a component': [(_, [first]) => { first.components = []; }, /has no component/],
  'an unknown component': [(_, [first]) => { first.components = ['Billing']; }, /"Billing", which is not in the architecture/],
  'a missing record': [(_, [first]) => { first.decisions = ['ADR-0009']; }, /ADR-0009, but there is no such file/],
  'a task that is not planned': [(_, [first]) => { first.tasks = ['T-07']; }, /T-07, which is not in the plan/],
  'an open requirement without a question': [(_, [first]) => { first.label = 'open'; delete first.source; }, /required property 'questions'/],
  'a question nobody wrote down': [(_, [first]) => { first.questions = ['Q-09']; }, /FR-01 names Q-09, which does not exist/],
  'an identifier used twice': [(_, list) => { list[1].id = 'FR-01'; }, /FR-01 is used twice/],
  'an identifier nobody knows': [(files) => { files['project-blueprint/plan.md'] += 'FR-99'; }, /mentions FR-99/],
  'a dead link': [(files) => { files['project-blueprint/plan.md'] += '[x](nowhere.md)'; }, /links to nowhere\.md/],
  'a placeholder': [(files) => { files['project-blueprint/plan.md'] += '{{date}}'; }, /placeholder \{\{date\}\}/],
  'a record without alternatives': [(files) => { files['project-blueprint/decisions/0001-one.md'] = files['project-blueprint/decisions/0001-one.md'].replace('## Options\n', ''); }, /no part "Options"/],
  'a case that fails': [(files) => { files['project-blueprint/data.md'] = files['project-blueprint/data.md'].replace('| yes |', '| no, stays blocked |'); }, /does not hold: One each: twice/],
  'no case walk at all': [(files) => { delete files['project-blueprint/data.md']; }, /No critical rule was walked/],
  'code without approval': [(_, __, status) => { status.phase = 'implementation'; }, /gate G3 is "waiting"/],
  'an approval by nobody': [(_, __, status) => { status.gates.G3 = { state: 'approved' }; }, /must have required property 'by'/],
  'a waiver without the words of the user': [(_, __, status) => { status.gates.G3 = { state: 'waived', by: 'Tomas', date: '2026-01-31' }; }, /required property 'note'/],
  'a source that was only partly read, without a word about it': [(_, __, status) => { status.sources[0].read = 'partly'; }, /required property 'note'/],
  'an unknown word in the settings': [(files) => { files['uasa.yaml'] = 'version: 1\npolicy: fast\n'; }, /uasa\.yaml.*strict, balanced, autonomous/],
  'broken YAML': [(files) => { files['project-blueprint/status.yaml'] = 'a: [1'; }, /status\.yaml cannot be read/],
};
for (const [name, [change, expected]] of Object.entries(faults)) {
  test(`finds ${name}`, () => {
    assert.match(check(change).errors.join('\n'), expected);
  });
}

test('earlier phases are not measured by later ones', () => {
  const { errors } = check((files, list, status) => {
    status.phase = 'requirements';
    for (const requirement of list) for (const key of ['components', 'decisions', 'tasks', 'tests']) delete requirement[key];
    for (const name of ['data', 'plan', 'testing']) delete files[`project-blueprint/${name}.md`];
  });
  assert.deepEqual(errors, []);
});

test('a small blueprint keeps everything on one page', () => {
  const { errors } = check((files, _, status) => {
    status.size = 'small';
    const page = ['architecture', 'plan', 'testing', 'data'].map((name) => files[`project-blueprint/${name}.md`]).join('\n');
    for (const name of ['architecture', 'plan', 'testing', 'data']) delete files[`project-blueprint/${name}.md`];
    files['project-blueprint/blueprint.md'] = page;
  });
  assert.deepEqual(errors, []);
});

test('a yes with a condition is a warning', () => {
  const { errors, warnings } = check((files) => { files['project-blueprint/data.md'] = files['project-blueprint/data.md'].replace('| yes |', '| yes, assuming nobody retries |'); });
  assert.deepEqual(errors, []);
  assert.match(warnings.join(), /only under a condition: One each: twice/);
});

test('the fast lane needs a waiver, but no traceability file', () => {
  const fastLane = (state) => (files, _, status) => {
    delete files['project-blueprint/traceability.yaml'];
    Object.assign(status, { size: 'small', phase: 'implementation' });
    status.gates.G3 = { state, by: 'Tomas', date: '2026-01-31', note: '"start coding"' };
  };
  const waived = check(fastLane('waived'));
  assert.deepEqual(waived.errors, []);
  assert.match(waived.notes.join(), /Fast lane/);
  assert.match(check(fastLane('approved')).errors.join(), /traceability\.yaml is missing/);
});

test('says so when quotes cannot be compared', () => {
  const { errors, notes } = check((files, [first], status) => {
    files['brief.pdf'] = '%PDF';
    first.source.file = 'brief.pdf';
    status.sources.push({ file: 'brief.pdf', read: 'full' });
  });
  assert.deepEqual(errors, []);
  assert.match(notes.join(), /1 quotes come from files this tool cannot read/);
});

test('another output folder is respected', () => {
  const { errors } = check((files) => {
    files['uasa.yaml'] = 'version: 1\noutput: docs/blueprint\n';
    for (const path of Object.keys(files).filter((name) => name.startsWith('project-blueprint/'))) {
      files[path.replace('project-blueprint/', 'docs/blueprint/')] = files[path];
      delete files[path];
    }
  });
  assert.deepEqual(errors, []);
});

test('quotes: line breaks, emphasis and an ellipsis are allowed, other words are not', () => {
  const source = normalize('- They must **not**\n  see the patients of “other” doctors.');
  assert.ok(containsQuote(source, 'they must not see the patients of "other" doctors'));
  assert.ok(containsQuote(source, 'They must not … other'));
  assert.ok(containsQuote(source, 'They must not see.'));
  assert.ok(!containsQuote(source, 'other ... They must'));
  assert.ok(!containsQuote(source, 'They must see'));
});

test('reads only tables with a verdict', () => {
  const rows = caseWalkRows('| A | B |\n|---|---|\n| 1 | 2 |\n\n| Rule | Case | Holds? |\n|:--|:--|--:|\n| r | c \\| d | Yes |\n\ntext');
  assert.deepEqual(rows.map(({ rule, holds }) => [rule, holds]), [['r', 'Yes']]);
});
