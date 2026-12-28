// Błąd odpowiedzi backendu; status pozwala rozpoznać np. 401 (wylogowany)
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// FastAPI zwraca detail jako tekst albo jako listę błędów walidacji (422)
export function readDetail(body, status) {
  const detail = body?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return `Błąd serwera (${status})`;
}
