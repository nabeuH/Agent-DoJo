/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Prevent Next.js from bundling these native/server modules in API routes.
    // Without this, ws and better-sqlite3 may be re-bundled into a separate module
    // scope, causing the globalThis-based WebSocket instance sharing to break.
    serverComponentsExternalPackages: ["ws", "better-sqlite3"],
  },
};

export default nextConfig;
