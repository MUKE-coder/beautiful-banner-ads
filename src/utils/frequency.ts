import type { FrequencyCap, FrequencyRecord, StorageAdapter } from "../types/ad";

/** Key prefix for per-ad frequency counters. */
export const FREQ_KEY_PREFIX = "bba-freq:";

const HOUR_MS = 60 * 60 * 1000;

export function freqKey(id: string): string {
  return `${FREQ_KEY_PREFIX}${id}`;
}

export function emptyRecord(): FrequencyRecord {
  return { i: 0, c: 0, v: 0, l: 0, d: 0 };
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
}

/** Parse a stored record, tolerating anything that isn't ours. */
export function parseRecord(raw: string | null | undefined): FrequencyRecord {
  if (!raw) return emptyRecord();
  try {
    const parsed = JSON.parse(raw) as Partial<FrequencyRecord> | null;
    if (!parsed || typeof parsed !== "object") return emptyRecord();
    return {
      i: num(parsed.i),
      c: num(parsed.c),
      v: num(parsed.v),
      l: num(parsed.l),
      d: num(parsed.d),
    };
  } catch {
    return emptyRecord();
  }
}

export function readRecord(
  storage: StorageAdapter | undefined,
  key: string,
): FrequencyRecord {
  if (!storage) return emptyRecord();
  try {
    return parseRecord(storage.getItem(key));
  } catch {
    return emptyRecord();
  }
}

export function writeRecord(
  storage: StorageAdapter | undefined,
  key: string,
  record: FrequencyRecord,
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(record));
  } catch {
    /* quota / private mode — capping degrades to "always show" */
  }
}

/**
 * Decide whether an ad may be shown, given its counters and its cap.
 *
 * Every rule is an AND: the ad shows only when none of them blocks it.
 * `record.v` is the number of page views **before** this one, so the
 * current view is `record.v + 1`.
 *
 * Pure and time-injectable so the rules can be tested without clocks.
 */
export function isAllowedByCap(
  record: FrequencyRecord,
  cap: FrequencyCap | undefined,
  now: number = Date.now(),
): boolean {
  if (!cap) return true;

  if (cap.showAfterVisits !== undefined && record.v + 1 < cap.showAfterVisits) {
    return false;
  }
  if (cap.maxImpressions !== undefined && record.i >= cap.maxImpressions) {
    return false;
  }
  if (cap.maxClicks !== undefined && record.c >= cap.maxClicks) {
    return false;
  }
  if (
    cap.cooldownHours !== undefined &&
    record.l > 0 &&
    now - record.l < cap.cooldownHours * HOUR_MS
  ) {
    return false;
  }
  if (
    cap.hideAfterDismissHours !== undefined &&
    record.d > 0 &&
    now - record.d < cap.hideAfterDismissHours * HOUR_MS
  ) {
    return false;
  }

  return true;
}

/** Does this cap need counters at all? (Cheap guard before touching storage.) */
export function capNeedsStorage(cap: FrequencyCap | undefined): boolean {
  if (!cap) return false;
  return (
    cap.maxImpressions !== undefined ||
    cap.maxClicks !== undefined ||
    cap.cooldownHours !== undefined ||
    cap.showAfterVisits !== undefined ||
    cap.hideAfterDismissHours !== undefined
  );
}
