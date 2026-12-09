import type { ActivityGoal, CarbohydrateTarget, Intensity, PlannerInput, SportId } from "../models/types";
import { OUTPUT_CAPS } from "../rules/limits";
import { clamp, roundTo } from "./validate";
import { ft } from "@/i18n";

const META = {
  ruleId: "cho-endurance-duration-intensity",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: [
    "thomas-2016-acsm",
    "burke-2011-ioc-cho",
    "kerksick-2017-issn-timing",
    "jeukendrup-2011",
    "sen-2025-consensus",
    "podlogar-2022",
  ],
  limitations: [
    ft("eng.c96b266"),
    ft("eng.45b3f96"),
    ft("eng.7927557"),
  ],
};

interface DurationBand {
  min: number;
  typical: number;
  max: number;
  mouthRinseOptional: boolean;
  multipleTransportable: boolean;
  gutTraining?: string;
  why: string;
}

function durationBand(minutes: number): DurationBand {
  if (minutes < 45) {
    return {
      min: 0,
      typical: 0,
      max: 0,
      mouthRinseOptional: false,
      multipleTransportable: false,
      why: ft("eng.be9bc45"),
    };
  }
  if (minutes < 75) {
    return {
      min: 0,
      typical: 15,
      max: 30,
      mouthRinseOptional: true,
      multipleTransportable: false,
      why: ft("eng.aba0316"),
    };
  }
  if (minutes < 150) {
    return {
      min: 30,
      typical: 45,
      max: 60,
      mouthRinseOptional: false,
      multipleTransportable: false,
      why: ft("eng.cd94e0e"),
    };
  }
  if (minutes <= 180) {
    return {
      min: 45,
      typical: 60,
      max: 75,
      mouthRinseOptional: false,
      multipleTransportable: true,
      gutTraining:
        ft("eng.14d5818"),
      why: ft("eng.9256c3c"),
    };
  }
  return {
    min: 60,
    typical: 75,
    max: 90,
    mouthRinseOptional: false,
    multipleTransportable: true,
    gutTraining:
      ft("eng.be5f287"),
    why: ft("eng.34d6b9a"),
  };
}

function intensityShift(intensity: Intensity): number {
  if (intensity === "easy") return -10;
  if (intensity === "hard") return 8;
  return 0;
}

function goalShift(goal: ActivityGoal): number {
  if (goal === "complete") return -6;
  if (goal === "perform") return 6;
  return 0;
}

function sportPracticalFactor(sport: SportId): { delta: number; note?: string } {
  if (sport === "running" || sport === "trail") {
    return {
      delta: -5,
      note: ft("eng.8d570d8"),
    };
  }
  if (sport === "hiking") {
    return {
      delta: -12,
      note: ft("eng.c5b286c"),
    };
  }
  if (sport === "football") {
    return {
      delta: -8,
      note: ft("eng.0260d90"),
    };
  }
  return { delta: 0 };
}

export function calculateCarbohydrate(input: PlannerInput): CarbohydrateTarget {
  const band = durationBand(input.durationMinutes);
  const sport = sportPracticalFactor(input.sport);
  const shift = intensityShift(input.intensity) + goalShift(input.goal) + sport.delta;

  let min = clamp(band.min + Math.min(shift, 0), 0, OUTPUT_CAPS.carbohydrateGPerHour.max);
  let max = clamp(band.max + Math.max(shift, 0), 0, OUTPUT_CAPS.carbohydrateGPerHour.max);
  let typical = clamp(band.typical + shift, min, max);

  if (input.digestiveTolerance === "low") {
    max = clamp(max - 10, 0, max);
    typical = clamp(typical - 8, min, max);
  }
  if (input.digestiveTolerance === "trained" && input.durationMinutes >= 150) {
    max = clamp(max + 5, 0, OUTPUT_CAPS.carbohydrateGPerHour.max);
  }

  if (min > max) min = max;
  typical = clamp(typical, min, max);

  min = roundTo(min, 5);
  max = roundTo(max, 5);
  typical = roundTo(typical, 5);
  if (min > max) min = max;

  const hours = input.durationMinutes / 60;
  const assumptions = [
    ft("eng.cho.durationBand", { min: input.durationMinutes }),
    ft("eng.cho.shift", { intensity: ft(`eng.intensity.${input.intensity}`), goal: ft(`eng.goal.${input.goal}`) }),
  ];
  if (sport.note) assumptions.push(sport.note);
  if (input.durationMinutes >= 150) {
    assumptions.push(ft("eng.a25d753"));
  }

  const warnings: string[] = [];
  if (max >= 75) {
    warnings.push(ft("eng.f1993b7"));
  }
  if (input.durationMinutes < 45 && input.goal === "perform") {
    warnings.push(ft("eng.902cfc8"));
  }

  return {
    gramsPerHourMin: min,
    gramsPerHourMax: max,
    gramsPerHourTypical: typical,
    totalGramsMin: roundTo(min * hours, 5),
    totalGramsMax: roundTo(max * hours, 5),
    multipleTransportableRecommended: band.multipleTransportable || typical > 60,
    mouthRinseOptional: band.mouthRinseOptional,
    gutTrainingNote: band.gutTraining,
    assumptions,
    warnings,
    why: band.why,
    meta: META,
  };
}
