// @ts-nocheck
// Docs-safe HTML conversion, moved out of initApp() so it can be tested without the UI.
// Logic unchanged from the original index.html port; only `document` -> preview.ownerDocument.
// Any change here still needs a real paste test into Google Docs.
// -- Build a Docs-friendly HTML clone ----
// Google Docs strips CSS classes and stylesheet rules, but it DOES respect:
//   - inline `style="..."` on most elements
//   - the `border` attribute on <table>
//   - font-family inline on <pre>/<code>
// So we clone the preview, walk it, and inline GitHub-flavored styles.
// Note: Docs does NOT preserve border-radius — inline code "pills" land as
// gray rectangles. Background color + monospace font still survives.
export function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Serialize a highlighted <code> subtree to Docs-safe HTML:
//   - keep hljs colors as inline <span style="color:…"> (Docs strips classes,
//     but preserves inline color), so highlighting survives the paste
//   - spaces -> nbsp (Docs collapses ordinary space runs, killing indentation)
//   - newlines -> <br> (Docs would otherwise split each line into its own
//     paragraph + outline entry)
export function serializeCode(node) {
  let out = '';
  node.childNodes.forEach(ch => {
    if (ch.nodeType === 3) { // text
      out += escHtml(ch.nodeValue).replace(/ /g, ' ').replace(/\n/g, '<br>');
    } else if (ch.nodeType === 1) { // element (hljs span)
      // escape: a raw inline color (e.g. a var() with quotes in <pre> without <code>) must not break out of the attribute
    const color = escHtml(ch.style.color).replace(/"/g, '&quot;');
      const inner = serializeCode(ch);
      out += color ? `<span style="color:${color}">${inner}</span>` : inner;
    }
  });
  return out;
}

export function buildDocsHtml(preview) {
  const doc = preview.ownerDocument;
  // Pin each hljs span's color inline on the LIVE tree before cloning —
  // getComputedStyle only resolves theme-CSS colors on in-DOM nodes.
  preview.querySelectorAll('pre code span').forEach(s => {
    s.style.color = doc.defaultView.getComputedStyle(s).color;
  });

  const root = preview.cloneNode(true);

  // Body text: pin to 11pt so Docs classifies it as Normal, not a heading.
  // Runs BEFORE code blocks become table cells, so the 6pt code cell keeps its size.
  root.querySelectorAll('p, li, td, th, blockquote').forEach(el => {
    el.style.fontSize = '11pt';
  });

  // Task lists: Docs drops <input> on paste, so swap checkboxes for glyphs.
  root.querySelectorAll('input[type="checkbox"]').forEach(i => {
    i.replaceWith(doc.createTextNode(i.hasAttribute('checked') ? '☑' : '☐'));
  });

  const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";
  const BORDER = '1px solid #d0d7de';
  const HEADER_BG = '#f6f8fa';

  // Tables: bordered, header shaded, zebra rows
  root.querySelectorAll('table').forEach(t => {
    t.setAttribute('border', '1');
    t.style.borderCollapse = 'collapse';
    t.style.border = BORDER;
    t.style.margin = '8px 0';
  });
  root.querySelectorAll('th, td').forEach(c => {
    c.style.border = BORDER;
    c.style.padding = '6px 13px';
    c.style.verticalAlign = 'top';
  });
  root.querySelectorAll('th').forEach(c => {
    c.style.background = HEADER_BG;
    c.style.fontWeight = '600';
  });
  // Zebra stripes — apply background to even-indexed body rows inline,
  // since Docs ignores :nth-child rules.
  root.querySelectorAll('tbody').forEach(tbody => {
    const rows = tbody.querySelectorAll('tr');
    rows.forEach((tr, i) => {
      if (i % 2 === 1) tr.style.background = HEADER_BG;
    });
  });

  // Code blocks — wrap in a 1x1 table.
  // Docs paints a paragraph `background` only behind text runs (character
  // highlight), NOT the full block width, and each <br> line carries
  // line-leading the highlight skips — so a styled <pre> lands as broken
  // gray bands with white gaps between lines. A TABLE CELL is the one
  // construct Docs fills edge-to-edge with a uniform background on paste.
  // serializeCode keeps hljs colors inline, spaces -> nbsp (indentation),
  // \n -> <br>; blank lines get one nbsp so the cell stays one block.
  root.querySelectorAll('pre').forEach(p => {
    const codeEl = p.querySelector('code') || p;
    const code = serializeCode(codeEl)
      .replace(/(<br>)+$/, '')
      .split('<br>')
      .map(line => line.trim() === '' ? '\u00A0' : line)
      .join('<br>');

    const cellStyle = [
      `background:${HEADER_BG}`,
      `border:${BORDER}`,
      'padding:8px 12px',
      `font-family:${MONO}`,
      'font-size:6pt',
      'color:#1f2328',
      'line-height:1.1',
      'white-space:pre',
    ].join(';');

    const table = doc.createElement('table');
    table.setAttribute('border', '0');
    table.setAttribute('cellspacing', '0');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.margin = '8px 0';
    table.innerHTML =
      `<tbody><tr><td style="${cellStyle}">${code}</td></tr></tbody>`;
    p.replaceWith(table);
  });

  // Inline code (not inside <pre>) — gray pill
  root.querySelectorAll('code').forEach(c => {
    if (c.parentElement && c.parentElement.tagName === 'PRE') return;
    c.style.fontFamily = MONO;
    c.style.background = HEADER_BG;
    c.style.padding = '.2em .4em';
    c.style.borderRadius = '6px';
    c.style.fontSize = '85%';
    c.style.color = '#1f2328';
  });

  // Blockquotes — Docs strips border-left on a <blockquote>, so the GitHub
  // accent bar vanishes. A TABLE CELL is the one construct Docs fills
  // edge-to-edge, so render the bar as a narrow colored left cell and the
  // quote text in a right cell. border-collapse:collapse + cellspacing 0
  // keeps the bar flush against the text.
  root.querySelectorAll('blockquote').forEach(b => {
    // Zero the inner paragraph margins — Docs gives each <p> default spacing,
    // which stretches the cell taller than the text.
    b.querySelectorAll('p').forEach(p => {
      p.style.margin = '0';
      p.style.lineHeight = '1.2';
    });
    const inner = b.innerHTML;
    const barStyle = [
      'background:#d0d7de',
      'width:2px',
      'padding:0',
      'border:0',
    ].join(';');
    const textStyle = [
      'padding:0 0 0 8px',
      'border:0',
      'color:#59636e',
      'font-size:11pt',
    ].join(';');

    const table = doc.createElement('table');
    table.setAttribute('border', '0');
    table.setAttribute('cellspacing', '0');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.margin = '8px 0';
    table.innerHTML =
      `<tbody><tr><td style="${barStyle}"></td>` +
      `<td style="${textStyle}">${inner}</td></tr></tbody>`;
    b.replaceWith(table);
  });

  // Links
  root.querySelectorAll('a').forEach(a => {
    a.style.color = '#0969da';
    a.style.textDecoration = 'underline';
  });

  // Horizontal rule
  root.querySelectorAll('hr').forEach(h => {
    h.style.border = '0';
    h.style.borderTop = BORDER;
    h.style.margin = '12px 0';
  });

  // Headings: sans-serif, semibold, with EXPLICIT point sizes.
  // Docs' paste importer infers heading level from font-size contrast. With
  // no sizes set, headings inherit the wrapper's 11pt — same as body — so
  // Docs guesses and dumps every short/bold paragraph into the outline.
  // Distinct sizes give it an unambiguous signal: big = heading, 11pt = body.
  const H_SIZE = { H1: '22pt', H2: '17pt', H3: '14pt', H4: '12pt', H5: '11pt', H6: '11pt' };
  root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(h => {
    h.style.fontFamily = 'Arial, sans-serif';
    h.style.fontWeight = '600';
    h.style.color = '#1f2328';
    h.style.fontSize = H_SIZE[h.tagName] || '11pt';
  });

  return root.innerHTML;
}
