# beautiful-banner-ads

> Beautiful, on-brand banner ads for React — drop in, looks polished, fully yours.

[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![types: TypeScript](https://img.shields.io/badge/types-TypeScript-blue.svg)](#typescript)

`beautiful-banner-ads` is a React component library for **first-party self-promotion** banners — for cross-promoting your own SaaS, courses, events, and content on your own site. You install it, pass in your content, and you get a polished ad. No CSS to write, no ad network, no tracking, no third-party demand.

- **Beautiful by default.** Zero styling props required.
- **Works with AND without Tailwind.** Self-contained scoped CSS, optional Tailwind preset.
- **TypeScript-first** • SSR-safe • Accessible (keyboard, ARIA, `prefers-reduced-motion`) • Tree-shakeable.
- **Callback-only analytics** (`onView` / `onClick` / `onClose`). Nothing phones home.
- **No layout shift.** Every unit reserves its exact box in the server HTML, before a line of CSS applies.
- **9 components**: `BannerAd`, `BrandedBanner`, `MediaBanner`, `PanelBanner`, `CarouselBanner`, `GridBanner`, `CustomBanner`, `AdSlot` (pick-per-load + opt-in rotation), `AdRail`.
- **Bring your own CSS** with `unstyled` + `classNames`, or local **frequency capping** that never leaves the device.

---

## Install

```bash
npm install beautiful-banner-ads
# or: pnpm add beautiful-banner-ads / yarn add beautiful-banner-ads
```

Peer deps: `react >=18` and `react-dom >=18` (React 19 supported).

---

## 2-minute quickstart

The simplest case — zero styling props, zero config:

```tsx
import { BannerAd } from "beautiful-banner-ads";

export function MyPage() {
  return (
    <BannerAd
      id="course-promo"
      title="Save 20% on my new course"
      subtitle="Learn React + TypeScript in 30 days"
      cta={{ label: "Get it", href: "/courses/react-30" }}
    />
  );
}
```

That's it. You get a polished promo strip in your theme (light/dark/system), with a labeled close-ready container, focus rings, and the lime-on-teal CTA you see in the design guide.

The package auto-injects its stylesheet when the first banner mounts, so **you don't need to import anything else for it to look good**. (See [SSR](#ssr) below if you want to ship the styles in your initial HTML.)

---

## Components at a glance

| Component | What it's for | Key props |
| --- | --- | --- |
| **`BannerAd`** | Full-width / N%-width strip ad. The "Dribbble-style" promo bar. | `title`, `subtitle`, `text`, `eyebrow`, `cta`, `bg`, `position`, `sticky`, `size`, `dismissible` |
| **`BrandedBanner`** | Premium branded campaign with a transparent product image. | `title`, `subtitle`, `eyebrow`, `cta`, `image`, `brandColors`, `layout`, `size` |
| **`MediaBanner`** | Hero `<video>`, `<img>` (GIF), or inline/external SVG. | `title`, `cta`, `media: { type, src, poster, autoplay, loop, muted, alt, svg }` |
| **`CustomBanner`** | Headless/composable shell. Slot components for full creative control. | `<CustomBanner.Media>`, `.Body`, `.Eyebrow`, `.Title`, `.Subtitle`, `.FinePrint`, `.CTA`, `.Close` |
| **`PanelBanner`** | A strip split into side-by-side zones — logo, message, product shot, credit. | `panels: [{ type: "logo" \| "text" \| "media" \| "cta" \| "note", … }]`, `dividers`, `brandColors` |
| **`CarouselBanner`** | One unit that cycles several creatives, in one fixed box. | `frames`, `interval`, `pauseOnHover`, `dots`, `onFrameChange` |
| **`AdSlot`** *(alias `BannerRotator`)* | Placement wrapper. Single ad or rotating array. | `ads`, `rotate`, `position`, `sticky`, `corner`, `width` |
| **`GridBanner`** | A catalogue creative — a grid of product shots with flags. | `items: [{ src, alt, badge, label, price, href }]`, `columns`, `gap`, `ratio` |
| **`AdRail`** | A column that stacks ad units down a sidebar. | `side`, `width`, `gap`, `sticky`, `top`, `hideBelow` |

Every component also accepts:

- `id?: string` — used in callbacks + dismiss-storage key.
- `theme?: "light" | "dark" | "system"`.
- `position?: "top" | "bottom" | "inline" | "corner" | "custom"` (+ `sticky`, `corner`, `offset`).
- `width?: "full" | "80%" | "600px" | ...`.
- `size?: "sm" | "md" | "lg" | "leaderboard" | "leaderboard-728" | "billboard" | "social" | "halfpage" | "skyscraper" | "medium-rectangle" | "large-rectangle" | "banner" | "mobile-banner" | "fullwidth-strip"`.
- `dismissible?: boolean` (+ `storage`, `storageKey`).
- `animation?: boolean | AnimationName | { enter, exit, duration, delay }`.
- `badge?: boolean | { text, infoHref, onInfo, onOptions, placement }` — the corner disclosure cluster.
- `href?: string` (+ `target`, `hrefLabel`) — makes the whole unit one click target.
- `sponsor?: { name, logo, href, prefix }` — the advertiser credit line.
- `frequency?: { maxImpressions, maxClicks, cooldownHours, showAfterVisits, hideAfterDismissHours, perSession }`.
- `unstyled?: boolean` + `classNames?: BannerClassNames` — your design system, our behaviour.
- `reserve?: boolean` — inline box reservation, on by default.
- `onView` / `onClick` / `onClose` callbacks.
- `config?: BannerConfig` — a serializable object equivalent to props (props always win).
- `className?` / `style?` — escape hatches.

### Named ad sizes

| Preset | Size | Preset | Size |
| --- | --- | --- | --- |
| `mobile-banner` | 320×50 | `medium-rectangle` | 300×250 |
| `banner` | 468×60 | `large-rectangle` | 336×280 |
| `leaderboard-728` | 728×90 | `halfpage` | 300×600 |
| `leaderboard` | 930×180 | `skyscraper` | 160×600 |
| `billboard` | 970×250 | `social` | 1200×628 |
| `fullwidth-strip` | 100% × 72 | `sm` / `md` / `lg` | content height |

Fixed-pixel presets are rendered as an aspect ratio with `max-width: 100%`, so they scale down on narrow screens rather than overflowing.

---

## Recipes

### Sticky bottom promo bar

```tsx
<BannerAd
  id="newsletter"
  title="Get one practical tip every Monday."
  cta={{ label: "Subscribe", href: "/newsletter" }}
  position="bottom"
  sticky
  bg="brand"
  dismissible
  storage={typeof window !== "undefined" ? localStorage : undefined}
/>
```

### Floating corner ad (toast-style)

```tsx
<BannerAd
  id="event-promo"
  title="React London is next week"
  cta={{ label: "RSVP", href: "/event" }}
  position="corner"
  corner="bottom-right"
  offset={24}
  dismissible
/>
```

### Branded campaign (Image 2 style — one campaign, many sizes)

```tsx
<BrandedBanner
  id="ink-2x1"
  title="Save 50% on ink"
  subtitle="Print smarter."
  finePrint="Free delivery incl.*"
  cta={{ label: "Shop", href: "/ink" }}
  image="/ink-bottle.png"
  brandColors={{ bg: "#0F3D38", accent: "#B6F23D", text: "#F3FBF7" }}
  size="leaderboard"   // 930 × 180
  layout="image-right"
/>
```

The same `config` swapped to `size="halfpage"` (300×600) or `size="banner"` (468×60) renders the same campaign at the new dimensions.

### Video hero banner

```tsx
<MediaBanner
  id="course-preview"
  title="See the course in 15 seconds"
  cta={{ label: "Watch", href: "/preview" }}
  media={{
    type: "video",
    src: "/preview.mp4",
    poster: "/preview-poster.jpg",
    autoplay: true,
    loop: true,
    muted: true,
  }}
/>
```

Under `prefers-reduced-motion: reduce`, the package automatically shows the poster instead of autoplaying.

### Rotating sidebar from JSON config

```tsx
import adsFromCms from "./ads.json";   // an array of BannerConfig objects

<AdSlot
  ads={adsFromCms}
  rotate={{ interval: 8000, pauseOnHover: true }}
  position="inline"
/>
```

Or pick a different banner per config:

```tsx
<AdSlot ads={adsFromCms} rotate={{ interval: 8000 }}>
  {(config) =>
    config.media ? <MediaBanner config={config} /> : <BannerAd config={config} />
  }
</AdSlot>
```

### Headless / custom creative

```tsx
<CustomBanner id="experiment" dismissible>
  <CustomBanner.Media>
    <YourCustomVisual />
  </CustomBanner.Media>
  <CustomBanner.Body>
    <CustomBanner.Eyebrow>NEW</CustomBanner.Eyebrow>
    <CustomBanner.Title>Whatever you want</CustomBanner.Title>
  </CustomBanner.Body>
  <CustomBanner.CTA label="Go" href="/x" />
  <CustomBanner.Close />
</CustomBanner>
```

---

## Unstyled mode (bring your own CSS)

`unstyled` keeps the structure, the ARIA roles, the dismiss logic, impression tracking and capping — and ships none of the package's CSS. The stylesheet is not even injected on a page whose banners are all unstyled.

```tsx
<BannerAd
  id="workshop"
  unstyled
  dismissible
  title="Design systems that survive a deadline"
  cta={{ label: "Reserve a seat", href: "/workshop" }}
  classNames={{
    root: "relative flex items-center gap-6 rounded-2xl bg-slate-900 px-7 py-6 text-white",
    body: "flex min-w-0 flex-1 flex-col gap-1",
    title: "m-0 text-2xl font-bold tracking-tight",
    cta: "rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-900",
    close: "absolute right-3 top-3 h-7 w-7 rounded-full bg-white/10",
  }}
/>
```

`classNames` targets `root`, `media`, `body`, `eyebrow`, `title`, `subtitle`, `finePrint`, `cta`, `close`, `badge`, `panel`, `frame` and `dots`. Both props cascade from `<AdSlot unstyled classNames={…}>` to every ad in the slot. `data-bba-*` attributes stay on the markup either way, so you can target `[data-bba-size="halfpage"]` from your own stylesheet.

---

## Animation

```tsx
<BannerAd position="corner" corner="bottom-right" />          {/* slides up, by default */}
<BannerAd animation="zoom" />                                  {/* pick one */}
<BannerAd animation={{ enter: "fade-up", duration: 400, delay: 150 }} />
<BannerAd animation={false} />                                 {/* never */}
```

Names: `fade`, `fade-up`, `fade-down`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `zoom`.

- **Overlays animate by default** — corner ads and sticky top/bottom bars genuinely arrive, so they slide in from their own edge. **Inline banners stay still** unless you ask, because they were already part of the page.
- Dismissal plays the entrance **in reverse**, then unmounts. `onClose` still fires at the moment of the click.
- Only `opacity` and `transform` animate, so nothing reflows.
- Everything is skipped under `prefers-reduced-motion` — including the exit delay, so dismissal is instant.

---

## Frequency capping

Caps are local by construction: counters live in the `StorageAdapter` you pass, and the package never reaches for storage on its own. Without an adapter, capping is inert.

```tsx
import { BannerAd, createForeverStorage } from "beautiful-banner-ads";

<BannerAd
  id="newsletter"
  title="One email a month, no fluff"
  cta={{ label: "Subscribe", href: "/newsletter" }}
  dismissible
  storage={createForeverStorage()}
  frequency={{
    maxImpressions: 5,        // stop after five views
    maxClicks: 1,             // stop once they have clicked
    cooldownHours: 12,        // at most twice a day
    showAfterVisits: 3,       // let them read a bit first
    hideAfterDismissHours: 24 // respect a "not now" for a day
  }}
/>
```

Rules combine with AND. The verdict is taken **once per mount**, so an ad never vanishes from under the reader when its own impression hits the cap. `perSession: true` scopes the counters to `sessionStorage`.

Counters are stored at `bba-freq:<id>` as `{ i: impressions, c: clicks, v: visits, l: lastShown, d: lastDismissed }`. The pure rule function (`isAllowedByCap`) and the hook (`useFrequencyCap`) are both exported if you want to drive your own UI from them.

---

## Composite strips and in-banner slideshows

Served display creatives are rarely one headline and a picture. `PanelBanner` makes the zones explicit:

```tsx
<PanelBanner
  id="top-strip"
  size="leaderboard-728"
  badge={{ text: "Ad", infoHref: "/why-these-ads" }}
  panels={[
    { type: "logo", src: "/logo.svg", alt: "Acme", height: 30, width: "180px" },
    { type: "text", title: "Build, brand, and back your business.", flex: "1 1 auto" },
    { type: "media", media: { type: "image", src: "/shot.png", alt: "", width: 320, height: 90 }, width: "240px", hideBelow: "md" },
    { type: "note", text: "Ricardo de Tomás", subtext: "9lives.es", width: "170px", divider: true },
  ]}
/>
```

Each panel takes `flex`/`width`, `bg`, `align`, `padding`, `divider` and `hideBelow: "sm" | "md" | "lg"` — so the panels you can live without drop away on a phone instead of squeezing the rest.

`CarouselBanner` is one unit showing several creatives in turn. The frames share a single CSS grid cell, so the box never changes size and nothing on the page moves between messages:

```tsx
<CarouselBanner
  id="sidebar"
  size="medium-rectangle"
  interval={5000}
  frames={[
    { id: "a", eyebrow: "Services", title: "We build the thing you keep postponing." },
    { id: "b", eyebrow: "Training", title: "Learn the stack we ship with." },
  ]}
/>
```

Hovering (or focusing) pauses it, the dots step through by hand, and auto-advance is off under `prefers-reduced-motion` — the dots still work.

---

## Catalogue grids, whole-unit links and credits

When the products *are* the message, a headline is wasted space:

```tsx
<GridBanner
  id="shop"
  size="halfpage"
  columns={2}
  title="Shop Online Today"
  href="/shop"
  sponsor={{ name: "Ayne" }}
  badge
  items={[
    { src: "/p/speaker.jpg", alt: "Speaker", badge: "NEW", width: 300, height: 300 },
    { src: "/p/lamp.jpg", alt: "Lamp", href: "/shop/lamp", label: "Mood lamp", price: "$24" },
  ]}
/>
```

Tiles take a corner `badge`, an optional `label`/`price` caption, and their own `href`
— without one they follow the banner's link.

**`href` on any banner** makes the whole unit one click target, rendered as a stretched
link *behind* the content, so the CTA, close button and badge keep working and a screen
reader hears one labelled link instead of a thicket of nested ones. Pair it with
`fullBleed` on a `MediaBanner` for an image-only creative:

```tsx
<MediaBanner
  id="campaign"
  fullBleed
  href="/campaign"
  hrefLabel="Advertisement: autumn campaign"
  size="leaderboard-728"
  media={{ type: "gif", src: "/creatives/autumn.gif", alt: "30% off", width: 728, height: 90 }}
/>
```

**`sponsor`** adds the credit line a display ad carries — `{ name: "Ayne" }`, or
`{ name: "FreeConvert", prefix: "Made by", logo: "/fc.svg" }`. Worth having on your own
promos too: it tells a reader whose thing this is.

---

## Sidebar rails and the disclosure badge

```tsx
<AdRail side="right" width={300} gap={24} sticky top={88} hideBelow="lg">
  <BannerAd config={rectangleOne} />
  <BannerAd config={rectangleTwo} />
</AdRail>
```

The rail reserves its width inline, so your article never reflows when the ads mount, and `hideBelow` drops the whole column on small screens.

`badge` renders the corner cluster every ad network shows — except this one is yours:

```tsx
<BannerAd badge />                                           {/* a plain "Ad" marker */}
<BannerAd badge={{ text: "Ad", infoHref: "/why-these-ads" }} />
<BannerAd badge={{ onInfo: explain, onOptions: openMenu }} /> {/* your own menu */}
```

Both controls are real labelled buttons/links and the cluster is announced as a group.

---

## Tailwind: it works either way

### Without Tailwind (most apps)

Nothing to do. The package auto-injects a scoped stylesheet the first time a banner mounts. All rules live under `.bba-root` and use `:where()` to keep specificity at 0, so they never leak into your app and your global CSS / utility classes always win the cascade.

### With Tailwind

Use the bundled preset to expose every design token as Tailwind utilities (`bg-bba-surface`, `text-bba-on-brand`, `rounded-bba-lg`, `shadow-bba-cta`, …):

```ts
// tailwind.config.ts
import bbaPreset from "beautiful-banner-ads/tailwind-preset";

export default {
  presets: [bbaPreset],
  content: ["./src/your-glob-here"],
};
```

Then pass `className` to any banner / slot to override:

```tsx
<BannerAd
  title="Hi"
  cta={{ label: "Go", href: "/x" }}
  className="rounded-bba-xl shadow-bba-lg"
/>
```

Token values stay `var(--bba-*)`, so light/dark/system theme switching keeps working automatically — no `darkMode` config needed for those utilities.

---

## Theming

Three modes: `light`, `dark`, `system`. Default is `system` (follows `prefers-color-scheme` live).

```tsx
import { ThemeProvider, BannerAd } from "beautiful-banner-ads";

<ThemeProvider mode="dark">
  <BannerAd title="…" cta={{ label: "…", href: "…" }} />
</ThemeProvider>

// Or per-component
<BannerAd theme="light" title="…" cta={…} />
```

Or read the resolved theme in your own code:

```tsx
import { useResolvedTheme } from "beautiful-banner-ads";

const theme = useResolvedTheme();   // "light" | "dark"
```

All defaults follow the [`design-style-guide.md`](./design-style-guide.md) — deep teal surfaces, off-white text, electric lime CTAs. Override any token with regular CSS or with the Tailwind preset.

---

## Analytics

Callback-only. No network calls, no cookies, no fingerprinting.

```tsx
<BannerAd
  id="promo-2026q2"
  title="…"
  cta={{ label: "…", href: "/x" }}
  onView={({ id, type }) => analytics.track("ad_impression", { id, type })}
  onClick={({ id }, event) => analytics.track("ad_click", { id })}
  onClose={({ id }) => analytics.track("ad_dismissed", { id })}
/>
```

- `onView` fires **once per mount** the first time the banner crosses 50% intersection.
- `onClick` fires when the CTA is activated (click or keyboard).
- `onClose` fires when the user dismisses the banner.

All callbacks receive `adMeta`: `{ id, type, config }`.

---

## Dismissal persistence

`dismissible` shows the close button + handles dismissal. Persistence is opt-in — pass any storage adapter (`localStorage` works):

```tsx
<BannerAd
  id="newsletter"
  title="…"
  cta={…}
  dismissible
  storage={typeof window !== "undefined" ? localStorage : undefined}
/>
```

The package writes `"1"` to `bba-dismissed:<id>` (override with `storageKey`). It never touches storage unless you pass an adapter.

---

## A different ad on every visit

Two different questions, two different props:

- **`pick`** — which creative *this page load* gets. This is what a visitor notices when
  they reload a site and the ads are different.
- **`rotate`** — what happens *while they are reading*. Usually you want only `pick`.

```tsx
<AdSlot id="rail" ads={POOL} pick="random" />                       // equal odds
<AdSlot id="rail" ads={POOL} pick="weighted" />                     // biased by ad.weight
<AdSlot id="rail" ads={POOL} pick="sequential" storage={store} />   // even shares
<AdSlot id="rail" ads={POOL} pick="first" />                        // the default
```

Give each ad a `weight` to bias the draw — `weight: 3` is shown three times as often as
`weight: 1`. `"sequential"` walks the list one step per page load, remembering the cursor
in the `storage` adapter you pass, which spreads impressions evenly without a server.

The pick happens **on the client**, so server-rendered HTML stays cacheable: the server
always renders the first ad and the slot reconciles after hydration. The box is reserved
either way, so nothing on the page moves. A re-render never re-picks — only a fresh load
does — so the ad cannot change out from under someone mid-sentence.

Each slot needs its own `id`: it keys the sequential cursor, and two slots sharing an id
share a cursor.

```tsx
// Both at once: pick a creative on arrival, then cycle slowly.
<AdSlot
  id="sidebar"
  ads={POOL}
  pick="weighted"
  rotate={{ interval: 20000, pauseOnHover: true }}
/>
```

---

## Rotation and dismissal

`<AdSlot>` is static by default and only cycles when you pass `rotate`:

```tsx
<AdSlot
  ads={adsFromJson}
  dismissible
  storage={createExpiringStorage({ days: 7 })}
  rotate={{ interval: 8000, pauseOnHover: true, transition: "fade" }}
  onCycleComplete={(meta) => track("cycle", meta.cycleCount)}
  onExhausted={() => console.log("every ad dismissed")}
/>
```

When a visitor closes one ad in a rotating set, the slot moves straight to the next live ad — it does not leave a hole, and the dismissed ad is skipped for the rest of the session. Rotation stops once a single ad is left, and `onExhausted` fires when they are all gone.

---

## Accessibility

- Every banner is `role="complementary"` with `aria-label="Advertisement"` (override with `ariaLabel`).
- Close button is a real labeled `<button>` with visible focus ring.
- CTA is `<a>` when `href` is set, `<button>` otherwise. `target="_blank"` auto-adds `rel="noopener noreferrer"`.
- All interactive elements meet the 40 × 40 px touch target.
- Reduced-motion: transitions/animations inside the scope are zeroed out, video autoplay is skipped (poster shown instead), and `AdSlot` rotation auto-advance is disabled.

---

## SSR, Next.js, and no layout shift

The package never touches `window` / `document` at module top level, and the built entry carries `"use client"` — so you can render a banner straight from a Next.js App Router **Server Component** with no wrapper of your own.

### Keeping the page still

An ad that arrives after the first paint pushes the page around, and that shows up as Cumulative Layout Shift. Four things prevent it, three of them automatic:

1. **The stylesheet lands before the first paint.** Injection happens during render, not in a mount effect. For SSR you can go further and put the CSS in the HTML itself:

   ```tsx
   // app/layout.tsx
   import { BannerStyles } from "beautiful-banner-ads";

   export default function RootLayout({ children }) {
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

   `import "beautiful-banner-ads/styles.css"` does the same job if you would rather your bundler emit a cacheable file. Either way the runtime injector sees the sheet and stays out of the way. `<BannerStyles nonce={nonce} />` for a strict CSP.

2. **Sized units reserve their box inline.** A `halfpage` ad is 300×600 in the server HTML, before any CSS applies. Turn it off with `reserve={false}` if you size the banner yourself.

3. **Dismissals are read synchronously.** An ad the visitor already closed is known to be closed on the first client render, so it never paints and then disappears.

4. **Give your media its dimensions** — the one thing you have to do:

   ```tsx
   <MediaBanner
     media={{ type: "gif", src: "/promo.gif", alt: "", width: 300, height: 250 }}
   />
   ```

   `width` + `height` (or `aspectRatio: "16 / 9"`) lets the browser reserve the shape before the bytes arrive. The same applies to `BrandedBanner`'s `image`.

There is a live CLS meter in `examples/nextjs` (`/cls`) that measures all of this in a real browser.

---

## TypeScript

Full types are exported from the package root:

```ts
import type {
  AdMeta,
  BannerConfig,
  BrandColors,
  CTA,
  MediaSpec,
  OnClick,
  OnClose,
  OnView,
  Position,
  ResolvedTheme,
  SizePreset,
  StorageAdapter,
  ThemeMode,
} from "beautiful-banner-ads";
```

---

## Examples and integration

- **[`AGENT.md`](./AGENT.md)** — a copy-paste prompt for handing this integration to an
  AI coding agent, plus the API brief the agent should read. It ships inside the package,
  so an agent can open `node_modules/beautiful-banner-ads/AGENT.md` offline.
- **[`docs/integration-examples.md`](./docs/integration-examples.md)** — worked recipes:
  Next.js (both routers), Vite, Remix, Astro, Gatsby; sticky bars, sidebar rails,
  in-article units, corner toasts, catalogue grids; ads from JSON, a CMS or a database;
  GA4 / PostHog / Plausible / batched first-party analytics; consent gating; Tailwind and
  unstyled; testing, including a CLS check for CI.
- **`examples/nextjs`** — a Next.js App Router harness: the ad-network layout (leaderboard, half-page rail, stacked rectangles), a **live CLS meter**, the full component gallery, a frequency-cap inspector, and an unstyled-with-Tailwind page. `cd examples/nextjs && npm install && npm run dev`.
- **`examples/playground`** — a small Vite app with every component in light/dark/system.

---

## Build outputs

- ESM (`dist/index.js`) + CJS (`dist/index.cjs`) + sourcemaps.
- `.d.ts` and `.d.cts` for both `import` and `require` resolution.
- `dist/styles.css` for explicit-import / SSR setups.
- `dist/tailwind-preset.{js,cjs,d.ts,d.cts}`.
- `sideEffects: ["./dist/styles.css", "**/*.css"]` for tree-shaking.

Importing only `BannerAd` doesn't pull in `MediaBanner`, `BrandedBanner`, `AdSlot`, or rotation logic — verified by tree-shake-safe entry structure.

---

## Roadmap

This package intentionally ships **no** ad-server, A/B testing engine, third-party demand, weighted rotation, built-in analytics storage, or any cross-site tracking. Those are out of scope by design. Frequency capping is the one piece of "ad-server" behaviour here, and it is entirely local: counters live in storage you supply and never leave the device.

Future considerations: framework adapters (Vue, Web Components), rotation weighting, A/B split helpers, a `useBannerAd()` fully-headless hook, dev-only `console.warn` for low-contrast `brandColors`.

---

## License

[MIT](./LICENSE) © MUKE JOHNBAPTIST
