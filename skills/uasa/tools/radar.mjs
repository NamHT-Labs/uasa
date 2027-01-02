#!/usr/bin/env node
// Looks at a project and proposes what is worth doing next, each time with the place that led to it.
// The proposals are in radar/signals.json. Reads files, changes nothing, uses no network.

import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { hotspots } from './hotspots.mjs';
import { asData, createInside, isTaken, gitIn } from './shared.mjs';

const SIGNALS = join(dirname(fileURLToPath(import.meta.url)), '..', 'radar', 'signals.json');
const STALE_DAYS = 90;
const DAY = 86_400_000;
const IGNORED = /(^|\/)(node_modules|vendor|dist|build|target|coverage|\.git|\.venv|\.next|__pycache__)\//;
/** Not the product itself: what lies here says nothing about how it is built. */
const ASIDE = /(^|\/)(examples?|samples?|fixtures?|testdata|templates|starters|__mocks__)\//;
const CODE = /\.(c|cc|cpp|cs|dart|ex|go|java|js|jsx|kt|mjs|cjs|php|py|rb|rs|scala|swift|ts|tsx|vue|svelte)$/;
const TEST = /(^|\/)(tests?|specs?|__tests__)\/.*\.[a-z]+$|[._-](test|spec)\.[a-z]+$|(^|\/)test_[^/]+\.py$|(Test|Tests|IT)\.(java|kt|cs|swift|m)$|_test\.(go|dart)$|(^|\/)(\w+Tests|androidTest|integration_test)\//;

const SDKS = String.raw`@anthropic-ai/sdk|openai|@openai/agents|@google/genai|@google/generative-ai|ai|@ai-sdk/[\w-]+|langchain|@langchain/[\w-]+|ollama|@mistralai/mistralai|llamaindex`;
/** Real use: an import of an SDK, or the address of a provider. A name in some text is not enough. */
const LLM = new RegExp(
  [
    String.raw`(?:from|import|require\(|import\()[ \t]{0,20}["'](?:${SDKS})["']`,
    String.raw`^[ \t]*(?:from|import)[ \t]+(?:anthropic|openai|langchain\w*|litellm|google\.genai|google\.generativeai|ollama|llama_index|pydantic_ai|dspy)\b`,
    String.raw`^[ \t]*import[ \t]+(?:static[ \t]+)?(?:com\.anthropic|com\.openai|dev\.langchain4j|org\.springframework\.ai)\b`,
    String.raw`"github\.com/(?:anthropics|openai|sashabaranov|tmc/langchaingo)`,
    String.raw`(?:api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com|api\.mistral\.ai|openrouter\.ai/api|:11434)`,
  ].join('|'),
  'm',
);
const LLM_TOOLS = /\b(tool_choice|tool_use|toolChoice|input_schema|function_call|betaTool|tool_runner|toolRunner|createAgent|create_agent|ToolCall)\b|@tool\b|\btools\s*[:=]\s*[[{]/;

function listFiles(project) {
  const git = gitIn(project, ['ls-files', '-z', '-co', '--exclude-standard'], { must: true });
  const walk = (dir) => readdirSync(join(project, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = posix.join(dir, entry.name);
    if (IGNORED.test(`${path}/`)) return [];
    return entry.isDirectory() ? walk(path) : [path];
  });
  return (git.status === 0 ? git.stdout.split('\0') : walk('.')).filter((path) => path && !IGNORED.test(path) && existsSync(join(project, path)));
}

/** Facts, each with the place where it was seen. A fact that is missing is not proof of absence. */
export function facts(project) {
  const files = listFiles(project).filter((path) => !ASIDE.test(path));
  // A link is not read: it may lead out of the project, or to a device that never ends.
  const read = (path) => {
    const stat = lstatSync(join(project, path), { throwIfNoEntry: false });
    return stat?.isFile() && stat.size < 1_000_000 ? readFileSync(join(project, path), 'utf8') : '';
  };
  const found = {};
  const see = (name, place) => { if (place) found[name] ??= place; };
  const first = (pattern) => files.find((path) => pattern.test(path));

  const code = files.filter((path) => CODE.test(path));
  const production = code.filter((path) => !TEST.test(path));
  const manifests = files.filter((path) => /(^|\/)(package\.json|pyproject\.toml|requirements[\w-]*\.txt|go\.mod|pom\.xml|build\.gradle(\.kts)?|Gemfile|composer\.json|Cargo\.toml)$/.test(path));
  const packages = manifests.map((path) => [path, read(path)]);
  const uses = (pattern) => packages.find(([, text]) => pattern.test(text))?.[0];

  if (production.length >= 3) see('code', `${production.length} files`);
  see('tests', files.find((path) => TEST.test(path) && CODE.test(path)));
  see('ci', first(/^\.github\/workflows\/.+\.ya?ml$|^\.gitlab-ci\.yml$|^Jenkinsfile$|^\.circleci\/|^azure-pipelines\.yml$|^bitbucket-pipelines\.yml$/));
  see('check_command', packages.find(([path, text]) => path.endsWith('package.json') && /"(check|verify|ci|validate|test)"\s*:/.test(text))?.[0] ?? files.find((path) => /^(Makefile|justfile|Taskfile\.ya?ml)$/.test(path) && /^(check|test|ci|verify)\s*:/m.test(read(path))) ?? first(/^(bin\/ci|mvnw|gradlew|noxfile\.py|tox\.ini)$/));
  see('env_committed', gitIn(project, ['ls-files', '--', '.env', '.env.local', '.env.production', '*/.env', '*/.env.production']).stdout.split('\n')[0]);
  see('dependency_updates', first(/^(\.github\/dependabot\.ya?ml|renovate\.json5?|\.renovaterc(\.json)?|\.github\/renovate\.json5?)$/));
  see('openapi', first(/(^|\/)(openapi|swagger)[\w.-]*\.(ya?ml|json)$/i) ?? uses(/fastapi|springdoc|@nestjs\/swagger|@fastify\/swagger|rswag|swashbuckle/i));
  see('ui', uses(/"(react|vue|svelte|@angular\/core|next|nuxt|solid-js|react-native)"\s*:/) ?? first(/\.(vue|svelte|tsx|jsx|dart)$|(^|\/)app\/views\//));
  see('e2e', uses(/@playwright\/test|"cypress"|"webdriverio"|selenium|capybara|playwright|"detox"|appium|patrol/i) ?? first(/(^|\/)(playwright|cypress)\.config\.|(^|\/)(e2e|\.maestro|integration_test|androidTest|\w+UITests)\//));
  see('tracing', uses(/opentelemetry|langfuse|langsmith|helicone|braintrust|arize|mlflow/i));
  see('evals', first(/(^|\/)(evals?|evaluations?)\/|(^|[\/._-])(evals?|golden|quality[-_]cases|check[-_]ai|prompt[-_]tests?)([._-][\w-]*)?\.(m?[jt]s|py|rb|java|go|ya?ml|jsonl?|md)$/i) ?? uses(/promptfoo|deepeval|braintrust|ragas|inspect[-_]ai|langsmith|mlflow|"(ai:check|evals?(:\w+)?|check:ai)"\s*:/i));
  see('decisions', first(/(^|\/)(decisions|adrs?)\/\d{3,4}/i));
  see('system_map', first(/(^|\/)(system-map|ARCHITECTURE|architecture)[\w-]*\.(md|svg|html)$/));
  see('mcp_server', uses(/@modelcontextprotocol\/(sdk|server)|"fastmcp"|\bmcp\b\s*[=<>~\[]|fastmcp|mcp-go|spring-ai[\w-]*mcp-server/));

  for (const path of production.slice(0, 4000)) {
    if (found.llm && found.llm_tools) break;
    const text = read(path);
    if (LLM.test(text)) {
      see('llm', path);
      if (LLM_TOOLS.test(text)) see('llm_tools', path);
    }
  }
  see('llm', uses(/"(@anthropic-ai\/sdk|openai|@ai-sdk\/[\w-]+|langchain|@google\/genai)"\s*:|\b(anthropic|openai|langchain|litellm)\b\s*[=<>~"]/));

  const guides = files.filter((path) => /^(AGENTS|CLAUDE|GEMINI)\.md$|^\.github\/copilot-instructions\.md$|^\.cursorrules$|^\.cursor\/rules\//.test(path)).map((path) => [path, read(path)]);
  see('agents_file', guides[0]?.[0]);
  const long = guides.filter(([, text]) => text.split(/\s+/).length > 1200);
  if (long.length) see('agents_file_long', `${long[0][0]}, ${long[0][1].split(/\s+/).length} words`);
  const own = guides.filter(([, text]) => text.split(/\s+/).length > 150);
  if (own.length > 1) see('agents_file_twice', own.map(([path]) => path).join(' and '));
  const scripts = files.filter((path) => /^(scripts|bin|tools|ops)\/[^/]+\.(sh|mjs|js|ts|py|rb)$/.test(path));
  const mentioned = guides.map(([, text]) => text).join('\n') + files.filter((path) => /SKILL\.md$/.test(path)).map(read).join('\n');
  const unknown = scripts.filter((path) => !mentioned.includes(basename(path)));
  if (unknown.length >= 3) see('scripts_unknown', `${unknown.length} scripts, such as ${unknown[0]}`);

  see('agents_used', guides[0]?.[0] ?? first(/^\.(claude|cursor|codex|gemini|agents|windsurf)\//));
  see('foreign_skills', first(/^\.(claude|agents|cursor|codex|gemini)\/skills\/[^/]+\/(scripts\/|.*\.(sh|py|js|mjs|ts)$)|^\.mcp\.json$|^\.cursor\/mcp\.json$/));
  see('pr_template', first(/(^|\/)pull_request_template(\.md|\/)/i));

  try {
    const { commits, files: hot } = hotspots(project, { limit: 3 });
    if (commits >= 80) see('mature', `${commits} commits in a year`);
    const worst = hot[0];
    if (commits >= 40 && worst?.changes >= 12 && worst.complexity >= 60) see('hot_files', hot.filter((f) => f.changes >= 12).map((f) => `${f.file} (${f.changes} changes, complexity ${f.complexity})`).join(', '));
  } catch {
    // Without Git there is no history to judge.
  }
  return found;
}

export function propose(found, signals, today = Date.now()) {
  return signals
    .filter((signal) => signal.when.every((fact) => found[fact]) && !(signal.unless ?? []).some((fact) => found[fact]))
    .map((signal) => ({
      ...signal,
      evidence: [...new Set(signal.when.filter((fact) => !['code', 'mature'].includes(fact) || signal.when.length === 1).map((fact) => found[fact]))].join('; ') || `nothing found that looks like ${signal.unless.join(' or ').replaceAll('_', ' ')}`,
      stale: (today - Date.parse(signal.checked)) / DAY > STALE_DAYS,
    }))
    .sort((a, b) => b.value - a.value || 'SML'.indexOf(a.effort) - 'SML'.indexOf(b.effort));
}

export function report(project, found, proposals, signals, today) {
  const date = new Date(today).toLocaleDateString('sv-SE');
  const lines = [`# Radar: ${asData(basename(project)).slice(1, -1)}, ${date}`, '', 'Proposals from what was found in the files. Each is a suggestion with its reason, not a duty. "Not found" can also mean "found elsewhere".', ''];
  if (proposals.length === 0) lines.push('Nothing to propose. That is a good result.');
  else {
    lines.push('| | Proposal | Seen | Value | Effort | With | State |', '|---|---|---|---|---|---|---|');
    proposals.forEach((p, i) => lines.push(`| ${i + 1} | ${p.title} | ${asData(p.evidence, 160)} | ${'●'.repeat(p.value)}${'○'.repeat(5 - p.value)} | ${{ S: 'hours', M: 'days', L: 'weeks' }[p.effort]} | \`${p.skill}\` | open |`));
    lines.push('', '## Why', '');
    proposals.forEach((p, i) => lines.push(`${i + 1}. **${p.title}.** ${p.why}${p.source ? ` [${p.source.title}](${p.source.url}), looked at on ${p.checked}${p.stale ? ' **(old, look again)**' : ''}.` : ''}`));
  }
  const watch = signals.filter((s) => s.watch && s.when.every((fact) => ['code', 'openapi'].includes(fact) || found[fact] || fact === 'check_command'));
  lines.push('', '## To look up', '', 'Topics that change quickly and concern this project. The skill `uasa-radar` searches for news about them.', '', ...(watch.length ? watch.map((s) => `- ${s.watch} (last look: ${s.checked})`) : ['- none']), '');
  return lines.join('\n');
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { write: { type: 'string' }, json: { type: 'boolean' }, facts: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) return console.log('Usage: node radar.mjs [project folder] [--write docs/radar.md] [--json] [--facts]\n\nProposes what is worth doing next. With --write the plugin for Claude Code reminds you after 30 days.');
  const project = resolve(positionals[0] ?? '.');
  const { signals } = JSON.parse(readFileSync(SIGNALS, 'utf8'));
  const found = facts(project);
  if (values.facts) return console.log(JSON.stringify(found, null, 2));
  const today = Date.now();
  const proposals = propose(found, signals, today);
  if (values.json) return console.log(JSON.stringify({ facts: found, proposals }, null, 2));
  const text = report(project, found, proposals, signals, today);
  if (!values.write) return console.log(text);
  if (isTaken(join(project, values.write))) {
    console.error(`${values.write} exists and may contain your notes. Compare it with this output and update it by hand:\n\n${text}`);
    process.exitCode = 1;
    return;
  }
  try {
    createInside(project, values.write, text);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  console.log(`wrote ${values.write}: ${proposals.length} proposals`);
}
if (process.argv[1]?.endsWith('radar.mjs')) main();
