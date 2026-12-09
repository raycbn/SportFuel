import type { PlannerInput, PreRecoveryStrategy } from "../models/types";
import type { HydrationTarget, PreActivityPlan, RecoveryPlan } from "../models/types";
import { ft } from "@/i18n";

export function calculatePreRecoveryStrategy(
  input: PlannerInput,
  preActivity: PreActivityPlan,
  recovery: RecoveryPlan,
  hydration: HydrationTarget,
): PreRecoveryStrategy {
  const duration = input.durationMinutes;
  const isShort = duration < 45;
  const isMedium = duration >= 45 && duration < 120;
  const isLong = duration >= 120;
  const isVeryLong = duration >= 180;
  const isHighIntensity = input.intensity === "hard";
  const isCompetition = Boolean(input.competition);
  const hasSweatRate = typeof input.sweatRateLPerHour === "number" && input.sweatRateLPerHour > 0;
  const tolerance = input.digestiveTolerance ?? "normal";

  const preSummary = buildPreSummary(input, isShort, isMedium, isLong, isVeryLong, isHighIntensity, isCompetition);
  const preTiming = buildPreTiming(input, isShort, isMedium, isLong, isVeryLong, isCompetition);
  const preNutrition = buildPreNutrition(input, preActivity, tolerance, isCompetition);
  const preHydration = buildPreHydration(input, preActivity, hasSweatRate);

  const recoverySummary = buildRecoverySummary(input, isShort, isMedium, isLong, isVeryLong, isHighIntensity, isCompetition);
  const recoveryImmediate = buildRecoveryImmediate(input, isShort, isMedium, isLong, isVeryLong, isHighIntensity, isCompetition);
  const recoveryHydration = buildRecoveryHydration(input, hydration, hasSweatRate);
  const recoveryNutrition = buildRecoveryNutrition(input, recovery, tolerance, isCompetition);

  return {
    preActivity: {
      summary: preSummary,
      timingGuidance: preTiming,
      nutritionGuidance: preNutrition,
      hydrationGuidance: preHydration,
    },
    recovery: {
      summary: recoverySummary,
      immediateGuidance: recoveryImmediate,
      hydrationGuidance: recoveryHydration,
      nutritionGuidance: recoveryNutrition,
    },
  };
}

function buildPreSummary(
  _input: PlannerInput,
  isShort: boolean,
  _isMedium: boolean,
  isLong: boolean,
  isVeryLong: boolean,
  isHighIntensity: boolean,
  isCompetition: boolean,
): string {
  if (isCompetition) {
    return ft("eng.13b1bdd");
  }
  if (isShort) {
    return ft("eng.f530753");
  }
  if (isLong || isVeryLong) {
    return ft("eng.a5700ea");
  }
  if (isHighIntensity) {
    return ft("eng.ec925cd");
  }
  return ft("eng.a68c0f4");
}

function buildPreTiming(
  _input: PlannerInput,
  isShort: boolean,
  isMedium: boolean,
  isLong: boolean,
  isVeryLong: boolean,
  isCompetition: boolean,
): string[] {
  const guidance: string[] = [];

  if (isCompetition) {
    guidance.push(ft("eng.81241f8"));
    guidance.push(ft("eng.0ac43d2"));
    guidance.push(ft("eng.d0206f2"));
    return guidance;
  }

  if (isShort) {
    guidance.push(ft("eng.4505cdc"));
    guidance.push(ft("eng.68233e7"));
    return guidance;
  }

  if (isMedium) {
    guidance.push(ft("eng.ff2c6b2"));
    guidance.push(ft("eng.d286711"));
    return guidance;
  }

  if (isLong || isVeryLong) {
    guidance.push(ft("eng.63f6d34"));
    guidance.push(ft("eng.271b84e"));
    guidance.push(ft("eng.c357fc5"));
    return guidance;
  }

  guidance.push(ft("eng.e3fc172"));
  guidance.push(ft("eng.2e63fbd"));
  return guidance;
}

function buildPreNutrition(
  input: PlannerInput,
  preActivity: PreActivityPlan,
  tolerance: string,
  isCompetition: boolean,
): string[] {
  const guidance: string[] = [];

  if (isCompetition) {
    guidance.push(ft("eng.4e8a17b"));
    guidance.push(ft("eng.375db4f"));
    return guidance;
  }

  if (tolerance === "low") {
    guidance.push(ft("eng.b62ace9"));
    guidance.push(ft("eng.944ab47"));
    guidance.push(ft("eng.841b232"));
  } else if (tolerance === "trained") {
    guidance.push(ft("eng.794c59f"));
    guidance.push(ft("eng.acd8620"));
  } else {
    guidance.push(ft("eng.90401f8"));
    guidance.push(ft("eng.e125b4b"));
  }

  if (input.durationMinutes >= 120) {
    guidance.push(ft("eng.preTarget", { min: preActivity.exampleMealGramsMin, max: preActivity.exampleMealGramsMax }));
  }

  if (input.caffeinePreferred && input.durationMinutes >= 45) {
    guidance.push(ft("eng.a1a9405"));
  }

  return guidance;
}

function buildPreHydration(
  input: PlannerInput,
  _preActivity: PreActivityPlan,
  hasSweatRate: boolean,
): string[] {
  const guidance: string[] = [];

  guidance.push(ft("eng.05e1903"));
  guidance.push(ft("eng.82f01a1"));

  if (hasSweatRate) {
    guidance.push(ft("eng.sweatUse"));
  }

  if (input.temperatureC >= 28) {
    guidance.push(ft("eng.7c73caa"));
  }

  return guidance;
}

function buildRecoverySummary(
  _input: PlannerInput,
  isShort: boolean,
  _isMedium: boolean,
  isLong: boolean,
  isVeryLong: boolean,
  isHighIntensity: boolean,
  isCompetition: boolean,
): string {
  if (isCompetition) {
    return ft("eng.6a1f9d6");
  }
  if (isShort) {
    return ft("eng.4680455");
  }
  if (isVeryLong || isLong) {
    return ft("eng.87ea16d");
  }
  if (isHighIntensity) {
    return ft("eng.cbc4f96");
  }
  return ft("eng.dc84e9e");
}

function buildRecoveryImmediate(
  _input: PlannerInput,
  isShort: boolean,
  isMedium: boolean,
  isLong: boolean,
  isVeryLong: boolean,
  isHighIntensity: boolean,
  isCompetition: boolean,
): string[] {
  const guidance: string[] = [];

  if (isCompetition) {
    guidance.push(ft("eng.9146cd7"));
    guidance.push(ft("eng.76b67de"));
    return guidance;
  }

  if (isShort) {
    guidance.push(ft("eng.2cde0e3"));
    return guidance;
  }

  if (isLong || isVeryLong) {
    guidance.push(ft("eng.78c9b91"));
    guidance.push(ft("eng.ccc9e19"));
    guidance.push(ft("eng.ebbaaf2"));
  } else if (isMedium) {
    guidance.push(ft("eng.bf19cd7"));
    guidance.push(ft("eng.c5d522b"));
  } else {
    guidance.push(ft("eng.77add21"));
  }

  if (isHighIntensity) {
    guidance.push(ft("eng.539bd05"));
  }

  return guidance;
}

function buildRecoveryHydration(
  input: PlannerInput,
  _hydration: HydrationTarget,
  hasSweatRate: boolean,
): string[] {
  const guidance: string[] = [];

  if (hasSweatRate) {
    guidance.push(
      ft("eng.replaceGradual"),
    );
  } else {
    guidance.push(ft("eng.aae7b46"));
  }

  if (input.temperatureC >= 28) {
    guidance.push(ft("eng.7f0448a"));
  }

  guidance.push(ft("eng.c4a36ef"));
  guidance.push(ft("eng.f0e3157"));

  return guidance;
}

function buildRecoveryNutrition(
  input: PlannerInput,
  recovery: RecoveryPlan,
  tolerance: string,
  isCompetition: boolean,
): string[] {
  const guidance: string[] = [];

  if (isCompetition) {
    guidance.push(ft("eng.aeb5ac3"));
    guidance.push(ft("eng.ba1c20b"));
    return guidance;
  }

  guidance.push(recovery.carbohydrateNote);

  if (input.durationMinutes >= 60) {
    guidance.push(recovery.proteinNote);
  }

  if (tolerance === "low") {
    guidance.push(ft("eng.ffc70b6"));
    guidance.push(ft("eng.9a73d50"));
  } else if (tolerance === "trained") {
    guidance.push(ft("eng.09c7dc6"));
  }

  guidance.push(ft("eng.examples", { list: recovery.mealExamples.slice(0, 2).join("; ") }));

  return guidance;
}
