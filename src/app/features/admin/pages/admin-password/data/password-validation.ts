const MIN_LENGTH = 12;
const MAX_BYTES = 72; // BCrypt ignora lo que exceda

/** Lo que se escribe en el formulario de cambio de contraseña. */
export interface PasswordDraft {
  current: string;
  next: string;
  confirmation: string;
}

export const EMPTY_PASSWORD_DRAFT: PasswordDraft = { current: '', next: '', confirmation: '' };

/** Primer problema del cambio de contraseña, o null si se puede enviar. Mismas reglas que el backend. */
export function validatePasswordChange({
  current,
  next,
  confirmation,
}: PasswordDraft): string | null {
  if (!current) return 'Escribe tu contraseña actual.';
  if (next.length < MIN_LENGTH) {
    return `La contraseña nueva debe tener al menos ${MIN_LENGTH} caracteres.`;
  }
  if (new TextEncoder().encode(next).length > MAX_BYTES) {
    return 'La contraseña nueva es demasiado larga.';
  }
  if (next === current) return 'La contraseña nueva debe ser distinta de la actual.';
  if (next !== confirmation) return 'Las contraseñas nuevas no coinciden.';
  return null;
}
