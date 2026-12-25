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

  // Enable HSTS globally
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
