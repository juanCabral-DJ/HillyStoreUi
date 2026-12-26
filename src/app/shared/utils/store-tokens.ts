/**
 * Sustituye {anticipo} y {dias} en textos escritos desde el panel, para que no se
 * contradigan con los ajustes de la tienda. Lo que no reconoce lo deja igual.
 */
export function fillStoreTokens(text: string, tokens: { anticipo: string; dias: string }): string {
  return text.replace(/\{(anticipo|dias|días)\}/gi, (_, name: string) =>
    name.toLowerCase() === 'anticipo' ? tokens.anticipo : tokens.dias,
  );
}
