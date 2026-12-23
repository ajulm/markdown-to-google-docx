// Google Docs clipboard HTML -> Markdown (the reverse of lib/docs.ts).
// Docs doesn't emit <strong>/<em>/<code>: it wraps everything in
// <b id="docs-internal-guid-…" style="font-weight:normal"> and marks formatting with
// inline styles on <span>. So: normalize those spans to semantic tags, then let turndown convert.
import TurndownService from 'turndown'

export const isDocsHtml = (html: string) => html.includes('docs-internal-guid')

const MONO = /mono|courier|consolas|menlo/i

function normalize(root: HTMLElement, doc: Document) {
  // 1. The outer <b> is a wrapper, not bold.
  root.querySelectorAll('b[id^="docs-internal-guid"]').forEach((b) => b.replaceWith(...b.childNodes))

  // 2. Styled spans -> <strong>/<em>/<code>.
  root.querySelectorAll('span').forEach((span) => {
    const st = span.style
    let inner: Node[] = [...span.childNodes]
    const wrap = (tag: string) => {
      const el = doc.createElement(tag)
      el.append(...inner)
      inner = [el]
    }
    if (MONO.test(st.fontFamily)) wrap('code')
    if (st.fontStyle === 'italic') wrap('em')
    if (st.fontWeight === 'bold' || Number(st.fontWeight) >= 600) wrap('strong')
    span.replaceWith(...inner)
  })

  // 3. Docs puts a <p> inside every <li> and table cell; that would make loose lists / broken tables.
  root.querySelectorAll('li > p, td > p, th > p').forEach((p) => p.replaceWith(...p.childNodes))
}

function cellText(cell: Element, td: TurndownService) {
  return td.turndown(cell as HTMLElement).replace(/\n+/g, ' ').replace(/\|/g, '\\|').trim()
}

export function docsToMarkdown(html: string, doc: Document): string {
  // Work entirely inside a DOMParser document: it's inert (no scripts, no image loads, no
  // event handlers). Never move these nodes into the live page document.
  const parsed = new doc.defaultView!.DOMParser().parseFromString(html, 'text/html')
  const root = parsed.body
  normalize(root, parsed)

  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' })
  // Docs has no header-row markup; treat the first row as the header (GFM tables need one).
  td.addRule('table', {
    filter: 'table',
    replacement: (_content, node) => {
      const rows = [...(node as HTMLTableElement).rows].map((r) => [...r.cells].map((c) => cellText(c, td)))
      if (!rows.length) return ''
      const line = (cells: string[]) => `| ${cells.join(' | ')} |`
      return '\n\n' + [line(rows[0]), line(rows[0].map(() => '---')), ...rows.slice(1).map(line)].join('\n') + '\n\n'
    },
  })
  // Turndown pads markers to 4 columns ("-   item"); use the common "- item" / "1. item".
  td.addRule('listItem', {
    filter: 'li',
    replacement: (content, node) => {
      const parent = node.parentNode as HTMLElement
      const index = [...parent.children].indexOf(node as HTMLElement)
      const prefix = parent.nodeName === 'OL' ? `${Number(parent.getAttribute('start') || 1) + index}. ` : '- '
      const body = content.replace(/^\n+/, '').replace(/\n+$/, '\n').replace(/\n(?=.)/g, '\n' + ' '.repeat(prefix.length))
      return prefix + body + (node.nextSibling && !body.endsWith('\n') ? '\n' : '')
    },
  })
  return td.turndown(root).trim() + '\n'
}
