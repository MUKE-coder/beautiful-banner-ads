"use client";

import { useState } from "react";
import {
  AdRail,
  AdSlot,
  GridBanner,
  MediaBanner,
  PanelBanner,
  createForeverStorage,
  type BannerConfig,
} from "beautiful-banner-ads";
import {
  LEFT_RAIL_POOL,
  RIGHT_RAIL_POOL,
  STRIP_PANELS,
  TOP_STRIP_POOL,
} from "@/components/network-ads";
import { BannerAd, BrandedBanner } from "beautiful-banner-ads";

/**
 * An ad-network-shaped page: every slot holds a *pool* of creatives and
 * picks one per page load, so reloading changes the ads — the behaviour
 * you see on any site that sells its own inventory.
 *
 * Nothing here cycles on a timer. Rotation while someone is reading and a
 * fresh pick on each visit are different things, and this page is the
 * second one.
 */

/** Renders whichever creative shape the picked config describes. */
function Creative({ config }: { config: BannerConfig }) {
  if (config.items?.length) return <GridBanner config={config} dismissible />;
  if (config.image) return <BrandedBanner config={config} dismissible />;
  return <BannerAd config={config} dismissible />;
}

export default function NetworkPage() {
  const [loads, setLoads] = useState(0);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "center", padding: "20px 28px 0" }}>
        {/* Weighted pick: Contabo runs twice as often as Hyper3D. */}
        <AdSlot id="top-strip" ads={TOP_STRIP_POOL} pick="weighted" size="leaderboard-728">
          {(config) => <Creative config={config} />}
        </AdSlot>
      </div>

      <main className="page">
        <AdRail side="left" hideBelow="lg" ariaLabel="Sponsored (left)">
          {/* Weighted: the store grid wins three loads out of six. */}
          <AdSlot id="left-rail" ads={LEFT_RAIL_POOL} pick="weighted" size="halfpage">
            {(config) => <Creative config={config} />}
          </AdSlot>
        </AdRail>

        <article className="card prose">
          <h1>Conversion results</h1>
          <p>
            Reload this page. The strip above, the half-page on the left and the
            rectangles on the right each pick a different creative from their own pool,
            and nothing moves while you read.
          </p>

          <button className="btn" onClick={() => location.reload()}>
            Reload and re-pick
          </button>
          <button
            className="btn"
            style={{ marginLeft: 8 }}
            onClick={() => setLoads((n) => n + 1)}
          >
            Re-render without reloading ({loads})
          </button>
          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 8 }}>
            The second button proves the other half of the contract: a re-render must
            never reshuffle the ad out from under the reader. Only a fresh load picks
            again.
          </p>

          <h2>The four strategies</h2>
          <ul style={{ lineHeight: 1.9, opacity: 0.85 }}>
            <li>
              <code className="mono">pick=&quot;first&quot;</code> — always the first ad.
              The default, and what you want for a single house promo.
            </li>
            <li>
              <code className="mono">pick=&quot;random&quot;</code> — any ad, equal odds.
            </li>
            <li>
              <code className="mono">pick=&quot;weighted&quot;</code> — biased by each
              ad&apos;s <code className="mono">weight</code>. Used by both rails above.
            </li>
            <li>
              <code className="mono">pick=&quot;sequential&quot;</code> — the next ad in
              order each load, remembered in storage. Even impressions without a server;
              the slot below uses it.
            </li>
          </ul>

          <p className="section-label">Sequential: a different one every single load</p>
          <AdSlot
            id="in-article"
            ads={TOP_STRIP_POOL}
            pick="sequential"
            storage={createForeverStorage()}
            size="lg"
          >
            {(config) => <Creative config={config} />}
          </AdSlot>

          <h2>Image-only creative</h2>
          <p>
            Some bought creatives are just artwork: no headline, no text beside it, the
            whole unit one click target. <code className="mono">fullBleed</code> plus{" "}
            <code className="mono">href</code> does that, and the stretched link keeps
            it to a single labelled link for screen readers.
          </p>
          <MediaBanner
            id="full-bleed"
            fullBleed
            href="https://jb.desishub.com/offer"
            hrefLabel="Advertisement: autumn offer"
            size="leaderboard-728"
            badge
            media={{
              type: "image",
              src: "/animated-banner.svg",
              alt: "Autumn offer",
              width: 728,
              height: 90,
              fit: "cover",
            }}
          />

          <h2>Composite strip</h2>
          <PanelBanner
            id="panel-strip"
            panels={STRIP_PANELS}
            size="leaderboard-728"
            badge
            sponsor={{ name: "Desishub", prefix: "Made by" }}
            brandColors={{ bg: "#6B3BEE", primary: "#8B5CF6", accent: "#F3F0FF" }}
          />

          <h2>Catalogue grid</h2>
          <p>
            When the products are the message. Tiles carry their own flags and optional
            captions; give a tile an <code className="mono">href</code> to send it
            somewhere of its own, or let the whole unit be the link.
          </p>
          <GridBanner
            id="grid-inline"
            size="large-rectangle"
            columns={3}
            items={RIGHT_RAIL_POOL[0]!.items!}
            title="Browse Our Gadgets"
            sponsor={{ name: "Ayne" }}
            href="https://jb.desishub.com/shop"
            badge
          />
        </article>

        <AdRail side="right" hideBelow="lg" ariaLabel="Sponsored (right)">
          <AdSlot id="right-rail-a" ads={RIGHT_RAIL_POOL} pick="random" size="medium-rectangle">
            {(config) => <Creative config={config} />}
          </AdSlot>
          <AdSlot id="right-rail-b" ads={RIGHT_RAIL_POOL} pick="random" size="medium-rectangle">
            {(config) => <Creative config={config} />}
          </AdSlot>
        </AdRail>
      </main>
    </>
  );
}
