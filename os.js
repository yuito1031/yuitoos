/* ===== YuitoOS Core (Chromebook Edition) ===== */
(() => {
  'use strict';

  const STORAGE_PREFIX = 'yuitoos_';
  const STATE_KEY = 'system_settings';
  const SHELF_HEIGHT = 52;
  const MAX_TOASTS = 5;

  // 壁紙定義（Settings・Terminal・クイック設定で共通管理）
  const WALLPAPERS = [
    {
      id: 'yuito',
      name: 'Yuito',
      dark: 'radial-gradient(circle at 18% 22%, rgba(124,58,237,0.48), transparent 45%), radial-gradient(circle at 82% 28%, rgba(6,182,212,0.42), transparent 46%), radial-gradient(circle at 60% 85%, rgba(16,185,129,0.34), transparent 48%), #090d16',
      light: 'radial-gradient(circle at 18% 22%, rgba(167,139,250,0.52), transparent 48%), radial-gradient(circle at 82% 28%, rgba(103,232,249,0.55), transparent 50%), radial-gradient(circle at 60% 85%, rgba(110,231,183,0.48), transparent 50%), #eef4fa',
      preview: 'linear-gradient(135deg, #7c3aed, #06b6d4 55%, #10b981)',
    },
    {
      id: 'aurora',
      name: 'Aurora',
      dark: 'radial-gradient(circle at 20% 80%, rgba(16,185,129,0.48), transparent 48%), radial-gradient(circle at 75% 20%, rgba(56,189,248,0.42), transparent 46%), linear-gradient(160deg, #07131e 0%, #0d1f2d 55%, #102a2a 100%)',
      light: 'radial-gradient(circle at 20% 80%, rgba(110,231,183,0.58), transparent 50%), radial-gradient(circle at 75% 20%, rgba(125,211,252,0.55), transparent 50%), linear-gradient(160deg, #ecfeff 0%, #e0f2fe 55%, #ecfdf5 100%)',
      preview: 'linear-gradient(135deg, #10b981, #38bdf8)',
    },
    {
      id: 'midnight',
      name: 'Midnight',
      dark: 'radial-gradient(circle at 30% 25%, rgba(99,102,241,0.36), transparent 52%), radial-gradient(circle at 78% 82%, rgba(30,64,175,0.42), transparent 52%), #070b18',
      light: 'radial-gradient(circle at 30% 25%, rgba(165,180,252,0.58), transparent 55%), radial-gradient(circle at 78% 82%, rgba(147,197,253,0.5), transparent 55%), #eef2ff',
      preview: 'linear-gradient(135deg, #312e81, #1e40af)',
    },
    {
      id: 'sunset',
      name: 'Sunset',
      dark: 'radial-gradient(circle at 20% 75%, rgba(251,146,60,0.42), transparent 46%), radial-gradient(circle at 75% 28%, rgba(236,72,153,0.42), transparent 50%), linear-gradient(145deg, #1a1026 0%, #2c1428 55%, #1f172a 100%)',
      light: 'radial-gradient(circle at 20% 75%, rgba(253,186,116,0.58), transparent 50%), radial-gradient(circle at 75% 28%, rgba(249,168,212,0.55), transparent 52%), linear-gradient(145deg, #fff1f2 0%, #ffedd5 100%)',
      preview: 'linear-gradient(135deg, #ec4899, #fb923c)',
    },
    {
      id: 'ocean',
      name: 'Ocean',
      dark: 'radial-gradient(circle at 50% 15%, rgba(14,165,233,0.42), transparent 50%), linear-gradient(180deg, #062138 0%, #07334c 52%, #041522 100%)',
      light: 'radial-gradient(circle at 50% 15%, rgba(56,189,248,0.5), transparent 55%), linear-gradient(180deg, #e0f2fe 0%, #bae6fd 55%, #dbeafe 100%)',
      preview: 'linear-gradient(135deg, #0284c7, #06b6d4)',
    },
    {
      id: 'emerald',
      name: 'Emerald',
      dark: 'radial-gradient(circle at 70% 25%, rgba(16,185,129,0.4), transparent 48%), radial-gradient(circle at 20% 80%, rgba(20,184,166,0.34), transparent 50%), #071915',
      light: 'radial-gradient(circle at 70% 25%, rgba(110,231,183,0.55), transparent 52%), radial-gradient(circle at 20% 80%, rgba(94,234,212,0.48), transparent 55%), #ecfdf5',
      preview: 'linear-gradient(135deg, #059669, #14b8a6)',
    },
  ];

  // 共通ユーティリティ
  const utils = {
    clamp(val, min, max) {
      if (min > max) return min;
      return Math.min(max, Math.max(min, val));
    },
    escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
  };

  // 安全な localStorage ラッパー
  const storage = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(STORAGE_PREFIX + key);
      } catch {}
    },
    keys() {
      const list = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) {
            list.push(k.slice(STORAGE_PREFIX.length));
          }
        }
      } catch {}
      return list;
    },
    usage() {
      let bytes = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) {
            const v = localStorage.getItem(k) || '';
            bytes += (k.length + v.length) * 2;
          }
        }
      } catch {}
      return bytes;
    },
  };

  // シンプルなイベントバス
  const listeners = new Map();
  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event)?.delete(fn);
  }
  function emit(event, payload) {
    listeners.get(event)?.forEach((fn) => {
      try { fn(payload); } catch (err) { console.error(`[OS:${event}]`, err); }
    });
  }

  // デフォルト設定
  const DEFAULT_STATE = {
    theme: 'dark',
    wallpaper: 'yuito',
    volume: 70,
    brightness: 100,
    muted: false,
    dnd: false,
  };

  // 下のバーに最初から固定表示する 8 アプリ（並び順もこのまま）
  const DEFAULT_SHELF_APPS = [
    'appstore',
    'calculator',
    'calendar',
    'files',
    'notes',
    'search',
    'settings',
    'terminal',
  ];
  // true: 8 つ以外のアプリは起動中（最小化中含む）だけ後ろに表示
  // false: 8 つ以外のアプリは起動中でも下のバーに表示しない
  const SHOW_RUNNING_UNPINNED = true;

  const savedRaw = storage.get(STATE_KEY, null);
  const savedState = savedRaw && typeof savedRaw === 'object' && !Array.isArray(savedRaw) ? savedRaw : {};
  const state = Object.assign({}, DEFAULT_STATE, savedState);
  state.theme = state.theme === 'light' ? 'light' : 'dark';
  state.volume = Math.round(utils.clamp(Number.isFinite(Number(state.volume)) ? Number(state.volume) : DEFAULT_STATE.volume, 0, 100));
  state.brightness = Math.round(utils.clamp(Number.isFinite(Number(state.brightness)) ? Number(state.brightness) : DEFAULT_STATE.brightness, 40, 100));
  state.muted = Boolean(state.muted);
  state.dnd = Boolean(state.dnd);

  const apps = new Map();
  const windows = new Map();
  let winCounter = 0;
  let topZ = 20;
  let activeWinId = null;
  let initialized = false;
  let audioCtx = null;

  // 簡易 SVG アイコン
  const ICONS = {
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>',
    volOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="12" x2="18" y2="12"/></svg>',
    max: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    restore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="10" height="10" rx="1.5"/><path d="M9 9V6.5A1.5 1.5 0 0 1 10.5 5H17.5A1.5 1.5 0 0 1 19 6.5V13.5A1.5 1.5 0 0 1 17.5 15H15"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
  };

  const els = {};

  function saveState() {
    storage.set(STATE_KEY, state);
  }

  function isLocked() {
    const authOv = document.getElementById('yuito-auth-overlay');
    if (authOv && !authOv.classList.contains('is-hiding')) return true;
    return Boolean(els.lockScreen && !els.lockScreen.hidden);
  }

  function syncAccountDisplay() {
    const acc = storage.get('auth_account', null);
    const name = acc && typeof acc.name === 'string' && acc.name.trim() ? acc.name.trim() : 'Yuito';
    if (els.qsUserName) els.qsUserName.textContent = name;
    if (els.lockName) els.lockName.textContent = name;
  }

  function playSound(type = 'open') {
    if (state.muted || state.volume <= 0) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const vol = (state.volume / 100) * 0.08;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      if (type === 'notify') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(type === 'close' ? 320 : 480, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'close' ? 220 : 620, now + 0.06);
        gain.gain.setValueAtTime(vol * 0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    } catch {}
  }

  // テーマ・壁紙・明るさ反映
  function applyWallpaper() {
    const wp = WALLPAPERS.find((w) => w.id === state.wallpaper) || WALLPAPERS[0];
    state.wallpaper = wp.id;
    if (els.desktop) {
      els.desktop.style.background = state.theme === 'light' ? wp.light : wp.dark;
    }
    if (els.wpList) {
      els.wpList.querySelectorAll('.wp-swatch').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.wp === wp.id);
      });
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', state.theme === 'light' ? '#eef4fa' : '#090d16');
    }
    applyWallpaper();
    if (els.qsThemeIcon) {
      els.qsThemeIcon.innerHTML = state.theme === 'light' ? ICONS.sun : ICONS.moon;
    }
    if (els.qsThemeLabel) {
      els.qsThemeLabel.textContent = state.theme === 'light' ? 'ライト' : 'ダーク';
    }
    if (els.qsThemeBtn) {
      els.qsThemeBtn.classList.toggle('is-active', state.theme === 'light');
    }
  }

  function applySoundUI() {
    const isOff = state.muted || state.volume === 0;
    if (els.qsSoundIcon) els.qsSoundIcon.innerHTML = isOff ? ICONS.volOff : ICONS.volOn;
    if (els.qsSoundLabel) els.qsSoundLabel.textContent = isOff ? 'ミュート' : `${state.volume}%`;
    if (els.qsSoundBtn) els.qsSoundBtn.classList.toggle('is-active', !isOff);
    if (els.shelfSoundIndicator) {
      els.shelfSoundIndicator.innerHTML = isOff ? ICONS.volOff : ICONS.volOn;
    }
    if (els.qsVolume) els.qsVolume.value = String(state.volume);
    if (els.qsVolumeVal) els.qsVolumeVal.textContent = `${state.volume}%`;
  }

  function applyBrightness() {
    const num = Number(state.brightness);
    state.brightness = Math.round(utils.clamp(Number.isFinite(num) ? num : 100, 40, 100));
    const dim = ((100 - state.brightness) / 60) * 0.58;
    if (els.brightnessOverlay) els.brightnessOverlay.style.opacity = dim.toFixed(3);
    if (els.qsBrightness) els.qsBrightness.value = String(state.brightness);
    if (els.qsBrightnessVal) els.qsBrightnessVal.textContent = `${state.brightness}%`;
  }

  function applyDnd() {
    if (els.qsDndBtn) els.qsDndBtn.classList.toggle('is-active', state.dnd);
    if (els.qsDndLabel) els.qsDndLabel.textContent = state.dnd ? 'オン' : 'オフ';
  }

  function setWallpaper(id) {
    if (!WALLPAPERS.some((w) => w.id === id)) return false;
    state.wallpaper = id;
    saveState();
    applyWallpaper();
    emit('wallpaper:change', id);
    return true;
  }

  function setTheme(mode) {
    state.theme = mode === 'light' ? 'light' : 'dark';
    saveState();
    applyTheme();
    emit('theme:change', state.theme);
  }

  function setVolume(val) {
    const num = Number(val);
    state.volume = Math.round(utils.clamp(Number.isFinite(num) ? num : state.volume, 0, 100));
    if (state.volume > 0 && state.muted) state.muted = false;
    saveState();
    applySoundUI();
    emit('volume:change', state.volume);
  }

  function setMuted(flag) {
    state.muted = Boolean(flag);
    saveState();
    applySoundUI();
    emit('mute:change', state.muted);
  }

  function setBrightness(val) {
    const num = Number(val);
    state.brightness = Math.round(utils.clamp(Number.isFinite(num) ? num : state.brightness, 40, 100));
    saveState();
    applyBrightness();
    emit('brightness:change', state.brightness);
  }

  // トースト通知
  function notify(title, message = '', opts = {}) {
    if (state.dnd && !opts.force) return;
    if (!els.toastContainer) return;
    while (els.toastContainer.children.length >= MAX_TOASTS) {
      els.toastContainer.firstElementChild?.remove();
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<div class="toast-title">${utils.escapeHtml(title)}</div>${
      message ? `<div class="toast-msg">${utils.escapeHtml(message)}</div>` : ''
    }`;

    let removed = false;
    const dismiss = () => {
      if (removed) return;
      removed = true;
      toast.classList.add('is-hiding');
      setTimeout(() => toast.remove(), 240);
    };

    toast.addEventListener('click', dismiss);
    els.toastContainer.appendChild(toast);
    if (!opts.silent) playSound('notify');
    const ms = opts.duration || 3200;
    setTimeout(dismiss, ms);
  }

  // アプリ登録
  function registerApp(def) {
    if (!def || !def.id) {
      console.warn('[YuitoOS] registerApp: id が必要です', def);
      return;
    }
    const app = {
      id: String(def.id),
      title: def.title || def.name || def.id,
      icon: def.icon || '📦',
      accent: def.accent || 'linear-gradient(135deg, #7c3aed, #06b6d4)',
      width: def.width || 680,
      height: def.height || 480,
      minWidth: def.minWidth || 300,
      minHeight: def.minHeight || 220,
      pinned: def.pinned !== false,
      order: typeof def.order === 'number' ? def.order : 100,
      singleton: def.singleton !== false,
      resizable: def.resizable !== false,
      description: def.description || '',
      onOpen: typeof def.onOpen === 'function' ? def.onOpen : null,
      onClose: typeof def.onClose === 'function' ? def.onClose : null,
    };
    apps.set(app.id, app);
    if (initialized) {
      renderShelf();
      renderLauncher(els.launcherSearch?.value || '');
    }
    emit('app:register', app);
  }

  // アプリ登録解除（App Store の即時アンインストール用）
  function unregisterApp(appId) {
    const id = String(appId || '');
    const app = apps.get(id);
    if (!app) return false;
    closeApp(id);
    apps.delete(id);
    if (initialized) {
      renderShelf();
      renderLauncher(els.launcherSearch?.value || '');
    }
    emit('app:unregister', app);
    return true;
  }

  function getApps() {
    return Array.from(apps.values()).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'ja'));
  }

  // シェルフ & ランチャー描画
  function renderShelf() {
    if (!els.shelfApps) return;
    const openByApp = new Map();
    windows.forEach((win) => {
      if (!openByApp.has(win.appId)) openByApp.set(win.appId, []);
      openByApp.get(win.appId).push(win);
    });

    // 固定 8 アプリを指定順で表示（それ以外は起動中のみ後ろに表示）
    const pinnedSet = new Set(DEFAULT_SHELF_APPS);
    const pinnedApps = DEFAULT_SHELF_APPS
      .map((id) => apps.get(id))
      .filter(Boolean);
    const runningExtras = SHOW_RUNNING_UNPINNED
      ? getApps().filter((a) => !pinnedSet.has(a.id) && openByApp.has(a.id))
      : [];
    const visibleApps = [...pinnedApps, ...runningExtras];
    els.shelfApps.innerHTML = '';

    visibleApps.forEach((app) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shelf-app';
      btn.title = app.title;
      btn.setAttribute('aria-label', app.title);
      const list = openByApp.get(app.id) || [];
      if (list.length > 0) btn.classList.add('is-open');
      if (list.some((w) => w.id === activeWinId && !w.minimized)) btn.classList.add('is-focused');
      btn.innerHTML = `<span class="shelf-app-badge" style="background:${app.accent}">${app.icon}</span>`;
      btn.addEventListener('click', () => {
        closeOverlays();
        const existing = openByApp.get(app.id);
        if (existing && existing.length > 0) {
          const target = existing[existing.length - 1];
          if (target.id === activeWinId && !target.minimized) {
            minimizeWindow(target.id);
          } else {
            focusWindow(target.id);
          }
        } else {
          openApp(app.id);
        }
      });
      els.shelfApps.appendChild(btn);
    });
  }

  function renderLauncher(query = '') {
    if (!els.launcherGrid || !els.launcherEmpty) return;
    const q = query.trim().toLowerCase();
    const filtered = getApps().filter((app) => {
      if (!q) return true;
      return (
        app.title.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q)
      );
    });
    els.launcherGrid.innerHTML = '';
    els.launcherEmpty.hidden = filtered.length > 0;
    filtered.forEach((app) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'launcher-item';
      btn.dataset.appId = app.id;
      btn.innerHTML = `
        <span class="launcher-item-icon" style="background:${app.accent}">${app.icon}</span>
        <span class="launcher-item-label">${utils.escapeHtml(app.title)}</span>
      `;
      btn.addEventListener('click', () => {
        closeOverlays();
        openApp(app.id);
      });
      els.launcherGrid.appendChild(btn);
    });
  }

  // オーバーレイ制御
  function closeOverlays() {
    if (els.launcher) els.launcher.hidden = true;
    if (els.launcherBtn) els.launcherBtn.classList.remove('is-open');
    if (els.quickSettings) els.quickSettings.hidden = true;
    if (els.qsBtn) els.qsBtn.classList.remove('is-open');
    if (els.contextMenu) els.contextMenu.hidden = true;
  }

  function toggleLauncher() {
    if (!els.launcher || isLocked()) return;
    const willOpen = els.launcher.hidden;
    closeOverlays();
    if (willOpen) {
      renderLauncher('');
      if (els.launcherSearch) els.launcherSearch.value = '';
      els.launcher.hidden = false;
      els.launcherBtn?.classList.add('is-open');
      setTimeout(() => els.launcherSearch?.focus(), 20);
    }
  }

  function toggleQuickSettings() {
    if (!els.quickSettings || isLocked()) return;
    const willOpen = els.quickSettings.hidden;
    closeOverlays();
    if (willOpen) {
      syncAccountDisplay();
      els.quickSettings.hidden = false;
      els.qsBtn?.classList.add('is-open');
    }
  }

  // ウィンドウ管理
  function getLayerBounds() {
    return {
      width: Math.max(240, window.innerWidth),
      height: Math.max(240, window.innerHeight - SHELF_HEIGHT),
    };
  }

  function normalizeZIndex() {
    const ordered = Array.from(windows.values()).sort(
      (a, b) => (Number(a.el.style.zIndex) || 0) - (Number(b.el.style.zIndex) || 0)
    );
    topZ = 20;
    ordered.forEach((w) => {
      topZ += 1;
      w.el.style.zIndex = String(topZ);
    });
  }

  function focusWindow(winId) {
    const win = windows.get(winId);
    if (!win) return;
    if (win.id === activeWinId && !win.minimized && Number(win.el.style.zIndex) === topZ) {
      return;
    }
    if (win.minimized) {
      win.minimized = false;
      win.el.classList.remove('is-minimized');
    }
    if (topZ >= 400) normalizeZIndex();
    topZ += 1;
    win.el.style.zIndex = String(topZ);
    windows.forEach((w) => w.el.classList.toggle('is-focused', w.id === winId));
    activeWinId = winId;
    renderShelf();
    emit('window:focus', win);
  }

  function minimizeWindow(winId) {
    const win = windows.get(winId);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('is-minimized');
    win.el.classList.remove('is-focused');
    if (activeWinId === winId) {
      activeWinId = null;
      let highest = null;
      windows.forEach((w) => {
        if (!w.minimized && (!highest || Number(w.el.style.zIndex) > Number(highest.el.style.zIndex))) {
          highest = w;
        }
      });
      if (highest) focusWindow(highest.id);
    }
    renderShelf();
  }

  function savePrevRect(win) {
    if (win.maximized || win.snapped) return;
    win.prevRect = {
      left: parseFloat(win.el.style.left) || 40,
      top: parseFloat(win.el.style.top) || 30,
      width: parseFloat(win.el.style.width) || 640,
      height: parseFloat(win.el.style.height) || 460,
    };
  }

  function applyRect(win, rect) {
    win.el.style.left = `${Math.round(rect.left)}px`;
    win.el.style.top = `${Math.round(rect.top)}px`;
    win.el.style.width = `${Math.round(rect.width)}px`;
    win.el.style.height = `${Math.round(rect.height)}px`;
  }

  function toggleMaximize(winId) {
    const win = windows.get(winId);
    if (!win || !win.app.resizable) return;
    const maxBtn = win.el.querySelector('.win-ctrl.is-max');
    if (win.maximized) {
      win.maximized = false;
      win.snapped = false;
      win.el.classList.remove('is-maximized');
      if (win.prevRect) applyRect(win, win.prevRect);
      if (maxBtn) maxBtn.innerHTML = ICONS.max;
    } else {
      savePrevRect(win);
      win.maximized = true;
      win.snapped = false;
      win.el.classList.add('is-maximized');
      if (maxBtn) maxBtn.innerHTML = ICONS.restore;
    }
    win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
    focusWindow(winId);
  }

  function closeWindow(winId) {
    const win = windows.get(winId);
    if (!win) return;
    win.closeCallbacks.forEach((fn) => { try { fn(); } catch {} });
    if (win.app.onClose) {
      try { win.app.onClose(); } catch (err) { console.error(err); }
    }
    win.el.remove();
    windows.delete(winId);
    if (activeWinId === winId) {
      activeWinId = null;
      let highest = null;
      windows.forEach((w) => {
        if (!w.minimized && (!highest || Number(w.el.style.zIndex) > Number(highest.el.style.zIndex))) {
          highest = w;
        }
      });
      if (highest) focusWindow(highest.id);
    }
    playSound('close');
    renderShelf();
    emit('window:close', win);
  }

  function clampAllWindowsToViewport() {
    const bounds = getLayerBounds();
    windows.forEach((win) => {
      if (win.maximized) {
        win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
        return;
      }
      if (win.snapped === 'left') {
        applyRect(win, { left: 0, top: 0, width: bounds.width / 2, height: bounds.height });
        win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
        return;
      }
      if (win.snapped === 'right') {
        applyRect(win, { left: bounds.width / 2, top: 0, width: bounds.width / 2, height: bounds.height });
        win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
        return;
      }
      const curW = parseFloat(win.el.style.width) || win.app.width;
      const curH = parseFloat(win.el.style.height) || win.app.height;
      const curL = parseFloat(win.el.style.left) || 12;
      const curT = parseFloat(win.el.style.top) || 12;
      const nextW = Math.min(curW, bounds.width);
      const nextH = Math.min(curH, bounds.height);
      const minVisible = Math.min(120, nextW);
      const nextL = utils.clamp(curL, -nextW + minVisible, bounds.width - minVisible);
      const nextT = utils.clamp(curT, 0, Math.max(0, bounds.height - 40));
      applyRect(win, { left: nextL, top: nextT, width: nextW, height: nextH });
      win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
    });
  }

  function bindWindowDrag(win, headerEl) {
    headerEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.win-controls')) return;
      focusWindow(win.id);
      let startX = e.clientX;
      let startY = e.clientY;
      let startLeft = parseFloat(win.el.style.left) || 0;
      let startTop = parseFloat(win.el.style.top) || 0;
      let moved = false;
      let pendingSnap = null;

      try { headerEl.setPointerCapture(e.pointerId); } catch {}

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        document.body.classList.add('is-dragging');

        // 最大化/スナップ中にドラッグしたら元のサイズに戻し、基準座標を再設定
        if (win.maximized || win.snapped) {
          const bounds = getLayerBounds();
          const restoreW = Math.min(win.prevRect?.width || Math.min(680, bounds.width - 24), bounds.width);
          const restoreH = Math.min(win.prevRect?.height || Math.min(480, bounds.height - 24), bounds.height);
          win.maximized = false;
          win.snapped = false;
          win.el.classList.remove('is-maximized');
          const maxBtn = win.el.querySelector('.win-ctrl.is-max');
          if (maxBtn) maxBtn.innerHTML = ICONS.max;
          startLeft = utils.clamp(ev.clientX - restoreW / 2, -restoreW + 120, bounds.width - 120);
          startTop = utils.clamp(ev.clientY - 20, 0, Math.max(0, bounds.height - 40));
          startX = ev.clientX;
          startY = ev.clientY;
          applyRect(win, { left: startLeft, top: startTop, width: restoreW, height: restoreH });
          win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
          return;
        }

        const bounds = getLayerBounds();
        const winW = parseFloat(win.el.style.width) || 320;
        const minVisible = Math.min(120, winW);
        const nextLeft = utils.clamp(startLeft + dx, -winW + minVisible, bounds.width - minVisible);
        const nextTop = utils.clamp(startTop + dy, 0, Math.max(0, bounds.height - 40));
        win.el.style.left = `${nextLeft}px`;
        win.el.style.top = `${nextTop}px`;

        // 端スナップ判定（リサイズ可能なウィンドウのみ）
        if (!win.app.resizable) {
          pendingSnap = null;
          hideSnapPreview();
          return;
        }
        if (ev.clientX <= 12) {
          pendingSnap = 'left';
          showSnapPreview(8, 8, bounds.width / 2 - 12, bounds.height - 16);
        } else if (ev.clientX >= bounds.width - 12) {
          pendingSnap = 'right';
          showSnapPreview(bounds.width / 2 + 4, 8, bounds.width / 2 - 12, bounds.height - 16);
        } else if (ev.clientY <= 8) {
          pendingSnap = 'max';
          showSnapPreview(8, 8, bounds.width - 16, bounds.height - 16);
        } else {
          pendingSnap = null;
          hideSnapPreview();
        }
      };

      const finish = (applySnap) => {
        document.body.classList.remove('is-dragging');
        hideSnapPreview();
        headerEl.removeEventListener('pointermove', onMove);
        headerEl.removeEventListener('pointerup', onUp);
        headerEl.removeEventListener('pointercancel', onCancel);
        try {
          if (headerEl.hasPointerCapture?.(e.pointerId)) {
            headerEl.releasePointerCapture(e.pointerId);
          }
        } catch {}

        if (applySnap && pendingSnap && win.app.resizable) {
          const bounds = getLayerBounds();
          savePrevRect(win);
          if (pendingSnap === 'max') {
            toggleMaximize(win.id);
          } else if (pendingSnap === 'left') {
            win.snapped = 'left';
            applyRect(win, { left: 0, top: 0, width: bounds.width / 2, height: bounds.height });
            win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
          } else if (pendingSnap === 'right') {
            win.snapped = 'right';
            applyRect(win, { left: bounds.width / 2, top: 0, width: bounds.width / 2, height: bounds.height });
            win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
          }
        }
      };

      const onUp = () => finish(true);
      const onCancel = () => finish(false);

      headerEl.addEventListener('pointermove', onMove);
      headerEl.addEventListener('pointerup', onUp);
      headerEl.addEventListener('pointercancel', onCancel);
    });

    headerEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('.win-controls') || !win.app.resizable) return;
      toggleMaximize(win.id);
    });
  }

  function showSnapPreview(left, top, width, height) {
    if (!els.snapPreview) return;
    els.snapPreview.hidden = false;
    els.snapPreview.style.left = `${left}px`;
    els.snapPreview.style.top = `${top}px`;
    els.snapPreview.style.width = `${width}px`;
    els.snapPreview.style.height = `${height}px`;
  }

  function hideSnapPreview() {
    if (els.snapPreview) els.snapPreview.hidden = true;
  }

  function bindWindowResize(win) {
    const dirs = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    dirs.forEach((dir) => {
      const handle = document.createElement('div');
      handle.className = `resize-handle ${dir}`;
      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || win.maximized) return;
        e.stopPropagation();
        focusWindow(win.id);
        try { handle.setPointerCapture(e.pointerId); } catch {}
        document.body.classList.add('is-resizing');

        const startX = e.clientX;
        const startY = e.clientY;
        const startL = parseFloat(win.el.style.left) || 0;
        const startT = parseFloat(win.el.style.top) || 0;
        const startW = parseFloat(win.el.style.width) || 400;
        const startH = parseFloat(win.el.style.height) || 300;
        const bounds = getLayerBounds();
        const minW = Math.min(win.app.minWidth, bounds.width);
        const minH = Math.min(win.app.minHeight, bounds.height);

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let l = startL;
          let t = startT;
          let w = startW;
          let h = startH;
          if (dir.includes('e')) {
            const maxW = Math.max(minW, bounds.width - startL);
            w = utils.clamp(startW + dx, minW, maxW);
          }
          if (dir.includes('s')) {
            const maxH = Math.max(minH, bounds.height - startT);
            h = utils.clamp(startH + dy, minH, maxH);
          }
          if (dir.includes('w')) {
            const maxW = Math.max(minW, startL + startW);
            const newW = utils.clamp(startW - dx, minW, maxW);
            l = startL + (startW - newW);
            w = newW;
          }
          if (dir.includes('n')) {
            const maxH = Math.max(minH, startT + startH);
            const newH = utils.clamp(startH - dy, minH, maxH);
            t = Math.max(0, startT + (startH - newH));
            h = startT + startH - t;
          }
          win.snapped = false;
          applyRect(win, { left: l, top: t, width: w, height: h });
          win.resizeCallbacks.forEach((fn) => { try { fn(); } catch {} });
        };

        const finish = () => {
          document.body.classList.remove('is-resizing');
          handle.removeEventListener('pointermove', onMove);
          handle.removeEventListener('pointerup', finish);
          handle.removeEventListener('pointercancel', finish);
          try {
            if (handle.hasPointerCapture?.(e.pointerId)) {
              handle.releasePointerCapture(e.pointerId);
            }
          } catch {}
        };

        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', finish);
        handle.addEventListener('pointercancel', finish);
      });
      win.el.appendChild(handle);
    });
  }

  function openApp(appId, opts = {}) {
    if (!initialized && document.readyState !== 'loading') init();
    if (!els.windowLayer) return null;

    const app = apps.get(appId);
    if (!app) {
      notify('アプリが見つかりません', `「${appId}」はまだ登録されていません`, { silent: true });
      return null;
    }

    if (app.singleton) {
      for (const win of windows.values()) {
        if (win.appId === appId) {
          focusWindow(win.id);
          emit('window:reopen', { win, options: opts });
          return win;
        }
      }
    }

    winCounter += 1;
    const winId = `win_${winCounter}`;
    const bounds = getLayerBounds();
    const maxAvailW = Math.max(240, bounds.width - 24);
    const maxAvailH = Math.max(200, bounds.height - 24);
    const w = Math.min(opts.width || app.width, maxAvailW);
    const h = Math.min(opts.height || app.height, maxAvailH);
    const offset = ((winCounter - 1) % 6) * 26;
    const left = utils.clamp((bounds.width - w) / 2 + offset - 40, 12, Math.max(12, bounds.width - w - 12));
    const top = utils.clamp((bounds.height - h) / 2 + offset - 30, 12, Math.max(12, bounds.height - h - 12));

    const winEl = document.createElement('section');
    winEl.className = 'os-window';
    winEl.dataset.winId = winId;
    winEl.dataset.appId = appId;
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', app.title);
    winEl.innerHTML = `
      <header class="win-header">
        <div class="win-title-area">
          <span class="win-icon">${app.icon}</span>
          <span class="win-title">${utils.escapeHtml(opts.title || app.title)}</span>
        </div>
        <div class="win-controls">
          <button type="button" class="win-ctrl is-min" title="最小化" aria-label="最小化">${ICONS.min}</button>
          ${app.resizable ? `<button type="button" class="win-ctrl is-max" title="最大化" aria-label="最大化">${ICONS.max}</button>` : ''}
          <button type="button" class="win-ctrl is-close" title="閉じる" aria-label="閉じる">${ICONS.close}</button>
        </div>
      </header>
      <div class="win-body"></div>
    `;

    const win = {
      id: winId,
      appId,
      app,
      el: winEl,
      minimized: false,
      maximized: false,
      snapped: false,
      prevRect: { left, top, width: w, height: h },
      closeCallbacks: [],
      resizeCallbacks: [],
    };

    applyRect(win, win.prevRect);
    els.windowLayer.appendChild(winEl);
    windows.set(winId, win);

    const headerEl = winEl.querySelector('.win-header');
    const titleEl = winEl.querySelector('.win-title');
    const bodyEl = winEl.querySelector('.win-body');

    winEl.addEventListener('pointerdown', () => focusWindow(winId));
    winEl.querySelector('.is-min')?.addEventListener('click', () => minimizeWindow(winId));
    winEl.querySelector('.is-max')?.addEventListener('click', () => toggleMaximize(winId));
    winEl.querySelector('.is-close')?.addEventListener('click', () => closeWindow(winId));

    bindWindowDrag(win, headerEl);
    if (app.resizable) bindWindowResize(win);

    const ctx = {
      winId,
      winEl,
      options: opts,
      setTitle(text) { titleEl.textContent = String(text); },
      close() { closeWindow(winId); },
      minimize() { minimizeWindow(winId); },
      maximize() { toggleMaximize(winId); },
      focus() { focusWindow(winId); },
      onClose(fn) { if (typeof fn === 'function') win.closeCallbacks.push(fn); },
      onResize(fn) { if (typeof fn === 'function') win.resizeCallbacks.push(fn); },
    };

    if (app.onOpen) {
      try {
        app.onOpen(bodyEl, ctx);
      } catch (err) {
        console.error(`[YuitoOS] ${app.id} の起動エラー:`, err);
        bodyEl.innerHTML = `<div style="padding:20px"><strong>読み込みエラーが発生しました</strong><pre style="font-size:12px;opacity:.75;white-space:pre-wrap">${utils.escapeHtml(err.message || err)}</pre></div>`;
      }
    }

    playSound('open');
    focusWindow(winId);
    emit('window:open', win);
    return win;
  }

  function closeApp(appId) {
    Array.from(windows.values()).forEach((w) => {
      if (w.appId === appId) closeWindow(w.id);
    });
  }

  // 右クリックメニュー（desktop.js 非読み込み時のフォールバック）
  function openContextMenu(x, y) {
    if (!els.contextMenu) return;
    closeOverlays();
    const items = [
      { label: 'ランチャーを開く', hint: 'Alt+Space', action: () => toggleLauncher() },
      { label: `外観: ${state.theme === 'dark' ? 'ライトへ切替' : 'ダークへ切替'}`, action: () => setTheme(state.theme === 'dark' ? 'light' : 'dark') },
      {
        label: '次の壁紙に切替',
        action: () => {
          const idx = WALLPAPERS.findIndex((w) => w.id === state.wallpaper);
          const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
          setWallpaper(next.id);
          notify('壁紙を変更しました', next.name, { silent: true });
        },
      },
      'divider',
      { label: '設定を開く', action: () => openApp('settings') },
      { label: '画面をロック', action: () => window.OS.lock() },
    ];

    els.contextMenu.innerHTML = '';
    items.forEach((item) => {
      if (item === 'divider') {
        const div = document.createElement('div');
        div.className = 'ctx-divider';
        els.contextMenu.appendChild(div);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctx-item';
      btn.innerHTML = `<span>${utils.escapeHtml(item.label)}</span>${
        item.hint ? `<small style="opacity:.55">${utils.escapeHtml(item.hint)}</small>` : ''
      }`;
      btn.addEventListener('click', () => {
        closeOverlays();
        item.action();
      });
      els.contextMenu.appendChild(btn);
    });

    els.contextMenu.hidden = false;
    const mw = els.contextMenu.offsetWidth || 210;
    const mh = els.contextMenu.offsetHeight || 200;
    els.contextMenu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - mw - 8))}px`;
    els.contextMenu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - SHELF_HEIGHT - mh - 8))}px`;
  }

  // 時計更新
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;
    if (els.shelfClock) els.shelfClock.textContent = timeStr;
    if (els.lockClock) els.lockClock.textContent = timeStr;
    if (els.lockDate) {
      els.lockDate.textContent = now.toLocaleDateString('ja-JP', {
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      });
    }
  }

  // ロック画面（auth.js 未読み込み時のフォールバック）
  function lock() {
    closeOverlays();
    syncAccountDisplay();
    if (els.lockScreen) els.lockScreen.hidden = false;
  }

  function unlock() {
    if (els.lockScreen) els.lockScreen.hidden = true;
    playSound('open');
  }

  // クイック設定の壁紙スウォッチ生成
  function renderWallpaperSwatches() {
    if (!els.wpList) return;
    els.wpList.innerHTML = '';
    WALLPAPERS.forEach((wp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wp-swatch';
      btn.dataset.wp = wp.id;
      btn.title = wp.name;
      btn.setAttribute('aria-label', wp.name);
      btn.style.background = wp.preview;
      btn.addEventListener('click', () => {
        setWallpaper(wp.id);
      });
      els.wpList.appendChild(btn);
    });
  }

  // 初期化
  function init() {
    if (initialized) return;
    initialized = true;

    els.boot = document.getElementById('boot-screen');
    els.desktop = document.getElementById('desktop');
    els.windowLayer = document.getElementById('window-layer');
    els.snapPreview = document.getElementById('snap-preview');
    els.toastContainer = document.getElementById('toast-container');
    els.contextMenu = document.getElementById('context-menu');
    els.launcher = document.getElementById('launcher');
    els.launcherBtn = document.getElementById('launcher-btn');
    els.launcherSearch = document.getElementById('launcher-search');
    els.launcherGrid = document.getElementById('launcher-grid');
    els.launcherEmpty = document.getElementById('launcher-empty');
    els.quickSettings = document.getElementById('quick-settings');
    els.qsBtn = document.getElementById('qs-btn');
    els.qsUserName = document.querySelector('.qs-user-name');
    els.qsThemeBtn = document.getElementById('qs-theme-btn');
    els.qsThemeIcon = document.getElementById('qs-theme-icon');
    els.qsThemeLabel = document.getElementById('qs-theme-label');
    els.qsSoundBtn = document.getElementById('qs-sound-btn');
    els.qsSoundIcon = document.getElementById('qs-sound-icon');
    els.qsSoundLabel = document.getElementById('qs-sound-label');
    els.qsDndBtn = document.getElementById('qs-dnd-btn');
    els.qsDndLabel = document.getElementById('qs-dnd-label');
    els.qsSettingsBtn = document.getElementById('qs-settings-btn');
    els.qsVolume = document.getElementById('qs-volume');
    els.qsVolumeVal = document.getElementById('qs-volume-val');
    els.qsBrightness = document.getElementById('qs-brightness');
    els.qsBrightnessVal = document.getElementById('qs-brightness-val');
    els.wpList = document.getElementById('qs-wallpaper-list');
    els.shelfApps = document.getElementById('shelf-apps');
    els.shelfClock = document.getElementById('shelf-clock');
    els.shelfSoundIndicator = document.getElementById('shelf-sound-indicator');
    els.lockScreen = document.getElementById('lock-screen');
    els.lockClock = document.getElementById('lock-clock');
    els.lockDate = document.getElementById('lock-date');
    els.lockName = document.querySelector('.lock-name');
    els.unlockBtn = document.getElementById('unlock-btn');
    els.brightnessOverlay = document.getElementById('brightness-overlay');

    renderWallpaperSwatches();
    syncAccountDisplay();
    applyTheme();
    applySoundUI();
    applyBrightness();
    applyDnd();
    renderShelf();
    renderLauncher('');
    updateClock();
    setInterval(updateClock, 1000);

    // イベント登録
    els.launcherBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLauncher();
    });
    els.qsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleQuickSettings();
    });
    els.launcherSearch?.addEventListener('input', (e) => {
      renderLauncher(e.target.value);
    });
    els.launcherSearch?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        const first = els.launcherGrid?.querySelector('.launcher-item');
        if (first) first.click();
      }
    });

    els.qsThemeBtn?.addEventListener('click', () => {
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
    els.qsSoundBtn?.addEventListener('click', () => {
      setMuted(!state.muted);
    });
    els.qsDndBtn?.addEventListener('click', () => {
      state.dnd = !state.dnd;
      saveState();
      applyDnd();
    });
    els.qsSettingsBtn?.addEventListener('click', () => {
      closeOverlays();
      openApp('settings');
    });
    els.qsVolume?.addEventListener('input', (e) => setVolume(e.target.value));
    els.qsBrightness?.addEventListener('input', (e) => setBrightness(e.target.value));

    document.querySelectorAll('[data-qs-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.qsAction;
        closeOverlays();
        if (action === 'lock') window.OS.lock();
        if (action === 'reload') location.reload();
        if (action === 'fullscreen') {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
          } else {
            document.exitFullscreen?.().catch(() => {});
          }
        }
      });
    });

    els.unlockBtn?.addEventListener('click', unlock);
    els.desktop?.addEventListener('contextmenu', (e) => {
      if (isLocked() || e.target.closest('.os-window')) return;
      // desktop.js 側の右クリックメニューが有効な場合は二重表示を防ぐ
      if (document.getElementById('yuito-desktop-icons') || document.getElementById('yuito-widgets')) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });

    document.addEventListener('pointerdown', (e) => {
      if (
        !e.target.closest('#launcher') &&
        !e.target.closest('#launcher-btn') &&
        !e.target.closest('#quick-settings') &&
        !e.target.closest('#qs-btn') &&
        !e.target.closest('#context-menu')
      ) {
        closeOverlays();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        closeOverlays();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.code === 'Space' || e.key === ' ')) {
        if (isLocked()) return;
        e.preventDefault();
        toggleLauncher();
      }
      if (e.key === 'Enter' && els.lockScreen && !els.lockScreen.hidden) {
        unlock();
      }
    });

    window.addEventListener('resize', clampAllWindowsToViewport);

    // 起動画面フェードアウト（クリックで即スキップ）
    const finishBoot = () => els.boot?.classList.add('is-done');
    els.boot?.addEventListener('click', finishBoot);
    setTimeout(finishBoot, 950);
  }

  // グローバル公開 API
  window.OS = {
    WALLPAPERS,
    state,
    utils,
    storage,
    registerApp,
    unregisterApp,
    getApps,
    openApp,
    closeApp,
    focusWindow,
    minimizeWindow,
    toggleMaximize,
    closeWindow,
    setWallpaper,
    getWallpaper: () => state.wallpaper,
    setTheme,
    getTheme: () => state.theme,
    setVolume,
    setMuted,
    setBrightness,
    notify,
    playSound,
    lock,
    unlock,
    toggleLauncher,
    toggleQuickSettings,
    closeOverlays,
    on,
    emit,
  };

  // 互換エイリアス（旧コード移植用）
  window.openApp = openApp;
  window.WM = {
    open: openApp,
    close: closeApp,
    focus: focusWindow,
    minimize: minimizeWindow,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();