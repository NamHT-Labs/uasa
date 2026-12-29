// Tables and calls: the design against SQL migrations and OpenAPI.

import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkBlueprint } from '../src/checker/check.mjs';
import { checkCode } from '../src/checker/check-code.mjs';
import { compareCalls, compareTables, contractCalls, designedCalls, designedTables, unknownColumns } from '../src/checker/contracts.mjs';
import { schemaAfter } from '../src/checker/sql.mjs';

const EXAMPLE = join(import.meta.dirname, '..', 'examples', 'clinic-booking');

/** The example with one line of its design taken out again. */
function without(file, line) {
  const project = mkdtempSync(join(tmpdir(), 'uasa-contracts-'));
  try {
    cpSync(EXAMPLE, project, { recursive: true });
    const path = join(project, 'project-blueprint', file);
    const lines = readFileSync(path, 'utf8').split('\n');
    const kept = lines.filter((text) => !text.startsWith(line));
    assert.equal(kept.length, lines.length - 1, `${file} has one line that starts with ${line}`);
    writeFileSync(path, kept.join('\n'));
    return { code: checkCode(project), blueprint: checkBlueprint(project) };
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

test('the example: schema, contract and design say the same', () => {
  const { errors, warnings, notes } = checkCode(EXAMPLE);
  assert.deepEqual([errors, warnings], [[], []]);
  assert.match(notes.join('\n'), /7 tables compared/);
  assert.match(notes.join('\n'), /12 calls compared/);
});

// The gaps that only came to light by hand when schema and contract of the example were written.
test('finds the cutoff that a rule used and no table had', () => {
  const { code, blueprint } = without('data.md', '| cutoff_minutes');
  assert.deepEqual(code.errors, ['clinics.cutoff_minutes is in the schema, but not in data.md']);
  assert.deepEqual(blueprint.warnings, ['data.md uses clinic.cutoff_minutes, but the table clinics has no such column'], 'and before there is any schema');
});
test('finds the time zone nobody had stored', () => {
  assert.deepEqual(without('data.md', '| time_zone').code.errors, ['clinics.time_zone is in the schema, but not in data.md']);
});
test('finds the error code the design forgot', () => {
  assert.deepEqual(without('api.md', '| `too_many_requests`').code.errors, ['The error code too_many_requests is in openapi.yaml, but not in api.md']);
});

const columns = (...files) => Object.fromEntries([...schemaAfter(files)].map(([name, found]) => [name, [...found.keys()].join(' ')]));

test('SQL: follows tables and columns through all changes', () => {
  assert.deepEqual(columns(
    'CREATE TABLE a (id int, old text, gone text); CREATE TABLE b (id int); CREATE TABLE c (id int);',
    'ALTER TABLE a ADD COLUMN x int, ADD y int, DROP COLUMN gone, RENAME COLUMN old TO new; DROP TABLE b, c;',
    'ALTER TABLE a CHANGE x z bigint NOT NULL, ADD CONSTRAINT u UNIQUE (z), ADD (p int, q int), DROP CONSTRAINT k; ALTER TABLE a RENAME TO d;',
    'CREATE TABLE d_2026 (id int); ALTER TABLE ONLY d ATTACH PARTITION d_2026 FOR VALUES FROM (1) TO (2);',
  ), { d: 'id y new z p q' });
});

test('SQL: is not confused by comments, texts, functions and names of keys', () => {
  assert.deepEqual(columns(`
    -- CREATE TABLE wrong (id int);
    # CREATE TABLE wrong (id int);
    /* CREATE TABLE wrong (id int); */
    CREATE FUNCTION f() RETURNS trigger AS $body$ BEGIN CREATE TABLE wrong (id int); END $body$ LANGUAGE plpgsql;
    CREATE TEMPORARY TABLE wrong (id int);
    CREATE TABLE IF NOT EXISTS "public"."t" (
      \`id\` bigint PRIMARY KEY, -- one, two
      note varchar(20) DEFAULT 'it''s; (a, b' COMMENT 'doctor\\'s, own',
      price numeric(10, 2) CHECK (price > 0), slash text DEFAULT '\\',
      key varchar(20), "index" int, period date, fulltext tsvector,
      KEY ix_price (price), INDEX (note), UNIQUE KEY uq (note), FULLTEXT KEY ft (note), PRIMARY KEY (id),
      CONSTRAINT fk FOREIGN KEY (id) REFERENCES other (id), CHECK (price < 100), EXCLUDE USING gist (period WITH &&)
    ) ENGINE=InnoDB;
    CREATE TABLE after_it (id int);`), { t: 'id note price slash key index period fulltext', after_it: 'id' });
});

test('SQL: allowed values from ENUM, from a type and from a check', () => {
  const values = (sql) => [...(schemaAfter([sql]).get('t').get('state') ?? [])].join(' ');
  assert.equal(values("CREATE TABLE t (state ENUM('a', 'b') NOT NULL)"), 'a b');
  assert.equal(values("CREATE TYPE s AS ENUM ('a'); CREATE TABLE t (state public.s); ALTER TYPE s ADD VALUE 'b' AFTER 'a'"), 'a b');
  assert.equal(values("CREATE TABLE t (state text CHECK (state IN ('a', 'b')))"), 'a b');
  assert.equal(values("CREATE TABLE t (state text, CONSTRAINT c CHECK ((state IN ('a', 'b'))))"), 'a b');
  assert.equal(values("CREATE TABLE t (state text, CHECK (state IN ('a') OR id > 3))"), '', 'part of a longer condition says nothing');
  assert.equal(values("CREATE TABLE t (state ENUM('a')); ALTER TABLE t MODIFY COLUMN state ENUM('a', 'c')"), 'a c');
});

test('SQL: long and broken input ends quickly', () => {
  const started = performance.now();
  for (const piece of ['/*', "'", '(', '$a', '#a', '`', 'CREATE TABLE t (', "check (a in ('b'"]) schemaAfter([piece.repeat(200_000 / piece.length)]);
  assert.ok(performance.now() - started < 3000);
});

const DATA = `## appointments
Kept with a generated column \`slot_key\`.

| Column | Type | Empty? | Meaning |
|---|---|---|---|
| id | bigint | no | |
| **state** | enum | no | \`booked\`, \`cancelled\` (then \`cancelled_at\` is set) |
| cancelled_at, \`cancelled_by\` | datetime | yes | |

## Opening hours

| Column | Type |
|---|---|
| day | int |
`;
const sql = (text, path = 'db/1.sql') => ({ path, text });

test('design: reads tables, allowed values and names in the text', () => {
  const tables = designedTables(DATA);
  assert.deepEqual([...tables.keys()], ['appointments', 'opening_hours']);
  assert.deepEqual([...tables.get('appointments').columns.keys()], ['id', 'state', 'cancelled_at', 'cancelled_by']);
  assert.deepEqual([...tables.get('appointments').columns.get('state')], ['booked', 'cancelled']);
});

test('tables: more in the schema is an error, less is a warning', () => {
  const { errors, warnings, notes } = compareTables(DATA, [
    sql("CREATE TABLE appointments (id int, slot_key text, created_at date, fee int, state ENUM('booked', 'moved'), cancelled_at date); CREATE TABLE fees (id int);"),
  ]);
  assert.deepEqual(errors, ['appointments.fee is in the schema, but not in data.md', 'appointments.state may be "moved" in the schema, but not in data.md', 'The table fees is in the schema, but not in data.md']);
  assert.deepEqual(warnings, ['appointments.state may be "cancelled" in data.md, but not in the schema', 'appointments.cancelled_by is in data.md, but not in the schema']);
  assert.match(notes.join('\n'), /not in the schema yet: opening_hours/);
});

test('tables: files count in their order, ways back do not count', () => {
  const { errors } = compareTables(DATA, [
    sql('ALTER TABLE appointments DROP COLUMN fee', 'db/V10__drop.sql'),
    sql('CREATE TABLE appointments (id int); ALTER TABLE appointments ADD fee int', 'db/V9__start.sql'),
    sql('CREATE TABLE wrong (id int)', 'db/U9__start.sql'),
    sql('CREATE TABLE wrong (id int)', 'db/0001_start.down.sql'),
    sql('-- +goose Up\nALTER TABLE appointments ADD state text;\n-- +goose Down\nCREATE TABLE wrong (id int);', 'db/V11__goose.sql'),
  ]);
  assert.deepEqual(errors, []);
});

test('columns a rule uses: events, files and calls are not columns', () => {
  const names = (text) => unknownColumns(`${DATA}\n## Rules\n${text}`).map(({ name }) => name);
  assert.deepEqual(names('`now() < appointment.starts_at` and `appointments.state = 1`'), ['appointment.starts_at']);
  assert.deepEqual(names('`appointment.booked`, `appointments.sql`, `appointments.find(1)`, `clinic.name`, `appointment.id`, appointment.nowhere'), []);
});

const API = `| Call | Who |
|---|---|
| \`GET /v1/doctors/:id\` / \`PUT ...\` | staff |
| \`POST /v1/bookings\` | all |

| Code | Status |
|---|---|
| \`not_found\` | 404 |
| \`taken\` | 409 |
`;
const contract = (paths, codes = ['not_found', 'taken'], more = {}) => ({
  path: 'api/openapi.json',
  text: JSON.stringify({ openapi: '3.1.0', servers: [{ url: 'https://api.example.org/v1' }], paths, components: { schemas: { Error: { properties: { error: { properties: { code: { enum: codes } } } } }, Country: { properties: { code: { enum: ['de'] } } } } }, ...more }),
});
const call = (...methods) => Object.fromEntries(methods.map((method) => [method, {}]));

test('design: reads calls, the short form for a second method, and codes', () => {
  const { calls, codes } = designedCalls(`${API}\n\`\`\`\n\`GET /v1/example\`\n\`\`\``);
  assert.deepEqual([...calls.keys()], ['GET /v1/doctors/{}', 'PUT /v1/doctors/{}', 'POST /v1/bookings']);
  assert.deepEqual([...codes], ['not_found', 'taken']);
});

test('calls: the same with different names for the parameter, with or without the prefix', () => {
  const paths = { '/doctors/{doctorId}': call('get', 'put'), '/bookings': call('post'), '/health/live': call('get') };
  for (const markdown of [API, API.replaceAll('/v1', '')]) {
    const { errors, warnings, notes } = compareCalls(markdown, [contract(paths)]);
    assert.deepEqual([errors, warnings], [[], []]);
    assert.match(notes.join(), /3 calls compared/);
  }
});

test('calls: more in the contract is an error, less is a warning, and foreign contracts are left alone', () => {
  const { errors, warnings } = compareCalls(API, [contract({ '/doctors/{id}': call('get', 'delete'), '/bookings': call('post') }, ['taken', 'late'])]);
  assert.deepEqual(errors, ['DELETE /v1/doctors/{…} is in openapi.json, but not in api.md', 'The error code late is in openapi.json, but not in api.md']);
  assert.deepEqual(warnings, ['PUT /v1/doctors/:id is in api.md, but not in the OpenAPI file', 'The error code not_found is in api.md, but not in the OpenAPI file']);
  const foreign = compareCalls(API, [contract({ '/charges': call('post') })]);
  assert.deepEqual([foreign.errors, foreign.warnings], [[], []]);
  assert.match(foreign.notes.join(), /no call in common/);
});

test('calls: a contract that cannot be read is an error, one that refers to itself is no problem', () => {
  assert.match(compareCalls(API, [{ path: 'openapi.yaml', text: 'a: [' }]).errors.join(), /openapi\.yaml cannot be read/);
  const loop = { components: { schemas: { Error: { properties: { code: { enum: ['x'] } } } } }, paths: null };
  loop.components.schemas.Error.properties.cause = loop.components.schemas.Error;
  assert.deepEqual([...contractCalls(loop).codes], ['x']);
});
