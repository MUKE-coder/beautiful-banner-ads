import type { MouseEvent as ReactMouseEvent } from "react";
import type { AdBadgeSpec, BadgeInput } from "../types/ad";
import { slotClass, useBannerContext } from "./banner-context";

export interface AdBadgeProps extends AdBadgeSpec {
  className?: string;
}

function InfoIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 7.1v4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="4.9" r="0.95" fill="currentColor" />
    </svg>
  );
}

function OptionsIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle cx="8" cy="3.2" r="1.25" fill="currentColor" />
      <circle cx="8" cy="8" r="1.25" fill="currentColor" />
      <circle cx="8" cy="12.8" r="1.25" fill="currentColor" />
    </svg>
  );
}

/**
 * The small disclosure cluster ad networks dock in a banner's corner — the
 * "ⓘ ⋮" you see on every served display ad.
 *
 * Here it is first-party: the info control points at *your* page explaining
 * the promotion, and the options control opens *your* menu. Nothing is
 * reported anywhere. Both controls are real, labelled, keyboard-reachable
 * elements, and the cluster is marked as a group so a screen reader
 * announces it as ad information rather than stray buttons.
 */
export function AdBadge({
  text,
  infoHref,
  onInfo,
  infoLabel = "Why this ad?",
  onOptions,
  optionsLabel = "Ad options",
  placement = "top-right",
  className,
}: AdBadgeProps) {
  const ctx = useBannerContext();
  const showInfo = !!(infoHref || onInfo);
  const showOptions = !!onOptions;

  if (!showInfo && !showOptions && !text) return null;

  const handleInfo = (event: ReactMouseEvent<HTMLElement>) => {
    onInfo?.(event.nativeEvent);
  };
  const handleOptions = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    onOptions?.(event.nativeEvent);
  };

  return (
    <span
      className={slotClass(ctx, "bba-banner__badge", "badge", className)}
      data-bba-badge-placement={placement}
      role="group"
      aria-label="Ad information"
    >
      {text && <span className="bba-banner__badge-text">{text}</span>}
      {showInfo &&
        (infoHref ? (
          <a
            className="bba-banner__badge-btn"
            href={infoHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={infoLabel}
            onClick={handleInfo}
          >
            <InfoIcon />
          </a>
        ) : (
          <button
            type="button"
            className="bba-banner__badge-btn"
            aria-label={infoLabel}
            onClick={handleInfo}
          >
            <InfoIcon />
          </button>
        ))}
      {showOptions && (
        <button
          type="button"
          className="bba-banner__badge-btn"
          aria-label={optionsLabel}
          onClick={handleOptions}
        >
          <OptionsIcon />
        </button>
      )}
    </span>
  );
}
AdBadge.displayName = "CustomBanner.Badge";

/**
 * Normalize the `badge` prop. `true` yields the bare "Ad" marker — no
 * controls, just the disclosure — which is the honest default for a
 * first-party promo.
 */
export function normalizeBadge(input: BadgeInput | undefined): AdBadgeSpec | null {
  if (!input) return null;
  if (input === true) return { text: "Ad" };
  return input;
}
