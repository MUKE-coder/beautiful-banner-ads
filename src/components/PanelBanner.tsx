import { forwardRef, type CSSProperties, type ForwardedRef } from "react";
import { CustomBanner, type CustomBannerProps } from "../primitives/CustomBanner";
import { slotClass, useBannerContext } from "../primitives/banner-context";
import type { BrandColors, PanelSpec } from "../types/ad";
import { cn } from "../utils/cn";
import { MediaRenderer } from "./media-renderer";

export interface PanelBannerProps
  extends Omit<CustomBannerProps, "children" | "componentType" | "mediaPosition"> {
  /**
   * The segments, left to right. A served display strip is usually
   * `logo → message → product shot → advertiser`, and that is exactly what
   * this models: one ad made of several panels rather than one block of
   * text with a picture beside it.
   */
  panels?: readonly PanelSpec[];
  /** Brand palette applied to the whole strip. */
  brandColors?: BrandColors;
  /** Background for the strip itself (colour or gradient). */
  bg?: string;
  /** Hairline dividers between every panel. Per-panel `divider` still wins. */
  dividers?: boolean;
}

function panelStyle(panel: PanelSpec): CSSProperties {
  const style: CSSProperties = {};
  if (panel.width) {
    style.flex = `0 0 ${panel.width}`;
    style.width = panel.width;
  } else if (panel.flex) {
    style.flex = panel.flex;
  }
  if (panel.bg) style.background = panel.bg;
  if (panel.padding) style.padding = panel.padding;
  return style;
}

function PanelContent({ panel }: { panel: PanelSpec }) {
  const ctx = useBannerContext();

  switch (panel.type) {
    case "logo":
      return (
        <>
          {panel.svg && (
            <span
              className="bba-panel__logo-svg"
              style={{ height: panel.height ?? 28 }}
              aria-hidden={panel.alt ? undefined : true}
              {...(panel.alt ? { role: "img", "aria-label": panel.alt } : {})}
              dangerouslySetInnerHTML={{ __html: panel.svg }}
            />
          )}
          {panel.src && (
            <img
              className="bba-panel__logo"
              src={panel.src}
              alt={panel.alt ?? panel.text ?? ""}
              height={panel.height ?? 28}
              style={{ height: panel.height ?? 28 }}
              loading="lazy"
              decoding="async"
            />
          )}
          {panel.text && <span className="bba-panel__wordmark">{panel.text}</span>}
        </>
      );

    case "text":
      return (
        <>
          {panel.eyebrow && (
            <span className={slotClass(ctx, "bba-banner__eyebrow", "eyebrow")}>
              {panel.eyebrow}
            </span>
          )}
          {panel.title && (
            <p className={slotClass(ctx, "bba-banner__title", "title")}>{panel.title}</p>
          )}
          {panel.subtitle && (
            <p className={slotClass(ctx, "bba-banner__subtitle", "subtitle")}>{panel.subtitle}</p>
          )}
          {panel.finePrint && (
            <p className={slotClass(ctx, "bba-banner__fine-print", "finePrint")}>
              {panel.finePrint}
            </p>
          )}
        </>
      );

    case "media":
      return (
        <MediaRenderer
          media={panel.media}
          componentName="<PanelBanner>"
          className="bba-panel__media"
        />
      );

    case "cta":
      return <CustomBanner.CTA {...panel.cta} />;

    case "note":
      return (
        <>
          <span className="bba-panel__note">{panel.text}</span>
          {panel.subtext && <span className="bba-panel__note-sub">{panel.subtext}</span>}
        </>
      );

    default:
      return null;
  }
}

function deriveBrandVars(b: BrandColors | undefined): CSSProperties | undefined {
  if (!b) return undefined;
  const out: Record<string, string> = {};
  if (b.bg) out["--bba-brand-900"] = b.bg;
  if (b.primary) out["--bba-brand-700"] = b.primary;
  if (b.accent) {
    out["--bba-accent-500"] = b.accent;
    out["--bba-accent-600"] = b.accent;
  }
  if (b.text) out["--bba-on-brand"] = b.text;
  return out as CSSProperties;
}

function PanelBannerInner(
  props: PanelBannerProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const {
    panels,
    brandColors,
    bg,
    dividers,
    config,
    className,
    style,
    size,
    unstyled,
    ...customProps
  } = props;

  const mergedPanels = panels ?? config?.panels ?? [];
  const mergedSize = size ?? config?.size ?? "leaderboard-728";
  const brandVars = deriveBrandVars(brandColors ?? config?.brandColors);
  const background = bg ?? config?.bg;

  return (
    <CustomBanner
      ref={forwardedRef}
      componentType="PanelBanner"
      config={config}
      size={mergedSize}
      unstyled={unstyled}
      className={cn(!unstyled && "bba-banner-panels", className)}
      style={{
        ...brandVars,
        ...(background ? { background } : null),
        ...style,
      }}
      {...customProps}
    >
      {mergedPanels.map((panel, index) => (
        <div
          key={index}
          className={cn(
            "bba-panel",
            (panel.divider ?? (dividers && index > 0)) && "bba-panel--divider",
          )}
          data-bba-panel={panel.type}
          data-bba-panel-align={panel.align}
          data-bba-hide-below={panel.hideBelow}
          style={panelStyle(panel)}
        >
          <PanelContent panel={panel} />
        </div>
      ))}
      <CustomBanner.Close />
    </CustomBanner>
  );
}

/**
 * A strip ad built from side-by-side panels.
 *
 * Served display creatives are rarely one headline and a picture: they are
 * a row of zones — brand mark, message, product shot, advertiser credit —
 * each with its own background. `PanelBanner` makes that the shape of the
 * API, so a 728×90 strip can hold four distinct blocks and still collapse
 * sensibly on a phone (give the panels you can live without a `hideBelow`).
 */
const PanelBanner = forwardRef<HTMLDivElement, PanelBannerProps>(PanelBannerInner);
PanelBanner.displayName = "PanelBanner";

export { PanelBanner };
