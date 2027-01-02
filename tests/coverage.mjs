// The tests, with every file of code held to 90 % of its lines, branches and functions. A file that no test loads
// counts as 0 %: a report that lists only loaded files would call an untested file covered.
//
//   npm run coverage
//
// Not measured: the starters (each is a project with tests of its own, see "scaffold verify"), the generated
// check-blueprint.mjs (its source is src/checker), and the two shell scripts, which have tests but no measure.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { generate } from '../skills/uasa/tools/scaffold/generate.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const MINIMUM = 90;
const HOOKS = 'skills/uasa/starters/_shared/files/dot_claude/hooks';

const files = (folder) =>
  readdirSync(join(ROOT, folder), { recursive: true })
    .filter((name) => name.endsWith('.mjs'))
    .map((name) => `${folder}/${name}`);
const expected = [...files('src'), ...files('skills/uasa/tools')].filter((file) => file !== 'skills/uasa/tools/check-blueprint.mjs');

/** file → [lines, branches, functions] in percent, from an lcov report. */
function read(report, base) {
  const found = new Map();
  let file;
  let counts;
  for (const line of readFileSync(report, 'utf8').split('\n')) {
    const [key, value] = line.split(':');
    if (key === 'SF') [file, counts] = [relative(base, resolve(base, line.slice(3))), {}];
    else if (/^(LF|LH|BRF|BRH|FNF|FNH)$/.test(key)) counts[key] = Number(value);
    else if (line === 'end_of_record') {
      const share = (hit, all) => (all ? (100 * hit) / all : 100);
      found.set(file, [share(counts.LH, counts.LF), share(counts.BRH, counts.BRF), share(counts.FNH, counts.FNF)]);
    }
  }
  return found;
}

function measure(cwd, include, tests, env = {}) {
  const out = mkdtempSync(join(tmpdir(), 'uasa-coverage-'));
  const report = join(out, 'lcov.info');
  const run = spawnSync(
    process.execPath,
    [
      '--test',
      '--experimental-test-coverage',
      ...include.map((pattern) => `--test-coverage-include=${pattern}`),
      '--test-coverage-exclude=skills/uasa/tools/check-blueprint.mjs',
      '--test-reporter=dot',
      '--test-reporter-destination=stdout',
      '--test-reporter=lcov',
      `--test-reporter-destination=${report}`,
      ...tests,
    ],
    { cwd, stdio: 'inherit', env: { ...process.env, ...env } },
  );
  const found = read(report, cwd);
  rmSync(out, { recursive: true, force: true });
  return { ok: run.status === 0, found };
}

const own = measure(ROOT, ['src/**/*.mjs', 'skills/uasa/tools/**/*.mjs'], ['tests/*.test.mjs']);

// The hooks of a new project only run where a project is: one is created, and their tests run in it.
const parent = realpathSync(mkdtempSync(join(tmpdir(), 'uasa-hooks-')));
const project = join(parent, 'shop');
generate({ starterId: 'ts-api', dir: project, name: 'shop', date: '2026-01-31' });
const hooks = measure(project, ['.claude/hooks/*.mjs'], [join(ROOT, 'tests/scaffold-hooks.test.mjs')], { UASA_HOOKS_PROJECT: project });
rmSync(parent, { recursive: true, force: true });

const results = [
  ...expected.map((file) => [file, own.found.get(file)]),
  ...readdirSync(join(ROOT, HOOKS)).filter((name) => name.endsWith('.mjs')).map((name) => [`${HOOKS}/${name}`, hooks.found.get(`.claude/hooks/${name}`)]),
];
const low = results.filter(([, share]) => !share || share.some((value) => value < MINIMUM));
const percent = (value) => value.toFixed(1).padStart(6);
console.log(`\n\nlines  branch  funcs   file`);
for (const [file, share = [0, 0, 0]] of results) console.log(`${share.map(percent).join(' ')}   ${file}`);
const mean = (i) => results.reduce((sum, [, share]) => sum + (share?.[i] ?? 0), 0) / results.length;
console.log(`\n${percent(mean(0))} ${percent(mean(1))} ${percent(mean(2))}   mean of ${results.length} files`);
if (low.length) console.log(`\n${low.length} files are below ${MINIMUM} %: ${low.map(([file]) => file).join(', ')}`);
process.exitCode = own.ok && hooks.ok && low.length === 0 ? 0 : 1;
