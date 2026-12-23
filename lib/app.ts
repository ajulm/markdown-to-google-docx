// @ts-nocheck
// ponytail: logic ported verbatim from the original single-file index.html (DOM-walking
// code that Google Docs paste depends on). Typing it is a later job; do not "clean up"
// buildDocsHtml/serializeCode without a real paste test into Google Docs.
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common' // same language set as the old CDN build
import { buildDocsHtml } from './docs'
import { docsToMarkdown, isDocsHtml } from './fromDocs'

export function initApp() {
    // Configure marked: GFM, line breaks, no mangling
    marked.setOptions({
      gfm: true,
      breaks: false,
      headerIds: false,
      mangle: false,
    });

    const input    = document.getElementById('input');
    const preview  = document.getElementById('preview');
    const copyBtn  = document.getElementById('copyBtn');
    const clearBtn = document.getElementById('clearBtn');
    const exampleBtn = document.getElementById('loadExample');
    const charCount = document.getElementById('charCount');
    const wordCount = document.getElementById('wordCount');
    const statusMsg = document.getElementById('statusMsg');
    const openBtn  = document.getElementById('openBtn');
    const fileInput = document.getElementById('fileInput');
    const STORE_KEY = 'md2docs:input';

    const EXAMPLE = `# Quarterly Update

  A short *editorial* on what shipped, what slipped, and what's next.

  ## Highlights

  - **Payouts v1.2** — BankAccount slice merged, NPI integration in review
  - **SMS credits** — English 160ch / Nepali 70ch billing live
  - **Docs** — \`suqo-wiki\` auto-sync running nightly

  > Quality is never an accident; it is always the result of intelligent effort.

  ## Numbers

  | Metric        | Last Qtr | This Qtr | Δ      |
  |---------------|---------:|---------:|-------:|
  | Active users  |      120 |      184 |  +53%  |
  | Revenue (NPR) |  240,000 |  410,000 |  +71%  |
  | Payouts       |        — |       38 |    —   |

  ## Code Snippet

  \`\`\`python
  def compute_payout(seller, period):
      gross = seller.collected_for(period)
      fees  = gross * Decimal("0.025")
      return gross - fees
  \`\`\`

  ### Next Up

  1. Withdrawal request UI
  2. NCHL NPI debit authorization flow
  3. Admin-facing reconciliation report

  [Read the full doc →](https://example.com/q3)
  `;

    function render() {
      const md = input.value;
      const dirty = marked.parse(md);
      const clean = DOMPurify.sanitize(dirty, { USE_PROFILES: { html: true } });

      // Preserve the preview's scroll position — replacing innerHTML resets
      // scrollTop to 0, which yanks the pane back to the top on every keystroke.
      const prevScroll = preview.scrollTop;
      preview.innerHTML = clean;

      // Syntax-highlight code blocks (adds .hljs-* class spans, colored by theme CSS)
      preview.querySelectorAll('pre code').forEach(el => hljs.highlightElement(el));
      preview.scrollTop = prevScroll;

      charCount.textContent = md.length + ' chars';
      const words = md.trim() ? md.trim().split(/\s+/).length : 0;
      wordCount.textContent = words + ' words';
      try { localStorage.setItem(STORE_KEY, md); } catch {} // private mode / quota: just don't persist
    }

    input.addEventListener('input', render);

    clearBtn.addEventListener('click', () => {
      input.value = '';
      render();
      setStatus('Cleared.');
      input.focus();
    });

    exampleBtn.addEventListener('click', () => {
      input.value = EXAMPLE;
      render();
      setStatus('Example loaded.');
    });

    // -- Open / drop a Markdown file ----
    async function loadFile(file) {
      if (!file) return;
      input.value = await file.text();
      render();
      setStatus('Opened ' + file.name + '.');
    }
    openBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { loadFile(fileInput.files[0]); fileInput.value = ''; });
    input.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
    input.addEventListener('drop', (e) => {
      if (!e.dataTransfer.files.length) return; // plain text drags keep the native behavior
      e.preventDefault();
      loadFile(e.dataTransfer.files[0]);
    });

    // -- Paste from Google Docs -> Markdown ----
    // Only Docs clipboard HTML is converted; any other paste stays plain text.
    // insertText keeps the paste on the textarea's undo stack, so Cmd/Ctrl+Z works.
    input.addEventListener('paste', (e) => {
      const html = e.clipboardData.getData('text/html');
      if (!html || !isDocsHtml(html)) return;
      e.preventDefault();
      const md = docsToMarkdown(html, document);
      if (!document.execCommand('insertText', false, md)) {
        input.setRangeText(md, input.selectionStart, input.selectionEnd, 'end');
      }
      render();
      setStatus('Converted from Google Docs to Markdown.');
    });

    function setStatus(msg) {
      statusMsg.textContent = msg;
    }


    // -- Copy as rich text (HTML on the clipboard) ----
    // Strategy: intercept the browser's native 'copy' event and write
    // text/html + text/plain directly into clipboardData. This works on
    // file://, requires no permissions, and is supported everywhere.
    // Falls back to navigator.clipboard.write only if execCommand fails.
    async function copyAsRichText() {
      const html  = buildDocsHtml(preview);
      const plain = input.value;

      const wrapped =
        '<meta charset="utf-8">' +
        '<div style="font-family: Arial, sans-serif; font-size: 11pt; color: #000;">' +
        html +
        '</div>';

      // --- Primary: copy-event handler (most reliable) ---
      const handler = (e) => {
        e.preventDefault();
        e.clipboardData.setData('text/html',  wrapped);
        e.clipboardData.setData('text/plain', plain);
      };

      let ok = false;
      document.addEventListener('copy', handler);
      try {
        // execCommand('copy') needs a non-empty selection in some browsers.
        // Create one in a throwaway element.
        const stash = document.createElement('div');
        stash.textContent = '\u200B'; // zero-width char
        stash.style.position = 'fixed';
        stash.style.left = '-9999px';
        stash.style.top = '0';
        document.body.appendChild(stash);

        const range = document.createRange();
        range.selectNodeContents(stash);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        ok = document.execCommand('copy');
        sel.removeAllRanges();
        document.body.removeChild(stash);
      } catch (err) {
        console.warn('execCommand copy failed:', err);
      } finally {
        document.removeEventListener('copy', handler);
      }

      // --- Fallback: async Clipboard API ---
      if (!ok) {
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            const item = new ClipboardItem({
              'text/html':  new Blob([wrapped], { type: 'text/html' }),
              'text/plain': new Blob([plain],   { type: 'text/plain' }),
            });
            await navigator.clipboard.write([item]);
            ok = true;
          }
        } catch (err) {
          console.error('Clipboard API failed:', err);
          setStatus('Copy failed: ' + err.message);
          return;
        }
      }

      if (ok) {
        flashCopySuccess();
      } else {
        setStatus('Copy failed. Try a different browser or check permissions.');
      }
    }

    function flashCopySuccess() {
      copyBtn.classList.add('success');
      copyBtn.textContent = 'Copied — paste into Docs';
      setStatus('Copied as rich text.');
      setTimeout(() => {
        copyBtn.classList.remove('success');
        copyBtn.textContent = 'Copy for Docs';
      }, 2200);
    }

    copyBtn.addEventListener('click', copyAsRichText);

    // Keyboard shortcut: Cmd/Ctrl + Enter
    input.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        copyAsRichText();
      }
    });

    // -- Synced scrolling ----
    // Drive the two panes off the same scroll fraction. A guard flag stops the
    // programmatic scrollTop write from re-firing the other pane's listener,
    // which would otherwise ping-pong and fight the user's scroll.
    let syncing = false;
    function linkScroll(from, to) {
      from.addEventListener('scroll', () => {
        if (syncing) return;
        syncing = true;
        const max = from.scrollHeight - from.clientHeight;
        const frac = max > 0 ? from.scrollTop / max : 0;
        to.scrollTop = frac * (to.scrollHeight - to.clientHeight);
        // Release after this frame so the echoed 'scroll' event is ignored.
        requestAnimationFrame(() => { syncing = false; });
      });
    }
    linkScroll(input, preview);
    linkScroll(preview, input);

    // Tagline: wrap each word in a staggered fade-up span.
    const tagEl = document.querySelector('.brand .tag');
    if (tagEl) {
      const words = tagEl.textContent.split(/(\s+)/);
      tagEl.textContent = '';
      let i = 0;
      words.forEach(tok => {
        if (/^\s+$/.test(tok)) { tagEl.appendChild(document.createTextNode(tok)); return; }
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = tok;
        span.style.animationDelay = (0.25 + i * 0.06) + 's';
        tagEl.appendChild(span);
        i++;
      });
    }

    // Initial render: last session's text, else the example so the app doesn't look empty
    let saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch {}
    input.value = saved ?? EXAMPLE;
    render();
}
