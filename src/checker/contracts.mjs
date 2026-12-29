// What a project promises to others: its tables and its calls. Compared name by name between the design
// (data.md, api.md) and the code (SQL migrations, OpenAPI). What is only in the code is an error: nobody
// decided it. What is only in the design may simply not be built yet.

import { posix } from 'node:path';
import { parse } from 'yaml';
import { codeSpans, rowsUnder, sections } from './markdown.mjs';
import { schemaAfter } from './sql.mjs';

const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];
const WAY_BACK = /[._-]down\.sql$|(^|\/)(down|rollback|undo)\/|(^|\/)U[\d._]+__/i;
const DOWN_PART = /^--\s*(\+goose|\+migrate|migrate:)\s*down\b/im;
const ADDED_BY_FRAMEWORKS = new Set(['id', 'created_at', 'updated_at']);
const FOR_OPERATORS = /^\/(health|healthz|live|livez|ready|readyz|metrics|docs|openapi)([/.]|$)/;
const FILE_ENDINGS = new Set('md ts js mjs tsx jsx py rb go java kt php cs sql sh yaml yml json txt csv'.split(' '));

/** The tables of the design: name → columns with their allowed values, and every name the text mentions. */
export function designedTables(markdown) {
  const tables = new Map();
  for (const { heading, lines } of sections(markdown)) {
    const rows = rowsUnder(lines, /^(column|field)s?$/i);
    if (rows.length === 0) continue;
    const words = heading.replace(/\(.*$/, '').trim().replace(/^\d+(\.\d+)*\.?\s+/, '').replace(/\s+table$/i, '').split(/\s+/);
    const name = codeSpans(heading)[0] ?? words.find((word) => word.includes('_')) ?? words.join('_');
    const columns = new Map();
    for (const [cell, ...others] of rows) {
      const names = cell.split(/[,/]/).map((part) => part.replace(/[`*]/g, '').trim().toLowerCase()).filter((part) => /^[a-z_]\w*$/.test(part));
      const values = names.length === 1 && /\benum/i.test(others[0]) ? codeSpans(others.join(' ')).filter((span) => /^[\w-]+$/.test(span)) : [];
      for (const column of names) columns.set(column, values);
    }
    for (const [column, values] of columns) {
      const own = values.filter((value) => !columns.has(value.toLowerCase()));
      columns.set(column, own.length > 1 ? new Set(own) : null);
    }
    const mentioned = new Set(codeSpans(lines.join('\n')).flatMap((span) => span.toLowerCase().match(/\w+/g) ?? []));
    tables.set(name.toLowerCase().split('.').at(-1), { columns, mentioned });
  }
  return tables;
}

/** Names like clinic.cutoff_minutes in the text of the design, where the table has no such column. */
export function unknownColumns(markdown) {
  const tables = designedTables(markdown);
  const plurals = (name) => [name, `${name}s`, `${name}es`, name.replace(/y$/, 'ies')];
  const found = new Map();
  for (const { lines } of sections(markdown)) {
    for (const span of codeSpans(lines.join('\n'))) {
      for (const [whole, owner, column] of span.toLowerCase().matchAll(/(?<![\w.])([a-z_]\w*)\.([a-z_]\w*)(?![\w.(])/g)) {
        const name = plurals(owner).find((candidate) => tables.has(candidate));
        if (!name || FILE_ENDINGS.has(column) || ADDED_BY_FRAMEWORKS.has(column)) continue;
        const { columns } = tables.get(name);
        const isValue = [...columns.values()].some((values) => values?.has(column)); // an event such as appointment.booked
        if (!columns.has(column) && !isValue) found.set(whole, name);
      }
    }
  }
  return [...found].map(([name, table]) => ({ name, table }));
}

/** /v1/doctors/{id}, /v1/doctors/:id and /v1/doctors/<id> are the same path. */
function samePath(path) {
  const parts = path.split('?')[0].split('/').filter(Boolean);
  return `/${parts.map((part) => (/^[:<]/.test(part) ? '{}' : part.startsWith('{') && part.includes('}') ? `{}${part.slice(part.indexOf('}') + 1)}` : part)).join('/')}`;
}

/** The calls and error codes of the design. */
export function designedCalls(markdown) {
  const calls = new Map();
  const codes = new Set();
  let last = '';
  for (const { lines } of sections(markdown)) {
    for (const span of codeSpans(lines.join('\n'))) {
      const [method, path = ''] = span.split(/\s+/);
      if (!METHODS.includes(method.toLowerCase())) continue;
      if (path.startsWith('/')) last = path;
      else if (!/^(\.\.\.|…)$/.test(path) || !last) continue; // `PUT ...` repeats the path before it
      calls.set(`${method.toUpperCase()} ${samePath(last)}`, `${method.toUpperCase()} ${last}`);
    }
    for (const [cell] of rowsUnder(lines, /^(error )?codes?$/i)) for (const code of codeSpans(cell)) codes.add(code);
  }
  return { calls, codes };
}

/** The calls and error codes of an OpenAPI document. */
export function contractCalls(document) {
  const base = String(document.servers?.[0]?.url ?? document.basePath ?? '').replace(/^[a-z]+:\/\/[^/]*/i, '');
  const calls = new Map();
  for (const [path, item] of Object.entries(document.paths ?? {})) {
    for (const method of METHODS) {
      if (item?.[method] && !FOR_OPERATORS.test(path)) calls.set(`${method.toUpperCase()} ${samePath(`${base}/${path}`)}`, `${method.toUpperCase()} ${samePath(path)}`);
    }
  }
  const codes = new Set();
  const seen = new Set();
  const waiting = Object.entries(document.components?.schemas ?? document.definitions ?? {}).filter(([name]) => /error|problem/i.test(name)).map(([, schema]) => schema);
  while (waiting.length > 0) {
    const node = waiting.pop();
    if (node === null || typeof node !== 'object' || seen.has(node)) continue;
    seen.add(node);
    for (const code of [node.properties?.code?.enum ?? node.properties?.code?.const ?? []].flat()) if (typeof code === 'string') codes.add(code);
    waiting.push(...Object.values(node));
  }
  return { calls, codes };
}

export function compareTables(markdown, files) {
  const errors = [];
  const warnings = [];
  const notes = [];
  const migrations = files.filter(({ path }) => /\.sql$/i.test(path) && !WAY_BACK.test(path)).sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }));
  const schema = schemaAfter(migrations.map(({ text }) => text.split(DOWN_PART)[0]));
  const design = designedTables(markdown);
  if (schema.size === 0 || design.size === 0) {
    notes.push(schema.size === 0 ? 'No CREATE TABLE in a .sql file, so tables were not compared' : 'data.md has no table with a column "Column", so the schema was not compared');
    return { errors, warnings, notes };
  }
  for (const [table, columns] of schema) {
    const wanted = design.get(table);
    if (!wanted) {
      errors.push(`The table ${table} is in the schema, but not in data.md`);
      continue;
    }
    for (const [column, values] of columns) {
      const isKnown = wanted.columns.has(column) || wanted.mentioned.has(column) || ADDED_BY_FRAMEWORKS.has(column);
      if (!isKnown) errors.push(`${table}.${column} is in the schema, but not in data.md`);
      const planned = wanted.columns.get(column);
      if (!planned || !values) continue;
      for (const value of values) if (!planned.has(value)) errors.push(`${table}.${column} may be "${value}" in the schema, but not in data.md`);
      for (const value of planned) if (!values.has(value)) warnings.push(`${table}.${column} may be "${value}" in data.md, but not in the schema`);
    }
    for (const column of wanted.columns.keys()) if (!columns.has(column)) warnings.push(`${table}.${column} is in data.md, but not in the schema`);
  }
  const waiting = [...design.keys()].filter((table) => !schema.has(table));
  if (waiting.length > 0) notes.push(`Tables of data.md that are not in the schema yet: ${waiting.join(', ')}`);
  notes.push(`${schema.size} tables compared with data.md`);
  return { errors, warnings, notes };
}

export function compareCalls(markdown, files) {
  const errors = [];
  const warnings = [];
  const notes = [];
  const design = designedCalls(markdown);
  const built = { calls: new Set(), codes: new Set() };
  let compared = 0;
  for (const { path, text } of files) {
    let contract;
    try {
      contract = parse(text);
    } catch (error) {
      errors.push(`${path} cannot be read: ${error.message.split('\n')[0]}`);
      continue;
    }
    if (!contract?.paths) continue;
    const { calls, codes } = contractCalls(contract);
    // The design may write its paths with or without the prefix of the server.
    const pairs = [...calls].map(([full, short]) => ({ full, key: [full, short].find((call) => design.calls.has(call)) }));
    if (!pairs.some(({ key }) => key)) {
      notes.push(`${path} has no call in common with api.md and was not compared`);
      continue;
    }
    compared += pairs.length;
    const name = posix.basename(path);
    for (const { full, key } of pairs) {
      if (key) built.calls.add(key);
      else errors.push(`${full.replaceAll('{}', '{…}')} is in ${name}, but not in api.md`);
    }
    for (const code of codes) {
      built.codes.add(code);
      if (!design.codes.has(code)) errors.push(`The error code ${code} is in ${name}, but not in api.md`);
    }
  }
  if (compared === 0) {
    if (notes.length === 0) notes.push('There is no OpenAPI file, so calls were not compared');
    return { errors, warnings, notes };
  }
  for (const [key, call] of design.calls) if (!built.calls.has(key)) warnings.push(`${call} is in api.md, but not in the OpenAPI file`);
  if (built.codes.size > 0) for (const code of design.codes) if (!built.codes.has(code)) warnings.push(`The error code ${code} is in api.md, but not in the OpenAPI file`);
  notes.push(`${compared} calls compared with api.md`);
  return { errors, warnings, notes };
}
