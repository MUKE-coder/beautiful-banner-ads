import {
  AdRail,
  BannerAd,
  BrandedBanner,
  CarouselBanner,
  PanelBanner,
} from "beautiful-banner-ads";
import {
  CAROUSEL_FRAMES,
  HALFPAGE_AD,
  LEADERBOARD_PANELS,
  RECTANGLE_ADS,
} from "@/components/demo-ads";

/**
 * The reference layout: a 728×90 composite strip across the top, a 300×600
 * half-page down the left, and two 300×250 rectangles stacked on the right
 * — the shape of a content site that sells its own inventory.
 *
 * This is a Server Component. Every banner below is rendered into the HTML
 * the server sends, at its final size, with the stylesheet already in
 * <head>. Open DevTools → Network → throttle to Slow 3G and reload: nothing
 * on the page moves.
 */
export default function Home() {
  return (
    <>
      <div style={{ display: "flex", justifyContent: "center", padding: "20px 28px 0" }}>
        <PanelBanner
          id="top-strip"
          panels={LEADERBOARD_PANELS}
          badge={{ text: "Ad", infoHref: "/why-these-ads" }}
        />
      </div>

      <main className="page">
        <AdRail side="left" hideBelow="lg" ariaLabel="Sponsored (left)">
          <BrandedBanner
            config={HALFPAGE_AD}
            brandColors={{ bg: "#0B2E2A", primary: "#14524B", accent: "#B6F23D" }}
          />
        </AdRail>

        <article className="card prose">
          <h1>Conversion results</h1>
          <p>
            Three files converted. The ads around this article are first-party: they are
            your own promotions, rendered by your own app, with no third-party script, no
            tracking pixel and no network call.
          </p>

          <h2>Why this page exists</h2>
          <p>
            It is the layout an ad network gives you — a leaderboard, a half-page and a
            pair of rectangles — rebuilt out of components you control. Each unit below
            reserves its exact box before it paints, so the article never jumps while the
            page loads.
          </p>

          <p className="section-label">In-article unit — one ad, three messages</p>
          <CarouselBanner
            id="in-article"
            frames={CAROUSEL_FRAMES}
            interval={4000}
            size="lg"
            badge
            dismissible
          />

          <h2>Everything stays put</h2>
          <p>
            The carousel above changes its message every four seconds and the paragraph
            you are reading does not move, because the unit keeps one box. Hover it to
            pause; the dots step through by hand. With{" "}
            <code className="mono">prefers-reduced-motion</code> set it stops advancing
            altogether.
          </p>

          <p className="section-label">Full-width strip</p>
          <BannerAd
            id="inline-strip"
            bg="brand"
            eyebrow="Limited"
            title="Two client slots left this quarter."
            subtitle="Fixed scope, fixed price."
            cta={{ label: "Check availability", href: "https://jb.desishub.com/contact" }}
            dismissible
            badge
            width="full"
          />

          <h2>What to try</h2>
          <p>
            The <a href="/cls">layout-shift lab</a> measures Cumulative Layout Shift live
            and lets you turn each fix off to see the drift come back. The{" "}
            <a href="/gallery">gallery</a> has every size, media type and animation. The{" "}
            <a href="/capping">capping page</a> shows the local counters that limit how
            often an ad appears. The <a href="/unstyled">unstyled page</a> renders the
            same components with Tailwind classes and none of the package CSS.
          </p>
        </article>

        <AdRail side="right" hideBelow="lg" ariaLabel="Sponsored (right)">
          {RECTANGLE_ADS.map((ad) => (
            <BannerAd key={ad.id} config={ad} dismissible />
          ))}
        </AdRail>
      </main>
    </>
  );
}
