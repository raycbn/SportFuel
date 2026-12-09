import { useMemo, useState } from "react";
import { Seo } from "@/components/Seo";
import { FuelLink as Link } from "@/components/FuelLink";
import {
  type UserProfile,
  deleteAccount,
  getCurrentUser,
  logoutLocal,
  updateProfile,
} from "@/lib/auth";
import { useFuelAuth } from "@/contexts/AuthContext";
import { formatDuration, PREFERENCE_LABELS, SPORT_LABELS } from "@/lib/labels";
import { countPlans, deletePlan, getEffectiveMaxSavedRoutes, listPlans, toggleFavorite } from "@/lib/plans-store";
import type { FuelPreference, SportId } from "@/features/nutrition-engine";
import { ft, useFt } from "@/i18n";

export function PlansPage() {
  useFt();
  const [tick, setTick] = useState(0);
  const [filter, setFilter] = useState<"all" | "favorites">("all");
  const { plan, provider, user: authUser, logout: hostLogout } = useFuelAuth();
  const localUser = getCurrentUser();
  const user: UserProfile | null = useMemo(() => {
    if (provider === "pedalmap") {
      return authUser
        ? ({
            email: authUser.email ?? "",
            createdAt: "",
            provider: "pedalmap",
            pedalmapUid: authUser.uid,
          } as UserProfile)
        : null;
    }
    return localUser;
  }, [provider, authUser, localUser]);
  const plans = useMemo(() => {
    if (!user) return [];
    const all = listPlans(user.email);
    return filter === "favorites" ? all.filter((plan) => plan.favorite) : all;
  }, [user, filter, tick]);
  const isPremium = plan === "premium";
  const savedCount = countPlans(user?.email ?? "");
  const limit = getEffectiveMaxSavedRoutes(null, plan);

  const handleLogout = async () => {
    if (provider === "pedalmap") {
      await hostLogout();
    } else {
      logoutLocal();
    }
    setTick((v) => v + 1);
  };

  if (!user) {
    return (
      <div className="sf-container py-16">
        <h1 className="font-display text-3xl">{ft("ui.73c031b")}</h1>
        <p className="mt-3">{ft("ui.d3c108e")}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to="/login" className="sf-btn bg-fuel-600 text-white">
            {ft("ui.7573ba8")}
          </Link>
          <Link to="/planner" className="sf-btn border">
            {ft("ui.f24efce")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sf-container space-y-8 py-10">
      <Seo title={ft("ui.94b905c")} description={ft("ui.89cde14")} path="/plans" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">{ft("ui.73c031b")}</h1>
        <button className="sf-tap text-sm underline" onClick={() => handleLogout()}>
          {ft("ui.f394d02")}
        </button>
      </div>
      <section className="sf-card p-5 sm:p-6">
        <h2 className="font-display text-xl">{ft("ui.54e2ab1")}</h2>
        <p className="mt-2 text-sm text-ink-700">{ft("ui.9d75796")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            {ft("ui.bb4de69")}
            <input
              className="sf-tap mt-1 w-full rounded-2xl border px-3 py-2"
              type="number"
              defaultValue={user.weightKg ?? 75}
              onBlur={(event) => updateProfile({ weightKg: Number(event.target.value) })}
            />
          </label>
          <label className="text-sm">
            {ft("ui.c0f3fc8")}
            <select
              className="sf-tap mt-1 w-full rounded-2xl border px-3 py-2"
              defaultValue={user.fuelPreference ?? "mixed"}
              onChange={(event) => updateProfile({ fuelPreference: event.target.value as FuelPreference })}
            >
              {Object.entries(PREFERENCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-ink-700">Email: {user.email}</p>
        </div>
        {provider === "local" ? (
          <button
            className="mt-4 text-sm text-red-700 underline"
            onClick={() => {
              deleteAccount();
              setTick((v) => v + 1);
            }}
          >
            {ft("ui.f72a159")}
          </button>
        ) : null}
      </section>
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl">{ft("ui.3020279")}</h2>
          <div className="flex items-center gap-3">
            {!isPremium ? (
              <p className="text-sm text-ink-700">
                {savedCount}/{limit} planes guardados
              </p>
            ) : null}
            <div className="flex gap-2">
              <button
                type="button"
                className={`sf-btn px-4 text-sm ${filter === "all" ? "bg-ink-900 text-white" : "border"}`}
                onClick={() => setFilter("all")}
              >
                {ft("ui.a4114a8")}
              </button>
              <button
                type="button"
                className={`sf-btn px-4 text-sm ${filter === "favorites" ? "bg-ink-900 text-white" : "border"}`}
                onClick={() => setFilter("favorites")}
              >
                {ft("ui.33b3325")}
              </button>
            </div>
          </div>
        </div>
        {plans.length === 0 ? (
          <div className="sf-card space-y-3 p-6">
            <p>{filter === "favorites" ? ft("ui.95a2e82") : ft("ui.ecda023")}</p>
            <Link to="/planner" className="sf-btn inline-flex bg-fuel-600 text-white">
              {ft("ui.a419e2d")}
            </Link>
          </div>
        ) : null}
        {plans.map((plan) => (
          <article key={plan.id} className="sf-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                {SPORT_LABELS[plan.sport as SportId]} · {formatDuration(plan.durationMinutes)}
              </p>
              <p className="text-sm text-ink-700">{new Date(plan.createdAt).toLocaleString("es-ES")}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm sm:flex sm:gap-3">
              <button className="sf-tap rounded-xl bg-fuel-50 px-3 py-2" onClick={() => { toggleFavorite(plan.id); setTick((v) => v + 1); }}>
                {plan.favorite ? "★ Favorito" : "☆ Favorito"}
              </button>
              <Link className="sf-tap flex items-center justify-center rounded-xl bg-fuel-50 px-3 py-2" to={`/plan/${plan.shareSlug}?p=${encodeURIComponent(plan.publicPayload)}`}>
                {ft("ui.49b3722")}
              </Link>
              <button className="sf-tap rounded-xl bg-fuel-50 px-3 py-2" onClick={() => { deletePlan(plan.id, user.email); setTick((v) => v + 1); }}>
                {ft("ui.54e140f")}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
