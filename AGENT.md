# Integrating `beautiful-banner-ads` — a brief for an AI agent

Two things live in this file:

1. **[The prompt](#the-prompt)** — copy it, fill in the four blanks, paste it into Claude Code, Cursor, Copilot or any coding agent.
2. **[The reference](#reference-for-the-agent)** — the API facts the agent needs. The prompt tells it to read this, and it ships inside the package, so an agent can open `node_modules/beautiful-banner-ads/AGENT.md` without network access.

---

## The prompt

> Copy everything in the box. Replace the four `[BRACKETED]` parts. Delete any task you don't want.

```text
Integrate the npm package `beautiful-banner-ads` into this app.

CONTEXT
- Framework: [e.g. Next.js 15 App Router / Vite + React / Remix]
- What I'm promoting: [e.g. my own course, my SaaS, a newsletter]
- Where the ads should go: [e.g. a sticky bottom bar site-wide, plus a 300x250 in the blog sidebar]
- Styling: [e.g. Tailwind v4 / plain CSS / CSS Modules]

BEFORE YOU WRITE CODE
1. Read `node_modules/beautiful-banner-ads/AGENT.md` (the "Reference" section) and
   `node_modules/beautiful-banner-ads/README.md`. Do not guess the API.
2. Tell me which components you plan to use and where you will put the ad config,
   in no more than five lines. Then implement.

REQUIREMENTS — these are the things people get wrong, so treat them as the spec
1. No layout shift. Put `<BannerStyles />` in the document head (App Router: the root
   layout; Pages Router: `_document`; plain React: import `beautiful-banner-ads/styles.css`
   once in the entry file). Give every `media`/`image` an explicit `width` and `height`.
   Always set a `size` preset on each banner so its box is reserved before paint.
2. Keep the ad content as serializable `BannerConfig` objects in ONE file
   (e.g. `lib/ads.ts` or `config/ads.ts`), not scattered through components. No functions
   in those objects — attach handlers in JSX.
3. Give every ad a stable, human-readable `id`. Dismissal, capping and analytics all key
   off it, and a changed id resets a visitor's state.
4. Accessibility and honesty: every image needs `alt` (or `alt=""` if decorative).
   Add `badge` so the unit is visibly marked as a promotion.
5. Respect the reader: make dismissible ads actually stay dismissed. Pass
   `storage={createExpiringStorage({ days: 7 })}` so a "not now" is honoured for a week.
   Do not make an ad that cannot be closed.
6. Analytics are callbacks only. Wire `onView` / `onClick` / `onClose` into
   [MY ANALYTICS, e.g. PostHog / GA4 / "nothing for now — just leave TODO comments"].
   The package sends nothing anywhere by itself; do not add any tracking script.
7. Do not fork, patch or re-style the package internals. Use props, `classNames`, or
   `unstyled` if my design system should own the look.

TASKS
1. Install the package.
2. Create the ad config file with [NUMBER] real ads using my actual copy and links —
   ask me for them if you don't have them; don't invent offers or prices.
3. Place the ads where I asked, using the right component for each shape
   (see the "Pick the component" table in AGENT.md).
4. Verify: run the build and typecheck. Then confirm the server HTML contains the
   reserved boxes, e.g. `curl -s localhost:3000 | grep -o 'data-bba-id="[^"]*"'` should
   list my ad ids, and each ad element should carry inline width/aspect-ratio.
5. Report what you changed, and anything you could not do.

DO NOT
- Do not add a third-party ad network, tracking pixel or consent banner.
- Do not put ads in the middle of a form, a checkout flow, or a login page.
- Do not commit or push unless I ask.
```

### Shorter version

```text
Add `beautiful-banner-ads` to this app. Read node_modules/beautiful-banner-ads/AGENT.md
first and follow its rules. I want [WHAT] promoted [WHERE]. Keep the ad configs in one
file with stable ids, render <BannerStyles /> in the head, set a `size` on every banner
and width/height on every image so nothing shifts, make them dismissible with
createExpiringStorage({ days: 7 }), and leave TODO comments where analytics should go.
Run the build when you're done.
```

---

## Reference for the agent

Everything below is the information an agent needs to integrate this package correctly.

### What this package is

React components for **first-party promotional banners** — a site owner promoting their
own products on their own site. There is no ad server, no third-party demand, no network
request, and no tracking. It renders what you pass it.

Peer deps: `react >= 18`, `react-dom >= 18`. The built entry carries `"use client"`, so it
can be imported directly from a React Server Component.

### Install

```bash
npm install beautiful-banner-ads
```

### Step 1 — styles in the head (this is the anti-layout-shift step)

**Next.js App Router** — `app/layout.tsx`:

```tsx
import { BannerStyles } from "beautiful-banner-ads";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <BannerStyles />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Next.js Pages Router** — `pages/_document.tsx`:

```tsx
import { Head, Html, Main, NextScript } from "next/document";
import { BannerStyles } from "beautiful-banner-ads";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <BannerStyles />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
```

**Vite / CRA / Remix / anything else** — import the stylesheet once in the entry:

```ts
import "beautiful-banner-ads/styles.css";
```

If you do neither, the package injects the stylesheet itself during render. That is fine
for a client-rendered app; for a server-rendered one it means the first paint is unstyled.
Do one of the two above.

### Step 2 — the ad config file

Keep creatives in one place, as plain data (`lib/ads.ts`):

```ts
import type { BannerConfig } from "beautiful-banner-ads";

export const COURSE_PROMO: BannerConfig = {
  id: "course-nextjs",          // stable: dismissal + capping key off it
  eyebrow: "New cohort",
  title: "Next.js, properly.",
  subtitle: "Eight weeks, one real product, shipped.",
  cta: { label: "Join the cohort", href: "/courses/nextjs" },
  size: "medium-rectangle",     // reserves 300x250 before paint
  badge: true,                  // marks it as a promotion
};

export const SIDEBAR_ADS: BannerConfig[] = [COURSE_PROMO /* , … */];
```

`BannerConfig` must stay JSON-serializable: no functions. Handlers go in JSX
(`onClick`, `onView`, `onClose`, `cta.onClick`).

### Step 3 — pick the component

| The shape you want | Component | Notes |
| --- | --- | --- |
| A promo strip, full width or 80% | `BannerAd` | `bg="brand"` for the gradient treatment |
| A campaign with a product cutout | `BrandedBanner` | `brandColors` + `image`, `layout="image-left \| image-right \| image-bg"` |
| Video, GIF, or SVG as the hero | `MediaBanner` | `fullBleed` + `href` for an image-only creative |
| A strip divided into zones (logo │ message │ shot │ credit) | `PanelBanner` | `panels[]`, each with `width`/`bg`/`hideBelow` |
| One unit that cycles several messages | `CarouselBanner` | `frames[]`; the box never changes size |
| A grid of product shots | `GridBanner` | `items[]` with `badge`/`label`/`price` |
| Your own markup in our shell | `CustomBanner` + slots | `.Media .Body .Eyebrow .Title .Subtitle .FinePrint .CTA .Close .Badge .Sponsor` |
| Placement, pick-per-load, rotation | `AdSlot` | wraps any of the above |
| A sidebar column of units | `AdRail` | `side`, `width`, `gap`, `sticky`, `hideBelow` |

### Step 4 — placement

```tsx
// Sticky bottom bar, site-wide (put it in the layout, after {children})
<BannerAd
  config={LAUNCH_PROMO}
  position="bottom"
  sticky
  width="full"
  size="fullwidth-strip"
  dismissible
  storage={createExpiringStorage({ days: 7 })}
/>

// Sidebar rail with two units
<AdRail side="right" width={300} gap={24} sticky top={88} hideBelow="lg">
  <BannerAd config={SIDEBAR_ADS[0]} dismissible />
  <BannerAd config={SIDEBAR_ADS[1]} dismissible />
</AdRail>

// One slot, a pool of creatives, a different one per page load
<AdSlot id="sidebar" ads={SIDEBAR_ADS} pick="weighted" size="medium-rectangle" />
```

### Sizes (always set one)

`mobile-banner` 320×50 · `banner` 468×60 · `leaderboard-728` 728×90 ·
`leaderboard` 930×180 · `billboard` 970×250 · `medium-rectangle` 300×250 ·
`large-rectangle` 336×280 · `halfpage` 300×600 · `skyscraper` 160×600 ·
`social` 1200×628 · `fullwidth-strip` 100%×72 · `sm` / `md` / `lg` content-height.

Fixed presets render as an aspect ratio with `max-width: 100%`, so they shrink on
narrow screens instead of overflowing.

### Choosing which ad shows

`pick` chooses **per page load**; `rotate` cycles **while the reader is on the page**.
They compose, and most sites want only `pick`.

```tsx
<AdSlot id="rail" ads={POOL} pick="weighted" />                    // by ad.weight
<AdSlot id="rail" ads={POOL} pick="sequential" storage={store} />  // even shares
<AdSlot id="rail" ads={POOL} rotate={{ interval: 8000, pauseOnHover: true }} />
```

The server always renders the first ad and the real pick happens on the client, so
server HTML stays cacheable. Give each slot a distinct `id` — it keys the sequential
cursor.

### Dismissal and capping

```tsx
import { createExpiringStorage, createForeverStorage, createSessionStorage } from "beautiful-banner-ads";

<BannerAd
  config={PROMO}
  dismissible
  storage={createExpiringStorage({ days: 7 })}   // "not now" lasts a week
  frequency={{
    maxImpressions: 5,
    maxClicks: 1,
    cooldownHours: 12,
    showAfterVisits: 3,
    hideAfterDismissHours: 24,
  }}
/>
```

The package never touches storage unless you hand it an adapter. Counters live at
`bba-freq:<id>`, dismissals at `bba-dismissed:<id>`. Nothing is transmitted.

### Analytics

Callbacks only. Example with PostHog; swap in whatever the app uses:

```tsx
<BannerAd
  config={PROMO}
  onView={(ad) => posthog.capture("ad_viewed", { id: ad.id, type: ad.type })}
  onClick={(ad) => posthog.capture("ad_clicked", { id: ad.id })}
  onClose={(ad) => posthog.capture("ad_dismissed", { id: ad.id })}
/>
```

`onView` fires once per mount at 50% visibility, via `IntersectionObserver`.

### Styling

- **Default**: scoped CSS ships with the package. Every rule is wrapped in `:where()`
  (specificity 0) and the tag is prepended to `<head>`, so your classes always win.
- **Tweak**: pass `className` / `style`, or override the `--bba-*` custom properties.
- **Tailwind users**: `beautiful-banner-ads/tailwind-preset` mirrors the tokens.
- **Full control**: `unstyled` + `classNames={{ root, body, title, cta, close, … }}`
  renders structure and behaviour with none of the package CSS.

### Theming

`theme="light" | "dark" | "system"` per banner, or wrap a subtree in
`<ThemeProvider mode="dark">`. `system` follows `prefers-color-scheme` live.

### Rules an agent should not break

1. **Never set `reserve={false}`** unless the host sizes the banner itself — it is what
   keeps the page from jumping.
2. **Never put an entrance animation on an inline banner by default.** Overlays animate
   (corner, sticky); inline content should not move. `animation` is opt-in for those.
3. **Never remove the close button** from an ad you made dismissible, and never
   re-show a dismissed ad in the same session.
4. **Never invent offers, prices, discounts or testimonials.** Ask the human for copy.
5. **Never add a tracking script.** If the app needs analytics, use the callbacks.
6. **Do not place ads** inside forms, checkout, login, or between a label and its input.
7. **One `<BannerStyles />` per document** — it is idempotent, but more than one is noise.

### Verifying the integration

```bash
npm run build          # must pass
npx tsc --noEmit       # must pass

# server HTML should carry the ad ids and their reserved boxes
curl -s http://localhost:3000 | grep -o 'data-bba-id="[^"]*"'
curl -s http://localhost:3000 | grep -c 'id="bba-injected-styles"'   # expect 1
```

In the browser: DevTools → Performance → reload with network throttling, and check that
Cumulative Layout Shift stays near zero. The repo's `examples/nextjs/cls` page has a live
CLS meter if you want a reference implementation.

### Full API surface

```ts
// Components
BannerAd, BrandedBanner, MediaBanner, PanelBanner, CarouselBanner,
GridBanner, CustomBanner, AdSlot (alias BannerRotator), AdRail

// Primitives / slots
CustomBanner.Media | .Body | .Eyebrow | .Title | .Subtitle | .FinePrint
             | .CTA | .Close | .Badge | .Sponsor
AdBadge, BannerSponsor

// Theme
BannerStyles, ThemeProvider, useTheme, useResolvedTheme, useSystemTheme, injectStyles

// Hooks
useDismiss, useInView, useFrequencyCap, usePickedIndex,
useInjectStyles, usePrefersReducedMotion, useIsomorphicLayoutEffect

// Utils
cn, composeRefs, mergeConfigAndProps, isAllowedByCap,
pickIndex, pickRandom, pickWeighted, pickSequential,
createExpiringStorage, createSessionStorage, createForeverStorage

// Types
AdMeta, BannerConfig, BannerClassNames, CTA, MediaSpec, ImageInput, GridItem,
PanelSpec, SponsorSpec, AdBadgeSpec, FrequencyCap, FrequencyRecord, PickStrategy,
AnimationInput, AnimationName, AnimationSpec, BrandColors, Position, SizePreset,
StorageAdapter, ThemeMode, ResolvedTheme, OnView, OnClick, OnClose
```

More worked examples, including other frameworks, live in
[`docs/integration-examples.md`](./docs/integration-examples.md).
