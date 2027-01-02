import type { NextConfig } from 'next';

// Next.js writes inline scripts into its pages, so a fixed policy has to allow them. For a stricter one use a
// nonce (see "Content Security Policy" in the Next.js docs). The development server also needs 'unsafe-eval'.
const unsafe = process.env.NODE_ENV === 'development' ? "'unsafe-inline' 'unsafe-eval'" : "'unsafe-inline'";

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' ${unsafe}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const config: NextConfig = {
  poweredByHeader: false,
  headers: () => Promise.resolve([{ source: '/(.*)', headers: securityHeaders }]),
  // `next dev` would write its own blocks into AGENTS.md, which belongs to the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
