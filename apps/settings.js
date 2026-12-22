/* ===== YuitoOS App: Settings ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-settings-style';
  const STORAGE_SOFT_LIMIT = 5 * 1024 * 1024;

  const STORAGE_LABELS = {
    system_settings: 'システム設定（外観・壁紙・音量・明るさ）',
    auth_account: 'アカウント・ロック設定',
    calc_history: '電卓の計算履歴',
    calc_memory: '電卓のメモリ値',
    notes_data: 'メモのデータ',
    notes_active: 'メモの選択状態',
    paint_data: 'ペイントのデータ',
    music_settings: 'ミュージックの設定',
    terminal_history: 'ターミナルの履歴',
    appstore_installed: 'App Store インストール情報',
    pomodoro_count: 'ポモドーロ完了回数',
    game2048_best: '2048 ベストスコア',
    search_history: '検索履歴',
    calendar_events: 'カレンダーの予定',
    desktop_memo: 'デスクトップ付箋メモ',
    desktop_settings: 'デスクトップ表示設定',
    files_uploads: '追加ファイル（ファイルマネージャー）',
  };

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ys-wrap, .ys-wrap * {
        box-sizing: border-box;
      }
      .ys-wrap [hidden] {
        display: none !important;
      }
      .ys-wrap {
        container-type: inline-size;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      .ys-app {
        display: grid;
        grid-template-columns: 186px minmax(0, 1fr);
        height: 100%;
        min-height: 0;
        overflow: hidden;
        font-size: 13px;
        color: var(--text);
      }
      .ys-sidebar {
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 10px;
        border-right: 1px solid var(--border);
        background: var(--tile-bg);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ys-nav-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        font-family: inherit;
        border-radius: 12px;
        padding: 10px 12px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        font-weight: 500;
        text-align: left;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.14s ease, color 0.14s ease;
      }
      .ys-nav-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ys-nav-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
        font-weight: 600;
      }
      .ys-nav-btn svg {
        width: 17px;
        height: 17px;
        flex-shrink: 0;
      }
      .ys-main {
        min-width: 0;
        min-height: 0;
        padding: 20px 22px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .ys-page-title {
        margin: 0;
        font-size: 19px;
        font-weight: 700;
      }
      .ys-page-desc {
        margin: -10px 0 2px;
        font-size: 12px;
        color: var(--text-muted);
      }
      .ys-card {
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .ys-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .ys-card-title {
        font-size: 13px;
        font-weight: 700;
        margin: 0;
      }
      .ys-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
      }
      .ys-row-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .ys-row-info strong {
        font-size: 13px;
        font-weight: 600;
      }
      .ys-row-info small {
        font-size: 11px;
        color: var(--text-muted);
      }
      .ys-theme-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .ys-theme-card {
        border: 2px solid var(--border);
        border-radius: 14px;
        padding: 12px;
        background: transparent;
        color: var(--text);
        font-family: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 8px;
        text-align: left;
        transition: border-color 0.14s ease, transform 0.12s ease, box-shadow 0.14s ease;
      }
      .ys-theme-card:hover {
        transform: translateY(-1px);
      }
      .ys-theme-card.is-active {
        border-color: var(--accent-cyan);
        box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.28);
      }
      [data-theme="light"] .ys-theme-card.is-active {
        border-color: #0284c7;
        box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.24);
      }
      .ys-theme-preview {
        height: 46px;
        border-radius: 9px;
        border: 1px solid var(--border);
        width: 100%;
      }
      .ys-theme-preview.is-dark {
        background: linear-gradient(135deg, #0b0f19 45%, #1e293b 100%);
      }
      .ys-theme-preview.is-light {
        background: linear-gradient(135deg, #ffffff 45%, #dbeafe 100%);
      }
      .ys-wp-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
        gap: 10px;
      }
      .ys-wp-item {
        border: 2px solid transparent;
        border-radius: 14px;
        padding: 4px;
        background: transparent;
        color: var(--text);
        font-family: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 6px;
        transition: border-color 0.14s ease, transform 0.12s ease;
      }
      .ys-wp-item:hover {
        transform: translateY(-1px);
      }
      .ys-wp-item.is-active {
        border-color: var(--accent-cyan);
      }
      [data-theme="light"] .ys-wp-item.is-active {
        border-color: #0284c7;
      }
      .ys-wp-swatch {
        height: 58px;
        border-radius: 10px;
        width: 100%;
        border: 1px solid rgba(128, 128, 128, 0.18);
      }
      .ys-wp-name {
        font-size: 12px;
        font-weight: 600;
        text-align: center;
        color: var(--text);
      }
      .ys-slider-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        max-width: 220px;
        flex-shrink: 0;
      }
      .ys-slider-wrap input[type="range"] {
        flex: 1;
        min-width: 80px;
        accent-color: var(--accent-cyan);
        cursor: pointer;
      }
      [data-theme="light"] .ys-slider-wrap input[type="range"] {
        accent-color: #0284c7;
      }
      .ys-slider-num {
        width: 40px;
        text-align: right;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .ys-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 7px 14px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .ys-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ys-btn:active {
        transform: scale(0.97);
      }
      .ys-btn.is-sm {
        padding: 5px 11px;
        font-size: 11px;
      }
      .ys-btn.is-primary {
        background: var(--accent-gradient);
        border-color: transparent;
        color: #fff;
      }
      .ys-btn.is-danger {
        border-color: rgba(239, 68, 68, 0.45);
        color: #f87171;
      }
      [data-theme="light"] .ys-btn.is-danger {
        color: #dc2626;
      }
      .ys-btn.is-danger:hover {
        background: rgba(239, 68, 68, 0.14);
      }
      .ys-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .ys-btn:focus-visible,
      .ys-nav-btn:focus-visible,
      .ys-theme-card:focus-visible,
      .ys-wp-item:focus-visible {
        outline: 2px solid var(--accent-cyan);
        outline-offset: 2px;
      }
      .ys-usage-bar {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
        border: 1px solid var(--border);
      }
      .ys-usage-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--accent-gradient);
        transition: width 0.2s ease;
      }
      .ys-usage-fill.is-warn {
        background: linear-gradient(90deg, #f59e0b, #ef4444);
      }
      .ys-storage-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ys-storage-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--input-bg);
      }
      .ys-storage-meta {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .ys-storage-meta strong {
        font-size: 12px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ys-storage-meta small {
        font-size: 11px;
        color: var(--text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .ys-hero {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .ys-hero-logo {
        width: 58px;
        height: 58px;
        border-radius: 16px;
        padding: 8px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid var(--border);
        object-fit: contain;
        flex-shrink: 0;
      }
      [data-theme="light"] .ys-hero-logo {
        background: rgba(15, 23, 42, 0.05);
      }
      .ys-kv-grid {
        display: grid;
        grid-template-columns: minmax(96px, 120px) minmax(0, 1fr);
        gap: 8px 12px;
        font-size: 12px;
        word-break: break-word;
      }
      .ys-kv-key {
        color: var(--text-muted);
      }
      .ys-app-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .ys-chip {
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 11px;
        font-weight: 600;
      }
      @container (max-width: 560px) {
        .ys-app {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto minmax(0, 1fr);
        }
        .ys-sidebar {
          flex-direction: row;
          overflow-x: auto;
          overflow-y: hidden;
          border-right: none;
          border-bottom: 1px solid var(--border);
          padding: 10px 12px;
          gap: 6px;
        }
        .ys-nav-btn {
          white-space: nowrap;
          padding: 8px 11px;
        }
        .ys-main {
          padding: 16px;
        }
      }
      @container (max-width: 440px) {
        .ys-row {
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }
        .ys-slider-wrap {
          max-width: none;
        }
        .ys-storage-item {
          flex-wrap: wrap;
        }
        .ys-kv-grid {
          grid-template-columns: minmax(0, 1fr);
          gap: 2px;
        }
        .ys-kv-key {
          margin-top: 6px;
          font-size: 11px;
        }
        .ys-kv-key:first-child {
          margin-top: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return '0 B';
    if (num < 1024) return `${Math.round(num)} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getKeyBytes(key) {
    try {
      const fullKey = `yuitoos_${key}`;
      const val = localStorage.getItem(fullKey) || '';
      return (fullKey.length + val.length) * 2;
    } catch {
      return 0;
    }
  }

  function getStorageKeys() {
    try {
      if (OS.storage && typeof OS.storage.keys === 'function') {
        const list = OS.storage.keys();
        if (Array.isArray(list)) return list.filter((k) => typeof k === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  }

  function getTotalBytes(keys) {
    try {
      if (OS.storage && typeof OS.storage.usage === 'function') {
        const u = Number(OS.storage.usage());
        if (Number.isFinite(u) && u >= 0) return u;
      }
    } catch {
      // ignore
    }
    return keys.reduce((sum, key) => sum + getKeyBytes(key), 0);
  }

  function dispatchKeySync(key) {
    if (key === 'notes_data' || key === 'notes_active') {
      window.dispatchEvent(new CustomEvent('yuitoos:notes-change'));
    } else if (key === 'calendar_events') {
      window.dispatchEvent(new CustomEvent('yuitoos:calendar-change'));
    }
  }

  const TABS = [
    {
      id: 'appearance',
      label: '外観・壁紙',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.14-.74-.39-1.04-.24-.29-.39-.63-.39-1.04 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-8.92-10-8.92Z"/></svg>',
    },
    {
      id: 'sound',
      label: 'サウンド・画面',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    },
    {
      id: 'storage',
      label: 'ストレージ',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    },
    {
      id: 'about',
      label: 'システム情報',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    },
  ];

  const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

  OS.registerApp({
    id: 'settings',
    title: '設定',
    description: 'テーマ・壁紙・サウンド・ストレージ・システム情報',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    accent: 'linear-gradient(135deg, #475569, #06b6d4)',
    width: 720,
    height: 500,
    minWidth: 420,
    minHeight: 340,
    order: 70,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const requestedTab = ctx && ctx.options ? ctx.options.tab : null;
      let activeTab = VALID_TAB_IDS.has(requestedTab) ? requestedTab : 'appearance';
      let confirmAll = false;
      let confirmKey = null;
      let confirmAllTimer = null;
      let confirmKeyTimer = null;

      body.innerHTML = `
        <div class="ys-wrap">
          <div class="ys-app">
            <nav class="ys-sidebar" aria-label="設定メニュー">
              ${TABS.map(
                (t) => `
                <button type="button" class="ys-nav-btn" data-tab="${t.id}">
                  ${t.icon}
                  <span>${esc(t.label)}</span>
                </button>`
              ).join('')}
            </nav>
            <section class="ys-main"></section>
          </div>
        </div>
      `;

      const sidebarEl = body.querySelector('.ys-sidebar');
      const navBtns = body.querySelectorAll('.ys-nav-btn');
      const mainEl = body.querySelector('.ys-main');

      function getCurrentTheme() {
        return typeof OS.getTheme === 'function' ? OS.getTheme() : 'dark';
      }

      function getCurrentWallpaper() {
        return typeof OS.getWallpaper === 'function' ? OS.getWallpaper() : '';
      }

      function getWallpapers() {
        return Array.isArray(OS.WALLPAPERS) ? OS.WALLPAPERS : [];
      }

      function getRegisteredApps() {
        return typeof OS.getApps === 'function' ? OS.getApps() : [];
      }

      function clearConfirmAll() {
        clearTimeout(confirmAllTimer);
        confirmAllTimer = null;
        confirmAll = false;
      }

      function clearConfirmKey() {
        clearTimeout(confirmKeyTimer);
        confirmKeyTimer = null;
        confirmKey = null;
      }

      function clearAllConfirms() {
        clearConfirmAll();
        clearConfirmKey();
      }

      function updateNav() {
        navBtns.forEach((btn) => {
          const isCurrent = btn.dataset.tab === activeTab;
          btn.classList.toggle('is-active', isCurrent);
          if (isCurrent) btn.setAttribute('aria-current', 'page');
          else btn.removeAttribute('aria-current');
        });
      }

      function syncAppearanceSelection() {
        const theme = getCurrentTheme();
        const wpId = getCurrentWallpaper();
        mainEl.querySelectorAll('[data-theme-set]').forEach((btn) => {
          const active = btn.dataset.themeSet === theme;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        mainEl.querySelectorAll('[data-wp-set]').forEach((btn) => {
          const active = btn.dataset.wpSet === wpId;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function renderAppearance() {
        const theme = getCurrentTheme();
        const wpId = getCurrentWallpaper();
        const wallpapers = getWallpapers();

        mainEl.innerHTML = `
          <h2 class="ys-page-title">外観・壁紙</h2>
          <p class="ys-page-desc">デスクトップの見た目とテーマを切り替えます</p>

          <div class="ys-card">
            <h3 class="ys-card-title">テーマ</h3>
            <div class="ys-theme-grid">
              <button type="button" class="ys-theme-card ${theme === 'dark' ? 'is-active' : ''}" data-theme-set="dark" aria-pressed="${theme === 'dark' ? 'true' : 'false'}">
                <span class="ys-theme-preview is-dark"></span>
                <strong>ダーク</strong>
              </button>
              <button type="button" class="ys-theme-card ${theme === 'light' ? 'is-active' : ''}" data-theme-set="light" aria-pressed="${theme === 'light' ? 'true' : 'false'}">
                <span class="ys-theme-preview is-light"></span>
                <strong>ライト</strong>
              </button>
            </div>
          </div>

          <div class="ys-card">
            <h3 class="ys-card-title">壁紙</h3>
            <div class="ys-wp-grid">
              ${
                wallpapers.length === 0
                  ? '<div style="font-size:12px;color:var(--text-muted)">選択できる壁紙がありません</div>'
                  : wallpapers
                      .map((wp) => {
                        const active = wp.id === wpId;
                        return `
                          <button type="button" class="ys-wp-item ${active ? 'is-active' : ''}" data-wp-set="${esc(wp.id)}" aria-pressed="${active ? 'true' : 'false'}">
                            <span class="ys-wp-swatch" style="background:${esc(wp.preview || 'var(--accent-gradient)')}"></span>
                            <span class="ys-wp-name">${esc(wp.name || wp.id)}</span>
                          </button>`;
                      })
                      .join('')
              }
            </div>
          </div>
        `;
      }

      function syncSoundControls() {
        const vol = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
        const muted = Boolean(OS.state?.muted);
        const bright = typeof OS.state?.brightness === 'number' ? OS.state.brightness : 100;
        const dnd = Boolean(OS.state?.dnd);

        const volRange = mainEl.querySelector('#ys-vol-range');
        const volLabel = mainEl.querySelector('#ys-vol-val');
        if (volRange && document.activeElement !== volRange) volRange.value = String(vol);
        if (volLabel) volLabel.textContent = `${vol}%`;

        const muteStatus = mainEl.querySelector('#ys-mute-status');
        const muteBtn = mainEl.querySelector('#ys-mute-btn');
        if (muteStatus) muteStatus.textContent = muted ? '現在は消音中です' : 'サウンドはオンです';
        if (muteBtn) {
          muteBtn.classList.toggle('is-primary', muted);
          muteBtn.textContent = muted ? 'ミュート解除' : 'ミュートにする';
        }

        const brightRange = mainEl.querySelector('#ys-bright-range');
        const brightLabel = mainEl.querySelector('#ys-bright-val');
        if (brightRange && document.activeElement !== brightRange) brightRange.value = String(bright);
        if (brightLabel) brightLabel.textContent = `${bright}%`;

        const dndStatus = mainEl.querySelector('#ys-dnd-status');
        const dndBtn = mainEl.querySelector('#ys-dnd-toggle');
        if (dndStatus) dndStatus.textContent = dnd ? '通知をサイレント中' : '通常の通知を受信中';
        if (dndBtn) {
          dndBtn.classList.toggle('is-primary', dnd);
          dndBtn.textContent = dnd ? 'オフにする' : 'オンにする';
        }
      }

      function renderSound() {
        const vol = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
        const muted = Boolean(OS.state?.muted);
        const bright = typeof OS.state?.brightness === 'number' ? OS.state.brightness : 100;
        const dnd = Boolean(OS.state?.dnd);

        mainEl.innerHTML = `
          <h2 class="ys-page-title">サウンド・画面</h2>
          <p class="ys-page-desc">音量・画面の明るさ・通知の動作を調整します</p>

          <div class="ys-card">
            <h3 class="ys-card-title">サウンド</h3>
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>システム音量</strong>
                <small>効果音と通知音の大きさを調整</small>
              </div>
              <div class="ys-slider-wrap">
                <input id="ys-vol-range" type="range" min="0" max="100" value="${vol}" />
                <span id="ys-vol-val" class="ys-slider-num">${vol}%</span>
              </div>
            </div>
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>ミュート</strong>
                <small id="ys-mute-status">${muted ? '現在は消音中です' : 'サウンドはオンです'}</small>
              </div>
              <button type="button" id="ys-mute-btn" class="ys-btn ${muted ? 'is-primary' : ''}">
                ${muted ? 'ミュート解除' : 'ミュートにする'}
              </button>
            </div>
          </div>

          <div class="ys-card">
            <h3 class="ys-card-title">画面・通知</h3>
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>画面の明るさ</strong>
                <small>オーバーレイで画面の明暗を調整</small>
              </div>
              <div class="ys-slider-wrap">
                <input id="ys-bright-range" type="range" min="40" max="100" value="${bright}" />
                <span id="ys-bright-val" class="ys-slider-num">${bright}%</span>
              </div>
            </div>
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>集中モード</strong>
                <small id="ys-dnd-status">${dnd ? '通知をサイレント中' : '通常の通知を受信中'}</small>
              </div>
              <button type="button" id="ys-dnd-toggle" class="ys-btn ${dnd ? 'is-primary' : ''}">
                ${dnd ? 'オフにする' : 'オンにする'}
              </button>
            </div>
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>通知のテスト</strong>
                <small>トースト通知とサウンドを確認します</small>
              </div>
              <button type="button" id="ys-test-notify" class="ys-btn">テスト通知を送る</button>
            </div>
          </div>
        `;
      }

      function renderStorage({ preserveScroll = false } = {}) {
        const prevScroll = preserveScroll ? mainEl.scrollTop : 0;
        const rawKeys = getStorageKeys();
        const entries = rawKeys
          .map((key) => ({ key, bytes: getKeyBytes(key) }))
          .sort((a, b) => (b.bytes !== a.bytes ? b.bytes - a.bytes : a.key.localeCompare(b.key)));
        const total = getTotalBytes(rawKeys);
        const pct = Math.min(100, Math.round((total / STORAGE_SOFT_LIMIT) * 1000) / 10);
        const isWarn = pct >= 75;

        mainEl.innerHTML = `
          <h2 class="ys-page-title">ストレージ</h2>
          <p class="ys-page-desc">ブラウザ内（localStorage）に保存されている YuitoOS のデータ</p>

          <div class="ys-card">
            <div class="ys-row">
              <div class="ys-row-info">
                <strong>使用容量</strong>
                <small>${entries.length} 項目・合計 ${formatBytes(total)}（目安 5 MB 中 ${pct}%）</small>
              </div>
              <button type="button" id="ys-reset-all" class="ys-btn ${confirmAll ? 'is-confirm' : 'is-danger'}">
                ${confirmAll ? '本当に全削除して再起動？' : 'すべて初期化'}
              </button>
            </div>
            <div class="ys-usage-bar" aria-hidden="true">
              <div class="ys-usage-fill ${isWarn ? 'is-warn' : ''}" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="ys-card">
            <div class="ys-card-head">
              <h3 class="ys-card-title">保存データ一覧</h3>
              <button type="button" id="ys-refresh-storage" class="ys-btn is-sm">更新</button>
            </div>
            <div class="ys-storage-list">
              ${
                entries.length === 0
                  ? '<div style="font-size:12px;color:var(--text-muted)">保存されているデータはありません</div>'
                  : entries
                      .map(({ key, bytes }) => {
                        const label = STORAGE_LABELS[key] || key;
                        const isConfirming = confirmKey === key;
                        return `
                          <div class="ys-storage-item">
                            <div class="ys-storage-meta">
                              <strong>${esc(label)}</strong>
                              <small>${esc(key)} ・ ${formatBytes(bytes)}</small>
                            </div>
                            <button type="button" class="ys-btn is-sm ${isConfirming ? 'is-confirm' : 'is-danger'}" data-del-key="${esc(key)}">
                              ${isConfirming ? '本当に削除？' : '削除'}
                            </button>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </div>
        `;

        mainEl.scrollTop = prevScroll;
      }

      function renderAbout() {
        const apps = getRegisteredApps();
        const wpId = getCurrentWallpaper();
        const wpName = getWallpapers().find((w) => w && w.id === wpId)?.name || wpId || '—';
        const totalBytes = getTotalBytes(getStorageKeys());

        mainEl.innerHTML = `
          <h2 class="ys-page-title">システム情報</h2>
          <p class="ys-page-desc">YuitoOS の構成と現在の環境情報</p>

          <div class="ys-card">
            <div class="ys-hero">
              <img src="logo.svg" alt="YuitoOS" class="ys-hero-logo" />
              <div class="ys-row-info">
                <strong style="font-size:18px">YuitoOS</strong>
                <small>Chromebook Edition • Modular 1-App-1-File Build</small>
              </div>
            </div>
          </div>

          <div class="ys-card">
            <h3 class="ys-card-title">環境情報</h3>
            <div class="ys-kv-grid">
              <span class="ys-kv-key">画面サイズ</span>
              <span id="ys-viewport-size">${window.innerWidth} × ${window.innerHeight} px</span>
              <span class="ys-kv-key">現在のテーマ</span>
              <span id="ys-about-theme">${getCurrentTheme() === 'light' ? 'ライト' : 'ダーク'}</span>
              <span class="ys-kv-key">現在の壁紙</span>
              <span id="ys-about-wp">${esc(wpName)}</span>
              <span class="ys-kv-key">保存容量</span>
              <span id="ys-about-usage">${formatBytes(totalBytes)}</span>
              <span class="ys-kv-key">登録アプリ数</span>
              <span>${apps.length} 本</span>
            </div>
          </div>

          <div class="ys-card">
            <h3 class="ys-card-title">登録済みアプリ</h3>
            <div class="ys-app-chips">
              ${apps.map((a) => `<span class="ys-chip">${esc(a.title || a.id)} (${esc(a.id)})</span>`).join('')}
            </div>
          </div>
        `;

        const heroLogo = mainEl.querySelector('.ys-hero-logo');
        if (heroLogo) {
          heroLogo.addEventListener('error', () => {
            heroLogo.hidden = true;
          }, { once: true });
        }
      }

      function render({ preserveScroll = false } = {}) {
        const prevScroll = preserveScroll ? mainEl.scrollTop : 0;
        updateNav();
        if (activeTab === 'appearance') renderAppearance();
        else if (activeTab === 'sound') renderSound();
        else if (activeTab === 'storage') renderStorage({ preserveScroll });
        else renderAbout();
        if (activeTab !== 'storage') mainEl.scrollTop = prevScroll;
      }

      // サイドバー切替（イベント委譲）
      sidebarEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        const nextTab = btn.dataset.tab;
        if (!VALID_TAB_IDS.has(nextTab) || nextTab === activeTab) return;
        activeTab = nextTab;
        clearAllConfirms();
        render();
      });

      // メインエリア入力（イベント委譲）
      mainEl.addEventListener('input', (e) => {
        const target = e.target;
        if (target.id === 'ys-vol-range') {
          const val = Number(target.value);
          const label = mainEl.querySelector('#ys-vol-val');
          if (label) label.textContent = `${val}%`;
          if (typeof OS.setVolume === 'function') OS.setVolume(val);
        } else if (target.id === 'ys-bright-range') {
          const val = Number(target.value);
          const label = mainEl.querySelector('#ys-bright-val');
          if (label) label.textContent = `${val}%`;
          if (typeof OS.setBrightness === 'function') OS.setBrightness(val);
        }
      });

      // メインエリアクリック（イベント委譲）
      mainEl.addEventListener('click', (e) => {
        const themeBtn = e.target.closest('[data-theme-set]');
        if (themeBtn) {
          if (typeof OS.setTheme === 'function') OS.setTheme(themeBtn.dataset.themeSet);
          syncAppearanceSelection();
          return;
        }

        const wpBtn = e.target.closest('[data-wp-set]');
        if (wpBtn) {
          if (typeof OS.setWallpaper === 'function') OS.setWallpaper(wpBtn.dataset.wpSet);
          syncAppearanceSelection();
          return;
        }

        if (e.target.closest('#ys-mute-btn')) {
          if (typeof OS.setMuted === 'function') OS.setMuted(!Boolean(OS.state?.muted));
          syncSoundControls();
          return;
        }

        if (e.target.closest('#ys-dnd-toggle')) {
          if (typeof OS.setDnd === 'function') {
            OS.setDnd(!Boolean(OS.state?.dnd));
          } else {
            const qsDnd = document.getElementById('qs-dnd-btn');
            if (qsDnd) qsDnd.click();
          }
          syncSoundControls();
          return;
        }

        if (e.target.closest('#ys-test-notify')) {
          if (typeof OS.notify === 'function') {
            OS.notify('YuitoOS 通知テスト', '通知とサウンドは正常に動作しています。', { force: true });
          }
          return;
        }

        if (e.target.closest('#ys-refresh-storage')) {
          clearAllConfirms();
          renderStorage({ preserveScroll: true });
          return;
        }

        const delBtn = e.target.closest('[data-del-key]');
        if (delBtn) {
          const key = delBtn.dataset.delKey;
          clearConfirmAll();
          if (confirmKey !== key) {
            clearConfirmKey();
            confirmKey = key;
            renderStorage({ preserveScroll: true });
            confirmKeyTimer = setTimeout(() => {
              confirmKey = null;
              if (activeTab === 'storage') renderStorage({ preserveScroll: true });
            }, 4000);
            return;
          }
          clearConfirmKey();
          try {
            OS.storage.remove(key);
          } catch {
            if (typeof OS.notify === 'function') {
              OS.notify('削除に失敗しました', key, { silent: true });
            }
            renderStorage({ preserveScroll: true });
            return;
          }
          dispatchKeySync(key);
          if (typeof OS.notify === 'function') {
            OS.notify('データを削除しました', STORAGE_LABELS[key] || key, { silent: true });
          }
          renderStorage({ preserveScroll: true });
          return;
        }

        if (e.target.closest('#ys-reset-all')) {
          clearConfirmKey();
          if (!confirmAll) {
            confirmAll = true;
            renderStorage({ preserveScroll: true });
            clearTimeout(confirmAllTimer);
            confirmAllTimer = setTimeout(() => {
              confirmAll = false;
              if (activeTab === 'storage') renderStorage({ preserveScroll: true });
            }, 4000);
            return;
          }
          clearConfirmAll();
          getStorageKeys().forEach((k) => {
            try {
              OS.storage.remove(k);
            } catch {
              // ignore
            }
          });
          window.dispatchEvent(new CustomEvent('yuitoos:notes-change'));
          window.dispatchEvent(new CustomEvent('yuitoos:calendar-change'));
          location.reload();
        }
      });

      const onResize = () => {
        if (activeTab !== 'about') return;
        const sizeEl = mainEl.querySelector('#ys-viewport-size');
        if (sizeEl) sizeEl.textContent = `${window.innerWidth} × ${window.innerHeight} px`;
      };

      const onStorageExternal = () => {
        if (activeTab === 'storage' && !confirmAll && !confirmKey) {
          renderStorage({ preserveScroll: true });
        } else if (activeTab === 'about') {
          const usageEl = mainEl.querySelector('#ys-about-usage');
          if (usageEl) usageEl.textContent = formatBytes(getTotalBytes(getStorageKeys()));
        }
      };

      const subscribe = (event, handler) => {
        if (typeof OS.on !== 'function') return null;
        return OS.on(event, handler);
      };

      // クイック設定など外部での変更をリアルタイム同期
      const unsubs = [
        subscribe('theme:change', () => {
          if (activeTab === 'appearance') syncAppearanceSelection();
          else if (activeTab === 'about') {
            const el = mainEl.querySelector('#ys-about-theme');
            if (el) el.textContent = getCurrentTheme() === 'light' ? 'ライト' : 'ダーク';
          }
        }),
        subscribe('wallpaper:change', () => {
          if (activeTab === 'appearance') syncAppearanceSelection();
          else if (activeTab === 'about') {
            const el = mainEl.querySelector('#ys-about-wp');
            const wpId = getCurrentWallpaper();
            const wpName = getWallpapers().find((w) => w && w.id === wpId)?.name || wpId || '—';
            if (el) el.textContent = wpName;
          }
        }),
        subscribe('volume:change', () => {
          if (activeTab === 'sound') syncSoundControls();
        }),
        subscribe('mute:change', () => {
          if (activeTab === 'sound') syncSoundControls();
        }),
        subscribe('brightness:change', () => {
          if (activeTab === 'sound') syncSoundControls();
        }),
        subscribe('dnd:change', () => {
          if (activeTab === 'sound') syncSoundControls();
        }),
        subscribe('app:register', () => {
          if (activeTab === 'about') renderAbout();
        }),
      ];

      window.addEventListener('resize', onResize);
      window.addEventListener('storage', onStorageExternal);
      window.addEventListener('yuitoos:notes-change', onStorageExternal);
      window.addEventListener('yuitoos:calendar-change', onStorageExternal);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          clearAllConfirms();
          window.removeEventListener('resize', onResize);
          window.removeEventListener('storage', onStorageExternal);
          window.removeEventListener('yuitoos:notes-change', onStorageExternal);
          window.removeEventListener('yuitoos:calendar-change', onStorageExternal);
          unsubs.forEach((fn) => {
            if (typeof fn === 'function') fn();
          });
        });
      }

      render();
    },
  });
})();