import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AdSlot } from "../components/AdSlot";
import { BannerAd } from "../components/BannerAd";
import { BrandedBanner } from "../components/BrandedBanner";
import { CustomBanner } from "../primitives/CustomBanner";
import { STYLE_TAG_ID, __resetInjectStateForTests } from "../theme/inject-styles";

describe("unstyled mode", () => {
  beforeEach(() => {
    __resetInjectStateForTests();
  });

  it("emits no package classes on the root", () => {
    render(<BannerAd id="u1" title="Bring your own" unstyled />);
    const el = screen.getByRole("complementary");
    expect(el.className).toBe("");
  });

  it("does not inject the stylesheet", () => {
    render(<BannerAd id="u2" title="No CSS please" unstyled />);
    expect(document.getElementById(STYLE_TAG_ID)).toBeNull();
  });

  it("still injects for a normal banner (sanity check on the one above)", () => {
    render(<BannerAd id="u3" title="Styled" />);
    expect(document.getElementById(STYLE_TAG_ID)).not.toBeNull();
  });

  it("applies the host's classNames to every slot", () => {
    render(
      <BannerAd
        id="u4"
        title="Tailwind please"
        subtitle="sub"
        eyebrow="eye"
        finePrint="fine"
        cta={{ label: "Go", href: "/go" }}
        dismissible
        badge
        unstyled
        classNames={{
          root: "flex gap-4",
          body: "flex-1",
          title: "text-xl font-bold",
          subtitle: "text-sm",
          eyebrow: "uppercase",
          finePrint: "text-xs",
          cta: "rounded-full bg-black",
          close: "absolute top-2",
          badge: "opacity-60",
        }}
      />,
    );

    expect(screen.getByRole("complementary").className).toBe("flex gap-4");
    expect(screen.getByText("Tailwind please").className).toBe("text-xl font-bold");
    expect(screen.getByText("sub").className).toBe("text-sm");
    expect(screen.getByText("eye").className).toBe("uppercase");
    expect(screen.getByText("fine").className).toBe("text-xs");
    expect(screen.getByRole("link", { name: "Go" }).className).toBe("rounded-full bg-black");
    expect(screen.getByRole("button", { name: "Dismiss ad" }).className).toBe("absolute top-2");
    expect(screen.getByRole("group", { name: "Ad information" }).className).toBe("opacity-60");
  });

  it("keeps structure, roles and data attributes so hosts can still target them", () => {
    render(<BannerAd id="u5" title="t" size="leaderboard" position="corner" unstyled />);
    const el = screen.getByRole("complementary");
    expect(el).toHaveAttribute("aria-label", "Advertisement");
    expect(el).toHaveAttribute("data-bba-size", "leaderboard");
    expect(el).toHaveAttribute("data-bba-position", "corner");
  });

  it("omits inline sizing so host classes are not out-specified by inline styles", () => {
    render(<BannerAd id="u6" title="t" size="halfpage" unstyled />);
    expect(screen.getByRole("complementary").style.width).toBe("");
  });

  it("drops the branded gradient so the host's own background wins", () => {
    render(<BrandedBanner id="u7" title="t" unstyled />);
    expect(screen.getByRole("complementary").style.background).toBe("");
  });

  it("applies classNames to slot components used directly", () => {
    render(
      <CustomBanner id="u8" unstyled classNames={{ body: "my-body", media: "my-media" }}>
        <CustomBanner.Media>
          <span>m</span>
        </CustomBanner.Media>
        <CustomBanner.Body>
          <span>b</span>
        </CustomBanner.Body>
      </CustomBanner>,
    );
    expect(screen.getByText("b").parentElement?.className).toBe("my-body");
    expect(screen.getByText("m").parentElement?.className).toBe("my-media");
  });

  it("cascades from AdSlot to the ads it renders", () => {
    render(
      <AdSlot
        unstyled
        classNames={{ root: "slot-ad" }}
        ads={[{ id: "cascaded", title: "From slot" }]}
      />,
    );
    expect(screen.getByRole("complementary").className).toBe("slot-ad");
  });

  it("cascades through children-as-function too", () => {
    render(
      <AdSlot unstyled classNames={{ title: "fn-title" }} ads={[{ id: "f1", title: "Fn" }]}>
        {(config) => <BannerAd config={config} />}
      </AdSlot>,
    );
    expect(screen.getByText("Fn").className).toBe("fn-title");
  });
});
