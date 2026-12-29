// Checks a description before anything is drawn, and says what to change.

import { KINDS, TONES } from './theme.mjs';

export const TYPES = ['architecture', 'workflow', 'dataflow', 'states', 'erd', 'sequence', 'timeline'];
const FIELDS = {
  top: ['type', 'title', 'subtitle', 'language', 'direction', 'legend', 'groups', 'nodes', 'edges', 'participants', 'steps', 'lanes', 'unit'],
  node: ['id', 'label', 'sub', 'kind', 'group', 'detail', 'focus', 'columns'],
  edge: ['from', 'to', 'label', 'tone', 'fromMany', 'toMany'],
  group: ['id', 'label'],
  participant: ['id', 'label', 'sub', 'kind'],
  message: ['from', 'to', 'label', 'kind', 'tone'],
  frame: ['frame', 'label', 'steps', 'else'],
  branch: ['label', 'steps'],
  note: ['note', 'over'],
};

export function specProblems(spec) {
  const found = [];
  const say = (text) => found.push(text);
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return ['the file has to contain one object'];
  const known = (value, fields, where) => Object.keys(value).filter((key) => !fields.includes(key)).forEach((key) => say(`${where}: unknown field "${key}". Known: ${fields.join(', ')}`));
  const text = (value, where, max) => {
    if (typeof value !== 'string' || !value.trim()) say(`${where} is missing`);
    else if (value.length > max) say(`${where} is too long (${value.length} characters, at most ${max}): "${value.slice(0, 40)}..."`);
  };
  const kind = (value, where) => value !== undefined && !Object.hasOwn(KINDS, value) && say(`${where}: unknown kind "${value}". Known: ${Object.keys(KINDS).join(', ')}`);
  const tone = (value, where) => value !== undefined && !Object.hasOwn(TONES, value) && say(`${where}: unknown tone "${value}". Known: ${Object.keys(TONES).join(', ')}`);
  const unique = (list, where) => {
    const seen = new Set();
    for (const { id } of list) {
      if (typeof id !== 'string' || !id) say(`${where} without an id`);
      else if (seen.has(id)) say(`${where} "${id}" exists twice`);
      seen.add(id);
    }
    return seen;
  };

  known(spec, FIELDS.top, 'top level');
  if (!TYPES.includes(spec.type)) return [...found, `type has to be one of ${TYPES.join(', ')}`];
  text(spec.title, 'title', 90);
  if (spec.subtitle !== undefined) text(spec.subtitle, 'subtitle', 260);
  if (spec.legend !== undefined && spec.legend !== false && (typeof spec.legend !== 'object' || spec.legend === null)) say('legend has to be false, or an object with own names for kinds and tones');
  if (spec.direction !== undefined && !['right', 'down'].includes(spec.direction)) say('direction has to be right or down');

  if (spec.type === 'sequence') {
    const people = Array.isArray(spec.participants) ? spec.participants : [];
    if (people.length < 2) say('a sequence needs at least two participants');
    if (people.length > 8) say(`${people.length} participants are too many to read; at most 8`);
    const ids = unique(people, 'participant');
    people.forEach((p) => [known(p, FIELDS.participant, `participant "${p.id}"`), text(p.label, `label of "${p.id}"`, 50), kind(p.kind, `"${p.id}"`)]);
    let count = 0;
    const walk = (steps, where) => {
      if (!Array.isArray(steps) || steps.length === 0) return say(`${where} has no steps`);
      steps.forEach((step, i) => {
        const at = `${where}, step ${i + 1}`;
        if (!step || typeof step !== 'object') return say(`${at} has to be an object`);
        if (step.frame !== undefined) {
          known(step, FIELDS.frame, at);
          if (!['alt', 'opt', 'loop', 'par'].includes(step.frame)) say(`${at}: frame has to be alt, opt, loop or par`);
          text(step.label, `${at}: label`, 70);
          walk(step.steps, at);
          (step.else ?? []).forEach((branch, b) => [known(branch, FIELDS.branch, `${at}, else ${b + 1}`), branch.label !== undefined && text(branch.label, `${at}, else ${b + 1}: label`, 70), walk(branch.steps, `${at}, else ${b + 1}`)]);
        } else if (step.note !== undefined) {
          known(step, FIELDS.note, at);
          text(step.note, `${at}: note`, 160);
          (step.over ?? []).forEach((id) => ids.has(id) || say(`${at}: nobody is called "${id}"`));
        } else {
          count++;
          known(step, FIELDS.message, at);
          for (const end of ['from', 'to']) if (!ids.has(step[end])) say(`${at}: ${end} "${step[end]}" is no participant`);
          text(step.label, `${at}: label`, 90);
          if (step.kind !== undefined && !['call', 'return', 'async'].includes(step.kind)) say(`${at}: kind has to be call, return or async`);
          tone(step.tone, at);
        }
      });
    };
    walk(spec.steps, 'sequence');
    if (count > 28) say(`${count} messages are too many for one picture; at most 28. Draw the detail separately`);
    return found;
  }

  if (spec.type === 'timeline') {
    if (!Array.isArray(spec.lanes) || spec.lanes.length === 0) return [...found, 'a timeline needs lanes'];
    const values = [];
    spec.lanes.forEach((lane, l) => {
      text(lane.label, `lane ${l + 1}: label`, 50);
      kind(lane.kind, `lane ${l + 1}`);
      if (!Array.isArray(lane.items) || lane.items.length === 0) return say(`lane "${lane.label}" is empty`);
      lane.items.forEach((item) => {
        text(item.label, `an item in "${lane.label}"`, 60);
        kind(item.kind, `"${item.label}"`);
        const ends = item.at !== undefined ? [item.at] : [item.from, item.to];
        if (ends.some((v) => typeof v !== 'number' && !/^\d{4}-\d{2}-\d{2}$/.test(v ?? ''))) say(`"${item.label}" needs from and to, or at: numbers or dates such as 2026-01-31`);
        else if (ends.length === 2 && !(ends[0] < ends[1])) say(`"${item.label}" ends before it begins`);
        values.push(...ends);
      });
    });
    if (new Set(values.map((v) => typeof v)).size > 1) say('use either numbers or dates, not both');
    return found;
  }

  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  if (nodes.length === 0) return [...found, 'nodes are missing'];
  if (nodes.length > 24) say(`${nodes.length} boxes are too many to read; at most 24. Draw an overview and one detail for each area`);
  const ids = unique(nodes, 'node');
  const groups = unique(spec.groups ?? [], 'group');
  (spec.groups ?? []).forEach((g) => [known(g, FIELDS.group, `group "${g.id}"`), text(g.label, `label of group "${g.id}"`, 40)]);
  const used = new Set(nodes.map((n) => n.group));
  groups.forEach((id) => used.has(id) || say(`group "${id}" is empty`));
  nodes.forEach((n) => {
    known(n, FIELDS.node, `node "${n.id}"`);
    text(n.label, `label of "${n.id}"`, 60);
    if (n.sub !== undefined) text(n.sub, `sub of "${n.id}"`, 90);
    kind(n.kind, `"${n.id}"`);
    if (n.group !== undefined && !groups.has(n.group)) say(`"${n.id}" is in the group "${n.group}", which does not exist`);
    if (spec.type === 'erd' && !(Array.isArray(n.columns) && n.columns.length > 0 && n.columns.every((c) => c.name))) say(`table "${n.id}" needs columns with a name`);
    if (n.columns?.length > 16) say(`table "${n.id}" has ${n.columns.length} columns; show at most 16, the keys and what matters`);
  });
  const linked = new Set();
  (spec.edges ?? []).forEach((e, i) => {
    known(e, FIELDS.edge, `line ${i + 1}`);
    for (const end of ['from', 'to']) if (!ids.has(e[end])) say(`line ${i + 1}: ${end} "${e[end]}" does not exist`);
    if (e.label !== undefined) text(e.label, `label of line ${i + 1}`, 60);
    tone(e.tone, `line ${i + 1}`);
    linked.add(e.from).add(e.to);
  });
  if (nodes.length > 1) for (const id of ids) if (!linked.has(id)) say(`"${id}" is connected to nothing. Say what it does here, or leave it out`);
  return found;
}
