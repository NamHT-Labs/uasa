#!/usr/bin/env node
import { resolve, basename } from 'node:path';
import { parseArgs } from 'node:util';
import { listStarters, listIds, loadStarter, missingTools } from './scaffold/catalog.mjs';
import { generate } from './scaffold/generate.mjs';
import { verify } from './scaffold/verify.mjs';

const HELP = `scaffold - start a project from a starter

  scaffold list [--type <type>] [--language <language>] [--json]
  scaffold show <starter>
  scaffold new <starter> <folder> [--name <kebab-case>] [--description <text>]
                                 [--set key=value]... [--dry-run] [--no-git]
                                 [--blueprint <folder>]
  scaffold verify <starter>... | --all [--name <kebab-case>] [--keep]

"new" never overwrites a file. It uses the decisions of a blueprint in project-blueprint/, or in the
folder given with --blueprint. "verify" builds the project in a temporary folder and tests it.`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  allowNegative: true,
  options: {
    type: { type: 'string' },
    language: { type: 'string' },
    json: { type: 'boolean' },
    name: { type: 'string' },
    description: { type: 'string' },
    set: { type: 'string', multiple: true, default: [] },
    'dry-run': { type: 'boolean' },
    git: { type: 'boolean', default: true },
    blueprint: { type: 'string' },
    all: { type: 'boolean' },
    keep: { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
});

const today = new Date().toLocaleDateString('sv-SE');

const commands = {
  list() {
    const found = listStarters(values);
    if (values.json) {
      const fields = ['id', 'title', 'type', 'language', 'stack', 'pattern', 'whenToUse', 'whenNotToUse', 'options'];
      const summary = (b) => ({ ...Object.fromEntries(fields.map((key) => [key, b[key]])), missingTools: missingTools(b) });
      return console.log(JSON.stringify(found.map(summary), null, 2));
    }
    if (found.length === 0) return console.log('No starter matches.');
    for (const b of found) console.log(`${b.id.padEnd(14)} ${b.type.padEnd(10)} ${b.language.padEnd(11)} ${b.pattern}`);
  },

  show([id]) {
    const b = loadStarter(id ?? '');
    console.log(`${b.title} (${b.id})\n\nStack:       ${b.stack.join(', ')}\nPattern:     ${b.pattern}`);
    console.log(`Use when:    ${b.whenToUse}\nAvoid when:  ${b.whenNotToUse}\n\nCommands:`);
    for (const [key, value] of Object.entries(b.commands)) console.log(`  ${key.padEnd(8)} ${value}`);
    for (const [key, option] of Object.entries(b.options)) {
      console.log(`\nOption --set ${key}=...  ${option.description} (default ${option.default})`);
    }
  },

  new([starterId, folder]) {
    if (!starterId || !folder) throw new Error('Usage: scaffold new <starter> <folder>');
    const dir = resolve(folder);
    const options = Object.fromEntries(
      values.set.map((pair) => {
        const at = pair.indexOf('=');
        if (at < 1) throw new Error(`--set expects key=value, got "${pair}"`);
        return [pair.slice(0, at), pair.slice(at + 1)];
      }),
    );
    const { files, tokens, missing, blueprint } = generate({
      starterId, dir, options,
      name: values.name ?? basename(dir),
      description: values.description,
      date: today,
      git: values.git,
      dryRun: values['dry-run'],
      blueprint: values.blueprint,
    });
    if (values['dry-run']) return console.log(files.map((file) => file.path).join('\n'));
    console.log(`Created ${files.length} files in ${dir}\n\nNext:\n  cd ${dir}\n  ${tokens['cmd.setup']}\n  ${tokens['cmd.check']}`);
    if (blueprint) console.log(`\nDecisions are kept in ${blueprint}/decisions.`);
    if (missing.length) console.log(`\nNot installed on this machine, and needed for these commands: ${missing.join(', ')}`);
  },

  verify(ids) {
    const chosen = values.all ? listIds() : ids;
    if (chosen.length === 0) throw new Error('Usage: scaffold verify <starter>... | --all');
    const failed = chosen.filter((starterId) => {
      console.log(starterId);
      const result = verify({ starterId, name: values.name, date: today, keep: values.keep, log: console.log });
      if (result.dir) console.log(`  kept in ${result.dir}`);
      return !result.ok;
    });
    console.log(failed.length ? `\nFailed: ${failed.join(', ')}` : `\nAll ${chosen.length} passed.`);
    process.exitCode = failed.length ? 1 : 0;
  },
};

const [command, ...rest] = positionals;
if (values.help || !command) {
  console.log(HELP);
} else if (!Object.hasOwn(commands, command)) {
  console.error(`Unknown command "${command}".\n\n${HELP}`);
  process.exitCode = 2;
} else {
  try {
    commands[command](rest);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
