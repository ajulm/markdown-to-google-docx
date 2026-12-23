// Fixture mimics Google Docs clipboard HTML (docs-internal-guid wrapper, styled spans, <p> in li/td).
// It's hand-built from Docs' known output shape; re-check against a real Docs copy when Docs changes.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { docsToMarkdown, isDocsHtml } from './fromDocs.ts'

const DOCS = `<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-abc123">
<h1 dir="ltr"><span style="font-size:20pt;font-weight:400;">Quarterly Update</span></h1>
<p dir="ltr"><span style="font-weight:400;">Plain, </span><span style="font-weight:700;">bold</span><span style="font-weight:400;">, </span><span style="font-style:italic;font-weight:400;">italic</span><span style="font-weight:400;"> and </span><span style="font-family:'Courier New',monospace;font-weight:400;">code</span><span style="font-weight:400;">. </span><a href="https://example.com"><span style="color:#1155cc;text-decoration:underline;">link</span></a></p>
<ul><li dir="ltr"><p dir="ltr"><span style="font-weight:400;">one</span></p></li><li dir="ltr"><p dir="ltr"><span style="font-weight:400;">two</span></p></li></ul>
<div dir="ltr"><table><tbody><tr><td><p dir="ltr"><span>Metric</span></p></td><td><p dir="ltr"><span>Value</span></p></td></tr><tr><td><p dir="ltr"><span>Users</span></p></td><td><p dir="ltr"><span>184</span></p></td></tr></tbody></table></div>
</b>`

const md = (html: string) => docsToMarkdown(html, new JSDOM('').window.document)

test('detects Docs clipboard HTML', () => {
  assert.ok(isDocsHtml(DOCS))
  assert.ok(!isDocsHtml('<p>plain web page</p>'))
})

test('converts Docs formatting to Markdown', () => {
  const out = md(DOCS)
  assert.match(out, /^# Quarterly Update$/m)
  assert.match(out, /Plain, \*\*bold\*\*, \*italic\* and `code`\. \[link\]\(https:\/\/example\.com\)/)
  assert.doesNotMatch(out, /\*\*Plain/, 'outer docs-internal-guid <b> must not bold everything')
  assert.match(out, /^- one\n- two$/m, 'tight list, no blank lines between items')
  assert.match(out, /\| Metric \| Value \|\n\| --- \| --- \|\n\| Users \| 184 \|/)
})

test('pipes in table cells are escaped', () => {
  const out = md('<b id="docs-internal-guid-x"><table><tr><td>a|b</td></tr></table></b>')
  assert.match(out, /\| a\\\|b \|/)
})

test('ordered and nested lists', () => {
  const out = md('<b id="docs-internal-guid-x"><ol><li><p>a</p></li><li><p>b</p><ul><li><p>c</p></li></ul></li></ol></b>')
  assert.equal(out, '1. a\n2. b\n   - c\n')
})
