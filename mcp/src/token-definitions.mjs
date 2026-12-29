// Mask declarations, not lines, so findings keep their original source location.
const spaces = (text) => text.replace(/[^\r\n]/g, ' ');

function declarationEnd(source, start) {
  const stack = [];
  let quote = '';
  let comment = false;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    // HTML closes a raw-text style element even in malformed CSS strings/comments.
    if (c === '<' && /^<\/style[\s>]/i.test(source.slice(i, i + 8))) return i;
    if (comment) {
      if (source.startsWith('*/', i)) { comment = false; i++; }
      continue;
    }
    if (c === '\\') { i++; continue; }
    if (quote) {
      if (c === quote || c === '\n' || c === '\r') quote = '';
      continue;
    }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (source.startsWith('/*', i)) {
      comment = true;
      i++;
      continue;
    }
    if ('([{'.includes(c)) stack.push(c);
    else if (stack.length && ')]}'.includes(c)) stack.pop();
    else if (!stack.length && (';}'.includes(c) ||
      (c === '<' && /^<\/?[a-z!]/i.test(source.slice(i, i + 3))))) return i;
  }
  return source.length;
}

function maskThemeContent(tag) {
  // Match attribute names independently of order and never confuse data-name
  // with name. Consume quoted values whole, including embedded whitespace.
  const attributes = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const attrs = new Map();
  for (const match of tag.slice(5, -1).matchAll(attributes)) {
    const [whole, name, double, single, bare] = match;
    const value = double ?? single ?? bare;
    const key = name.toLowerCase();
    if (value === undefined || attrs.has(key)) continue;
    const eq = whole.indexOf('=');
    const offset = eq + 1 + whole.slice(eq + 1).match(/^\s*/)[0].length + (bare === undefined ? 1 : 0);
    attrs.set(key, { value, start: 5 + match.index + offset });
  }
  const content = attrs.get('content');
  if (attrs.get('name')?.value.toLowerCase() !== 'theme-color' || !content) return tag;
  return tag.slice(0, content.start) + spaces(content.value) + tag.slice(content.start + content.value.length);
}

export function maskTokenDefinitions(source, inlineStyle = false) {
  // Consume comments and quoted strings as units; a token-like substring in
  // one must not hide an ordinary declaration that follows it.
  const parts = /(?:^|[{;])(?:[^\S\r\n]|\/\*(?:[^*]|\*(?!\/))*\*\/)*(--[\w\u0080-\uFFFF-]+(?:\s|\/\*(?:[^*]|\*(?!\/))*\*\/)*:)|\/\*[\s\S]*?(?:\*\/|$)|<meta\b(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/gim;
  let out = '', cursor = 0, match;
  while ((match = parts.exec(source))) {
    const [text, definition] = match;
    if (definition) {
      const start = parts.lastIndex - definition.length;
      const end = declarationEnd(source, parts.lastIndex);
      out += source.slice(cursor, start) + spaces(source.slice(start, end));
      cursor = parts.lastIndex = end;
    } else if (/^<meta(?=[\s/>])/i.test(text)) {
      out += source.slice(cursor, match.index) + maskThemeContent(text);
      cursor = parts.lastIndex;
    } else if (!inlineStyle && (text[0] === '"' || text[0] === "'") &&
        /(?:^|[\s<])style\s*=\s*$/i.test(source.slice(Math.max(0, match.index - 80), match.index))) {
      out += source.slice(cursor, match.index + 1) + maskTokenDefinitions(text.slice(1, -1), true) + text.at(-1);
      cursor = parts.lastIndex;
    }
  }
  return out + source.slice(cursor);
}
