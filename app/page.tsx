'use client'

import { useEffect, useRef } from 'react'
import { initApp } from '../lib/app'

const PLACEHOLDER = `Type or paste Markdown here…

# Like this
**bold**, *italic*, [links](https://example.com), \`code\`,
- lists
- and tables

Then hit ‘Copy for Docs’ and paste into Google Docs.
Or paste from a Google Doc here to get Markdown back.`

export default function Page() {
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return // StrictMode runs effects twice in dev; wire listeners once
    started.current = true
    initApp()
  }, [])

  return (
    <div className="app">
      <header>
        <div className="brand">
          <h1>Markdown <em>→</em> Google Docs</h1>
          <div className="tag">paste markdown · copy · paste into docs</div>
        </div>
        <div className="toolbar">
          <button id="openBtn" title="Open a .md file (or drop one on the editor)">Open</button>
          <input id="fileInput" type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden />
          <button id="loadExample" title="Load an example">Example</button>
          <button id="clearBtn" title="Clear input">Clear</button>
          <button id="copyBtn" className="primary" title="Copy formatted output for Google Docs">Copy for Docs</button>
        </div>
      </header>

      <section className="panes">
        <div className="pane">
          <div className="pane-head">
            <span className="label">Markdown</span>
            <span className="meta" id="charCount">0 chars</span>
          </div>
          <textarea id="input" spellCheck={false} placeholder={PLACEHOLDER}></textarea>
        </div>

        <div className="pane">
          <div className="pane-head">
            <span className="label">Preview</span>
            <span className="meta" id="wordCount">0 words</span>
          </div>
          <div id="preview"></div>
        </div>
      </section>

      <div className="status">
        <div className="hint">Tip: <em>paste with Cmd/Ctrl+V</em> into Google Docs to keep formatting.</div>
        <div id="statusMsg">Ready.</div>
      </div>
    </div>
  )
}
