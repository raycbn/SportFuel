import type { SweatRateInput, SweatRateResult, ValidationIssue } from "../models/types";
import { INPUT_LIMITS } from "../rules/limits";
import { ft } from "@/i18n";

export function validateSweatRateInput(input: Partial<SweatRateInput>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const fields: Array<[keyof SweatRateInput, number | undefined, number, number, string]> = [
    ["weightBeforeKg", input.weightBeforeKg, INPUT_LIMITS.weightBeforeKg.min, INPUT_LIMITS.weightBeforeKg.max, ft("eng.23d083a")],
    ["weightAfterKg", input.weightAfterKg, INPUT_LIMITS.weightAfterKg.min, INPUT_LIMITS.weightAfterKg.max, ft("eng.e0427d6")],
    ["fluidIngestedMl", input.fluidIngestedMl, INPUT_LIMITS.fluidIngestedMl.min, INPUT_LIMITS.fluidIngestedMl.max, ft("eng.6bbdbcc")],
    ["durationMinutes", input.durationMinutes, INPUT_LIMITS.durationMinutes.min, INPUT_LIMITS.durationMinutes.max, "duración"],
  ];
  for (const [field, value, min, max, label] of fields) {
    if (value === undefined || Number.isNaN(value)) {
      issues.push({ field, code: "required", message: ft("eng.v.required", { label }) });
    } else if (value < min || value > max) {
      issues.push({ field, code: "range", message: ft("eng.v.range", { label, min, max }) });
    }
  }
  if (
    input.urineDuringMl !== undefined &&
    (input.urineDuringMl < INPUT_LIMITS.urineDuringMl.min || input.urineDuringMl > INPUT_LIMITS.urineDuringMl.max)
  ) {
    issues.push({ field: "urineDuringMl", code: "range", message: ft("eng.d05c985") });
  }
  return issues;
}

export function calculateSweatRate(input: SweatRateInput): SweatRateResult {
  const urineL = (input.urineDuringMl ?? 0) / 1000;
  const fluidL = input.fluidIngestedMl / 1000;
  const sweatLossL = input.weightBeforeKg - input.weightAfterKg + fluidL - urineL;
  const hours = input.durationMinutes / 60;
  const sweatRateLPerHour = hours > 0 ? sweatLossL / hours : 0;
  const warnings: string[] = [];

  if (sweatLossL < 0) {
    warnings.push(ft("eng.ec249aa"));
  }
  if (sweatRateLPerHour > 2.5) {
    warnings.push(ft("eng.e9506d2"));
  }
  if (Math.abs(input.weightBeforeKg - input.weightAfterKg) > 5) {
    warnings.push(ft("eng.772e658"));
  }

  return {
    sweatLossL: Math.round(sweatLossL * 100) / 100,
    sweatRateLPerHour: Math.round(sweatRateLPerHour * 100) / 100,
    formula: ft("eng.35874e7"),
    limitations: [
      ft("eng.c588635"),
      ft("eng.085659c"),
      ft("eng.894dae6"),
      ft("eng.a067484"),
    ],
    warnings,
    clinicalDisclaimer:
      ft("eng.8b6da18"),
  };
}
