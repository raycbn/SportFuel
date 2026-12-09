/**
 * Idiomas de Fuel: los mismos que PedalMap (es, ca, pt, fr, en).
 *
 * - Embebido en PedalMap (/fuel): comparte `pm_locale` en localStorage y escucha el evento
 *   `pm-locale-change` que lanza PedalMap al cambiar de idioma.
 * - En fuel.pedalmap.es: el enlace desde PedalMap trae `?lang=`; si no, se usa lo guardado o
 *   el idioma del navegador.
 */
import { useSyncExternalStore } from "react";
import { es, type FuelMessageKey } from "./messages/es";
import { ca } from "./messages/ca";
import { pt } from "./messages/pt";
import { fr } from "./messages/fr";
import { en } from "./messages/en";

export const FUEL_LOCALES = ["es", "ca", "pt", "fr", "en"] as const;
export type FuelLocale = (typeof FUEL_LOCALES)[number];
const STORAGE_KEY = "pm_locale";
const CATALOGS: Record<FuelLocale, Record<FuelMessageKey, string>> = { es, ca, pt, fr, en };
export const FUEL_INTL_TAG: Record<FuelLocale, string> = {
  es: "es-ES",
  ca: "ca-ES",
  pt: "pt-PT",
  fr: "fr-FR",
  en: "en-GB",
};

function isLocale(v: unknown): v is FuelLocale {
  return typeof v === "string" && (FUEL_LOCALES as readonly string[]).includes(v);
}

function fromTag(tag: string | null | undefined): FuelLocale | null {
  const base = String(tag || "").toLowerCase().split("-")[0];
  if (isLocale(base)) return base;
  if (base === "va") return "ca";
  if (base === "gl" || base === "eu" || base === "oc") return "es";
  return null;
}

function detect(): FuelLocale {
  // Los tests comprueban textos en español: no dependen del idioma del entorno.
  if (import.meta.env?.MODE === "test") return "es";
  try {
    const fromUrl = fromTag(new URLSearchParams(window.location.search).get("lang"));
    if (fromUrl) {
      try {
        localStorage.setItem(STORAGE_KEY, fromUrl);
      } catch {
        /* sin almacenamiento */
      }
      return fromUrl;
    }
  } catch {
    /* sin window */
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* sin almacenamiento */
  }
  if (typeof navigator !== "undefined") {
    for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const hit = fromTag(tag);
      if (hit) return hit;
    }
  }
  return "es";
}

let current: FuelLocale | null = null;
const listeners = new Set<() => void>();

function ensure(): FuelLocale {
  if (current === null) {
    current = typeof window === "undefined" ? "es" : detect();
    if (typeof window !== "undefined") {
      window.addEventListener("pm-locale-change", (e) => {
        const next = (e as CustomEvent).detail;
        if (isLocale(next)) setFuelLocale(next);
      });
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && isLocale(e.newValue)) setFuelLocale(e.newValue);
      });
    }
  }
  return current;
}

export function getFuelLocale(): FuelLocale {
  return ensure();
}

export function setFuelLocale(locale: FuelLocale): void {
  ensure();
  if (!isLocale(locale) || locale === current) return;
  current = locale;
  try {
    document.documentElement.lang = locale;
  } catch {
    /* sin DOM */
  }
  for (const fn of listeners) fn();
}

/** Texto traducido; `{var}` se sustituye por `vars.var`. */
export function ft(key: FuelMessageKey, vars?: Record<string, string | number>): string {
  const text = CATALOGS[ensure()][key] ?? es[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Formato de números con el idioma activo. */
export function fnum(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(FUEL_INTL_TAG[ensure()], options).format(value);
}

export function useFt(): { ft: typeof ft; locale: FuelLocale } {
  const locale = useSyncExternalStore(
    (fn) => {
      ensure();
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => ensure(),
    () => "es" as FuelLocale,
  );
  return { ft, locale };
}

/** Solo tests. */
export function __setFuelLocaleForTests(locale: FuelLocale): void {
  current = locale;
}
