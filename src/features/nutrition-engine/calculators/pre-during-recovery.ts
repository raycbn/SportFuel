import type {
  DuringActivityPlan,
  FoodExample,
  FuelPreference,
  PlannerInput,
  PreActivityPlan,
  RecoveryPlan,
  TimelineEvent,
} from "../models/types";
import type { CarbohydrateTarget } from "../models/types";
import type { HydrationTarget } from "../models/types";
import { roundTo } from "./validate";
import { ft } from "@/i18n";

const PRE_META = {
  ruleId: "pre-activity-cho-1-4gkg",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: ["thomas-2016-acsm", "burke-2011-ioc-cho"],
  limitations: [
    ft("eng.f9adf04"),
    ft("eng.ea33cf5"),
  ],
};

const DURING_META = {
  ruleId: "during-timeline-30min",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: ["thomas-2016-acsm", "kerksick-2017-issn-timing", "jeukendrup-2011"],
  limitations: [ft("eng.4c9c0ff")],
};

const RECOVERY_META = {
  ruleId: "recovery-no-magic-window",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-08-15",
  evidenceSources: ["thomas-2016-acsm", "kerksick-2017-issn-timing", "jager-2017-issn-protein"],
  limitations: [
    ft("eng.e371759"),
    ft("eng.06acd4f"),
  ],
};

function examplesFor(preference: FuelPreference, sport?: PlannerInput["sport"]): FoodExample[] {
  if (sport === "hiking") {
    return [
      { name: ft("eng.d009275"), reason: ft("eng.0ad3184") },
      { name: ft("eng.40c8309"), reason: ft("eng.d14764c") },
    ];
  }
  if (sport === "football") {
    return [
      { name: ft("eng.918d7b9"), reason: ft("eng.e308991") },
      { name: ft("eng.997b970"), reason: ft("eng.94f1718") },
    ];
  }
  if (sport === "triathlon") {
    return [
      { name: ft("eng.4bd03f8"), reason: ft("eng.9c9ada6") },
      { name: ft("eng.f910a3a"), reason: ft("eng.77303cf") },
    ];
  }
  if (preference === "sports-products") {
    return [
      { name: ft("eng.9d08ade"), reason: ft("eng.537135d") },
      { name: ft("eng.3484f88"), reason: ft("eng.e97c05e") },
    ];
  }
  if (preference === "real-food") {
    return [
      { name: ft("eng.c4b45b7"), reason: ft("eng.5ca442a") },
      { name: ft("eng.de61ed9"), reason: ft("eng.b4f44d6") },
      { name: ft("eng.e1b4783"), reason: ft("eng.c68d699") },
    ];
  }
  return [
    { name: ft("eng.6e7a241"), reason: ft("eng.a177e07") },
    { name: ft("eng.c6f9683"), reason: ft("eng.ce6c4ca") },
  ];
}

export function calculatePreActivity(input: PlannerInput): PreActivityPlan {
  const longSession = input.durationMinutes >= 90;
  const minG = longSession ? 1 : 1;
  const maxG = longSession ? 2.5 : 2;
  return {
    timingLabel: ft("eng.d3d4c08"),
    carbohydrateGPerKgMin: minG,
    carbohydrateGPerKgMax: maxG,
    exampleMealGramsMin: roundTo(minG * input.bodyMassKg, 5),
    exampleMealGramsMax: roundTo(maxG * input.bodyMassKg, 5),
    hydrationNote:
      ft("eng.a74dfdb"),
    foodExamples: examplesFor(input.fuelPreference, input.sport),
    assumptions: [
      ft("eng.8808ebb"),
      ft("eng.1c095db"),
    ],
    why: ft("eng.3454498"),
    meta: PRE_META,
  };
}

function eventItems(preference: FuelPreference, cho: number, fluid: number): string[] {
  const items: string[] = [];
  if (cho > 0) {
    if (preference === "real-food") items.push(ft("eng.5f219da"));
    else if (preference === "sports-products") items.push(ft("eng.0294c2e"));
    else items.push(ft("eng.17d7faa"));
  }
  if (fluid > 0) items.push(ft("eng.71280cb"));
  return items;
}

export function calculateDuring(
  input: PlannerInput,
  carbohydrate: CarbohydrateTarget,
  hydration: HydrationTarget,
): DuringActivityPlan {
  const startNote =
    input.sport === "triathlon"
      ? ft("eng.b38d83c")
      : input.sport === "hiking"
        ? ft("eng.d642539")
        : input.sport === "football"
          ? ft("eng.751bad4")
          : ft("eng.98f71b4");

  const events: TimelineEvent[] = [
    {
      minute: 0,
      label: input.sport === "triathlon" ? ft("eng.f7b62f5") : ft("eng.lbl.start"),
      items:
        input.sport === "triathlon"
          ? [ft("eng.3d3e2b5")]
          : input.sport === "football"
            ? [ft("eng.45d6d16")]
            : [ft("eng.4e7da74")],
      note: startNote,
    },
  ];

  if (carbohydrate.gramsPerHourTypical === 0 && input.durationMinutes < 45) {
    events.push({
      minute: input.durationMinutes,
      label: ft("eng.lbl.finish"),
      items: [ft("eng.55618f6")],
    });
    return {
      events,
      strategySummary: ft("eng.b0d3419"),
      why: ft("eng.d2c0aec"),
      meta: DURING_META,
    };
  }

  if (input.sport === "football") {
    const half = Math.min(45, Math.max(30, Math.round(input.durationMinutes / 2)));
    const choBreak = roundTo((carbohydrate.gramsPerHourTypical * 15) / 60, 5);
    const fluidBreak = roundTo((hydration.mlPerHourTypical * 15) / 60, 25);
    if (input.durationMinutes >= 60) {
      events.push({
        minute: half,
        label: ft("eng.lbl.half"),
        carbohydrateGrams: choBreak || undefined,
        fluidMl: fluidBreak || undefined,
        items: [
          ft("eng.85b3048"),
          carbohydrate.gramsPerHourTypical > 0
            ? ft("eng.a14c0a0")
            : ft("eng.362f4c7"),
        ],
      });
    }
    events.push({
      minute: input.durationMinutes,
      label: ft("eng.lbl.fulltime"),
      items: [ft("eng.70b2be7")],
    });
    return {
      events,
      strategySummary:
        ft("eng.a217b92"),
      why: ft("eng.af9ed8e"),
      meta: DURING_META,
    };
  }

  const step = input.sport === "hiking" || input.durationMinutes >= 240 ? 40 : 30;
  const choPerEvent = roundTo((carbohydrate.gramsPerHourTypical * step) / 60, 5);
  const fluidPerEvent = roundTo((hydration.mlPerHourTypical * step) / 60, 25);
  const lastIntake = Math.max(step, input.durationMinutes - 15);

  for (let minute = step; minute < lastIntake; minute += step) {
    if (events.length >= 9) break;
    events.push({
      minute,
      label: formatMinute(minute),
      carbohydrateGrams: choPerEvent,
      fluidMl: fluidPerEvent,
      items: eventItems(input.fuelPreference, choPerEvent, fluidPerEvent),
    });
  }

  events.push({
    minute: input.durationMinutes,
    label: ft("eng.lbl.finish"),
    items: [ft("eng.b660585")],
  });

  const sportSummary =
    input.sport === "triathlon"
      ? ft("eng.8445cf6")
      : input.sport === "hiking"
        ? ft("eng.fe621a4")
        : "";

  return {
    events,
    strategySummary: (carbohydrate.multipleTransportableRecommended
      ? ft("eng.c601007")
      : ft("eng.0bbea25")) + sportSummary,
    why: ft("eng.542e88a"),
    meta: DURING_META,
  };
}

export function calculateRecovery(input: PlannerInput): RecoveryPlan {
  const anotherSessionSoon = input.goal === "perform" && input.durationMinutes >= 90;
  const proteinG = input.durationMinutes >= 60 ? ft("eng.ff79e80") : ft("eng.dafd446");
  return {
    carbohydrateNote: anotherSessionSoon
      ? ft("eng.a8c42a0")
      : ft("eng.8eb5ba2"),
    proteinNote: ft("eng.proteinNote", { what: proteinG }),
    hydrationNote:
      ft("eng.87e78bc"),
    mealExamples:
      input.fuelPreference === "sports-products"
        ? [ft("eng.f6633a2"), ft("eng.e4559d9"), ft("eng.1eb1a4e")]
        : [ft("eng.e0fe67a"), ft("eng.bba9790"), ft("eng.b900667")],
    avoidAbsoluteWindowClaim: true,
    why: ft("eng.7d91360"),
    meta: RECOVERY_META,
  };
}

function formatMinute(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
