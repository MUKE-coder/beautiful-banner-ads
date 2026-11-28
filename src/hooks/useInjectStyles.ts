import { injectStyles } from "../theme/inject-styles";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

/**
 * Auto-injects the package stylesheet. Idempotent and SSR-safe.
 *
 * The injection runs **during render**, not in an effect. That ordering is
 * the point: an effect runs after the browser has already painted the
 * freshly committed DOM, so the first frame shows unstyled markup and the
 * page visibly reflows when the stylesheet lands. Injecting during render
 * puts the `<style>` tag in `<head>` before that paint, so the banner's
 * first frame is already styled.
 *
 * `injectStyles()` is a cheap no-op after the first call (module-level
 * guard + an id check on the existing tag), so calling it from every banner
 * render costs nothing measurable. The layout effect below stays as a
 * fallback for renders that are thrown away or replayed (Strict Mode,
 * Suspense retries) and for the case where another copy of the page removed
 * the tag.
 *
 * Pass `enabled: false` (what `unstyled` banners do) to skip injection
 * entirely so a host that brings its own classes never receives our CSS.
 *
 * For SSR with zero client-side injection, render `<BannerStyles />` in your
 * document head or `import "beautiful-banner-ads/styles.css"` in the root.
 */
export function useInjectStyles(enabled = true): void {
  if (enabled) injectStyles();

  useIsomorphicLayoutEffect(() => {
    if (enabled) injectStyles();
  }, [enabled]);
}
