import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PanelBanner } from "../components/PanelBanner";
import type { PanelSpec } from "../types/ad";

/**
 * The reference layout: a dark 728x90 strip divided into brand mark,
 * message, product shot and advertiser credit — one ad, four zones.
 */
const PANELS: PanelSpec[] = [
  { type: "logo", text: "GoDaddy", src: "/logo.svg", alt: "GoDaddy", width: "180px" },
  { type: "text", title: "Build, brand, and back your business.", flex: "1 1 auto" },
  {
    type: "media",
    media: { type: "image", src: "/shot.png", alt: "Site screenshot", width: 320, height: 90 },
    width: "260px",
    hideBelow: "md",
  },
  { type: "note", text: "Ricardo de Tomás", subtext: "9lives.es", width: "170px", divider: true },
];

describe("PanelBanner", () => {
  it("renders one element per panel, in order", () => {
    const { container } = render(<PanelBanner id="p1" panels={PANELS} />);
    const panels = container.querySelectorAll(".bba-panel");
    expect(panels).toHaveLength(4);
    expect(panels[0]).toHaveAttribute("data-bba-panel", "logo");
    expect(panels[1]).toHaveAttribute("data-bba-panel", "text");
    expect(panels[2]).toHaveAttribute("data-bba-panel", "media");
    expect(panels[3]).toHaveAttribute("data-bba-panel", "note");
  });

  it("renders each panel's content", () => {
    render(<PanelBanner id="p2" panels={PANELS} />);
    expect(screen.getByText("GoDaddy")).toBeInTheDocument();
    expect(screen.getByText("Build, brand, and back your business.")).toBeInTheDocument();
    expect(screen.getByAltText("Site screenshot")).toBeInTheDocument();
    expect(screen.getByText("Ricardo de Tomás")).toBeInTheDocument();
    expect(screen.getByText("9lives.es")).toBeInTheDocument();
  });

  it("defaults to the 728x90 strip and reserves its box", () => {
    render(<PanelBanner id="p3" panels={PANELS} />);
    const el = screen.getByRole("complementary");
    expect(el).toHaveAttribute("data-bba-size", "leaderboard-728");
    expect(el.style.aspectRatio).toBe("728 / 90");
  });

  it("gives media panels their intrinsic ratio so the strip never jumps", () => {
    render(<PanelBanner id="p4" panels={PANELS} />);
    expect(screen.getByAltText("Site screenshot").style.aspectRatio).toBe("320 / 90");
  });

  it("applies width, flex and background per panel", () => {
    const { container } = render(
      <PanelBanner
        id="p5"
        panels={[
          { type: "text", title: "A", width: "120px", bg: "#fff" },
          { type: "text", title: "B", flex: "2 1 0" },
        ]}
      />,
    );
    const [first, second] = Array.from(container.querySelectorAll<HTMLElement>(".bba-panel"));
    expect(first?.style.width).toBe("120px");
    expect(first?.style.background).toBe("rgb(255, 255, 255)");
    expect(second?.style.flex).toBe("2 1 0px");
  });

  it("marks panels that should drop away on small screens", () => {
    const { container } = render(<PanelBanner id="p6" panels={PANELS} />);
    expect(container.querySelector('[data-bba-hide-below="md"]')).not.toBeNull();
  });

  it("adds dividers between panels when asked", () => {
    const { container } = render(
      <PanelBanner
        id="p7"
        dividers
        panels={[
          { type: "text", title: "A" },
          { type: "text", title: "B" },
          { type: "text", title: "C" },
        ]}
      />,
    );
    // Leading edge of the first panel is the banner's own edge — no divider.
    expect(container.querySelectorAll(".bba-panel--divider")).toHaveLength(2);
  });

  it("renders a CTA panel that reports clicks through the banner", () => {
    const onClick = vi.fn();
    render(
      <PanelBanner
        id="p8"
        onClick={onClick}
        panels={[{ type: "cta", cta: { label: "Get started", href: "/start" } }]}
      />,
    );
    screen.getByRole("link", { name: "Get started" }).click();
    expect(onClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p8", type: "PanelBanner" }),
      expect.anything(),
    );
  });

  it("accepts panels from a serializable config", () => {
    render(<PanelBanner id="p9" config={{ panels: [{ type: "text", title: "From JSON" }] }} />);
    expect(screen.getByText("From JSON")).toBeInTheDocument();
  });

  it("supports inline SVG logos", () => {
    const { container } = render(
      <PanelBanner
        id="p10"
        panels={[{ type: "logo", svg: "<svg><circle r='4'/></svg>", alt: "Mark" }]}
      />,
    );
    expect(container.querySelector(".bba-panel__logo-svg svg")).not.toBeNull();
    expect(screen.getByRole("img", { name: "Mark" })).toBeInTheDocument();
  });
});
