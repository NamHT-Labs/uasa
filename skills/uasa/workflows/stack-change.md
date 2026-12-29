# Adding, replacing or upgrading a technology

**Goal:** the new part carries its load, the old one is gone, and there was a way back at every moment.
Database, login, queue, cache, search, payment, mail, observability, containers, CI, framework upgrade, another language.

## 1. Is it needed?

Which requirement or problem pays for it? Would something that is already there do, such as a table as a queue, or the search of the database? If the choice is open, decide first, with a record: [04-architecture.md](04-architecture.md), steps 1 to 4. Count what it costs to *run*: backups, updates, alarms, a bill, somebody who knows it.

## 2. Look it up, do not remember it

Read the current official documentation and change log for the exact versions in use. Note the page and the date. Check that the versions fit together, that the project is maintained, its licence, and known faults. Knowledge from memory about versions, options and defaults is out of date more often than not.

## 3. Prepare the place

- **An interface of your own**, in the words of the project, between the code and the product. Its types and errors do not pass.
- **Settings** from the environment, checked at the start, in the example file. Secrets never in the repository.
- **Local start** with one command, the same product and version as in production.
- **Tests** that run against the real thing in a container. If an old and a new implementation exist, the *same* tests run against both.

## 4. By kind

| | Path | Watch |
|---|---|---|
| **Add** | interface → adapter → one use → the rest | what happens when it is down: timeout, what the user sees, alarm |
| **Replace** | interface around the old → new behind it → both side by side, compare → switch → remove the old | data: copy, compare numbers and samples, write to both only as long as necessary |
| **Upgrade** | read every change log between the two versions → one major version at a time → official conversion tools → checks after each | warnings first, then removed functions; what depends on it |
| **Security-relevant** (login, payment, keys) | tested libraries and providers, never your own cryptography | [security-baseline.md](../governance/security-baseline.md), the second user, exchange of keys |

Do not mix: the upgrade is one change, tidying up is another.

## 5. Prove it

- The checks of the project, before and after, with the same result.
- The new part really is used: a request through the whole system, a look into the store.
- **Take it away:** stop it while the application is running. Does the user see something useful? Does it recover by itself?
- The way back was tried once, before anybody relies on the new one.
- Speed and memory, if that was the reason: measured before and after.

Production data, switching over and deleting the old are gate G5: exactly what, how many, the way back, an explicit yes.

## 6. Finish

Remove the old package, settings, containers and documentation; two half ways are worse than either. Record the decision, how to start, operate and restore it. Say what was not tried against the real service.
