const SIZES = {
  1: 'text-3xl font-bold',
  2: 'text-xl font-semibold',
  3: 'text-base font-semibold',
};

// level ustala znacznik (h1, h2, h3) i rozmiar
export function Heading({ level, children }) {
  const Tag = `h${level}`;

  return <Tag className={SIZES[level]}>{children}</Tag>;
}
