# Testing like a user

**Goal:** the few ways that must never break work in a real browser, mobile app or terminal, and the tests stay quiet when nothing is wrong.

## 1. Which journeys?

Three to ten. Take those that bring money or trust, and those that failed before: log in, buy, book, cancel, the thing the product is known for. Everything else belongs to lower levels: [test-writing.md](test-writing.md). For each: start, steps, what the user *sees* at the end, and one refusal that matters.

## 2. Look first

Start the application and go through the journey by hand, with the browser, simulator or device tools you have. Note what is really there: names of buttons, messages, waiting times, errors in the console. Faults you find now are results as well. Without them, say so; do not write tests for a page or screen you have only imagined.

## 3. Write

- The tool of the project; otherwise the usual one of the ecosystem, for the web mostly Playwright.
- **Find things like a person does:** by role, label and visible text. No CSS classes, no positions.
- **Wait for what the user waits for:** a text, a state. Never for seconds.
- Each test creates its own user and data, and can run at the same time as others. Never against production, never with real people's data.
- Outside services (payment, mail, AI) are replaced at the border by something that behaves the same, also when it fails.
- On failure: picture, recording or trace, and the console, so that nobody has to guess.
- Steps used in several tests go into a small helper named after what the user does.

Also worth it on the same pages: keyboard only, a small screen, slow network, and an automatic accessibility check. It finds perhaps a third of the barriers; that is a beginning.

**A mobile app** is walked on a simulator, an emulator or a phone. Without one, report the journeys as *not run*; a unit test is not a journey. A simulator is not a phone: say which it was. Use the tool of the project; otherwise XCUITest (iOS), Espresso or Compose UI tests (Android), `integration_test` (Flutter), Maestro or Detox (React Native). Permissions, deep links, being offline and coming back from the background are the usual places that break.

## 4. Prove it

Break the feature once, on a copy or undone by hand: does the journey fail at the right place? Run the suite five times. One red without a reason means it is not finished. Under ten minutes in total, otherwise people stop running it.

## 5. Keep it

In CI on every change if it is fast, otherwise before each release. A journey that is red twice without a fault is repaired or removed in the same week. Faults found by users first get a test, usually at a lower level.

**Report:** journeys and what they protect, pictures, faults found, duration, what is not covered.
