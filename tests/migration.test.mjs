// Statements in migrations that lock, lose or break.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { checkMigrations, checkSql, statements } from '../skills/uasa/tools/migration-check.mjs';

const why = (sql, dialect) => checkSql(sql, dialect).map((f) => `${f.level} ${f.table} ${f.why}`).join('\n');
const faults = {
  'an index that blocks writes': ['CREATE INDEX i ON orders (a);', /fix orders writes wait while the index/],
  'CONCURRENTLY in a transaction': ['BEGIN; CREATE INDEX CONCURRENTLY i ON orders (a); COMMIT;', /does not work inside a transaction/],
  'a dropped column': ['SET lock_timeout = 1000; ALTER TABLE orders DROP COLUMN note;', /fix orders dropping a column/],
  'a rename': ['ALTER TABLE orders RENAME COLUMN a TO b;', /a rename breaks/],
  'a new type': ['ALTER TABLE orders ALTER COLUMN total TYPE numeric(12,2);', /a new type usually rewrites/],
  'NOT NULL on old rows': ['ALTER TABLE orders ALTER a SET NOT NULL;', /look orders "SET NOT NULL"/],
  'a required column without default': ['ALTER TABLE orders ADD COLUMN a int NOT NULL;', /a required column without a default/],
  'a default for each row': ['ALTER TABLE orders ADD a uuid DEFAULT gen_random_uuid();', /differs for each row/],
  'a foreign key checked at once': ['ALTER TABLE orders ADD CONSTRAINT fk FOREIGN KEY (c) REFERENCES clinics (id);', /add it "NOT VALID"/],
  'a unique constraint that builds its index': ['ALTER TABLE orders ADD UNIQUE (a, b);', /USING INDEX/],
  'the second part of a change': ['ALTER TABLE public."orders" ADD COLUMN x int, DROP COLUMN y;', /fix public\.orders dropping/],
  'a dropped table': ['DROP TABLE IF EXISTS orders;', /the data of the table is gone/],
  'an update of everything': ['UPDATE orders SET a = 1;', /every row in one transaction/],
  'no lock timeout': ['ALTER TABLE orders ADD COLUMN x int;', /look orders no lock timeout/],
};
for (const [name, [sql, expected]] of Object.entries(faults)) {
  test(`finds ${name}`, () => assert.match(why(sql), expected));
}

test('in MySQL a change of a column may copy the table, unless the statement refuses that', () => {
  assert.match(why('ALTER TABLE `orders` MODIFY a BIGINT;'), /may copy the table/);
  assert.doesNotMatch(why('SET SESSION lock_wait_timeout = 5; ALTER TABLE `orders` MODIFY a BIGINT, ALGORITHM=INPLACE;'), /copy|timeout/);
  assert.equal(why('SET lock_wait_timeout=1; CREATE INDEX i ON `orders` (a);'), '', 'MySQL builds indexes online');
});

test('says nothing about changes that are safe, about new tables, comments, texts and functions', () => {
  assert.equal(
    why(`
      SET lock_timeout = '2s';
      CREATE TABLE fresh (id int);
      CREATE INDEX i ON fresh (id);
      ALTER TABLE fresh ADD COLUMN a int NOT NULL, DROP COLUMN id;
      ALTER TABLE orders ADD COLUMN x int, ADD COLUMN y int NOT NULL DEFAULT 0, ADD COLUMN z timestamptz DEFAULT now();
      ALTER TABLE orders ADD CONSTRAINT fk FOREIGN KEY (c) REFERENCES c (id) NOT VALID;
      ALTER TABLE orders VALIDATE CONSTRAINT fk;
      ALTER TABLE orders ADD CONSTRAINT u UNIQUE USING INDEX u_idx;
      ALTER TABLE orders DROP CONSTRAINT old, ALTER COLUMN x DROP NOT NULL, ALTER COLUMN x DROP DEFAULT;
      -- DROP TABLE orders;
      /* DELETE FROM orders; */
      INSERT INTO notes VALUES ('DROP TABLE orders; --');
      CREATE FUNCTION f() RETURNS void AS $$ DELETE FROM orders; $$ LANGUAGE sql;
      UPDATE orders SET x = 1 WHERE id < 1000;
    `),
    '',
  );
});

test('knows the line of a statement, and does not read the way back', () => {
  assert.equal(checkSql('-- a\n\nDROP TABLE a;\n')[0].line, 3);
  assert.equal(why('-- +goose Up\nSELECT 1;\n-- +goose Down\nDROP TABLE a;'), '');
  assert.equal(statements("SELECT ';'; SELECT 2").length, 2);
});

test('the schema of the example is clean, and --since reads only what is new', () => {
  const example = readFileSync(join(import.meta.dirname, '..', 'examples/clinic-booking/contracts/migrations/0001_create_booking.up.sql'), 'utf8');
  assert.deepEqual(checkSql(example), []);
  const project = mkdtempSync(join(tmpdir(), 'uasa-mig-'));
  try {
    const write = (path, text) => {
      mkdirSync(dirname(join(project, path)), { recursive: true });
      writeFileSync(join(project, path), text);
    };
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: project });
    write('db/migrations/001_old.sql', 'DROP TABLE a;');
    write('db/migrations/001_old.down.sql', 'DROP TABLE b;');
    write('docs/query.sql', 'DROP TABLE c;');
    git('init', '-q', '-b', 'main');
    git('add', '-A');
    git('commit', '-qm', 'one');
    write('db/migrations/002_new.sql', 'DROP TABLE d;');
    assert.deepEqual(checkMigrations(project).files, ['db/migrations/001_old.sql', 'db/migrations/002_new.sql']);
    assert.deepEqual(checkMigrations(project, { since: 'main' }).findings.map((f) => f.table), ['d']);
    assert.throws(() => checkMigrations(project, { since: '--output=x' }), /name of a branch/);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test('long and broken input ends quickly', () => {
  const started = performance.now();
  for (const piece of ["'", '/*', '$$', '--', '(', 'ALTER TABLE a ADD x int,', '$a$ ']) checkSql(piece.repeat(Math.floor(200_000 / piece.length)));
  assert.ok(performance.now() - started < 4000);
});
