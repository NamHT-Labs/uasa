#!/usr/bin/env node
// Where should the person who reviews this change look first? Reads the difference to the main branch and ranks
// the files by signs of risk: rights, stored data, money, removed checks, weaker tests, things switched off.
// Signs, no verdict: a quiet file can hold the fault, and most signs turn out to be fine.

import { lstatSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { hotspots } from './hotspots.mjs';
import { asData, gitIn } from './shared.mjs';

const LOCK = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lock|poetry\.lock|uv\.lock|Pipfile\.lock|Gemfile\.lock|composer\.lock|Cargo\.lock|go\.sum)$/;
const MADE_BY_TOOLS = /^(?!\.github\/)(.*\/)?(node_modules|vendor|dist|build|generated|__snapshots__)\/|\.min\.(js|css)$|\.(generated|g|pb)\.[a-z]+$|\.(snap|map)$|_snapshot\.json$/;
const TEST = /(^|\/)(tests?|specs?|__tests__|e2e)\/|[._-](test|spec)\.[a-z]+$|(^|\/)test_[^/]+$|(Test|Tests|Spec|IT)\.[a-z]+$/;
const DOCS = /\.(md|markdown|txt|rst|adoc)$|(^|\/)(LICENSE|NOTICE)$/i;
const INSTRUCTIONS = /(^|\/)(AGENTS|CLAUDE|GEMINI|SKILL)\.md$|(^|\/)\.(claude|cursor|codex)\//; // agents obey them, so they count as code
const WAY_BACK = /[._-]down\.sql$|(^|\/)(down|rollback|undo)\/|(^|\/)U[\d._]+__/i;
const MANIFEST = /(^|\/)(package\.json|requirements[^/]*\.txt|pyproject\.toml|Pipfile|go\.mod|Gemfile|pom\.xml|build\.gradle(\.kts)?|Cargo\.toml|composer\.json|[^/]+\.csproj)$/;
const HARMLESS_BINARY = /\.(png|jpe?g|gif|webp|avif|ico|bmp|woff2?|ttf|otf|eot|mp[34]|m4a|wav|ogg|webm|mov|pdf)$/i;
/** Written by a tool for certain; folders such as build/ or vendor/ also hold what somebody wrote. */
const SURELY_MADE = /\.min\.(js|css)$|\.(map|snap)$|_snapshot\.json$|(^|\/)(__snapshots__|node_modules)\/|\.(generated|g|pb)\.[a-z]+$/;
const WORTH_IT_ANYWHERE = /^(looks like a secret|runs something)/;
const SECRET = /^looks like a secret/;
const PACKED = /\.min\.(js|css)$|\.map$/; // packed code is full of "eval": only a secret says something there
/** Below this weight a sign in such a folder is mostly noise of other people's code. */
const HEAVY = 4;
const MAX_LINE = 1000;
const MAX_FILE = 1_000_000;

const word = (words) => new RegExp(`(^|[/._-])(${words})([/._-]|$)`, 'i');
/** By the name of the file; "SessionStore.java" is read as "session-store.java". */
const PLACES = [
  [6, INSTRUCTIONS, 'tells agents what to do, or runs on their behalf'],
  [5, word('auth|authn|authz|authentication|authorization|permissions?|polic(?:y|ies)|sessions?|login|passwords?|roles?(?!-?play)|acl|csrf|cors|jwt|oauth|security|crypto|middleware'), 'decides who may do what'],
  [4, /\.sql$|(^|\/)(migrations?|migrate|alembic)\//i, 'changes the form of stored data'],
  [4, word('payments?|billing|invoices?|prices?|pricing|refunds?|tax|taxes|checkout|wallet|ledger'), 'handles money'],
  [4, /(^|\/)(\.github\/(workflows|actions)|\.gitlab-ci|\.circleci|deploy|infra|terraform|k8s|helm|\.husky|\.?githooks)(\/|\.|$)|^hooks\/|(^|\/)(Dockerfile|docker-compose|compose|Jenkinsfile|Makefile)[^/]*$|\.tf$/, 'builds or deploys: runs with rights of its own'],
  [4, /(^|\/)\.gitattributes$/, 'decides what Git shows in a difference, and what it hides'],
  [3, MANIFEST, 'changes what is installed or run'],
];

const ADDED = [
  [9, /-----BEGIN [A-Z ]*PRIVATE KEY|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_\w{40,}|\bsk-(ant|proj)-[\w-]{20,}|\bsk_live_\w{16,}|\bxox[abp]-[\w-]{20,}/g, 'looks like a secret. If it is real, it has to be replaced, not only removed'],
  [6, /\b(drop\s+(table|column|database|schema|constraint|index)|truncate\s+table|delete\s+from|set\s+not\s+null|remove_column|drop_table|change_column|dropColumn|dropTable)\b/gi, 'deletes or converts stored data', (path) => !TEST.test(path) && !WAY_BACK.test(path)],
  [6, /\b(it|test|describe|context|suite)\.(skip|only|todo)\b|\b(xit|xdescribe|xtest|fit|fdescribe)\s*\(|@(pytest\.mark\.)?(skip|skipif|xfail)\b|@Disabled\b|@Ignore\b|\bt\.Skip(Now|f)?\(/g, 'a test is skipped, or only one of them runs', (path) => TEST.test(path)],
  [5, /eslint-disable|@ts-(ignore|nocheck|expect-error)|#\s*noqa|type:\s*ignore|#\s*nosec|@SuppressWarnings|rubocop:disable|\/\/\s*nolint|--no-verify|continue-on-error:\s*true|verify\s*=\s*False|rejectUnauthorized:\s*false|InsecureSkipVerify:\s*true/g, 'switches a check off'],
  [5, /(?<![.\w])(eval|exec|execSync|execFile|execFileSync|spawn|spawnSync)\s*\(|\b(child_process|childProcess|cp)\.(exec|execSync|spawn)\s*\(|new Function\(|\bsubprocess\.|\bos\.system\(|shell\s*[:=]\s*true|\bgetRuntime\(\)|\binnerHTML\b|dangerouslySetInnerHTML|\.html_safe\b|\bv-html\b|\bpickle\.loads?\(|\byaml\.load\(|\bMarshal\.load\b/gi, 'runs something, or shows it unescaped'],
  // A statement and a value put into it, on one line or in a template over several. A sentence such as "update user" is none.
  [5, /^(?=[^\n]{0,600}?\b(select\b[^\n;]{0,200}?\bfrom\b|insert\s+into\b|update\s+[\w."`]+\s+set\b|delete\s+from\b))(?=[^\n]{0,600}?(\$\{|#\{|["']\s*\+|["']\s*%[\s(]|\bf["'][^"'\n]{0,200}\{|Sprintf\())[^\n]*/gim, 'puts a query together from pieces', (path) => !TEST.test(path)],
  [5, /`[^`]{0,300}?\b(select\b[^`]{0,200}?\bfrom|insert\s+into|update\s+[\w."]+\s+set|delete\s+from)\b[^`]{0,300}?\$\{/gi, 'puts a query together from pieces', (path) => !TEST.test(path)],
  [4, /\bcatch ?(\([^)\n]{0,80}\))? ?\{\s{0,40}\}|\bexcept\b[^:\n]{0,80}:\s{0,40}pass\b|\brescue\b[^\n]{0,60}\n?\s{0,40}nil\b|\.catch\(\(\w{0,20}\) ?=> ?(\{\s{0,40}\}|null|undefined)\)/g, 'an error disappears here'],
  [4, /^Subproject commit [0-9a-f]{40}/gm, 'points to other code in another repository'],
  [2, /https?:\/\/(?!localhost|127\.|0\.0\.0\.0|[^/\s"']*\bexample\b|www\.w3\.org|json-schema\.org|schemas?\.)[\w.-]+/g, 'names an address outside', (path) => !TEST.test(path) && !DOCS.test(path)],
];

const REMOVED = [
  // Only where something is asked or called: a removed component named AuthCard is no removed check.
  [6, /\b(if|unless|guard|assert|before_action)\b[^\n]{0,200}?(auth(?!or)|authori[sz]|permi(t|ssion)|allowed|forbid|csrf|owner|tenant|role|clinicId|userId|user_id)|\b\w{0,40}(auth(?!or)|authori[sz]|permi(t|ssion)|validat|verif|sanitiz|escape|csrf|rate_?limit|allowed|forbid)\w{0,40}[?!]?\s?\(|@(PreAuthorize|Secured|RolesAllowed|login_required|permission_required)\b/gi, 'a check was here and is gone'],
  // Calls such as requireOwner or ensure_admin; with capitals, so that require( of a module is none.
  [6, /\b(require|ensure)([A-Z]\w{0,40}\s{0,3}\(|_(?!relative)\w{1,40})/g, 'a check was here and is gone'],
  [4, /\bfor\s+update\b|\b(transaction|mutex|lock|synchronized|unique)\b/gi, 'a protection against two at the same time was here and is gone'],
  [3, /\b(throw|raise|abort|reject|return\s+(err|error))\b/g, 'a refusal was here and is gone'],
];

const ASSERTION = /\b(expect|assert\w*|should|must|verify|require)\b\s*[.(]|\bassert\b/g;
const TEST_CASE = /\b(it|test|specify|scenario)\s*(\.each\b[^\n]{0,80})?\(|\bdef test_|@(Parameterized)?Test\b|\bfunc Test[A-Z]|^\s*(it|test|scenario)\s+['"]/gm;
const CODE = new Set('.c .cc .cpp .cs .dart .ex .go .java .js .jsx .kt .mjs .cjs .php .py .rb .rs .scala .swift .ts .tsx .vue .svelte .sql'.split(' '));

const count = (text, pattern) => text.match(pattern)?.length ?? 0;
const separated = (path) => path.replace(/([a-z\d])([A-Z])/g, '$1-$2');

/**
 * Splits a patch without context at its headers. Every line of a file begins with + or -, so a line that begins with
 * "diff --git" is a header. Only \n ends a line: a file may contain \r or other signs that a pattern takes for an end.
 */
function sectionsOf(patch) {
  const sections = [];
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) sections.push({ header: line, lines: [] });
    else sections.at(-1)?.lines.push(line);
  }
  return sections;
}

/** The added and removed blocks of a section, and whether something in it was not looked at. */
function blocksOf(lines) {
  const blocks = [];
  let block;
  for (const line of lines) {
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (hunk) blocks.push((block = { line: Number(hunk[1]), added: [], removed: [] }));
    else if (block && line.startsWith('+')) block.added.push(line.slice(1));
    else if (block && line.startsWith('-')) block.removed.push(line.slice(1));
  }
  return blocks;
}

/** Signs in one file: what it is by its name, and what its lines add or take away. */
function signs({ path, status, binary, blocks, moved, special }) {
  const found = new Map();
  const note = (weight, why, line) => {
    const sign = found.get(why) ?? { weight, why, lines: [] };
    if (line && !sign.lines.includes(line)) sign.lines.push(line);
    found.set(why, sign);
  };
  const isTest = TEST.test(path);
  const isDocs = DOCS.test(path) && !INSTRUCTIONS.test(path);
  if (!isTest && !isDocs) for (const [weight, pattern, why] of PLACES) if (pattern.test(separated(path))) note(weight, why);

  if (special) note(5, special);
  if (status === 'T') note(3, 'was a file and is a link now, or the other way round');
  if (binary && !HARMLESS_BINARY.test(path)) note(5, 'counts as binary: its content was NOT examined');
  const long = blocks.filter(({ added }) => added.some((line) => line.length > MAX_LINE)).map(({ line }) => line);
  if (long.length > 0 && !isDocs) note(4, `has lines of more than ${MAX_LINE} signs: only their beginning was examined`, long[0]);

  const short = (lines) => lines.map((line) => line.slice(0, MAX_LINE));
  const kept = new Set(blocks.flatMap(({ added }) => added.map((line) => line.trim())));
  for (const { line, added: whole, removed: wholeRemoved } of blocks) {
    const [added, removed] = [short(whole), short(wholeRemoved)];
    const text = added.join('\n');
    for (const [weight, pattern, why, applies = () => true] of ADDED) {
      if (!applies(path) || (isDocs && weight < 9)) continue;
      for (const match of text.matchAll(pattern)) note(weight, why, line + count(text.slice(0, match.index), /\n/g));
    }
    if (isTest || !CODE.has(extname(path).toLowerCase())) continue;
    const gone = removed.filter((old) => !kept.has(old.trim()) && !/^\s*(\/\/|#|\*|--|import\b|from\b|<)/.test(old)).join('\n'); // moved lines are not gone
    for (const [weight, pattern, why] of REMOVED) if (count(gone, pattern) > count(text, pattern)) note(weight, why, Math.max(1, line));
  }

  if (isTest && !moved) {
    const [added, removed] = ['added', 'removed'].map((side) => blocks.flatMap((block) => short(block[side])).join('\n'));
    const fewer = (pattern) => count(removed, pattern) - count(added, pattern);
    if (status === 'D') note(7, 'a whole file of tests is gone');
    else if (fewer(TEST_CASE) > 0) note(7, `${fewer(TEST_CASE)} tests fewer than before`);
    else if (fewer(ASSERTION) > 0) note(6, `${fewer(ASSERTION)} assertions fewer than before`);
  }
  return [...found.values()].sort((a, b) => b.weight - a.weight);
}

export function changeRisk(folder, { base } = {}) {
  const git = (...args) => {
    const { status, stdout, stderr } = gitIn(folder, ['-c', 'core.quotePath=false', ...args]);
    return { ok: status === 0, out: stdout ?? '', error: stderr ?? '' };
  };
  /** For answers that must be complete: half a difference would look like a harmless one. */
  const need = (...args) => {
    const { ok, out, error } = git(...args);
    if (!ok) throw new Error(`Git could not show the difference${error ? `: ${asData(error)}` : ', it may be too large'}`);
    return out;
  };
  gitIn(folder, ['rev-parse', '--git-dir'], { must: true });
  const top = git('rev-parse', '--show-toplevel');
  if (!top.ok) throw new Error('This is no Git repository, so there is nothing to compare with');
  const root = top.out.trim();
  if (base?.startsWith('-')) throw new Error('The base has to be the name of a branch, a tag or a commit');
  const exists = (name) => git('rev-parse', '--verify', '--quiet', `${name}^{commit}`).ok;
  if (base && !exists(base)) throw new Error(`There is no branch, tag or commit ${asData(base)}`);
  const main = base ?? ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master'].find(exists);
  if (!main || !exists('HEAD')) throw new Error('There is no main branch to compare with. Name one with --base');
  const common = git('merge-base', main, 'HEAD');
  // Comparing with the tip of the main branch would blame this branch for what others did there.
  if (!common.ok) throw new Error(`Not enough history to see where this branch began. Fetch more of it: git fetch --unshallow`);
  const start = common.out.trim();

  const options = ['-c', 'diff.noprefix=false', '-c', 'diff.mnemonicPrefix=false', 'diff', '--no-ext-diff', '--no-textconv', '--no-color', '--no-renames', '--no-relative', '--ignore-submodules=dirty', '--submodule=short', start];
  const list = need(...options, '--name-status', '-z', '--').split('\0').filter(Boolean);
  const names = list.flatMap((status, i) => (i % 2 === 0 ? [{ status: status[0], path: list[i + 1] }] : []));
  const one = (path, ...more) => sectionsOf(need(...options, '-U0', ...more, '--', `:(top,literal)${path}`));
  // One call for all files is quick. A section belongs to a file when its header names it; a file that became a link
  // has two. Only a name that Git writes in quotes is asked for by itself.
  const byHeader = new Map();
  for (const section of sectionsOf(need(...options, '-U0', '--'))) {
    byHeader.set(section.header, [...(byHeader.get(section.header) ?? []), section]);
  }
  const files = names.map(({ path, status }) => {
    let own = byHeader.get(`diff --git a/${path} b/${path}`) ?? one(path);
    let binary = own.some(({ lines }) => lines.some((line) => /^(Binary files |GIT binary patch)/.test(line)));
    if (binary && !HARMLESS_BINARY.test(path)) {
      // Attributes of the repository can call any file binary, and hide its content. The content decides.
      own = one(path, '--text');
      binary = own.some(({ lines }) => lines.some((line) => line.includes('\0')));
    }
    return { path, status, binary, blocks: binary ? [] : own.flatMap(({ lines }) => blocksOf(lines)) };
  });
  for (const path of need('ls-files', '-z', '--others', '--exclude-standard', '--full-name', '--', root).split('\0').filter(Boolean)) {
    const stat = lstatSync(join(root, path.replace(/\/$/, '')), { throwIfNoEntry: false });
    // A link is not followed and a repository inside is not entered: both are named, so that somebody looks.
    const special = stat?.isSymbolicLink()
      ? 'is a link: what it points to was NOT examined'
      : stat?.isDirectory()
        ? 'is a repository of its own: its content was NOT examined'
        : null;
    if (special) files.push({ path, status: 'A', special, binary: false, blocks: [] });
    if (!stat?.isFile()) continue;
    const text = stat.size > MAX_FILE ? '\0' : readFileSync(join(root, path), 'utf8');
    const binary = text.includes('\0'); // or too large to look at
    files.push({ path, status: 'A', binary, blocks: binary ? [] : [{ line: 1, removed: [], added: text.split('\n') }] });
  }

  // A test file that was only moved is not gone: the same lines arrive in a test file of the same kind. Each arrival
  // excuses one deletion.
  const contentOf = (file, side) => {
    const lines = file.blocks.flatMap((block) => block[side]).join('\n').replace(/\n+$/, '');
    return lines && `${extname(file.path)}\n${lines}`;
  };
  const arrived = new Map();
  for (const file of files.filter(({ status, path }) => status === 'A' && TEST.test(path))) {
    const content = contentOf(file, 'added');
    arrived.set(content, (arrived.get(content) ?? 0) + 1);
  }
  for (const file of files.filter(({ status, path }) => status === 'D' && TEST.test(path))) {
    const content = contentOf(file, 'removed');
    file.moved = arrived.get(content) > 0;
    if (file.moved) arrived.set(content, arrived.get(content) - 1);
  }

  const often = new Set();
  try {
    for (const { file, changes } of hotspots(root).files) if (changes >= 5) often.add(file);
  } catch { /* no history is no reason to fail */ }

  const size = ({ blocks }) => blocks.reduce((sum, { added, removed }) => [sum[0] + added.length, sum[1] + removed.length], [0, 0]);
  const isMade = ({ path, signs: found }) => LOCK.test(path) || ((SURELY_MADE.test(path) || MADE_BY_TOOLS.test(path)) && found.length === 0);
  const described = files.map((file) => {
    const [added, removed] = size(file);
    const found = LOCK.test(file.path)
      ? []
      : signs(file).filter(({ why, weight }) => {
          // A secret or a command counts wherever it stands, also in what a tool is said to have written.
          if (PACKED.test(file.path)) return SECRET.test(why);
          if (SURELY_MADE.test(file.path)) return WORTH_IT_ANYWHERE.test(why);
          return !MADE_BY_TOOLS.test(file.path) || weight >= HEAVY || WORTH_IT_ANYWHERE.test(why);
        });
    if (often.has(file.path)) found.push({ weight: 2, why: 'changes often and is complicated', lines: [] });
    const score = found.reduce((sum, { weight }) => sum + weight, 0) + Math.log2(1 + added + removed) / 2;
    return { path: file.path, status: file.status, added, removed, score: Math.round(score * 10) / 10, signs: found.map(({ why, lines }) => ({ why, lines: lines.slice(0, 5) })) };
  });
  const generated = described.filter(isMade);
  const read = described.filter((file) => !isMade(file)).sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));

  const remarks = [];
  const isCode = ({ path }) => CODE.has(extname(path).toLowerCase()) && !TEST.test(path);
  const lines = read.reduce((sum, { added, removed }) => sum + added + removed, 0);
  if (read.some(isCode) && !read.some(({ path, added }) => TEST.test(path) && added > 0)) remarks.push('Code changed, but no test was added or changed');
  if (generated.some(({ path }) => LOCK.test(path)) && !read.some(({ path }) => MANIFEST.test(path))) remarks.push('A lock file changed, but no list of dependencies did: why?');
  if (lines > 400) remarks.push(`${lines} lines to read. Few people read more than about 400 with care: can it be cut?`);
  return { base: main, start, files: read, generated, remarks };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { base: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) return console.log('Usage: node change-risk.mjs [folder] [--base main] [--json]\n\nRanks what changed since the main branch, also what is not committed yet, by signs of risk.');
  let result;
  try {
    result = changeRisk(resolve(positionals[0] ?? '.'), { base: values.base });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  if (values.json) return console.log(JSON.stringify(result, null, 2));
  const { base, start, files, generated, remarks } = result;
  if (files.length + generated.length === 0) return console.log(`Nothing changed compared with ${asData(base)}.`);
  const where = (lines) => (lines.length > 0 ? `line ${lines.join(', ')}: ` : '');
  const show = ({ path, status, added, removed }) => `${asData(path)} (${status === 'A' ? 'new, ' : status === 'D' ? 'deleted, ' : ''}+${added} -${removed})`;
  console.log(`Compared with ${asData(base)} at ${start.slice(0, 8)}: ${files.length} files to read\n`);
  remarks.forEach((remark) => console.log(`! ${remark}`));
  if (remarks.length > 0) console.log('');
  const [first, others] = [files.filter((file) => file.signs.length > 0), files.filter((file) => file.signs.length === 0)];
  if (first.length > 0) console.log('Read first');
  first.slice(0, 12).forEach((file, i) => {
    console.log(`${String(i + 1).padStart(3)}. ${show(file)}`);
    file.signs.forEach(({ why, lines }) => console.log(`       ${where(lines)}${why}`));
  });
  if (first.length > 12) console.log(`     and ${first.length - 12} more with signs, see --json`);
  if (others.length > 0) console.log(`${first.length > 0 ? '\n' : ''}Without a sign\n     ${others.slice(0, 20).map(show).join('\n     ')}${others.length > 20 ? `\n     and ${others.length - 20} more` : ''}`);
  if (generated.length > 0) console.log(`\nWritten by tools: run the tool again instead of reading them\n     ${generated.slice(0, 10).map(show).join('\n     ')}`);
  console.log('\nThese are signs, no verdict. A quiet file can hold the fault.');
}

if (process.argv[1]?.endsWith('change-risk.mjs')) main();
