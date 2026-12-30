import { useEffect, useState } from 'react';

import { request } from '@/shared/api/client';

// Pobiera dane spod path; po zmianie path pobiera od nowa
export function useRequest(path) {
  const [result, setResult] = useState({ path: null, data: null, error: '' });

  useEffect(() => {
    // spóźniona odpowiedź dla poprzedniego path nie nadpisze nowej
    let current = true;
    request(path).then(
      (data) => current && setResult({ path, data, error: '' }),
      (err) => current && setResult({ path, data: null, error: err.message }),
    );
    return () => {
      current = false;
    };
  }, [path]);

  if (result.path !== path) return { data: null, error: '', loading: true };
  return { data: result.data, error: result.error, loading: false };
}
