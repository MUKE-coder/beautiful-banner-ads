# Next.js harness

A Next.js 15 App Router app that exercises `beautiful-banner-ads` the way a
real content site would — and measures the thing that is hardest to test in
unit tests: whether the page moves while it loads.

```bash
cd examples/nextjs
npm install
npm run dev     # http://localhost:3000
```

The library is linked with `file:../..`, so it serves **the built `dist/`**.
After changing library source, rebuild it:

```bash
cd ../..            # repo root
npm run build       # or: npm run dev   (tsup --watch)
```

## The pages

| Route | What it is for |
| --- | --- |
| `/` | The reference layout: a 728×90 composite strip on top, a 300×600 half-page down the left, two 300×250 rectangles stacked on the right, and an in-article carousel. A Server Component — every ad is in the HTML the server sends. |
| `/cls` | **Layout-shift lab.** A live Cumulative Layout Shift meter reading the browser's own `layout-shift` entries, with each ad rendered twice: as the package renders it now, and the way an ad behaves when it only appears after hydration. |
| `/gallery` | Every component, size preset, media type and animation, with a theme switcher and a callback log. |
| `/capping` | Frequency caps with the raw counters on screen. Reload a few times and watch ads retire. |
| `/unstyled` | The same components with `unstyled` and Tailwind classes — no package CSS at all. |

## How to see the layout-shift fix

1. Open `/cls`.
2. DevTools → Network → throttle to **Slow 3G**, then reload.
3. The meter should stay at or near `0.0000` for the left column of each
   row, while the right column (which mounts after hydration, the way an
   effect-gated ad does) adds a visible shift.

The shift table lists which element moved — ads are labelled `ad:<id>` from
their `data-bba-id`.

To confirm the server HTML carries the reserved boxes:

```bash
npm run build && npm run start
curl -s http://localhost:3000/ | grep -o 'data-bba-id="[^"]*"[^>]*style="[^"]*"'
```

Every ad should already have `width`/`aspect-ratio` inline, and
`<style id="bba-injected-styles">` should be in the `<head>`.

## Notes on this setup

- `next.config.mjs` sets `resolve.symlinks = false`. That is only needed
  because the package is linked from the repo above, which has its own copy
  of React in `devDependencies`; without it the banners would load a second
  React and every hook would throw. **An app installing from npm needs none
  of this.**
- The root layout renders `<BannerStyles />` in `<head>`, so the stylesheet
  is part of the server HTML. `import "beautiful-banner-ads/styles.css"` is
  the equivalent if you prefer a cacheable CSS file.
- Pages are Server Components unless they need a render function or state —
  functions cannot cross the server/client boundary, which is why
  `/unstyled` is a Client Component.
- The demo creatives in `public/` are SVGs, including an animated one. A
  `.gif` behaves identically: `media={{ type: "gif", src, width, height }}`.
  `/gallery` also references `/tour.webm`, which is not committed — the
  video falls back to its poster, which is exactly what a reduced-motion
  visitor sees.
