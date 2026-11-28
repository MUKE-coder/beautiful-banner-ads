import { describe, expect, it } from "vitest";
import { VERSION } from "../index";

describe("beautiful-banner-ads (sanity)", () => {
  it("exposes a VERSION constant shaped like semver", () => {
    // The exact value is checked against package.json in version.test.ts.
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
