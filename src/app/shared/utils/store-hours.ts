const TIME_ZONE = 'America/Santo_Domingo';
const SUNDAY = 'Sun';

export interface StoreStatus {
  isOpen: boolean;
  label: string;
  sub: string;
}

function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time?.trim() ?? '');
  if (!match) return null;
  const [hours, minutes] = [Number(match[1]), Number(match[2])];
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** '17:00' → '5:00 p.m.'. Si el formato no es válido devuelve el texto original. */
export function formatHour(time: string): string {
  const total = toMinutes(time);
  if (total === null) return time;
  const hours = Math.floor(total / 60);
  const minutes = String(total % 60).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'a.m.' : 'p.m.'}`;
}

/** Estado de la tienda a la hora de Baní, sin importar la zona horaria del visitante. */
export function getStoreStatus(opensAt: string, closesAt: string, now = new Date()): StoreStatus {
  const opens = toMinutes(opensAt);
  const closes = toMinutes(closesAt);
  if (opens === null || closes === null) {
    return { isOpen: false, label: 'Consulta el horario', sub: 'Escríbenos por WhatsApp.' };
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const current = Number(part('hour')) * 60 + Number(part('minute'));

  if (part('weekday') === SUNDAY) {
    return {
      isOpen: false,
      label: 'Cerrado los domingos',
      sub: `Abrimos mañana a las ${formatHour(opensAt)}`,
    };
  }
  if (current >= opens && current < closes) {
    return {
      isOpen: true,
      label: 'Abierto ahora',
      sub: `Cierra hoy a las ${formatHour(closesAt)}`,
    };
  }
  return { isOpen: false, label: 'Cerrado', sub: `Abrimos a las ${formatHour(opensAt)}` };
}
