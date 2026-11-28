"use client";

import { BannerAd, CarouselBanner, CustomBanner } from "beautiful-banner-ads";
import { CAROUSEL_FRAMES } from "@/components/demo-ads";

/**
 * This page is a Client Component only because the carousel below takes a
 * render function, and functions cannot cross the server/client boundary.
 * Banners that take plain props (every other page here) render fine from a
 * Server Component.
 *
 * `unstyled` ships the structure, the accessibility, the dismissal, the
 * impression tracking and the capping — and none of the package's CSS. The
 * stylesheet is not even injected on this page. Every class below is
 * Tailwind, written here.
 */
export default function Unstyled() {
  return (
    <main className="page" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <div className="stack">
        <section className="card">
          <h1 style={{ marginTop: 0, fontSize: 28 }}>Unstyled + Tailwind</h1>
          <p style={{ opacity: 0.75, maxWidth: 760 }}>
            Same components, same behaviour, zero package CSS. Open DevTools and search
            the head for <code className="mono">bba-injected-styles</code> — it is in
            this document only because the root layout renders{" "}
            <code className="mono">&lt;BannerStyles /&gt;</code>; the banners below never
            ask for it, and they carry no <code className="mono">bba-*</code> classes.
          </p>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>A strip, in your own design system</h2>
          <BannerAd
            id="u-strip"
            unstyled
            dismissible
            badge={{ text: "Ad", infoHref: "/why-these-ads" }}
            eyebrow="Workshop"
            title="Design systems that survive contact with a deadline."
            subtitle="One day, remote, twelve seats."
            cta={{ label: "Reserve a seat", href: "#" }}
            classNames={{
              root: "relative flex flex-wrap items-center gap-6 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 to-slate-700 px-7 py-6 text-white shadow-lg",
              body: "flex min-w-0 flex-1 flex-col gap-1",
              eyebrow:
                "text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300",
              title: "m-0 text-2xl font-bold leading-tight tracking-tight",
              subtitle: "m-0 text-sm text-slate-300",
              cta: "inline-flex shrink-0 items-center rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-900 no-underline transition hover:bg-emerald-300",
              close:
                "absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20",
              badge:
                "absolute bottom-3 right-3 flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-white/70",
            }}
          />
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>Carousel, unstyled</h2>
          <p style={{ opacity: 0.7, fontSize: 14 }}>
            The frame stacking and cross-fade come from the package stylesheet, so an
            unstyled carousel needs a little CSS of its own — here, Tailwind&apos;s grid
            utilities do the stacking.
          </p>
          <CarouselBanner
            id="u-carousel"
            unstyled
            frames={CAROUSEL_FRAMES}
            interval={4000}
            dots={false}
            classNames={{
              root: "rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900",
            }}
          >
            {(frame, _index, active) => (
              <div
                className={`col-start-1 row-start-1 transition-opacity duration-500 ${
                  active ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <p className="m-0 text-xs font-semibold uppercase tracking-widest text-emerald-600">
                  {frame.eyebrow}
                </p>
                <p className="m-0 mt-1 text-xl font-bold tracking-tight">{frame.title}</p>
                <p className="m-0 mt-1 text-sm text-slate-500">{frame.subtitle}</p>
              </div>
            )}
          </CarouselBanner>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>Fully headless</h2>
          <p style={{ opacity: 0.7, fontSize: 14 }}>
            Slots with your own children: the shell still labels the ad, tracks the
            impression and owns the close button.
          </p>
          <CustomBanner
            id="u-custom"
            unstyled
            dismissible
            classNames={{ root: "relative overflow-hidden rounded-3xl bg-amber-100 p-8" }}
          >
            <CustomBanner.Body className="max-w-md">
              <CustomBanner.Title className="m-0 text-3xl font-black tracking-tight text-amber-950">
                Bring your own everything.
              </CustomBanner.Title>
              <CustomBanner.Subtitle className="mt-2 text-amber-900/80">
                No package classes were used in the making of this banner.
              </CustomBanner.Subtitle>
            </CustomBanner.Body>
            <CustomBanner.CTA
              label="Nice"
              href="#"
              className="mt-5 inline-flex rounded-xl bg-amber-950 px-5 py-3 text-sm font-semibold text-amber-50 no-underline"
            />
            <CustomBanner.Close className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-amber-950/10 text-amber-950" />
          </CustomBanner>
        </section>
      </div>
    </main>
  );
}
