/** @type {import("next").NextConfig} */
const nextConfig = {
  devIndicators: false,
  // حتى ينفتح سيرفر التطوير من التليفون على نفس الشبكة
  allowedDevOrigins: ["192.168.*.*"],
  // في lockfile ثاني بمجلد المستخدم، فنثبّت جذر المشروع
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
