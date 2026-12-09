import { useState } from "react";
import { getIdToken } from "firebase/auth";
import { useSearchParams } from "react-router-dom";
import { FuelLink as Link } from "@/components/FuelLink";
import { Seo } from "@/components/Seo";
import { useFuelAuth } from "@/contexts/AuthContext";
import { openSharedPremiumPortal, SharedBillingError, startSharedPremiumCheckout, type SharedCheckoutInterval } from "@/lib/billing";
import { track } from "@/lib/analytics";
import { buildSharedAccountSignInPath } from "@/lib/shared-account";
import { fnum, ft, useFt } from "@/i18n";

export function PremiumPage() {
  useFt();
  const { user, localUser, plan, entitlementLoading, entitlementError } = useFuelAuth();
  const [params] = useSearchParams();
  const [interval, setInterval] = useState<SharedCheckoutInterval>(() =>
    params.get("interval") === "month" ? "month" : "year",
  );
  const [busy, setBusy] = useState<"checkout" | "portal" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const checkingAccount = Boolean(user) && (entitlementLoading || plan === null);
  const canStartCheckout = Boolean(user) && plan === "free" && !entitlementLoading && !entitlementError && !busy;

  async function startCheckout() {
    if (!user || !canStartCheckout) return;
    setBusy("checkout");
    setMessage(null);
    track("premium_clicked", { source: "fuel_shared_checkout", interval });
    try {
      const idToken = await getIdToken(user, true);
      const checkout = await startSharedPremiumCheckout(idToken, interval);
      window.location.assign(checkout.url);
    } catch (error) {
      const text = error instanceof SharedBillingError
        ? error.message
        : ft("ui.acf8a64");
      setMessage(text);
      setBusy(null);
    }
  }

  async function manageSubscription() {
    if (!user || busy) return;
    setBusy("portal");
    setMessage(null);
    try {
      const idToken = await getIdToken(user, true);
      const portal = await openSharedPremiumPortal(idToken);
      window.location.assign(portal.url);
    } catch (error) {
      const text = error instanceof SharedBillingError
        ? error.message
        : ft("ui.8ca2442");
      setMessage(text);
      setBusy(null);
    }
  }

  function connectPedalMapAccount() {
    track("premium_clicked", { source: "fuel_shared_account_bridge", interval });
    window.location.assign(buildSharedAccountSignInPath(interval));
  }

  return (
    <div className="sf-container max-w-3xl py-12">
      <Seo
        title={ft("ui.2d90ecf")}
        description={ft("ui.10929b8")}
        path="/premium"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fuel-700">{ft("ui.e5667d1")}</p>
      <h1 className="mt-2 font-display text-4xl">PedalMap Premium</h1>
      <p className="mt-4 text-ink-700">
        {ft("ui.9c78c2d")}
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="sf-card p-6">
          <h2 className="font-display text-2xl">Free</h2>
          <p className="mt-1 text-ink-700">{ft("ui.9eca916")}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-700">
            <li>{ft("ui.500ce7a")}</li>
            <li>{ft("ui.e0b8bb9")}</li>
            <li>{ft("ui.1ed6e50")}</li>
          </ul>
        </article>
        <article className="sf-card border-2 border-fuel-500/30 p-6">
          <h2 className="font-display text-2xl">{ft("ui.024933b")}</h2>
          <p className="mt-1 text-fuel-700">{interval === "year" ? "39,99 EUR/anio" : "4,99 EUR/mes"}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-700">
            <li>{ft("ui.c51c47d")}</li>
            <li>{ft("ui.3fa143f")}</li>
            <li>{ft("ui.35bf5df")}</li>
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-2" aria-label={ft("ui.6a9ba63")}>
            <button
              type="button"
              className={`rounded-full border px-3 py-2 text-sm ${interval === "month" ? "border-fuel-600 bg-fuel-600 text-white" : "border-ink-200"}`}
              aria-pressed={interval === "month"}
              disabled={busy !== null}
              onClick={() => setInterval("month")}
            >
              {ft("ui.f1a8786")}
            </button>
            <button
              type="button"
              className={`rounded-full border px-3 py-2 text-sm ${interval === "year" ? "border-fuel-600 bg-fuel-600 text-white" : "border-ink-200"}`}
              aria-pressed={interval === "year"}
              disabled={busy !== null}
              onClick={() => setInterval("year")}
            >
              {ft("ui.c87bca9")}
            </button>
          </div>
          {user && plan === "premium" ? (
            <div className="mt-5 space-y-3">
              <p className="rounded-xl bg-fuel-50 p-3 text-sm font-semibold text-ink-900" role="status">
                {ft("ui.3ae002e")}
              </p>
              <button
                type="button"
                className="w-full rounded-full border px-5 py-3 font-semibold"
                disabled={busy !== null}
                onClick={() => void manageSubscription()}
              >
                {busy === "portal" ? ft("ui.10856b3") : ft("ui.2655d11")}
              </button>
            </div>
          ) : user && entitlementError ? (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-red-700" role="alert">
                {ft("ui.8572c13")}
              </p>
              <button type="button" className="w-full rounded-full border px-5 py-3 font-semibold" onClick={() => window.location.reload()}>
                {ft("ui.34e8718")}
              </button>
            </div>
          ) : user && plan === "free" && !entitlementLoading ? (
            <button
              type="button"
              className="mt-5 w-full rounded-full bg-ink-900 px-5 py-3 font-semibold text-white disabled:opacity-60"
              disabled={!canStartCheckout}
              onClick={() => void startCheckout()}
            >
              {busy === "checkout" ? ft("ui.prem.opening") : ft("ui.prem.activate", { price: interval === "year" ? ft("ui.prem.yearPrice", { p: fnum(39.99, { style: "currency", currency: "EUR" }) }) : ft("ui.prem.monthPrice", { p: fnum(4.99, { style: "currency", currency: "EUR" }) }) })}
            </button>
          ) : user && checkingAccount ? (
            <p className="mt-5 rounded-xl bg-fuel-50 p-3 text-sm" role="status">
              {ft("ui.a6cfc10")}
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-ink-700">
                {localUser
                  ? ft("ui.118040d")
                  : ft("ui.f1b00cc")}
              </p>
              <button
                type="button"
                className="w-full rounded-full bg-ink-900 px-5 py-3 font-semibold text-white"
                onClick={connectPedalMapAccount}
              >
                {ft("ui.fb0dfda")}
              </button>
            </div>
          )}
        </article>
      </div>

      {message ? <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{message}</p> : null}
      {params.get("checkout") === "success" && user && plan === "premium" ? (
        <p className="mt-5 rounded-xl bg-fuel-50 p-3 text-sm font-semibold" role="status">
          {ft("ui.2bbd486")}
        </p>
      ) : null}
      <p className="mt-6 text-xs text-ink-700">
        {ft("ui.052542c")}
      </p>
      <Link to="/planner" className="mt-8 inline-block text-fuel-700">
        {ft("ui.981a62e")}
      </Link>
    </div>
  );
}
