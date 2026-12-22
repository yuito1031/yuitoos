/* ===== YuitoOS Store App: Music Player ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'musicplays';
  const STYLE_ID = 'yuito-musicplays-style';
  const STORAGE_KEY = 'musicplays_state';
  const IDB_NAME = 'yuito_musicplays_db';
  const IDB_STORE = 'tracks';
  const EQ_FREQS = [60, 230, 910, 3600, 14000];
  const EQ_LABELS = ['60Hz', '230Hz', '910Hz', '3.6k', '14k'];

  const EQ_PRESETS = {
    flat: { label: 'フラット', gains: [0, 0, 0, 0, 0] },
    bass: { label: '低音強調', gains: [7, 4, 0, -1, 1] },
    vocal: { label: 'ボーカル', gains: [-2, 1, 5, 4, 1] },
    rock: { label: 'ロック', gains: [5, 2, -1, 3, 5] },
    lofi: { label: 'ローファイ', gains: [4, 2, -1, -5, -9] },
  };

  const ACCENTS = [
    'linear-gradient(135deg, #1db954, #0ea5e9)',
    'linear-gradient(135deg, #ec4899, #8b5cf6)',
    'linear-gradient(135deg, #f59e0b, #ef4444)',
    'linear-gradient(135deg, #06b6d4, #6366f1)',
    'linear-gradient(135deg, #10b981, #14b8a6)',
    'linear-gradient(135deg, #f97316, #db2777)',
  ];

  // 外部通信なしで即座に再生できる内蔵デモトラック定義
  const DEMO_TRACKS = [
    {
      id: 'demo_lofi',
      title: 'Midnight Study (Lo-Fi)',
      artist: 'YuitoOS Synth',
      album: 'Built-in Beats',
      duration: 16,
      accent: 'linear-gradient(135deg, #6366f1, #ec4899)',
      isDemo: true,
      preset: 'lofi',
    },
    {
      id: 'demo_synthwave',
      title: 'Neon Highway 1986',
      artist: 'YuitoOS Synth',
      album: 'Built-in Beats',
      duration: 16,
      accent: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
      isDemo: true,
      preset: 'synthwave',
    },
    {
      id: 'demo_ambient',
      title: 'Morning Horizon',
      artist: 'YuitoOS Synth',
      album: 'Built-in Beats',
      duration: 18,
      accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
      isDemo: true,
      preset: 'ambient',
    },
  ];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(n, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(n, min, max);
    }
    return Math.min(max, Math.max(min, n));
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
      .ymus-app, .ymus-app * {
        box-sizing: border-box;
      }
      .ymus-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        position: relative;
        outline: none;
      }
      .ymus-nav-btn,
      .ymus-mini-icon-btn,
      .ymus-btn,
      .ymus-icon-btn,
      .ymus-play-btn,
      .ymus-ctl-btn,
      .ymus-select,
      .ymus-input {
        font-family: inherit;
      }
      .ymus-nav-btn:focus-visible,
      .ymus-mini-icon-btn:focus-visible,
      .ymus-btn:focus-visible,
      .ymus-icon-btn:focus-visible,
      .ymus-play-btn:focus-visible,
      .ymus-ctl-btn:focus-visible,
      .ymus-select:focus-visible,
      .ymus-modal-item:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ymus-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      .ymus-side {
        width: 192px;
        flex-shrink: 0;
        padding: 10px;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        overflow-y: auto;
      }
      @container (max-width: 580px) {
        .ymus-side {
          width: 146px;
          padding: 8px;
        }
      }
      @media (max-width: 580px) {
        .ymus-side {
          width: 146px;
          padding: 8px;
        }
      }
      .ymus-side-sec {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: var(--text-muted);
        padding: 4px 6px 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .ymus-nav-list {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .ymus-nav-btn {
        width: 100%;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: var(--text);
        padding: 7px 9px;
        font-size: 11.5px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .ymus-nav-btn:hover {
        background: var(--hover);
      }
      .ymus-nav-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .ymus-nav-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
        flex: 1;
      }
      .ymus-nav-cnt {
        font-size: 10px;
        opacity: 0.75;
        font-family: "JetBrains Mono", Consolas, monospace;
        flex-shrink: 0;
      }
      .ymus-mini-icon-btn {
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--input-bg);
        color: var(--text);
        width: 20px;
        height: 20px;
        font-size: 12px;
        font-weight: 800;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .ymus-mini-icon-btn:hover {
        background: var(--hover);
      }
      .ymus-side-foot {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ymus-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        padding: 12px 14px;
        gap: 10px;
        overflow: hidden;
        position: relative;
      }
      .ymus-hero {
        display: flex;
        align-items: stretch;
        gap: 12px;
        padding: 11px 12px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ymus-cover {
        width: 82px;
        height: 82px;
        border-radius: 12px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
        position: relative;
        overflow: hidden;
      }
      .ymus-cover svg {
        width: 34px;
        height: 34px;
        opacity: 0.92;
      }
      .ymus-cover.is-playing svg {
        animation: ymusPulse 1.4s ease-in-out infinite;
      }
      @keyframes ymusPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      .ymus-hero-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 6px;
      }
      .ymus-hero-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
      }
      .ymus-now-title {
        font-size: 15px;
        font-weight: 800;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymus-now-sub {
        font-size: 11px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymus-viz-wrap {
        position: relative;
        height: 40px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
        cursor: pointer;
      }
      .ymus-viz {
        display: block;
        width: 100%;
        height: 100%;
      }
      .ymus-viz-tag {
        position: absolute;
        top: 3px;
        right: 6px;
        font-size: 9px;
        font-weight: 800;
        color: var(--text-muted);
        pointer-events: none;
      }
      .ymus-list-head {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ymus-view-title {
        font-size: 13px;
        font-weight: 800;
        margin-right: auto;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymus-input {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 9px;
        font-size: 11.5px;
        outline: none;
        min-width: 120px;
      }
      .ymus-input:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ymus-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ymus-btn[hidden] {
        display: none;
      }
      .ymus-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymus-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #1db954, #0ea5e9);
        color: #fff;
      }
      .ymus-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ymus-btn.is-active {
        background: rgba(29, 185, 84, 0.2);
        border-color: rgba(29, 185, 84, 0.55);
        color: #4ade80;
      }
      [data-theme="light"] .ymus-btn.is-active {
        color: #15803d;
      }
      .ymus-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .ymus-btn.is-danger {
        color: #dc2626;
      }
      .ymus-track-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding-right: 2px;
      }
      .ymus-track {
        display: grid;
        grid-template-columns: 28px minmax(0, 1fr) 52px auto;
        align-items: center;
        gap: 8px;
        padding: 7px 9px;
        border-radius: 10px;
        border: 1px solid transparent;
        background: var(--tile-bg);
        cursor: pointer;
        transition: background 0.1s ease, border-color 0.1s ease;
      }
      .ymus-track:hover {
        background: var(--hover);
        border-color: var(--border);
      }
      .ymus-track.is-current {
        background: rgba(29, 185, 84, 0.15);
        border-color: rgba(29, 185, 84, 0.45);
      }
      .ymus-t-num {
        text-align: center;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ymus-track.is-current .ymus-t-num {
        color: #4ade80;
      }
      [data-theme="light"] .ymus-track.is-current .ymus-t-num {
        color: #15803d;
      }
      .ymus-t-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
      }
      .ymus-t-title {
        font-weight: 700;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .ymus-t-artist {
        font-size: 10.5px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymus-badge-demo {
        font-size: 9px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(14, 165, 233, 0.18);
        color: #7dd3fc;
        flex-shrink: 0;
      }
      [data-theme="light"] .ymus-badge-demo {
        color: #0369a1;
      }
      .ymus-t-dur {
        text-align: right;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .ymus-t-acts {
        display: flex;
        align-items: center;
        gap: 3px;
      }
      .ymus-icon-btn {
        border: none;
        border-radius: 7px;
        background: transparent;
        color: var(--text-muted);
        width: 26px;
        height: 26px;
        font-size: 13px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background 0.1s ease, color 0.1s ease;
      }
      .ymus-icon-btn:hover {
        background: var(--input-bg);
        color: var(--text);
      }
      .ymus-icon-btn.is-fav {
        color: #fb7185;
      }
      [data-theme="light"] .ymus-icon-btn.is-fav {
        color: #e11d48;
      }
      .ymus-empty {
        padding: 28px 14px;
        text-align: center;
        border-radius: 12px;
        border: 1px dashed var(--border);
        background: var(--input-bg);
        color: var(--text-muted);
        font-size: 12px;
        line-height: 1.6;
      }
      /* EQ パネル */
      .ymus-eq-panel {
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex-shrink: 0;
      }
      .ymus-eq-panel[hidden] {
        display: none;
      }
      .ymus-eq-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ymus-eq-presets {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ymus-eq-bands {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
      }
      .ymus-eq-band {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        font-size: 10px;
        color: var(--text-muted);
        font-family: "JetBrains Mono", Consolas, monospace;
      }
      .ymus-eq-band input[type="range"] {
        width: 100%;
        accent-color: #1db954;
        cursor: pointer;
      }
      /* ドラッグ&ドロップオーバーレイ */
      .ymus-drop-overlay {
        position: absolute;
        inset: 8px;
        z-index: 20;
        border-radius: 14px;
        border: 2px dashed #1db954;
        background: rgba(15, 23, 42, 0.82);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 6px;
        color: #fff;
        font-size: 14px;
        font-weight: 800;
        pointer-events: none;
      }
      .ymus-drop-overlay[hidden] {
        display: none;
      }
      /* アプリ内モーダル */
      .ymus-modal-backdrop {
        position: absolute;
        inset: 0;
        z-index: 30;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(3px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .ymus-modal-backdrop[hidden] {
        display: none;
      }
      .ymus-modal {
        width: min(320px, 100%);
        border-radius: 14px;
        background: var(--window-bg, #181f2e);
        border: 1px solid var(--border-strong, var(--border));
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.4);
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
      }
      [data-theme="light"] .ymus-modal {
        background: var(--window-bg, #ffffff);
      }
      .ymus-modal-title {
        font-size: 13px;
        font-weight: 800;
      }
      .ymus-modal-desc {
        font-size: 11.5px;
        color: var(--text-muted);
        line-height: 1.5;
      }
      .ymus-modal-list {
        max-height: 170px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ymus-modal-item {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ymus-modal-item:hover {
        background: var(--hover);
      }
      .ymus-modal-item.is-checked {
        border-color: rgba(29, 185, 84, 0.55);
        background: rgba(29, 185, 84, 0.16);
      }
      .ymus-modal-row {
        display: flex;
        gap: 6px;
      }
      .ymus-modal-row .ymus-input {
        flex: 1;
        min-width: 0;
      }
      .ymus-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
        margin-top: 2px;
      }
      /* 下部コントロールバー */
      .ymus-bar {
        padding: 9px 14px 10px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .ymus-seek-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ymus-time {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 10.5px;
        color: var(--text-muted);
        min-width: 36px;
        font-variant-numeric: tabular-nums;
      }
      .ymus-time.is-right {
        text-align: right;
      }
      .ymus-range {
        flex: 1;
        min-width: 0;
        accent-color: #1db954;
        cursor: pointer;
        height: 4px;
      }
      .ymus-ctrl-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ymus-ctrl-left,
      .ymus-ctrl-center,
      .ymus-ctrl-right {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .ymus-play-btn {
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 50%;
        background: linear-gradient(135deg, #1db954, #0ea5e9);
        color: #fff;
        font-size: 15px;
        font-weight: 900;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 14px rgba(29, 185, 84, 0.35);
        transition: transform 0.1s ease, filter 0.12s ease;
      }
      .ymus-play-btn:hover {
        filter: brightness(1.08);
        transform: scale(1.04);
      }
      .ymus-ctl-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        height: 28px;
        min-width: 28px;
        padding: 0 8px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .ymus-ctl-btn:hover {
        background: var(--hover);
      }
      .ymus-ctl-btn.is-on {
        background: rgba(29, 185, 84, 0.2);
        border-color: rgba(29, 185, 84, 0.55);
        color: #4ade80;
      }
      [data-theme="light"] .ymus-ctl-btn.is-on {
        color: #15803d;
      }
      .ymus-vol-range {
        width: 74px;
        accent-color: #1db954;
        cursor: pointer;
      }
      .ymus-select {
        height: 28px;
        padding: 0 6px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-size: 10.5px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
      }
      .ymus-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ymus-select option {
        background: #ffffff;
        color: #0f172a;
      }
    `;
    document.head.appendChild(style);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function makeId(prefix = 'tr') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function hashAccent(seed) {
    let h = 0;
    const str = String(seed || '');
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return ACCENTS[Math.abs(h) % ACCENTS.length];
  }

  // ===== IndexedDB ヘルパー（ローカル音声ファイル永続化） =====
  function openDb() {
    return new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') return resolve(null);
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function idbGetAll() {
    const db = await openDb();
    if (!db) return [];
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        try {
          db.close();
        } catch {
          // ignore
        }
        resolve(val);
      };
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = () => done(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => done([]);
      } catch {
        done([]);
      }
    });
  }

  async function idbPut(record) {
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        try {
          db.close();
        } catch {
          // ignore
        }
        resolve(val);
      };
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(record);
        tx.oncomplete = () => done(true);
        tx.onerror = () => done(false);
        tx.onabort = () => done(false);
      } catch {
        done(false);
      }
    });
  }

  async function idbDelete(id) {
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        try {
          db.close();
        } catch {
          // ignore
        }
        resolve(val);
      };
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => done(true);
        tx.onerror = () => done(false);
        tx.onabort = () => done(false);
      } catch {
        done(false);
      }
    });
  }

  // ===== PCM WAV 生成（内蔵シンセデモ曲） =====
  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function encodeWav16(samples, sampleRate) {
    const numSamples = samples.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const s = clamp(samples[i], -1, 1);
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  function synthesizeDemoBlob(preset, durationSec) {
    const sr = 22050;
    const len = Math.floor(sr * durationSec);
    const buf = new Float32Array(len);

    if (preset === 'lofi') {
      const chords = [
        [53, 57, 60, 64], // Fmaj7
        [52, 55, 59, 62], // Em7
        [50, 53, 57, 60], // Dm7
        [48, 52, 55, 59], // Cmaj7
      ];
      const beatSec = 0.5;
      let rng = 1337;
      const noise = () => {
        rng = (rng * 1664525 + 1013904223) >>> 0;
        return (rng / 0xffffffff) * 2 - 1;
      };
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const bar = Math.floor(t / 4) % chords.length;
        const barT = t % 4;
        const env = Math.min(1, barT / 0.08) * Math.exp(-barT * 0.55);
        const chord = chords[bar];
        let v = 0;
        for (let k = 0; k < chord.length; k++) {
          const f = midiToFreq(chord[k]) * (1 + 0.002 * Math.sin(2 * Math.PI * 1.8 * t + k));
          v += Math.sin(2 * Math.PI * f * t) * 0.14 + Math.sin(4 * Math.PI * f * t) * 0.03;
        }
        v *= env;
        const bassF = midiToFreq(chord[0] - 12);
        v += Math.sin(2 * Math.PI * bassF * t) * 0.18 * Math.exp(-(t % 2) * 1.4);
        const kT = t % (beatSec * 2);
        if (kT < 0.16) {
          const kFreq = 110 * Math.exp(-kT * 24) + 38;
          v += Math.sin(2 * Math.PI * kFreq * kT) * 0.32 * Math.exp(-kT * 16);
        }
        const hT = t % (beatSec * 0.5);
        if (hT < 0.04) {
          v += noise() * 0.05 * Math.exp(-hT * 70);
        }
        v += noise() * 0.006;
        const fade = Math.min(1, t / 0.15, (durationSec - t) / 0.2);
        buf[i] = Math.tanh(v * 1.15) * fade * 0.78;
      }
    } else if (preset === 'synthwave') {
      const roots = [45, 41, 48, 43]; // Am - F - C - G
      const arpOffsets = [0, 7, 12, 15, 12, 7, 12, 19];
      const stepSec = 0.125;
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const bar = Math.floor(t / 4) % roots.length;
        const root = roots[bar];
        const step = Math.floor(t / stepSec);
        const stepT = t % stepSec;
        const bassF = midiToFreq(root);
        const sawBass = (2 * ((t * bassF) % 1) - 1) * 0.18 * Math.exp(-stepT * 10);
        const arpNote = root + 12 + arpOffsets[step % arpOffsets.length];
        const arpF = midiToFreq(arpNote);
        const arpEnv = Math.exp(-stepT * 14);
        const arp = (Math.sin(2 * Math.PI * arpF * t) * 0.18 + (2 * ((t * arpF) % 1) - 1) * 0.08) * arpEnv;
        const pad =
          (Math.sin(2 * Math.PI * midiToFreq(root + 12) * t) +
            Math.sin(2 * Math.PI * midiToFreq(root + 19) * t)) *
          0.08;
        const kT = t % 0.5;
        const kick =
          kT < 0.14
            ? Math.sin(2 * Math.PI * (130 * Math.exp(-kT * 28) + 42) * kT) * 0.34 * Math.exp(-kT * 18)
            : 0;
        const fade = Math.min(1, t / 0.1, (durationSec - t) / 0.2);
        buf[i] = Math.tanh((sawBass + arp + pad + kick) * 1.1) * fade * 0.76;
      }
    } else {
      const notes = [60, 64, 67, 71, 74, 76];
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const swell = 0.55 + 0.45 * Math.sin((2 * Math.PI * t) / 6 - Math.PI / 2);
        let v =
          (Math.sin(2 * Math.PI * midiToFreq(48) * t) * 0.16 +
            Math.sin(2 * Math.PI * midiToFreq(55) * t) * 0.12 +
            Math.sin(2 * Math.PI * midiToFreq(64) * t) * 0.09) *
          swell;
        const bellIdx = Math.floor(t / 3) % notes.length;
        const bT = t % 3;
        const bF = midiToFreq(notes[bellIdx]);
        v += (Math.sin(2 * Math.PI * bF * t) * 0.2 + Math.sin(2 * Math.PI * bF * 2 * t) * 0.05) * Math.exp(-bT * 1.6);
        const fade = Math.min(1, t / 0.6, (durationSec - t) / 0.8);
        buf[i] = Math.tanh(v) * fade * 0.8;
      }
    }

    return encodeWav16(buf, sr);
  }

  function parseFileMeta(fileName) {
    const clean = String(fileName || 'Untitled').replace(/\.[^.]+$/, '').trim();
    const parts = clean.split(/\s+-\s+/);
    if (parts.length >= 2) {
      return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
    }
    return { artist: 'ローカルライブラリ', title: clean || 'Untitled' };
  }

  function probeAudioDuration(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const a = new Audio();
      let done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        a.onloadedmetadata = null;
        a.onerror = null;
        a.removeAttribute('src');
        URL.revokeObjectURL(url);
        resolve(Number.isFinite(val) && val > 0 ? val : 0);
      };
      const timer = setTimeout(() => finish(0), 4000);
      a.preload = 'metadata';
      a.onloadedmetadata = () => finish(a.duration);
      a.onerror = () => finish(0);
      a.src = url;
    });
  }

  function loadPrefs() {
    const def = {
      favorites: ['demo_lofi'],
      playlists: [
        { id: 'pl_focus', name: '集中ワーク', trackIds: ['demo_lofi', 'demo_ambient'] },
      ],
      volume: 0.78,
      shuffle: false,
      repeat: 'all', // 'off' | 'all' | 'one'
      rate: 1,
      eqGains: [0, 0, 0, 0, 0],
      eqPreset: 'flat',
      vizMode: 'bars', // 'bars' | 'wave'
    };
    let saved = null;
    try {
      saved = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      saved = null;
    }
    if (!saved || typeof saved !== 'object') return def;

    const favorites = Array.isArray(saved.favorites)
      ? Array.from(new Set(saved.favorites.filter((x) => typeof x === 'string')))
      : def.favorites;
    const playlists = Array.isArray(saved.playlists)
      ? saved.playlists
          .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
          .map((p) => ({
            id: p.id,
            name: p.name.slice(0, 28),
            trackIds: Array.isArray(p.trackIds)
              ? Array.from(new Set(p.trackIds.filter((x) => typeof x === 'string')))
              : [],
          }))
      : def.playlists;
    const vol = Number(saved.volume);
    const rate = Number(saved.rate);
    const eqPreset =
      typeof saved.eqPreset === 'string' &&
      (saved.eqPreset === 'custom' || Object.prototype.hasOwnProperty.call(EQ_PRESETS, saved.eqPreset))
        ? saved.eqPreset
        : 'custom';

    return {
      favorites,
      playlists,
      volume: Number.isFinite(vol) ? clamp(vol, 0, 1) : def.volume,
      shuffle: Boolean(saved.shuffle),
      repeat: ['off', 'all', 'one'].includes(saved.repeat) ? saved.repeat : def.repeat,
      rate: [0.75, 1, 1.25, 1.5].includes(rate) ? rate : 1,
      eqGains:
        Array.isArray(saved.eqGains) && saved.eqGains.length === 5
          ? saved.eqGains.map((g) => (Number.isFinite(Number(g)) ? clamp(Math.round(Number(g)), -12, 12) : 0))
          : def.eqGains,
      eqPreset,
      vizMode: saved.vizMode === 'wave' ? 'wave' : 'bars',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: '音楽プレイヤー Pro',
    description: 'ローカル音声読込・プレイリスト・5バンド EQ・リアルタイムビジュアライザ搭載',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    accent: 'linear-gradient(135deg, #1db954, #0ea5e9)',
    width: 780,
    height: 580,
    minWidth: 480,
    minHeight: 420,
    order: 270,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;
      const prefs = loadPrefs();
      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = prefs.volume;
      audio.playbackRate = prefs.rate;

      let closed = false;
      let tracks = DEMO_TRACKS.map((t) => ({ ...t }));
      const blobUrls = new Map(); // trackId -> ObjectURL
      let currentView = 'all'; // 'all' | 'fav' | 'pl:<id>'
      let searchQuery = '';
      let currentTrackId = tracks[0]?.id || null;
      let loadedUrl = '';
      let playToken = 0;
      let isPlaying = false;
      let isMuted = prefs.volume === 0;
      let lastNonZeroVolume = prefs.volume > 0 ? prefs.volume : 0.78;
      let isSeeking = false;
      let showEq = false;
      let dragCounter = 0;

      // Web Audio パイプライン
      let audioCtx = null;
      let analyser = null;
      let eqNodes = [];
      let freqBuf = null;
      let timeBuf = null;
      let vizCssW = 300;
      let vizCssH = 40;
      let vizDpr = 1;
      let rafId = 0;

      body.innerHTML = `
        <div class="ymus-app" tabindex="0">
          <div class="ymus-body">
            <aside class="ymus-side">
              <div class="ymus-side-sec"><span>ライブラリ</span></div>
              <div class="ymus-nav-list" id="ymus-lib-nav"></div>

              <div class="ymus-side-sec" style="margin-top:6px">
                <span>プレイリスト</span>
                <button type="button" class="ymus-mini-icon-btn" id="ymus-new-pl" title="プレイリスト作成" aria-label="プレイリスト作成">＋</button>
              </div>
              <div class="ymus-nav-list" id="ymus-pl-nav"></div>

              <div class="ymus-side-foot">
                <button type="button" class="ymus-btn is-primary" id="ymus-add-files">＋ 音声を追加</button>
                <input type="file" id="ymus-file-input" accept="audio/*" multiple hidden />
                <div style="font-size:10px;color:var(--text-muted);line-height:1.4;text-align:center">
                  MP3 / WAV / OGG / M4A<br/>ドラッグ＆ドロップ対応
                </div>
              </div>
            </aside>

            <main class="ymus-main">
              <section class="ymus-hero">
                <div class="ymus-cover" id="ymus-cover" style="background:${ACCENTS[0]}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                </div>
                <div class="ymus-hero-info">
                  <div class="ymus-hero-top">
                    <div style="min-width:0;flex:1">
                      <div class="ymus-now-title" id="ymus-now-title">曲を選択して再生</div>
                      <div class="ymus-now-sub" id="ymus-now-sub">内蔵デモ曲または手元の音声を再生できます</div>
                    </div>
                    <button type="button" class="ymus-btn" id="ymus-eq-toggle" aria-pressed="false">EQ</button>
                  </div>
                  <div class="ymus-viz-wrap" id="ymus-viz-wrap" role="button" tabindex="0" title="クリックで表示切替（バー / 波形）" aria-label="ビジュアライザ表示切替">
                    <canvas class="ymus-viz" id="ymus-viz"></canvas>
                    <span class="ymus-viz-tag" id="ymus-viz-tag">BARS</span>
                  </div>
                </div>
              </section>

              <section class="ymus-eq-panel" id="ymus-eq-panel" hidden>
                <div class="ymus-eq-head">
                  <strong style="font-size:11.5px">5バンド・イコライザ</strong>
                  <div class="ymus-eq-presets" id="ymus-eq-presets" role="group" aria-label="EQプリセット">
                    ${Object.entries(EQ_PRESETS)
                      .map(
                        ([k, p]) =>
                          `<button type="button" class="ymus-btn" style="padding:3px 8px;font-size:10px" data-eq-preset="${k}" aria-pressed="false">${esc(p.label)}</button>`
                      )
                      .join('')}
                  </div>
                </div>
                <div class="ymus-eq-bands" id="ymus-eq-bands">
                  ${EQ_LABELS.map(
                    (lbl, idx) => `
                    <label class="ymus-eq-band">
                      <span id="ymus-eq-val-${idx}">0 dB</span>
                      <input type="range" min="-12" max="12" step="1" value="${prefs.eqGains[idx]}" data-eq-band="${idx}" aria-label="${lbl} イコライザ" />
                      <span>${lbl}</span>
                    </label>
                  `
                  ).join('')}
                </div>
              </section>

              <div class="ymus-list-head">
                <div class="ymus-view-title" id="ymus-view-title">すべての曲</div>
                <input type="search" class="ymus-input" id="ymus-search" placeholder="曲名・アーティスト検索..." aria-label="曲を検索" />
                <button type="button" class="ymus-btn is-danger" id="ymus-del-pl" hidden>プレイリスト削除</button>
              </div>

              <div class="ymus-track-scroll" id="ymus-track-list"></div>
            </main>
          </div>

          <footer class="ymus-bar">
            <div class="ymus-seek-row">
              <span class="ymus-time" id="ymus-cur-time">0:00</span>
              <input type="range" class="ymus-range" id="ymus-seek" min="0" max="1000" value="0" aria-label="再生位置" />
              <span class="ymus-time is-right" id="ymus-tot-time">0:00</span>
            </div>
            <div class="ymus-ctrl-row">
              <div class="ymus-ctrl-left">
                <button type="button" class="ymus-ctl-btn" id="ymus-shuffle" title="シャッフル" aria-label="シャッフル" aria-pressed="false">⇄</button>
                <button type="button" class="ymus-ctl-btn" id="ymus-repeat" title="リピート" aria-label="リピート">↻</button>
              </div>
              <div class="ymus-ctrl-center">
                <button type="button" class="ymus-ctl-btn" id="ymus-prev" title="前の曲" aria-label="前の曲">⏮</button>
                <button type="button" class="ymus-play-btn" id="ymus-play" title="再生 / 一時停止 (Space)" aria-label="再生 / 一時停止">▶</button>
                <button type="button" class="ymus-ctl-btn" id="ymus-next" title="次の曲" aria-label="次の曲">⏭</button>
              </div>
              <div class="ymus-ctrl-right">
                <select class="ymus-select" id="ymus-rate" title="再生速度" aria-label="再生速度">
                  <option value="0.75">0.75x</option>
                  <option value="1">1.0x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                </select>
                <button type="button" class="ymus-ctl-btn" id="ymus-mute" title="ミュート" aria-label="ミュート" aria-pressed="false">🔊</button>
                <input type="range" class="ymus-vol-range" id="ymus-vol" min="0" max="100" value="${Math.round(prefs.volume * 100)}" title="音量" aria-label="音量" />
              </div>
            </div>
          </footer>

          <div class="ymus-drop-overlay" id="ymus-drop-overlay" hidden>
            <div>🎵 ここに音声ファイルをドロップ</div>
            <div style="font-size:11px;font-weight:600;opacity:0.8">ライブラリへ追加してブラウザ内に保存します</div>
          </div>

          <div class="ymus-modal-backdrop" id="ymus-modal-backdrop" hidden>
            <div class="ymus-modal" id="ymus-modal" role="dialog" aria-modal="true"></div>
          </div>
        </div>
      `;

      // DOM 参照
      const appRoot = body.querySelector('.ymus-app');
      const libNavEl = body.querySelector('#ymus-lib-nav');
      const plNavEl = body.querySelector('#ymus-pl-nav');
      const fileInputEl = body.querySelector('#ymus-file-input');
      const coverEl = body.querySelector('#ymus-cover');
      const nowTitleEl = body.querySelector('#ymus-now-title');
      const nowSubEl = body.querySelector('#ymus-now-sub');
      const eqToggleBtn = body.querySelector('#ymus-eq-toggle');
      const eqPanelEl = body.querySelector('#ymus-eq-panel');
      const vizWrapEl = body.querySelector('#ymus-viz-wrap');
      const vizCanvas = body.querySelector('#ymus-viz');
      const vizCtx = vizCanvas.getContext('2d');
      const vizTagEl = body.querySelector('#ymus-viz-tag');
      const viewTitleEl = body.querySelector('#ymus-view-title');
      const searchEl = body.querySelector('#ymus-search');
      const delPlBtn = body.querySelector('#ymus-del-pl');
      const trackListEl = body.querySelector('#ymus-track-list');
      const curTimeEl = body.querySelector('#ymus-cur-time');
      const totTimeEl = body.querySelector('#ymus-tot-time');
      const seekEl = body.querySelector('#ymus-seek');
      const shuffleBtn = body.querySelector('#ymus-shuffle');
      const repeatBtn = body.querySelector('#ymus-repeat');
      const prevBtn = body.querySelector('#ymus-prev');
      const playBtn = body.querySelector('#ymus-play');
      const nextBtn = body.querySelector('#ymus-next');
      const rateSel = body.querySelector('#ymus-rate');
      const muteBtn = body.querySelector('#ymus-mute');
      const volEl = body.querySelector('#ymus-vol');
      const dropOverlay = body.querySelector('#ymus-drop-overlay');
      const modalBackdrop = body.querySelector('#ymus-modal-backdrop');
      const modalBox = body.querySelector('#ymus-modal');

      rateSel.value = String(prefs.rate);

      function savePrefs() {
        try {
          if (OS.storage && typeof OS.storage.set === 'function') {
            OS.storage.set(STORAGE_KEY, prefs);
          }
        } catch {
          // ignore storage errors
        }
      }

      // ===== アプリ内モーダル =====
      function closeModal() {
        modalBackdrop.hidden = true;
        modalBox.innerHTML = '';
      }

      function openNewPlaylistModal(initialTrackId = null) {
        modalBox.innerHTML = `
          <div class="ymus-modal-title">新しいプレイリスト</div>
          <input type="text" class="ymus-input" id="ymus-modal-pl-name" maxlength="28" placeholder="プレイリスト名を入力..." value="お気に入りミックス" />
          <div class="ymus-modal-actions">
            <button type="button" class="ymus-btn" id="ymus-modal-cancel">キャンセル</button>
            <button type="button" class="ymus-btn is-primary" id="ymus-modal-ok">作成</button>
          </div>
        `;
        modalBackdrop.hidden = false;
        const inp = modalBox.querySelector('#ymus-modal-pl-name');
        const submit = () => {
          const name = inp.value.trim().slice(0, 28);
          if (!name) return;
          const pl = { id: makeId('pl'), name, trackIds: initialTrackId ? [initialTrackId] : [] };
          prefs.playlists.push(pl);
          if (!initialTrackId) currentView = `pl:${pl.id}`;
          savePrefs();
          renderSidebar();
          renderTrackList();
          closeModal();
          if (initialTrackId) notifySafe('プレイリストに追加しました', name);
        };
        modalBox.querySelector('#ymus-modal-cancel').addEventListener('click', closeModal);
        modalBox.querySelector('#ymus-modal-ok').addEventListener('click', submit);
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });
        inp.focus();
        inp.select();
      }

      function openAddToPlaylistModal(trackId) {
        const track = getTrackById(trackId);
        if (!track) return;
        const renderPicker = () => {
          modalBox.innerHTML = `
            <div class="ymus-modal-title">プレイリストへ追加</div>
            <div class="ymus-modal-desc">${esc(track.title)}</div>
            <div class="ymus-modal-list">
              ${
                prefs.playlists.length === 0
                  ? '<div class="ymus-modal-desc">まだプレイリストがありません。下で新規作成できます。</div>'
                  : prefs.playlists
                      .map((pl) => {
                        const checked = pl.trackIds.includes(trackId);
                        return `
                          <button type="button" class="ymus-modal-item${checked ? ' is-checked' : ''}" data-pick-pl="${esc(pl.id)}">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📃 ${esc(pl.name)}</span>
                            <span>${checked ? '✓ 追加済' : '＋'}</span>
                          </button>
                        `;
                      })
                      .join('')
              }
            </div>
            <div class="ymus-modal-row">
              <input type="text" class="ymus-input" id="ymus-quick-pl" maxlength="28" placeholder="新規プレイリスト名..." />
              <button type="button" class="ymus-btn is-primary" id="ymus-quick-add">作成して追加</button>
            </div>
            <div class="ymus-modal-actions">
              <button type="button" class="ymus-btn" id="ymus-modal-done">閉じる</button>
            </div>
          `;
          modalBox.querySelectorAll('[data-pick-pl]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const pl = prefs.playlists.find((p) => p.id === btn.dataset.pickPl);
              if (!pl) return;
              if (pl.trackIds.includes(trackId)) {
                pl.trackIds = pl.trackIds.filter((x) => x !== trackId);
              } else {
                pl.trackIds.push(trackId);
              }
              savePrefs();
              renderSidebar();
              renderTrackList();
              renderPicker();
            });
          });
          const quickInp = modalBox.querySelector('#ymus-quick-pl');
          const createAndAdd = () => {
            const name = quickInp.value.trim().slice(0, 28);
            if (!name) return;
            prefs.playlists.push({ id: makeId('pl'), name, trackIds: [trackId] });
            savePrefs();
            renderSidebar();
            renderTrackList();
            notifySafe('プレイリストに追加しました', name);
            renderPicker();
          };
          modalBox.querySelector('#ymus-quick-add').addEventListener('click', createAndAdd);
          quickInp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              createAndAdd();
            }
          });
          modalBox.querySelector('#ymus-modal-done').addEventListener('click', closeModal);
        };
        renderPicker();
        modalBackdrop.hidden = false;
      }

      function openConfirmDeletePlaylistModal(pl) {
        modalBox.innerHTML = `
          <div class="ymus-modal-title">プレイリストを削除</div>
          <div class="ymus-modal-desc">「${esc(pl.name)}」を削除しますか？（ライブラリ内の曲自体は消えません）</div>
          <div class="ymus-modal-actions">
            <button type="button" class="ymus-btn" id="ymus-modal-cancel">キャンセル</button>
            <button type="button" class="ymus-btn is-danger" id="ymus-modal-del">削除する</button>
          </div>
        `;
        modalBackdrop.hidden = false;
        modalBox.querySelector('#ymus-modal-cancel').addEventListener('click', closeModal);
        modalBox.querySelector('#ymus-modal-del').addEventListener('click', () => {
          prefs.playlists = prefs.playlists.filter((p) => p.id !== pl.id);
          if (currentView === `pl:${pl.id}`) currentView = 'all';
          savePrefs();
          renderSidebar();
          renderTrackList();
          closeModal();
        });
      }

      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });

      // ===== Web Audio 初期化 =====
      function ensureAudioGraph() {
        if (audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
          return;
        }
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try {
          audioCtx = new Ctx();
          const source = audioCtx.createMediaElementSource(audio);
          eqNodes = EQ_FREQS.map((freq, idx) => {
            const f = audioCtx.createBiquadFilter();
            f.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking';
            f.frequency.value = freq;
            f.Q.value = 1.1;
            f.gain.value = prefs.eqGains[idx] || 0;
            return f;
          });
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.8;
          freqBuf = new Uint8Array(analyser.frequencyBinCount);
          timeBuf = new Uint8Array(analyser.fftSize);

          let node = source;
          eqNodes.forEach((f) => {
            node.connect(f);
            node = f;
          });
          node.connect(analyser);
          analyser.connect(audioCtx.destination);
        } catch {
          audioCtx = null;
          analyser = null;
          eqNodes = [];
          freqBuf = null;
          timeBuf = null;
        }
      }

      function getTrackById(id) {
        return tracks.find((t) => t.id === id) || null;
      }

      function getVisibleTracks() {
        let list = tracks;
        if (currentView === 'fav') {
          list = tracks.filter((t) => prefs.favorites.includes(t.id));
        } else if (currentView.startsWith('pl:')) {
          const plId = currentView.slice(3);
          const pl = prefs.playlists.find((p) => p.id === plId);
          const ids = pl ? pl.trackIds : [];
          list = ids.map((id) => getTrackById(id)).filter(Boolean);
        }
        const q = searchQuery.trim().toLowerCase();
        if (q) {
          list = list.filter((t) => `${t.title} ${t.artist} ${t.album || ''}`.toLowerCase().includes(q));
        }
        return list;
      }

      function getTrackUrl(track) {
        if (blobUrls.has(track.id)) return blobUrls.get(track.id);
        let blob = track.blob || null;
        if (!blob && track.isDemo) {
          blob = synthesizeDemoBlob(track.preset, track.duration);
          track.blob = blob;
        }
        if (!blob) return '';
        const url = URL.createObjectURL(blob);
        blobUrls.set(track.id, url);
        return url;
      }

      // ===== 再生制御 =====
      async function loadAndPlay(trackId, autoPlay = true) {
        const track = getTrackById(trackId);
        if (!track) return;
        const url = getTrackUrl(track);
        if (!url) return;

        const token = ++playToken;
        currentTrackId = track.id;
        if (loadedUrl !== url) {
          loadedUrl = url;
          audio.src = url;
          audio.load();
          seekEl.value = '0';
          curTimeEl.textContent = '0:00';
        }
        audio.playbackRate = prefs.rate;
        updateNowPlayingUI();
        renderTrackList();

        if (autoPlay) {
          ensureAudioGraph();
          try {
            await audio.play();
            if (closed || token !== playToken) return;
            audio.playbackRate = prefs.rate;
            isPlaying = true;
          } catch (err) {
            if (closed || token !== playToken || err?.name === 'AbortError') return;
            isPlaying = false;
            notifySafe('再生できませんでした', err?.message || '音声ファイル形式を確認してください');
          }
          updateTransportUI();
          if (isPlaying) startVizLoop();
          else drawVizFrame();
        }
      }

      async function togglePlay() {
        if (!currentTrackId) {
          const vis = getVisibleTracks();
          const first = vis[0] || tracks[0];
          if (first) await loadAndPlay(first.id, true);
          return;
        }
        if (!loadedUrl) {
          await loadAndPlay(currentTrackId, true);
          return;
        }
        if (audio.paused) {
          const token = ++playToken;
          ensureAudioGraph();
          try {
            await audio.play();
            if (closed || token !== playToken) return;
            audio.playbackRate = prefs.rate;
            isPlaying = true;
          } catch (err) {
            if (closed || token !== playToken || err?.name === 'AbortError') return;
            isPlaying = false;
          }
        } else {
          playToken += 1;
          audio.pause();
          isPlaying = false;
        }
        updateTransportUI();
        if (isPlaying) startVizLoop();
        else {
          stopVizLoop();
          drawVizFrame();
        }
      }

      function playAdjacent(step, autoAdvance = false) {
        const list = getVisibleTracks();
        const pool = list.length > 0 ? list : tracks;
        if (pool.length === 0) return;

        if (!autoAdvance && step < 0 && audio.currentTime > 3) {
          audio.currentTime = 0;
          return;
        }

        if (prefs.shuffle && pool.length > 1) {
          const others = pool.filter((t) => t.id !== currentTrackId);
          const pick = others[Math.floor(Math.random() * others.length)];
          if (pick) loadAndPlay(pick.id, true);
          return;
        }

        const idx = pool.findIndex((t) => t.id === currentTrackId);
        let nextIdx = idx === -1 ? 0 : idx + step;
        if (nextIdx >= pool.length) {
          if (!autoAdvance || prefs.repeat === 'all') {
            nextIdx = 0;
          } else {
            audio.pause();
            isPlaying = false;
            stopVizLoop();
            updateTransportUI();
            drawVizFrame();
            return;
          }
        } else if (nextIdx < 0) {
          nextIdx = pool.length - 1;
        }
        loadAndPlay(pool[nextIdx].id, true);
      }

      // ===== UI 描画 =====
      function renderSidebar() {
        const favCount = tracks.filter((t) => prefs.favorites.includes(t.id)).length;
        libNavEl.innerHTML = `
          <button type="button" class="ymus-nav-btn${currentView === 'all' ? ' is-active' : ''}" data-view="all">
            <span class="ymus-nav-label">🎵 すべての曲</span>
            <span class="ymus-nav-cnt">${tracks.length}</span>
          </button>
          <button type="button" class="ymus-nav-btn${currentView === 'fav' ? ' is-active' : ''}" data-view="fav">
            <span class="ymus-nav-label">♥ お気に入り</span>
            <span class="ymus-nav-cnt">${favCount}</span>
          </button>
        `;

        if (prefs.playlists.length === 0) {
          plNavEl.innerHTML = '<div style="font-size:10.5px;color:var(--text-muted);padding:4px 8px">まだありません</div>';
        } else {
          plNavEl.innerHTML = prefs.playlists
            .map((pl) => {
              const cnt = pl.trackIds.filter((id) => getTrackById(id)).length;
              const active = currentView === `pl:${pl.id}`;
              return `
                <button type="button" class="ymus-nav-btn${active ? ' is-active' : ''}" data-view="pl:${esc(pl.id)}">
                  <span class="ymus-nav-label">📃 ${esc(pl.name)}</span>
                  <span class="ymus-nav-cnt">${cnt}</span>
                </button>
              `;
            })
            .join('');
        }
      }

      function updateNowPlayingUI() {
        const cur = getTrackById(currentTrackId);
        if (!cur) {
          nowTitleEl.textContent = '曲を選択して再生';
          nowSubEl.textContent = '内蔵デモ曲または手元の音声を再生できます';
          coverEl.style.background = ACCENTS[0];
          totTimeEl.textContent = '0:00';
          return;
        }
        nowTitleEl.textContent = cur.title;
        nowSubEl.textContent = `${cur.artist}${cur.album ? ` — ${cur.album}` : ''}`;
        coverEl.style.background = cur.accent || ACCENTS[0];
        const dur =
          loadedUrl && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : cur.duration;
        totTimeEl.textContent = formatTime(dur);
      }

      function updateTransportUI() {
        playBtn.textContent = isPlaying ? '⏸' : '▶';
        coverEl.classList.toggle('is-playing', isPlaying);
        shuffleBtn.classList.toggle('is-on', prefs.shuffle);
        shuffleBtn.setAttribute('aria-pressed', prefs.shuffle ? 'true' : 'false');
        repeatBtn.classList.toggle('is-on', prefs.repeat !== 'off');
        repeatBtn.textContent = prefs.repeat === 'one' ? '↻1' : '↻';
        repeatBtn.title =
          prefs.repeat === 'one' ? '1曲リピート' : prefs.repeat === 'all' ? '全曲リピート' : 'リピート OFF';
        const effectiveMuted = isMuted || audio.volume === 0;
        muteBtn.setAttribute('aria-pressed', effectiveMuted ? 'true' : 'false');
        muteBtn.textContent = effectiveMuted ? '🔇' : audio.volume < 0.45 ? '🔉' : '🔊';
      }

      function updateEqUI() {
        eqToggleBtn.classList.toggle('is-active', showEq);
        eqToggleBtn.setAttribute('aria-pressed', showEq ? 'true' : 'false');
        eqPanelEl.hidden = !showEq;
        prefs.eqGains.forEach((g, idx) => {
          const valEl = body.querySelector(`#ymus-eq-val-${idx}`);
          const rng = body.querySelector(`[data-eq-band="${idx}"]`);
          if (valEl) valEl.textContent = `${g > 0 ? '+' : ''}${g} dB`;
          if (rng) rng.value = String(g);
          if (eqNodes[idx]) {
            if (audioCtx) eqNodes[idx].gain.setTargetAtTime(g, audioCtx.currentTime, 0.02);
            else eqNodes[idx].gain.value = g;
          }
        });
        body.querySelectorAll('[data-eq-preset]').forEach((btn) => {
          const active = btn.dataset.eqPreset === prefs.eqPreset;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function renderTrackList() {
        if (currentView === 'all') {
          viewTitleEl.textContent = 'すべての曲';
          delPlBtn.hidden = true;
        } else if (currentView === 'fav') {
          viewTitleEl.textContent = 'お気に入り';
          delPlBtn.hidden = true;
        } else if (currentView.startsWith('pl:')) {
          const pl = prefs.playlists.find((p) => p.id === currentView.slice(3));
          viewTitleEl.textContent = pl ? `📃 ${pl.name}` : 'プレイリスト';
          delPlBtn.hidden = !pl;
        }

        const list = getVisibleTracks();
        if (list.length === 0) {
          trackListEl.innerHTML = `<div class="ymus-empty">${
            searchQuery.trim()
              ? '検索条件に一致する曲がありません。'
              : '曲が入っていません。<br/>左の「＋ 音声を追加」またはドラッグ＆ドロップで追加できます。'
          }</div>`;
          return;
        }

        const inPlaylistView = currentView.startsWith('pl:');
        trackListEl.innerHTML = list
          .map((t, i) => {
            const isCur = t.id === currentTrackId;
            const isFav = prefs.favorites.includes(t.id);
            const delTitle = inPlaylistView ? 'このプレイリストから外す' : t.isDemo ? '' : 'ライブラリから削除';
            return `
              <div class="ymus-track${isCur ? ' is-current' : ''}" data-track-id="${esc(t.id)}">
                <div class="ymus-t-num">${isCur && isPlaying ? '♫' : i + 1}</div>
                <div class="ymus-t-meta">
                  <div class="ymus-t-title">
                    <span style="overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</span>
                    ${t.isDemo ? '<span class="ymus-badge-demo">内蔵</span>' : ''}
                  </div>
                  <div class="ymus-t-artist">${esc(t.artist)}</div>
                </div>
                <div class="ymus-t-dur">${formatTime(t.duration)}</div>
                <div class="ymus-t-acts">
                  <button type="button" class="ymus-icon-btn${isFav ? ' is-fav' : ''}" data-act="fav" title="お気に入り" aria-label="お気に入り" aria-pressed="${isFav ? 'true' : 'false'}">${isFav ? '♥' : '♡'}</button>
                  <button type="button" class="ymus-icon-btn" data-act="addpl" title="プレイリストへ追加" aria-label="プレイリストへ追加">＋</button>
                  ${delTitle ? `<button type="button" class="ymus-icon-btn" data-act="del" title="${delTitle}" aria-label="${delTitle}">×</button>` : ''}
                </div>
              </div>
            `;
          })
          .join('');
      }

      // ===== ビジュアライザ描画 =====
      function resizeVizCanvas() {
        const rect = vizWrapEl.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        vizDpr = Math.min(window.devicePixelRatio || 1, 2);
        vizCssW = Math.round(rect.width);
        vizCssH = Math.round(rect.height);
        vizCanvas.width = Math.round(vizCssW * vizDpr);
        vizCanvas.height = Math.round(vizCssH * vizDpr);
        if (!isPlaying) drawVizFrame();
      }

      function drawVizFrame() {
        if (closed || !vizCtx) return;
        const w = vizCssW;
        const h = vizCssH;
        vizCtx.setTransform(vizDpr, 0, 0, vizDpr, 0, 0);
        vizCtx.clearRect(0, 0, w, h);

        if (analyser && isPlaying && freqBuf && timeBuf) {
          if (prefs.vizMode === 'bars') {
            analyser.getByteFrequencyData(freqBuf);
            const count = 32;
            const gap = 2;
            const barW = Math.max(2, (w - gap * (count - 1) - 8) / count);
            const grad = vizCtx.createLinearGradient(0, h, 0, 0);
            grad.addColorStop(0, '#1db954');
            grad.addColorStop(0.6, '#0ea5e9');
            grad.addColorStop(1, '#a855f7');
            vizCtx.fillStyle = grad;
            for (let i = 0; i < count; i++) {
              const val = freqBuf[i] / 255;
              const bh = Math.max(2, val * (h - 6));
              const x = 4 + i * (barW + gap);
              vizCtx.fillRect(x, h - bh - 2, barW, bh);
            }
          } else {
            analyser.getByteTimeDomainData(timeBuf);
            vizCtx.strokeStyle = '#1db954';
            vizCtx.lineWidth = 2;
            vizCtx.beginPath();
            const step = w / timeBuf.length;
            for (let i = 0; i < timeBuf.length; i++) {
              const x = i * step;
              const y = ((timeBuf[i] - 128) / 128) * (h * 0.42) + h / 2;
              if (i === 0) vizCtx.moveTo(x, y);
              else vizCtx.lineTo(x, y);
            }
            vizCtx.stroke();
          }
        } else {
          vizCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          vizCtx.lineWidth = 1.5;
          vizCtx.beginPath();
          vizCtx.moveTo(6, h / 2);
          vizCtx.lineTo(w - 6, h / 2);
          vizCtx.stroke();
        }
      }

      function stopVizLoop() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }

      function startVizLoop() {
        if (rafId || closed) return;
        const tick = () => {
          if (closed || !isPlaying) {
            rafId = 0;
            drawVizFrame();
            return;
          }
          drawVizFrame();
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }

      // ===== ローカル音声ファイル追加 =====
      async function addAudioFiles(fileList) {
        const files = Array.from(fileList || []).filter(
          (f) => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(f.name)
        );
        if (files.length === 0) {
          notifySafe('音声ファイルが見つかりません', 'MP3 / WAV / OGG / M4A などに対応しています');
          return;
        }

        let added = 0;
        let persistedAll = true;
        let firstNewId = null;
        for (const file of files) {
          if (closed) break;
          const meta = parseFileMeta(file.name);
          const duration = await probeAudioDuration(file);
          if (closed) break;
          const record = {
            id: makeId('loc'),
            title: meta.title,
            artist: meta.artist,
            album: 'ローカルファイル',
            duration,
            accent: hashAccent(file.name),
            isDemo: false,
            addedAt: Date.now(),
            blob: file,
          };
          tracks.push(record);
          const ok = await idbPut(record);
          if (!ok) persistedAll = false;
          if (!firstNewId) firstNewId = record.id;
          added += 1;
        }

        if (closed || added === 0) return;
        renderSidebar();
        renderTrackList();
        notifySafe(
          'ライブラリに追加しました',
          persistedAll ? `${added} 曲を取り込みました` : `${added} 曲を追加（保存領域の上限により一時読み込み）`
        );
        if (firstNewId && !isPlaying) {
          loadAndPlay(firstNewId, true);
        }
      }

      // ===== Audio イベント =====
      audio.addEventListener('timeupdate', () => {
        if (isSeeking) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        curTimeEl.textContent = formatTime(audio.currentTime);
        if (dur > 0) {
          totTimeEl.textContent = formatTime(dur);
          seekEl.value = String(Math.round((audio.currentTime / dur) * 1000));
        }
      });

      audio.addEventListener('loadedmetadata', () => {
        audio.playbackRate = prefs.rate;
        const cur = getTrackById(currentTrackId);
        if (cur && Number.isFinite(audio.duration) && audio.duration > 0) {
          cur.duration = audio.duration;
          totTimeEl.textContent = formatTime(audio.duration);
          renderTrackList();
        }
      });

      audio.addEventListener('ended', () => {
        if (closed) return;
        if (prefs.repeat === 'one') {
          const token = ++playToken;
          audio.currentTime = 0;
          audio.playbackRate = prefs.rate;
          audio.play().catch((err) => {
            if (closed || token !== playToken || err?.name === 'AbortError') return;
            isPlaying = false;
            stopVizLoop();
            updateTransportUI();
            drawVizFrame();
          });
          return;
        }
        playAdjacent(1, true);
      });

      audio.addEventListener('play', () => {
        isPlaying = true;
        audio.playbackRate = prefs.rate;
        updateTransportUI();
        renderTrackList();
        startVizLoop();
      });

      audio.addEventListener('pause', () => {
        isPlaying = false;
        stopVizLoop();
        updateTransportUI();
        renderTrackList();
        drawVizFrame();
      });

      // ===== UI イベント =====
      body.querySelector('#ymus-add-files').addEventListener('click', () => fileInputEl.click());
      fileInputEl.addEventListener('change', (e) => {
        addAudioFiles(e.target.files);
        fileInputEl.value = '';
      });

      body.querySelector('.ymus-side').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-view]');
        if (!btn) return;
        currentView = btn.dataset.view;
        renderSidebar();
        renderTrackList();
      });

      body.querySelector('#ymus-new-pl').addEventListener('click', () => openNewPlaylistModal());

      delPlBtn.addEventListener('click', () => {
        if (!currentView.startsWith('pl:')) return;
        const pl = prefs.playlists.find((p) => p.id === currentView.slice(3));
        if (pl) openConfirmDeletePlaylistModal(pl);
      });

      searchEl.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTrackList();
      });

      trackListEl.addEventListener('click', async (e) => {
        const row = e.target.closest('[data-track-id]');
        if (!row) return;
        const id = row.dataset.trackId;
        const actBtn = e.target.closest('[data-act]');

        if (actBtn) {
          e.stopPropagation();
          const act = actBtn.dataset.act;
          if (act === 'fav') {
            if (prefs.favorites.includes(id)) {
              prefs.favorites = prefs.favorites.filter((x) => x !== id);
            } else {
              prefs.favorites.push(id);
            }
            savePrefs();
            renderSidebar();
            renderTrackList();
          } else if (act === 'addpl') {
            openAddToPlaylistModal(id);
          } else if (act === 'del') {
            if (currentView.startsWith('pl:')) {
              const pl = prefs.playlists.find((p) => p.id === currentView.slice(3));
              if (pl) {
                pl.trackIds = pl.trackIds.filter((x) => x !== id);
                savePrefs();
                renderSidebar();
                renderTrackList();
              }
              return;
            }
            const t = getTrackById(id);
            if (!t || t.isDemo) return;
            tracks = tracks.filter((x) => x.id !== id);
            prefs.favorites = prefs.favorites.filter((x) => x !== id);
            prefs.playlists.forEach((p) => {
              p.trackIds = p.trackIds.filter((x) => x !== id);
            });
            if (blobUrls.has(id)) {
              URL.revokeObjectURL(blobUrls.get(id));
              blobUrls.delete(id);
            }
            if (currentTrackId === id) {
              playToken += 1;
              audio.pause();
              audio.removeAttribute('src');
              audio.load();
              loadedUrl = '';
              isPlaying = false;
              stopVizLoop();
              seekEl.value = '0';
              curTimeEl.textContent = '0:00';
              currentTrackId = tracks[0]?.id || null;
              updateNowPlayingUI();
              updateTransportUI();
              drawVizFrame();
            }
            await idbDelete(id);
            savePrefs();
            renderSidebar();
            renderTrackList();
          }
          return;
        }

        if (id === currentTrackId && loadedUrl) {
          togglePlay();
        } else {
          loadAndPlay(id, true);
        }
      });

      // コントロールバー
      playBtn.addEventListener('click', togglePlay);
      prevBtn.addEventListener('click', () => playAdjacent(-1, false));
      nextBtn.addEventListener('click', () => playAdjacent(1, false));

      shuffleBtn.addEventListener('click', () => {
        prefs.shuffle = !prefs.shuffle;
        savePrefs();
        updateTransportUI();
      });

      repeatBtn.addEventListener('click', () => {
        const order = ['off', 'all', 'one'];
        prefs.repeat = order[(order.indexOf(prefs.repeat) + 1) % order.length];
        savePrefs();
        updateTransportUI();
      });

      const finishSeek = () => {
        if (!isSeeking) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        if (dur > 0) audio.currentTime = (Number(seekEl.value) / 1000) * dur;
        isSeeking = false;
      };
      seekEl.addEventListener('pointerdown', () => {
        isSeeking = true;
      });
      seekEl.addEventListener('input', () => {
        isSeeking = true;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        curTimeEl.textContent = formatTime((Number(seekEl.value) / 1000) * dur);
      });
      seekEl.addEventListener('change', finishSeek);
      seekEl.addEventListener('pointerup', finishSeek);
      seekEl.addEventListener('pointercancel', finishSeek);

      volEl.addEventListener('input', () => {
        const v = clamp(Number(volEl.value) / 100, 0, 1);
        if (v > 0) lastNonZeroVolume = v;
        isMuted = v === 0;
        audio.muted = isMuted;
        audio.volume = v;
        prefs.volume = v;
        updateTransportUI();
      });
      volEl.addEventListener('change', savePrefs);

      muteBtn.addEventListener('click', () => {
        if (isMuted || audio.volume === 0) {
          isMuted = false;
          audio.muted = false;
          if (audio.volume === 0) {
            audio.volume = lastNonZeroVolume;
            prefs.volume = lastNonZeroVolume;
            volEl.value = String(Math.round(lastNonZeroVolume * 100));
            savePrefs();
          }
        } else {
          isMuted = true;
          audio.muted = true;
        }
        updateTransportUI();
      });

      rateSel.addEventListener('change', () => {
        prefs.rate = Number(rateSel.value) || 1;
        audio.playbackRate = prefs.rate;
        savePrefs();
      });

      // EQ
      eqToggleBtn.addEventListener('click', () => {
        showEq = !showEq;
        updateEqUI();
      });

      body.querySelector('#ymus-eq-presets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-eq-preset]');
        if (!btn) return;
        const key = btn.dataset.eqPreset;
        const preset = EQ_PRESETS[key];
        if (!preset) return;
        prefs.eqPreset = key;
        prefs.eqGains = [...preset.gains];
        savePrefs();
        updateEqUI();
      });

      const eqBandsEl = body.querySelector('#ymus-eq-bands');
      eqBandsEl.addEventListener('input', (e) => {
        const rng = e.target.closest('[data-eq-band]');
        if (!rng) return;
        const idx = Number(rng.dataset.eqBand);
        prefs.eqGains[idx] = clamp(Math.round(Number(rng.value) || 0), -12, 12);
        prefs.eqPreset = 'custom';
        updateEqUI();
      });
      eqBandsEl.addEventListener('change', savePrefs);

      // ビジュアライザ表示モード切替
      const toggleVizMode = () => {
        prefs.vizMode = prefs.vizMode === 'bars' ? 'wave' : 'bars';
        vizTagEl.textContent = prefs.vizMode === 'wave' ? 'WAVE' : 'BARS';
        savePrefs();
        drawVizFrame();
      };
      vizTagEl.textContent = prefs.vizMode === 'wave' ? 'WAVE' : 'BARS';
      vizWrapEl.addEventListener('click', toggleVizMode);
      vizWrapEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          toggleVizMode();
        }
      });

      // ドラッグ＆ドロップ（ファイルドラッグ時のみ表示）
      const hasDraggedFiles = (e) =>
        Boolean(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));
      const clearDropOverlay = () => {
        dragCounter = 0;
        dropOverlay.hidden = true;
      };
      appRoot.addEventListener('dragenter', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
        dragCounter += 1;
        dropOverlay.hidden = false;
      });
      appRoot.addEventListener('dragover', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
      });
      appRoot.addEventListener('dragleave', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
        dragCounter = Math.max(0, dragCounter - 1);
        if (dragCounter === 0) dropOverlay.hidden = true;
      });
      appRoot.addEventListener('drop', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
        clearDropOverlay();
        if (e.dataTransfer?.files?.length) {
          addAudioFiles(e.dataTransfer.files);
        }
      });
      window.addEventListener('dragend', clearDropOverlay);
      window.addEventListener('blur', clearDropOverlay);

      // キーボードショートカット
      appRoot.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalBackdrop.hidden) {
          e.preventDefault();
          closeModal();
          return;
        }
        if (!modalBackdrop.hidden) return;
        if (e.target.matches('button, input, select, textarea, a, [role="button"]')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          togglePlay();
        }
      });

      const resizeObserver =
        typeof ResizeObserver === 'function' ? new ResizeObserver(resizeVizCanvas) : null;
      resizeObserver?.observe(vizWrapEl);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          playToken += 1;
          savePrefs();
          stopVizLoop();
          window.removeEventListener('dragend', clearDropOverlay);
          window.removeEventListener('blur', clearDropOverlay);
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
          blobUrls.forEach((url) => URL.revokeObjectURL(url));
          blobUrls.clear();
          if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
          resizeObserver?.disconnect();
        });
      }

      // 初期描画 + IndexedDB から保存済みローカル曲を読み込み
      updateNowPlayingUI();
      updateTransportUI();
      updateEqUI();
      renderSidebar();
      renderTrackList();
      requestAnimationFrame(() => {
        if (!closed) {
          resizeVizCanvas();
          drawVizFrame();
        }
      });

      idbGetAll().then((saved) => {
        if (closed || saved.length === 0) return;
        saved.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
        saved.forEach((rec) => {
          if (rec && rec.id && rec.blob && !tracks.some((t) => t.id === rec.id)) {
            tracks.push(rec);
          }
        });
        renderSidebar();
        renderTrackList();
      });
    },
  });
})();