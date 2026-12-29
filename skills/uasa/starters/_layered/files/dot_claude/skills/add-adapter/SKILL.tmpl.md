---
name: add-adapter
description: Connects this project to something outside it, such as a database, an API, a queue or a mail service. Use when replacing the in-memory repository with a real database or integrating an outside service.
argument-hint: "[the system to connect]"
---

Connect: $ARGUMENTS

1. Read `docs/ARCHITECTURE.md` and the interface the new class has to satisfy. If there is none, define it in the words of the business, without the vendor's names.
2. A database or service that the project does not use yet is hard to reverse: run `/record-decision` first and let the user confirm it.
3. Turn the tests of the in-memory class into one shared set and run it against both, so that they behave the same: not found, duplicates, order, two writers at once.
4. Write it next to the in-memory one, in the folder for repositories or services. Translate the vendor's types and errors there; nothing of the vendor passes the interface. Give every network call a timeout. A database entity of an ORM is mapped to the entity of the module, unless the team decides to use one class for both and records it.
5. Read settings through the existing configuration, add them to `.env.example`, and choose the class only in the place where the application is assembled. Keep the in-memory one for tests.
6. Run `{{cmd.check}}`. Report how to start the outside system locally, and what was not tested against the real one.
