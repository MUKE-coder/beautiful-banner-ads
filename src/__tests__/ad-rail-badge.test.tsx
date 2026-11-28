import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdRail } from "../components/AdRail";
import { BannerAd } from "../components/BannerAd";

describe("AdRail", () => {
  it("stacks ads in a labelled column with an inline reserved width", () => {
    render(
      <AdRail>
        <BannerAd id="r-a" title="Rail ad one" size="medium-rectangle" />
        <BannerAd id="r-b" title="Rail ad two" size="medium-rectangle" />
      </AdRail>,
    );
    const rail = screen.getByRole("group", { name: "Sponsored" });
    expect(rail.style.width).toBe("300px");
    expect(rail.style.gap).toBe("24px");
    expect(screen.getByText("Rail ad one")).toBeInTheDocument();
    expect(screen.getByText("Rail ad two")).toBeInTheDocument();
  });

  it("accepts numbers or CSS values for width, gap and top", () => {
    render(<AdRail width={336} gap="2rem" sticky top={80} ariaLabel="Promos" />);
    const rail = screen.getByRole("group", { name: "Promos" });
    expect(rail.style.width).toBe("336px");
    expect(rail.style.gap).toBe("2rem");
    expect(rail.style.top).toBe("80px");
    expect(rail).toHaveAttribute("data-bba-sticky", "true");
  });

  it("is not sticky unless asked", () => {
    render(<AdRail />);
    expect(screen.getByRole("group")).not.toHaveAttribute("data-bba-sticky");
  });

  it("marks the breakpoint below which the column is dropped", () => {
    render(<AdRail hideBelow="md" />);
    expect(screen.getByRole("group")).toHaveAttribute("data-bba-hide-below", "md");
  });

  it("is a group, not a landmark, so the ads inside stay the landmarks", () => {
    render(
      <AdRail>
        <BannerAd id="r-only" title="Only ad" />
      </AdRail>,
    );
    // One complementary landmark on the page: the ad, not the column.
    expect(screen.getAllByRole("complementary")).toHaveLength(1);
  });
});

describe("AdBadge", () => {
  it("is absent unless asked for", () => {
    render(<BannerAd id="b0" title="No badge" />);
    expect(screen.queryByRole("group", { name: "Ad information" })).toBeNull();
  });

  it("badge renders a plain disclosure marker", () => {
    render(<BannerAd id="b1" title="With badge" badge />);
    expect(screen.getByRole("group", { name: "Ad information" })).toBeInTheDocument();
    expect(screen.getByText("Ad")).toBeInTheDocument();
  });

  it("renders the info control as a link when given an href", () => {
    render(
      <BannerAd id="b2" title="t" badge={{ infoHref: "/why-ads", infoLabel: "Why this ad?" }} />,
    );
    const link = screen.getByRole("link", { name: "Why this ad?" });
    expect(link).toHaveAttribute("href", "/why-ads");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders info and options as buttons that fire handlers", () => {
    const onInfo = vi.fn();
    const onOptions = vi.fn();
    render(<BannerAd id="b3" title="t" badge={{ onInfo, onOptions }} />);

    fireEvent.click(screen.getByRole("button", { name: "Why this ad?" }));
    fireEvent.click(screen.getByRole("button", { name: "Ad options" }));
    expect(onInfo).toHaveBeenCalledTimes(1);
    expect(onOptions).toHaveBeenCalledTimes(1);
  });

  it("hides the options control when there is no handler for it", () => {
    render(<BannerAd id="b4" title="t" badge={{ infoHref: "/x" }} />);
    expect(screen.queryByRole("button", { name: "Ad options" })).toBeNull();
  });

  it("docks to the requested corner", () => {
    render(<BannerAd id="b5" title="t" badge={{ text: "Ad", placement: "bottom-left" }} />);
    expect(screen.getByRole("group", { name: "Ad information" })).toHaveAttribute(
      "data-bba-badge-placement",
      "bottom-left",
    );
  });

  it("comes through a serializable config", () => {
    render(<BannerAd id="b6" config={{ title: "t", badge: { text: "Sponsored" } }} />);
    expect(screen.getByText("Sponsored")).toBeInTheDocument();
  });
});
