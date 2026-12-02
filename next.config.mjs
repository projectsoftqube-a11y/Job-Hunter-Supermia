/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  // Serve every optimised image at quality 90 (the default 75 looked soft on the photos)
  images: {
    // Serve /public images as they are: Vercel image optimisation is a paid allowance on the Hobby plan
    // and answers 402 once it is used up, which leaves every next/image blank.
    unoptimized: true,
    qualities: [90],
  },
  partialPrefetching: true,
  // Don't advertise the framework in every response
  poweredByHeader: false,
  // Security headers on every response. The CSP limits framing, plugins, base and form targets; it does
  // not restrict scripts, so it can't break the GSAP/Lenis/Next runtime.
  // Browsers ask for /favicon.ico on their own; serve the brand icon there
  rewrites() {
    return [{ source: '/favicon.ico', destination: '/brand/favicon.png' }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // The SuperMIA voice widget (an iframe from alpha.supermia.ai) needs the microphone; nothing else gets it.
          // `self` is required too: a page can only delegate a feature to an iframe it holds itself, so with the
          // widget origin alone the voice call failed at once with "Permission denied".
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self "https://alpha.supermia.ai"), geolocation=(), payment=(), usb=(), browsing-topics=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
  // Feature pages moved under /features (permanent, so search engines carry the old URLs' signals over).
  // /faqFAQ and /pricingPricing were picked up by Google from old footer list keys (path + label).
  redirects() {
    return [
      ...['ai-mock-interview', 'resume-job-match', 'job-application-email', 'ai-job-match'].map((slug) => ({
        source: `/${slug}`,
        destination: `/features/${slug}`,
        permanent: true,
      })),
      { source: '/faqFAQ', destination: '/faq', permanent: true },
      { source: '/pricingPricing', destination: '/pricing', permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
