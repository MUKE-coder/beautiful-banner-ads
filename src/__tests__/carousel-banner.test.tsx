import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CarouselBanner } from "../components/CarouselBanner";
import type { BannerConfig } from "../types/ad";

const FRAMES: BannerConfig[] = [
  { id: "f1", title: "First message", cta: { label: "One", href: "/1" } },
  { id: "f2", title: "Second message", cta: { label: "Two", href: "/2" } },
  { id: "f3", title: "Third message" },
];

function activeFrame(container: HTMLElement): string | null {
  const el = container.querySelector('.bba-carousel__frame[data-bba-active="true"]');
  return el?.textContent ?? null;
}

function mockReducedMotion(reduce: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: reduce && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

describe("CarouselBanner", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    mockReducedMotion(false);
  });

  it("renders every frame but marks only one active", () => {
    const { container } = render(
      <CarouselBanner id="c1" frames={FRAMES} interval={1000} />,
    );
    expect(container.querySelectorAll(".bba-carousel__frame")).toHaveLength(3);
    expect(activeFrame(container)).toContain("First message");
  });

  it("advances on the interval and wraps", () => {
    const { container } = render(
      <CarouselBanner id="c2" frames={FRAMES} interval={1000} />,
    );
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeFrame(container)).toContain("Second message");
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeFrame(container)).toContain("Third message");
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeFrame(container)).toContain("First message");
  });

  it("keeps one box: the banner element never changes between frames", () => {
    const { container } = render(
      <CarouselBanner id="c3" frames={FRAMES} interval={1000} size="medium-rectangle" />,
    );
    const before = screen.getByRole("complementary");
    act(() => void vi.advanceTimersByTime(1000));
    // Same element, same reserved box — this is why the page cannot shift
    // when the message changes.
    expect(screen.getByRole("complementary")).toBe(before);
    expect(before.style.aspectRatio).toBe("300 / 250");
    expect(container.querySelectorAll(".bba-carousel__frame")).toHaveLength(3);
  });

  it("hides inactive frames from assistive tech", () => {
    const { container } = render(<CarouselBanner id="c4" frames={FRAMES} interval={1000} />);
    const frames = Array.from(container.querySelectorAll(".bba-carousel__frame"));
    expect(frames[0]).not.toHaveAttribute("aria-hidden");
    expect(frames[1]).toHaveAttribute("aria-hidden", "true");
    expect(frames[2]).toHaveAttribute("aria-hidden", "true");
  });

  it("offers dots that jump to a frame", () => {
    const { container } = render(<CarouselBanner id="c5" frames={FRAMES} interval={1000} />);
    const dots = screen.getAllByRole("tab");
    expect(dots).toHaveLength(3);
    fireEvent.click(dots[2]!);
    expect(activeFrame(container)).toContain("Third message");
    expect(dots[2]).toHaveAttribute("aria-selected", "true");
  });

  it("names the dots after the frame they show", () => {
    render(<CarouselBanner id="c6" frames={FRAMES} interval={1000} />);
    expect(screen.getByRole("tab", { name: "Show: Second message" })).toBeInTheDocument();
  });

  it("pauses while hovered and resumes on leave", () => {
    const { container } = render(<CarouselBanner id="c7" frames={FRAMES} interval={1000} />);
    const carousel = container.querySelector(".bba-carousel") as HTMLElement;

    fireEvent.mouseEnter(carousel);
    act(() => void vi.advanceTimersByTime(3000));
    expect(activeFrame(container)).toContain("First message");

    fireEvent.mouseLeave(carousel);
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeFrame(container)).toContain("Second message");
  });

  it("does not auto-advance under reduced motion, but dots still work", () => {
    mockReducedMotion(true);
    const { container } = render(<CarouselBanner id="c8" frames={FRAMES} interval={1000} />);
    act(() => void vi.advanceTimersByTime(5000));
    expect(activeFrame(container)).toContain("First message");

    fireEvent.click(screen.getAllByRole("tab")[1]!);
    expect(activeFrame(container)).toContain("Second message");
  });

  it("reports frame changes", () => {
    const onFrameChange = vi.fn();
    render(
      <CarouselBanner id="c9" frames={FRAMES} interval={1000} onFrameChange={onFrameChange} />,
    );
    act(() => void vi.advanceTimersByTime(1000));
    expect(onFrameChange).toHaveBeenCalledWith(1, expect.objectContaining({ id: "f2" }));
  });

  it("accepts a custom frame renderer", () => {
    const { container } = render(
      <CarouselBanner id="c10" frames={FRAMES} interval={1000}>
        {(frame, index, active) => (
          <span data-testid={`frame-${index}`} data-active={active}>
            custom {frame.title}
          </span>
        )}
      </CarouselBanner>,
    );
    expect(screen.getByTestId("frame-0")).toHaveAttribute("data-active", "true");
    expect(activeFrame(container)).toContain("custom First message");
  });

  it("stays still with a single frame", () => {
    const { container } = render(
      <CarouselBanner id="c11" frames={[FRAMES[0]!]} interval={500} />,
    );
    act(() => void vi.advanceTimersByTime(5000));
    expect(activeFrame(container)).toContain("First message");
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
  });
});
