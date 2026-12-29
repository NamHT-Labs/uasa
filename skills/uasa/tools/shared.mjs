// What several tools need: reading Git and writing without surprises, and showing names from a project as data.

import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';

/** Environment variables with settings, which Git reads since 2.31 and lets win over those of a repository. */
let understandsSettings;
function gitIsNewEnough() {
  const [, major, minor] = (spawnSync('git', ['version'], { encoding: 'utf8' }).stdout ?? '').match(/(\d+)\.(\d+)/) ?? [];
  return Number(major) > 2 || (Number(major) === 2 && Number(minor) >= 31);
}

/**
 * A project may come from anybody, and its own Git configuration can name programs that Git then starts: a file
 * system monitor, hooks, filters for files, a program that checks signatures, a transport. All of them are switched
 * off here; settings of the user (their own filters) stay. If that cannot be done, Git is not run at all, and the
 * answer is a failure like that of Git.
 */
export function gitIn(cwd, args, options = {}) {
  const refused = (why) => ({ status: 128, stdout: '', stderr: why });
  understandsSettings ??= gitIsNewEnough();
  if (!understandsSettings) return refused('Git 2.31 or newer is needed to read a project safely');
  const settings = [
    ['core.fsmonitor', 'false'],
    ['core.hooksPath', '/dev/null'],
    ['diff.autoRefreshIndex', 'false'],
    ['diff.submodule', 'short'],
    ['log.showSignature', 'false'],
  ];
  const named = spawnSync('git', ['config', '--show-scope', '--name-only', '-z', '--get-regexp', '^filter\\.'], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  // 1 says that there is no filter. Anything else, and the list may be incomplete.
  if (named.error || (named.status !== 0 && named.status !== 1)) return refused('The settings of the repository could not be read');
  const fields = named.stdout.split('\0');
  for (let i = 0; i + 1 < fields.length; i += 2) {
    const [scope, key] = [fields[i], fields[i + 1]];
    if (scope !== 'local' && scope !== 'worktree') continue;
    const filter = key.slice(0, key.lastIndexOf('.'));
    for (const [part, value] of [['clean', ''], ['smudge', ''], ['process', ''], ['required', 'false']]) settings.push([`${filter}.${part}`, value]);
  }
  const env = { ...process.env, GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0' };
  const before = Number(env.GIT_CONFIG_COUNT) || 0;
  settings.forEach(([key, value], i) => {
    env[`GIT_CONFIG_KEY_${before + i}`] = key;
    env[`GIT_CONFIG_VALUE_${before + i}`] = value;
  });
  env.GIT_CONFIG_COUNT = String(before + settings.length);
  return spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, ...options, cwd, env });
}

/** Is there anything at this path? A link counts, also one that leads nowhere. */
export const isTaken = (path) => lstatSync(path, { throwIfNoEntry: false }) !== undefined;

/** Does this path really lie in the folder, after following the links on the way? */
export function isInside(root, path) {
  const base = realpathSync(root);
  let parent = dirname(resolve(base, path));
  while (!existsSync(parent)) parent = dirname(parent);
  const real = realpathSync(parent);
  return real === base || real.startsWith(base + sep);
}

/** Creates a file inside a folder. Never follows a link, and replaces something only if it is told to. */
export function createInside(root, path, content, { mode = 0o644, replace = false } = {}) {
  const target = resolve(realpathSync(root), path);
  if (!isInside(root, path)) throw new Error(`${path} would lie outside ${root}`);
  if (lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`${path} is a link, so nothing is written through it`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, { mode, flag: replace ? 'w' : 'wx' });
}

/**
 * A name from somebody's project goes into a text that an agent reads. It is shown on one line, short, and as code,
 * so that it cannot pass for a heading, a table cell or an instruction.
 */
export function asData(text, max = 90) {
  const line = String(text).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ').replace(/[`|<>]/g, '·').trim();
  return `\`${line.length > max ? `${line.slice(0, max)}…` : line}\``;
}
