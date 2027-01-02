// The guard of gate G3, run by a PreToolUse hook: while the gate is closed, no code is written, and the agent
// cannot open it without the owner. It stops the editing tools and the plain ways of writing through a shell.
// It is not a sandbox: a program that the agent runs can still write anything.

import { existsSync, lstatSync, readFileSync, readlinkSync, realpathSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parse } from 'yaml';

const DEFAULT_OUTPUT = 'project-blueprint';
const DOCUMENTS = new Set(['.md', '.markdown', '.txt', '.mmd', '.adoc', '.rst']);
const CODE = new Set(
  'js mjs cjs ts mts cts tsx jsx py ipynb java kt kts scala groovy go rs rb php cs fs fsx vb swift m c h cc cpp dart ex exs erl clj hs lua r jl zig nim elm pl pm sql prisma proto graphql sh bash zsh ps1 bat vue svelte astro html css scss less tf gradle csproj'
    .split(' ')
    .map((extension) => `.${extension}`),
);
const CODE_NAMES = /^(package\.json|pom\.xml|go\.mod|cargo\.toml|gemfile|pyproject\.toml|requirements.*\.txt|dockerfile.*|(docker-)?compose.*\.ya?ml|makefile|tsconfig.*\.json|settings\.gradle)$/i;
const REASON_CLOSED =
  'Code waits for the owner. Show the decisions, set G3 to "waiting" and stop. When the owner says yes, or says to start without the blueprint, record that in status.yaml with their words; they are asked to confirm. Do not write the code or the gate another way.';

const inside = (folder, path) => {
  const way = relative(folder, path);
  return way === '' || (way !== '..' && !way.startsWith(`..${sep}`) && !isAbsolute(way));
};

const entry = (path) => {
  try {
    return lstatSync(path);
  } catch {
    return null;
  }
};

/** The path with the links of its existing part followed, also a link to something that is not there yet. */
function real(path, links = 0) {
  let head = path;
  const tail = [];
  while (!entry(head) && dirname(head) !== head) {
    tail.unshift(basename(head));
    head = dirname(head);
  }
  if (!existsSync(head) && entry(head)?.isSymbolicLink() && links < 10) {
    return real(join(resolve(dirname(head), readlinkSync(head)), ...tail), links + 1);
  }
  return join(realpathSync(head), ...tail);
}

function yaml(text) {
  try {
    const value = parse(text);
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
}

/** The text of a file: null where there is none, undefined where there is something that cannot be read. */
function read(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    return error.code === 'ENOENT' || error.code === 'ENOTDIR' ? null : undefined;
  }
}
const stateOf = (text) => (text ? yaml(text)?.gates?.G3?.state : undefined);
const opens = (state, policy) => state === 'approved' || state === 'waived' || (state === 'not-required' && policy === 'autonomous');

/** The nearest folder, from `path` upwards, that keeps a UASA status. */
function gateOf(path) {
  const home = homedir();
  for (let root = path; root !== home; root = dirname(root)) {
    const settings = read(join(root, 'uasa.yaml'));
    const config = settings === null ? {} : settings === undefined ? null : yaml(settings);
    const output = resolve(root, typeof config?.output === 'string' ? config.output : DEFAULT_OUTPUT);
    const status = join(output, 'status.yaml');
    if (existsSync(status) || (settings !== null && config === null)) {
      const state = config === null ? undefined : stateOf(read(status));
      return { root, output, state, open: opens(state, config?.policy) };
    }
    if (dirname(root) === root) break;
  }
  return null;
}

function isCode(path) {
  return CODE.has(extname(path).toLowerCase()) || CODE_NAMES.test(basename(path)) || /[\\/]\.github[\\/]workflows[\\/]/.test(path);
}

function isDocument(path, gate) {
  if (gate.output !== gate.root && inside(gate.output, path)) return true;
  if (CODE_NAMES.test(basename(path))) return false;
  return DOCUMENTS.has(extname(path).toLowerCase()) || (inside(join(gate.root, 'docs'), path) && !isCode(path));
}

// Names are compared without regard to case: on some disks they are the same file.
const named = (path, name) => basename(path).toLowerCase() === name;
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

const isStatus = (path) => {
  if (!named(path, 'status.yaml')) return false;
  const folder = dirname(path);
  if (named(folder, DEFAULT_OUTPUT)) return true;
  const gate = gateOf(folder);
  return gate !== null && same(gate.output, folder);
};

const closedBecause = (gate) =>
  `UASA gate G3 is "${gate.state ?? 'unreadable'}" in ${gate.root}. ${REASON_CLOSED}`;

function resultOf(tool, input, path) {
  if (tool === 'Write') return String(input.content ?? '');
  const edits = tool === 'MultiEdit' ? (input.edits ?? []) : [input];
  const plain = (text) => text.replace(/\r\n/g, '\n'); // the editing tools do not mind the line ends of a file
  return edits.reduce(
    (text, { old_string: from = '', new_string: to = '', replace_all: all }) =>
      all ? text.split(plain(from)).join(plain(to)) : text.replace(plain(from), () => plain(to)),
    plain(read(path) || ''),
  );
}

const ask = (reason) => ({ decision: 'ask', reason });
const deny = (reason) => ({ decision: 'deny', reason });

/** A file that holds the gate, written by an editing tool. */
function settingsChange(tool, input, path) {
  if (named(path, 'uasa.yaml')) {
    const before = yaml(read(path) || '') ?? {};
    const after = yaml(resultOf(tool, input, path)) ?? {};
    const moved = gateOf(dirname(path)) !== null && (before.output ?? DEFAULT_OUTPUT) !== (after.output ?? DEFAULT_OUTPUT);
    if (after.policy === 'autonomous' && before.policy !== 'autonomous') return ask('This lets the work pass gate G3 without an approval ("policy: autonomous"). Only the owner chooses that.');
    return moved ? ask('This moves the folder that holds gate G3, which would leave the present gate behind.') : null;
  }
  const policy = yaml(read(join(dirname(dirname(path)), 'uasa.yaml')) || '')?.policy ?? gateOf(dirname(path))?.policy;
  const state = stateOf(resultOf(tool, input, path));
  if (!opens(state, policy) || opens(stateOf(read(path)), policy)) return null;
  return ask(`This opens gate G3 ("${state}"): code may be written afterwards. Confirm only if you approved the design, or said to start without it.`);
}

function editing(tool, input, cwd) {
  const given = input.file_path ?? input.notebook_path;
  if (typeof given !== 'string') return null;
  const written = resolve(cwd, given);
  for (const path of new Set([written, real(written)])) {
    if (named(path, 'uasa.yaml') || isStatus(path)) return settingsChange(tool, input, path);
    const gate = gateOf(dirname(path));
    if (gate && !gate.open && !isDocument(path, gate)) return deny(closedBecause(gate));
  }
  return null;
}

/** A command as simple commands: its words, and the files its output is sent to. Text of heredocs is left out. */
function commands(text) {
  const all = [];
  let words = [];
  let targets = [];
  let word = null;
  let quote = null;
  let expect = null; // what the next word is: a target, an input or the end of a heredoc
  const waiting = [];
  const endWord = () => {
    if (word === null) return;
    if (expect === 'target') targets.push(word);
    else if (expect === 'heredoc') waiting.push(word);
    else if (expect !== 'input') words.push(word);
    word = null;
    expect = null;
  };
  const endCommand = () => {
    endWord();
    if (words.length || targets.length) all.push({ words, targets });
    words = [];
    targets = [];
  };
  for (let i = 0; i < text.length; i++) {
    const sign = text[i];
    if (quote) {
      if (sign === quote) quote = null;
      else if (sign === '\\' && quote === '"' && '"\\$`'.includes(text[i + 1])) word += text[++i];
      else word += sign;
    } else if (sign === '"' || sign === "'") {
      quote = sign;
      word ??= '';
    } else if (sign === '\\') {
      if (text[++i] !== '\n') word = (word ?? '') + (text[i] ?? '');
    } else if (sign === '\n') {
      endCommand();
      while (waiting.length) {
        const end = text.indexOf('\n', i + 1);
        const line = text.slice(i + 1, end < 0 ? text.length : end);
        i = end < 0 ? text.length : end;
        if (line.replace(/^\t+/, '') === waiting[0]) waiting.shift();
        if (end < 0) break;
      }
    } else if (sign === '>') {
      if (word !== null && /^\d+$/.test(word)) word = null;
      else endWord();
      if (text[i + 1] === '>' || text[i + 1] === '|') i++;
      if (text[i + 1] === '&') {
        i++;
        if (/[\d-]/.test(text[i + 1] ?? '')) {
          i++;
          continue;
        }
      }
      expect = 'target';
    } else if (sign === '<') {
      endWord();
      if (text[i + 1] === '<' && text[i + 2] !== '<') {
        i++;
        if (text[i + 1] === '-') i++;
        expect = 'heredoc';
      } else {
        while (text[i + 1] === '<') i++;
        expect = 'input';
      }
    } else if (';&|()'.includes(sign)) {
      if (sign === '&' && text[i + 1] === '>') endWord();
      else endCommand();
      if (sign === '(' || sign === ')') all.push({ words: [], targets: [], group: sign });
    } else if (sign === '#' && word === null) {
      while (i + 1 < text.length && text[i + 1] !== '\n') i++;
    } else if (/\s/.test(sign)) endWord();
    else word = (word ?? '') + sign;
  }
  endCommand();
  return all;
}

/** What a command writes or takes away, as far as its words show it. */
function effects(text, start) {
  const found = [];
  let cwd = start;
  let before = start; // where "cd -" leads back to
  const outer = []; // the folders to return to at the end of a subshell
  // A path with a variable that only the shell knows is left alone rather than guessed.
  const expand = (path) => path.replace(/^~(?=\/|$)/, homedir()).replace(/\$\{?(PWD|HOME|TMPDIR)\}?/g, (_, name) => ({ PWD: cwd, HOME: homedir(), TMPDIR: tmpdir() })[name]);
  const add = (path, kind) => path && !/[$`]/.test(expand(path)) && found.push({ path: resolve(cwd, expand(path)), kind });
  const go = (to) => {
    [before, cwd] = [cwd, to];
  };
  for (const { words, targets, group } of commands(text)) {
    if (group === '(') outer.push(cwd);
    if (group === ')') cwd = outer.pop() ?? cwd;
    const first = words.findIndex((word) => !/^([A-Za-z_]\w*=.*|sudo|env|command|nohup|time|if|then|elif|else|while|until|do|\{|\}|!)$/.test(word));
    const [program = '', ...args] = first < 0 ? [] : words.slice(first);
    const name = basename(program);
    const plain = args.filter((arg) => arg !== '' && !arg.startsWith('-'));
    targets.forEach((target) => add(target, 'write'));
    let git = 0; // where the subcommand of git is, past its own options
    if (name === 'git') while (args[git]?.startsWith('-')) git += /^-[Cc]$/.test(args[git]) ? 2 : 1;
    if (name === 'cd' && args[0] === '-') go(before);
    else if (name === 'cd' && plain[0]) go(resolve(cwd, expand(plain[0])));
    else if (name === 'tee') plain.forEach((path) => add(path, 'write'));
    else if ((name === 'sed' && args.some((arg) => /^(-[a-zE]*i|--in-place)/.test(arg))) || (name === 'perl' && args.some((arg) => /^-[a-z]*i/.test(arg)))) {
      const scripted = args.some((arg) => /^-[a-z]*[ef]$/.test(arg));
      const files = args.filter((arg, i) => arg !== '' && !arg.startsWith('-') && !/^-[a-z]*[ef]$/.test(args[i - 1] ?? ''));
      (scripted ? files : files.slice(1)).forEach((path) => add(path, 'write'));
    } else if (['cp', 'mv', 'ln', 'install', 'rsync'].includes(name) && plain.length > 1) {
      const to = plain.at(-1);
      const sources = plain.slice(0, -1);
      const folder = to.endsWith('/') || (existsSync(resolve(cwd, to)) && statSync(resolve(cwd, to)).isDirectory());
      if (folder) sources.forEach((source) => add(join(to, basename(source)), 'write'));
      else add(to, 'write');
      if (name === 'mv') sources.forEach((source) => add(source, 'remove'));
    } else if (['rm', 'truncate', 'shred'].includes(name)) plain.forEach((path) => add(path, 'remove'));
    else if (/^(ba|z|da)?sh$/.test(name)) {
      const flag = args.findIndex((arg) => /^-[a-z]*c$/.test(arg));
      if (flag >= 0) found.push(...effects(args[flag + 1] ?? '', cwd));
    } else if (name === 'patch' ? !args.includes('--dry-run') : name === 'git' && args[git] === 'apply' && !args.some((arg) => ['--check', '--stat', '--numstat'].includes(arg))) {
      const folder = args.flatMap((arg, i) => (arg === '-C' && i < git ? [args[i + 1]] : []));
      add(resolve(cwd, ...folder.map(expand), 'patched.js'), 'write'); // what a patch touches is in the patch: taken as code
    }
    const scaffold = words.findIndex((word) => basename(word) === 'scaffold.mjs');
    if (scaffold >= 0 && words[scaffold + 1] === 'new' && !words.includes('--dry-run')) {
      add(join(words[scaffold + 3] ?? '.', 'package.json'), 'write');
    }
  }
  return found;
}

function shell(input, cwd) {
  const text = String(input.command ?? '');
  for (const { path: written, kind } of effects(text, cwd)) {
    for (const path of new Set([written, real(written)])) {
      // A folder that is taken away takes the gate in it along.
      const gate = gateOf(path) ?? gateOf(dirname(path));
      const holdsGate = isStatus(path) || named(path, 'uasa.yaml') || (named(dirname(path), '.claude') && /^settings.*\.json$/i.test(basename(path)));
      if (gate && !gate.open) {
        const sweeps = kind === 'remove' && (inside(path, gate.output) || (/[*?[]/.test(basename(path)) && same(dirname(path), gate.output)));
        if (holdsGate || sweeps) {
          return deny(`This command changes what holds gate G3 in ${gate.root}. Use the editing tool on the file, so that the owner can be asked.`);
        }
        if (kind === 'write' && isCode(path) && !(gate.output !== gate.root && inside(gate.output, path))) return deny(closedBecause(gate));
      } else if (!gate && kind === 'write' && isStatus(path) && /\b(approved|waived)\b/.test(text)) {
        return deny('A status with an open gate is written with the editing tool, so that the owner can be asked.');
      }
    }
  }
  return null;
}

/** For the input of a PreToolUse hook: nothing when the call may go on, otherwise "deny" or "ask" with a reason. */
export function gateDecision(call) {
  const { tool_name: tool, tool_input: input, cwd = process.cwd(), permission_mode: mode } = call ?? {};
  if (typeof tool !== 'string' || !input || typeof input !== 'object') return null;
  let result = null;
  try {
    if (tool === 'Bash') result = shell(input, real(resolve(cwd)));
    else if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) result = editing(tool, input, real(resolve(cwd)));
  } catch (error) {
    // A fault of the guard must not open a gate, and must not stop work where there is none.
    const gate = gateOf(resolve(cwd)); // if this fails as well, the caller blocks the call
    return gate && !gate.open ? deny(`The gate guard failed (${error.message}). ${closedBecause(gate)}`) : null;
  }
  if (result?.decision === 'ask' && (mode === 'bypassPermissions' || mode === 'dontAsk')) {
    return deny(`${result.reason} In this permission mode nobody would be asked: the owner makes this change themselves.`);
  }
  return result;
}
