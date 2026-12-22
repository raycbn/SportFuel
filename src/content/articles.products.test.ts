import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/content/articles";
import { amazonSearchUrl } from "@/lib/amazon";

describe("guías con productos", () => {
  const withProducts = ARTICLES.filter((a) => a.products?.length);

  it("hay guías de producto y sus slugs son únicos", () => {
    expect(withProducts.length).toBeGreaterThanOrEqual(5);
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("no prometen precios ni descuentos y llevan fuentes y FAQ", () => {
    for (const a of withProducts) {
      const text = [a.title, a.description, ...a.body, ...a.faqs.map((f) => f.q + f.a), ...a.products!.map((p) => p.name + p.note)].join(" ");
      expect(text).not.toMatch(/[€$£]|\bdescuento|\boferta\b|\bbarato\b/i);
      expect(a.sources.length).toBeGreaterThan(0);
      expect(a.faqs.length).toBeGreaterThan(0);
      expect(a.body.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("los enlaces de Amazon llevan el tag", () => {
    expect(new URL(amazonSearchUrl("geles energéticos")).searchParams.get("tag")).toBe("pedalmap-21");
  });
});
