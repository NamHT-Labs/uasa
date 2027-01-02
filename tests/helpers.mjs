// Shared by the tests that need a project on disk and run a tool as a person would.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '..');
export const TOOLS = join(ROOT, 'skills/uasa/tools');

export function write(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof text === 'string' ? text : JSON.stringify(text));
  }
  return root;
}
export const folder = (files = {}) => write(mkdtempSync(join(tmpdir(), 'uasa-test-')), files);
export const git = (root, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, encoding: 'utf8' });
export function repository(files) {
  const root = folder(files);
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'one', '--allow-empty');
  return root;
}
/** Runs a script of this repository. */
export const run = (script, args = [], options = {}) => spawnSync(process.execPath, [resolve(TOOLS, script), ...args], { encoding: 'utf8', timeout: 60_000, ...options });
