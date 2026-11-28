import type { CSSProperties } from "react";
import type { SizePreset } from "../types/ad";

/**
 * Dimensions for each named ad-size preset. Width × height in pixels, plus a
 * default flex direction (vertical for tall presets like `halfpage`).
 *
 * Sources:
 *  - `leaderboard`: 930×180 (super-leaderboard, the inkwell large size)
 *  - `leaderboard-728`: IAB 728×90 (the classic top-of-page strip)
 *  - `billboard`: IAB 970×250
 *  - `social`: 1200×628 (Open Graph / LinkedIn share image standard)
 *  - `halfpage`: IAB 300×600 (half-page / wide skyscraper)
 *  - `skyscraper`: IAB 160×600
 *  - `medium-rectangle`: IAB 300×250 (the most-bought display unit)
 *  - `large-rectangle`: IAB 336×280
 *  - `banner`: IAB 468×60 (classic banner)
 *  - `mobile-banner`: IAB 320×50
 *  - `fullwidth-strip`: 100% × 72px (sticky promo bar)
 *  - `sm | md | lg`: content-driven min-heights
 */
export interface SizeMeta {
  width?: string;
  height?: string;
  minHeight?: string;
  flexDirection?: "row" | "column";
  /** Whether the preset implies a fixed corner-radius (e.g. `fullwidth-strip` → 0). */
  borderRadius?: string;
}

export const SIZE_PRESETS: Readonly<Record<SizePreset, SizeMeta>> = {
  sm: { minHeight: "56px" },
  md: { minHeight: "72px" },
  lg: { minHeight: "96px" },
  leaderboard: { width: "930px", height: "180px" },
  "leaderboard-728": { width: "728px", height: "90px" },
  billboard: { width: "970px", height: "250px" },
  social: { width: "1200px", height: "628px", flexDirection: "column" },
  halfpage: { width: "300px", height: "600px", flexDirection: "column" },
  skyscraper: { width: "160px", height: "600px", flexDirection: "column" },
  "medium-rectangle": { width: "300px", height: "250px", flexDirection: "column" },
  "large-rectangle": { width: "336px", height: "280px", flexDirection: "column" },
  banner: { width: "468px", minHeight: "60px" },
  "mobile-banner": { width: "320px", minHeight: "50px" },
  "fullwidth-strip": {
    width: "100%",
    minHeight: "72px",
    borderRadius: "0",
  },
} as const;

export function getSizeMeta(preset: SizePreset | undefined): SizeMeta | undefined {
  if (!preset) return undefined;
  return SIZE_PRESETS[preset];
}

/**
 * Inline styles that reserve a preset's box **before any stylesheet is
 * applied**.
 *
 * This is the layout-shift fix. The package stylesheet is injected by the
 * runtime (or loaded as a separate file), so on a server-rendered page the
 * browser's very first paint can happen before those rules exist. Without
 * reserved dimensions an `halfpage` ad paints as a zero-height block and
 * then snaps to 600px, shoving the page down — the "initial drift".
 *
 * Inline styles travel in the SSR HTML itself, so they always apply on that
 * first paint. The stylesheet then layers typography and decoration on top
 * without changing the box.
 *
 * Fixed-pixel presets also get `maxWidth: 100%` so a 930px leaderboard never
 * overflows a narrow viewport while unstyled.
 */
export function getReservationStyle(
  preset: SizePreset | undefined,
  options: { width?: string } = {},
): CSSProperties | undefined {
  const meta = getSizeMeta(preset);
  if (!meta) return undefined;

  const style: CSSProperties = {};

  // An explicit `width` prop owns the horizontal axis; the preset keeps the
  // vertical reservation so the height is still correct on first paint.
  if (meta.width && !options.width) {
    style.width = meta.width;
    if (meta.width !== "100%") style.maxWidth = "100%";
  }
  if (meta.height) {
    // `height` + `maxWidth: 100%` would distort fixed presets on narrow
    // screens, so express the box as an aspect ratio when both axes are
    // known: the height then scales with the clamped width instead of
    // overflowing, and the reserved area stays proportional.
    if (meta.width && meta.width !== "100%") {
      const w = parseFloat(meta.width);
      const h = parseFloat(meta.height);
      if (Number.isFinite(w) && Number.isFinite(h) && h > 0) {
        style.aspectRatio = `${w} / ${h}`;
        style.maxHeight = meta.height;
      } else {
        style.height = meta.height;
      }
    } else {
      style.height = meta.height;
    }
  }
  if (meta.minHeight) style.minHeight = meta.minHeight;
  if (meta.flexDirection) style.flexDirection = meta.flexDirection;

  return Object.keys(style).length > 0 ? style : undefined;
}
