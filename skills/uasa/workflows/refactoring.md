# Refactoring an existing project

**Goal:** the next change gets cheaper, and nobody outside notices that anything happened.
**Knowledge:** [principles.md](../knowledge/principles.md), [testing.md](../knowledge/testing.md). If the project or organisation has its own standard for refactoring, that one comes first.

Refactoring changes structure, not behaviour. A fault you find on the way is noted, not fixed in the same step; a new feature is another task.

## 1. Why, and where?

Ask what is expensive today: which kind of change takes too long, breaks things, or frightens people? "Clean" is no reason. Then look for the place with numbers instead of taste:

```sh
node <UASA home>/tools/hotspots.mjs <project folder>
```

It shows files that change often *and* are complicated, and files in different folders that always change together. Code that is ugly but never changes stays as it is.

## 2. Mode

| Mode | You deliver | You change |
|---|---|---|
| **Audit** | findings with evidence, P0 to P3 | nothing |
| **Plan** | target, steps, checks for each step | nothing |
| **Refactor** | small finished steps | structure, within the present stack |

Without a clear order, audit and plan first and show them. Replacing a framework or language is no refactoring: [stack-change.md](stack-change.md).

P0 data loss, open door, outage · P1 wrong results, rules that can be bypassed · P2 expensive changes · P3 the rest.

## 3. Baseline

Before the first change: `git status` clean or the user's changes understood; build, tests, linter and types run, results written down as **PASS**, **FAIL** or **NOT VERIFIED**. What is red now was red before you.

## 4. A net before the jump

For the part you will touch, fix the present behaviour with **characterisation tests**: call it from outside with typical, empty and extreme input, and write down what comes out, *even if it looks wrong*. Behaviour that looks like a fault becomes a question to the user, not a correction. Prove the net: change one line in the code on purpose. Does a test notice? If not, there is no net.

If it cannot be tested, the first step is the smallest cut that makes it testable: hand in the clock, the database, the network from outside.

## 5. Steps

One idea for each step, minutes to hours, green after each, a commit of its own if the user wants commits. Usual order, from safe to bold:

1. remove what is proven dead: no caller, no route, no configuration, no schedule, nothing by reflection
2. names in the words of the business
3. separate decisions from input and output, so that rules can be tested alone
4. bring together what always changes together; separate what changes for different reasons
5. turn a dependency around with an interface, where a border to the outside is
6. a border around a module: one entry, checked by a tool

To replace a large part, let old and new live side by side: a border around the old, the new behind it, compare both with real input, switch over, remove the old. Callers you do not control keep their interface.

Data and public interfaces have their own rules: [09-evolution.md](09-evolution.md).

## 6. Stop

When the reason from step 1 is gone. Repeat the measurement or the change that used to hurt, and show the difference. If a step turns out larger than planned, go back to the last green state and cut it smaller.

## Report

What hurt and what is better now, with numbers; each step and its check, before and after; the behaviour that looked wrong; what is still open. Nothing is "unchanged" without a check that says so.
