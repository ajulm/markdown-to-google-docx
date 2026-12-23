import { ImageResponse } from 'next/og'

export const dynamic = 'force-static'
export const alt = 'Markdown ⇄ Google Docs: formatting that survives the paste, both ways'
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
          {/* SVG: the bundled OG font has no ⇄ glyph (same path as the page header) */}
          <svg width="84" height="56" viewBox="0 0 48 32" style={{ margin: '0 28px', flexShrink: 0 }}>
            <path d="M4 10h38M32 2l10 8-10 8M44 22H6M16 14 6 22l10 8" fill="none" stroke="#8B3A1F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Google Docs</span>
        </div>
        <div style={{ fontSize: 40, marginTop: 32, color: '#59636e' }}>
          Formatting that survives the paste, both ways. Tables, code and headings intact.
        </div>
      </div>
    ),
    size,
  )
}
