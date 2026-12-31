import ReactMarkdown from 'react-markdown';

import { remarkLineBreaks } from '@/shared/lib/remarkLineBreaks';
import { ErrorFallback } from '@/shared/ui/ErrorFallback';
import { MarkdownLink } from '@/shared/ui/MarkdownLink';

const PLUGINS = [remarkLineBreaks];

// Nagłówki z treści są niżej niż nagłówki strony (h1-h3).
// Obrazek z obcej strony zamienia się w link, żeby nic nie ładowało się samo
const COMPONENTS = {
  h1: 'h4',
  h2: 'h5',
  h3: 'h6',
  h4: 'h6',
  h5: 'h6',
  a: MarkdownLink,
  img: ({ src, alt }) => (
    <MarkdownLink href={src}>{alt || 'obrazek'}</MarkdownLink>
  ),
};

// Tekst w Markdown; wygląd w shared/styles/markdown.css, HTML z treści nie działa.
// Tysiące zagnieżdżeń (np. „>>>>…”) przepełniają stos, wtedy widać zwykły tekst
export function Markdown({ children }) {
  return (
    <div className="markdown">
      <ErrorFallback
        key={children}
        fallback={<p className="whitespace-pre-line">{children}</p>}
      >
        <ReactMarkdown remarkPlugins={PLUGINS} components={COMPONENTS}>
          {children}
        </ReactMarkdown>
      </ErrorFallback>
    </div>
  );
}
