import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { VERSION } from "../version";

describe("VERSION", () => {
  it("matches package.json", () => {
    // It is hand-written, and it drifted silently from 0.1.1 through 0.4.0.
    // It is also stamped onto the injected <style> tag, so a wrong value
    // misreports which build a page is running.
    const pkg = JSON.parse(readFileSync(resolve("package.json"), "utf8")) as {
      version: string;
    };
    expect(VERSION).toBe(pkg.version);
  });
});
