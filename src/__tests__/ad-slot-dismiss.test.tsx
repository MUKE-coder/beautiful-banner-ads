import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdSlot } from "../components/AdSlot";
import { BannerAd } from "../components/BannerAd";
import type { BannerConfig } from "../types/ad";

const ADS: BannerConfig[] = [
  { id: "one", title: "Ad one", dismissible: true },
  { id: "two", title: "Ad two", dismissible: true },
  { id: "three", title: "Ad three", dismissible: true },
];

/** Dismiss the visible banner and let its exit animation finish. */
function dismissVisible() {
  fireEvent.click(screen.getByRole("button", { name: "Dismiss ad" }));
  act(() => {
    vi.advanceTimersByTime(400);
  });
}

describe("AdSlot dismissal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the next ad instead of an empty frame when one is dismissed", () => {
    render(<AdSlot ads={ADS} />);
    expect(screen.getByText("Ad one")).toBeInTheDocument();

    dismissVisible();

    // Previously the slot kept rendering the dismissed index and went blank.
    expect(screen.queryByText("Ad one")).toBeNull();
    expect(screen.getByText("Ad two")).toBeInTheDocument();
  });

  it("skips dismissed ads while rotating", () => {
    render(<AdSlot ads={ADS} rotate={{ interval: 1000 }} />);
    expect(screen.getByText("Ad one")).toBeInTheDocument();

    dismissVisible();
    expect(screen.getByText("Ad two")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Ad three")).toBeInTheDocument();

    // Wrapping around must land on "two", never back on the dismissed "one".
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Ad two")).toBeInTheDocument();
    expect(screen.queryByText("Ad one")).toBeNull();
  });

  it("stops rotating once only one ad is left", () => {
    render(<AdSlot ads={ADS} rotate={{ interval: 1000 }} />);
    dismissVisible();
    dismissVisible();
    expect(screen.getByText("Ad three")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("Ad three")).toBeInTheDocument();
  });

  it("renders nothing and reports exhaustion when every ad is dismissed", () => {
    const onExhausted = vi.fn();
    const { container } = render(<AdSlot ads={ADS} onExhausted={onExhausted} />);

    dismissVisible();
    dismissVisible();
    dismissVisible();

    expect(container.querySelector(".bba-banner")).toBeNull();
    expect(onExhausted).toHaveBeenCalledTimes(1);
  });

  it("tracks dismissals from children-as-function renderers", () => {
    render(
      <AdSlot ads={ADS}>{(config) => <BannerAd config={config} />}</AdSlot>,
    );
    expect(screen.getByText("Ad one")).toBeInTheDocument();
    dismissVisible();
    expect(screen.getByText("Ad two")).toBeInTheDocument();
  });

  it("gives ads without an id a stable identity so dismissals stick", () => {
    render(
      <AdSlot dismissible ads={[{ title: "No id A" }, { title: "No id B" }]} />,
    );
    dismissVisible();
    expect(screen.getByText("No id B")).toBeInTheDocument();
  });

  it("keeps the cycle callback firing correctly around a dismissed ad", () => {
    const onCycleComplete = vi.fn();
    render(
      <AdSlot ads={ADS} rotate={{ interval: 1000 }} onCycleComplete={onCycleComplete} />,
    );
    dismissVisible(); // "one" gone; showing "two"

    act(() => {
      vi.advanceTimersByTime(1000); // -> three
    });
    expect(onCycleComplete).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1000); // three -> two: a wrap
    });
    expect(onCycleComplete).toHaveBeenCalledTimes(1);
    expect(onCycleComplete.mock.calls[0]?.[0]).toMatchObject({
      cycleCount: 1,
      lastAd: { id: "three" },
      nextAd: { id: "two" },
    });
  });
});
