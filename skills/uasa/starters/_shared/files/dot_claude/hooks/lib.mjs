// Shared by the hooks. Settings are in project.json: source, ready, onEdit, onStop, protected.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const config = JSON.parse(readFileSync(join(root, '.claude/hooks/project.json'), 'utf8'));

export const readInput = () => JSON.parse(readFileSync(0, 'utf8'));

/** The project may be opened through a symbolic link, so folders are compared by their real path. */
function realFolder(path) {
  try {
    return realpathSync(path);
  } catch {
    return dirname(path) === path ? path : join(realFolder(dirname(path)), basename(path)); // not created yet
  }
}

/** Path inside the project with forward slashes, or null for a file outside it. */
export function projectPath(file) {
  if (!file) return null;
  const full = resolve(root, file);
  const path = relative(realFolder(root), join(realFolder(dirname(full)), basename(full))).split(sep).join('/');
  return path.startsWith('../') || path === '' ? null : path;
}

export const isSource = (path) => new RegExp(config.source).test(path);

/** Before the dependencies are installed every check would fail for the wrong reason. */
export const isReady = () => !config.ready || existsSync(join(root, config.ready));

/**
 * Runs a command of project.json. A file name can contain anything, so it is never part of the command text:
 * `{file}` becomes "$1", and the name is handed over as an argument.
 */
export function run(command, timeoutSeconds, file = '') {
  const result = spawnSync('sh', ['-c', command.replaceAll('{file}', '"$1"'), 'sh', file], {
    cwd: root,
    encoding: 'utf8',
    timeout: timeoutSeconds * 1000,
    maxBuffer: 1 << 26,
    env: { ...process.env, CI: '1' },
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  if (result.error?.code === 'ENOENT') return { ok: true, timedOut: false, output: 'no POSIX shell here' };
  return { ok: result.status === 0, timedOut: result.error?.code === 'ETIMEDOUT', output: output.slice(-4000) };
}

export const reply = (value) => process.stdout.write(JSON.stringify(value));
