/* ===== YuitoOS Store App: Microblog (X-style) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'microblog';
  const STYLE_ID = 'yuito-microblog-style';
  const STORAGE_KEY = 'microblog_data';
  const MAX_CHARS = 280;
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #0ea5e9, #6366f1)',
    'linear-gradient(135deg, #ec4899, #f97316)',
    'linear-gradient(135deg, #10b981, #14b8a6)',
    'linear-gradient(135deg, #8b5cf6, #ec4899)',
    'linear-gradient(135deg, #f59e0b, #ef4444)',
    'linear-gradient(135deg, #06b6d4, #22c55e)',
  ];

  const BOT_REPLIES = [
    'それめちゃくちゃわかります！👏',
    'いいですね！進捗また見せてください✨',
    'ナイスアイデア！ブックマークしました🔖',
    'わかります、まさに今同じこと考えてました',
    'YuitoOS どんどん進化しててすごい🚀',
    'なるほど〜！参考にします！',
    'お疲れさまです！ちょっと休憩も挟んでくださいね☕',
  ];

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

  function sanitizeBg(bg, fallbackIdx = 0) {
    return AVATAR_GRADIENTS.includes(bg)
      ? bg
      : AVATAR_GRADIENTS[Math.abs(fallbackIdx) % AVATAR_GRADIENTS.length];
  }

  function sanitizeImageDataUrl(val) {
    const s = String(val || '').trim();
    return /^data:image\/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';
  }

  function sanitizeHandle(raw, fallback = 'user') {
    const cleaned = String(raw || '')
      .trim()
      .replace(/^@+/, '')
      .replace(/[^A-Za-z0-9_]/g, '')
      .slice(0, 20);
    return cleaned || fallback;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ymb-app, .ymb-app * {
        box-sizing: border-box;
      }
      .ymb-app {
        position: relative;
        height: 100%;
        display: flex;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        container-type: inline-size;
      }
      .ymb-composer[hidden],
      .ymb-poll-editor[hidden],
      .ymb-comp-preview[hidden],
      .ymb-btn[hidden],
      .ymb-modal-bg[hidden] {
        display: none;
      }
      .ymb-nav-btn,
      .ymb-acct-card,
      .ymb-pill,
      .ymb-btn,
      .ymb-act-btn,
      .ymb-poll-opt,
      .ymb-trend-item,
      .ymb-comp-preview-rm,
      .ymb-swatch {
        font-family: inherit;
      }
      .ymb-nav-btn:focus-visible,
      .ymb-acct-card:focus-visible,
      .ymb-pill:focus-visible,
      .ymb-btn:focus-visible,
      .ymb-act-btn:focus-visible,
      .ymb-poll-opt:focus-visible,
      .ymb-trend-item:focus-visible,
      .ymb-swatch:focus-visible,
      .ymb-input:focus-visible,
      .ymb-textarea:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ymb-left {
        width: 186px;
        flex-shrink: 0;
        padding: 10px;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
        overflow-y: auto;
      }
      @container (max-width: 620px) {
        .ymb-left {
          width: 146px;
          padding: 8px;
        }
      }
      .ymb-brand {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 4px 6px 8px;
        font-size: 14px;
        font-weight: 900;
        letter-spacing: -0.02em;
      }
      .ymb-brand-mark {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: linear-gradient(135deg, #0ea5e9, #6366f1);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 13px;
        flex-shrink: 0;
      }
      .ymb-nav-btn {
        width: 100%;
        border: 1px solid transparent;
        border-radius: 10px;
        background: transparent;
        color: var(--text);
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .ymb-nav-btn:hover {
        background: var(--hover);
      }
      .ymb-nav-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .ymb-nav-cnt {
        font-size: 10px;
        opacity: 0.78;
        font-family: "JetBrains Mono", Consolas, monospace;
      }
      .ymb-left-foot {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ymb-acct-card {
        width: 100%;
        text-align: left;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 8px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ymb-acct-card:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymb-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 16px;
        font-weight: 800;
        flex-shrink: 0;
        user-select: none;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
      }
      .ymb-avatar.is-sm {
        width: 30px;
        height: 30px;
        font-size: 14px;
      }
      .ymb-avatar.is-lg {
        width: 54px;
        height: 54px;
        font-size: 24px;
      }
      .ymb-acct-meta {
        min-width: 0;
        flex: 1;
      }
      .ymb-acct-name {
        font-size: 11.5px;
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymb-acct-handle {
        font-size: 10px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ymb-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 4px 6px;
        font-size: 10.5px;
        color: var(--text-muted);
        cursor: pointer;
      }
      .ymb-toggle-row input {
        accent-color: #0ea5e9;
        cursor: pointer;
      }
      /* 中央カラム */
      .ymb-center {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .ymb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ymb-head-title {
        font-size: 14px;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ymb-subtabs {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ymb-compact-search {
        display: none;
        padding: 7px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ymb-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ymb-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ymb-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ymb-feed-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
      }
      /* コンポーザー */
      .ymb-composer {
        display: flex;
        gap: 10px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--border);
        background: rgba(14, 165, 233, 0.04);
        flex-shrink: 0;
      }
      .ymb-comp-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ymb-textarea {
        width: 100%;
        min-height: 62px;
        max-height: 180px;
        resize: vertical;
        border: 1px solid var(--border);
        border-radius: 11px;
        background: var(--input-bg);
        color: var(--text);
        padding: 9px 11px;
        font-family: inherit;
        font-size: 13px;
        line-height: 1.5;
        outline: none;
        user-select: text;
      }
      .ymb-textarea:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ymb-comp-preview {
        position: relative;
        border-radius: 11px;
        overflow: hidden;
        border: 1px solid var(--border);
        max-height: 200px;
      }
      .ymb-comp-preview img {
        display: block;
        width: 100%;
        max-height: 200px;
        object-fit: cover;
      }
      .ymb-comp-preview-rm {
        position: absolute;
        top: 6px;
        right: 6px;
        border: none;
        border-radius: 999px;
        width: 24px;
        height: 24px;
        background: rgba(15, 23, 42, 0.8);
        color: #fff;
        font-weight: 800;
        cursor: pointer;
      }
      .ymb-poll-editor {
        padding: 9px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ymb-poll-editor-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
      }
      .ymb-input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        font-family: inherit;
        outline: none;
        user-select: text;
      }
      .ymb-input:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ymb-comp-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ymb-comp-tools {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .ymb-btn {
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
      .ymb-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymb-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ymb-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #6366f1);
        color: #fff;
        padding: 6px 14px;
      }
      .ymb-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ymb-btn.is-active {
        background: rgba(14, 165, 233, 0.2);
        border-color: rgba(14, 165, 233, 0.55);
        color: #38bdf8;
      }
      [data-theme="light"] .ymb-btn.is-active {
        color: #0284c7;
      }
      .ymb-char-cnt {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .ymb-char-cnt.is-warn {
        color: #f59e0b;
        font-weight: 800;
      }
      .ymb-char-cnt.is-over {
        color: #ef4444;
        font-weight: 800;
      }
      /* ポストカード */
      .ymb-post {
        display: flex;
        gap: 10px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--border);
        transition: background 0.1s ease;
      }
      .ymb-post:hover {
        background: rgba(148, 163, 184, 0.05);
      }
      .ymb-post-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ymb-post-badge {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .ymb-post-head {
        display: flex;
        align-items: baseline;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ymb-post-author {
        font-weight: 800;
        font-size: 12.5px;
        cursor: pointer;
      }
      .ymb-post-author:hover {
        text-decoration: underline;
      }
      .ymb-post-handle,
      .ymb-post-time {
        font-size: 11px;
        color: var(--text-muted);
      }
      .ymb-post-text {
        font-size: 13px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
        user-select: text;
      }
      .ymb-tag-link {
        color: #38bdf8;
        font-weight: 700;
        cursor: pointer;
      }
      .ymb-tag-link:hover {
        text-decoration: underline;
      }
      [data-theme="light"] .ymb-tag-link {
        color: #0284c7;
      }
      .ymb-post-img {
        display: block;
        width: 100%;
        max-height: 280px;
        object-fit: cover;
        border-radius: 12px;
        border: 1px solid var(--border);
        margin-top: 2px;
      }
      /* アンケート表示 */
      .ymb-poll {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: 2px;
      }
      .ymb-poll-opt {
        position: relative;
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ymb-poll-opt:hover {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ymb-poll-opt.is-picked {
        border-color: #0ea5e9;
      }
      .ymb-poll-bar {
        position: absolute;
        inset: 0 auto 0 0;
        background: rgba(14, 165, 233, 0.22);
        pointer-events: none;
        transition: width 0.25s ease;
      }
      .ymb-poll-opt > span {
        position: relative;
        z-index: 1;
      }
      .ymb-poll-meta {
        font-size: 10.5px;
        color: var(--text-muted);
      }
      /* アクション行 */
      .ymb-acts {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        margin-top: 2px;
      }
      .ymb-act-btn {
        border: none;
        border-radius: 999px;
        background: transparent;
        color: var(--text-muted);
        padding: 4px 8px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-variant-numeric: tabular-nums;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .ymb-act-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ymb-act-btn.is-liked {
        color: #f43f5e;
      }
      .ymb-act-btn.is-reposted {
        color: #10b981;
      }
      .ymb-act-btn.is-bookmarked {
        color: #0ea5e9;
      }
      .ymb-act-btn.is-danger {
        color: #f87171;
        margin-left: auto;
      }
      [data-theme="light"] .ymb-act-btn.is-danger {
        color: #dc2626;
      }
      .ymb-act-btn.is-confirm {
        background: rgba(239, 68, 68, 0.88);
        color: #fff;
      }
      [data-theme="light"] .ymb-act-btn.is-confirm {
        color: #fff;
      }
      /* リプライスレッド */
      .ymb-thread {
        margin-top: 6px;
        padding: 8px 10px;
        border-radius: 11px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ymb-reply-item {
        display: flex;
        gap: 8px;
        padding-bottom: 7px;
        border-bottom: 1px dashed var(--border);
      }
      .ymb-reply-item:last-of-type {
        padding-bottom: 0;
        border-bottom: none;
      }
      .ymb-reply-form {
        display: flex;
        gap: 6px;
      }
      /* プロフィールヘッダー */
      .ymb-prof-banner {
        padding: 14px;
        border-bottom: 1px solid var(--border);
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(99, 102, 241, 0.16));
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ymb-prof-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .ymb-prof-bio {
        font-size: 12px;
        line-height: 1.5;
        color: var(--text);
        user-select: text;
      }
      .ymb-prof-stats {
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 11.5px;
        color: var(--text-muted);
      }
      .ymb-prof-stats strong {
        color: var(--text);
      }
      /* 右パネル */
      .ymb-right {
        width: 220px;
        flex-shrink: 0;
        padding: 10px 12px;
        background: var(--tile-bg);
        border-left: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
      }
      @container (max-width: 760px) {
        .ymb-right {
          display: none;
        }
        .ymb-compact-search {
          display: block;
        }
      }
      .ymb-rcard {
        padding: 10px 11px;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ymb-rcard-title {
        font-size: 11.5px;
        font-weight: 800;
      }
      .ymb-trend-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 5px 6px;
        border-radius: 8px;
        cursor: pointer;
        border: none;
        background: transparent;
        color: var(--text);
        text-align: left;
        width: 100%;
      }
      .ymb-trend-item:hover {
        background: var(--hover);
      }
      .ymb-trend-tag {
        font-weight: 800;
        font-size: 11.5px;
        color: #38bdf8;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [data-theme="light"] .ymb-trend-tag {
        color: #0284c7;
      }
      .ymb-trend-cnt {
        font-size: 10px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .ymb-who-item {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .ymb-empty {
        padding: 30px 16px;
        text-align: center;
        color: var(--text-muted);
        font-size: 12px;
        line-height: 1.6;
      }
      /* モーダル */
      .ymb-modal-bg {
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
      .ymb-modal {
        width: 100%;
        max-width: 400px;
        padding: 14px 16px;
        border-radius: 15px;
        background: rgba(15, 23, 42, 0.97);
        border: 1px solid var(--border-strong);
        box-shadow: 0 20px 46px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      [data-theme="light"] .ymb-modal {
        background: #ffffff;
      }
      .ymb-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ymb-modal-head h3 {
        margin: 0;
        font-size: 13.5px;
        font-weight: 800;
      }
      .ymb-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ymb-swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ymb-swatch {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
      }
      .ymb-swatch.is-sel {
        border-color: var(--tile-bg);
        box-shadow: 0 0 0 2px #0ea5e9;
      }
      .ymb-acct-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 220px;
        overflow-y: auto;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId(prefix = 'p') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatRelTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return 'たった今';
    if (diffSec < 60) return `${diffSec}秒前`;
    const min = Math.floor(diffSec / 60);
    if (min < 60) return `${min}分前`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}時間前`;
    const day = Math.floor(hr / 24);
    if (day < 7) return `${day}日前`;
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  function createSeedData() {
    const now = Date.now();
    return {
      currentUserId: 'u_yuito',
      botEnabled: true,
      users: [
        {
          id: 'u_yuito',
          name: 'Yuito',
          handle: 'yuito',
          emoji: '🚀',
          bio: 'YuitoOS を開発中。ブラウザの中に全部入りOSを作ってます。',
          bg: AVATAR_GRADIENTS[0],
          following: ['u_dev', 'u_luna'],
          pinnedPostId: 'p_welcome',
        },
        {
          id: 'u_dev',
          name: 'Dev Log Bot',
          handle: 'dev_log',
          emoji: '💻',
          bio: '作業ログと技術メモを残すサブ垢。たまにリプライします。',
          bg: AVATAR_GRADIENTS[2],
          following: ['u_yuito'],
          pinnedPostId: null,
        },
        {
          id: 'u_luna',
          name: 'Luna UI',
          handle: 'luna_ui',
          emoji: '🎨',
          bio: 'デザイン・音楽・ガジェット好き。ダークテーマ派。',
          bg: AVATAR_GRADIENTS[1],
          following: ['u_yuito', 'u_dev'],
          pinnedPostId: null,
        },
      ],
      posts: [
        {
          id: 'p_welcome',
          authorId: 'u_yuito',
          text: 'YuitoOS のミニブログが開通！\n左下のアカウントカードから別垢に切り替えたり、#ハッシュタグ やアンケート投票も使えます。#YuitoOS #リリース',
          createdAt: now - 1000 * 60 * 48,
          image: '',
          likes: ['u_dev', 'u_luna'],
          reposts: ['u_dev'],
          bookmarks: ['u_yuito'],
          poll: null,
          replies: [
            {
              id: 'r_1',
              authorId: 'u_luna',
              text: 'おめでとうございます！ダークテーマにめちゃくちゃ馴染んでますね✨',
              createdAt: now - 1000 * 60 * 35,
            },
          ],
        },
        {
          id: 'p_poll',
          authorId: 'u_luna',
          text: '次に YuitoOS で一番使ってみたい機能はどれ？気軽に投票してね！ #YuitoOS #アンケート',
          createdAt: now - 1000 * 60 * 24,
          image: '',
          likes: ['u_yuito'],
          reposts: [],
          bookmarks: [],
          poll: {
            options: [
              { text: 'ペイント・画像編集', votes: ['u_luna'] },
              { text: '家計簿ダッシュボード', votes: ['u_dev'] },
              { text: 'チャンネルチャット', votes: [] },
              { text: 'ミニゲーム集', votes: [] },
            ],
          },
          replies: [],
        },
        {
          id: 'p_dev',
          authorId: 'u_dev',
          text: '表計算エディタと音楽プレイヤーも動いてきた。次は画像編集かな？ #開発ログ #YuitoOS',
          createdAt: now - 1000 * 60 * 9,
          image: '',
          likes: ['u_yuito', 'u_luna'],
          reposts: [],
          bookmarks: ['u_yuito'],
          poll: null,
          replies: [],
        },
      ],
    };
  }

  function loadData() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.users) || raw.users.length === 0) {
      return createSeedData();
    }

    const seenUserIds = new Set();
    const users = raw.users
      .filter((u) => u && typeof u === 'object' && typeof u.id === 'string' && u.id.trim())
      .map((u, idx) => {
        let id = u.id.trim();
        if (seenUserIds.has(id)) id = makeId('u');
        seenUserIds.add(id);
        return {
          id,
          name: typeof u.name === 'string' && u.name.trim() ? u.name.trim().slice(0, 24) : `ユーザー ${idx + 1}`,
          handle: sanitizeHandle(u.handle, `user_${idx + 1}`),
          emoji: typeof u.emoji === 'string' && u.emoji.trim() ? u.emoji.trim().slice(0, 4) : '✨',
          bio: typeof u.bio === 'string' ? u.bio.slice(0, 120) : '',
          bg: sanitizeBg(u.bg, idx),
          following: Array.isArray(u.following) ? u.following.filter((fid) => typeof fid === 'string') : [],
          pinnedPostId: typeof u.pinnedPostId === 'string' ? u.pinnedPostId : null,
        };
      });

    if (users.length === 0) return createSeedData();

    const userIdSet = new Set(users.map((u) => u.id));
    users.forEach((u) => {
      u.following = Array.from(new Set(u.following.filter((fid) => fid !== u.id && userIdSet.has(fid))));
    });

    const seenPostIds = new Set();
    const rawPosts = Array.isArray(raw.posts) ? raw.posts : [];
    const posts = rawPosts
      .filter((p) => p && typeof p === 'object' && typeof p.id === 'string' && userIdSet.has(p.authorId))
      .map((p) => {
        let id = p.id.trim() || makeId('p');
        if (seenPostIds.has(id)) id = makeId('p');
        seenPostIds.add(id);

        const cleanUidArr = (arr) =>
          Array.isArray(arr) ? Array.from(new Set(arr.filter((uid) => userIdSet.has(uid)))) : [];

        let poll = null;
        if (p.poll && Array.isArray(p.poll.options)) {
          const opts = p.poll.options
            .filter((o) => o && typeof o.text === 'string' && o.text.trim())
            .slice(0, 4)
            .map((o) => ({
              text: o.text.trim().slice(0, 40),
              votes: cleanUidArr(o.votes),
            }));
          if (opts.length >= 2) poll = { options: opts };
        }

        const replies = Array.isArray(p.replies)
          ? p.replies
              .filter((r) => r && typeof r === 'object' && userIdSet.has(r.authorId) && typeof r.text === 'string' && r.text.trim())
              .map((r) => ({
                id: typeof r.id === 'string' && r.id ? r.id : makeId('r'),
                authorId: r.authorId,
                text: r.text.trim().slice(0, 200),
                createdAt: Number.isFinite(Number(r.createdAt)) ? Number(r.createdAt) : Date.now(),
              }))
          : [];

        return {
          id,
          authorId: p.authorId,
          text: typeof p.text === 'string' ? p.text.slice(0, 320) : '',
          createdAt: Number.isFinite(Number(p.createdAt)) ? Number(p.createdAt) : Date.now(),
          image: sanitizeImageDataUrl(p.image),
          likes: cleanUidArr(p.likes),
          reposts: cleanUidArr(p.reposts),
          bookmarks: cleanUidArr(p.bookmarks),
          poll,
          replies,
        };
      });

    const postIdSet = new Set(posts.map((p) => p.id));
    users.forEach((u) => {
      if (u.pinnedPostId && !postIdSet.has(u.pinnedPostId)) {
        u.pinnedPostId = null;
      }
    });

    const currentUserId = userIdSet.has(raw.currentUserId) ? raw.currentUserId : users[0].id;
    return {
      currentUserId,
      botEnabled: raw.botEnabled !== false,
      users,
      posts,
    };
  }

  // 画像を localStorage 向けにリサイズ＆JPEG 圧縮
  function compressImageFile(file) {
    return new Promise((resolve) => {
      if (!file || !/^image\//i.test(file.type || '') || file.size > MAX_IMAGE_BYTES) {
        return resolve(null);
      }
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          const maxSide = 760;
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
          const c = cv.getContext('2d');
          if (!c) return resolve(null);
          c.drawImage(img, 0, 0, w, h);
          try {
            let out = cv.toDataURL('image/jpeg', 0.78);
            if (out.length > 350000) {
              out = cv.toDataURL('image/jpeg', 0.6);
            }
            resolve(sanitizeImageDataUrl(out) || null);
          } catch {
            resolve(null);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const TOKEN_RE = /(#[^\s#.,!?()\[\]{}「」『』【】、。]+|@[A-Za-z0-9_]+)/g;

  function isValidTokenBoundary(src, index, token) {
    if (index === 0) return true;
    const prev = src[index - 1];
    if (token.startsWith('#')) {
      return !/[A-Za-z0-9_/:&]/.test(prev);
    }
    return !/[A-Za-z0-9_.+-]/.test(prev);
  }

  function extractHashtags(text) {
    const src = String(text || '');
    const tags = [];
    TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_RE.exec(src)) !== null) {
      const token = m[0];
      if (token.startsWith('#') && isValidTokenBoundary(src, m.index, token)) {
        tags.push(token);
      }
    }
    return tags;
  }

  function renderRichText(raw, esc) {
    const src = String(raw || '');
    let out = '';
    let last = 0;
    TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_RE.exec(src)) !== null) {
      const token = m[0];
      if (!isValidTokenBoundary(src, m.index, token)) continue;
      if (m.index > last) out += esc(src.slice(last, m.index));
      if (token.startsWith('#')) {
        const safeTag = esc(token);
        out += `<span class="ymb-tag-link" data-jump-tag="${safeTag}">${safeTag}</span>`;
      } else {
        const handle = esc(token.slice(1));
        out += `<span class="ymb-tag-link" data-jump-handle="${handle}">${esc(token)}</span>`;
      }
      last = m.index + token.length;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ミニブログ',
    description: '投稿・リプライ・アンケート・画像添付・複数アカウント切替に対応した X 風 SNS',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    width: 880,
    height: 620,
    minWidth: 500,
    minHeight: 440,
    order: 280,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadData();
      let closed = false;
      let nav = 'home'; // 'home' | 'explore' | 'bookmarks' | 'likes' | 'profile'
      let homeScope = 'all'; // 'all' | 'following'
      let profileUserId = state.currentUserId;
      let searchQuery = '';
      const openThreads = new Set();
      const replyDrafts = new Map();
      let deleteConfirmId = null;
      let deleteTimer = null;
      const botTimers = new Set();

      // コンポーザー状態
      let draftText = '';
      let draftImage = '';
      let showPollEditor = false;
      let draftPollOpts = ['', ''];

      // モーダル状態
      let modalMode = null; // 'switch' | 'edit' | 'create'
      let selectedBg = AVATAR_GRADIENTS[0];

      body.innerHTML = `
        <div class="ymb-app">
          <aside class="ymb-left">
            <div class="ymb-brand">
              <span class="ymb-brand-mark">Y</span>
              <span>Y-Stream</span>
            </div>
            <nav id="ymb-nav" aria-label="メインメニュー"></nav>

            <div class="ymb-left-foot">
              <label class="ymb-toggle-row" title="ONにすると投稿後に他アカウントから反応が届きます">
                <span>自動リアクション</span>
                <input type="checkbox" id="ymb-bot-toggle" ${state.botEnabled ? 'checked' : ''} />
              </label>
              <button type="button" class="ymb-btn" id="ymb-export-btn" style="width:100%">JSON保存</button>
              <button type="button" class="ymb-acct-card" id="ymb-acct-switch" title="クリックでアカウント切替・作成"></button>
            </div>
          </aside>

          <main class="ymb-center">
            <header class="ymb-head">
              <div class="ymb-head-title" id="ymb-head-title">ホーム</div>
              <div class="ymb-subtabs" id="ymb-subtabs"></div>
            </header>

            <div class="ymb-compact-search">
              <input type="search" class="ymb-input" id="ymb-search-compact" aria-label="投稿を検索" placeholder="検索（キーワード / #タグ）" />
            </div>

            <div class="ymb-feed-scroll" id="ymb-feed-scroll">
              <section class="ymb-composer" id="ymb-composer">
                <div class="ymb-avatar" id="ymb-comp-avatar"></div>
                <div class="ymb-comp-body">
                  <textarea class="ymb-textarea" id="ymb-comp-text" aria-label="投稿本文" placeholder="いまどうしてる？（#タグ や @メンション も使えます）" maxlength="320"></textarea>
                  <div class="ymb-comp-preview" id="ymb-comp-preview" hidden>
                    <img id="ymb-comp-img" alt="添付画像" />
                    <button type="button" class="ymb-comp-preview-rm" id="ymb-comp-img-rm" aria-label="画像を削除" title="画像を削除">×</button>
                  </div>
                  <div class="ymb-poll-editor" id="ymb-poll-editor" hidden>
                    <div class="ymb-poll-editor-head">
                      <span>📊 アンケート選択肢（2〜4件）</span>
                      <button type="button" class="ymb-btn" id="ymb-poll-add-opt" style="padding:2px 8px;font-size:10px">＋ 選択肢</button>
                    </div>
                    <div id="ymb-poll-inputs" style="display:flex;flex-direction:column;gap:5px"></div>
                  </div>
                  <div class="ymb-comp-foot">
                    <div class="ymb-comp-tools">
                      <button type="button" class="ymb-btn" id="ymb-img-btn" title="画像を添付">🖼 画像</button>
                      <input type="file" id="ymb-img-file" accept="image/*" hidden />
                      <button type="button" class="ymb-btn" id="ymb-poll-btn" aria-pressed="false" title="アンケートを追加">📊 投票</button>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px">
                      <span class="ymb-char-cnt" id="ymb-char-cnt">${MAX_CHARS}</span>
                      <button type="button" class="ymb-btn is-primary" id="ymb-post-btn" disabled>投稿する</button>
                    </div>
                  </div>
                </div>
              </section>

              <div id="ymb-profile-header"></div>
              <div id="ymb-feed-list"></div>
            </div>
          </main>

          <aside class="ymb-right">
            <input type="search" class="ymb-input" id="ymb-search" aria-label="投稿を検索" placeholder="検索（キーワード / #タグ）" />
            <div class="ymb-rcard">
              <div class="ymb-rcard-title">🔥 トレンド</div>
              <div id="ymb-trends"></div>
            </div>
            <div class="ymb-rcard">
              <div class="ymb-rcard-title">👥 アカウント一覧</div>
              <div id="ymb-who" style="display:flex;flex-direction:column;gap:8px"></div>
            </div>
          </aside>

          <!-- アカウント切替・編集モーダル -->
          <div class="ymb-modal-bg" id="ymb-modal-bg" hidden>
            <div class="ymb-modal" id="ymb-modal-box" role="dialog" aria-modal="true"></div>
          </div>
        </div>
      `;

      const navEl = body.querySelector('#ymb-nav');
      const botToggleEl = body.querySelector('#ymb-bot-toggle');
      const acctSwitchEl = body.querySelector('#ymb-acct-switch');
      const headTitleEl = body.querySelector('#ymb-head-title');
      const subtabsEl = body.querySelector('#ymb-subtabs');
      const composerEl = body.querySelector('#ymb-composer');
      const compAvatarEl = body.querySelector('#ymb-comp-avatar');
      const compTextEl = body.querySelector('#ymb-comp-text');
      const compPreviewEl = body.querySelector('#ymb-comp-preview');
      const compImgEl = body.querySelector('#ymb-comp-img');
      const imgFileEl = body.querySelector('#ymb-img-file');
      const pollBtn = body.querySelector('#ymb-poll-btn');
      const pollEditorEl = body.querySelector('#ymb-poll-editor');
      const pollAddOptBtn = body.querySelector('#ymb-poll-add-opt');
      const pollInputsEl = body.querySelector('#ymb-poll-inputs');
      const charCntEl = body.querySelector('#ymb-char-cnt');
      const postBtn = body.querySelector('#ymb-post-btn');
      const profileHeaderEl = body.querySelector('#ymb-profile-header');
      const feedListEl = body.querySelector('#ymb-feed-list');
      const searchEl = body.querySelector('#ymb-search');
      const searchCompactEl = body.querySelector('#ymb-search-compact');
      const trendsEl = body.querySelector('#ymb-trends');
      const whoEl = body.querySelector('#ymb-who');
      const modalBgEl = body.querySelector('#ymb-modal-bg');
      const modalBoxEl = body.querySelector('#ymb-modal-box');

      const getUser = (id) => state.users.find((u) => u.id === id) || state.users[0];
      const getMe = () => getUser(state.currentUserId);

      function syncSearchInputs(val, sourceEl = null) {
        searchQuery = val;
        if (sourceEl !== searchEl) searchEl.value = val;
        if (sourceEl !== searchCompactEl) searchCompactEl.value = val;
      }

      function persist() {
        try {
          if (OS.storage && typeof OS.storage.set === 'function') {
            OS.storage.set(STORAGE_KEY, state);
          }
        } catch {
          notifySafe('保存容量が上限に近いです', '古い画像付き投稿を削除すると空きが増えます');
        }
      }

      function computeTrends() {
        const map = new Map();
        state.posts.forEach((p) => {
          const uniq = new Set(extractHashtags(p.text));
          uniq.forEach((tag) => map.set(tag, (map.get(tag) || 0) + 1));
        });
        return Array.from(map.entries())
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'))
          .slice(0, 8);
      }

      function renderNavAndAccount() {
        const me = getMe();
        const bmCount = state.posts.filter((p) => (p.bookmarks || []).includes(me.id)).length;
        const lkCount = state.posts.filter((p) => (p.likes || []).includes(me.id)).length;
        const items = [
          { id: 'home', label: '🏠 ホーム', cnt: '' },
          { id: 'explore', label: '🔥 話題', cnt: '' },
          { id: 'bookmarks', label: '🔖 ブックマーク', cnt: bmCount || '' },
          { id: 'likes', label: '♥ いいね', cnt: lkCount || '' },
          { id: 'profile', label: '👤 プロフィール', cnt: '' },
        ];
        navEl.innerHTML = items
          .map(
            (it) => `
          <button type="button" class="ymb-nav-btn${nav === it.id ? ' is-active' : ''}" data-nav="${it.id}" aria-current="${nav === it.id ? 'page' : 'false'}">
            <span>${it.label}</span>
            ${it.cnt ? `<span class="ymb-nav-cnt">${it.cnt}</span>` : ''}
          </button>
        `
          )
          .join('');

        acctSwitchEl.innerHTML = `
          <div class="ymb-avatar is-sm" style="background:${esc(me.bg)}">${esc(me.emoji)}</div>
          <div class="ymb-acct-meta">
            <div class="ymb-acct-name">${esc(me.name)}</div>
            <div class="ymb-acct-handle">@${esc(me.handle)}</div>
          </div>
          <span style="font-size:11px;color:var(--text-muted)">⇄</span>
        `;

        compAvatarEl.style.background = me.bg;
        compAvatarEl.textContent = me.emoji;
      }

      function updatePostButtonState() {
        const len = Array.from(draftText).length;
        const rem = MAX_CHARS - len;
        charCntEl.textContent = String(rem);
        charCntEl.className = `ymb-char-cnt${rem < 0 ? ' is-over' : rem <= 25 ? ' is-warn' : ''}`;

        const validPoll = showPollEditor
          ? draftPollOpts.map((s) => s.trim()).filter(Boolean).length >= 2
          : true;
        const hasContent = draftText.trim().length > 0 || Boolean(draftImage);
        postBtn.disabled = !hasContent || rem < 0 || !validPoll;
      }

      function renderComposerState(rebuildPollInputs = false) {
        composerEl.hidden = nav !== 'home' || Boolean(searchQuery.trim());
        updatePostButtonState();

        compPreviewEl.hidden = !draftImage;
        if (draftImage) compImgEl.src = draftImage;

        pollBtn.classList.toggle('is-active', showPollEditor);
        pollBtn.setAttribute('aria-pressed', showPollEditor ? 'true' : 'false');
        pollEditorEl.hidden = !showPollEditor;
        if (showPollEditor && (rebuildPollInputs || pollInputsEl.children.length !== draftPollOpts.length)) {
          pollInputsEl.innerHTML = draftPollOpts
            .map(
              (val, i) => `
            <input type="text" class="ymb-input" data-poll-opt="${i}" value="${esc(val)}" placeholder="選択肢 ${i + 1}${i < 2 ? '（必須）' : '（任意）'}" maxlength="40" />
          `
            )
            .join('');
        }
        pollAddOptBtn.hidden = !showPollEditor || draftPollOpts.length >= 4;
      }

      function renderRightPanel() {
        const trends = computeTrends();
        if (trends.length === 0) {
          trendsEl.innerHTML = '<div style="font-size:11px;color:var(--text-muted)">#タグ を付けて投稿すると表示されます</div>';
        } else {
          trendsEl.innerHTML = trends
            .map(
              ([tag, cnt]) => `
            <button type="button" class="ymb-trend-item" data-jump-tag="${esc(tag)}">
              <span class="ymb-trend-tag">${esc(tag)}</span>
              <span class="ymb-trend-cnt">${cnt}件</span>
            </button>
          `
            )
            .join('');
        }

        const me = getMe();
        whoEl.innerHTML = state.users
          .map((u) => {
            const isMe = u.id === me.id;
            const isFollowing = (me.following || []).includes(u.id);
            return `
              <div class="ymb-who-item">
                <div class="ymb-avatar is-sm" style="background:${esc(u.bg)};cursor:pointer" data-open-prof="${esc(u.id)}">${esc(u.emoji)}</div>
                <div class="ymb-acct-meta" style="cursor:pointer" data-open-prof="${esc(u.id)}">
                  <div class="ymb-acct-name">${esc(u.name)}</div>
                  <div class="ymb-acct-handle">@${esc(u.handle)}</div>
                </div>
                ${
                  isMe
                    ? '<span style="font-size:10px;color:var(--text-muted);font-weight:700">自分</span>'
                    : `<button type="button" class="ymb-btn${isFollowing ? ' is-active' : ''}" style="padding:3px 8px;font-size:10px" data-follow-id="${esc(u.id)}">${isFollowing ? 'フォロー中' : 'フォロー'}</button>`
                }
              </div>
            `;
          })
          .join('');
      }

      function getFilteredPosts() {
        const me = getMe();
        const q = searchQuery.trim().toLowerCase();
        let list = [...state.posts];

        if (q) {
          list = list.filter((p) => {
            const author = getUser(p.authorId);
            const hay = `${p.text} ${author.name} @${author.handle}`.toLowerCase();
            return hay.includes(q);
          });
        } else if (nav === 'home' && homeScope === 'following') {
          const allowed = new Set([me.id, ...(me.following || [])]);
          list = list.filter(
            (p) => allowed.has(p.authorId) || (p.reposts || []).some((uid) => allowed.has(uid))
          );
        } else if (nav === 'explore') {
          const score = (p) =>
            (p.likes?.length || 0) * 2 + (p.reposts?.length || 0) * 3 + (p.replies?.length || 0) * 2;
          list.sort((a, b) => score(b) - score(a) || b.createdAt - a.createdAt);
          return list;
        } else if (nav === 'bookmarks') {
          list = list.filter((p) => (p.bookmarks || []).includes(me.id));
        } else if (nav === 'likes') {
          list = list.filter((p) => (p.likes || []).includes(me.id));
        } else if (nav === 'profile') {
          const target = getUser(profileUserId);
          list = list.filter((p) => p.authorId === target.id || (p.reposts || []).includes(target.id));
          list.sort((a, b) => {
            if (target.pinnedPostId === a.id) return -1;
            if (target.pinnedPostId === b.id) return 1;
            return b.createdAt - a.createdAt;
          });
          return list;
        }

        list.sort((a, b) => b.createdAt - a.createdAt);
        return list;
      }

      function renderPollHtml(post, meId) {
        if (!post.poll || !Array.isArray(post.poll.options) || post.poll.options.length < 2) return '';
        const total = post.poll.options.reduce((s, o) => s + (o.votes?.length || 0), 0);
        const myVoteIdx = post.poll.options.findIndex((o) => (o.votes || []).includes(meId));
        const showPct = myVoteIdx !== -1 || total > 0;

        return `
          <div class="ymb-poll">
            ${post.poll.options
              .map((opt, idx) => {
                const cnt = opt.votes?.length || 0;
                const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
                const picked = idx === myVoteIdx;
                return `
                  <button type="button" class="ymb-poll-opt${picked ? ' is-picked' : ''}" data-vote-post="${esc(post.id)}" data-vote-idx="${idx}">
                    ${showPct ? `<span class="ymb-poll-bar" style="width:${pct}%"></span>` : ''}
                    <span>${picked ? '✓ ' : ''}${esc(opt.text)}</span>
                    <span>${showPct ? `${pct}%` : ''}</span>
                  </button>
                `;
              })
              .join('')}
            <div class="ymb-poll-meta">${total} 票${myVoteIdx !== -1 ? ' ・ 投票済み（再クリックで変更可）' : ' ・ クリックして投票'}</div>
          </div>
        `;
      }

      function renderMain() {
        // リプライ入力中のフォーカス＆選択範囲を退避
        let activeReplyState = null;
        const activeEl = document.activeElement;
        if (activeEl && feedListEl.contains(activeEl) && activeEl.matches('[data-reply-input]')) {
          activeReplyState = {
            postId: activeEl.dataset.replyInput,
            start: activeEl.selectionStart,
            end: activeEl.selectionEnd,
          };
        }

        const me = getMe();
        const q = searchQuery.trim();

        // ヘッダー
        if (q) {
          headTitleEl.textContent = `検索: ${q}`;
          subtabsEl.innerHTML = `<button type="button" class="ymb-pill" id="ymb-clear-search">検索クリア ×</button>`;
        } else if (nav === 'home') {
          headTitleEl.textContent = 'ホーム';
          subtabsEl.innerHTML = `
            <button type="button" class="ymb-pill${homeScope === 'all' ? ' is-active' : ''}" data-scope="all">すべて</button>
            <button type="button" class="ymb-pill${homeScope === 'following' ? ' is-active' : ''}" data-scope="following">フォロー中</button>
          `;
        } else if (nav === 'explore') {
          headTitleEl.textContent = '🔥 話題・トレンド';
          const topTags = computeTrends().slice(0, 4);
          subtabsEl.innerHTML = topTags
            .map(([t]) => `<button type="button" class="ymb-pill" data-jump-tag="${esc(t)}">${esc(t)}</button>`)
            .join('');
        } else if (nav === 'bookmarks') {
          headTitleEl.textContent = '🔖 ブックマーク';
          subtabsEl.innerHTML = '';
        } else if (nav === 'likes') {
          headTitleEl.textContent = '♥ いいねした投稿';
          subtabsEl.innerHTML = '';
        } else if (nav === 'profile') {
          const prof = getUser(profileUserId);
          headTitleEl.textContent = prof.name;
          subtabsEl.innerHTML =
            prof.id === me.id
              ? `<button type="button" class="ymb-pill" id="ymb-edit-prof-btn">プロフィール編集</button>`
              : `<button type="button" class="ymb-pill${(me.following || []).includes(prof.id) ? ' is-active' : ''}" data-follow-id="${esc(prof.id)}">${(me.following || []).includes(prof.id) ? 'フォロー中' : 'フォローする'}</button>`;
        }

        // プロフィールカード
        if (nav === 'profile' && !q) {
          const prof = getUser(profileUserId);
          const postCnt = state.posts.filter((p) => p.authorId === prof.id).length;
          const followersCnt = state.users.filter((u) => (u.following || []).includes(prof.id)).length;
          profileHeaderEl.innerHTML = `
            <section class="ymb-prof-banner">
              <div class="ymb-prof-top">
                <div style="display:flex;align-items:center;gap:11px">
                  <div class="ymb-avatar is-lg" style="background:${esc(prof.bg)}">${esc(prof.emoji)}</div>
                  <div>
                    <div style="font-size:16px;font-weight:900">${esc(prof.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted)">@${esc(prof.handle)}</div>
                  </div>
                </div>
              </div>
              <div class="ymb-prof-bio">${esc(prof.bio || '自己紹介はまだ設定されていません。')}</div>
              <div class="ymb-prof-stats">
                <span><strong>${(prof.following || []).length}</strong> フォロー中</span>
                <span><strong>${followersCnt}</strong> フォロワー</span>
                <span><strong>${postCnt}</strong> 投稿</span>
              </div>
            </section>
          `;
        } else {
          profileHeaderEl.innerHTML = '';
        }

        // 投稿リスト
        const posts = getFilteredPosts();
        if (posts.length === 0) {
          feedListEl.innerHTML = `<div class="ymb-empty">${
            q
              ? `「${esc(q)}」に一致する投稿はまだありません。`
              : '表示する投稿がありません。上のボックスから投稿してみましょう！'
          }</div>`;
          return;
        }

        const profTarget = nav === 'profile' ? getUser(profileUserId) : null;

        feedListEl.innerHTML = posts
          .map((p) => {
            const author = getUser(p.authorId);
            const liked = (p.likes || []).includes(me.id);
            const reposted = (p.reposts || []).includes(me.id);
            const bookmarked = (p.bookmarks || []).includes(me.id);
            const isMine = p.authorId === me.id;
            const isPinned = profTarget && profTarget.pinnedPostId === p.id;
            const threadOpen = openThreads.has(p.id);
            const isDelConfirm = deleteConfirmId === p.id;
            const safeImg = sanitizeImageDataUrl(p.image);

            let badgeHtml = '';
            if (isPinned) {
              badgeHtml = '<div class="ymb-post-badge">📌 固定された投稿</div>';
            } else if (profTarget && p.authorId !== profTarget.id && (p.reposts || []).includes(profTarget.id)) {
              badgeHtml = `<div class="ymb-post-badge">↻ ${esc(profTarget.name)} さんがリポスト</div>`;
            }

            const repliesHtml = threadOpen
              ? `
                <div class="ymb-thread">
                  ${
                    (p.replies || []).length === 0
                      ? '<div style="font-size:11px;color:var(--text-muted)">まだ返信はありません</div>'
                      : (p.replies || [])
                          .map((r) => {
                            const ra = getUser(r.authorId);
                            return `
                              <div class="ymb-reply-item">
                                <div class="ymb-avatar is-sm" style="background:${esc(ra.bg)};cursor:pointer" data-open-prof="${esc(ra.id)}">${esc(ra.emoji)}</div>
                                <div style="flex:1;min-width:0">
                                  <div class="ymb-post-head">
                                    <span class="ymb-post-author" data-open-prof="${esc(ra.id)}">${esc(ra.name)}</span>
                                    <span class="ymb-post-handle">@${esc(ra.handle)}</span>
                                    <span class="ymb-post-time" data-rel-ts="${r.createdAt}">・${formatRelTime(r.createdAt)}</span>
                                  </div>
                                  <div class="ymb-post-text" style="font-size:12px;margin-top:2px">${renderRichText(r.text, esc)}</div>
                                </div>
                              </div>
                            `;
                          })
                          .join('')
                  }
                  <form class="ymb-reply-form" data-reply-form="${esc(p.id)}">
                    <input type="text" class="ymb-input" name="reply" data-reply-input="${esc(p.id)}" value="${esc(replyDrafts.get(p.id) || '')}" placeholder="@${esc(author.handle)} へ返信..." maxlength="200" required />
                    <button type="submit" class="ymb-btn is-primary" style="padding:4px 11px">返信</button>
                  </form>
                </div>
              `
              : '';

            return `
              <article class="ymb-post" data-post-id="${esc(p.id)}">
                <div class="ymb-avatar" style="background:${esc(author.bg)};cursor:pointer" data-open-prof="${esc(author.id)}">${esc(author.emoji)}</div>
                <div class="ymb-post-main">
                  ${badgeHtml}
                  <div class="ymb-post-head">
                    <span class="ymb-post-author" data-open-prof="${esc(author.id)}">${esc(author.name)}</span>
                    <span class="ymb-post-handle">@${esc(author.handle)}</span>
                    <span class="ymb-post-time" data-rel-ts="${p.createdAt}">・${formatRelTime(p.createdAt)}</span>
                  </div>
                  ${p.text ? `<div class="ymb-post-text">${renderRichText(p.text, esc)}</div>` : ''}
                  ${safeImg ? `<img class="ymb-post-img" src="${esc(safeImg)}" alt="投稿画像" loading="lazy" />` : ''}
                  ${renderPollHtml(p, me.id)}
                  <div class="ymb-acts">
                    <button type="button" class="ymb-act-btn" data-act="reply" title="返信">💬 ${(p.replies || []).length || ''}</button>
                    <button type="button" class="ymb-act-btn${reposted ? ' is-reposted' : ''}" data-act="repost" title="リポスト">↻ ${(p.reposts || []).length || ''}</button>
                    <button type="button" class="ymb-act-btn${liked ? ' is-liked' : ''}" data-act="like" title="いいね">${liked ? '♥' : '♡'} ${(p.likes || []).length || ''}</button>
                    <button type="button" class="ymb-act-btn${bookmarked ? ' is-bookmarked' : ''}" data-act="bookmark" title="ブックマーク">🔖</button>
                    ${
                      isMine
                        ? `<button type="button" class="ymb-act-btn" data-act="pin" title="プロフィールに固定">${me.pinnedPostId === p.id ? '📌固定中' : '📌'}</button>`
                        : ''
                    }
                    ${
                      isMine
                        ? `<button type="button" class="ymb-act-btn is-danger${isDelConfirm ? ' is-confirm' : ''}" data-act="delete" title="投稿を削除">${isDelConfirm ? '削除確認' : '削除'}</button>`
                        : ''
                    }
                  </div>
                  ${repliesHtml}
                </div>
              </article>
            `;
          })
          .join('');

        // 退避したリプライ入力フォーカスを復元
        if (activeReplyState) {
          const restored = Array.from(feedListEl.querySelectorAll('[data-reply-input]')).find(
            (el) => el.dataset.replyInput === activeReplyState.postId
          );
          if (restored) {
            restored.focus();
            try {
              restored.setSelectionRange(activeReplyState.start, activeReplyState.end);
            } catch {
              // ignore
            }
          }
        }
      }

      function updateRelTimes() {
        if (closed) return;
        feedListEl.querySelectorAll('[data-rel-ts]').forEach((el) => {
          const ts = Number(el.dataset.relTs);
          if (Number.isFinite(ts)) {
            el.textContent = `・${formatRelTime(ts)}`;
          }
        });
      }

      function renderAll(rebuildPollInputs = false) {
        renderNavAndAccount();
        renderComposerState(rebuildPollInputs);
        renderRightPanel();
        renderMain();
      }

      // ===== 疑似Botリアクション =====
      function scheduleBotReaction(postId, authorId) {
        if (!state.botEnabled) return;
        const others = state.users.filter((u) => u.id !== authorId);
        if (others.length === 0) return;

        const bot = others[Math.floor(Math.random() * others.length)];
        const delay = 1800 + Math.floor(Math.random() * 2400);
        const tid = setTimeout(() => {
          botTimers.delete(tid);
          if (closed) return;
          const post = state.posts.find((p) => p.id === postId);
          if (!post) return;

          post.likes = post.likes || [];
          post.replies = post.replies || [];
          if (!post.likes.includes(bot.id)) post.likes.push(bot.id);
          if (Math.random() < 0.65) {
            const msg = BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];
            post.replies.push({
              id: makeId('r'),
              authorId: bot.id,
              text: msg,
              createdAt: Date.now(),
            });
            notifySafe(`${bot.name} さんが返信しました`, msg);
          }
          persist();
          renderAll(false);
        }, delay);
        botTimers.add(tid);
      }

      // ===== 投稿送信 =====
      function submitPost() {
        const text = draftText.trim();
        const len = Array.from(draftText).length;
        if ((!text && !draftImage) || len > MAX_CHARS) return;

        let poll = null;
        if (showPollEditor) {
          const cleanOpts = draftPollOpts.map((s) => s.trim()).filter(Boolean);
          if (cleanOpts.length < 2) return;
          poll = { options: cleanOpts.map((t) => ({ text: t, votes: [] })) };
        }

        const me = getMe();
        const post = {
          id: makeId('p'),
          authorId: me.id,
          text,
          createdAt: Date.now(),
          image: draftImage,
          likes: [],
          reposts: [],
          bookmarks: [],
          poll,
          replies: [],
        };

        state.posts.unshift(post);
        draftText = '';
        draftImage = '';
        showPollEditor = false;
        draftPollOpts = ['', ''];
        compTextEl.value = '';
        persist();
        renderAll(true);
        scheduleBotReaction(post.id, me.id);
      }

      // ===== モーダル描画 =====
      function openModal(mode) {
        modalMode = mode;
        const me = getMe();
        modalBgEl.hidden = false;

        if (mode === 'switch') {
          modalBoxEl.innerHTML = `
            <div class="ymb-modal-head">
              <h3>アカウント切替</h3>
              <button type="button" class="ymb-btn" data-modal-close>閉じる</button>
            </div>
            <div class="ymb-acct-list">
              ${state.users
                .map(
                  (u) => `
                <button type="button" class="ymb-acct-card" data-switch-uid="${esc(u.id)}" style="${u.id === me.id ? 'border-color:#0ea5e9' : ''}">
                  <div class="ymb-avatar is-sm" style="background:${esc(u.bg)}">${esc(u.emoji)}</div>
                  <div class="ymb-acct-meta">
                    <div class="ymb-acct-name">${esc(u.name)}</div>
                    <div class="ymb-acct-handle">@${esc(u.handle)}</div>
                  </div>
                  <span style="font-size:11px;font-weight:800;color:#38bdf8">${u.id === me.id ? '使用中' : '切替'}</span>
                </button>
              `
                )
                .join('')}
            </div>
            <div style="display:flex;gap:6px;justify-content:flex-end">
              <button type="button" class="ymb-btn" id="ymb-open-edit">今の垢を編集</button>
              <button type="button" class="ymb-btn is-primary" id="ymb-open-create">＋ 新規アカウント</button>
            </div>
          `;
        } else {
          const isCreate = mode === 'create';
          selectedBg = isCreate ? AVATAR_GRADIENTS[state.users.length % AVATAR_GRADIENTS.length] : me.bg;
          modalBoxEl.innerHTML = `
            <div class="ymb-modal-head">
              <h3>${isCreate ? '新規アカウント作成' : 'プロフィール編集'}</h3>
              <button type="button" class="ymb-btn" data-modal-close>閉じる</button>
            </div>
            <form id="ymb-acct-form" style="display:flex;flex-direction:column;gap:9px">
              <label class="ymb-field">表示名
                <input type="text" class="ymb-input" name="name" value="${esc(isCreate ? '' : me.name)}" placeholder="例: カフェ巡り垢" maxlength="24" required />
              </label>
              <label class="ymb-field">ユーザーID（英数字と _）
                <input type="text" class="ymb-input" name="handle" value="${esc(isCreate ? '' : me.handle)}" placeholder="例: cafe_log" maxlength="20" pattern="@?[A-Za-z0-9_]+" required />
              </label>
              <label class="ymb-field">アイコン絵文字（1〜2文字）
                <input type="text" class="ymb-input" name="emoji" value="${esc(isCreate ? '✨' : me.emoji)}" maxlength="4" required />
              </label>
              <label class="ymb-field">自己紹介
                <input type="text" class="ymb-input" name="bio" value="${esc(isCreate ? '' : me.bio || '')}" placeholder="ひとことプロフィール" maxlength="120" />
              </label>
              <div class="ymb-field">アイコンカラー
                <div class="ymb-swatches" id="ymb-swatches">
                  ${AVATAR_GRADIENTS.map(
                    (g, idx) =>
                      `<button type="button" class="ymb-swatch${g === selectedBg ? ' is-sel' : ''}" style="background:${g}" data-bg="${esc(g)}" aria-label="カラー ${idx + 1}"></button>`
                  ).join('')}
                </div>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:4px">
                <button type="button" class="ymb-btn" data-modal-close>キャンセル</button>
                <button type="submit" class="ymb-btn is-primary">${isCreate ? '作成して切替' : '保存する'}</button>
              </div>
            </form>
          `;
        }
      }

      function closeModal() {
        modalMode = null;
        modalBgEl.hidden = true;
      }

      // ===== イベント登録 =====
      const onWindowKeydown = (e) => {
        if (closed || !modalMode) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModal();
        }
      };
      window.addEventListener('keydown', onWindowKeydown);

      navEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-nav]');
        if (!btn) return;
        nav = btn.dataset.nav;
        if (nav === 'profile') profileUserId = state.currentUserId;
        syncSearchInputs('');
        renderAll(false);
      });

      botToggleEl.addEventListener('change', () => {
        state.botEnabled = botToggleEl.checked;
        persist();
      });

      body.querySelector('#ymb-export-btn').addEventListener('click', () => {
        downloadJson(state, `yuito-microblog-${new Date().toISOString().slice(0, 10)}.json`);
        notifySafe('バックアップを保存しました', 'タイムラインデータを JSON で出力しました');
      });

      acctSwitchEl.addEventListener('click', () => openModal('switch'));

      compTextEl.addEventListener('input', () => {
        draftText = compTextEl.value;
        updatePostButtonState();
      });
      compTextEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          submitPost();
        }
      });

      body.querySelector('#ymb-img-btn').addEventListener('click', () => imgFileEl.click());
      imgFileEl.addEventListener('change', async () => {
        const file = imgFileEl.files?.[0];
        imgFileEl.value = '';
        if (!file) return;
        const dataUrl = await compressImageFile(file);
        if (closed) return;
        if (!dataUrl) {
          notifySafe('画像を読み込めませんでした', '10MB 以下の画像ファイルを選択してください');
          return;
        }
        draftImage = dataUrl;
        renderComposerState(false);
      });

      body.querySelector('#ymb-comp-img-rm').addEventListener('click', () => {
        draftImage = '';
        renderComposerState(false);
      });

      pollBtn.addEventListener('click', () => {
        showPollEditor = !showPollEditor;
        renderComposerState(true);
      });

      pollAddOptBtn.addEventListener('click', () => {
        if (draftPollOpts.length < 4) {
          draftPollOpts.push('');
          renderComposerState(true);
        }
      });

      pollInputsEl.addEventListener('input', (e) => {
        const inp = e.target.closest('[data-poll-opt]');
        if (!inp) return;
        draftPollOpts[Number(inp.dataset.pollOpt)] = inp.value;
        updatePostButtonState();
      });

      postBtn.addEventListener('click', submitPost);

      const handleSearchInput = (e) => {
        syncSearchInputs(e.target.value, e.target);
        renderComposerState(false);
        renderMain();
      };
      searchEl.addEventListener('input', handleSearchInput);
      searchCompactEl.addEventListener('input', handleSearchInput);

      // リプライ下書き保持
      feedListEl.addEventListener('input', (e) => {
        const inp = e.target.closest('[data-reply-input]');
        if (!inp) return;
        replyDrafts.set(inp.dataset.replyInput, inp.value);
      });

      // 中央・右の共通クリックハンドラ
      body.addEventListener('click', (e) => {
        const scopeBtn = e.target.closest('[data-scope]');
        if (scopeBtn) {
          homeScope = scopeBtn.dataset.scope;
          renderMain();
          return;
        }
        if (e.target.closest('#ymb-clear-search')) {
          syncSearchInputs('');
          renderComposerState(false);
          renderMain();
          return;
        }
        if (e.target.closest('#ymb-edit-prof-btn')) {
          openModal('edit');
          return;
        }
        const tagLink = e.target.closest('[data-jump-tag]');
        if (tagLink) {
          syncSearchInputs(tagLink.dataset.jumpTag);
          renderComposerState(false);
          renderMain();
          return;
        }
        const handleLink = e.target.closest('[data-jump-handle]');
        if (handleLink) {
          const target = state.users.find(
            (u) => u.handle.toLowerCase() === handleLink.dataset.jumpHandle.toLowerCase()
          );
          if (target) {
            profileUserId = target.id;
            nav = 'profile';
            syncSearchInputs('');
            renderAll(false);
          } else {
            syncSearchInputs(`@${handleLink.dataset.jumpHandle}`);
            renderComposerState(false);
            renderMain();
          }
          return;
        }
        const openProf = e.target.closest('[data-open-prof]');
        if (openProf) {
          profileUserId = openProf.dataset.openProf;
          nav = 'profile';
          syncSearchInputs('');
          renderAll(false);
          return;
        }
        const followBtn = e.target.closest('[data-follow-id]');
        if (followBtn) {
          const targetId = followBtn.dataset.followId;
          const me = getMe();
          if (targetId === me.id) return;
          me.following = me.following || [];
          if (me.following.includes(targetId)) {
            me.following = me.following.filter((id) => id !== targetId);
          } else {
            me.following.push(targetId);
          }
          persist();
          renderRightPanel();
          renderMain();
          return;
        }
        const voteBtn = e.target.closest('[data-vote-post]');
        if (voteBtn) {
          const post = state.posts.find((p) => p.id === voteBtn.dataset.votePost);
          const idx = Number(voteBtn.dataset.voteIdx);
          if (!post?.poll?.options?.[idx]) return;
          const me = getMe();
          post.poll.options.forEach((o) => {
            o.votes = (o.votes || []).filter((uid) => uid !== me.id);
          });
          post.poll.options[idx].votes.push(me.id);
          persist();
          renderMain();
          return;
        }

        const actBtn = e.target.closest('[data-act]');
        if (actBtn) {
          const card = actBtn.closest('[data-post-id]');
          const post = card ? state.posts.find((p) => p.id === card.dataset.postId) : null;
          if (!post) return;
          const me = getMe();
          const act = actBtn.dataset.act;

          if (act === 'like') {
            post.likes = post.likes || [];
            if (post.likes.includes(me.id)) post.likes = post.likes.filter((id) => id !== me.id);
            else post.likes.push(me.id);
            persist();
            renderAll(false);
          } else if (act === 'repost') {
            post.reposts = post.reposts || [];
            if (post.reposts.includes(me.id)) post.reposts = post.reposts.filter((id) => id !== me.id);
            else post.reposts.push(me.id);
            persist();
            renderAll(false);
          } else if (act === 'bookmark') {
            post.bookmarks = post.bookmarks || [];
            if (post.bookmarks.includes(me.id)) post.bookmarks = post.bookmarks.filter((id) => id !== me.id);
            else post.bookmarks.push(me.id);
            persist();
            renderAll(false);
          } else if (act === 'reply') {
            if (openThreads.has(post.id)) openThreads.delete(post.id);
            else openThreads.add(post.id);
            renderMain();
          } else if (act === 'pin') {
            me.pinnedPostId = me.pinnedPostId === post.id ? null : post.id;
            persist();
            renderMain();
            notifySafe(me.pinnedPostId ? 'プロフィールに固定しました' : '固定を解除しました');
          } else if (act === 'delete') {
            if (deleteConfirmId !== post.id) {
              deleteConfirmId = post.id;
              if (deleteTimer) clearTimeout(deleteTimer);
              renderMain();
              deleteTimer = setTimeout(() => {
                deleteConfirmId = null;
                if (!closed) renderMain();
              }, 3000);
              return;
            }
            state.posts = state.posts.filter((p) => p.id !== post.id);
            state.users.forEach((u) => {
              if (u.pinnedPostId === post.id) u.pinnedPostId = null;
            });
            openThreads.delete(post.id);
            replyDrafts.delete(post.id);
            deleteConfirmId = null;
            if (deleteTimer) clearTimeout(deleteTimer);
            persist();
            renderAll(false);
          }
        }
      });

      // リプライ送信
      feedListEl.addEventListener('submit', (e) => {
        const form = e.target.closest('[data-reply-form]');
        if (!form) return;
        e.preventDefault();
        const post = state.posts.find((p) => p.id === form.dataset.replyForm);
        const text = form.elements.reply.value.trim().slice(0, 200);
        if (!post || !text) return;
        post.replies = post.replies || [];
        post.replies.push({
          id: makeId('r'),
          authorId: getMe().id,
          text,
          createdAt: Date.now(),
        });
        replyDrafts.delete(post.id);
        persist();
        renderMain();
      });

      // モーダル操作
      modalBgEl.addEventListener('click', (e) => {
        if (e.target === modalBgEl || e.target.closest('[data-modal-close]')) {
          closeModal();
          return;
        }
        const sw = e.target.closest('[data-switch-uid]');
        if (sw) {
          state.currentUserId = sw.dataset.switchUid;
          if (nav === 'profile') profileUserId = state.currentUserId;
          deleteConfirmId = null;
          if (deleteTimer) clearTimeout(deleteTimer);
          persist();
          closeModal();
          renderAll(false);
          notifySafe('アカウントを切り替えました', `@${getMe().handle}`);
          return;
        }
        if (e.target.closest('#ymb-open-edit')) {
          openModal('edit');
          return;
        }
        if (e.target.closest('#ymb-open-create')) {
          openModal('create');
          return;
        }
        const swatch = e.target.closest('[data-bg]');
        if (swatch) {
          selectedBg = sanitizeBg(swatch.dataset.bg);
          modalBoxEl.querySelectorAll('.ymb-swatch').forEach((s) =>
            s.classList.toggle('is-sel', s.dataset.bg === selectedBg)
          );
        }
      });

      modalBgEl.addEventListener('submit', (e) => {
        const form = e.target.closest('#ymb-acct-form');
        if (!form) return;
        e.preventDefault();
        const name = form.elements.name.value.trim().slice(0, 24);
        const rawHandle = form.elements.handle.value.trim().replace(/^@+/, '');
        const emoji = form.elements.emoji.value.trim().slice(0, 4) || '✨';
        const bio = form.elements.bio.value.trim().slice(0, 120);
        if (!name || !/^[A-Za-z0-9_]{1,20}$/.test(rawHandle)) {
          notifySafe('入力内容を確認してください', 'ユーザーIDは英数字と _ のみ使用できます');
          return;
        }

        if (modalMode === 'create') {
          if (state.users.some((u) => u.handle.toLowerCase() === rawHandle.toLowerCase())) {
            notifySafe('同じIDがすでに存在します', `@${rawHandle}`);
            return;
          }
          const defaultFollow = state.users.some((u) => u.id === 'u_yuito') ? ['u_yuito'] : [];
          const newUser = {
            id: makeId('u'),
            name,
            handle: rawHandle,
            emoji,
            bio,
            bg: sanitizeBg(selectedBg, state.users.length),
            following: defaultFollow,
            pinnedPostId: null,
          };
          state.users.push(newUser);
          state.currentUserId = newUser.id;
          if (nav === 'profile') profileUserId = newUser.id;
          notifySafe('アカウントを作成しました', `@${rawHandle}`);
        } else {
          const me = getMe();
          if (
            state.users.some(
              (u) => u.id !== me.id && u.handle.toLowerCase() === rawHandle.toLowerCase()
            )
          ) {
            notifySafe('同じIDがすでに存在します', `@${rawHandle}`);
            return;
          }
          me.name = name;
          me.handle = rawHandle;
          me.emoji = emoji;
          me.bio = bio;
          me.bg = sanitizeBg(selectedBg);
          notifySafe('プロフィールを更新しました');
        }

        persist();
        closeModal();
        renderAll(false);
      });

      const relTimeTimer = setInterval(updateRelTimes, 30000);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          clearInterval(relTimeTimer);
          if (deleteTimer) clearTimeout(deleteTimer);
          botTimers.forEach((t) => clearTimeout(t));
          botTimers.clear();
          window.removeEventListener('keydown', onWindowKeydown);
        });
      }

      renderAll(true);
    },
  });
})();