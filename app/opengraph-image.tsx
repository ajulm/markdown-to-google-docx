import { ImageResponse } from 'next/og'

export const dynamic = 'force-static'
export const alt = 'Markdown → Google Docs: paste Markdown into Google Docs with formatting intact'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#faf7f2',
          color: '#1f2328',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 76, whiteSpace: 'nowrap', fontWeight: 700 }}>
          <span>Markdown</span>
          {/* SVG: the bundled OG font has no → glyph */}
          <svg width="80" height="48" viewBox="0 0 80 48" style={{ margin: '0 28px', flexShrink: 0 }}>
            <path d="M4 24h68M52 6l20 18-20 18" fill="none" stroke="#8B3A1F" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Google Docs</span>
        </div>
        <div style={{ fontSize: 40, marginTop: 32, color: '#59636e' }}>
          Paste Markdown. Copy. Paste into Docs with tables, code and headings intact.
        </div>
      </div>
    ),
    size,
  )
}
