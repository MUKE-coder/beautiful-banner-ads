import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BannerAd } from "../components/BannerAd";
import { DEFAULT_ANIMATION_MS, resolveAnimation } from "../utils/animation";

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

afterEach(() => {
  mockReducedMotion(false);
});

describe("resolveAnimation", () => {
  it("comes from the edge the banner lives on", () => {
    expect(resolveAnimation(undefined, { position: "bottom", sticky: true }, false)?.enter).toBe(
      "slide-up",
    );
    expect(resolveAnimation(undefined, { position: "top", sticky: true }, false)?.enter).toBe(
      "slide-down",
    );
    expect(
      resolveAnimation(undefined, { position: "corner", corner: "top-right" }, false)?.enter,
    ).toBe("slide-down");
    expect(
      resolveAnimation(undefined, { position: "corner", corner: "bottom-left" }, false)?.enter,
    ).toBe("slide-up");
    // Inline banners are part of the page, so they only animate on request.
    expect(resolveAnimation(undefined, { position: "inline" }, false)).toBeNull();
    expect(resolveAnimation(true, { position: "inline" }, false)?.enter).toBe("fade-up");
  });

  it("leaves a non-overlay banner alone unless asked", () => {
    expect(resolveAnimation(undefined, {}, false)).toBeNull();
    expect(resolveAnimation(undefined, { position: "top" }, false)).toBeNull();
    expect(resolveAnimation(undefined, { position: "top", sticky: true }, false)).not.toBeNull();
  });

  it("exits the way it entered unless told otherwise", () => {
    expect(resolveAnimation("zoom", {}, false)).toMatchObject({ enter: "zoom", exit: "zoom" });
    expect(resolveAnimation({ enter: "fade", exit: "slide-up" }, {}, false)).toMatchObject({
      enter: "fade",
      exit: "slide-up",
    });
  });

  it("is disabled by false, by 'none', and by reduced motion", () => {
    expect(resolveAnimation(false, {}, false)).toBeNull();
    expect(resolveAnimation("none", {}, false)).toBeNull();
    expect(resolveAnimation({ enter: "none" }, {}, false)).toBeNull();
    expect(resolveAnimation("zoom", {}, true)).toBeNull();
  });

  it("defaults the duration to the motion token", () => {
    expect(resolveAnimation(true, {}, false)?.duration).toBe(DEFAULT_ANIMATION_MS);
    expect(resolveAnimation({ duration: 500 }, {}, false)?.duration).toBe(500);
  });
});

describe("banner animation", () => {
  it("marks the entrance on the element", () => {
    render(<BannerAd id="a1" title="Hello" position="corner" corner="bottom-right" />);
    const el = screen.getByRole("complementary");
    expect(el).toHaveAttribute("data-bba-anim", "slide-up");
    expect(el).toHaveAttribute("data-bba-anim-phase", "enter");
    expect(el.style.getPropertyValue("--bba-anim-duration")).toBe("220ms");
  });

  it("plays the exit before unmounting, then unmounts", async () => {
    render(<BannerAd id="a2" title="Bye" dismissible animation={{ enter: "fade", duration: 30 }} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss ad" }));
    expect(screen.getByRole("complementary")).toHaveAttribute("data-bba-anim-phase", "exit");
    await waitFor(() => expect(screen.queryByRole("complementary")).toBeNull());
  });

  it("honours a custom delay", () => {
    render(<BannerAd id="a3" title="Late" animation={{ enter: "fade", delay: 400 }} />);
    expect(
      screen.getByRole("complementary").style.getPropertyValue("--bba-anim-delay"),
    ).toBe("400ms");
  });

  it("emits no animation attributes under prefers-reduced-motion", () => {
    mockReducedMotion(true);
    render(<BannerAd id="a4" title="Still" position="corner" />);
    const el = screen.getByRole("complementary");
    expect(el).not.toHaveAttribute("data-bba-anim");
    expect(el).not.toHaveAttribute("data-bba-anim-phase");
  });

  it("dismisses instantly under reduced motion (no exit delay to wait out)", () => {
    mockReducedMotion(true);
    const onClose = vi.fn();
    render(<BannerAd id="a5" title="Gone" dismissible onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss ad" }));
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(onClose).toHaveBeenCalled();
  });

  it("can be turned off per banner", () => {
    render(<BannerAd id="a6" title="Plain" animation={false} />);
    expect(screen.getByRole("complementary")).not.toHaveAttribute("data-bba-anim");
  });

  it("reads an animation out of a config object", () => {
    render(<BannerAd id="a7" config={{ title: "Cfg", animation: "zoom" }} />);
    expect(screen.getByRole("complementary")).toHaveAttribute("data-bba-anim", "zoom");
  });
});
