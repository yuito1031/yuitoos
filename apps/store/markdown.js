/* ===== YuitoOS Store App: Markdown Editor ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'markdown';
  const STYLE_ID = 'yuito-markdown-style';
  const STORAGE_KEY = 'markdown_editor_data';
  const MAX_SAVE_CHARS = 200000;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2MB

  const LIST_ITEM_RE = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
  const TASK_ITEM_RE = /^\[([ xX])\]\s+(.*)$/;
  const HEADING_RE = /^(#{1,6})\s+(.*)$/;
  const FENCE_RE = /^ {0,3}(`{3,}|~{3,})([^\n]*)$/;
  const HR_RE = /^\s*(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/;
  const QUOTE_RE = /^\s*>\s?(.*)$/;

  const HTML_ESC = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  function escHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => HTML_ESC[ch] || ch);
  }

  function unescHtml(str) {
    return String(str ?? '')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ymd-app, .ymd-app * {
        box-sizing: border-box;
      }
      .ymd-app {
        height: 100%;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
      }
      .ymd-docbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ymd-group {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        min-width: 0;
      }
      .ymd-input,
      .ymd-select {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 11.5px;
        font-family: inherit;
        outline: none;
        min-width: 0;
        user-select: text;
      }
      .ymd-input:focus,
      .ymd-select:focus {
        border-color: var(--accent-cyan);
      }
      .ymd-select {
        max-width: 155px;
      }
      .ymd-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ymd-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ymd-title-input {
        width: 140px;
        font-weight: 700;
      }
      .ymd-btn,
      .ymd-tool,
      .ymd-pill {
        font-family: inherit;
      }
      .ymd-btn:focus-visible,
      .ymd-tool:focus-visible,
      .ymd-pill:focus-visible,
      .ymd-input:focus-visible,
      .ymd-select:focus-visible {
        outline: 2px solid var(--accent-cyan);
        outline-offset: 2px;
      }
      .ymd-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ymd-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymd-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ymd-btn.is-primary {
        border: none;
        background: var(--accent-gradient);
        color: #fff;
        padding: 5px 12px;
      }
      .ymd-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ymd-btn.is-danger {
        border-color: rgba(239, 68, 68, 0.65);
        background: rgba(239, 68, 68, 0.18);
        color: #fca5a5;
      }
      [data-theme="light"] .ymd-btn.is-danger {
        color: #b91c1c;
        background: rgba(239, 68, 68, 0.12);
      }
      .ymd-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        padding: 6px 8px;
        border-radius: 11px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ymd-fmt-group {
        display: flex;
        align-items: center;
        gap: 3px;
        flex-wrap: wrap;
      }
      .ymd-tool {
        min-width: 26px;
        height: 25px;
        padding: 0 7px;
        border: 1px solid transparent;
        border-radius: 7px;
        background: transparent;
        color: var(--text);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.1s ease, border-color 0.1s ease, opacity 0.1s ease;
      }
      .ymd-tool:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border);
      }
      .ymd-tool:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .ymd-sep {
        width: 1px;
        height: 16px;
        background: var(--border);
        margin: 0 2px;
      }
      .ymd-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 3px 9px;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ymd-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ymd-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ymd-workspace-wrap {
        flex: 1;
        min-height: 0;
        container-type: inline-size;
      }
      .ymd-workspace {
        height: 100%;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        min-height: 0;
      }
      .ymd-workspace.mode-edit {
        grid-template-columns: 1fr;
      }
      .ymd-workspace.mode-edit .ymd-preview-pane {
        display: none;
      }
      .ymd-workspace.mode-preview {
        grid-template-columns: 1fr;
      }
      .ymd-workspace.mode-preview .ymd-editor-pane {
        display: none;
      }
      @container (max-width: 540px) {
        .ymd-workspace.mode-split {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr 1fr;
        }
      }
      .ymd-pane {
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .ymd-pane-head {
        padding: 5px 10px;
        border-bottom: 1px solid var(--border);
        background: var(--tile-bg);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
      }
      .ymd-editor {
        flex: 1;
        min-height: 0;
        width: 100%;
        padding: 12px;
        border: none;
        background: transparent;
        color: var(--text);
        font-family: "JetBrains Mono", "Consolas", "Meiryo", monospace;
        font-size: 12.5px;
        line-height: 1.65;
        resize: none;
        outline: none;
        overflow-y: auto;
        user-select: text;
      }
      .ymd-preview {
        flex: 1;
        min-height: 0;
        padding: 14px 16px;
        overflow-y: auto;
        line-height: 1.72;
        font-size: 13px;
        color: var(--text);
        word-break: break-word;
        user-select: text;
      }
      .ymd-preview > :first-child {
        margin-top: 0;
      }
      .ymd-preview > :last-child {
        margin-bottom: 0;
      }
      .ymd-preview h1,
      .ymd-preview h2,
      .ymd-preview h3,
      .ymd-preview h4,
      .ymd-preview h5,
      .ymd-preview h6 {
        margin: 1.15em 0 0.5em;
        line-height: 1.35;
        font-weight: 800;
      }
      .ymd-preview h1 {
        font-size: 1.55em;
        padding-bottom: 0.25em;
        border-bottom: 1px solid var(--border-strong);
      }
      .ymd-preview h2 {
        font-size: 1.28em;
        padding-bottom: 0.2em;
        border-bottom: 1px solid var(--border);
      }
      .ymd-preview h3 { font-size: 1.1em; }
      .ymd-preview h4 { font-size: 1em; }
      .ymd-preview h5 { font-size: 0.92em; color: var(--text-muted); }
      .ymd-preview h6 { font-size: 0.85em; color: var(--text-muted); }
      .ymd-preview p {
        margin: 0.65em 0;
      }
      .ymd-preview a {
        color: #38bdf8;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      [data-theme="light"] .ymd-preview a {
        color: #0284c7;
      }
      .ymd-preview hr {
        border: none;
        border-top: 1px solid var(--border-strong);
        margin: 1.1em 0;
      }
      .ymd-preview blockquote {
        margin: 0.75em 0;
        padding: 0.35em 0.95em;
        border-left: 3px solid #38bdf8;
        background: rgba(56, 189, 248, 0.08);
        border-radius: 0 8px 8px 0;
        color: var(--text-muted);
      }
      .ymd-preview blockquote > :first-child { margin-top: 0; }
      .ymd-preview blockquote > :last-child { margin-bottom: 0; }
      .ymd-preview ul,
      .ymd-preview ol {
        margin: 0.5em 0;
        padding-left: 1.5em;
      }
      .ymd-preview li {
        margin: 0.22em 0;
      }
      .ymd-preview ul.ymd-task-list {
        padding-left: 1.4em;
      }
      .ymd-preview li.ymd-task-item {
        list-style: none;
        margin-left: -1.1em;
      }
      .ymd-preview .ymd-task-label {
        display: inline-flex;
        align-items: flex-start;
        gap: 7px;
        cursor: pointer;
      }
      .ymd-preview .ymd-task-cb {
        margin: 4px 0 0;
        accent-color: #10b981;
        cursor: pointer;
        flex-shrink: 0;
      }
      .ymd-preview .ymd-task-item.is-checked > .ymd-task-label > span {
        text-decoration: line-through;
        color: var(--text-muted);
      }
      .ymd-preview code {
        padding: 1px 5px;
        border-radius: 5px;
        background: rgba(148, 163, 184, 0.22);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 0.9em;
      }
      .ymd-codeblock {
        margin: 0.8em 0;
        border-radius: 10px;
        background: rgba(9, 14, 28, 0.72);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      [data-theme="light"] .ymd-codeblock {
        background: #0f172a;
        color: #e2e8f0;
      }
      .ymd-code-lang {
        padding: 4px 10px;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 10px;
        font-weight: 700;
        color: #94a3b8;
        background: rgba(255, 255, 255, 0.05);
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      }
      .ymd-codeblock pre {
        margin: 0;
        padding: 10px 12px;
        overflow-x: auto;
        color: #e2e8f0;
      }
      .ymd-codeblock pre code {
        padding: 0;
        background: none;
        font-size: 12px;
        line-height: 1.55;
      }
      .ymd-table-wrap {
        margin: 0.8em 0;
        overflow-x: auto;
      }
      .ymd-preview table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .ymd-preview th,
      .ymd-preview td {
        border: 1px solid var(--border-strong);
        padding: 6px 10px;
      }
      .ymd-preview th {
        background: var(--tile-bg);
        font-weight: 800;
      }
      .ymd-preview tbody tr:nth-child(even) {
        background: rgba(148, 163, 184, 0.06);
      }
      .ymd-preview img {
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        border: 1px solid var(--border);
        margin: 0.4em 0;
      }
      .ymd-preview-empty {
        color: var(--text-muted);
        font-size: 12px;
      }
      .ymd-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .ymd-foot-stats {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        font-variant-numeric: tabular-nums;
      }
      .ymd-save-state {
        font-size: 10.5px;
        font-weight: 700;
        white-space: nowrap;
      }
      .ymd-save-state.is-ok { color: #34d399; }
      .ymd-save-state.is-err { color: #f87171; }
      [data-theme="light"] .ymd-save-state.is-ok { color: #059669; }
      [data-theme="light"] .ymd-save-state.is-err { color: #dc2626; }
    `;
    document.head.appendChild(style);
  }

  function makeId() {
    return `md_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function sanitizeFilename(name) {
    const cleaned = String(name || '')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '_')
      .replace(/\.+$/, '');
    return cleaned || 'document';
  }

  function sanitizeUrl(raw, isImage) {
    const url = unescHtml(raw).trim();
    if (!url) return '';
    const check = url.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
    if (check.startsWith('#') || check.startsWith('./') || check.startsWith('../')) return url;
    if (check.startsWith('/') && !check.startsWith('//')) return url;
    if (/^https?:\/\//.test(check)) return url;
    if (!isImage && /^mailto:/.test(check)) return url;
    if (isImage && /^data:image\/(png|jpeg|jpg|gif|webp);base64,/.test(check)) return url;
    if (!/^[a-z][a-z0-9+.-]*:/.test(check)) return url;
    return '';
  }

  function makeHeadingSlug(rawText, slugCounts) {
    const plain = String(rawText || '')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_~\\]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
      .replace(/\s+/g, '-');
    const base = plain || 'section';
    const count = slugCounts.get(base) || 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }

  // ===== 内蔵 Markdown パーサー（XSS 対策・タスクリスト行番号保持） =====
  function formatEmphasis(s) {
    let out = s;
    out = out.replace(/\*\*\*([^\s*](?:[\s\S]*?[^\s*])?|[^\s*])\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*([^\s*](?:[\s\S]*?[^\s*])?|[^\s*])\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(?<![A-Za-z0-9])__([^\s_](?:[\s\S]*?[^\s_])?|[^\s_])__(?![A-Za-z0-9])/g, '<strong>$1</strong>');
    out = out.replace(/~~([^\s~](?:[\s\S]*?[^\s~])?|[^\s~])~~/g, '<del>$1</del>');
    out = out.replace(/\*([^\s*](?:[\s\S]*?[^\s*])?|[^\s*])\*/g, '<em>$1</em>');
    out = out.replace(/(?<![A-Za-z0-9])_([^\s_](?:[\s\S]*?[^\s_])?|[^\s_])_(?![A-Za-z0-9])/g, '<em>$1</em>');
    return out;
  }

  function renderInline(raw) {
    const src = String(raw ?? '');
    let prefix = 'YMDTOK';
    while (src.includes(prefix)) prefix += 'X';
    const tokens = [];
    const put = (html, plain = '') => {
      const key = `${prefix}${tokens.length}END`;
      tokens.push({ key, html, plain });
      return key;
    };
    const restorePlain = (str) => {
      let out = str;
      for (let idx = tokens.length - 1; idx >= 0; idx--) {
        out = out.split(tokens[idx].key).join(tokens[idx].plain);
      }
      return out;
    };

    // 1. インラインコード（先に退避して中の記号を解釈させない）
    let s = src.replace(/(`+)([\s\S]+?)\1/g, (_, _ticks, code) => {
      const body =
        code.length >= 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim()
          ? code.slice(1, -1)
          : code;
      return put(`<code>${escHtml(body)}</code>`, body);
    });

    // 2. バックスラッシュエスケープ
    s = s.replace(/\\([\\`*_{}[\]()#+\-.!~|>])/g, (_, ch) => put(escHtml(ch), ch));

    // 3. HTML エスケープ
    s = escHtml(s);

    // 4. 画像
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;((?:(?!&quot;).)*)&quot;)?\)/g, (m, alt, url, title) => {
      const safe = sanitizeUrl(restorePlain(url), true);
      if (!safe) return m;
      const cleanAlt = escHtml(unescHtml(restorePlain(alt)));
      const cleanTitle = title ? escHtml(unescHtml(restorePlain(title))) : '';
      const titleAttr = cleanTitle ? ` title="${cleanTitle}"` : '';
      return put(`<img src="${escHtml(safe)}" alt="${cleanAlt}"${titleAttr}>`, unescHtml(restorePlain(alt)));
    });

    // 5. リンク
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;((?:(?!&quot;).)*)&quot;)?\)/g, (m, label, url, title) => {
      const safe = sanitizeUrl(restorePlain(url), false);
      if (!safe) return m;
      const cleanTitle = title ? escHtml(unescHtml(restorePlain(title))) : '';
      const titleAttr = cleanTitle ? ` title="${cleanTitle}"` : '';
      const isHash = safe.startsWith('#');
      const targetAttr = isHash ? '' : ' target="_blank" rel="noopener noreferrer"';
      return put(`<a href="${escHtml(safe)}"${titleAttr}${targetAttr}>${formatEmphasis(label)}</a>`, unescHtml(restorePlain(label)));
    });

    // 6. 強調・打消線
    s = formatEmphasis(s);

    // 7. 退避したトークンを逆順で復元（リンク内のコード・画像等も正しく展開）
    for (let idx = tokens.length - 1; idx >= 0; idx--) {
      const { key, html } = tokens[idx];
      s = s.split(key).join(html);
    }
    return s;
  }

  function matchFenceOpen(line) {
    const fm = line.match(FENCE_RE);
    if (!fm) return null;
    const fenceChar = fm[1][0];
    const info = fm[2];
    if (fenceChar === '`' && info.includes('`')) return null;
    return { fenceChar, fenceLen: fm[1].length, lang: info.trim() };
  }

  function splitTableRow(line) {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '';
    let inCodeTicks = 0;

    for (let idx = 0; idx < s.length; idx++) {
      const ch = s[idx];
      if (ch === '`') {
        let run = 1;
        while (idx + run < s.length && s[idx + run] === '`') run += 1;
        cur += '`'.repeat(run);
        if (inCodeTicks === 0) inCodeTicks = run;
        else if (inCodeTicks === run) inCodeTicks = 0;
        idx += run - 1;
      } else if (inCodeTicks === 0 && ch === '\\' && idx + 1 < s.length && s[idx + 1] === '|') {
        cur += '|';
        idx += 1;
      } else if (inCodeTicks === 0 && ch === '|') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseTableAligns(line) {
    if (!line.includes('|')) return null;
    const cells = splitTableRow(line);
    if (cells.length === 0) return null;
    const aligns = [];
    for (const cell of cells) {
      if (!/^:?-{1,}:?$/.test(cell)) return null;
      if (cell.startsWith(':') && cell.endsWith(':')) aligns.push('center');
      else if (cell.endsWith(':')) aligns.push('right');
      else aligns.push('left');
    }
    return aligns;
  }

  function parseList(items, startIdx, baseIndent) {
    const first = items[startIdx].text.match(LIST_ITEM_RE);
    const isOrdered = /\d+\./.test(first[2]);
    const tag = isOrdered ? 'ol' : 'ul';
    const startNum = isOrdered ? parseInt(first[2], 10) : 1;
    const startAttr = isOrdered && startNum !== 1 ? ` start="${startNum}"` : '';
    let hasTask = false;
    const liList = [];
    let i = startIdx;

    while (i < items.length) {
      const m = items[i].text.match(LIST_ITEM_RE);
      if (!m) break;
      const indent = m[1].replace(/\t/g, '  ').length;
      if (indent !== baseIndent) break;
      const curOrdered = /\d+\./.test(m[2]);
      if (curOrdered !== isOrdered) break;

      const lineNo = items[i].lineNo;
      const rawBody = m[3];
      const tm = !isOrdered ? rawBody.match(TASK_ITEM_RE) : null;
      let liClass = '';
      let content = '';
      if (tm) {
        hasTask = true;
        const checked = tm[1].toLowerCase() === 'x';
        liClass = checked ? ' class="ymd-task-item is-checked"' : ' class="ymd-task-item"';
        content = `<label class="ymd-task-label"><input type="checkbox" class="ymd-task-cb" data-task-line="${lineNo}"${checked ? ' checked' : ''}><span>${renderInline(tm[2])}</span></label>`;
      } else {
        content = renderInline(rawBody);
      }

      i += 1;
      while (i < items.length) {
        const nm = items[i].text.match(LIST_ITEM_RE);
        if (!nm) break;
        const nIndent = nm[1].replace(/\t/g, '  ').length;
        if (nIndent <= baseIndent) break;
        const nested = parseList(items, i, nIndent);
        content += nested.html;
        i = nested.nextIdx;
      }

      liList.push(`<li${liClass}>${content}</li>`);
    }

    const cls = hasTask ? ' class="ymd-task-list"' : '';
    return { html: `<${tag}${startAttr}${cls}>${liList.join('')}</${tag}>`, nextIdx: i };
  }

  function isBlockStart(items, idx) {
    const line = items[idx].text;
    if (!line.trim()) return true;
    if (matchFenceOpen(line)) return true;
    if (HEADING_RE.test(line)) return true;
    if (HR_RE.test(line)) return true;
    if (QUOTE_RE.test(line)) return true;
    if (LIST_ITEM_RE.test(line)) return true;
    if (line.includes('|') && idx + 1 < items.length && parseTableAligns(items[idx + 1].text)) return true;
    return false;
  }

  function parseBlocks(items, slugCounts) {
    const out = [];
    let i = 0;

    while (i < items.length) {
      const { text } = items[i];

      if (!text.trim()) {
        i += 1;
        continue;
      }

      // フェンスコードブロック
      const fm = matchFenceOpen(text);
      if (fm) {
        const { fenceChar, fenceLen, lang } = fm;
        const codeLines = [];
        i += 1;
        const closeRe = new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}\\s*$`);
        while (i < items.length && !closeRe.test(items[i].text)) {
          codeLines.push(items[i].text);
          i += 1;
        }
        if (i < items.length) i += 1;
        const langHtml = lang ? `<div class="ymd-code-lang">${escHtml(lang)}</div>` : '';
        out.push(`<div class="ymd-codeblock">${langHtml}<pre><code>${escHtml(codeLines.join('\n'))}</code></pre></div>`);
        continue;
      }

      // 見出し
      const hm = text.match(HEADING_RE);
      if (hm) {
        const level = hm[1].length;
        const cleaned = hm[2].replace(/\s+#+\s*$/, '').trim();
        const slug = makeHeadingSlug(cleaned, slugCounts);
        out.push(`<h${level} id="${escHtml(slug)}">${renderInline(cleaned)}</h${level}>`);
        i += 1;
        continue;
      }

      // 水平線
      if (HR_RE.test(text)) {
        out.push('<hr>');
        i += 1;
        continue;
      }

      // 引用（行番号を保ったまま再帰パース）
      if (QUOTE_RE.test(text)) {
        const inner = [];
        while (i < items.length && QUOTE_RE.test(items[i].text)) {
          inner.push({ text: items[i].text.match(QUOTE_RE)[1], lineNo: items[i].lineNo });
          i += 1;
        }
        out.push(`<blockquote>${parseBlocks(inner, slugCounts)}</blockquote>`);
        continue;
      }

      // テーブル
      if (text.includes('|') && i + 1 < items.length) {
        const aligns = parseTableAligns(items[i + 1].text);
        if (aligns) {
          const headers = splitTableRow(text);
          const colCount = Math.max(headers.length, aligns.length);
          const headCells = Array.from({ length: colCount }, (_, c) => {
            const al = aligns[c] || 'left';
            return `<th style="text-align:${al}">${renderInline(headers[c] || '')}</th>`;
          }).join('');
          i += 2;
          const bodyRows = [];
          while (i < items.length && items[i].text.trim() && items[i].text.includes('|')) {
            const rowCells = splitTableRow(items[i].text);
            const tds = Array.from({ length: colCount }, (_, c) => {
              const al = aligns[c] || 'left';
              return `<td style="text-align:${al}">${renderInline(rowCells[c] || '')}</td>`;
            }).join('');
            bodyRows.push(`<tr>${tds}</tr>`);
            i += 1;
          }
          const tbodyHtml = bodyRows.length > 0 ? `<tbody>${bodyRows.join('')}</tbody>` : '';
          out.push(`<div class="ymd-table-wrap"><table><thead><tr>${headCells}</tr></thead>${tbodyHtml}</table></div>`);
          continue;
        }
      }

      // リスト（箇条書き・番号・タスク）
      const lm = text.match(LIST_ITEM_RE);
      if (lm) {
        const baseIndent = lm[1].replace(/\t/g, '  ').length;
        const parsed = parseList(items, i, baseIndent);
        out.push(parsed.html);
        i = parsed.nextIdx;
        continue;
      }

      // 段落
      const pLines = [renderInline(text)];
      i += 1;
      while (i < items.length && !isBlockStart(items, i)) {
        pLines.push(renderInline(items[i].text));
        i += 1;
      }
      out.push(`<p>${pLines.join('<br>')}</p>`);
    }

    return out.join('\n');
  }

  function renderMarkdown(src) {
    const rawLines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    const items = rawLines.map((text, lineNo) => ({ text, lineNo }));
    return parseBlocks(items, new Map());
  }

  function createSampleDoc() {
    return {
      id: makeId(),
      title: 'はじめに',
      updatedAt: Date.now(),
      content: `# YuitoOS Markdown エディタ

左側に書くと、右側に**リアルタイム**で反映されます。

## 主な機能
- **見出し / 太字 / 斜体 / ~~打消線~~** に対応
- ツールバーや \`Ctrl+B\`・\`Ctrl+I\`・\`Ctrl+K\` で素早く装飾
- プレビュー上のチェックボックスは**そのままクリック**して切り替え可能
  - [x] Markdown パーサーを内蔵する
  - [ ] 自分のメモを書いて \`.md\` で保存する

> ヒント：ファイル名を変えて「.md 保存」を押すとダウンロードできます。

## テーブル & コード例

| 機能 | ショートカット | 備考 |
| :--- | :---: | ---: |
| 太字 | \`Ctrl+B\` | 選択範囲を囲む |
| 斜体 | \`Ctrl+I\` | 選択範囲を囲む |
| リンク | \`Ctrl+K\` | URL を挿入 |

\`\`\`javascript
function greet(name) {
  return \`こんにちは、\${name} さん！\`;
}
\`\`\`
`,
    };
  }

  function loadStore() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.docs) || raw.docs.length === 0) {
      const sample = createSampleDoc();
      return { activeId: sample.id, docs: [sample], isDefault: true };
    }
    const seenIds = new Set();
    const docs = raw.docs
      .filter((d) => d && typeof d === 'object')
      .map((d) => {
        let id = typeof d.id === 'string' && d.id.trim() ? d.id.trim() : makeId();
        if (seenIds.has(id)) id = makeId();
        seenIds.add(id);
        return {
          id,
          title: typeof d.title === 'string' ? d.title.slice(0, 60) : '無題',
          content: typeof d.content === 'string' ? d.content : '',
          updatedAt: Number.isFinite(Number(d.updatedAt)) ? Number(d.updatedAt) : Date.now(),
        };
      });
    if (docs.length === 0) {
      const sample = createSampleDoc();
      return { activeId: sample.id, docs: [sample], isDefault: true };
    }
    const activeId = docs.some((d) => d.id === raw.activeId) ? raw.activeId : docs[0].id;
    return { activeId, docs, isDefault: false };
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildStandaloneHtml(title, bodyHtml) {
    return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(title || 'Document')}</title>
<style>
  :root { color-scheme: light dark; }
  body { max-width: 780px; margin: 40px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Meiryo", sans-serif; line-height: 1.75; color: #1e293b; background: #ffffff; }
  @media (prefers-color-scheme: dark) {
    body { color: #e2e8f0; background: #0f172a; }
    a { color: #38bdf8; }
    th, td { border-color: #334155; }
    th { background: #1e293b; }
    blockquote { background: rgba(56,189,248,0.1); color: #cbd5e1; }
    code { background: rgba(148,163,184,0.2); }
    hr { border-top-color: #334155; }
  }
  h1, h2 { border-bottom: 1px solid rgba(148,163,184,0.35); padding-bottom: 0.25em; }
  hr { border: none; border-top: 1px solid #cbd5e1; margin: 1.2em 0; }
  blockquote { margin: 1em 0; padding: 0.4em 1em; border-left: 3px solid #38bdf8; background: #f1f5f9; border-radius: 0 6px 6px 0; }
  code { font-family: "JetBrains Mono", Consolas, monospace; font-size: 0.9em; padding: 1px 5px; border-radius: 4px; background: #e2e8f0; }
  .ymd-codeblock { margin: 1em 0; border-radius: 8px; background: #0f172a; color: #e2e8f0; overflow: hidden; }
  .ymd-code-lang { padding: 4px 10px; font-size: 11px; color: #94a3b8; background: rgba(255,255,255,0.06); }
  .ymd-codeblock pre { margin: 0; padding: 12px; overflow-x: auto; }
  .ymd-codeblock pre code { padding: 0; background: none; color: inherit; }
  .ymd-table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; margin: 1em 0; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 10px; }
  th { background: #f1f5f9; }
  ul.ymd-task-list { padding-left: 1.4em; }
  li.ymd-task-item { list-style: none; margin-left: -1.1em; }
  .ymd-task-label { display: inline-flex; align-items: flex-start; gap: 7px; }
  .ymd-task-cb { margin-top: 5px; accent-color: #10b981; }
  .ymd-task-item.is-checked > .ymd-task-label > span { text-decoration: line-through; opacity: 0.65; }
  img { max-width: 100%; height: auto; border-radius: 6px; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  OS.registerApp({
    id: APP_ID,
    title: 'Markdown エディタ',
    description: 'リアルタイムプレビュー・タスクリスト連動・.md / .html 書き出しに対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 15V9l3 3.5L12 9v6"/><path d="M17.5 9v6"/><path d="M15 12.5l2.5 2.5 2.5-2.5"/></svg>',
    accent: 'linear-gradient(135deg, #1d4ed8, #06b6d4)',
    width: 820,
    height: 600,
    minWidth: 460,
    minHeight: 400,
    order: 240,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : escHtml;

      const loaded = loadStore();
      let store = { activeId: loaded.activeId, docs: loaded.docs };
      let viewMode = 'split'; // 'split' | 'edit' | 'preview'
      let saveTimer = null;
      let previewTimer = null;
      let deleteConfirm = false;
      let deleteTimer = null;
      let syncingFrom = null;
      let syncTimer = null;
      let isClosed = false;

      body.innerHTML = `
        <div class="ymd-app">
          <div class="ymd-docbar">
            <div class="ymd-group">
              <select class="ymd-select" id="ymd-doc-select" aria-label="文書を切替"></select>
              <input type="text" class="ymd-input ymd-title-input" id="ymd-title" placeholder="ファイル名" maxlength="60" aria-label="ファイル名" />
              <button type="button" class="ymd-btn" id="ymd-new" title="新規文書">＋ 新規</button>
              <button type="button" class="ymd-btn" id="ymd-del" title="この文書を削除">削除</button>
            </div>
            <div class="ymd-group">
              <button type="button" class="ymd-btn" id="ymd-import">.md 読込</button>
              <input type="file" id="ymd-file-input" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden />
              <button type="button" class="ymd-btn" id="ymd-export-html">HTML 保存</button>
              <button type="button" class="ymd-btn is-primary" id="ymd-export-md">.md 保存</button>
            </div>
          </div>

          <div class="ymd-toolbar">
            <div class="ymd-fmt-group" id="ymd-fmt-group">
              <button type="button" class="ymd-tool" data-fmt="h1" title="見出し1">H1</button>
              <button type="button" class="ymd-tool" data-fmt="h2" title="見出し2">H2</button>
              <button type="button" class="ymd-tool" data-fmt="h3" title="見出し3">H3</button>
              <span class="ymd-sep"></span>
              <button type="button" class="ymd-tool" data-fmt="bold" title="太字 (Ctrl+B)"><b>B</b></button>
              <button type="button" class="ymd-tool" data-fmt="italic" title="斜体 (Ctrl+I)"><i>I</i></button>
              <button type="button" class="ymd-tool" data-fmt="strike" title="打消線"><s>S</s></button>
              <button type="button" class="ymd-tool" data-fmt="code" title="インラインコード">&lt;/&gt;</button>
              <span class="ymd-sep"></span>
              <button type="button" class="ymd-tool" data-fmt="ul" title="箇条書き">•</button>
              <button type="button" class="ymd-tool" data-fmt="ol" title="番号リスト">1.</button>
              <button type="button" class="ymd-tool" data-fmt="task" title="タスクリスト">☑</button>
              <button type="button" class="ymd-tool" data-fmt="quote" title="引用">”</button>
              <span class="ymd-sep"></span>
              <button type="button" class="ymd-tool" data-fmt="link" title="リンク (Ctrl+K)">リンク</button>
              <button type="button" class="ymd-tool" data-fmt="codeblock" title="コードブロック">コード</button>
              <button type="button" class="ymd-tool" data-fmt="table" title="テーブル挿入">表</button>
              <button type="button" class="ymd-tool" data-fmt="hr" title="水平線">―</button>
            </div>
            <div class="ymd-group" role="group" aria-label="表示モード">
              <button type="button" class="ymd-pill is-active" data-mode="split" aria-pressed="true">分割</button>
              <button type="button" class="ymd-pill" data-mode="edit" aria-pressed="false">編集</button>
              <button type="button" class="ymd-pill" data-mode="preview" aria-pressed="false">プレビュー</button>
            </div>
          </div>

          <div class="ymd-workspace-wrap">
            <div class="ymd-workspace mode-split" id="ymd-workspace">
              <section class="ymd-pane ymd-editor-pane">
                <div class="ymd-pane-head">
                  <span>MARKDOWN</span>
                  <button type="button" class="ymd-tool" id="ymd-copy-md" style="height:20px;font-size:10px">コピー</button>
                </div>
                <textarea class="ymd-editor" id="ymd-editor" spellcheck="false" aria-label="Markdown 本文" placeholder="# タイトル&#10;&#10;ここに Markdown を書いてください..."></textarea>
              </section>
              <section class="ymd-pane ymd-preview-pane">
                <div class="ymd-pane-head">
                  <span>プレビュー</span>
                  <button type="button" class="ymd-tool" id="ymd-copy-html" style="height:20px;font-size:10px">HTML コピー</button>
                </div>
                <div class="ymd-preview" id="ymd-preview"></div>
              </section>
            </div>
          </div>

          <div class="ymd-foot">
            <div class="ymd-foot-stats">
              <span id="ymd-st-chars">0 文字</span>
              <span id="ymd-st-lines">0 行</span>
              <span id="ymd-st-read">読了目安 0 秒</span>
            </div>
            <span class="ymd-save-state" id="ymd-save-state"></span>
          </div>
        </div>
      `;

      const docSelectEl = body.querySelector('#ymd-doc-select');
      const titleEl = body.querySelector('#ymd-title');
      const delBtn = body.querySelector('#ymd-del');
      const fileInputEl = body.querySelector('#ymd-file-input');
      const workspaceEl = body.querySelector('#ymd-workspace');
      const editorEl = body.querySelector('#ymd-editor');
      const previewEl = body.querySelector('#ymd-preview');
      const stCharsEl = body.querySelector('#ymd-st-chars');
      const stLinesEl = body.querySelector('#ymd-st-lines');
      const stReadEl = body.querySelector('#ymd-st-read');
      const saveStateEl = body.querySelector('#ymd-save-state');
      const fmtButtons = Array.from(body.querySelectorAll('[data-fmt]'));
      const modeButtons = Array.from(body.querySelectorAll('[data-mode]'));

      const getActiveDoc = () => store.docs.find((d) => d.id === store.activeId) || store.docs[0];

      function setSaveState(msg, tone = 'normal') {
        saveStateEl.textContent = msg;
        saveStateEl.className = 'ymd-save-state';
        if (tone === 'ok') saveStateEl.classList.add('is-ok');
        else if (tone === 'err') saveStateEl.classList.add('is-err');
      }

      function resetDeleteConfirm() {
        deleteConfirm = false;
        if (deleteTimer !== null) {
          clearTimeout(deleteTimer);
          deleteTimer = null;
        }
        delBtn.classList.remove('is-danger');
        delBtn.textContent = '削除';
      }

      function persistNow() {
        const totalChars = store.docs.reduce((sum, d) => sum + d.content.length, 0);
        if (totalChars > MAX_SAVE_CHARS) {
          setSaveState('※長文のため自動保存オフ（.md保存してね）', 'err');
          return false;
        }
        try {
          if (OS.storage && typeof OS.storage.set === 'function') {
            OS.storage.set(STORAGE_KEY, store);
          }
          setSaveState('自動保存済み', 'ok');
          return true;
        } catch {
          setSaveState('※保存容量が不足しています', 'err');
          return false;
        }
      }

      function scheduleSave() {
        if (saveTimer !== null) clearTimeout(saveTimer);
        setSaveState('保存中...');
        saveTimer = setTimeout(() => {
          saveTimer = null;
          if (!isClosed) persistNow();
        }, 320);
      }

      function renderDocSelect() {
        docSelectEl.innerHTML = store.docs
          .map((d) => `<option value="${esc(d.id)}"${d.id === store.activeId ? ' selected' : ''}>${esc(d.title || '無題')}</option>`)
          .join('');
      }

      function updateStats() {
        const text = editorEl.value;
        const chars = Array.from(text).length;
        const noSpace = Array.from(text.replace(/\s+/g, '')).length;
        const lines = text.length === 0 ? 0 : text.replace(/\r\n?/g, '\n').split('\n').length;
        const sec = noSpace === 0 ? 0 : Math.max(1, Math.round((noSpace / 500) * 60));
        const readStr = sec < 60 ? `${sec} 秒` : `${Math.floor(sec / 60)}分${sec % 60 ? `${sec % 60}秒` : ''}`;
        stCharsEl.textContent = `${chars.toLocaleString()} 文字`;
        stLinesEl.textContent = `${lines.toLocaleString()} 行`;
        stReadEl.textContent = `読了目安 ${readStr}`;
      }

      function updatePreviewNow() {
        if (previewTimer !== null) {
          clearTimeout(previewTimer);
          previewTimer = null;
        }
        const src = editorEl.value;
        if (!src.trim()) {
          previewEl.innerHTML = '<p class="ymd-preview-empty">プレビューする内容がまだありません。</p>';
          return;
        }
        previewEl.innerHTML = renderMarkdown(src);
      }

      function schedulePreview() {
        if (editorEl.value.length < 4000) {
          updatePreviewNow();
          return;
        }
        if (previewTimer !== null) clearTimeout(previewTimer);
        previewTimer = setTimeout(() => {
          previewTimer = null;
          if (!isClosed) updatePreviewNow();
        }, 90);
      }

      function updateToolbarEnabled() {
        const disabled = viewMode === 'preview';
        fmtButtons.forEach((btn) => {
          btn.disabled = disabled;
        });
      }

      function loadActiveIntoUi() {
        const doc = getActiveDoc();
        store.activeId = doc.id;
        renderDocSelect();
        titleEl.value = doc.title;
        editorEl.value = doc.content;
        updateStats();
        updatePreviewNow();
        resetDeleteConfirm();
      }

      function syncContentChanged(immediatePreview = false) {
        const doc = getActiveDoc();
        doc.content = editorEl.value;
        doc.updatedAt = Date.now();
        updateStats();
        if (immediatePreview) updatePreviewNow();
        else schedulePreview();
        scheduleSave();
      }

      // ===== テキスト挿入・書式ヘルパー =====
      function replaceRange(start, end, replacement, selStartOffset, selEndOffset) {
        editorEl.focus();
        const scrollTop = editorEl.scrollTop;
        editorEl.setRangeText(replacement, start, end, 'select');
        editorEl.setSelectionRange(start + selStartOffset, start + selEndOffset);
        editorEl.scrollTop = scrollTop;
        syncContentChanged(true);
      }

      function wrapSelection(before, after, placeholder) {
        const start = editorEl.selectionStart;
        const end = editorEl.selectionEnd;
        const selected = editorEl.value.slice(start, end);
        const core = selected || placeholder;
        replaceRange(start, end, `${before}${core}${after}`, before.length, before.length + core.length);
      }

      function prefixSelectedLines(prefixFn) {
        const val = editorEl.value;
        const start = editorEl.selectionStart;
        const end = editorEl.selectionEnd;
        const lineStart = start === 0 ? 0 : val.lastIndexOf('\n', start - 1) + 1;
        const effectiveEnd = end > start && val[end - 1] === '\n' ? end - 1 : end;
        const rawLineEnd = val.indexOf('\n', effectiveEnd);
        const lineEnd = rawLineEnd === -1 ? val.length : rawLineEnd;
        const chunk = val.slice(lineStart, lineEnd);
        const nextLines = chunk.split('\n').map((l, idx) => prefixFn(l, idx));
        const nextChunk = nextLines.join('\n');
        replaceRange(lineStart, lineEnd, nextChunk, 0, nextChunk.length);
      }

      function applyFormat(fmt) {
        if (viewMode === 'preview') return;
        if (fmt === 'h1') prefixSelectedLines((l) => `# ${l.replace(/^#{1,6}\s+/, '')}`);
        else if (fmt === 'h2') prefixSelectedLines((l) => `## ${l.replace(/^#{1,6}\s+/, '')}`);
        else if (fmt === 'h3') prefixSelectedLines((l) => `### ${l.replace(/^#{1,6}\s+/, '')}`);
        else if (fmt === 'bold') wrapSelection('**', '**', '太字');
        else if (fmt === 'italic') wrapSelection('*', '*', '斜体');
        else if (fmt === 'strike') wrapSelection('~~', '~~', '打消線');
        else if (fmt === 'code') wrapSelection('`', '`', 'code');
        else if (fmt === 'ul') prefixSelectedLines((l) => `- ${l.replace(/^[-*+]\s+/, '')}`);
        else if (fmt === 'ol') prefixSelectedLines((l, i) => `${i + 1}. ${l.replace(/^\d+\.\s+/, '')}`);
        else if (fmt === 'task') prefixSelectedLines((l) => `- [ ] ${l.replace(/^[-*+]\s+(?:\[[ xX]\]\s+)?/, '')}`);
        else if (fmt === 'quote') prefixSelectedLines((l) => `> ${l}`);
        else if (fmt === 'link') {
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          const sel = editorEl.value.slice(start, end) || 'リンク文字';
          const url = 'https://example.com';
          const text = `[${sel}](${url})`;
          const urlStart = sel.length + 3;
          replaceRange(start, end, text, urlStart, urlStart + url.length);
        } else if (fmt === 'codeblock') {
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          const sel = editorEl.value.slice(start, end) || '// ここにコードを入力';
          const prefix = '\n```javascript\n';
          const text = `${prefix}${sel}\n\`\`\`\n`;
          replaceRange(start, end, text, prefix.length, prefix.length + sel.length);
        } else if (fmt === 'table') {
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          const tbl = '\n| 項目 | 内容 | 備考 |\n| :--- | :--- | :--- |\n| 例1 | 説明 | — |\n| 例2 | 説明 | — |\n';
          replaceRange(start, end, tbl, tbl.length, tbl.length);
        } else if (fmt === 'hr') {
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          const hr = '\n---\n';
          replaceRange(start, end, hr, hr.length, hr.length);
        }
      }

      // ===== イベント =====
      editorEl.addEventListener('input', () => syncContentChanged(false));

      editorEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = editorEl.selectionStart;
          const end = editorEl.selectionEnd;
          if (start === end && !e.shiftKey) {
            replaceRange(start, end, '  ', 2, 2);
            return;
          }
          if (e.shiftKey) {
            prefixSelectedLines((l) => l.replace(/^(?:  |\t)/, ''));
          } else {
            prefixSelectedLines((l) => `  ${l}`);
          }
          return;
        }
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        const k = e.key.toLowerCase();
        if (k === 'b') {
          e.preventDefault();
          applyFormat('bold');
        } else if (k === 'i') {
          e.preventDefault();
          applyFormat('italic');
        } else if (k === 'k') {
          e.preventDefault();
          applyFormat('link');
        } else if (k === 's') {
          e.preventDefault();
          if (saveTimer !== null) {
            clearTimeout(saveTimer);
            saveTimer = null;
          }
          if (persistNow()) {
            notifySafe('保存しました', getActiveDoc().title || '無題');
          }
        }
      });

      // スクロール連動（フィードバックループ防止つき）
      function syncScroll(src, dst, who) {
        if (viewMode !== 'split') return;
        if (syncingFrom && syncingFrom !== who) return;
        const srcMax = src.scrollHeight - src.clientHeight;
        const dstMax = dst.scrollHeight - dst.clientHeight;
        if (srcMax <= 0 || dstMax <= 0) return;
        syncingFrom = who;
        dst.scrollTop = (src.scrollTop / srcMax) * dstMax;
        clearTimeout(syncTimer);
        syncTimer = setTimeout(() => {
          syncingFrom = null;
          syncTimer = null;
        }, 60);
      }
      editorEl.addEventListener('scroll', () => syncScroll(editorEl, previewEl, 'editor'));
      previewEl.addEventListener('scroll', () => syncScroll(previewEl, editorEl, 'preview'));

      // プレビュー内ページ内リンク（#heading）の安全スクロール
      previewEl.addEventListener('click', (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        e.preventDefault();
        const rawHash = a.getAttribute('href').slice(1);
        if (!rawHash) return;
        let decoded = rawHash;
        try {
          decoded = decodeURIComponent(rawHash);
        } catch {
          // keep rawHash
        }
        const headings = previewEl.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]');
        const target = Array.from(headings).find((el) => el.id === decoded || el.id === rawHash);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      // プレビュー内タスクリストのチェック切替
      previewEl.addEventListener('change', (e) => {
        const cb = e.target.closest('.ymd-task-cb');
        if (!cb) return;
        const lineNo = Number(cb.dataset.taskLine);
        if (!Number.isInteger(lineNo) || lineNo < 0) return;
        const text = editorEl.value;
        const eol = text.includes('\r\n') ? '\r\n' : '\n';
        const lines = text.replace(/\r\n?/g, '\n').split('\n');
        if (lineNo >= lines.length) return;
        const updated = lines[lineNo].replace(
          /^((?:\s*>\s*)*\s*[-*+]\s+)\[([ xX])\]/,
          `$1[${cb.checked ? 'x' : ' '}]`
        );
        if (updated === lines[lineNo]) return;
        lines[lineNo] = updated;
        const scrollTop = previewEl.scrollTop;
        editorEl.value = lines.join(eol);
        syncContentChanged(true);
        previewEl.scrollTop = scrollTop;
      });

      // ツールバー・モード切替
      fmtButtons.forEach((btn) => {
        btn.addEventListener('click', () => applyFormat(btn.dataset.fmt));
      });

      modeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.mode;
          syncingFrom = null;
          clearTimeout(syncTimer);
          workspaceEl.className = `ymd-workspace mode-${viewMode}`;
          modeButtons.forEach((b) => {
            const active = b.dataset.mode === viewMode;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          updateToolbarEnabled();
          if (viewMode !== 'edit') updatePreviewNow();
        });
      });

      // 文書管理
      docSelectEl.addEventListener('change', (e) => {
        store.activeId = e.target.value;
        loadActiveIntoUi();
        persistNow();
      });

      titleEl.addEventListener('input', (e) => {
        const doc = getActiveDoc();
        doc.title = e.target.value.slice(0, 60);
        doc.updatedAt = Date.now();
        const opt = Array.from(docSelectEl.options).find((o) => o.value === doc.id);
        if (opt) opt.textContent = doc.title || '無題';
        scheduleSave();
      });

      body.querySelector('#ymd-new').addEventListener('click', () => {
        const n = store.docs.length + 1;
        const nextDoc = {
          id: makeId(),
          title: `メモ ${n}`,
          content: `# メモ ${n}\n\n`,
          updatedAt: Date.now(),
        };
        store.docs.unshift(nextDoc);
        store.activeId = nextDoc.id;
        loadActiveIntoUi();
        persistNow();
        if (viewMode !== 'preview') {
          editorEl.focus();
          editorEl.setSelectionRange(editorEl.value.length, editorEl.value.length);
        }
      });

      delBtn.addEventListener('click', () => {
        if (!deleteConfirm) {
          deleteConfirm = true;
          delBtn.classList.add('is-danger');
          delBtn.textContent = '本当に削除?';
          deleteTimer = setTimeout(resetDeleteConfirm, 3000);
          return;
        }
        const idx = store.docs.findIndex((d) => d.id === store.activeId);
        if (idx !== -1) store.docs.splice(idx, 1);
        if (store.docs.length === 0) {
          store.docs.push({ id: makeId(), title: '無題', content: '', updatedAt: Date.now() });
        }
        store.activeId = store.docs[0].id;
        loadActiveIntoUi();
        persistNow();
        notifySafe('文書を削除しました');
      });

      // 読込・書き出し・コピー
      body.querySelector('#ymd-import').addEventListener('click', () => fileInputEl.click());
      fileInputEl.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        fileInputEl.value = '';
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) {
          notifySafe('読み込みできません', '2MB 以下のテキストファイルを選択してください');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (isClosed) return;
          const text = typeof reader.result === 'string' ? reader.result : '';
          const title = file.name.replace(/\.(md|markdown|txt)$/i, '').trim().slice(0, 60) || '読み込み文書';
          const doc = { id: makeId(), title, content: text, updatedAt: Date.now() };
          store.docs.unshift(doc);
          store.activeId = doc.id;
          loadActiveIntoUi();
          persistNow();
          notifySafe('読み込みました', file.name);
        };
        reader.onerror = () => {
          if (isClosed) return;
          notifySafe('読み込み失敗', 'ファイルを読み込めませんでした');
        };
        reader.readAsText(file, 'UTF-8');
      });

      body.querySelector('#ymd-export-md').addEventListener('click', () => {
        const doc = getActiveDoc();
        const base = sanitizeFilename(doc.title);
        const filename = /\.md$/i.test(base) ? base : `${base}.md`;
        downloadFile(editorEl.value, filename, 'text/markdown;charset=utf-8');
        notifySafe('.md を保存しました', filename);
      });

      body.querySelector('#ymd-export-html').addEventListener('click', () => {
        const doc = getActiveDoc();
        const base = sanitizeFilename(doc.title).replace(/\.md$/i, '');
        const filename = `${base}.html`;
        const html = buildStandaloneHtml(doc.title || 'Document', renderMarkdown(editorEl.value));
        downloadFile(html, filename, 'text/html;charset=utf-8');
        notifySafe('HTML を保存しました', filename);
      });

      body.querySelector('#ymd-copy-md').addEventListener('click', async () => {
        const ok = await copyText(editorEl.value);
        if (!isClosed) notifySafe(ok ? 'Markdown をコピーしました' : 'コピーに失敗しました');
      });

      body.querySelector('#ymd-copy-html').addEventListener('click', async () => {
        const ok = await copyText(renderMarkdown(editorEl.value));
        if (!isClosed) notifySafe(ok ? 'HTML をコピーしました' : 'コピーに失敗しました');
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          clearTimeout(syncTimer);
          if (previewTimer !== null) clearTimeout(previewTimer);
          if (deleteTimer !== null) clearTimeout(deleteTimer);
          if (saveTimer !== null) {
            clearTimeout(saveTimer);
            saveTimer = null;
            persistNow();
          }
        });
      }

      loadActiveIntoUi();
      updateToolbarEnabled();
      if (loaded.isDefault) {
        persistNow();
      } else {
        setSaveState('自動保存済み', 'ok');
      }
    },
  });
})();