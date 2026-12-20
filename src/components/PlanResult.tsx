import { useMemo, useState } from "react";
import { FuelLink as Link } from "@/components/FuelLink";
import { encodePublicPlan, sourceList, type CompetitionEvent, type NutritionPlan, type SportId } from "@/features/nutrition-engine";
import { track } from "@/lib/analytics";
import { getSessionEmail } from "@/lib/auth";
import { useFuelAuth } from "@/contexts/AuthContext";
import { formatDuration, GOAL_LABELS, INTENSITY_LABELS, PREFERENCE_LABELS, SPORT_LABELS } from "@/lib/labels";
import { countPlans, getEffectiveMaxSavedRoutes, savePlan } from "@/lib/plans-store";
import { type RouteSummary } from "@/lib/pedalmap-integration";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { AffiliateLinks } from "./AffiliateLinks";
import { FUEL_INTL_TAG, getFuelLocale } from "@/i18n";
import { ft, useFt } from "@/i18n";

const SPORT_CALLOUTS: Partial<Record<SportId, "ui.callout.hiking" | "ui.callout.triathlon" | "ui.callout.football">> = {
  hiking: "ui.callout.hiking",
  triathlon: "ui.callout.triathlon",
  football: "ui.callout.football",
};

export function PlanResult({ plan, onNeedAuth, routeSummary }: { plan: NutritionPlan; onNeedAuth: () => void; routeSummary?: RouteSummary | null }) {
  useFt();
  const [openFull, setOpenFull] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const { plan: authPlan, user: authUser } = useFuelAuth();
  const isPremium = authPlan === "premium";
  const sources = useMemo(() => {
    const ids = [
      ...plan.carbohydrate.meta.evidenceSources,
      ...plan.hydration.meta.evidenceSources,
      ...plan.electrolytes.meta.evidenceSources,
    ];
    return sourceList([...new Set(ids)]);
  }, [plan]);

  if (!plan.calculatorReady) {
    return (
      <section className="sf-card space-y-4 p-6">
        <h2 className="font-display text-2xl">{ft("ui.5c6a2c7")}</h2>
        <p>{plan.blockedReason}</p>
        <DisclaimerBanner />
      </section>
    );
  }

  const shareUrl = `/plan/${plan.shareSlug}?p=${encodeURIComponent(encodePublicPlan(plan))}`;
  const sportCalloutKey = SPORT_CALLOUTS[plan.sport];
  const sportCallout = sportCalloutKey ? ft(sportCalloutKey) : null;
  const email = authUser?.email || getSessionEmail();
  const limit = getEffectiveMaxSavedRoutes(null, authPlan);
  const savedCount = email ? countPlans(email) : 0;
  const atLimit = !isPremium && savedCount >= limit;

  return (
    <div id="resultado" className="space-y-6">
      {routeSummary ? (
        <section className="sf-card overflow-hidden">
          <div className="bg-ink-900 px-5 py-6 text-white sm:px-8">
            <p className="text-xs uppercase tracking-[0.2em] text-fuel-300">{ft("ui.39a2d4c")}</p>
            <h2 className="mt-2 font-display text-3xl">
              {SPORT_LABELS[plan.sport]} · {formatDuration(routeSummary.durationMinutes ?? plan.durationMinutes)}
            </h2>
            <p className="mt-2 text-white/70">
              {routeSummary.distanceKm !== undefined && `${routeSummary.distanceKm.toLocaleString(FUEL_INTL_TAG[getFuelLocale()])} km · `}
              {routeSummary.elevationGainM !== undefined && `+${routeSummary.elevationGainM.toLocaleString(FUEL_INTL_TAG[getFuelLocale()])} m · `}
              {ft("ui.res.intensity", { v: INTENSITY_LABELS[plan.intensity].toLowerCase() })} · {routeSummary.temperatureC ?? plan.temperatureC} °C · {GOAL_LABELS[plan.goal]} ·{" "}
              {PREFERENCE_LABELS[plan.fuelPreference]}
            </p>
          </div>
        </section>
      ) : (
        <section className="sf-card overflow-hidden">
          <div className="bg-ink-900 px-5 py-6 text-white sm:px-8">
            <p className="text-xs uppercase tracking-[0.2em] text-fuel-300">{ft("ui.c101ee8")}</p>
            <h2 className="mt-2 font-display text-3xl">
              {SPORT_LABELS[plan.sport]} · {formatDuration(plan.durationMinutes)}
            </h2>
            <p className="mt-2 text-white/70">
              {ft("ui.res.intensity", { v: INTENSITY_LABELS[plan.intensity].toLowerCase() })} · {plan.temperatureC} °C · {GOAL_LABELS[plan.goal]} ·{" "}
              {PREFERENCE_LABELS[plan.fuelPreference]}
            </p>
          </div>
        </section>
      )}

      <section className="sf-card overflow-hidden">
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-8">
          <Metric label={ft("ui.a9d96a9")} value={plan.summary.carbohydratePerHourLabel} />
          <Metric label={ft("ui.fc81fca")} value={plan.summary.hydrationPerHourLabel} />
          <Metric label={ft("ui.e9ba564")} value={plan.summary.electrolyteLabel} />
        </div>
        <div className="space-y-3 px-5 pb-4 sm:px-8">
          <p className="text-sm leading-relaxed text-ink-700">{plan.during.strategySummary}</p>
          {sportCallout ? <p className="rounded-2xl bg-fuel-50 px-4 py-3 text-sm">{sportCallout}</p> : null}
        </div>
        <div className="flex flex-col gap-3 px-5 pb-6 sm:flex-row sm:px-8">
          <button type="button" className="sf-btn w-full bg-fuel-600 text-white sm:w-auto" onClick={() => setOpenFull(true)}>
            {ft("ui.9549b7e")}
          </button>
          <button
            type="button"
            className="sf-btn w-full border border-ink-900/10 sm:w-auto"
            onClick={() => {
              if (!email) {
                onNeedAuth();
                return;
              }
              if (atLimit) {
                return;
              }
              savePlan(email, plan, encodePublicPlan(plan));
              setSaved(true);
              track("plan_saved", { sport: plan.sport });
            }}
          >
            {saved ? ft("ui.res.saved") : atLimit ? ft("ui.res.atLimit") : ft("ui.res.save")}
          </button>
          <Link
            to={shareUrl}
            className="sf-btn w-full border border-ink-900/10 sm:w-auto"
            onClick={() => track("plan_shared", { sport: plan.sport })}
          >
            {ft("ui.a1193c7")}
          </Link>
        </div>
        {atLimit ? (
          <p className="px-5 pb-2 text-sm text-ink-700 sm:px-8">
            {ft("ui.res.limit", { n: limit })}{" "}
            <Link className="text-fuel-700 underline" to="/premium">
              {ft("ui.ccb3857")}
            </Link>
            .
          </p>
        ) : null}
      </section>

      {plan.competitionStrategy && isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.f5183f8")}</h3>
          <p className="text-sm text-ink-700">{plan.competitionStrategy.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.75ca355")}</h4>
              <ul className="mt-2 space-y-2">
                {plan.competitionStrategy.preStart.map((event: CompetitionEvent) => (
                  <li key={event.minute} className="text-sm">
                    <span className="font-medium">{event.label}</span>
                    {event.carbohydrateGrams ? <span> · {event.carbohydrateGrams} g CHO</span> : null}
                    {event.fluidMl ? <span> · {event.fluidMl} ml</span> : null}
                    <ul className="list-disc pl-5 text-ink-700">
                      {event.items.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.99bbf17")}</h4>
              <ul className="mt-2 space-y-2">
                {plan.competitionStrategy.during.map((event: CompetitionEvent) => (
                  <li key={event.minute} className="text-sm">
                    <span className="font-medium">{event.label}</span>
                    {event.carbohydrateGrams ? <span> · {event.carbohydrateGrams} g CHO</span> : null}
                    {event.fluidMl ? <span> · {event.fluidMl} ml</span> : null}
                    {event.sodiumMg ? <span> · {ft("ui.res.sodiumMg", { n: event.sodiumMg })}</span> : null}
                    <ul className="list-disc pl-5 text-ink-700">
                      {event.items.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.28ebf2e")}</h4>
              <ul className="mt-2 space-y-2">
                {plan.competitionStrategy.finish.map((event: CompetitionEvent) => (
                  <li key={event.minute} className="text-sm">
                    <span className="font-medium">{event.label}</span>
                    {event.carbohydrateGrams ? <span> · {event.carbohydrateGrams} g CHO</span> : null}
                    {event.fluidMl ? <span> · {event.fluidMl} ml</span> : null}
                    <ul className="list-disc pl-5 text-ink-700">
                      {event.items.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.c7bf84b")}</h4>
              <ul className="mt-2 space-y-2">
                {plan.competitionStrategy.recovery.map((event: CompetitionEvent) => (
                  <li key={event.minute} className="text-sm">
                    <span className="font-medium">{event.label}</span>
                    {event.carbohydrateGrams ? <span> · {event.carbohydrateGrams} g CHO</span> : null}
                    {event.fluidMl ? <span> · {event.fluidMl} ml</span> : null}
                    <ul className="list-disc pl-5 text-ink-700">
                      {event.items.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-semibold">{ft("ui.c749337")}</h4>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
              {plan.competitionStrategy.emergency.map((item: string, idx: number) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {plan.competitionStrategy && !isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.658dbd1")}</h3>
          <p className="text-sm text-ink-700">
            {ft("ui.42b4970")}
          </p>
          <p className="text-sm text-fuel-700">
            <Link className="underline" to="/premium">{ft("ui.33d5b6a")}</Link>.
          </p>
        </section>
      ) : null}

      {plan.digestiveAdaptation && isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.0c787fc")}</h3>
          <p className="text-sm text-ink-700">{plan.digestiveAdaptation.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.098024d")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.digestiveAdaptation.timingGuidance.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.ba89d3a")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.digestiveAdaptation.foodGuidance.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-sm text-ink-700">{plan.digestiveAdaptation.carbohydrateNote}</p>
        </section>
      ) : null}

      {plan.digestiveAdaptation && !isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.0c787fc")}</h3>
          <p className="text-sm text-ink-700">
            {ft("ui.01880d0")}
          </p>
          <p className="text-sm text-fuel-700">
            {ft("ui.res.wantDigestive")}{" "}
            <Link className="underline" to="/premium">
              {ft("ui.33d5b6a")}
            </Link>
            .
          </p>
        </section>
      ) : null}

      {plan.caffeineStrategy?.active && isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.ef03e90")}</h3>
          <p className="text-sm text-ink-700">{plan.caffeineStrategy.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.098024d")}</h4>
              <p className="mt-2 text-sm text-ink-700">{plan.caffeineStrategy.timing}</p>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.66911f3")}</h4>
              <p className="mt-2 text-sm text-ink-700">
                {plan.caffeineStrategy.dose.mgTotalMin}–{plan.caffeineStrategy.dose.mgTotalMax} mg (
                {plan.caffeineStrategy.dose.mgPerKgMin}–{plan.caffeineStrategy.dose.mgPerKgMax} mg/kg)
              </p>
              {plan.caffeineStrategy.dose.capped ? (
                <p className="mt-1 text-xs text-ink-700">{plan.caffeineStrategy.dose.capReason}</p>
              ) : null}
            </div>
          </div>
          <div>
            <h4 className="font-semibold">{ft("ui.77f8926")}</h4>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
              {plan.caffeineStrategy.sourceGuidance.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-ink-700">{plan.caffeineStrategy.habitNote}</p>
          <p className="text-sm text-ink-700">{plan.caffeineStrategy.sleepWarning}</p>
          <p className="text-sm text-ink-700">{plan.caffeineStrategy.stackingWarning}</p>
          <p className="text-sm text-ink-700">{plan.caffeineStrategy.disclaimer}</p>
        </section>
      ) : null}

      {plan.caffeineStrategy?.active && !isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.ef03e90")}</h3>
          <p className="text-sm text-ink-700">
            {ft("ui.658d04a")}
          </p>
          <p className="text-sm text-fuel-700">
            {ft("ui.res.wantCaffeine")}{" "}
            <Link className="underline" to="/premium">
              {ft("ui.33d5b6a")}
            </Link>
            .
          </p>
        </section>
      ) : null}

      {plan.preRecoveryStrategy && isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.80b6901")}</h3>
          <p className="text-sm text-ink-700">{plan.preRecoveryStrategy.preActivity.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.098024d")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.preRecoveryStrategy.preActivity.timingGuidance.map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.1ebdc92")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.preRecoveryStrategy.preActivity.nutritionGuidance.map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-semibold">{ft("ui.b0c0f50")}</h4>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
              {plan.preRecoveryStrategy.preActivity.hydrationGuidance.map((item: string) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {plan.preRecoveryStrategy && !isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.80b6901")}</h3>
          <p className="text-sm text-ink-700">
            {ft("ui.0b84638")}
          </p>
          <p className="text-sm text-fuel-700">
            {ft("ui.res.wantPrep")}{" "}
            <Link className="underline" to="/premium">
              {ft("ui.33d5b6a")}
            </Link>
            .
          </p>
        </section>
      ) : null}

      {plan.preRecoveryStrategy && isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.60241ab")}</h3>
          <p className="text-sm text-ink-700">{plan.preRecoveryStrategy.recovery.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold">{ft("ui.2d386cc")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.preRecoveryStrategy.recovery.immediateGuidance.map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">{ft("ui.f83f66d")}</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                {plan.preRecoveryStrategy.recovery.hydrationGuidance.map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-semibold">{ft("ui.0f1c6e5")}</h4>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
              {plan.preRecoveryStrategy.recovery.nutritionGuidance.map((item: string) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {plan.preRecoveryStrategy && !isPremium ? (
        <section className="sf-card space-y-3 border-2 border-fuel-500/20 bg-fuel-50/40 p-6">
          <h3 className="font-display text-xl">{ft("ui.60241ab")}</h3>
          <p className="text-sm text-ink-700">
            {ft("ui.4b94b6d")}
          </p>
          <p className="text-sm text-fuel-700">
            {ft("ui.res.wantRecovery")}{" "}
            <Link className="underline" to="/premium">
              {ft("ui.33d5b6a")}
            </Link>
            .
          </p>
        </section>
      ) : null}

      {openFull ? (
        <div className="space-y-6">
          <section className="sf-card space-y-4 p-6">
            <h3 className="font-display text-xl">{ft("ui.018514a")}</h3>
            <ol className="space-y-3">
              {plan.during.events.map((event) => (
                <li key={`${event.minute}-${event.label}`} className="flex flex-col gap-1 rounded-2xl bg-fuel-50 px-4 py-3 sm:flex-row sm:gap-4">
                  <span className="shrink-0 font-semibold text-fuel-700 sm:w-20">{event.label}</span>
                  <div>
                    <p>{event.items.join(" ")}</p>
                    {event.carbohydrateGrams ? <p className="text-sm text-ink-700">≈ {event.carbohydrateGrams} g CHO · {event.fluidMl} ml</p> : null}
                    {event.note ? <p className="text-sm text-ink-700">{event.note}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.9a0cc67")}</h3>
            <p>{plan.hydration.why}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric label={ft("ui.708e757")} value={plan.summary.hydrationPerHourLabel} />
              <Metric label={ft("ui.ae532b2")} value={plan.summary.electrolyteLabel} />
              <Metric label={ft("ui.df12789")} value={`${plan.temperatureC} °C`} />
            </div>
            <ul className="list-disc pl-5 text-sm text-ink-700">
              {plan.hydration.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {plan.hydration.warnings.map((item) => (
              <p key={item} className="text-sm">
                {item}
              </p>
            ))}
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.89c2ca0")}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-fuel-700">{ft("ui.153fade")}</p>
                {plan.pantry.used.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-700">{ft("ui.e87da3c")}</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {plan.pantry.used.map((item) => (
                      <li key={item.productId} className="flex flex-col gap-1 rounded-xl bg-fuel-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <span>
                          {item.servings} × {item.name}
                        </span>
                        <span className="text-sm text-ink-700">
                          ≈ {item.carbohydrateG} g CHO
                          {item.fluidMl ? ` · ${item.fluidMl} ml` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-2 text-sm">{ft("ui.res.coverage", { n: plan.pantry.coveragePercent })}</p>
                {plan.pantry.missing.length > 0 ? (
                  <p className="mt-2 text-sm text-ink-700">{ft("ui.res.missing", { list: plan.pantry.missing.join(" ") })}</p>
                ) : null}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-fuel-700">{ft("ui.277a72a")}</p>
                <ul className="mt-2 space-y-2">
                  {plan.shoppingList.map((item) => (
                    <li key={item.name} className="flex flex-col gap-1 rounded-xl bg-fuel-50 px-3 py-3">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-sm text-ink-700">
                        {item.quantityLabel}
                        {item.optional ? ` (${ft("ui.res.optional")})` : ""}
                      </span>
                      {item.notes ? <span className="text-sm text-ink-700">{item.notes}</span> : null}
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <AffiliateLinks productIds={plan.pantry.used.map((item) => item.productId)} />
                </div>
              </div>
            </div>
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.163aaf3")}</h3>
            <p>{plan.preActivity.timingLabel}</p>
            <p>
              {ft("ui.res.example", { min: plan.preActivity.exampleMealGramsMin, max: plan.preActivity.exampleMealGramsMax, kmin: plan.preActivity.carbohydrateGPerKgMin, kmax: plan.preActivity.carbohydrateGPerKgMax })}
            </p>
            <ul className="list-disc space-y-1 pl-5">
              {plan.preActivity.foodExamples.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}.</strong> {item.reason}
                </li>
              ))}
            </ul>
            <p className="text-sm text-ink-700">{plan.preActivity.hydrationNote}</p>
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.a2b5749")}</h3>
            <p>{plan.recovery.carbohydrateNote}</p>
            <p>{plan.recovery.proteinNote}</p>
            <p>{plan.recovery.hydrationNote}</p>
            <ul className="list-disc pl-5">
              {plan.recovery.mealExamples.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.dbafa0a")}</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric label={ft("ui.9133af2")} value={`${plan.cost.economyEur.toFixed(1)} €`} />
              <Metric label={ft("ui.2ae0631")} value={`${plan.cost.midEur.toFixed(1)} €`} />
              <Metric label={ft("ui.2f2d5d3")} value={`${plan.cost.sportEur.toFixed(1)} €`} />
            </div>
            <p className="text-sm text-ink-700">{plan.cost.disclaimer}</p>
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.8954b34")}</h3>
            <p>{plan.carbohydrate.why}</p>
            <ul className="list-disc pl-5 text-sm text-ink-700">
              {plan.carbohydrate.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {plan.carbohydrate.warnings.map((item) => (
              <p key={item} className="text-sm">
                {item}
              </p>
            ))}
          </section>

          <section className="sf-card space-y-3 p-6">
            <h3 className="font-display text-xl">{ft("ui.0f5d33d")}</h3>
            <ul className="space-y-2 text-sm">
              {sources.map((source) => (
                <li key={source.id}>
                  <a className="font-medium text-fuel-700 underline" href={source.url} target="_blank" rel="noreferrer">
                    {source.shortName}
                  </a>
                  : {source.title} ({source.year}).
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          className="sf-btn w-full border text-sm sm:w-auto"
          onClick={async () => {
            const url = `${window.location.origin}${shareUrl}`;
            const title = ft("ui.res.shareTitle", { d: formatDuration(plan.durationMinutes), sport: SPORT_LABELS[plan.sport] });
            try {
              if (typeof navigator.share === "function") {
                await navigator.share({ title, text: plan.during.strategySummary, url });
                track("plan_shared", { method: "native" });
                return;
              }
            } catch {
              /* cancelado o no soportado: copiar */
            }
            await navigator.clipboard.writeText(url);
            setCopied(true);
            track("plan_shared", { method: "copy" });
          }}
        >
          {copied ? ft("ui.res.copied") : ft("ui.res.copyShare")}
        </button>
        <p className="text-xs text-ink-700">{ft("ui.5b7bcde")}</p>
      </div>
      <DisclaimerBanner compact />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-fuel-50 px-4 py-4">
      <p className="text-xs uppercase tracking-wide text-fuel-700">{label}</p>
      <p className="mt-1 font-display text-lg font-semibold leading-snug">{value}</p>
    </div>
  );
}
