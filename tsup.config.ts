import { defineConfig } from "tsup";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const CSS_SOURCE_FILE = resolve("src/theme/css-source.ts");
const CSS_DEST_FILE = resolve("dist/styles.css");
const CLIENT_ENTRIES = [resolve("dist/index.js"), resolve("dist/index.cjs")];
const USE_CLIENT = '"use client";';

/**
 * Extract the canonical CSS string from `src/theme/css-source.ts` and write
 * it to `dist/styles.css` for consumers who prefer an explicit stylesheet
 * import (SSR-rendered apps, no-FOUC setups).
 *
 * Regex parsing keeps this build step free of runtime TS imports — works
 * with any bundler or CI setup without needing a separate transform.
 */
async function extractCss(): Promise<void> {
  const source = await readFile(CSS_SOURCE_FILE, "utf8");
  const match = source.match(
    /cssSource\s*=\s*String\.raw\s*`([\s\S]*?)`\s*\.trim\s*\(\s*\)/,
  );
  const captured = match?.[1];
  if (typeof captured !== "string") {
    throw new Error(
      `[tsup] Could not extract canonical CSS from ${CSS_SOURCE_FILE}. ` +
        "Expected pattern: `export const cssSource = String.raw`...`.trim()`.",
    );
  }
  await mkdir(dirname(CSS_DEST_FILE), { recursive: true });
  await writeFile(CSS_DEST_FILE, captured.trim() + "\n");
}

/**
 * Re-add the `"use client"` directive to the bundled entry.
 *
 * Every component in this package uses hooks, so the public entry is a
 * client module: without the directive a Next.js App Router page (a Server
 * Component by default) throws the moment it renders a banner, and the
 * consumer has to hand-wrap the package in a file of their own.
 *
 * It lives in `src/index.ts` too, but the rollup pass that `treeshake: true`
 * turns on re-emits the chunk and drops module directives — so it is
 * stamped back on here, where it can be verified.
 */
async function addUseClientDirective(): Promise<void> {
  for (const file of CLIENT_ENTRIES) {
    const code = await readFile(file, "utf8");
    if (code.startsWith(USE_CLIENT)) continue;
    // CJS output opens with its own "use strict" prologue; the client
    // directive has to come first to still be a directive.
    await writeFile(file, `${USE_CLIENT}
${code}`);
  }
}

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "tailwind-preset": "src/theme/tailwind-preset.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  splitting: false,
  target: "es2020",
  external: ["react", "react-dom", "react/jsx-runtime"],
  outDir: "dist",
  onSuccess: async () => {
    await extractCss();
    await addUseClientDirective();
  },
});
