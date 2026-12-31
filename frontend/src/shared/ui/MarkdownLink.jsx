// Link z treści od użytkownika; bez adresu (np. odrzucony javascript:) zostaje sam tekst
export function MarkdownLink({ href, children }) {
  if (!href) return children;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  );
}
