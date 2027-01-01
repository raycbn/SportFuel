import type { AffiliateOffer, CatalogProduct } from "../models/types";
import { ft } from "@/i18n";
import { amazonSearchUrl } from "@/lib/amazon";
import type { FuelMessageKey } from "@/i18n/messages/es";

const RAW_CATALOG: CatalogProduct[] = [
  { id: "banana", name: "Plátano", category: "real-food", carbohydrateG: 27, fluidMl: 0, sodiumMg: 1, servingLabel: "1 mediano", preference: "real-food", examplePriceEur: 0.3, costTier: "economy" },
  { id: "dates", name: "Dátiles", category: "real-food", carbohydrateG: 18, fluidMl: 0, sodiumMg: 1, servingLabel: "3 unidades", preference: "real-food", examplePriceEur: 0.4, costTier: "economy" },
  { id: "bread", name: "Pan", category: "real-food", carbohydrateG: 15, fluidMl: 0, sodiumMg: 140, servingLabel: "1 rebanada", preference: "real-food", examplePriceEur: 0.15, costTier: "economy" },
  { id: "honey", name: "Miel", category: "real-food", carbohydrateG: 16, fluidMl: 0, sodiumMg: 1, servingLabel: "20 g", preference: "real-food", examplePriceEur: 0.25, costTier: "economy" },
  { id: "fruit", name: "Fruta", category: "real-food", carbohydrateG: 20, fluidMl: 0, sodiumMg: 2, servingLabel: "1 ración", preference: "real-food", examplePriceEur: 0.4, costTier: "economy" },
  { id: "yogurt", name: "Yogur", category: "real-food", carbohydrateG: 15, fluidMl: 0, sodiumMg: 60, proteinG: 8, servingLabel: "125 g", preference: "real-food", examplePriceEur: 0.45, costTier: "economy" },
  { id: "rice", name: "Arroz cocido", category: "real-food", carbohydrateG: 28, fluidMl: 0, sodiumMg: 1, servingLabel: "100 g", preference: "real-food", examplePriceEur: 0.2, costTier: "economy" },
  { id: "bar", name: "Barrita", category: "bars", carbohydrateG: 25, fluidMl: 0, sodiumMg: 80, servingLabel: "1 barrita", preference: "mixed", examplePriceEur: 1.2, costTier: "mid" },
  { id: "gel", name: "Gel deportivo (ejemplo)", category: "gels", carbohydrateG: 22, fluidMl: 0, sodiumMg: 50, servingLabel: "1 gel", preference: "sports-products", examplePriceEur: 2.2, costTier: "sport" },
  { id: "isotonic", name: "Bebida isotónica", category: "isotonic", carbohydrateG: 30, fluidMl: 500, sodiumMg: 250, servingLabel: "500 ml", preference: "sports-products", examplePriceEur: 1.5, costTier: "mid" },
  { id: "cho-drink", name: "Bebida con carbohidratos", category: "sports-foods", carbohydrateG: 40, fluidMl: 500, sodiumMg: 200, servingLabel: "500 ml", preference: "sports-products", examplePriceEur: 1.8, costTier: "sport" },
  { id: "water", name: "Agua", category: "water", carbohydrateG: 0, fluidMl: 500, sodiumMg: 0, servingLabel: "500 ml", preference: "any", examplePriceEur: 0.2, costTier: "economy" },
  { id: "electrolytes", name: "Electrolitos (tableta/sobre)", category: "electrolytes", carbohydrateG: 2, fluidMl: 0, sodiumMg: 300, servingLabel: "1 ración", preference: "sports-products", examplePriceEur: 0.8, costTier: "mid" },
  { id: "bottle", name: "Bidón 500–750 ml", category: "bottles", carbohydrateG: 0, fluidMl: 0, sodiumMg: 0, servingLabel: "1 bidón", preference: "any", examplePriceEur: 6, costTier: "mid", notes: "Material reutilizable; no es un alimento." },
];

/** Nombre y ración en el idioma activo (el catálogo base está en español). */
export const CATALOG: CatalogProduct[] = RAW_CATALOG.map((item) =>
  Object.defineProperties({ ...item }, {
    name: { enumerable: true, get: () => ft(`cat.${item.id}.name` as FuelMessageKey) },
    servingLabel: { enumerable: true, get: () => ft(`cat.${item.id}.serving` as FuelMessageKey) },
  }),
);

/** Recuadro de producto de HSN (iframe). Los enlaces se abren en pestaña nueva. */
function hsnProductEmbed(linkId: string): string {
  const q = new URLSearchParams({ linkid: linkId, border: "1", typeline: "solid", colorline: "#FF6000", colortext: "#405976", colorlink: "#405976", showprice: "1", showbtnbuy: "1", targetblankiframe: "1" });
  return `https://www.hsnstore.com/affiliate/iframe/product?${q.toString()}`;
}

export const AFFILIATE_OFFERS: AffiliateOffer[] = [
  // Amazon (tag pedalmap-21): enlaces de búsqueda por tipo de producto, no por marca.
  { id: "aff-gel-amazon", productId: "gel", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("geles energéticos ciclismo") },
  { id: "aff-bar-amazon", productId: "bar", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("barritas energéticas ciclismo") },
  { id: "aff-iso-amazon", productId: "isotonic", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("bebida isotónica en polvo deporte") },
  { id: "aff-chodrink-amazon", productId: "cho-drink", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("bebida carbohidratos polvo ciclismo") },
  { id: "aff-electro-amazon", productId: "electrolytes", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("electrolitos sobres tabletas deporte") },
  { id: "aff-bottle-amazon", productId: "bottle", provider: "amazon", network: "amazon", region: "es", enabled: true, url: amazonSearchUrl("bidón bicicleta 750 ml") },
  { id: "aff-iso-decathlon", productId: "isotonic", provider: "decathlon", region: "es", enabled: false },
  { id: "aff-bar-brand", productId: "bar", provider: "brand", region: "eu", enabled: false },
  { id: "aff-electro-store", productId: "electrolytes", provider: "store", region: "es", enabled: false },
  // HSN (programa directo, código PEDALMAP): recuadro con foto y precio actualizado por HSN.
  { id: "aff-chodrink-hsn", productId: "cho-drink", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFJTLURFWHx8UEVEQUxNQVB8fGh0dHBzOi8vd3d3LmhzbnN0b3JlLmNvbS9tYXJjYXMvcmF3LXNlcmllcy9kZXh0cm9zYS1lbi1wb2x2bw==") },
  { id: "aff-bar-hsn", productId: "bar", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFNORi1CU1BFQ0F8fFBFREFMTUFQfHxodHRwczovL3d3dy5oc25zdG9yZS5jb20vbWFyY2FzL2Zvb2Qtc2VyaWVzL2JhcnJpdGEtc25lZWtlcnMtcHJvdGVpY2E=") },
  { id: "aff-electro-hsn", productId: "electrolytes", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFNOUy1FTFl8fFBFREFMTUFQfHxodHRwczovL3d3dy5oc25zdG9yZS5jb20vbWFyY2FzL3Nwb3J0LXNlcmllcy9ldm9seXRlcy1zYWxlcy1kZS1lbGVjdHJvbGl0b3M=") },
  { id: "aff-gel-hsn", productId: "gel", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFNOUy1FRUdTQ3x8UEVEQUxNQVB8fGh0dHBzOi8vd3d3LmhzbnN0b3JlLmNvbS9tYXJjYXMvc3BvcnQtc2VyaWVzL2V2b2VuZXJneS1nZWwtc2luLWNhZmVpbmE=") },
  { id: "aff-protein-bar-hsn", productId: "protein-bar", label: "Barrita proteica", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFNORi1CU1BFQ0F8fFBFREFMTUFQfHxodHRwczovL3d3dy5oc25zdG9yZS5jb20vbWFyY2FzL2Zvb2Qtc2VyaWVzL2JhcnJpdGEtc25lZWtlcnMtcHJvdGVpY2E=") },
  { id: "aff-glutamine-hsn", productId: "glutamine", label: "L-glutamina", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFJTLU1HfHxQRURBTE1BUHx8aHR0cHM6Ly93d3cuaHNuc3RvcmUuY29tL21hcmNhcy9yYXctc2VyaWVzL2wtZ2x1dGFtaW5hLWt5b3dhLXF1YWxpdHktZW4tcG9sdm8=") },
  { id: "aff-gel-caffeine-hsn", productId: "gel-caffeine", label: "Gel con cafeína", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: hsnProductEmbed("cHJvZHVjdHx8SFNOUy1FRUdHQ3x8UEVEQUxNQVB8fGh0dHBzOi8vd3d3LmhzbnN0b3JlLmNvbS9tYXJjYXMvc3BvcnQtc2VyaWVzL2V2b2VuZXJneS1nZWwtY29uLWNhZmVpbmE=") },
  // Programas solicitados en Awin (dic-2026). Activar solo cuando haya aprobación y un enlace real.
  { id: "aff-iso-decathlon-awin", productId: "isotonic", provider: "decathlon", network: "awin", region: "es", enabled: false },
  { id: "aff-chodrink-myprotein", productId: "cho-drink", provider: "myprotein", network: "awin", region: "es", enabled: false },
  { id: "aff-electro-myprotein", productId: "electrolytes", provider: "myprotein", network: "awin", region: "es", enabled: false },
  { id: "aff-chodrink-bulk", productId: "cho-drink", provider: "bulk", network: "awin", region: "es", enabled: false },
  { id: "aff-gel-deporvillage", productId: "gel", provider: "deporvillage", network: "awin", region: "es", enabled: false },
  { id: "aff-bottle-deporvillage", productId: "bottle", provider: "deporvillage", network: "awin", region: "es", enabled: false },
];

/** Una oferta solo es visible si está activada y tiene un enlace https válido (nunca enlaces falsos). */
export function isAffiliateOfferActive(offer: AffiliateOffer): boolean {
  const target = offer.url ?? offer.embedSrc;
  if (!offer.enabled || !target) return false;
  try {
    const parsed = new URL(target);
    if (parsed.protocol !== "https:") return false;
    // Un recuadro incrustado solo se admite desde el dominio de HSN.
    return offer.url ? true : parsed.hostname === "www.hsnstore.com";
  } catch {
    return false;
  }
}

export function getActiveAffiliateOffers(productIds?: string[], offers: AffiliateOffer[] = AFFILIATE_OFFERS): AffiliateOffer[] {
  return offers.filter((offer) => isAffiliateOfferActive(offer) && (!productIds || productIds.includes(offer.productId)));
}

export function getProduct(id: string): CatalogProduct | undefined {
  return CATALOG.find((item) => item.id === id);
}

export const DEFAULT_PANTRY_IDS = ["banana", "dates", "bread", "honey", "bar", "gel", "isotonic", "cho-drink", "water", "electrolytes", "fruit", "yogurt", "rice"];
