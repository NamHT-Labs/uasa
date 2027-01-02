// The faults of a blueprint that the checker names, each on the smallest blueprint that has it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stringify } from 'yaml';
import { caseWalkRows, checkBlueprint } from '../src/checker/check.mjs';
import { folder } from './helpers.mjs';

const status = (more = {}) => ({ version: 1, size: 'standard', profile: 'universal', policy: 'balanced', phase: 'requirements', sources: [], gates: { G3: { state: 'pending' } }, ...more });
const need = (more = {}) => ({ id: 'FR-01', title: 't', kind: 'functional', priority: 'must', label: 'inferred', follows_from: 'the brief', ...more });

function check({ state = status(), requirements = [need()], questions, files = {}, out = 'project-blueprint' } = {}) {
  const blueprint = {
    [`${out}/status.yaml`]: typeof state === 'string' ? state : stringify(state),
    [`${out}/traceability.yaml`]: stringify({ version: 1, requirements, ...(questions && { questions }) }),
    ...files,
  };
  const { errors, warnings, notes } = checkBlueprint(folder(blueprint));
  return [...errors, ...warnings, ...notes].join('\n');
}

test('files that are missing or cannot be read', () => {
  assert.match(checkBlueprint(folder({ 'project-blueprint/keep': '' })).errors.join(), /status\.yaml is missing/);
  assert.match(checkBlueprint(folder({ 'project-blueprint/status.yaml': stringify(status()) })).errors.join(), /traceability\.yaml is missing/);
  assert.match(check({ state: 'a: [' }), /status\.yaml cannot be read/);
  assert.match(check({ state: status({ phase: 'dreaming' }) }), /status\.yaml \/phase: must be equal to one of[^(]*\(discovery/);
  assert.match(check({ state: status({ colour: 1 }) }), /"colour"/);
  assert.match(checkBlueprint(folder({ 'uasa.yaml': 'version: 2\n' })).errors.join('\n'), /uasa\.yaml[\s\S]*no folder project-blueprint/);
  assert.match(checkBlueprint(folder({ 'project-blueprint/status.yaml': stringify(status()), 'project-blueprint/traceability.yaml': 'version: 9' })).errors.join(), /traceability\.yaml/);
});

test('the folder of uasa.yaml is used', () => {
  assert.doesNotMatch(check({ out: 'design', files: { 'uasa.yaml': 'version: 1\noutput: design\n' } }), /missing|no folder/);
});

test('identifiers, sources and questions', () => {
  assert.match(check({ requirements: [need(), need()] }), /FR-01 is used twice/);
  assert.match(check({ state: status({ sources: [{ file: 'gone.md', read: 'full' }] }) }), /gone\.md is not in the project folder/);
  assert.match(check({
    state: status({ sources: [{ file: 'brief.pdf', read: 'full' }] }),
    requirements: [need({ label: 'confirmed', source: { file: 'brief.pdf', quote: 'anything' } })],
    files: { 'brief.pdf': '%PDF' },
  }), /1 quotes come from files this tool cannot read/);
  assert.match(check({ requirements: [need({ questions: ['Q-09'] })] }), /FR-01 names Q-09, which does not exist/);
  assert.match(check({ questions: [{ id: 'Q-01', question: 'q', who: 'w', blocks: ['FR-09'] }] }), /Q-01 blocks FR-09, which does not exist/);
});

test('documents: placeholders, unknown identifiers, links, and a link that only looks broken', () => {
  const said = check({ files: { 'project-blueprint/a.md': '{{name}} FR-77 [x](gone.md) [y](https://e.example) [z](#here)\n```\n[no](no.md)\n```\n' } });
  assert.match(said, /still has the placeholder \{\{name\}\}/);
  assert.match(said, /mentions FR-77/);
  assert.match(said, /links to gone\.md/);
  assert.doesNotMatch(said, /no\.md|e\.example|#here/);
});

test('what a later phase asks for', () => {
  const late = (more, files) => check({ state: status({ phase: 'planning' }), requirements: [need(more)], files });
  assert.match(late({ components: ['Billing'], decisions: ['ADR-0009'], tasks: ['T-99'], tests: ['AT-99'] }),
    /"Billing", which is not in the architecture[\s\S]*ADR-0009, but there is no such file[\s\S]*T-99, which is not in the plan[\s\S]*AT-99, which is not among the acceptance tests/);
  assert.match(late({ kind: 'constraint' }), /\(constraint\) is respected by no decision or component/);
  assert.doesNotMatch(late({ priority: 'could' }), /has no component/);
  assert.doesNotMatch(late({ label: 'open' }), /has no component/);
  assert.match(late({}), /There is no decision record[\s\S]*No critical rule was walked/);
  assert.match(late({}, { 'project-blueprint/decisions/0001-x.md': '# x\n## Status\n', 'project-blueprint/decisions/note.md': 'x' }), /decisions\/0001-x\.md has no part "Context/);
});

test('a case walk: only a clear yes holds, and a condition is a warning', () => {
  const walk = '| Rule | Case | Holds? |\n|---|---|---|\n| R | twice | yes |\n| R | late | no |\n| R | empty | |\n| R | busy | yes, if the queue is empty |\n';
  const said = check({ state: status({ phase: 'planning' }), files: { 'project-blueprint/data.md': walk } });
  assert.match(said, /data\.md:4 the design does not hold: R: late \(no\)/);
  assert.match(said, /\(empty\)/);
  assert.match(said, /holds only under a condition/);
  assert.deepEqual(caseWalkRows('Holds? is a word here | not a table\nnext line\n'), []);
});
