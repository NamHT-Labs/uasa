// Layered layout for flows, architectures, states and tables. Ranks run along the main axis, order along the
// cross axis. Groups become boxes that never overlap: two groups share a band only if their ranks differ.

const GAP = 26; // between neighbours in one rank
const BAND_GAP = 46;
const GROUP_PAD = 22;
const GROUP_HEAD = 24;
const RANK_GAP = 74;

/** Best positions near the wishes, in the given order and without overlap (pool adjacent violators). */
export function settle(wishes, sizes, gap) {
  const offsets = [];
  let sum = 0;
  sizes.forEach((size, i) => {
    offsets.push(sum + size / 2);
    sum += size + (typeof gap === 'function' ? gap(i) : gap);
  });
  const blocks = [];
  wishes.forEach((wish, i) => {
    blocks.push({ total: wish - offsets[i], count: 1 });
    while (blocks.length > 1 && blocks.at(-2).total / blocks.at(-2).count > blocks.at(-1).total / blocks.at(-1).count) {
      const last = blocks.pop();
      blocks.at(-1).total += last.total;
      blocks.at(-1).count += last.count;
    }
  });
  return blocks.flatMap(({ total, count }) => Array(count).fill(total / count)).map((base, i) => base + offsets[i]);
}

function breakCycles(nodes, edges) {
  const state = new Map();
  const out = new Map(nodes.map((node) => [node.id, []]));
  edges.forEach((edge) => out.get(edge.from).push(edge));
  const visit = (id) => {
    state.set(id, 'open');
    for (const edge of out.get(id)) {
      if (state.get(edge.to) === 'open') edge.reversed = true;
      else if (!state.has(edge.to)) visit(edge.to);
    }
    state.set(id, 'closed');
  };
  const hasInput = new Set(edges.map((edge) => edge.to));
  [...nodes.filter((node) => !hasInput.has(node.id)), ...nodes].forEach((node) => state.has(node.id) || visit(node.id));
}

function assignRanks(nodes, edges) {
  const links = edges.map((edge) => (edge.reversed ? [edge.to, edge.from] : [edge.from, edge.to]));
  const rank = new Map(nodes.map((node) => [node.id, 0]));
  for (let changed = true; changed; ) {
    changed = false;
    for (const [a, b] of links) if (rank.get(b) < rank.get(a) + 1) [changed] = [true, rank.set(b, rank.get(a) + 1)];
  }
  // Something without input moves next to what it feeds, instead of far away at the start.
  for (const node of nodes) {
    const next = links.filter(([a]) => a === node.id).map(([, b]) => rank.get(b));
    if (next.length && !links.some(([, b]) => b === node.id)) rank.set(node.id, Math.min(...next) - 1);
  }
  const lowest = Math.min(...rank.values());
  for (const [id, value] of rank) rank.set(id, value - lowest);
  return rank;
}

export function layout({ nodes, edges, groups = [], direction = 'right' }) {
  const across = direction === 'right';
  const items = new Map();
  edges = edges.map((edge, index) => ({ ...edge, index }));
  const proper = edges.filter((edge) => edge.from !== edge.to);
  breakCycles(nodes, proper);
  const rank = assignRanks(nodes, proper);
  for (const node of nodes) {
    items.set(node.id, { ...node, rank: rank.get(node.id), main: across ? node.width : node.height, cross: across ? node.height : node.width });
  }

  // Bands: groups in the order given, side by side if their ranks allow it.
  const range = (members) => [Math.min(...members.map((m) => m.rank)), Math.max(...members.map((m) => m.rank))];
  const bands = [];
  const bandOf = new Map();
  const spans = new Map();
  for (const group of groups) {
    const members = [...items.values()].filter((item) => item.group === group.id);
    if (members.length === 0) continue;
    const [low, high] = range(members);
    spans.set(group.id, [low, high]);
    // Among the bands with room, the one with the most lines to this group: what belongs together stays close.
    const ties = (taken) => {
      const others = taken.map(([, , id]) => id);
      return proper.filter((e) => [[e.from, e.to], [e.to, e.from]].some(([a, b]) => items.get(a).group === group.id && others.includes(items.get(b).group))).length;
    };
    const free = bands.map((taken, i) => i).filter((i) => bands[i].every(([a, b]) => high < a || low > b));
    let index = free.sort((a, b) => ties(bands[b]) - ties(bands[a]))[0] ?? -1;
    if (index < 0) index = bands.push([]) - 1;
    bands[index].push([low, high, group.id]);
    members.forEach((member) => bandOf.set(member.id, index));
  }
  const neighbours = (id) => proper.filter((e) => e.from === id || e.to === id).map((e) => (e.from === id ? e.to : e.from));
  const free = [...items.values()].filter((item) => !item.group);
  let freeBand = -1;
  for (let round = 0; round < 3; round++) {
    for (const item of free) {
      const options = bands.map((taken, index) => index).filter((index) => index !== freeBand && bands[index].every(([a, b]) => item.rank < a || item.rank > b));
      const near = neighbours(item.id).map((id) => bandOf.get(id)).filter((index) => index !== undefined);
      const best = options.sort((a, b) => near.filter((n) => n === b).length - near.filter((n) => n === a).length)[0];
      if (best !== undefined && near.includes(best)) bandOf.set(item.id, best);
    }
  }
  for (const item of free) {
    if (bandOf.has(item.id)) continue;
    if (freeBand < 0) freeBand = bands.push([]) - 1;
    bandOf.set(item.id, freeBand);
  }

  // Long edges get an invisible place in every rank they pass.
  for (const edge of proper) {
    const [a, b] = edge.reversed ? [edge.to, edge.from] : [edge.from, edge.to];
    edge.route = [a];
    for (let r = items.get(a).rank + 1; r < items.get(b).rank; r++) {
      const id = `\u0000${edge.index}:${r}`;
      items.set(id, { id, rank: r, main: 0, cross: 10, virtual: true });
      // Not through a group that has nothing to do with this line, if there is another way.
      const own = [items.get(a).group, items.get(b).group];
      const fits = (index) => bands[index].every(([x, y, group]) => r < x || r > y || own.includes(group));
      const [from, to] = [bandOf.get(a), bandOf.get(b)];
      const middle = (from + to) / 2;
      const ways = bands.map((_, index) => index).filter(fits).sort((x, y) => Math.abs(x - middle) - Math.abs(y - middle));
      bandOf.set(id, fits(to) ? to : fits(from) ? from : (ways[0] ?? to));
      edge.route.push(id);
    }
    edge.route.push(b);
  }

  const ranks = Array.from({ length: Math.max(...[...items.values()].map((i) => i.rank)) + 1 }, () => []);
  for (const item of items.values()) ranks[item.rank].push(item);
  const before = new Map([...items.keys()].map((id) => [id, []]));
  const after = new Map([...items.keys()].map((id) => [id, []]));
  for (const { route } of proper) for (let i = 1; i < route.length; i++) [after.get(route[i - 1]).push(route[i]), before.get(route[i]).push(route[i - 1])];

  // Order: sweeps by the mean position of the neighbours; the arrangement with the fewest crossings wins.
  const place = new Map();
  const index = () => ranks.forEach((list) => list.forEach((item, i) => place.set(item.id, i)));
  ranks.forEach((list) => list.sort((a, b) => bandOf.get(a.id) - bandOf.get(b.id)));
  index();
  const crossings = () => {
    let count = 0;
    for (const list of ranks) {
      const pairs = list.flatMap((item) => after.get(item.id).map((to) => [place.get(item.id), place.get(to)]));
      for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) if ((pairs[i][0] - pairs[j][0]) * (pairs[i][1] - pairs[j][1]) < 0) count++;
    }
    return count;
  };
  let best = { count: crossings(), order: ranks.map((list) => [...list]) };
  for (let sweep = 0; sweep < 24 && best.count > 0; sweep++) {
    const forward = sweep % 2 === 0;
    for (const list of forward ? ranks : [...ranks].reverse()) {
      const near = forward ? before : after;
      const size = (ids) => ids.length || 1;
      const mean = new Map(list.map((item) => [item.id, near.get(item.id).length ? near.get(item.id).reduce((sum, id) => sum + place.get(id), 0) / size(near.get(item.id)) : place.get(item.id)]));
      list.sort((a, b) => bandOf.get(a.id) - bandOf.get(b.id) || mean.get(a.id) - mean.get(b.id) || place.get(a.id) - place.get(b.id));
      list.forEach((item, i) => place.set(item.id, i));
    }
    const count = crossings();
    if (count < best.count) best = { count, order: ranks.map((list) => [...list]) };
  }
  best.order.forEach((list, i) => (ranks[i] = list));
  index();

  // Cross positions, band by band.
  const centre = new Map();
  const headroom = across ? GROUP_HEAD : 0;
  let start = 0;
  bands.forEach((_, band) => {
    const lists = ranks.map((list) => list.filter((item) => bandOf.get(item.id) === band));
    const gap = (list) => (i) => (list[i].virtual || list[i + 1]?.virtual ? GAP * 0.7 : GAP);
    lists.forEach((list) => settle(list.map(() => 0), list.map((i) => i.cross), gap(list)).forEach((c, i, all) => centre.set(list[i].id, c - (all[0] + all.at(-1)) / 2)));
    for (let pass = 0; pass < 14; pass++) {
      for (const list of pass % 2 ? [...lists].reverse() : lists) {
        const wishes = list.map((item) => {
          const near = [...before.get(item.id), ...after.get(item.id)].filter((id) => bandOf.get(id) === band);
          return near.length ? near.reduce((sum, id) => sum + centre.get(id), 0) / near.length : centre.get(item.id);
        });
        settle(wishes, list.map((i) => i.cross), gap(list)).forEach((c, i) => centre.set(list[i].id, c));
      }
    }
    const members = lists.flat();
    const hasGroup = members.some((item) => item.group);
    const low = Math.min(...members.map((item) => centre.get(item.id) - item.cross / 2)) - (hasGroup ? GROUP_PAD + headroom : 0);
    const high = Math.max(...members.map((item) => centre.get(item.id) + item.cross / 2)) + (hasGroup ? GROUP_PAD : 0);
    members.forEach((item) => centre.set(item.id, centre.get(item.id) - low + start));
    start += high - low + BAND_GAP;
  });
  const crossSize = start - BAND_GAP;

  // Main positions: room for the labels between two ranks, and for the borders of groups.
  const begin = [];
  const depth = ranks.map((list) => Math.max(...list.map((item) => item.main), 0));
  const starts = new Set([...spans.values()].map(([low]) => low));
  const ends = new Set([...spans.values()].map(([, high]) => high));
  let main = starts.has(0) ? GROUP_PAD + (across ? 0 : GROUP_HEAD) : 0;
  ranks.forEach((_, r) => {
    begin.push(main);
    const labels = proper.filter((edge) => edge.labelSize && items.get(edge.route[0]).rank === r).map((edge) => (across ? edge.labelSize.width : edge.labelSize.height * 1.6));
    const borders = (ends.has(r) ? GROUP_PAD : 0) + (starts.has(r + 1) ? GROUP_PAD + (across ? 0 : GROUP_HEAD) : 0);
    main += depth[r] + Math.max(RANK_GAP, Math.max(0, ...labels) + 44) + borders * 0.8;
  });
  const lastRank = ranks.length - 1;
  const mainSize = begin[lastRank] + depth[lastRank] + (ends.has(lastRank) ? GROUP_PAD : 0);

  const box = (item) => {
    const m = begin[item.rank] + (depth[item.rank] - item.main) / 2;
    const c = centre.get(item.id) - item.cross / 2;
    return across ? { x: m, y: c, width: item.main, height: item.cross } : { x: c, y: m, width: item.cross, height: item.main };
  };
  const placed = nodes.map((node) => ({ ...node, ...box(items.get(node.id)) }));

  // Ports: the edges on one side of a node spread out, in the order of where they go.
  const ports = new Map();
  const spread = (side, near) => {
    for (const item of items.values()) {
      const ends = proper.filter((edge) => (side === 'out' ? edge.route[0] : edge.route.at(-1)) === item.id);
      ends.sort((a, b) => centre.get(near(a)) - centre.get(near(b)));
      const step = Math.min(22, (item.cross - 20) / Math.max(1, ends.length));
      ends.forEach((edge, i) => ports.set(`${edge.index}:${side}`, centre.get(item.id) + (i - (ends.length - 1) / 2) * step));
    }
  };
  spread('out', (edge) => edge.route[1]);
  spread('in', (edge) => edge.route.at(-2));

  const point = (m, c) => (across ? [m, c] : [c, m]);
  const paths = proper.map((edge) => {
    const segments = [];
    const first = items.get(edge.route[0]);
    const last = items.get(edge.route.at(-1));
    let at = [begin[first.rank] + (depth[first.rank] + first.main) / 2, ports.get(`${edge.index}:out`)];
    for (const id of edge.route.slice(1)) {
      const item = items.get(id);
      const isEnd = id === last.id && !item.virtual;
      const to = isEnd ? [begin[item.rank] + (depth[item.rank] - item.main) / 2, ports.get(`${edge.index}:in`)] : [begin[item.rank], centre.get(id)];
      segments.push({ type: 'curve', from: at, to });
      at = to;
      if (!isEnd) segments.push({ type: 'line', from: at, to: (at = [begin[item.rank] + depth[item.rank], centre.get(id)]) });
    }
    const curves = segments.map(({ type, from, to }) => {
      const bend = (to[0] - from[0]) * (type === 'curve' ? 0.5 : 1 / 3);
      return [point(...from), point(from[0] + bend, from[1]), point(to[0] - bend, to[1]), point(...to)];
    });
    return { ...edge, curves: edge.reversed ? curves.reverse().map((curve) => [...curve].reverse()) : curves };
  });

  const boxes = groups.filter((group) => spans.has(group.id)).map((group) => {
    const members = placed.filter((node) => node.group === group.id);
    const x = Math.min(...members.map((m) => m.x)) - GROUP_PAD;
    const y = Math.min(...members.map((m) => m.y)) - GROUP_PAD - GROUP_HEAD;
    return { ...group, x, y, width: Math.max(...members.map((m) => m.x + m.width)) + GROUP_PAD - x, height: Math.max(...members.map((m) => m.y + m.height)) + GROUP_PAD - y };
  });
  // In a downward drawing the heading of a group needs its room at the side of the main axis, which is above.
  return { nodes: placed, edges: paths, groups: boxes, width: across ? mainSize : crossSize, height: across ? crossSize : mainSize, crossings: best.count };
}

export function onCurve([a, b, c, d], t) {
  const u = 1 - t;
  return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]);
}

const hits = (a, b, margin = 0) => a.x < b.x + b.width + margin && b.x < a.x + a.width + margin && a.y < b.y + b.height + margin && b.y < a.y + a.height + margin;

/** Finds a free place on its own line for every label. */
export function placeLabels({ nodes, edges, groups }, loops = []) {
  const taken = groups.map((g) => ({ x: g.x, y: g.y, width: g.width, height: 26 }));
  // A line from a box to itself sits on its upper right corner, with its text above.
  for (const loop of loops) {
    const node = nodes.find(({ id }) => id === loop.from);
    const width = Math.max(40, loop.loopWidth ?? 0);
    taken.push({ x: node.x + node.width - 25 - width / 2, y: node.y - 40, width, height: 40 });
  }
  const lines = new Map(edges.map((edge) => [edge, edge.curves.flatMap((curve) => Array.from({ length: 25 }, (_, i) => onCurve(curve, i / 24)))]));
  for (const edge of edges.filter((e) => e.labelSize)) {
    const { width, height } = edge.labelSize;
    const options = edge.curves.flatMap((curve, c) => [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].map((t) => ({ t, cost: Math.abs(t - 0.5) + c * 0.02, at: onCurve(curve, t) })));
    // On the line, or close beside it if there is no room.
    const beside = options.flatMap((option) => [[0, 0, 0], [width / 2 + 5, 0, 0.5], [-width / 2 - 5, 0, 0.5], [0, height / 2 + 4, 0.55], [0, -height / 2 - 4, 0.55]].map(([dx, dy, extra]) => ({ cost: option.cost + extra, at: [option.at[0] + dx, option.at[1] + dy] })));
    const covers = (box) => edges.filter((other) => other !== edge && lines.get(other).some(([x, y]) => x > box.x && x < box.x + width && y > box.y && y < box.y + height)).length;
    const rated = beside.map(({ at: [x, y], cost }) => {
      const box = { x: x - width / 2, y: y - height / 2, width, height };
      const clashes = nodes.filter((node) => hits(box, node, 2)).length * 10 + taken.filter((other) => hits(box, other, 2)).length * 5;
      return { box, cost: cost + clashes + covers(box) * 1.1 };
    });
    edge.label_ = rated.sort((a, b) => a.cost - b.cost)[0].box;
    taken.push(edge.label_);
  }
}

/** What a reader would stumble over, found by geometry and not by eye. */
export function problems({ nodes, edges, groups }) {
  const found = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => hits(a, b) && found.push(`"${a.id}" and "${b.id}" overlap`)));
  groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => hits(a, b) && found.push(`the groups "${a.id}" and "${b.id}" overlap`)));
  for (const group of groups) for (const node of nodes) if (node.group !== group.id && hits(node, group)) found.push(`"${node.id}" lies in the group "${group.id}" without belonging to it`);
  for (const edge of edges) {
    const others = nodes.filter((node) => node.id !== edge.from && node.id !== edge.to);
    const samples = edge.curves.flatMap((curve) => Array.from({ length: 21 }, (_, i) => onCurve(curve, i / 20)));
    const crossed = others.find((node) => samples.some(([x, y]) => x > node.x + 3 && x < node.x + node.width - 3 && y > node.y + 3 && y < node.y + node.height - 3));
    if (crossed) found.push(`the line ${edge.from} → ${edge.to} runs through "${crossed.id}"`);
    if (edge.label_ && nodes.some((node) => hits(edge.label_, node))) found.push(`the label "${edge.label}" covers a box`);
  }
  const labels = edges.filter((edge) => edge.label_);
  labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => hits(a.label_, b.label_) && found.push(`the labels "${a.label}" and "${b.label}" overlap`)));
  return found;
}
