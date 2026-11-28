import type { CSSProperties } from "react";
import type { AnimationInput, AnimationName, Position } from "../types/ad";
import type { Corner } from "./layout";

export interface ResolvedAnimation {
  enter: AnimationName;
  exit: AnimationName;
  duration: number;
  delay: number;
}

/** `--bba-dur-base`, in ms. */
export const DEFAULT_ANIMATION_MS = 220;

interface AnimationContext {
  position?: Position;
  corner?: Corner;
  sticky?: boolean;
}

/**
 * Pick an entrance for a banner that didn't ask for a specific one.
 *
 * The rule is "come from where you live": a bar stuck to the bottom of the
 * viewport rises into place, a corner toast slides in from its own corner,
 * and anything else fades up a few pixels.
 */
function defaultEnter({ position, corner, sticky }: AnimationContext): AnimationName {
  if (position === "corner") {
    switch (corner ?? "bottom-right") {
      case "top-left":
      case "top-right":
        return "slide-down";
      default:
        return "slide-up";
    }
  }
  if (position === "top" && sticky) return "slide-down";
  if (position === "bottom" && sticky) return "slide-up";
  return "fade-up";
}

/**
 * Should a banner that never mentioned `animation` animate at all?
 *
 * Only overlays. A corner toast or a sticky bar genuinely *arrives* — it
 * was not there and now it is, and sliding in explains that. An inline
 * banner is part of the article: it was in the server HTML, the reader may
 * already be looking at it, and fading it in on hydration is motion the
 * page did not need. So inline and custom stay still unless asked.
 */
function animatesByDefault({ position, sticky }: AnimationContext): boolean {
  if (position === "corner") return true;
  return (position === "top" || position === "bottom") && !!sticky;
}

/**
 * Resolve the `animation` prop into concrete names and timings.
 *
 * Returns `null` when nothing should animate — the caller then renders no
 * animation attributes at all, which keeps the DOM clean and means a
 * reduced-motion visitor never downloads a frame of movement. (The
 * stylesheet also neutralises animations under `prefers-reduced-motion`;
 * this is the belt to that's braces, and it also skips the exit *delay* so
 * dismissal feels instant.)
 */
export function resolveAnimation(
  input: AnimationInput | undefined,
  context: AnimationContext,
  reducedMotion: boolean,
): ResolvedAnimation | null {
  if (reducedMotion) return null;
  if (input === false || input === "none") return null;
  if (input === undefined && !animatesByDefault(context)) return null;

  const spec = typeof input === "object" ? input : {};
  const named = typeof input === "string" ? input : undefined;

  const enter = named ?? spec.enter ?? defaultEnter(context);
  if (enter === "none") return null;

  return {
    enter,
    // Leaving reverses the entrance unless told otherwise, so a banner exits
    // the way it arrived.
    exit: spec.exit ?? enter,
    duration: spec.duration ?? DEFAULT_ANIMATION_MS,
    delay: spec.delay ?? 0,
  };
}

/**
 * Inline custom properties the stylesheet's animation rules read. Kept as
 * variables (not a full `animation` shorthand) so a consumer can still
 * override the animation in their own CSS without an `!important` fight.
 */
export function animationStyle(
  animation: ResolvedAnimation | null,
  phase: "enter" | "exit",
): CSSProperties | undefined {
  if (!animation) return undefined;
  const vars: Record<string, string> = {
    "--bba-anim-duration": `${animation.duration}ms`,
  };
  if (phase === "enter" && animation.delay > 0) {
    vars["--bba-anim-delay"] = `${animation.delay}ms`;
  }
  return vars as CSSProperties;
}
