# Accessibility Manifest (WCAG 2.2 Level AA) — MedPulse AI

## 1. Semantic Landmarks, Tab Association & Keyboard Navigation
- `index.html` includes a keyboard-focusable **Skip to main content** link (`#main-panel`).
- `App.tsx` and `Layout/` render native HTML5 landmarks: `<header>`, `<nav>` (`role="tablist"` / `role="tab"`), single `<main id="main-panel" role="tabpanel" aria-labelledby={...}>`, `<section>`, `<article>`, and `<footer>`.
- `src/index.css` enforces high-contrast `:focus-visible` outlines (`2px solid #10b981`) and `@media (prefers-reduced-motion: reduce)` animation suppression.

## 2. WCAG 2.5.8 Target Size & Accessible Forms/Tables
- All interactive buttons, navigation tabs, `<select>` dropdowns, and `<input>` fields enforce `min-h-[44px]` (`>= 44 CSS pixels`).
- Every `<table>` (`FacilityMedicineMatrix.tsx`, `PredictiveDashboard.tsx`, `ProcurementPanel.tsx`) uses `<caption className="sr-only">` and `scope="col"` on column headers.
- `InventoryEditorCard.tsx` and `TransportConstraintsBar.tsx` bind controls via `<fieldset>`, `<legend>`, and explicit `<label htmlFor="...">`.

## 3. The Twin Representation Rule (WCAG SC 1.1.1)
- Every visual SVG (`NetworkFlowSvg.tsx`, `Sparkline.tsx`, `ExpiryIntelligencePanel.tsx`) carries `aria-hidden="true" role="presentation"` and is paired with an adjacent `.sr-only` structured list or text twin.

## 4. Color Independence, Live Regions & Root RTL Support
- `StatusBadge.tsx` pairs icons (`🚨`, `⚠️`, `⏳`, `✅`) and explicit text labels with color.
- `AlertBanner.tsx` uses `role="alert" aria-live="assertive"`; `AiDecisionPanel.tsx` uses `aria-live="polite" aria-busy={isLoading}`.
- Selecting Arabic (`ar`) updates `document.documentElement.dir = 'rtl'`, `lang = 'ar'`, root wrapper `dir="rtl"`, `.font-arabic` typography, and localized UI labels.
