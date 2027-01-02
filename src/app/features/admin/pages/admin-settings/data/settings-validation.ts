import { StoreSettingsDto } from '../../../../../shared/contracts';
import { toWhatsAppPhone } from '../../../../../shared/utils';

const DEPOSIT_MIN = 10;
const DEPOSIT_MAX = 100;

const isHttps = (value: string) => URL.canParse(value) && new URL(value).protocol === 'https:';

/** Primer problema de los ajustes, o null si se pueden guardar. Mismas reglas que el backend. */
export function validateSettings(s: StoreSettingsDto): string | null {
  if (!toWhatsAppPhone(s.whatsAppNumber)) {
    return 'El WhatsApp debe tener 10 dígitos (ej. 8095551234) o incluir el código de país.';
  }
  if (!s.address) return 'Escribe la dirección de la tienda.';
  if (!s.opensAt || !s.closesAt || s.opensAt >= s.closesAt) {
    return 'La hora de apertura debe ser anterior a la de cierre.';
  }
  if (!(s.depositPercentage >= DEPOSIT_MIN && s.depositPercentage <= DEPOSIT_MAX)) {
    return `El anticipo debe estar entre ${DEPOSIT_MIN}% y ${DEPOSIT_MAX}%.`;
  }
  if (!(s.sheinMinDays >= 1 && s.sheinMaxDays >= s.sheinMinDays)) {
    return 'Los días máximos de entrega no pueden ser menos que los mínimos.';
  }
  if (!isHttps(s.instagramUrl)) return 'El enlace de Instagram debe empezar con https://';
  if (s.facebookUrl && !isHttps(s.facebookUrl)) {
    return 'El enlace de Facebook debe empezar con https://';
  }
  if (s.tikTokUrl && !isHttps(s.tikTokUrl)) return 'El enlace de TikTok debe empezar con https://';
  return null;
}

/** Lo escrito, sin espacios ni separadores, listo para validar y enviar */
export function cleanSettings(s: StoreSettingsDto): StoreSettingsDto {
  return {
    ...s,
    whatsAppNumber: s.whatsAppNumber.replace(/[^\d+]/g, ''),
    address: s.address.trim(),
    instagramUrl: s.instagramUrl?.trim() ?? '',
    facebookUrl: s.facebookUrl?.trim() || null,
    tikTokUrl: s.tikTokUrl?.trim() || null,
  };
}
