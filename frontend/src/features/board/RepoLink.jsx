// Plakietka GH z linkiem do repozytorium panelu, otwiera się w nowej karcie
export function RepoLink({ url }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={url}
      className="inline-flex h-6 shrink-0 items-center rounded-md border border-border px-2 text-xs font-semibold transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent"
    >
      GH
    </a>
  );
}
