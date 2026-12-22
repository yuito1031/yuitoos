/* ===== YuitoOS App: Files ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-files-style';
  const UPLOADS_KEY = 'files_uploads';
  const MAX_UPLOAD_BYTES = 450 * 1024;
  const APPROX_QUOTA_BYTES = 5 * 1024 * 1024;
  const MAX_PREVIEW_CHARS = 50000;

  const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif)$/i;
  const TEXT_EXT_RE = /\.(txt|md|markdown|json|csv|tsv|log|xml|yaml|yml|ini|js|ts|css|html?)$/i;
  const SENSITIVE_KEY_RE = /(password|passcode|pin|hash|salt|secret|token|apikey|api_key|credential)/i;

  const STORAGE_LABELS = {
    system_settings: 'システム設定（外観・壁紙・音量・明るさ）',
    auth_account: 'アカウント・ロック設定',
    calc_history: '電卓の計算履歴',
    calc_memory: '電卓のメモリ値',
    notes_active: 'メモの選択状態',
    music_settings: 'ミュージックの設定',
    terminal_history: 'ターミナルの履歴',
    appstore_installed: 'App Store インストール情報',
    pomodoro_count: 'ポモドーロ完了回数',
    game2048_best: '2048 ベストスコア',
    search_history: '検索履歴',
    calendar_events: 'カレンダーの予定',
    desktop_memo: 'デスクトップ付箋メモ',
    desktop_settings: 'デスクトップ表示設定',
  };

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yf-wrap, .yf-wrap * {
        box-sizing: border-box;
      }
      .yf-wrap {
        container-type: inline-size;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      .yf-app {
        display: grid;
        grid-template-columns: 184px 1fr 276px;
        height: 100%;
        overflow: hidden;
        color: var(--text);
        font-size: 13px;
      }
      .yf-sidebar {
        border-right: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 12px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 0;
      }
      .yf-nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yf-nav-btn {
        border: none;
        border-radius: 11px;
        background: transparent;
        color: var(--text-muted);
        padding: 9px 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yf-nav-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yf-nav-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .yf-nav-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .yf-nav-count {
        font-size: 10px;
        opacity: 0.78;
        font-variant-numeric: tabular-nums;
      }
      .yf-quota {
        margin-top: auto;
        padding: 10px;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 11px;
      }
      .yf-quota-bar {
        height: 6px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.22);
        overflow: hidden;
      }
      .yf-quota-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--accent-gradient);
      }
      .yf-main {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        position: relative;
        transition: background 0.14s ease;
      }
      .yf-main.is-dragover {
        background: rgba(6, 182, 212, 0.08);
        box-shadow: inset 0 0 0 2px var(--accent-cyan);
      }
      .yf-toolbar {
        padding: 10px 12px;
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yf-search {
        flex: 1;
        min-width: 120px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 12px;
        font-size: 12px;
        outline: none;
      }
      .yf-search:focus {
        border-color: var(--accent-cyan);
      }
      .yf-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yf-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yf-btn.is-primary {
        border: none;
        background: var(--accent-gradient);
        color: #fff;
      }
      .yf-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.42);
      }
      [data-theme="light"] .yf-btn.is-danger {
        color: #dc2626;
      }
      .yf-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .yf-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .yf-row {
        width: 100%;
        border: 1px solid transparent;
        border-radius: 12px;
        background: transparent;
        color: var(--text);
        padding: 9px 11px;
        display: flex;
        align-items: center;
        gap: 10px;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yf-row:hover {
        background: var(--hover);
      }
      .yf-row.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .yf-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: var(--input-bg);
        display: grid;
        place-items: center;
        font-size: 16px;
        flex-shrink: 0;
      }
      .yf-row.is-active .yf-icon {
        background: rgba(255, 255, 255, 0.18);
      }
      .yf-meta {
        min-width: 0;
        flex: 1;
      }
      .yf-meta strong {
        display: block;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yf-meta small {
        display: block;
        font-size: 10px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yf-row.is-active .yf-meta small {
        color: rgba(255, 255, 255, 0.85);
      }
      .yf-preview {
        border-left: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
      }
      .yf-prev-head {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }
      .yf-prev-title {
        margin: 0;
        font-size: 14px;
        font-weight: 700;
        word-break: break-word;
      }
      .yf-prev-sub {
        font-size: 11px;
        color: var(--text-muted);
        margin-top: 2px;
      }
      .yf-prev-box {
        flex: 1;
        min-height: 120px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        padding: 10px;
        overflow: auto;
      }
      .yf-prev-img {
        width: 100%;
        border-radius: 8px;
        display: block;
        object-fit: contain;
        background: rgba(15, 23, 42, 0.25);
      }
      [data-theme="light"] .yf-prev-img {
        background: rgba(15, 23, 42, 0.06);
      }
      .yf-prev-text {
        margin: 0;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
        user-select: text;
      }
      .yf-prev-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .yf-empty {
        text-align: center;
        padding: 36px 12px;
        font-size: 12px;
        color: var(--text-muted);
      }
      @container (max-width: 720px) {
        .yf-app {
          grid-template-columns: 1fr;
          grid-template-rows: auto minmax(140px, 1fr) minmax(175px, 44%);
        }
        .yf-sidebar {
          flex-direction: row;
          align-items: center;
          overflow-x: auto;
          border-right: none;
          border-bottom: 1px solid var(--border);
          padding: 8px 10px;
        }
        .yf-nav {
          flex-direction: row;
          flex-shrink: 0;
        }
        .yf-nav-btn {
          padding: 6px 10px;
        }
        .yf-quota {
          display: none;
        }
        .yf-preview {
          border-left: none;
          border-top: 1px solid var(--border);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function isSafeImageDataUrl(url) {
    return typeof url === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(url);
  }

  function isProtectedVaultKey(key) {
    const k = String(key || '').toLowerCase();
    return k === 'yuitoos_system_vault_v1' || k === 'system_vault_v1' || k.includes('system_vault');
  }

  function maskSensitiveData(value, depth = 0) {
    if (depth > 10 || value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map((v) => maskSensitiveData(v, depth + 1));
    const out = {};
    for (const key of Object.keys(value)) {
      const val = value[key];
      if (SENSITIVE_KEY_RE.test(key) && typeof val === 'string' && val.length > 0) {
        out[key] = '••••••••（保護済み）';
      } else {
        out[key] = maskSensitiveData(val, depth + 1);
      }
    }
    return out;
  }

  function safeFilename(name, ext) {
    const clean = String(name || 'file').replace(/[\\/:*?"<>|]/g, '_').trim() || 'file';
    return clean.toLowerCase().endsWith(ext.toLowerCase()) ? clean : `${clean}${ext}`;
  }

  function triggerDownload(href, filename, revokeAfter = false) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revokeAfter) {
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, filename, true);
  }

  function copyText(text) {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text).then(
        () => true,
        () => fallbackCopyText(text)
      );
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function truncateForPreview(text) {
    const s = String(text || '');
    if (s.length <= MAX_PREVIEW_CHARS) return s;
    return `${s.slice(0, MAX_PREVIEW_CHARS)}\n\n…（長いためプレビューを省略しました。全文はダウンロードで確認できます）`;
  }

  function getUploads() {
    const list = OS.storage.get(UPLOADS_KEY, []);
    return Array.isArray(list) ? list.filter((f) => f && typeof f === 'object' && f.id) : [];
  }

  function buildItems() {
    const items = [];

    // 1. メモ一覧
    const notes = OS.storage.get('notes_data', []);
    if (Array.isArray(notes)) {
      notes.forEach((n) => {
        if (!n || typeof n !== 'object' || !n.id) return;
        const text = String(n.content || '');
        items.push({
          uid: `note:${n.id}`,
          folder: 'notes',
          kind: 'note',
          icon: '📝',
          title: n.title || '無題のメモ',
          ext: '.md',
          size: text.length * 2,
          updatedAt: n.updatedAt || null,
          raw: n,
        });
      });
    }

    // 2. ペイント保存画像
    const paint = OS.storage.get('paint_data', null);
    if (paint?.dataUrl && isSafeImageDataUrl(paint.dataUrl)) {
      items.push({
        uid: 'paint:main',
        folder: 'images',
        kind: 'paint',
        icon: '🎨',
        title: 'ペイント作品',
        ext: '.png',
        size: paint.dataUrl.length * 2,
        updatedAt: paint.savedAt || null,
        raw: paint,
      });
    }

    // 3. ファイルマネージャー経由で追加したファイル
    getUploads().forEach((f) => {
      const isImg = Boolean(f.isImage) && isSafeImageDataUrl(f.data);
      const extMatch = String(f.name || '').match(/(\.[^.]+)$/);
      items.push({
        uid: `upload:${f.id}`,
        folder: isImg ? 'images' : 'data',
        kind: 'upload',
        icon: isImg ? '🖼️' : '📄',
        title: f.name || 'ファイル',
        ext: extMatch ? extMatch[1] : isImg ? '.png' : '.txt',
        size: typeof f.data === 'string' ? f.data.length * 2 : 0,
        updatedAt: f.updatedAt || null,
        raw: f,
      });
    });

    // 4. その他のシステムデータ（管理者専用保管庫は除外）
    const skip = new Set(['notes_data', 'paint_data', UPLOADS_KEY]);
    OS.storage
      .keys()
      .sort()
      .forEach((key) => {
        if (skip.has(key) || isProtectedVaultKey(key)) return;
        const fullKey = `yuitoos_${key}`;
        let rawStr = '';
        try {
          rawStr = localStorage.getItem(fullKey) || '';
        } catch {
          rawStr = '';
        }
        const parsed = OS.storage.get(key, null);
        items.push({
          uid: `storage:${key}`,
          folder: 'data',
          kind: 'storage',
          icon: key === 'calendar_events' ? '📅' : key === 'auth_account' ? '🔐' : '💾',
          title: STORAGE_LABELS[key] || key,
          ext: '.json',
          size: (fullKey.length + rawStr.length) * 2,
          updatedAt: null,
          key,
          raw: parsed,
        });
      });

    return items;
  }

  function getItemTextContent(item) {
    if (!item) return null;
    if (item.kind === 'note') return String(item.raw.content || '');
    if (item.kind === 'upload' && !item.raw.isImage) return String(item.raw.data || '');
    if (item.kind === 'storage') {
      const safe = maskSensitiveData(item.raw);
      return typeof safe === 'string' ? safe : JSON.stringify(safe, null, 2);
    }
    return null;
  }

  OS.registerApp({
    id: 'files',
    title: 'ファイル',
    description: 'メモ・画像・保存データの閲覧と書き出し',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
    width: 820,
    height: 520,
    minWidth: 500,
    minHeight: 360,
    order: 95,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils?.escapeHtml ||
        ((s) =>
          String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;'));

      const FOLDERS = [
        { id: 'all', label: 'すべて', icon: '🗂️' },
        { id: 'notes', label: 'メモ', icon: '📝' },
        { id: 'images', label: '画像', icon: '🖼️' },
        { id: 'data', label: 'データ', icon: '💾' },
      ];
      const VALID_FOLDERS = new Set(FOLDERS.map((f) => f.id));

      let activeFolder = VALID_FOLDERS.has(ctx.options?.folder) ? ctx.options.folder : 'all';
      let query = '';
      let selectedUid = null;
      let confirmDeleteUid = null;
      let confirmTimer = null;
      let currentFiltered = [];

      body.innerHTML = `
        <div class="yf-wrap">
          <div class="yf-app">
            <aside class="yf-sidebar">
              <div id="yf-nav" class="yf-nav"></div>
              <div class="yf-quota">
                <div style="display:flex;justify-content:space-between">
                  <span style="color:var(--text-muted)">使用容量</span>
                  <strong id="yf-usage">0 B</strong>
                </div>
                <div class="yf-quota-bar"><div class="yf-quota-fill" id="yf-usage-bar" style="width:2%"></div></div>
                <small style="color:var(--text-muted);font-size:10px">目安上限 約 5 MB</small>
              </div>
            </aside>

            <section class="yf-main" id="yf-main">
              <div class="yf-toolbar">
                <input type="search" class="yf-search" id="yf-search" placeholder="ファイルを検索..." autocomplete="off" />
                <button type="button" class="yf-btn is-primary" id="yf-new-note">＋ メモ</button>
                <button type="button" class="yf-btn" id="yf-upload-btn">↑ 追加</button>
                <button type="button" class="yf-btn" id="yf-refresh" title="一覧を更新" aria-label="一覧を更新">↻</button>
                <input type="file" id="yf-file-input" accept=".txt,.md,.json,.csv,.png,.jpg,.jpeg,.webp,.gif" hidden />
              </div>
              <div class="yf-list" id="yf-list"></div>
            </section>

            <aside class="yf-preview" id="yf-preview"></aside>
          </div>
        </div>
      `;

      const navEl = body.querySelector('#yf-nav');
      const mainEl = body.querySelector('#yf-main');
      const usageEl = body.querySelector('#yf-usage');
      const usageBarEl = body.querySelector('#yf-usage-bar');
      const listEl = body.querySelector('#yf-list');
      const previewEl = body.querySelector('#yf-preview');
      const searchEl = body.querySelector('#yf-search');
      const fileInput = body.querySelector('#yf-file-input');

      function resetConfirm() {
        clearTimeout(confirmTimer);
        confirmDeleteUid = null;
      }

      function syncDeleteButton(uid) {
        const delBtn = previewEl.querySelector('#yf-act-del');
        if (!delBtn) return;
        const armed = Boolean(uid) && confirmDeleteUid === uid;
        delBtn.classList.toggle('is-confirm', armed);
        delBtn.classList.toggle('is-danger', !armed);
        delBtn.textContent = armed ? '本当に削除？' : '削除';
      }

      function syncSelectionUi() {
        listEl.querySelectorAll('[data-uid]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.uid === selectedUid);
        });
        const sel = currentFiltered.find((it) => it.uid === selectedUid) || null;
        renderPreview(sel);
      }

      function render() {
        const prevListScroll = listEl.scrollTop;
        const allItems = buildItems();
        const usage = OS.storage.usage();
        usageEl.textContent = formatBytes(usage);
        usageBarEl.style.width = `${OS.utils.clamp((usage / APPROX_QUOTA_BYTES) * 100, 2, 100)}%`;

        navEl.innerHTML = FOLDERS.map((f) => {
          const count = f.id === 'all' ? allItems.length : allItems.filter((it) => it.folder === f.id).length;
          return `
            <button type="button" class="yf-nav-btn ${f.id === activeFolder ? 'is-active' : ''}" data-folder="${f.id}">
              <span class="yf-nav-left"><span>${f.icon}</span><span>${esc(f.label)}</span></span>
              <span class="yf-nav-count">${count}</span>
            </button>`;
        }).join('');

        navEl.querySelectorAll('[data-folder]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFolder = btn.dataset.folder;
            resetConfirm();
            listEl.scrollTop = 0;
            render();
          });
        });

        const q = query.trim().toLowerCase();
        currentFiltered = allItems.filter((it) => {
          const folderOk = activeFolder === 'all' || it.folder === activeFolder;
          const qOk =
            !q ||
            it.title.toLowerCase().includes(q) ||
            (it.key || '').toLowerCase().includes(q) ||
            it.ext.toLowerCase().includes(q);
          return folderOk && qOk;
        });

        if (!currentFiltered.some((it) => it.uid === selectedUid)) {
          selectedUid = currentFiltered[0]?.uid || null;
        }

        if (currentFiltered.length === 0) {
          listEl.innerHTML = '<div class="yf-empty">該当するファイルはありません</div>';
        } else {
          listEl.innerHTML = currentFiltered
            .map(
              (it) => `
              <button type="button" class="yf-row ${it.uid === selectedUid ? 'is-active' : ''}" data-uid="${esc(it.uid)}">
                <span class="yf-icon">${it.icon}</span>
                <span class="yf-meta">
                  <strong>${esc(it.title)}</strong>
                  <small>${esc(it.ext)} ・ ${formatBytes(it.size)}${it.updatedAt ? ` ・ ${formatDate(it.updatedAt)}` : ''}</small>
                </span>
              </button>`
            )
            .join('');

          listEl.querySelectorAll('[data-uid]').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (selectedUid === btn.dataset.uid) return;
              selectedUid = btn.dataset.uid;
              resetConfirm();
              syncSelectionUi();
            });
          });
        }

        listEl.scrollTop = prevListScroll;
        const sel = currentFiltered.find((it) => it.uid === selectedUid) || null;
        renderPreview(sel);
      }

      function renderPreview(item) {
        if (!item) {
          previewEl.innerHTML = '<div class="yf-empty">ファイルを選ぶとここにプレビューが表示されます</div>';
          return;
        }

        let bodyHtml = '';
        const textContent = getItemTextContent(item);

        if (item.kind === 'paint' && isSafeImageDataUrl(item.raw.dataUrl)) {
          bodyHtml = `<img class="yf-prev-img" src="${esc(item.raw.dataUrl)}" alt="ペイント作品" />`;
        } else if (item.kind === 'upload' && item.raw.isImage && isSafeImageDataUrl(item.raw.data)) {
          bodyHtml = `<img class="yf-prev-img" src="${esc(item.raw.data)}" alt="${esc(item.title)}" />`;
        } else if (item.kind === 'note') {
          bodyHtml = `<pre class="yf-prev-text">${esc(truncateForPreview(textContent) || '（本文なし）')}</pre>`;
        } else {
          bodyHtml = `<pre class="yf-prev-text">${esc(truncateForPreview(textContent || ''))}</pre>`;
        }

        const isArmed = confirmDeleteUid === item.uid;
        previewEl.innerHTML = `
          <div class="yf-prev-head">
            <span class="yf-icon">${item.icon}</span>
            <div style="min-width:0;flex:1">
              <h3 class="yf-prev-title">${esc(item.title)}</h3>
              <div class="yf-prev-sub">${esc(item.ext)} ・ ${formatBytes(item.size)}${item.updatedAt ? `<br>${formatDate(item.updatedAt)}` : ''}</div>
            </div>
          </div>
          <div class="yf-prev-box">${bodyHtml}</div>
          <div class="yf-prev-actions">
            ${item.kind === 'note' ? '<button type="button" class="yf-btn is-primary" id="yf-act-open">メモで開く</button>' : ''}
            ${item.kind === 'paint' ? '<button type="button" class="yf-btn is-primary" id="yf-act-paint">ペイントを開く</button>' : ''}
            ${textContent !== null ? '<button type="button" class="yf-btn" id="yf-act-copy">コピー</button>' : ''}
            <button type="button" class="yf-btn" id="yf-act-dl">ダウンロード</button>
            <button type="button" class="yf-btn ${isArmed ? 'is-confirm' : 'is-danger'}" id="yf-act-del">
              ${isArmed ? '本当に削除？' : '削除'}
            </button>
          </div>
        `;

        previewEl.querySelector('#yf-act-open')?.addEventListener('click', () => {
          OS.storage.set('notes_active', item.raw.id);
          OS.openApp('notes');
        });

        previewEl.querySelector('#yf-act-paint')?.addEventListener('click', () => {
          if (OS.getApps().some((a) => a.id === 'paint')) {
            OS.openApp('paint');
          } else {
            OS.notify('ペイントが未導入です', 'App Store から「ペイント」を追加してください', { silent: true });
          }
        });

        previewEl.querySelector('#yf-act-copy')?.addEventListener('click', () => {
          if (textContent === null) return;
          copyText(textContent).then((ok) => {
            OS.notify(ok ? 'コピーしました' : 'コピーに失敗しました', item.title, { silent: true });
          });
        });

        previewEl.querySelector('#yf-act-dl')?.addEventListener('click', () => {
          if (item.kind === 'paint') {
            triggerDownload(item.raw.dataUrl, safeFilename('yuito-paint', '.png'));
          } else if (item.kind === 'note') {
            downloadBlob(String(item.raw.content || ''), safeFilename(item.title, '.md'), 'text/markdown;charset=utf-8');
          } else if (item.kind === 'upload') {
            if (item.raw.isImage) {
              triggerDownload(item.raw.data, safeFilename(item.title, item.ext));
            } else {
              downloadBlob(String(item.raw.data || ''), safeFilename(item.title, item.ext), 'text/plain;charset=utf-8');
            }
          } else {
            const txt = getItemTextContent(item) || '';
            downloadBlob(txt, safeFilename(item.key, '.json'), 'application/json;charset=utf-8');
          }
          OS.notify('書き出しました', item.title, { silent: true });
        });

        previewEl.querySelector('#yf-act-del')?.addEventListener('click', () => {
          if (confirmDeleteUid !== item.uid) {
            confirmDeleteUid = item.uid;
            syncDeleteButton(item.uid);
            clearTimeout(confirmTimer);
            confirmTimer = setTimeout(() => {
              confirmDeleteUid = null;
              syncDeleteButton(item.uid);
            }, 3500);
            return;
          }
          resetConfirm();
          if (item.kind === 'note') {
            const cur = OS.storage.get('notes_data', []);
            const next = Array.isArray(cur) ? cur.filter((n) => n && n.id !== item.raw.id) : [];
            OS.storage.set('notes_data', next);
            if (OS.storage.get('notes_active', null) === item.raw.id) {
              if (next[0]) OS.storage.set('notes_active', next[0].id);
              else OS.storage.remove('notes_active');
            }
          } else if (item.kind === 'paint') {
            OS.storage.remove('paint_data');
          } else if (item.kind === 'upload') {
            const next = getUploads().filter((f) => f.id !== item.raw.id);
            if (next.length > 0) OS.storage.set(UPLOADS_KEY, next);
            else OS.storage.remove(UPLOADS_KEY);
          } else if (item.kind === 'storage' && item.key) {
            OS.storage.remove(item.key);
            if (item.key === 'calendar_events') {
              window.dispatchEvent(new CustomEvent('yuitoos:calendar-change'));
            }
          }
          OS.notify('削除しました', item.title, { silent: true });
          selectedUid = null;
          render();
        });
      }

      function handleImportFile(file) {
        if (!file) return;
        if (file.size > MAX_UPLOAD_BYTES) {
          OS.notify('サイズ上限超過', `450 KB 以下のファイルを選んでください（現在 ${formatBytes(file.size)}）`, { silent: true });
          return;
        }
        const isImg = /^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type) || IMAGE_EXT_RE.test(file.name);
        const isText =
          !isImg &&
          (/^text\//i.test(file.type) || file.type === 'application/json' || TEXT_EXT_RE.test(file.name));

        if (!isImg && !isText) {
          OS.notify('非対応のファイル形式です', 'テキスト（.txt/.md/.json/.csv）または画像（PNG/JPG/WebP/GIF）を選んでください', { silent: true });
          return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
          OS.notify('読み込みに失敗しました', file.name, { silent: true });
        };
        reader.onload = () => {
          const result = String(reader.result || '');
          if (isImg && !isSafeImageDataUrl(result)) {
            OS.notify('非対応の画像形式です', file.name, { silent: true });
            return;
          }
          const uploads = getUploads();
          const entry = {
            id: `up_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            isImage: isImg,
            data: result,
            updatedAt: Date.now(),
          };
          uploads.unshift(entry);
          const ok = OS.storage.set(UPLOADS_KEY, uploads);
          if (!ok) {
            OS.notify('保存に失敗しました', 'ストレージ容量が足りません', { silent: true });
            return;
          }
          selectedUid = `upload:${entry.id}`;
          activeFolder = isImg ? 'images' : 'data';
          OS.notify('追加しました', file.name, { silent: true });
          render();
        };
        if (isImg) reader.readAsDataURL(file);
        else reader.readAsText(file, 'utf-8');
      }

      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        listEl.scrollTop = 0;
        render();
      });

      body.querySelector('#yf-refresh').addEventListener('click', () => {
        resetConfirm();
        render();
      });

      body.querySelector('#yf-new-note').addEventListener('click', () => {
        const notes = OS.storage.get('notes_data', []);
        const list = Array.isArray(notes) ? notes : [];
        const newNote = {
          id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title: '新しいメモ',
          content: '',
          pinned: false,
          updatedAt: Date.now(),
        };
        list.unshift(newNote);
        OS.storage.set('notes_data', list);
        OS.storage.set('notes_active', newNote.id);
        activeFolder = 'notes';
        selectedUid = `note:${newNote.id}`;
        render();
        OS.openApp('notes');
      });

      body.querySelector('#yf-upload-btn').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        fileInput.value = '';
        handleImportFile(file);
      });

      // ドラッグ＆ドロップでファイル追加
      let dragDepth = 0;
      mainEl.addEventListener('dragenter', (e) => {
        if (!e.dataTransfer?.types?.includes('Files')) return;
        e.preventDefault();
        dragDepth += 1;
        mainEl.classList.add('is-dragover');
      });
      mainEl.addEventListener('dragover', (e) => {
        if (!e.dataTransfer?.types?.includes('Files')) return;
        e.preventDefault();
      });
      mainEl.addEventListener('dragleave', () => {
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) mainEl.classList.remove('is-dragover');
      });
      mainEl.addEventListener('drop', (e) => {
        e.preventDefault();
        dragDepth = 0;
        mainEl.classList.remove('is-dragover');
        const file = e.dataTransfer?.files?.[0];
        handleImportFile(file);
      });

      const onCalendarChange = () => render();
      window.addEventListener('yuitoos:calendar-change', onCalendarChange);

      ctx.onClose(() => {
        clearTimeout(confirmTimer);
        window.removeEventListener('yuitoos:calendar-change', onCalendarChange);
      });

      render();
    },
  });
})();