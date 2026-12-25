import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AffiliateLinks } from "@/components/AffiliateLinks";
import { AFFILIATE_OFFERS, getActiveAffiliateOffers, isAffiliateOfferActive, type AffiliateOffer } from "@/features/nutrition-engine";
import { readAnalytics } from "@/lib/analytics";

const live: AffiliateOffer = { id: "t-1", productId: "gel", provider: "decathlon", network: "awin", region: "es", enabled: true, url: "https://example.com/aff?x=1" };

describe("enlaces de afiliado", () => {
  beforeEach(() => localStorage.clear());

  it("solo hay activas ofertas de Amazon (tag de afiliado) y de HSN (código PEDALMAP); el resto sigue apagado", () => {
    expect(AFFILIATE_OFFERS.length).toBeGreaterThan(0);
    const active = getActiveAffiliateOffers();
    expect(active.length).toBeGreaterThan(0);
    for (const offer of active) {
      expect(["amazon", "hsn"]).toContain(offer.provider);
      if (offer.provider === "amazon") {
        expect(new URL(offer.url!).searchParams.get("tag")).toBe("pedalmap-21");
      } else {
        const embed = new URL(offer.embedSrc!);
        expect(embed.hostname).toBe("www.hsnstore.com");
        expect(atob(embed.searchParams.get("linkid")!)).toContain("||PEDALMAP||");
      }
    }
  });

  it("un recuadro incrustado solo vale desde hsnstore.com por https", () => {
    const embed: AffiliateOffer = { id: "t-hsn", productId: "bar", provider: "hsn", network: "direct", region: "es", enabled: true, embedSrc: "https://www.hsnstore.com/affiliate/iframe/product?linkid=x" };
    expect(isAffiliateOfferActive(embed)).toBe(true);
    expect(isAffiliateOfferActive({ ...embed, embedSrc: "https://evil.example.com/affiliate/iframe/product" })).toBe(false);
    expect(isAffiliateOfferActive({ ...embed, embedSrc: "http://www.hsnstore.com/x" })).toBe(false);
    expect(isAffiliateOfferActive({ ...embed, enabled: false })).toBe(false);
  });

  it("con barrita y bebida de carbohidratos muestra los recuadros de HSN con el aviso de comisión", () => {
    render(<AffiliateLinks productIds={["bar", "cho-drink"]} />);
    expect(screen.getAllByTestId("affiliate-embed").length).toBe(2);
    expect(screen.getByText(/comisión/i)).toBeInTheDocument();
  });

  it("solo es activa una oferta habilitada con url https válida", () => {
    expect(isAffiliateOfferActive(live)).toBe(true);
    expect(isAffiliateOfferActive({ ...live, enabled: false })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: undefined })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "http://example.com" })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "javascript:alert(1)" })).toBe(false);
    expect(isAffiliateOfferActive({ ...live, url: "no es una url" })).toBe(false);
  });

  it("no renderiza nada sin ofertas activas para esos productos", () => {
    const { container } = render(<AffiliateLinks productIds={["banana"]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("con productos recomendados muestra Amazon con la frase obligatoria", () => {
    render(<AffiliateLinks productIds={["gel", "bottle"]} />);
    expect(screen.getAllByRole("link").length).toBe(2);
    expect(screen.getByText(/Como afiliado de Amazon, obtengo ingresos por las compras adscritas/)).toBeInTheDocument();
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
