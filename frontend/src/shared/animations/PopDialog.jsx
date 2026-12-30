import { forwardRef } from 'react';

const BACKDROP =
  'backdrop:bg-black/50 backdrop:opacity-0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-200 open:backdrop:opacity-100 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0';

// Okno przeglądarki, które płynnie wyskakuje i znika razem z tłem.
// starting to wygląd tuż przed otwarciem, od niego zaczyna się animacja
export const PopDialog = forwardRef(function PopDialog(
  { className = '', ...props },
  ref,
) {
  return (
    <dialog
      ref={ref}
      className={`scale-95 opacity-0 transition-all transition-discrete duration-200 open:scale-100 open:opacity-100 motion-reduce:transition-none starting:open:scale-95 starting:open:opacity-0 ${BACKDROP} ${className}`}
      {...props}
    />
  );
});
