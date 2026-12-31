// Podpis i wartość pod nim, wewnątrz <dl>; bez wartości kreska
export function Fact({ label, children }) {
  return (
    <div className="space-y-1.5">
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="text-sm">{children || '–'}</dd>
    </div>
  );
}
