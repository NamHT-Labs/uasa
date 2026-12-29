# Security

Effort follows risk: what is worth stealing or breaking here, who would, and what would it do to people?

## Threats for each entry point

| Ask | Typical answer in the design |
|---|---|
| Can somebody pretend to be another? | proven login, second factor for powerful accounts, sessions that end |
| Can somebody change what is not theirs? | a check on the object at every request; signed messages |
| Can somebody deny it afterwards? | a log of who did what, that they cannot change |
| Can somebody see too much? | only the needed fields; no data in URLs, logs, errors |
| Can somebody stop the service? | limits per caller, on size and on time |
| Can somebody gain rights? | rights only from the server, never from the request |

## The faults that really happen

- **Access to other people's objects.** Every query contains the person or the tenant. Test it with a second user.
- **Injection.** Parameters, never glued strings: SQL, shell, paths, templates, HTML, prompts for language models.
- **Weak login.** Limits on attempts, slow password hashes (argon2id, scrypt or bcrypt), the same answer for a wrong name and a wrong password, no home-made cryptography.
- **Cross-site scripting and request forgery.** Escape by the framework, a content security policy; `SameSite` cookies and tokens for changes.
- **Server-side request forgery.** The server fetches an address from a user: allow only known targets, block internal ones.
- **Secrets.** Not in code, images, logs or browser code. A place to manage them, a way to exchange each one, a scan in the build.
- **Dependencies.** Locked versions, automatic notice of known faults, few of them.
- **Open defaults.** Debug mode, sample accounts, public storage, admin pages on the internet.

## Against what to check

- [ASVS 5.0](https://asvs.owasp.org/) is a list of requirements in three levels: choose a level and name it, so that "secure" means something.
- The [OWASP Top 10](https://top10.owasp.org/) (2025) is what to walk through before a release; new on top are failures of the supply chain and mishandled errors.
- A threat model has the data flows and the borders of trust, and changes when the design does.
- Supply chain: lock file in Git, updates proposed by a bot, an audit of dependencies and a scan for secrets in the pipeline. Use existing scanners.

## Links and codes instead of a login

"Manage your booking" links are passwords. They are long and random, stored as a hash, valid for one purpose and a limited time, and useless after use where possible. They do not appear in logs or analytics. The page behind them shows as little as possible, because text messages are read by others. Codes by text message need a limit on attempts *and* on sending.

## Personal and other sensitive data

- Collect what a requirement needs. A field "to be safe" is a risk.
- Encrypt in transit always; at rest by default; particularly sensitive fields once more, with keys kept elsewhere.
- Few people can see it, and it is recorded who did. Test systems get invented data.
- Every kind of data has a date on which it is deleted, in backups too.
- Which law applies (health, payment, children, employees, place) is a question for somebody qualified. Put it on the list of open questions early: it can change the design. What to design for it: [privacy.md](privacy.md).

## Language models inside the product

Text from users, documents and web pages can contain instructions. The model gets no right the current user does not have; actions with an effect are confirmed or limited; its output is untrusted input for the next step. Record prompts and answers only as far as data protection allows.

## When it happens anyway

Who notices, how, and whom do they call? Which keys are exchanged first? Which logs exist, and for how long? One page written on a quiet day is worth more than any tool.
