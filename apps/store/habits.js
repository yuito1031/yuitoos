/* ===== YuitoOS Store App: Habit Tracker ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-habits-style';
  const STORAGE_KEY = 'habit_tracker_data';

  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

  const ICON_PRESETS = ['💧', '🏃', '📖', '🧘', '💪', '✍️', '🎵', '🛌', '🥗', '🧹', '💻', '🌱'];

  const COLOR_PRESETS = [
    '#10b981', // emerald
    '#0ea5e9', // sky
    '#6366f1', // indigo
    '#a855f7', // purple
    '#ec4899', // pink
    '#f97316', // orange
    '#eab308', // yellow
    '#14b8a6', // teal
  ];

  const MILESTONES = new Set([3, 7, 14, 21, 30, 50, 100]);

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampVal(v, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(v, min, max);
    }
    return Math.min(max, Math.max(min, v));
  }

  function notifySafe(title, message = '', opts = {}) {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, opts);
    }
  }

  function getContrastText(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return '#fff';
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 165 ? '#0f172a' : '#fff';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yhab-app, .yhab-app * {
        box-sizing: border-box;
      }
      .yhab-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 13px;
        overflow: hidden;
        container-type: inline-size;
      }
      .yhab-summary {
        padding: 10px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .yhab-summary-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .yhab-summary-title {
        font-size: 12px;
        font-weight: 700;
      }
      .yhab-summary-sub {
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .yhab-bar {
        height: 6px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
      }
      .yhab-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: var(--accent-gradient, linear-gradient(135deg, #f97316, #10b981));
        transition: width 0.2s ease;
      }
      .yhab-form {
        padding: 10px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .yhab-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yhab-input,
      .yhab-select {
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
      .yhab-input:focus,
      .yhab-select:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .yhab-name-input {
        flex: 1;
        min-width: 140px;
      }
      .yhab-swatches {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .yhab-swatch {
        width: 18px;
        height: 18px;
        padding: 0;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        transition: transform 0.1s ease, border-color 0.1s ease, box-shadow 0.1s ease;
      }
      .yhab-swatch:hover {
        transform: scale(1.12);
      }
      .yhab-swatch.is-active {
        border-color: var(--tile-bg);
        box-shadow: 0 0 0 2px var(--text);
        transform: scale(1.1);
      }
      .yhab-btn,
      .yhab-pill,
      .yhab-today-btn,
      .yhab-icon-btn,
      .yhab-day-btn {
        font-family: inherit;
      }
      .yhab-btn:focus-visible,
      .yhab-pill:focus-visible,
      .yhab-swatch:focus-visible,
      .yhab-today-btn:focus-visible,
      .yhab-icon-btn:focus-visible,
      .yhab-day-btn:focus-visible,
      .yhab-heat-cell:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .yhab-btn {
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
      .yhab-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yhab-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #f97316, #10b981));
        color: #fff;
        padding: 6px 14px;
      }
      .yhab-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yhab-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yhab-pills {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .yhab-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yhab-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yhab-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yhab-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding-right: 2px;
      }
      .yhab-empty {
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
      .yhab-card {
        padding: 10px 11px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
        transition: border-color 0.12s ease;
      }
      .yhab-card:hover {
        border-color: var(--border-strong);
      }
      .yhab-card-head {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      @container (max-width: 430px) {
        .yhab-card-head {
          flex-wrap: wrap;
        }
        .yhab-head-actions {
          width: 100%;
          justify-content: flex-end;
        }
      }
      .yhab-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        font-size: 17px;
        flex-shrink: 0;
        color: #fff;
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
      }
      .yhab-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .yhab-name {
        font-size: 13px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yhab-meta {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .yhab-badge {
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        white-space: nowrap;
      }
      .yhab-badge.is-streak {
        background: rgba(249, 115, 22, 0.18);
        border-color: rgba(249, 115, 22, 0.45);
        color: #fdba74;
      }
      .yhab-badge.is-goal {
        background: rgba(16, 185, 129, 0.18);
        border-color: rgba(16, 185, 129, 0.45);
        color: #6ee7b7;
      }
      [data-theme="light"] .yhab-badge.is-streak {
        color: #c2410c;
      }
      [data-theme="light"] .yhab-badge.is-goal {
        color: #047857;
      }
      .yhab-head-actions {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .yhab-today-btn {
        border: 1.5px solid var(--border-strong);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, transform 0.08s ease;
      }
      .yhab-today-btn:hover {
        background: var(--hover);
      }
      .yhab-today-btn:active {
        transform: scale(0.95);
      }
      .yhab-today-btn.is-done {
        border-color: transparent;
      }
      .yhab-today-btn.is-done:hover {
        filter: brightness(1.06);
      }
      .yhab-icon-btn {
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
        flex-shrink: 0;
        transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }
      .yhab-icon-btn:hover {
        background: var(--hover);
        border-color: var(--border);
        color: var(--text);
      }
      .yhab-icon-btn.is-del:hover {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      .yhab-icon-btn.is-confirm {
        width: auto;
        padding: 0 7px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.55);
        color: #fca5a5;
      }
      [data-theme="light"] .yhab-icon-btn.is-del:hover,
      [data-theme="light"] .yhab-icon-btn.is-confirm {
        color: #b91c1c;
      }
      .yhab-week {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 5px;
      }
      .yhab-day-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 5px 2px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        cursor: pointer;
        font-size: 10px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }
      .yhab-day-btn:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }
      .yhab-day-btn.is-today {
        border-color: var(--accent-cyan, #0ea5e9);
        box-shadow: inset 0 0 0 1px rgba(14, 165, 233, 0.35);
      }
      .yhab-day-btn.is-done {
        border-color: transparent;
      }
      .yhab-day-btn.is-done.is-today {
        box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.55);
      }
      .yhab-heat-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yhab-heat {
        display: grid;
        grid-template-columns: repeat(14, minmax(0, 1fr));
        gap: 4px;
      }
      .yhab-heat-cell {
        aspect-ratio: 1;
        min-height: 16px;
        padding: 0;
        border: 1px solid var(--border);
        border-radius: 5px;
        background: var(--input-bg);
        cursor: pointer;
        transition: transform 0.08s ease, border-color 0.1s ease;
      }
      .yhab-heat-cell:hover {
        transform: scale(1.1);
        border-color: var(--border-strong);
      }
      .yhab-heat-cell.is-today {
        box-shadow: 0 0 0 1.5px var(--text);
      }
      .yhab-heat-cell.is-done {
        border-color: transparent;
      }
      .yhab-heat-legend {
        display: flex;
        justify-content: space-between;
        font-size: 9.5px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .yhab-foot {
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
    return `h_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function isValidYMD(str) {
    if (typeof str !== 'string') return false;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (!m) return false;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }

  function ymdToDate(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatYMD(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function ymdToUtcDay(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function getTodayYMD() {
    return formatYMD(new Date());
  }

  function getRecentDates(days) {
    const now = new Date();
    const list = [];
    for (let i = days - 1; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      list.push({
        ymd: formatYMD(dt),
        day: dt.getDate(),
        month: dt.getMonth() + 1,
        weekday: WEEKDAYS[dt.getDay()],
        isToday: i === 0,
      });
    }
    return list;
  }

  function calcStreaks(dates, todayYmd) {
    const uniq = Array.from(new Set(dates.filter(isValidYMD))).sort();
    const set = new Set(uniq);
    const todayNum = ymdToUtcDay(todayYmd);

    // 現在の連続日数（今日未チェックでも昨日達成済みなら継続中）
    let current = 0;
    let cursor = set.has(todayYmd) ? todayNum : todayNum - 1;
    while (true) {
      const dt = new Date(cursor * 86400000);
      const ymd = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
        dt.getUTCDate()
      ).padStart(2, '0')}`;
      if (!set.has(ymd)) break;
      current += 1;
      cursor -= 1;
    }

    // 最長連続日数
    let best = 0;
    let run = 0;
    let prev = null;
    for (const ymd of uniq) {
      const n = ymdToUtcDay(ymd);
      if (prev !== null && n === prev + 1) run += 1;
      else run = 1;
      if (run > best) best = run;
      prev = n;
    }

    return { current, best, total: uniq.length };
  }

  function loadHabits() {
    let raw = [];
    try {
      raw = OS.storage?.get(STORAGE_KEY, []);
    } catch {
      raw = [];
    }
    if (!Array.isArray(raw)) return [];
    const seenIds = new Set();
    return raw
      .filter((h) => h && typeof h === 'object' && typeof h.name === 'string' && h.name.trim())
      .map((h) => {
        let id = typeof h.id === 'string' && h.id.trim() ? h.id.trim() : makeId();
        if (seenIds.has(id)) id = makeId();
        seenIds.add(id);
        return {
          id,
          name: h.name.trim().slice(0, 40),
          icon: typeof h.icon === 'string' && h.icon ? h.icon : ICON_PRESETS[0],
          color: COLOR_PRESETS.includes(h.color) ? h.color : COLOR_PRESETS[0],
          targetPerWeek: clampVal(Math.round(Number(h.targetPerWeek) || 7), 1, 7),
          logs: Array.isArray(h.logs) ? Array.from(new Set(h.logs.filter(isValidYMD))).sort() : [],
          createdAt: Number.isFinite(Number(h.createdAt)) ? Number(h.createdAt) : Date.now(),
        };
      });
  }

  function saveHabits(list) {
    try {
      OS.storage?.set(STORAGE_KEY, list);
    } catch {
      // ignore storage errors
    }
  }

  OS.registerApp({
    id: 'habits',
    title: '習慣トラッカー',
    description: '毎日の習慣達成をチェックして連続記録（ストリーク）と28日履歴を可視化',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.6 3.5-1.5 5.4-1.5 7.5a3 3 0 0 0 6 0c0-1.4-.6-2.5-1.2-3.5 2.4 1.6 3.7 4.2 3.7 7a7 7 0 1 1-14 0c0-4 2.8-7.4 7-11z"/></svg>',
    accent: 'linear-gradient(135deg, #f97316, #10b981)',
    width: 560,
    height: 620,
    minWidth: 390,
    minHeight: 440,
    order: 200,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let habits = loadHabits();
      let viewMode = 'week'; // 'week' | 'month'
      let selectedColor = COLOR_PRESETS[0];
      let editingId = null;
      let deleteConfirmId = null;
      let deleteTimer = null;
      let lastRenderedYmd = getTodayYMD();
      let isClosed = false;

      body.innerHTML = `
        <div class="yhab-app">
          <div class="yhab-summary">
            <div class="yhab-summary-top">
              <span class="yhab-summary-title" id="yhab-today-label">今日の達成: 0 / 0（0%）</span>
              <span class="yhab-summary-sub" id="yhab-date-label"></span>
            </div>
            <div class="yhab-bar"><div class="yhab-bar-fill" id="yhab-bar-fill"></div></div>
          </div>

          <form class="yhab-form" id="yhab-form" autocomplete="off">
            <div class="yhab-row">
              <select class="yhab-select" id="yhab-icon" aria-label="アイコン">
                ${ICON_PRESETS.map((ic) => `<option value="${ic}">${ic}</option>`).join('')}
              </select>
              <input type="text" class="yhab-input yhab-name-input" id="yhab-name" placeholder="新しい習慣（例: 読書 15分、水を飲む）" maxlength="40" required />
              <button type="submit" class="yhab-btn is-primary">追加</button>
            </div>
            <div class="yhab-row" style="justify-content:space-between">
              <div class="yhab-swatches" id="yhab-colors" role="radiogroup" aria-label="カラー選択">
                ${COLOR_PRESETS.map(
                  (c, idx) =>
                    `<button type="button" class="yhab-swatch ${idx === 0 ? 'is-active' : ''}" data-color="${c}" style="background:${c}" role="radio" aria-checked="${idx === 0 ? 'true' : 'false'}" aria-label="色 ${idx + 1}"></button>`
                ).join('')}
              </div>
              <select class="yhab-select" id="yhab-target" aria-label="週間目標">
                <option value="7" selected>目標: 毎日（週7回）</option>
                <option value="6">目標: 週6回</option>
                <option value="5">目標: 週5回</option>
                <option value="4">目標: 週4回</option>
                <option value="3">目標: 週3回</option>
                <option value="2">目標: 週2回</option>
                <option value="1">目標: 週1回</option>
              </select>
            </div>
          </form>

          <div class="yhab-toolbar">
            <div class="yhab-pills" role="tablist" aria-label="履歴表示範囲">
              <button type="button" class="yhab-pill is-active" data-view="week" role="tab" aria-selected="true">直近7日間</button>
              <button type="button" class="yhab-pill" data-view="month" role="tab" aria-selected="false">28日履歴</button>
            </div>
            <span class="yhab-summary-sub" id="yhab-view-hint">日付ボタンを押して記録を切り替え</span>
          </div>

          <div class="yhab-list" id="yhab-list"></div>

          <div class="yhab-foot">
            <span id="yhab-foot-left"></span>
            <span id="yhab-foot-right"></span>
          </div>
        </div>
      `;

      const formEl = body.querySelector('#yhab-form');
      const iconInput = body.querySelector('#yhab-icon');
      const nameInput = body.querySelector('#yhab-name');
      const targetInput = body.querySelector('#yhab-target');
      const colorsEl = body.querySelector('#yhab-colors');
      const listEl = body.querySelector('#yhab-list');
      const todayLabelEl = body.querySelector('#yhab-today-label');
      const dateLabelEl = body.querySelector('#yhab-date-label');
      const barFillEl = body.querySelector('#yhab-bar-fill');
      const footLeftEl = body.querySelector('#yhab-foot-left');
      const footRightEl = body.querySelector('#yhab-foot-right');

      function clearDeleteConfirm() {
        deleteConfirmId = null;
        if (deleteTimer !== null) {
          clearTimeout(deleteTimer);
          deleteTimer = null;
        }
      }

      function toggleLog(habit, ymd) {
        const set = new Set(habit.logs);
        const added = !set.has(ymd);
        if (added) set.add(ymd);
        else set.delete(ymd);
        habit.logs = Array.from(set).sort();
        saveHabits(habits);

        const todayYmd = getTodayYMD();
        if (added && ymd === todayYmd) {
          const st = calcStreaks(habit.logs, todayYmd);
          if (MILESTONES.has(st.current)) {
            notifySafe('ストリーク達成！', `「${habit.name}」が ${st.current} 日連続になりました！`, { silent: false });
          } else if (habits.length > 0 && habits.every((h) => h.logs.includes(todayYmd))) {
            notifySafe('今日の習慣コンプリート！', 'すべての習慣を達成しました！', { silent: true });
          }
        }
      }

      function commitEdit(habit, cardEl) {
        const nextNameEl = cardEl.querySelector('[data-edit="name"]');
        const nextName = nextNameEl ? nextNameEl.value.trim().slice(0, 40) : '';
        if (!nextName) {
          nextNameEl?.focus();
          return;
        }
        habit.name = nextName;
        const iconSel = cardEl.querySelector('[data-edit="icon"]');
        if (iconSel && iconSel.value) habit.icon = iconSel.value;
        const nextColor = cardEl.dataset.editColor;
        if (COLOR_PRESETS.includes(nextColor)) habit.color = nextColor;
        const targetSel = cardEl.querySelector('[data-edit="target"]');
        habit.targetPerWeek = clampVal(Math.round(Number(targetSel?.value) || 7), 1, 7);
        saveHabits(habits);
        editingId = null;
        render();
      }

      function render() {
        if (isClosed) return;
        const prevScrollTop = listEl.scrollTop;
        const todayYmd = getTodayYMD();
        lastRenderedYmd = todayYmd;
        const todayDt = ymdToDate(todayYmd);
        dateLabelEl.textContent = `${todayDt.getMonth() + 1}月${todayDt.getDate()}日（${WEEKDAYS[todayDt.getDay()]}）`;

        const total = habits.length;
        const todayDone = habits.filter((h) => h.logs.includes(todayYmd)).length;
        const pct = total > 0 ? Math.round((todayDone / total) * 100) : 0;
        todayLabelEl.textContent = `今日の達成: ${todayDone} / ${total}（${pct}%）`;
        barFillEl.style.width = `${pct}%`;

        body.querySelectorAll('[data-view]').forEach((btn) => {
          const active = btn.dataset.view === viewMode;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        const recent7 = getRecentDates(7);
        const recent28 = getRecentDates(28);
        let bestOverall = 0;

        if (total === 0) {
          listEl.innerHTML = `<div class="yhab-empty">まだ習慣が登録されていません。<br>上のフォームから毎日続けたいことを追加してみよう！</div>`;
          footLeftEl.textContent = '登録数: 0 件';
          footRightEl.textContent = '';
          return;
        }

        listEl.innerHTML = habits
          .map((h) => {
            const logSet = new Set(h.logs);
            const st = calcStreaks(h.logs, todayYmd);
            if (st.best > bestOverall) bestOverall = st.best;
            const done7 = recent7.reduce((acc, d) => acc + (logSet.has(d.ymd) ? 1 : 0), 0);
            const goalMet = done7 >= h.targetPerWeek;
            const isTodayDone = logSet.has(todayYmd);
            const fgColor = getContrastText(h.color);

            if (editingId === h.id) {
              return `
                <div class="yhab-card" data-id="${esc(h.id)}" data-edit-color="${esc(h.color)}">
                  <div class="yhab-row">
                    <select class="yhab-select" data-edit="icon" aria-label="アイコン">
                      ${ICON_PRESETS.map(
                        (ic) => `<option value="${ic}" ${ic === h.icon ? 'selected' : ''}>${ic}</option>`
                      ).join('')}
                    </select>
                    <input type="text" class="yhab-input yhab-name-input" data-edit="name" value="${esc(h.name)}" maxlength="40" aria-label="習慣名" />
                  </div>
                  <div class="yhab-row" style="justify-content:space-between">
                    <div class="yhab-swatches" role="radiogroup" aria-label="カラー選択">
                      ${COLOR_PRESETS.map(
                        (c, idx) =>
                          `<button type="button" class="yhab-swatch ${c === h.color ? 'is-active' : ''}" data-edit-swatch="${c}" style="background:${c}" role="radio" aria-checked="${c === h.color ? 'true' : 'false'}" aria-label="色 ${idx + 1}"></button>`
                      ).join('')}
                    </div>
                    <select class="yhab-select" data-edit="target" aria-label="週間目標">
                      ${[7, 6, 5, 4, 3, 2, 1]
                        .map(
                          (n) =>
                            `<option value="${n}" ${n === h.targetPerWeek ? 'selected' : ''}>週${n}回</option>`
                        )
                        .join('')}
                    </select>
                  </div>
                  <div class="yhab-row" style="justify-content:flex-end">
                    <button type="button" class="yhab-btn" data-act="cancel">キャンセル</button>
                    <button type="button" class="yhab-btn is-primary" data-act="save">保存</button>
                  </div>
                </div>
              `;
            }

            const calendarHtml =
              viewMode === 'week'
                ? `<div class="yhab-week">
                    ${recent7
                      .map((d) => {
                        const done = logSet.has(d.ymd);
                        return `
                          <button type="button"
                            class="yhab-day-btn ${done ? 'is-done' : ''} ${d.isToday ? 'is-today' : ''}"
                            data-act="toggle" data-date="${d.ymd}"
                            style="${done ? `background:${h.color};color:${fgColor}` : ''}"
                            aria-pressed="${done ? 'true' : 'false'}"
                            title="${d.month}/${d.day}（${d.weekday}）${done ? ' 達成済み' : ' 未達成'}">
                            <span>${d.weekday}</span>
                            <span>${d.day}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>`
                : `<div class="yhab-heat-wrap">
                    <div class="yhab-heat">
                      ${recent28
                        .map((d) => {
                          const done = logSet.has(d.ymd);
                          return `
                            <button type="button"
                              class="yhab-heat-cell ${done ? 'is-done' : ''} ${d.isToday ? 'is-today' : ''}"
                              data-act="toggle" data-date="${d.ymd}"
                              style="${done ? `background:${h.color}` : ''}"
                              aria-pressed="${done ? 'true' : 'false'}"
                              title="${d.month}/${d.day}（${d.weekday}）${done ? ' 達成済み' : ' 未達成'}"
                              aria-label="${d.month}月${d.day}日"></button>
                          `;
                        })
                        .join('')}
                    </div>
                    <div class="yhab-heat-legend">
                      <span>${recent28[0].month}/${recent28[0].day}（28日前）</span>
                      <span>今日（${recent28[27].month}/${recent28[27].day}）</span>
                    </div>
                  </div>`;

            const isConfirming = deleteConfirmId === h.id;

            return `
              <div class="yhab-card" data-id="${esc(h.id)}">
                <div class="yhab-card-head">
                  <span class="yhab-icon" style="background:${h.color};color:${fgColor}">${esc(h.icon)}</span>
                  <div class="yhab-info">
                    <div class="yhab-name" title="${esc(h.name)}">${esc(h.name)}</div>
                    <div class="yhab-meta">
                      <span class="yhab-badge ${st.current > 0 ? 'is-streak' : ''}">🔥 ${st.current}日連続</span>
                      <span class="yhab-badge ${goalMet ? 'is-goal' : ''}">直近7日: ${done7}/${h.targetPerWeek}</span>
                      <span>最長 ${st.best}日 / 累計 ${st.total}回</span>
                    </div>
                  </div>
                  <div class="yhab-head-actions">
                    <button type="button"
                      class="yhab-today-btn ${isTodayDone ? 'is-done' : ''}"
                      data-act="toggle" data-date="${todayYmd}"
                      aria-pressed="${isTodayDone ? 'true' : 'false'}"
                      style="${isTodayDone ? `background:${h.color};color:${fgColor}` : ''}">
                      ${isTodayDone ? '✓ 達成' : '今日 ✓'}
                    </button>
                    <button type="button" class="yhab-icon-btn" data-act="edit" title="編集" aria-label="編集">✎</button>
                    <button type="button"
                      class="yhab-icon-btn is-del ${isConfirming ? 'is-confirm' : ''}"
                      data-act="delete"
                      title="${isConfirming ? 'もう一度押して削除' : '削除'}"
                      aria-label="${isConfirming ? '削除を確定' : '削除'}">${isConfirming ? '削除?' : '×'}</button>
                  </div>
                </div>
                ${calendarHtml}
              </div>
            `;
          })
          .join('');

        footLeftEl.textContent = `登録数: ${total} 件`;
        footRightEl.textContent = `全体最長記録: ${bestOverall} 日連続`;
        listEl.scrollTop = prevScrollTop;

        if (editingId) {
          const card = Array.from(listEl.querySelectorAll('.yhab-card')).find((el) => el.dataset.id === editingId);
          const editName = card?.querySelector('[data-edit="name"]');
          if (editName) {
            editName.focus();
            editName.setSelectionRange(editName.value.length, editName.value.length);
          }
        }
      }

      colorsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-color]');
        if (!btn) return;
        selectedColor = btn.dataset.color;
        colorsEl.querySelectorAll('.yhab-swatch').forEach((sw) => {
          const active = sw.dataset.color === selectedColor;
          sw.classList.toggle('is-active', active);
          sw.setAttribute('aria-checked', active ? 'true' : 'false');
        });
      });

      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = nameInput.value.trim().slice(0, 40);
        if (!name) {
          nameInput.focus();
          return;
        }
        habits.unshift({
          id: makeId(),
          name,
          icon: iconInput.value || ICON_PRESETS[0],
          color: selectedColor,
          targetPerWeek: clampVal(Math.round(Number(targetInput.value) || 7), 1, 7),
          logs: [],
          createdAt: Date.now(),
        });
        saveHabits(habits);
        nameInput.value = '';
        nameInput.focus();
        clearDeleteConfirm();
        render();
      });

      body.querySelectorAll('[data-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.view;
          render();
        });
      });

      listEl.addEventListener('click', (e) => {
        const editSwatch = e.target.closest('[data-edit-swatch]');
        if (editSwatch) {
          const card = editSwatch.closest('.yhab-card');
          if (!card) return;
          const nextColor = editSwatch.dataset.editSwatch;
          if (!COLOR_PRESETS.includes(nextColor)) return;
          card.dataset.editColor = nextColor;
          card.querySelectorAll('[data-edit-swatch]').forEach((sw) => {
            const active = sw.dataset.editSwatch === nextColor;
            sw.classList.toggle('is-active', active);
            sw.setAttribute('aria-checked', active ? 'true' : 'false');
          });
          return;
        }

        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const card = btn.closest('.yhab-card');
        if (!card) return;
        const id = card.dataset.id;
        const habit = habits.find((h) => h.id === id);
        if (!habit) return;
        const act = btn.dataset.act;

        if (act === 'toggle') {
          const ymd = btn.dataset.date;
          if (!isValidYMD(ymd)) return;
          toggleLog(habit, ymd);
          clearDeleteConfirm();
          render();
        } else if (act === 'edit') {
          clearDeleteConfirm();
          editingId = id;
          render();
        } else if (act === 'cancel') {
          editingId = null;
          render();
        } else if (act === 'save') {
          commitEdit(habit, card);
        } else if (act === 'delete') {
          if (deleteConfirmId !== id) {
            clearDeleteConfirm();
            deleteConfirmId = id;
            render();
            deleteTimer = setTimeout(() => {
              clearDeleteConfirm();
              if (!isClosed) render();
            }, 3000);
            return;
          }
          habits = habits.filter((h) => h.id !== id);
          if (editingId === id) editingId = null;
          clearDeleteConfirm();
          saveHabits(habits);
          render();
        }
      });

      listEl.addEventListener('keydown', (e) => {
        if (!editingId || e.isComposing || e.keyCode === 229) return;
        const card = e.target.closest('.yhab-card');
        if (!card) return;
        const habit = habits.find((h) => h.id === editingId);
        if (!habit) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          editingId = null;
          render();
        } else if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
          e.preventDefault();
          commitEdit(habit, card);
        }
      });

      // 日付またぎ自動更新
      const checkDateRollover = () => {
        if (isClosed) return;
        if (getTodayYMD() !== lastRenderedYmd && !editingId) {
          render();
        }
      };
      const dateCheckTimer = setInterval(checkDateRollover, 60000);
      const onVisibilityChange = () => {
        if (!document.hidden) checkDateRollover();
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          clearDeleteConfirm();
          clearInterval(dateCheckTimer);
          document.removeEventListener('visibilitychange', onVisibilityChange);
        });
      }

      render();
    },
  });
})();