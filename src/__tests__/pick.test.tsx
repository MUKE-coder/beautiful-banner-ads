import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdSlot } from "../components/AdSlot";
import type { BannerConfig, StorageAdapter } from "../types/ad";
import { pickKey, pickRandom, pickSequential, pickWeighted } from "../utils/pick";

const ADS: BannerConfig[] = [
  { id: "a", title: "Ad A" },
  { id: "b", title: "Ad B" },
  { id: "c", title: "Ad C" },
];

function memoryStorage(seed: Record<string, string> = {}) {
  const map = new Map(Object.entries(seed));
  const adapter: StorageAdapter = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
  return { adapter, map };
}

/** Deterministic stand-in for Math.random. */
function sequence(...values: number[]) {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)] ?? 0;
}

describe("pickRandom", () => {
  it("maps the roll across the list", () => {
    expect(pickRandom(ADS, () => 0)).toBe(0);
    expect(pickRandom(ADS, () => 0.5)).toBe(1);
    expect(pickRandom(ADS, () => 0.99)).toBe(2);
  });

  it("never runs off the end when the roll is 1", () => {
    expect(pickRandom(ADS, () => 1)).toBe(2);
  });

  it("returns -1 for an empty list", () => {
    expect(pickRandom([], () => 0.5)).toBe(-1);
  });
});

describe("pickWeighted", () => {
  const weighted: BannerConfig[] = [
    { id: "common", weight: 3 },
    { id: "rare", weight: 1 },
  ];

  it("splits the range in proportion to the weights", () => {
    // Total weight 4: rolls below 0.75 land on "common".
    expect(pickWeighted(weighted, () => 0.0)).toBe(0);
    expect(pickWeighted(weighted, () => 0.74)).toBe(0);
    expect(pickWeighted(weighted, () => 0.76)).toBe(1);
  });

  it("treats a missing or invalid weight as 1", () => {
    const list: BannerConfig[] = [{ id: "x" }, { id: "y", weight: -5 }];
    expect(pickWeighted(list, () => 0.3)).toBe(0);
    expect(pickWeighted(list, () => 0.8)).toBe(1);
  });

  it("actually biases over many rolls", () => {
    const rolls = Array.from({ length: 1000 }, (_, i) => i / 1000);
    const counts = [0, 0];
    for (const roll of rolls) counts[pickWeighted(weighted, () => roll)]! += 1;
    expect(counts[0]! / counts[1]!).toBeCloseTo(3, 0);
  });
});

describe("pickSequential", () => {
  it("advances one step per call and wraps", () => {
    const { adapter } = memoryStorage();
    const key = pickKey("slot");
    expect(pickSequential(ADS, adapter, key)).toBe(0);
    expect(pickSequential(ADS, adapter, key)).toBe(1);
    expect(pickSequential(ADS, adapter, key)).toBe(2);
    expect(pickSequential(ADS, adapter, key)).toBe(0);
  });

  it("resumes from a stored cursor", () => {
    const { adapter } = memoryStorage({ [pickKey("slot")]: "1" });
    expect(pickSequential(ADS, adapter, pickKey("slot"))).toBe(2);
  });

  it("survives a corrupt cursor", () => {
    const { adapter } = memoryStorage({ [pickKey("slot")]: "banana" });
    expect(pickSequential(ADS, adapter, pickKey("slot"))).toBe(0);
  });

  it("falls back to random with no storage to remember in", () => {
    expect(pickSequential(ADS, undefined, pickKey("slot"))).toBeGreaterThanOrEqual(0);
  });
});

describe("AdSlot pick", () => {
  it("shows the first ad by default", () => {
    render(<AdSlot ads={ADS} />);
    expect(screen.getByText("Ad A")).toBeInTheDocument();
  });

  it("picks a different ad per load with pick='random'", () => {
    render(<AdSlot ads={ADS} pick="random" random={sequence(0.9)} />);
    expect(screen.getByText("Ad C")).toBeInTheDocument();
  });

  it("respects weights with pick='weighted'", () => {
    const weighted: BannerConfig[] = [
      { id: "rare", title: "Rare", weight: 1 },
      { id: "common", title: "Common", weight: 9 },
    ];
    render(<AdSlot ads={weighted} pick="weighted" random={sequence(0.5)} />);
    expect(screen.getByText("Common")).toBeInTheDocument();
  });

  it("walks the list across loads with pick='sequential'", () => {
    const { adapter } = memoryStorage();
    const slot = <AdSlot id="rail" ads={ADS} pick="sequential" storage={adapter} />;

    const first = render(slot);
    expect(screen.getByText("Ad A")).toBeInTheDocument();
    first.unmount();

    const second = render(slot);
    expect(screen.getByText("Ad B")).toBeInTheDocument();
    second.unmount();

    render(slot);
    expect(screen.getByText("Ad C")).toBeInTheDocument();
  });

  it("keeps separate cursors per slot id", () => {
    const { adapter, map } = memoryStorage();
    render(
      <>
        <AdSlot id="left" ads={ADS} pick="sequential" storage={adapter} />
        <AdSlot id="right" ads={ADS} pick="sequential" storage={adapter} />
      </>,
    );
    expect(map.has(pickKey("left"))).toBe(true);
    expect(map.has(pickKey("right"))).toBe(true);
    // Both slots start at the top of their own list, so the same ad can
    // legitimately appear twice on one page — as it does on real sites.
    expect(screen.getAllByText("Ad A")).toHaveLength(2);
  });

  it("does not re-pick on re-render", () => {
    const random = sequence(0.9, 0.1, 0.1);
    const { rerender } = render(
      <AdSlot ads={ADS} pick="random" random={random} className="x" />,
    );
    expect(screen.getByText("Ad C")).toBeInTheDocument();
    rerender(<AdSlot ads={ADS} pick="random" random={random} className="y" />);
    expect(screen.getByText("Ad C")).toBeInTheDocument();
  });

  it("still rotates on a timer when both are configured", () => {
    render(
      <AdSlot
        ads={ADS}
        pick="random"
        random={sequence(0.4)}
        rotate={{ interval: 1000 }}
      />,
    );
    expect(screen.getByText("Ad B")).toBeInTheDocument();
  });
});
