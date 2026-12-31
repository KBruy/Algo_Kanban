import { Text } from '@/shared/ui/Text';

// Etykieta nad polem, a pod nim błąd albo podpowiedź (hint);
// id łączy je z polem w children
export function Field({ id, label, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <Text id={`${id}-error`} size="small" tone="error">
          {error}
        </Text>
      )}
      {hint && !error && (
        <Text id={`${id}-hint`} size="small" tone="muted">
          {hint}
        </Text>
      )}
    </div>
  );
}
