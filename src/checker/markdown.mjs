// The little Markdown the checker has to understand: tables, their headings, and names in `code`.

export const cells = (row) => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());

/** What stands in `code` in a text. */
export const codeSpans = (text) => [...text.matchAll(/`([^`\n]+)`/g)].map(([, span]) => span.trim());

/** The text cut at its headings. Code blocks are left out: they show examples, not the design. */
export function sections(markdown) {
  const found = [{ heading: '', lines: [] }];
  let fence = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    else if (!fence && /^#+\s/.test(line)) found.push({ heading: line.replace(/^#+/, '').trim(), lines: [] });
    else if (!fence) found.at(-1).lines.push(line);
  }
  return found;
}

/** The rows of every table in these lines whose first column has a heading like this. */
export function rowsUnder(lines, heading) {
  const rows = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].includes('|') || !/^[\s|:-]*-[\s|:-]*$/.test(lines[i + 1])) continue;
    const wanted = heading.test(cells(lines[i])[0]);
    for (i += 2; i < lines.length && lines[i].includes('|'); i++) if (wanted) rows.push(cells(lines[i]));
  }
  return rows;
}
