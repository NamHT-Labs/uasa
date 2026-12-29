// PreToolUse: refuses edits to files that must not be written by hand, and content that contains a secret.

import { spawnSync } from 'node:child_process';
import { config, projectPath, readInput, reply, root } from './lib.mjs';

const ALWAYS = [
  { pattern: '(^|/)\\.env(?!\\.example$)(\\.|$)', reason: 'Environment files hold secrets. Add the variable to .env.example and ask the user to set it.' },
  { pattern: '(^|/)\\.git/', reason: 'Git manages this folder.' },
];

const SECRETS = [
  [/-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/, 'a private key'],
  [/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/, 'an AWS access key'],
  [/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/, 'a GitHub token'],
  [/\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}/, 'an API key'],
  [/\bxox[abposr]-[A-Za-z0-9-]{20,}/, 'a Slack token'],
  [/\b[sr]k_live_[A-Za-z0-9]{20,}/, 'a live Stripe key'],
];

const { tool_input: input = {} } = readInput();
const path = projectPath(input.file_path ?? input.notebook_path);

const isCommitted = (file) => spawnSync('git', ['cat-file', '-e', `HEAD:${file}`], { cwd: root, timeout: 5000 }).status === 0;

function refusal() {
  if (path) {
    const rule = [...ALWAYS, ...config.protected].find(({ pattern }) => new RegExp(pattern, 'i').test(path)); // macOS ignores case
    if (rule && (!rule.onlyCommitted || isCommitted(path))) return `${path} is protected. ${rule.reason}`;
  }
  const written = [input.content, input.new_string, input.new_source, ...(input.edits ?? []).map((e) => e.new_string)];
  const text = written.filter(Boolean).join('\n');
  const secret = SECRETS.find(([pattern]) => pattern.test(text));
  return secret ? `The text contains ${secret[1]}. Read it from the environment instead.` : null;
}

const reason = refusal();
if (reason) {
  reply({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  });
}
