import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import { BannerAd } from "../components/BannerAd";
import { AdSlot } from "../components/AdSlot";
import { BannerStyles } from "../theme/BannerStyles";
import { STYLE_TAG_ID, __resetInjectStateForTests } from "../theme/inject-styles";
import { CustomBanner } from "../primitives/CustomBanner";
import { getReservationStyle } from "../utils/size-presets";
import type { StorageAdapter } from "../types/ad";

/**
 * These tests pin down the three things that made a banner shove the page
 * around on first load:
 *   1. styles arriving after the first paint,
 *   2. a sized ad painting at zero height before its CSS existed,
 *   3. an already-dismissed banner painting once and then vanishing.
 */
describe("layout stability", () => {
  beforeEach(() => {
    __resetInjectStateForTests();
  });

  it("reserves a preset's box as inline styles (applies before any stylesheet)", () => {
    render(<BannerAd id="r1" title="Reserved" size="halfpage" />);
    const el = screen.getByRole("complementary");
    // 300x600 expressed as a ratio so it scales down instead of overflowing.
    expect(el.style.width).toBe("300px");
    expect(el.style.aspectRatio).toBe("300 / 600");
    expect(el.style.maxHeight).toBe("600px");
  });

  it("reservation survives server rendering (it is in the HTML, not a stylesheet)", () => {
    const html = renderToStaticMarkup(
      <BannerAd id="r2" title="SSR" size="medium-rectangle" />,
    );
    expect(html).toContain("width:300px");
    expect(html).toContain("aspect-ratio:300 / 250");
  });

  it("keeps the explicit width prop and still reserves height", () => {
    const style = getReservationStyle("leaderboard", { width: "80%" });
    expect(style?.width).toBeUndefined();
    expect(style?.aspectRatio).toBe("930 / 180");
  });

  it("content-height presets only reserve a min-height", () => {
    expect(getReservationStyle("md")).toEqual({ minHeight: "72px" });
  });

  it("can be opted out of with reserve={false}", () => {
    render(<BannerAd id="r3" title="No reserve" size="halfpage" reserve={false} />);
    expect(screen.getByRole("complementary").style.width).toBe("");
  });

  it("AdSlot reserves the slot box so the page does not reflow when ads swap", () => {
    const { container } = render(
      <AdSlot size="medium-rectangle" ads={[{ id: "a", title: "A" }]} />,
    );
    const slot = container.querySelector(".bba-ad-slot") as HTMLElement;
    expect(slot.style.width).toBe("300px");
    expect(slot.style.aspectRatio).toBe("300 / 250");
  });

  it("injects the stylesheet during render, not in an effect", () => {
    // Server rendering never runs effects, so a style tag landing in the
    // document here proves the injection happens in the render pass — which
    // is what puts the CSS in front of the browser's first paint.
    expect(document.getElementById(STYLE_TAG_ID)).toBeNull();
    renderToStaticMarkup(<BannerAd id="r4" title="Inject" />);
    expect(document.getElementById(STYLE_TAG_ID)).not.toBeNull();
  });

  it("BannerStyles renders the sheet inline for SSR, with the id the injector checks", () => {
    const html = renderToStaticMarkup(<BannerStyles />);
    expect(html).toContain(`id="${STYLE_TAG_ID}"`);
    expect(html).toContain(".bba-root");
  });

  it("BannerStyles accepts a CSP nonce", () => {
    expect(renderToStaticMarkup(<BannerStyles nonce="abc123" />)).toContain('nonce="abc123"');
  });

  it("an already-dismissed banner never renders its children, not even once", () => {
    const store = new Map<string, string>([["bba-dismissed:seen", "1"]]);
    const storage: StorageAdapter = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => void store.set(k, v),
      removeItem: (k) => void store.delete(k),
    };

    let bodyRenders = 0;
    function Body() {
      bodyRenders += 1;
      return <CustomBanner.Title>Hello</CustomBanner.Title>;
    }

    render(
      <CustomBanner id="seen" dismissible storage={storage}>
        <Body />
      </CustomBanner>,
    );

    // A post-mount storage check would have rendered the body once and then
    // torn it down — a visible flash plus a reflow of everything below.
    expect(bodyRenders).toBe(0);
    expect(screen.queryByRole("complementary")).toBeNull();
  });
});
