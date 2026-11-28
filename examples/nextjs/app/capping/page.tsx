"use client";

import { useEffect, useState } from "react";
import { BannerAd, createExpiringStorage, createForeverStorage } from "beautiful-banner-ads";

/**
 * Frequency capping is local by construction: the counters live in whatever
 * `StorageAdapter` you hand the banner, and the package never reaches for
 * storage on its own. This page shows the raw records so you can watch them
 * move, and reload to see the caps take effect.
 */

const CAPPED = [
  {
    id: "cap-impressions",
    title: "Seen three times, then gone.",
    subtitle: "maxImpressions: 3",
    frequency: { maxImpressions: 3 },
  },
  {
    id: "cap-cooldown",
    title: "Once an hour at most.",
    subtitle: "cooldownHours: 1",
    frequency: { cooldownHours: 1 },
  },
  {
    id: "cap-visits",
    title: "Not until your third visit.",
    subtitle: "showAfterVisits: 3",
    frequency: { showAfterVisits: 3 },
  },
  {
    id: "cap-dismiss",
    title: "Close me and I'll wait a day.",
    subtitle: "hideAfterDismissHours: 24",
    frequency: { hideAfterDismissHours: 24 },
    dismissible: true,
  },
  {
    id: "cap-session",
    title: "Twice per tab session.",
    subtitle: "maxImpressions: 2, perSession: true",
    frequency: { maxImpressions: 2, perSession: true },
  },
] as const;

function useCounters(tick: number) {
  const [rows, setRows] = useState<{ key: string; value: string }[]>([]);
  useEffect(() => {
    const collect = () => {
      const out: { key: string; value: string }[] = [];
      for (const store of [window.localStorage, window.sessionStorage]) {
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          if (!key) continue;
          if (!key.startsWith("bba-freq:") && !key.startsWith("bba-dismissed:")) continue;
          out.push({ key, value: store.getItem(key) ?? "" });
        }
      }
      setRows(out.sort((a, b) => a.key.localeCompare(b.key)));
    };
    collect();
    const id = setInterval(collect, 1000);
    return () => clearInterval(id);
  }, [tick]);
  return rows;
}

export default function Capping() {
  const [tick, setTick] = useState(0);
  const rows = useCounters(tick);

  const reset = () => {
    for (const store of [window.localStorage, window.sessionStorage]) {
      for (const key of Object.keys(store)) {
        if (key.startsWith("bba-freq:") || key.startsWith("bba-dismissed:")) {
          store.removeItem(key);
        }
      }
    }
    setTick((t) => t + 1);
    location.reload();
  };

  return (
    <main className="page" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <div className="stack">
        <section className="card">
          <h1 style={{ marginTop: 0, fontSize: 28 }}>Frequency caps</h1>
          <p style={{ opacity: 0.75, maxWidth: 760 }}>
            Reload this page a few times. Ads disappear as their caps are reached, and
            the counters below move. Everything here is in your own browser storage —
            no request leaves the page.
          </p>
          <button className="btn" onClick={reset}>
            Reset all counters and reload
          </button>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>Capped units</h2>
          <div className="stack">
            {CAPPED.map((ad) => (
              <div key={ad.id}>
                <p className="section-label" style={{ marginTop: 0 }}>
                  {ad.id} — <span className="mono">{ad.subtitle}</span>
                </p>
                <BannerAd
                  id={ad.id}
                  size="sm"
                  title={ad.title}
                  subtitle={ad.subtitle}
                  dismissible={"dismissible" in ad ? ad.dismissible : undefined}
                  cta={{ label: "Click (counts)", href: "#" }}
                  frequency={ad.frequency}
                  storage={createForeverStorage()}
                  badge
                />
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>Dismissal that expires</h2>
          <p style={{ opacity: 0.75 }}>
            <code className="mono">createExpiringStorage({"{ days: 7 }"})</code> — respect
            the &ldquo;not now&rdquo;, then ask again next week.
          </p>
          <BannerAd
            id="expiring-dismiss"
            size="sm"
            title="Close me; I come back in a week."
            dismissible
            storage={createExpiringStorage({ days: 7 })}
            cta={{ label: "Keep", href: "#" }}
          />
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>Stored counters</h2>
          {rows.length === 0 ? (
            <p className="mono" style={{ opacity: 0.55 }}>
              Nothing stored yet.
            </p>
          ) : (
            <table className="counters">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td className="mono">{row.key}</td>
                    <td className="mono">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 12 }}>
            <span className="mono">i</span> impressions · <span className="mono">c</span>{" "}
            clicks · <span className="mono">v</span> page views ·{" "}
            <span className="mono">l</span> last shown · <span className="mono">d</span>{" "}
            last dismissed
          </p>
        </section>
      </div>
    </main>
  );
}
