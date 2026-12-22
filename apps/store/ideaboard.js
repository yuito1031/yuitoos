/* ===== YuitoOS Store App: Idea Board (Node Graph & Outline) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'ideaboard';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'ideaboard_maps_data';

  const NODE_COLORS = [
    '#14b8a6',
    '#0ea5e9',
    '#6366f1',
    '#ec4899',
    '#f97316',
    '#eab308',
    '#10b981',
    '#64748b',
  ];

  const NODE_ICONS = ['', '💡', '🎯', '🚀', '📌', '✅', '🔥', '⭐', '📝', '⚠️'];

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

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function getContrastText(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return '#ffffff';
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 165 ? '#0f172a' : '#ffffff';
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yib-app, .yib-app * {
        box-sizing: border-box;
      }
      .yib-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
        container-type: inline-size;
      }
      /* トップツールバー */
      .yib-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yib-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 7px;
        border-right: 1px solid var(--border);
        flex-wrap: wrap;
      }
      .yib-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .yib-btn,
      .yib-fold-btn,
      .yib-icon-btn {
        font-family: inherit;
      }
      .yib-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 9px;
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
      .yib-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yib-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .yib-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #14b8a6, #6366f1);
        color: #fff;
      }
      .yib-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yib-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .yib-btn.is-danger {
        color: #dc2626;
      }
      .yib-btn.is-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.14);
        border-color: rgba(239, 68, 68, 0.42);
      }
      .yib-btn:focus-visible,
      .yib-select:focus-visible,
      .yib-swatch:focus-visible,
      .yib-icon-btn:focus-visible,
      .yib-fold-btn:focus-visible,
      .yib-input:focus-visible,
      .yib-textarea:focus-visible {
        outline: 2px solid #14b8a6;
        outline-offset: 2px;
      }
      .yib-select,
      .yib-input,
      .yib-textarea {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 11.5px;
        font-family: inherit;
        outline: none;
      }
      .yib-input,
      .yib-textarea,
      .yib-node-edit {
        user-select: text;
      }
      .yib-select {
        font-weight: 700;
        cursor: pointer;
      }
      .yib-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .yib-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .yib-input:focus,
      .yib-textarea:focus {
        border-color: #14b8a6;
      }
      .yib-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 本体 2ペイン */
      .yib-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      /* キャンバスビューポート */
      .yib-viewport {
        flex: 1;
        min-width: 0;
        min-height: 0;
        position: relative;
        overflow: hidden;
        cursor: grab;
        touch-action: none;
        background-color: rgba(15, 23, 42, 0.25);
        background-image: radial-gradient(rgba(148, 163, 184, 0.24) 1px, transparent 1px);
        background-size: 22px 22px;
      }
      [data-theme="light"] .yib-viewport {
        background-color: #f1f5f9;
        background-image: radial-gradient(rgba(100, 116, 139, 0.28) 1px, transparent 1px);
      }
      .yib-viewport.is-panning {
        cursor: grabbing;
      }
      .yib-world {
        position: absolute;
        left: 0;
        top: 0;
        width: 0;
        height: 0;
        transform-origin: 0 0;
      }
      .yib-svg {
        position: absolute;
        left: 0;
        top: 0;
        overflow: visible;
        pointer-events: none;
      }
      .yib-nodes {
        position: absolute;
        left: 0;
        top: 0;
      }
      /* ノード */
      .yib-node {
        position: absolute;
        transform: translate(-50%, -50%);
        min-width: 94px;
        max-width: 220px;
        padding: 8px 13px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 2px solid var(--node-col, #14b8a6);
        color: var(--text);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
        cursor: grab;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        text-align: center;
        line-height: 1.35;
        font-weight: 700;
        font-size: 12.5px;
        transition: box-shadow 0.12s ease, border-color 0.12s ease;
      }
      .yib-node:active {
        cursor: grabbing;
      }
      .yib-node.is-root {
        padding: 12px 20px;
        border-radius: 16px;
        font-size: 14.5px;
        font-weight: 900;
        background: var(--node-col, #14b8a6);
        color: var(--node-fg, #ffffff);
        border-color: rgba(255, 255, 255, 0.35);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.32);
      }
      .yib-node.is-selected {
        box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.55), 0 10px 26px rgba(0, 0, 0, 0.32);
        z-index: 4;
      }
      .yib-node-txt {
        word-break: break-word;
        pointer-events: none;
      }
      .yib-node-note-dot {
        font-size: 10.5px;
        opacity: 0.78;
        pointer-events: none;
      }
      .yib-node-edit {
        width: 148px;
        border: 1px solid rgba(255, 255, 255, 0.45);
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.9);
        color: #f8fafc;
        padding: 2px 6px;
        font-size: 12.5px;
        font-weight: 700;
        font-family: inherit;
        text-align: center;
        outline: none;
      }
      .yib-fold-btn {
        position: absolute;
        right: -10px;
        top: 50%;
        transform: translateY(-50%);
        min-width: 20px;
        height: 20px;
        padding: 0 4px;
        border-radius: 999px;
        border: 1.5px solid var(--node-col, #14b8a6);
        background: var(--tile-bg);
        color: var(--text);
        font-size: 9.5px;
        font-weight: 900;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        z-index: 5;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yib-fold-btn:hover {
        background: var(--node-col, #14b8a6);
        color: var(--node-fg, #ffffff);
      }
      /* キャンバス右下フローティングHUD */
      .yib-zoom-hud {
        position: absolute;
        right: 12px;
        bottom: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
        z-index: 6;
      }
      /* 右：インスペクター */
      .yib-side {
        width: 236px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-left: 1px solid var(--border);
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
      }
      @container (max-width: 720px) {
        .yib-body {
          flex-direction: column;
        }
        .yib-side {
          width: 100%;
          height: 185px;
          border-left: none;
          border-top: 1px solid var(--border);
        }
      }
      .yib-sec-lbl {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        margin-bottom: 4px;
      }
      .yib-swatches {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 5px;
      }
      .yib-swatch {
        height: 22px;
        border-radius: 6px;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        transition: transform 0.08s ease;
      }
      .yib-swatch:hover {
        transform: scale(1.08);
      }
      .yib-swatch.is-active {
        border-color: var(--tile-bg);
        box-shadow: 0 0 0 2px #14b8a6;
      }
      .yib-icon-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 4px;
      }
      .yib-icon-btn {
        height: 26px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: var(--text);
        font-size: 13px;
        cursor: pointer;
        padding: 0;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yib-icon-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yib-icon-btn.is-active {
        border-color: #14b8a6;
        background: rgba(20, 184, 166, 0.2);
      }
      .yib-foot {
        padding: 5px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        display: flex;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId(prefix = 'n') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function createSeedBoards() {
    const devNodes = [
      { id: 'r1', parentId: null, text: 'YuitoOS 構想', x: 0, y: 0, color: '#14b8a6', icon: '🚀', note: 'ブラウザ上で動くデスクトップOSの全体アイデア', collapsed: false },
      { id: 'n1', parentId: 'r1', text: '生産性アプリ', x: -230, y: -110, color: '#6366f1', icon: '✅', note: '毎日の作業を支える定番ツール群', collapsed: false },
      { id: 'n1a', parentId: 'n1', text: 'フラッシュカード', x: -430, y: -155, color: '#6366f1', icon: '', note: '', collapsed: false },
      { id: 'n1b', parentId: 'n1', text: 'アイデアボード', x: -430, y: -70, color: '#6366f1', icon: '💡', note: '今まさに使っているアプリ！', collapsed: false },
      { id: 'n2', parentId: 'r1', text: 'クリエイティブ', x: 230, y: -105, color: '#ec4899', icon: '🔥', note: '音・絵・スライドをブラウザ完結で制作', collapsed: false },
      { id: 'n2a', parentId: 'n2', text: 'ビートメイカー', x: 435, y: -150, color: '#ec4899', icon: '', note: '', collapsed: false },
      { id: 'n2b', parentId: 'n2', text: '電子ピアノ', x: 435, y: -65, color: '#ec4899', icon: '', note: '', collapsed: false },
      { id: 'n3', parentId: 'r1', text: 'ツール＆開発', x: 230, y: 105, color: '#0ea5e9', icon: '🎯', note: '', collapsed: false },
      { id: 'n3a', parentId: 'n3', text: '開発者ツール', x: 435, y: 65, color: '#0ea5e9', icon: '', note: '', collapsed: false },
      { id: 'n3b', parentId: 'n3', text: 'QRコード工房', x: 435, y: 150, color: '#0ea5e9', icon: '⭐', note: '次の25本目で実装予定！', collapsed: false },
      { id: 'n4', parentId: 'r1', text: 'エンタメ', x: -230, y: 105, color: '#f97316', icon: '⭐', note: '', collapsed: false },
      { id: 'n4a', parentId: 'n4', text: 'アーケード3in1', x: -430, y: 105, color: '#f97316', icon: '', note: '2048・テトリス・ブロック崩し', collapsed: false },
    ];

    const planNodes = [
      { id: 'p0', parentId: null, text: '週末リフレッシュ', x: 0, y: 0, color: '#10b981', icon: '⭐', note: '', collapsed: false },
      { id: 'p1', parentId: 'p0', text: 'インドア', x: -210, y: -70, color: '#6366f1', icon: '📝', note: '', collapsed: false },
      { id: 'p1a', parentId: 'p1', text: '映画を2本観る', x: -400, y: -115, color: '#6366f1', icon: '', note: '', collapsed: false },
      { id: 'p1b', parentId: 'p1', text: 'コーヒーを淹れる', x: -400, y: -30, color: '#6366f1', icon: '', note: '', collapsed: false },
      { id: 'p2', parentId: 'p0', text: 'おでかけ', x: 210, y: 70, color: '#f97316', icon: '🚀', note: '', collapsed: false },
      { id: 'p2a', parentId: 'p2', text: 'カフェで読書', x: 400, y: 30, color: '#f97316', icon: '', note: '', collapsed: false },
      { id: 'p2b', parentId: 'p2', text: '公園を散歩', x: 400, y: 115, color: '#f97316', icon: '', note: '', collapsed: false },
    ];

    return {
      activeBoardId: 'board_dev',
      boards: [
        { id: 'board_dev', title: 'YuitoOS 開発ロードマップ', nodes: devNodes },
        { id: 'board_weekend', title: '週末リフレッシュ計画', nodes: planNodes },
      ],
    };
  }

  function sanitizeBoard(raw, fallbackIdx) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.nodes)) return null;
    const usedNodeIds = new Set();
    const nodes = [];

    for (const rn of raw.nodes) {
      if (!rn || typeof rn !== 'object') continue;
      let id = typeof rn.id === 'string' && rn.id.trim() ? rn.id.trim() : makeId('n');
      if (usedNodeIds.has(id)) id = makeId('n');
      usedNodeIds.add(id);
      const x = Number(rn.x);
      const y = Number(rn.y);
      nodes.push({
        id,
        parentId: typeof rn.parentId === 'string' && rn.parentId.trim() ? rn.parentId.trim() : null,
        text: typeof rn.text === 'string' && rn.text.trim() ? rn.text.trim().slice(0, 80) : '無題',
        x: Number.isFinite(x) ? Math.round(x) : 0,
        y: Number.isFinite(y) ? Math.round(y) : 0,
        color: typeof rn.color === 'string' && /^#[0-9a-f]{6}$/i.test(rn.color) ? rn.color : NODE_COLORS[0],
        icon: typeof rn.icon === 'string' ? rn.icon.slice(0, 8) : '',
        note: typeof rn.note === 'string' ? rn.note : '',
        collapsed: Boolean(rn.collapsed),
      });
    }
    if (nodes.length === 0) return null;

    const byId = new Map(nodes.map((n) => [n.id, n]));
    nodes.forEach((n) => {
      if (n.parentId && (n.parentId === n.id || !byId.has(n.parentId))) {
        n.parentId = null;
      }
    });
    if (!nodes.some((n) => !n.parentId)) {
      nodes[0].parentId = null;
    }
    // 循環参照を解除
    nodes.forEach((n) => {
      const seen = new Set([n.id]);
      let cur = n;
      while (cur.parentId) {
        if (seen.has(cur.parentId)) {
          cur.parentId = null;
          break;
        }
        seen.add(cur.parentId);
        cur = byId.get(cur.parentId);
        if (!cur) break;
      }
    });
    // 単一ルートに統一（孤立ルートは主ルート配下へ接続）
    const mainRoot = nodes.find((n) => !n.parentId);
    nodes.forEach((n) => {
      if (n.id !== mainRoot.id && !n.parentId) {
        n.parentId = mainRoot.id;
      }
    });

    const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 40) : `ボード ${fallbackIdx + 1}`;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : makeId('board');
    return { id, title, nodes };
  }

  function loadData() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.boards) || raw.boards.length === 0) {
      return createSeedBoards();
    }
    const usedBoardIds = new Set();
    const boards = [];
    raw.boards.forEach((b, idx) => {
      const clean = sanitizeBoard(b, idx);
      if (!clean) return;
      if (usedBoardIds.has(clean.id)) clean.id = makeId('board');
      usedBoardIds.add(clean.id);
      boards.push(clean);
    });
    if (boards.length === 0) return createSeedBoards();
    const activeBoardId = boards.some((b) => b.id === raw.activeBoardId) ? raw.activeBoardId : boards[0].id;
    return { activeBoardId, boards };
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      throw new Error('fallback');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Boolean(ok);
      } catch {
        return false;
      }
    }
  }

  OS.registerApp({
    id: APP_ID,
    title: 'アイデアボード',
    description: 'ノードのドラッグ配置・ベジェ曲線接続・自動整列・PNG＆Markdown書き出し対応の思考整理ボード',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="6" r="2.2"/><circle cx="19.5" cy="6" r="2.2"/><circle cx="4.5" cy="18" r="2.2"/><circle cx="19.5" cy="18" r="2.2"/><path d="M9.6 10.2 6.3 7.5M14.4 10.2l3.3-2.7M9.6 13.8l-3.3 2.7M14.4 13.8l3.3 2.7"/></svg>',
    accent: 'linear-gradient(135deg, #14b8a6, #6366f1)',
    width: 960,
    height: 620,
    minWidth: 580,
    minHeight: 440,
    order: 390,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadData();
      let selectedId = null;
      let editingId = null;
      let isCommitting = false;
      let isClosed = false;
      let panX = 0;
      let panY = 0;
      let zoom = 1;
      let dragState = null;

      body.innerHTML = `
        <div class="yib-app" tabindex="0">
          <header class="yib-top">
            <div class="yib-grp">
              <select class="yib-select" id="yib-board-sel" aria-label="ボード選択" style="max-width:170px"></select>
              <button type="button" class="yib-btn" id="yib-new-board" title="新しいボードを作成">＋新規</button>
              <button type="button" class="yib-btn" id="yib-ren-board" title="ボード名を変更">改名</button>
              <button type="button" class="yib-btn is-danger" id="yib-del-board" title="現在のボードを削除">削除</button>
            </div>

            <div class="yib-grp">
              <button type="button" class="yib-btn is-primary" id="yib-add-child" title="選択ノードに子を追加 (Tab)">＋ 子ノード</button>
              <button type="button" class="yib-btn" id="yib-add-sib" title="兄弟ノードを追加 (Enter)">＋ 兄弟</button>
              <button type="button" class="yib-btn is-danger" id="yib-del-node" title="選択ノードを削除 (Del)">削除</button>
            </div>

            <div class="yib-grp">
              <button type="button" class="yib-btn" id="yib-lay-radial" title="放射状に自動整列">✳ 放射整列</button>
              <button type="button" class="yib-btn" id="yib-lay-tree" title="右向きツリーに自動整列">⫦ ツリー整列</button>
            </div>

            <div class="yib-grp" style="margin-left:auto">
              <button type="button" class="yib-btn" id="yib-exp-md" title="Markdown箇条書きをコピー">MDコピー</button>
              <button type="button" class="yib-btn" id="yib-exp-png" title="ボードをPNG画像として保存">PNG保存</button>
              <button type="button" class="yib-btn" id="yib-exp-json" title="JSONファイルで保存">JSON</button>
            </div>
          </header>

          <div class="yib-body">
            <div class="yib-viewport" id="yib-viewport" aria-label="アイデアボードキャンバス">
              <div class="yib-world" id="yib-world">
                <svg class="yib-svg" id="yib-svg" width="1" height="1" aria-hidden="true"></svg>
                <div class="yib-nodes" id="yib-nodes"></div>
              </div>

              <div class="yib-zoom-hud">
                <button type="button" class="yib-btn" id="yib-z-out" style="padding:3px 7px" aria-label="縮小" title="縮小">−</button>
                <span class="yib-mono" id="yib-z-lbl" style="font-size:10.5px;min-width:38px;text-align:center">100%</span>
                <button type="button" class="yib-btn" id="yib-z-in" style="padding:3px 7px" aria-label="拡大" title="拡大">＋</button>
                <button type="button" class="yib-btn" id="yib-z-fit" style="padding:3px 7px" title="全体を表示">⌖ 全体</button>
              </div>
            </div>

            <aside class="yib-side" id="yib-side" aria-label="ノード詳細インスペクター"></aside>
          </div>

          <footer class="yib-foot">
            <span><strong>ダブルクリック / F2</strong>: 編集 ｜ <strong>Tab</strong>: 子追加 ｜ <strong>Enter</strong>: 兄弟追加 ｜ <strong>Shift+ドラッグ</strong>: 子孫ごと移動</span>
            <span class="yib-mono" id="yib-count-lbl">0 ノード</span>
          </footer>
        </div>
      `;

      const appRoot = body.querySelector('.yib-app');
      const boardSel = body.querySelector('#yib-board-sel');
      const viewportEl = body.querySelector('#yib-viewport');
      const worldEl = body.querySelector('#yib-world');
      const svgEl = body.querySelector('#yib-svg');
      const nodesEl = body.querySelector('#yib-nodes');
      const sideEl = body.querySelector('#yib-side');
      const zoomLblEl = body.querySelector('#yib-z-lbl');
      const countLblEl = body.querySelector('#yib-count-lbl');

      const getBoard = () => state.boards.find((b) => b.id === state.activeBoardId) || state.boards[0];
      const getNode = (id) => getBoard().nodes.find((n) => n.id === id) || null;
      const getRoot = () => getBoard().nodes.find((n) => !n.parentId) || getBoard().nodes[0];
      const getChildren = (id) => getBoard().nodes.filter((n) => n.parentId === id);

      function findNodeEl(id) {
        const children = nodesEl.children;
        for (let i = 0; i < children.length; i++) {
          if (children[i].dataset.nodeId === id) return children[i];
        }
        return null;
      }

      function persist() {
        try {
          OS.storage?.set(STORAGE_KEY, state);
        } catch {
          // ignore storage errors
        }
      }

      function getDescendantIds(id) {
        const res = [];
        const visited = new Set([id]);
        const stack = [id];
        while (stack.length) {
          const cur = stack.pop();
          getChildren(cur).forEach((ch) => {
            if (visited.has(ch.id)) return;
            visited.add(ch.id);
            res.push(ch.id);
            stack.push(ch.id);
          });
        }
        return res;
      }

      function getHiddenNodeIds() {
        const hidden = new Set();
        getBoard().nodes.forEach((n) => {
          if (n.collapsed) {
            getDescendantIds(n.id).forEach((did) => hidden.add(did));
          }
        });
        return hidden;
      }

      function applyTransform() {
        worldEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
        zoomLblEl.textContent = `${Math.round(zoom * 100)}%`;
      }

      function zoomAroundCenter(delta) {
        const rect = viewportEl.getBoundingClientRect();
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const nextZoom = clampVal(zoom + delta, 0.5, 1.6);
        if (nextZoom === zoom) return;
        const ratio = nextZoom / zoom;
        panX = cx - (cx - panX) * ratio;
        panY = cy - (cy - panY) * ratio;
        zoom = nextZoom;
        applyTransform();
      }

      function fitToView() {
        if (isClosed) return;
        const rect = viewportEl.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 20) return;
        const hidden = getHiddenNodeIds();
        const visible = getBoard().nodes.filter((n) => !hidden.has(n.id));
        if (visible.length === 0) return;

        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        visible.forEach((n) => {
          minX = Math.min(minX, n.x - 100);
          maxX = Math.max(maxX, n.x + 100);
          minY = Math.min(minY, n.y - 40);
          maxY = Math.max(maxY, n.y + 40);
        });
        const bw = Math.max(260, maxX - minX);
        const bh = Math.max(200, maxY - minY);
        zoom = clampVal(Math.min((rect.width - 64) / bw, (rect.height - 64) / bh), 0.55, 1.15);
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        panX = rect.width / 2 - cx * zoom;
        panY = rect.height / 2 - cy * zoom;
        applyTransform();
      }

      // ===== 描画 =====
      function renderBoardSelect() {
        boardSel.innerHTML = state.boards
          .map((b) => `<option value="${esc(b.id)}"${b.id === state.activeBoardId ? ' selected' : ''}>${esc(b.title)}</option>`)
          .join('');
      }

      function renderEdges() {
        const board = getBoard();
        const hidden = getHiddenNodeIds();
        const paths = [];

        board.nodes.forEach((n) => {
          if (!n.parentId || hidden.has(n.id) || hidden.has(n.parentId)) return;
          const p = getNode(n.parentId);
          if (!p) return;

          const dx = n.x - p.x;
          const curve = dx * 0.5;
          const d = `M ${p.x} ${p.y} C ${p.x + curve} ${p.y}, ${n.x - curve} ${n.y}, ${n.x} ${n.y}`;
          const col = n.color || '#14b8a6';
          paths.push(
            `<path d="${d}" fill="none" stroke="${col}" stroke-width="${p.parentId ? 2.4 : 3.2}" stroke-opacity="0.78" stroke-linecap="round" />`
          );
        });
        svgEl.innerHTML = paths.join('');
      }

      function updateSelectionClasses() {
        const children = nodesEl.children;
        for (let i = 0; i < children.length; i++) {
          const el = children[i];
          el.classList.toggle('is-selected', el.dataset.nodeId === selectedId);
        }
      }

      function updateNodeVisualInPlace(node) {
        const el = findNodeEl(node.id);
        if (!el) return;
        const txtEl = el.querySelector('.yib-node-txt');
        if (txtEl) txtEl.textContent = node.text || '無題';

        const hasNote = Boolean(node.note);
        let dotEl = el.querySelector('.yib-node-note-dot');
        if (hasNote && !dotEl) {
          dotEl = document.createElement('span');
          dotEl.className = 'yib-node-note-dot';
          dotEl.title = 'メモあり';
          dotEl.textContent = '📝';
          const foldBtn = el.querySelector('.yib-fold-btn');
          if (foldBtn) el.insertBefore(dotEl, foldBtn);
          else el.appendChild(dotEl);
        } else if (!hasNote && dotEl) {
          dotEl.remove();
        }
      }

      function renderNodes() {
        const board = getBoard();
        const hidden = getHiddenNodeIds();
        if (!selectedId || !getNode(selectedId) || hidden.has(selectedId)) {
          selectedId = getRoot()?.id || null;
        }

        const visible = board.nodes.filter((n) => !hidden.has(n.id));
        countLblEl.textContent = `${board.nodes.length} ノード`;

        nodesEl.innerHTML = visible
          .map((n) => {
            const isRoot = !n.parentId;
            const isSel = n.id === selectedId;
            const isEdit = n.id === editingId;
            const kids = getChildren(n.id);
            const col = n.color || '#14b8a6';
            const fg = getContrastText(col);
            const cls = ['yib-node', isRoot ? 'is-root' : '', isSel ? 'is-selected' : ''].filter(Boolean).join(' ');

            return `
              <div class="${cls}" data-node-id="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;--node-col:${col};--node-fg:${fg}">
                ${n.icon && !isEdit ? `<span style="pointer-events:none">${esc(n.icon)}</span>` : ''}
                ${
                  isEdit
                    ? `<input type="text" class="yib-node-edit" id="yib-inline-inp" value="${esc(n.text)}" maxlength="80" aria-label="ノードテキスト編集" />`
                    : `<span class="yib-node-txt">${esc(n.text || '無題')}</span>`
                }
                ${n.note && !isEdit ? '<span class="yib-node-note-dot" title="メモあり">📝</span>' : ''}
                ${
                  kids.length > 0 && !isRoot
                    ? `<button type="button" class="yib-fold-btn" data-fold-id="${esc(n.id)}" title="${
                        n.collapsed ? '展開する' : '折りたたむ'
                      }" aria-label="${n.collapsed ? 'サブツリーを展開' : 'サブツリーを折りたたむ'}">${n.collapsed ? `+${getDescendantIds(n.id).length}` : '−'}</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('');

        renderEdges();

        if (editingId) {
          const inp = nodesEl.querySelector('#yib-inline-inp');
          if (inp) {
            inp.focus();
            inp.select();
          }
        }
      }

      function renderInspector() {
        const node = getNode(selectedId);
        const isRoot = node && !node.parentId;

        body.querySelector('#yib-add-sib').disabled = !node || isRoot;
        body.querySelector('#yib-del-node').disabled = !node || isRoot;
        body.querySelector('#yib-del-board').disabled = state.boards.length <= 1;

        if (!node) {
          sideEl.innerHTML = '<div style="color:var(--text-muted)">ノードを選択してください</div>';
          return;
        }

        const kidsCount = getChildren(node.id).length;

        sideEl.innerHTML = `
          <div>
            <div class="yib-sec-lbl">${isRoot ? '中心テーマ（ルート）' : '選択中のノード'}</div>
            <input type="text" class="yib-input" id="yib-insp-text" value="${esc(node.text)}" maxlength="80" aria-label="ノードテキスト" style="width:100%" />
          </div>

          <div>
            <div class="yib-sec-lbl">カラー</div>
            <div class="yib-swatches" role="radiogroup" aria-label="ノードカラー">
              ${NODE_COLORS.map(
                (c, idx) =>
                  `<button type="button" class="yib-swatch${node.color === c ? ' is-active' : ''}" data-set-col="${c}" style="background:${c}" role="radio" aria-checked="${node.color === c ? 'true' : 'false'}" aria-label="色 ${idx + 1}"></button>`
              ).join('')}
            </div>
          </div>

          <div>
            <div class="yib-sec-lbl">アイコン</div>
            <div class="yib-icon-grid" role="radiogroup" aria-label="ノードアイコン">
              ${NODE_ICONS.map(
                (ic) =>
                  `<button type="button" class="yib-icon-btn${(node.icon || '') === ic ? ' is-active' : ''}" data-set-icon="${esc(
                    ic
                  )}" role="radio" aria-checked="${(node.icon || '') === ic ? 'true' : 'false'}" aria-label="${ic ? `アイコン ${esc(ic)}` : 'アイコンなし'}">${ic || '無'}</button>`
              ).join('')}
            </div>
          </div>

          <div style="flex:1;display:flex;flex-direction:column">
            <div class="yib-sec-lbl">詳細メモ</div>
            <textarea class="yib-textarea" id="yib-insp-note" rows="5" placeholder="補足アイデアやリンクなどをメモ..." aria-label="詳細メモ" style="width:100%;flex:1;min-height:80px;resize:vertical">${esc(
              node.note || ''
            )}</textarea>
          </div>

          <div style="font-size:10.5px;color:var(--text-muted);display:flex;justify-content:space-between">
            <span>子ノード: ${kidsCount}件</span>
            <span class="yib-mono">(${Math.round(node.x)}, ${Math.round(node.y)})</span>
          </div>
        `;
      }

      function renderAll() {
        renderBoardSelect();
        renderNodes();
        renderInspector();
      }

      // ===== ノード操作 =====
      function commitInlineEdit(save = true, restoreFocus = false, nextTarget = null) {
        if (!editingId || isCommitting) return;
        isCommitting = true;
        try {
          const inp = nodesEl.querySelector('#yib-inline-inp');
          const node = getNode(editingId);
          if (save && node && inp) {
            const v = inp.value.trim().slice(0, 80);
            if (v) node.text = v;
            persist();
          }
          editingId = null;
          renderNodes();

          const focusMovedToSide = nextTarget && sideEl.contains(nextTarget);
          if (focusMovedToSide) {
            const inspText = sideEl.querySelector('#yib-insp-text');
            if (inspText && node) inspText.value = node.text;
          } else {
            renderInspector();
          }
          if (restoreFocus && !isClosed) {
            appRoot.focus({ preventScroll: true });
          }
        } finally {
          isCommitting = false;
        }
      }

      function addChildNode(parentId) {
        if (editingId) commitInlineEdit(true, false);
        const parent = getNode(parentId || selectedId || getRoot()?.id);
        if (!parent) return;
        if (parent.collapsed) parent.collapsed = false;

        const siblings = getChildren(parent.id);
        const root = getRoot();
        let dir = 1;
        if (!parent.parentId) {
          const rightCnt = siblings.filter((s) => s.x >= parent.x).length;
          const leftCnt = siblings.length - rightCnt;
          dir = rightCnt <= leftCnt ? 1 : -1;
        } else {
          dir = root && parent.x < root.x ? -1 : 1;
        }

        const sameSide = siblings.filter((s) => (dir > 0 ? s.x >= parent.x : s.x < parent.x));
        const offsetY = sameSide.length === 0 ? 0 : Math.ceil(sameSide.length / 2) * 74 * (sameSide.length % 2 === 1 ? -1 : 1);
        const color = !parent.parentId
          ? NODE_COLORS[(siblings.length + 1) % NODE_COLORS.length]
          : parent.color || '#14b8a6';

        const node = {
          id: makeId('n'),
          parentId: parent.id,
          text: '新しいアイデア',
          x: Math.round(parent.x + dir * 205),
          y: Math.round(parent.y + offsetY),
          color,
          icon: '',
          note: '',
          collapsed: false,
        };
        getBoard().nodes.push(node);
        selectedId = node.id;
        editingId = node.id;
        persist();
        renderNodes();
        renderInspector();
      }

      function addSiblingNode() {
        if (editingId) commitInlineEdit(true, false);
        const cur = getNode(selectedId);
        if (!cur || !cur.parentId) return;
        addChildNode(cur.parentId);
      }

      function deleteSelectedNode() {
        if (editingId) commitInlineEdit(false, false);
        const cur = getNode(selectedId);
        if (!cur || !cur.parentId) return;
        const removeIds = new Set([cur.id, ...getDescendantIds(cur.id)]);
        const parentId = cur.parentId;
        const board = getBoard();
        board.nodes = board.nodes.filter((n) => !removeIds.has(n.id));
        selectedId = parentId;
        editingId = null;
        persist();
        renderNodes();
        renderInspector();
      }

      // ===== 自動レイアウト =====
      function layoutTree(direction = 'right') {
        if (editingId) commitInlineEdit(true, false);
        const root = getRoot();
        if (!root) return;
        const hidden = getHiddenNodeIds();
        const STEP_X = 215;
        const STEP_Y = 74;

        const leafSeen = new Set();
        const leafMemo = new Map();
        const measureLeaves = (id) => {
          if (leafMemo.has(id)) return leafMemo.get(id);
          if (leafSeen.has(id)) return 1;
          leafSeen.add(id);
          const kids = getChildren(id).filter((k) => !hidden.has(k.id));
          const val = kids.length === 0 ? 1 : kids.reduce((acc, k) => acc + measureLeaves(k.id), 0);
          leafMemo.set(id, val);
          return val;
        };

        const placeSeen = new Set();
        const placeSubtree = (id, x, topY, dir) => {
          if (placeSeen.has(id)) return;
          placeSeen.add(id);
          const node = getNode(id);
          if (!node) return;
          const kids = getChildren(id).filter((k) => !hidden.has(k.id));
          const totalLeaves = measureLeaves(id);
          const centerY = topY + ((totalLeaves - 1) * STEP_Y) / 2;
          node.x = Math.round(x);
          node.y = Math.round(centerY);

          let curY = topY;
          kids.forEach((k) => {
            const subLeaves = measureLeaves(k.id);
            placeSubtree(k.id, x + dir * STEP_X, curY, dir);
            curY += subLeaves * STEP_Y;
          });
        };

        if (direction === 'right') {
          root.x = 0;
          root.y = 0;
          const total = measureLeaves(root.id);
          placeSubtree(root.id, 0, -((total - 1) * STEP_Y) / 2, 1);
        } else {
          root.x = 0;
          root.y = 0;
          placeSeen.add(root.id);
          const topKids = getChildren(root.id).filter((k) => !hidden.has(k.id));
          const rightKids = [];
          const leftKids = [];
          topKids.forEach((k, idx) => {
            if (idx % 2 === 0) rightKids.push(k);
            else leftKids.push(k);
          });

          const placeSide = (list, dir) => {
            const total = list.reduce((acc, k) => acc + measureLeaves(k.id), 0);
            let curY = -((total - 1) * STEP_Y) / 2;
            list.forEach((k) => {
              const lvs = measureLeaves(k.id);
              placeSubtree(k.id, dir * STEP_X, curY, dir);
              curY += lvs * STEP_Y;
            });
          };
          placeSide(rightKids, 1);
          placeSide(leftKids, -1);
        }

        persist();
        renderNodes();
        renderInspector();
        fitToView();
      }

      // ===== 書き出し機能 =====
      function buildMarkdown() {
        const root = getRoot();
        if (!root) return '';
        const lines = [];
        const visited = new Set();
        const walk = (node, depth) => {
          if (!node || visited.has(node.id)) return;
          visited.add(node.id);
          const prefix = depth === 0 ? '# ' : `${'  '.repeat(depth - 1)}- `;
          const ic = node.icon ? `${node.icon} ` : '';
          lines.push(`${prefix}${ic}${node.text}`);
          if (node.note?.trim()) {
            const noteIndent = depth === 0 ? '> ' : `${'  '.repeat(depth)}  > `;
            lines.push(`${noteIndent}${node.note.trim().replace(/\n+/g, ' ')}`);
          }
          getChildren(node.id).forEach((ch) => walk(ch, depth + 1));
        };
        walk(root, 0);
        return lines.join('\n');
      }

      function exportPng() {
        if (editingId) commitInlineEdit(true, false);
        const board = getBoard();
        const hidden = getHiddenNodeIds();
        const visible = board.nodes.filter((n) => !hidden.has(n.id));
        if (visible.length === 0) return;

        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        visible.forEach((n) => {
          minX = Math.min(minX, n.x - 130);
          maxX = Math.max(maxX, n.x + 130);
          minY = Math.min(minY, n.y - 55);
          maxY = Math.max(maxY, n.y + 55);
        });

        const pad = 44;
        const w = Math.max(480, Math.round(maxX - minX + pad * 2));
        const h = Math.max(320, Math.round(maxY - minY + pad * 2));
        const scale = Math.min(2, 8192 / Math.max(w, h, 1));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * scale));
        cv.height = Math.max(1, Math.round(h * scale));
        const c = cv.getContext('2d');
        if (!c) {
          notifySafe('PNG画像の生成に失敗しました');
          return;
        }
        c.scale(scale, scale);

        const isLight =
          document.documentElement.dataset.theme === 'light' ||
          document.body?.dataset?.theme === 'light';
        c.fillStyle = isLight ? '#f8fafc' : '#0f172a';
        c.fillRect(0, 0, w, h);

        const ox = -minX + pad;
        const oy = -minY + pad;

        visible.forEach((n) => {
          if (!n.parentId || hidden.has(n.parentId)) return;
          const p = getNode(n.parentId);
          if (!p) return;
          const x1 = p.x + ox, y1 = p.y + oy;
          const x2 = n.x + ox, y2 = n.y + oy;
          const curve = (x2 - x1) * 0.5;
          c.strokeStyle = n.color || '#14b8a6';
          c.lineWidth = p.parentId ? 2.4 : 3.2;
          c.beginPath();
          c.moveTo(x1, y1);
          c.bezierCurveTo(x1 + curve, y1, x2 - curve, y2, x2, y2);
          c.stroke();
        });

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        visible.forEach((n) => {
          const isRoot = !n.parentId;
          const col = n.color || '#14b8a6';
          const label = `${n.icon ? `${n.icon} ` : ''}${n.text}`;
          c.font = isRoot ? '700 15px sans-serif' : '700 12.5px sans-serif';
          const tw = Math.min(200, Math.max(78, c.measureText(label).width));
          const bw = tw + (isRoot ? 34 : 24);
          const bh = isRoot ? 44 : 34;
          const x = n.x + ox - bw / 2;
          const y = n.y + oy - bh / 2;

          c.fillStyle = isRoot ? col : isLight ? '#ffffff' : '#1e293b';
          c.strokeStyle = col;
          c.lineWidth = 2.2;
          drawRoundRect(c, x, y, bw, bh, isRoot ? 14 : 10);
          c.fill();
          c.stroke();

          c.fillStyle = isRoot ? getContrastText(col) : isLight ? '#0f172a' : '#f1f5f9';
          c.fillText(label, n.x + ox, n.y + oy, bw - 14);
        });

        try {
          const a = document.createElement('a');
          a.href = cv.toDataURL('image/png');
          a.download = `${(board.title || 'ideaboard').replace(/[\\/:*?"<>|]/g, '_')}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          notifySafe('PNG画像を保存しました', a.download);
        } catch {
          notifySafe('PNG画像の保存に失敗しました');
        }
      }

      // ===== ボード切替・管理イベント =====
      boardSel.addEventListener('change', () => {
        if (editingId) commitInlineEdit(true, false);
        state.activeBoardId = boardSel.value;
        selectedId = getRoot()?.id || null;
        editingId = null;
        persist();
        renderAll();
        fitToView();
      });

      body.querySelector('#yib-new-board').addEventListener('click', () => {
        const title = window.prompt('新しいアイデアボードのタイトル', '新しいアイデア');
        if (!title || !title.trim()) return;
        const clean = title.trim().slice(0, 40);
        const nb = {
          id: makeId('board'),
          title: clean,
          nodes: [
            { id: makeId('r'), parentId: null, text: clean, x: 0, y: 0, color: '#14b8a6', icon: '💡', note: '', collapsed: false },
          ],
        };
        state.boards.push(nb);
        state.activeBoardId = nb.id;
        selectedId = nb.nodes[0].id;
        editingId = null;
        persist();
        renderAll();
        fitToView();
      });

      body.querySelector('#yib-ren-board').addEventListener('click', () => {
        const board = getBoard();
        const next = window.prompt('ボード名を変更', board.title);
        if (!next || !next.trim()) return;
        board.title = next.trim().slice(0, 40);
        persist();
        renderBoardSelect();
      });

      body.querySelector('#yib-del-board').addEventListener('click', () => {
        if (state.boards.length <= 1) {
          notifySafe('最後のボードは削除できません');
          return;
        }
        const board = getBoard();
        if (!window.confirm(`ボード「${board.title}」を削除しますか？`)) return;
        state.boards = state.boards.filter((b) => b.id !== board.id);
        state.activeBoardId = state.boards[0].id;
        selectedId = getRoot()?.id || null;
        editingId = null;
        persist();
        renderAll();
        fitToView();
      });

      // ツールバー操作
      body.querySelector('#yib-add-child').addEventListener('click', () => addChildNode());
      body.querySelector('#yib-add-sib').addEventListener('click', () => addSiblingNode());
      body.querySelector('#yib-del-node').addEventListener('click', () => deleteSelectedNode());
      body.querySelector('#yib-lay-radial').addEventListener('click', () => layoutTree('radial'));
      body.querySelector('#yib-lay-tree').addEventListener('click', () => layoutTree('right'));

      body.querySelector('#yib-exp-md').addEventListener('click', async () => {
        if (editingId) commitInlineEdit(true, false);
        const md = buildMarkdown();
        const ok = await copyToClipboard(md);
        if (ok) notifySafe('Markdownアウトラインをコピーしました', getBoard().title);
        else notifySafe('クリップボードへのコピーに失敗しました');
      });

      body.querySelector('#yib-exp-png').addEventListener('click', exportPng);

      body.querySelector('#yib-exp-json').addEventListener('click', () => {
        if (editingId) commitInlineEdit(true, false);
        const board = getBoard();
        const blob = new Blob([JSON.stringify(board, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(board.title || 'ideaboard').replace(/[\\/:*?"<>|]/g, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        notifySafe('JSONを保存しました', a.download);
      });

      // ズームHUD（ビューポート中央基準）
      body.querySelector('#yib-z-in').addEventListener('click', () => zoomAroundCenter(0.15));
      body.querySelector('#yib-z-out').addEventListener('click', () => zoomAroundCenter(-0.15));
      body.querySelector('#yib-z-fit').addEventListener('click', fitToView);

      // ===== キャンバス ポインター＆ホイール =====
      viewportEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        if (e.target.closest('.yib-zoom-hud') || e.target.closest('#yib-inline-inp')) return;

        const foldBtn = e.target.closest('[data-fold-id]');
        if (foldBtn) {
          e.stopPropagation();
          if (editingId) commitInlineEdit(true, false);
          const n = getNode(foldBtn.dataset.foldId);
          if (n) {
            n.collapsed = !n.collapsed;
            persist();
            renderNodes();
            renderInspector();
          }
          return;
        }

        if (editingId) commitInlineEdit(true, false);

        const nodeEl = e.target.closest('[data-node-id]');
        if (nodeEl) {
          e.preventDefault();
          const nid = nodeEl.dataset.nodeId;
          if (selectedId !== nid) {
            selectedId = nid;
            updateSelectionClasses();
            renderInspector();
          }

          const moveIds = e.shiftKey ? [nid, ...getDescendantIds(nid)] : [nid];
          const origPos = new Map();
          moveIds.forEach((id) => {
            const nd = getNode(id);
            if (nd) origPos.set(id, { x: nd.x, y: nd.y });
          });

          dragState = {
            type: 'node',
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            moveIds,
            origPos,
            moved: false,
          };
          appRoot.focus({ preventScroll: true });
          return;
        }

        dragState = {
          type: 'pan',
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origPanX: panX,
          origPanY: panY,
        };
        viewportEl.classList.add('is-panning');
        appRoot.focus({ preventScroll: true });
      });

      const onPointerMove = (e) => {
        if (isClosed || !dragState || e.pointerId !== dragState.pointerId) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;

        if (dragState.type === 'pan') {
          panX = dragState.origPanX + dx;
          panY = dragState.origPanY + dy;
          applyTransform();
          return;
        }

        if (Math.hypot(dx, dy) > 3) dragState.moved = true;
        if (!dragState.moved) return;

        const wdx = dx / zoom;
        const wdy = dy / zoom;
        dragState.moveIds.forEach((id) => {
          const nd = getNode(id);
          const orig = dragState.origPos.get(id);
          if (!nd || !orig) return;
          nd.x = Math.round(orig.x + wdx);
          nd.y = Math.round(orig.y + wdy);
          const dom = findNodeEl(id);
          if (dom) {
            dom.style.left = `${nd.x}px`;
            dom.style.top = `${nd.y}px`;
          }
        });
        renderEdges();
      };

      const endDrag = (e) => {
        if (!dragState) return;
        if (e && typeof e.pointerId === 'number' && e.pointerId !== dragState.pointerId) return;
        if (dragState.type === 'node' && dragState.moved && !isClosed) {
          persist();
          renderInspector();
        }
        dragState = null;
        viewportEl.classList.remove('is-panning');
      };

      const onWindowBlur = () => endDrag(null);

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
      window.addEventListener('blur', onWindowBlur);

      viewportEl.addEventListener('dblclick', (e) => {
        if (e.target.closest('#yib-inline-inp') || e.target.closest('[data-fold-id]') || e.target.closest('.yib-zoom-hud')) return;
        const nodeEl = e.target.closest('[data-node-id]');
        if (!nodeEl) return;
        selectedId = nodeEl.dataset.nodeId;
        editingId = selectedId;
        renderNodes();
      });

      viewportEl.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const rect = viewportEl.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const factor = e.deltaY < 0 ? 1.1 : 0.91;
          const nextZoom = clampVal(zoom * factor, 0.5, 1.6);
          const ratio = nextZoom / zoom;
          panX = mx - (mx - panX) * ratio;
          panY = my - (my - panY) * ratio;
          zoom = nextZoom;
          applyTransform();
        },
        { passive: false }
      );

      nodesEl.addEventListener('keydown', (e) => {
        if (e.target.id !== 'yib-inline-inp') return;
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          commitInlineEdit(true, true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          commitInlineEdit(false, true);
        }
      });

      nodesEl.addEventListener('focusout', (e) => {
        if (isClosed || e.target.id !== 'yib-inline-inp') return;
        commitInlineEdit(true, false, e.relatedTarget || null);
      });

      // ===== 右インスペクター編集 =====
      sideEl.addEventListener('input', (e) => {
        const node = getNode(selectedId);
        if (!node) return;
        if (e.target.id === 'yib-insp-text') {
          node.text = e.target.value;
          persist();
          updateNodeVisualInPlace(node);
        } else if (e.target.id === 'yib-insp-note') {
          node.note = e.target.value;
          persist();
          updateNodeVisualInPlace(node);
        }
      });

      sideEl.addEventListener('focusout', (e) => {
        if (e.target.id !== 'yib-insp-text') return;
        const node = getNode(selectedId);
        if (!node) return;
        const trimmed = e.target.value.trim().slice(0, 80);
        node.text = trimmed || '無題';
        e.target.value = node.text;
        persist();
        updateNodeVisualInPlace(node);
      });

      sideEl.addEventListener('click', (e) => {
        const node = getNode(selectedId);
        if (!node) return;
        const colBtn = e.target.closest('[data-set-col]');
        if (colBtn) {
          node.color = colBtn.dataset.setCol;
          persist();
          renderNodes();
          renderInspector();
          return;
        }
        const icBtn = e.target.closest('[data-set-icon]');
        if (icBtn) {
          node.icon = icBtn.dataset.setIcon;
          persist();
          renderNodes();
          renderInspector();
        }
      });

      appRoot.addEventListener('keydown', (e) => {
        if (isClosed || e.isComposing || e.keyCode === 229) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target?.closest?.('input, textarea, select, [contenteditable]')) return;

        const onInteractive = Boolean(e.target?.closest?.('button, a, [role="button"]'));
        if (e.key === 'Tab' && !onInteractive) {
          e.preventDefault();
          addChildNode();
        } else if (e.key === 'Enter' && !onInteractive) {
          e.preventDefault();
          addSiblingNode();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          deleteSelectedNode();
        } else if (e.key === 'F2' && selectedId) {
          e.preventDefault();
          editingId = selectedId;
          renderNodes();
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          dragState = null;
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', endDrag);
          window.removeEventListener('pointercancel', endDrag);
          window.removeEventListener('blur', onWindowBlur);
        });
      }

      selectedId = getRoot()?.id || null;
      renderAll();
      requestAnimationFrame(() => {
        fitToView();
        if (!isClosed) appRoot.focus({ preventScroll: true });
      });
    },
  });
})();