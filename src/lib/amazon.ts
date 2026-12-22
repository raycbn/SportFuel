/** ID de afiliado de Amazon (amazon.es) y utilidades para enlaces de búsqueda con tag. */
export const AMAZON_TAG = "pedalmap-21";

/** Frase obligatoria del programa de Afiliados de Amazon cuando se muestra un enlace suyo. */
export const AMAZON_ASSOCIATE_DISCLOSURE = "Como afiliado de Amazon, obtengo ingresos por las compras adscritas.";

/** Enlace de búsqueda en amazon.es con el tag de afiliado (no apunta a un producto ni a una marca concretos). */
export function amazonSearchUrl(query: string): string {
  const params = new URLSearchParams({ k: query, tag: AMAZON_TAG });
  return `https://www.amazon.es/s?${params.toString()}`;
}
