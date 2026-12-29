# Coding standards

The project's own rules, its linter and the customs of its language come first. This fills the gaps, and is the basis for `coding-standards.md` in a full blueprint.

**Structure**
- Folders by what the software does, then by technical layer. A new developer sees from the names what the business is.
- Dependencies point towards the rules of the business, without circles. A tool checks it in the build.
- A module offers a small public side. Others use only that.
- "Common" and "utils" stay small and know nothing about the business.

**Code**
- Names in the words of the glossary.
- Rules as functions that take values and return values. Time, chance and the outside world come in from outside.
- Expected failures are part of the result or a typed error with a stable code. Unexpected ones stop the operation, are recorded once, and reach the user without details. No empty `catch`.
- Check input at the border and trust it inside.
- No abstraction with a single user, except at a border to something outside.
- Comments say why. What the code does is told by the code.

**Changes**
- One purpose per change, as small as possible, tests included. Tidying is a change of its own.
- Existing behaviour stays unless changing it is the task.
- A new dependency needs a reason, a look at who maintains it, and at its licence.
- What was not run is not finished.
