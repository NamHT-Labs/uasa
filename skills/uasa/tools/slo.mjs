#!/usr/bin/env node
// The arithmetic of a service level objective: how much failure the target allows, and when to wake somebody.
// The alerting windows and budget shares are those of the Site Reliability Workbook, chapter 5.

import { parseArgs } from 'node:util';

const ALERTS = [
  { action: 'page', share: 0.02, long: 1, short: '5 minutes', span: '1 hour' },
  { action: 'page', share: 0.05, long: 6, short: '30 minutes', span: '6 hours' },
  { action: 'ticket', share: 0.1, long: 72, short: '6 hours', span: '3 days' },
];

export function budget(target, { days = 30, perHour } = {}) {
  if (!(target > 0 && target < 100)) throw new Error('The target is a percentage below 100, such as 99.9. A target of 100 allows no failure and no change');
  if (!(days >= 1 && days <= 366)) throw new Error('The window is 1 to 366 days');
  if (perHour !== undefined && !(perHour > 0)) throw new Error('--per-hour is the number of requests in an hour');
  const allowed = (100 - target) / 100;
  const alerts = ALERTS.map(({ share, long, ...alert }) => {
    // Below 1 an alert would fire while the objective is being met: that matters for windows shorter than 30 days.
    const burn = Math.max(1, (share * days * 24) / long);
    const ratio = burn * allowed;
    return {
      ...alert,
      share: (burn * long) / (days * 24),
      burn,
      ratio,
      emptyAfterDays: days / burn,
      ...(perHour !== undefined && { failures: Math.ceil(ratio * perHour * long) }),
    };
  });
  return {
    target,
    days,
    minutesDown: allowed * days * 24 * 60,
    ...(perHour !== undefined && { failedRequests: Math.floor(Number((allowed * perHour * 24 * days).toFixed(6))) }),
    alerts,
  };
}

const round = (value) => Number(value.toPrecision(3));
const duration = (minutes) => (minutes >= 180 ? `${round(minutes / 60)} hours` : `${round(minutes)} minutes`);

export function report({ target, days, minutesDown, failedRequests, alerts }) {
  const lines = [`Objective ${target} % over ${days} days`, `Error budget: ${duration(minutesDown)} of complete failure${failedRequests === undefined ? '' : `, or ${failedRequests} failed requests`}`, '', 'Alert when the share of failed requests is above the limit in the long AND in the short window:'];
  for (const { action, ratio, span, short, share, emptyAfterDays, failures } of alerts) {
    if (ratio >= 1) {
      lines.push(`  ${action.padEnd(6)} cannot fire: more than every request would have to fail in ${span}`);
      continue;
    }
    lines.push(`  ${action.padEnd(6)} above ${round(ratio * 100)} % over ${span} and ${short}: ${round(share * 100)} % of the budget is gone, all of it after ${round(emptyAfterDays)} days`);
    if (failures !== undefined && failures < 10) lines.push(`         ${failures} failed requests are enough: too little traffic for this alert. Probe the service yourself, or count over longer`);
  }
  return lines.join('\n');
}

function main() {
  const usage = 'Usage: node slo.mjs <target in percent> [--days 30] [--per-hour <requests>] [--json]';
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: { days: { type: 'string' }, 'per-hour': { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
    if (values.help || positionals.length !== 1) {
      process.exitCode = values.help ? 0 : 2;
      return console.log(usage);
    }
    const result = budget(Number(positionals[0]), { ...(values.days && { days: Number(values.days) }), ...(values['per-hour'] && { perHour: Number(values['per-hour']) }) });
    console.log(values.json ? JSON.stringify(result, null, 2) : report(result));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

if (process.argv[1]?.endsWith('slo.mjs')) main();
