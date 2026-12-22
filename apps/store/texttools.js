/* ===== YuitoOS Store App: Text Tools ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-texttools-style';
  const STORAGE_KEY = 'texttools_draft';
  const MAX_DRAFT_CHARS = 50000;
  const MAX_UNDO = 25;
  const MAX_MATCH_COUNT = 99999;

  const textEncoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;

  const HTML_ESC_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  const HTML_UNESC_MAP = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
  };

  function storageGet(key, fallback) {
    try {
      if (OS.storage && typeof OS.storage.get === 'function') {
        const val = OS.storage.get(key, fallback);
        return val === undefined ? fallback : val;
      }
    } catch {
      // ignore storage errors
    }
    return fallback;
  }

  function storageSet(key, value) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        const res = OS.storage.set(key, value);
        return res !== false;
      }
    } catch {
      return false;
    }
    return false;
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
      .ytt-app, .ytt-app * {
        box-sizing: border-box;
      }
      .ytt-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        color: var(--text);
        font-size: 12.5px;
        overflow-y: auto;
        overflow-x: hidden;
      }
      .ytt-app [hidden] {
        display: none !important;
      }
      .ytt-btn,
      .ytt-pill,
      .ytt-tool-btn,
      .ytt-input {
        font-family: inherit;
      }
      .ytt-btn:focus-visible,
      .ytt-pill:focus-visible,
      .ytt-tool-btn:focus-visible,
      .ytt-input:focus-visible,
      .ytt-editor:focus-visible {
        outline: 2px solid #06b6d4;
        outline-offset: 1px;
      }
      .ytt-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
        gap: 6px;
        flex-shrink: 0;
      }
      .ytt-stat {
        padding: 6px 8px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .ytt-stat small {
        font-size: 9.5px;
        font-weight: 700;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ytt-stat strong {
        font-size: 13px;
        font-weight: 800;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ytt-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ytt-btn-group {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ytt-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ytt-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytt-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ytt-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #14b8a6, #3b82f6));
        color: #fff;
        padding: 5px 13px;
      }
      .ytt-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ytt-btn.is-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      [data-theme="light"] .ytt-btn.is-danger:hover:not(:disabled) {
        color: #b91c1c;
      }
      .ytt-editor {
        flex: 1 1 140px;
        min-height: 110px;
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--input-bg);
        color: var(--text);
        font-family: "JetBrains Mono", "Consolas", "Meiryo", monospace;
        font-size: 12.5px;
        line-height: 1.55;
        resize: none;
        outline: none;
      }
      .ytt-editor:focus {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .ytt-find-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        padding: 7px 9px;
        border-radius: 11px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ytt-input {
        flex: 1;
        min-width: 100px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 11.5px;
        outline: none;
      }
      .ytt-input:focus {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .ytt-check {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        cursor: pointer;
        user-select: none;
        white-space: nowrap;
      }
      .ytt-check input {
        margin: 0;
        accent-color: #0ea5e9;
      }
      .ytt-match {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .ytt-match.is-err {
        color: #f87171;
      }
      [data-theme="light"] .ytt-match.is-err {
        color: #dc2626;
      }
      .ytt-toolbox {
        padding: 9px 10px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex-shrink: 0;
      }
      .ytt-tabs {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ytt-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ytt-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ytt-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ytt-panel {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .ytt-tool-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 9px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.1s ease, border-color 0.1s ease, transform 0.08s ease;
      }
      .ytt-tool-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytt-tool-btn:active {
        transform: scale(0.97);
      }
      .ytt-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-height: 18px;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .ytt-status {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 700;
      }
      .ytt-status.is-ok {
        color: #34d399;
      }
      .ytt-status.is-err {
        color: #f87171;
      }
      [data-theme="light"] .ytt-status.is-ok {
        color: #059669;
      }
      [data-theme="light"] .ytt-status.is-err {
        color: #dc2626;
      }
      .ytt-save-note {
        font-size: 10.5px;
        white-space: nowrap;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function splitLines(text) {
    return text.replace(/\r\n?/g, '\n').split('\n');
  }

  function utf8ByteLength(str) {
    if (textEncoder) return textEncoder.encode(str).length;
    return str.length;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function utf8ToBase64(str) {
    if (!textEncoder) throw new Error('このブラウザは UTF-8 Base64 変換に対応していません');
    const bytes = textEncoder.encode(str);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const cleaned = b64.replace(/\s+/g, '');
    if (!cleaned) return '';
    let normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const rem = normalized.length % 4;
    if (rem === 1) throw new Error('Base64 の文字列長が不正です');
    if (rem > 0) normalized += '='.repeat(4 - rem);
    const bin = atob(normalized);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  function htmlEscape(str) {
    return str.replace(/[&<>"']/g, (ch) => HTML_ESC_MAP[ch] || ch);
  }

  function htmlUnescape(str) {
    return str.replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);/gi, (m) => {
      const lower = m.toLowerCase();
      if (HTML_UNESC_MAP[lower]) return HTML_UNESC_MAP[lower];
      if (lower.startsWith('&#x')) {
        const cp = parseInt(lower.slice(3, -1), 16);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      if (lower.startsWith('&#')) {
        const cp = parseInt(lower.slice(2, -1), 10);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      return m;
    });
  }

  function formatReadTime(charCount) {
    if (charCount === 0) return '0 秒';
    const sec = Math.max(1, Math.round((charCount / 500) * 60));
    if (sec < 60) return `約 ${sec} 秒`;
    const min = Math.floor(sec / 60);
    const rem = sec % 60;
    return rem > 0 ? `約 ${min}分${rem}秒` : `約 ${min} 分`;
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
      ta.readOnly = true;
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function downloadTxt(text) {
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(
      now.getMinutes()
    ).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `texttools-${stamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function loadDraft() {
    const raw = storageGet(STORAGE_KEY, '');
    return typeof raw === 'string' ? raw : '';
  }

  OS.registerApp({
    id: 'texttools',
    title: 'テキストツール',
    description: '文字数・バイト計測、空白整理、行ソート、JSON 整形、置換・エンコードの便利箱',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="8" y1="19" x2="16" y2="19"/></svg>',
    accent: 'linear-gradient(135deg, #14b8a6, #3b82f6)',
    width: 640,
    height: 620,
    minWidth: 420,
    minHeight: 470,
    order: 230,
    onOpen(body, ctx) {
      injectStyle();

      let closed = false;
      let undoStack = [];
      let saveTimer = null;

      body.innerHTML = `
        <div class="ytt-app">
          <div class="ytt-stats">
            <div class="ytt-stat"><small>文字数</small><strong id="ytt-st-chars">0</strong></div>
            <div class="ytt-stat"><small>空白除く</small><strong id="ytt-st-nospace">0</strong></div>
            <div class="ytt-stat"><small>行数</small><strong id="ytt-st-lines">0</strong></div>
            <div class="ytt-stat"><small>単語 / 容量</small><strong id="ytt-st-bytes">0 / 0 B</strong></div>
            <div class="ytt-stat"><small>読む目安</small><strong id="ytt-st-read">0 秒</strong></div>
          </div>

          <div class="ytt-actions">
            <div class="ytt-btn-group">
              <button type="button" class="ytt-btn" id="ytt-btn-undo" disabled>↩ 元に戻す</button>
              <button type="button" class="ytt-btn" id="ytt-btn-paste">貼り付け</button>
              <button type="button" class="ytt-btn is-primary" id="ytt-btn-copy">コピー</button>
            </div>
            <div class="ytt-btn-group">
              <button type="button" class="ytt-btn" id="ytt-btn-download">.txt 保存</button>
              <button type="button" class="ytt-btn is-danger" id="ytt-btn-clear">クリア</button>
            </div>
          </div>

          <textarea class="ytt-editor" id="ytt-editor" spellcheck="false" aria-label="編集用テキストエリア" placeholder="ここにテキストや JSON を入力・貼り付けしてください..."></textarea>

          <div class="ytt-find-bar">
            <input type="text" class="ytt-input" id="ytt-find" placeholder="検索語..." aria-label="検索語" />
            <input type="text" class="ytt-input" id="ytt-replace" placeholder="置換後..." aria-label="置換後" />
            <label class="ytt-check"><input type="checkbox" id="ytt-opt-case" />区別</label>
            <label class="ytt-check"><input type="checkbox" id="ytt-opt-regex" />正規表現</label>
            <span class="ytt-match" id="ytt-match-count"></span>
            <button type="button" class="ytt-btn" id="ytt-btn-replace-all">すべて置換</button>
          </div>

          <div class="ytt-toolbox">
            <div class="ytt-tabs" role="tablist" aria-label="変換カテゴリ">
              <button type="button" class="ytt-pill is-active" role="tab" aria-selected="true" data-tab="format">整形・空白</button>
              <button type="button" class="ytt-pill" role="tab" aria-selected="false" data-tab="lines">行操作</button>
              <button type="button" class="ytt-pill" role="tab" aria-selected="false" data-tab="encode">JSON・変換</button>
            </div>

            <div class="ytt-panel" role="tabpanel" data-panel="format">
              <button type="button" class="ytt-tool-btn" data-act="trim-lines">行頭/行末トリム</button>
              <button type="button" class="ytt-tool-btn" data-act="collapse-spaces">連続空白→1つ</button>
              <button type="button" class="ytt-tool-btn" data-act="remove-empty-lines">空行を削除</button>
              <button type="button" class="ytt-tool-btn" data-act="remove-newlines">改行を削除</button>
              <button type="button" class="ytt-tool-btn" data-act="join-comma">カンマ区切り</button>
              <button type="button" class="ytt-tool-btn" data-act="fw-space">全角空白→半角</button>
              <button type="button" class="ytt-tool-btn" data-act="fw-alnum">全角英数→半角</button>
              <button type="button" class="ytt-tool-btn" data-act="hw-alnum">半角英数→全角</button>
              <button type="button" class="ytt-tool-btn" data-act="upper">大文字</button>
              <button type="button" class="ytt-tool-btn" data-act="lower">小文字</button>
              <button type="button" class="ytt-tool-btn" data-act="title">先頭大文字</button>
            </div>

            <div class="ytt-panel" role="tabpanel" data-panel="lines" hidden>
              <button type="button" class="ytt-tool-btn" data-act="sort-asc">昇順ソート</button>
              <button type="button" class="ytt-tool-btn" data-act="sort-desc">降順ソート</button>
              <button type="button" class="ytt-tool-btn" data-act="dedupe">重複行を削除</button>
              <button type="button" class="ytt-tool-btn" data-act="reverse-lines">行順を反転</button>
              <button type="button" class="ytt-tool-btn" data-act="shuffle-lines">シャッフル</button>
              <button type="button" class="ytt-tool-btn" data-act="number-lines">行番号を付与</button>
              <button type="button" class="ytt-tool-btn" data-act="strip-numbers">行番号を削除</button>
              <button type="button" class="ytt-tool-btn" data-act="wrap-quotes">各行を " " で囲む</button>
            </div>

            <div class="ytt-panel" role="tabpanel" data-panel="encode" hidden>
              <button type="button" class="ytt-tool-btn" data-act="json-pretty2">JSON 整形 (2)</button>
              <button type="button" class="ytt-tool-btn" data-act="json-pretty4">JSON 整形 (4)</button>
              <button type="button" class="ytt-tool-btn" data-act="json-minify">JSON 圧縮</button>
              <button type="button" class="ytt-tool-btn" data-act="json-validate">JSON 検証</button>
              <button type="button" class="ytt-tool-btn" data-act="url-enc">URL エンコード</button>
              <button type="button" class="ytt-tool-btn" data-act="url-dec">URL デコード</button>
              <button type="button" class="ytt-tool-btn" data-act="b64-enc">Base64 符号化</button>
              <button type="button" class="ytt-tool-btn" data-act="b64-dec">Base64 復号</button>
              <button type="button" class="ytt-tool-btn" data-act="html-esc">HTML エスケープ</button>
              <button type="button" class="ytt-tool-btn" data-act="html-unesc">HTML 復元</button>
            </div>
          </div>

          <div class="ytt-foot">
            <div class="ytt-status" id="ytt-status" role="status" aria-live="polite">準備完了</div>
            <span class="ytt-save-note" id="ytt-save-note"></span>
          </div>
        </div>
      `;

      const editorEl = body.querySelector('#ytt-editor');
      const stCharsEl = body.querySelector('#ytt-st-chars');
      const stNoSpaceEl = body.querySelector('#ytt-st-nospace');
      const stLinesEl = body.querySelector('#ytt-st-lines');
      const stBytesEl = body.querySelector('#ytt-st-bytes');
      const stReadEl = body.querySelector('#ytt-st-read');
      const undoBtn = body.querySelector('#ytt-btn-undo');
      const findEl = body.querySelector('#ytt-find');
      const replaceEl = body.querySelector('#ytt-replace');
      const optCaseEl = body.querySelector('#ytt-opt-case');
      const optRegexEl = body.querySelector('#ytt-opt-regex');
      const matchCountEl = body.querySelector('#ytt-match-count');
      const replaceAllBtn = body.querySelector('#ytt-btn-replace-all');
      const statusEl = body.querySelector('#ytt-status');
      const saveNoteEl = body.querySelector('#ytt-save-note');

      function setStatus(msg, tone = 'normal') {
        statusEl.textContent = msg;
        statusEl.className = 'ytt-status';
        if (tone === 'ok') statusEl.classList.add('is-ok');
        else if (tone === 'err') statusEl.classList.add('is-err');
      }

      function persistDraftNow() {
        const text = editorEl.value;
        if (text.length > MAX_DRAFT_CHARS) {
          saveNoteEl.textContent = '※長文のため自動保存オフ';
          return;
        }
        const ok = storageSet(STORAGE_KEY, text);
        if (!ok) {
          saveNoteEl.textContent = '※保存容量不足';
          return;
        }
        saveNoteEl.textContent = text ? '自動保存済み' : '';
      }

      function scheduleSave() {
        if (saveTimer !== null) clearTimeout(saveTimer);
        saveNoteEl.textContent =
          editorEl.value.length > MAX_DRAFT_CHARS ? '※長文のため自動保存オフ' : '保存中...';
        saveTimer = setTimeout(() => {
          saveTimer = null;
          if (!closed) persistDraftNow();
        }, 350);
      }

      function updateUndoBtn() {
        undoBtn.disabled = undoStack.length === 0;
        undoBtn.textContent = undoStack.length > 0 ? `↩ 元に戻す (${undoStack.length})` : '↩ 元に戻す';
      }

      function pushUndo(prev) {
        if (undoStack.length > 0 && undoStack[undoStack.length - 1] === prev) return;
        undoStack.push(prev);
        if (undoStack.length > MAX_UNDO) undoStack.shift();
        updateUndoBtn();
      }

      function applyText(nextText, okMsg) {
        const prev = editorEl.value;
        if (nextText === prev) {
          setStatus('変更はありませんでした');
          return;
        }
        pushUndo(prev);
        editorEl.value = nextText;
        updateStats();
        updateMatchCount();
        scheduleSave();
        setStatus(okMsg, 'ok');
      }

      function updateStats() {
        const text = editorEl.value;
        const chars = Array.from(text).length;
        const noSpace = Array.from(text.replace(/\s+/g, '')).length;
        const lines = text.length === 0 ? 0 : splitLines(text).length;
        const trimmed = text.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const bytes = utf8ByteLength(text);

        stCharsEl.textContent = chars.toLocaleString('ja-JP');
        stNoSpaceEl.textContent = noSpace.toLocaleString('ja-JP');
        stLinesEl.textContent = lines.toLocaleString('ja-JP');
        stBytesEl.textContent = `${words.toLocaleString('ja-JP')} / ${formatBytes(bytes)}`;
        stReadEl.textContent = formatReadTime(noSpace);
      }

      function buildSearchRegex(globalFlag = true) {
        const needle = findEl.value;
        if (!needle) return { regex: null, error: null };
        const flags = `${globalFlag ? 'g' : ''}${optCaseEl.checked ? '' : 'i'}`;
        const pattern = optRegexEl.checked ? needle : escapeRegExp(needle);
        try {
          return { regex: new RegExp(pattern, flags), error: null };
        } catch (err) {
          return { regex: null, error: err?.message || '正規表現が不正です' };
        }
      }

      function countRegexMatches(regex, text) {
        regex.lastIndex = 0;
        let count = 0;
        let overflow = false;
        let m;
        while ((m = regex.exec(text)) !== null) {
          count += 1;
          if (m[0].length === 0) regex.lastIndex += 1;
          if (count >= MAX_MATCH_COUNT) {
            overflow = true;
            break;
          }
        }
        regex.lastIndex = 0;
        return { count, overflow };
      }

      function updateMatchCount() {
        matchCountEl.classList.remove('is-err');
        if (!findEl.value) {
          matchCountEl.textContent = '';
          return;
        }
        const { regex, error } = buildSearchRegex(true);
        if (error) {
          matchCountEl.textContent = '式エラー';
          matchCountEl.classList.add('is-err');
          return;
        }
        const { count, overflow } = countRegexMatches(regex, editorEl.value);
        matchCountEl.textContent = overflow
          ? `${MAX_MATCH_COUNT.toLocaleString('ja-JP')}+ 件`
          : `${count.toLocaleString('ja-JP')} 件`;
      }

      function runReplaceAll() {
        if (!findEl.value) {
          findEl.focus();
          setStatus('検索語を入力してください', 'err');
          return;
        }
        const { regex, error } = buildSearchRegex(true);
        if (error) {
          setStatus(`正規表現エラー: ${error}`, 'err');
          return;
        }
        const text = editorEl.value;
        const replaceVal = replaceEl.value;

        if (!optRegexEl.checked) {
          let count = 0;
          const replaced = text.replace(regex, () => {
            count += 1;
            return replaceVal;
          });
          if (count === 0) {
            setStatus('一致する箇所が見つかりませんでした');
            return;
          }
          applyText(replaced, `${count.toLocaleString('ja-JP')} 箇所を置換しました`);
          return;
        }

        const { count, overflow } = countRegexMatches(regex, text);
        if (count === 0) {
          setStatus('一致する箇所が見つかりませんでした');
          return;
        }
        const replaced = text.replace(regex, replaceVal);
        const countLabel = overflow
          ? `${MAX_MATCH_COUNT.toLocaleString('ja-JP')}+`
          : count.toLocaleString('ja-JP');
        applyText(replaced, `${countLabel} 箇所を置換しました`);
      }

      function runAction(act) {
        const text = editorEl.value;

        if (
          !text &&
          (act === 'number-lines' || act === 'wrap-quotes')
        ) {
          setStatus('対象のテキストがありません');
          return;
        }

        try {
          if (act === 'trim-lines') {
            applyText(splitLines(text).map((l) => l.trim()).join('\n'), '行頭・行末の空白を削除しました');
          } else if (act === 'collapse-spaces') {
            applyText(
              splitLines(text).map((l) => l.replace(/[ \t\u3000]+/g, ' ')).join('\n'),
              '連続する空白を1つにまとめました'
            );
          } else if (act === 'remove-empty-lines') {
            const lines = splitLines(text);
            const kept = lines.filter((l) => l.trim() !== '');
            applyText(kept.join('\n'), `空行を ${lines.length - kept.length} 行削除しました`);
          } else if (act === 'remove-newlines') {
            applyText(text.replace(/\r\n?|\n/g, ''), '改行を削除して1行にまとめました');
          } else if (act === 'join-comma') {
            const kept = splitLines(text).map((l) => l.trim()).filter(Boolean);
            applyText(kept.join(', '), `${kept.length} 項目をカンマ区切りにしました`);
          } else if (act === 'fw-space') {
            applyText(text.replace(/\u3000/g, ' '), '全角スペースを半角に変換しました');
          } else if (act === 'fw-alnum') {
            applyText(
              text.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)),
              '全角英数字を半角に変換しました'
            );
          } else if (act === 'hw-alnum') {
            applyText(
              text.replace(/[A-Za-z0-9]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0xfee0)),
              '半角英数字を全角に変換しました'
            );
          } else if (act === 'upper') {
            applyText(text.toUpperCase(), '大文字に変換しました');
          } else if (act === 'lower') {
            applyText(text.toLowerCase(), '小文字に変換しました');
          } else if (act === 'title') {
            applyText(
              text.toLowerCase().replace(/(^|[^a-z0-9'])([a-z])/g, (_, pre, ch) => `${pre}${ch.toUpperCase()}`),
              '単語の先頭を大文字に変換しました'
            );
          } else if (act === 'sort-asc') {
            const next = splitLines(text).sort((a, b) => a.localeCompare(b, 'ja'));
            applyText(next.join('\n'), '昇順に並び替えました');
          } else if (act === 'sort-desc') {
            const next = splitLines(text).sort((a, b) => b.localeCompare(a, 'ja'));
            applyText(next.join('\n'), '降順に並び替えました');
          } else if (act === 'dedupe') {
            const lines = splitLines(text);
            const seen = new Set();
            const uniq = [];
            for (const line of lines) {
              if (!seen.has(line)) {
                seen.add(line);
                uniq.push(line);
              }
            }
            applyText(uniq.join('\n'), `重複行を ${lines.length - uniq.length} 行削除しました`);
          } else if (act === 'reverse-lines') {
            applyText(splitLines(text).reverse().join('\n'), '行の順序を反転しました');
          } else if (act === 'shuffle-lines') {
            const lines = splitLines(text);
            for (let i = lines.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [lines[i], lines[j]] = [lines[j], lines[i]];
            }
            applyText(lines.join('\n'), '行をランダムに並び替えました');
          } else if (act === 'number-lines') {
            applyText(
              splitLines(text).map((l, idx) => `${idx + 1}. ${l}`).join('\n'),
              '各行に番号を付与しました'
            );
          } else if (act === 'strip-numbers') {
            applyText(
              splitLines(text).map((l) => l.replace(/^\s*\d+[.):：、]\s*/, '')).join('\n'),
              '行頭の番号を削除しました'
            );
          } else if (act === 'wrap-quotes') {
            applyText(
              splitLines(text).map((l) => `"${l}"`).join('\n'),
              '各行をダブルクォートで囲みました'
            );
          } else if (act === 'json-pretty2') {
            const parsed = JSON.parse(text);
            applyText(JSON.stringify(parsed, null, 2), 'JSON を2スペースで整形しました');
          } else if (act === 'json-pretty4') {
            const parsed = JSON.parse(text);
            applyText(JSON.stringify(parsed, null, 4), 'JSON を4スペースで整形しました');
          } else if (act === 'json-minify') {
            const parsed = JSON.parse(text);
            applyText(JSON.stringify(parsed), 'JSON を圧縮しました');
          } else if (act === 'json-validate') {
            const parsed = JSON.parse(text);
            const typeLabel = Array.isArray(parsed)
              ? `配列（${parsed.length} 要素）`
              : parsed !== null && typeof parsed === 'object'
              ? `オブジェクト（${Object.keys(parsed).length} キー）`
              : typeof parsed;
            setStatus(`有効な JSON です：${typeLabel}`, 'ok');
          } else if (act === 'url-enc') {
            applyText(encodeURIComponent(text), 'URL エンコードしました');
          } else if (act === 'url-dec') {
            applyText(decodeURIComponent(text), 'URL デコードしました');
          } else if (act === 'b64-enc') {
            applyText(utf8ToBase64(text), 'Base64 に符号化しました');
          } else if (act === 'b64-dec') {
            applyText(base64ToUtf8(text), 'Base64 を復号しました');
          } else if (act === 'html-esc') {
            applyText(htmlEscape(text), 'HTML エスケープしました');
          } else if (act === 'html-unesc') {
            applyText(htmlUnescape(text), 'HTML エンティティを復元しました');
          }
        } catch (err) {
          setStatus(`エラー: ${err?.message || '変換できませんでした'}`, 'err');
        }
      }

      // ===== イベント登録 =====
      editorEl.addEventListener('input', () => {
        updateStats();
        updateMatchCount();
        scheduleSave();
      });

      [findEl, optCaseEl, optRegexEl].forEach((el) => {
        el.addEventListener(el === findEl ? 'input' : 'change', updateMatchCount);
      });

      replaceAllBtn.addEventListener('click', runReplaceAll);
      replaceEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          runReplaceAll();
        }
      });

      undoBtn.addEventListener('click', () => {
        if (undoStack.length === 0) return;
        editorEl.value = undoStack.pop();
        updateUndoBtn();
        updateStats();
        updateMatchCount();
        scheduleSave();
        setStatus('1つ前の状態に戻しました', 'ok');
      });

      body.querySelector('#ytt-btn-paste').addEventListener('click', async () => {
        try {
          if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('unsupported');
          const clip = await navigator.clipboard.readText();
          if (closed) return;
          applyText(clip, 'クリップボードから貼り付けました');
        } catch {
          if (closed) return;
          editorEl.focus();
          setStatus('貼り付けが許可されていません（Ctrl+V / ⌘V を使ってね）', 'err');
        }
      });

      body.querySelector('#ytt-btn-copy').addEventListener('click', async () => {
        const text = editorEl.value;
        if (!text) {
          setStatus('コピーするテキストがありません');
          return;
        }
        const ok = await copyText(text);
        if (closed) return;
        if (ok) {
          setStatus('クリップボードにコピーしました', 'ok');
          notifySafe('コピーしました', `${Array.from(text).length.toLocaleString('ja-JP')} 文字`);
        } else {
          setStatus('コピーに失敗しました（手動で選択してコピーしてください）', 'err');
        }
      });

      body.querySelector('#ytt-btn-download').addEventListener('click', () => {
        if (!editorEl.value) {
          setStatus('保存するテキストがありません');
          return;
        }
        downloadTxt(editorEl.value);
        setStatus('.txt ファイルとして保存しました', 'ok');
      });

      body.querySelector('#ytt-btn-clear').addEventListener('click', () => {
        if (!editorEl.value) return;
        pushUndo(editorEl.value);
        editorEl.value = '';
        updateStats();
        updateMatchCount();
        scheduleSave();
        editorEl.focus();
        setStatus('クリアしました（「元に戻す」で復元できます）');
      });

      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          body.querySelectorAll('[data-tab]').forEach((b) => {
            const active = b.dataset.tab === target;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          body.querySelectorAll('[data-panel]').forEach((p) => {
            p.hidden = p.dataset.panel !== target;
          });
        });
      });

      body.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', () => runAction(btn.dataset.act));
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          if (saveTimer !== null) {
            clearTimeout(saveTimer);
            saveTimer = null;
            persistDraftNow();
          }
        });
      }

      // 初期ロード
      editorEl.value = loadDraft();
      updateStats();
      updateUndoBtn();
      if (editorEl.value) saveNoteEl.textContent = '自動保存済み';
    },
  });
})();