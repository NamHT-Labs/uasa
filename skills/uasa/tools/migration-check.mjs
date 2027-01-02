#!/usr/bin/env node
// Statements in SQL migrations that lock a busy table, lose data, or break the version of the program that still runs.
// It reads statements, not your data: a change that is safe on a small table gets the same warning.
// PostgreSQL: https://www.postgresql.org/docs/current/sql-altertable.html
// MySQL: https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-operations.html

import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { asData, gitIn } from './shared.mjs';

const IGNORED = /(^|\/)(node_modules|vendor|dist|build|target|\.git|\.venv)\//;
const MIGRATION = /(^|\/)[^/]*(migrat|alembic|flyway|drizzle)[^/]*\/.*\.sql$|(^|\/)db\/.*\.sql$|(^|\/)V\d[\w.]*__[^/]*\.sql$/i;
const WAY_BACK = /[._-]down\.sql$|(^|\/)(down|rollback|undo)\/|(^|\/)U[\d._]+__/i;
const DOWN_PART = /^--\s*(\+goose|\+migrate|migrate:)\s*down\b/im;
const MAX_BYTES = 20_000_000;
const NAME = String.raw`((?:[\w$]+\.)?[\w$]+)`;

// A text in quotes ends differently: MySQL and E'...' know "\'", PostgreSQL does not. Where the database is not known,
// a quote after a backslash ends the text when what follows it could not continue one.
const QUOTED = {
  postgres: String.raw`'(?:''|[^'])*(?:'|$)`,
  mysql: String.raw`'(?:''|\\[\s\S]|[^'\\])*(?:'|$)`,
  unknown: String.raw`'(?:''|\\(?='(?:[\s,);]|$))|\\[\s\S]|[^'\\])*(?:'|$)`,
};
const COMMENT = String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|(?<=^[ \t]*)#(?![>-])[^\n]*`;
const BODY = String.raw`\$(?<tag>[A-Za-z_]\w*)?\$[\s\S]*?(?:\$\k<tag>\$|$)`;
const skipping = (dialect) => [COMMENT, ...(dialect === 'mysql' ? [String.raw`#[^\n]*`] : []), String.raw`(?<![\w$])[Ee]${QUOTED.mysql}`, QUOTED[dialect ?? 'unknown'], BODY].join('|');

/** Is this written for MySQL? Asked of the statements only: a comment or a text does not say it. */
const looksLikeMysql = (sql) => /`|\bENGINE\s*=|\bAUTO_INCREMENT\b|\bALGORITHM\s*=/i.test(sql.replace(new RegExp(skipping(), 'gm'), ' '));

// Names in other letters than a to z are written in a code the patterns know, and decoded for the report.
const encode = (sql) => sql.replace(/(?![\x00-\x7f])[\p{L}\p{M}\p{N}]/gu, (sign) => `zZu${sign.codePointAt(0).toString(36)}Zz`); // no "$": it would look like the start of a body
const decode = (name) => name.replace(/zZu([0-9a-z]+)Zz/g, (_, code) => String.fromCodePoint(parseInt(code, 36)));

/** Statements with their first line. Comments, texts and the bodies of functions are blanked, not searched. */
export function statements(sql, dialect) {
  const found = [];
  let text = '';
  let line = 1;
  let start = 1;
  let empty = true; // asked for every sign, so it must not cost the length of the statement
  const blank = new RegExp(skipping(dialect), 'my');
  for (let i = 0; i < sql.length; ) {
    blank.lastIndex = i;
    const skipped = blank.exec(sql)?.[0];
    const piece = skipped ?? sql[i];
    if (piece === ';') {
      found.push({ line: start, text });
      text = '';
      empty = true;
    } else {
      if (empty && !skipped && /\S/.test(piece)) {
        start = line;
        empty = false;
      }
      text += skipped ? (/^[Ee]?'/.test(piece) ? "''" : ' ') : piece.replace(/["`]/g, '');
    }
    line += piece.length === 1 ? Number(piece === '\n') : piece.split('\n').length - 1;
    i += piece.length;
  }
  found.push({ line: start, text });
  return found.map((s) => ({ ...s, text: s.text.replace(/\s+/g, ' ').trim() })).filter((s) => s.text);
}

/** The parts of an ALTER TABLE, cut at commas outside brackets. */
function clauses(text) {
  const parts = [''];
  let depth = 0;
  for (const sign of text) {
    depth += sign === '(' ? 1 : sign === ')' ? -1 : 0;
    if (sign === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += sign;
  }
  return parts.map((part) => part.trim());
}

export function checkSql(sql, dialect) {
  const up = sql.split(DOWN_PART)[0];
  const mysql = dialect === 'mysql' || (!dialect && looksLikeMysql(up));
  const all = statements(encode(up), dialect ?? (mysql ? 'mysql' : undefined));
  const findings = [];
  const created = new Set(); // a table made in this file is empty and nobody uses it yet
  const note = (level, line, table, why) => findings.push({ level, line, table: decode(table), why });
  let inTransaction = false;
  let lockTimeout = false;
  let waits = null;

  for (const { line, text } of all) {
    let match;
    if (/^(BEGIN|START TRANSACTION)\b/i.test(text)) inTransaction = true;
    if (/^(COMMIT|ROLLBACK)\b/i.test(text)) inTransaction = false;
    if (/^SET\b.*\b(lock_timeout|lock_wait_timeout)\b/i.test(text)) lockTimeout = true;
    if ((match = text.match(new RegExp(`^CREATE (?:UNLOGGED )?TABLE (IF NOT EXISTS )?${NAME}`, 'i')))) {
      if (!match[1]) created.add(match[2].toLowerCase()); // with "IF NOT EXISTS" the table may be old and full
      continue;
    }
    const old = (table) => !created.has(table.toLowerCase());

    if ((match = text.match(new RegExp(`^CREATE (?:UNIQUE )?INDEX (CONCURRENTLY )?(?:IF NOT EXISTS )?(?:[\\w$]+ )?ON (?:ONLY )?${NAME}`, 'i')))) {
      const [, concurrently, table] = match;
      if (concurrently && inTransaction) note('fix', line, table, '"CONCURRENTLY" does not work inside a transaction');
      if (!concurrently && !mysql && old(table)) note('fix', line, table, 'writes wait while the index is built; use "CREATE INDEX CONCURRENTLY", outside a transaction');
    } else if ((match = text.match(new RegExp(`^ALTER TABLE (?:IF EXISTS )?(?:ONLY )?${NAME} (.*)$`, 'i'))) && old(match[1])) {
      const [, table, rest] = match;
      waits ??= { line, table };
      for (const clause of clauses(rest)) {
        const say = (level, why) => note(level, line, table, why);
        if (/^DROP (COLUMN )?(?!CONSTRAINT|INDEX|KEY|PRIMARY|FOREIGN|CHECK|DEFAULT|NOT NULL|PARTITION|EXPRESSION)/i.test(clause)) say('fix', 'dropping a column loses its data, and the running version may still read it; stop using it first');
        else if (/^RENAME\b(?! (CONSTRAINT|INDEX))/i.test(clause)) say('fix', 'a rename breaks the version that is still running; add the new one, fill it, then remove the old one later');
        else if (mysql && /^(MODIFY|CHANGE)\b/i.test(clause) && !/ALGORITHM\s*=\s*(INSTANT|INPLACE)/i.test(rest)) say('fix', 'changing a column may copy the table and block writes; add "ALGORITHM=INPLACE" or "INSTANT", so that it fails instead');
        else if (!mysql && /^ALTER (COLUMN )?[\w$]+ (SET DATA )?TYPE\b/i.test(clause)) say('fix', 'a new type usually rewrites the table while nobody can read it; add a new column and move the data');
        else if (!mysql && /^ALTER (COLUMN )?[\w$]+ SET NOT NULL/i.test(clause)) say('look', '"SET NOT NULL" reads the whole table under a lock, unless a valid check already proves it');
        else if (/^ADD (COLUMN )?(IF NOT EXISTS )?[\w$]+ /i.test(clause) && !/^ADD (CONSTRAINT|PRIMARY|UNIQUE|FOREIGN|CHECK|INDEX|KEY|FULLTEXT|SPATIAL)\b/i.test(clause)) {
          if (/\bNOT NULL\b/i.test(clause) && !/\bDEFAULT\b|\bGENERATED\b|\b(SMALL|BIG)?SERIAL\b|AUTO_INCREMENT/i.test(clause)) say('fix', 'a required column without a default fails on a table that has rows');
          if (!mysql && /\bDEFAULT\b.*\b(random|gen_random_uuid|uuid_generate_v\d|clock_timestamp|nextval)\s*\(/i.test(clause)) say('fix', 'a default that differs for each row rewrites the table; add the column empty and fill it in batches');
        } else if (!mysql && /^ADD (CONSTRAINT [\w$]+ )?(FOREIGN KEY|CHECK)\b/i.test(clause) && !/\bNOT VALID\b/i.test(clause)) say('fix', 'all rows are checked while writes wait; add it "NOT VALID" and "VALIDATE CONSTRAINT" in a later step');
        else if (!mysql && /^ADD (CONSTRAINT [\w$]+ )?(UNIQUE|PRIMARY KEY)\b/i.test(clause) && !/\bUSING INDEX\b/i.test(clause)) say('fix', 'the index is built under a lock; build it "CONCURRENTLY" first and add the constraint "USING INDEX"');
      }
    } else if ((match = text.match(/^(?:DROP TABLE(?: IF EXISTS)?|TRUNCATE(?: TABLE)?) (?:ONLY )?(.+?)(?: (?:CASCADE|RESTRICT|RESTART IDENTITY|CONTINUE IDENTITY))*$/i))) {
      for (const table of match[1].split(',').map((name) => name.trim()).filter(old)) note('fix', line, table, 'the data of the table is gone; is it copied, and does no running version use it?');
    } else if ((match = text.match(new RegExp(`^DROP (SCHEMA|DATABASE) (?:IF EXISTS )?${NAME}`, 'i')))) {
      note('fix', line, match[2], `the whole ${match[1].toLowerCase()} is gone with all its data`);
    } else if ((match = text.match(new RegExp(`^(?:UPDATE|DELETE FROM) ${NAME}`, 'i'))) && old(match[1]) && !/\bWHERE\b/i.test(text)) {
      note('fix', line, match[1], 'every row in one transaction: rows stay locked until the end; work in batches');
    }
  }
  if (waits && !lockTimeout) note('look', waits.line, waits.table, 'no lock timeout: a change that waits for a lock makes everything behind it wait too');
  return findings;
}

/** The migration files of a project; with `since`, only those that are new after that commit. */
function migrationsOf(folder, since) {
  // A repository that Git cannot read is an error, not a plain folder.
  const inRepository = gitIn(folder, ['rev-parse', '--git-dir'], { must: true }).status === 0;
  let files;
  if (since) {
    if (!inRepository || since.startsWith('-')) throw new Error('--since needs a Git repository and the name of a branch, tag or commit');
    const added = gitIn(folder, ['diff', '--name-only', '-z', '--diff-filter=A', '--no-renames', '--relative', '--ignore-submodules=all', since, '--'], { must: true }).stdout;
    const untracked = gitIn(folder, ['ls-files', '-z', '--others', '--exclude-standard'], { must: true }).stdout;
    files = `${added}${untracked}`.split('\0').filter(Boolean);
  } else if (inRepository) {
    files = gitIn(folder, ['ls-files', '-z', '-co', '--exclude-standard'], { must: true }).stdout.split('\0').filter(Boolean);
  } else {
    const walk = (dir) =>
      readdirSync(join(folder, dir), { withFileTypes: true }).flatMap((entry) => {
        const path = posix.join(dir, entry.name);
        if (IGNORED.test(`${path}/`)) return [];
        return entry.isDirectory() ? walk(path) : [path];
      });
    files = walk('.');
  }
  return files.filter((file) => MIGRATION.test(file) && !WAY_BACK.test(file) && !IGNORED.test(file)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

export function checkMigrations(folder, { since, dialect } = {}) {
  const findings = [];
  const files = [];
  for (const file of migrationsOf(folder, since)) {
    const stat = lstatSync(join(folder, file), { throwIfNoEntry: false });
    if (!stat?.isFile()) continue;
    if (stat.size > MAX_BYTES) {
      findings.push({ file, level: 'fix', line: 0, table: '?', why: 'too large: NOT read. Read it by hand' });
      continue;
    }
    files.push(file);
    findings.push(...checkSql(readFileSync(join(folder, file), 'utf8'), dialect).map((finding) => ({ file, ...finding })));
  }
  return { files, findings };
}

function main() {
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: { since: { type: 'string' }, dialect: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
    if (values.help) return console.log('Usage: node migration-check.mjs [project folder] [--since main] [--dialect postgres|mysql] [--json]');
    if (values.dialect && !['postgres', 'mysql'].includes(values.dialect)) throw new Error('--dialect is postgres or mysql');
    const result = checkMigrations(resolve(positionals[0] ?? '.'), values);
    if (result.findings.some(({ level }) => level === 'fix')) process.exitCode = 1;
    if (values.json) return console.log(JSON.stringify(result, null, 2));
    console.log(`Read ${result.files.length} migration files${values.since ? ` that are new since ${asData(values.since)}` : ''}\n`);
    for (const { level, file, line, table, why } of result.findings) console.log(`${level.padEnd(5)} ${asData(file)} line ${line}, table ${asData(table)}: ${why}`);
    if (result.findings.length === 0) console.log(result.files.length === 0 ? 'Nothing to read.' : 'Nothing found of what this tool can see.');
    else if (!values.since) console.log('\nMigrations that already ran are history: use --since to read only the new ones.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

if (process.argv[1]?.endsWith('migration-check.mjs')) main();
