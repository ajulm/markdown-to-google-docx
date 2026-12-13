# Markdown → Google Docs

A Next.js web tool that turns Markdown into rich text you can paste
straight into Google Docs — formatting intact.

Paste Markdown on the left, get a GitHub-style preview on the right, hit
**Copy for Docs**, and paste (`Cmd/Ctrl+V`) into a Google Doc.

## Why

Google Docs strips CSS classes and stylesheets on paste. It *does* respect
inline `style="…"`, the `border` attribute on tables, and inline font
families. This tool builds a Docs-safe HTML clone by walking the rendered
preview and inlining every style, so the paste survives.

## Features

- **GitHub-flavored Markdown** — headings, lists, tables, blockquotes, links,
  rules (via [marked](https://github.com/markedjs/marked)).
- **Syntax-highlighted code** — colors inlined as `<span style="color:…">` so
  they survive the paste (via [highlight.js](https://highlightjs.org/)).
- **Code blocks that don't break** — emitted as a 1×1 shaded table cell, the
  only paste construct Docs fills edge-to-edge. No broken per-line gray bands.
- **Real headings** — explicit point sizes give Docs' importer an unambiguous
  signal, so headings land in the outline and body text stays Normal.
- **Sanitized** — output runs through [DOMPurify](https://github.com/cure53/DOMPurify).
- **No server** — everything runs in the browser. Static export, so it hosts
  anywhere (Vercel, GitHub Pages, any static host).

## Usage

**Live:** https://ajulm.github.io/markdown-to-google-docx/

Or run it locally:

```bash
npm install
npm run dev      # http://localhost:3000
```

1. Type or paste Markdown in the left pane.
2. Check the live preview on the right.
3. Click **Copy for Docs** (or `Cmd/Ctrl+Enter`).
4. Paste into Google Docs.

Click **Example** to load a sample document.

## Deploy

**Vercel** (recommended): import the repo at [vercel.com/new](https://vercel.com/new). Next.js is detected automatically, no settings needed.
Set `NEXT_PUBLIC_SITE_URL` to your production URL so canonical/OG/sitemap URLs are right.

**Static export:** `npm run build` writes a plain static site to `out/`. For a sub-path host such as GitHub Pages, build with `BASE_PATH=/markdown-to-google-docx`.

Social previews need `public/og-image.png` (1200×630), which isn't in the repo yet.

## How it works

`buildDocsHtml()` (in `lib/app.ts`) clones the preview DOM and rewrites it for Docs:

- Tables get `border` attr + inline borders, header shading, zebra rows.
- Code blocks are serialized (hljs colors inlined, spaces → `&nbsp;`,
  newlines → `<br>`) into one shaded table cell.
- Inline code becomes a gray pill; blockquotes get a left rule; links get
  underline + color.
- Headings get explicit point sizes; body text is pinned to 11pt.

The result is written to the clipboard as `text/html` via a `copy`-event
handler, with an async Clipboard API fallback.

## License

MIT
