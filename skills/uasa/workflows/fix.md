# Fixing a fault

**Goal:** the reported problem is gone because its cause is gone, and a test notices if it comes back.
**Not this page:** users cannot work right now → [operate.md](operate.md) first. The software does what it was built to do and somebody wants something else → [feature.md](feature.md).

## 1. What is wrong, exactly?

Expected and actual, with an example: which input, which user, since when, always or sometimes. A fix proposed in the report ("just add one there") is an explanation to test, not the task.

## 2. See it happen

Find the shortest way to the wrong result, best as a test. If you cannot reproduce it, say so, and ask for what is missing (the data, the time, the version) or add a log line that would tell. **Do not fix what you have not seen or cannot explain.** A guess that changes code is a second fault.

## 3. Find the cause

- Follow the value from where it enters to the **first** place where it is wrong. That is often not where somebody noticed it.
- What changed? `git log` of the files on the way; `git bisect` when it worked before and the change is not obvious.
- One explanation at a time, with what you would see if it were false. It has to explain **every** symptom, also the ones that do not fit.

## 4. Make the test red

A test on the lowest level that can see the fault. Run it and read why it fails: the reason has to be the fault, not a typo or a missing import.

## 5. Fix the cause, and only that

- The smallest change that removes it. No tidying on the side: it hides the fix from the reviewer.
- **Search for the same mistake elsewhere:** other callers of the function, copies of the code, the other direction (import as well as export). Fix what has the same cause, list the rest.
- Not a fix: catching the error and carrying on, a retry or a wait that hides a race, a special case for the reported input, a weaker test.
- If the cause is a wrong rule or design, say so: that is a decision for its owner.

## 6. Prove it

1. The new test is green. Take the fix out for a moment: it is red again.
2. All checks of the project, output quoted.
3. The steps of the report, once more, the way the user does them.

## 7. What the fault left behind

Wrong rows, messages sent twice, money counted wrong: the code fix repairs none of it. Say what may be affected and how to find it. Changing that data is a step of its own, with the exact command, the number of rows, a way back and a **yes** for this step.

**Report:** the cause with its evidence, the change, the test that was red, other places with the same mistake, affected data, and what you did not run.
