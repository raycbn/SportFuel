import type { ElectrolyteEstimate, HydrationTarget, PlannerInput } from "../models/types";
import { OUTPUT_CAPS } from "../rules/limits";
import { clamp, roundTo } from "./validate";
import { ft } from "@/i18n";

const META = {
  ruleId: "sodium-contextual-not-megadose",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: ["sawka-2007-acsm-fluid", "acsm-1996-fluid", "thomas-2016-acsm"],
  limitations: [
    ft("eng.f064a60"),
    ft("eng.580ec58"),
    ft("eng.7afcde3"),
  ],
};

export function calculateElectrolytes(input: PlannerInput, hydration: HydrationTarget): ElectrolyteEstimate {
  const shortAndCool = input.durationMinutes < 60 && input.temperatureC < 25;

  if (shortAndCool) {
    return {
      applicable: false,
      sodiumMgPerHourMin: 0,
      sodiumMgPerHourMax: 0,
      contextualNote:
        ft("eng.1a85a9c"),
      assumptions: [ft("eng.f60dc02")],
      warnings: [],
      why: ft("eng.ecb54ae"),
      meta: META,
    };
  }

  const lowConc = 300;
  const highConc = 700;
  const min = roundTo(
    clamp((hydration.mlPerHourMin / 1000) * lowConc, OUTPUT_CAPS.sodiumMgPerHour.min, OUTPUT_CAPS.sodiumMgPerHour.max),
    50,
  );
  const max = roundTo(
    clamp((hydration.mlPerHourMax / 1000) * highConc, OUTPUT_CAPS.sodiumMgPerHour.min, OUTPUT_CAPS.sodiumMgPerHour.max),
    50,
  );

  const warnings = [
    ft("eng.3afb894"),
    ft("eng.0c33ef0"),
  ];

  return {
    applicable: true,
    sodiumMgPerHourMin: min,
    sodiumMgPerHourMax: Math.max(min, max),
    contextualNote:
      ft("eng.cec440c"),
    assumptions: [
      ft("eng.484b16b"),
      ft("eng.4b19c6e"),
    ],
    warnings,
    why: ft("eng.6cbd0dd"),
    meta: META,
  };
}
