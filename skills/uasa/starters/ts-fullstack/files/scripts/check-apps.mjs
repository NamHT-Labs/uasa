// Apps talk to each other over HTTP. Fails when the code of one app imports the other.

import { globSync, readFileSync } from 'node:fs';

const apps = ['api', 'web'];
const problems = apps.flatMap((app) => {
  const other = apps.filter((name) => name !== app).join('|');
  const importsOther = new RegExp(
    `(?:from|import)\\s*\\(?\\s*['"](?:@[^/'"]+|(?:\\.\\./)+(?:apps/)?)/?(?:${other})[/'"]`,
  );
  return globSync(`apps/${app}/{src,test}/**/*.{ts,tsx}`)
    .filter((file) => importsOther.test(readFileSync(file, 'utf8')))
    .map((file) => `${file}: an app must not import another app; use the HTTP API and packages/contracts.`);
});

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
