/** @type {import("next").NextConfig} */
const nextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["192.168.*.*"],
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
