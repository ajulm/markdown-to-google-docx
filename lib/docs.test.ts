// Run: npm test (Node's built-in runner; Node 23+ runs .ts directly).
// Checks the Docs-paste invariants from .claude/CLAUDE.md, not exact HTML.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { marked } from 'marked'
import createDOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'
import { buildDocsHtml } from './docs.ts'

function convert(md: string): Document {
  const { window } = new JSDOM('<div id="preview"></div>')
  const preview = window.document.getElementById('preview')!
  preview.innerHTML = createDOMPurify(window).sanitize(marked.parse(md) as string, { USE_PROFILES: { html: true } })
  preview.querySelectorAll('pre code').forEach((el) => hljs.highlightElement(el as HTMLElement))
  return new JSDOM(buildDocsHtml(preview)).window.document
}

test('code block becomes one shaded table cell with nbsp indentation and <br> lines', () => {
  const out = convert('```python\ndef f():\n    return 1\n```')
  assert.equal(out.querySelector('pre'), null)
  const td = out.querySelector('table td') as HTMLElement
  assert.equal(td.style.background, 'rgb(246, 248, 250)')
  assert.equal(td.querySelectorAll('br').length, 1)
  assert.ok(td.textContent!.includes('\u00A0\u00A0\u00A0\u00A0return'))
})

test('headings get explicit point sizes, body pinned to 11pt', () => {
  const out = convert('# A\n\n## B\n\ntext')
  assert.equal(out.querySelector('h1')!.style.fontSize, '22pt')
  assert.equal(out.querySelector('h2')!.style.fontSize, '17pt')
  assert.equal(out.querySelector('p')!.style.fontSize, '11pt')
})

test('tables get border attribute and zebra rows', () => {
  const out = convert('| a |\n|---|\n| 1 |\n| 2 |')
  assert.equal(out.querySelector('table')!.getAttribute('border'), '1')
  const rows = out.querySelectorAll('tbody tr') as NodeListOf<HTMLElement>
  assert.equal(rows[0].style.background, '')
  assert.notEqual(rows[1].style.background, '')
})

test('blockquote becomes a two-cell table (bar + text)', () => {
  const out = convert('> quoted')
  assert.equal(out.querySelector('blockquote'), null)
  assert.equal(out.querySelectorAll('table td').length, 2)
})

test('script is sanitized out', () => {
  const out = convert('hi <script>alert(1)</script><img src=x onerror=alert(1)>')
  assert.equal(out.querySelector('script'), null)
  assert.equal(out.querySelector('img')!.getAttribute('onerror'), null)
})

test('raw inline color in <pre> cannot break out of the style attribute', () => {
  const out = convert(`<pre><span style='color: var(--x, "a\\" onmouseover=alert(1) b")'>x</span></pre>`)
  assert.equal(out.querySelector('[onmouseover]'), null)
})

test('code cell keeps its small font (not overwritten by the 11pt body rule)', () => {
  const td = convert('```\nx\n```').querySelector('table td') as HTMLElement
  assert.equal(td.style.fontSize, '6pt')
})

test('task list checkboxes become glyphs', () => {
  const out = convert('- [ ] todo\n- [x] done')
  assert.equal(out.querySelector('input'), null)
  const items = [...out.querySelectorAll('li')].map((li) => li.textContent!.trim())
  assert.deepEqual(items, ['☐ todo', '☑ done'])
})
