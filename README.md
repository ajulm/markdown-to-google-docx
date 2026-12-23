# Markdown → Google Docs

[![CI](https://github.com/ajulm/markdown-to-google-docx/actions/workflows/ci.yml/badge.svg)](https://github.com/ajulm/markdown-to-google-docx/actions/workflows/ci.yml)

**Live:** https://markdown-to-google-docx.vercel.app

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
- **Task lists** — `- [ ]` / `- [x]` paste as ☐ / ☑ (Docs drops checkbox inputs).
- **Docs → Markdown** — paste from a Google Doc into the left pane and it's converted
  back to Markdown (headings, bold/italic, inline code, links, lists, tables), via
  [turndown](https://github.com/mixmark-io/turndown). Undo restores what was there.
- **Open or drop a `.md` file**, and your text is kept across reloads (localStorage).
- **Sanitized** — output runs through [DOMPurify](https://github.com/cure53/DOMPurify).
- **No server** — everything runs in the browser. Static export, so it hosts
  anywhere (Vercel, GitHub Pages, any static host).

## Usage

Run it locally:

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # conversion tests (Node 23+, jsdom)
```

1. Type or paste Markdown in the left pane.
2. Check the live preview on the right.
3. Click **Copy for Docs** (or `Cmd/Ctrl+Enter`).
4. Paste into Google Docs.

Click **Example** to load a sample document.

## Deploy

Hosted on **Vercel**: Next.js is detected automatically. Set `NEXT_PUBLIC_SITE_URL` to the production URL so canonical/OG/sitemap URLs are right.

`npm run build` also writes a plain static site to `out/` (social preview image included), so any static host works. For a sub-path host such as GitHub Pages, build with `BASE_PATH=/markdown-to-google-docx`.

## How it works

`buildDocsHtml()` (in `lib/docs.ts`, tested in `lib/docs.test.ts`) clones the preview DOM and rewrites it for Docs:

- Tables get `border` attr + inline borders, header shading, zebra rows.
- Code blocks are serialized (hljs colors inlined, spaces → `&nbsp;`,
  newlines → `<br>`) into one shaded table cell.
- Inline code becomes a gray pill; blockquotes get a left rule; links get
  underline + color.
- Headings get explicit point sizes; body text is pinned to 11pt.

The result is written to the clipboard as `text/html` via a `copy`-event
handler, with an async Clipboard API fallback.

The reverse path, `docsToMarkdown()` (`lib/fromDocs.ts`), handles Docs' clipboard shape:
it unwraps the `<b id="docs-internal-guid-…">` wrapper (otherwise everything turns bold),
maps styled `<span>`s to `<strong>`/`<em>`/`<code>`, drops the `<p>` Docs puts in every list
item and table cell, and treats a table's first row as the header. Parsing happens in an
inert `DOMParser` document, so pasted HTML never runs or loads anything.

## Design decisions

- **Inline styles, not CSS.** Docs drops classes and `<style>` on paste, so every style is written onto the element.
- **Table cells for full-width backgrounds.** Docs paints a paragraph background only behind the text, so a styled `<pre>` pastes as broken gray bands. A 1×1 table cell is the one construct Docs fills edge to edge; code blocks and blockquote bars use it.
- **Explicit point sizes.** Docs guesses heading levels from font-size contrast, so headings get fixed sizes and body text is pinned to 11pt.
- **Browser only.** No server, no upload: the Markdown never leaves the page.
- **Tests check invariants, not exact HTML.** The preview isn't a faithful proxy for Docs, so any change to the output still gets a real paste test.

## License

MIT
