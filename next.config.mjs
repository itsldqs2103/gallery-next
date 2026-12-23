/** @type {import('next').NextConfig} */
const response = await fetch(
  `https://api.vercel.com/v6/deployments?projectId=${process.env.VERCEL_PROJECT_ID}&target=production&state=READY&limit=1`,
  {
    headers: {
      Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
    },
  },
);

const data = await response.json();

const buildVersion = data.deployments?.[0]?.meta?.githubCommitSha;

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
