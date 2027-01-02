// Checks a UASA blueprint: form, evidence, links, and that requirements lead to tests.
// It proves that the parts fit together. It cannot prove that the design is good.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import Ajv from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import configSchema from '../../skills/uasa/schemas/uasa.schema.json' with { type: 'json' };
import statusSchema from '../../skills/uasa/schemas/status.schema.json' with { type: 'json' };
import traceSchema from '../../skills/uasa/schemas/traceability.schema.json' with { type: 'json' };
import { unknownColumns } from './contracts.mjs';
import { cells } from './markdown.mjs';

const PHASES = statusSchema.properties.phase.enum;
const PLAIN_TEXT = new Set(['.md', '.markdown', '.txt', '.text', '.csv', '.html', '.htm', '.adoc', '.rst', '.yaml', '.yml', '.json']);
const ADR_PARTS = ['Status', 'Context', 'Options', 'Decision', 'Consequences', 'What would change this'];

const ajv = new Ajv({ allErrors: true, strict: false });
const validators = {
  'uasa.yaml': ajv.compile(configSchema),
  'status.yaml': ajv.compile(statusSchema),
  'traceability.yaml': ajv.compile(traceSchema),
};

/** Quotes are compared without regard to line breaks, Markdown emphasis, list signs and kinds of quotation marks. */
export function normalize(text) {
  return text
    .normalize('NFKC')
    .replace(/[“”„«»]/g, '"')
    .replace(/[‘’‚]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/^[ \t]*(?:[-*+>#]+|\d+\.)[ \t]+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** An ellipsis in a quote leaves something out, so each part has to appear, in order. */
export function containsQuote(source, quote) {
  let from = 0;
  const parts = normalize(quote)
    .split(/\s*(?:\[?\.\.\.\]?|\[?…\]?)\s*/)
    .map((part) => part.replace(/[.,;:]+$/, ''))
    .filter(Boolean);
  // A quote of signs only is found in every text, so it is evidence of nothing.
  if (parts.join('').replace(/[^\p{L}\p{N}]/gu, '').length < 2) return false;
  return parts.every((part) => {
      const at = source.indexOf(part, from);
      from = at + part.length;
      return at >= 0;
    });
}

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

/** Rows of every table whose heading has a column "Holds?". */
export function caseWalkRows(markdown) {
  const lines = markdown.split('\n');
  const rows = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const column = lines[i].includes('|') ? cells(lines[i]).findIndex((cell) => /^holds\??$/i.test(cell)) : -1;
    if (column < 0 || !/^[\s|:-]+$/.test(lines[i + 1])) continue;
    for (i += 2; i < lines.length && lines[i].includes('|'); i++) {
      const row = cells(lines[i]);
      rows.push({ line: i + 1, rule: row[0], text: row.slice(0, 2).join(': '), holds: row[column] ?? '' });
    }
  }
  return rows;
}

export function checkBlueprint(project) {
  const errors = [];
  const warnings = [];
  const notes = [];

  const load = (path, name) => {
    let value;
    try {
      value = parse(readFileSync(path, 'utf8'));
    } catch (error) {
      errors.push(`${name} cannot be read: ${error.message.split('\n')[0]}`);
      return null;
    }
    const validate = validators[name];
    if (validate(value)) return value;
    for (const { instancePath, message, params, keyword } of validate.errors) {
      if (keyword === 'if') continue; // the reason is reported by the rule inside it
      const detail = params.allowedValues ? ` (${params.allowedValues.join(', ')})` : params.additionalProperty ? ` "${params.additionalProperty}"` : '';
      const [, list, index] = instancePath.split('/');
      const id = value?.[list]?.[index]?.id;
      errors.push(`${name}${id ? ` ${id}` : ` ${instancePath || '/'}`}: ${message}${detail}`);
    }
    return null;
  };

  const settings = existsSync(join(project, 'uasa.yaml')) ? load(join(project, 'uasa.yaml'), 'uasa.yaml') : {};
  const folder = settings?.output ?? 'project-blueprint';
  const output = join(project, folder);
  if (!existsSync(output)) return { errors: [...errors, `There is no folder ${folder}`], warnings, notes };

  if (!existsSync(join(output, 'status.yaml'))) errors.push(`${folder}/status.yaml is missing`);
  if (errors.length > 0) return { errors, warnings, notes };
  const status = load(join(output, 'status.yaml'), 'status.yaml');
  if (!status) return { errors, warnings, notes };

  const tracePath = join(output, 'traceability.yaml');
  const fastLane = !existsSync(tracePath) && status.size === 'small' && status.gates.G3.state === 'waived';
  if (fastLane) notes.push('Fast lane: there is no traceability.yaml, so requirements were not followed to their tests');
  else if (!existsSync(tracePath)) return { errors: [`${folder}/traceability.yaml is missing`], warnings, notes };
  const trace = fastLane ? { requirements: [] } : load(tracePath, 'traceability.yaml');
  if (!trace) return { errors, warnings, notes };

  const reached = (phase) => PHASES.indexOf(status.phase) >= PHASES.indexOf(phase);
  const read = (name) => (existsSync(join(output, name)) ? readFileSync(join(output, name), 'utf8') : '');
  /** A small blueprint has everything on one page. */
  const text = (name) => read(name) + read('blueprint.md');

  checkSources();
  const questions = checkIdentifiers();
  checkEvidence(questions);
  checkLinks();
  checkDocuments(questions);
  checkDecisions();
  checkCases();
  checkColumns();
  checkGates();
  return { errors, warnings, notes };

  function checkSources() {
    for (const { file } of status.sources) {
      if (!existsSync(join(project, file))) warnings.push(`Source ${file} is not in the project folder, so its quotes cannot be compared`);
    }
  }

  function checkIdentifiers() {
    const seen = new Set();
    for (const { id } of [...trace.requirements, ...(trace.questions ?? [])]) {
      if (seen.has(id)) errors.push(`${id} is used twice`);
      seen.add(id);
    }
    return new Map((trace.questions ?? []).map((question) => [question.id, question]));
  }

  function checkEvidence(questions) {
    const cache = new Map();
    const source = (file) => {
      if (!cache.has(file)) {
        const path = join(project, file);
        const usable = existsSync(path) && PLAIN_TEXT.has(extname(file).toLowerCase());
        cache.set(file, usable ? normalize(readFileSync(path, 'utf8')) : null);
      }
      return cache.get(file);
    };
    let uncheckable = 0;
    for (const requirement of trace.requirements) {
      if (requirement.source) {
        const { file, quote } = requirement.source;
        const content = source(file);
        if (isAbsolute(file) || relative(project, resolve(project, file)).startsWith('..')) errors.push(`${requirement.id} quotes ${file}, which is outside the project`);
        else if (content === null) uncheckable++;
        else if (!containsQuote(content, quote)) errors.push(`${requirement.id} quotes words that are not in ${file}: "${quote}"`);
        if (!status.sources.some((known) => known.file === file)) errors.push(`${requirement.id} quotes ${file}, which is not listed under sources in status.yaml`);
      }
      for (const id of requirement.questions ?? []) {
        if (!questions.has(id)) errors.push(`${requirement.id} names ${id}, which does not exist`);
      }
    }
    if (uncheckable > 0) notes.push(`${uncheckable} quotes come from files this tool cannot read (PDF, DOCX or missing). Compare them by hand`);
    for (const question of questions.values()) {
      for (const id of question.blocks ?? []) {
        if (/^(FR|QR|CON)-/.test(id) && !trace.requirements.some((r) => r.id === id)) errors.push(`${question.id} blocks ${id}, which does not exist`);
      }
    }
  }

  function checkLinks() {
    const architecture = text('architecture.md').toLowerCase();
    const plan = text('plan.md');
    const testing = text('testing.md');
    const decisions = existsSync(join(output, 'decisions')) ? readdirSync(join(output, 'decisions')) : [];
    const mentions = (document, id) => new RegExp(`\\b${id}\\b`).test(document);

    for (const { id, kind, priority, label, components = [], decisions: records = [], tasks = [], tests = [] } of trace.requirements) {
      for (const component of components) {
        if (!architecture.includes(component.toLowerCase())) errors.push(`${id} names the component "${component}", which is not in the architecture`);
      }
      for (const record of records) {
        if (!decisions.some((file) => file.startsWith(record.replace('ADR-', '')))) errors.push(`${id} names ${record}, but there is no such file in decisions/`);
      }
      for (const task of tasks) if (!mentions(plan, task)) errors.push(`${id} names ${task}, which is not in the plan`);
      for (const test of tests) if (!mentions(testing, test)) errors.push(`${id} names ${test}, which is not among the acceptance tests`);

      if (!['must', 'should'].includes(priority) || label === 'open') continue;
      if (kind === 'constraint') {
        if (reached('planning') && components.length + records.length === 0) warnings.push(`${id} (constraint) is respected by no decision or component`);
        continue;
      }
      if (reached('design') && components.length === 0) errors.push(`${id} (${priority}) has no component`);
      if (reached('planning') && tasks.length === 0) errors.push(`${id} (${priority}) has no task`);
      if (reached('planning') && tests.length === 0) errors.push(`${id} (${priority}) has no test`);
    }
  }

  function checkDocuments(questions) {
    const known = new Set([...trace.requirements.map((r) => r.id), ...questions.keys()]);
    for (const path of markdownFiles(output)) {
      const name = relative(output, path);
      const content = readFileSync(path, 'utf8');
      const leftover = content.match(/\{\{[^}]*\}\}/);
      if (leftover) errors.push(`${name} still has the placeholder ${leftover[0]}`);
      for (const id of new Set(content.match(/\b(?:FR|QR|CON|Q)-\d{2,}\b/g))) {
        if (!fastLane && !known.has(id)) errors.push(`${name} mentions ${id}, which is not in traceability.yaml`);
      }
      for (const [, target] of content.replace(/```[\s\S]*?```/g, '').matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^([a-z]+:|#)/i.test(target)) continue;
        let file = target.split('#')[0];
        try {
          file = decodeURI(file);
        } catch { /* "100%.md" is a name, not a code */ }
        if (!existsSync(resolve(dirname(path), file))) errors.push(`${name} links to ${target}, which does not exist`);
      }
    }
  }

  function checkDecisions() {
    const dir = join(output, 'decisions');
    const records = existsSync(dir) ? readdirSync(dir).filter((file) => /^\d{4}-.+\.md$/.test(file)) : [];
    if (reached('design') && status.size !== 'small' && records.length === 0) errors.push('There is no decision record');
    for (const file of records) {
      const content = readFileSync(join(dir, file), 'utf8');
      const missing = ADR_PARTS.filter((part) => !new RegExp(`^(#+|- \\**|\\**)\\s*${part}`, 'im').test(content));
      if (missing.length > 0) errors.push(`decisions/${file} has no part "${missing.join('", "')}"`);
    }
  }

  function checkCases() {
    if (!reached('planning')) return;
    const documents = markdownFiles(output).map((path) => [relative(output, path), caseWalkRows(readFileSync(path, 'utf8'))]);
    const rows = documents.flatMap(([, found]) => found);
    if (rows.length === 0) errors.push('No critical rule was walked through its cases (a table with the column "Holds?")');
    for (const [name, found] of documents) {
      for (const { line, text: label, holds } of found) {
        if (!/^\W*yes\b/i.test(holds)) errors.push(`${name}:${line} the design does not hold: ${label} (${holds || 'empty'})`);
        else if (/\b(if|when|unless|assuming|provided|as long as)\b/i.test(holds)) warnings.push(`${name}:${line} holds only under a condition: ${label} (${holds})`);
      }
    }
  }

  /** A rule that uses a column no table has looks fine to a reader and fails when the schema is written. */
  function checkColumns() {
    for (const { name, table } of unknownColumns(text('data.md'))) warnings.push(`data.md uses ${name}, but the table ${table} has no such column`);
  }

  function checkGates() {
    const state = status.gates.G3.state;
    // Under "autonomous" the work does not stop here. Only the owner chooses that, in uasa.yaml: status.yaml is
    // written by whoever does the work, and nobody opens their own gate.
    const open = ['approved', 'waived', ...(settings?.policy === 'autonomous' ? ['not-required'] : [])];
    if (reached('implementation') && !open.includes(state)) {
      errors.push(`The phase is ${status.phase}, but gate G3 is "${state}". Code needs an approval or a waiver`);
    }
  }
}
