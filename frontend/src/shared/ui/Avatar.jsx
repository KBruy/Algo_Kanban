import { useState } from 'react';

const SIZES = {
  sm: 'size-7 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-24 text-3xl',
};

// Bez zdjęcia albo gdy plik się nie wczyta, pokazuje inicjały
export function Avatar({ firstName, lastName, src, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const name = `${firstName} ${lastName}`;
  const look = `shrink-0 rounded-full border border-border bg-surface ${SIZES[size]}`;

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt={name}
        title={name}
        onError={() => setFailedSrc(src)}
        className={`object-cover ${look}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={`inline-flex items-center justify-center font-semibold uppercase select-none ${look}`}
    >
      {firstName[0]}
      {lastName[0]}
    </span>
  );
}
