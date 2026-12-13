import type { NextConfig } from "next";

/**
 * CACHING FOR /public.
 *
 * Next hashes its own build output, so /_next/static/* is served
 * immutable for a year. Files in /public get no hash -- their URL never
 * changes -- so Next refuses to let browsers hold them and sends
 * `max-age=0, must-revalidate` instead. The cost is a network round
 * trip per asset before the browser may reuse a copy it already has:
 * on this site that is ~33 shared images (logo, footer, nav) on EVERY
 * page, plus the case study's own, which is why moving between pages
 * felt slow even though the HTML was arriving in under 300ms.
 *
 * 30 days, not `immutable`. Immutable would be free of revalidation
 * forever, but these filenames get reused: challenge-hmw.mp4 was
 * replaced in place with a new export, and under immutable every
 * returning visitor would have kept the old one indefinitely. A month
 * removes the round trips for any realistic repeat visit and bounds
 * how long a replaced file can be stale.
 *
 * TO REPLACE AN ASSET SAFELY: change the filename as well as the
 * bytes (challenge-hmw-2.mp4), and anyone holding the old one moves
 * over immediately. Do that consistently and this can go immutable.
 */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
};

export default nextConfig;
