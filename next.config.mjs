/** @type {import('next').NextConfig} */
const buildDate = new Date();
const padBuildPart = (value) => String(value).padStart(2, "0");
const buildVersion = `${buildDate.getFullYear()}${padBuildPart(
  buildDate.getMonth() + 1,
)}${padBuildPart(buildDate.getDate())}.${padBuildPart(
  buildDate.getHours(),
)}${padBuildPart(buildDate.getMinutes())}${padBuildPart(
  buildDate.getSeconds(),
)}${String(buildDate.getMilliseconds()).padStart(3, "0")}`;

const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_VERSION: buildVersion,
  },
  /* config options here */
  allowedDevOrigins: ["192.168.1.12"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
