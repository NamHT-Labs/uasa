import { resolve } from 'node:path';
import { checkCode } from './check-code.mjs';
import { checkBlueprint } from './check.mjs';

const HELP = `Usage: node check-blueprint.mjs [project folder] [--code]

Checks the blueprint of a project: evidence, links, cases, gates.
With --code it also compares the blueprint with the code: tests, identifiers, components.
Exit code 1 means that something has to be fixed.`;

const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg.startsWith('-') && !['--code', '--help', '-h'].includes(arg));
if (args.includes('--help') || args.includes('-h') || unknown.length > 0) {
  console.log(unknown.length > 0 ? `Unknown option ${unknown.join(', ')}\n\n${HELP}` : HELP);
  process.exitCode = unknown.length > 0 ? 2 : 0;
} else {
  const project = resolve(args.find((arg) => !arg.startsWith('-')) ?? '.');
  const results = [checkBlueprint(project), ...(args.includes('--code') ? [checkCode(project)] : [])];
  const [errors, warnings, notes] = ['errors', 'warnings', 'notes'].map((kind) => results.flatMap((result) => result[kind]));
  // Names and quotes come from the project: one message stays one line.
  const show = (kind, lines) => lines.forEach((line) => console.log(`${kind.padEnd(8)} ${line.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ')}`));
  show('error', errors);
  show('warning', warnings);
  show('note', notes);
  console.log(errors.length ? `\n${errors.length} to fix.` : 'The parts fit together. Whether the design is good is for a reviewer to say.');
  process.exitCode = errors.length ? 1 : 0;
}
