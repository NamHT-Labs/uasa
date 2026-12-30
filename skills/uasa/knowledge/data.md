# Data

## Which store?

Begin with a relational database. It handles rules, reports and questions nobody has thought of yet. Add another store for a need you can measure.

| Need | Kind | Price |
|---|---|---|
| Rules, relations, reports | relational | a schema that has to be migrated |
| Documents read and written as a whole, with changing fields | document, or a JSON column in the relational one | rules between documents are your job |
| Full-text search, facets | search index, fed from the main store | it is late; it can be rebuilt |
| Very fast repeated reads, sessions, limits | cache or key-value | wrong data for a while; needs a plan for deleting |
| Measurements over time | time series, or partitioned tables | other queries are weak |
| Paths through many relations | graph | another system to run; try recursive queries first |
| Files | object storage, with the reference in the database | two places that must agree |
| Questions over years of data | a separate analytical store | copies, delay |

Each piece of data has **one** owner. Everything else is a copy that knows how it is refreshed.

## Making a rule impossible to break

| Rule | What enforces it | What does not |
|---|---|---|
| Exists, has a value | foreign key, not null, check | a check in the form |
| Unique | unique index | search first, insert if nothing was found |
| Unique **among the active ones** | a partial unique index; where there is none (MySQL), a generated column that is empty for inactive rows, in the unique index | a unique index over all rows, when cancelled ones stay |
| Ranges must not overlap | an exclusion constraint (PostgreSQL); otherwise one row per fixed slot with a unique index, or locking the parent row (`SELECT ... FOR UPDATE` on the doctor) as the **first** statement of the transaction and checking after it | a unique start time, when lengths differ; checking inside a transaction without the lock |
| Never below zero | check constraint, and one statement that changes and tests: `UPDATE ... SET n = n - 1 WHERE n >= 1` | read, calculate, write |
| No lost change | a version column in the condition of the update, or a lock | "last one wins", unless somebody chose it |
| Once only, although sent twice | a unique idempotency key, stored in the same transaction | remembering it in the process |

**Always check:** rows that stay after "delete" or "cancel"; empty values in unique indexes (several are usually allowed); upper and lower case; and the isolation level: at the usual default, two transactions can each check, both see nothing, and both write.

## Modelling

- Keys: a number or a time-ordered unique identifier. If it is visible outside, it must not be guessable. Never use a phone number, mail address or name as a key.
- Time: store the moment in UTC, **and** the time zone of the place when people plan by the wall clock. An appointment at nine stays at nine when the clocks change.
- Money: whole numbers in the smallest unit, or exact decimals, with the currency.
- States: one column with allowed values, not five booleans.
- History: who changed what and when, if somebody will ask. A table is enough.
- Personal data: as little as possible, in few places, with a date on which it goes.

## Changing a live schema

Expand, move, contract (above). `tools/migration-check.mjs` names the statements below in the files of a project. And know what locks:

- **PostgreSQL** ([ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)): many changes lock the whole table. Add a constraint as `NOT VALID` and validate it later; build indexes `CONCURRENTLY` and check that the build did not leave an invalid one; set a `lock_timeout`, so that a waiting change does not block everybody behind it.
- **MySQL** ([online DDL](https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-operations.html)): some changes, such as a new column type, copy the table and block writes. Ask for the cheap way explicitly (`ALGORITHM=INSTANT` or `INPLACE`), so that it fails instead of copying.
- Fill new columns in small batches, not in the migration.

## Indexes

For queries that exist: columns with equality first, then the range or order. Foreign keys that are searched. Every index makes writing slower. Look at the plan with a realistic amount of data; with a hundred rows every query is fast.

## Transactions

Short, without calls to other systems inside. Take locks in the same order everywhere. A deadlock or a serialisation failure is normal: repeat the whole transaction, a few times.

## Changing the schema while it runs

*Expand, move, contract:* add the new, write both, fill the old rows in small batches, read the new, stop writing the old, remove it. Each step is a release that can be taken back. Know which steps lock the table in your database. Before removing: a backup that has been restored once.
