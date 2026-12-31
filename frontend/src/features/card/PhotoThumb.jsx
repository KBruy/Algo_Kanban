// Miniatura zdjęcia, klik otwiera podgląd
export function PhotoThumb({ photo, className, onOpen }) {
  return (
    <button
      type="button"
      aria-label={`Powiększ zdjęcie ${photo.original_name}`}
      title={photo.original_name}
      onClick={onOpen}
      className={`cursor-pointer overflow-hidden rounded-lg border border-border bg-subtle text-xs text-muted transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <img
        src={`/uploads/${photo.file_path}`}
        alt={photo.original_name}
        className="size-full object-cover"
      />
    </button>
  );
}
