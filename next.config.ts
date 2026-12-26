import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The test dashboard moved behind the admin login.
  redirects: async () => [{ source: "/tests", destination: "/admin/tests", permanent: false }],
};

export default nextConfig;
