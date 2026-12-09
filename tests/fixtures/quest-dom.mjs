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
