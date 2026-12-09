import { ft } from "@/i18n";
import type { FuelMessageKey } from "@/i18n/messages/es";
import type { ActivityGoal, FuelPreference, Intensity, SportId } from "@/features/nutrition-engine";

/** Objeto cuyas propiedades devuelven el texto en el idioma activo al leerlas. */
function localizedLabels<K extends string>(keys: Record<K, string>): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const [id, key] of Object.entries(keys) as [K, string][]) {
    Object.defineProperty(out, id, { enumerable: true, get: () => ft(key as FuelMessageKey) });
  }
  return out;
}

export const SPORT_LABELS: Record<SportId, string> = localizedLabels({
  cycling: "lbl.sport.cycling",
  running: "lbl.sport.running",
  trail: "lbl.sport.trail",
  hiking: "lbl.sport.hiking",
  triathlon: "lbl.sport.triathlon",
  football: "lbl.sport.football",
  swimming: "lbl.sport.swimming",
  mtb: "lbl.sport.mtb",
  gravel: "lbl.sport.gravel",
  tennis: "lbl.sport.tennis",
  padel: "lbl.sport.padel",
  crossfit: "lbl.sport.crossfit",
  skiing: "lbl.sport.skiing",
});

export const SPORT_READY: SportId[] = ["cycling", "running", "trail", "hiking", "triathlon", "football"];

export const INTENSITY_LABELS: Record<Intensity, string> = localizedLabels({
  easy: "lbl.intensity.easy",
  moderate: "lbl.intensity.moderate",
  hard: "lbl.intensity.hard",
});

export const GOAL_LABELS: Record<ActivityGoal, string> = localizedLabels({
  complete: "lbl.goal.complete",
  train: "lbl.goal.train",
  perform: "lbl.goal.perform",
});

export const PREFERENCE_LABELS: Record<FuelPreference, string> = localizedLabels({
  "real-food": "lbl.pref.real-food",
  "sports-products": "lbl.pref.sports-products",
  mixed: "lbl.pref.mixed",
});

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}
