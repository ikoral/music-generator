/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  allowedDevOrigins: ["musicgenfe.share.zrok.io"],
  devIndicators: {
    position: "top-left",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s3api.ncaliber.site",
        port: "",
        pathname: "/**",
      },
    ],
  },
    webpack: (config) => {
        config.stats = {
            ...config.stats,
      warningsFilter: [/Unknown event handler property/],
    };
    return config;
  },
  // Suppress React warnings in development
  env: {
    REACT_SUPPRESS_UNKNOWN_PROP_WARNING: "true",
  },
};

export default config;
