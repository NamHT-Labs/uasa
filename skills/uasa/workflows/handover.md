# A change, ready for the person who reviews it

**Goal:** the reviewer spends their time where a mistake would hurt, instead of looking for that place.
**Needs:** a finished change, compared with the main branch. The project's checks can run.
**Write:** one page from the [template](../templates/change-note.md), as text for the pull request or in the chat.

You prepare the review. You do not do it, and you never approve your own work. To look for faults, use [08-verification.md](08-verification.md).

## 1. What is the change?

Read the task and the whole difference. Two purposes in one change, such as a feature and a clean-up: say so first and propose the cut. Nothing makes a review better than half the size.

## 2. Where is the risk?

```sh
node <UASA home>/tools/change-risk.mjs <project folder>
```

It ranks files by signs: rights, stored data, money, removed checks, weaker tests, things switched off. With a migration in the change, also run `tools/migration-check.mjs --since <main branch>`. Without Node.js, look for these signs yourself. Open **every** place it names and decide: real, or fine and why. Then add what no tool can see:

- a rule that now behaves differently, for whom, and whether anybody asked for it
- data that already exists and does not fit the new code
- callers that are not in this repository
- two at the same time, half finished, done twice
- what is *missing*: the second place that needed the same change

**At most three places** go on the page, worst first. A list of twelve is no help. For each: the line, what could be wrong there, and a question the reviewer can answer by looking.

## 3. What is proven?

1. Run the project's checks **now**, and quote the last lines.
2. For each rule that is new or different: name its test, and show that the test notices. Break the rule in the code for a moment, see the test fail with the right message, and put the rule back. Compare afterwards: the difference has to be the same as before.
3. Write down what you did **not** run, and why.

A test that was written after the code and never failed is a claim. Say which ones are.

## 4. Write the page

- First what it is for, in the words of the person who wanted it. Then the three places. The list of files is in the difference already.
- Behaviour as *before → now*, not as a story of your work.
- "I am not sure whether ..." is the most useful sentence on the page. No praise, no "comprehensive", no "should work".
- If a model wrote the code, say so, and say which parts nobody has read yet.
- How it is taken back, and what cannot be taken back (sent messages, converted data).

The page fits on one screen. Do not push, open or publish anything unless the user asked for it.
