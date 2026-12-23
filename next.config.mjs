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
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
