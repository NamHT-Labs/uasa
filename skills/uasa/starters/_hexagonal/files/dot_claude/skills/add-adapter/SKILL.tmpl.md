---
name: add-adapter
description: Connects this project to something outside it, such as a database, an API, a queue or a mail service, behind a port. Use when replacing the in-memory repository with a real database or integrating an outside service.
argument-hint: "[the system to connect]"
---

Connect: $ARGUMENTS

1. Read `docs/ARCHITECTURE.md` and the port the adapter has to satisfy. If there is none, define it in the application layer in the words of the business, without the vendor's names.
2. A database or service that the project does not use yet is hard to reverse: run `/record-decision` first and let the user confirm it.
3. Turn the tests of the in-memory adapter into one shared set and run it against both adapters, so that they behave the same: not found, duplicates, order, two writers at once.
4. Write the adapter in `infrastructure`. Translate the vendor's types and errors there; nothing of the vendor passes the port. Give every network call a timeout.
5. Read settings through the existing configuration, add them to `.env.example`, and choose the adapter only in the place where the application is assembled. Keep the in-memory adapter for tests.
6. Run `{{cmd.check}}`. Report how to start the outside system locally, and what was not tested against the real one.
