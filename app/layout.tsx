import type { Metadata } from 'next'
import 'highlight.js/styles/github.min.css'
import './globals.css'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://ajulm.github.io/markdown-to-google-docx'
const TITLE = 'Markdown to Google Docs Converter — Paste with Formatting Intact'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description:
    'Free browser tool to convert Markdown into rich text you can paste straight into Google Docs — headings, tables, code blocks, blockquotes and links all keep their formatting. No sign-up, runs entirely in your browser.',
  keywords:
    'markdown to google docs, markdown converter, paste markdown into google docs, markdown to rich text, markdown formatter, google docs markdown',
  authors: [{ name: 'ajulm' }],
  robots: { index: true, follow: true },
  alternates: { canonical: SITE_URL + '/' },
  openGraph: {
    type: 'website',
    siteName: 'Markdown → Google Docs',
    title: TITLE,
    description:
      'Convert Markdown into rich text you can paste straight into Google Docs. Headings, tables, code blocks and links keep their formatting. Free, no sign-up, runs in your browser.',
    url: SITE_URL + '/',
    // og-image.png is not in the repo yet; drop it in public/ to enable link previews
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description:
      'Convert Markdown into rich text you can paste straight into Google Docs. Free, no sign-up, runs in your browser.',
    images: ['/og-image.png'],
  },
}

export const viewport = { themeColor: '#8B3A1F' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Markdown to Google Docs Converter',
  url: SITE_URL + '/',
  description:
    'Convert Markdown into rich text you can paste straight into Google Docs, with headings, tables, code blocks and links keeping their formatting.',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any (browser-based)',
  browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
