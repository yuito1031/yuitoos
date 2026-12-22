/* ===== YuitoOS Store App: Slide Maker (Presentation) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'slides';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'slides_decks_data';

  const THEMES = {
    midnight: {
      name: 'Midnight',
      bg: 'linear-gradient(135deg, #0f172a, #1e1b4b)',
      bgFlat: '#0f172a',
      bgFlat2: '#1e1b4b',
      surface: 'rgba(255, 255, 255, 0.08)',
      text: '#f8fafc',
      muted: '#cbd5e1',
      accent: '#38bdf8',
      accent2: '#818cf8',
    },
    ocean: {
      name: 'Ocean',
      bg: 'linear-gradient(135deg, #082f49, #0f766e)',
      bgFlat: '#082f49',
      bgFlat2: '#0f766e',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#f0fdfa',
      muted: '#bae6fd',
      accent: '#2dd4bf',
      accent2: '#38bdf8',
    },
    aurora: {
      name: 'Aurora',
      bg: 'linear-gradient(135deg, #3b0764, #be185d)',
      bgFlat: '#3b0764',
      bgFlat2: '#be185d',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#fdf4ff',
      muted: '#fbcfe8',
      accent: '#f472b6',
      accent2: '#c084fc',
    },
    sunset: {
      name: 'Sunset',
      bg: 'linear-gradient(135deg, #431407, #c2410c)',
      bgFlat: '#431407',
      bgFlat2: '#c2410c',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#fff7ed',
      muted: '#fed7aa',
      accent: '#fb923c',
      accent2: '#facc15',
    },
    emerald: {
      name: 'Emerald',
      bg: 'linear-gradient(135deg, #022c22, #065f46)',
      bgFlat: '#022c22',
      bgFlat2: '#065f46',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#ecfdf5',
      muted: '#a7f3d0',
      accent: '#34d399',
      accent2: '#22d3ee',
    },
    minimal: {
      name: 'Minimal',
      bg: 'linear-gradient(135deg, #ffffff, #f1f5f9)',
      bgFlat: '#ffffff',
      bgFlat2: '#f1f5f9',
      surface: 'rgba(15, 23, 42, 0.05)',
      text: '#0f172a',
      muted: '#475569',
      accent: '#2563eb',
      accent2: '#6366f1',
    },
  };

  const LAYOUTS = [
    { id: 'cover', label: '表紙' },
    { id: 'bullets', label: '箇条書き' },
    { id: 'twoCol', label: '2カラム' },
    { id: 'media', label: '画像＋解説' },
    { id: 'metric', label: '強調数値' },
  ];

  const VALID_LAYOUT_IDS = new Set(LAYOUTS.map((l) => l.id));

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
      // ignore storage errors
    }
    return false;
  }

  function sanitizeImageDataUrl(val) {
    if (typeof val !== 'string') return '';
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(val) ? val : '';
  }

  function sanitizeFilename(name, fallback = 'presentation') {
    const cleaned = String(name || '')
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim();
    return cleaned || fallback;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ysld-app, .ysld-app *,
      .ysld-present, .ysld-present * {
        box-sizing: border-box;
      }
      .ysld-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        position: relative;
      }
      .ysld-app [hidden],
      .ysld-present [hidden],
      .ysld-present[hidden] {
        display: none !important;
      }
      .ysld-btn,
      .ysld-select,
      .ysld-input,
      .ysld-textarea,
      .ysld-theme-btn {
        font-family: inherit;
      }
      .ysld-btn:focus-visible,
      .ysld-select:focus-visible,
      .ysld-input:focus-visible,
      .ysld-textarea:focus-visible,
      .ysld-theme-btn:focus-visible,
      .ysld-thumb-item:focus-visible {
        outline: 2px solid #f97316;
        outline-offset: 2px;
      }
      /* トップバー */
      .ysld-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ysld-deck-editor {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ysld-deck-editor .ysld-input {
        flex: 1;
        max-width: 320px;
      }
      .ysld-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 7px;
        border-right: 1px solid var(--border);
      }
      .ysld-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .ysld-select,
      .ysld-input,
      .ysld-textarea {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 11.5px;
        outline: none;
      }
      .ysld-select:focus,
      .ysld-input:focus,
      .ysld-textarea:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ysld-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ysld-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ysld-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease, opacity 0.12s ease;
      }
      .ysld-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ysld-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .ysld-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #f97316, #ec4899);
        color: #fff;
      }
      .ysld-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ysld-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ysld-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .ysld-btn.is-danger {
        color: #dc2626;
      }
      .ysld-btn.is-danger.is-confirm {
        border-color: transparent;
        background: #ef4444;
        color: #fff;
      }
      /* 3ペイン本体 */
      .ysld-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      /* 左サムネイル一覧 */
      .ysld-left {
        width: 172px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .ysld-left-head {
        padding: 8px;
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .ysld-thumb-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ysld-thumb-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 5px;
        border-radius: 10px;
        border: 2px solid transparent;
        background: var(--input-bg);
        cursor: pointer;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .ysld-thumb-item:hover {
        background: var(--hover);
      }
      .ysld-thumb-item.is-active {
        border-color: #f97316;
        background: rgba(249, 115, 22, 0.14);
      }
      .ysld-thumb-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10px;
        font-weight: 800;
        color: var(--text-muted);
      }
      .ysld-thumb-card {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 6px;
        padding: 7px 8px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        overflow: hidden;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.25);
      }
      .ysld-thumb-title {
        font-size: 9.5px;
        font-weight: 800;
        line-height: 1.25;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .ysld-thumb-sub {
        font-size: 8px;
        opacity: 0.78;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysld-left-foot {
        padding: 6px 8px;
        border-top: 1px solid var(--border);
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;
      }
      /* 中央ステージ＋スピーカーノート */
      .ysld-center {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .ysld-stage {
        flex: 1;
        min-height: 0;
        padding: 14px;
        background: radial-gradient(circle at 50% 40%, rgba(148, 163, 184, 0.14), rgba(15, 23, 42, 0.28));
        overflow: hidden;
      }
      .ysld-stage-inner {
        width: 100%;
        height: 100%;
        container-type: size;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ysld-canvas {
        width: min(100cqw, calc(100cqh * 16 / 9), 720px);
        aspect-ratio: 16 / 9;
        border-radius: 14px;
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.42);
        border: 1px solid rgba(255, 255, 255, 0.14);
        position: relative;
        overflow: hidden;
        padding: 5.5% 6.5%;
        display: flex;
        flex-direction: column;
        container-type: inline-size;
      }
      /* スライド内部デザイン（プレビュー＆発表モード共用） */
      .ysld-slide-tag {
        font-size: clamp(8px, 1.9cqw, 16px);
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 1.8%;
      }
      .ysld-slide-h1 {
        font-size: clamp(14px, 4.4cqw, 46px);
        font-weight: 900;
        line-height: 1.2;
        margin: 0;
        letter-spacing: -0.02em;
        word-break: break-word;
      }
      .ysld-slide-h2 {
        font-size: clamp(12px, 3.2cqw, 34px);
        font-weight: 900;
        line-height: 1.22;
        margin: 0 0 3.2%;
        letter-spacing: -0.015em;
        word-break: break-word;
      }
      .ysld-slide-sub {
        font-size: clamp(9px, 2.2cqw, 22px);
        line-height: 1.5;
        margin-top: 2.5%;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .ysld-cover-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .ysld-accent-bar {
        width: 12%;
        height: 4px;
        border-radius: 999px;
        margin-top: 3%;
      }
      .ysld-bullets {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 2.8%;
        flex: 1;
        justify-content: center;
        overflow: hidden;
      }
      .ysld-bullets li {
        font-size: clamp(9px, 2.15cqw, 22px);
        line-height: 1.45;
        display: flex;
        align-items: flex-start;
        gap: 0.6em;
        word-break: break-word;
      }
      .ysld-bullet-dot {
        width: 0.45em;
        height: 0.45em;
        border-radius: 50%;
        margin-top: 0.48em;
        flex-shrink: 0;
      }
      .ysld-twocol {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 3.5%;
      }
      .ysld-col-box {
        border-radius: 12px;
        padding: 4.5% 5.5%;
        display: flex;
        flex-direction: column;
        gap: 3%;
        overflow: hidden;
      }
      .ysld-col-head {
        font-size: clamp(10px, 2.2cqw, 22px);
        font-weight: 800;
        word-break: break-word;
      }
      .ysld-col-body {
        font-size: clamp(8.5px, 1.85cqw, 18px);
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
        overflow: hidden;
      }
      .ysld-media-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1.15fr 1fr;
        gap: 4%;
        align-items: center;
      }
      .ysld-media-frame {
        width: 100%;
        height: 100%;
        max-height: 100%;
        border-radius: 12px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: clamp(9px, 1.8cqw, 16px);
      }
      .ysld-media-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .ysld-metric-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 2.5%;
      }
      .ysld-metric-val {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: clamp(22px, 9.5cqw, 92px);
        font-weight: 900;
        line-height: 1;
        letter-spacing: -0.03em;
        word-break: break-word;
      }
      .ysld-slide-foot {
        position: absolute;
        right: 3.5%;
        bottom: 3%;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: clamp(7.5px, 1.4cqw, 13px);
        opacity: 0.55;
      }
      /* 発表者ノート */
      .ysld-notes-bar {
        padding: 8px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
        flex-shrink: 0;
      }
      .ysld-notes-bar textarea {
        width: 100%;
        height: 46px;
        resize: none;
      }
      /* 右インスペクタ */
      .ysld-right {
        width: 248px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-left: 1px solid var(--border);
        padding: 10px 11px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      @container (max-width: 780px) {
        .ysld-left {
          width: 136px;
        }
        .ysld-right {
          width: 204px;
        }
      }
      @container (max-width: 640px) {
        .ysld-left {
          width: 116px;
        }
        .ysld-right {
          width: 186px;
        }
        .ysld-stage {
          padding: 8px;
        }
      }
      .ysld-sec {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ysld-sec-lbl {
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--text-muted);
      }
      .ysld-layout-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 4px;
      }
      .ysld-theme-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5px;
      }
      .ysld-theme-btn {
        height: 30px;
        border-radius: 8px;
        border: 2px solid transparent;
        cursor: pointer;
        font-size: 9.5px;
        font-weight: 800;
        color: #fff;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
      }
      .ysld-theme-btn.is-light {
        color: #0f172a;
        text-shadow: none;
        border-color: var(--border);
      }
      .ysld-theme-btn.is-sel {
        border-color: #f97316;
        box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.35);
      }
      .ysld-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ysld-field input,
      .ysld-field textarea {
        width: 100%;
      }
      /* 発表モード（全画面オーバーレイ） */
      .ysld-present {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #020617;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .ysld-present-stage {
        width: min(94vw, calc(84vh * 16 / 9));
        aspect-ratio: 16 / 9;
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65);
        cursor: pointer;
      }
      .ysld-present-stage .ysld-canvas {
        max-width: none;
        width: 100%;
        height: 100%;
        border-radius: 0;
        border: none;
      }
      .ysld-present-hud {
        position: fixed;
        left: 50%;
        bottom: 18px;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(8px);
        color: #f8fafc;
        font-size: 11.5px;
        z-index: 2;
      }
      .ysld-present .ysld-btn {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.18);
        color: #f8fafc;
      }
      .ysld-present .ysld-btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.22);
        border-color: rgba(255, 255, 255, 0.32);
      }
      .ysld-present .ysld-btn.is-active {
        background: #f97316;
        border-color: transparent;
        color: #fff;
      }
      .ysld-present .ysld-btn.is-danger {
        color: #fca5a5;
      }
      .ysld-present-note {
        position: fixed;
        left: 50%;
        bottom: 66px;
        transform: translateX(-50%);
        max-width: min(760px, 90vw);
        padding: 10px 14px;
        border-radius: 11px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #e2e8f0;
        font-size: 12.5px;
        line-height: 1.5;
        z-index: 2;
        white-space: pre-wrap;
      }
      .ysld-present-prog {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.12);
      }
      .ysld-present-prog > div {
        height: 100%;
        background: linear-gradient(90deg, #f97316, #ec4899);
        transition: width 0.2s ease;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId(prefix = 's') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function sanitizeSlide(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const str = (v, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '');
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('sl'),
      layout: VALID_LAYOUT_IDS.has(raw.layout) ? raw.layout : 'bullets',
      tag: str(raw.tag, 60),
      title: str(raw.title, 120),
      subtitle: str(raw.subtitle, 500),
      body: str(raw.body, 2000),
      col1Title: str(raw.col1Title, 100),
      col1Body: str(raw.col1Body, 1000),
      col2Title: str(raw.col2Title, 100),
      col2Body: str(raw.col2Body, 1000),
      metric: str(raw.metric, 40),
      image: sanitizeImageDataUrl(raw.image),
      notes: str(raw.notes, 2000),
    };
  }

  function sanitizeDeck(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.slides)) return null;
    const slides = raw.slides.map(sanitizeSlide).filter(Boolean);
    if (slides.length === 0) return null;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('deck'),
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 40) : '無題の資料',
      theme: THEMES[raw.theme] ? raw.theme : 'midnight',
      updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : Date.now(),
      slides,
    };
  }

  function createSeedDeck() {
    return {
      id: 'deck_seed',
      title: 'YuitoOS 紹介プレゼン',
      theme: 'midnight',
      updatedAt: Date.now(),
      slides: [
        {
          id: 'sl_1',
          layout: 'cover',
          tag: 'PRODUCT OVERVIEW',
          title: 'YuitoOS 2026',
          subtitle: 'ブラウザひとつで完結する、次世代Webデスクトップ環境',
          body: '',
          col1Title: '',
          col1Body: '',
          col2Title: '',
          col2Body: '',
          metric: '',
          image: '',
          notes: '最初に全体コンセプトを一言で紹介。右キーまたはスペースで次のスライドへ進みます。',
        },
        {
          id: 'sl_2',
          layout: 'bullets',
          tag: 'KEY FEATURES',
          title: 'YuitoOS が選ばれる 4つの理由',
          subtitle: '',
          body: 'インストール不要・ブラウザを開くだけで即起動\n表計算・マインドマップ・ペイントなど豊富なストアアプリ\nすべてのデータはローカル完結で高速＆プライバシー安心\nライト / ダークテーマやウィンドウ操作に完全対応',
          col1Title: '',
          col1Body: '',
          col2Title: '',
          col2Body: '',
          metric: '',
          image: '',
          notes: '4つの強みを順番にテンポよく説明。ローカル完結の安心感を強調する。',
        },
        {
          id: 'sl_3',
          layout: 'twoCol',
          tag: 'WORKFLOW',
          title: '作業スタイルに合わせた柔軟な構成',
          subtitle: '',
          body: '',
          col1Title: '🛠 クリエイティブ＆開発',
          col1Body: 'コードエディタ、ペイントスタジオ、マインドマップ、スライドメーカーを組み合わせてアイデアを即カタチに。',
          col2Title: '📊 業務＆ライフ管理',
          col2Body: '表計算エディタ、家計簿ダッシュボード、カンバン、ポモドーロタイマーで日々の生産性を最大化。',
          metric: '',
          image: '',
          notes: '左は作る系、右は管理系アプリの例として紹介する。',
        },
        {
          id: 'sl_4',
          layout: 'metric',
          tag: 'MILESTONE',
          title: '標準＋ストアアプリ合計',
          subtitle: '日常のタスクからエンタメまで、すべてワンストップで完結',
          body: '',
          col1Title: '',
          col1Body: '',
          col2Title: '',
          col2Body: '',
          metric: '35+ Apps',
          image: '',
          notes: '数字でインパクトを出して締めくくる。質疑応答へ。',
        },
      ],
    };
  }

  function loadData() {
    const raw = storageGet(STORAGE_KEY, null);
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.decks)) {
      const seed = createSeedDeck();
      return { activeDeckId: seed.id, decks: [seed] };
    }
    const decks = raw.decks.map(sanitizeDeck).filter(Boolean);
    if (decks.length === 0) {
      const seed = createSeedDeck();
      return { activeDeckId: seed.id, decks: [seed] };
    }
    const activeDeckId = decks.some((d) => d.id === raw.activeDeckId) ? raw.activeDeckId : decks[0].id;
    return { activeDeckId, decks };
  }

  function compressImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          const maxSide = 880;
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            const ratio = Math.min(maxSide / w, maxSide / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
          }
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          const ctx2d = cv.getContext('2d');
          if (!ctx2d) {
            resolve(null);
            return;
          }
          ctx2d.drawImage(img, 0, 0, w, h);
          try {
            resolve(sanitizeImageDataUrl(cv.toDataURL('image/jpeg', 0.8)));
          } catch {
            resolve(null);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function buildSlideInnerHtml(slide, theme, index, total, esc) {
    const safeImg = sanitizeImageDataUrl(slide.image);
    const tagHtml = slide.tag
      ? `<div class="ysld-slide-tag" style="color:${theme.accent}">${esc(slide.tag)}</div>`
      : '';
    const footHtml = `<div class="ysld-slide-foot" style="color:${theme.muted}">${index + 1} / ${total}</div>`;

    if (slide.layout === 'cover') {
      return `
        <div class="ysld-cover-wrap">
          ${tagHtml}
          <h1 class="ysld-slide-h1" style="color:${theme.text}">${esc(slide.title || '無題のプレゼン')}</h1>
          ${slide.subtitle ? `<div class="ysld-slide-sub" style="color:${theme.muted}">${esc(slide.subtitle)}</div>` : ''}
          <div class="ysld-accent-bar" style="background:linear-gradient(90deg, ${theme.accent}, ${theme.accent2})"></div>
        </div>
        ${footHtml}
      `;
    }

    if (slide.layout === 'twoCol') {
      return `
        ${tagHtml}
        <h2 class="ysld-slide-h2" style="color:${theme.text}">${esc(slide.title || '2カラム比較')}</h2>
        <div class="ysld-twocol">
          <div class="ysld-col-box" style="background:${theme.surface}">
            <div class="ysld-col-head" style="color:${theme.accent}">${esc(slide.col1Title || '左カラム')}</div>
            <div class="ysld-col-body" style="color:${theme.text}">${esc(slide.col1Body || '')}</div>
          </div>
          <div class="ysld-col-box" style="background:${theme.surface}">
            <div class="ysld-col-head" style="color:${theme.accent2}">${esc(slide.col2Title || '右カラム')}</div>
            <div class="ysld-col-body" style="color:${theme.text}">${esc(slide.col2Body || '')}</div>
          </div>
        </div>
        ${footHtml}
      `;
    }

    if (slide.layout === 'media') {
      return `
        ${tagHtml}
        <h2 class="ysld-slide-h2" style="color:${theme.text}">${esc(slide.title || '画像スライド')}</h2>
        <div class="ysld-media-grid">
          <div class="ysld-media-frame" style="background:${theme.surface};color:${theme.muted}">
            ${safeImg ? `<img src="${safeImg}" alt="" />` : '<span>右パネルから画像を追加</span>'}
          </div>
          <div class="ysld-col-body" style="color:${theme.text}">${esc(slide.body || slide.subtitle || '')}</div>
        </div>
        ${footHtml}
      `;
    }

    if (slide.layout === 'metric') {
      return `
        <div class="ysld-metric-wrap">
          ${tagHtml}
          <div class="ysld-metric-val" style="color:${theme.accent}">${esc(slide.metric || '100%')}</div>
          <h2 class="ysld-slide-h2" style="color:${theme.text};margin-bottom:0">${esc(slide.title || '重要指標')}</h2>
          ${slide.subtitle ? `<div class="ysld-slide-sub" style="color:${theme.muted};margin-top:0">${esc(slide.subtitle)}</div>` : ''}
        </div>
        ${footHtml}
      `;
    }

    // bullets (default)
    const lines = String(slide.body || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return `
      ${tagHtml}
      <h2 class="ysld-slide-h2" style="color:${theme.text}">${esc(slide.title || '見出し')}</h2>
      <ul class="ysld-bullets">
        ${(lines.length ? lines : ['右パネルの本文欄に1行ずつ入力すると箇条書きになります'])
          .map(
            (ln) =>
              `<li style="color:${theme.text}"><span class="ysld-bullet-dot" style="background:${theme.accent}"></span><span>${esc(ln)}</span></li>`
          )
          .join('')}
      </ul>
      ${footHtml}
    `;
  }

  // 単一HTMLプレゼンファイル書き出し
  function exportStandaloneHtml(deck, esc, trackUrl) {
    const theme = THEMES[deck.theme] || THEMES.midnight;
    const slidesHtml = deck.slides
      .map(
        (sl, idx) =>
          `<section class="slide${idx === 0 ? ' active' : ''}" style="background:${theme.bg}">${buildSlideInnerHtml(
            sl,
            theme,
            idx,
            deck.slides.length,
            esc
          )}</section>`
      )
      .join('\n');

    const doc = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(deck.title)}</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;background:#020617;color:#f8fafc;font-family:"Segoe UI","Hiragino Sans",sans-serif;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .slide{display:none;width:min(96vw,calc(92vh * 16 / 9));aspect-ratio:16/9;border-radius:14px;padding:5.5% 6.5%;position:relative;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.6);container-type:inline-size}
  .slide.active{display:flex}
  .ysld-slide-tag{font-size:clamp(10px,1.9cqw,18px);font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:1.8%}
  .ysld-slide-h1{font-size:clamp(22px,4.6cqw,56px);font-weight:900;line-height:1.2;margin:0;word-break:break-word}
  .ysld-slide-h2{font-size:clamp(18px,3.3cqw,40px);font-weight:900;line-height:1.22;margin:0 0 3.2%;word-break:break-word}
  .ysld-slide-sub{font-size:clamp(12px,2.2cqw,26px);line-height:1.5;margin-top:2.5%;white-space:pre-wrap;word-break:break-word}
  .ysld-cover-wrap{flex:1;display:flex;flex-direction:column;justify-content:center}
  .ysld-accent-bar{width:12%;height:5px;border-radius:999px;margin-top:3%}
  .ysld-bullets{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2.8%;flex:1;justify-content:center}
  .ysld-bullets li{font-size:clamp(12px,2.2cqw,26px);line-height:1.45;display:flex;align-items:flex-start;gap:.6em;word-break:break-word}
  .ysld-bullet-dot{width:.45em;height:.45em;border-radius:50%;margin-top:.48em;flex-shrink:0}
  .ysld-twocol{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:3.5%}
  .ysld-col-box{border-radius:12px;padding:4.5% 5.5%;display:flex;flex-direction:column;gap:3%;overflow:hidden}
  .ysld-col-head{font-size:clamp(13px,2.2cqw,26px);font-weight:800;word-break:break-word}
  .ysld-col-body{font-size:clamp(11px,1.9cqw,22px);line-height:1.55;white-space:pre-wrap;word-break:break-word;overflow:hidden}
  .ysld-media-grid{flex:1;min-height:0;display:grid;grid-template-columns:1.15fr 1fr;gap:4%;align-items:center}
  .ysld-media-frame{width:100%;height:100%;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center}
  .ysld-media-frame img{width:100%;height:100%;object-fit:cover;display:block}
  .ysld-metric-wrap{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2.5%}
  .ysld-metric-val{font-family:Consolas,monospace;font-size:clamp(34px,9.5cqw,112px);font-weight:900;line-height:1;word-break:break-word}
  .ysld-slide-foot{position:absolute;right:3.5%;bottom:3%;font-family:Consolas,monospace;font-size:clamp(10px,1.4cqw,16px);opacity:.55}
  .hint{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);font-size:12px;color:#94a3b8;opacity:.75;pointer-events:none}
</style>
</head>
<body>
${slidesHtml}
<div class="hint">← / → キーまたはクリックでスライド切替</div>
<script>
const slides=[...document.querySelectorAll('.slide')];let i=0;
const show=n=>{if(n<0||n>=slides.length)return;slides[i].classList.remove('active');i=n;slides[i].classList.add('active')};
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown')show(i+1);
  else if(e.key==='ArrowLeft'||e.key==='Backspace'||e.key==='PageUp')show(i-1);
  else if(e.key==='Home')show(0);
  else if(e.key==='End')show(slides.length-1);
});
document.addEventListener('click',()=>show(i+1<slides.length?i+1:0));
</script>
</body>
</html>`;

    const blob = new Blob([doc], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    trackUrl(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizeFilename(deck.title, 'presentation')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => trackUrl(url, true), 1200);
  }

  // ===== Canvas 描画ヘルパー =====
  function wrapCanvasLines(ctx, text, maxW) {
    const out = [];
    String(text || '')
      .split('\n')
      .forEach((para) => {
        let line = '';
        for (const ch of Array.from(para)) {
          if (ctx.measureText(line + ch).width > maxW && line) {
            out.push(line);
            line = ch;
          } else {
            line += ch;
          }
        }
        out.push(line);
      });
    return out;
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, x, y, w, h, r) {
    const imgRatio = img.width / Math.max(1, img.height);
    const boxRatio = w / Math.max(1, h);
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  }

  // 現在スライドを 1280x720 PNG で書き出し
  function exportSlidePng(deck, slide, idx) {
    return new Promise((resolve) => {
      const theme = THEMES[deck.theme] || THEMES.midnight;
      const W = 1280;
      const H = 720;
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const c = cv.getContext('2d');
      if (!c) {
        resolve(false);
        return;
      }

      const grad = c.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, theme.bgFlat);
      grad.addColorStop(1, theme.bgFlat2);
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);

      const drawFinish = () => {
        c.fillStyle = theme.muted;
        c.font = '600 18px Consolas, monospace';
        c.textAlign = 'right';
        c.textBaseline = 'alphabetic';
        c.fillText(`${idx + 1} / ${deck.slides.length}`, W - 44, H - 28);
        try {
          const a = document.createElement('a');
          a.href = cv.toDataURL('image/png');
          a.download = `${sanitizeFilename(deck.title, 'slide')}-${idx + 1}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          resolve(true);
        } catch {
          resolve(false);
        }
      };

      const padX = 84;
      const padY = 64;
      c.textAlign = 'left';
      c.textBaseline = 'top';

      if (slide.layout === 'cover') {
        let y = 195;
        if (slide.tag) {
          c.fillStyle = theme.accent;
          c.font = '800 22px sans-serif';
          c.fillText(slide.tag.toUpperCase(), padX, y, W - padX * 2);
          y += 40;
        }
        c.fillStyle = theme.text;
        c.font = '900 60px "Segoe UI", "Hiragino Sans", sans-serif';
        wrapCanvasLines(c, slide.title || '無題のプレゼン', W - padX * 2)
          .slice(0, 3)
          .forEach((ln) => {
            c.fillText(ln, padX, y);
            y += 72;
          });
        if (slide.subtitle) {
          y += 10;
          c.fillStyle = theme.muted;
          c.font = '500 28px "Segoe UI", "Hiragino Sans", sans-serif';
          wrapCanvasLines(c, slide.subtitle, W - padX * 2)
            .slice(0, 4)
            .forEach((ln) => {
              c.fillText(ln, padX, y);
              y += 40;
            });
        }
        const barGrad = c.createLinearGradient(padX, 0, padX + 140, 0);
        barGrad.addColorStop(0, theme.accent);
        barGrad.addColorStop(1, theme.accent2);
        c.fillStyle = barGrad;
        roundedRectPath(c, padX, Math.min(y + 18, H - 64), 140, 7, 4);
        c.fill();
        drawFinish();
        return;
      }

      if (slide.layout === 'metric') {
        c.textAlign = 'center';
        let y = 155;
        if (slide.tag) {
          c.fillStyle = theme.accent;
          c.font = '800 22px sans-serif';
          c.fillText(slide.tag.toUpperCase(), W / 2, y, W - padX * 2);
          y += 44;
        }
        c.fillStyle = theme.accent;
        const metricStr = slide.metric || '100%';
        let mFontSize = 120;
        c.font = `900 ${mFontSize}px Consolas, monospace`;
        while (mFontSize > 48 && c.measureText(metricStr).width > W - padX * 2) {
          mFontSize -= 8;
          c.font = `900 ${mFontSize}px Consolas, monospace`;
        }
        c.fillText(metricStr, W / 2, y);
        y += mFontSize + 24;
        c.fillStyle = theme.text;
        c.font = '900 42px "Segoe UI", "Hiragino Sans", sans-serif';
        wrapCanvasLines(c, slide.title || '', W - padX * 2)
          .slice(0, 2)
          .forEach((ln) => {
            c.fillText(ln, W / 2, y);
            y += 54;
          });
        if (slide.subtitle) {
          y += 6;
          c.fillStyle = theme.muted;
          c.font = '500 26px "Segoe UI", "Hiragino Sans", sans-serif';
          wrapCanvasLines(c, slide.subtitle, W - padX * 2)
            .slice(0, 3)
            .forEach((ln) => {
              c.fillText(ln, W / 2, y);
              y += 38;
            });
        }
        drawFinish();
        return;
      }

      // 共通ヘッダ（twoCol / media / bullets）
      let y = padY;
      if (slide.tag) {
        c.fillStyle = theme.accent;
        c.font = '800 20px sans-serif';
        c.fillText(slide.tag.toUpperCase(), padX, y, W - padX * 2);
        y += 34;
      }
      c.fillStyle = theme.text;
      c.font = '900 42px "Segoe UI", "Hiragino Sans", sans-serif';
      wrapCanvasLines(c, slide.title || '', W - padX * 2)
        .slice(0, 2)
        .forEach((ln) => {
          c.fillText(ln, padX, y);
          y += 54;
        });
      y += 18;

      if (slide.layout === 'twoCol') {
        const colW = (W - padX * 2 - 44) / 2;
        const colH = H - y - 64;
        [
          { x: padX, title: slide.col1Title || '左カラム', body: slide.col1Body || '', col: theme.accent },
          { x: padX + colW + 44, title: slide.col2Title || '右カラム', body: slide.col2Body || '', col: theme.accent2 },
        ].forEach((col) => {
          c.save();
          roundedRectPath(c, col.x, y, colW, colH, 16);
          c.fillStyle = theme.surface;
          c.fill();
          c.clip();

          let cy = y + 26;
          c.fillStyle = col.col;
          c.font = '800 28px "Segoe UI", "Hiragino Sans", sans-serif';
          wrapCanvasLines(c, col.title, colW - 56)
            .slice(0, 2)
            .forEach((ln) => {
              c.fillText(ln, col.x + 28, cy);
              cy += 38;
            });
          cy += 12;
          c.fillStyle = theme.text;
          c.font = '500 24px "Segoe UI", "Hiragino Sans", sans-serif';
          wrapCanvasLines(c, col.body, colW - 56).forEach((ln) => {
            if (cy > y + colH - 36) return;
            c.fillText(ln, col.x + 28, cy);
            cy += 36;
          });
          c.restore();
        });
        drawFinish();
        return;
      }

      if (slide.layout === 'media') {
        const boxW = 580;
        const boxH = H - y - 72;
        const textX = padX + boxW + 44;
        const textMaxW = W - padX - textX;

        const drawMediaBody = () => {
          c.fillStyle = theme.text;
          c.font = '500 24px "Segoe UI", "Hiragino Sans", sans-serif';
          let cy = y + 10;
          wrapCanvasLines(c, slide.body || slide.subtitle || '', textMaxW).forEach((ln) => {
            if (cy > H - 64) return;
            c.fillText(ln, textX, cy);
            cy += 38;
          });
          drawFinish();
        };

        const safeImg = sanitizeImageDataUrl(slide.image);
        if (safeImg) {
          const img = new Image();
          img.onload = () => {
            drawCoverImage(c, img, padX, y, boxW, boxH, 16);
            drawMediaBody();
          };
          img.onerror = () => {
            roundedRectPath(c, padX, y, boxW, boxH, 16);
            c.fillStyle = theme.surface;
            c.fill();
            drawMediaBody();
          };
          img.src = safeImg;
          return;
        }

        roundedRectPath(c, padX, y, boxW, boxH, 16);
        c.fillStyle = theme.surface;
        c.fill();
        c.fillStyle = theme.muted;
        c.font = '600 22px "Segoe UI", "Hiragino Sans", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('画像未設定', padX + boxW / 2, y + boxH / 2);
        c.textAlign = 'left';
        c.textBaseline = 'top';
        drawMediaBody();
        return;
      }

      // bullets
      const bullets = String(slide.body || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      c.font = '600 28px "Segoe UI", "Hiragino Sans", sans-serif';
      for (const b of bullets) {
        if (y > H - 84) break;
        c.fillStyle = theme.accent;
        c.beginPath();
        c.arc(padX + 10, y + 16, 6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = theme.text;
        for (const ln of wrapCanvasLines(c, b, W - padX * 2 - 36)) {
          if (y > H - 72) break;
          c.fillText(ln, padX + 32, y);
          y += 42;
        }
        y += 14;
      }
      drawFinish();
    });
  }

  OS.registerApp({
    id: APP_ID,
    title: 'スライドメーカー',
    description: 'プレゼン資料の作成・テーマ切替・全画面発表・HTML/PNG書き出しに対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polygon points="10 7 15 10 10 13 10 7"/></svg>',
    accent: 'linear-gradient(135deg, #f97316, #ec4899)',
    width: 960,
    height: 640,
    minWidth: 580,
    minHeight: 450,
    order: 320,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let state = loadData();
      let activeSlideIdx = 0;
      let isPresenting = false;
      let enteredFullscreen = false;
      let showPresentNote = false;
      let presentStartAt = 0;
      let timerId = null;
      let persistTimer = null;
      let deckEditMode = null; // 'new' | 'rename' | null
      let delConfirmTimer = null;
      const pendingObjectUrls = new Set();

      body.innerHTML = `
        <div class="ysld-app">
          <header class="ysld-top">
            <div class="ysld-grp">
              <select class="ysld-select" id="ysld-deck-sel" style="max-width:175px" title="資料切替" aria-label="資料切替"></select>
              <button type="button" class="ysld-btn" id="ysld-deck-new">＋新規資料</button>
              <button type="button" class="ysld-btn" id="ysld-deck-ren">名称</button>
              <button type="button" class="ysld-btn is-danger" id="ysld-deck-del">削除</button>
            </div>

            <div class="ysld-grp" style="margin-left:auto">
              <button type="button" class="ysld-btn" id="ysld-exp-png" title="現在のスライドをPNG保存">PNG</button>
              <button type="button" class="ysld-btn" id="ysld-exp-html" title="発表用HTMLファイルを書き出し">HTML保存</button>
              <button type="button" class="ysld-btn is-primary" id="ysld-play-btn">▶ スライドショー</button>
            </div>
          </header>

          <div class="ysld-deck-editor" id="ysld-deck-editor" hidden>
            <span class="ysld-sec-lbl" id="ysld-deck-editor-lbl">新規資料</span>
            <input type="text" class="ysld-input" id="ysld-deck-editor-in" maxlength="36" placeholder="資料タイトルを入力..." aria-label="資料タイトル" />
            <button type="button" class="ysld-btn is-primary" id="ysld-deck-editor-ok">作成</button>
            <button type="button" class="ysld-btn" id="ysld-deck-editor-cancel">キャンセル</button>
          </div>

          <div class="ysld-body">
            <aside class="ysld-left">
              <div class="ysld-left-head">
                <strong style="font-size:11px">スライド</strong>
                <button type="button" class="ysld-btn is-primary" id="ysld-add-slide" style="padding:3px 8px;font-size:10.5px">＋ 追加</button>
              </div>
              <div class="ysld-thumb-list" id="ysld-thumbs"></div>
              <div class="ysld-left-foot">
                <button type="button" class="ysld-btn" id="ysld-mv-up" title="上へ移動" aria-label="上へ移動">↑</button>
                <button type="button" class="ysld-btn" id="ysld-mv-dn" title="下へ移動" aria-label="下へ移動">↓</button>
                <button type="button" class="ysld-btn" id="ysld-dup-slide" title="複製" aria-label="スライドを複製">⧉</button>
                <button type="button" class="ysld-btn is-danger" id="ysld-del-slide" title="削除" aria-label="スライドを削除">×</button>
              </div>
            </aside>

            <main class="ysld-center">
              <div class="ysld-stage">
                <div class="ysld-stage-inner">
                  <div class="ysld-canvas" id="ysld-preview"></div>
                </div>
              </div>
              <div class="ysld-notes-bar">
                <span class="ysld-sec-lbl">🗒 発表者ノート（スライドショー中に確認できます）</span>
                <textarea class="ysld-textarea" id="ysld-notes" placeholder="このスライドで話すポイントやタイム配分をメモ..." aria-label="発表者ノート"></textarea>
              </div>
            </main>

            <aside class="ysld-right">
              <section class="ysld-sec">
                <span class="ysld-sec-lbl">レイアウト</span>
                <div class="ysld-layout-grid" id="ysld-layouts" role="group" aria-label="レイアウト選択">
                  ${LAYOUTS.map((l) => `<button type="button" class="ysld-btn" data-layout="${l.id}" aria-pressed="false">${esc(l.label)}</button>`).join('')}
                </div>
              </section>

              <section class="ysld-sec">
                <span class="ysld-sec-lbl">テーマ配色</span>
                <div class="ysld-theme-grid" id="ysld-themes" role="group" aria-label="テーマ配色選択">
                  ${Object.entries(THEMES)
                    .map(
                      ([k, t]) =>
                        `<button type="button" class="ysld-theme-btn${k === 'minimal' ? ' is-light' : ''}" data-theme-key="${k}" aria-pressed="false" style="background:${t.bg}">${esc(t.name)}</button>`
                    )
                    .join('')}
                </div>
              </section>

              <section class="ysld-sec" id="ysld-fields"></section>
            </aside>
          </div>
        </div>
      `;

      // 全画面発表オーバーレイ（body直下に生成してウィンドウ外にもフル表示）
      const presentEl = document.createElement('div');
      presentEl.className = 'ysld-present';
      presentEl.hidden = true;
      presentEl.innerHTML = `
        <div class="ysld-present-stage" id="ysld-present-stage">
          <div class="ysld-canvas" id="ysld-present-canvas"></div>
        </div>
        <div class="ysld-present-note" id="ysld-present-note" hidden></div>
        <div class="ysld-present-hud">
          <button type="button" class="ysld-btn" id="ysld-p-prev">← 前</button>
          <span id="ysld-p-num" style="font-family:Consolas,monospace;font-weight:800;min-width:52px;text-align:center">1 / 1</span>
          <button type="button" class="ysld-btn" id="ysld-p-next">次 →</button>
          <span id="ysld-p-time" style="font-family:Consolas,monospace;opacity:0.8">00:00</span>
          <button type="button" class="ysld-btn" id="ysld-p-note-btn" aria-pressed="false">ノート</button>
          <button type="button" class="ysld-btn is-danger" id="ysld-p-exit">終了 (Esc)</button>
        </div>
        <div class="ysld-present-prog"><div id="ysld-p-prog" style="width:0%"></div></div>
      `;
      document.body.appendChild(presentEl);

      const deckSelEl = body.querySelector('#ysld-deck-sel');
      const deckDelBtn = body.querySelector('#ysld-deck-del');
      const deckEditorEl = body.querySelector('#ysld-deck-editor');
      const deckEditorLbl = body.querySelector('#ysld-deck-editor-lbl');
      const deckEditorIn = body.querySelector('#ysld-deck-editor-in');
      const deckEditorOk = body.querySelector('#ysld-deck-editor-ok');
      const deckEditorCancel = body.querySelector('#ysld-deck-editor-cancel');
      const mvUpBtn = body.querySelector('#ysld-mv-up');
      const mvDnBtn = body.querySelector('#ysld-mv-dn');
      const delSlideBtn = body.querySelector('#ysld-del-slide');
      const expPngBtn = body.querySelector('#ysld-exp-png');
      const thumbsEl = body.querySelector('#ysld-thumbs');
      const previewEl = body.querySelector('#ysld-preview');
      const notesEl = body.querySelector('#ysld-notes');
      const fieldsEl = body.querySelector('#ysld-fields');

      const presentCanvasEl = presentEl.querySelector('#ysld-present-canvas');
      const presentNoteEl = presentEl.querySelector('#ysld-present-note');
      const presentPrevBtn = presentEl.querySelector('#ysld-p-prev');
      const presentNextBtn = presentEl.querySelector('#ysld-p-next');
      const presentNoteBtn = presentEl.querySelector('#ysld-p-note-btn');
      const presentNumEl = presentEl.querySelector('#ysld-p-num');
      const presentTimeEl = presentEl.querySelector('#ysld-p-time');
      const presentProgEl = presentEl.querySelector('#ysld-p-prog');

      const getDeck = () => state.decks.find((d) => d.id === state.activeDeckId) || state.decks[0];
      const getSlide = () => {
        const deck = getDeck();
        activeSlideIdx = clamp(activeSlideIdx, 0, deck.slides.length - 1);
        return deck.slides[activeSlideIdx];
      };

      function trackUrl(url, revoke = false) {
        if (revoke) {
          URL.revokeObjectURL(url);
          pendingObjectUrls.delete(url);
        } else {
          pendingObjectUrls.add(url);
        }
      }

      function persistNow() {
        if (persistTimer !== null) {
          clearTimeout(persistTimer);
          persistTimer = null;
        }
        const deck = getDeck();
        if (deck) deck.updatedAt = Date.now();
        const ok = storageSet(STORAGE_KEY, state);
        if (!ok && !closed) {
          notifySafe('保存容量の上限に近いです', '画像を小さくするか不要なスライドを削除してください');
        }
      }

      function schedulePersist() {
        if (persistTimer !== null) clearTimeout(persistTimer);
        persistTimer = setTimeout(() => {
          persistTimer = null;
          persistNow();
        }, 300);
      }

      function resetDeleteConfirm() {
        if (delConfirmTimer !== null) {
          clearTimeout(delConfirmTimer);
          delConfirmTimer = null;
        }
        deckDelBtn.classList.remove('is-confirm');
        deckDelBtn.textContent = '削除';
      }

      function openDeckEditor(mode) {
        resetDeleteConfirm();
        deckEditMode = mode;
        const deck = getDeck();
        if (mode === 'new') {
          deckEditorLbl.textContent = '新規資料';
          deckEditorIn.value = '新規プレゼン資料';
          deckEditorOk.textContent = '作成';
        } else {
          deckEditorLbl.textContent = '資料名変更';
          deckEditorIn.value = deck.title;
          deckEditorOk.textContent = '変更';
        }
        deckEditorEl.hidden = false;
        deckEditorIn.focus();
        deckEditorIn.select();
      }

      function closeDeckEditor() {
        deckEditMode = null;
        deckEditorEl.hidden = true;
      }

      function commitDeckEditor() {
        const title = deckEditorIn.value.trim().slice(0, 36);
        if (!title) {
          deckEditorIn.focus();
          return;
        }
        if (deckEditMode === 'new') {
          const deck = {
            id: makeId('deck'),
            title,
            theme: 'midnight',
            updatedAt: Date.now(),
            slides: [
              {
                id: makeId('sl'),
                layout: 'cover',
                tag: 'PRESENTATION',
                title,
                subtitle: `${new Date().toLocaleDateString('ja-JP')} — YuitoOS`,
                body: '',
                col1Title: '',
                col1Body: '',
                col2Title: '',
                col2Body: '',
                metric: '',
                image: '',
                notes: '',
              },
            ],
          };
          state.decks.push(deck);
          state.activeDeckId = deck.id;
          activeSlideIdx = 0;
          closeDeckEditor();
          persistNow();
          renderAll();
        } else if (deckEditMode === 'rename') {
          getDeck().title = title;
          closeDeckEditor();
          persistNow();
          renderDeckSelect();
        }
      }

      function renderDeckSelect() {
        const deck = getDeck();
        deckSelEl.innerHTML = state.decks
          .map((d) => `<option value="${esc(d.id)}"${d.id === deck.id ? ' selected' : ''}>${esc(d.title)}</option>`)
          .join('');
        deckDelBtn.disabled = state.decks.length <= 1;
      }

      function renderThumbs(scrollActive = false) {
        const deck = getDeck();
        const theme = THEMES[deck.theme] || THEMES.midnight;
        mvUpBtn.disabled = activeSlideIdx <= 0;
        mvDnBtn.disabled = activeSlideIdx >= deck.slides.length - 1;
        delSlideBtn.disabled = deck.slides.length <= 1;

        thumbsEl.innerHTML = deck.slides
          .map((sl, i) => {
            const layoutObj = LAYOUTS.find((l) => l.id === sl.layout);
            const layoutLabel = layoutObj ? layoutObj.label : '';
            const isActive = i === activeSlideIdx;
            return `
              <div class="ysld-thumb-item${isActive ? ' is-active' : ''}" data-slide-idx="${i}" tabindex="0" role="button" aria-current="${
                isActive ? 'true' : 'false'
              }" aria-label="スライド ${i + 1}: ${esc(sl.title || '無題')}">
                <div class="ysld-thumb-top">
                  <span>${i + 1}</span>
                  <span>${esc(layoutLabel)}</span>
                </div>
                <div class="ysld-thumb-card" style="background:${theme.bg};color:${theme.text}">
                  <div class="ysld-thumb-title">${esc(
                    sl.layout === 'metric' && sl.metric ? `${sl.metric} — ${sl.title}` : sl.title || '無題'
                  )}</div>
                  ${sl.subtitle || sl.body ? `<div class="ysld-thumb-sub">${esc((sl.subtitle || sl.body).split('\n')[0])}</div>` : ''}
                </div>
              </div>
            `;
          })
          .join('');

        if (scrollActive) {
          const activeItem = thumbsEl.querySelector('.ysld-thumb-item.is-active');
          if (activeItem && typeof activeItem.scrollIntoView === 'function') {
            activeItem.scrollIntoView({ block: 'nearest' });
          }
        }
      }

      function renderPreview() {
        const deck = getDeck();
        const sl = getSlide();
        const theme = THEMES[deck.theme] || THEMES.midnight;
        previewEl.style.background = theme.bg;
        previewEl.innerHTML = buildSlideInnerHtml(sl, theme, activeSlideIdx, deck.slides.length, esc);
        notesEl.value = sl.notes || '';
      }

      function renderInspector() {
        const deck = getDeck();
        const sl = getSlide();

        body.querySelectorAll('[data-layout]').forEach((b) => {
          const active = b.dataset.layout === sl.layout;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        body.querySelectorAll('[data-theme-key]').forEach((b) => {
          const sel = b.dataset.themeKey === deck.theme;
          b.classList.toggle('is-sel', sel);
          b.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });

        let html = `
          <span class="ysld-sec-lbl">コンテンツ編集</span>
          <label class="ysld-field">ラベル / タグ（任意）
            <input type="text" class="ysld-input" data-field="tag" value="${esc(sl.tag || '')}" placeholder="例: CHAPTER 01" maxlength="36" />
          </label>
          <label class="ysld-field">タイトル
            <input type="text" class="ysld-input" data-field="title" value="${esc(sl.title || '')}" placeholder="スライドの見出し" maxlength="80" />
          </label>
        `;

        if (sl.layout === 'cover') {
          html += `
            <label class="ysld-field">サブタイトル
              <textarea class="ysld-textarea" rows="3" data-field="subtitle" placeholder="発表者名・日付・キャッチコピー">${esc(sl.subtitle || '')}</textarea>
            </label>
          `;
        } else if (sl.layout === 'bullets') {
          html += `
            <label class="ysld-field">箇条書き（1行につき1項目）
              <textarea class="ysld-textarea" rows="7" data-field="body" placeholder="ポイント1&#10;ポイント2&#10;ポイント3">${esc(sl.body || '')}</textarea>
            </label>
          `;
        } else if (sl.layout === 'twoCol') {
          html += `
            <label class="ysld-field">左カラム見出し
              <input type="text" class="ysld-input" data-field="col1Title" value="${esc(sl.col1Title || '')}" />
            </label>
            <label class="ysld-field">左カラム本文
              <textarea class="ysld-textarea" rows="3" data-field="col1Body">${esc(sl.col1Body || '')}</textarea>
            </label>
            <label class="ysld-field">右カラム見出し
              <input type="text" class="ysld-input" data-field="col2Title" value="${esc(sl.col2Title || '')}" />
            </label>
            <label class="ysld-field">右カラム本文
              <textarea class="ysld-textarea" rows="3" data-field="col2Body">${esc(sl.col2Body || '')}</textarea>
            </label>
          `;
        } else if (sl.layout === 'media') {
          html += `
            <div class="ysld-field">スライド画像
              <div style="display:flex;gap:5px">
                <button type="button" class="ysld-btn" id="ysld-pick-img" style="flex:1">🖼 画像を選択</button>
                ${sl.image ? '<button type="button" class="ysld-btn is-danger" id="ysld-rm-img">削除</button>' : ''}
              </div>
              <input type="file" id="ysld-img-input" accept="image/*" hidden />
            </div>
            <label class="ysld-field">解説テキスト
              <textarea class="ysld-textarea" rows="5" data-field="body" placeholder="画像の説明文を入力...">${esc(sl.body || '')}</textarea>
            </label>
          `;
        } else if (sl.layout === 'metric') {
          html += `
            <label class="ysld-field">強調する数値・キーワード
              <input type="text" class="ysld-input" data-field="metric" value="${esc(sl.metric || '')}" placeholder="例: 99.9% / 120万" maxlength="20" />
            </label>
            <label class="ysld-field">補足説明
              <textarea class="ysld-textarea" rows="3" data-field="subtitle" placeholder="数値の背景やメッセージ">${esc(sl.subtitle || '')}</textarea>
            </label>
          `;
        }

        fieldsEl.innerHTML = html;
      }

      function renderAll(scrollThumb = false) {
        renderDeckSelect();
        renderThumbs(scrollThumb);
        renderPreview();
        renderInspector();
      }

      // ===== 発表モード =====
      function syncPresentNoteUi() {
        presentNoteEl.hidden = !showPresentNote;
        presentNoteBtn.classList.toggle('is-active', showPresentNote);
        presentNoteBtn.setAttribute('aria-pressed', showPresentNote ? 'true' : 'false');
      }

      function renderPresentSlide() {
        const deck = getDeck();
        const sl = getSlide();
        const theme = THEMES[deck.theme] || THEMES.midnight;
        presentCanvasEl.style.background = theme.bg;
        presentCanvasEl.innerHTML = buildSlideInnerHtml(sl, theme, activeSlideIdx, deck.slides.length, esc);
        presentNumEl.textContent = `${activeSlideIdx + 1} / ${deck.slides.length}`;
        presentProgEl.style.width = `${((activeSlideIdx + 1) / deck.slides.length) * 100}%`;
        presentPrevBtn.disabled = activeSlideIdx <= 0;
        presentNextBtn.disabled = activeSlideIdx >= deck.slides.length - 1;
        presentNoteEl.textContent = sl.notes ? `🗒 ${sl.notes}` : '🗒 このスライドに発表者ノートはありません';
        syncPresentNoteUi();
      }

      function updatePresentTimer() {
        const sec = Math.max(0, Math.floor((Date.now() - presentStartAt) / 1000));
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        presentTimeEl.textContent = `${m}:${s}`;
      }

      function stepPresent(delta) {
        const deck = getDeck();
        const next = activeSlideIdx + delta;
        if (next < 0 || next >= deck.slides.length) return;
        activeSlideIdx = next;
        renderPresentSlide();
        renderThumbs(true);
        renderPreview();
        renderInspector();
      }

      function onPresentKey(e) {
        if (!isPresenting) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          stopPresent();
        } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') {
          e.preventDefault();
          stepPresent(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'Backspace' || e.key === 'PageUp') {
          e.preventDefault();
          stepPresent(-1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          if (activeSlideIdx !== 0) stepPresent(-activeSlideIdx);
        } else if (e.key === 'End') {
          e.preventDefault();
          const last = getDeck().slides.length - 1;
          if (activeSlideIdx !== last) stepPresent(last - activeSlideIdx);
        } else if (e.key.toLowerCase() === 'n') {
          e.preventDefault();
          showPresentNote = !showPresentNote;
          syncPresentNoteUi();
        }
      }

      function onFullscreenChange() {
        if (!isPresenting) return;
        if (document.fullscreenElement === presentEl) {
          enteredFullscreen = true;
        } else if (enteredFullscreen) {
          enteredFullscreen = false;
          stopPresent();
        }
      }

      function startPresent() {
        if (isPresenting) return;
        persistNow();
        isPresenting = true;
        enteredFullscreen = false;
        presentStartAt = Date.now();
        presentEl.hidden = false;
        renderPresentSlide();
        updatePresentTimer();
        timerId = setInterval(updatePresentTimer, 1000);
        document.addEventListener('keydown', onPresentKey);
        document.addEventListener('fullscreenchange', onFullscreenChange);
        if (typeof presentEl.requestFullscreen === 'function') {
          presentEl.requestFullscreen().catch(() => {});
        }
      }

      function stopPresent() {
        if (!isPresenting) return;
        isPresenting = false;
        enteredFullscreen = false;
        presentEl.hidden = true;
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
        document.removeEventListener('keydown', onPresentKey);
        document.removeEventListener('fullscreenchange', onFullscreenChange);
        if (document.fullscreenElement === presentEl && typeof document.exitFullscreen === 'function') {
          document.exitFullscreen().catch(() => {});
        }
      }

      // ===== イベント =====
      deckSelEl.addEventListener('change', () => {
        resetDeleteConfirm();
        closeDeckEditor();
        state.activeDeckId = deckSelEl.value;
        activeSlideIdx = 0;
        persistNow();
        renderAll(true);
      });

      body.querySelector('#ysld-deck-new').addEventListener('click', () => openDeckEditor('new'));
      body.querySelector('#ysld-deck-ren').addEventListener('click', () => openDeckEditor('rename'));
      deckEditorOk.addEventListener('click', commitDeckEditor);
      deckEditorCancel.addEventListener('click', closeDeckEditor);
      deckEditorIn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitDeckEditor();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeDeckEditor();
        }
      });

      deckDelBtn.addEventListener('click', () => {
        if (state.decks.length <= 1) {
          notifySafe('最後の資料は削除できません', '');
          return;
        }
        if (!deckDelBtn.classList.contains('is-confirm')) {
          deckDelBtn.classList.add('is-confirm');
          deckDelBtn.textContent = '本当に削除？';
          delConfirmTimer = setTimeout(() => {
            if (!closed) resetDeleteConfirm();
          }, 3000);
          return;
        }
        resetDeleteConfirm();
        closeDeckEditor();
        const deck = getDeck();
        state.decks = state.decks.filter((d) => d.id !== deck.id);
        state.activeDeckId = state.decks[0].id;
        activeSlideIdx = 0;
        persistNow();
        renderAll(true);
        notifySafe('資料を削除しました', deck.title);
      });

      body.querySelector('#ysld-add-slide').addEventListener('click', () => {
        const deck = getDeck();
        const sl = {
          id: makeId('sl'),
          layout: 'bullets',
          tag: `SLIDE ${deck.slides.length + 1}`,
          title: '新しいスライド',
          subtitle: '',
          body: 'ポイント 1\nポイント 2\nポイント 3',
          col1Title: '項目 A',
          col1Body: '左カラムの内容',
          col2Title: '項目 B',
          col2Body: '右カラムの内容',
          metric: '99%',
          image: '',
          notes: '',
        };
        deck.slides.splice(activeSlideIdx + 1, 0, sl);
        activeSlideIdx += 1;
        persistNow();
        renderAll(true);
      });

      mvUpBtn.addEventListener('click', () => {
        const deck = getDeck();
        if (activeSlideIdx <= 0) return;
        [deck.slides[activeSlideIdx - 1], deck.slides[activeSlideIdx]] = [
          deck.slides[activeSlideIdx],
          deck.slides[activeSlideIdx - 1],
        ];
        activeSlideIdx -= 1;
        persistNow();
        renderAll(true);
      });

      mvDnBtn.addEventListener('click', () => {
        const deck = getDeck();
        if (activeSlideIdx >= deck.slides.length - 1) return;
        [deck.slides[activeSlideIdx + 1], deck.slides[activeSlideIdx]] = [
          deck.slides[activeSlideIdx],
          deck.slides[activeSlideIdx + 1],
        ];
        activeSlideIdx += 1;
        persistNow();
        renderAll(true);
      });

      body.querySelector('#ysld-dup-slide').addEventListener('click', () => {
        const deck = getDeck();
        const copy = { ...getSlide(), id: makeId('sl') };
        deck.slides.splice(activeSlideIdx + 1, 0, copy);
        activeSlideIdx += 1;
        persistNow();
        renderAll(true);
      });

      delSlideBtn.addEventListener('click', () => {
        const deck = getDeck();
        if (deck.slides.length <= 1) {
          notifySafe('最後の1枚は削除できません', '');
          return;
        }
        deck.slides.splice(activeSlideIdx, 1);
        activeSlideIdx = Math.min(activeSlideIdx, deck.slides.length - 1);
        persistNow();
        renderAll(true);
      });

      function selectSlideByIdx(idx) {
        activeSlideIdx = clamp(idx, 0, getDeck().slides.length - 1);
        renderThumbs();
        renderPreview();
        renderInspector();
      }

      thumbsEl.addEventListener('click', (e) => {
        const item = e.target.closest('[data-slide-idx]');
        if (!item) return;
        selectSlideByIdx(Number(item.dataset.slideIdx) || 0);
      });

      thumbsEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const item = e.target.closest('[data-slide-idx]');
        if (!item) return;
        e.preventDefault();
        selectSlideByIdx(Number(item.dataset.slideIdx) || 0);
      });

      notesEl.addEventListener('input', () => {
        getSlide().notes = notesEl.value;
        schedulePersist();
      });

      body.querySelector('#ysld-layouts').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-layout]');
        if (!btn) return;
        getSlide().layout = btn.dataset.layout;
        persistNow();
        renderAll();
      });

      body.querySelector('#ysld-themes').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-theme-key]');
        if (!btn) return;
        getDeck().theme = btn.dataset.themeKey;
        persistNow();
        renderAll();
      });

      fieldsEl.addEventListener('input', (e) => {
        const el = e.target.closest('[data-field]');
        if (!el) return;
        getSlide()[el.dataset.field] = el.value;
        schedulePersist();
        renderThumbs();
        renderPreview();
      });

      fieldsEl.addEventListener('click', (e) => {
        if (e.target.closest('#ysld-pick-img')) {
          const inp = fieldsEl.querySelector('#ysld-img-input');
          if (inp) inp.click();
        } else if (e.target.closest('#ysld-rm-img')) {
          getSlide().image = '';
          persistNow();
          renderAll();
        }
      });

      fieldsEl.addEventListener('change', async (e) => {
        if (e.target.id !== 'ysld-img-input') return;
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        const targetSlide = getSlide();
        const dataUrl = await compressImage(file);
        if (closed) return;
        if (!dataUrl) {
          notifySafe('画像を読み込めませんでした', '対応している画像ファイルを選択してください');
          return;
        }
        targetSlide.image = dataUrl;
        persistNow();
        renderAll();
      });

      body.querySelector('#ysld-play-btn').addEventListener('click', startPresent);

      body.querySelector('#ysld-exp-html').addEventListener('click', () => {
        persistNow();
        exportStandaloneHtml(getDeck(), esc, trackUrl);
        notifySafe('発表用HTMLを保存しました', 'ブラウザで開くとそのままプレゼンできます');
      });

      expPngBtn.addEventListener('click', async () => {
        if (expPngBtn.disabled) return;
        persistNow();
        expPngBtn.disabled = true;
        const slideIdx = activeSlideIdx;
        const ok = await exportSlidePng(getDeck(), getSlide(), slideIdx);
        if (closed) return;
        expPngBtn.disabled = false;
        if (ok) {
          notifySafe('スライド画像を書き出しました', `スライド ${slideIdx + 1} (1280×720)`);
        } else {
          notifySafe('PNG書き出しに失敗しました', '');
        }
      });

      // 発表モード内ボタン
      presentEl.querySelector('#ysld-present-stage').addEventListener('click', () => stepPresent(1));
      presentPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepPresent(-1);
      });
      presentNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepPresent(1);
      });
      presentNoteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showPresentNote = !showPresentNote;
        syncPresentNoteUi();
      });
      presentEl.querySelector('#ysld-p-exit').addEventListener('click', (e) => {
        e.stopPropagation();
        stopPresent();
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          if (persistTimer !== null) persistNow();
          resetDeleteConfirm();
          stopPresent();
          pendingObjectUrls.forEach((u) => URL.revokeObjectURL(u));
          pendingObjectUrls.clear();
          presentEl.remove();
        });
      }

      renderAll();
    },
  });
})();