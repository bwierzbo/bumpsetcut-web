import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The test dashboard moved behind the admin login.
  redirects: async () => [{ source: "/tests", destination: "/admin/tests", permanent: false }],
  // No other site may show ours inside its own page, where a click could be tricked out of an admin.
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
