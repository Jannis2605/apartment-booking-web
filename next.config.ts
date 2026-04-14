import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Hide the floating Next.js dev-indicator (the "N" pill in dev mode).
  devIndicators: false,
  images: {
    // Allow Unsplash photos used in the mock seed data.  When real photos
    // arrive from Marco/Antje they'll live in Supabase Storage — add that
    // host here at the same time.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
