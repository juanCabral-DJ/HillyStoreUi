import { ApiError } from '../../shared/contracts';

export function isApiError(value: unknown): value is ApiError {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ApiError>;
  return typeof candidate.status === 'number' && typeof candidate.message === 'string';
}

/** Mensaje legible de un error ya normalizado; prefiere el detalle por campo de las validaciones. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isApiError(error)) return fallback;
  const details = Object.values(error.errors ?? {})
    .flat()
    .filter(Boolean);
  return details.length > 0 ? details.join(' ') : error.message || fallback;
}
