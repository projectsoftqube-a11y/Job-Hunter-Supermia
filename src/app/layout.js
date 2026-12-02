import { Inter, Lexend } from 'next/font/google';
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google';
import Script from 'next/script';
import 'lenis/dist/lenis.css';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';
import Nav from '@/components/Nav';
import Footer from '@/sections/Footer';
import JsonLd from '@/components/JsonLd';
import LeadTracking from '@/components/LeadTracking';
import { siteSchema } from '@/lib/schema';
import { getBillingPlans } from '@/lib/billing';
import { SITE_URL, PARENT_URL, BRAND, SEO, DEMO, OG_BASE, GA_ID, GTM_ID, SUPERMIA_BOT_CODE, SUPERMIA_WIDGET_SRC } from '@/content/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SEO.title, template: '%s | JobHunter' },
  description: SEO.description,
  applicationName: BRAND.name,
  authors: [{ name: BRAND.parent, url: PARENT_URL }],
  creator: BRAND.parent,
  publisher: BRAND.parent,
  // Full-size snippets, image and video previews for every engine (Bing and the AI crawlers read these too)
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  // Share images come from the opengraph-image files (root, pages and posts)
  openGraph: {
    ...OG_BASE,
    type: 'website',
    url: '/',
    title: SEO.title,
    description: SEO.description,
    videos: [{ url: `${SITE_URL}${DEMO.src}`, type: 'video/mp4', width: 720, height: 1280 }],
  },
  twitter: { card: 'summary_large_image', title: SEO.title, description: SEO.description },
};

export const viewport = {
  themeColor: '#1a0f33',
};

// The sitewide graph carries the plan Offers, so it reads the same cached plans as the pricing pages
async function SiteSchema() {
  return <JsonLd data={siteSchema(await getBillingPlans())} />;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en-US" className={`${inter.variable} ${lexend.variable}`}>
      {/* Tag Manager and GA4 load after hydration, in production builds only, so local development never
          shows up in the reports. Both share window.dataLayer. */}
      {process.env.NODE_ENV === 'production' && <GoogleTagManager gtmId={GTM_ID} />}
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[95] focus:rounded-full focus:bg-gold-500 focus:px-5 focus:py-3 focus:font-semibold focus:text-ink-900">
          Skip to content
        </a>
        <SmoothScroll>
          <Nav />
          {children}
          <Footer />
        </SmoothScroll>
        <SiteSchema />
        <LeadTracking />
        {/* SuperMIA chat widget. The bot code is set first (afterInteractive runs before lazyOnload), then
            builder.js loads in idle time after the page has finished loading, so it never delays the LCP. */}
        <Script id="supermia-bot-code" strategy="afterInteractive">
          {`window.botCode = ${JSON.stringify(SUPERMIA_BOT_CODE)};`}
        </Script>
        <Script id="supermia-widget" src={SUPERMIA_WIDGET_SRC} data-bot-code={SUPERMIA_BOT_CODE} strategy="lazyOnload" />
      </body>
      {process.env.NODE_ENV === 'production' && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
