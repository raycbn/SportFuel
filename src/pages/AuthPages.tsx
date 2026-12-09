import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useSearchParams } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { FuelLink as Link, useFuelNavigate } from "@/components/FuelLink";
import { track } from "@/lib/analytics";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { useFuelAuth } from "@/contexts/AuthContext";
import { buildSharedAccountSignInPath } from "@/lib/shared-account";
import { ft, useFt } from "@/i18n";

export function LoginPage() {
  useFt();
  return <AuthForm mode="login" />;
}

export function RegisterPage() {
  useFt();
  return <AuthForm mode="register" />;
}

export function ForgotPasswordPage() {
  useFt();
  const [params] = useSearchParams();
  const next = safeNextPath(params.get("next"), true);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const auth = getFirebaseAuth();
    if (!isFirebaseConfigured() || !auth) {
      setMessage(ft("ui.eff7367"));
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage(ft("ui.ba9a3d2"));
    } catch {
      setMessage(ft("ui.c0db5d2"));
    } finally {
      setBusy(false);
    }
  }

  const loginParams = new URLSearchParams({ shared: "1", next });
  return (
    <div className="sf-container max-w-md py-12">
      <Seo title={ft("ui.7d3cbd7")} description={ft("ui.f568f9b")} path="/forgot-password" />
      <h1 className="font-display text-3xl">{ft("ui.c655cfb")}</h1>
      <p className="mt-3 text-ink-700">{ft("ui.5604624")}</p>
      <form className="sf-card mt-6 space-y-4 p-6" onSubmit={(event) => void submit(event)}>
        <label className="block text-sm">
          {ft("ui.84add5b")}
          <input className="mt-1 w-full rounded-2xl border px-4 py-3" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        {message ? <p className="text-sm text-ink-700" role="status">{message}</p> : null}
        <button className="w-full rounded-full bg-fuel-600 py-3 font-semibold text-white disabled:opacity-60" type="submit" disabled={busy}>
          {busy ? ft("ui.5e91dcd") : ft("ui.6ad33b5")}
        </button>
      </form>
      <p className="mt-4 text-sm">
        <Link to={`/login?${loginParams.toString()}`} className="text-fuel-700">{ft("ui.1e59a9f")}</Link>
      </p>
    </div>
  );
}

function safeNextPath(raw: string | null, sharedMode: boolean): string {
  const fallback = sharedMode ? "/premium" : "/plans";
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  try {
    const base = new URL("https://fuel.invalid");
    const target = new URL(raw, base);
    if (target.origin !== base.origin) return fallback;
    if (["/login", "/register", "/forgot-password"].includes(target.pathname)) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}

function sharedAuthError(error: unknown, mode: "login" | "register" | "google"): string {
  const code = error && typeof error === "object" && "code" in error
    ? String((error as { code?: unknown }).code ?? "")
    : "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return ft("ui.7996890");
  }
  if (code === "auth/email-already-in-use") return ft("ui.15d88df");
  if (code === "auth/weak-password") return ft("ui.58df737");
  if (code === "auth/invalid-email") return ft("ui.40f452a");
  if (code === "auth/popup-closed-by-user") return ft("ui.6e63629");
  if (code === "auth/popup-blocked") return ft("ui.89c993e");
  if (code === "auth/unauthorized-domain") return ft("ui.2931d7d");
  return mode === "register"
    ? ft("ui.5798900")
    : ft("ui.1dcf5b8");
}

function AuthForm({ mode }: { mode: "login" | "register" }) {
  useFt();
  const navigate = useFuelNavigate();
  const { provider, logout, user, plan, entitlementLoading, entitlementError, entitlementAllowlisted, entitlementGrupetaSeat } = useFuelAuth();
  const [params] = useSearchParams();
  const sharedMode = true;
  const next = safeNextPath(params.get("next"), true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);



  async function closePedalMapSession(returnPath: string) {
    setBusy(true);
    setMessage(null);
    try {
      await logout();
      navigate(returnPath, { replace: true });
    } catch {
      setMessage(ft("ui.6d47e48"));
      setBusy(false);
    }
  }
  async function completeSharedLogin(kind: "login" | "register" | "google") {
    if (!isFirebaseConfigured()) {
      setMessage(ft("ui.6af4127"));
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      setMessage(ft("ui.ccf2ccc"));
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      if (kind === "google") {
        await signInWithPopup(auth, new GoogleAuthProvider());
      } else if (kind === "register") {
        track("signup_started", { provider: "pedalmap" });
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        track("signup_completed", { provider: "pedalmap" });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      navigate(next, { replace: true });
    } catch (error) {
      setMessage(sharedAuthError(error, kind));
      setBusy(false);
    }
  }

  if (provider === "pedalmap") {
    const planMessage = entitlementLoading || plan === null
      ? ft("ui.9a30d31")
      : entitlementError
        ? ft("ui.08b0e36")
        : plan === "premium"
          ? ft("ui.0a81c85")
          : ft("ui.1ee9f3b");

    if (sharedMode) {
      const switchAccountPath = `/login?${new URLSearchParams({ shared: "1", next }).toString()}`;
      return (
        <div className="sf-container max-w-md py-12">
          <Seo title={ft("ui.c896495")} description={ft("ui.1268fc1")} path="/login" />
          <h1 className="font-display text-3xl">{ft("ui.593fc38")}</h1>
          <p className="mt-3 text-ink-700">Cuenta: {user?.email ?? "email no disponible"}</p>
        {plan === "premium" && !entitlementLoading ? (
          <p className="mt-2 text-sm text-ink-700">Origen del derecho: {entitlementAllowlisted ? "autorización Premium administrativa" : entitlementGrupetaSeat ? "plaza Premium de Grupeta" : "facturación o registro de suscripción del servidor"}.</p>
        ) : null}
          <p className="mt-3 text-sm text-ink-700" role={entitlementError ? "alert" : "status"}>{planMessage}</p>
        {message ? <p className="mt-3 text-sm text-red-700" role="alert">{message}</p> : null}
          <div className="mt-6 flex flex-col gap-3">
            <button type="button" className="sf-btn bg-fuel-500 text-white" disabled={entitlementLoading || plan === null || entitlementError} onClick={() => navigate(next, { replace: true })}>
              {ft("ui.9453cff")}
            </button>
            <button type="button" className="sf-btn border" disabled={busy} onClick={() => void closePedalMapSession(switchAccountPath)}>
              {busy ? ft("ui.3677344") : ft("ui.25c3afc")}
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="sf-container max-w-md py-12">
        <Seo
          title={mode === "login" ? ft("ui.9c6fa12") : ft("ui.c896495")}
          description={ft("ui.f0d64f4")}
          path={mode === "login" ? "/login" : "/register"}
        />
        <h1 className="font-display text-3xl">{ft("ui.8b58f90")}</h1>
        <p className="mt-3 text-ink-700">Cuenta: {user?.email ?? "email no disponible"}</p>
        {plan === "premium" && !entitlementLoading ? (
          <p className="mt-2 text-sm text-ink-700">Origen del derecho: {entitlementAllowlisted ? "autorización Premium administrativa" : entitlementGrupetaSeat ? "plaza Premium de Grupeta" : "facturación o registro de suscripción del servidor"}.</p>
        ) : null}
        <p className="mt-3 text-sm text-ink-700" role={entitlementError ? "alert" : "status"}>{planMessage}</p>
        {message ? <p className="mt-3 text-sm text-red-700" role="alert">{message}</p> : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to="/planner" className="sf-btn bg-fuel-500 text-center text-white hover:bg-fuel-400">
            {ft("ui.81b0073")}
          </Link>
          <button type="button" className="sf-btn border" disabled={busy} onClick={() => void closePedalMapSession("/login")}>
            {busy ? ft("ui.3677344") : ft("ui.13386b9")}
          </button>
        </div>
      </div>
    );
  }

  const sharedLinkParams = new URLSearchParams({ shared: "1", next });
  const loginLink = `/login?${sharedLinkParams.toString()}`;
  const registerLink = `/register?${sharedLinkParams.toString()}`;

  return (
    <div className="sf-container max-w-md py-12">
      <Seo
        title={sharedMode ? ft("ui.e978d56") : mode === "login" ? ft("ui.4580958") : ft("ui.567008f")}
        description={sharedMode ? ft("ui.34cf70c") : ft("ui.c82308e")}
        path={mode === "login" ? "/login" : "/register"}
      />
      <h1 className="font-display text-3xl">
        {sharedMode ? ft("ui.fb0dfda") : mode === "login" ? ft("ui.7573ba8") : ft("ui.11bd804")}
      </h1>
      <p className="mt-3 text-ink-700">
        {sharedMode
          ? ft("ui.705741b")
          : ft("ui.c2e5d0c")}
      </p>
      {!sharedMode ? (
        <p className="mt-3 text-sm text-ink-700">
          ¿Quieres comprobar el Premium de tu cuenta de PedalMap?{" "}
          <Link to={buildSharedAccountSignInPath("year")} className="font-semibold text-fuel-700 underline underline-offset-2">
            {ft("ui.fb0dfda")}
          </Link>
        </p>
      ) : null}
      <form
        className="sf-card mt-6 space-y-4 p-6"
        onSubmit={async (event) => {
          event.preventDefault();
          await completeSharedLogin(mode);
        }}
      >
        <label className="block text-sm">
          {ft("ui.84add5b")}
          <input className="mt-1 w-full rounded-2xl border px-4 py-3" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-sm">
          {ft("ui.5a6d1c6")}
          <input className="mt-1 w-full rounded-2xl border px-4 py-3" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={sharedMode ? 6 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {message ? <p className="text-sm text-red-700" role="alert">{message}</p> : null}
        <button className="w-full rounded-full bg-fuel-600 py-3 font-semibold text-white disabled:opacity-60" type="submit" disabled={busy}>
          {busy ? ft("ui.dc8abc3") : sharedMode ? mode === "login" ? ft("ui.eac2d1b") : ft("ui.adfd76f") : mode === "login" ? ft("ui.7573ba8") : ft("ui.431a912")}
        </button>
        {sharedMode ? (
          <button
            type="button"
            className="w-full rounded-full border py-3 text-sm disabled:opacity-60"
            disabled={busy}
            onClick={() => void completeSharedLogin("google")}
          >
            {busy ? ft("ui.dc8abc3") : ft("ui.4943a6f")}
          </button>
        ) : (
          <button
            type="button"
            className="w-full rounded-full border py-3 text-sm disabled:opacity-60"
            disabled={busy}
            onClick={() => void completeSharedLogin("google")}
          >
            {busy ? ft("ui.dc8abc3") : ft("ui.e00d1ce")}
          </button>
        )}
      </form>
      {mode === "login" ? (
        <p className="mt-4 text-sm"><Link to={`/forgot-password?${new URLSearchParams({ next }).toString()}`} className="text-fuel-700">{ft("ui.0a6a3d9")}</Link></p>
      ) : null}
      <p className="mt-4 text-sm">
        {mode === "login" ? (
          <Link to={sharedMode ? registerLink : "/register"} className="text-fuel-700">
            {sharedMode ? ft("ui.30a377d") : ft("ui.11bd804")}
          </Link>
        ) : (
          <Link to={sharedMode ? loginLink : "/login"} className="text-fuel-700">
            {ft("ui.1c9557a")}
          </Link>
        )}
      </p>
      {sharedMode ? <p className="mt-4 text-xs text-ink-700">{ft("ui.bddb4cc")}</p> : null}
    </div>
  );
}