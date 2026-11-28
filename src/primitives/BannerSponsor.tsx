import type { SponsorSpec } from "../types/ad";
import { slotClass, useBannerContext } from "./banner-context";

export interface BannerSponsorProps extends SponsorSpec {
  className?: string;
}

/**
 * The advertiser credit every served creative carries — "Made by X", or
 * just the brand's name under the artwork.
 *
 * Worth rendering even on your own promos: it tells a reader at a glance
 * whose thing this is, which is the difference between an ad and a trick.
 */
export function BannerSponsor({
  name,
  logo,
  href,
  prefix,
  className,
}: BannerSponsorProps) {
  const ctx = useBannerContext();

  const content = (
    <>
      {logo && (
        <img
          className="bba-banner__sponsor-logo"
          src={logo}
          alt=""
          height={14}
          loading="lazy"
          decoding="async"
        />
      )}
      {prefix && <span className="bba-banner__sponsor-prefix">{prefix}</span>}
      <span className="bba-banner__sponsor-name">{name}</span>
    </>
  );

  const classes = slotClass(ctx, "bba-banner__sponsor", "sponsor", className);

  if (href) {
    return (
      <a className={classes} href={href} rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return <span className={classes}>{content}</span>;
}
BannerSponsor.displayName = "CustomBanner.Sponsor";
