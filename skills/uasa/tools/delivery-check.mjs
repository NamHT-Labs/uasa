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
const CONTAINER = /(^|\/)((Dockerfile|Containerfile)(\.[\w-]+)?|[\w-]+\.Dockerfile)$/i;
const ENV_FILE = /^\.env(\.(?!example$|sample$|template$|dist$)[\w-]+)?$/;
const MAX_BYTES = 1_000_000;
const MAX_LINE = 2000;

/** Text that somebody else controls, when it is put into a script. */
const FOREIGN = /\$\{\{\s*github\.(head_ref\b|event\.[\w.[\]*]{0,80}\b(title|body|message|name|ref|label|email|page_name)\b)/;
/** An image without a tag, or with the tag that moves. */
const moves = (image) => !image.includes('@sha256:') && !/:(?!latest$)[\w][\w.-]*$/.test(image);

/** `NAME=value` pairs, or the old form `NAME value`: is a secret given a value here? */
function writesSecret(text) {
  const pairs = text.includes('=') ? [...text.matchAll(/(?:^|\s)([A-Za-z_]\w*)=("[^"]*"|'[^']*'|\S*)/g)].map(([, name, value]) => [name, value]) : [text.split(/\s+/, 2)];
  return pairs.some(([name, value = '']) => {
    const bare = value.replace(/^["']|["']$/g, '');
    return /PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY|PRIVATE_KEY/i.test(name) && !/_(FILE|PATH|URL|DIR)$/i.test(name) && bare.length >= 4 && !bare.startsWith('$');
  });
}

const linesOf =(text) => text.split('\n').map((line) => line.slice(0, MAX_LINE).replace(/\r$/, ''));
const indent = (line) => line.length - line.trimStart().length;

function workflow(text, note) {
  const lines = linesOf(text);
  if (!lines.some((line) => /^\s*permissions:/.test(line))) note('fix', 1, 'no "permissions": the token of the job has whatever the repository allows by default');
  let script = -1; // indentation of the "run:" that the current line belongs to
  let jobs = false;
  let job = null;
  const endJob = () => {
    if (job && !job.bounded) note('look', job.line, 'a job without "timeout-minutes" can run for hours');
    job = null;
  };
  lines.forEach((line, i) => {
    const code = line.trim();
    if (script >= 0 && code && indent(line) <= script) script = -1;
    if (code.startsWith('#')) return;
    const run = line.match(/^(\s*(?:-\s+)?)(run|script):\s*(.*)$/);
    if (run) script = run[1].length;
    if ((run || script >= 0) && FOREIGN.test(line)) note('fix', i + 1, 'text from outside becomes part of a script; pass it through "env" and quote it');
    if (/permissions:\s*write-all\b/.test(line)) note('fix', i + 1, '"write-all" gives the job every right');
    if (/^\s*pull_request_target\b|^on:.*\bpull_request_target\b/.test(line)) note('look', i + 1, '"pull_request_target" has secrets: it must never check out or run the code of the pull request');
    const uses = line.match(/^\s*(?:-\s+)?uses:\s*['"]?([^'"\s#]+)/)?.[1];
    if (uses && !uses.startsWith('./') && !uses.startsWith('docker://')) {
      const [name, ref = ''] = uses.split('@');
      if (!/^(actions|github)\//.test(name) && !/^[0-9a-f]{40}$/.test(ref)) note('fix', i + 1, 'an action of somebody else is named by a tag or branch, which can be moved; use the full commit');
    }
    if (/^jobs:\s*$/.test(line)) jobs = true;
    else if (/^\S/.test(line)) { endJob(); jobs = false; }
    else if (jobs && /^ {2}[\w-]+:\s*$/.test(line)) { endJob(); job = { line: i + 1, bounded: false }; }
    else if (job && /^ {4}(timeout-minutes|uses):/.test(line)) job.bounded = true;
  });
  endJob();
}

function container(text, note) {
  const instructions = [];
  linesOf(text).forEach((line, i) => {
    const last = instructions.at(-1);
    const code = line.trim();
    if (code.startsWith('#')) return;
    if (last?.open) Object.assign(last, { text: `${last.text} ${code.replace(/\\$/, '')}`, open: code.endsWith('\\') });
    else if (code) instructions.push({ line: i + 1, text: code.replace(/\\$/, ''), open: code.endsWith('\\') });
  });
  const stages = new Set();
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
      if (parts[1]?.toUpperCase() === 'AS' && parts[2]) stages.add(parts[2].toLowerCase());
      from = { line, image };
      user = null;
    }
    if (name === 'USER') user = value.split(':')[0];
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
    if (!part.some((line) => /^kind:\s*(Deployment|StatefulSet|DaemonSet)\s*$/.test(line))) continue;
    const has = (pattern) => part.some((line) => pattern.test(line));
    if (!has(/^\s*readinessProbe:/)) note('fix', first + 1, 'no "readinessProbe": requests arrive before the program is ready');
    if (!has(/^\s*resources:\s*$/)) note('look', first + 1, 'no "resources": one container can take the memory of its neighbours');
    lines.slice(first, end).forEach((line, i) => {
      const image = line.match(/^\s*(?:-\s+)?image:\s*['"]?([^'"\s#]+)/)?.[1];
      if (image && !image.includes('{{') && !image.includes('$') && moves(image)) note('fix', first + i + 1, 'the image has no fixed version, so two starts can run two programs');
      if (/^\s*privileged:\s*true\b/.test(line)) note('fix', first + i + 1, '"privileged" gives the container the machine');
    });
  }
}

function filesOf(folder) {
  const git = gitIn(folder, ['ls-files', '-z', '-co', '--exclude-standard']);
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
    if (IGNORED.test(file)) continue;
    const note = (level, line, why) => findings.push({ level, file, line, why });
    // Git lists what is tracked and what would be added: both end up in the repository.
    if (isGit && ENV_FILE.test(basename(file))) note('fix', 0, 'a file of settings and secrets is not ignored by Git');
    if (/\.tfstate(\.backup)?$/.test(file)) note('fix', 0, 'the state of Terraform holds secrets in plain text and does not belong in Git');
    if (file.endsWith('.tf')) terraform.add(dirname(file));
    const kind = WORKFLOW.test(file) ? workflow : CONTAINER.test(file) ? container : /\.ya?ml$/.test(file) ? manifest : null;
    if (!kind) continue;
    const text = readSmall(folder, file);
    if (text === null) continue;
    if (kind === manifest && !/^kind:\s*(Deployment|StatefulSet|DaemonSet)\s*$/m.test(text)) continue;
    seen.push(file);
    kind(text, note);
    if (kind === container && !all.has('.dockerignore') && !all.has(posix.join(dirname(file), '.dockerignore'))) {
      note('look', 0, 'no ".dockerignore": everything in the folder is sent to the build');
    }
  }
  for (const dir of terraform) {
    const main = [...all].filter((file) => file.endsWith('.tf') && dirname(file) === dir);
    const needs = main.some((file) => /required_providers/.test(readSmall(folder, file) ?? ''));
    if (needs && !all.has(posix.join(dir, '.terraform.lock.hcl'))) findings.push({ level: 'look', file: main[0], line: 0, why: 'no ".terraform.lock.hcl" next to it: each run may take other versions of the providers' });
  }
  findings.sort((a, b) => a.level.localeCompare(b.level) || a.file.localeCompare(b.file) || a.line - b.line);
  return { files: seen, findings };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) return console.log('Usage: node delivery-check.mjs [project folder] [--json]');
  const result = checkDelivery(resolve(positionals[0] ?? '.'));
  if (result.findings.some(({ level }) => level === 'fix')) process.exitCode = 1;
  if (values.json) return console.log(JSON.stringify(result, null, 2));
  console.log(`Read ${result.files.length} workflow, container and manifest files\n`);
  for (const { level, file, line, why } of result.findings) console.log(`${level.padEnd(5)} ${asData(file)}${line ? ` line ${line}` : ''}: ${why}`);
  if (result.findings.length === 0) console.log('Nothing found of what this tool can see. That is not the same as safe.');
}

if (process.argv[1]?.endsWith('delivery-check.mjs')) main();
