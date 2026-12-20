import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AffiliateLinks } from "@/components/AffiliateLinks";
import { AFFILIATE_OFFERS, getActiveAffiliateOffers, isAffiliateOfferActive, type AffiliateOffer } from "@/features/nutrition-engine";
import { readAnalytics } from "@/lib/analytics";

const live: AffiliateOffer = { id: "t-1", productId: "gel", provider: "decathlon", network: "awin", region: "es", enabled: true, url: "https://example.com/aff?x=1" };

describe("enlaces de afiliado", () => {
  beforeEach(() => localStorage.clear());

  it("no hay ninguna oferta activa en el catálogo hasta que haya enlaces reales", () => {
    expect(AFFILIATE_OFFERS.length).toBeGreaterThan(0);
    expect(getActiveAffiliateOffers()).toEqual([]);
  });

  it("solo es activa una oferta habilitada con url https válida", () => {
    expect(isAffiliateOfferActive(live)).toBe(true);
    expect(isAffiliateOfferActive({ ...live, enabled: false })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: undefined })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "http://example.com" })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "javascript:alert(1)" })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "no es una url" })).toBe(false);
  });

  it("no renderiza nada sin ofertas activas", () => {
    const { container } = render(<AffiliateLinks productIds={["gel"]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("con una oferta activa muestra enlace sponsored, aviso y registra el clic", () => {
    render(<AffiliateLinks productIds={["gel"]} offers={[live]} />);
    const link = screen.getByRole("link", { name: /Decathlon/ });
    expect(link).toHaveAttribute("href", live.url);
    expect(link.getAttribute("rel")).toContain("sponsored");
    expect(screen.getByText(/comisión/i)).toBeInTheDocument();
    fireEvent.click(link);
    expect(readAnalytics().some((e) => e.event === "affiliate_clicked")).toBe(true);
  });

  it("filtra por productos del plan", () => {
    const { container } = render(<AffiliateLinks productIds={["bottle"]} offers={[live]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
