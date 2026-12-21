export function ColorPalette({ name }) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-6 text-foreground">
      <p className="font-semibold">{name}</p>
      <p className="text-muted">Tekst pomocniczy</p>
      <p className="text-accent">Akcent</p>
      <p className="text-success">Sukces</p>
      <p className="text-error">Błąd</p>
      <p className="rounded-lg border border-border bg-surface p-3">Box</p>
      <p className="rounded-lg bg-primary p-3 text-primary-foreground">
        Kolor główny
      </p>
      <p className="rounded-lg bg-danger p-3 text-danger-foreground">
        Usuwanie
      </p>
    </div>
  );
}
