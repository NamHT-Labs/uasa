#!/usr/bin/env node
// Where does change hurt? Files that change often AND are complicated, and files that always change together.
// Reads only Git and the files themselves. A hint where to look, no verdict.

import { lstatSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { asData, gitIn } from './shared.mjs';

const CODE = new Set('.c .cc .cpp .cs .dart .ex .go .java .js .jsx .kt .mjs .cjs .php .py .rb .rs .scala .swift .ts .tsx .vue .svelte .sql'.split(' '));
const IGNORED = /(^|\/)(node_modules|vendor|dist|build|target|coverage|generated|migrations?|__snapshots__)\/|\.min\.js$|\.(generated|g|pb)\.[a-z]+$|\.d\.ts$/;
const TEST = /(^|\/)(tests?|specs?|__tests__|e2e)\/|[._-](test|spec)\.[a-z]+$|(^|\/)test_[^/]+$|(Test|Tests|Spec|IT)\.[a-z]+$/;
const BRANCH = /\b(if|else if|elif|elsif|for|foreach|while|case|when|catch|except|rescue|guard|switch|match)\b|&&|\|\||\?\?|\?(?=[^.:?])/g;

/** Branches, weighted by how deeply they are nested. Works for any language, precise in none. */
export function complexity(text) {
  text = text.split('\n').filter((line) => line.length < 2000).join('\n'); // longer lines are data or machine output
  const indents = text.split('\n').map((line) => line.match(/^[\t ]*/)[0].replace(/\t/g, '    ').length).filter((n) => n > 0);
  const unit = Math.max(2, Math.min(8, indents.length ? indents.reduce((a, b) => Math.min(a, b)) : 4));
  return text.split('\n').reduce((sum, line) => {
    const code = line.replace(/(\/\/|#(?!\[)).*$/, '').replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '');
    const depth = Math.min(8, line.match(/^[\t ]*/)[0].replace(/\t/g, '    ').length / unit);
    return sum + (code.match(BRANCH)?.length ?? 0) * (1 + depth * 0.35);
  }, 0);
}

export function hotspots(folder, { since = '12 months ago', limit = 12 } = {}) {
  // Without quotePath=false, Git writes names such as "đơn-hàng.ts" in codes, and they would be lost.
  const git = (...args) => gitIn(folder, ['-c', 'core.quotePath=false', ...args]);
  gitIn(folder, ['rev-parse', '--git-dir'], { must: true });
  const top = git('rev-parse', '--show-toplevel');
  if (top.status !== 0) throw new Error('This is no Git repository, so there is no history to read');
  const root = top.stdout.trim();
  const log = git('log', '--no-merges', `--since=${since}`, '--name-only', '--format=%x00', '--relative', '--', '.');
  const commits = log.stdout.split('\0').map((block) => [...new Set(block.split('\n').map((line) => line.trim()).filter(Boolean))]).filter((files) => files.length > 0);
  const wanted = (file) => CODE.has(extname(file).toLowerCase()) && !IGNORED.test(file) && lstatSync(join(folder, file), { throwIfNoEntry: false })?.isFile(); // a link is not read

  const changes = new Map();
  const together = new Map();
  for (const files of commits) {
    const list = files.filter(wanted);
    list.forEach((file) => changes.set(file, (changes.get(file) ?? 0) + 1));
    if (list.length > 15) continue; // a mass change says nothing about two files
    list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
      const key = [a, b].sort().join('\0');
      together.set(key, (together.get(key) ?? 0) + 1);
    }));
  }

  const tests = [...changes.keys(), ...git('ls-files').stdout.split('\n')].filter((file) => TEST.test(file)).map((file) => basename(file).toLowerCase());
  // "page" or "index" says nothing; the folder does.
  const stem = (file) => {
    const name = basename(file).replace(/\.[^.]+$/, '').toLowerCase();
    const folders = dirname(file).split('/').filter((part) => !/^[[(]/.test(part));
    return /^(index|page|layout|route|main|app|mod|init|__init__|utils?|types?|constants?|helpers?)$/.test(name) ? (folders.at(-1) ?? name).toLowerCase() : name;
  };
  const files = [...changes].filter(([file]) => !TEST.test(file)).map(([file, count]) => {
    const path = join(folder, file);
    if (lstatSync(path).size > 2_000_000) return null;
    const text = readFileSync(path, 'utf8');
    const weight = complexity(text);
    return { file, changes: count, lines: text.split('\n').length, complexity: Math.round(weight), score: count * Math.sqrt(weight + 1), tested: tests.some((test) => test.includes(stem(file))) };
  }).filter(Boolean);
  const highest = Math.max(...files.map((f) => f.score), 1);
  const ranked = files.sort((a, b) => b.score - a.score).slice(0, limit).map((f) => ({ ...f, score: Math.round((f.score / highest) * 100) }));

  const pairs = [...together].map(([key, count]) => {
    const [a, b] = key.split('\0');
    return { a, b, together: count, share: count / Math.min(changes.get(a), changes.get(b)) };
  }).filter((p) => p.together >= 4 && p.share >= 0.6 && dirname(p.a) !== dirname(p.b) && !TEST.test(p.a) && !TEST.test(p.b))
    .sort((x, y) => y.together * y.share - x.together * x.share).slice(0, 8);
  return { root, since, commits: commits.length, files: ranked, pairs };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { since: { type: 'string' }, limit: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) return console.log('Usage: node hotspots.mjs [folder] [--since "12 months ago"] [--limit 12] [--json]');
  try {
    const result = hotspots(resolve(positionals[0] ?? '.'), { ...(values.since && { since: values.since }), ...(values.limit && { limit: Number(values.limit) }) });
    if (values.json) return console.log(JSON.stringify(result, null, 2));
    console.log(`${result.commits} commits since ${result.since}\n\n| Heat | File | Changes | Lines | Complexity | A test by name |\n|---:|---|---:|---:|---:|---|`);
    result.files.forEach((f) => console.log(`| ${f.score} | ${asData(f.file)} | ${f.changes} | ${f.lines} | ${f.complexity} | ${f.tested ? 'yes' : '**no**'} |`));
    if (result.pairs.length) console.log(`\nIn different folders, but changed together:\n${result.pairs.map((p) => `- ${asData(p.a)} + ${asData(p.b)}: ${p.together} times, ${Math.round(p.share * 100)} %`).join('\n')}`);
    if (result.commits < 30) console.log('\nThe history is short. Treat this as a guess.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
if (process.argv[1]?.endsWith('hotspots.mjs')) main();
