import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BannerAd } from "../components/BannerAd";
import type { FrequencyRecord, StorageAdapter } from "../types/ad";
import {
  emptyRecord,
  freqKey,
  isAllowedByCap,
  parseRecord,
  readRecord,
} from "../utils/frequency";

const HOUR = 60 * 60 * 1000;

function memoryStorage(seed: Record<string, string> = {}) {
  const map = new Map(Object.entries(seed));
  const adapter: StorageAdapter = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
  return { adapter, map };
}

function record(patch: Partial<FrequencyRecord> = {}): FrequencyRecord {
  return { ...emptyRecord(), ...patch };
}

describe("isAllowedByCap", () => {
  const now = 1_700_000_000_000;

  it("allows everything when there is no cap", () => {
    expect(isAllowedByCap(record({ i: 999 }), undefined, now)).toBe(true);
  });

  it("stops at maxImpressions", () => {
    expect(isAllowedByCap(record({ i: 2 }), { maxImpressions: 3 }, now)).toBe(true);
    expect(isAllowedByCap(record({ i: 3 }), { maxImpressions: 3 }, now)).toBe(false);
  });

  it("stops at maxClicks", () => {
    expect(isAllowedByCap(record({ c: 1 }), { maxClicks: 1 }, now)).toBe(false);
  });

  it("holds the ad back until the Nth visit", () => {
    // v counts *previous* views, so this view is v + 1.
    expect(isAllowedByCap(record({ v: 1 }), { showAfterVisits: 3 }, now)).toBe(false);
    expect(isAllowedByCap(record({ v: 2 }), { showAfterVisits: 3 }, now)).toBe(true);
  });

  it("enforces a cooldown between showings", () => {
    expect(isAllowedByCap(record({ l: now - HOUR }), { cooldownHours: 6 }, now)).toBe(false);
    expect(isAllowedByCap(record({ l: now - 7 * HOUR }), { cooldownHours: 6 }, now)).toBe(true);
  });

  it("respects a dismissal for a while, then comes back", () => {
    expect(
      isAllowedByCap(record({ d: now - 2 * HOUR }), { hideAfterDismissHours: 24 }, now),
    ).toBe(false);
    expect(
      isAllowedByCap(record({ d: now - 48 * HOUR }), { hideAfterDismissHours: 24 }, now),
    ).toBe(true);
  });

  it("combines rules with AND", () => {
    const cap = { maxImpressions: 5, cooldownHours: 1 };
    expect(isAllowedByCap(record({ i: 1, l: now - 2 * HOUR }), cap, now)).toBe(true);
    expect(isAllowedByCap(record({ i: 1, l: now - 10 }), cap, now)).toBe(false);
  });

  it("never blocks on a zero timestamp (the ad has never been shown)", () => {
    expect(isAllowedByCap(record(), { cooldownHours: 48, hideAfterDismissHours: 48 }, now)).toBe(
      true,
    );
  });
});

describe("record parsing", () => {
  it("survives junk, missing fields and negatives", () => {
    expect(parseRecord(null)).toEqual(emptyRecord());
    expect(parseRecord("not json")).toEqual(emptyRecord());
    expect(parseRecord('"a string"')).toEqual(emptyRecord());
    expect(parseRecord('{"i":2}')).toEqual(record({ i: 2 }));
    expect(parseRecord('{"i":-5}')).toEqual(emptyRecord());
  });
});

describe("capped banners", () => {
  it("shows while under the cap and counts the impression", async () => {
    const { adapter, map } = memoryStorage();
    render(
      <BannerAd
        id="cap1"
        title="Still showing"
        storage={adapter}
        frequency={{ maxImpressions: 2 }}
      />,
    );
    expect(screen.getByText("Still showing")).toBeInTheDocument();
    // The jsdom IntersectionObserver mock reports an immediate intersection.
    await waitFor(() => expect(readRecord(adapter, freqKey("cap1")).i).toBe(1));
    expect(map.has(freqKey("cap1"))).toBe(true);
  });

  it("hides once the impression cap is reached", () => {
    const { adapter } = memoryStorage({
      [freqKey("cap2")]: JSON.stringify(record({ i: 3 })),
    });
    render(
      <BannerAd id="cap2" title="Enough" storage={adapter} frequency={{ maxImpressions: 3 }} />,
    );
    expect(screen.queryByText("Enough")).toBeNull();
  });

  it("does not vanish mid-view when its own impression reaches the cap", async () => {
    const { adapter } = memoryStorage({
      [freqKey("cap3")]: JSON.stringify(record({ i: 1 })),
    });
    render(
      <BannerAd id="cap3" title="Last look" storage={adapter} frequency={{ maxImpressions: 2 }} />,
    );
    await waitFor(() => expect(readRecord(adapter, freqKey("cap3")).i).toBe(2));
    // The verdict is taken once per mount — recording must not re-evaluate it.
    expect(screen.getByText("Last look")).toBeInTheDocument();
  });

  it("counts clicks and dismissals", async () => {
    const { adapter } = memoryStorage();
    render(
      <BannerAd
        id="cap4"
        title="Click me"
        cta={{ label: "Go" }}
        dismissible
        storage={adapter}
        frequency={{ maxClicks: 3 }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(readRecord(adapter, freqKey("cap4")).c).toBe(1));

    fireEvent.click(screen.getByRole("button", { name: "Dismiss ad" }));
    await waitFor(() => expect(readRecord(adapter, freqKey("cap4")).d).toBeGreaterThan(0));
  });

  it("counts each page view so showAfterVisits can ripen", async () => {
    const { adapter } = memoryStorage();
    const { unmount } = render(
      <BannerAd id="cap5" title="Not yet" storage={adapter} frequency={{ showAfterVisits: 2 }} />,
    );
    expect(screen.queryByText("Not yet")).toBeNull();
    await waitFor(() => expect(readRecord(adapter, freqKey("cap5")).v).toBe(1));
    unmount();

    render(
      <BannerAd id="cap5" title="Not yet" storage={adapter} frequency={{ showAfterVisits: 2 }} />,
    );
    expect(screen.getByText("Not yet")).toBeInTheDocument();
  });

  it("is inert without a storage adapter (nothing to remember with)", () => {
    render(<BannerAd id="cap6" title="Always" frequency={{ maxImpressions: 0 }} />);
    expect(screen.getByText("Always")).toBeInTheDocument();
  });

  it("never touches storage when no cap is configured", () => {
    const { adapter, map } = memoryStorage();
    render(<BannerAd id="cap7" title="Uncapped" storage={adapter} />);
    expect(map.has(freqKey("cap7"))).toBe(false);
  });
});
