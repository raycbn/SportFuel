import { AFFILIATE_OFFERS, getActiveAffiliateOffers, type AffiliateOffer } from "@/features/nutrition-engine";
import { track } from "@/lib/analytics";
import { AMAZON_ASSOCIATE_DISCLOSURE } from "@/lib/amazon";
import { getProduct } from "@/features/nutrition-engine";
import { ft, useFt } from "@/i18n";

const PROVIDER_LABELS: Record<AffiliateOffer["provider"], string> = {
  amazon: "Amazon",
  decathlon: "Decathlon",
  myprotein: "Myprotein",
  bulk: "Bulk",
  deporvillage: "Deporvillage",
  hsn: "HSN",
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
            {offer.embedSrc ? (
              <iframe
                title={`${getProduct(offer.productId)?.name ?? offer.label ?? "Producto"}: ${PROVIDER_LABELS[offer.provider]}`}
                src={offer.embedSrc}
                loading="lazy"
                scrolling="no"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[490px] w-[265px] max-w-full overflow-hidden border-0"
                data-testid="affiliate-embed"
              />
            ) : (
            <a
              href={offer.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="text-sm font-medium underline"
              onClick={() => track("affiliate_clicked", { offerId: offer.id, productId: offer.productId, provider: offer.provider })}
            >
              {getProduct(offer.productId)?.name ? `${getProduct(offer.productId)?.name}: ` : ""}
              {ft("affiliate.cta", { provider: PROVIDER_LABELS[offer.provider] })}
            </a>
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-700">
        {ft("affiliate.disclosure")}
        {active.some((offer) => offer.provider === "amazon") ? ` ${AMAZON_ASSOCIATE_DISCLOSURE}` : ""}
      </p>
    </section>
  );
}
