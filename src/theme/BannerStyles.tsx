import { STYLE_TAG_ID, STYLE_TAG_VERSION_ATTR } from "./inject-styles";
import { cssSource } from "./css-source";
import { VERSION } from "../version";

export interface BannerStylesProps {
  /**
   * `nonce` for a strict Content-Security-Policy. Next.js exposes one via
   * `headers().get("x-nonce")` when you set it in middleware.
   */
  nonce?: string;
}

/**
 * Renders the package stylesheet as a `<style>` tag during server rendering.
 *
 * Use this when you want **zero** client-side style injection — the CSS is
 * then part of the server HTML, so the first paint is fully styled and
 * nothing shifts. In a Next.js App Router project, drop it in the root
 * layout:
 *
 * ```tsx
 * import { BannerStyles } from "beautiful-banner-ads";
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html lang="en">
 *       <head>
 *         <BannerStyles />
 *       </head>
 *       <body>{children}</body>
 *     </html>
 *   );
 * }
 * ```
 *
 * The tag carries the same id the runtime injector looks for, so once this
 * is rendered the client-side injection short-circuits and never adds a
 * second copy. `import "beautiful-banner-ads/styles.css"` is equivalent and
 * lets your bundler cache the CSS as a separate file — pick either one.
 */
export function BannerStyles({ nonce }: BannerStylesProps) {
  return (
    <style
      id={STYLE_TAG_ID}
      nonce={nonce}
      {...{ [STYLE_TAG_VERSION_ATTR]: VERSION }}
      dangerouslySetInnerHTML={{ __html: cssSource }}
    />
  );
}
BannerStyles.displayName = "BannerStyles";
