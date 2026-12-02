import type { NextConfig } from "next";

/**
 * Shared cPanel hosting (CloudLinux) limits how many processes an account may spawn,
 * so a default `next build` fails with `spawn ... EAGAIN`. The server's deploy script
 * sets LOW_RESOURCE_BUILD=1 to build in a single process. Vercel / local builds are unaffected.
 */
const lowResourceBuild = process.env.LOW_RESOURCE_BUILD === "1";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/competitions",
        destination: "/events",
        permanent: true,
      },
    ];
  },
  ...(lowResourceBuild
    ? {
        experimental: {
          cpus: 1,
          workerThreads: false,
          webpackBuildWorker: false,
          staticGenerationMaxConcurrency: 1,
          webpackMemoryOptimizations: true,
        },
        productionBrowserSourceMaps: false,
        webpack: (config: { cache?: unknown }) => {
          // The webpack cache keeps compiled modules in memory; the host kills the build over its RAM limit.
          config.cache = false;
          return config;
        },
        // Type-checking runs in an extra process; types are checked before pushing instead.
        typescript: { ignoreBuildErrors: true },
      }
    : {}),
};

export default nextConfig;
