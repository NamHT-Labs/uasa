// Reads and checks the starters. A starter is a folder with starter.json, partials/ and files/.

import { accessSync, constants, existsSync, readFileSync, readdirSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STARTERS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'starters');

export class CatalogError extends Error {}

const REQUIRED_TEXT = ['title', 'type', 'language', 'pattern', 'whenToUse', 'whenNotToUse', 'source'];
const REQUIRED_COMMANDS = ['setup', 'dev', 'test', 'arch', 'check'];

/** Returns every problem at once, so an author fixes a manifest in one go. */
export function manifestProblems(manifest) {
  const problems = [];
  for (const key of REQUIRED_TEXT) {
    if (typeof manifest[key] !== 'string' || !manifest[key].trim()) problems.push(`"${key}" is missing`);
  }
  if (!Array.isArray(manifest.stack) || manifest.stack.length === 0) problems.push('"stack" is missing');
  if (!Array.isArray(manifest.requires) || manifest.requires.length === 0) problems.push('"requires" is missing');
  for (const key of REQUIRED_COMMANDS) {
    if (!manifest.commands?.[key]) problems.push(`"commands.${key}" is missing`);
  }
  if (!manifest.probes?.length || manifest.probes.some((p) => !p.path || !p.content || !p.expect)) {
    problems.push('"probes" is missing: files that break the rules (path, content, expect), to prove the check works');
  }
  for (const pattern of [manifest.source, ...(manifest.protected ?? []).map((rule) => rule.pattern)]) {
    try {
      new RegExp(pattern);
    } catch {
      problems.push(`"${pattern}" is not a valid regular expression`);
    }
  }
  return problems;
}

export function loadStarter(id, root = STARTERS_DIR) {
  const dir = join(root, id);
  const file = join(dir, 'starter.json');
  // Only a name from the list: a path would let any folder bring its own commands.
  if (!listIds(root).includes(id) || !existsSync(file)) {
    throw new CatalogError(`Unknown starter "${id}". Known: ${listIds(root).join(', ')}`);
  }
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  const problems = manifestProblems(manifest);
  if (problems.length > 0) throw new CatalogError(`${id}/starter.json: ${problems.join('; ')}`);
  return { bases: ['_shared'], options: {}, derived: {}, protected: [], hooks: {}, compose: [], ...manifest, id, dir };
}

/** Programs of the starter that are not on this machine's PATH. */
export function missingTools(starter, path = process.env.PATH ?? '') {
  const isInstalled = (tool) =>
    path.split(delimiter).some((folder) =>
      ['', '.exe', '.cmd', '.bat'].some((extension) => {
        try {
          accessSync(join(folder, tool + extension), constants.X_OK);
          return true;
        } catch {
          return false;
        }
      }),
    );
  return starter.requires.filter((tool) => !isInstalled(tool));
}

export function listIds(root = STARTERS_DIR) {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .filter((id) => existsSync(join(root, id, 'starter.json')))
    .sort();
}

export function listStarters({ type, language } = {}, root = STARTERS_DIR) {
  return listIds(root)
    .map((id) => loadStarter(id, root))
    .filter((b) => (!type || b.type === type) && (!language || b.language === language));
}
