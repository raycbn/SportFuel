import type { ActivityGoal, Intensity, NutritionRuleMeta, SportId } from "../models/types";
import { ft } from "@/i18n";

export interface CaffeineStrategy {
  active: boolean;
  summary: string;
  timing: string;
  dose: {
    mgPerKgMin: number;
    mgPerKgMax: number;
    mgTotalMin: number;
    mgTotalMax: number;
    capped: boolean;
    capReason?: string;
  };
  sourceGuidance: string[];
  habitNote: string;
  sleepWarning: string;
  stackingWarning: string;
  disclaimer: string;
  meta: NutritionRuleMeta;
}

const META: NutritionRuleMeta = {
  ruleId: "caffeine-conservative-endurance",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-09-03",
  evidenceSources: [
    "issn-2021-caffeine-exercise",
    "efsa-2015-caffeine-safety",
    "issn-2023-coffee-sports",
  ],
  limitations: [
    ft("eng.9e974d6"),
    ft("eng.42f74a3"),
    ft("eng.424db6d"),
    ft("eng.ae3d4e1"),
  ],
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function calculateCaffeineStrategy(input: {
  bodyMassKg: number;
  durationMinutes: number;
  intensity: Intensity;
  sport: SportId;
  goal: ActivityGoal;
  caffeinePreferred?: boolean;
  caffeineHabit?: "none" | "low" | "moderate" | "high";
  caffeineSensitivity?: "normal" | "sensitive" | "resistant";
}): CaffeineStrategy {
  if (!input.caffeinePreferred) {
    return {
      active: false,
      summary: "",
      timing: "",
      dose: { mgPerKgMin: 0, mgPerKgMax: 0, mgTotalMin: 0, mgTotalMax: 0, capped: false },
      sourceGuidance: [],
      habitNote: "",
      sleepWarning: "",
      stackingWarning: "",
      disclaimer: "",
      meta: META,
    };
  }

  const weight = input.bodyMassKg;
  const duration = input.durationMinutes;

  const isShortEffort = duration < 45;
  const isLongEffort = duration >= 150;

  const sensitivity = input.caffeineSensitivity ?? "normal";
  const habit = input.caffeineHabit ?? "none";

  let mgPerKgMin = 3;
  let mgPerKgMax = 6;
  let singleCap = 200;
  let capped = false;
  let capReason: string | undefined;

  if (sensitivity === "sensitive") {
    mgPerKgMin = 1.5;
    mgPerKgMax = 3;
    singleCap = 100;
  } else if (sensitivity === "resistant") {
    mgPerKgMin = 3;
    mgPerKgMax = 6;
    singleCap = 200;
  }

  const rawMin = mgPerKgMin * weight;
  const rawMax = mgPerKgMax * weight;
  let totalMin = roundTo(rawMin, 10);
  let totalMax = roundTo(rawMax, 10);

  if (totalMax > singleCap) {
    totalMax = singleCap;
    capped = true;
    capReason = ft("eng.caf.cap", { mg: singleCap });
  }

  totalMin = clamp(totalMin, 30, totalMax);
  totalMax = clamp(totalMax, totalMin, singleCap);

  let timing = ft("eng.28e3415");
  if (isShortEffort) {
    timing = ft("eng.605088f");
  }

  let summary = "";
  if (isShortEffort) {
    summary = ft("eng.d037c30");
  } else if (isLongEffort) {
    summary = ft("eng.caf.long", { min: totalMin, max: totalMax });
  } else {
    summary = ft("eng.caf.moderate", { min: totalMin, max: totalMax });
  }

  const sourceGuidance = [
    ft("eng.431bb2c"),
    ft("eng.a45cbca"),
    ft("eng.25aa7b2"),
    ft("eng.4b3e616"),
  ];

  let habitNote = "";
  if (habit === "none") {
    habitNote = ft("eng.9f4e318");
  } else if (habit === "low" || habit === "moderate" || habit === "high") {
    habitNote = ft("eng.7fcd0eb");
  }

  const sleepWarning = ft("eng.22e6ecc");
  const stackingWarning = ft("eng.83bef67");

  const disclaimer =
    ft("eng.971e02d");

  return {
    active: true,
    summary,
    timing,
    dose: {
      mgPerKgMin: roundTo(mgPerKgMin, 0.1),
      mgPerKgMax: roundTo(mgPerKgMax, 0.1),
      mgTotalMin: totalMin,
      mgTotalMax: totalMax,
      capped,
      capReason,
    },
    sourceGuidance,
    habitNote,
    sleepWarning,
    stackingWarning,
    disclaimer,
    meta: META,
  };
}
