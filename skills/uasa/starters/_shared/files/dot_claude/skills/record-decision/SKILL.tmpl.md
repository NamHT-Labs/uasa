---
name: record-decision
description: Writes an architecture decision record in {{decisions}}. Use when a choice is hard to reverse or will be questioned later, such as a database, an outside service, a framework, or a changed architecture rule.
argument-hint: "[the decision]"
---

Record the decision: $ARGUMENTS

1. Read the records in `{{decisions}}`. If this one replaces an earlier one, set that record's status to `replaced by N`; never rewrite its text.
2. Take the next free number, `NNNN-short-title.md`, and the headings of `template.md` in that folder or, if there is none, of the latest record.
3. Fill it with facts from this project and the conversation. Under *Options*, list only what was really considered. Leave a gap visible instead of inventing a reason.
4. Keep it to one page, and set the status to `proposed` unless the user has already decided.
