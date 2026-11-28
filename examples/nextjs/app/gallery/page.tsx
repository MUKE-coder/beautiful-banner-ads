"use client";

import { useState } from "react";
import {
  AdSlot,
  BannerAd,
  BrandedBanner,
  CarouselBanner,
  CustomBanner,
  MediaBanner,
  PanelBanner,
  ThemeProvider,
  type SizePreset,
  type ThemeMode,
} from "beautiful-banner-ads";
import { CAROUSEL_FRAMES, LEADERBOARD_PANELS, ROTATING_ADS } from "@/components/demo-ads";

const SIZES: SizePreset[] = [
  "mobile-banner",
  "banner",
  "leaderboard-728",
  "leaderboard",
  "billboard",
  "medium-rectangle",
  "large-rectangle",
  "halfpage",
  "skyscraper",
  "social",
  "fullwidth-strip",
];

export default function Gallery() {
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [log, setLog] = useState<string[]>([]);

  const note = (line: string) =>
    setLog((current) => [`${new Date().toLocaleTimeString()} — ${line}`, ...current].slice(0, 8));

  return (
    <ThemeProvider mode={theme}>
      <main className="page" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
        <div className="stack">
          <section className="card">
            <h1 style={{ marginTop: 0, fontSize: 28 }}>Gallery</h1>
            <div className="row" style={{ alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, opacity: 0.6 }}>Theme:</span>
              {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  className="btn"
                  onClick={() => setTheme(mode)}
                  style={{ fontWeight: theme === mode ? 700 : 500 }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Composite strip (PanelBanner)</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              One ad divided into zones, each with its own width and background.
            </p>
            <PanelBanner id="g-panels" panels={LEADERBOARD_PANELS} badge dismissible />
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>One unit, several creatives (CarouselBanner)</h2>
            <div className="row">
              <CarouselBanner
                id="g-carousel-rect"
                frames={CAROUSEL_FRAMES}
                size="medium-rectangle"
                interval={3500}
                badge
                onFrameChange={(i, frame) => note(`carousel → frame ${i} (${frame.id})`)}
              />
              <CarouselBanner
                id="g-carousel-strip"
                frames={CAROUSEL_FRAMES}
                size="lg"
                interval={3000}
                style={{ flex: "1 1 420px" }}
              />
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Media types</h2>
            <div className="row">
              <MediaBanner
                id="g-animated"
                size="medium-rectangle"
                media={{
                  type: "image",
                  src: "/animated-banner.svg",
                  alt: "Animated creative",
                  width: 300,
                  height: 250,
                }}
                title="Animated creative"
                subtitle="A .gif behaves the same way — type: 'gif'."
                cta={{ label: "Open", href: "#" }}
              />
              <MediaBanner
                id="g-video"
                size="large-rectangle"
                media={{
                  type: "video",
                  src: "/tour.webm",
                  poster: "/video-poster.svg",
                  alt: "Product tour",
                  width: 640,
                  height: 360,
                  muted: true,
                  loop: true,
                }}
                title="Muted autoplay video"
                subtitle="Falls back to the poster under reduced motion (and when the file is missing)."
              />
              <MediaBanner
                id="g-svg"
                size="medium-rectangle"
                media={{
                  type: "svg",
                  svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><rect width="100" height="60" rx="8" fill="#14524B"/><circle cx="30" cy="30" r="14" fill="#B6F23D"/><rect x="52" y="22" width="34" height="6" rx="3" fill="#F3FBF7"/><rect x="52" y="34" width="22" height="6" rx="3" fill="#F3FBF7" opacity=".6"/></svg>',
                  alt: "Inline SVG creative",
                  aspectRatio: "100 / 60",
                }}
                title="Inline SVG"
                subtitle="No extra request."
              />
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Entrance animations</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Remount each one by switching the theme above. All of them are skipped
              entirely under <code className="mono">prefers-reduced-motion</code>.
            </p>
            <div className="row">
              {(["fade", "fade-up", "slide-up", "slide-left", "zoom"] as const).map((name) => (
                <BannerAd
                  key={name}
                  id={`g-anim-${name}`}
                  size="sm"
                  title={name}
                  animation={{ enter: name, duration: 400 }}
                  cta={{ label: "Replay", href: "#" }}
                  style={{ flex: "1 1 260px" }}
                />
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Rotation that respects dismissals</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Close one: the slot moves to the next live ad instead of leaving a hole,
              and the dismissed one never comes back around.
            </p>
            <AdSlot
              ads={ROTATING_ADS}
              dismissible
              size="lg"
              rotate={{ interval: 3000, pauseOnHover: true }}
              onCycleComplete={(meta) => note(`rotation cycle ${meta.cycleCount}`)}
              onExhausted={() => note("every rotating ad dismissed")}
            />
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Headless composition</h2>
            <CustomBanner
              id="g-custom"
              size="lg"
              dismissible
              badge={{ text: "Ad", onOptions: () => note("badge options clicked") }}
              onClick={(meta) => note(`click on ${meta.id}`)}
              style={{ background: "linear-gradient(105deg,#2b1a4d,#6B3BEE)", color: "#fff" }}
            >
              <CustomBanner.Body>
                <CustomBanner.Eyebrow>Your markup</CustomBanner.Eyebrow>
                <CustomBanner.Title>Slots, not a template.</CustomBanner.Title>
                <CustomBanner.Subtitle>
                  The shell handles theming, dismissal, impressions and the badge.
                </CustomBanner.Subtitle>
              </CustomBanner.Body>
              <CustomBanner.CTA label="Compose" href="#" />
              <CustomBanner.Close />
            </CustomBanner>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Every size preset</h2>
            <div className="row">
              {SIZES.map((size) => (
                <div key={size} style={{ maxWidth: "100%" }}>
                  <p className="section-label" style={{ marginTop: 0 }}>
                    {size}
                  </p>
                  <BrandedBanner
                    id={`g-size-${size}`}
                    size={size}
                    eyebrow="Preset"
                    title={size}
                    subtitle="Reserved before paint."
                    cta={{ label: "Go", href: "#" }}
                    image={{ src: "/product-cutout.svg", alt: "", width: 260, height: 260 }}
                    badge
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Callback log</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Analytics is callbacks only — nothing is sent anywhere by the package.
            </p>
            {log.length === 0 ? (
              <p className="mono" style={{ opacity: 0.5 }}>
                Interact with the ads above…
              </p>
            ) : (
              <ul className="mono" style={{ lineHeight: 1.8, paddingLeft: 18 }}>
                {log.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </ThemeProvider>
  );
}
