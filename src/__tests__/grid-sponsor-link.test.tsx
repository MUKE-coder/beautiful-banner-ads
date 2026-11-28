import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BannerAd } from "../components/BannerAd";
import { GridBanner } from "../components/GridBanner";
import { MediaBanner } from "../components/MediaBanner";
import type { GridItem } from "../types/ad";

const ITEMS: GridItem[] = [
  { src: "/p1.png", alt: "Speaker", badge: "NEW", width: 300, height: 300 },
  { src: "/p2.png", alt: "Power bank", badge: "NEW" },
  { src: "/p3.png", alt: "Charger" },
  { src: "/p4.png", alt: "Lamp", href: "/shop/lamp", label: "Lamp", price: "$24" },
];

describe("GridBanner", () => {
  it("renders a tile per item with its flag", () => {
    const { container } = render(
      <GridBanner id="g1" items={ITEMS} title="Shop Online Today" />,
    );
    expect(container.querySelectorAll(".bba-grid__tile")).toHaveLength(4);
    expect(screen.getAllByText("NEW")).toHaveLength(2);
    expect(screen.getByText("Shop Online Today")).toBeInTheDocument();
  });

  it("gives each image its alt text and reserves known dimensions", () => {
    render(<GridBanner id="g2" items={ITEMS} />);
    const img = screen.getByAltText("Speaker");
    expect(img).toHaveAttribute("width", "300");
    expect(img).toHaveAttribute("height", "300");
  });

  it("makes only the tiles with an href into links", () => {
    render(<GridBanner id="g3" items={ITEMS} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/shop/lamp");
  });

  it("renders tile captions", () => {
    render(<GridBanner id="g4" items={ITEMS} />);
    expect(screen.getByText("Lamp")).toBeInTheDocument();
    expect(screen.getByText("$24")).toBeInTheDocument();
  });

  it("lays the grid out in the requested columns", () => {
    const { container } = render(<GridBanner id="g5" items={ITEMS} columns={3} gap="6px" />);
    const grid = container.querySelector(".bba-grid") as HTMLElement;
    expect(grid.style.gridTemplateColumns).toBe("repeat(3, minmax(0, 1fr))");
    expect(grid.style.gap).toBe("6px");
  });

  it("defaults to a half-page unit and reserves it", () => {
    render(<GridBanner id="g6" items={ITEMS} />);
    const el = screen.getByRole("complementary");
    expect(el).toHaveAttribute("data-bba-size", "halfpage");
    expect(el.style.aspectRatio).toBe("300 / 600");
  });

  it("takes its items from a serializable config", () => {
    render(<GridBanner id="g7" config={{ items: ITEMS, title: "From JSON" }} />);
    expect(screen.getByText("From JSON")).toBeInTheDocument();
  });
});

describe("sponsor credit", () => {
  it("renders the advertiser name", () => {
    render(<BannerAd id="s1" title="t" sponsor={{ name: "Ayne" }} />);
    expect(screen.getByText("Ayne")).toBeInTheDocument();
  });

  it("renders a prefix and a logo", () => {
    const { container } = render(
      <BannerAd
        id="s2"
        title="t"
        sponsor={{ name: "FreeConvert", prefix: "Made by", logo: "/fc.svg" }}
      />,
    );
    expect(screen.getByText("Made by")).toBeInTheDocument();
    const logo = container.querySelector(".bba-banner__sponsor-logo");
    expect(logo).toHaveAttribute("src", "/fc.svg");
    // Decorative: the name beside it already says who this is.
    expect(logo).toHaveAttribute("alt", "");
  });

  it("links when given an href", () => {
    render(<BannerAd id="s3" title="t" sponsor={{ name: "Ayne", href: "https://ayne.example" }} />);
    expect(screen.getByRole("link", { name: /Ayne/ })).toHaveAttribute(
      "href",
      "https://ayne.example",
    );
  });

  it("comes through config", () => {
    render(<BannerAd id="s4" config={{ title: "t", sponsor: { name: "Contabo" } }} />);
    expect(screen.getByText("Contabo")).toBeInTheDocument();
  });
});

describe("whole-banner link", () => {
  it("renders one stretched link labelled for screen readers", () => {
    render(<BannerAd id="l1" title="Clickable" href="/offer" ariaLabel="Advertisement: offer" />);
    const link = screen.getByRole("link", { name: "Advertisement: offer" });
    expect(link).toHaveAttribute("href", "/offer");
    expect(link.className).toContain("bba-banner__link");
  });

  it("takes a separate label when the banner label is generic", () => {
    render(<BannerAd id="l2" title="t" href="/offer" hrefLabel="See the October offer" />);
    expect(screen.getByRole("link", { name: "See the October offer" })).toBeInTheDocument();
  });

  it("adds rel=noopener for _blank", () => {
    render(<BannerAd id="l3" title="t" href="https://x.example" target="_blank" />);
    expect(screen.getByRole("link", { name: "Advertisement" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("reports a click through onClick", () => {
    const onClick = vi.fn();
    render(<BannerAd id="l4" title="t" href="/offer" onClick={onClick} />);
    fireEvent.click(screen.getByRole("link", { name: "Advertisement" }));
    expect(onClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: "l4", type: "BannerAd" }),
      expect.anything(),
    );
  });

  it("leaves the inner CTA and close button as their own controls", () => {
    render(
      <BannerAd
        id="l5"
        title="t"
        href="/banner"
        cta={{ label: "Buy", href: "/buy" }}
        dismissible
      />,
    );
    expect(screen.getByRole("link", { name: "Buy" })).toHaveAttribute("href", "/buy");
    expect(screen.getByRole("button", { name: "Dismiss ad" })).toBeInTheDocument();
  });

  it("is absent unless href is set", () => {
    render(<BannerAd id="l6" title="t" />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("full-bleed media", () => {
  it("fills the unit with the creative", () => {
    render(
      <MediaBanner
        id="fb1"
        fullBleed
        href="/promo"
        size="leaderboard-728"
        media={{ type: "image", src: "/fanta.png", alt: "Fanta", width: 728, height: 90 }}
      />,
    );
    const el = screen.getByRole("complementary");
    expect(el.className).toContain("bba-banner-media--bleed");
    expect(screen.getByAltText("Fanta")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/promo");
  });
});
