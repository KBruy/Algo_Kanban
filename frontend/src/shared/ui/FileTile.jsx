// Przerywany kafelek do wyboru plików; className ustala rozmiar.
// onSelect dostaje tablicę plików, props idą do pola (accept, multiple)
export function FileTile({ onSelect, className = '', children, ...props }) {
  function handleChange({ target }) {
    const files = [...target.files];
    target.value = ''; // bez tego ponowny wybór tego samego pliku nic nie robi
    if (files.length > 0) onSelect(files);
  }

  return (
    <label
      className={`relative flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-muted p-2 text-center text-sm text-muted transition-colors hover:border-accent hover:text-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${className}`}
    >
      <input
        type="file"
        className="sr-only"
        onChange={handleChange}
        {...props}
      />
      {children}
    </label>
  );
}
