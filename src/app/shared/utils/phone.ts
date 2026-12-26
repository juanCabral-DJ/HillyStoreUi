const DOMINICAN_COUNTRY_CODE = '1';
const LOCAL_LENGTH = 10;
const MAX_E164_LENGTH = 15;

/**
 * Número en el formato que exige wa.me: solo dígitos y con código de país.
 * '829-555-1234' → '18295551234'. Devuelve null si no puede ser un número válido.
 */
export function toWhatsAppPhone(raw: string | null | undefined): string | null {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.length === LOCAL_LENGTH) return DOMINICAN_COUNTRY_CODE + digits;
  return digits.length > LOCAL_LENGTH && digits.length <= MAX_E164_LENGTH ? digits : null;
}
