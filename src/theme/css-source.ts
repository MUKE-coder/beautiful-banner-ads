/**
 * beautiful-banner-ads — canonical stylesheet.
 *
 * Single source of truth for every style the package ships. Both the runtime
 * `injectStyles()` call (auto-injection for no-Tailwind apps) and the published
 * `dist/styles.css` (explicit import for SSR / consumers who prefer it) are
 * produced from this string. Edit here only.
 *
 * Every rule is scoped under `.bba-root` so styles never leak into the host app.
 * Tokens follow `design-style-guide.md` exactly.
 */
export const cssSource = String.raw`
.bba-root {
  /* — Brand / accent (theme-independent core) — */
  --bba-brand-900: #0B2E2A;
  --bba-brand-800: #0F3D38;
  --bba-brand-700: #14524B;
  --bba-brand-600: #1B6B61;
  --bba-accent-500: #B6F23D;
  --bba-accent-600: #9FDB2A;
  --bba-accent-300: #D6F98C;
  --bba-pop-500: #7C4DFF;
  --bba-pop-600: #6B3BEE;

  /* — Light theme (default) — */
  --bba-bg: #FFFFFF;
  --bba-surface: #F4F6F8;
  --bba-surface-2: #FFFFFF;
  --bba-text: #0E1726;
  --bba-text-muted: #5B6573;
  --bba-border: #E4E8EC;
  --bba-on-brand: #F3FBF7;
  --bba-on-accent: #0B2E2A;
  --bba-cta-bg: var(--bba-accent-500);
  --bba-cta-text: var(--bba-on-accent);
  --bba-cta-bg-hover: var(--bba-accent-600);
  --bba-focus-ring: #1B6B61;
  --bba-overlay: rgba(11, 46, 42, 0.55);
  --bba-brand-gradient: linear-gradient(105deg, var(--bba-brand-900) 0%, var(--bba-brand-800) 45%, var(--bba-brand-700) 100%);

  /* — Typography — */
  --bba-font-heading: "Inter", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif;
  --bba-font-body: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --bba-font-display: "Clash Display", "Inter", system-ui, sans-serif;
  --bba-fs-xs: 0.75rem;
  --bba-fs-sm: 0.875rem;
  --bba-fs-base: 1rem;
  --bba-fs-lg: 1.25rem;
  --bba-fs-xl: 1.75rem;
  --bba-fs-2xl: 2.25rem;
  --bba-fs-3xl: 3rem;
  --bba-fw-regular: 400;
  --bba-fw-medium: 500;
  --bba-fw-semibold: 600;
  --bba-fw-bold: 700;
  --bba-fw-black: 800;
  --bba-lh-tight: 1.05;
  --bba-lh-snug: 1.2;
  --bba-lh-normal: 1.5;
  --bba-ls-tight: -0.02em;
  --bba-ls-normal: 0;
  --bba-ls-wide: 0.04em;

  /* — Spacing scale (4px base) — */
  --bba-space-0: 0;
  --bba-space-1: 0.25rem;
  --bba-space-2: 0.5rem;
  --bba-space-3: 0.75rem;
  --bba-space-4: 1rem;
  --bba-space-5: 1.25rem;
  --bba-space-6: 1.5rem;
  --bba-space-8: 2rem;
  --bba-space-10: 2.5rem;
  --bba-space-12: 3rem;

  /* — Radii — */
  --bba-radius-sm: 6px;
  --bba-radius-md: 12px;
  --bba-radius-lg: 18px;
  --bba-radius-xl: 24px;
  --bba-radius-pill: 9999px;

  /* — Borders — */
  --bba-border-width: 1px;
  --bba-border-color: var(--bba-border);

  /* — Shadows / elevation — */
  --bba-shadow-sm: 0 1px 2px rgba(14, 23, 38, 0.06);
  --bba-shadow-md: 0 6px 20px rgba(14, 23, 38, 0.10);
  --bba-shadow-lg: 0 16px 40px rgba(14, 23, 38, 0.16);
  --bba-shadow-cta: 0 4px 14px rgba(159, 219, 42, 0.35);

  /* — Motion — */
  --bba-dur-fast: 120ms;
  --bba-dur-base: 220ms;
  --bba-dur-slow: 400ms;
  --bba-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --bba-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* — Z-index — */
  --bba-z-inline: 1;
  --bba-z-sticky: 1000;
  --bba-z-corner: 1100;
  --bba-z-overlay: 1200;

  /* Base typography for the scoped subtree. Inherited by all descendants. */
  font-family: var(--bba-font-body);
  color: var(--bba-text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Box-sizing applies to the scoped subtree only. */
.bba-root,
.bba-root *,
.bba-root *::before,
.bba-root *::after {
  box-sizing: border-box;
}

/* — Explicit dark theme override — */
.bba-root[data-bba-theme="dark"] {
  --bba-bg: #0B0F14;
  --bba-surface: #11161D;
  --bba-surface-2: #161C24;
  --bba-text: #EAF0F2;
  --bba-text-muted: #9AA7B2;
  --bba-border: #232B34;
  --bba-on-brand: #F3FBF7;
  --bba-on-accent: #0B2E2A;
  --bba-cta-bg: var(--bba-accent-500);
  --bba-cta-text: var(--bba-on-accent);
  --bba-cta-bg-hover: var(--bba-accent-600);
  --bba-focus-ring: #B6F23D;
  --bba-overlay: rgba(0, 0, 0, 0.6);
}

/* — System theme: follow prefers-color-scheme — */
@media (prefers-color-scheme: dark) {
  .bba-root[data-bba-theme="system"] {
    --bba-bg: #0B0F14;
    --bba-surface: #11161D;
    --bba-surface-2: #161C24;
    --bba-text: #EAF0F2;
    --bba-text-muted: #9AA7B2;
    --bba-border: #232B34;
    --bba-on-brand: #F3FBF7;
    --bba-on-accent: #0B2E2A;
    --bba-cta-bg: var(--bba-accent-500);
    --bba-cta-text: var(--bba-on-accent);
    --bba-cta-bg-hover: var(--bba-accent-600);
    --bba-focus-ring: #B6F23D;
    --bba-overlay: rgba(0, 0, 0, 0.6);
  }
}

/* ── Banner component default styles ───────────────────────────────────────
   All component selectors are wrapped in :where() so their specificity is 0.
   Consumer Tailwind utilities / hand-written classes therefore always win
   the cascade — combined with the head-prepended <style> tag, overrides are
   predictable from any host stack.
*/

:where(.bba-banner) {
  display: flex;
  align-items: center;
  gap: var(--bba-space-6);
  padding: var(--bba-space-5) var(--bba-space-6);
  background: var(--bba-surface);
  color: var(--bba-text);
  border-radius: var(--bba-radius-lg);
  box-shadow: var(--bba-shadow-md);
  border: 0;
  font-family: var(--bba-font-body);
  line-height: var(--bba-lh-normal);
  position: relative;
  max-width: 100%;
}

:where(.bba-banner__media) {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

:where(.bba-banner__body) {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--bba-space-1);
  min-width: 0;
}

:where(.bba-banner__eyebrow) {
  display: inline-block;
  font-size: var(--bba-fs-xs);
  font-weight: var(--bba-fw-semibold);
  letter-spacing: var(--bba-ls-wide);
  color: var(--bba-text-muted);
  text-transform: uppercase;
  margin-bottom: var(--bba-space-1);
}

:where(.bba-banner__title) {
  font-family: var(--bba-font-heading);
  font-size: var(--bba-fs-xl);
  font-weight: var(--bba-fw-bold);
  line-height: var(--bba-lh-tight);
  letter-spacing: var(--bba-ls-tight);
  color: var(--bba-text);
  margin: 0;
}

:where(.bba-banner__subtitle) {
  font-size: var(--bba-fs-sm);
  color: var(--bba-text-muted);
  margin: 0;
}

:where(.bba-banner__fine-print) {
  font-size: var(--bba-fs-xs);
  color: var(--bba-text-muted);
  margin: 0;
}

:where(.bba-banner__cta) {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--bba-space-2);
  padding: var(--bba-space-3) var(--bba-space-5);
  background: var(--bba-cta-bg);
  color: var(--bba-cta-text);
  border-radius: var(--bba-radius-pill);
  border: 0;
  font-family: var(--bba-font-body);
  font-size: var(--bba-fs-sm);
  font-weight: var(--bba-fw-semibold);
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
  box-shadow: var(--bba-shadow-cta);
  transition:
    transform var(--bba-dur-fast) var(--bba-ease-out),
    background var(--bba-dur-fast) var(--bba-ease-out);
  min-height: 40px;
}

:where(.bba-banner__cta:hover) {
  background: var(--bba-cta-bg-hover);
  transform: translateY(-1px);
}

:where(.bba-banner__cta:active) {
  transform: translateY(0);
}

:where(.bba-banner__cta:focus-visible) {
  outline: 2px solid var(--bba-focus-ring);
  outline-offset: 2px;
}

:where(.bba-banner__cta--secondary) {
  background: transparent;
  color: var(--bba-text);
  border: 1.5px solid var(--bba-border);
  box-shadow: none;
}

:where(.bba-banner__cta--secondary:hover) {
  background: var(--bba-surface);
}

:where(.bba-banner__close) {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: var(--bba-text);
  border: 0;
  border-radius: var(--bba-radius-pill);
  cursor: pointer;
  transition: background var(--bba-dur-fast) var(--bba-ease-out);
}

:where(.bba-banner__close:hover) {
  background: color-mix(in srgb, currentColor 18%, transparent);
}

:where(.bba-banner__close:focus-visible) {
  outline: 2px solid var(--bba-focus-ring);
  outline-offset: 2px;
}

/* ── BannerAd (strip) variants ──────────────────────────────────────── */

:where(.bba-banner-ad--strong) {
  background: var(--bba-brand-gradient);
  color: var(--bba-on-brand);
  border: 0;
}

:where(.bba-banner-ad--strong .bba-banner__title),
:where(.bba-banner-ad--strong .bba-banner__subtitle),
:where(.bba-banner-ad--strong .bba-banner__eyebrow),
:where(.bba-banner-ad--strong .bba-banner__fine-print) {
  color: var(--bba-on-brand);
}

:where(.bba-banner-ad--strong .bba-banner__subtitle),
:where(.bba-banner-ad--strong .bba-banner__fine-print) {
  opacity: 0.85;
}

:where(.bba-banner-ad--strong .bba-banner__eyebrow) {
  color: var(--bba-accent-500);
  opacity: 1;
}

/* ── BrandedBanner (premium) ──────────────────────────────────────────── */

:where(.bba-banner-branded) {
  background: var(--bba-brand-gradient);
  color: var(--bba-on-brand);
  border-radius: var(--bba-radius-lg);
  border: 0;
  overflow: hidden;
}

:where(.bba-banner-branded .bba-banner__title),
:where(.bba-banner-branded .bba-banner__subtitle),
:where(.bba-banner-branded .bba-banner__eyebrow),
:where(.bba-banner-branded .bba-banner__fine-print) {
  color: var(--bba-on-brand);
}

:where(.bba-banner-branded .bba-banner__title) {
  font-size: var(--bba-fs-2xl);
}

:where(.bba-banner-branded[data-bba-size="banner"] .bba-banner__title) {
  font-size: var(--bba-fs-sm);
}

:where(.bba-banner-branded[data-bba-size="halfpage"] .bba-banner__title) {
  font-size: var(--bba-fs-2xl);
}

:where(.bba-banner-branded[data-bba-size="social"] .bba-banner__title) {
  font-size: var(--bba-fs-3xl);
}

:where(.bba-banner-branded .bba-banner__subtitle),
:where(.bba-banner-branded .bba-banner__fine-print) {
  opacity: 0.85;
}

:where(.bba-banner-branded .bba-banner__eyebrow) {
  color: var(--bba-accent-500);
  opacity: 1;
}

:where(.bba-banner-branded__image) {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
}

/* ── MediaBanner ──────────────────────────────────────────────────────── */

:where(.bba-banner-media .bba-banner__media) {
  width: 100%;
  max-width: 320px;
  border-radius: var(--bba-radius-md);
  overflow: hidden;
}

:where(.bba-banner-media__img),
:where(.bba-banner-media__video),
:where(.bba-banner-media__video-poster) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--bba-radius-md);
}

:where(.bba-banner-media__svg) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

:where(.bba-banner-media__svg svg) {
  display: block;
  width: 100%;
  height: auto;
}

/* ── AdSlot wrapper ───────────────────────────────────────────────────── */

:where(.bba-ad-slot) {
  display: contents;
}

:where(.bba-ad-slot[data-bba-position]) {
  display: block;
}

:where(.bba-ad-slot[data-bba-position="corner"]) {
  position: fixed;
  z-index: var(--bba-z-corner);
}

:where(.bba-ad-slot[data-bba-position="top"][data-bba-sticky="true"]) {
  position: sticky;
  top: 0;
  z-index: var(--bba-z-sticky);
}

:where(.bba-ad-slot[data-bba-position="bottom"][data-bba-sticky="true"]) {
  position: sticky;
  bottom: 0;
  z-index: var(--bba-z-sticky);
}

/* ── Position rules ─────────────────────────────────────────────────── */

:where(.bba-banner[data-bba-position="top"][data-bba-sticky="true"]) {
  position: sticky;
  top: 0;
  z-index: var(--bba-z-sticky);
  border-radius: 0;
}

:where(.bba-banner[data-bba-position="bottom"][data-bba-sticky="true"]) {
  position: sticky;
  bottom: 0;
  z-index: var(--bba-z-sticky);
  border-radius: 0;
  padding-bottom: max(var(--bba-space-5), env(safe-area-inset-bottom));
}

:where(.bba-banner[data-bba-position="corner"]) {
  position: fixed;
  z-index: var(--bba-z-corner);
  box-shadow: var(--bba-shadow-lg);
  border-radius: var(--bba-radius-xl);
  max-width: calc(100vw - 40px);
}

:where(.bba-banner[data-bba-position="inline"]),
:where(.bba-banner[data-bba-position="custom"]) {
  /* No positioning — host controls placement. */
}

/* ── Size presets ───────────────────────────────────────────────────── */

:where(.bba-banner[data-bba-size="sm"]) {
  min-height: 56px;
  padding: var(--bba-space-3) var(--bba-space-5);
  gap: var(--bba-space-4);
}

:where(.bba-banner[data-bba-size="md"]) {
  min-height: 72px;
}

:where(.bba-banner[data-bba-size="lg"]) {
  min-height: 96px;
  padding: var(--bba-space-6) var(--bba-space-8);
}

:where(.bba-banner[data-bba-size="leaderboard"]) {
  width: 930px;
  max-width: 100%;
  height: 180px;
  aspect-ratio: 930 / 180;
}

:where(.bba-banner[data-bba-size="social"]) {
  width: 1200px;
  max-width: 100%;
  aspect-ratio: 1200 / 628;
  flex-direction: column;
  align-items: flex-start;
  padding: var(--bba-space-8);
}

:where(.bba-banner[data-bba-size="halfpage"]) {
  width: 300px;
  max-width: 100%;
  height: 600px;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  padding: var(--bba-space-6);
}

:where(.bba-banner[data-bba-size="banner"]) {
  width: 468px;
  max-width: 100%;
  min-height: 60px;
  padding: var(--bba-space-2) var(--bba-space-3);
  gap: var(--bba-space-3);
  font-size: var(--bba-fs-sm);
}

:where(.bba-banner[data-bba-size="banner"] .bba-banner__title) {
  font-size: var(--bba-fs-sm);
}

:where(.bba-banner[data-bba-size="fullwidth-strip"]) {
  width: 100%;
  max-width: none;
  min-height: 72px;
  border-radius: 0;
}

/* ── Text alignment ─────────────────────────────────────────────────── */

:where(.bba-banner[data-bba-align="center"] .bba-banner__body) {
  text-align: center;
  align-items: center;
}

:where(.bba-banner[data-bba-align="end"] .bba-banner__body) {
  text-align: end;
  align-items: flex-end;
}

/* ── Media layout variants (BrandedBanner uses these in Phase 5) ────── */

:where(.bba-banner[data-bba-media-pos="left"]) {
  flex-direction: row;
}

:where(.bba-banner[data-bba-media-pos="right"]) {
  flex-direction: row-reverse;
}

:where(.bba-banner[data-bba-media-pos="background"]) {
  position: relative;
}

:where(.bba-banner[data-bba-media-pos="background"] .bba-banner__media) {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

:where(.bba-banner[data-bba-media-pos="background"] .bba-banner__body),
:where(.bba-banner[data-bba-media-pos="background"] .bba-banner__cta) {
  position: relative;
  z-index: 1;
}

/* Stack on small screens (mobile single-column). */
@media (max-width: 640px) {
  :where(.bba-banner) {
    flex-wrap: wrap;
    padding: var(--bba-space-4);
  }
  :where(.bba-banner__body) {
    flex: 1 1 100%;
  }
  :where(.bba-banner__cta) {
    flex: 1 1 100%;
  }
  :where(.bba-banner[data-bba-position="corner"]) {
    left: 12px !important;
    right: 12px !important;
    width: auto !important;
    max-width: calc(100vw - 24px);
  }
}

/* ── Additional named ad sizes ──────────────────────────────────────── */

:where(.bba-banner[data-bba-size="leaderboard-728"]) {
  width: 728px;
  max-width: 100%;
  aspect-ratio: 728 / 90;
  padding: var(--bba-space-2) var(--bba-space-4);
  gap: var(--bba-space-4);
}

:where(.bba-banner[data-bba-size="leaderboard-728"] .bba-banner__title) {
  font-size: var(--bba-fs-base);
}

:where(.bba-banner[data-bba-size="billboard"]) {
  width: 970px;
  max-width: 100%;
  aspect-ratio: 970 / 250;
}

:where(.bba-banner[data-bba-size="skyscraper"]) {
  width: 160px;
  max-width: 100%;
  aspect-ratio: 160 / 600;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  padding: var(--bba-space-4);
  gap: var(--bba-space-3);
}

:where(.bba-banner[data-bba-size="skyscraper"] .bba-banner__title) {
  font-size: var(--bba-fs-lg);
}

:where(.bba-banner[data-bba-size="medium-rectangle"]),
:where(.bba-banner[data-bba-size="large-rectangle"]) {
  max-width: 100%;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  padding: var(--bba-space-5);
  gap: var(--bba-space-3);
}

:where(.bba-banner[data-bba-size="medium-rectangle"]) {
  width: 300px;
  aspect-ratio: 300 / 250;
}

:where(.bba-banner[data-bba-size="large-rectangle"]) {
  width: 336px;
  aspect-ratio: 336 / 280;
}

:where(.bba-banner[data-bba-size="medium-rectangle"] .bba-banner__title),
:where(.bba-banner[data-bba-size="large-rectangle"] .bba-banner__title) {
  font-size: var(--bba-fs-lg);
}

:where(.bba-banner[data-bba-size="mobile-banner"]) {
  width: 320px;
  max-width: 100%;
  min-height: 50px;
  padding: var(--bba-space-2) var(--bba-space-3);
  gap: var(--bba-space-2);
}

:where(.bba-banner[data-bba-size="mobile-banner"] .bba-banner__title) {
  font-size: var(--bba-fs-sm);
}

/* Tall units stack their media above the body and let it take the slack. */
:where(.bba-banner[data-bba-size="halfpage"] .bba-banner__media),
:where(.bba-banner[data-bba-size="skyscraper"] .bba-banner__media),
:where(.bba-banner[data-bba-size="medium-rectangle"] .bba-banner__media),
:where(.bba-banner[data-bba-size="large-rectangle"] .bba-banner__media) {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--bba-radius-md);
}

/* ── Entrance / exit animation ──────────────────────────────────────────
   Only 'opacity' and 'transform' are animated — both are composited, so a
   banner appearing never reflows the page or costs a layout pass. Exits
   replay the entrance with 'animation-direction: reverse', which is why
   one keyframe set covers both directions.
*/

@keyframes bba-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes bba-fade-up {
  from { opacity: 0; transform: translate3d(0, 8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-fade-down {
  from { opacity: 0; transform: translate3d(0, -8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-slide-up {
  from { opacity: 0; transform: translate3d(0, 100%, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-slide-down {
  from { opacity: 0; transform: translate3d(0, -100%, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-slide-left {
  from { opacity: 0; transform: translate3d(100%, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-slide-right {
  from { opacity: 0; transform: translate3d(-100%, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes bba-zoom {
  from { opacity: 0; transform: scale(0.94); }
  to { opacity: 1; transform: scale(1); }
}

:where(.bba-root[data-bba-anim][data-bba-anim-phase]) {
  animation-duration: var(--bba-anim-duration, var(--bba-dur-base));
  animation-delay: var(--bba-anim-delay, 0ms);
  animation-timing-function: var(--bba-ease-out);
  animation-fill-mode: both;
  will-change: opacity, transform;
}

:where(.bba-root[data-bba-anim-phase="exit"]) {
  animation-direction: reverse;
  animation-timing-function: var(--bba-ease-in-out);
}

:where(.bba-root[data-bba-anim="fade"]) { animation-name: bba-fade; }
:where(.bba-root[data-bba-anim="fade-up"]) { animation-name: bba-fade-up; }
:where(.bba-root[data-bba-anim="fade-down"]) { animation-name: bba-fade-down; }
:where(.bba-root[data-bba-anim="slide-up"]) { animation-name: bba-slide-up; }
:where(.bba-root[data-bba-anim="slide-down"]) { animation-name: bba-slide-down; }
:where(.bba-root[data-bba-anim="slide-left"]) { animation-name: bba-slide-left; }
:where(.bba-root[data-bba-anim="slide-right"]) { animation-name: bba-slide-right; }
:where(.bba-root[data-bba-anim="zoom"]) { animation-name: bba-zoom; }

/* A banner on its way out must not swallow clicks meant for the page. */
:where(.bba-root[data-bba-anim-phase="exit"]) {
  pointer-events: none;
}

/* ── Disclosure badge (the "ⓘ ⋮" cluster) ───────────────────────────── */

:where(.bba-banner__badge) {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 3px;
  border-radius: var(--bba-radius-sm);
  background: color-mix(in srgb, var(--bba-bg) 72%, transparent);
  color: var(--bba-text-muted);
  line-height: 1;
  backdrop-filter: blur(2px);
}

:where(.bba-banner__badge[data-bba-badge-placement="top-right"]) { top: 4px; right: 4px; }
:where(.bba-banner__badge[data-bba-badge-placement="top-left"]) { top: 4px; left: 4px; }
:where(.bba-banner__badge[data-bba-badge-placement="bottom-right"]) { bottom: 4px; right: 4px; }
:where(.bba-banner__badge[data-bba-badge-placement="bottom-left"]) { bottom: 4px; left: 4px; }

:where(.bba-banner__badge-text) {
  font-size: 9px;
  font-weight: var(--bba-fw-semibold);
  letter-spacing: var(--bba-ls-wide);
  text-transform: uppercase;
  padding: 0 2px;
}

:where(.bba-banner__badge-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-decoration: none;
}

:where(.bba-banner__badge-btn:hover) {
  background: color-mix(in srgb, currentColor 16%, transparent);
  color: var(--bba-text);
}

:where(.bba-banner__badge-btn:focus-visible) {
  outline: 2px solid var(--bba-focus-ring);
  outline-offset: 1px;
}

/* On a dark creative the badge picks up the banner's own text colour. */
:where(.bba-banner-branded .bba-banner__badge),
:where(.bba-banner-ad--strong .bba-banner__badge),
:where(.bba-banner-panels .bba-banner__badge) {
  background: color-mix(in srgb, currentColor 14%, transparent);
  color: currentColor;
}

/* ── PanelBanner (composite strip) ──────────────────────────────────── */

:where(.bba-banner-panels) {
  padding: 0;
  gap: 0;
  overflow: hidden;
  align-items: stretch;
  background: var(--bba-brand-900);
  color: var(--bba-on-brand);
}

:where(.bba-panel) {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--bba-space-1);
  min-width: 0;
  padding: var(--bba-space-3) var(--bba-space-4);
  position: relative;
}

:where(.bba-panel[data-bba-panel-align="center"]) { align-items: center; text-align: center; }
:where(.bba-panel[data-bba-panel-align="end"]) { align-items: flex-end; text-align: end; }

:where(.bba-panel--divider::before) {
  content: "";
  position: absolute;
  inset-block: 12%;
  inset-inline-start: 0;
  width: 1px;
  background: color-mix(in srgb, currentColor 18%, transparent);
}

:where(.bba-panel[data-bba-panel="logo"]) {
  flex-direction: row;
  align-items: center;
  gap: var(--bba-space-2);
}

:where(.bba-panel[data-bba-panel="media"]) {
  padding: 0;
  overflow: hidden;
}

:where(.bba-panel[data-bba-panel="cta"]) {
  flex-direction: row;
  align-items: center;
}

:where(.bba-panel__media) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

:where(.bba-panel__logo) {
  display: block;
  width: auto;
  object-fit: contain;
}

:where(.bba-panel__logo-svg) {
  display: inline-flex;
  align-items: center;
}

:where(.bba-panel__logo-svg svg) {
  display: block;
  height: 100%;
  width: auto;
}

:where(.bba-panel__wordmark) {
  font-family: var(--bba-font-heading);
  font-size: var(--bba-fs-lg);
  font-weight: var(--bba-fw-bold);
  letter-spacing: var(--bba-ls-tight);
  color: currentColor;
}

:where(.bba-banner-panels .bba-banner__title),
:where(.bba-banner-panels .bba-banner__subtitle),
:where(.bba-banner-panels .bba-banner__eyebrow),
:where(.bba-banner-panels .bba-banner__fine-print) {
  color: currentColor;
}

:where(.bba-banner-panels .bba-banner__title) {
  font-size: var(--bba-fs-lg);
  line-height: var(--bba-lh-snug);
}

:where(.bba-panel__note) {
  font-size: var(--bba-fs-sm);
  font-weight: var(--bba-fw-medium);
  color: currentColor;
}

:where(.bba-panel__note-sub) {
  font-size: var(--bba-fs-xs);
  letter-spacing: var(--bba-ls-wide);
  text-transform: uppercase;
  opacity: 0.7;
}

/* ── CarouselBanner (one unit, several creatives) ───────────────────── */

:where(.bba-banner-carousel) {
  position: relative;
}

/* Grid stacking rather than absolute positioning: every frame shares one
   cell, so the unit is as tall as its tallest frame and nothing moves when
   the visible frame changes. */
:where(.bba-carousel) {
  display: grid;
  flex: 1 1 auto;
  align-self: stretch;
  min-width: 0;
}

:where(.bba-carousel__frame) {
  grid-area: 1 / 1;
  display: flex;
  align-items: center;
  gap: var(--bba-space-4);
  min-width: 0;
  opacity: 0;
  /* 'visibility' also takes the inactive frame's links out of the tab order. */
  visibility: hidden;
  transition:
    opacity var(--bba-dur-slow) var(--bba-ease-out),
    visibility var(--bba-dur-slow) var(--bba-ease-out);
}

:where(.bba-carousel__frame[data-bba-active="true"]) {
  opacity: 1;
  visibility: visible;
}

:where(.bba-banner[data-bba-size="halfpage"] .bba-carousel__frame),
:where(.bba-banner[data-bba-size="skyscraper"] .bba-carousel__frame),
:where(.bba-banner[data-bba-size="medium-rectangle"] .bba-carousel__frame),
:where(.bba-banner[data-bba-size="large-rectangle"] .bba-carousel__frame),
:where(.bba-banner[data-bba-size="social"] .bba-carousel__frame) {
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
}

:where(.bba-carousel__dots) {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  gap: 6px;
  z-index: 2;
}

:where(.bba-carousel__dot) {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: var(--bba-radius-pill);
  background: color-mix(in srgb, currentColor 32%, transparent);
  cursor: pointer;
  transition: background var(--bba-dur-fast) var(--bba-ease-out);
}

:where(.bba-carousel__dot[data-bba-active="true"]) {
  background: currentColor;
}

:where(.bba-carousel__dot:focus-visible) {
  outline: 2px solid var(--bba-focus-ring);
  outline-offset: 2px;
}

/* ── AdRail (stacked side column) ───────────────────────────────────── */

:where(.bba-ad-rail) {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  max-width: 100%;
}

:where(.bba-ad-rail[data-bba-sticky="true"]) {
  position: sticky;
  align-self: flex-start;
  z-index: var(--bba-z-inline);
}

/* -- Whole-banner link (stretched link) --------------------------------
   One anchor covering the creative, underneath everything interactive, so
   the unit is clickable without nesting links inside links.
*/

:where(.bba-banner__link) {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  text-indent: -9999px;
  overflow: hidden;
  white-space: nowrap;
}

:where(.bba-banner__link:focus-visible) {
  outline: 2px solid var(--bba-focus-ring);
  outline-offset: -3px;
}

/* Everything the reader can act on sits above the stretched link. */
:where(.bba-banner__cta),
:where(.bba-banner__close),
:where(.bba-banner__badge),
:where(.bba-banner__sponsor),
:where(.bba-carousel__dots),
:where(.bba-grid__tile[href]) {
  position: relative;
  z-index: 2;
}

/* -- Advertiser credit ------------------------------------------------- */

:where(.bba-banner__sponsor) {
  display: inline-flex;
  align-items: center;
  gap: var(--bba-space-2);
  font-size: var(--bba-fs-xs);
  color: var(--bba-text-muted);
  text-decoration: none;
  line-height: 1;
}

:where(.bba-banner-branded .bba-banner__sponsor),
:where(.bba-banner-ad--strong .bba-banner__sponsor),
:where(.bba-banner-panels .bba-banner__sponsor) {
  color: currentColor;
  opacity: 0.75;
}

:where(.bba-banner__sponsor-logo) {
  display: block;
  height: 14px;
  width: auto;
  object-fit: contain;
}

:where(.bba-banner__sponsor-prefix) {
  opacity: 0.7;
}

:where(.bba-banner__sponsor-name) {
  font-weight: var(--bba-fw-semibold);
}

/* -- GridBanner (catalogue creative) ----------------------------------- */

:where(.bba-banner-grid) {
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: var(--bba-space-3);
  padding: 0;
  overflow: hidden;
  background: var(--bba-surface-2);
}

:where(.bba-grid) {
  display: grid;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
}

:where(.bba-grid__tile) {
  position: relative;
  display: block;
  overflow: hidden;
  background: var(--bba-surface);
  min-width: 0;
}

:where(.bba-grid__img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

:where(.bba-grid__badge) {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 6px;
  border-radius: var(--bba-radius-sm);
  background: var(--bba-bg);
  color: var(--bba-brand-700);
  font-size: 10px;
  font-weight: var(--bba-fw-bold);
  letter-spacing: var(--bba-ls-wide);
  text-transform: uppercase;
  box-shadow: var(--bba-shadow-sm);
}

:where(.bba-grid__caption) {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  gap: var(--bba-space-2);
  padding: 4px 6px;
  background: color-mix(in srgb, var(--bba-bg) 86%, transparent);
  font-size: var(--bba-fs-xs);
}

:where(.bba-grid__label) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:where(.bba-grid__price) {
  font-weight: var(--bba-fw-semibold);
  flex: 0 0 auto;
}

/* The headline block and credit sit below the grid, inside the padding. */
:where(.bba-banner-grid .bba-banner__body) {
  flex: 0 0 auto;
  padding: 0 var(--bba-space-4);
}

:where(.bba-banner-grid .bba-banner__title) {
  font-size: var(--bba-fs-lg);
}

:where(.bba-banner-grid .bba-banner__sponsor) {
  padding: 0 var(--bba-space-4) var(--bba-space-4);
}

:where(.bba-banner-grid .bba-banner__cta) {
  margin: 0 var(--bba-space-4) var(--bba-space-4);
}

/* -- Full-bleed media creative ----------------------------------------- */

:where(.bba-banner-media--bleed) {
  padding: 0;
  gap: 0;
  overflow: hidden;
}

:where(.bba-banner-media--bleed .bba-banner__media) {
  width: 100%;
  max-width: none;
  height: 100%;
  flex: 1 1 auto;
  border-radius: 0;
}

:where(.bba-banner-media--bleed .bba-banner-media__img),
:where(.bba-banner-media--bleed .bba-banner-media__video) {
  border-radius: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ── Responsive hiding (panels and rails) ───────────────────────────── */

@media (max-width: 640px) {
  :where([data-bba-hide-below="sm"]),
  :where([data-bba-hide-below="md"]),
  :where([data-bba-hide-below="lg"]) {
    display: none;
  }
}

@media (min-width: 641px) and (max-width: 900px) {
  :where([data-bba-hide-below="md"]),
  :where([data-bba-hide-below="lg"]) {
    display: none;
  }
}

@media (min-width: 901px) and (max-width: 1200px) {
  :where([data-bba-hide-below="lg"]) {
    display: none;
  }
}

/* — Reduced motion: zero out transitions/animations inside the scope — */
@media (prefers-reduced-motion: reduce) {
  .bba-root *,
  .bba-root *::before,
  .bba-root *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
  /* Entrance/exit animations are skipped in JS as well, but a stylesheet
     loaded by a host that renders the attributes itself must not animate. */
  .bba-root[data-bba-anim] {
    animation: none !important;
  }
}
`.trim();
