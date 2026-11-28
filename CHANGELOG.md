# Changelog

All notable changes to `beautiful-banner-ads` are documented here. Format adapted from [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

## [0.5.0] — 2026-11-28

### Fixed — layout shift on first load

The package used to inject its stylesheet from a mount effect, which runs
*after* the browser has painted. On a server-rendered page the first frame
therefore showed unstyled markup at the wrong size, and the page visibly
settled a moment later. Four changes close that:

- **Styles are injected during render**, not in an effect, so the `<style>`
  tag is in `<head>` before the first paint of the banner.
- **`<BannerStyles />`** renders the stylesheet inline for SSR (Next.js App
  Router: drop it in the root layout's `<head>`). The runtime injector then
  short-circuits and never adds a second copy. Takes a `nonce` for strict CSP.
- **Size presets reserve their box as inline styles**, which travel in the
  server HTML and apply with no stylesheet at all. Fixed-pixel presets are
  expressed as `aspect-ratio` + `max-width: 100%` so they scale down on
  narrow screens instead of overflowing. Opt out per banner with
  `reserve={false}`.
- **Persisted dismissals are read synchronously** (`useSyncExternalStore`
  rather than an effect), so an ad the visitor already closed never paints
  and then vanishes. Cross-tab `storage` events are honoured too.

Also: `MediaSpec` gained `width`/`height`/`aspectRatio`/`fit`/`position`/
`loading`, and `BrandedBanner` images pin their ratio inline — so media
reserves its shape before the bytes arrive.

### Added

- **`unstyled` + `classNames`** — structure, accessibility, dismissal,
  impressions and capping with none of the package's CSS (it is not even
  injected). `classNames` targets every slot: `root`, `media`, `body`,
  `eyebrow`, `title`, `subtitle`, `finePrint`, `cta`, `close`, `badge`,
  `panel`, `frame`, `dots`. Both cascade from `<AdSlot>`.
- **Entrance / exit animations** — `animation` accepts `true`, a name
  (`fade`, `fade-up`, `fade-down`, `slide-up`, `slide-down`, `slide-left`,
  `slide-right`, `zoom`), or `{ enter, exit, duration, delay }`. Only
  `opacity` and `transform` animate, so nothing reflows. Dismissal plays the
  entrance in reverse before unmounting. Overlays (corner ads, sticky bars)
  animate by default; inline banners stay still unless asked, because they
  were already part of the page. All of it is skipped under
  `prefers-reduced-motion`.
- **Frequency capping** — `frequency={{ maxImpressions, maxClicks,
  cooldownHours, showAfterVisits, hideAfterDismissHours, perSession }}`.
  Counters live in the `StorageAdapter` you supply and never leave the
  device; without an adapter capping is inert. The verdict is taken once per
  mount, so an ad never disappears from under the reader. `useFrequencyCap`
  and the pure `isAllowedByCap` are exported.
- **`<PanelBanner>`** — a strip built from side-by-side panels (`logo`,
  `text`, `media`, `cta`, `note`), each with its own width, background,
  divider and `hideBelow` breakpoint. This is the shape served display
  creatives actually have.
- **`<CarouselBanner>`** — one ad unit that cycles several creatives.
  Frames are stacked in a CSS grid cell, so the box never changes size
  between messages. Dots, pause-on-hover, `onFrameChange`, custom frame
  renderer; auto-advance stops under reduced motion and the dots still work.
- **`<AdRail>`** — a column that stacks ad units, with width, gap, optional
  sticky behaviour and a `hideBelow` breakpoint. Reserves its width inline.
- **`<AdBadge>` / `badge` prop** — the AdChoices-style corner cluster, but
  first-party: the info control points at your own page, the options control
  opens your own menu, both are real labelled controls.
- **Pick-per-page-load** on `<AdSlot>` — `pick="random" | "weighted" |
  "sequential" | "first"`. This is the behaviour a visitor notices when they
  reload a site and the ads are different, and it is distinct from
  `rotate`, which cycles while they are reading; the two compose. Ads take
  a `weight`; `"sequential"` walks the list one step per load using the
  `storage` adapter, giving even impression shares with no server. The pick
  is made on the client, so server HTML stays cacheable, and a re-render
  never re-picks.
- **`<GridBanner>`** — the catalogue creative: a grid of product shots with
  corner flags, optional caption and price per tile, a headline underneath,
  and per-tile or whole-unit links.
- **`href` on any banner** — makes the whole unit one click target, as a
  stretched link behind the content, so the CTA, close button and badge
  keep working and screen readers get one labelled link. With
  `fullBleed` on `<MediaBanner>` it gives you an image-only creative.
- **`sponsor`** — the advertiser credit line (`{ name, logo, href, prefix }`),
  also available as the `CustomBanner.Sponsor` slot.
- **Six more size presets**: `leaderboard-728` (728×90), `billboard`
  (970×250), `skyscraper` (160×600), `medium-rectangle` (300×250),
  `large-rectangle` (336×280), `mobile-banner` (320×50).
- **`"use client"`** on the built entry, so the package can be rendered
  directly from a Next.js App Router Server Component without a wrapper.
- **`AGENT.md`** — a copy-paste prompt for handing the integration to an AI
  coding agent, plus the API brief it should read. Shipped inside the
  package, so an agent can open it from `node_modules` offline.
- **`docs/integration-examples.md`** — worked recipes for Next.js (both
  routers), Vite, Remix, Astro and Gatsby; sticky bars, rails, in-article
  units, corner toasts, grids and image-only creatives; ads from JSON, a
  CMS or a database; GA4 / PostHog / Plausible / batched first-party
  analytics; consent gating; Tailwind and unstyled; testing, with a CLS
  check for CI.
- **`examples/nextjs/`** — a Next.js App Router harness: the ad layout from
  the reference screenshots, an ad-network page where every slot re-picks
  on reload, a live CLS meter, the full gallery, a capping inspector, and
  an unstyled-with-Tailwind page.

### Fixed

- **Dismissing an ad inside a rotating `<AdSlot>`** now moves to the next
  live ad instead of leaving the slot empty, and the dismissed ad is skipped
  for the rest of the session. Rotation stops when one ad is left, and
  `onExhausted` fires when all of them are gone. (Carried over from the
  Phase 7 checklist.)
- Ads in a slot without an `id` get a stable identity, so their dismissals
  and storage keys survive a swap.
- `window.localStorage` being unusable (Node 24's experimental global
  shadows jsdom's) no longer fails the test suite; the setup provides an
  in-memory Storage.

### Changed

- `ThemeProviderProps` is exported.
- The exit animation keeps a dismissed banner mounted for its duration
  (default 220 ms). Tests that assert immediate removal should either await
  it or pass `animation={false}`.

---

## [0.4.0] — 2026-06-05

### Added

- `SlotContext`: `storage` and `storageKey` now cascade through
  `<AdSlot>`'s children-as-function renderer, so a custom banner inside a
  slot inherits the slot's adapter without re-threading the props.

---

## [0.3.1] — 2026-06-05

### Fixed

- Tests type ad configs as `Partial<BannerConfig>` rather than
  `Record<string, unknown>`, restoring type safety in the fixtures.

---

## [0.3.0] — 2026-06-05

### Added

- `<AdSlot>` cascades `layout`, `size`, `theme` and `width` into every child
  ad's config (per-ad config still wins).
- `onCycleComplete` fires once per full pass through `ads`, with the cycle
  count, the outgoing and incoming ads, and the position at that moment.
- `corner` accepts an array: the slot moves to the next corner after each
  full cycle, driven by the slot's own timer.

### Fixed

- `BrandedBanner` resolves its image from `config.image`, falling back to
  `config.media.src`.

---

## [0.2.0] — 2026-06-05

### Added

- Storage helpers: `createExpiringStorage({ days })`,
  `createSessionStorage()`, `createForeverStorage()` — all SSR-safe, all
  returning `undefined` on the server, with optional key namespacing.
- `<AdSlot>` cascades `storage`, `storageKey` and `dismissible` to its ads.

---

## [0.1.1] — 2026-06-05

### Added

- GitHub Actions trusted-publisher workflow for npm releases.

---

## [0.1.0] — 2026-06-05

The initial public release. Everything in `project-description.md` §14's Definition of Done for v1 is implemented:

### Added

- **5 React components**: `BannerAd`, `BrandedBanner`, `MediaBanner`, `CustomBanner` (headless + slots), `AdSlot` (with `BannerRotator` alias and opt-in rotation).
- **Themed**: light / dark / system modes via CSS custom properties; `ThemeProvider`, `useTheme`, `useSystemTheme`, `useResolvedTheme` hooks.
- **Tailwind dual-mode**: scoped stylesheet auto-injects in no-Tailwind apps; a `beautiful-banner-ads/tailwind-preset` export mirrors every token as `theme.extend` entries via `var(--bba-*)` references.
- **Full layout / sizing control**: `position` (`top` / `bottom` / `inline` / `corner` / `custom`), `sticky`, `corner`, `offset`, `width`, plus named ad-size presets (`leaderboard` 930×180, `social` 1200×628, `halfpage` 300×600, `banner` 468×60, `fullwidth-strip`, and `sm`/`md`/`lg`).
- **Props + JSON `config`**: every component accepts a serializable `BannerConfig` object; explicit props always override.
- **Callback-only analytics**: `onView` (50% IntersectionObserver, fires once), `onClick`, `onClose`. Receive `adMeta: { id, type, config }`.
- **Optional dismiss persistence** via a developer-supplied `StorageAdapter`. The package never touches storage on its own.
- **Accessibility**: `role="complementary"` + labelled close button + visible focus rings; respects `prefers-reduced-motion` (no autoplay video, no rotation auto-advance) and `prefers-color-scheme`.
- **SSR-safe**: no `window` / `document` at module top level; matchMedia / IntersectionObserver only touched in effects.
- **Tree-shakeable**: ESM-first, `sideEffects: ["./dist/styles.css", "**/*.css"]`, no top-level imports drag in unused components.
- **Build output**: ESM + CJS + `.d.ts` / `.d.cts` for both `import` and `require`, sourcemaps, `dist/styles.css`. Total tarball ≈ 86 KB packed.
- **MIT licensed** © MUKE JOHNBAPTIST.

### Tests

114 passing across 17 files (Vitest + Testing Library + jsdom): config-merge precedence, dismiss + storage adapter, inView fires once, CTA element switching, theme resolution, banner integration for all 5 components, layout/positioning, size presets, rotation cycling, pause-on-hover.

### Intentionally NOT in v1

No ad server, no hosted dashboard, no third-party demand, no built-in tracking, no A/B engine, no weighted rotation, no non-React framework adapters. See `project-description.md` §6.
