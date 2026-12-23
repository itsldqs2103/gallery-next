/** @type {import('next').NextConfig} */

const now = new Date();
const buildVersion = now
  .toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
  .replace(/[-: ]/g, "")
  .replace(/^(\d{8})(\d{6})$/, "$1.$2");

const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_VERSION: buildVersion,
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
