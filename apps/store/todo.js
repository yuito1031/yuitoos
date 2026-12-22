/* ===== YuitoOS Store App: ToDo List ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-todo-style';
  const STORAGE_KEY = 'todo_items';
  const MAX_TITLE_LEN = 120;
  const MAX_TAG_LEN = 20;

  const PRIORITIES = {
    high: { label: '高', rank: 3 },
    medium: { label: '中', rank: 2 },
    low: { label: '低', rank: 1 },
  };

  const DEFAULT_TAGS = ['仕事', '勉強', '買い物', '家事', 'プライベート'];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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
      .ytodo-app, .ytodo-app * {
        box-sizing: border-box;
      }
      .ytodo-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 13px;
        overflow-y: auto;
        overflow-x: hidden;
      }
      .ytodo-btn,
      .ytodo-pill,
      .ytodo-check,
      .ytodo-icon-btn,
      .ytodo-input,
      .ytodo-select {
        font-family: inherit;
      }
      .ytodo-btn:focus-visible,
      .ytodo-pill:focus-visible,
      .ytodo-check:focus-visible,
      .ytodo-icon-btn:focus-visible,
      .ytodo-input:focus-visible,
      .ytodo-select:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 1px;
      }
      .ytodo-progress-card {
        padding: 9px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
      }
      .ytodo-progress-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ytodo-progress-top strong {
        color: var(--text);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }
      .ytodo-alert-text {
        color: #f87171;
      }
      [data-theme="light"] .ytodo-alert-text {
        color: #dc2626;
      }
      .ytodo-bar {
        height: 6px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
      }
      .ytodo-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: var(--accent-gradient, linear-gradient(135deg, #0ea5e9, #10b981));
        transition: width 0.2s ease;
      }
      .ytodo-form {
        padding: 10px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .ytodo-form-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ytodo-input,
      .ytodo-select {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        outline: none;
        min-width: 0;
      }
      .ytodo-input[type="date"] {
        color-scheme: dark;
      }
      [data-theme="light"] .ytodo-input[type="date"] {
        color-scheme: light;
      }
      .ytodo-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ytodo-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ytodo-input:focus,
      .ytodo-select:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ytodo-title-input {
        flex: 1;
        min-width: 140px;
      }
      .ytodo-tag-input {
        flex: 1;
        min-width: 90px;
      }
      .ytodo-due-input {
        width: 134px;
      }
      .ytodo-btn {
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
      .ytodo-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytodo-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ytodo-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #0ea5e9, #10b981));
        color: #fff;
        padding: 6px 14px;
      }
      .ytodo-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ytodo-btn.is-danger {
        border-color: rgba(239, 68, 68, 0.65);
        background: rgba(239, 68, 68, 0.18);
        color: #fca5a5;
      }
      [data-theme="light"] .ytodo-btn.is-danger {
        color: #b91c1c;
        background: rgba(239, 68, 68, 0.12);
      }
      .ytodo-toolbar {
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
      }
      .ytodo-tabs {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ytodo-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ytodo-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ytodo-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ytodo-filter-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ytodo-search {
        flex: 1;
        min-width: 120px;
        padding: 5px 9px;
      }
      .ytodo-list {
        flex: 1 1 140px;
        min-height: 120px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-right: 2px;
      }
      .ytodo-empty {
        flex: 1;
        display: grid;
        place-items: center;
        text-align: center;
        padding: 24px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px dashed var(--border);
        color: var(--text-muted);
        font-size: 12px;
        line-height: 1.6;
      }
      .ytodo-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 9px 10px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ytodo-item:hover {
        border-color: var(--border-strong);
      }
      .ytodo-item.is-done {
        opacity: 0.62;
      }
      .ytodo-item.is-overdue {
        border-color: rgba(239, 68, 68, 0.55);
      }
      .ytodo-check {
        width: 18px;
        height: 18px;
        margin-top: 2px;
        border-radius: 6px;
        border: 1.5px solid var(--border-strong);
        background: var(--input-bg);
        color: #fff;
        display: grid;
        place-items: center;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        padding: 0;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ytodo-check.is-checked {
        background: #10b981;
        border-color: #10b981;
      }
      .ytodo-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ytodo-text {
        font-size: 13px;
        font-weight: 600;
        line-height: 1.4;
        word-break: break-word;
      }
      .ytodo-item.is-done .ytodo-text {
        text-decoration: line-through;
        color: var(--text-muted);
      }
      .ytodo-meta {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        font-size: 10px;
        font-weight: 700;
      }
      .ytodo-badge {
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        color: var(--text-muted);
        white-space: nowrap;
      }
      .ytodo-badge.is-high {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      .ytodo-badge.is-medium {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.45);
        color: #fcd34d;
      }
      .ytodo-badge.is-low {
        background: rgba(14, 165, 233, 0.16);
        border-color: rgba(14, 165, 233, 0.4);
        color: #7dd3fc;
      }
      .ytodo-badge.is-overdue {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.55);
        color: #fca5a5;
      }
      .ytodo-badge.is-today {
        background: rgba(16, 185, 129, 0.2);
        border-color: rgba(16, 185, 129, 0.5);
        color: #6ee7b7;
      }
      [data-theme="light"] .ytodo-badge.is-high,
      [data-theme="light"] .ytodo-badge.is-overdue {
        color: #b91c1c;
      }
      [data-theme="light"] .ytodo-badge.is-medium {
        color: #b45309;
      }
      [data-theme="light"] .ytodo-badge.is-low {
        color: #0369a1;
      }
      [data-theme="light"] .ytodo-badge.is-today {
        color: #047857;
      }
      .ytodo-actions {
        display: flex;
        align-items: center;
        gap: 3px;
        flex-shrink: 0;
      }
      .ytodo-icon-btn {
        width: 26px;
        height: 26px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: var(--text-muted);
        font-size: 13px;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ytodo-icon-btn:hover {
        background: var(--hover);
        border-color: var(--border);
        color: var(--text);
      }
      .ytodo-icon-btn.is-del:hover {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.4);
        color: #f87171;
      }
      .ytodo-edit-box {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ytodo-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId() {
    return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function parseLocalDate(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function getTodayLocal() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function formatDateYMD(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getDueInfo(dueStr, done) {
    const dt = parseLocalDate(dueStr);
    if (!dt) return null;
    const today = getTodayLocal();
    const diffDays = Math.round((dt.getTime() - today.getTime()) / 86400000);
    const md = `${dt.getMonth() + 1}/${dt.getDate()}`;
    if (done) return { label: md, state: 'normal', diffDays };
    if (diffDays < 0) return { label: `${md}（${Math.abs(diffDays)}日超過）`, state: 'overdue', diffDays };
    if (diffDays === 0) return { label: '今日まで', state: 'today', diffDays };
    if (diffDays === 1) return { label: '明日まで', state: 'normal', diffDays };
    return { label: md, state: 'normal', diffDays };
  }

  function loadTasks() {
    const raw = storageGet(STORAGE_KEY, []);
    if (!Array.isArray(raw)) return [];
    const seenIds = new Set();
    const result = [];
    for (const it of raw) {
      if (!it || typeof it !== 'object' || typeof it.title !== 'string') continue;
      const title = it.title.trim().slice(0, MAX_TITLE_LEN);
      if (!title) continue;
      let id = typeof it.id === 'string' && it.id.trim() ? it.id.trim() : makeId();
      while (seenIds.has(id)) id = makeId();
      seenIds.add(id);
      result.push({
        id,
        title,
        done: Boolean(it.done),
        priority: PRIORITIES[it.priority] ? it.priority : 'medium',
        due: parseLocalDate(it.due) ? it.due : '',
        tag: typeof it.tag === 'string' ? it.tag.trim().slice(0, MAX_TAG_LEN) : '',
        createdAt: Number.isFinite(Number(it.createdAt)) && Number(it.createdAt) > 0 ? Number(it.createdAt) : Date.now(),
        completedAt: Number.isFinite(Number(it.completedAt)) && Number(it.completedAt) > 0 ? Number(it.completedAt) : 0,
      });
    }
    return result;
  }

  function saveTasks(list) {
    const ok = storageSet(STORAGE_KEY, list);
    if (!ok) {
      notifySafe('保存できませんでした', 'ストレージ容量を確認してください');
    }
    return ok;
  }

  OS.registerApp({
    id: 'todo',
    title: 'ToDo リスト',
    description: '優先度・期限・タグでタスクを整理。絞り込みや進捗表示、その場編集に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 10l2 2 4-4"/><line x1="8" y1="16" x2="16" y2="16"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
    width: 540,
    height: 600,
    minWidth: 380,
    minHeight: 420,
    order: 190,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let tasks = loadTasks();
      let filter = 'all'; // 'all' | 'active' | 'today' | 'done'
      let prioFilter = 'all';
      let sortBy = 'created'; // 'created' | 'due' | 'priority'
      let query = '';
      let editingId = null;
      let confirmClear = false;
      let clearTimer = null;
      let lastDayKey = formatDateYMD(getTodayLocal());

      const winKey = ctx && ctx.winId ? String(ctx.winId) : Math.random().toString(36).slice(2, 8);
      const listId = `ytodo-tags-${winKey}`;

      body.innerHTML = `
        <div class="ytodo-app">
          <div class="ytodo-progress-card">
            <div class="ytodo-progress-top">
              <span id="ytodo-summary">完了 0 / 0（0%）</span>
              <span id="ytodo-urgent"></span>
            </div>
            <div class="ytodo-bar"><div class="ytodo-bar-fill" id="ytodo-bar-fill"></div></div>
          </div>

          <form class="ytodo-form" id="ytodo-form" autocomplete="off">
            <div class="ytodo-form-row">
              <input type="text" class="ytodo-input ytodo-title-input" id="ytodo-input-title" placeholder="やることを入力..." aria-label="タスク名" maxlength="${MAX_TITLE_LEN}" required />
              <button type="submit" class="ytodo-btn is-primary">追加</button>
            </div>
            <div class="ytodo-form-row">
              <select class="ytodo-select" id="ytodo-input-prio" aria-label="優先度">
                <option value="high">優先度: 高</option>
                <option value="medium" selected>優先度: 中</option>
                <option value="low">優先度: 低</option>
              </select>
              <input type="date" class="ytodo-input ytodo-due-input" id="ytodo-input-due" aria-label="期限日" />
              <button type="button" class="ytodo-pill" id="ytodo-due-today" title="期限を今日にする">今日</button>
              <input type="text" class="ytodo-input ytodo-tag-input" id="ytodo-input-tag" list="${esc(listId)}" placeholder="タグ（任意）" aria-label="タグ" maxlength="${MAX_TAG_LEN}" />
            </div>
            <datalist id="${esc(listId)}"></datalist>
          </form>

          <div class="ytodo-toolbar">
            <div class="ytodo-tabs" role="tablist" aria-label="表示フィルタ">
              <button type="button" class="ytodo-pill is-active" role="tab" aria-selected="true" data-filter="all">すべて</button>
              <button type="button" class="ytodo-pill" role="tab" aria-selected="false" data-filter="active">未完了</button>
              <button type="button" class="ytodo-pill" role="tab" aria-selected="false" data-filter="today">今日・超過</button>
              <button type="button" class="ytodo-pill" role="tab" aria-selected="false" data-filter="done">完了</button>
            </div>
            <div class="ytodo-filter-row">
              <input type="search" class="ytodo-input ytodo-search" id="ytodo-search" placeholder="タスク・タグを検索..." aria-label="タスク・タグを検索" />
              <select class="ytodo-select" id="ytodo-prio-filter" aria-label="優先度で絞り込み">
                <option value="all">優先度: すべて</option>
                <option value="high">高のみ</option>
                <option value="medium">中のみ</option>
                <option value="low">低のみ</option>
              </select>
              <select class="ytodo-select" id="ytodo-sort" aria-label="並び替え">
                <option value="created">並び: 新しい順</option>
                <option value="due">並び: 期限が近い順</option>
                <option value="priority">並び: 優先度順</option>
              </select>
            </div>
          </div>

          <div class="ytodo-list" id="ytodo-list"></div>

          <div class="ytodo-foot">
            <span id="ytodo-foot-info"></span>
            <button type="button" class="ytodo-btn" id="ytodo-clear-done" disabled>完了済みを削除</button>
          </div>
        </div>
      `;

      const formEl = body.querySelector('#ytodo-form');
      const titleInput = body.querySelector('#ytodo-input-title');
      const prioInput = body.querySelector('#ytodo-input-prio');
      const dueInput = body.querySelector('#ytodo-input-due');
      const tagInput = body.querySelector('#ytodo-input-tag');
      const tagDatalist = body.querySelector(`#${CSS.escape ? CSS.escape(listId) : listId}`);
      const dueTodayBtn = body.querySelector('#ytodo-due-today');
      const searchEl = body.querySelector('#ytodo-search');
      const prioFilterEl = body.querySelector('#ytodo-prio-filter');
      const sortEl = body.querySelector('#ytodo-sort');
      const listEl = body.querySelector('#ytodo-list');
      const summaryEl = body.querySelector('#ytodo-summary');
      const urgentEl = body.querySelector('#ytodo-urgent');
      const barFillEl = body.querySelector('#ytodo-bar-fill');
      const footInfoEl = body.querySelector('#ytodo-foot-info');
      const clearDoneBtn = body.querySelector('#ytodo-clear-done');

      function updateTagDatalist() {
        if (!tagDatalist) return;
        const tagSet = new Set(DEFAULT_TAGS);
        for (const t of tasks) {
          if (t.tag) tagSet.add(t.tag);
        }
        tagDatalist.innerHTML = Array.from(tagSet)
          .map((tag) => `<option value="${esc(tag)}"></option>`)
          .join('');
      }

      function resetClearConfirm() {
        confirmClear = false;
        if (clearTimer !== null) {
          clearTimeout(clearTimer);
          clearTimer = null;
        }
        clearDoneBtn.classList.remove('is-danger');
        clearDoneBtn.textContent = '完了済みを削除';
      }

      function getFilteredTasks() {
        const q = query.trim().toLowerCase();
        const filtered = tasks.filter((t) => {
          if (filter === 'active' && t.done) return false;
          if (filter === 'done' && !t.done) return false;
          if (filter === 'today') {
            if (t.done || !t.due) return false;
            const info = getDueInfo(t.due, false);
            if (!info || info.diffDays > 0) return false;
          }
          if (prioFilter !== 'all' && t.priority !== prioFilter) return false;
          if (q) {
            const hay = `${t.title} ${t.tag}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        filtered.sort((a, b) => {
          // すべて表示時は完了タスクを下に送る
          if (filter === 'all' && a.done !== b.done) return a.done ? 1 : -1;

          if (sortBy === 'due') {
            const aDue = a.due || '9999-99-99';
            const bDue = b.due || '9999-99-99';
            if (aDue !== bDue) return aDue.localeCompare(bDue);
            const prDiff = PRIORITIES[b.priority].rank - PRIORITIES[a.priority].rank;
            if (prDiff !== 0) return prDiff;
            return b.createdAt - a.createdAt;
          }
          if (sortBy === 'priority') {
            const prDiff = PRIORITIES[b.priority].rank - PRIORITIES[a.priority].rank;
            if (prDiff !== 0) return prDiff;
            const aDue = a.due || '9999-99-99';
            const bDue = b.due || '9999-99-99';
            if (aDue !== bDue) return aDue.localeCompare(bDue);
            return b.createdAt - a.createdAt;
          }
          return b.createdAt - a.createdAt;
        });

        return filtered;
      }

      function updateStats() {
        const total = tasks.length;
        const doneCount = tasks.filter((t) => t.done).length;
        const activeCount = total - doneCount;
        const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

        let overdueCount = 0;
        let todayCount = 0;
        for (const t of tasks) {
          if (t.done || !t.due) continue;
          const info = getDueInfo(t.due, false);
          if (!info) continue;
          if (info.diffDays < 0) overdueCount += 1;
          else if (info.diffDays === 0) todayCount += 1;
        }

        summaryEl.innerHTML = `完了 <strong>${doneCount}</strong> / ${total}（${pct}%）`;
        barFillEl.style.width = `${pct}%`;

        const parts = [];
        if (overdueCount > 0) parts.push(`<span class="ytodo-alert-text">超過 ${overdueCount}</span>`);
        if (todayCount > 0) parts.push(`今日 ${todayCount}`);
        urgentEl.innerHTML = parts.join(' ・ ');

        const tabCounts = {
          all: total,
          active: activeCount,
          today: overdueCount + todayCount,
          done: doneCount,
        };
        const tabLabels = {
          all: 'すべて',
          active: '未完了',
          today: '今日・超過',
          done: '完了',
        };
        body.querySelectorAll('[data-filter]').forEach((btn) => {
          const f = btn.dataset.filter;
          const active = f === filter;
          btn.textContent = `${tabLabels[f]} (${tabCounts[f]})`;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        clearDoneBtn.disabled = doneCount === 0;
        if (doneCount === 0 && confirmClear) resetClearConfirm();
        return { total, doneCount, overdueCount, todayCount };
      }

      function render() {
        if (editingId && !tasks.some((t) => t.id === editingId)) {
          editingId = null;
        }
        const stats = updateStats();
        updateTagDatalist();
        const visible = getFilteredTasks();
        footInfoEl.textContent = `表示中: ${visible.length} 件`;

        if (visible.length === 0) {
          const msg =
            tasks.length === 0
              ? 'タスクはまだありません。<br>上の入力欄から追加してみよう！'
              : '条件に一致するタスクはありません。';
          listEl.innerHTML = `<div class="ytodo-empty">${msg}</div>`;
          return stats;
        }

        listEl.innerHTML = visible
          .map((t) => {
            if (editingId === t.id) {
              return `
                <div class="ytodo-item" data-id="${esc(t.id)}">
                  <div class="ytodo-edit-box">
                    <input type="text" class="ytodo-input" data-edit="title" value="${esc(t.title)}" aria-label="タスク名を編集" maxlength="${MAX_TITLE_LEN}" />
                    <div class="ytodo-form-row">
                      <select class="ytodo-select" data-edit="priority" aria-label="優先度を編集">
                        <option value="high" ${t.priority === 'high' ? 'selected' : ''}>優先度: 高</option>
                        <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>優先度: 中</option>
                        <option value="low" ${t.priority === 'low' ? 'selected' : ''}>優先度: 低</option>
                      </select>
                      <input type="date" class="ytodo-input ytodo-due-input" data-edit="due" value="${esc(t.due)}" aria-label="期限日を編集" />
                      <button type="button" class="ytodo-pill" data-act="edit-today" title="期限を今日にする">今日</button>
                      <input type="text" class="ytodo-input ytodo-tag-input" data-edit="tag" list="${esc(listId)}" value="${esc(t.tag)}" placeholder="タグ" aria-label="タグを編集" maxlength="${MAX_TAG_LEN}" />
                    </div>
                    <div class="ytodo-form-row" style="justify-content:flex-end">
                      <button type="button" class="ytodo-btn" data-act="cancel">キャンセル</button>
                      <button type="button" class="ytodo-btn is-primary" data-act="save">保存</button>
                    </div>
                  </div>
                </div>
              `;
            }

            const dueInfo = t.due ? getDueInfo(t.due, t.done) : null;
            const isOverdue = Boolean(dueInfo && dueInfo.state === 'overdue');
            const prioLabel = PRIORITIES[t.priority].label;

            return `
              <div class="ytodo-item ${t.done ? 'is-done' : ''} ${isOverdue ? 'is-overdue' : ''}" data-id="${esc(t.id)}">
                <button type="button" class="ytodo-check ${t.done ? 'is-checked' : ''}" role="checkbox" aria-checked="${t.done ? 'true' : 'false'}" data-act="toggle" aria-label="${t.done ? '未完了に戻す' : '完了にする'}">${t.done ? '✓' : ''}</button>
                <div class="ytodo-body">
                  <div class="ytodo-text" title="ダブルクリックで編集">${esc(t.title)}</div>
                  <div class="ytodo-meta">
                    <span class="ytodo-badge is-${t.priority}">優先度: ${prioLabel}</span>
                    ${
                      dueInfo
                        ? `<span class="ytodo-badge ${dueInfo.state === 'overdue' ? 'is-overdue' : dueInfo.state === 'today' ? 'is-today' : ''}">📅 ${esc(dueInfo.label)}</span>`
                        : ''
                    }
                    ${t.tag ? `<span class="ytodo-badge">#${esc(t.tag)}</span>` : ''}
                  </div>
                </div>
                <div class="ytodo-actions">
                  <button type="button" class="ytodo-icon-btn" data-act="edit" title="編集" aria-label="編集">✎</button>
                  <button type="button" class="ytodo-icon-btn is-del" data-act="delete" title="削除" aria-label="削除">×</button>
                </div>
              </div>
            `;
          })
          .join('');

        if (editingId) {
          const editTitle = listEl.querySelector('.ytodo-edit-box [data-edit="title"]');
          if (editTitle) {
            editTitle.focus();
            editTitle.setSelectionRange(editTitle.value.length, editTitle.value.length);
          }
        }
        return stats;
      }

      function commitEdit(id, boxEl) {
        const titleEl = boxEl.querySelector('[data-edit="title"]');
        const nextTitle = titleEl.value.trim().slice(0, MAX_TITLE_LEN);
        if (!nextTitle) {
          titleEl.focus();
          return;
        }
        const task = tasks.find((t) => t.id === id);
        if (task) {
          task.title = nextTitle;
          const nextPrio = boxEl.querySelector('[data-edit="priority"]').value;
          task.priority = PRIORITIES[nextPrio] ? nextPrio : 'medium';
          const nextDue = boxEl.querySelector('[data-edit="due"]').value;
          task.due = parseLocalDate(nextDue) ? nextDue : '';
          task.tag = boxEl.querySelector('[data-edit="tag"]').value.trim().slice(0, MAX_TAG_LEN);
          saveTasks(tasks);
        }
        editingId = null;
        render();
      }

      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = titleInput.value.trim().slice(0, MAX_TITLE_LEN);
        if (!title) {
          titleInput.focus();
          return;
        }
        tasks.unshift({
          id: makeId(),
          title,
          done: false,
          priority: PRIORITIES[prioInput.value] ? prioInput.value : 'medium',
          due: parseLocalDate(dueInput.value) ? dueInput.value : '',
          tag: tagInput.value.trim().slice(0, MAX_TAG_LEN),
          createdAt: Date.now(),
          completedAt: 0,
        });
        saveTasks(tasks);
        titleInput.value = '';
        dueInput.value = '';
        tagInput.value = '';
        titleInput.focus();
        resetClearConfirm();
        render();
      });

      dueTodayBtn.addEventListener('click', () => {
        dueInput.value = formatDateYMD(getTodayLocal());
      });

      body.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          filter = btn.dataset.filter;
          editingId = null;
          render();
        });
      });

      searchEl.addEventListener('input', (e) => {
        query = e.target.value;
        render();
      });

      prioFilterEl.addEventListener('change', (e) => {
        prioFilter = e.target.value;
        render();
      });

      sortEl.addEventListener('change', (e) => {
        sortBy = e.target.value;
        render();
      });

      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const row = btn.closest('.ytodo-item');
        if (!row) return;
        const id = row.dataset.id;
        const act = btn.dataset.act;

        if (act === 'toggle') {
          const task = tasks.find((t) => t.id === id);
          if (!task) return;
          task.done = !task.done;
          task.completedAt = task.done ? Date.now() : 0;
          saveTasks(tasks);
          resetClearConfirm();
          render();
          if (task.done && tasks.length > 0 && tasks.every((t) => t.done)) {
            notifySafe('すべて完了！', '登録したタスクをすべてやり切りました！');
          }
        } else if (act === 'edit') {
          editingId = id;
          render();
        } else if (act === 'edit-today') {
          const editDue = row.querySelector('[data-edit="due"]');
          if (editDue) editDue.value = formatDateYMD(getTodayLocal());
        } else if (act === 'cancel') {
          editingId = null;
          render();
        } else if (act === 'save') {
          const box = row.querySelector('.ytodo-edit-box');
          if (box) commitEdit(id, box);
        } else if (act === 'delete') {
          tasks = tasks.filter((t) => t.id !== id);
          if (editingId === id) editingId = null;
          saveTasks(tasks);
          resetClearConfirm();
          render();
        }
      });

      listEl.addEventListener('dblclick', (e) => {
        const textEl = e.target.closest('.ytodo-text');
        if (!textEl) return;
        const row = textEl.closest('.ytodo-item');
        if (!row || !row.dataset.id) return;
        editingId = row.dataset.id;
        render();
      });

      listEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        const editBox = e.target.closest('.ytodo-edit-box');
        if (!editBox || !editingId) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          editingId = null;
          render();
        } else if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
          e.preventDefault();
          commitEdit(editingId, editBox);
        }
      });

      clearDoneBtn.addEventListener('click', () => {
        const doneCount = tasks.filter((t) => t.done).length;
        if (doneCount === 0) return;
        if (!confirmClear) {
          confirmClear = true;
          clearDoneBtn.classList.add('is-danger');
          clearDoneBtn.textContent = `本当に削除？（${doneCount}件）`;
          if (clearTimer !== null) clearTimeout(clearTimer);
          clearTimer = setTimeout(resetClearConfirm, 3200);
          return;
        }
        tasks = tasks.filter((t) => !t.done);
        if (editingId && !tasks.some((t) => t.id === editingId)) editingId = null;
        saveTasks(tasks);
        resetClearConfirm();
        render();
        notifySafe('完了済みを整理しました', `${doneCount} 件のタスクを削除しました`);
      });

      const checkDateChange = () => {
        const nowKey = formatDateYMD(getTodayLocal());
        if (nowKey !== lastDayKey) {
          lastDayKey = nowKey;
          render();
        }
      };
      const onVisibility = () => {
        if (!document.hidden) checkDateChange();
      };
      const dayTimer = setInterval(checkDateChange, 60000);
      document.addEventListener('visibilitychange', onVisibility);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          if (clearTimer !== null) {
            clearTimeout(clearTimer);
            clearTimer = null;
          }
          clearInterval(dayTimer);
          document.removeEventListener('visibilitychange', onVisibility);
        });
      }

      const stats = render();
      if (stats.overdueCount > 0 || stats.todayCount > 0) {
        const notes = [];
        if (stats.overdueCount > 0) notes.push(`期限超過 ${stats.overdueCount}件`);
        if (stats.todayCount > 0) notes.push(`今日まで ${stats.todayCount}件`);
        notifySafe('ToDo リマインダー', notes.join(' / '));
      }
    },
  });
})();