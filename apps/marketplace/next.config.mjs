/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Next.js would otherwise write its own AGENTS.md file into this folder on
  // every `next dev`. The repo's CLAUDE.md already holds the agent rules.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
}

export default nextConfig
