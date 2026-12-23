/** @type {import('next').NextConfig} */
const now = new Date();

const pad = (value, length = 2) => String(value).padStart(length, "0");

const buildVersion = [
  `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`,
  `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${pad(now.getMilliseconds(), 3)}`,
].join(".");

const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_VERSION: buildVersion,
  },
  /* config options here */
  allowedDevOrigins: ["192.168.1.12"],
  experimental: {
    agentFeedback: false,
  },
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
};

export default nextConfig;
