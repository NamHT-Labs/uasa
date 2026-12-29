// Proves that a starter works: generate it, install, run its checks, and break its architecture on purpose.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { generate } from './generate.mjs';
import { renderPath, renderText } from './render.mjs';

function run(command, cwd) {
  const started = Date.now();
  // CI=1 keeps the tools from asking questions or starting watch mode.
  const result = spawnSync(command, { cwd, shell: true, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 1 << 26 });
  return { ok: result.status === 0, output: `${result.stdout}${result.stderr}`, seconds: (Date.now() - started) / 1000 };
}

export function verify({ starterId, name = 'demo-shop', date, keep = false, log = () => {}, root }) {
  const parent = mkdtempSync(join(tmpdir(), `uasa-${starterId}-`));
  const dir = join(parent, name);
  const steps = [];
  const step = (label, { ok, seconds, output }) => {
    steps.push({ label, ok });
    log(`  ${ok ? 'ok  ' : 'FAIL'} ${label} (${seconds.toFixed(1)}s)`);
    if (!ok) log(output.trim().slice(-4000).replace(/^/gm, '       '));
    return ok;
  };

  try {
    const { starter, tokens } = generate({ starterId, dir, name, date, root });
    const commands = Object.fromEntries(
      Object.keys(starter.commands).map((key) => [key, tokens[`cmd.${key}`]]),
    );
    const planned = ['setup', 'check', 'build', 'arch'].filter((key) => commands[key]);
    const passed = planned.every((key) => step(`${key}: ${commands[key]}`, run(commands[key], dir)));

    for (const probe of passed ? starter.probes : []) {
      const file = join(dir, renderPath(probe.path, tokens));
      if (existsSync(file)) throw new Error(`The probe ${probe.path} would overwrite a file`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, renderText(probe.content, tokens, {}, 'probe'));
      const result = run(commands.arch, dir);
      // Any failure would look like success here, so the message has to name the broken rule.
      const caught = !result.ok && result.output.includes(probe.expect);
      step(`arch rejects ${renderPath(probe.path, tokens)}: "${probe.expect}"`, { ...result, ok: caught });
      rmSync(file);
    }
    return { starterId, ok: steps.every((s) => s.ok), steps, dir: keep ? dir : null };
  } finally {
    if (!keep) rmSync(parent, { recursive: true, force: true });
  }
}
