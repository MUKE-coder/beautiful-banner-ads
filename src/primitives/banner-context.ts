import { createContext, useContext } from "react";
import type { AdMeta, BannerClassNames, OnClick } from "../types/ad";

export interface BannerContextValue {
  adMeta: AdMeta;
  dismiss: () => void;
  dismissible: boolean;
  /** Banner-level click handler. Slot CTAs forward their event through this. */
  onClick?: OnClick;
  /**
   * Render structure and behaviour but none of the package's own classes,
   * so the host supplies every style. Slots read this so they stay
   * class-free too.
   */
  unstyled: boolean;
  /** Per-slot class names supplied by the host. */
  classNames?: BannerClassNames;
}

export const BannerContext = createContext<BannerContextValue | null>(null);

/** Read the context if present, return `null` otherwise (for standalone slots). */
export function useBannerContext(): BannerContextValue | null {
  return useContext(BannerContext);
}

/**
 * Class-name helper for slot components: drops the package's default class
 * when the enclosing banner is `unstyled`, then appends the host's slot
 * class and any local `className`, in that order, so the host always wins
 * the cascade.
 */
export function slotClass(
  ctx: BannerContextValue | null,
  defaultClass: string,
  slot: keyof BannerClassNames,
  className?: string,
): string {
  const parts: (string | undefined | false)[] = [
    !ctx?.unstyled && defaultClass,
    ctx?.classNames?.[slot],
    className,
  ];
  return parts.filter(Boolean).join(" ");
}
