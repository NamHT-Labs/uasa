// Stop: when source files changed since the last green run, the project checks must pass before the work is done.
// After three failures in a row it lets go and says so, instead of looping forever.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config, isReady, isSource, readInput, reply, root, run } from './lib.mjs';

const MAX_ATTEMPTS = 3;
const state = join(root, '.claude/.state');
const green = join(state, 'last-green');
const failures = join(state, 'failures');

/** Asks Git, so files changed through the shell count as well and ignored files do not. */
function snapshot() {
  const git = spawnSync('git', ['ls-files', '-z', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (git.status !== 0) return null;
  const deleted = [];
  let newest = 0;
  for (const path of new Set(git.stdout.split('\0').filter((path) => path && isSource(path)))) {
    const stat = statSync(join(root, path), { throwIfNoEntry: false });
    if (stat) newest = Math.max(newest, stat.mtimeMs);
    else deleted.push(path);
  }
  return { newest, deleted: deleted.sort().join('\n') };
}

function markGreen(time) {
  mkdirSync(state, { recursive: true });
  writeFileSync(green, JSON.stringify({ time, deleted: snapshot()?.deleted ?? '' }));
  rmSync(failures, { force: true });
}

function hasChanges() {
  const now = snapshot();
  if (!now) return false;
  if (!existsSync(green)) return true;
  const last = JSON.parse(readFileSync(green, 'utf8'));
  return now.newest > last.time || now.deleted !== last.deleted;
}

if (process.argv.includes('--baseline')) {
  if (!existsSync(green)) markGreen(Date.now());
} else {
  const { stop_hook_active: retry } = readInput();
  if (!retry) rmSync(failures, { force: true });

  if (isReady() && hasChanges()) {
    const started = Date.now();
    const { ok, output, timedOut } = run(config.onStop, 570);
    const attempts = (existsSync(failures) ? Number(readFileSync(failures, 'utf8')) : 0) + 1;
    if (ok) {
      markGreen(started);
    } else if (attempts >= MAX_ATTEMPTS || timedOut) {
      rmSync(failures, { force: true });
      reply({ systemMessage: `Project checks are NOT green (${config.onStop}): ${timedOut ? 'timed out' : `failed ${attempts} times`}.` });
    } else {
      mkdirSync(state, { recursive: true });
      writeFileSync(failures, String(attempts));
      reply({ decision: 'block', reason: `The project checks fail (${config.onStop}). Fix the cause, then finish:\n${output}` });
    }
  }
}
