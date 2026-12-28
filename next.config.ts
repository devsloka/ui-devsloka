import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Link",
    value: '<https://ui.devsloka.in/llms.txt>; rel="describedby"',
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self';",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];
const nextConfig: NextConfig = {
  // Kept external so Cloudflare builds pick up the MCP SDK's Workers version; its Node.js one uses eval.
  serverExternalPackages: ["mcp-handler", "@modelcontextprotocol/server"],
  turbopack: {
    // `?raw` imports return the file's text. See src/lib/source-files.ts.
    rules: Object.fromEntries(
      ["*.ts", "*.tsx", "*.md"].map((glob) => [
        glob,
        { condition: { query: "?raw" }, type: "text" as const },
      ])
    ),
  },
  // /mcp is both the MCP endpoint and its setup guide. Browsers and crawlers send none of these headers
  // when they open the page; MCP clients always send at least one.
  async rewrites() {
    return {
      beforeFiles: [
        { type: "header" as const, key: "accept", value: ".*text/event-stream.*" },
        { type: "header" as const, key: "content-type" },
        { type: "header" as const, key: "mcp-session-id" },
        { type: "header" as const, key: "access-control-request-method" },
      ].map((header) => ({ source: "/mcp", has: [header], destination: "/api/mcp" })),
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    remotePatterns: [
      "images.unsplash.com",
      "plus.unsplash.com",
      "images.pexels.com",
      "avatars.githubusercontent.com",
      "source.unsplash.com",
    ].map((hostname) => ({ protocol: "https" as const, hostname })),
  },
};

export default nextConfig;
