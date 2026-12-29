# How reliable it has to be

**Goal:** an agreed number for "good enough", alerts that wake somebody only when users are hurt, and time to make it better.
**Not this page:** something is broken now → [operate.md](operate.md). The pipeline → [devops.md](devops.md).

## 1. What do users need to work?

Name the few things a user does (log in, book, pay). For each, one or two measurements from the **user's** side, called SLIs: the share of requests that succeed, the share answered fast enough (a percentile, never the mean), for data also whether it is correct and fresh.

## 2. The objective

An SLO is a target for an SLI over a window, such as "99.9 % of bookings succeed, over 30 days" ([Google SRE](https://sre.google/sre-book/service-level-objectives/)). Without a consequence it is an SLO; with one in a contract it is an SLA.

- Not 100 %. What is left is the **error budget**, and it is there to be spent on changes.
- Not from today's numbers: from what users notice. Start loose, tighten later. Keep it few.
- Say what happens when the budget is used up, and who decides. Without that it is decoration.
- The numbers are a decision of the owner. Propose, show the price (`99.9 %` is 43 minutes a month, `99.99 %` is 4), and record the choice with the [template](../templates/slo.md).

## 3. Alerts

Compute, do not estimate:

```sh
node <UASA home>/tools/slo.mjs 99.9 --days 30 --per-hour 500
```

It follows the [workbook](https://sre.google/workbook/alerting-on-slos/): page when 2 % of the budget burns in 1 hour or 5 % in 6 hours, open a ticket at 10 % in 3 days, each with a short window too, so that the alert stops when the fault does.

- A page is for something urgent, user-visible, that a person can act on now. Everything else is a ticket or a dashboard.
- Alert on symptoms. A cause alone ("CPU high") wakes people for nothing.
- Each page links to what to do first.
- Little traffic makes these alerts nervous: probe the service yourself, or count over longer.
- Watch the [four signals](https://sre.google/sre-book/monitoring-distributed-systems/): latency (of failures separately), traffic, errors, saturation.

For scheduled work, alert when it did **not** run.

## 4. Too many alerts, too much hand work

List the alerts of the last weeks: for each, what did somebody do? Nothing → delete or make it a ticket. The same commands every time → that is [toil](https://sre.google/sre-book/eliminating-toil/): manual, repeated, no lasting value, growing with the service. Count it; Google keeps it under half of an SRE's time. Automate the most frequent first, with a way to stop the automation.

## 5. Capacity and failure

- Which part is full first, at which load? Measure with a load test in a copy, not in production, never without a yes.
- For each dependency: what do users see when it is slow, not only when it is gone? Timeouts, limits, refusing early.
- Practise one failure, and restore one backup.

## Result

The SLIs with where they are measured, the SLOs and what follows when the budget is gone, the alerts with their computed limits, and what is **not** measured yet. Numbers that nobody agreed to are marked as proposals.
