// Wtyczka do react-markdown: pojedynczy enter też przechodzi do nowej linii,
// sam Markdown skleiłby takie linie w jeden akapit
export function remarkLineBreaks() {
  return splitLines;
}

function splitLines(node) {
  if (!node.children) return;

  node.children = node.children.flatMap((child) => {
    if (child.type !== 'text') {
      splitLines(child);
      return child;
    }

    return child.value
      .split(/\r?\n/)
      .flatMap((value, index) => [
        ...(index > 0 ? [{ type: 'break' }] : []),
        { type: 'text', value },
      ]);
  });
}
