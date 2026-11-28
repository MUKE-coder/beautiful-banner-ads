import type { CSSProperties, ReactNode } from "react";
import { useInjectStyles } from "../hooks/useInjectStyles";
import { cn } from "../utils/cn";

export interface AdRailProps {
  /** Which side of the content the rail sits on. Only affects sticky alignment. */
  side?: "left" | "right";
  /**
   * Column width. Accepts a number (px) or any CSS width.
   * Default `"300px"` — the width of the standard rectangle units.
   */
  width?: number | string;
  /** Gap between stacked ads. Number = px. Default `24`. */
  gap?: number | string;
  /** Stick the rail to the viewport as the page scrolls. */
  sticky?: boolean;
  /** Offset from the top when sticky. Number = px. Default `24`. */
  top?: number | string;
  /** Hide the whole rail below this breakpoint — phones have no side column. */
  hideBelow?: "sm" | "md" | "lg";
  /**
   * Accessible label for the column. Default `"Sponsored"`.
   *
   * The rail is a labelled *group*, not a landmark: each banner inside it
   * is already a `complementary` landmark, and nesting landmarks makes a
   * screen reader's landmark list read like a hall of mirrors.
   */
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function size(value: number | string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return typeof value === "number" ? `${value}px` : value;
}

/**
 * A column that stacks several ad units, the way a content site runs
 * rectangles down its sidebar.
 *
 * It exists so the common layout isn't hand-rolled every time: fixed
 * column width, consistent gaps, optional sticky behaviour, and one
 * breakpoint switch to drop the whole column on small screens instead of
 * letting 300px units squeeze the article.
 *
 * The width is applied inline, so the column reserves its space on the
 * first paint — the page's main content never reflows once the ads mount.
 */
export function AdRail({
  side = "right",
  width,
  gap,
  sticky = false,
  top,
  hideBelow,
  ariaLabel = "Sponsored",
  className,
  style,
  children,
}: AdRailProps) {
  useInjectStyles();

  return (
    <div
      role="group"
      className={cn("bba-root", "bba-ad-rail", className)}
      data-bba-rail-side={side}
      data-bba-sticky={sticky ? "true" : undefined}
      data-bba-hide-below={hideBelow}
      aria-label={ariaLabel}
      style={{
        width: size(width, "300px"),
        gap: size(gap, "24px"),
        ...(sticky ? { top: size(top, "24px") } : null),
        ...style,
      }}
    >
      {children}
    </div>
  );
}
AdRail.displayName = "AdRail";
