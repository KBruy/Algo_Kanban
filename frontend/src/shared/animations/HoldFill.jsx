// Wypełnienie przycisku od lewej: rośnie przez duration ms, a po puszczeniu szybko
// się cofa. Zasłania napis pod spodem własnym, więc tekst jest czytelny cały czas.
// Rodzic potrzebuje klasy relative
export function HoldFill({ holding, duration, className, children }) {
  return (
    <span
      aria-hidden="true"
      style={{
        clipPath: `inset(0 ${holding ? 0 : 100}% 0 0)`,
        transition: `clip-path ${holding ? duration : 200}ms linear`,
      }}
      className={`absolute -inset-px flex items-center justify-center rounded-lg ${className}`}
    >
      {children}
    </span>
  );
}
