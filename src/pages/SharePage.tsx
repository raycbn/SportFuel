import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FuelLink as Link } from "@/components/FuelLink";
import { Seo } from "@/components/Seo";
import { decodePublicPlan } from "@/features/nutrition-engine";
import { formatDuration, SPORT_LABELS } from "@/lib/labels";
import { ft, useFt } from "@/i18n";

export function SharePage() {
  useFt();
  const [params] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const decoded = params.get("p") ? decodePublicPlan(params.get("p") ?? "") : null;

  if (!decoded) {
    return (
      <div className="sf-container py-16">
        <h1 className="font-display text-3xl">{ft("ui.b00e345")}</h1>
        <p className="mt-3">{ft("ui.b36aea5")}</p>
        <Link to="/planner" className="sf-btn mt-4 inline-flex bg-fuel-600 text-white">
          {ft("ui.a419e2d")}
        </Link>
      </div>
    );
  }

  const title = ft("ui.res.shareTitle", { d: formatDuration(decoded.durationMinutes), sport: SPORT_LABELS[decoded.sport] });

  async function shareOrCopy() {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text: decoded?.strategySummary, url });
        return;
      }
    } catch {
      /* cancelado o no soportado */
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <div className="sf-container max-w-2xl py-10 sm:py-12">
      <Seo
        title={`${title} — PedalMap Fuel`}
        description={ft("ui.share.desc", { cho: decoded.carbohydratePerHourLabel })}
        path="/plan/compartido"
      />
      <p className="text-xs uppercase tracking-[0.2em] text-fuel-700">{ft("ui.72289cb")}</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h1>
      <div className="sf-card mt-6 space-y-4 p-5 sm:p-6">
        <p className="font-display text-xl">{SPORT_LABELS[decoded.sport]} · {formatDuration(decoded.durationMinutes)}</p>
        <p>Carbohidratos: {decoded.carbohydratePerHourLabel}</p>
        <p>Hidratación: {decoded.hydrationPerHourLabel}</p>
        <p>{decoded.electrolyteLabel}</p>
        <p className="rounded-2xl bg-fuel-50 px-4 py-3 text-ink-700">{decoded.strategySummary}</p>
      </div>
      <p className="mt-4 text-sm text-ink-700">{ft("ui.f13243c")}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="sf-btn w-full border sm:w-auto" onClick={() => void shareOrCopy()}>
          {copied ? ft("ui.res.copied") : ft("ui.share.copy")}
        </button>
        <Link to="/planner" className="sf-btn w-full bg-fuel-600 text-white sm:w-auto">
          {ft("ui.f75bff3")}
        </Link>
      </div>
    </div>
  );
}
