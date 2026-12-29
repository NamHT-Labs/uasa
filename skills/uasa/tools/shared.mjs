// Two things several tools need: writing without surprises, and showing names from a project as data.

import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';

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
