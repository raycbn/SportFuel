import type { CarbohydrateTarget, HydrationTarget, PlannerInput } from "../models/types";
import { ft } from "@/i18n";

export interface CompetitionEvent {
  minute: number;
  label: string;
  carbohydrateGrams?: number;
  fluidMl?: number;
  sodiumMg?: number;
  items: string[];
  note?: string;
}

export interface CompetitionStrategy {
  summary: string;
  preStart: CompetitionEvent[];
  during: CompetitionEvent[];
  finish: CompetitionEvent[];
  recovery: CompetitionEvent[];
  emergency: string[];
  meta: typeof META;
}

const META = {
  ruleId: "competition-structured-timeline",
  ruleVersion: "1.0.0",
  reviewedAt: "2026-09-03",
  evidenceSources: ["thomas-2016-acsm", "burke-2011-ioc-cho", "jeukendrup-2011"],
  limitations: [
    ft("eng.d259615"),
    ft("eng.39a9884"),
  ],
};

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function preStartEvents(input: PlannerInput, carbohydrate: CarbohydrateTarget, hydration: HydrationTarget): CompetitionEvent[] {
  const events: CompetitionEvent[] = [];
  const mealGrams = roundToStep(carbohydrate.gramsPerHourTypical * 1.2, 5);
  const mealFluid = roundToStep(hydration.mlPerHourTypical * 0.8, 50);

  events.push({
    minute: Math.max(0, input.durationMinutes - 120),
    label: ft("eng.1049e5f"),
    carbohydrateGrams: mealGrams,
    fluidMl: mealFluid,
    items: [ft("eng.e751ef4"), ft("eng.6213ac5")],
    note: ft("eng.add612f"),
  });

  if (input.durationMinutes >= 60) {
    const snackGrams = roundToStep(carbohydrate.gramsPerHourTypical * 0.4, 5);
    events.push({
      minute: Math.max(0, input.durationMinutes - 45),
      label: ft("eng.3ea361b"),
      carbohydrateGrams: snackGrams,
      items: [ft("eng.20ce940"), ft("eng.b8d0311")],
    });
  }

  events.push({
    minute: Math.max(0, input.durationMinutes - 15),
    label: ft("eng.7ce56e8"),
    fluidMl: roundToStep(hydration.mlPerHourTypical * 0.25, 50),
    items: [ft("eng.1c59225"), ft("eng.4b85064")],
  });

  return events;
}

function duringEvents(input: PlannerInput, carbohydrate: CarbohydrateTarget, hydration: HydrationTarget): CompetitionEvent[] {
  const step = input.sport === "hiking" || input.durationMinutes >= 240 ? 40 : 30;
  const events: CompetitionEvent[] = [];
  const choPerEvent = roundToStep((carbohydrate.gramsPerHourTypical * step) / 60, 5);
  const fluidPerEvent = roundToStep((hydration.mlPerHourTypical * step) / 60, 25);
  const sodiumPerEvent = roundToStep((hydration.mlPerHourTypical * step) / 1000 * 350, 50);

  events.push({
    minute: 0,
    label: ft("eng.lbl.start"),
    items: [ft("eng.f3ceac1"), ft("eng.0349f40")],
  });

  for (let minute = step; minute < input.durationMinutes - 15; minute += step) {
    if (events.length >= 10) break;
    const items: string[] = [];
    if (choPerEvent > 0) items.push(`${choPerEvent} g de carbohidratos.`);
    if (fluidPerEvent > 0) items.push(`${fluidPerEvent} ml de líquido.`);
    if (sodiumPerEvent > 0 && input.temperatureC >= 22) items.push(`~${sodiumPerEvent} mg de sodio.`);
    events.push({
      minute,
      label: ft("eng.checkpoint"),
      carbohydrateGrams: choPerEvent,
      fluidMl: fluidPerEvent,
      sodiumMg: sodiumPerEvent > 0 ? sodiumPerEvent : undefined,
      items,
    });
  }

  return events;
}

function finishEvents(input: PlannerInput): CompetitionEvent[] {
  return [
    {
      minute: input.durationMinutes,
      label: ft("eng.13493e3"),
      items: [ft("eng.389e930"), ft("eng.ce62c93")],
    },
    {
      minute: Math.min(input.durationMinutes + 15, input.durationMinutes + 30),
      label: ft("eng.2ad27eb"),
      carbohydrateGrams: roundToStep(1.2 * 75, 5),
      items: [ft("eng.4e8cb18"), ft("eng.5171a13")],
    },
  ];
}

function recoveryEvents(carbohydrate: CarbohydrateTarget, hydration: HydrationTarget): CompetitionEvent[] {
  const recoveryCarbs = roundToStep(carbohydrate.gramsPerHourTypical * 1.0, 5);
  const recoveryFluid = roundToStep(hydration.mlPerHourTypical * 0.6, 50);

  return [
    {
      minute: 0,
      label: ft("eng.120c311"),
      carbohydrateGrams: recoveryCarbs,
      fluidMl: recoveryFluid,
      items: [
        ft("eng.b5bb08e"),
        ft("eng.73e8b15"),
        ft("eng.772b951"),
      ],
    },
    {
      minute: 120,
      label: ft("eng.0ce309d"),
      carbohydrateGrams: roundToStep(recoveryCarbs * 1.5, 5),
      fluidMl: roundToStep(recoveryFluid * 1.2, 50),
      items: [ft("eng.8a43b9a"), ft("eng.6a2cba4")],
    },
  ];
}

function emergencyStrategy(input: PlannerInput): string[] {
  const items: string[] = [];
  if (input.durationMinutes >= 120) {
    items.push(ft("eng.50f8985"));
  }
  items.push(ft("eng.7213b31"));
  items.push(ft("eng.a21949d"));
  items.push(ft("eng.bd1b4c9"));
  if (input.temperatureC >= 28) {
    items.push(ft("eng.99e303f"));
  }
  return items;
}

export function calculateCompetition(input: PlannerInput, carbohydrate: CarbohydrateTarget, hydration: HydrationTarget): CompetitionStrategy {
  const preStart = preStartEvents(input, carbohydrate, hydration);
  const during = duringEvents(input, carbohydrate, hydration);
  const finish = finishEvents(input);
  const recovery = recoveryEvents(carbohydrate, hydration);
  const emergency = emergencyStrategy(input);

  const summary =
    input.durationMinutes < 60
      ? ft("eng.2f13959")
      : input.durationMinutes < 180
        ? ft("eng.05c23d9")
        : ft("eng.b49b527");

  return {
    summary,
    preStart,
    during,
    finish,
    recovery,
    emergency,
    meta: META,
  };
}
