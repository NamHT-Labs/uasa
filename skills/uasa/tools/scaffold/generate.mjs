// Plans the files of a project, then writes them. Planning touches nothing, so --dry-run is the same code.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createInside, isInside, isTaken } from '../shared.mjs';
import { STARTERS_DIR, loadStarter, missingTools } from './catalog.mjs';
import { nameTokens, renderPath, renderText } from './render.mjs';

export class GenerateError extends Error {}

/** These characters would need different escaping in JSON, TOML, XML and Markdown. */
const UNSAFE_DESCRIPTION = /["\\<>&`\r\n]|\{\{/;

function walk(dir, prefix = '') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.DS_Store') return [];
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(join(dir, entry.name), path) : [path];
  });
}

function optionTokens(starter, base, given) {
  const unknown = Object.keys(given).filter((key) => !Object.hasOwn(starter.options, key));
  if (unknown.length > 0) {
    const known = Object.keys(starter.options).join(', ') || 'none';
    throw new GenerateError(`${starter.id} has no option "${unknown.join('", "')}". Options: ${known}`);
  }
  const tokens = {};
  for (const [key, option] of Object.entries(starter.options)) {
    const value = given[key] ?? renderText(option.default, base, {}, `option ${key}`);
    if (!new RegExp(option.pattern).test(value)) {
      throw new GenerateError(`Option ${key}="${value}" is not valid: ${option.description}`);
    }
    tokens[key] = value;
  }
  return tokens;
}

export function buildTokens(starter, { name, description, options = {}, date, blueprint = null }) {
  const text = description?.trim() || `${nameTokens(name).nameTitle} project`;
  if (UNSAFE_DESCRIPTION.test(text)) {
    throw new GenerateError('The description must be one line without " \\ < > & or backticks');
  }
  const base = { ...nameTokens(name), packageName: name, description: text, date };
  const tokens = { ...base, ...optionTokens(starter, base, options) };
  for (const [key, template] of Object.entries(starter.derived)) {
    tokens[key] = renderText(template, tokens, {}, `derived ${key}`);
  }

  const command = (value) => renderText(value, tokens, {}, 'commands');
  const commands = Object.fromEntries(
    Object.entries(starter.commands).map(([key, value]) => [key, command(value)]),
  );
  for (const [key, value] of Object.entries(commands)) tokens[`cmd.${key}`] = value;

  const { setup, dev, ...repeatable } = commands;
  return {
    ...tokens,
    starter: starter.id,
    decisions: blueprint ? `${blueprint}/decisions` : 'docs/decisions',
    pattern: starter.pattern,
    whenToUse: starter.whenToUse,
    whenNotToUse: starter.whenNotToUse,
    stack: starter.stack.join(', '),
    commandTable: Object.entries(commands)
      .map(([key, value]) => `| ${key} | \`${value}\` |`)
      .join('\n'),
    allowedCommands: JSON.stringify([...new Set(Object.values(repeatable))].map((value) => `Bash(${value})`)),
    hookConfig: JSON.stringify(
      {
        source: starter.source,
        ready: starter.hooks.ready ?? null,
        onEdit: starter.hooks.onEdit ?? null,
        onStop: starter.hooks.onStop ?? commands.check,
        protected: starter.protected,
      },
      null,
      2,
    ),
  };
}

/** With a UASA blueprint in the project, the code says where the plan and the reasons are. */
const blueprintNote = (blueprint) =>
  blueprint
    ? `## Blueprint\n\nWhat is built, why, and in which order is in [${blueprint}/README.md](${blueprint}/README.md). ` +
      'A requirement or decision changes there first, then in the code. Name the identifiers (`FR-01`, `AT-01`) in tests and commits.'
    : '';

function readPartials(starter, tokens, blueprint) {
  const dir = join(starter.dir, 'partials');
  const own = Object.fromEntries(
    walk(dir).map((file) => [
      file.replace(/\.md$/, ''),
      renderText(readFileSync(join(dir, file), 'utf8'), tokens, {}, `${starter.id}/partials/${file}`),
    ]),
  );
  return { ...own, blueprint: blueprintNote(blueprint) };
}

function renderTree(source, tokens, partials, { into = '', exclude = [] } = {}) {
  return walk(source).flatMap((file) => {
    const path = renderPath(file, tokens);
    if (exclude.some((skip) => path === skip || path.startsWith(`${skip}/`))) return [];
    const full = join(source, file);
    return [
      {
        path: into ? `${into}/${path}` : path,
        content: renderText(readFileSync(full, 'utf8'), tokens, partials, full),
        executable: (statSync(full).mode & 0o111) !== 0,
      },
    ];
  });
}

/** Adds to a JSON file of a composed starter, for example one more dependency in its package.json. */
function mergeJson(content, extra) {
  const value = JSON.parse(content);
  for (const [key, entries] of Object.entries(extra)) {
    const merged = { ...value[key], ...entries };
    value[key] = Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));
  }
  return `${JSON.stringify(value, null, 2)}\n`;
}

/** Later sources win: shared files, then composed starters, then the starter's own files. */
export function planFiles(starter, tokens, root = STARTERS_DIR, blueprint = null) {
  const partials = readPartials(starter, tokens, blueprint);
  const files = new Map();
  const add = (list) => list.forEach((file) => files.set(file.path, file));

  for (const base of starter.bases) add(renderTree(join(root, base, 'files'), tokens, partials));
  for (const part of starter.compose) {
    const source = loadStarter(part.from, root);
    const own = Object.fromEntries(
      Object.entries(part.tokens ?? {}).map(([key, value]) => [key, renderText(value, tokens, {}, 'compose')]),
    );
    const rendered = renderTree(join(source.dir, 'files'), { ...tokens, ...own }, partials, part);
    for (const [path, extra] of Object.entries(part.merge ?? {})) {
      const file = rendered.find((candidate) => candidate.path === `${part.into}/${path}`);
      if (!file) throw new GenerateError(`${starter.id} merges into ${path}, which ${part.from} does not have`);
      file.content = mergeJson(file.content, JSON.parse(renderText(JSON.stringify(extra), tokens, {}, 'merge')));
    }
    add(rendered);
  }
  add(renderTree(join(starter.dir, 'files'), tokens, partials));
  // The blueprint has its own records; two places for decisions would be one too many.
  if (blueprint) for (const path of files.keys()) if (path.startsWith('docs/decisions/')) files.delete(path);
  return [...files.values()].sort((a, b) => a.path.localeCompare(b.path));
}

function run(command, cwd) {
  const result = spawnSync(command, { cwd, shell: true, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new GenerateError(`"${command}" failed:\n${(result.stdout + result.stderr).trim().slice(-2000)}`);
  }
}

/** The folder of a UASA blueprint inside the project: named by the caller, or in its usual place. */
function findBlueprint(dir, given) {
  if (given && !existsSync(join(dir, given, 'decisions'))) throw new GenerateError(`${given} has no folder decisions/, so it is no blueprint`);
  return given ?? (existsSync(join(dir, 'project-blueprint/decisions')) ? 'project-blueprint' : null);
}

export function generate({ starterId, dir, name, description, options, date, git = true, dryRun = false, blueprint, root }) {
  const starter = loadStarter(starterId, root);
  const design = findBlueprint(dir, blueprint);
  const tokens = buildTokens(starter, { name, description, options, date, blueprint: design });
  const files = planFiles(starter, tokens, root, design);

  const isHarmless = (entry) => /^(\.git|\.DS_Store|uasa\.yaml|docs)$|\.(md|txt|pdf|docx)$/i.test(entry) || entry === design?.split('/')[0];
  const present = existsSync(dir) ? readdirSync(dir).filter((entry) => !isHarmless(entry)) : [];
  if (starter.generator && present.length > 0) {
    throw new GenerateError(`${starter.id} needs a folder without code; ${dir} contains ${present.join(', ')}`);
  }
  const conflicts = files.filter((file) => isTaken(join(dir, file.path))).map((file) => file.path);
  if (conflicts.length > 0) {
    throw new GenerateError(`Nothing was written: these files already exist in ${dir}:\n  ${conflicts.join('\n  ')}`);
  }
  // A folder that is a link would carry the files somewhere else.
  const astray = existsSync(dir) ? files.filter((file) => !isInside(dir, file.path)).map((file) => file.path) : [];
  if (astray.length > 0) throw new GenerateError(`Nothing was written: a link in ${dir} leads these files outside of it:\n  ${astray.join('\n  ')}`);
  if (dryRun) return { starter, tokens, files };

  const missing = missingTools(starter);
  if (starter.generator && missing.length > 0) {
    throw new GenerateError(`Nothing was written: ${starter.id} needs ${missing.join(', ')} on this machine`);
  }
  mkdirSync(dir, { recursive: true });
  if (starter.generator) run(renderText(starter.generator, tokens, {}, 'generator'), dir);
  for (const file of files) {
    // Only what the generator of the framework has just made may be replaced.
    createInside(dir, file.path, file.content, { mode: file.executable ? 0o755 : 0o644, replace: Boolean(starter.generator) });
  }
  const inRepository = spawnSync('git', ['rev-parse', '--git-dir'], { cwd: dir }).status === 0;
  if (git && !inRepository) run('git init -q -b main', dir);
  return { starter, tokens, files, missing, blueprint: design };
}

