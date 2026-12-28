// Linia pod linkiem: po najechaniu rośnie od środka na boki, po zjechaniu wraca do środka.
// Rodzic potrzebuje klas group i relative; na aktywnej stronie linia zostaje
export function GrowLine() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-center scale-x-0 rounded-full bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none"
    />
  );
}
