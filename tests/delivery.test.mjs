// The tool that reads workflows, container files and manifests, and the arithmetic of error budgets.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { checkDelivery } from '../skills/uasa/tools/delivery-check.mjs';
import { budget, report } from '../skills/uasa/tools/slo.mjs';

let project;
beforeEach(() => { project = mkdtempSync(join(tmpdir(), 'uasa-delivery-')); });
afterEach(() => rmSync(project, { recursive: true, force: true }));

function check(files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(project, path)), { recursive: true });
    writeFileSync(join(project, path), content);
  }
  return checkDelivery(project).findings.map(({ level, file, line, why }) => `${level} ${file}:${line} ${why}`).join('\n');
}

const SHA = 'a'.repeat(40);
const GOOD = {
  '.github/workflows/ci.yml': `name: CI\non: [pull_request]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    timeout-minutes: 10\n    steps:\n      - uses: actions/checkout@v7\n      - uses: acme/deploy@${SHA} # v1\n      - uses: ./.github/actions/local\n      - env:\n          TITLE: \${{ github.event.pull_request.title }}\n        run: |\n          echo "$TITLE"\n          echo \${{ github.sha }}\n`,
  Dockerfile: 'FROM node:24-slim AS build\nRUN npm ci\nFROM node:24-slim\nCOPY --from=build /app /app\nARG API_KEY\nENV TOKEN_FILE=/run/secrets/token DB_PASSWORD=$DB_PASSWORD\nUSER node\nCMD ["node", "main.js"]\n',
  '.dockerignore': 'node_modules\n',
  'k8s/app.yaml': 'apiVersion: apps/v1\nkind: Deployment\nspec:\n  template:\n    spec:\n      containers:\n        - name: app\n          image: registry.example.org:5000/app:1.4.2\n          resources:\n            requests: {memory: 128Mi}\n          readinessProbe:\n            httpGet: {path: /health, port: 3000}\n---\nkind: Service\n',
  '.env.example': 'TOKEN=\n',
};

test('says nothing about a project that follows the guides', () => {
  execFileSync('git', ['init', '-q'], { cwd: project });
  assert.equal(check(GOOD), '');
});

const faults = {
  'a workflow without permissions': ['.github/workflows/x.yml', 'on: push\njobs:\n  a:\n    timeout-minutes: 1\n', /^fix .*:1 no "permissions"/],
  'every right': ['.github/workflows/x.yml', 'permissions: write-all\n', /:1 "write-all"/],
  'an action by tag': ['.github/workflows/x.yml', 'permissions: {}\njobs:\n  a:\n    timeout-minutes: 1\n    steps:\n      - uses: someone/thing@v3\n', /:6 an action of somebody else/],
  'a title in a script': ['.github/workflows/x.yml', 'permissions: {}\nsteps:\n  - run: |\n      echo "${{ github.event.issue.title }}"\n', /:4 text from outside/],
  'a branch name in a one-line script': ['.github/workflows/x.yml', 'permissions: {}\nsteps:\n  - run: git checkout ${{ github.head_ref }}\n', /:3 text from outside/],
  'the dangerous trigger': ['.github/workflows/x.yml', 'on:\n  pull_request_target:\npermissions: {}\n', /^look .*:2 "pull_request_target"/],
  'a job without an end': ['.github/workflows/x.yml', 'permissions: {}\njobs:\n  a:\n    runs-on: x\n  b:\n    timeout-minutes: 1\n', /^look .*:3 a job without "timeout-minutes"/],
  'a moving base image': ['Dockerfile', 'FROM node\nUSER node\n', /fix Dockerfile:1 the base image/],
  'the tag latest': ['api.Dockerfile', 'FROM registry.example.org:5000/base:latest\nUSER app\n', /:1 the base image/],
  'root': ['Dockerfile', 'FROM node:24\nUSER node\nUSER root\n', /:1 the container runs as root/],
  'no user at all in the last stage': ['Dockerfile', 'FROM node:24 AS a\nUSER node\nFROM node:24\n', /:3 the container runs as root/],
  'a secret in the image': ['Dockerfile', 'FROM node:24\nENV NODE_ENV=production \\\n    API_KEY=abcd1234\nUSER node\n', /:2 a secret is written/],
  'a download without checksum': ['Dockerfile', 'FROM node:24\nADD https://somewhere.example/x.tar.gz /x\nUSER node\n', /:2 "ADD" from an address/],
  'a shell in front of the program': ['Dockerfile', 'FROM node:24\nUSER node\nCMD npm start\n', /^look Dockerfile:3 in this form/m],
  'no readiness, a moving image, privileged': ['k8s/a.yaml', 'kind: Deployment\nspec:\n  containers:\n    - image: app:latest\n      securityContext:\n        privileged: true\n', /readinessProbe[\s\S]*|fixed version[\s\S]*/],
  'state in the repository': ['infra/terraform.tfstate', '{}', /the state of Terraform/],
  'providers without a lock': ['infra/main.tf', 'terraform {\n  required_providers {}\n}\n', /^look infra\/main.tf:0 no ".terraform.lock.hcl"/],
};
for (const [name, [path, content, expected]] of Object.entries(faults)) {
  test(`finds ${name}`, () => assert.match(check({ [path]: content }), expected));
}

test('reports all three faults of a bad manifest', () => {
  const found = check({ 'k8s/a.yaml': faults['no readiness, a moving image, privileged'][1] });
  for (const word of [/readinessProbe/, /no "resources"/, /:4 the image has no fixed version/, /:6 "privileged"/]) assert.match(found, word);
});

test('a .env that Git would add is a fault, an ignored one is not', () => {
  execFileSync('git', ['init', '-q'], { cwd: project });
  assert.match(check({ '.env': 'TOKEN=abcd\n' }), /fix \.env:0/);
  assert.equal(check({ '.gitignore': '.env\n' }), '');
});

test('the output never repeats the content, and the exit code tells the pipeline', () => {
  check({ Dockerfile: 'FROM node:24\nENV SECRET=hunter2hunter2\nUSER node\n', '.dockerignore': '' });
  const tool = join(import.meta.dirname, '..', 'skills', 'uasa', 'tools', 'delivery-check.mjs');
  assert.throws(() => execFileSync('node', [tool, project], { encoding: 'utf8' }), (error) => error.status === 1 && !error.stdout.includes('hunter2') && /line 2/.test(error.stdout));
});

test('long and strange lines end quickly', () => {
  const started = performance.now();
  check({ '.github/workflows/x.yml': `permissions: {}\n${`run: \${{ github.event.${'a.'.repeat(900)}\n`.repeat(400)}`, Dockerfile: `FROM a:1\n${`ENV ${'A_'.repeat(900)}TOKEN\n`.repeat(400)}`, 'k.yaml': `kind: Deployment\n${' '.repeat(900_000)}x` });
  assert.ok(performance.now() - started < 5000);
});

test('the error budget of 99.9 percent, as in the workbook', () => {
  const { minutesDown, alerts } = budget(99.9);
  assert.equal(Math.round(minutesDown * 10) / 10, 43.2);
  assert.deepEqual(alerts.map(({ burn }) => Math.round(burn * 10) / 10), [14.4, 6, 1]);
  assert.deepEqual(alerts.map(({ ratio }) => Math.round(ratio * 10_000) / 100), [1.44, 0.6, 0.1]);
});

test('the limits follow the window, and little traffic is named', () => {
  assert.equal(Math.round(budget(99.9, { days: 28 }).alerts[0].burn * 100) / 100, 13.44);
  assert.match(report(budget(99.9, { perHour: 10 })), /1 failed requests are enough: too little traffic/);
  assert.doesNotMatch(report(budget(99.9, { perHour: 100_000 })), /too little traffic/);
  assert.match(report(budget(90)), /page {3}cannot fire/);
});

test('refuses a target that allows nothing, or is no percentage', () => {
  for (const target of [100, 0, -1, 101, Number.NaN]) assert.throws(() => budget(target), /percentage below 100/);
  assert.throws(() => budget(99, { days: 0 }), /window/);
});
