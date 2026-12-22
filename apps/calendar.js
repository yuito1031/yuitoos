/* ===== YuitoOS App: Calendar ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-calendar-style';
  const STORAGE_KEY = 'calendar_events';

  const EVENT_COLORS = [
    { id: 'cyan', label: 'シアン', hex: '#06b6d4' },
    { id: 'emerald', label: 'グリーン', hex: '#10b981' },
    { id: 'purple', label: 'パープル', hex: '#7c3aed' },
    { id: 'amber', label: 'アンバー', hex: '#f59e0b' },
    { id: 'rose', label: 'ローズ', hex: '#f43f5e' },
  ];

  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
  const UPCOMING_LIMIT = 50;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ycal-wrap, .ycal-wrap * {
        box-sizing: border-box;
      }
      .ycal-wrap {
        container-type: inline-size;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      .ycal-app {
        display: grid;
        grid-template-columns: 1fr 276px;
        height: 100%;
        overflow: hidden;
        color: var(--text);
        font-size: 13px;
      }
      .ycal-left {
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
        min-height: 0;
      }
      .ycal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ycal-month {
        font-size: 18px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .ycal-nav {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ycal-btn {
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
      .ycal-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ycal-btn.is-primary {
        border: none;
        background: var(--accent-gradient);
        color: #fff;
      }
      .ycal-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.42);
      }
      [data-theme="light"] .ycal-btn.is-danger {
        color: #dc2626;
      }
      .ycal-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .ycal-weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        text-align: center;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ycal-weekdays span:first-child { color: #f87171; }
      .ycal-weekdays span:last-child { color: #38bdf8; }
      [data-theme="light"] .ycal-weekdays span:first-child { color: #dc2626; }
      [data-theme="light"] .ycal-weekdays span:last-child { color: #0284c7; }
      .ycal-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        grid-template-rows: repeat(6, 1fr);
        gap: 5px;
        min-height: 0;
      }
      .ycal-day {
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 6px 5px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        min-height: 0;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ycal-day:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ycal-day.is-other {
        opacity: 0.42;
      }
      .ycal-day.is-sun .ycal-day-num { color: #f87171; }
      .ycal-day.is-sat .ycal-day-num { color: #38bdf8; }
      [data-theme="light"] .ycal-day.is-sun .ycal-day-num { color: #dc2626; }
      [data-theme="light"] .ycal-day.is-sat .ycal-day-num { color: #0284c7; }
      .ycal-day.is-today {
        border-color: var(--accent-cyan);
        background: rgba(6, 182, 212, 0.14);
      }
      .ycal-day.is-selected {
        border-color: var(--accent-cyan);
        box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.36);
      }
      .ycal-day-num {
        font-size: 13px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .ycal-dots {
        display: flex;
        align-items: center;
        gap: 3px;
        min-height: 8px;
      }
      .ycal-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
      }
      .ycal-more {
        font-size: 9px;
        color: var(--text-muted);
      }
      .ycal-side {
        border-left: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        overflow-y: auto;
      }
      .ycal-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        padding: 3px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ycal-tab {
        border: none;
        border-radius: 8px;
        padding: 6px 0;
        background: transparent;
        color: var(--text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .ycal-tab.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .ycal-date-head {
        font-size: 14px;
        font-weight: 700;
      }
      .ycal-ev-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ycal-ev-card {
        border: 1px solid var(--border);
        border-left-width: 4px;
        border-radius: 11px;
        background: var(--input-bg);
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ycal-ev-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .ycal-ev-top strong {
        font-size: 12px;
        word-break: break-word;
      }
      .ycal-ev-time {
        font-size: 10px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }
      .ycal-ev-note {
        font-size: 11px;
        color: var(--text-muted);
        white-space: pre-wrap;
        word-break: break-word;
      }
      .ycal-ev-actions {
        display: flex;
        gap: 5px;
        justify-content: flex-end;
      }
      .ycal-form {
        margin-top: auto;
        padding-top: 10px;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ycal-input,
      .ycal-textarea {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12px;
        outline: none;
        font-family: inherit;
      }
      .ycal-input:focus,
      .ycal-textarea:focus {
        border-color: var(--accent-cyan);
      }
      .ycal-textarea {
        resize: vertical;
        min-height: 52px;
      }
      .ycal-colors {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .ycal-cbtn {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
      }
      .ycal-cbtn.is-active {
        border-color: #fff;
        box-shadow: 0 0 0 2px var(--accent-cyan);
      }
      [data-theme="light"] .ycal-cbtn.is-active {
        border-color: #0f172a;
        box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.55);
      }
      .ycal-empty {
        font-size: 12px;
        color: var(--text-muted);
        padding: 14px 4px;
        text-align: center;
      }
      .ycal-up-item {
        width: 100%;
        border: 1px solid var(--border);
        border-left-width: 4px;
        border-radius: 11px;
        background: var(--input-bg);
        color: var(--text);
        padding: 8px 10px;
        text-align: left;
        cursor: pointer;
        word-break: break-word;
      }
      .ycal-up-item:hover {
        background: var(--hover);
      }
      @container (max-width: 600px) {
        .ycal-app {
          grid-template-columns: 1fr;
          grid-template-rows: minmax(210px, 1fr) minmax(190px, 46%);
        }
        .ycal-side {
          border-left: none;
          border-top: 1px solid var(--border);
        }
      }
    `;
    document.head.appendChild(style);
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  const toDateKey = (y, m0, d) => `${y}-${pad2(m0 + 1)}-${pad2(d)}`;

  function getTodayKey() {
    const d = new Date();
    return toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function isValidDateKey(key) {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function parseDateKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function formatJpDate(key) {
    const d = parseDateKey(key);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WEEKDAYS[d.getDay()]}）`;
  }

  function colorHex(id) {
    return EVENT_COLORS.find((c) => c.id === id)?.hex || EVENT_COLORS[0].hex;
  }

  function loadEvents() {
    const raw = OS.storage.get(STORAGE_KEY, {});
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const key of Object.keys(raw)) {
      if (!isValidDateKey(key) || !Array.isArray(raw[key])) continue;
      const list = raw[key]
        .filter((ev) => ev && typeof ev === 'object' && typeof ev.title === 'string' && ev.title.trim())
        .map((ev, idx) => ({
          id: typeof ev.id === 'string' && ev.id ? ev.id : `ev_${key}_${idx}`,
          title: ev.title.trim().slice(0, 60),
          time: typeof ev.time === 'string' && /^\d{2}:\d{2}$/.test(ev.time) ? ev.time : '',
          color: EVENT_COLORS.some((c) => c.id === ev.color) ? ev.color : 'cyan',
          note: typeof ev.note === 'string' ? ev.note.slice(0, 400) : '',
        }));
      if (list.length > 0) out[key] = list;
    }
    return out;
  }

  function saveEvents(map) {
    OS.storage.set(STORAGE_KEY, map);
    window.dispatchEvent(new CustomEvent('yuitoos:calendar-change'));
  }

  function sortDayEvents(list) {
    return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
      if (!a.time && b.time) return -1;
      if (a.time && !b.time) return 1;
      return (a.time || '').localeCompare(b.time || '');
    });
  }

  OS.registerApp({
    id: 'calendar',
    title: 'カレンダー',
    description: '月間カレンダー・日付ごとの予定メモ管理',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    accent: 'linear-gradient(135deg, #f43f5e, #7c3aed)',
    width: 780,
    height: 520,
    minWidth: 460,
    minHeight: 380,
    order: 96,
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

      let selectedKey = isValidDateKey(ctx.options?.date) ? ctx.options.date : getTodayKey();
      const selDateObj = parseDateKey(selectedKey);
      let viewYear = selDateObj.getFullYear();
      let viewMonth = selDateObj.getMonth();
      let sideTab = 'day'; // 'day' | 'upcoming'
      let editingId = null;
      let pickColor = 'cyan';
      let confirmDelId = null;
      let confirmTimer = null;
      let isSelfSaving = false;

      body.innerHTML = `
        <div class="ycal-wrap">
          <div class="ycal-app">
            <section class="ycal-left">
              <div class="ycal-head">
                <div class="ycal-month" id="ycal-month"></div>
                <div class="ycal-nav">
                  <button type="button" class="ycal-btn" id="ycal-prev" aria-label="前の月">◀</button>
                  <button type="button" class="ycal-btn" id="ycal-today">今日</button>
                  <button type="button" class="ycal-btn" id="ycal-next" aria-label="次の月">▶</button>
                </div>
              </div>
              <div class="ycal-weekdays">
                ${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}
              </div>
              <div class="ycal-grid" id="ycal-grid"></div>
            </section>

            <aside class="ycal-side">
              <div class="ycal-tabs">
                <button type="button" class="ycal-tab is-active" data-tab="day">選択日の予定</button>
                <button type="button" class="ycal-tab" data-tab="upcoming">今後の予定</button>
              </div>
              <div id="ycal-side-body" style="display:flex;flex-direction:column;gap:10px;flex:1;min-height:0"></div>
            </aside>
          </div>
        </div>
      `;

      const monthEl = body.querySelector('#ycal-month');
      const gridEl = body.querySelector('#ycal-grid');
      const sideBodyEl = body.querySelector('#ycal-side-body');

      function commitEvents(map) {
        isSelfSaving = true;
        try {
          saveEvents(map);
        } finally {
          isSelfSaving = false;
        }
      }

      function resetEditState() {
        editingId = null;
        clearTimeout(confirmTimer);
        confirmDelId = null;
      }

      function syncDeleteButtons() {
        sideBodyEl.querySelectorAll('[data-del]').forEach((btn) => {
          const active = confirmDelId === btn.dataset.del;
          btn.classList.toggle('is-confirm', active);
          btn.classList.toggle('is-danger', !active);
          btn.textContent = active ? '削除確定' : '削除';
        });
      }

      function renderGrid() {
        const events = loadEvents();
        const todayKey = getTodayKey();
        monthEl.textContent = `${viewYear}年 ${viewMonth + 1}月`;

        const firstDay = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

        const cells = [];
        for (let i = 0; i < 42; i++) {
          let y = viewYear;
          let m = viewMonth;
          let d = 0;
          let other = false;

          if (i < firstDay) {
            d = prevMonthDays - firstDay + i + 1;
            m -= 1;
            if (m < 0) { m = 11; y -= 1; }
            other = true;
          } else if (i >= firstDay + daysInMonth) {
            d = i - (firstDay + daysInMonth) + 1;
            m += 1;
            if (m > 11) { m = 0; y += 1; }
            other = true;
          } else {
            d = i - firstDay + 1;
          }

          const key = toDateKey(y, m, d);
          const dow = i % 7;
          const dayEvents = sortDayEvents(events[key]);
          const dotsHtml =
            dayEvents
              .slice(0, 3)
              .map((ev) => `<span class="ycal-dot" style="background:${colorHex(ev.color)}"></span>`)
              .join('') +
            (dayEvents.length > 3 ? `<span class="ycal-more">+${dayEvents.length - 3}</span>` : '');
          const tooltip = dayEvents.length
            ? dayEvents.map((ev) => `${ev.time ? `${ev.time} ` : ''}${ev.title}`).join('\n')
            : '';

          cells.push(`
            <button
              type="button"
              class="ycal-day ${other ? 'is-other' : ''} ${dow === 0 ? 'is-sun' : ''} ${dow === 6 ? 'is-sat' : ''} ${key === todayKey ? 'is-today' : ''} ${key === selectedKey ? 'is-selected' : ''}"
              data-key="${key}"
              data-y="${y}"
              data-m="${m}"
              ${tooltip ? `title="${esc(tooltip)}"` : ''}
            >
              <span class="ycal-day-num">${d}</span>
              <span class="ycal-dots">${dotsHtml}</span>
            </button>
          `);
        }

        gridEl.innerHTML = cells.join('');
        gridEl.querySelectorAll('[data-key]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedKey = btn.dataset.key;
            viewYear = Number(btn.dataset.y);
            viewMonth = Number(btn.dataset.m);
            sideTab = 'day';
            resetEditState();
            render();
          });
        });
      }

      function renderSide({ focusTitle = false } = {}) {
        body.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === sideTab));
        const events = loadEvents();

        if (sideTab === 'upcoming') {
          const curToday = getTodayKey();
          const upcoming = [];
          Object.keys(events)
            .filter((k) => k >= curToday)
            .sort()
            .forEach((k) => {
              sortDayEvents(events[k]).forEach((ev) => {
                upcoming.push({ dateKey: k, ev });
              });
            });

          if (upcoming.length === 0) {
            sideBodyEl.innerHTML = '<div class="ycal-empty">今後の予定はありません</div>';
            return;
          }

          const visible = upcoming.slice(0, UPCOMING_LIMIT);
          const restCount = upcoming.length - visible.length;

          sideBodyEl.innerHTML = `
            <div class="ycal-ev-list">
              ${visible
                .map(
                  ({ dateKey, ev }) => `
                  <button type="button" class="ycal-up-item" style="border-left-color:${colorHex(ev.color)}" data-jump="${esc(dateKey)}">
                    <div class="ycal-ev-time">${esc(formatJpDate(dateKey))}${ev.time ? ` ・ ${esc(ev.time)}` : ''}</div>
                    <strong style="font-size:12px">${esc(ev.title)}</strong>
                  </button>`
                )
                .join('')}
              ${restCount > 0 ? `<div class="ycal-empty" style="padding:6px 4px">他 ${restCount} 件の予定があります</div>` : ''}
            </div>
          `;
          sideBodyEl.querySelectorAll('[data-jump]').forEach((btn) => {
            btn.addEventListener('click', () => {
              selectedKey = btn.dataset.jump;
              const obj = parseDateKey(selectedKey);
              viewYear = obj.getFullYear();
              viewMonth = obj.getMonth();
              sideTab = 'day';
              resetEditState();
              render();
            });
          });
          return;
        }

        const dayList = sortDayEvents(events[selectedKey]);
        const editingEv = editingId ? dayList.find((e) => e.id === editingId) : null;
        if (editingId && !editingEv) editingId = null;
        if (editingEv) pickColor = editingEv.color || 'cyan';

        sideBodyEl.innerHTML = `
          <div class="ycal-date-head">${esc(formatJpDate(selectedKey))}</div>
          <div class="ycal-ev-list">
            ${
              dayList.length === 0
                ? '<div class="ycal-empty">この日の予定はまだありません</div>'
                : dayList
                    .map(
                      (ev) => `
                      <div class="ycal-ev-card" style="border-left-color:${colorHex(ev.color)}">
                        <div class="ycal-ev-top">
                          <strong>${esc(ev.title)}</strong>
                          <span class="ycal-ev-time">${esc(ev.time || '終日')}</span>
                        </div>
                        ${ev.note ? `<div class="ycal-ev-note">${esc(ev.note)}</div>` : ''}
                        <div class="ycal-ev-actions">
                          <button type="button" class="ycal-btn" data-edit="${esc(ev.id)}">編集</button>
                          <button type="button" class="ycal-btn ${confirmDelId === ev.id ? 'is-confirm' : 'is-danger'}" data-del="${esc(ev.id)}">
                            ${confirmDelId === ev.id ? '削除確定' : '削除'}
                          </button>
                        </div>
                      </div>`
                    )
                    .join('')
            }
          </div>

          <form class="ycal-form" id="ycal-form" autocomplete="off">
            <strong style="font-size:12px">${editingEv ? '予定を編集' : '新しい予定を追加'}</strong>
            <input id="ycal-title" class="ycal-input" type="text" maxlength="60" placeholder="タイトル（必須）" value="${esc(editingEv?.title || '')}" required />
            <input id="ycal-time" class="ycal-input" type="time" value="${esc(editingEv?.time || '')}" />
            <div class="ycal-colors">
              ${EVENT_COLORS.map(
                (c) => `<button type="button" class="ycal-cbtn ${c.id === pickColor ? 'is-active' : ''}" data-color="${c.id}" style="background:${c.hex}" title="${esc(c.label)}" aria-label="${esc(c.label)}" aria-pressed="${c.id === pickColor ? 'true' : 'false'}"></button>`
              ).join('')}
            </div>
            <textarea id="ycal-note" class="ycal-textarea" maxlength="400" placeholder="メモ（任意）">${esc(editingEv?.note || '')}</textarea>
            <div style="display:flex;gap:6px;justify-content:flex-end">
              ${editingEv ? '<button type="button" class="ycal-btn" id="ycal-cancel-edit">キャンセル</button>' : ''}
              <button type="submit" class="ycal-btn is-primary">${editingEv ? '更新する' : '追加する'}</button>
            </div>
          </form>
        `;

        sideBodyEl.querySelectorAll('[data-color]').forEach((btn) => {
          btn.addEventListener('click', () => {
            pickColor = btn.dataset.color;
            sideBodyEl.querySelectorAll('[data-color]').forEach((b) => {
              const active = b.dataset.color === pickColor;
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
          });
        });

        sideBodyEl.querySelectorAll('[data-edit]').forEach((btn) => {
          btn.addEventListener('click', () => {
            editingId = btn.dataset.edit;
            clearTimeout(confirmTimer);
            confirmDelId = null;
            renderSide({ focusTitle: true });
          });
        });

        sideBodyEl.querySelector('#ycal-cancel-edit')?.addEventListener('click', () => {
          editingId = null;
          renderSide();
        });

        sideBodyEl.querySelectorAll('[data-del]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.del;
            if (confirmDelId !== id) {
              confirmDelId = id;
              syncDeleteButtons();
              clearTimeout(confirmTimer);
              confirmTimer = setTimeout(() => {
                confirmDelId = null;
                syncDeleteButtons();
              }, 3500);
              return;
            }
            clearTimeout(confirmTimer);
            confirmDelId = null;
            const map = loadEvents();
            const nextList = (Array.isArray(map[selectedKey]) ? map[selectedKey] : []).filter((e) => e.id !== id);
            if (nextList.length > 0) map[selectedKey] = nextList;
            else delete map[selectedKey];
            commitEvents(map);
            if (editingId === id) editingId = null;
            render();
          });
        });

        sideBodyEl.querySelector('#ycal-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = sideBodyEl.querySelector('#ycal-title').value.trim();
          const time = sideBodyEl.querySelector('#ycal-time').value;
          const note = sideBodyEl.querySelector('#ycal-note').value.trim();
          if (!title) return;

          const map = loadEvents();
          const list = Array.isArray(map[selectedKey]) ? [...map[selectedKey]] : [];

          if (editingId) {
            const idx = list.findIndex((ev) => ev.id === editingId);
            if (idx >= 0) {
              list[idx] = { ...list[idx], title, time, color: pickColor, note };
            }
            editingId = null;
            OS.notify('予定を更新しました', title, { silent: true });
          } else {
            list.push({
              id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              title,
              time,
              color: pickColor,
              note,
            });
            OS.notify('予定を追加しました', `${formatJpDate(selectedKey)} ${title}`, { silent: true });
          }

          map[selectedKey] = list;
          commitEvents(map);
          render();
        });

        if (focusTitle) {
          const titleEl = sideBodyEl.querySelector('#ycal-title');
          if (titleEl) {
            titleEl.scrollIntoView({ block: 'nearest' });
            titleEl.focus();
          }
        }
      }

      function render() {
        renderGrid();
        renderSide();
      }

      body.querySelector('#ycal-prev').addEventListener('click', () => {
        viewMonth -= 1;
        if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
        renderGrid();
      });

      body.querySelector('#ycal-next').addEventListener('click', () => {
        viewMonth += 1;
        if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
        renderGrid();
      });

      body.querySelector('#ycal-today').addEventListener('click', () => {
        const cur = new Date();
        viewYear = cur.getFullYear();
        viewMonth = cur.getMonth();
        selectedKey = toDateKey(viewYear, viewMonth, cur.getDate());
        sideTab = 'day';
        resetEditState();
        render();
      });

      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sideTab = btn.dataset.tab;
          clearTimeout(confirmTimer);
          confirmDelId = null;
          renderSide();
        });
      });

      const onExternalChange = () => {
        if (isSelfSaving) return;
        render();
      };
      window.addEventListener('yuitoos:calendar-change', onExternalChange);

      ctx.onClose(() => {
        clearTimeout(confirmTimer);
        window.removeEventListener('yuitoos:calendar-change', onExternalChange);
      });

      render();
    },
  });
})();