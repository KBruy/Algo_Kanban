export const title = 'Font: Inter';

const SAMPLE = 'Zażółć gęślą jaźń 0123456789';

export function Preview() {
  return (
    <div className="space-y-2 text-2xl">
      <p className="font-normal">400 {SAMPLE}</p>
      <p className="font-medium">500 {SAMPLE}</p>
      <p className="font-semibold">600 {SAMPLE}</p>
      <p className="font-bold">700 {SAMPLE}</p>
    </div>
  );
}
