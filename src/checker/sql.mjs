// Reads the tables out of SQL migrations: which columns exist after the last file, and which values an
// enumeration allows. It knows the statements that change that, and passes over everything else.

/** Words, names in quotes, texts and signs. Comments and the bodies of functions are left out. */
function tokenize(sql) {
  const tokens = [];
  const after = (mark, from) => (sql.indexOf(mark, from) < 0 ? sql.length : sql.indexOf(mark, from) + mark.length);
  const word = /[\p{L}\p{N}_$]+/uy;
  const dollar = /\$(?:[A-Za-z_]\w*)?\$/y;
  let startOfLine = true;
  for (let i = 0; i < sql.length; ) {
    const char = sql[i];
    if (/\s/.test(char)) {
      startOfLine ||= char === '\n';
      i++;
      continue;
    }
    if (sql.startsWith('--', i) || (char === '#' && startOfLine)) {
      i = after('\n', i);
      startOfLine = true;
      continue;
    }
    startOfLine = false;
    word.lastIndex = dollar.lastIndex = i;
    if (sql.startsWith('/*', i)) i = after('*/', i + 2);
    else if (`'"\``.includes(char)) {
      let end = i + 1;
      // A quote after a backslash ends the text when what follows it could not continue one, as in 'C:\'.
      const escapes = () => sql[end] === '\\' && !(sql[end + 1] === char && /^([\s,);]|$)/.test(sql[end + 2] ?? ''));
      while (end < sql.length && sql[end] !== char) end += escapes() ? 2 : 1;
      tokens.push({ kind: char === "'" ? 'text' : 'name', value: sql.slice(i + 1, end) });
      i = end + 1;
    } else if (dollar.test(sql)) i = after(sql.slice(i, dollar.lastIndex), dollar.lastIndex);
    else if (word.test(sql)) {
      tokens.push({ kind: 'word', value: sql.slice(i, word.lastIndex) });
      i = word.lastIndex;
    } else {
      tokens.push({ kind: 'sign', value: char });
      i++;
    }
  }
  return tokens;
}

const isWord = (token, ...words) => token?.kind === 'word' && words.includes(token.value.toLowerCase());
const isSign = (token, sign) => token?.kind === 'sign' && token.value === sign;

/** Cuts at a sign that stands outside all brackets. */
function split(tokens, sign) {
  const parts = [[]];
  let depth = 0;
  for (const token of tokens) {
    if (isSign(token, '(')) depth++;
    if (isSign(token, ')')) depth--;
    if (depth === 0 && isSign(token, sign)) parts.push([]);
    else parts.at(-1).push(token);
  }
  return parts.filter((part) => part.length > 0);
}

/** What stands in the bracket that opens here. */
function bracket(tokens, open) {
  let depth = 0;
  for (let i = open; i < tokens.length; i++) {
    if (isSign(tokens[i], '(')) depth++;
    if (isSign(tokens[i], ')') && --depth === 0) return tokens.slice(open + 1, i);
  }
  return tokens.slice(open + 1);
}

const texts = (tokens) => tokens.filter(({ kind }) => kind === 'text').map(({ value }) => value);

/** Goes through one statement from left to right. */
function reader(tokens) {
  let at = 0;
  return {
    peek: () => tokens[at],
    rest: () => tokens.slice(at),
    skip: (...words) => { while (isWord(tokens[at], ...words)) at++; },
    /** A name without its schema: public.doctors is doctors. */
    name: () => {
      let value = tokens[at++]?.value ?? '';
      while (isSign(tokens[at], '.')) {
        value = tokens[at + 1]?.value ?? '';
        at += 2;
      }
      return value.toLowerCase();
    },
  };
}

/** Is this line in CREATE TABLE a key or a check? Some of these words are also used as names of columns. */
function isConstraint(item) {
  const [first, second] = item;
  if (isWord(first, 'primary', 'unique', 'constraint', 'foreign', 'check', 'like')) return true;
  if (isWord(first, 'exclude')) return isWord(second, 'using') || isSign(second, '(');
  if (isWord(first, 'period')) return isWord(second, 'for');
  if (!isWord(first, 'key', 'index', 'fulltext', 'spatial')) return false;
  const inside = item[item.findIndex((token) => isSign(token, '(')) + 1];
  return item.some((token) => isSign(token, '(')) && inside?.kind !== 'text' && !/^\d/.test(inside?.value ?? '');
}

/** The tables after all these files, in this order: name → column → allowed values, or null. */
export function schemaAfter(files) {
  const tables = new Map();
  const types = new Map();

  const applyChecks = (columns, item) => {
    item.forEach((token, i) => {
      if (!isWord(token, 'check')) return;
      let at = i + 1;
      while (isSign(item[at], '(')) at++;
      if (!isWord(item[at + 1], 'in') || !isSign(item[at + 2], '(')) return;
      const list = bracket(item, at + 2);
      const column = columns.get(item[at].value.toLowerCase());
      if (column && isSign(item[at + 2 + list.length + 2], ')')) column.values = new Set(texts(list));
    });
  };
  const addColumn = (columns, item) => {
    const read = reader(item);
    const name = read.name();
    const [type, next] = read.rest();
    columns.set(name, { type: read.name(), values: isWord(type, 'enum') && isSign(next, '(') ? new Set(texts(bracket(read.rest(), 0))) : null });
    applyChecks(columns, item);
  };
  const addItems = (columns, items) => {
    for (const item of items) if (!isConstraint(item)) addColumn(columns, item);
    for (const item of items) if (isConstraint(item)) applyChecks(columns, item);
  };

  function create(read) {
    if (isWord(read.peek(), 'temp', 'temporary')) return;
    read.skip('unlogged', 'global', 'local');
    if (isWord(read.peek(), 'temp', 'temporary')) return;
    if (isWord(read.peek(), 'type')) {
      read.skip('type');
      const name = read.name();
      const values = texts(read.rest());
      if (read.rest().some((token) => isWord(token, 'enum'))) types.set(name, new Set(values));
      return;
    }
    if (!isWord(read.peek(), 'table')) return;
    read.skip('table');
    const onlyIfNew = isWord(read.peek(), 'if');
    read.skip('if', 'not', 'exists');
    const name = read.name();
    if (onlyIfNew && tables.has(name)) return; // the table is there: the database does nothing
    if (!isSign(read.peek(), '(')) return; // a partition, or a copy of a query
    const columns = new Map();
    addItems(columns, split(bracket(read.rest(), 0), ','));
    tables.set(name, columns);
  }

  function alter(read) {
    if (isWord(read.peek(), 'type')) {
      read.skip('type');
      const values = types.get(read.name());
      if (isWord(read.peek(), 'add')) texts(read.rest()).slice(0, 1).forEach((value) => values?.add(value));
      return;
    }
    if (!isWord(read.peek(), 'table')) return;
    read.skip('table', 'if', 'exists', 'only');
    const name = read.name();
    const columns = tables.get(name);
    if (!columns) return;
    for (const [verb, ...item] of split(read.rest(), ',')) {
      const part = reader(item);
      if (isWord(verb, 'add')) {
        if (isConstraint(item)) applyChecks(columns, item);
        else {
          part.skip('column', 'if', 'not', 'exists');
          addItems(columns, isSign(part.peek(), '(') ? split(bracket(part.rest(), 0), ',') : [part.rest()]);
        }
      } else if (isWord(verb, 'modify')) {
        part.skip('column');
        addColumn(columns, part.rest());
      } else if (isWord(verb, 'change')) {
        part.skip('column');
        columns.delete(part.name());
        addColumn(columns, part.rest());
      } else if (isWord(verb, 'drop') && !isWord(item[0], 'constraint', 'index', 'key', 'primary', 'foreign', 'check', 'partition')) {
        part.skip('column', 'if', 'exists');
        columns.delete(part.name());
      } else if (isWord(verb, 'attach')) {
        part.skip('partition');
        tables.delete(part.name()); // part of this table, not one of its own
      } else if (isWord(verb, 'rename') && !isWord(item[0], 'constraint', 'index', 'key')) {
        if (isWord(item[0], 'to', 'as') || item.length === 1) {
          part.skip('to', 'as');
          rename(name, part.name());
        } else {
          part.skip('column');
          const old = part.name();
          part.skip('to');
          columns.set(part.name(), columns.get(old));
          columns.delete(old);
        }
      }
    }
  }

  function rename(from, to) {
    if (!tables.has(from)) return;
    tables.set(to, tables.get(from));
    tables.delete(from);
  }

  for (const sql of files) {
    for (const statement of split(tokenize(sql), ';')) {
      const read = reader(statement);
      const verb = read.name();
      if (statement[0].kind !== 'word') continue;
      if (verb === 'create') create(read);
      else if (verb === 'alter') alter(read);
      else if (['drop', 'rename'].includes(verb) && isWord(read.peek(), 'table')) {
        read.skip('table', 'if', 'exists');
        for (const item of split(read.rest(), ',')) {
          const part = reader(item);
          const name = part.name();
          part.skip('to');
          if (verb === 'drop') tables.delete(name);
          else rename(name, part.name());
        }
      }
    }
  }
  return new Map([...tables].map(([name, columns]) => [name, new Map([...columns].map(([column, { type, values }]) => [column, values ?? types.get(type) ?? null]))]));
}
