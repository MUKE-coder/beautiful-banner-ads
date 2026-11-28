# Integration examples

Copy-paste recipes for real apps. Every snippet is complete enough to run.

- [Frameworks](#frameworks) — [Next.js App Router](#nextjs-app-router) · [Next.js Pages Router](#nextjs-pages-router) · [Vite / CRA](#vite--create-react-app) · [Remix / React Router](#remix--react-router-v7) · [Astro](#astro) · [Gatsby](#gatsby)
- [Placements](#placements) — [sticky bottom bar](#sticky-bottom-bar-site-wide) · [sidebar rail](#sidebar-rail-on-a-blog) · [in-article](#in-article-unit-mdx--markdown) · [corner toast](#corner-toast-after-a-delay) · [catalogue grid](#catalogue-grid-in-a-shop-sidebar) · [image-only creative](#image-only-creative)
- [Content sources](#content-sources) — [JSON file](#ads-from-a-json-file) · [CMS](#ads-from-a-cms-sanity-contentful-strapi) · [database](#ads-from-your-database-server-component)
- [Analytics](#analytics) — [GA4](#google-analytics-4) · [PostHog](#posthog) · [Plausible](#plausible) · [your own endpoint](#your-own-endpoint)
- [Behaviour](#behaviour) — [per-load picking](#a-different-ad-on-every-visit) · [capping](#dont-show-the-same-ad-forever) · [consent gating](#only-after-consent) · [hide for subscribers](#hide-ads-for-paying-users)
- [Styling](#styling) — [Tailwind](#tailwind) · [unstyled](#unstyled--your-own-design-system) · [brand tokens](#override-the-design-tokens) · [dark mode](#dark-mode)
- [Testing](#testing) — [unit tests](#testing-a-page-that-renders-ads) · [CLS check in CI](#checking-for-layout-shift-in-ci)

---

## Frameworks

### Next.js App Router

```tsx
// app/layout.tsx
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

```tsx
// app/page.tsx — a Server Component; the package is marked "use client" for you
import { BannerAd } from "beautiful-banner-ads";
import { COURSE_PROMO } from "@/lib/ads";

export default function Page() {
  return (
    <main>
      <article>…</article>
      <BannerAd config={COURSE_PROMO} />
    </main>
  );
}
```

Pass a handler and the page must become a Client Component — functions cannot cross the
server/client boundary. Keep the page a server component and isolate the interactive bit:

```tsx
// components/tracked-ad.tsx
"use client";
import { BannerAd, type BannerConfig } from "beautiful-banner-ads";

export function TrackedAd({ config }: { config: BannerConfig }) {
  return (
    <BannerAd
      config={config}
      onView={(ad) => window.plausible?.("Ad viewed", { props: { id: ad.id } })}
      onClick={(ad) => window.plausible?.("Ad clicked", { props: { id: ad.id } })}
    />
  );
}
```

### Next.js Pages Router

```tsx
// pages/_document.tsx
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

```tsx
// pages/_app.tsx — one sticky bar across the whole site
import type { AppProps } from "next/app";
import { BannerAd, createExpiringStorage } from "beautiful-banner-ads";
import { LAUNCH_PROMO } from "@/lib/ads";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <BannerAd
        config={LAUNCH_PROMO}
        position="bottom"
        sticky
        width="full"
        size="fullwidth-strip"
        dismissible
        storage={createExpiringStorage({ days: 7 })}
      />
    </>
  );
}
```

### Vite / Create React App

```tsx
// src/main.tsx
import "beautiful-banner-ads/styles.css";   // once, before your own CSS
import "./index.css";
```

```tsx
// src/App.tsx
import { AdSlot } from "beautiful-banner-ads";
import { SIDEBAR_ADS } from "./ads";

export default function App() {
  return (
    <div className="layout">
      <main>…</main>
      <AdSlot id="sidebar" ads={SIDEBAR_ADS} pick="random" size="medium-rectangle" />
    </div>
  );
}
```

Importing the stylesheet is optional — the package injects it during render if you don't
— but an explicit import lets your bundler emit a cacheable CSS file.

### Remix / React Router v7

```tsx
// app/root.tsx
import bannerStyles from "beautiful-banner-ads/styles.css?url";
import type { LinksFunction } from "@remix-run/node";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: bannerStyles },
];
```

A `<link>` in the document head is the cleanest form of the same fix: the CSS is a
cacheable file and it is there before the first paint.

### Astro

```astro
---
// src/layouts/Base.astro
import "beautiful-banner-ads/styles.css";
---
<html lang="en">
  <head><slot name="head" /></head>
  <body><slot /></body>
</html>
```

```astro
---
// src/pages/index.astro
import Base from "../layouts/Base.astro";
import { SidebarAd } from "../components/SidebarAd";
---
<Base>
  <article>…</article>
  <SidebarAd client:visible />
</Base>
```

Astro needs a client directive — `client:visible` is a good fit, since an ad below the
fold does not need to hydrate before it is scrolled to. `client:load` if the ad is in the
first screenful.

### Gatsby

```js
// gatsby-browser.js and gatsby-ssr.js
import "beautiful-banner-ads/styles.css";
```

---

## Placements

### Sticky bottom bar, site-wide

```tsx
<BannerAd
  id="black-friday"
  position="bottom"
  sticky
  width="full"
  size="fullwidth-strip"
  bg="brand"
  eyebrow="This week only"
  title="30% off every course"
  cta={{ label: "Get the code", href: "/sale" }}
  dismissible
  storage={createExpiringStorage({ days: 3 })}
  badge
/>
```

Sticky bars slide up on arrival and back down on dismissal, and are skipped entirely
under `prefers-reduced-motion`. Add bottom padding to your page so the bar never covers
the last line of content.

### Sidebar rail on a blog

```tsx
<div className="post-layout">
  <article>{children}</article>

  <AdRail side="right" width={300} gap={24} sticky top={88} hideBelow="lg">
    <AdSlot id="rail-top" ads={SIDEBAR_ADS} pick="weighted" size="medium-rectangle" />
    <BannerAd config={NEWSLETTER_PROMO} size="medium-rectangle" dismissible />
  </AdRail>
</div>
```

`hideBelow="lg"` drops the whole column under 1200px rather than squeezing the article.

### In-article unit (MDX / Markdown)

```tsx
// mdx-components.tsx
import { BannerAd } from "beautiful-banner-ads";
import { COURSE_PROMO } from "@/lib/ads";

export function useMDXComponents(components) {
  return {
    ...components,
    Ad: () => <BannerAd config={COURSE_PROMO} size="lg" width="full" badge />,
  };
}
```

```mdx
Some paragraphs of the post…

<Ad />

…and the rest of the post.
```

To place one automatically after the third paragraph, do it in your MDX pipeline (a
remark plugin), not by splitting strings in a component.

### Corner toast after a delay

```tsx
"use client";
import { useEffect, useState } from "react";
import { BannerAd, createSessionStorage } from "beautiful-banner-ads";

export function CornerPromo() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setShow(true), 15_000);
    return () => clearTimeout(id);
  }, []);

  if (!show) return null;

  return (
    <BannerAd
      id="corner-newsletter"
      position="corner"
      corner="bottom-right"
      offset={24}
      size="sm"
      title="One email a month, no fluff"
      cta={{ label: "Subscribe", href: "/newsletter" }}
      dismissible
      storage={createSessionStorage()}
      badge
    />
  );
}
```

A corner ad is fixed-position, so appearing late costs no layout shift — it is the one
place a delayed ad is fine.

### Catalogue grid in a shop sidebar

```tsx
<GridBanner
  id="shop-grid"
  size="halfpage"
  columns={2}
  title="Shop Online Today"
  href="/shop"
  sponsor={{ name: "Ayne" }}
  badge
  items={[
    { src: "/p/speaker.jpg", alt: "Speaker", badge: "NEW", width: 300, height: 300 },
    { src: "/p/powerbank.jpg", alt: "Power bank", width: 300, height: 300 },
    { src: "/p/lamp.jpg", alt: "Lamp", href: "/shop/lamp", label: "Mood lamp", price: "$24" },
    { src: "/p/earbuds.jpg", alt: "Earbuds", width: 300, height: 300 },
  ]}
/>
```

Tiles without their own `href` follow the banner's link; give a tile an `href` to send it
somewhere of its own.

### Image-only creative

```tsx
<MediaBanner
  id="autumn-campaign"
  fullBleed
  href="/campaign/autumn"
  hrefLabel="Advertisement: autumn campaign"
  size="leaderboard-728"
  badge
  media={{
    type: "image",      // "gif" for an animated GIF — same props
    src: "/creatives/autumn-728x90.png",
    alt: "Autumn campaign: 30% off",
    width: 728,
    height: 90,
  }}
/>
```

`fullBleed` removes the padding and lets the artwork reach the edges; `href` turns the
whole unit into one labelled link.

---

## Content sources

### Ads from a JSON file

```ts
// lib/ads.ts
import adsJson from "@/content/ads.json";
import type { BannerConfig } from "beautiful-banner-ads";

export const ADS = adsJson as BannerConfig[];
```

```tsx
<AdSlot id="rail" ads={ADS} pick="weighted" size="medium-rectangle" />
```

`BannerConfig` is designed to survive `JSON.stringify` — which is exactly why handlers
live in JSX rather than in the config.

### Ads from a CMS (Sanity, Contentful, Strapi)

```tsx
// app/components/sidebar-ads.tsx (Server Component)
import { AdSlot } from "beautiful-banner-ads";
import { getActiveAds } from "@/lib/cms";

export async function SidebarAds() {
  const ads = await getActiveAds();   // already shaped as BannerConfig[]
  if (ads.length === 0) return null;
  return <AdSlot id="sidebar" ads={ads} pick="weighted" size="medium-rectangle" />;
}
```

Map your CMS fields to `BannerConfig` in `getActiveAds`, and validate there — a typo in a
CMS field should fail in one place, not render a broken ad.

### Ads from your database (Server Component)

```tsx
import { AdSlot } from "beautiful-banner-ads";
import { db } from "@/lib/db";

export async function HouseAds({ placement }: { placement: string }) {
  const rows = await db.ad.findMany({
    where: { placement, active: true, startsAt: { lte: new Date() } },
    orderBy: { weight: "desc" },
  });

  const ads = rows.map((row) => ({
    id: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? undefined,
    cta: { label: row.ctaLabel, href: row.ctaHref },
    weight: row.weight,
    size: "medium-rectangle" as const,
    badge: true,
  }));

  return <AdSlot id={`db-${placement}`} ads={ads} pick="weighted" />;
}
```

---

## Analytics

The package sends nothing anywhere. These are all your own calls.

### Google Analytics 4

```tsx
<BannerAd
  config={PROMO}
  onView={(ad) => window.gtag?.("event", "ad_impression", { ad_id: ad.id, ad_type: ad.type })}
  onClick={(ad) => window.gtag?.("event", "ad_click", { ad_id: ad.id })}
  onClose={(ad) => window.gtag?.("event", "ad_dismiss", { ad_id: ad.id })}
/>
```

### PostHog

```tsx
import posthog from "posthog-js";

<BannerAd
  config={PROMO}
  onView={(ad) => posthog.capture("ad_viewed", { id: ad.id, type: ad.type })}
  onClick={(ad) => posthog.capture("ad_clicked", { id: ad.id })}
/>
```

### Plausible

```tsx
<BannerAd
  config={PROMO}
  onView={(ad) => window.plausible?.("Ad viewed", { props: { id: ad.id } })}
  onClick={(ad) => window.plausible?.("Ad clicked", { props: { id: ad.id } })}
/>
```

### Your own endpoint

Batch them; one request per impression is a lot of requests.

```tsx
"use client";
import { useCallback, useEffect, useRef } from "react";
import { AdSlot, type AdMeta } from "beautiful-banner-ads";

export function TrackedSlot({ ads }) {
  const queue = useRef<{ event: string; id: string; at: number }[]>([]);

  const flush = useCallback(() => {
    if (queue.current.length === 0) return;
    const body = JSON.stringify(queue.current);
    queue.current = [];
    // sendBeacon survives the page being closed; fetch would be cancelled.
    navigator.sendBeacon?.("/api/ad-events", body);
  }, []);

  useEffect(() => {
    const id = setInterval(flush, 10_000);
    addEventListener("visibilitychange", flush);
    return () => {
      clearInterval(id);
      removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [flush]);

  const push = (event: string) => (ad: AdMeta) =>
    queue.current.push({ event, id: ad.id, at: Date.now() });

  return (
    <AdSlot id="tracked" ads={ads}>
      {(config) => (
        <BannerAd
          config={config}
          onView={push("view")}
          onClick={push("click")}
          onClose={push("dismiss")}
        />
      )}
    </AdSlot>
  );
}
```

---

## Behaviour

### A different ad on every visit

```tsx
<AdSlot id="rail" ads={POOL} pick="random" />                      // equal odds
<AdSlot id="rail" ads={POOL} pick="weighted" />                    // by ad.weight
<AdSlot id="rail" ads={POOL} pick="sequential" storage={store} />  // even shares
```

`pick` happens once per page load. `rotate` cycles while the reader is on the page — a
different thing, and usually not what you want:

```tsx
<AdSlot id="rail" ads={POOL} pick="weighted" rotate={{ interval: 20_000, pauseOnHover: true }} />
```

### Don't show the same ad forever

```tsx
<BannerAd
  config={PROMO}
  dismissible
  storage={createForeverStorage()}
  frequency={{ maxImpressions: 5, maxClicks: 1, cooldownHours: 12, hideAfterDismissHours: 72 }}
/>
```

Reasonable defaults for a self-promo on a content site: cap impressions in single
digits, stop entirely after a click, and treat a dismissal as "leave me alone for a few
days".

### Only after consent

```tsx
"use client";
import { useConsent } from "@/lib/consent";
import { BannerAd, createForeverStorage } from "beautiful-banner-ads";

export function ConsentedAd({ config }) {
  const { hasConsent } = useConsent();

  // The ad itself needs no consent — it makes no requests and sets nothing.
  // Only the parts that write to storage do.
  return (
    <BannerAd
      config={config}
      dismissible={hasConsent}
      storage={hasConsent ? createForeverStorage() : undefined}
      frequency={hasConsent ? { maxImpressions: 5 } : undefined}
    />
  );
}
```

### Hide ads for paying users

```tsx
export function MaybeAd({ config }: { config: BannerConfig }) {
  const { user } = useSession();
  if (user?.plan === "pro") return null;
  return <BannerAd config={config} />;
}
```

Returning `null` above the ad is cheaper than rendering one and hiding it, and it keeps
the impression count honest.

---

## Styling

### Tailwind

```js
// tailwind.config.js (v3)
import bbaPreset from "beautiful-banner-ads/tailwind-preset";
export default { presets: [bbaPreset], content: ["./src/**/*.{ts,tsx}"] };
```

Package rules are wrapped in `:where()`, so they have zero specificity and any utility
class you pass wins:

```tsx
<BannerAd config={PROMO} className="rounded-none border-y border-slate-200 shadow-none" />
```

### Unstyled + your own design system

```tsx
<BannerAd
  config={PROMO}
  unstyled
  classNames={{
    root: "relative flex items-center gap-6 rounded-2xl bg-slate-900 px-7 py-6 text-white",
    body: "flex min-w-0 flex-1 flex-col gap-1",
    eyebrow: "text-xs font-semibold uppercase tracking-widest text-emerald-300",
    title: "m-0 text-2xl font-bold tracking-tight",
    subtitle: "m-0 text-sm text-slate-300",
    cta: "rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-900",
    close: "absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/10",
  }}
/>
```

The stylesheet is not injected at all when every banner on the page is `unstyled`.

### Override the design tokens

```css
/* Your CSS, loaded after the package's */
.bba-root {
  --bba-brand-900: #10233f;
  --bba-brand-700: #1d4ed8;
  --bba-accent-500: #fbbf24;
  --bba-radius-lg: 8px;
  --bba-font-heading: "Söhne", system-ui, sans-serif;
}
```

Scope it tighter if you want per-section brands:

```css
.docs-sidebar .bba-root { --bba-accent-500: #22d3ee; }
```

### Dark mode

```tsx
<ThemeProvider mode="dark">
  <BannerAd config={PROMO} />
</ThemeProvider>
```

With a class-based dark mode, map your class to the package's attribute:

```css
.dark .bba-root { color-scheme: dark; }
```

…or simply pass `theme={isDark ? "dark" : "light"}` from whatever state you already have.
`theme="system"` (the default) follows the OS setting live.

---

## Testing

### Testing a page that renders ads

```tsx
import { render, screen } from "@testing-library/react";
import { BannerAd } from "beautiful-banner-ads";

it("shows the promo", () => {
  render(<BannerAd id="t" title="Promo" cta={{ label: "Go", href: "/go" }} />);
  expect(screen.getByRole("complementary", { name: "Advertisement" })).toBeInTheDocument();
});
```

jsdom implements neither `IntersectionObserver` nor `matchMedia`; stub both in your test
setup or `onView` never fires and reduced-motion reads as `false`. The pattern is in this
repo's [`vitest.setup.ts`](../vitest.setup.ts).

Dismissal with an animation keeps the banner mounted for the animation's duration, so
either await its removal or pass `animation={false}`:

```tsx
fireEvent.click(screen.getByRole("button", { name: "Dismiss ad" }));
await waitFor(() => expect(screen.queryByRole("complementary")).toBeNull());
```

To make a random pick deterministic, inject the randomness:

```tsx
<AdSlot id="s" ads={ADS} pick="random" random={() => 0.5} />
```

### Checking for layout shift in CI

```js
// scripts/check-cls.mjs — run against a built app with Playwright
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

const cls = await page.evaluate(
  () =>
    new Promise((resolve) => {
      let total = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) total += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
      setTimeout(() => resolve(total), 2000);
    }),
);

await browser.close();
if (cls > 0.1) {
  console.error(`CLS ${cls.toFixed(4)} exceeds budget`);
  process.exit(1);
}
console.log(`CLS ${cls.toFixed(4)} — ok`);
```

There is a live version of this measurement, with per-shift attribution, on the
`/cls` page of [`examples/nextjs`](../examples/nextjs).
