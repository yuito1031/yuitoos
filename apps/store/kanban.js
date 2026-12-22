/* ===== YuitoOS Store App: Kanban Board ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-kanban-style';
  const STORAGE_KEY = 'kanban_board_data';

  const COLUMNS = [
    { id: 'todo', label: '未着手', color: '#38bdf8' },
    { id: 'doing', label: '進行中', color: '#f59e0b' },
    { id: 'done', label: '完了', color: '#10b981' },
  ];

  const COL_IDS = COLUMNS.map((c) => c.id);

  const PRIORITIES = {
    high: { label: '高' },
    medium: { label: '中' },
    low: { label: '低' },
  };

  const DEFAULT_TAGS = ['企画', 'デザイン', '開発', '修正', '連絡', '勉強'];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
      .ykan-app, .ykan-app * {
        box-sizing: border-box;
      }
      .ykan-app {
        position: relative;
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 13px;
        overflow: hidden;
      }
      .ykan-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ykan-tool-group {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1;
        min-width: 0;
      }
      .ykan-input,
      .ykan-select,
      .ykan-textarea {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        font-family: inherit;
        outline: none;
        min-width: 0;
      }
      .ykan-input:focus,
      .ykan-select:focus,
      .ykan-textarea:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ykan-search {
        flex: 1;
        min-width: 140px;
        max-width: 240px;
      }
      .ykan-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ykan-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ykan-btn,
      .ykan-icon-btn,
      .ykan-add-trigger {
        font-family: inherit;
      }
      .ykan-btn:focus-visible,
      .ykan-icon-btn:focus-visible,
      .ykan-add-trigger:focus-visible,
      .ykan-input:focus-visible,
      .ykan-select:focus-visible,
      .ykan-textarea:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .ykan-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 12px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ykan-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ykan-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ykan-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #7c3aed, #0ea5e9));
        color: #fff;
        padding: 6px 13px;
      }
      .ykan-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ykan-btn.is-danger {
        border-color: rgba(239, 68, 68, 0.65);
        background: rgba(239, 68, 68, 0.18);
        color: #fca5a5;
      }
      [data-theme="light"] .ykan-btn.is-danger {
        color: #b91c1c;
        background: rgba(239, 68, 68, 0.12);
      }
      .ykan-summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px 10px;
        flex-wrap: wrap;
        padding: 7px 11px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }
      .ykan-bar {
        flex: 1;
        min-width: 80px;
        max-width: 240px;
        height: 6px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
      }
      .ykan-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #06b6d4, #10b981);
        transition: width 0.2s ease;
      }
      .ykan-board {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(3, minmax(200px, 1fr));
        gap: 10px;
        overflow-x: auto;
        overflow-y: hidden;
        padding-bottom: 2px;
      }
      .ykan-col {
        min-width: 200px;
        min-height: 0;
        display: flex;
        flex-direction: column;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        overflow: hidden;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .ykan-col.is-dragover {
        border-color: var(--accent-cyan, #0ea5e9);
        background: rgba(6, 182, 212, 0.1);
      }
      .ykan-col-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ykan-col-title {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        font-weight: 800;
      }
      .ykan-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .ykan-count {
        min-width: 22px;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .ykan-cards {
        flex: 1;
        min-height: 60px;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ykan-col-empty {
        padding: 18px 8px;
        border: 1px dashed var(--border);
        border-radius: 10px;
        text-align: center;
        font-size: 11px;
        color: var(--text-muted);
        line-height: 1.5;
      }
      .ykan-card {
        position: relative;
        padding: 9px 10px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
        cursor: grab;
        transition: border-color 0.12s ease, opacity 0.12s ease, transform 0.1s ease;
      }
      .ykan-card:hover {
        border-color: var(--border-strong);
      }
      .ykan-card:active {
        cursor: grabbing;
      }
      .ykan-card.is-dragging {
        opacity: 0.42;
      }
      .ykan-card.is-drop-before::before,
      .ykan-card.is-drop-after::after {
        content: '';
        position: absolute;
        left: 6px;
        right: 6px;
        height: 3px;
        border-radius: 999px;
        background: var(--accent-cyan, #0ea5e9);
        pointer-events: none;
      }
      .ykan-card.is-drop-before::before {
        top: -5px;
      }
      .ykan-card.is-drop-after::after {
        bottom: -5px;
      }
      .ykan-card-badges {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        font-size: 10px;
        font-weight: 700;
      }
      .ykan-badge {
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        color: var(--text-muted);
        white-space: nowrap;
      }
      .ykan-badge.is-high {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      .ykan-badge.is-medium {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.45);
        color: #fcd34d;
      }
      .ykan-badge.is-low {
        background: rgba(14, 165, 233, 0.16);
        border-color: rgba(14, 165, 233, 0.4);
        color: #7dd3fc;
      }
      [data-theme="light"] .ykan-badge.is-high {
        color: #b91c1c;
      }
      [data-theme="light"] .ykan-badge.is-medium {
        color: #b45309;
      }
      [data-theme="light"] .ykan-badge.is-low {
        color: #0369a1;
      }
      .ykan-card-title {
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.4;
        word-break: break-word;
      }
      .ykan-card-note {
        font-size: 11px;
        color: var(--text-muted);
        line-height: 1.4;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .ykan-card-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        padding-top: 2px;
      }
      .ykan-mini-group {
        display: flex;
        align-items: center;
        gap: 3px;
      }
      .ykan-icon-btn {
        min-width: 24px;
        height: 22px;
        padding: 0 4px;
        border: 1px solid transparent;
        border-radius: 7px;
        background: transparent;
        color: var(--text-muted);
        font-size: 12px;
        font-weight: 700;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background 0.1s ease, color 0.1s ease, border-color 0.1s ease;
      }
      .ykan-icon-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border);
        color: var(--text);
      }
      .ykan-icon-btn:disabled {
        opacity: 0.25;
        cursor: default;
      }
      .ykan-icon-btn.is-del:hover {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      .ykan-icon-btn.is-confirm {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.55);
        color: #fca5a5;
        font-size: 10px;
        padding: 0 6px;
      }
      [data-theme="light"] .ykan-icon-btn.is-del:hover,
      [data-theme="light"] .ykan-icon-btn.is-confirm {
        color: #b91c1c;
      }
      .ykan-col-foot {
        padding: 8px;
        border-top: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ykan-add-trigger {
        width: 100%;
        border: 1px dashed var(--border);
        border-radius: 9px;
        background: transparent;
        color: var(--text-muted);
        padding: 6px 8px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ykan-add-trigger:hover {
        background: var(--hover);
        border-color: var(--border-strong);
        color: var(--text);
      }
      .ykan-quick-form {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ykan-quick-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 5px;
      }
      .ykan-modal-backdrop {
        position: absolute;
        inset: 0;
        z-index: 30;
        background: rgba(9, 13, 22, 0.62);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .ykan-modal-backdrop[hidden] {
        display: none;
      }
      .ykan-modal {
        width: 100%;
        max-width: 390px;
        max-height: 100%;
        overflow-y: auto;
        padding: 15px 16px;
        border-radius: 16px;
        background: rgba(15, 23, 42, 0.96);
        border: 1px solid var(--border-strong);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
      }
      [data-theme="light"] .ykan-modal {
        background: rgba(255, 255, 255, 0.97);
      }
      .ykan-modal h3 {
        margin: 0;
        font-size: 14px;
        font-weight: 800;
      }
      .ykan-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ykan-field label {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ykan-textarea {
        min-height: 76px;
        resize: vertical;
        line-height: 1.45;
      }
      .ykan-field-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .ykan-modal-foot {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        padding-top: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId() {
    return `k_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function loadCards() {
    let raw = [];
    try {
      raw = OS.storage?.get(STORAGE_KEY, []);
    } catch {
      raw = [];
    }
    if (!Array.isArray(raw)) return [];
    const seenIds = new Set();
    return raw
      .filter((c) => c && typeof c === 'object' && typeof c.title === 'string' && c.title.trim())
      .map((c) => {
        let id = typeof c.id === 'string' && c.id.trim() ? c.id.trim() : makeId();
        if (seenIds.has(id)) id = makeId();
        seenIds.add(id);
        return {
          id,
          title: c.title.trim().slice(0, 80),
          note: typeof c.note === 'string' ? c.note.trim().slice(0, 240) : '',
          column: COL_IDS.includes(c.column) ? c.column : 'todo',
          priority: PRIORITIES[c.priority] ? c.priority : 'medium',
          tag: typeof c.tag === 'string' ? c.tag.trim().slice(0, 20) : '',
          createdAt: Number.isFinite(Number(c.createdAt)) ? Number(c.createdAt) : Date.now(),
          updatedAt: Number.isFinite(Number(c.updatedAt)) ? Number(c.updatedAt) : Date.now(),
        };
      });
  }

  function saveCards(list) {
    try {
      OS.storage?.set(STORAGE_KEY, list);
    } catch {
      // ignore storage errors
    }
  }

  function createSampleCards() {
    const now = Date.now();
    return [
      {
        id: makeId(),
        title: '新しいアプリのアイデアを整理する',
        note: '次に作りたい機能や画面構成をメモしておく',
        column: 'todo',
        priority: 'medium',
        tag: '企画',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: makeId(),
        title: 'カードをドラッグして移動してみる',
        note: '列の移動や上下の並び替えができます。← → ボタンでもOK',
        column: 'doing',
        priority: 'high',
        tag: 'デザイン',
        createdAt: now + 1,
        updatedAt: now + 1,
      },
      {
        id: makeId(),
        title: 'カンバンボードを追加',
        note: 'App Store からインストール完了！',
        column: 'done',
        priority: 'low',
        tag: '開発',
        createdAt: now + 2,
        updatedAt: now + 2,
      },
    ];
  }

  OS.registerApp({
    id: 'kanban',
    title: 'カンバンボード',
    description: '未着手・進行中・完了の3列でタスクを管理。ドラッグ＆ドロップと優先度絞り込みに対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="5" height="18" rx="1.5"/><rect x="9.5" y="3" width="5" height="12" rx="1.5"/><rect x="16" y="3" width="5" height="15" rx="1.5"/></svg>',
    accent: 'linear-gradient(135deg, #7c3aed, #0ea5e9)',
    width: 780,
    height: 550,
    minWidth: 460,
    minHeight: 380,
    order: 210,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;
      const safeWinId = ctx && ctx.winId ? String(ctx.winId) : makeId();
      const tagListId = `ykan-tags-${safeWinId}`;

      let cards = loadCards();
      let query = '';
      let prioFilter = 'all';
      let quickAddCol = null;
      let draggedId = null;
      let modalState = null; // { mode: 'create' | 'edit', cardId?: string, column: string }
      let lastFocusBeforeModal = null;
      let modalFocusTimer = null;
      let confirmDeleteId = null;
      let deleteTimer = null;
      let confirmClearDone = false;
      let clearTimer = null;
      let isClosed = false;

      body.innerHTML = `
        <div class="ykan-app">
          <div class="ykan-toolbar">
            <div class="ykan-tool-group">
              <input type="search" class="ykan-input ykan-search" id="ykan-search" aria-label="カード・タグを検索" placeholder="カード・タグを検索..." />
              <select class="ykan-select" id="ykan-prio-filter" aria-label="優先度で絞り込み">
                <option value="all">優先度: すべて</option>
                <option value="high">高のみ</option>
                <option value="medium">中のみ</option>
                <option value="low">低のみ</option>
              </select>
            </div>
            <div class="ykan-tool-group" style="flex:0 0 auto">
              <button type="button" class="ykan-btn" id="ykan-sample" hidden>サンプル読込</button>
              <button type="button" class="ykan-btn" id="ykan-clear-done" disabled>完了を整理</button>
              <button type="button" class="ykan-btn is-primary" id="ykan-new-btn">＋ 新規カード</button>
            </div>
          </div>

          <div class="ykan-summary">
            <span id="ykan-stats">合計 0 件（完了 0%）</span>
            <div class="ykan-bar"><div class="ykan-bar-fill" id="ykan-bar-fill"></div></div>
            <span id="ykan-hint">ドラッグまたは ← → で移動</span>
          </div>

          <div class="ykan-board" id="ykan-board"></div>

          <div class="ykan-modal-backdrop" id="ykan-modal-backdrop" hidden>
            <form class="ykan-modal" id="ykan-modal-form" role="dialog" aria-modal="true" aria-labelledby="ykan-modal-title" autocomplete="off">
              <h3 id="ykan-modal-title">新規カード</h3>
              <div class="ykan-field">
                <label for="ykan-f-title">タイトル</label>
                <input type="text" id="ykan-f-title" class="ykan-input" maxlength="80" placeholder="タスク名を入力..." required />
              </div>
              <div class="ykan-field">
                <label for="ykan-f-note">メモ（任意）</label>
                <textarea id="ykan-f-note" class="ykan-textarea" maxlength="240" placeholder="詳細や補足メモ..."></textarea>
              </div>
              <div class="ykan-field-row">
                <div class="ykan-field">
                  <label for="ykan-f-col">列</label>
                  <select id="ykan-f-col" class="ykan-select">
                    ${COLUMNS.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
                  </select>
                </div>
                <div class="ykan-field">
                  <label for="ykan-f-prio">優先度</label>
                  <select id="ykan-f-prio" class="ykan-select">
                    <option value="high">高</option>
                    <option value="medium" selected>中</option>
                    <option value="low">低</option>
                  </select>
                </div>
              </div>
              <div class="ykan-field">
                <label for="ykan-f-tag">タグ（任意）</label>
                <input type="text" id="ykan-f-tag" class="ykan-input" list="${esc(tagListId)}" maxlength="20" placeholder="例: 企画、デザイン" />
              </div>
              <div class="ykan-modal-foot">
                <button type="button" class="ykan-btn" id="ykan-modal-cancel">キャンセル</button>
                <button type="submit" class="ykan-btn is-primary" id="ykan-modal-save">保存</button>
              </div>
            </form>
          </div>

          <datalist id="${esc(tagListId)}"></datalist>
        </div>
      `;

      const boardEl = body.querySelector('#ykan-board');
      const searchEl = body.querySelector('#ykan-search');
      const prioFilterEl = body.querySelector('#ykan-prio-filter');
      const sampleBtn = body.querySelector('#ykan-sample');
      const clearDoneBtn = body.querySelector('#ykan-clear-done');
      const newBtn = body.querySelector('#ykan-new-btn');
      const statsEl = body.querySelector('#ykan-stats');
      const barFillEl = body.querySelector('#ykan-bar-fill');
      const backdropEl = body.querySelector('#ykan-modal-backdrop');
      const modalForm = body.querySelector('#ykan-modal-form');
      const modalTitleEl = body.querySelector('#ykan-modal-title');
      const fTitle = body.querySelector('#ykan-f-title');
      const fNote = body.querySelector('#ykan-f-note');
      const fCol = body.querySelector('#ykan-f-col');
      const fPrio = body.querySelector('#ykan-f-prio');
      const fTag = body.querySelector('#ykan-f-tag');
      const tagListEl = body.querySelector(`#${CSS.escape(tagListId)}`);

      function updateTagSuggestions() {
        if (!tagListEl) return;
        const set = new Set(DEFAULT_TAGS);
        cards.forEach((c) => {
          if (c.tag) set.add(c.tag);
        });
        tagListEl.innerHTML = Array.from(set)
          .map((t) => `<option value="${esc(t)}"></option>`)
          .join('');
      }

      function resetDeleteConfirm() {
        confirmDeleteId = null;
        if (deleteTimer !== null) {
          clearTimeout(deleteTimer);
          deleteTimer = null;
        }
      }

      function resetClearDoneConfirm() {
        confirmClearDone = false;
        if (clearTimer !== null) {
          clearTimeout(clearTimer);
          clearTimer = null;
        }
        clearDoneBtn.classList.remove('is-danger');
        clearDoneBtn.textContent = '完了を整理';
      }

      function clearDragStyles() {
        boardEl.querySelectorAll('.is-dragover, .is-drop-before, .is-drop-after, .is-dragging').forEach((el) => {
          el.classList.remove('is-dragover', 'is-drop-before', 'is-drop-after', 'is-dragging');
        });
      }

      function matchesFilter(card) {
        if (prioFilter !== 'all' && card.priority !== prioFilter) return false;
        const q = query.trim().toLowerCase();
        if (q) {
          const hay = `${card.title} ${card.note} ${card.tag}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }

      function moveCardRelative(cardId, targetCol, refId = null, placeAfter = false) {
        const fromIdx = cards.findIndex((c) => c.id === cardId);
        if (fromIdx === -1) return false;
        if (refId && refId === cardId) return false;

        const [card] = cards.splice(fromIdx, 1);
        const prevCol = card.column;
        card.column = targetCol;
        card.updatedAt = Date.now();

        if (refId) {
          const refIdx = cards.findIndex((c) => c.id === refId);
          if (refIdx !== -1) {
            cards.splice(placeAfter ? refIdx + 1 : refIdx, 0, card);
          } else {
            cards.push(card);
          }
        } else {
          cards.push(card);
        }

        saveCards(cards);
        if (prevCol !== targetCol && targetCol === 'done') {
          notifySafe('タスク完了！', card.title);
        }
        return true;
      }

      function openModal(mode, opts = {}) {
        const col = COL_IDS.includes(opts.column) ? opts.column : 'todo';
        if (mode === 'edit') {
          const target = cards.find((c) => c.id === opts.cardId);
          if (!target) return;
          modalState = { mode: 'edit', cardId: target.id, column: target.column };
          modalTitleEl.textContent = 'カードを編集';
          fTitle.value = target.title;
          fNote.value = target.note;
          fCol.value = target.column;
          fPrio.value = target.priority;
          fTag.value = target.tag;
        } else {
          modalState = { mode: 'create', column: col };
          modalTitleEl.textContent = '新規カードを作成';
          fTitle.value = '';
          fNote.value = '';
          fCol.value = col;
          fPrio.value = 'medium';
          fTag.value = '';
        }
        lastFocusBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        backdropEl.hidden = false;
        if (modalFocusTimer !== null) clearTimeout(modalFocusTimer);
        modalFocusTimer = setTimeout(() => {
          modalFocusTimer = null;
          if (!isClosed && !backdropEl.hidden) {
            fTitle.focus();
            if (mode === 'edit') fTitle.setSelectionRange(fTitle.value.length, fTitle.value.length);
          }
        }, 10);
      }

      function closeModal() {
        if (modalFocusTimer !== null) {
          clearTimeout(modalFocusTimer);
          modalFocusTimer = null;
        }
        modalState = null;
        backdropEl.hidden = true;
        if (lastFocusBeforeModal && body.contains(lastFocusBeforeModal)) {
          lastFocusBeforeModal.focus();
        }
        lastFocusBeforeModal = null;
      }

      function render(opts = {}) {
        if (isClosed) return;
        const prevBoardScrollLeft = boardEl.scrollLeft;
        const prevColScrollTop = {};
        boardEl.querySelectorAll('.ykan-cards[data-col]').forEach((el) => {
          prevColScrollTop[el.dataset.col] = el.scrollTop;
        });

        const total = cards.length;
        const doneTotal = cards.filter((c) => c.column === 'done').length;
        const pct = total > 0 ? Math.round((doneTotal / total) * 100) : 0;
        const isFiltering = Boolean(query.trim() || prioFilter !== 'all');

        statsEl.textContent = `合計 ${total} 件（完了 ${doneTotal} 件 / ${pct}%）`;
        barFillEl.style.width = `${pct}%`;
        sampleBtn.hidden = total > 0;
        clearDoneBtn.disabled = doneTotal === 0;
        if (doneTotal === 0 && confirmClearDone) resetClearDoneConfirm();
        updateTagSuggestions();

        boardEl.innerHTML = COLUMNS.map((col, colIdx) => {
          const allInCol = cards.filter((c) => c.column === col.id);
          const visible = allInCol.filter(matchesFilter);
          const countLabel = isFiltering ? `${visible.length}/${allInCol.length}` : String(allInCol.length);

          const cardsHtml =
            visible.length === 0
              ? `<div class="ykan-col-empty">${
                  isFiltering
                    ? '一致するカードなし'
                    : 'カードをここにドロップ<br>または下のボタンから追加'
                }</div>`
              : visible
                  .map((card) => {
                    const isConfirm = confirmDeleteId === card.id;
                    const prioLabel = PRIORITIES[card.priority].label;
                    return `
                      <article class="ykan-card" draggable="true" data-id="${esc(card.id)}">
                        <div class="ykan-card-badges">
                          <span class="ykan-badge is-${card.priority}">${prioLabel}</span>
                          ${card.tag ? `<span class="ykan-badge">#${esc(card.tag)}</span>` : ''}
                        </div>
                        <div class="ykan-card-title">${esc(card.title)}</div>
                        ${card.note ? `<div class="ykan-card-note">${esc(card.note)}</div>` : ''}
                        <div class="ykan-card-foot">
                          <div class="ykan-mini-group">
                            <button type="button" class="ykan-icon-btn" data-act="move-left" title="左の列へ移動" aria-label="左の列へ移動" ${colIdx === 0 ? 'disabled' : ''}>←</button>
                            <button type="button" class="ykan-icon-btn" data-act="move-right" title="右の列へ移動" aria-label="右の列へ移動" ${colIdx === COLUMNS.length - 1 ? 'disabled' : ''}>→</button>
                          </div>
                          <div class="ykan-mini-group">
                            <button type="button" class="ykan-icon-btn" data-act="edit" title="編集" aria-label="編集">✎</button>
                            <button type="button" class="ykan-icon-btn is-del ${isConfirm ? 'is-confirm' : ''}" data-act="delete" title="${isConfirm ? 'もう一度押して削除' : '削除'}" aria-label="${isConfirm ? '削除を確定' : '削除'}">${isConfirm ? '削除?' : '×'}</button>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join('');

          const footHtml =
            quickAddCol === col.id
              ? `<form class="ykan-quick-form" data-quick-col="${col.id}" autocomplete="off">
                  <input type="text" class="ykan-input" data-quick-input maxlength="80" aria-label="${col.label}にカードを追加" placeholder="タイトルを入力して Enter" required />
                  <div class="ykan-quick-actions">
                    <button type="button" class="ykan-btn" data-act="quick-cancel">閉じる</button>
                    <button type="submit" class="ykan-btn is-primary">追加</button>
                  </div>
                </form>`
              : `<button type="button" class="ykan-add-trigger" data-act="quick-open" data-col="${col.id}">＋ カードを追加</button>`;

          return `
            <section class="ykan-col" data-col="${col.id}">
              <header class="ykan-col-head">
                <div class="ykan-col-title">
                  <span class="ykan-dot" style="background:${col.color}"></span>
                  <span>${col.label}</span>
                </div>
                <span class="ykan-count">${countLabel}</span>
              </header>
              <div class="ykan-cards" data-col="${col.id}">${cardsHtml}</div>
              <div class="ykan-col-foot">${footHtml}</div>
            </section>
          `;
        }).join('');

        boardEl.scrollLeft = prevBoardScrollLeft;
        boardEl.querySelectorAll('.ykan-cards[data-col]').forEach((el) => {
          const colId = el.dataset.col;
          if (opts.scrollBottomCol === colId) {
            el.scrollTop = el.scrollHeight;
          } else if (Object.prototype.hasOwnProperty.call(prevColScrollTop, colId)) {
            el.scrollTop = prevColScrollTop[colId];
          }
        });

        if (quickAddCol) {
          const qi = boardEl.querySelector('[data-quick-input]');
          if (qi) qi.focus();
        }
      }

      // ===== ドラッグ＆ドロップ =====
      boardEl.addEventListener('dragstart', (e) => {
        if (e.target.closest('button, input, textarea, select')) {
          e.preventDefault();
          return;
        }
        const cardEl = e.target.closest('.ykan-card');
        if (!cardEl) return;
        draggedId = cardEl.dataset.id;
        try {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', draggedId);
        } catch {}
        requestAnimationFrame(() => {
          if (draggedId === cardEl.dataset.id) cardEl.classList.add('is-dragging');
        });
      });

      boardEl.addEventListener('dragover', (e) => {
        if (!draggedId) return;
        const colEl = e.target.closest('.ykan-col');
        if (!colEl) return;
        e.preventDefault();
        try {
          e.dataTransfer.dropEffect = 'move';
        } catch {}

        boardEl.querySelectorAll('.ykan-col.is-dragover').forEach((c) => {
          if (c !== colEl) c.classList.remove('is-dragover');
        });
        colEl.classList.add('is-dragover');

        boardEl.querySelectorAll('.is-drop-before, .is-drop-after').forEach((el) => {
          el.classList.remove('is-drop-before', 'is-drop-after');
        });
        const overCard = e.target.closest('.ykan-card');
        if (overCard && overCard.dataset.id !== draggedId) {
          const rect = overCard.getBoundingClientRect();
          const placeAfter = e.clientY > rect.top + rect.height / 2;
          overCard.classList.add(placeAfter ? 'is-drop-after' : 'is-drop-before');
        }
      });

      boardEl.addEventListener('dragleave', (e) => {
        const colEl = e.target.closest('.ykan-col');
        if (colEl && !colEl.contains(e.relatedTarget)) {
          colEl.classList.remove('is-dragover');
          colEl.querySelectorAll('.is-drop-before, .is-drop-after').forEach((el) => {
            el.classList.remove('is-drop-before', 'is-drop-after');
          });
        }
      });

      boardEl.addEventListener('drop', (e) => {
        if (!draggedId) return;
        const colEl = e.target.closest('.ykan-col');
        if (!colEl) {
          clearDragStyles();
          draggedId = null;
          return;
        }
        e.preventDefault();
        const targetCol = colEl.dataset.col;
        const overCard = e.target.closest('.ykan-card');
        const movingId = draggedId;
        draggedId = null;
        clearDragStyles();

        // 自分自身の上へのドロップは何もしない
        if (overCard && overCard.dataset.id === movingId) return;

        let refId = null;
        let placeAfter = false;
        if (overCard) {
          refId = overCard.dataset.id;
          const rect = overCard.getBoundingClientRect();
          placeAfter = e.clientY > rect.top + rect.height / 2;
        }
        if (COL_IDS.includes(targetCol)) {
          moveCardRelative(movingId, targetCol, refId, placeAfter);
          resetDeleteConfirm();
          resetClearDoneConfirm();
          render();
        }
      });

      boardEl.addEventListener('dragend', () => {
        draggedId = null;
        clearDragStyles();
      });

      // ===== ボード内クリック・フォーム操作 =====
      boardEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;

        if (act === 'quick-open') {
          quickAddCol = btn.dataset.col;
          resetDeleteConfirm();
          render();
          return;
        }
        if (act === 'quick-cancel') {
          quickAddCol = null;
          render();
          return;
        }

        const cardEl = btn.closest('.ykan-card');
        if (!cardEl) return;
        const id = cardEl.dataset.id;
        const card = cards.find((c) => c.id === id);
        if (!card) return;

        if (act === 'move-left' || act === 'move-right') {
          const curIdx = COL_IDS.indexOf(card.column);
          const nextIdx = act === 'move-left' ? curIdx - 1 : curIdx + 1;
          if (nextIdx >= 0 && nextIdx < COL_IDS.length) {
            moveCardRelative(id, COL_IDS[nextIdx], null, false);
            resetDeleteConfirm();
            resetClearDoneConfirm();
            render();
          }
        } else if (act === 'edit') {
          resetDeleteConfirm();
          openModal('edit', { cardId: id });
        } else if (act === 'delete') {
          if (confirmDeleteId !== id) {
            resetDeleteConfirm();
            confirmDeleteId = id;
            render();
            deleteTimer = setTimeout(() => {
              resetDeleteConfirm();
              if (!isClosed) render();
            }, 3000);
            return;
          }
          cards = cards.filter((c) => c.id !== id);
          resetDeleteConfirm();
          resetClearDoneConfirm();
          saveCards(cards);
          render();
        }
      });

      boardEl.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, input, textarea, select')) return;
        const cardEl = e.target.closest('.ykan-card');
        if (!cardEl) return;
        resetDeleteConfirm();
        openModal('edit', { cardId: cardEl.dataset.id });
      });

      boardEl.addEventListener('submit', (e) => {
        const form = e.target.closest('.ykan-quick-form');
        if (!form) return;
        e.preventDefault();
        const col = form.dataset.quickCol;
        const input = form.querySelector('[data-quick-input]');
        const title = input ? input.value.trim().slice(0, 80) : '';
        if (!title || !COL_IDS.includes(col)) return;
        const now = Date.now();
        cards.push({
          id: makeId(),
          title,
          note: '',
          column: col,
          priority: 'medium',
          tag: '',
          createdAt: now,
          updatedAt: now,
        });
        saveCards(cards);
        resetClearDoneConfirm();
        render({ scrollBottomCol: col });
      });

      boardEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape' && e.target.matches('[data-quick-input]')) {
          e.preventDefault();
          e.stopPropagation();
          quickAddCol = null;
          render();
        }
      });

      // ===== ツールバー操作 =====
      searchEl.addEventListener('input', (e) => {
        query = e.target.value;
        render();
      });

      prioFilterEl.addEventListener('change', (e) => {
        prioFilter = e.target.value;
        render();
      });

      sampleBtn.addEventListener('click', () => {
        if (cards.length > 0) return;
        cards = createSampleCards();
        saveCards(cards);
        render();
      });

      newBtn.addEventListener('click', () => {
        resetDeleteConfirm();
        openModal('create', { column: 'todo' });
      });

      clearDoneBtn.addEventListener('click', () => {
        const doneCount = cards.filter((c) => c.column === 'done').length;
        if (doneCount === 0) return;
        if (!confirmClearDone) {
          confirmClearDone = true;
          clearDoneBtn.classList.add('is-danger');
          clearDoneBtn.textContent = `削除する？（${doneCount}件）`;
          clearTimer = setTimeout(() => {
            if (!isClosed) resetClearDoneConfirm();
          }, 3200);
          return;
        }
        cards = cards.filter((c) => c.column !== 'done');
        saveCards(cards);
        resetClearDoneConfirm();
        render();
        notifySafe('完了列を整理しました', `${doneCount} 件のカードを削除しました`);
      });

      // ===== 編集・作成モーダル =====
      modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!modalState) return;
        const title = fTitle.value.trim().slice(0, 80);
        if (!title) {
          fTitle.focus();
          return;
        }
        const nextCol = COL_IDS.includes(fCol.value) ? fCol.value : 'todo';
        const nextPrio = PRIORITIES[fPrio.value] ? fPrio.value : 'medium';
        const nextNote = fNote.value.trim().slice(0, 240);
        const nextTag = fTag.value.trim().slice(0, 20);
        const now = Date.now();

        if (modalState.mode === 'edit') {
          const target = cards.find((c) => c.id === modalState.cardId);
          if (target) {
            const movedToDone = target.column !== 'done' && nextCol === 'done';
            target.title = title;
            target.note = nextNote;
            target.column = nextCol;
            target.priority = nextPrio;
            target.tag = nextTag;
            target.updatedAt = now;
            saveCards(cards);
            if (movedToDone) {
              notifySafe('タスク完了！', target.title);
            }
          }
        } else {
          cards.push({
            id: makeId(),
            title,
            note: nextNote,
            column: nextCol,
            priority: nextPrio,
            tag: nextTag,
            createdAt: now,
            updatedAt: now,
          });
          saveCards(cards);
        }

        closeModal();
        resetClearDoneConfirm();
        render();
      });

      body.querySelector('#ykan-modal-cancel').addEventListener('click', closeModal);
      backdropEl.addEventListener('click', (e) => {
        if (e.target === backdropEl) closeModal();
      });
      backdropEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeModal();
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          resetDeleteConfirm();
          if (clearTimer !== null) {
            clearTimeout(clearTimer);
            clearTimer = null;
          }
          if (modalFocusTimer !== null) {
            clearTimeout(modalFocusTimer);
            modalFocusTimer = null;
          }
        });
      }

      render();
    },
  });
})();