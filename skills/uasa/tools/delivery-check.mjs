#!/usr/bin/env node
// What can be counted about the way to production: CI workflows, container files, Kubernetes manifests, Terraform and
// secrets in the repository. It reads lines, not meaning: "fix" is what official guides say never to do, "look" is
// for a person to decide.

import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, posix, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { asData, gitIn } from './shared.mjs';

const IGNORED = /(^|\/)(node_modules|vendor|dist|build|target|coverage|\.git|\.venv|\.next|\.terraform)\//;
const WORKFLOW = /(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/;
const ACTION = /(^|\/)\.github\/actions\/.+\/action\.ya?ml$/;
const KIND = /^kind:\s*(Deployment|StatefulSet|DaemonSet|Job|CronJob|Pod)\s*(#.*)?$/m;
const CONTAINER = /(^|\/)((Dockerfile|Containerfile)(\.[\w-]+)?|[\w-]+\.Dockerfile)$/i;
const ENV_FILE = /^\.env(\.(?!example$|sample$|template$|dist$)[\w-]+)?$/;
const MAX_BYTES = 1_000_000;
const MAX_LINE = 2000;

/** Does an expression bring in text that somebody outside controls? Names that the repository owns are fine. */
function isForeign(line) {
  // An expression ends at "}}", not at a brace inside one of its strings.
  return [...line.matchAll(/\$\{\{((?:'[^']*'|(?!\}\})[^'])*)\}\}/g)].some(([, expression]) => {
    if (/github\.head_ref\b|toJSON\(\s*github\.event\b/i.test(expression)) return true;
    return (expression.match(/github\.event\.[\w.[\]*]+/g) ?? []).some(
      (path) =>
        /\.(title|body|message|name|ref|label|email|page_name|default_branch)$/.test(path) &&
        !/^github\.event\.(repository\.|pull_request\.base\.)/.test(path),
    );
  });
}
/** An image without a tag, or with the tag that moves. */
const moves = (image) => !image.includes('@sha256:') && !/:(?!latest$)[\w][\w.-]*$/.test(image);

/** `NAME=value` pairs, or the old form `NAME value`: is a secret given a value here? */
function writesSecret(text) {
  const pairs = text.includes('=') ? [...text.matchAll(/(?:^|\s)([A-Za-z_]\w*)=("[^"]*"|'[^']*'|\S*)/g)].map(([, name, value]) => [name, value]) : [text.split(/\s+/, 2)];
  return pairs.some(([name, value = '']) => {
    const bare = value.replace(/^["']|["']$/g, '');
    // A number or a yes is a setting about secrets, such as how long a token lasts.
    return /PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY|PRIVATE_KEY/i.test(name) && !/_(FILE|PATH|URL|DIR)$/i.test(name) && bare.length >= 4 && !bare.startsWith('$') && !/^(\d+|true|false)$/i.test(bare);
  });
}

const linesOf =(text) => text.split('\n').map((line) => line.slice(0, MAX_LINE).replace(/\r$/, ''));
const indent = (line) => line.length - line.trimStart().length;

/** A workflow, or an action of the repository (which has no permissions and no jobs of its own). */
function workflow(text, note, isAction = false) {
  const lines = linesOf(text);
  let script = -1; // indentation of the "run:" that the current line belongs to
  let jobsAt = null; // indentation of the names of the jobs
  let inJobs = false;
  let job = null;
  const jobs = [];
  lines.forEach((line, i) => {
    const code = line.trim();
    if (script >= 0 && code && indent(line) <= script) script = -1;
    if (!code || code.startsWith('#')) return;
    const run = line.match(/^(\s*(?:-\s+)?)(run|script):\s*(.*)$/);
    if (run) script = run[1].length;
    if ((run || script >= 0) && isForeign(line)) note('fix', i + 1, 'text from outside becomes part of a script; pass it through "env" and quote it');
    if (/permissions:\s*write-all\b/.test(line)) note('fix', i + 1, '"write-all" gives the job every right');
    if (/^\s*(-\s*)?pull_request_target\b|^on:.*\bpull_request_target\b/.test(line)) note('look', i + 1, '"pull_request_target" has secrets: it must never check out or run the code of the pull request');
    const uses = line.match(/^\s*(?:-\s+)?uses:\s*['"]?([^'"\s#]+)/)?.[1];
    if (uses && !uses.startsWith('./') && !uses.startsWith('docker://')) {
      const [name, ref = ''] = uses.split('@');
      if (!/^(actions|github)\//.test(name) && !/^[0-9a-f]{40}$/.test(ref)) note('fix', i + 1, 'an action of somebody else is named by a tag or branch, which can be moved; use the full commit');
    }
    if (indent(line) === 0) {
      inJobs = /^jobs:\s*(#.*)?$/.test(line);
      job = null;
    } else if (inJobs) {
      jobsAt ??= indent(line);
      if (indent(line) === jobsAt && /^[\w-]+:\s*(#.*)?$/.test(code)) jobs.push((job = { line: i + 1, keysAt: null, keys: new Set() }));
      else if (job) {
        job.keysAt ??= indent(line);
        if (indent(line) === job.keysAt) job.keys.add(code.split(':')[0]);
      }
    }
  });
  if (isAction) return;
  for (const { line, keys } of jobs) if (!keys.has('timeout-minutes') && !keys.has('uses')) note('look', line, 'a job without "timeout-minutes" can run for hours');
  if (!lines.some((line) => /^permissions:/.test(line)) && (jobs.length === 0 || jobs.some(({ keys }) => !keys.has('permissions')))) {
    note('fix', 1, 'no "permissions": the token of the job has whatever the repository allows by default');
  }
}

function container(text, note) {
  const instructions = [];
  let until = null; // the word that ends the text of a "<<WORD"
  const lines = linesOf(text);
  const lastAt = new Map(lines.map((line, i) => [line.trim(), i]));
  lines.forEach((line, i) => {
    const last = instructions.at(-1);
    const code = line.trim();
    if (until) {
      if (code === until) until = null;
      return;
    }
    if (code.startsWith('#')) return;
    if (last?.open) Object.assign(last, { text: `${last.text} ${code.replace(/\\$/, '')}`, open: code.endsWith('\\') });
    else if (code) instructions.push({ line: i + 1, text: code.replace(/\\$/, ''), open: code.endsWith('\\') });
    if (!code || !/^(RUN|COPY|ADD)\b/i.test(instructions.at(-1)?.text ?? '')) return;
    // A heredoc, not a text in quotes, a "<<<" or a shift; and only if its end is really there.
    const plain = code.replace(/(?<!<<-?)(["'])(?:(?!\1).)*\1/g, '');
    const word = plain.match(/(?<![<\w$(])<<-?(["']?)([A-Za-z_]\w*)\1(?=\s|$)/)?.[2];
    if (word && lastAt.get(word) > i) until = word;
  });
  const stages = new Map(); // name of a stage → its user
  let stage = null;
  let from = null;
  let user = null;
  for (const { line, text: instruction } of instructions) {
    const [word, ...rest] = instruction.split(/\s+/);
    const name = word.toUpperCase();
    const value = rest.join(' ');
    if (name === 'FROM') {
      const parts = rest.filter((part) => !part.startsWith('--'));
      const image = parts[0] ?? '';
      if (image !== 'scratch' && !image.includes('$') && !stages.has(image.toLowerCase()) && moves(image)) note('fix', line, 'the base image has no fixed version; name a tag, better a digest');
      stage = parts[1]?.toUpperCase() === 'AS' && parts[2] ? parts[2].toLowerCase() : null;
      from = { line, image };
      user = stages.get(image.toLowerCase()) ?? null; // a stage built on another one keeps its user
      if (stage) stages.set(stage, user);
    }
    if (name === 'USER') {
      user = value.split(':')[0];
      if (stage) stages.set(stage, user);
    }
    if ((name === 'ENV' || name === 'ARG') && writesSecret(value)) note('fix', line, 'a secret is written into the image, where it stays in its layers');
    if (name === 'ADD' && /\bhttps?:\/\//.test(value) && !value.includes('--checksum')) note('fix', line, '"ADD" from an address without "--checksum"');
    if ((name === 'CMD' || name === 'ENTRYPOINT') && !value.startsWith('[')) note('look', line, 'in this form a shell receives the stop signal instead of the program; write ["program", "argument"]');
  }
  if (from && !/nonroot/i.test(from.image) && (user === null || user === 'root' || user === '0')) note('fix', from.line, 'the container runs as root; add "USER" with another user');
}

function manifest(text, note) {
  let start = 0;
  const lines = linesOf(text);
  const documents = [];
  lines.forEach((line, i) => {
    if (/^---\s*$/.test(line)) { documents.push([start, i]); start = i + 1; }
  });
  documents.push([start, lines.length]);
  for (const [first, end] of documents) {
    const part = lines.slice(first, end).filter((line) => !line.trim().startsWith('#'));
    const kind = part.join('\n').match(KIND)?.[1];
    if (!kind) continue;
    const has = (pattern) => part.some((line) => pattern.test(line));
    // A patch that only changes the number of copies has no containers of its own.
    if (has(/^\s*containers:/)) {
      const serves = ['Deployment', 'StatefulSet', 'DaemonSet'].includes(kind);
      if (serves && !has(/\breadinessProbe:/)) note('fix', first + 1, 'no "readinessProbe": requests arrive before the program is ready');
      if (!has(/\b(cpu|memory):/)) note('look', first + 1, 'no "resources": one container can take the memory of its neighbours');
    }
    lines.slice(first, end).forEach((line, i) => {
      const image = line.match(/^\s*(?:-\s+)?image:\s*['"]?([^'"\s#]+)/)?.[1];
      if (image && !image.includes('{{') && !image.includes('$') && moves(image)) note('fix', first + i + 1, 'the image has no fixed version, so two starts can run two programs');
      if (/\bprivileged:\s*true\b/.test(line)) note('fix', first + i + 1, '"privileged" gives the container the machine');
    });
  }
}

function filesOf(folder) {
  const git = gitIn(folder, ['ls-files', '-z', '-co', '--exclude-standard'], { must: true });
  if (git.status === 0) return { files: git.stdout.split('\0').filter(Boolean), isGit: true };
  const walk = (dir) =>
    readdirSync(join(folder, dir), { withFileTypes: true }).flatMap((entry) => {
      const path = posix.join(dir, entry.name);
      if (IGNORED.test(`${path}/`)) return [];
      return entry.isDirectory() ? walk(path) : [path];
    });
  return { files: walk('.'), isGit: false };
}

/** The text of a file of the project; nothing for a link, a device or something huge. */
function readSmall(folder, file) {
  const stat = lstatSync(join(folder, file), { throwIfNoEntry: false });
  return stat?.isFile() && stat.size <= MAX_BYTES ? readFileSync(join(folder, file), 'utf8') : null;
}

export function checkDelivery(folder) {
  const { files, isGit } = filesOf(folder);
  const findings = [];
  const seen = [];
  const all = new Set(files);
  const terraform = new Set();
  for (const file of files) {
    // Where Git lists the files, its word counts: a container file in build/ may well be tracked.
    if (/(^|\/)node_modules\//.test(file)) continue;
    const note = (level, line, why) => findings.push({ level, file, line, why });
    // Git lists what is tracked and what would be added: both end up in the repository.
    if (isGit && ENV_FILE.test(basename(file))) note('fix', 0, 'a file of settings and secrets is not ignored by Git');
    if (/\.tfstate(\.backup)?$/.test(file)) note('fix', 0, 'the state of Terraform holds secrets in plain text and does not belong in Git');
    if (file.endsWith('.tf')) terraform.add(dirname(file));
    const kind = WORKFLOW.test(file) || ACTION.test(file) ? workflow : CONTAINER.test(file) ? container : /\.ya?ml$/.test(file) ? manifest : null;
    if (!kind) continue;
    const text = readSmall(folder, file);
    if (text === null) continue;
    if (kind === manifest && !KIND.test(text)) continue;
    seen.push(file);
    kind(text, note, ACTION.test(file));
    if (kind === container && !all.has('.dockerignore') && !all.has(posix.join(dirname(file), '.dockerignore'))) {
      note('look', 0, 'no ".dockerignore": everything in the folder is sent to the build');
    }
  }
  for (const dir of terraform) {
    const main = [...all].filter((file) => file.endsWith('.tf') && dirname(file) === dir);
    if (/(^|\/)modules\//.test(dir)) continue; // a module takes the lock of whoever uses it
    const needs = main.some((file) => /required_providers/.test(readSmall(folder, file) ?? ''));
    if (needs && !all.has(posix.join(dir, '.terraform.lock.hcl'))) findings.push({ level: 'look', file: main[0], line: 0, why: 'no ".terraform.lock.hcl" next to it: each run may take other versions of the providers' });
  }
  findings.sort((a, b) => a.level.localeCompare(b.level) || a.file.localeCompare(b.file) || a.line - b.line);
  return { files: seen, findings };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) return console.log('Usage: node delivery-check.mjs [project folder] [--json]');
  let result;
  try {
    result = checkDelivery(resolve(positionals[0] ?? '.'));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
    return;
  }
  if (result.findings.some(({ level }) => level === 'fix')) process.exitCode = 1;
  if (values.json) return console.log(JSON.stringify(result, null, 2));
  console.log(`Read ${result.files.length} workflow, container and manifest files\n`);
  for (const { level, file, line, why } of result.findings) console.log(`${level.padEnd(5)} ${asData(file)}${line ? ` line ${line}` : ''}: ${why}`);
  if (result.findings.length === 0) console.log('Nothing found of what this tool can see. That is not the same as safe.');
}

if (process.argv[1]?.endsWith('delivery-check.mjs')) main();
