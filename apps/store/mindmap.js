/* ===== YuitoOS Store App: Mind Map ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'mindmap';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'mindmap_data';
  const MAX_HISTORY = 30;

  const NODE_COLORS = [
    '#6366f1',
    '#0ea5e9',
    '#10b981',
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#ef4444',
    '#64748b',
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

  function sanitizeColor(color, fallback = '#6366f1') {
    const s = String(color || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
  }

  function sanitizeFilename(name) {
    const cleaned = String(name || '')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '_')
      .replace(/\.+$/, '');
    return cleaned || 'mindmap';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ymm-app, .ymm-app * {
        box-sizing: border-box;
      }
      .ymm-app {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
      }
      .ymm-btn,
      .ymm-select,
      .ymm-collapse-btn,
      .ymm-swatch,
      .ymm-modal-input {
        font-family: inherit;
      }
      .ymm-btn:focus-visible,
      .ymm-select:focus-visible,
      .ymm-collapse-btn:focus-visible,
      .ymm-swatch:focus-visible,
      .ymm-modal-input:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      /* ツールバー */
      .ymm-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ymm-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 7px;
        border-right: 1px solid var(--border);
      }
      .ymm-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .ymm-select {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 8px;
        font-size: 11.5px;
        font-weight: 700;
        outline: none;
        max-width: 170px;
        cursor: pointer;
      }
      .ymm-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ymm-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ymm-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 9px;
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
      .ymm-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymm-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ymm-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #6366f1, #0ea5e9);
        color: #fff;
      }
      .ymm-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ymm-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .ymm-btn.is-danger {
        color: #dc2626;
      }
      .ymm-btn.is-confirm {
        border-color: rgba(239, 68, 68, 0.85);
        background: rgba(239, 68, 68, 0.88);
        color: #fff;
      }
      [data-theme="light"] .ymm-btn.is-confirm {
        color: #fff;
      }
      .ymm-swatches {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .ymm-swatch {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
      }
      .ymm-swatch.is-sel {
        border-color: var(--tile-bg);
        box-shadow: 0 0 0 2px #0ea5e9;
      }
      /* ステージ */
      .ymm-stage {
        position: relative;
        flex: 1;
        min-height: 0;
        overflow: hidden;
        cursor: grab;
        touch-action: none;
        background-color: var(--bg, #0f172a);
        background-image: radial-gradient(rgba(148, 163, 184, 0.24) 1px, transparent 1px);
        background-size: 22px 22px;
      }
      [data-theme="light"] .ymm-stage {
        background-color: #f8fafc;
        background-image: radial-gradient(rgba(100, 116, 139, 0.28) 1px, transparent 1px);
      }
      .ymm-stage.is-panning {
        cursor: grabbing;
      }
      .ymm-world {
        position: absolute;
        left: 0;
        top: 0;
        transform-origin: 0 0;
      }
      .ymm-edges {
        position: absolute;
        left: 0;
        top: 0;
        width: 1px;
        height: 1px;
        overflow: visible;
        pointer-events: none;
      }
      .ymm-nodes {
        position: absolute;
        left: 0;
        top: 0;
      }
      /* ノード */
      .ymm-node {
        position: absolute;
        transform: translate(-50%, -50%);
        min-width: 88px;
        max-width: 220px;
        padding: 8px 14px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 2px solid var(--node-color, #6366f1);
        color: var(--text);
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.35;
        text-align: center;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
        transition: box-shadow 0.12s ease, border-color 0.12s ease;
        word-break: break-word;
      }
      [data-theme="light"] .ymm-node:not(.is-root) {
        background: #ffffff;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.1);
      }
      .ymm-node:hover {
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
      }
      .ymm-node.is-root {
        padding: 11px 18px;
        border-radius: 16px;
        background: var(--node-color, #6366f1);
        border-color: rgba(255, 255, 255, 0.35);
        color: #fff;
        font-size: 14px;
        font-weight: 900;
        box-shadow: 0 10px 28px rgba(99, 102, 241, 0.38);
      }
      .ymm-node.is-selected {
        box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.72), 0 10px 26px rgba(0, 0, 0, 0.32);
      }
      .ymm-node-input {
        width: 152px;
        max-width: 100%;
        border: none;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.9);
        color: #fff;
        padding: 3px 6px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        text-align: center;
        outline: 2px solid #38bdf8;
        user-select: text;
      }
      [data-theme="light"] .ymm-node-input {
        background: #ffffff;
        color: #0f172a;
      }
      .ymm-collapse-btn {
        position: absolute;
        right: -10px;
        bottom: -10px;
        min-width: 20px;
        height: 20px;
        padding: 0 5px;
        border: 1px solid var(--border-strong);
        border-radius: 999px;
        background: var(--tile-bg);
        color: var(--text);
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
      }
      .ymm-collapse-btn:hover {
        background: var(--hover);
      }
      /* 浮動ズームコントロール */
      .ymm-float {
        position: absolute;
        right: 12px;
        bottom: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px;
        border-radius: 11px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
        z-index: 5;
      }
      .ymm-zoom-lbl {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 10.5px;
        font-weight: 700;
        min-width: 40px;
        text-align: center;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      /* ステータスバー */
      .ymm-status {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 4px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      /* アプリ内モーダル */
      .ymm-modal-bg {
        position: absolute;
        inset: 0;
        z-index: 25;
        background: rgba(9, 13, 22, 0.58);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .ymm-modal-bg[hidden] {
        display: none;
      }
      .ymm-modal {
        width: 100%;
        max-width: 340px;
        padding: 14px 16px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.97);
        border: 1px solid var(--border-strong);
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      [data-theme="light"] .ymm-modal {
        background: #ffffff;
      }
      .ymm-modal h3 {
        margin: 0;
        font-size: 13.5px;
        font-weight: 800;
      }
      .ymm-modal-input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12.5px;
        outline: none;
        user-select: text;
      }
      .ymm-modal-input:focus {
        border-color: #0ea5e9;
      }
      .ymm-modal-acts {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId(prefix = 'n') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function createSeedMap() {
    const nodes = {
      n_root: { id: 'n_root', parentId: null, text: 'YuitoOS プロジェクト', x: 0, y: 0, color: '#6366f1', collapsed: false },
      n_ui: { id: 'n_ui', parentId: 'n_root', text: 'UI・デザイン', x: 230, y: -110, color: '#ec4899', collapsed: false },
      n_ui1: { id: 'n_ui1', parentId: 'n_ui', text: 'ダーク / ライト切替', x: 440, y: -150, color: '#ec4899', collapsed: false },
      n_ui2: { id: 'n_ui2', parentId: 'n_ui', text: '壁紙カスタマイズ', x: 440, y: -70, color: '#ec4899', collapsed: false },
      n_apps: { id: 'n_apps', parentId: 'n_root', text: 'ストアアプリ拡充', x: 230, y: 95, color: '#10b981', collapsed: false },
      n_apps1: { id: 'n_apps1', parentId: 'n_apps', text: '生産性ツール', x: 440, y: 55, color: '#10b981', collapsed: false },
      n_apps2: { id: 'n_apps2', parentId: 'n_apps', text: 'クリエイティブ系', x: 440, y: 135, color: '#10b981', collapsed: false },
      n_idea: { id: 'n_idea', parentId: 'n_root', text: '次に作りたい機能', x: -230, y: -60, color: '#0ea5e9', collapsed: false },
      n_idea1: { id: 'n_idea1', parentId: 'n_idea', text: 'ショートカット検索', x: -440, y: -95, color: '#0ea5e9', collapsed: false },
      n_idea2: { id: 'n_idea2', parentId: 'n_idea', text: 'データ自動バックアップ', x: -440, y: -20, color: '#0ea5e9', collapsed: false },
      n_note: { id: 'n_note', parentId: 'n_root', text: '操作ヒント', x: -230, y: 90, color: '#f59e0b', collapsed: false },
      n_note1: { id: 'n_note1', parentId: 'n_note', text: 'Tab: 子追加 / Enter: 兄弟', x: -450, y: 90, color: '#f59e0b', collapsed: false },
    };
    return {
      id: 'map_seed',
      title: 'YuitoOS 拡張アイデア',
      updatedAt: Date.now(),
      rootId: 'n_root',
      nodes,
    };
  }

  function sanitizeMap(rawMap, seenMapIds) {
    if (!rawMap || typeof rawMap !== 'object' || !rawMap.nodes || typeof rawMap.nodes !== 'object') {
      return null;
    }
    const rawRootId = typeof rawMap.rootId === 'string' ? rawMap.rootId.trim() : '';
    const rawRoot = rawRootId ? rawMap.nodes[rawRootId] : null;
    if (!rawRoot || typeof rawRoot !== 'object') return null;

    let mapId = typeof rawMap.id === 'string' && rawMap.id.trim() ? rawMap.id.trim() : makeId('map');
    if (seenMapIds.has(mapId)) mapId = makeId('map');
    seenMapIds.add(mapId);

    const rawEntries = Object.entries(rawMap.nodes);
    const childBuckets = new Map();
    rawEntries.forEach(([key, node]) => {
      if (!node || typeof node !== 'object') return;
      const nid = typeof node.id === 'string' && node.id.trim() ? node.id.trim() : key;
      if (!nid || nid === rawRootId) return;
      const pid = typeof node.parentId === 'string' ? node.parentId.trim() : '';
      if (!pid || pid === nid) return;
      if (!childBuckets.has(pid)) childBuckets.set(pid, []);
      childBuckets.get(pid).push({ id: nid, raw: node });
    });

    // ルートから到達可能なサイクル無しノードのみ復元
    const cleanNodes = {};
    const visited = new Set();
    const queue = [{ id: rawRootId, parentId: null, raw: rawRoot }];

    while (queue.length > 0) {
      const { id, parentId, raw } = queue.shift();
      if (visited.has(id)) continue;
      visited.add(id);

      const x = Number.isFinite(Number(raw.x)) ? Math.round(Number(raw.x)) : 0;
      const y = Number.isFinite(Number(raw.y)) ? Math.round(Number(raw.y)) : 0;
      cleanNodes[id] = {
        id,
        parentId,
        text: typeof raw.text === 'string' && raw.text.trim() ? raw.text.trim().slice(0, 60) : '無題',
        x,
        y,
        color: sanitizeColor(raw.color, '#6366f1'),
        collapsed: Boolean(raw.collapsed) && id !== rawRootId,
      };

      const children = childBuckets.get(id) || [];
      children.forEach((ch) => {
        if (!visited.has(ch.id)) {
          queue.push({ id: ch.id, parentId: id, raw: ch.raw });
        }
      });
    }

    return {
      id: mapId,
      title: typeof rawMap.title === 'string' && rawMap.title.trim() ? rawMap.title.trim().slice(0, 32) : '無題マップ',
      updatedAt: Number.isFinite(Number(rawMap.updatedAt)) ? Number(rawMap.updatedAt) : Date.now(),
      rootId: rawRootId,
      nodes: cleanNodes,
    };
  }

  function loadData() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.maps) || raw.maps.length === 0) {
      const seed = createSeedMap();
      return { activeMapId: seed.id, maps: [seed] };
    }
    const seenMapIds = new Set();
    const maps = raw.maps.map((m) => sanitizeMap(m, seenMapIds)).filter(Boolean);
    if (maps.length === 0) {
      const seed = createSeedMap();
      return { activeMapId: seed.id, maps: [seed] };
    }
    const activeMapId = maps.some((m) => m.id === raw.activeMapId) ? raw.activeMapId : maps[0].id;
    return { activeMapId, maps };
  }

  function getChildren(map, parentId) {
    return Object.values(map.nodes).filter((n) => n && n.parentId === parentId);
  }

  function getSubtreeIds(map, rootId) {
    const out = [];
    const visited = new Set();
    const stack = [rootId];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!cur || visited.has(cur) || !map.nodes[cur]) continue;
      visited.add(cur);
      out.push(cur);
      getChildren(map, cur).forEach((ch) => {
        if (!visited.has(ch.id)) stack.push(ch.id);
      });
    }
    return out;
  }

  function getVisibleNodeSet(map) {
    const visible = new Set();
    const walk = (id) => {
      if (!id || visible.has(id)) return;
      const n = map.nodes[id];
      if (!n) return;
      visible.add(id);
      if (n.collapsed && id !== map.rootId) return;
      getChildren(map, id).forEach((ch) => walk(ch.id));
    };
    walk(map.rootId);
    return visible;
  }

  // 左右バランスの良いマインドマップ自動整列
  function applyAutoLayout(map) {
    const root = map.nodes[map.rootId];
    if (!root) return;
    root.x = 0;
    root.y = 0;
    root.collapsed = false;

    const gapX = 215;
    const gapY = 66;
    const weights = new Map();

    const measure = (id, seen = new Set()) => {
      if (weights.has(id)) return weights.get(id);
      if (seen.has(id)) return 1;
      seen.add(id);
      const n = map.nodes[id];
      if (!n || (n.collapsed && id !== map.rootId)) {
        weights.set(id, 1);
        return 1;
      }
      const ch = getChildren(map, id);
      if (ch.length === 0) {
        weights.set(id, 1);
        return 1;
      }
      const sum = ch.reduce((s, c) => s + measure(c.id, seen), 0);
      weights.set(id, sum);
      return sum;
    };

    const placed = new Set([map.rootId]);
    const place = (id, dir, depth, topY) => {
      if (placed.has(id)) return;
      placed.add(id);
      const n = map.nodes[id];
      if (!n) return;
      const weight = measure(id);
      const centerY = topY + (weight * gapY) / 2;
      n.x = dir * depth * gapX;
      n.y = Math.round(centerY);
      if (n.collapsed) return;
      let cursor = topY;
      getChildren(map, id).forEach((ch) => {
        const w = measure(ch.id);
        place(ch.id, dir, depth + 1, cursor);
        cursor += w * gapY;
      });
    };

    const topBranches = getChildren(map, map.rootId);
    const right = [];
    const left = [];
    topBranches.forEach((b, idx) => {
      if (idx % 2 === 0) right.push(b);
      else left.push(b);
    });

    const layoutSide = (list, dir) => {
      const totalW = list.reduce((s, b) => s + measure(b.id), 0);
      let cursor = -(totalW * gapY) / 2;
      list.forEach((b) => {
        const w = measure(b.id);
        place(b.id, dir, 1, cursor);
        cursor += w * gapY;
      });
    };

    layoutSide(right, 1);
    layoutSide(left, -1);
  }

  function buildMarkdown(map) {
    const lines = [];
    const visited = new Set();
    const walk = (id, depth) => {
      if (!id || visited.has(id)) return;
      const n = map.nodes[id];
      if (!n) return;
      visited.add(id);
      if (depth === 0) lines.push(`# ${n.text}`);
      else lines.push(`${'  '.repeat(depth - 1)}- ${n.text}`);
      getChildren(map, id).forEach((ch) => walk(ch.id, depth + 1));
    };
    walk(map.rootId, 0);
    return lines.join('\n') + '\n';
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportMapPng(map) {
    const vis = getVisibleNodeSet(map);
    const nodes = Array.from(vis).map((id) => map.nodes[id]).filter(Boolean);
    if (nodes.length === 0) return false;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    nodes.forEach((n) => {
      minX = Math.min(minX, n.x - 130);
      maxX = Math.max(maxX, n.x + 130);
      minY = Math.min(minY, n.y - 46);
      maxY = Math.max(maxY, n.y + 46);
    });

    const pad = 60;
    const w = Math.max(400, Math.round(maxX - minX + pad * 2));
    const h = Math.max(300, Math.round(maxY - minY + pad * 2));
    const offX = -minX + pad;
    const offY = -minY + pad;

    const maxCanvasSide = 4096;
    const scale = Math.min(2, maxCanvasSide / w, maxCanvasSide / h);

    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * scale));
    cv.height = Math.max(1, Math.round(h * scale));
    const c = cv.getContext('2d');
    if (!c) return false;
    c.scale(scale, scale);

    const light = document.documentElement.getAttribute('data-theme') === 'light';
    c.fillStyle = light ? '#f8fafc' : '#0f172a';
    c.fillRect(0, 0, w, h);

    // エッジ描画
    nodes.forEach((n) => {
      if (!n.parentId || !vis.has(n.parentId)) return;
      const p = map.nodes[n.parentId];
      const x1 = p.x + offX;
      const y1 = p.y + offY;
      const x2 = n.x + offX;
      const y2 = n.y + offY;
      const dx = (x2 - x1) * 0.5;
      c.strokeStyle = sanitizeColor(n.color, '#6366f1');
      c.lineWidth = 2.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x1, y1);
      c.bezierCurveTo(x1 + dx, y1, x2 - dx, y2, x2, y2);
      c.stroke();
    });

    // ノード描画
    nodes.forEach((n) => {
      const isRoot = n.id === map.rootId;
      const col = sanitizeColor(n.color, '#6366f1');
      c.font = isRoot
        ? '800 14px "Segoe UI", "Hiragino Sans", "Meiryo", sans-serif'
        : '700 12.5px "Segoe UI", "Hiragino Sans", "Meiryo", sans-serif';
      const tw = Math.min(230, Math.max(84, c.measureText(n.text).width + 30));
      const th = isRoot ? 42 : 34;
      const cx = n.x + offX;
      const cy = n.y + offY;

      drawRoundedRect(c, cx - tw / 2, cy - th / 2, tw, th, isRoot ? 15 : 11);
      c.fillStyle = isRoot ? col : light ? '#ffffff' : '#1e293b';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = isRoot ? 'rgba(255,255,255,0.35)' : col;
      c.stroke();

      c.fillStyle = isRoot ? '#ffffff' : light ? '#0f172a' : '#f1f5f9';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(n.text, cx, cy, tw - 16);

      // 折りたたみバッジ
      if (n.collapsed && !isRoot) {
        const hiddenDesc = getSubtreeIds(map, n.id).length - 1;
        if (hiddenDesc > 0) {
          const bx = cx + tw / 2;
          const by = cy + th / 2;
          const label = `+${hiddenDesc}`;
          c.font = '800 10px "Segoe UI", sans-serif';
          const bw = Math.max(20, c.measureText(label).width + 10);
          drawRoundedRect(c, bx - bw / 2, by - 10, bw, 20, 10);
          c.fillStyle = light ? '#e2e8f0' : '#334155';
          c.fill();
          c.lineWidth = 1;
          c.strokeStyle = col;
          c.stroke();
          c.fillStyle = light ? '#0f172a' : '#f8fafc';
          c.fillText(label, bx, by + 0.5);
        }
      }
    });

    const filename = `${sanitizeFilename(map.title)}.png`;
    if (typeof cv.toBlob === 'function') {
      cv.toBlob((blob) => {
        if (blob) downloadBlob(blob, filename);
        else notifySafe('PNG 書き出しに失敗しました');
      }, 'image/png');
    } else {
      try {
        const a = document.createElement('a');
        a.href = cv.toDataURL('image/png');
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch {
        return false;
      }
    }
    return true;
  }

  OS.registerApp({
    id: APP_ID,
    title: 'マインドマップ',
    description: 'アイデア整理・自動整列・折りたたみ・PNG/Markdown 書き出しに対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><path d="M9.5 10.5L5.7 7.3M14.5 10.5l3.8-3.2M9.5 13.5l-3.8 3.2M14.5 13.5l3.8 3.2"/></svg>',
    accent: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
    width: 900,
    height: 620,
    minWidth: 540,
    minHeight: 420,
    order: 310,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadData();
      let selectedId = null;
      let editingId = null;
      let zoom = 1;
      let panX = 0;
      let panY = 0;
      let closed = false;

      // 履歴（アクティブマップ単位で Undo/Redo）
      const undoStack = [];
      const redoStack = [];

      // マップ削除の2段階確認
      let delMapConfirm = false;
      let delMapTimer = null;

      // モーダル状態（'new' | 'rename' | null）
      let modalMode = null;

      // ドラッグ＆パン状態
      let dragState = null;
      let hasCenteredOnce = false;

      body.innerHTML = `
        <div class="ymm-app" tabindex="0">
          <header class="ymm-top">
            <div class="ymm-grp">
              <select class="ymm-select" id="ymm-map-sel" aria-label="マップ切替" title="マップ切替"></select>
              <button type="button" class="ymm-btn" id="ymm-map-new" title="新規マップ作成">＋新規</button>
              <button type="button" class="ymm-btn" id="ymm-map-ren" title="マップ名変更">名称</button>
              <button type="button" class="ymm-btn is-danger" id="ymm-map-del" title="マップ削除">削除</button>
            </div>

            <div class="ymm-grp">
              <button type="button" class="ymm-btn is-primary" id="ymm-add-child" title="子ノードを追加 (Tab)">＋ 子ノード</button>
              <button type="button" class="ymm-btn" id="ymm-add-sib" title="兄弟ノードを追加 (Enter)">＋ 兄弟</button>
              <button type="button" class="ymm-btn is-danger" id="ymm-del-node" title="選択ノードを削除 (Del)">削除</button>
              <button type="button" class="ymm-btn" id="ymm-undo" title="元に戻す (Ctrl+Z)" disabled>↶</button>
              <button type="button" class="ymm-btn" id="ymm-redo" title="やり直し (Ctrl+Y)" disabled>↷</button>
            </div>

            <div class="ymm-grp">
              <div class="ymm-swatches" id="ymm-swatches" role="group" aria-label="ノードの色" title="選択ノードの色">
                ${NODE_COLORS.map((c, idx) => `<button type="button" class="ymm-swatch" style="background:${c}" data-color="${c}" aria-label="色 ${idx + 1}"></button>`).join('')}
              </div>
            </div>

            <div class="ymm-grp" style="margin-left:auto">
              <button type="button" class="ymm-btn" id="ymm-auto-layout" title="左右バランス良く自動整列">✨ 自動整列</button>
              <button type="button" class="ymm-btn" id="ymm-export-png" title="PNG画像として保存">PNG</button>
              <button type="button" class="ymm-btn" id="ymm-export-md" title="Markdownとして保存">MD</button>
            </div>
          </header>

          <main class="ymm-stage" id="ymm-stage">
            <div class="ymm-world" id="ymm-world">
              <svg class="ymm-edges" id="ymm-edges"></svg>
              <div class="ymm-nodes" id="ymm-nodes"></div>
            </div>

            <div class="ymm-float">
              <button type="button" class="ymm-btn" id="ymm-zoom-out" aria-label="縮小" style="padding:3px 7px">−</button>
              <span class="ymm-zoom-lbl" id="ymm-zoom-lbl">100%</span>
              <button type="button" class="ymm-btn" id="ymm-zoom-in" aria-label="拡大" style="padding:3px 7px">＋</button>
              <button type="button" class="ymm-btn" id="ymm-fit" style="padding:3px 8px" title="全体が収まるように表示">中央</button>
            </div>
          </main>

          <footer class="ymm-status">
            <span>ダブルクリック/F2: 編集 ｜ Tab: 子追加 ｜ Enter: 兄弟 ｜ Shift+ドラッグ: 枝ごと移動 ｜ Ctrl+Z: 戻す</span>
            <span id="ymm-count-lbl">0 ノード</span>
          </footer>

          <div class="ymm-modal-bg" id="ymm-modal-bg" hidden>
            <div class="ymm-modal" role="dialog" aria-modal="true" aria-labelledby="ymm-modal-title">
              <h3 id="ymm-modal-title">マップ名</h3>
              <form id="ymm-modal-form" style="display:flex;flex-direction:column;gap:10px">
                <input type="text" class="ymm-modal-input" id="ymm-modal-input" maxlength="32" required />
                <div class="ymm-modal-acts">
                  <button type="button" class="ymm-btn" id="ymm-modal-cancel">キャンセル</button>
                  <button type="submit" class="ymm-btn is-primary" id="ymm-modal-ok">決定</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ymm-app');
      const mapSelEl = body.querySelector('#ymm-map-sel');
      const mapDelBtn = body.querySelector('#ymm-map-del');
      const stageEl = body.querySelector('#ymm-stage');
      const worldEl = body.querySelector('#ymm-world');
      const edgesSvg = body.querySelector('#ymm-edges');
      const nodesLayer = body.querySelector('#ymm-nodes');
      const zoomLblEl = body.querySelector('#ymm-zoom-lbl');
      const countLblEl = body.querySelector('#ymm-count-lbl');
      const addSibBtn = body.querySelector('#ymm-add-sib');
      const delNodeBtn = body.querySelector('#ymm-del-node');
      const undoBtn = body.querySelector('#ymm-undo');
      const redoBtn = body.querySelector('#ymm-redo');
      const modalBgEl = body.querySelector('#ymm-modal-bg');
      const modalTitleEl = body.querySelector('#ymm-modal-title');
      const modalFormEl = body.querySelector('#ymm-modal-form');
      const modalInputEl = body.querySelector('#ymm-modal-input');
      const modalOkBtn = body.querySelector('#ymm-modal-ok');

      const getMap = () => state.maps.find((m) => m.id === state.activeMapId) || state.maps[0];

      function snapshotCurrentMap() {
        const map = getMap();
        return JSON.stringify({
          nodes: map.nodes,
          selectedId,
        });
      }

      function pushHistory() {
        undoStack.push(snapshotCurrentMap());
        if (undoStack.length > MAX_HISTORY) undoStack.shift();
        redoStack.length = 0;
        updateHistoryButtons();
      }

      function clearHistory() {
        undoStack.length = 0;
        redoStack.length = 0;
        updateHistoryButtons();
      }

      function updateHistoryButtons() {
        undoBtn.disabled = undoStack.length === 0;
        redoBtn.disabled = redoStack.length === 0;
      }

      function applyHistorySnapshot(snapStr) {
        try {
          const snap = JSON.parse(snapStr);
          const map = getMap();
          if (snap && snap.nodes && snap.nodes[map.rootId]) {
            map.nodes = snap.nodes;
            selectedId = snap.selectedId && map.nodes[snap.selectedId] ? snap.selectedId : map.rootId;
            editingId = null;
            persist();
            renderWorld();
          }
        } catch {
          // ignore corrupted snapshot
        }
      }

      function undo() {
        if (undoStack.length === 0) return;
        commitInlineEdit(true);
        redoStack.push(snapshotCurrentMap());
        const prev = undoStack.pop();
        applyHistorySnapshot(prev);
        updateHistoryButtons();
      }

      function redo() {
        if (redoStack.length === 0) return;
        commitInlineEdit(true);
        undoStack.push(snapshotCurrentMap());
        const next = redoStack.pop();
        applyHistorySnapshot(next);
        updateHistoryButtons();
      }

      function resetDelMapConfirm() {
        delMapConfirm = false;
        if (delMapTimer !== null) {
          clearTimeout(delMapTimer);
          delMapTimer = null;
        }
        mapDelBtn.classList.remove('is-confirm');
        mapDelBtn.textContent = '削除';
      }

      function persist() {
        const m = getMap();
        if (m) m.updatedAt = Date.now();
        try {
          if (OS.storage && typeof OS.storage.set === 'function') {
            OS.storage.set(STORAGE_KEY, state);
          }
        } catch {
          notifySafe('保存容量が不足しています', '不要なマップを整理してください');
        }
      }

      function applyTransform() {
        worldEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
        stageEl.style.backgroundPosition = `${panX}px ${panY}px`;
        zoomLblEl.textContent = `${Math.round(zoom * 100)}%`;
      }

      function fitView() {
        const map = getMap();
        const rect = stageEl.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 20) return false;
        const vis = Array.from(getVisibleNodeSet(map)).map((id) => map.nodes[id]).filter(Boolean);
        if (vis.length === 0) return false;

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        vis.forEach((n) => {
          minX = Math.min(minX, n.x - 105);
          maxX = Math.max(maxX, n.x + 105);
          minY = Math.min(minY, n.y - 38);
          maxY = Math.max(maxY, n.y + 38);
        });

        const bw = Math.max(200, maxX - minX);
        const bh = Math.max(140, maxY - minY);
        zoom = clamp(Math.min((rect.width - 70) / bw, (rect.height - 70) / bh, 1.15), 0.35, 1.8);
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        panX = Math.round(rect.width / 2 - cx * zoom);
        panY = Math.round(rect.height / 2 - cy * zoom);
        applyTransform();
        hasCenteredOnce = true;
        return true;
      }

      function ensureVisibleSelection(map, vis) {
        if (!selectedId || !map.nodes[selectedId]) {
          selectedId = map.rootId;
          return;
        }
        let cur = map.nodes[selectedId];
        const guard = new Set();
        while (cur && !vis.has(cur.id) && cur.parentId && !guard.has(cur.id)) {
          guard.add(cur.id);
          cur = map.nodes[cur.parentId];
        }
        selectedId = cur && vis.has(cur.id) ? cur.id : map.rootId;
      }

      function renderToolbar() {
        const map = getMap();
        mapSelEl.innerHTML = state.maps
          .map((m) => `<option value="${esc(m.id)}"${m.id === map.id ? ' selected' : ''}>${esc(m.title)}</option>`)
          .join('');

        const sel = selectedId ? map.nodes[selectedId] : null;
        const isRoot = sel && sel.id === map.rootId;
        addSibBtn.disabled = !sel || isRoot;
        delNodeBtn.disabled = !sel || isRoot;
        mapDelBtn.disabled = state.maps.length <= 1;

        body.querySelectorAll('#ymm-swatches .ymm-swatch').forEach((s) => {
          s.classList.toggle('is-sel', Boolean(sel && sel.color === s.dataset.color));
        });
        updateHistoryButtons();
      }

      function renderEdges() {
        const map = getMap();
        const vis = getVisibleNodeSet(map);
        const paths = [];
        vis.forEach((id) => {
          const n = map.nodes[id];
          if (!n || !n.parentId || !vis.has(n.parentId)) return;
          const p = map.nodes[n.parentId];
          const dx = (n.x - p.x) * 0.5;
          const d = `M ${p.x} ${p.y} C ${p.x + dx} ${p.y}, ${n.x - dx} ${n.y}, ${n.x} ${n.y}`;
          const col = sanitizeColor(n.color, '#6366f1');
          paths.push(
            `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-opacity="0.82" stroke-linecap="round" />`
          );
        });
        edgesSvg.innerHTML = paths.join('');
      }

      function renderWorld() {
        const map = getMap();
        const vis = getVisibleNodeSet(map);
        ensureVisibleSelection(map, vis);
        if (editingId && !vis.has(editingId)) editingId = null;

        renderEdges();
        const html = [];
        vis.forEach((id) => {
          const n = map.nodes[id];
          const isRoot = id === map.rootId;
          const isSel = id === selectedId;
          const isEdit = id === editingId;
          const children = getChildren(map, id);
          const hiddenDesc = n.collapsed ? getSubtreeIds(map, id).length - 1 : 0;
          const col = sanitizeColor(n.color, '#6366f1');

          html.push(`
            <div class="ymm-node${isRoot ? ' is-root' : ''}${isSel ? ' is-selected' : ''}"
                 data-node-id="${esc(id)}"
                 style="left:${n.x}px;top:${n.y}px;--node-color:${col}">
              ${
                isEdit
                  ? `<input type="text" class="ymm-node-input" id="ymm-inline-input" aria-label="ノードテキスト編集" value="${esc(n.text)}" maxlength="60" />`
                  : `<span>${esc(n.text)}</span>`
              }
              ${
                children.length > 0 && !isRoot
                  ? `<button type="button" class="ymm-collapse-btn" data-toggle-collapse="${esc(id)}" aria-label="${n.collapsed ? '展開' : '折りたたむ'}" title="${n.collapsed ? '展開' : '折りたたむ'}">${n.collapsed ? `+${hiddenDesc}` : '−'}</button>`
                  : ''
              }
            </div>
          `);
        });
        nodesLayer.innerHTML = html.join('');

        if (editingId) {
          const inp = nodesLayer.querySelector('#ymm-inline-input');
          if (inp) {
            inp.focus();
            inp.select();
          }
        }

        const totalCount = Object.keys(map.nodes).length;
        countLblEl.textContent = `${totalCount} ノード`;
        renderToolbar();
      }

      function commitInlineEdit(save = true) {
        if (!editingId) return;
        const targetId = editingId;
        editingId = null;

        const map = getMap();
        const node = map.nodes[targetId];
        const inp = nodesLayer.querySelector('#ymm-inline-input');
        if (save && node && inp) {
          const v = inp.value.trim().slice(0, 60);
          if (v && v !== node.text) {
            pushHistory();
            node.text = v;
            persist();
          }
        }
        if (!closed) {
          renderWorld();
          appRoot.focus({ preventScroll: true });
        }
      }

      function startEdit(id) {
        const map = getMap();
        if (!map.nodes[id]) return;
        selectedId = id;
        editingId = id;
        renderWorld();
      }

      function addNodeUnder(parentId) {
        const map = getMap();
        const parent = map.nodes[parentId];
        if (!parent) return;

        pushHistory();
        parent.collapsed = false;

        const siblings = getChildren(map, parentId);
        let dir = 1;
        if (parentId === map.rootId) {
          dir = siblings.length % 2 === 0 ? 1 : -1;
        } else {
          const root = map.nodes[map.rootId];
          dir = parent.x < root.x ? -1 : 1;
        }

        const color =
          parentId === map.rootId
            ? NODE_COLORS[(siblings.length + 1) % NODE_COLORS.length]
            : sanitizeColor(parent.color, '#6366f1');

        const yOffset =
          siblings.length === 0
            ? 0
            : (siblings.length % 2 === 1 ? 1 : -1) * Math.ceil(siblings.length / 2) * 62;
        const newNode = {
          id: makeId('n'),
          parentId,
          text: '新しいアイデア',
          x: Math.round(parent.x + dir * 210),
          y: Math.round(parent.y + yOffset),
          color,
          collapsed: false,
        };
        map.nodes[newNode.id] = newNode;
        selectedId = newNode.id;
        editingId = newNode.id;
        persist();
        renderWorld();
      }

      function deleteSelectedNode() {
        const map = getMap();
        const node = map.nodes[selectedId];
        if (!node || node.id === map.rootId) return;

        pushHistory();
        const parentId = node.parentId;
        const toDel = getSubtreeIds(map, node.id);
        toDel.forEach((id) => delete map.nodes[id]);
        selectedId = parentId && map.nodes[parentId] ? parentId : map.rootId;
        editingId = null;
        persist();
        renderWorld();
      }

      // ===== モーダル制御（新規マップ・名称変更） =====
      function openModal(mode) {
        commitInlineEdit(true);
        resetDelMapConfirm();
        modalMode = mode;
        const map = getMap();
        if (mode === 'new') {
          modalTitleEl.textContent = '新しいマップを作成';
          modalInputEl.value = '新しいマインドマップ';
          modalInputEl.placeholder = 'マップのタイトル';
          modalOkBtn.textContent = '作成';
        } else {
          modalTitleEl.textContent = 'マップ名を変更';
          modalInputEl.value = map.title;
          modalInputEl.placeholder = '新しいマップ名';
          modalOkBtn.textContent = '変更';
        }
        modalBgEl.hidden = false;
        modalInputEl.focus();
        modalInputEl.select();
      }

      function closeModal() {
        modalMode = null;
        modalBgEl.hidden = true;
        if (!closed) appRoot.focus({ preventScroll: true });
      }

      modalBgEl.addEventListener('click', (e) => {
        if (e.target === modalBgEl) closeModal();
      });
      body.querySelector('#ymm-modal-cancel').addEventListener('click', closeModal);
      modalFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = modalInputEl.value.trim().slice(0, 32);
        if (!title) return;

        if (modalMode === 'new') {
          const rootId = makeId('r');
          const newMap = {
            id: makeId('map'),
            title,
            updatedAt: Date.now(),
            rootId,
            nodes: {
              [rootId]: {
                id: rootId,
                parentId: null,
                text: title,
                x: 0,
                y: 0,
                color: '#6366f1',
                collapsed: false,
              },
            },
          };
          state.maps.push(newMap);
          state.activeMapId = newMap.id;
          selectedId = rootId;
          editingId = null;
          clearHistory();
          persist();
          closeModal();
          renderWorld();
          fitView();
        } else if (modalMode === 'rename') {
          const map = getMap();
          map.title = title;
          persist();
          closeModal();
          renderToolbar();
        }
      });

      // ===== ツールバーイベント =====
      mapSelEl.addEventListener('change', () => {
        commitInlineEdit(true);
        resetDelMapConfirm();
        state.activeMapId = mapSelEl.value;
        selectedId = getMap().rootId;
        clearHistory();
        persist();
        renderWorld();
        fitView();
      });

      body.querySelector('#ymm-map-new').addEventListener('click', () => openModal('new'));
      body.querySelector('#ymm-map-ren').addEventListener('click', () => openModal('rename'));

      mapDelBtn.addEventListener('click', () => {
        if (state.maps.length <= 1) {
          notifySafe('最後のマップは削除できません');
          return;
        }
        if (!delMapConfirm) {
          delMapConfirm = true;
          mapDelBtn.classList.add('is-confirm');
          mapDelBtn.textContent = '本当に削除?';
          delMapTimer = setTimeout(resetDelMapConfirm, 3000);
          return;
        }
        resetDelMapConfirm();
        const map = getMap();
        state.maps = state.maps.filter((m) => m.id !== map.id);
        state.activeMapId = state.maps[0].id;
        selectedId = getMap().rootId;
        editingId = null;
        clearHistory();
        persist();
        renderWorld();
        fitView();
        notifySafe('マップを削除しました', map.title);
      });

      body.querySelector('#ymm-add-child').addEventListener('click', () => {
        commitInlineEdit(true);
        addNodeUnder(selectedId || getMap().rootId);
      });

      addSibBtn.addEventListener('click', () => {
        commitInlineEdit(true);
        const map = getMap();
        const cur = map.nodes[selectedId];
        if (!cur || !cur.parentId) return;
        addNodeUnder(cur.parentId);
      });

      delNodeBtn.addEventListener('click', () => {
        commitInlineEdit(false);
        deleteSelectedNode();
        appRoot.focus({ preventScroll: true });
      });

      undoBtn.addEventListener('click', () => {
        undo();
        appRoot.focus({ preventScroll: true });
      });

      redoBtn.addEventListener('click', () => {
        redo();
        appRoot.focus({ preventScroll: true });
      });

      body.querySelector('#ymm-swatches').addEventListener('click', (e) => {
        const sw = e.target.closest('[data-color]');
        if (!sw) return;
        const map = getMap();
        const cur = map.nodes[selectedId];
        if (!cur) return;
        const nextCol = sanitizeColor(sw.dataset.color);
        pushHistory();
        if (cur.id === map.rootId) {
          cur.color = nextCol;
        } else {
          getSubtreeIds(map, cur.id).forEach((id) => {
            if (map.nodes[id]) map.nodes[id].color = nextCol;
          });
        }
        persist();
        renderWorld();
        appRoot.focus({ preventScroll: true });
      });

      body.querySelector('#ymm-auto-layout').addEventListener('click', () => {
        commitInlineEdit(true);
        pushHistory();
        applyAutoLayout(getMap());
        persist();
        renderWorld();
        fitView();
        appRoot.focus({ preventScroll: true });
      });

      body.querySelector('#ymm-export-png').addEventListener('click', () => {
        commitInlineEdit(true);
        const ok = exportMapPng(getMap());
        notifySafe(ok ? 'PNG画像を書き出しました' : 'PNG書き出しに失敗しました', ok ? getMap().title : '');
      });

      body.querySelector('#ymm-export-md').addEventListener('click', () => {
        commitInlineEdit(true);
        const map = getMap();
        const md = buildMarkdown(map);
        const filename = `${sanitizeFilename(map.title)}.md`;
        downloadBlob(new Blob([md], { type: 'text/markdown;charset=utf-8;' }), filename);
        notifySafe('Markdownを書き出しました', filename);
      });

      // ズーム＆中央フィット
      function zoomBy(delta) {
        const rect = stageEl.getBoundingClientRect();
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const prev = zoom;
        zoom = clamp(Number((zoom + delta).toFixed(2)), 0.35, 2.2);
        const ratio = zoom / prev;
        panX = Math.round(cx - (cx - panX) * ratio);
        panY = Math.round(cy - (cy - panY) * ratio);
        applyTransform();
      }

      body.querySelector('#ymm-zoom-in').addEventListener('click', () => zoomBy(0.15));
      body.querySelector('#ymm-zoom-out').addEventListener('click', () => zoomBy(-0.15));
      body.querySelector('#ymm-fit').addEventListener('click', () => {
        fitView();
        appRoot.focus({ preventScroll: true });
      });

      stageEl.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const rect = stageEl.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const prev = zoom;
          const factor = e.deltaY < 0 ? 1.1 : 0.9;
          zoom = clamp(prev * factor, 0.35, 2.2);
          const ratio = zoom / prev;
          panX = Math.round(mx - (mx - panX) * ratio);
          panY = Math.round(my - (my - panY) * ratio);
          applyTransform();
        },
        { passive: false }
      );

      // ===== ステージ＆ノード操作 =====
      nodesLayer.addEventListener('keydown', (e) => {
        if (e.target.id !== 'ymm-inline-input') return;
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          commitInlineEdit(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          commitInlineEdit(false);
        }
      });

      nodesLayer.addEventListener('focusout', (e) => {
        if (e.target.id === 'ymm-inline-input') {
          commitInlineEdit(true);
        }
      });

      nodesLayer.addEventListener('dblclick', (e) => {
        const nodeEl = e.target.closest('[data-node-id]');
        if (!nodeEl || e.target.closest('[data-toggle-collapse]')) return;
        e.stopPropagation();
        startEdit(nodeEl.dataset.nodeId);
      });

      stageEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        if (e.target.closest('.ymm-float')) return;
        if (e.target.id === 'ymm-inline-input') return;

        resetDelMapConfirm();

        const collapseBtn = e.target.closest('[data-toggle-collapse]');
        if (collapseBtn) {
          e.stopPropagation();
          commitInlineEdit(true);
          const map = getMap();
          const id = collapseBtn.dataset.toggleCollapse;
          const n = map.nodes[id];
          if (n && id !== map.rootId) {
            pushHistory();
            n.collapsed = !n.collapsed;
            persist();
            renderWorld();
            appRoot.focus({ preventScroll: true });
          }
          return;
        }

        if (editingId) commitInlineEdit(true);
        appRoot.focus({ preventScroll: true });

        const nodeEl = e.target.closest('[data-node-id]');
        if (nodeEl) {
          const id = nodeEl.dataset.nodeId;
          selectedId = id;
          renderToolbar();
          nodesLayer.querySelectorAll('.ymm-node').forEach((el) => {
            el.classList.toggle('is-selected', el.dataset.nodeId === id);
          });

          const map = getMap();
          const moveIds = e.shiftKey ? getSubtreeIds(map, id) : [id];
          const domById = new Map();
          nodesLayer.querySelectorAll('.ymm-node').forEach((el) => {
            domById.set(el.dataset.nodeId, el);
          });
          const origins = new Map();
          moveIds.forEach((mid) => {
            const mn = map.nodes[mid];
            if (mn) {
              origins.set(mid, { x: mn.x, y: mn.y, el: domById.get(mid) || null });
            }
          });

          dragState = {
            type: 'node',
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            origins,
            moved: false,
            preSnap: snapshotCurrentMap(),
          };
          try {
            stageEl.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          return;
        }

        // 背景パン
        dragState = {
          type: 'pan',
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origPanX: panX,
          origPanY: panY,
        };
        stageEl.classList.add('is-panning');
        try {
          stageEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      });

      stageEl.addEventListener('pointermove', (e) => {
        if (!dragState) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;

        if (dragState.type === 'pan') {
          panX = Math.round(dragState.origPanX + dx);
          panY = Math.round(dragState.origPanY + dy);
          applyTransform();
        } else if (dragState.type === 'node') {
          if (!dragState.moved && Math.hypot(dx, dy) > 3) {
            dragState.moved = true;
          }
          if (!dragState.moved) return;
          const map = getMap();
          const wdx = dx / zoom;
          const wdy = dy / zoom;
          dragState.origins.forEach((orig, mid) => {
            const mn = map.nodes[mid];
            if (!mn) return;
            mn.x = Math.round(orig.x + wdx);
            mn.y = Math.round(orig.y + wdy);
            if (orig.el) {
              orig.el.style.left = `${mn.x}px`;
              orig.el.style.top = `${mn.y}px`;
            }
          });
          renderEdges();
        }
      });

      function endDrag() {
        if (!dragState) return;
        const finished = dragState;
        dragState = null;
        stageEl.classList.remove('is-panning');
        if (finished.pointerId != null) {
          try {
            if (stageEl.hasPointerCapture(finished.pointerId)) {
              stageEl.releasePointerCapture(finished.pointerId);
            }
          } catch {
            // ignore
          }
        }
        if (finished.type === 'node' && finished.moved) {
          undoStack.push(finished.preSnap);
          if (undoStack.length > MAX_HISTORY) undoStack.shift();
          redoStack.length = 0;
          updateHistoryButtons();
          persist();
        }
      }

      stageEl.addEventListener('pointerup', endDrag);
      stageEl.addEventListener('pointercancel', endDrag);

      // キーボードショートカット
      appRoot.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (modalMode) {
          if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
          }
          return;
        }
        if (editingId || e.target.matches('input, select, textarea')) return;

        if ((e.ctrlKey || e.metaKey) && !e.altKey) {
          const k = e.key.toLowerCase();
          if (k === 'z' && !e.shiftKey) {
            e.preventDefault();
            undo();
            return;
          }
          if (k === 'y' || (k === 'z' && e.shiftKey)) {
            e.preventDefault();
            redo();
            return;
          }
        }

        if (e.target.matches('button')) return;

        const map = getMap();
        const cur = map.nodes[selectedId];
        if (!cur) return;

        if (e.key === 'Tab') {
          e.preventDefault();
          addNodeUnder(cur.id);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          addNodeUnder(cur.parentId || cur.id);
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          if (cur.id !== map.rootId) {
            e.preventDefault();
            deleteSelectedNode();
          }
        } else if (e.key === 'F2' || e.key === ' ') {
          e.preventDefault();
          startEdit(cur.id);
        }
      });

      const resizeObserver =
        typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              if (!hasCenteredOnce) {
                fitView();
              }
            })
          : null;
      resizeObserver?.observe(stageEl);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          commitInlineEdit(true);
          resetDelMapConfirm();
          resizeObserver?.disconnect();
        });
      }

      selectedId = getMap().rootId;
      renderWorld();
      requestAnimationFrame(() => {
        if (!closed && !hasCenteredOnce) {
          fitView();
        }
      });
    },
  });
})();