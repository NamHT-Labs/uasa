import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { checkCode } from './check-code.mjs';
import { checkBlueprint } from './check.mjs';
import { gateDecision } from './gate.mjs';

const HELP = `Usage: node check-blueprint.mjs [project folder] [--code]

Checks the blueprint of a project: evidence, links, cases, gates.
With --code it also compares the blueprint with the code: tests, identifiers, components.
Exit code 1 means that something has to be fixed.

With --hook it is the guard of gate G3 for a PreToolUse hook: it reads the call from standard input and denies
code while the gate is closed. The owner switches it off with UASA_GUARD=off in the environment of the agent.`;

/** A PreToolUse hook: no output lets the call go on. */
function hook() {
  if (process.env.UASA_GUARD === 'off') return;
  let call;
  try {
    call = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  let result;
  try {
    result = gateDecision(call);
  } catch (error) {
    // Of the exit codes only 2 blocks a call: a guard that cannot tell must not let it pass.
    console.error(`UASA gate guard failed: ${error.message}`);
    process.exitCode = 2;
    return;
  }
  if (!result) return;
  const output = { hookEventName: 'PreToolUse', permissionDecision: result.decision, permissionDecisionReason: result.reason };
  console.log(JSON.stringify({ hookSpecificOutput: output }));
}

const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg.startsWith('-') && !['--code', '--help', '-h'].includes(arg));
if (args.includes('--hook')) {
  hook();
} else if (args.includes('--help') || args.includes('-h') || unknown.length > 0) {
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
