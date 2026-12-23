# Project: Markdown → Google Docs

Next.js (App Router, static export) browser tool. All logic is client-side.
Layout in `app/`, markup in `app/page.tsx`, styles in `app/globals.css`, and the
conversion/copy logic in `lib/app.ts` (ported verbatim from the original
single-file `index.html`; it is `@ts-nocheck` on purpose). Libs are pinned npm
deps (marked 12.0.2, dompurify 3.0.11, highlight.js 11.9.0) matching the old CDN
versions. Deploys to Vercel; `npm run build` also emits a static `out/`.

## Constraints that drive the design

Google Docs paste importer:
- **Strips** CSS classes and `<style>` rules.
- **Respects** inline `style="…"`, `<table border>`, inline `font-family`.
- Paints a paragraph `background` only behind text runs (character highlight),
  NOT full block width — so styled `<pre>` lands as broken gray bands. Use a
  **table cell** for any full-width background (e.g. code blocks).
- Infers heading level from font-size contrast — set explicit point sizes.

Any change to copy output must be tested by an actual paste into Google Docs;
the preview pane is not a faithful proxy for what Docs renders.

## Key functions

- `buildDocsHtml(preview)` (`lib/docs.ts`, tested by `npm test`) — clones the preview and inlines all Docs-safe styles.
- `serializeCode()` — code subtree → Docs-safe HTML (inline hljs colors,
  spaces → nbsp, `\n` → `<br>`).
- `copyAsRichText()` (`lib/app.ts`, inside `initApp()`) — writes `text/html` + `text/plain` to the clipboard.
