import type {NextConfig} from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  turbopack: {},
  async headers() {
    // Observe CSP violations first; enforcement needs a review of production reports.
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline' https://*.posthog.com https://*.heycatch.ai https://va.vercel-scripts.com https://vercel.live https://js.stripe.com" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ""),
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://*.posthog.com https://*.heycatch.ai https://vitals.vercel-insights.com https://vercel.live https://*.stripe.com" + (process.env.NODE_ENV === 'development' ? " ws: wss:" : ""),
      "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://vercel.live",
      "form-action 'self' https://checkout.stripe.com",
      "worker-src 'self' blob:",
      "report-uri /api/csp-report",
    ].join('; ');
    return [{
      source: '/:path*',
      headers: [
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
        {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
        {key: 'Content-Security-Policy-Report-Only', value: csp},
      ],
    }];
  },
  async redirects() {
    return [
      {
        source: "/:l([a-z0-9])",
        destination: "/?utm_source=heycatch&utm_campaign=:l",
        statusCode: 302,
      },
      {
        source: "/se/:path*",
        destination: "/sv/:path*",
        permanent: true,
      },
      {
        source: "/:locale(en|pl|sv|es|de|fr|pt)/se/:path*",
        destination: "/sv/:path*",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
