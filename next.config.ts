import type { NextConfig } from "next";

// /api goes to the Folio Express server (so the session cookie is first-party),
// and /ol goes to the Open Library API.
const API_SERVER = process.env.NEXT_PUBLIC_API_SERVER ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_SERVER}/api/:path*` },
      { source: "/ol/:path*", destination: "https://openlibrary.org/:path*" },
    ];
  },
};

export default nextConfig;
