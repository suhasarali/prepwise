import type { NextConfig } from "next";
import { types } from "util";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  turbopack: {
    resolveAlias: {
      canvas: { browser: '' },
      encoding: { browser: '' },
    },
  },

  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
};


export default nextConfig;
