import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the CSV to be served and the fs module to work on server
  serverExternalPackages: ['papaparse', 'proj4'],
};

export default nextConfig;
