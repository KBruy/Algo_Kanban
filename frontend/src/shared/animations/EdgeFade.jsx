const SIDES = {
  left: 'left-0 bg-gradient-to-r',
  right: 'right-0 bg-gradient-to-l',
};

// Cieniowanie przy krawędzi; pojawia się płynnie, gdy za nią jest jeszcze treść
export function EdgeFade({ side, visible }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 w-12 from-surface to-transparent transition-opacity duration-200 motion-reduce:transition-none ${SIDES[side]} ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
