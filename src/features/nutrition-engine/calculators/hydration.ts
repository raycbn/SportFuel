import type { HydrationTarget, Intensity, PlannerInput } from "../models/types";
import { OUTPUT_CAPS } from "../rules/limits";
import { clamp, roundTo } from "./validate";
import { ft } from "@/i18n";

const META = {
  ruleId: "hydration-range-not-exact-dose",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: ["sawka-2007-acsm-fluid", "thomas-2016-acsm", "jeukendrup-2011"],
  limitations: [
    ft("eng.8643970"),
    ft("eng.6945af9"),
    ft("eng.6fdfcfb"),
  ],
};

function temperatureBand(tempC: number): { min: number; typical: number; max: number; label: string } {
  if (tempC < 10) return { min: 300, typical: 400, max: 600, label: ft("eng.temp.cool") };
  if (tempC < 18) return { min: 350, typical: 500, max: 700, label: ft("eng.temp.mild") };
  if (tempC < 25) return { min: 400, typical: 600, max: 850, label: ft("eng.temp.temperate") };
  if (tempC < 30) return { min: 500, typical: 750, max: 1000, label: ft("eng.temp.warm") };
  return { min: 600, typical: 900, max: 1200, label: ft("eng.temp.hot") };
}

function intensityFactor(intensity: Intensity): number {
  if (intensity === "easy") return 0.85;
  if (intensity === "hard") return 1.12;
  return 1;
}

export function calculateHydration(input: PlannerInput): HydrationTarget {
  const hours = input.durationMinutes / 60;
  const warnings: string[] = [
    ft("eng.def02b9"),
    ft("eng.35eda3d"),
  ];

  if (input.sweatRateLPerHour) {
    const sweatMl = input.sweatRateLPerHour * 1000;
    const min = roundTo(clamp(sweatMl * 0.6, OUTPUT_CAPS.hydrationMlPerHour.min, OUTPUT_CAPS.hydrationMlPerHour.max), 50);
    const max = roundTo(clamp(sweatMl * 1.0, OUTPUT_CAPS.hydrationMlPerHour.min, OUTPUT_CAPS.hydrationMlPerHour.max), 50);
    const typical = roundTo(clamp(sweatMl * 0.8, min, max), 50);
    if (sweatMl > 1500) {
      warnings.push(ft("eng.3b47076"));
    }
    return {
      mlPerHourMin: min,
      mlPerHourMax: Math.max(min, max),
      mlPerHourTypical: typical,
      totalMlMin: roundTo(min * hours, 50),
      totalMlMax: roundTo(max * hours, 50),
      usedMeasuredSweatRate: true,
      assumptions: [
        ft("eng.5f91e63"),
        ft("eng.0a00bb2"),
      ],
      warnings,
      why: ft("eng.4f6f290"),
      meta: META,
    };
  }

  const band = temperatureBand(input.temperatureC);
  const factor = intensityFactor(input.intensity);
  let massFactor = 1;
  if (input.bodyMassKg < 60) massFactor = 0.9;
  if (input.bodyMassKg > 85) massFactor = 1.08;

  let min = band.min * factor * massFactor;
  let typical = band.typical * factor * massFactor;
  let max = band.max * factor * massFactor;

  if (input.sport === "running" || input.sport === "trail") {
    max *= 0.95;
    typical *= 0.95;
  }

  min = roundTo(clamp(min, OUTPUT_CAPS.hydrationMlPerHour.min, OUTPUT_CAPS.hydrationMlPerHour.max), 50);
  max = roundTo(clamp(max, OUTPUT_CAPS.hydrationMlPerHour.min, OUTPUT_CAPS.hydrationMlPerHour.max), 50);
  typical = roundTo(clamp(typical, min, max), 50);

  if (input.temperatureC >= 30) {
    warnings.push(ft("eng.0703ef2"));
  }
  if (input.durationMinutes > 180 && input.temperatureC < 12) {
    warnings.push(ft("eng.e47e0c5"));
  }

  return {
    mlPerHourMin: min,
    mlPerHourMax: Math.max(min, max),
    mlPerHourTypical: typical,
    totalMlMin: roundTo(min * hours, 50),
    totalMlMax: roundTo(max * hours, 50),
    usedMeasuredSweatRate: false,
    assumptions: [
      ft("eng.temp.class", { t: input.temperatureC, band: band.label }),
      ft("eng.8c4ce45"),
      ft("eng.812b46f"),
    ],
    warnings,
    why: ft("eng.04da3c9"),
    meta: META,
  };
}
