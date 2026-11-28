import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * `beautiful-banner-ads` is installed from `file:../..`, which npm links as
 * a symlink into the library's own folder — and that folder has React in
 * its devDependencies. Resolved through the real path, the banners would
 * import a second copy of React and every hook would throw.
 *
 * `resolve.symlinks: false` keeps module resolution on the symlinked path,
 * so React resolves from this app's node_modules, like a normal install.
 * (Aliasing `react` instead looks tempting but breaks Next's server
 * runtime, which needs the `react-server` build on the server.)
 *
 * An app installing the package from npm needs none of this file.
 */

/** @type {import("next").NextConfig} */
const nextConfig = {
  // The library repo above has its own lockfile; point file tracing here.
  outputFileTracingRoot: here,
  webpack: (config) => {
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
