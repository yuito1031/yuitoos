/* ===== YuitoOS App: Notes ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-notes-style';
  const DATA_KEY = 'notes_data';
  const ACTIVE_KEY = 'notes_active';
  const NARROW_WIDTH = 600;
  const CODE_FENCE = String.fromCharCode(96, 96, 96);
  const CODE_FENCE_RE = new RegExp('^\\s*' + CODE_FENCE);
  const INLINE_CODE_RE = new RegExp(String.fromCharCode(96) + '([^' + String.fromCharCode(96) + ']+)' + String.fromCharCode(96), 'g');
  const SNIPPET_STRIP_RE = new RegExp('^[#>*\\-\\s\\[\\]xX' + String.fromCharCode(96) + ']+');

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yn-wrap, .yn-wrap * {
        box-sizing: border-box;
      }
      .yn-wrap [hidden] {
        display: none !important;
      }
      .yn-wrap {
        container-type: inline-size;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      .yn-app {
        position: relative;
        display: grid;
        grid-template-columns: 224px 1fr;
        height: 100%;
        overflow: hidden;
        color: var(--text);
        font-size: 13px;
      }
      .yn-app.is-side-collapsed {
        grid-template-columns: 1fr;
      }
      .yn-app.is-side-collapsed .yn-sidebar {
        display: none;
      }
      .yn-backdrop {
        display: none;
        position: absolute;
        inset: 0;
        z-index: 10;
        background: rgba(0, 0, 0, 0.38);
      }
      .yn-sidebar {
        display: flex;
        flex-direction: column;
        min-height: 0;
        border-right: 1px solid var(--border);
        background: var(--tile-bg);
      }
      .yn-side-head {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-bottom: 1px solid var(--border);
      }
      .yn-side-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .yn-side-title {
        font-size: 13px;
        font-weight: 700;
      }
      .yn-new-btn {
        border: none;
        border-radius: 999px;
        background: var(--accent-gradient);
        color: #fff;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: filter 0.14s ease, transform 0.1s ease;
      }
      .yn-new-btn:hover {
        filter: brightness(1.08);
      }
      .yn-new-btn:active {
        transform: scale(0.96);
      }
      .yn-search {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12px;
        outline: none;
      }
      .yn-search:focus {
        border-color: var(--accent-cyan);
      }
      .yn-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .yn-item {
        width: 100%;
        border: 1px solid transparent;
        border-radius: 12px;
        background: transparent;
        color: var(--text);
        padding: 9px 10px;
        text-align: left;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 3px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yn-item:hover {
        background: var(--hover);
      }
      .yn-item.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yn-item-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .yn-item-title {
        font-size: 13px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yn-item-pin {
        font-size: 11px;
        flex-shrink: 0;
        opacity: 0.9;
      }
      .yn-item-snippet {
        font-size: 11px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yn-item-date {
        font-size: 10px;
        color: var(--text-muted);
        opacity: 0.8;
        font-variant-numeric: tabular-nums;
      }
      .yn-item.is-active .yn-item-snippet,
      .yn-item.is-active .yn-item-date {
        color: rgba(255, 255, 255, 0.84);
      }
      .yn-list-empty {
        text-align: center;
        padding: 24px 10px;
        font-size: 12px;
        color: var(--text-muted);
      }
      .yn-main {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        height: 100%;
      }
      .yn-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 14px;
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yn-title-wrap {
        flex: 1;
        min-width: 150px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .yn-title-input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text);
        font-size: 16px;
        font-weight: 700;
      }
      .yn-tool-group {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yn-seg {
        display: inline-flex;
        padding: 2px;
        border-radius: 999px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
      }
      .yn-seg-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        border-radius: 999px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yn-seg-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .yn-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yn-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yn-btn.is-icon {
        padding: 5px 8px;
        font-size: 12px;
        line-height: 1;
      }
      .yn-btn.is-active {
        border-color: var(--accent-cyan);
        color: var(--accent-cyan);
      }
      [data-theme="light"] .yn-btn.is-active {
        border-color: #0284c7;
        color: #0284c7;
      }
      .yn-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.42);
      }
      [data-theme="light"] .yn-btn.is-danger {
        color: #dc2626;
      }
      .yn-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .yn-workspace {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1fr;
      }
      .yn-workspace.mode-split {
        grid-template-columns: 1fr 1fr;
      }
      .yn-editor {
        width: 100%;
        height: 100%;
        min-height: 0;
        border: none;
        outline: none;
        resize: none;
        background: transparent;
        color: var(--text);
        padding: 16px 18px;
        font-family: "JetBrains Mono", "Cascadia Code", "Consolas", "Yu Gothic UI", monospace;
        font-size: 13px;
        line-height: 1.65;
        tab-size: 2;
      }
      .yn-workspace.mode-split .yn-editor {
        border-right: 1px solid var(--border);
      }
      .yn-preview {
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 20px;
        font-size: 14px;
        line-height: 1.7;
        user-select: text;
        word-break: break-word;
      }
      .yn-preview h1,
      .yn-preview h2,
      .yn-preview h3,
      .yn-preview h4 {
        margin: 14px 0 8px;
        line-height: 1.3;
      }
      .yn-preview h1:first-child,
      .yn-preview h2:first-child,
      .yn-preview h3:first-child,
      .yn-preview h4:first-child {
        margin-top: 0;
      }
      .yn-preview h1 {
        font-size: 22px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--border);
      }
      .yn-preview h2 {
        font-size: 18px;
      }
      .yn-preview h3 {
        font-size: 15px;
      }
      .yn-preview h4 {
        font-size: 14px;
      }
      .yn-preview p {
        margin: 0 0 10px;
      }
      .yn-preview ul,
      .yn-preview ol {
        margin: 0 0 10px;
        padding-left: 22px;
      }
      .yn-preview blockquote {
        margin: 0 0 10px;
        padding: 6px 12px;
        border-left: 3px solid var(--accent-cyan);
        background: var(--tile-bg);
        border-radius: 0 8px 8px 0;
        color: var(--text-muted);
      }
      .yn-preview pre {
        margin: 0 0 12px;
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid var(--border);
        overflow-x: auto;
        font-family: "JetBrains Mono", "Cascadia Code", "Consolas", monospace;
        font-size: 12px;
        line-height: 1.55;
      }
      [data-theme="light"] .yn-preview pre {
        background: rgba(15, 23, 42, 0.06);
      }
      .yn-preview code {
        padding: 1px 5px;
        border-radius: 5px;
        background: var(--input-bg);
        font-family: "JetBrains Mono", "Cascadia Code", "Consolas", monospace;
        font-size: 0.9em;
      }
      .yn-preview pre code {
        padding: 0;
        background: transparent;
      }
      .yn-preview hr {
        border: none;
        border-top: 1px solid var(--border);
        margin: 14px 0;
      }
      .yn-preview a {
        color: var(--accent-cyan);
        text-decoration: underline;
      }
      [data-theme="light"] .yn-preview a {
        color: #0284c7;
      }
      .yn-task {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: 4px 0;
        cursor: pointer;
      }
      .yn-task input[type="checkbox"] {
        margin-top: 5px;
        accent-color: var(--accent-emerald);
        cursor: pointer;
        flex-shrink: 0;
      }
      .yn-task.is-done span {
        text-decoration: line-through;
        color: var(--text-muted);
      }
      .yn-status {
        height: 28px;
        padding: 0 14px;
        border-top: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .yn-stat-saved.is-error {
        color: #ef4444;
        font-weight: 600;
      }
      .yn-empty-main {
        flex: 1;
        display: grid;
        place-items: center;
        text-align: center;
        color: var(--text-muted);
        gap: 10px;
        padding: 24px;
      }
      @container (max-width: 680px) {
        .yn-workspace.mode-split {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr 1fr;
        }
        .yn-workspace.mode-split .yn-editor {
          border-right: none;
          border-bottom: 1px solid var(--border);
        }
      }
      @container (max-width: 600px) {
        .yn-app {
          grid-template-columns: 1fr;
        }
        .yn-sidebar {
          display: none;
        }
        .yn-app.is-side-drawer .yn-backdrop {
          display: block;
        }
        .yn-app.is-side-drawer .yn-sidebar {
          display: flex;
          position: absolute;
          inset: 0 auto 0 0;
          width: min(244px, 82%);
          z-index: 12;
          background: var(--win-bg);
          box-shadow: var(--shadow-md);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createId() {
    return `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createDefaultNotes() {
    const bt = String.fromCharCode(96);
    return [
      {
        id: createId(),
        title: 'YuitoOS メモへようこそ',
        content: [
          '# YuitoOS Notes',
          '',
          'Markdown とチェックリストに対応したメモ帳です。内容は自動でブラウザに保存されます。',
          '',
          '## やってみよう',
          '- [x] 土台（index.html / style.css / os.js）を起動する',
          '- [x] 設定と電卓を動かす',
          '- [ ] プレビューでチェックボックスをクリックしてみる',
          '- [ ] 右上の「.md」ボタンで書き出してみる',
          '',
          `> 左下のターミナルから ${bt}notes${bt} と打つと、保存したメモ一覧を確認できます。`,
          '',
          `${CODE_FENCE}js`,
          "OS.notify('メモ帳', '準備完了！');",
          CODE_FENCE,
        ].join('\n'),
        pinned: true,
        updatedAt: Date.now(),
      },
    ];
  }

  function normalizeNotes(list) {
    if (!Array.isArray(list)) return null;
    const seen = new Set();
    const out = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      let id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : createId();
      if (seen.has(id)) id = createId();
      seen.add(id);
      const ts = Number(item.updatedAt);
      out.push({
        id,
        title: typeof item.title === 'string' ? item.title : '',
        content: typeof item.content === 'string' ? item.content.replace(/\r\n?/g, '\n') : '',
        pinned: Boolean(item.pinned),
        updatedAt: Number.isFinite(ts) && ts > 0 ? ts : Date.now(),
      });
    }
    return out;
  }

  function formatDate(ts) {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '—';
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${mi}`;
  }

  function getSnippet(content) {
    const line = String(content || '')
      .split('\n')
      .map((l) => l.replace(SNIPPET_STRIP_RE, '').trim())
      .find(Boolean);
    return line || '（本文なし）';
  }

  function safeMdFilename(title) {
    const clean = String(title || 'note').replace(/[\\/:*?"<>|]/g, '_').trim() || 'note';
    return clean.toLowerCase().endsWith('.md') ? clean : `${clean}.md`;
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInline(raw, esc) {
    const tokens = [];
    const stash = (html) => {
      const id = `\u0000T${tokens.length}\u0000`;
      tokens.push(html);
      return id;
    };

    let s = String(raw || '').replace(/\u0000/g, '');
    s = s.replace(INLINE_CODE_RE, (_, code) => stash(`<code>${esc(code)}</code>`));
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s<>")]+)\)/g, (_, label, url) =>
      stash(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`)
    );
    s = esc(s);
    s = s.replace(/\*\*\*([^*\n]+)\*\*\*/g, (_, t) => `<strong><em>${t}</em></strong>`);
    s = s.replace(/\*\*([^*\n]+)\*\*/g, (_, t) => `<strong>${t}</strong>`);
    s = s.replace(/~~([^~\n]+)~~/g, (_, t) => `<del>${t}</del>`);
    s = s.replace(/\*([^*\n]+)\*/g, (_, t) => `<em>${t}</em>`);
    s = s.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)] || '');
    return s;
  }

  function renderMarkdown(md, esc) {
    const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let inCode = false;
    let codeBuf = [];
    let listType = null;
    let quoteBuf = [];

    const flushList = () => {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    };
    const flushQuote = () => {
      if (quoteBuf.length) {
        out.push(`<blockquote>${quoteBuf.map((q) => formatInline(q, esc)).join('<br>')}</blockquote>`);
        quoteBuf = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (CODE_FENCE_RE.test(line)) {
        flushList();
        flushQuote();
        if (inCode) {
          out.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
          codeBuf = [];
          inCode = false;
        } else {
          inCode = true;
        }
        continue;
      }

      if (inCode) {
        codeBuf.push(line);
        continue;
      }

      if (line.trim() === '') {
        flushList();
        flushQuote();
        continue;
      }

      const taskMatch = line.match(/^\s*[-*]\s+\[([ xX])\]\s*(.*)$/);
      if (taskMatch) {
        flushList();
        flushQuote();
        const done = taskMatch[1].toLowerCase() === 'x';
        out.push(
          `<label class="yn-task ${done ? 'is-done' : ''}"><input type="checkbox" data-line="${i}" ${
            done ? 'checked' : ''
          } /><span>${formatInline(taskMatch[2], esc)}</span></label>`
        );
        continue;
      }

      const quoteMatch = line.match(/^\s*>\s?(.*)$/);
      if (quoteMatch) {
        flushList();
        quoteBuf.push(quoteMatch[1]);
        continue;
      }
      flushQuote();

      if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
        flushList();
        out.push('<hr>');
        continue;
      }

      const headMatch = line.match(/^(#{1,4})\s+(.*)$/);
      if (headMatch) {
        flushList();
        const lvl = headMatch[1].length;
        out.push(`<h${lvl}>${formatInline(headMatch[2], esc)}</h${lvl}>`);
        continue;
      }

      const ulMatch = line.match(/^\s*[-*]\s+(.*)$/);
      if (ulMatch) {
        if (listType !== 'ul') {
          flushList();
          out.push('<ul>');
          listType = 'ul';
        }
        out.push(`<li>${formatInline(ulMatch[1], esc)}</li>`);
        continue;
      }

      const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
      if (olMatch) {
        if (listType !== 'ol') {
          flushList();
          out.push('<ol>');
          listType = 'ol';
        }
        out.push(`<li>${formatInline(olMatch[1], esc)}</li>`);
        continue;
      }

      flushList();
      out.push(`<p>${formatInline(line, esc)}</p>`);
    }

    flushList();
    flushQuote();
    if (inCode) {
      out.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
    }

    return out.join('') || '<p style="color:var(--text-muted)">（まだ内容がありません）</p>';
  }

  OS.registerApp({
    id: 'notes',
    title: 'メモ',
    description: 'Markdown・チェックリスト連動対応メモ帳',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    accent: 'linear-gradient(135deg, #f59e0b, #f97316)',
    width: 820,
    height: 540,
    minWidth: 480,
    minHeight: 340,
    order: 10,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const savedRaw = OS.storage.get(DATA_KEY, null);
      let notes = normalizeNotes(savedRaw);
      if (!notes) {
        notes = createDefaultNotes();
        OS.storage.set(DATA_KEY, notes);
      }

      const optNoteId = ctx && ctx.options ? ctx.options.noteId : null;
      const initialId = optNoteId || OS.storage.get(ACTIVE_KEY, notes[0]?.id || null);
      let activeId = notes.some((n) => n.id === initialId) ? initialId : notes[0]?.id || null;

      let lastSavedJson = JSON.stringify(notes);
      let searchQuery = '';
      let viewMode = 'split';
      let confirmDelete = false;
      let confirmTimer = null;
      let saveTimer = null;
      let hasUnsaved = false;
      let isSelfSaving = false;

      body.innerHTML = `
        <div class="yn-wrap">
          <div class="yn-app">
            <div class="yn-backdrop" data-action="close-drawer"></div>
            <aside class="yn-sidebar">
              <div class="yn-side-head">
                <div class="yn-side-top">
                  <span class="yn-side-title">メモ一覧</span>
                  <button type="button" class="yn-new-btn" data-action="new">＋ 新規</button>
                </div>
                <input type="search" class="yn-search" placeholder="メモを検索..." autocomplete="off" />
              </div>
              <div class="yn-list"></div>
            </aside>

            <section class="yn-main">
              <div class="yn-toolbar">
                <div class="yn-title-wrap">
                  <button type="button" class="yn-btn is-icon" data-action="toggle-side" title="メモ一覧を開閉" aria-label="メモ一覧を開閉">☰</button>
                  <input type="text" class="yn-title-input" placeholder="タイトルを入力..." />
                </div>
                <div class="yn-tool-group">
                  <div class="yn-seg" role="group" aria-label="表示モード">
                    <button type="button" class="yn-seg-btn" data-mode="edit">編集</button>
                    <button type="button" class="yn-seg-btn" data-mode="split">分割</button>
                    <button type="button" class="yn-seg-btn" data-mode="preview">表示</button>
                  </div>
                  <button type="button" class="yn-btn" data-action="pin" title="ピン留め切替">ピン</button>
                  <button type="button" class="yn-btn" data-action="export" title="Markdown 形式で保存">.md</button>
                  <button type="button" class="yn-btn is-danger" data-action="delete">削除</button>
                </div>
              </div>

              <div class="yn-workspace mode-split">
                <textarea class="yn-editor" placeholder="ここに Markdown でメモを書けます..."></textarea>
                <div class="yn-preview"></div>
              </div>

              <div class="yn-empty-main" hidden>
                <div>
                  <p style="margin:0 0 10px;font-weight:600;color:var(--text)">メモが選択されていません</p>
                  <button type="button" class="yn-new-btn" data-action="new-empty">新しいメモを作成</button>
                </div>
              </div>

              <footer class="yn-status">
                <span class="yn-stat-count"></span>
                <span class="yn-stat-saved">自動保存済み</span>
              </footer>
            </section>
          </div>
        </div>
      `;

      const appEl = body.querySelector('.yn-app');
      const listEl = body.querySelector('.yn-list');
      const searchEl = body.querySelector('.yn-search');
      const toolbarEl = body.querySelector('.yn-toolbar');
      const titleEl = body.querySelector('.yn-title-input');
      const workspaceEl = body.querySelector('.yn-workspace');
      const editorEl = body.querySelector('.yn-editor');
      const previewEl = body.querySelector('.yn-preview');
      const emptyMainEl = body.querySelector('.yn-empty-main');
      const statusEl = body.querySelector('.yn-status');
      const statCountEl = body.querySelector('.yn-stat-count');
      const statSavedEl = body.querySelector('.yn-stat-saved');
      const pinBtn = body.querySelector('[data-action="pin"]');
      const delBtn = body.querySelector('[data-action="delete"]');
      const modeBtns = body.querySelectorAll('[data-mode]');

      function getActiveNote() {
        return notes.find((n) => n.id === activeId) || null;
      }

      function isNarrowLayout() {
        return appEl.clientWidth > 0 && appEl.clientWidth <= NARROW_WIDTH;
      }

      function closeDrawer() {
        appEl.classList.remove('is-side-drawer');
      }

      function saveNow({ silent = false } = {}) {
        clearTimeout(saveTimer);
        saveTimer = null;
        hasUnsaved = false;
        isSelfSaving = true;
        let ok = false;
        try {
          ok = OS.storage.set(DATA_KEY, notes) !== false;
          if (activeId) OS.storage.set(ACTIVE_KEY, activeId);
          else if (typeof OS.storage.remove === 'function') OS.storage.remove(ACTIVE_KEY);
          if (ok) {
            lastSavedJson = JSON.stringify(notes);
            window.dispatchEvent(new CustomEvent('yuitoos:notes-change'));
          }
        } finally {
          isSelfSaving = false;
        }
        if (ok) {
          statSavedEl.classList.remove('is-error');
          statSavedEl.textContent = `自動保存 ${formatDate(Date.now())}`;
        } else {
          statSavedEl.classList.add('is-error');
          statSavedEl.textContent = '保存失敗（容量上限）';
          if (!silent && typeof OS.notify === 'function') {
            OS.notify('メモを保存できませんでした', 'ストレージ容量が不足しています', { silent: true });
          }
        }
        return ok;
      }

      function scheduleSave() {
        hasUnsaved = true;
        statSavedEl.classList.remove('is-error');
        statSavedEl.textContent = '編集中...';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => saveNow({ silent: true }), 250);
      }

      function flushSave() {
        if (hasUnsaved || saveTimer) {
          saveNow({ silent: true });
        }
      }

      function resetDeleteConfirm() {
        clearTimeout(confirmTimer);
        confirmDelete = false;
        delBtn.textContent = '削除';
        delBtn.classList.remove('is-confirm');
        delBtn.classList.add('is-danger');
      }

      function updatePinButton(note) {
        const pinned = Boolean(note && note.pinned);
        pinBtn.classList.toggle('is-active', pinned);
        pinBtn.textContent = pinned ? '📌 固定中' : 'ピン';
      }

      function getFilteredNotes() {
        const q = searchQuery.trim().toLowerCase();
        return [...notes]
          .filter((n) => {
            if (!q) return true;
            return (
              (n.title || '').toLowerCase().includes(q) ||
              (n.content || '').toLowerCase().includes(q)
            );
          })
          .sort((a, b) => {
            if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
            return (b.updatedAt || 0) - (a.updatedAt || 0);
          });
      }

      function renderList() {
        const prevScroll = listEl.scrollTop;
        const filtered = getFilteredNotes();
        if (filtered.length === 0) {
          listEl.innerHTML = `<div class="yn-list-empty">${
            searchQuery ? '一致するメモがありません' : 'まだメモがありません'
          }</div>`;
          return;
        }
        listEl.innerHTML = filtered
          .map(
            (n) => `
            <button type="button" class="yn-item ${n.id === activeId ? 'is-active' : ''}" data-note-id="${esc(n.id)}">
              <div class="yn-item-top">
                <span class="yn-item-title">${esc(n.title || '無題のメモ')}</span>
                ${n.pinned ? '<span class="yn-item-pin" title="ピン留め">📌</span>' : ''}
              </div>
              <span class="yn-item-snippet">${esc(getSnippet(n.content))}</span>
              <span class="yn-item-date">${esc(formatDate(n.updatedAt || Date.now()))}</span>
            </button>`
          )
          .join('');
        listEl.scrollTop = prevScroll;
      }

      function updatePreview() {
        const note = getActiveNote();
        if (!note) return;
        const scrollTop = previewEl.scrollTop;
        previewEl.innerHTML = renderMarkdown(note.content, esc);
        previewEl.scrollTop = scrollTop;
      }

      function updateStats() {
        const note = getActiveNote();
        if (!note) {
          statCountEl.textContent = '';
          return;
        }
        const chars = note.content.length;
        const lines = note.content ? note.content.split('\n').length : 1;
        statCountEl.textContent = `${chars} 文字 ・ ${lines} 行`;
      }

      function applyViewMode() {
        modeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === viewMode));
        workspaceEl.classList.toggle('mode-split', viewMode === 'split');
        editorEl.hidden = viewMode === 'preview';
        previewEl.hidden = viewMode === 'edit';
        if (viewMode !== 'edit') updatePreview();
      }

      function renderEditor({ resetScroll = false } = {}) {
        const note = getActiveNote();
        const hasNote = Boolean(note);
        toolbarEl.hidden = !hasNote;
        workspaceEl.hidden = !hasNote;
        statusEl.hidden = !hasNote;
        emptyMainEl.hidden = hasNote;
        if (!note) return;

        titleEl.value = note.title || '';
        editorEl.value = note.content || '';
        if (resetScroll) {
          editorEl.scrollTop = 0;
          previewEl.scrollTop = 0;
        }
        updatePinButton(note);
        applyViewMode();
        updateStats();
      }

      function createNote() {
        flushSave();
        const note = {
          id: createId(),
          title: '新しいメモ',
          content: '',
          pinned: false,
          updatedAt: Date.now(),
        };
        notes.unshift(note);
        activeId = note.id;
        searchQuery = '';
        searchEl.value = '';
        resetDeleteConfirm();
        closeDrawer();
        saveNow();
        renderList();
        renderEditor({ resetScroll: true });
        titleEl.focus();
        titleEl.select();
      }

      function syncFromStorage() {
        if (isSelfSaving || hasUnsaved) return;
        const storedNotes = normalizeNotes(OS.storage.get(DATA_KEY, null));
        const storedActive = OS.storage.get(ACTIVE_KEY, null);
        const storedJson = storedNotes ? JSON.stringify(storedNotes) : null;
        const dataChanged = storedJson !== null && storedJson !== lastSavedJson;
        const targetNotes = dataChanged ? storedNotes : notes;
        const activeChanged =
          Boolean(storedActive) &&
          storedActive !== activeId &&
          targetNotes.some((n) => n.id === storedActive);

        if (!dataChanged && !activeChanged) return;

        if (dataChanged) {
          notes = storedNotes;
          lastSavedJson = storedJson;
        }
        const prevActive = activeId;
        if (storedActive && notes.some((n) => n.id === storedActive)) {
          activeId = storedActive;
        } else if (!notes.some((n) => n.id === activeId)) {
          activeId = notes[0]?.id || null;
        }
        resetDeleteConfirm();
        renderList();
        renderEditor({ resetScroll: prevActive !== activeId });
      }

      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-note-id]');
        if (!btn) return;
        const nextId = btn.dataset.noteId;
        if (nextId === activeId) {
          closeDrawer();
          return;
        }
        flushSave();
        activeId = nextId;
        OS.storage.set(ACTIVE_KEY, activeId);
        resetDeleteConfirm();
        closeDrawer();
        renderList();
        renderEditor({ resetScroll: true });
      });

      previewEl.addEventListener('change', (e) => {
        const cb = e.target;
        if (!cb.matches('input[type="checkbox"][data-line]')) return;
        const note = getActiveNote();
        if (!note) return;
        const lineIdx = Number(cb.dataset.line);
        const lines = String(note.content || '').replace(/\r\n?/g, '\n').split('\n');
        if (lineIdx < 0 || lineIdx >= lines.length) return;
        lines[lineIdx] = lines[lineIdx].replace(
          /^(\s*[-*]\s+)\[([ xX])\]/,
          (_, prefix, mark) => `${prefix}${mark === ' ' ? '[x]' : '[ ]'}`
        );
        note.content = lines.join('\n');
        note.updatedAt = Date.now();
        editorEl.value = note.content;
        saveNow({ silent: true });
        renderList();
        updatePreview();
        updateStats();
      });

      titleEl.addEventListener('input', () => {
        const note = getActiveNote();
        if (!note) return;
        note.title = titleEl.value;
        note.updatedAt = Date.now();
        scheduleSave();
        renderList();
      });

      editorEl.addEventListener('input', () => {
        const note = getActiveNote();
        if (!note) return;
        note.content = editorEl.value.replace(/\r\n?/g, '\n');
        note.updatedAt = Date.now();
        scheduleSave();
        renderList();
        if (viewMode !== 'edit') updatePreview();
        updateStats();
      });

      titleEl.addEventListener('blur', flushSave);
      editorEl.addEventListener('blur', flushSave);

      editorEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        e.preventDefault();
        const start = editorEl.selectionStart;
        const end = editorEl.selectionEnd;
        const val = editorEl.value;

        if (e.shiftKey) {
          const lineStart = val.lastIndexOf('\n', start - 1) + 1;
          const prefix = val.slice(lineStart, lineStart + 2);
          const removeLen = prefix === '  ' ? 2 : prefix.startsWith(' ') || prefix.startsWith('\t') ? 1 : 0;
          if (removeLen > 0) {
            if (typeof editorEl.setRangeText === 'function') {
              editorEl.setRangeText('', lineStart, lineStart + removeLen, 'preserve');
            } else {
              editorEl.value = val.slice(0, lineStart) + val.slice(lineStart + removeLen);
            }
            const nextStart = Math.max(lineStart, start - removeLen);
            const nextEnd = Math.max(nextStart, end - removeLen);
            editorEl.setSelectionRange(nextStart, nextEnd);
            editorEl.dispatchEvent(new Event('input'));
          }
          return;
        }

        if (typeof editorEl.setRangeText === 'function') {
          editorEl.setRangeText('  ', start, end, 'end');
        } else {
          editorEl.value = `${val.slice(0, start)}  ${val.slice(end)}`;
          editorEl.setSelectionRange(start + 2, start + 2);
        }
        editorEl.dispatchEvent(new Event('input'));
      });

      body.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') {
          e.preventDefault();
          saveNow();
        }
      });

      searchEl.addEventListener('input', () => {
        searchQuery = searchEl.value;
        listEl.scrollTop = 0;
        renderList();
      });

      body.querySelector('[data-action="new"]').addEventListener('click', createNote);
      body.querySelector('[data-action="new-empty"]').addEventListener('click', createNote);
      body.querySelector('[data-action="close-drawer"]').addEventListener('click', closeDrawer);

      body.querySelector('[data-action="toggle-side"]').addEventListener('click', () => {
        if (isNarrowLayout()) {
          appEl.classList.remove('is-side-collapsed');
          appEl.classList.toggle('is-side-drawer');
        } else {
          appEl.classList.remove('is-side-drawer');
          appEl.classList.toggle('is-side-collapsed');
        }
      });

      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.mode;
          applyViewMode();
        });
      });

      pinBtn.addEventListener('click', () => {
        const note = getActiveNote();
        if (!note) return;
        note.pinned = !note.pinned;
        saveNow({ silent: true });
        updatePinButton(note);
        renderList();
      });

      body.querySelector('[data-action="export"]').addEventListener('click', () => {
        const note = getActiveNote();
        if (!note) return;
        flushSave();
        const filename = safeMdFilename(note.title);
        const blob = new Blob([note.content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (typeof OS.notify === 'function') {
          OS.notify('書き出しました', filename, { silent: true });
        }
      });

      delBtn.addEventListener('click', () => {
        const note = getActiveNote();
        if (!note) return;
        if (!confirmDelete) {
          confirmDelete = true;
          delBtn.textContent = '本当に削除？';
          delBtn.classList.remove('is-danger');
          delBtn.classList.add('is-confirm');
          clearTimeout(confirmTimer);
          confirmTimer = setTimeout(resetDeleteConfirm, 4000);
          return;
        }
        notes = notes.filter((n) => n.id !== note.id);
        activeId = getFilteredNotes()[0]?.id || notes[0]?.id || null;
        resetDeleteConfirm();
        saveNow();
        renderList();
        renderEditor({ resetScroll: true });
      });

      const onExternalChange = () => syncFromStorage();
      const onWindowFocus = () => syncFromStorage();
      const onStorage = (e) => {
        if (!e.key || e.key === `yuitoos_${DATA_KEY}` || e.key === `yuitoos_${ACTIVE_KEY}`) {
          syncFromStorage();
        }
      };

      body.addEventListener('pointerdown', syncFromStorage);
      body.addEventListener('focusin', syncFromStorage);

      let resizeObserver = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          if (!isNarrowLayout()) closeDrawer();
        });
        resizeObserver.observe(appEl);
      }

      const winEl =
        (ctx && ctx.winEl instanceof Element && ctx.winEl) ||
        (ctx && ctx.windowEl instanceof Element && ctx.windowEl) ||
        (ctx && ctx.win instanceof Element && ctx.win) ||
        body.closest('.window, .os-window, .win, [data-win-id]') ||
        body.parentElement;

      let focusObserver = null;
      if (winEl instanceof Element && typeof MutationObserver !== 'undefined') {
        let lastClass = winEl.className;
        let lastZ = winEl.style.zIndex;
        focusObserver = new MutationObserver(() => {
          const curClass = winEl.className;
          const curZ = winEl.style.zIndex;
          if (curClass !== lastClass || curZ !== lastZ) {
            lastClass = curClass;
            lastZ = curZ;
            syncFromStorage();
          }
        });
        focusObserver.observe(winEl, { attributes: true, attributeFilter: ['class', 'style'] });
      }

      window.addEventListener('yuitoos:notes-change', onExternalChange);
      window.addEventListener('storage', onStorage);
      window.addEventListener('focus', onWindowFocus);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          flushSave();
          clearTimeout(confirmTimer);
          clearTimeout(saveTimer);
          window.removeEventListener('yuitoos:notes-change', onExternalChange);
          window.removeEventListener('storage', onStorage);
          window.removeEventListener('focus', onWindowFocus);
          if (focusObserver) focusObserver.disconnect();
          if (resizeObserver) resizeObserver.disconnect();
        });
      }

      renderList();
      renderEditor({ resetScroll: true });
    },
  });
})();