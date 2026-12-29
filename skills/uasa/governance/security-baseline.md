# Security baseline

The least for anything other people can reach. Leave out a line only with a reason in `security.md`. For higher risk, add what the threat walk finds.

**Access**
- [ ] Everything is closed unless it was opened on purpose.
- [ ] Rights are checked on the server for each request, for the role *and* the object.
- [ ] Administrators have their own accounts with a second factor. No shared accounts.
- [ ] Sessions, links and keys end, and can be withdrawn.

**Input and output**
- [ ] Each input has a type, a length and allowed values, checked at the border.
- [ ] Queries and commands take parameters. HTML is escaped by the framework.
- [ ] Uploads: size, real type, a new name, stored outside the program.
- [ ] Errors tell strangers nothing about the inside.
- [ ] Limits on login, codes, sending messages and everything expensive.

**Data**
- [ ] TLS everywhere. Storage and backups encrypted.
- [ ] No secrets or personal data in code, logs, URLs or test systems.
- [ ] Every kind of personal data has a purpose and an end date.
- [ ] Each service has its own database user with only the rights it needs.

**Operation**
- [ ] Dependencies are locked and watched for known faults.
- [ ] Changes to rights, logins and access to sensitive data are recorded.
- [ ] A backup was restored successfully, and the date is known.
- [ ] Somebody receives the alarms, and knows the first step.
