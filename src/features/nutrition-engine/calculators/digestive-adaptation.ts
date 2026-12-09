import { ft } from "@/i18n";
export interface DigestiveAdaptation {
  tolerance: "low" | "normal" | "trained";
  summary: string;
  timingGuidance: string[];
  foodGuidance: string[];
  carbohydrateNote: string;
}

function lowAdaptation(): DigestiveAdaptation {
  return {
    tolerance: "low",
    summary: ft("eng.5b03a5b"),
    timingGuidance: [
      ft("eng.c594549"),
      ft("eng.a9bb2d4"),
      ft("eng.4121d0c"),
    ],
    foodGuidance: [
      ft("eng.59965dd"),
      ft("eng.78157c1"),
      ft("eng.8f068d0"),
    ],
    carbohydrateNote: ft("eng.92f605b"),
  };
}

function normalAdaptation(): DigestiveAdaptation {
  return {
    tolerance: "normal",
    summary: ft("eng.9acc80d"),
    timingGuidance: [
      ft("eng.cf631c1"),
      ft("eng.14d2f14"),
    ],
    foodGuidance: [
      ft("eng.c8b5604"),
      ft("eng.noNewFoods"),
    ],
    carbohydrateNote: ft("eng.9d1d281"),
  };
}

function trainedAdaptation(): DigestiveAdaptation {
  return {
    tolerance: "trained",
    summary: ft("eng.7ff12b9"),
    timingGuidance: [
      ft("eng.c6fb88a"),
      ft("eng.37fb496"),
      ft("eng.8dd84f9"),
    ],
    foodGuidance: [
      ft("eng.3c6f580"),
      ft("eng.9c91212"),
      ft("eng.9445452"),
    ],
    carbohydrateNote: ft("eng.c553d96"),
  };
}

export function calculateDigestiveAdaptation(tolerance: "low" | "normal" | "trained"): DigestiveAdaptation {
  if (tolerance === "low") return lowAdaptation();
  if (tolerance === "trained") return trainedAdaptation();
  return normalAdaptation();
}
