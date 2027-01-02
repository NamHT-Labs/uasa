# Architecture: {{pattern}}

A question comes in, a language model proposes an answer from your own documents, and **code decides whether anybody sees
it**. The model can be wrong and can be talked into things by any text it reads. So it gets only what this person may
read, it can do nothing but write, and its reply is checked before it leaves the application.

It is one call and no agent: the model chooses no tools and takes no steps. Start here, and go further only when the
evals show that this is not enough.

```text
src/
  main.ts                start and clean stop; chooses the model by its name
  app.ts                 assembles modules and chooses adapters
  config/                environment variables, checked at the start
  shared/                AppError, its translation to HTTP, who is asking; knows no module
  modules/<name>/
    index.ts             the only file other code may import
    domain/              pure rules: when is a reply good enough, what are the limits
    application/         use cases, and the ports they need
    infrastructure/      adapters: the model, the search, the store for limits
    prompts/             the text for the model, with a version
    http/                schemas and routes
knowledge/               your documents: everyone/ for all, only/<user>/ for one person
evals/                   questions with the right answer, and a program that counts
test/                    tests; they use a fake model, cost nothing and need no key
```

## Who may import whom

| Layer | May import | Must not import |
|---|---|---|
| `domain` | `shared/app-error.ts` | every other layer, the SDK of the model, Fastify, Zod, Node.js |
| `application` | `domain` | `infrastructure`, `prompts`, `http`, the SDK, Fastify |
| `infrastructure` | `application`, `domain`, `prompts` | `http`, Fastify |
| `http` | `application`, `domain` | `infrastructure`, `prompts`, the SDK |
| another module, `evals` | its `index.ts` | anything deeper |
| `shared`, `config` | each other | `modules` |

No layer imports its own `index.ts`, which has the adapters, nor `app.ts`, `main.ts` or `config`. A new folder in `src`
reaches a module through its `index.ts` only, and `import()` is not used, since no border rule sees it.

`eslint.config.mjs` enforces this. Change both together, with a decision record.

## A question, step by step

1. `http` finds out who asks and checks the form.
2. The question is counted.
3. The library returns at most five passages this person may read. None? Then the answer is "I do not know", and no call is paid.
   Otherwise the most tokens this question can use are reserved **before** the model is asked, so that many questions at the
   same moment cannot pass the limit together. What was not used is given back.
4. The model gets passages and question as JSON, and has to reply in a fixed form with quotes.
5. `checkDraft` compares every quote with the passages, word for word. An invented quote, a link or markup, also inside a
   real quote: "I do not know". So a passage with an address in it cannot be quoted at that place.
6. Person, outcome, tokens and time are logged. The question and the answer are not.

## What stops what

| Danger | Stopped by | Test |
|---|---|---|
| an instruction hidden in a document or a question | no tools, no links, quotes must be real | `assistant-service.test.ts`: a model that obeys everything |
| data of somebody else | the search, before the model sees anything | the same |
| an invented answer | quotes compared with the passages | `answer.test.ts` |
| a true quote with a wrong conclusion | **only the evals**, no code can see it | `npm run eval` |
| a false document | nothing here. Whoever may write to `knowledge/` decides what is true | - |
| a bill | limits for each person and day; a limit at the provider as well | `answer.test.ts` |
| the provider is down, refuses, or replies with nonsense | an answer that says so | `anthropic-model.test.ts` |

If the SDK repeats a call because the time was up, only the second one is counted. The limit at the provider is the one
that always holds. Show answers and quotes as plain text: some interfaces turn `example.com` into a link by themselves.

## Which model?

`MODEL=search-only` uses none: it answers with the best sentence from the documents. It is the measure for every model.
In the evals that come with this project it passes all cases that protect people and 3 of 7 of the others.

```sh
npm run eval                                        # free
MODEL=claude-opus-5-6 npm run eval -- --runs 3      # costs money: 13 questions, 3 times
```

Compare models and prompts with your own questions, not with these. Look at the failures, not only at the number, and
write each result down with model, prompt version and date. The tests check the program that counts; no result of a real
model comes with this project.

To run with a model, sign in with `ant auth login` or set `ANTHROPIC_API_KEY`
([ant CLI](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)). Another provider is one more class
behind `LanguageModel`.

## Before real people use it

- What may be sent to a provider, and how long may it be kept there? Claude Opus 5.6, for example, needs a retention of 30
  days. Ask somebody who is responsible for data protection.
- People have to know that a machine answers, see the quotes, and be able to reach a person.
- Limits are kept in memory. With several processes, put them into a shared store: skill `/add-adapter`.
- Replace the access tokens in `ACCESS_TOKENS` by the login of your application.
- Decide who reads a sample of real answers, how often, and where complaints arrive.
