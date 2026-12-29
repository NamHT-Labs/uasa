// What several tools need: reading Git and writing without surprises, and showing names from a project as data.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';

/** The repository around a folder, found on disk and without asking Git, whose configuration may say anything. */
function findRepository(folder) {
  for (let dir = realpathSync(folder); ; dir = dirname(dir)) {
    const dot = join(dir, '.git');
    const stat = lstatSync(dot, { throwIfNoEntry: false });
    if (stat) {
      const gitDir = stat.isFile() ? resolve(dir, readFileSync(dot, 'utf8').replace(/^gitdir:\s*/, '').trim()) : dot;
      if (!existsSync(join(gitDir, 'HEAD'))) return null;
      const common = existsSync(join(gitDir, 'commondir')) ? resolve(gitDir, readFileSync(join(gitDir, 'commondir'), 'utf8').trim()) : gitDir;
      return { work: dir, gitDir, common };
    }
    if (dirname(dir) === dir) return null;
  }
}

/**
 * A project may come from anybody, and its Git configuration and hooks can name programs that Git then starts. So
 * Git never gets to see them: it works on a copy of the repository folder whose configuration is written here, and
 * which only points to the history of the project. Its index is a copy too, so the project is not changed at all.
 * Settings of the user (global and system) stay. Submodules have their own configuration: a command that looks into
 * files must be told to ignore them.
 */
export function gitIn(cwd, args, { must = false, ...options } = {}) {
  const repository = findRepository(cwd);
  if (!repository) return { status: 128, stdout: '', stderr: 'not a git repository' };
  const { work, gitDir, common } = repository;
  // Reading one file starts nothing.
  const setting = (key) => (spawnSync('git', ['config', '--file', join(common, 'config'), '--get', key], { encoding: 'utf8' }).stdout ?? '').trim();
  const storage = setting('extensions.refstorage');
  if (storage && storage !== 'files') throw new Error(`This repository stores its references as ${asData(storage)}, which these tools cannot read safely`);
  const format = setting('extensions.objectformat') === 'sha256' ? 'sha256' : null;
  // How files are written changes what counts as a difference. These keys name no program.
  const writing = ['autocrlf', 'eol', 'filemode', 'ignorecase', 'symlinks', 'safecrlf']
    .map((key) => [key, setting(`core.${key}`)])
    .filter(([, value]) => /^(true|false|input|lf|crlf|native|warn)$/.test(value))
    .map(([key, value]) => `\t${key} = ${value}\n`)
    .join('');

  const copy = mkdtempSync(join(tmpdir(), 'uasa-git-'));
  try {
    writeFileSync(
      join(copy, 'config'),
      `[core]\n\trepositoryformatversion = ${format ? 1 : 0}\n\tbare = false\n\tfsmonitor = false\n\thooksPath = /dev/null\n\tprecomposeunicode = true\n${writing}[log]\n\tshowSignature = false\n[diff]\n\tautoRefreshIndex = false\n\tsubmodule = short\n${format ? `[extensions]\n\tobjectformat = ${format}\n` : ''}`,
    );
    cpSync(join(gitDir, 'HEAD'), join(copy, 'HEAD'));
    // A split index keeps most of itself in a file next to it.
    for (const name of readdirSync(gitDir)) {
      if (name === 'index' || name.startsWith('sharedindex.')) cpSync(join(gitDir, name), join(copy, name), { preserveTimestamps: true });
    }
    mkdirSync(join(copy, 'info'));
    for (const name of ['refs', 'packed-refs', 'shallow', 'info/exclude']) {
      if (existsSync(join(common, name))) symlinkSync(join(common, name), join(copy, name));
    }
    const env = { ...process.env, GIT_DIR: copy, GIT_WORK_TREE: work, GIT_OBJECT_DIRECTORY: join(common, 'objects'), GIT_INDEX_FILE: join(copy, 'index'), GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0' };
    for (const name of ['GIT_COMMON_DIR', 'GIT_NAMESPACE', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_CONFIG']) delete env[name];
    const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, ...options, cwd, env });
    // Reading the folder instead would take ignored files for part of the project, and miss what only Git knows.
    if (must && result.status !== 0) throw new Error(`Git could not read this repository: ${asData(result.stderr ?? '')}`);
    return result;
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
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
