import { Text } from '@/shared/ui/Text';

// Etykieta nad polem i błąd pod nim; id łączy je z polem w children
export function Field({ id, label, error, children }) {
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
    </div>
  );
}
