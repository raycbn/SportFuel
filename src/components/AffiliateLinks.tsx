import { AFFILIATE_OFFERS, getActiveAffiliateOffers, type AffiliateOffer } from "@/features/nutrition-engine";
import { track } from "@/lib/analytics";
import { ft, useFt } from "@/i18n";

const PROVIDER_LABELS: Record<AffiliateOffer["provider"], string> = {
  amazon: "Amazon",
  decathlon: "Decathlon",
  myprotein: "Myprotein",
  bulk: "Bulk",
  deporvillage: "Deporvillage",
  brand: "Marca",
  store: "Tienda",
};

/**
 * Enlaces de afiliado para los productos de un plan. No pinta nada mientras no haya ofertas
 * activadas con un enlace https real, así que es seguro dejarlo montado desde ya.
 */
export function AffiliateLinks({ productIds, offers = AFFILIATE_OFFERS }: { productIds?: string[]; offers?: AffiliateOffer[] }) {
  useFt();
  const active = getActiveAffiliateOffers(productIds, offers);
  if (active.length === 0) return null;

  return (
    <section className="space-y-2" aria-label={ft("affiliate.heading")} data-testid="affiliate-links">
      <p className="text-xs font-semibold uppercase tracking-wide text-fuel-700">{ft("affiliate.heading")}</p>
      <ul className="space-y-2">
        {active.map((offer) => (
          <li key={offer.id}>
            <a
              href={offer.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="text-sm font-medium underline"
              onClick={() => track("affiliate_clicked", { offerId: offer.id, productId: offer.productId, provider: offer.provider })}
            >
              {ft("affiliate.cta", { provider: PROVIDER_LABELS[offer.provider] })}
            </a>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-700">{ft("affiliate.disclosure")}</p>
    </section>
  );
}
