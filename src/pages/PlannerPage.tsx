import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PlanResult } from "@/components/PlanResult";
import { Seo } from "@/components/Seo";
import { FuelLink as Link, useFuelNavigate } from "@/components/FuelLink";
import { useFuelRouteContext } from "@/fuel-route-context";
import {
  DEFAULT_PANTRY_IDS,
  buildNutritionPlan,
  getProduct,
  type ActivityGoal,
  type ClinicalFlag,
  type FuelPreference,
  type Intensity,
  type NutritionPlan,
  type PlannerInput,
  type SportId,
  validatePlannerInput,
} from "@/features/nutrition-engine";
import { track } from "@/lib/analytics";
import { extractRouteSummary, parsePedalMapContext, type PedalMapContext } from "@/lib/pedalmap-integration";
import { GOAL_LABELS, INTENSITY_LABELS, PREFERENCE_LABELS, SPORT_LABELS, SPORT_READY } from "@/lib/labels";
import { clearSweatRate, readSweatRate } from "@/lib/sweat-store";
import { useFuelAuth } from "@/contexts/AuthContext";
import { ft, useFt, getFuelLocale, FUEL_INTL_TAG } from "@/i18n";

const STEP_KEYS = ["ui.step.sport", "ui.step.duration", "ui.step.intensity", "ui.step.conditions", "ui.step.optional"] as const;

function defaultDuration(sport: SportId): number {
  if (sport === "hiking") return 240;
  if (sport === "triathlon") return 150;
  if (sport === "football") return 90;
  return 180;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function PlannerPage() {
  useFt();
  const navigate = useFuelNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [competition, setCompetition] = useState(false);
  const [digestiveTolerance, setDigestiveTolerance] = useState<PlannerInput["digestiveTolerance"]>(undefined);
  const [caffeinePreferred, setCaffeinePreferred] = useState(false);
  const [caffeineHabit, setCaffeineHabit] = useState<PlannerInput["caffeineHabit"]>(undefined);
  const [caffeineSensitivity, setCaffeineSensitivity] = useState<PlannerInput["caffeineSensitivity"]>(undefined);
  const routeCtx = useFuelRouteContext();
  console.log('[fuel] PlannerPage routeCtx=' + (routeCtx ? 'exists' : 'null'));
  if (routeCtx) {
    console.log('[fuel] routeCtx distance=' + routeCtx.distanceKm + ' duration=' + routeCtx.durationMinutes + ' elevation=' + routeCtx.elevationGainM + ' sport=' + routeCtx.sport);
  }
  const pedalMapContext = useMemo(() => {
    if (routeCtx && routeCtx.sport) {
      console.log('[fuel] handoff start (routeCtx.sport=' + routeCtx.sport + ')');
      console.log('[fuel] handoff payload keys=' + Object.keys(routeCtx).filter(k => routeCtx[k as keyof typeof routeCtx] !== undefined).join(','));
      return {
        source: "pedalmap" as const,
        sport: routeCtx.sport,
        distanceKm: routeCtx.distanceKm,
        durationMinutes: routeCtx.durationMinutes,
        elevationGainM: routeCtx.elevationGainM,
        temperatureC: routeCtx.temperatureC,
        intensity: routeCtx.intensity,
        goal: routeCtx.goal,
        bodyMassKg: routeCtx.bodyMassKg,
        sweatRateLPerHour: routeCtx.sweatRateLPerHour,
        departureTime: routeCtx.departureTime,
      } as PedalMapContext;
    }
    console.log('[fuel] PlannerPage fallback to parsePedalMapContext params=' + Array.from(params.entries()).map(([k,v]) => k+'='+v).join('&'));
    return parsePedalMapContext(params);
  }, [routeCtx, params]);
  console.log('[fuel] pedalMapContext=' + (pedalMapContext ? 'exists' : 'null') + ' sport=' + (pedalMapContext?.sport ?? 'none') + ' distance=' + (pedalMapContext?.distanceKm ?? 'none') + ' duration=' + (pedalMapContext?.durationMinutes ?? 'none') + ' elevation=' + (pedalMapContext?.elevationGainM ?? 'none'));
  const routeSummary = extractRouteSummary(pedalMapContext);
  const { plan: authPlan } = useFuelAuth();
  const isPremium = authPlan === "premium";

  const [form, setForm] = useState<PlannerInput>(() => {
    const sportParam = params.get("sport");
    const sport = SPORT_READY.includes(sportParam as SportId) ? (sportParam as SportId) : "cycling";
    const sweatRate = readSweatRate()?.litersPerHour;
    const base: PlannerInput = {
      sport,
      durationMinutes: defaultDuration(sport),
      intensity: "moderate",
      bodyMassKg: 75,
      temperatureC: 25,
      goal: "train",
      fuelPreference: sport === "hiking" ? "real-food" : "mixed",
      availableFoodIds: [],
      sweatRateLPerHour: sweatRate,
    };

    if (!pedalMapContext) return base;

    const applied: PlannerInput = { ...base };
    if (pedalMapContext.sport) applied.sport = pedalMapContext.sport as PlannerInput["sport"];
    if (Number.isFinite(pedalMapContext.durationMinutes) && pedalMapContext.durationMinutes > 0) {
      applied.durationMinutes = Math.min(720, Math.max(15, Math.round(pedalMapContext.durationMinutes)));
    }
    if (pedalMapContext.distanceKm !== undefined) applied.distanceKm = pedalMapContext.distanceKm;
    if (pedalMapContext.elevationGainM !== undefined) applied.elevationGainM = pedalMapContext.elevationGainM;
    if (pedalMapContext.temperatureC !== undefined) applied.temperatureC = pedalMapContext.temperatureC;
    if (pedalMapContext.intensity) applied.intensity = pedalMapContext.intensity as PlannerInput["intensity"];
    if (pedalMapContext.goal) applied.goal = pedalMapContext.goal as PlannerInput["goal"];
    if (pedalMapContext.bodyMassKg !== undefined) applied.bodyMassKg = pedalMapContext.bodyMassKg;
    if (pedalMapContext.sweatRateLPerHour !== undefined) applied.sweatRateLPerHour = pedalMapContext.sweatRateLPerHour;

    return applied;
  });

  console.log('[fuel] PlannerPage final form sport=' + form.sport + ' distance=' + form.distanceKm + ' duration=' + form.durationMinutes + ' elevation=' + form.elevationGainM + ' temperature=' + form.temperatureC);
  const issues = useMemo(() => validatePlannerInput(form), [form]);
  const storedSweat = readSweatRate();

  useEffect(() => {
    if (params.get("sport") || params.get("sweat")) {
      setStep(params.get("sweat") ? 4 : 0);
    }
  }, [params]);

  function update<K extends keyof PlannerInput>(key: K, value: PlannerInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setPlan(null);
  }

  function calculate() {
    if (issues.length) {
      setError(issues[0]?.message ?? ft("ui.8862fef"));
      return;
    }
    console.log('[fuel] calculate() called form sport=' + form.sport + ' duration=' + form.durationMinutes + ' distance=' + form.distanceKm + ' elevation=' + form.elevationGainM + ' temperature=' + form.temperatureC);
    const next = buildNutritionPlan({ ...form, competition, digestiveTolerance, caffeinePreferred, caffeineHabit, caffeineSensitivity });
    setPlan(next);
    setError(null);
    console.log('[fuel] calculate() result summary=' + next.summary.carbohydratePerHourLabel + ' hydration=' + next.summary.hydrationPerHourLabel);
    track("calculator_completed", { sport: form.sport, duration: form.durationMinutes });
    track("plan_created", { sport: form.sport });
    if (next.shoppingList.length) track("shopping_list_created", { items: next.shoppingList.length });
    requestAnimationFrame(() => document.getElementById("resultado")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function pickSport(sport: SportId) {
    setForm((current) => {
      const typical = [90, 150, 180, 240];
      return {
        ...current,
        sport,
        durationMinutes: typical.includes(current.durationMinutes) ? defaultDuration(sport) : current.durationMinutes,
        fuelPreference: sport === "hiking" && current.fuelPreference === "mixed" ? "real-food" : current.fuelPreference,
      };
    });
    setPlan(null);
  }

  return (
    <div className="sf-container py-8 sm:py-12">
      <Seo
        title={ft("ui.eec9b1c")}
        description={ft("ui.cb906be")}
        path="/planner"
      />
      <p className="text-sm text-fuel-700">{ft("ui.1ad6f3b")}</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">{ft("ui.aaf2329")}</h1>

      {pedalMapContext && routeSummary ? (
        <div className="mt-6 sf-card p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-fuel-700">{ft("ui.b546c99")}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {routeSummary.distanceKm !== undefined ? (
              <div>
                <p className="text-xs text-ink-700">{ft("ui.3975ce4")}</p>
                <p className="font-display text-lg font-semibold">{routeSummary.distanceKm.toLocaleString(FUEL_INTL_TAG[getFuelLocale()])} km</p>
              </div>
            ) : null}
            {routeSummary.elevationGainM !== undefined ? (
              <div>
                <p className="text-xs text-ink-700">{ft("ui.cb9fa2d")}</p>
                <p className="font-display text-lg font-semibold">+{routeSummary.elevationGainM.toLocaleString(FUEL_INTL_TAG[getFuelLocale()])} m</p>
              </div>
            ) : null}
            {routeSummary.durationMinutes !== undefined ? (
              <div>
                <p className="text-xs text-ink-700">{ft("ui.63ce53f")}</p>
                <p className="font-display text-lg font-semibold">{formatDuration(routeSummary.durationMinutes)}</p>
              </div>
            ) : null}
            {routeSummary.temperatureC !== undefined ? (
              <div>
                <p className="text-xs text-ink-700">{ft("ui.df12789")}</p>
                <p className="font-display text-lg font-semibold">{routeSummary.temperatureC} ºC</p>
              </div>
            ) : null}
          </div>
          <p className="mt-3 text-xs text-ink-700">{ft("ui.2925fae")}</p>
        </div>
      ) : null}

      <ol className="mt-6 flex flex-wrap gap-2 text-xs" aria-label={ft("ui.3eb0445")}>
        {STEP_KEYS.map((stepKey) => ft(stepKey)).map((label, index) => (
          <li key={label} className={`rounded-full px-3 py-1 ${index === step ? "bg-ink-900 text-white" : "bg-white text-ink-700"}`}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <form
          className="sf-card space-y-5 p-5 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 4) {
              if (step === 0) track("calculator_started", { sport: form.sport });
              setStep((value) => value + 1);
              return;
            }
            calculate();
          }}
        >
          {step === 0 ? (
            <fieldset>
              <legend className="font-display text-xl">{ft("ui.1d425da")}</legend>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SPORT_READY.map((sport) => (
                  <Choice key={sport} active={form.sport === sport} onClick={() => pickSport(sport as SportId)} label={SPORT_LABELS[sport]} />
                ))}
              </div>
              <div className="mt-4 space-y-4">
                <NumberField label={ft("ui.2acd542")} value={form.durationMinutes} min={15} max={720} onChange={(value) => update("durationMinutes", value)} />
                {form.sport !== "football" ? (
                  <NumberField
                    label={ft("ui.a74341e")}
                    value={form.distanceKm ?? 0}
                    min={0}
                    max={400}
                    step={0.1}
                    onChange={(value) => update("distanceKm", value || undefined)}
                  />
                ) : null}
                {form.sport === "cycling" || form.sport === "trail" || form.sport === "hiking" ? (
                  <NumberField
                    label={ft("ui.d69a975")}
                    value={form.elevationGainM ?? 0}
                    min={0}
                    max={8000}
                    onChange={(value) => update("elevationGainM", value || undefined)}
                  />
                ) : null}
              </div>
            </fieldset>
          ) : null}

          {step === 1 ? (
            <fieldset>
              <legend className="font-display text-xl">{ft("ui.b998e73")}</legend>
              <div className="mt-4 grid gap-2">
                {(Object.keys(INTENSITY_LABELS) as Intensity[]).map((intensity) => (
                  <Choice key={intensity} active={form.intensity === intensity} onClick={() => update("intensity", intensity)} label={INTENSITY_LABELS[intensity]} />
                ))}
              </div>
            </fieldset>
          ) : null}

          {step === 2 ? (
            <fieldset className="space-y-4">
              <legend className="font-display text-xl">{ft("ui.9a5b796")}</legend>
              <NumberField label={ft("ui.bb4de69")} value={form.bodyMassKg} min={40} max={150} onChange={(value) => update("bodyMassKg", value)} />
              <NumberField label={ft("ui.fc41752")} value={form.temperatureC} min={-5} max={45} onChange={(value) => update("temperatureC", value)} />
              <p className="text-sm font-medium">{ft("ui.fb097b2")}</p>
              <div className="grid gap-2">
                {(Object.keys(GOAL_LABELS) as ActivityGoal[]).map((goal) => (
                  <Choice key={goal} active={form.goal === goal} onClick={() => update("goal", goal)} label={GOAL_LABELS[goal]} />
                ))}
              </div>
            </fieldset>
          ) : null}

          {step === 3 ? (
            <fieldset className="space-y-4">
              <legend className="font-display text-xl">{ft("ui.7a5984b")}</legend>
              <p className="text-sm text-ink-700">{ft("ui.6236a5e")}</p>
              <p className="text-sm font-medium">{ft("ui.c0f3fc8")}</p>
              <div className="grid gap-2">
                {(Object.keys(PREFERENCE_LABELS) as FuelPreference[]).map((pref) => (
                  <Choice key={pref} active={form.fuelPreference === pref} onClick={() => update("fuelPreference", pref)} label={PREFERENCE_LABELS[pref]} />
                ))}
              </div>
              <p className="text-sm font-medium">{ft("ui.dcc3cff")}</p>
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_PANTRY_IDS.map((id) => {
                  const product = getProduct(id);
                  const checked = form.availableFoodIds?.includes(id);
                  return (
                    <label key={id} className="sf-tap flex items-center gap-2 rounded-xl bg-fuel-50 px-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(checked)}
                        onChange={(event) => {
                          const current = new Set(form.availableFoodIds);
                          if (event.target.checked) current.add(id);
                          else current.delete(id);
                          update("availableFoodIds", [...current]);
                        }}
                      />
                      {product?.name}
                    </label>
                  );
                })}
              </div>
              <NumberField
                label={ft("ui.63085b7")}
                value={form.sweatRateLPerHour ?? 0}
                min={0}
                max={3.5}
                onChange={(value) => update("sweatRateLPerHour", value >= 0.2 ? value : undefined)}
              />
              {storedSweat ? (
                <p className="text-xs text-ink-700">
                  {ft("ui.planner.lastSweat", { v: storedSweat.litersPerHour })}{" "}
                  <button type="button" className="underline" onClick={() => { clearSweatRate(); update("sweatRateLPerHour", undefined); }}>
                    {ft("ui.be78bcf")}
                  </button>
                </p>
              ) : (
                <p className="text-xs text-ink-700">
                  {ft("ui.planner.noSweat")}{" "}
                  <Link className="text-fuel-700 underline" to="/calculators/sweat-rate">
                    /calculators/sweat-rate
                  </Link>
                  .
                </p>
              )}
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.clinicalFlags?.length)}
                  onChange={(event) => update("clinicalFlags", event.target.checked ? (["other-clinical"] as ClinicalFlag[]) : [])}
                />
                {ft("ui.94a3539")}
              </label>
              <div className="space-y-2">
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={competition}
                    onChange={(event) => {
                      if (!event.target.checked) {
                        setCompetition(false);
                        return;
                      }
                      if (!isPremium) {
                        setError(ft("ui.bc39c63"));
                        return;
                      }
                      setCompetition(true);
                      setError(null);
                    }}
                  />
                  <span>
                    <span className="font-medium">{ft("ui.658dbd1")}</span>
                    <span className="block text-xs text-ink-700">
                      {ft("ui.6b6e522")}
                    </span>
                  </span>
                </label>
                {competition && !isPremium ? (
                  <p className="text-sm text-fuel-700">
                    {ft("ui.planner.wantCompetition")}{" "}
                    <Link className="underline" to="/premium">
                      {ft("ui.33d5b6a")}
                    </Link>
                    .
                  </p>
                ) : null}
                <div className="space-y-2">
                  <p className="text-sm font-medium">{ft("ui.f873b99")}</p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      { value: "low", label: ft("ui.8919b40"), description: ft("ui.332e830") },
                      { value: "normal", label: ft("ui.45e118d"), description: ft("ui.306396b") },
                      { value: "trained", label: ft("ui.c157007"), description: ft("ui.d93fdbd") },
                    ].map((option) => (
                      <label key={option.value} className="flex items-start gap-2 rounded-2xl border p-3 text-sm">
                        <input
                          type="radio"
                          className="mt-1"
                          name="digestive-tolerance"
                          value={option.value}
                          checked={digestiveTolerance === option.value}
                          onChange={() => setDigestiveTolerance(option.value as PlannerInput["digestiveTolerance"])}
                        />
                        <span>
                          <span className="font-medium">{option.label}</span>
                          <span className="block text-xs text-ink-700">{option.description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {digestiveTolerance && !isPremium ? (
                    <p className="text-sm text-fuel-700">
                      {ft("ui.planner.digestivePremium")}{" "}
                      <Link className="underline" to="/premium">
                        {ft("ui.33d5b6a")}
                      </Link>
                      .
                    </p>
                  ) : null}
                </div>
                <div className="mt-6 space-y-3">
                  <label className="flex items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={caffeinePreferred}
                      onChange={(event) => setCaffeinePreferred(event.target.checked)}
                    />
                    <span>
                      <span className="font-medium">{ft("ui.77e5110")}</span>
                      <span className="block text-xs text-ink-700">
                        {ft("ui.9514e01")}
                      </span>
                    </span>
                  </label>
                  {caffeinePreferred ? (
                    <div className="space-y-3 rounded-2xl border p-4">
                      <p className="text-xs text-ink-700">
                        {ft("ui.41e6bdc")}
                      </p>
                      <div>
                        <p className="text-sm font-medium">{ft("ui.bf71fe3")}</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          {[
                            { value: "none", label: ft("ui.5530f2a"), description: ft("ui.595acb8") },
                            { value: "low", label: ft("ui.872dfe6"), description: ft("ui.5c7524f") },
                            { value: "moderate", label: ft("ui.fd08554"), description: ft("ui.3a50afe") },
                            { value: "high", label: ft("ui.93728bd"), description: ft("ui.59f12dc") },
                          ].map((option) => (
                            <label key={option.value} className="flex items-start gap-2 rounded-xl border p-2 text-xs">
                              <input
                                type="radio"
                                name="caffeine-habit"
                                value={option.value}
                                checked={caffeineHabit === option.value}
                                onChange={() => setCaffeineHabit(option.value as PlannerInput["caffeineHabit"])}
                              />
                              <span>
                                <span className="font-medium">{option.label}</span>
                                <span className="block text-ink-700">{option.description}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{ft("ui.e0e4586")}</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          {[
                            { value: "sensitive", label: ft("ui.6f4ce2d"), description: ft("ui.94e309f") },
                            { value: "normal", label: ft("ui.45e118d"), description: ft("ui.d92b38a") },
                            { value: "resistant", label: ft("ui.f810017"), description: ft("ui.09a4f2d") },
                          ].map((option) => (
                            <label key={option.value} className="flex items-start gap-2 rounded-xl border p-2 text-xs">
                              <input
                                type="radio"
                                name="caffeine-sensitivity"
                                value={option.value}
                                checked={caffeineSensitivity === option.value}
                                onChange={() => setCaffeineSensitivity(option.value as PlannerInput["caffeineSensitivity"])}
                              />
                              <span>
                                <span className="font-medium">{option.label}</span>
                                <span className="block text-ink-700">{option.description}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                      {caffeinePreferred && !isPremium ? (
                        <p className="text-sm text-fuel-700">
                          {ft("ui.planner.caffeinePremium")}{" "}
                          <Link className="underline" to="/premium">
                            {ft("ui.33d5b6a")}
                          </Link>
                          .
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </fieldset>
          ) : null}

          {error ? (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            {step > 0 ? (
              <button type="button" className="sf-btn w-full border sm:w-auto" onClick={() => setStep((value) => value - 1)}>
                {ft("ui.0e715a7")}
              </button>
            ) : null}
            <button type="submit" className="sf-btn w-full bg-fuel-600 text-white sm:w-auto">
              {step < 4 ? ft("ui.planner.continue") : ft("ui.planner.create")}
            </button>
            {step < 4 ? (
              <button
                type="button"
                className="sf-btn w-full border sm:w-auto"
                onClick={() => {
                  track("calculator_started", { sport: form.sport, mode: "quick" });
                  calculate();
                  setStep(4);
                }}
              >
                {ft("ui.7f4191c")}
              </button>
            ) : null}
          </div>
        </form>

        <div>
          {plan ? (
            <PlanResult plan={plan} onNeedAuth={() => navigate("/register?next=/planner")} routeSummary={routeSummary} />
          ) : (
            <aside className="sf-card p-6 text-ink-700">
              <p className="font-display text-xl text-ink-900">{ft("ui.7d09e4d")}</p>
              <p className="mt-2">{ft("ui.1d84e1a")}</p>
              <p className="mt-4 text-sm">
                {ft("ui.planner.refine")}{" "}
                <Link className="text-fuel-700 underline" to="/calculators/sweat-rate">
                  {ft("ui.7bff28b")}
                </Link>
                .
              </p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

function Choice({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`sf-tap w-full rounded-2xl px-4 py-3 text-left text-sm font-medium ${active ? "bg-ink-900 text-white" : "bg-fuel-50"}`}
    >
      {label}
    </button>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : ""}
        onChange={(event) => onChange(Number(event.target.value))}
        className="sf-tap mt-1 w-full rounded-2xl border border-ink-900/10 px-4 py-3"
      />
    </label>
  );
}
