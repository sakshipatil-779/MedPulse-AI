# Security Architecture Manifest — MedPulse AI

## 1. Zero-Trust AI Key Custody
- `GEMINI_API_KEY` is read exclusively server-side in `server/aiService.ts` via `dotenv/config`.
- Zero API keys or secrets exist in `src/` or client bundles.
- `.env` is gitignored; `.env.example` documents safe placeholders.

## 2. Express 5 Perimeter Hardening (`server/middleware.ts` & `server.ts`)
- **Helmet CSP:** Restricts scripts, styles, fonts, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`, and disables `X-Powered-By`.
- **Strict Dynamic CORS:** Allowlists localhost dev/preview origins and `medpulse`-scoped `.onrender.com` / `.vercel.app` origins only (no open wildcard domains).
- **Payload & Rate Limits:** `express.json({ limit: '15kb' })` and `express-rate-limit` (`30 req/min/IP` on `/api/supply-insights`).

## 3. Input Validation, Prototype Hygiene & Prompt Defense
- `server/validators.ts` enforces strict allowlisted languages (HTTP `400` on invalid language), non-empty string lengths (`<= 80`), finite numeric bounds (`isFiniteInRange`), and dynamic ASCII control-char (`0-31`, `127`) stripping.
- `server/aiService.ts` isolates user questions inside `<operator_query>` tags with prompt-injection boundary rules and sanitizes all parsed Gemini output strings.
- `src/services/storageService.ts` validates persisted `localStorage` schemas structurally after `safeParse`.

## 4. CWE-209 Safe Error Handling & Database Rules
- `safeErrorHandler` returns HTTP `400` on malformed JSON syntax errors without leaking parser internals, and generic `{ error: 'Internal Server Error' }` (HTTP `500`) for unhandled errors.
- `firestore.rules` enforces per-user `/users/{userId}/**` isolation with default deny.
