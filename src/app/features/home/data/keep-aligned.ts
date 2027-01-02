/** Tiempo máximo que se espera a que terminen de cargar las secciones tras ir a un ancla */
const ANCHOR_SETTLE_MS = 3000;
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown'] as const;

/**
 * Al llegar desde otra página las secciones crecen mientras cargan y empujan el destino.
 * Lo mantiene en su sitio hasta que todo carga o la persona empieza a desplazarse.
 * Devuelve cómo dejar de hacerlo.
 */
export function keepAligned(host: HTMLElement, id: string): () => void {
  const target = host.querySelector(`#${CSS.escape(id)}`);
  if (!target) return () => undefined;

  let initial = true; // el observador avisa una vez al empezar, sin que nada haya cambiado
  const observer = new ResizeObserver(() => {
    if (!initial) target.scrollIntoView({ behavior: 'instant' });
    initial = false;
  });
  const stop = () => {
    observer.disconnect();
    clearTimeout(timer);
    USER_SCROLL_EVENTS.forEach((event) => removeEventListener(event, stop));
  };
  const timer = setTimeout(stop, ANCHOR_SETTLE_MS);
  USER_SCROLL_EVENTS.forEach((event) => addEventListener(event, stop, { passive: true }));
  observer.observe(host);
  return stop;
}
