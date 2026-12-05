// ============================================================
// src/config/firebaseConfig.ts
// Optional client-safe Firebase config (public identifiers only)
// Per SECURITY.md: zero server secrets or AI keys in client bundle
// ============================================================

export interface PublicFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  isConfigured: boolean;
}

export function getFirebaseConfig(): PublicFirebaseConfig {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY ?? '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '';
  return {
    apiKey,
    authDomain,
    projectId,
    isConfigured: Boolean(apiKey && authDomain && projectId),
  };
}
