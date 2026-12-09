import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithCustomToken,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import { ft } from "@/i18n";

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

// Firebase Web configuration is public client configuration, not a server secret.
// Production Fuel must share PedalMap's Firebase project even when Netlify does not
// inject local VITE_FIREBASE_* variables into its build environment.
const PRODUCTION_FIREBASE_WEB_CONFIG: FirebaseConfig = {
  apiKey: "AIzaSyBVm-ldZ499JHm0_mt6bQUKX7C-F1tP7gY",
  authDomain: "pedalmap-79b3a.firebaseapp.com",
  projectId: "pedalmap-79b3a",
};

export function readFirebaseConfig(): FirebaseConfig | null {
  if (import.meta.env.PROD) return PRODUCTION_FIREBASE_WEB_CONFIG;

  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  if (!apiKey || !authDomain || !projectId) return null;
  return { apiKey, authDomain, projectId };
}

export function getFirebaseApp(): FirebaseApp | null {
  if (app) return app;
  const config = readFirebaseConfig();
  if (!config) return null;
  app = initializeApp(config);
  return app;
}

export function getFirebaseAuth(): Auth | null {
  if (auth) return auth;
  const app = getFirebaseApp();
  if (!app) return null;
  auth = getAuth(app);
  return auth;
}

export function isFirebaseConfigured(): boolean {
  return readFirebaseConfig() !== null;
}

export function onFirebaseAuthChanged(
  callback: (user: User | null) => void,
): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithFuelHandoff(customToken: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(ft("ui.408f455"));
  const credential = await signInWithCustomToken(auth, customToken);
  return credential.user;
}

export async function signOutFuel(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}
