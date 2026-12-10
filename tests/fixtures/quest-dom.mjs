// Minimal DOM for one message, with an optional terminal paragraph containing a signal.
export function message(text, position, terminal = null) {
  const markerText = {textContent: terminal};
  const paragraph = {
    textContent: terminal,
    closest: () => null,
    contains: node => node === markerText
  };
  return {
    innerText: text,
    textContent: text,
    position,
    querySelectorAll: () => terminal ? [paragraph] : [],
    textNodes: terminal ? [{textContent: text.slice(0, -terminal.length)}, markerText] : [{textContent: text}],
    getClientRects: () => [{}],
    compareDocumentPosition: other => other.position > position ? 4 : 2
  };
}

export function chatDocument(users, replies) {
  return {
    querySelector: () => null,
    querySelectorAll: selector => selector.includes('"user"') ? users : selector.includes('"assistant"') ? replies : [],
    createTreeWalker: root => {
      const nodes = root.textNodes.values();
      return {nextNode: () => nodes.next().value || null};
    }
  };
}

export function replyFixture(text, index = 0, tag = "p") {
 const lines = text.split("\n").map(line => {
  const part = {
   textContent: line,
   closest: () => ["pre", "code", "blockquote"].includes(tag) ? part : null,
   contains: node => node === leaf
  };
  const leaf = {textContent: line, parentElement: part};
  return {part, leaf};
 });
 return {
  innerText: text,
  textContent: text,
  i: index,
  getClientRects: () => [{}],
  compareDocumentPosition: other => other.i > index ? 4 : 2,
  querySelectorAll: () => lines.map(({part}) => part),
  walker: () => {
   const leaves = lines.map(({leaf}) => leaf);
   return {nextNode: () => leaves.shift() ?? null};
  }
 };
}
