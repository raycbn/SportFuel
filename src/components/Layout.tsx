import { useState } from "react";
import { Outlet } from "react-router-dom";
import { FuelNavLink, FuelLink } from "@/components/FuelLink";
import { getSessionEmail } from "@/lib/auth";
import { useFuelAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/analytics";
import { ft, useFt } from "@/i18n";

const nav = () => [
  { to: "/planner", label: ft("ui.e0c9762") },
  { to: "/calculators", label: ft("ui.394cc85") },
  { to: "/sports", label: ft("ui.a6706ea") },
  { to: "/blog", label: "Blog" },
];

function AccountBadge() {
  const { provider, plan, entitlementLoading } = useFuelAuth();
  const isPedalMap = provider === "pedalmap";
  const isPremium = plan === "premium";

  if (!isPedalMap && !isPremium) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-white">
      {isPedalMap ? (
        <>
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-fuel-300" aria-hidden="true" />
          <span>{ft("ui.d0ff5eb")}</span>
        </>
      ) : null}
      {isPremium && !entitlementLoading ? (
        <span className="ml-1 rounded-full bg-fuel-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          Premium
        </span>
      ) : null}
    </span>
  );
}

export function Layout() {
  useFt();
  const [open, setOpen] = useState(false);
  const { user } = useFuelAuth();
  const email = getSessionEmail();

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        {ft("ui.61a5d1f")}
      </a>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/95 text-white backdrop-blur">
        <div className="sf-container flex items-center justify-between gap-3 py-3">
          <FuelLink to="/" className="font-display text-lg font-semibold tracking-tight">
            PedalMap Fuel
          </FuelLink>
          <nav className="hidden items-center gap-6 text-sm md:flex" aria-label={ft("ui.f3b86b1")}>
            {nav().map((item) => (
              <FuelNavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "text-fuel-300" : "text-white/80 hover:text-white")}>
                {item.label}
              </FuelNavLink>
            ))}
            <div className="flex items-center gap-3">
              <AccountBadge />
              <FuelNavLink to={user ? "/login" : email ? "/plans" : "/login"} className="text-white/80 hover:text-white">
                {user ? ft("ui.2dcc221") : email ? ft("ui.73c031b") : ft("ui.7573ba8")}
              </FuelNavLink>
            </div>
            <FuelLink to="/planner" className="sf-tap inline-flex items-center rounded-full bg-fuel-500 px-4 py-2 font-semibold text-white hover:bg-fuel-400">
              {ft("ui.a419e2d")}
            </FuelLink>
          </nav>
          <button
            type="button"
            className="sf-tap inline-flex min-h-11 items-center rounded-lg px-3 text-sm md:hidden"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {ft("ui.17ea0a1")}
          </button>
        </div>
        {open ? (
          <nav className="sf-container flex flex-col gap-1 pb-4 md:hidden" aria-label={ft("ui.ce84c33")}>
            {nav().map((item) => (
              <FuelNavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="sf-tap flex items-center text-white/90">
                {item.label}
              </FuelNavLink>
            ))}
            <div className="flex items-center gap-2">
              <AccountBadge />
              <FuelNavLink to={user ? "/login" : email ? "/plans" : "/login"} onClick={() => setOpen(false)} className="sf-tap flex items-center text-white/90">
                {user ? ft("ui.2dcc221") : email ? ft("ui.73c031b") : ft("ui.7573ba8")}
              </FuelNavLink>
            </div>
            <FuelLink to="/planner" onClick={() => setOpen(false)} className="sf-btn mt-2 bg-fuel-500 text-center text-white">
              {ft("ui.a419e2d")}
            </FuelLink>
          </nav>
        ) : null}
      </header>
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-ink-900/10 bg-white">
        <div className="sf-container grid gap-6 py-10 text-sm text-ink-700 md:grid-cols-4">
          <div>
            <p className="font-display text-base font-semibold text-ink-900">PedalMap Fuel</p>
            <p className="mt-2 max-w-xs">{ft("ui.0eca35e")}</p>
          </div>
          <div className="flex flex-col gap-2">
            <FuelLink to="/calculators">{ft("ui.394cc85")}</FuelLink>
            <FuelLink to="/premium">Premium</FuelLink>
            <FuelLink to="/blog">Blog</FuelLink>
            <a href="https://t.me/pedalmap" target="_blank" rel="noreferrer" onClick={() => track("telegram_opened", { source: "fuel_footer" })}>
              {ft("footer.telegram")}
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <FuelLink to="/legal/privacidad">{ft("ui.f9099d7")}</FuelLink>
            <FuelLink to="/legal/cookies">{ft("ui.524cf50")}</FuelLink>
            <FuelLink to="/legal/terminos">{ft("ui.bc11609")}</FuelLink>
            <FuelLink to="/legal/aviso">{ft("ui.4c4a2e8")}</FuelLink>
          </div>
          <p className="text-xs leading-relaxed text-ink-700/80">
            {ft("ui.d508244")}
          </p>
        </div>
      </footer>
    </div>
  );
}
