import { build } from 'velite'
const isDev = process.env.NODE_ENV === 'development'

/**
 * CSP, header-based (no nonces) - see
 * claude/security-architecture.mdx for why, and when to revisit.
 * Every source below is traced to something the site actually loads
 */

const csp = [
  "default-src 'self'",
  //App router streams RSC payloads as inline <script>s; ThemeScript is inline.
  //'Unsafe-eval' only in dev: React rebuilds server error stacks with eval.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  // next/font + Next's inlined crit CSS.
  "style-src 'self' 'unsafe-inline'",
  // Cover Art Archive redirects ton archive.org mirrors (Radio album art).
  "img-src 'self' blob: data: https://coverartarchive.org https://archive.org https://*.archive.org",
  // next/font/google self-hosts Inter at build time.
  "font-src 'self'",
  // Only /api/now-playing (same origin). Dev adds the HMR websocket.
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  //The Willmade Sound Radio Radio episode players.
  'frame-src https://w.soundcloud.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // Two years; no `preload` until every subdomain is confirmed HTTPS-only.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // Older browsers' version of frame-ancestors 'none'.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Deny powerful APIs the site never uses.
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]


/** @type {import('next').NextConfig} */
export default {
  // Don't advertise the framework (and its version) in every response.
  poweredByHeader: false,
  async headers() {
    return[{ source: '/:path*', headers: securityHeaders }]
  },
  // othor next config here...
  webpack: config => {
    config.plugins.push(new VeliteWebpackPlugin())
    return config
  }
}

class VeliteWebpackPlugin {
  static started = false
  apply(/** @type {import('webpack').Compiler} */ compiler) {
    // executed three times in nextjs
    // twice for the server (nodejs / edge runtime) and once for the client
    compiler.hooks.beforeCompile.tapPromise('VeliteWebpackPlugin', async () => {
      if (VeliteWebpackPlugin.started) return
      VeliteWebpackPlugin.started = true
      const dev = compiler.options.mode === 'development'
      await build({ watch: dev, clean: !dev })
    })
  }
}
