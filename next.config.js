module.exports = {
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    const securityHeaders = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Content-Security-Policy':
        "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    }
    if (process.env.SITE_URL?.startsWith('https://')) {
      securityHeaders['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains'
    }
    return [
      {
        source: '/:path*',
        headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })),
      },
    ]
  },
}
