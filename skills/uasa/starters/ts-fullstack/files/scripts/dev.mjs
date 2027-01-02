// Starts everything for development: contracts (compiled on change), the API and the web app.
// Ports: API_PORT (4000) and WEB_PORT (3000).

import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { API_PORT = '4000', WEB_PORT = '3000' } = process.env;
const folder = (path) => fileURLToPath(new URL(`../${path}/`, import.meta.url));
const tool = (workspace, file) => createRequire(`${folder(workspace)}package.json`).resolve(file);

const contracts = [tool('packages/contracts', 'typescript/bin/tsc'), '-p', folder('packages/contracts')];
if (spawnSync(process.execPath, contracts, { stdio: 'inherit' }).status !== 0) process.exit(1);

const start = (cwd, args, env = {}) =>
  spawn(process.execPath, args, { cwd: folder(cwd), stdio: 'inherit', env: { ...process.env, ...env } });

const children = [
  start('packages/contracts', [...contracts, '--watch', '--preserveWatchOutput']),
  start('apps/api', ['--watch', '--env-file-if-exists=.env', 'src/main.ts'], { PORT: API_PORT }),
  start('apps/web', [tool('apps/web', 'next/dist/bin/next'), 'dev', '-H', '127.0.0.1', '-p', WEB_PORT], {
    API_URL: `http://127.0.0.1:${API_PORT}`,
  }),
];

// One process alone is of no use: when one ends, all end.
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
}
for (const child of children) child.on('exit', (code) => stop(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(0));
