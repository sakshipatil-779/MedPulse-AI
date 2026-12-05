# Security Architecture Manifest — MedPulse AI

## 1. Zero-Trust AI Key Custody
- `GEMINI_API_KEY` is read exclusively server-side in `server/aiService.ts` via `dotenv/config`.
- Zero API keys or private credentials exist in `src/` or client bundles.
- `.env` is gitignored; `.env.example` documents safe placeholders.

## 2. Express 5 Perimeter Hardening (`server/middleware.ts`)
- **Helmet CSP:** Restricts scripts, fonts, styles, objects (`object-src 'none'`), and `referrerPolicy: strict-origin-when-cross-origin`.
- **Dynamic CORS:** Allowlists localhost dev/preview origins and `.onrender.com` / `.vercel.app` deployments.
- **Payload Cap:** `express.json({ limit: '15kb' })` prevents oversized buffer DoS attacks.
- **Rate Limiting:** `express-rate-limit` caps `/api/supply-insights` to 30 requests/minute per IP.

## 3. Input Validation & Prompt Injection Defense (`server/validators.ts`)
- Explicit type guards (`validateSupplyRequest`, `isFiniteNumber`) reject non-finite numbers, negative stock, zero/negative burn rates, and oversized arrays before logic or AI execution.
- Dynamic control-character stripping (`new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + ']', 'g')`) sanitizes text inputs without Oxlint regex literal warnings.
- Safe regex JSON extraction (`raw.match(/\{[\s\S]*\}/)`) protects against malformed LLM output.

## 4. CWE-209 Safe Error Handling & Database Rules
- `safeErrorHandler` logs errors server-side only and returns generic `{ error: 'Internal Server Error' }` (HTTP 500).
- `firestore.rules` enforces per-user path scoping (`/users/{userId}/**`) with default deny.
