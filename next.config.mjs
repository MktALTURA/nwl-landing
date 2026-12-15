// Becas launch flag (mirror of lib/becas/preview.ts, which can't be imported
// from this CommonJS-free config). Once public, the retired B.E. Newland and
// Golden Ticket pages redirect to /becas; until then they keep serving so the
// old links don't break during the preview period.
const BECAS_PUBLIC =
  process.env.NEXT_PUBLIC_BECAS_PUBLIC === 'true' ||
  (process.env.VERCEL_ENV !== undefined && process.env.VERCEL_ENV !== 'production');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Vercel image optimizer quota exhausted on current plan — bypass the optimizer
    // and serve the raw files. The /images/:path* Cache-Control header below still
    // gives us 1y immutable caching at the CDN edge.
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 80, 90],
    remotePatterns: [
      { protocol: 'https', hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },

  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          // Force HTTPS for 2 years + allow HSTS preload list submission
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // Prevent MIME-type sniffing
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Block site from being rendered inside iframes (clickjacking protection)
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Control what referrer info is sent with requests
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // Disable browser features the site doesn't use
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          // CSP in REPORT-ONLY mode first — logs violations without blocking
          // Move to Content-Security-Policy once verified in production
          {
            key: 'Content-Security-Policy-Report-Only',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://link.msgsndr.com https://api.nwl.com.mx https://va.vercel-scripts.com https://cdn.jsdelivr.net https://www.googletagmanager.com https://connect.facebook.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://prod-files-secure.s3.us-west-2.amazonaws.com https://images.unsplash.com https://storage.googleapis.com https://assets.cdn.filesafe.space https://www.facebook.com",
              "frame-src https://api.leadconnectorhq.com https://api.nwl.com.mx https://heyzine.com https://www.google.com https://www.youtube-nocookie.com",
              "connect-src 'self' https://api.leadconnectorhq.com https://api.nwl.com.mx https://link.msgsndr.com https://va.vercel-scripts.com https://vitals.vercel-insights.com https://fonts.googleapis.com https://fonts.gstatic.com https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://www.facebook.com https://connect.facebook.net",
            ].join('; '),
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // Safety net: /form-submitted is a virtual URL for analytics — redirect to home if hit directly
      { source: '/form-submitted', destination: '/', permanent: false },

      // Privacy notice short URL → campus index (each campus is its own data controller)
      { source: '/privacy', destination: '/aviso-de-privacidad', permanent: false },

      // Old copies of the notices under /images/Aviso de privacidad/ (Oct 2026) → current
      // notices in /padres/<campus>/. The old files were deleted because Vercel serves public files
      // before redirects. AVISO-PRIVACIDAD-NWL.pdf there was a one-page link index, not a notice.
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-JURIQUILLA.pdf', destination: '/padres/juriquilla/AVISO-PRIVACIDAD-JURIQUILLA.pdf', permanent: false },
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-MILENIO.pdf', destination: '/padres/milenio/AVISO-PRIVACIDAD-MILENIO.pdf', permanent: false },
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-ZIBATA.pdf', destination: '/padres/zibata/AVISO-PRIVACIDAD-NWL.pdf', permanent: false },
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-CORREGIDORA.pdf', destination: '/padres/corregidora/AVISO-PRIVACIDAD-CORREGIDORA.pdf', permanent: false },
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-SAN-MIGUEL.pdf', destination: '/padres/san-miguel/AVISO-PRIVACIDAD-SAN-MIGUEL.pdf', permanent: false },
      { source: '/images/Aviso de privacidad/AVISO-PRIVACIDAD-NWL.pdf', destination: '/aviso-de-privacidad', permanent: false },

      // ── Old nwl.com.mx level pages ──
      { source: '/nwl-nivel-maternal', destination: '/maternal', permanent: true },
      { source: '/nwl-nivel-kinder', destination: '/kinder', permanent: true },
      { source: '/nwl-nivel-primaria', destination: '/elementary', permanent: true },
      { source: '/nwl-nivel-secundaria', destination: '/middle-school', permanent: true },
      { source: '/nwl-nivel-preparatoria', destination: '/high-school', permanent: true },

      // ── Spanish level slugs → English routes (Google Ads / direct traffic) ──
      { source: '/primaria', destination: '/elementary', permanent: true },
      { source: '/secundaria', destination: '/middle-school', permanent: true },
      { source: '/preparatoria', destination: '/high-school', permanent: true },
      { source: '/prepa', destination: '/high-school', permanent: true },

      // ── Old campus pages (+ subpages like /instalaciones, /directorio, /epad, etc.) ──
      { source: '/Juriquilla', destination: '/campus/juriquilla', permanent: true },
      { source: '/Juriquilla/:path*', destination: '/campus/juriquilla', permanent: true },
      { source: '/Milenio', destination: '/campus/milenio', permanent: true },
      { source: '/Milenio/:path*', destination: '/campus/milenio', permanent: true },
      { source: '/san-miguel-de-allende', destination: '/campus/san-miguel', permanent: true },
      { source: '/san-miguel-de-allende/:path*', destination: '/campus/san-miguel', permanent: true },
      { source: '/Corregidora', destination: '/campus/corregidora', permanent: true },
      { source: '/Corregidora/:path*', destination: '/campus/corregidora', permanent: true },
      { source: '/zibata/:path*', destination: '/campus/zibata', permanent: true },

      // ── Old general pages → home (no direct equivalent in new site) ──
      { source: '/modelo-educativo', destination: '/modelo', permanent: true },
      { source: '/experiencias-internacionales', destination: '/', permanent: true },
      { source: '/grupos-representativos', destination: '/', permanent: true },
      { source: '/inscripcion', destination: '/', permanent: true },
      // /trabaja-con-nosotros now has its own page — redirect removed
      // /noticias now has its own news section — redirect removed
      { source: '/venta-nocturna', destination: '/', permanent: true },

      // ── Retired pages: San Miguel high school (no prepa at that campus) ──
      { source: '/informacion/preparatoria-bilingue-privada-en-san-miguel-de-allende', destination: '/informacion/escuela-bilingue-en-san-miguel-de-allende', permanent: true },
      { source: '/informacion/excellence-bilingual-high-school-in-san-miguel-de-allende', destination: '/informacion/international-school-in-san-miguel-de-allende', permanent: true },

      // ── Old SEO landing pages (/docs/*) → /informacion/ pages ──
      { source: '/docs/colegio-privado-en-juriquilla-con-maternal', destination: '/informacion/colegio-privado-en-juriquilla-con-maternal', permanent: true },
      { source: '/docs/escuela-maternal-en-san-miguel-de-allende', destination: '/informacion/escuela-maternal-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/escuela-con-maternal-y-kinder-en-queretaro', destination: '/informacion/escuela-con-maternal-y-kinder-en-queretaro', permanent: true },
      { source: '/docs/private-bilingual-pre-kinder-in-queretaro', destination: '/informacion/private-bilingual-pre-kinder-in-queretaro', permanent: true },
      { source: '/docs/colegio-privado-con-kinder-en-juriquilla', destination: '/informacion/colegio-privado-con-kinder-en-juriquilla', permanent: true },
      { source: '/docs/el-mejor-kinder-privado-en-queretaro', destination: '/informacion/el-mejor-kinder-privado-en-queretaro', permanent: true },
      { source: '/docs/kinder-en-milenio-queretaro', destination: '/informacion/kinder-en-milenio-queretaro', permanent: true },
      { source: '/docs/kinder-en-san-miguel-de-allende', destination: '/informacion/kinder-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/kinder-cerca-de-loma-dorada', destination: '/informacion/kinder-cerca-de-loma-dorada', permanent: true },
      { source: '/docs/kinder-en-centro-sur-queretaro', destination: '/informacion/kinder-en-centro-sur-queretaro', permanent: true },
      { source: '/docs/private-bilingual-kindergarten-in-queretaro', destination: '/informacion/private-bilingual-kindergarten-in-queretaro', permanent: true },
      { source: '/docs/colegio-con-kinder-y-maternal-en-corregidora-queretaro', destination: '/informacion/colegio-con-kinder-y-maternal-en-corregidora-queretaro', permanent: true },
      { source: '/docs/la-mejor-primaria-bilingue-en-queretaro', destination: '/informacion/la-mejor-primaria-bilingue-en-queretaro', permanent: true },
      { source: '/docs/primarias-cerca-de-milenio-queretaro', destination: '/informacion/primarias-cerca-de-milenio-queretaro', permanent: true },
      { source: '/docs/escuela-primaria-en-san-miguel-de-allende', destination: '/informacion/escuela-primaria-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/primaria-cerca-de-loma-dorada', destination: '/informacion/primaria-cerca-de-loma-dorada', permanent: true },
      { source: '/docs/escuela-primaria-en-centro-sur-queretaro', destination: '/informacion/escuela-primaria-en-centro-sur-queretaro', permanent: true },
      { source: '/docs/primaria-privada-en-centro-sur-queretaro', destination: '/informacion/primaria-privada-en-centro-sur-queretaro', permanent: true },
      { source: '/docs/private-bilingual-elementary-school-in-queretaro', destination: '/informacion/private-bilingual-elementary-school-in-queretaro', permanent: true },
      { source: '/docs/colegio-privado-con-secundaria-en-juriquilla', destination: '/informacion/colegio-privado-con-secundaria-en-juriquilla', permanent: true },
      { source: '/docs/la-mejor-secundaria-particular-en-queretaro', destination: '/informacion/la-mejor-secundaria-particular-en-queretaro', permanent: true },
      { source: '/docs/secundaria-en-milenio-queretaro', destination: '/informacion/secundaria-en-milenio-queretaro', permanent: true },
      { source: '/docs/secundaria-en-san-miguel-de-allende', destination: '/informacion/secundaria-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/secundaria-cerca-de-loma-dorada-queretaro', destination: '/informacion/secundaria-cerca-de-loma-dorada-queretaro', permanent: true },
      { source: '/docs/secundaria-en-centro-sur', destination: '/informacion/secundaria-en-centro-sur', permanent: true },
      { source: '/docs/secundarias-cerca-de-el-mirador-queretaro', destination: '/informacion/secundarias-cerca-de-el-mirador-queretaro', permanent: true },
      { source: '/docs/private-bilingual-junior-high-school-in-queretaro', destination: '/informacion/private-bilingual-junior-high-school-in-queretaro', permanent: true },
      { source: '/docs/escuela-con-primaria-y-secundaria-en-corregidora-queretaro', destination: '/informacion/escuela-con-primaria-y-secundaria-en-corregidora-queretaro', permanent: true },
      { source: '/docs/preparatoria-bilingue-privada-en-queretaro', destination: '/informacion/preparatoria-bilingue-privada-en-queretaro', permanent: true },
      { source: '/docs/preparatoria-bilingue-privada-en-san-miguel-de-allende', destination: '/informacion/escuela-bilingue-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/preparatoria-bilingue-privada-en-corregidora-queretaro', destination: '/informacion/preparatoria-bilingue-privada-en-corregidora-queretaro', permanent: true },
      { source: '/docs/preparatoria-bilingue-privada-en-zibata-queretaro', destination: '/informacion/preparatoria-bilingue-privada-en-zibata-queretaro', permanent: true },
      { source: '/docs/excellence-bilingual-high-school-in-san-miguel-de-allende', destination: '/informacion/international-school-in-san-miguel-de-allende', permanent: true },
      { source: '/docs/escuela-particular-y-bilingue-en-juriquilla', destination: '/informacion/escuela-particular-y-bilingue-en-juriquilla', permanent: true },
      { source: '/docs/escuela-privada-cerca-de-zibata-queretaro', destination: '/informacion/escuela-privada-cerca-de-zibata-queretaro', permanent: true },
      { source: '/docs/escuela-privada-cerca-de-milenio', destination: '/informacion/escuela-privada-cerca-de-milenio', permanent: true },
      { source: '/docs/escuelas-en-el-mirador-queretaro', destination: '/informacion/escuelas-en-el-mirador-queretaro', permanent: true },
      { source: '/docs/escuela-bilingue-en-san-miguel-de-allende', destination: '/informacion/escuela-bilingue-en-san-miguel-de-allende', permanent: true },
      { source: '/docs/escuela-particular-cerca-de-loma-dorada-queretaro', destination: '/informacion/escuela-particular-cerca-de-loma-dorada-queretaro', permanent: true },
      { source: '/docs/colegio-privado-bilingue-en-queretaro', destination: '/informacion/colegio-privado-bilingue-en-queretaro', permanent: true },
      { source: '/docs/el-mejor-colegio-particular-en-queretaro', destination: '/informacion/el-mejor-colegio-particular-en-queretaro', permanent: true },
      { source: '/docs/escuela-privada-en-queretaro-con-kinder-primaria-y-secundaria', destination: '/informacion/escuela-privada-en-queretaro-con-kinder-primaria-y-secundaria', permanent: true },
      { source: '/docs/escuela-privada-cerca-del-refugio-queretaro', destination: '/informacion/escuela-privada-cerca-del-refugio-queretaro', permanent: true },
      { source: '/docs/private-bilingual-school-in-queretaro', destination: '/informacion/private-bilingual-school-in-queretaro', permanent: true },
      // Catch-all for remaining /docs/* (→ the /informacion index) and /pdf/*
      { source: '/docs/:path*', destination: '/informacion', permanent: true },
      { source: '/pdf/:path*', destination: '/', permanent: true },
      ...(BECAS_PUBLIC
        ? [
            // Becas replaces B.E. Newland and the Golden Ticket. Temporary for
            // the first week so a mistake is reversible, then flip to permanent.
            { source: '/be_nwl', destination: '/becas', permanent: false },
            { source: '/be_nwl.html', destination: '/becas', permanent: false },
            { source: '/golden_ticket', destination: '/becas', permanent: false },
            { source: '/golden_ticket.html', destination: '/becas', permanent: false },
            { source: '/golden_ticket_cap', destination: '/becas', permanent: false },
            { source: '/golden_ticket_cap.html', destination: '/becas', permanent: false },
            { source: '/cap_golden_ticket', destination: '/becas', permanent: false },
          ]
        : [{ source: '/cap_golden_ticket', destination: '/golden_ticket_cap', permanent: true }]),
    ];
  },

  async rewrites() {
    if (BECAS_PUBLIC) return [];
    return [
      { source: '/be_nwl', destination: '/be_nwl.html' },
      { source: '/golden_ticket', destination: '/golden_ticket.html' },
      { source: '/golden_ticket_cap', destination: '/golden_ticket_cap.html' },
    ];
  },
};

export default nextConfig;
