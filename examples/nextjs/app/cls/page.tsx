"use client";

import { useEffect, useState } from "react";
import { BannerAd, MediaBanner } from "beautiful-banner-ads";

/**
 * Layout-shift lab.
 *
 * The meter is the browser's own CLS: every `layout-shift` entry that was
 * not caused by user input, summed. Reload the page to measure again.
 *
 * Each row renders the same ad twice — once as the package renders it now,
 * and once the way an ad behaves when it only appears after hydration,
 * which is what a post-mount style injection or a post-mount storage check
 * gives you. The second column is the drift; the first is the fix.
 */

interface ShiftEntry {
  value: number;
  at: number;
  sources: string[];
}

function useLayoutShift() {
  const [score, setScore] = useState(0);
  const [entries, setEntries] = useState<ShiftEntry[]>([]);

  useEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;
    let total = 0;
    const observer = new PerformanceObserver((list) => {
      const batch: ShiftEntry[] = [];
      for (const raw of list.getEntries()) {
        const entry = raw as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources?: { node?: Node }[];
        };
        if (entry.hadRecentInput) continue;
        total += entry.value;
        batch.push({
          value: entry.value,
          at: Math.round(entry.startTime),
          sources: (entry.sources ?? [])
            .map((s) => {
              const node = s.node as HTMLElement | undefined;
              if (!node) return "unknown";
              const id = node.getAttribute?.("data-bba-id");
              return id ? `ad:${id}` : (node.tagName?.toLowerCase() ?? "node");
            })
            .slice(0, 3),
        });
      }
      if (batch.length) {
        setEntries((current) => [...current, ...batch]);
        setScore(total);
      }
    });
    try {
      observer.observe({ type: "layout-shift", buffered: true });
    } catch {
      /* Safari and Firefox do not implement the layout-shift entry type. */
    }
    return () => observer.disconnect();
  }, []);

  return { score, entries };
}

/**
 * Stands in for an ad that is not server-rendered: nothing occupies the
 * space until hydration finishes, then the ad appears and shoves whatever
 * is underneath it down the page.
 */
function AfterHydration({ children, delay = 600 }: { children: React.ReactNode; delay?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(id);
  }, [delay]);
  return mounted ? <>{children}</> : null;
}

function Column({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div style={{ flex: "1 1 340px", minWidth: 0 }}>
      <p className="section-label" style={{ marginTop: 0 }}>
        {title}
      </p>
      <p style={{ fontSize: 13, opacity: 0.7, margin: "0 0 12px" }}>{note}</p>
      <div style={{ border: "1px dashed color-mix(in srgb, CanvasText 22%, transparent)", padding: 12, borderRadius: 12 }}>
        {children}
      </div>
      <p style={{ fontSize: 13, opacity: 0.55, marginTop: 12 }}>
        Text below the ad. Watch this line while the page loads.
      </p>
    </div>
  );
}

export default function ClsLab() {
  const { score, entries } = useLayoutShift();
  const state = score === 0 ? "good" : score < 0.1 ? "good" : "bad";

  return (
    <main className="page" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <div className="stack">
        <section className="card">
          <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>Layout-shift lab</h1>
          <p style={{ margin: "0 0 20px", opacity: 0.75, maxWidth: 760 }}>
            Live Cumulative Layout Shift for this page, straight from{" "}
            <code className="mono">PerformanceObserver</code>. Google treats anything
            above 0.1 as needing work. Reload to measure a fresh load; throttle the
            network in DevTools to make the difference obvious.
          </p>
          <div className="metric" data-state={state}>
            {score.toFixed(4)}
          </div>
          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 4 }}>
            {entries.length === 0
              ? "No layout shift recorded on this load."
              : `${entries.length} shift ${entries.length === 1 ? "entry" : "entries"} recorded.`}
          </p>

          {entries.length > 0 && (
            <table className="counters" style={{ marginTop: 16, maxWidth: 560 }}>
              <thead>
                <tr>
                  <th>At</th>
                  <th>Value</th>
                  <th>Moved</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, i) => (
                  <tr key={i}>
                    <td className="mono">{entry.at}ms</td>
                    <td className="mono">{entry.value.toFixed(4)}</td>
                    <td className="mono">{entry.sources.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>1. A sized unit (300×250)</h2>
          <div className="row">
            <Column
              title="Reserved"
              note="Server-rendered with its box as inline styles. Occupies 300×250 from the first paint, before any stylesheet applies."
            >
              <BannerAd
                id="cls-reserved"
                size="medium-rectangle"
                eyebrow="Reserved"
                title="This box existed before the CSS did."
                cta={{ label: "Fine", href: "#" }}
              />
            </Column>
            <Column
              title="Appears after hydration"
              note="What you get when the ad only renders on the client. The space is zero, then suddenly 250px tall."
            >
              <AfterHydration>
                <BannerAd
                  id="cls-late"
                  size="medium-rectangle"
                  eyebrow="Late"
                  title="This one pushed the page."
                  cta={{ label: "Oops", href: "#" }}
                />
              </AfterHydration>
            </Column>
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>2. Media with and without dimensions</h2>
          <div className="row">
            <Column
              title="width + height given"
              note="The media spec carries intrinsic dimensions, so the browser reserves the aspect ratio before the asset arrives."
            >
              <MediaBanner
                id="cls-media-sized"
                media={{
                  type: "image",
                  src: "/screenshot-site.svg",
                  alt: "",
                  width: 320,
                  height: 180,
                }}
                title="Reserved by aspect-ratio"
                subtitle="No reflow when the image decodes."
              />
            </Column>
            <Column
              title="no dimensions"
              note="Without width/height the image is zero-high until it loads, then it is not."
            >
              <AfterHydration delay={900}>
                <MediaBanner
                  id="cls-media-unsized"
                  media={{ type: "image", src: "/screenshot-site.svg", alt: "" }}
                  title="Reflows on load"
                  subtitle="The classic source of ad-slot drift."
                />
              </AfterHydration>
            </Column>
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>3. Where the fixes live</h2>
          <ul style={{ lineHeight: 1.8, opacity: 0.85, maxWidth: 820 }}>
            <li>
              <strong>Stylesheet before first paint.</strong> This app renders{" "}
              <code className="mono">&lt;BannerStyles /&gt;</code> in the document head.
              Without it, the runtime injects the sheet during render rather than in an
              effect, which still beats the first paint.
            </li>
            <li>
              <strong>Boxes reserved inline.</strong> Size presets emit width and
              aspect-ratio as inline styles, which travel in the server HTML and apply
              with no CSS at all. Turn it off per banner with{" "}
              <code className="mono">reserve={"{false}"}</code>.
            </li>
            <li>
              <strong>Dismissals read synchronously.</strong> An ad the visitor already
              closed is known to be closed on the first client render, so it never
              paints and then disappears.
            </li>
            <li>
              <strong>Media reserves its ratio.</strong> Give{" "}
              <code className="mono">media.width</code> and{" "}
              <code className="mono">media.height</code> (or{" "}
              <code className="mono">aspectRatio</code>) and the slot is the right shape
              from the start.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
