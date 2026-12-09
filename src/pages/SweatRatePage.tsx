import { useState } from "react";
import { FuelLink as Link } from "@/components/FuelLink";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { Seo, breadcrumbLd, faqLd } from "@/components/Seo";
import { calculateSweatRate, validateSweatRateInput, type SweatRateResult } from "@/features/nutrition-engine";
import { track } from "@/lib/analytics";
import { saveSweatRate } from "@/lib/sweat-store";
import { ft, useFt } from "@/i18n";

const faqs = () => [
  { q: ft("ui.dfb883a"), a: ft("ui.b74202a") },
  { q: ft("ui.0b016b6"), a: ft("ui.8aeb6a8") },
];

export function SweatRatePage() {
  useFt();
  const [weightBeforeKg, setBefore] = useState(75);
  const [weightAfterKg, setAfter] = useState(73.8);
  const [fluidIngestedMl, setFluid] = useState(800);
  const [durationMinutes, setDuration] = useState(90);
  const [urineDuringMl, setUrine] = useState(0);
  const [result, setResult] = useState<SweatRateResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="sf-container grid gap-8 py-10 lg:grid-cols-2">
      <Seo
        title={ft("ui.7b5633d")}
        description={ft("ui.7ad21f9")}
        path="/calculators/sweat-rate"
        jsonLd={[
          breadcrumbLd([
            { name: ft("ui.4f70d8c"), path: "/" },
            { name: "Calculadoras", path: "/calculators" },
            { name: ft("ui.69cd1f3"), path: "/calculators/sweat-rate" },
          ]),
          faqLd(faqs()),
        ]}
      />
      <div>
        <h1 className="font-display text-3xl">{ft("ui.69cd1f3")}</h1>
        <p className="mt-3 text-ink-700">{ft("ui.2b8027c")}</p>
        <form
          className="sf-card mt-6 space-y-4 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            const input = { weightBeforeKg, weightAfterKg, fluidIngestedMl, durationMinutes, urineDuringMl };
            const issues = validateSweatRateInput(input);
            if (issues.length) {
              setError(issues[0]?.message ?? ft("ui.da43375"));
              setResult(null);
              return;
            }
            setError(null);
            const next = calculateSweatRate(input);
            setResult(next);
            if (next.sweatRateLPerHour > 0) saveSweatRate(next.sweatRateLPerHour);
            track("sweat_test_completed", { duration: durationMinutes });
          }}
        >
          <Field label={ft("ui.07ad83d")} value={weightBeforeKg} onChange={setBefore} min={40} max={150} />
          <Field label={ft("ui.49836fb")} value={weightAfterKg} onChange={setAfter} min={38} max={152} />
          <Field label={ft("ui.831ee85")} value={fluidIngestedMl} onChange={setFluid} min={0} max={8000} />
          <Field label={ft("ui.2acd542")} value={durationMinutes} onChange={setDuration} min={15} max={720} />
          <Field label={ft("ui.5c2caae")} value={urineDuringMl} onChange={setUrine} min={0} max={2000} />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <button className="rounded-full bg-fuel-600 px-5 py-3 font-semibold text-white" type="submit">
            {ft("ui.eccaa75")}
          </button>
        </form>
      </div>
      <div className="space-y-4">
        {result ? (
          <section className="sf-card p-6">
            <p className="text-xs uppercase text-fuel-700">{ft("ui.ed38dcc")}</p>
            <p className="mt-2 font-display text-3xl">{result.sweatRateLPerHour} L/h</p>
            <p className="mt-2">Pérdida estimada: {result.sweatLossL} L</p>
            <p className="mt-4 text-sm">{result.formula}</p>
            <ul className="mt-4 list-disc pl-5 text-sm text-ink-700">
              {result.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {result.warnings.map((item) => (
              <p key={item} className="mt-2 text-sm">
                {item}
              </p>
            ))}
            <p className="mt-4 text-sm">{result.clinicalDisclaimer}</p>
            <Link
              to={`/planner?sweat=${encodeURIComponent(String(result.sweatRateLPerHour))}`}
              className="mt-4 inline-block font-semibold text-fuel-700"
            >
              Usar {result.sweatRateLPerHour} L/h en mi plan →
            </Link>
          </section>
        ) : (
          <aside className="sf-card p-6 text-ink-700">
            <p>{ft("ui.2fa3853")}</p>
          </aside>
        )}
        <dl className="space-y-3">
          {faqs().map((faq) => (
            <div key={faq.q} className="sf-card p-4">
              <dt className="font-semibold">{faq.q}</dt>
              <dd className="mt-1 text-sm text-ink-700">{faq.a}</dd>
            </div>
          ))}
        </dl>
        <DisclaimerBanner compact />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input className="mt-1 w-full rounded-2xl border px-4 py-3" type="number" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
