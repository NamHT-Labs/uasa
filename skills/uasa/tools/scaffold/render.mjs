// Turns template text and template paths into real ones. Pure functions, no file access.

const TOKEN = /(?<!\$)\{\{([A-Za-z_][\w.]*)\}\}/g;
const PARTIAL = /^\{\{> ([\w-]+)\}\}$(\n\n)?/gm;
const PATH_TOKEN = /__([A-Za-z][A-Za-z0-9]*)__/g;

export class RenderError extends Error {}

function lookup(tokens, key, where) {
  if (!Object.hasOwn(tokens, key)) throw new RenderError(`Unknown token "${key}" in ${where}`);
  return tokens[key];
}

/** Partials are expanded first, so they may contain tokens themselves. */
export function renderText(text, tokens, partials = {}, where = 'template') {
  return text
    .replace(PARTIAL, (_, name, gap = '') => {
      const content = lookup(partials, name, where).trimEnd();
      return content && content + gap; // an empty partial leaves no hole
    })
    .replace(TOKEN, (_, key) => lookup(tokens, key, where));
}

/**
 * `dot_gitignore` becomes `.gitignore`, so templates never act on this repository.
 * `SKILL.tmpl.md` becomes `SKILL.md`: agents that search this repository must not take a template for the real thing.
 * `__package__` is replaced by its token; a dotted value (Java package) becomes folders.
 */
export function renderPath(path, tokens) {
  return path
    .split('/')
    .map((part) => part.replace(/^dot_/, '.').replace('.tmpl.', '.'))
    .join('/')
    .replace(PATH_TOKEN, (whole, key) =>
      Object.hasOwn(tokens, key) ? tokens[key].replaceAll('.', '/') : whole,
    );
}

const ACRONYMS = new Set(['api', 'cli', 'ui', 'ai']);
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Longer names would push generated lines over the limit of the formatters. */
const MAX_NAME_LENGTH = 40;

export function nameTokens(name) {
  if (!NAME.test(name) || name.length > MAX_NAME_LENGTH) {
    throw new RenderError(
      `Project name "${name}" must be kebab-case: lower-case letters, digits and single hyphens, starting with a letter, at most ${MAX_NAME_LENGTH} characters`,
    );
  }
  const words = name.split('-');
  const capitalized = words.map((word) => word[0].toUpperCase() + word.slice(1));
  return {
    name,
    nameSnake: words.join('_'),
    nameFlat: words.join(''),
    namePascal: capitalized.join(''),
    nameTitle: words.map((word, i) => (ACRONYMS.has(word) ? word.toUpperCase() : capitalized[i])).join(' '),
  };
}
