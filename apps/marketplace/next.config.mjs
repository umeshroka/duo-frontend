/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Next.js would otherwise write its own AGENTS.md file into this folder on
  // every `next dev`. The repo's CLAUDE.md already holds the agent rules.
  agentRules: false,
  // Put each page's title and preview picture in the <head> for every visitor.
  // Next.js otherwise does so only for the link-preview robots it knows, and
  // sends them later in the page to everyone else, which other robots miss.
  htmlLimitedBots: /.*/,
  experimental: {
    agentUpgrade: false,
  },
}

export default nextConfig
