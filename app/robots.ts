import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://ajulm.github.io/markdown-to-google-docx'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: SITE_URL + '/sitemap.xml' }
}
