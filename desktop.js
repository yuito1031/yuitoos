/* ===== YuitoOS Desktop Enhancements (Icons / Widgets / Context Menu / Shortcuts) ===== */
(() => {
  'use strict';

  if (typeof window.OS === 'undefined') return;

  const STYLE_ID = 'yuito-desktop-style';
  const SETTINGS_KEY = 'desktop_settings';
  const MEMO_KEY = 'desktop_memo';
  const SHELF_HEIGHT = 52;

  // デスクトップアイコンだけ隠したいアプリIDがあればここに追加（例: 'yuitoos-vault'）
  const HIDDEN_DESKTOP_APPS = new Set([]);

  const EVENT_HEX = {
    cyan: '#06b6d4',
    emerald: '#10b981',
    purple: '#7c3aed',
    amber: '#f59e0b',
    rose: '#f43f5e',
  };

  // 前面ウィンドウ特定用（os.js の data 属性 + 各アプリ固有ルートクラス）
  const ROOT_CLASS_TO_APP = [
    ['.ys-app', 'settings'],
    ['.yc-app', 'calculator'],
    ['.yn-app', 'notes'],
    ['.yt-app', 'terminal'],
    ['.yp-app', 'paint'],
    ['.ym-app', 'music'],
    ['.yas-app', 'appstore'],
    ['.ysh-app', 'search'],
    ['.yacc-app', 'account'],
    ['.yau-app', 'yuiauth'],
    ['.yv-app', 'yuitoos-vault'],
    ['.yf-app', 'files'],
    ['.ycal-app', 'calendar'],
    ['.yclk-app', 'clock'],
    ['.ypom-app', 'pomodoro'],
    ['.ycnv-app', 'converter'],
    ['.y2k-app', 'game2048'],
    ['.ypwg-app', 'pwgen'],
  ];

  const esc = OS.utils.escapeHtml;
  const pad2 = (n) => String(n).padStart(2, '0');
  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  };

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yd-widgets,
      .yd-widgets *,
      .yd-ctx,
      .yd-ctx *,
      .yd-icons,
      .yd-icons * {
        box-sizing: border-box;
      }
      .yd-widgets {
        position: absolute;
        top: 20px;
        right: 20px;
        width: 248px;
        max-height: calc(100% - 84px);
        overflow-y: auto;
        scrollbar-width: none;
        display: flex;
        flex-direction: column;
        gap: 10px;
        z-index: 1;
        pointer-events: none;
        user-select: none;
      }
      .yd-widgets::-webkit-scrollbar {
        display: none;
      }
      .yd-widgets[hidden] {
        display: none;
      }
      .yd-card {
        pointer-events: auto;
        border-radius: 18px;
        padding: 13px 14px;
        background: rgba(15, 23, 42, 0.56);
        border: 1px solid rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
      }
      [data-theme="light"] .yd-card {
        background: rgba(255, 255, 255, 0.76);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0f172a;
      }
      .yd-clock-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 6px;
      }
      .yd-time {
        font-size: 32px;
        font-weight: 700;
        line-height: 1.05;
        font-variant-numeric: tabular-nums;
      }
      .yd-date {
        font-size: 12px;
        opacity: 0.8;
        cursor: pointer;
      }
      .yd-date:hover {
        text-decoration: underline;
      }
      .yd-icon-btn {
        border: none;
        background: transparent;
        color: inherit;
        opacity: 0.65;
        cursor: pointer;
        padding: 2px 6px;
        border-radius: 8px;
        font-size: 13px;
      }
      .yd-icon-btn:hover {
        opacity: 1;
        background: rgba(148, 163, 184, 0.2);
      }
      .yd-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        opacity: 0.84;
      }
      .yd-link {
        border: none;
        background: transparent;
        color: var(--accent-cyan);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        padding: 0;
      }
      .yd-link:hover {
        text-decoration: underline;
      }
      .yd-ev-list {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .yd-ev-item {
        border: none;
        background: transparent;
        color: inherit;
        width: 100%;
        padding: 3px 4px;
        border-radius: 7px;
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        text-align: left;
        cursor: pointer;
      }
      .yd-ev-item:hover {
        background: rgba(148, 163, 184, 0.16);
      }
      .yd-ev-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .yd-ev-text {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yd-ev-empty {
        font-size: 11px;
        opacity: 0.65;
      }
      .yd-memo {
        width: 100%;
        min-height: 78px;
        max-height: 220px;
        resize: vertical;
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.08);
        color: inherit;
        padding: 8px 9px;
        font-family: inherit;
        font-size: 12px;
        line-height: 1.45;
        outline: none;
        user-select: text;
      }
      [data-theme="light"] .yd-memo {
        background: rgba(255, 255, 255, 0.72);
      }
      .yd-memo:focus {
        border-color: var(--accent-cyan);
      }
      .yd-memo-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 10px;
        opacity: 0.85;
      }
      .yd-ctx {
        position: fixed;
        z-index: 90000;
        min-width: 228px;
        padding: 6px;
        border-radius: 15px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.45);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      [data-theme="light"] .yd-ctx {
        background: rgba(255, 255, 255, 0.95);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0f172a;
      }
      .yd-ctx-item {
        border: none;
        border-radius: 10px;
        background: transparent;
        color: inherit;
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        cursor: pointer;
        text-align: left;
      }
      .yd-ctx-item:hover {
        background: rgba(6, 182, 212, 0.22);
      }
      .yd-ctx-item small {
        font-size: 10px;
        opacity: 0.6;
        font-variant-numeric: tabular-nums;
      }
      .yd-ctx-sep {
        height: 1px;
        margin: 4px 6px;
        background: rgba(148, 163, 184, 0.24);
      }

      /* --- デスクトップアイコン --- */
      .yd-icons {
        position: absolute;
        top: 18px;
        left: 18px;
        right: 284px;
        bottom: 72px;
        display: flex;
        flex-direction: column;
        flex-wrap: wrap;
        align-content: flex-start;
        gap: 6px 8px;
        z-index: 1;
        pointer-events: none;
        user-select: none;
        overflow: hidden;
      }
      .yd-icons.is-widgets-hidden {
        right: 18px;
      }
      .yd-icons[hidden] {
        display: none;
      }
      .yd-icon {
        pointer-events: auto;
        touch-action: manipulation;
        width: 82px;
        padding: 8px 6px 7px;
        border: 1px solid transparent;
        border-radius: 12px;
        background: transparent;
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        text-align: center;
        outline: none;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yd-icon:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.18);
      }
      .yd-icon.is-selected,
      .yd-icon:focus-visible {
        background: rgba(6, 182, 212, 0.28);
        border-color: rgba(6, 182, 212, 0.65);
      }
      [data-theme="light"] .yd-icon {
        color: #0f172a;
      }
      [data-theme="light"] .yd-icon:hover {
        background: rgba(15, 23, 42, 0.08);
        border-color: rgba(15, 23, 42, 0.16);
      }
      [data-theme="light"] .yd-icon.is-selected,
      [data-theme="light"] .yd-icon:focus-visible {
        background: rgba(6, 182, 212, 0.2);
        border-color: rgba(6, 182, 212, 0.68);
      }
      .yd-icon-badge {
        width: 44px;
        height: 44px;
        border-radius: 13px;
        display: grid;
        place-items: center;
        color: #fff;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.32);
        flex-shrink: 0;
      }
      .yd-icon-badge svg {
        width: 24px;
        height: 24px;
      }
      .yd-icon-label {
        font-size: 11px;
        font-weight: 600;
        line-height: 1.25;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.85);
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      [data-theme="light"] .yd-icon-label {
        text-shadow: 0 1px 3px rgba(255, 255, 255, 0.92);
      }

      @media (max-width: 700px) {
        .yd-widgets {
          width: 196px;
          top: 12px;
          right: 12px;
          max-height: calc(100% - 76px);
        }
        .yd-time {
          font-size: 26px;
        }
        .yd-icons {
          top: 12px;
          left: 12px;
          right: 216px;
          bottom: 68px;
        }
      }
      @media (max-width: 520px) {
        .yd-widgets {
          width: 168px;
        }
        .yd-icons {
          right: 184px;
        }
        .yd-icon {
          width: 72px;
          padding: 6px 4px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function loadSettings() {
    const s = OS.storage.get(SETTINGS_KEY, {});
    return {
      showWidgets: s?.showWidgets !== false,
      showIcons: s?.showIcons !== false,
    };
  }

  function saveSettings(s) {
    OS.storage.set(SETTINGS_KEY, s);
  }

  function isLockVisible() {
    const authOv = document.getElementById('yuito-auth-overlay');
    if (authOv && !authOv.classList.contains('is-hiding')) return true;
    const osLock = document.getElementById('lock-screen');
    if (osLock && !osLock.hidden) return true;
    return false;
  }

  function closeOsOverlays() {
    ['launcher', 'quick-settings', 'context-menu'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    document.getElementById('launcher-btn')?.classList.remove('is-open');
    document.getElementById('qs-btn')?.classList.remove('is-open');
  }

  function getFocusedAppId() {
    const win = document.querySelector('.os-window.is-focused');
    if (!win) return null;
    const direct = win.dataset?.app || win.dataset?.appId || win.dataset?.id;
    if (direct) return direct;
    for (const [sel, id] of ROOT_CLASS_TO_APP) {
      if (win.querySelector(sel)) return id;
    }
    return null;
  }

  function createNewNote(title = '新しいメモ', content = '') {
    const raw = OS.storage.get('notes_data', []);
    const list = Array.isArray(raw) ? raw : [];
    const note = {
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title,
      content,
      pinned: false,
      updatedAt: Date.now(),
    };
    list.unshift(note);
    OS.storage.set('notes_data', list);
    OS.storage.set('notes_active', note.id);
    OS.openApp('notes');
    return note;
  }

  function init() {
    if (document.getElementById('yuito-desktop-icons')) return;
    injectStyle();

    const settings = loadSettings();
    const desktop = document.getElementById('desktop');
    const windowLayer = document.getElementById('window-layer');
    if (!desktop) return;

    // ===== 0. デスクトップアイコン =====
    const iconsEl = document.createElement('div');
    iconsEl.id = 'yuito-desktop-icons';
    iconsEl.className = 'yd-icons';
    iconsEl.hidden = !settings.showIcons;
    iconsEl.classList.toggle('is-widgets-hidden', !settings.showWidgets);

    if (windowLayer && windowLayer.parentNode === desktop) {
      desktop.insertBefore(iconsEl, windowLayer);
    } else {
      desktop.appendChild(iconsEl);
    }

    let selectedAppId = null;

    function selectIcon(appId) {
      selectedAppId = appId;
      iconsEl.querySelectorAll('.yd-icon').forEach((btn) => {
        btn.classList.toggle('is-selected', btn.dataset.appId === selectedAppId);
      });
    }

    function renderIcons() {
      const apps = OS.getApps().filter((app) => !HIDDEN_DESKTOP_APPS.has(app.id));
      iconsEl.innerHTML = apps
        .map(
          (app) => `
          <button
            type="button"
            class="yd-icon ${app.id === selectedAppId ? 'is-selected' : ''}"
            data-app-id="${esc(app.id)}"
            title="${esc(app.description || app.title)}"
          >
            <span class="yd-icon-badge" style="background:${app.accent || 'var(--accent-gradient)'}">${app.icon || ''}</span>
            <span class="yd-icon-label">${esc(app.title)}</span>
          </button>`
        )
        .join('');

      iconsEl.querySelectorAll('.yd-icon').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectIcon(btn.dataset.appId);
        });
        btn.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          OS.openApp(btn.dataset.appId);
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            OS.openApp(btn.dataset.appId);
          }
        });
      });
    }

    function setIconsVisible(visible) {
      settings.showIcons = visible;
      saveSettings(settings);
      iconsEl.hidden = !visible;
      if (!visible) selectIcon(null);
    }

    if (typeof OS.on === 'function') {
      OS.on('app:register', renderIcons);
      OS.on('app:unregister', renderIcons);
    }
    renderIcons();

    // ===== 1. デスクトップウィジェット =====
    const widgetsEl = document.createElement('div');
    widgetsEl.id = 'yuito-widgets';
    widgetsEl.className = 'yd-widgets';
    widgetsEl.hidden = !settings.showWidgets;
    widgetsEl.innerHTML = `
      <div class="yd-card">
        <div class="yd-clock-top">
          <div>
            <div class="yd-time" id="yd-time">--:--</div>
            <div class="yd-date" id="yd-date" title="カレンダーを開く"></div>
          </div>
          <button type="button" class="yd-icon-btn" id="yd-hide-widgets" title="ウィジェットを隠す（右クリックで再表示）" aria-label="ウィジェットを隠す">×</button>
        </div>
      </div>

      <div class="yd-card">
        <div class="yd-card-head">
          <span>今日の予定</span>
          <button type="button" class="yd-link" id="yd-open-cal">開く</button>
        </div>
        <div class="yd-ev-list" id="yd-ev-list"></div>
      </div>

      <div class="yd-card">
        <div class="yd-card-head">
          <span>クイックメモ</span>
          <button type="button" class="yd-link" id="yd-to-notes">メモ帳へ</button>
        </div>
        <textarea id="yd-memo" class="yd-memo" placeholder="ちょっとしたメモを書いておけます（自動保存）"></textarea>
        <div class="yd-memo-foot">
          <span id="yd-memo-state">自動保存</span>
          <button type="button" class="yd-link" id="yd-memo-clear" style="color:inherit;opacity:0.7">クリア</button>
        </div>
      </div>
    `;

    if (windowLayer && windowLayer.parentNode === desktop) {
      desktop.insertBefore(widgetsEl, windowLayer);
    } else {
      desktop.appendChild(widgetsEl);
    }

    const timeEl = widgetsEl.querySelector('#yd-time');
    const dateEl = widgetsEl.querySelector('#yd-date');
    const evListEl = widgetsEl.querySelector('#yd-ev-list');
    const memoEl = widgetsEl.querySelector('#yd-memo');
    const memoStateEl = widgetsEl.querySelector('#yd-memo-state');

    let lastDayKey = todayKey();
    let memoTimer = null;

    function updateTodayEvents() {
      const map = OS.storage.get('calendar_events', {});
      const key = todayKey();
      const list = Array.isArray(map?.[key])
        ? [...map[key]].sort((a, b) => {
            if (!a.time && b.time) return -1;
            if (a.time && !b.time) return 1;
            return (a.time || '').localeCompare(b.time || '');
          })
        : [];
      if (list.length === 0) {
        evListEl.innerHTML = '<div class="yd-ev-empty">今日の予定はありません</div>';
        return;
      }
      evListEl.innerHTML =
        list
          .slice(0, 3)
          .map(
            (ev) => `
          <button type="button" class="yd-ev-item" data-cal-open="1">
            <span class="yd-ev-dot" style="background:${EVENT_HEX[ev.color] || EVENT_HEX.cyan}"></span>
            <span class="yd-ev-text">${ev.time ? `${esc(ev.time)} ` : ''}${esc(ev.title)}</span>
          </button>`
          )
          .join('') + (list.length > 3 ? `<div class="yd-ev-empty">ほか ${list.length - 3} 件</div>` : '');
      evListEl.querySelectorAll('[data-cal-open]').forEach((el) => {
        el.addEventListener('click', () => OS.openApp('calendar', { date: key }));
      });
    }

    function updateClock() {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false });
      dateEl.textContent = now.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });
      const curKey = todayKey();
      if (curKey !== lastDayKey) {
        lastDayKey = curKey;
        updateTodayEvents();
      }
    }

    function setWidgetsVisible(visible) {
      settings.showWidgets = visible;
      saveSettings(settings);
      widgetsEl.hidden = !visible;
      iconsEl.classList.toggle('is-widgets-hidden', !visible);
    }

    function saveQuickMemoNow() {
      if (memoTimer) {
        clearTimeout(memoTimer);
        memoTimer = null;
      }
      const ok = OS.storage.set(MEMO_KEY, memoEl.value) !== false;
      memoStateEl.textContent = ok ? '保存済み' : '保存失敗';
    }

    memoEl.value = String(OS.storage.get(MEMO_KEY, '') || '');
    memoEl.addEventListener('input', () => {
      memoStateEl.textContent = '保存中...';
      if (memoTimer) clearTimeout(memoTimer);
      memoTimer = setTimeout(saveQuickMemoNow, 250);
    });
    memoEl.addEventListener('blur', () => {
      if (memoTimer) saveQuickMemoNow();
    });
    window.addEventListener('beforeunload', () => {
      if (memoTimer) saveQuickMemoNow();
    });

    widgetsEl.querySelector('#yd-memo-clear').addEventListener('click', () => {
      if (memoTimer) {
        clearTimeout(memoTimer);
        memoTimer = null;
      }
      memoEl.value = '';
      OS.storage.remove(MEMO_KEY);
      memoStateEl.textContent = 'クリア済み';
    });

    widgetsEl.querySelector('#yd-to-notes').addEventListener('click', () => {
      if (memoTimer) saveQuickMemoNow();
      const text = memoEl.value.trim();
      if (!text) {
        OS.openApp('notes');
        return;
      }
      const firstLine = text.split('\n')[0].replace(/^#+\s*/, '').slice(0, 28) || 'クイックメモ';
      createNewNote(firstLine, text);
      OS.notify('メモ帳へ送りました', firstLine, { silent: true });
    });

    widgetsEl.querySelector('#yd-hide-widgets').addEventListener('click', () => {
      setWidgetsVisible(false);
      OS.notify('ウィジェットを隠しました', 'デスクトップ右クリックで再表示できます', { silent: true });
    });
    dateEl.addEventListener('click', () => OS.openApp('calendar', { date: todayKey() }));
    widgetsEl.querySelector('#yd-open-cal').addEventListener('click', () => OS.openApp('calendar', { date: todayKey() }));

    window.addEventListener('yuitoos:calendar-change', updateTodayEvents);
    if (typeof OS.on === 'function') {
      OS.on('window:close', (win) => {
        if (win?.appId === 'calendar') updateTodayEvents();
      });
    }
    setInterval(updateClock, 1000);
    updateClock();
    updateTodayEvents();

    // ===== 2. デスクトップ右クリックメニュー =====
    let ctxEl = null;

    function closeContextMenu() {
      if (ctxEl) {
        ctxEl.remove();
        ctxEl = null;
      }
    }

    function openContextMenu(clientX, clientY, targetApp = null) {
      closeContextMenu();
      closeOsOverlays();

      const wallpapers = Array.isArray(OS.WALLPAPERS) ? OS.WALLPAPERS : [];
      const curWp = wallpapers.find((w) => w.id === OS.getWallpaper());
      const nextTheme = OS.getTheme() === 'dark' ? 'light' : 'dark';

      const items = [];
      if (targetApp) {
        items.push(
          { label: `「${targetApp.title}」を開く`, hint: 'Enter', icon: '▶️', run: () => OS.openApp(targetApp.id) },
          { sep: true }
        );
      }

      items.push(
        { label: '検索を開く', hint: 'Ctrl+K', icon: '🔍', run: () => OS.openApp('search') },
        {
          label: '新規メモを作成',
          hint: '',
          icon: '📝',
          run: () => {
            createNewNote();
            OS.notify('新規メモを作成しました', 'メモ帳が開いていない場合はそのまま表示されます', { silent: true });
          },
        },
        { label: 'ファイルを開く', hint: 'Alt+F', icon: '📁', run: () => OS.openApp('files') },
        { label: 'カレンダーを開く', hint: 'Alt+C', icon: '📅', run: () => OS.openApp('calendar') },
        { sep: true },
        {
          label: '壁紙を次へ変更',
          hint: curWp ? curWp.name : '',
          icon: '🖼️',
          run: () => {
            if (!wallpapers.length) return;
            const idx = wallpapers.findIndex((w) => w.id === OS.getWallpaper());
            const next = wallpapers[(idx + 1) % wallpapers.length];
            if (next) {
              OS.setWallpaper(next.id);
              OS.notify('壁紙を変更しました', next.name, { silent: true });
            }
          },
        },
        {
          label: nextTheme === 'light' ? 'ライトテーマに切替' : 'ダークテーマに切替',
          hint: '',
          icon: nextTheme === 'light' ? '☀️' : '🌙',
          run: () => OS.setTheme(nextTheme),
        },
        {
          label: settings.showWidgets ? 'ウィジェットを隠す' : 'ウィジェットを表示',
          hint: '',
          icon: '🧩',
          run: () => setWidgetsVisible(!settings.showWidgets),
        },
        {
          label: settings.showIcons ? 'デスクトップアイコンを隠す' : 'デスクトップアイコンを表示',
          hint: '',
          icon: '🖥️',
          run: () => setIconsVisible(!settings.showIcons),
        },
        { sep: true },
        { label: '設定を開く', hint: 'Alt+,', icon: '⚙️', run: () => OS.openApp('settings') },
        { label: '画面をロック', hint: 'Alt+L', icon: '🔒', run: () => OS.lock() },
        { label: '再読み込み', hint: '', icon: '🔄', run: () => location.reload() }
      );

      ctxEl = document.createElement('div');
      ctxEl.id = 'yuito-context-menu';
      ctxEl.className = 'yd-ctx';
      ctxEl.setAttribute('role', 'menu');
      ctxEl.innerHTML = items
        .map((it, i) =>
          it.sep
            ? '<div class="yd-ctx-sep"></div>'
            : `<button type="button" class="yd-ctx-item" role="menuitem" data-cidx="${i}">
                <span>${it.icon} ${esc(it.label)}</span>
                ${it.hint ? `<small>${esc(it.hint)}</small>` : ''}
              </button>`
        )
        .join('');

      ctxEl.style.left = `${clientX}px`;
      ctxEl.style.top = `${clientY}px`;
      document.body.appendChild(ctxEl);

      // 画面端や下のバーからはみ出さないように補正
      const rect = ctxEl.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - SHELF_HEIGHT - rect.height - 8);
      ctxEl.style.left = `${Math.max(8, Math.min(clientX, maxX))}px`;
      ctxEl.style.top = `${Math.max(8, Math.min(clientY, maxY))}px`;

      ctxEl.querySelectorAll('[data-cidx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = items[Number(btn.dataset.cidx)];
          closeContextMenu();
          if (item?.run) item.run();
        });
      });
    }

    desktop.addEventListener('contextmenu', (e) => {
      if (isLockVisible()) return;
      const iconBtn = e.target.closest?.('.yd-icon');
      if (iconBtn) {
        e.preventDefault();
        const appId = iconBtn.dataset.appId;
        selectIcon(appId);
        const app = OS.getApps().find((a) => a.id === appId) || null;
        openContextMenu(e.clientX, e.clientY, app);
        return;
      }
      const isBg =
        e.target === desktop ||
        e.target === windowLayer ||
        e.target?.id === 'snap-preview' ||
        e.target === iconsEl ||
        e.target === widgetsEl;
      if (!isBg) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });

    document.addEventListener('pointerdown', (e) => {
      if (ctxEl && !ctxEl.contains(e.target)) closeContextMenu();
      if (
        e.target === desktop ||
        e.target === windowLayer ||
        e.target?.id === 'snap-preview' ||
        e.target === iconsEl ||
        e.target === widgetsEl
      ) {
        selectIcon(null);
      }
    });
    window.addEventListener('resize', closeContextMenu);

    // ===== 3. グローバルショートカット =====
    document.addEventListener('keydown', (e) => {
      if (isLockVisible() || e.isComposing) return;

      if (e.key === 'Escape') {
        if (ctxEl && ctxEl.isConnected) {
          e.preventDefault();
          closeContextMenu();
          return;
        }
        if (e.target?.closest?.('#launcher, #quick-settings')) return;
        if (!e.defaultPrevented && getFocusedAppId() === 'search') {
          e.preventDefault();
          OS.closeApp('search');
        }
        return;
      }

      // 検索トグル（Ctrl+K / Cmd+K）
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        closeContextMenu();
        if (getFocusedAppId() === 'search') {
          OS.closeApp('search');
        } else {
          OS.openApp('search');
        }
        return;
      }

      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const key = e.key.toLowerCase();

      if (key === 'l') {
        e.preventDefault();
        closeContextMenu();
        OS.lock();
        return;
      }
      if (e.key === ',') {
        e.preventDefault();
        OS.openApp('settings');
        return;
      }
      if (key === 'w') {
        const focusedId = getFocusedAppId();
        if (focusedId) {
          e.preventDefault();
          OS.closeApp(focusedId);
        }
        return;
      }

      // 入力中の誤爆を避ける
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) {
        return;
      }

      if (key === 'n') {
        e.preventDefault();
        OS.openApp('notes');
      } else if (key === 'f') {
        e.preventDefault();
        OS.openApp('files');
      } else if (key === 'c') {
        e.preventDefault();
        OS.openApp('calendar');
      } else if (key === 't') {
        e.preventDefault();
        OS.openApp('terminal');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();