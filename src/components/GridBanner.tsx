import { forwardRef, type CSSProperties, type ForwardedRef } from "react";
import { CustomBanner, type CustomBannerProps } from "../primitives/CustomBanner";
import { slotClass, useBannerContext } from "../primitives/banner-context";
import type { CTA, GridItem } from "../types/ad";
import { cn } from "../utils/cn";

export interface GridBannerProps
  extends Omit<CustomBannerProps, "children" | "componentType" | "mediaPosition"> {
  /** The product tiles. */
  items?: readonly GridItem[];
  /** Headline under the grid, e.g. `"Shop Online Today"`. */
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  /** Optional button under the headline. The whole unit is usually the link. */
  cta?: CTA;
  /** Tiles per row. Default `2`. */
  columns?: number;
  /** Gap between tiles, any CSS length. Default `"2px"` — a tight catalogue grid. */
  gap?: string;
  /** Tile aspect ratio. Default `"1 / 1"`. */
  ratio?: string;
}

function Tile({ item, ratio }: { item: GridItem; ratio: string }) {
  const image = (
    <>
      <img
        className="bba-grid__img"
        src={item.src}
        alt={item.alt ?? ""}
        width={item.width}
        height={item.height}
        loading="lazy"
        decoding="async"
        style={item.fit ? { objectFit: item.fit } : undefined}
      />
      {item.badge && <span className="bba-grid__badge">{item.badge}</span>}
      {(item.label ?? item.price) && (
        <span className="bba-grid__caption">
          {item.label && <span className="bba-grid__label">{item.label}</span>}
          {item.price && <span className="bba-grid__price">{item.price}</span>}
        </span>
      )}
    </>
  );

  // A tile with its own href is a real link; the rest are decoration
  // inside whatever link wraps the banner.
  if (item.href) {
    return (
      <a className="bba-grid__tile" href={item.href} style={{ aspectRatio: ratio }}>
        {image}
      </a>
    );
  }
  return (
    <span className="bba-grid__tile" style={{ aspectRatio: ratio }}>
      {image}
    </span>
  );
}

function GridBannerInner(
  props: GridBannerProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const {
    items,
    title,
    subtitle,
    eyebrow,
    cta,
    columns = 2,
    gap = "2px",
    ratio = "1 / 1",
    config,
    className,
    size,
    unstyled,
    ...customProps
  } = props;

  const mergedItems = items ?? config?.items ?? [];
  const mergedTitle = title ?? config?.title;
  const mergedSubtitle = subtitle ?? config?.subtitle;
  const mergedEyebrow = eyebrow ?? config?.eyebrow;
  const mergedCta = cta ?? config?.cta;
  const mergedSize = size ?? config?.size ?? "halfpage";

  const gridStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap,
  };

  return (
    <CustomBanner
      ref={forwardedRef}
      componentType="GridBanner"
      config={config}
      size={mergedSize}
      unstyled={unstyled}
      className={cn(!unstyled && "bba-banner-grid", className)}
      {...customProps}
    >
      <GridBody
        items={mergedItems}
        ratio={ratio}
        gridStyle={gridStyle}
        title={mergedTitle}
        subtitle={mergedSubtitle}
        eyebrow={mergedEyebrow}
        cta={mergedCta}
      />
      <CustomBanner.Close />
    </CustomBanner>
  );
}

function GridBody({
  items,
  ratio,
  gridStyle,
  title,
  subtitle,
  eyebrow,
  cta,
}: {
  items: readonly GridItem[];
  ratio: string;
  gridStyle: CSSProperties;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  cta?: CTA;
}) {
  const ctx = useBannerContext();
  return (
    <>
      {items.length > 0 && (
        <div className={slotClass(ctx, "bba-grid", "grid")} style={gridStyle}>
          {items.map((item, index) => (
            <Tile key={item.href ?? item.src ?? index} item={item} ratio={ratio} />
          ))}
        </div>
      )}
      {(eyebrow ?? title ?? subtitle) && (
        <div className={slotClass(ctx, "bba-banner__body", "body")}>
          {eyebrow && (
            <span className={slotClass(ctx, "bba-banner__eyebrow", "eyebrow")}>{eyebrow}</span>
          )}
          {title && <p className={slotClass(ctx, "bba-banner__title", "title")}>{title}</p>}
          {subtitle && (
            <p className={slotClass(ctx, "bba-banner__subtitle", "subtitle")}>{subtitle}</p>
          )}
        </div>
      )}
      {cta && <CustomBanner.CTA {...cta} />}
    </>
  );
}

/**
 * A catalogue creative: a grid of product shots with corner flags, a
 * headline underneath and the advertiser's name.
 *
 * This is the format a shop runs when the products *are* the message —
 * nobody reads a headline about a tote bag, they look at the tote bag. Pair
 * it with `href` on the banner so the whole tile block is one click target,
 * or give individual tiles their own `href` to send each product somewhere
 * different.
 */
const GridBanner = forwardRef<HTMLDivElement, GridBannerProps>(GridBannerInner);
GridBanner.displayName = "GridBanner";

export { GridBanner };
