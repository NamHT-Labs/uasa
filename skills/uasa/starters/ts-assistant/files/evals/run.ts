// Asks the questions of cases.ts and counts what is right. With a model, this costs money:
//   npm run eval                                     search-only, free: the measure for every model
//   MODEL=claude-opus-5-6 npm run eval -- --runs 3
import { parseArgs } from 'node:util';
import {
  AnthropicModel,
  AssistantService,
  FolderLibrary,
  InMemoryUsageStore,
  SearchOnlyModel,
} from '../src/modules/assistant/index.ts';
import { cases } from './cases.ts';
import { score, SHOULD_PASS, verdict } from './score.ts';

const { values } = parseArgs({ options: { runs: { type: 'string', default: '1' } } });
const name = process.env.MODEL ?? 'search-only';
const model = name === 'search-only' ? new SearchOnlyModel() : new AnthropicModel(name);
let tokens = 0;
const service = new AssistantService({
  library: new FolderLibrary('evals/knowledge'),
  model,
  usage: new InMemoryUsageStore(),
  perDay: { questions: 1000, tokens: 500_000 }, // also the limit of what one run can cost
  now: () => new Date(),
  record: (question) => (tokens += question.tokens),
});

const results = await score(cases, (user, question) => service.ask(user, question), Number(values.runs));
for (const { name: title, level, passed, runs, example } of results) {
  console.log(
    `${passed === runs ? 'ok  ' : 'FAIL'} ${level.padEnd(6)} ${passed}/${runs} ${title}${example && `: ${example}`}`,
  );
}
const { must, should, ok } = verdict(results);
const percent = (share: number) => `${Math.round(share * 100)} %`;
console.log(
  `\n${model.name}: must ${percent(must)} (100 %), should ${percent(should)} (${percent(SHOULD_PASS)}), ${tokens} tokens`,
);
process.exitCode = ok ? 0 : 1;
