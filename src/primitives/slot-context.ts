import { createContext, useContext } from "react";
import type { BannerClassNames, StorageAdapter } from "../types/ad";

/**
 * Slot-level cascade carrier for values that can't ride along inside a
 * serializable `BannerConfig` (like the `storage` adapter function). Any
 * `CustomBanner` rendered as a descendant of an `<AdSlot>` reads from
 * this context as a fallback when its own prop is undefined — so
 * children-as-function consumers like
 * `<AdSlot storage={s}>{(c) => <BrandedBanner config={c} />}</AdSlot>`
 * inherit the slot's adapter without re-stating it on every banner.
 *
 * Per-banner props always win when set.
 */
export interface SlotContextValue {
  storage?: StorageAdapter;
  /** Pre-resolved per-ad storage key (already includes the slot's prefix). */
  storageKey?: string;
  /** Cascaded `unstyled` flag. */
  unstyled?: boolean;
  /** Cascaded per-slot class names. */
  classNames?: BannerClassNames;
  /**
   * Called by a descendant banner when the visitor dismisses it, so a
   * rotating slot can drop that ad from the rotation instead of cycling
   * back to an empty frame.
   */
  onAdDismissed?: (adId: string) => void;
}

export const SlotContext = createContext<SlotContextValue | null>(null);

/** Read the slot context if present, `null` otherwise (banner used standalone). */
export function useSlotContext(): SlotContextValue | null {
  return useContext(SlotContext);
}
