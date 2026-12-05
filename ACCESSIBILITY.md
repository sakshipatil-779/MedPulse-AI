# Accessibility Manifest (WCAG 2.2 Level AA) — MedPulse AI

## 1. Semantic Landmarks & Keyboard Operability
- `index.html` includes a keyboard-focusable **Skip to main content** link (`#main-panel`).
- `App.tsx` and `Layout/` render native HTML5 landmarks: `<header>`, `<nav>` (`role="tablist"` / `role="tab"`), single `<main id="main-panel">`, `<section>`, `<article>`, and `<footer>`.
- `src/index.css` enforces high-contrast `:focus-visible` outlines (`2px solid #10b981`).

## 2. The Twin Representation Rule (WCAG SC 1.1.1)
- Every visual SVG diagram (`NetworkFlowSvg.tsx`, `Sparkline.tsx`, `ExpiryIntelligencePanel.tsx`) is marked `aria-hidden="true" role="presentation"` and paired with an adjacent `.sr-only` structured list or text readout conveying identical metrics.

## 3. Accessible Forms, Color Independence & Live Regions
- `InventoryEditorCard.tsx` groups controls inside `<fieldset>` + `<legend>` with explicit `<label htmlFor="...">` associations.
- `StatusBadge.tsx` pairs semantic icons (`🚨`, `⚠️`, `⏳`, `✅`) and text labels with colors so status never relies on color alone.
- `AlertBanner.tsx` uses `role="alert" aria-live="assertive"`; `AiDecisionPanel.tsx` uses `aria-live="polite" aria-busy={isLoading}`.

## 4. Multilingual & RTL Support
- `AppHeader.tsx` supports English, Arabic (`ar` — automatic `dir="rtl"` and `.font-arabic`), Spanish, French, and Hindi.
