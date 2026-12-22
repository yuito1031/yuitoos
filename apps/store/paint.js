/* ===== YuitoOS App: Paint ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'paint';
  const STYLE_ID = 'yuito-paint-style';
  const SAVE_KEY = 'paint_data';
  const CANVAS_W = 760;
  const CANVAS_H = 480;
  const MAX_LAYERS = 8;
  const MAX_HISTORY = 18;

  const PALETTE = [
    '#0f172a', '#ffffff', '#64748b', '#ef4444',
    '#f97316', '#f59e0b', '#eab308', '#10b981',
    '#06b6d4', '#3b82f6', '#7c3aed', '#ec4899',
  ];

  const TOOLS = [
    { id: 'brush', label: 'ペン', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>' },
    { id: 'marker', label: 'マーカー', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>' },
    { id: 'eraser', label: '消しゴム', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>' },
    { id: 'line', label: '直線', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="19" x2="19" y2="5"/></svg>' },
    { id: 'rect', label: '四角', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12" rx="1.5"/></svg>' },
    { id: 'ellipse', label: '楕円', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="12" rx="8" ry="6"/></svg>' },
    { id: 'fill', label: '塗潰し', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/></svg>' },
    { id: 'eyedropper', label: 'スポイト', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>' },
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
    return Math.min(max, Math.max(min, n));
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function storageGet(key, fallback = null) {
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
      // ignore quota/storage errors
    }
    return false;
  }

  function normalizeHex(hex, fallback = '#06b6d4') {
    const raw = String(hex ?? '').trim();
    const m3 = raw.match(/^#?([0-9a-f]{3})$/i);
    if (m3) {
      return `#${m3[1].split('').map((c) => c + c).join('').toLowerCase()}`;
    }
    const m6 = raw.match(/^#?([0-9a-f]{6})$/i);
    if (m6) return `#${m6[1].toLowerCase()}`;
    return fallback;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yp-app, .yp-app * {
        box-sizing: border-box;
      }
      .yp-app {
        container-type: inline-size;
        display: flex;
        flex-direction: column;
        height: 100%;
        color: var(--text);
        font-size: 12px;
        user-select: none;
        overflow: hidden;
      }
      .yp-btn,
      .yp-select,
      .yp-tool-btn,
      .yp-swatch,
      .yp-mini-btn,
      .yp-layer-vis {
        font-family: inherit;
      }
      .yp-btn:focus-visible,
      .yp-select:focus-visible,
      .yp-tool-btn:focus-visible,
      .yp-swatch:focus-visible,
      .yp-mini-btn:focus-visible,
      .yp-layer-vis:focus-visible,
      .yp-color-input:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .yp-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        border-bottom: 1px solid var(--border);
        background: var(--tile-bg);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yp-bar-group {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yp-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yp-btn[hidden] {
        display: none;
      }
      .yp-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yp-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .yp-btn.is-primary {
        background: var(--accent-gradient);
        border-color: transparent;
        color: #fff;
      }
      .yp-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.42);
      }
      [data-theme="light"] .yp-btn.is-danger {
        color: #dc2626;
      }
      .yp-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .yp-select {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 600;
        outline: none;
        cursor: pointer;
      }
      .yp-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .yp-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .yp-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 74px minmax(0, 1fr) 206px;
        overflow: hidden;
      }
      .yp-tools {
        border-right: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 8px 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        overflow-y: auto;
      }
      .yp-tool-btn {
        border: 1px solid transparent;
        border-radius: 11px;
        background: transparent;
        color: var(--text-muted);
        padding: 7px 4px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yp-tool-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yp-tool-btn.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .yp-tool-btn svg {
        width: 17px;
        height: 17px;
      }
      .yp-stage {
        position: relative;
        display: flex;
        padding: 14px;
        overflow: auto;
        min-width: 0;
        min-height: 0;
        background: radial-gradient(circle at 50% 40%, rgba(124, 58, 237, 0.08), transparent 65%);
      }
      .yp-canvas-wrap {
        position: relative;
        margin: auto;
        flex-shrink: 0;
        width: min(100%, 760px);
        aspect-ratio: 760 / 480;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: var(--shadow-md);
        border: 1px solid var(--border-strong);
        background-image:
          linear-gradient(45deg, rgba(148, 163, 184, 0.28) 25%, transparent 25%),
          linear-gradient(-45deg, rgba(148, 163, 184, 0.28) 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, rgba(148, 163, 184, 0.28) 75%),
          linear-gradient(-45deg, transparent 75%, rgba(148, 163, 184, 0.28) 75%);
        background-size: 18px 18px;
        background-position: 0 0, 0 9px, 9px -9px, -9px 0;
        background-color: #1f2430;
      }
      [data-theme="light"] .yp-canvas-wrap {
        background-color: #f1f5f9;
      }
      .yp-canvas-wrap canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
      }
      #yp-overlay {
        touch-action: none;
        cursor: crosshair;
      }
      .yp-side {
        border-left: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow-y: auto;
        min-height: 0;
      }
      .yp-sec {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .yp-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .yp-color-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .yp-color-input {
        width: 34px;
        height: 28px;
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0;
        background: transparent;
        cursor: pointer;
      }
      .yp-color-hex {
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        color: var(--text-muted);
      }
      .yp-palette {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 5px;
      }
      .yp-swatch {
        width: 100%;
        aspect-ratio: 1;
        border: 2px solid transparent;
        border-radius: 7px;
        cursor: pointer;
        box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.25);
        transition: transform 0.1s ease, border-color 0.1s ease;
      }
      .yp-swatch:hover {
        transform: scale(1.1);
      }
      .yp-swatch.is-active {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .yp-slider-row {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .yp-slider-label {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .yp-slider-row input[type="range"] {
        width: 100%;
        accent-color: var(--accent-cyan, #06b6d4);
        cursor: pointer;
      }
      .yp-layer-actions {
        display: flex;
        gap: 4px;
      }
      .yp-mini-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        width: 24px;
        height: 24px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .yp-mini-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yp-mini-btn:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .yp-layers {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .yp-layer-item {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        padding: 6px 8px;
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .yp-layer-item.is-active {
        border-color: var(--accent-cyan, #06b6d4);
        background: rgba(6, 182, 212, 0.14);
      }
      .yp-layer-vis {
        border: none;
        background: transparent;
        color: var(--text);
        padding: 2px;
        cursor: pointer;
        display: grid;
        place-items: center;
        opacity: 0.9;
      }
      .yp-layer-vis.is-off {
        opacity: 0.35;
      }
      .yp-layer-vis svg {
        width: 14px;
        height: 14px;
      }
      .yp-layer-name {
        flex: 1;
        min-width: 0;
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yp-layer-pct {
        font-size: 10px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      @container (max-width: 680px) {
        .yp-body {
          grid-template-columns: 60px minmax(0, 1fr);
          grid-template-rows: minmax(0, 1fr) auto;
        }
        .yp-side {
          grid-column: 1 / -1;
          border-left: none;
          border-top: 1px solid var(--border);
          max-height: 170px;
        }
      }
      @media (max-width: 720px) {
        .yp-body {
          grid-template-columns: 60px minmax(0, 1fr);
          grid-template-rows: minmax(0, 1fr) auto;
        }
        .yp-side {
          grid-column: 1 / -1;
          border-left: none;
          border-top: 1px solid var(--border);
          max-height: 170px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function hexToRgba(hex, alpha = 1) {
    const clean = normalizeHex(hex, '#0f172a').slice(1);
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, Math.round(clamp(alpha, 0, 1) * 255)];
  }

  function rgbaToHex(r, g, b) {
    return `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
  }

  function symVariantCount(mode) {
    if (mode === 'quad') return 4;
    if (mode === 'h' || mode === 'v') return 2;
    return 1;
  }

  function transformSym(x, y, mode, v) {
    if (v === 1) return mode === 'v' ? [x, CANVAS_H - y] : [CANVAS_W - x, y];
    if (v === 2) return [x, CANVAS_H - y];
    if (v === 3) return [CANVAS_W - x, CANVAS_H - y];
    return [x, y];
  }

  function getSymmetryPoints(x, y, mode) {
    const count = symVariantCount(mode);
    const pts = [];
    for (let v = 0; v < count; v++) pts.push(transformSym(x, y, mode, v));
    return pts;
  }

  function isImageDataEmpty(img) {
    const u32 = new Uint32Array(img.data.buffer);
    for (let i = 0; i < u32.length; i++) {
      if (u32[i] !== 0) return false;
    }
    return true;
  }

  // 全対称点を1パスで処理し、source-over アルファ合成で自然に塗りつぶす
  function floodFillPoints(targetCtx, points, fillRgba, tol = 28) {
    const srcA = fillRgba[3] / 255;
    if (srcA <= 0 || points.length === 0) return false;

    const srcR = fillRgba[0];
    const srcG = fillRgba[1];
    const srcB = fillRgba[2];
    const total = CANVAS_W * CANVAS_H;
    const img = targetCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = img.data;
    const visited = new Uint8Array(total);
    const filled = new Uint8Array(total);
    const stack = new Int32Array(total);
    let changed = false;

    for (let sIdx = 0; sIdx < points.length; sIdx++) {
      const tag = sIdx + 1;
      const sx = clamp(Math.floor(points[sIdx][0]), 0, CANVAS_W - 1);
      const sy = clamp(Math.floor(points[sIdx][1]), 0, CANVAS_H - 1);
      const startP = sy * CANVAS_W + sx;
      if (filled[startP]) continue;

      const startIdx = startP * 4;
      const tr = data[startIdx];
      const tg = data[startIdx + 1];
      const tb = data[startIdx + 2];
      const ta = data[startIdx + 3];

      if (srcA >= 1 && tr === srcR && tg === srcG && tb === srcB && ta === 255) {
        filled[startP] = 1;
        continue;
      }

      const match = (idx) => {
        const da = data[idx + 3];
        if (ta === 0 && da === 0) return true;
        return (
          Math.abs(data[idx] - tr) <= tol &&
          Math.abs(data[idx + 1] - tg) <= tol &&
          Math.abs(data[idx + 2] - tb) <= tol &&
          Math.abs(da - ta) <= tol
        );
      };

      let sp = 0;
      stack[sp++] = startP;
      visited[startP] = tag;

      while (sp > 0) {
        const p = stack[--sp];
        if (filled[p]) continue;
        const idx = p * 4;
        if (!match(idx)) continue;

        filled[p] = 1;
        if (srcA >= 1) {
          data[idx] = srcR;
          data[idx + 1] = srcG;
          data[idx + 2] = srcB;
          data[idx + 3] = 255;
        } else {
          const dstA = data[idx + 3] / 255;
          const outA = srcA + dstA * (1 - srcA);
          data[idx] = Math.round((srcR * srcA + data[idx] * dstA * (1 - srcA)) / outA);
          data[idx + 1] = Math.round((srcG * srcA + data[idx + 1] * dstA * (1 - srcA)) / outA);
          data[idx + 2] = Math.round((srcB * srcA + data[idx + 2] * dstA * (1 - srcA)) / outA);
          data[idx + 3] = Math.round(outA * 255);
        }
        changed = true;

        const x = p % CANVAS_W;
        const y = (p - x) / CANVAS_W;
        if (x > 0 && !filled[p - 1] && visited[p - 1] !== tag) {
          visited[p - 1] = tag;
          stack[sp++] = p - 1;
        }
        if (x + 1 < CANVAS_W && !filled[p + 1] && visited[p + 1] !== tag) {
          visited[p + 1] = tag;
          stack[sp++] = p + 1;
        }
        if (y > 0 && !filled[p - CANVAS_W] && visited[p - CANVAS_W] !== tag) {
          visited[p - CANVAS_W] = tag;
          stack[sp++] = p - CANVAS_W;
        }
        if (y + 1 < CANVAS_H && !filled[p + CANVAS_W] && visited[p + CANVAS_W] !== tag) {
          visited[p + CANVAS_W] = tag;
          stack[sp++] = p + CANVAS_W;
        }
      }
    }

    if (changed) targetCtx.putImageData(img, 0, 0);
    return changed;
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ペイント',
    description: '最大8レイヤー・対称描画・PNG書き出し対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".6" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".6" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".6" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.14-.74-.39-1.04-.24-.29-.39-.63-.39-1.04 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-8.92-10-8.92Z"/></svg>',
    accent: 'linear-gradient(135deg, #ec4899, #7c3aed)',
    width: 960,
    height: 600,
    minWidth: 540,
    minHeight: 400,
    order: 40,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let tool = 'brush';
      let color = '#06b6d4';
      let brushSize = 6;
      let opacity = 1;
      let symmetry = 'none';
      let layerSeq = 0;
      let layers = [];
      let activeLayerId = null;
      let undoStack = [];
      let redoStack = [];
      let drawing = false;
      let drawingLayerId = null;
      let startPt = null;
      let lastErasePt = null;
      let strokePts = [];
      let beforeSnapshot = null;
      let confirmReset = false;
      let resetTimer = null;

      body.innerHTML = `
        <div class="yp-app">
          <div class="yp-topbar">
            <div class="yp-bar-group">
              <button type="button" class="yp-btn" data-act="undo" title="元に戻す (Ctrl+Z)" disabled>↩ 戻す</button>
              <button type="button" class="yp-btn" data-act="redo" title="やり直す (Ctrl+Y)" disabled>↪ やり直す</button>
              <select class="yp-select" data-act="symmetry" aria-label="対称描画">
                <option value="none">対称: オフ</option>
                <option value="h">対称: 左右</option>
                <option value="v">対称: 上下</option>
                <option value="quad">対称: 4方向</option>
              </select>
              <button type="button" class="yp-btn" data-act="clear-layer">レイヤー消去</button>
              <button type="button" class="yp-btn is-danger" data-act="reset-all">新規</button>
            </div>
            <div class="yp-bar-group">
              <button type="button" class="yp-btn" data-act="load" hidden>読込</button>
              <button type="button" class="yp-btn" data-act="save" title="ブラウザに保存 (Ctrl+S)">保存</button>
              <button type="button" class="yp-btn is-primary" data-act="export">PNG出力</button>
            </div>
          </div>

          <div class="yp-body">
            <div class="yp-tools" role="toolbar" aria-label="描画ツール">
              ${TOOLS.map(
                (t) => `
                <button type="button" class="yp-tool-btn ${t.id === tool ? 'is-active' : ''}" data-tool="${t.id}" aria-pressed="${t.id === tool ? 'true' : 'false'}">
                  ${t.icon}
                  <span>${esc(t.label)}</span>
                </button>`
              ).join('')}
            </div>

            <div class="yp-stage">
              <div class="yp-canvas-wrap">
                <canvas id="yp-view" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
                <canvas id="yp-overlay" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
              </div>
            </div>

            <aside class="yp-side">
              <div class="yp-sec">
                <div class="yp-sec-head"><span>カラー</span></div>
                <div class="yp-color-row">
                  <input type="color" class="yp-color-input" value="${color}" aria-label="色選択" />
                  <span class="yp-color-hex">${color.toUpperCase()}</span>
                </div>
                <div class="yp-palette">
                  ${PALETTE.map(
                    (hex) => `
                    <button type="button" class="yp-swatch ${hex.toLowerCase() === color ? 'is-active' : ''}" data-hex="${hex}" style="background:${hex}" aria-label="${hex}" aria-pressed="${hex.toLowerCase() === color ? 'true' : 'false'}"></button>`
                  ).join('')}
                </div>
              </div>

              <div class="yp-sec">
                <div class="yp-slider-row">
                  <div class="yp-slider-label"><span>太さ</span><strong id="yp-size-val">${brushSize} px</strong></div>
                  <input id="yp-size" type="range" min="1" max="48" value="${brushSize}" aria-label="線の太さ" />
                </div>
                <div class="yp-slider-row">
                  <div class="yp-slider-label"><span>不透明度</span><strong id="yp-op-val">100%</strong></div>
                  <input id="yp-opacity" type="range" min="10" max="100" value="100" aria-label="描画の不透明度" />
                </div>
              </div>

              <div class="yp-sec" style="flex:1;min-height:0">
                <div class="yp-sec-head">
                  <span id="yp-layer-count">レイヤー (0/${MAX_LAYERS})</span>
                  <div class="yp-layer-actions">
                    <button type="button" class="yp-mini-btn" data-lact="add" title="レイヤー追加" aria-label="レイヤー追加">＋</button>
                    <button type="button" class="yp-mini-btn" data-lact="up" title="上へ移動" aria-label="レイヤーを上へ移動">↑</button>
                    <button type="button" class="yp-mini-btn" data-lact="down" title="下へ移動" aria-label="レイヤーを下へ移動">↓</button>
                    <button type="button" class="yp-mini-btn" data-lact="del" title="レイヤー削除" aria-label="レイヤー削除">−</button>
                  </div>
                </div>
                <div class="yp-slider-row">
                  <div class="yp-slider-label"><span>選択レイヤー濃度</span><strong id="yp-lop-val">100%</strong></div>
                  <input id="yp-layer-opacity" type="range" min="0" max="100" value="100" aria-label="選択レイヤー濃度" />
                </div>
                <div class="yp-layers"></div>
              </div>
            </aside>
          </div>
        </div>
      `;

      const viewCanvas = body.querySelector('#yp-view');
      const viewCtx = viewCanvas.getContext('2d');
      const overlayCanvas = body.querySelector('#yp-overlay');
      const overlayCtx = overlayCanvas.getContext('2d');
      const undoBtn = body.querySelector('[data-act="undo"]');
      const redoBtn = body.querySelector('[data-act="redo"]');
      const loadBtn = body.querySelector('[data-act="load"]');
      const resetBtn = body.querySelector('[data-act="reset-all"]');
      const symSelect = body.querySelector('[data-act="symmetry"]');
      const colorInput = body.querySelector('.yp-color-input');
      const colorHex = body.querySelector('.yp-color-hex');
      const sizeInput = body.querySelector('#yp-size');
      const sizeVal = body.querySelector('#yp-size-val');
      const opInput = body.querySelector('#yp-opacity');
      const opVal = body.querySelector('#yp-op-val');
      const layerCountEl = body.querySelector('#yp-layer-count');
      const layerOpInput = body.querySelector('#yp-layer-opacity');
      const layerOpVal = body.querySelector('#yp-lop-val');
      const layersEl = body.querySelector('.yp-layers');
      const layerAddBtn = body.querySelector('[data-lact="add"]');
      const layerUpBtn = body.querySelector('[data-lact="up"]');
      const layerDownBtn = body.querySelector('[data-lact="down"]');
      const layerDelBtn = body.querySelector('[data-lact="del"]');

      function createLayer(name, fillHex = null) {
        layerSeq += 1;
        const c = document.createElement('canvas');
        c.width = CANVAS_W;
        c.height = CANVAS_H;
        const lctx = c.getContext('2d');
        if (fillHex) {
          lctx.fillStyle = fillHex;
          lctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }
        return {
          id: `layer_${layerSeq}`,
          name: name || `レイヤー ${layerSeq}`,
          visible: true,
          opacity: 1,
          canvas: c,
          ctx: lctx,
        };
      }

      function getActiveLayer() {
        return layers.find((l) => l.id === activeLayerId) || layers[layers.length - 1] || null;
      }

      function setColor(hex) {
        color = normalizeHex(hex, color);
        colorInput.value = color;
        colorHex.textContent = color.toUpperCase();
        body.querySelectorAll('.yp-swatch').forEach((s) => {
          const active = s.dataset.hex.toLowerCase() === color;
          s.classList.toggle('is-active', active);
          s.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function setTool(nextTool) {
        tool = nextTool;
        body.querySelectorAll('.yp-tool-btn').forEach((b) => {
          const active = b.dataset.tool === tool;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        overlayCanvas.style.cursor = tool === 'eyedropper' ? 'copy' : tool === 'fill' ? 'cell' : 'crosshair';
      }

      function setBrushSize(nextSize) {
        brushSize = clamp(Math.round(Number(nextSize) || 1), 1, 48);
        sizeInput.value = String(brushSize);
        sizeVal.textContent = `${brushSize} px`;
      }

      function updateHistoryButtons() {
        undoBtn.disabled = undoStack.length === 0;
        redoBtn.disabled = redoStack.length === 0;
      }

      function pushHistory(layerId, before, after) {
        undoStack.push({ layerId, before, after });
        if (undoStack.length > MAX_HISTORY) undoStack.shift();
        redoStack = [];
        updateHistoryButtons();
      }

      function composite() {
        viewCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        layers.forEach((l) => {
          if (!l.visible) return;
          viewCtx.save();
          viewCtx.globalAlpha = l.opacity;
          viewCtx.drawImage(l.canvas, 0, 0);
          viewCtx.restore();
        });
      }

      function drawSymmetryGuides() {
        if (symmetry === 'none') return;
        overlayCtx.save();
        overlayCtx.strokeStyle = 'rgba(6, 182, 212, 0.72)';
        overlayCtx.lineWidth = 1.5;
        overlayCtx.setLineDash([6, 5]);
        overlayCtx.beginPath();
        if (symmetry === 'h' || symmetry === 'quad') {
          overlayCtx.moveTo(CANVAS_W / 2, 0);
          overlayCtx.lineTo(CANVAS_W / 2, CANVAS_H);
        }
        if (symmetry === 'v' || symmetry === 'quad') {
          overlayCtx.moveTo(0, CANVAS_H / 2);
          overlayCtx.lineTo(CANVAS_W, CANVAS_H / 2);
        }
        overlayCtx.stroke();
        overlayCtx.restore();
      }

      function clearOverlay() {
        overlayCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        drawSymmetryGuides();
      }

      function updateLayerActionButtons() {
        const idx = layers.findIndex((l) => l.id === activeLayerId);
        layerAddBtn.disabled = layers.length >= MAX_LAYERS;
        layerUpBtn.disabled = idx < 0 || idx >= layers.length - 1;
        layerDownBtn.disabled = idx <= 0;
        layerDelBtn.disabled = layers.length <= 1 || idx < 0;
      }

      function renderLayersList() {
        layerCountEl.textContent = `レイヤー (${layers.length}/${MAX_LAYERS})`;
        const active = getActiveLayer();
        if (active) {
          const pct = Math.round(active.opacity * 100);
          layerOpInput.value = String(pct);
          layerOpVal.textContent = `${pct}%`;
        }
        updateLayerActionButtons();

        layersEl.innerHTML = [...layers]
          .reverse()
          .map(
            (l) => `
            <div class="yp-layer-item ${l.id === activeLayerId ? 'is-active' : ''}" data-lid="${esc(l.id)}">
              <button type="button" class="yp-layer-vis ${l.visible ? '' : 'is-off'}" data-vis="${esc(l.id)}" title="${l.visible ? '非表示にする' : '表示する'}" aria-label="${esc(l.name)}の表示切替" aria-pressed="${l.visible ? 'true' : 'false'}">
                ${
                  l.visible
                    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
                    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
                }
              </button>
              <span class="yp-layer-name">${esc(l.name)}</span>
              <span class="yp-layer-pct">${Math.round(l.opacity * 100)}%</span>
            </div>`
          )
          .join('');
      }

      function cancelActiveStroke() {
        drawing = false;
        drawingLayerId = null;
        beforeSnapshot = null;
        strokePts = [];
        lastErasePt = null;
        startPt = null;
        clearOverlay();
      }

      function initCanvas() {
        cancelActiveStroke();
        layerSeq = 0;
        layers = [
          createLayer('背景', '#ffffff'),
          createLayer('レイヤー 2', null),
        ];
        activeLayerId = layers[1].id;
        undoStack = [];
        redoStack = [];
        updateHistoryButtons();
        composite();
        clearOverlay();
        renderLayersList();
      }

      function getCanvasPoint(e) {
        const rect = overlayCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        return {
          x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
          y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
        };
      }

      function drawStrokeOnCtx(targetCtx, pts, isErase = false) {
        if (pts.length === 0) return;
        const isMarker = tool === 'marker';
        const lineW = isMarker ? brushSize * 1.8 : brushSize;

        targetCtx.save();
        if (isErase) {
          targetCtx.globalCompositeOperation = 'destination-out';
          targetCtx.globalAlpha = 1;
          targetCtx.strokeStyle = '#000';
          targetCtx.fillStyle = '#000';
        } else {
          targetCtx.globalCompositeOperation = 'source-over';
          targetCtx.globalAlpha = isMarker ? Math.min(0.45, opacity * 0.45) : opacity;
          targetCtx.strokeStyle = color;
          targetCtx.fillStyle = color;
        }
        targetCtx.lineWidth = lineW;
        targetCtx.lineCap = isMarker ? 'square' : 'round';
        targetCtx.lineJoin = 'round';

        const count = symVariantCount(symmetry);
        for (let v = 0; v < count; v++) {
          const [x0, y0] = transformSym(pts[0].x, pts[0].y, symmetry, v);
          if (pts.length === 1) {
            if (isMarker) {
              targetCtx.fillRect(x0 - lineW / 2, y0 - lineW / 2, lineW, lineW);
            } else {
              targetCtx.beginPath();
              targetCtx.arc(x0, y0, lineW / 2, 0, Math.PI * 2);
              targetCtx.fill();
            }
            continue;
          }
          targetCtx.beginPath();
          targetCtx.moveTo(x0, y0);
          for (let i = 1; i < pts.length; i++) {
            const [xi, yi] = transformSym(pts[i].x, pts[i].y, symmetry, v);
            targetCtx.lineTo(xi, yi);
          }
          targetCtx.stroke();
        }
        targetCtx.restore();
      }

      function drawShapeOnCtx(targetCtx, a, b) {
        targetCtx.save();
        targetCtx.strokeStyle = color;
        targetCtx.lineWidth = brushSize;
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.globalAlpha = opacity;

        const count = symVariantCount(symmetry);
        for (let v = 0; v < count; v++) {
          const [x1, y1] = transformSym(a.x, a.y, symmetry, v);
          const [x2, y2] = transformSym(b.x, b.y, symmetry, v);
          targetCtx.beginPath();
          if (tool === 'line') {
            targetCtx.moveTo(x1, y1);
            targetCtx.lineTo(x2, y2);
          } else if (tool === 'rect') {
            targetCtx.rect(x1, y1, x2 - x1, y2 - y1);
          } else if (tool === 'ellipse') {
            const cx = (x1 + x2) / 2;
            const cy = (y1 + y2) / 2;
            const rx = Math.abs(x2 - x1) / 2;
            const ry = Math.abs(y2 - y1) / 2;
            targetCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          }
          targetCtx.stroke();
        }
        targetCtx.restore();
      }

      function runUndo() {
        if (drawing || undoStack.length === 0) return;
        const entry = undoStack.pop();
        const layer = layers.find((l) => l.id === entry.layerId);
        if (layer) {
          layer.ctx.putImageData(entry.before, 0, 0);
          redoStack.push(entry);
          composite();
        }
        updateHistoryButtons();
      }

      function runRedo() {
        if (drawing || redoStack.length === 0) return;
        const entry = redoStack.pop();
        const layer = layers.find((l) => l.id === entry.layerId);
        if (layer) {
          layer.ctx.putImageData(entry.after, 0, 0);
          undoStack.push(entry);
          composite();
        }
        updateHistoryButtons();
      }

      function saveCanvasToStorage() {
        composite();
        let dataUrl = viewCanvas.toDataURL('image/png');
        let ok = storageSet(SAVE_KEY, { dataUrl, savedAt: Date.now() });
        if (!ok) {
          // PNG が容量超過の場合は白背景へ合成して JPEG 圧縮で再試行
          const tmp = document.createElement('canvas');
          tmp.width = CANVAS_W;
          tmp.height = CANVAS_H;
          const tctx = tmp.getContext('2d');
          tctx.fillStyle = '#ffffff';
          tctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          tctx.drawImage(viewCanvas, 0, 0);
          dataUrl = tmp.toDataURL('image/jpeg', 0.85);
          ok = storageSet(SAVE_KEY, { dataUrl, savedAt: Date.now() });
        }
        refreshLoadBtn();
        notifySafe(
          ok ? 'キャンバスを保存しました' : '保存に失敗しました',
          ok ? 'Settings のストレージ管理から確認できます' : '容量上限を超えました。PNG出力をご利用ください'
        );
      }

      function refreshLoadBtn() {
        loadBtn.hidden = !storageGet(SAVE_KEY, null);
      }

      // ===== ポインター操作 =====
      overlayCanvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || drawing) return;
        const pt = getCanvasPoint(e);
        if (!pt) return;

        if (tool === 'eyedropper') {
          const px = viewCtx.getImageData(
            clamp(Math.floor(pt.x), 0, CANVAS_W - 1),
            clamp(Math.floor(pt.y), 0, CANVAS_H - 1),
            1,
            1
          ).data;
          if (px[3] > 0) {
            setColor(rgbaToHex(px[0], px[1], px[2]));
            notifySafe('色を抽出しました', color.toUpperCase());
          }
          return;
        }

        const active = getActiveLayer();
        if (!active) return;

        if (!active.visible) {
          notifySafe('非表示レイヤーです', '目のアイコンで表示をオンにしてください');
          return;
        }

        if (tool === 'fill') {
          const before = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
          const rgba = hexToRgba(color, opacity);
          const changed = floodFillPoints(active.ctx, getSymmetryPoints(pt.x, pt.y, symmetry), rgba, 28);
          if (changed) {
            const after = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
            pushHistory(active.id, before, after);
            composite();
          }
          return;
        }

        drawing = true;
        drawingLayerId = active.id;
        startPt = pt;
        lastErasePt = pt;
        strokePts = [pt];
        beforeSnapshot = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
        try {
          overlayCanvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failures
        }

        if (tool === 'eraser') {
          drawStrokeOnCtx(active.ctx, [pt], true);
          composite();
        } else if (tool === 'brush' || tool === 'marker') {
          clearOverlay();
          drawStrokeOnCtx(overlayCtx, strokePts, false);
        }
      });

      overlayCanvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        const pt = getCanvasPoint(e);
        if (!pt) return;
        const active = layers.find((l) => l.id === drawingLayerId);
        if (!active) return;

        if (tool === 'eraser') {
          drawStrokeOnCtx(active.ctx, [lastErasePt, pt], true);
          lastErasePt = pt;
          composite();
        } else if (tool === 'brush' || tool === 'marker') {
          const prev = strokePts[strokePts.length - 1];
          if (Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.2) return;
          strokePts.push(pt);
          clearOverlay();
          drawStrokeOnCtx(overlayCtx, strokePts, false);
        } else if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
          clearOverlay();
          drawShapeOnCtx(overlayCtx, startPt, pt);
        }
      });

      const finishStroke = (e) => {
        if (!drawing) return;
        if (overlayCanvas.hasPointerCapture?.(e.pointerId)) {
          try {
            overlayCanvas.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        const pt = getCanvasPoint(e) || startPt;
        const active = layers.find((l) => l.id === drawingLayerId);
        if (active && beforeSnapshot && e.type !== 'pointercancel') {
          if (tool === 'brush' || tool === 'marker') {
            const last = strokePts[strokePts.length - 1];
            if (pt && (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 0.5)) {
              strokePts.push(pt);
            }
            drawStrokeOnCtx(active.ctx, strokePts, false);
          } else if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
            drawShapeOnCtx(active.ctx, startPt, pt);
          }
          const after = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
          pushHistory(active.id, beforeSnapshot, after);
          composite();
        } else if (active && beforeSnapshot && e.type === 'pointercancel' && tool === 'eraser') {
          active.ctx.putImageData(beforeSnapshot, 0, 0);
          composite();
        }
        cancelActiveStroke();
      };

      overlayCanvas.addEventListener('pointerup', finishStroke);
      overlayCanvas.addEventListener('pointercancel', finishStroke);

      // ===== UI イベント =====
      body.querySelectorAll('[data-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (drawing) cancelActiveStroke();
          setTool(btn.dataset.tool);
        });
      });
      body.querySelectorAll('[data-hex]').forEach((btn) => {
        btn.addEventListener('click', () => setColor(btn.dataset.hex));
      });
      colorInput.addEventListener('input', (e) => setColor(e.target.value));
      sizeInput.addEventListener('input', (e) => setBrushSize(e.target.value));
      opInput.addEventListener('input', (e) => {
        const pct = clamp(Number(e.target.value) || 10, 10, 100);
        opacity = pct / 100;
        opVal.textContent = `${pct}%`;
      });
      symSelect.addEventListener('change', (e) => {
        symmetry = e.target.value;
        if (!drawing) clearOverlay();
      });

      layerOpInput.addEventListener('input', (e) => {
        const active = getActiveLayer();
        if (!active) return;
        const pct = clamp(Number(e.target.value) || 0, 0, 100);
        active.opacity = pct / 100;
        layerOpVal.textContent = `${pct}%`;
        const pctEl = layersEl.querySelector(`.yp-layer-item[data-lid="${active.id}"] .yp-layer-pct`);
        if (pctEl) pctEl.textContent = `${pct}%`;
        composite();
      });

      // レイヤー一覧（イベント委譲）
      layersEl.addEventListener('click', (e) => {
        const visBtn = e.target.closest('[data-vis]');
        if (visBtn) {
          e.stopPropagation();
          const target = layers.find((l) => l.id === visBtn.dataset.vis);
          if (!target) return;
          target.visible = !target.visible;
          composite();
          renderLayersList();
          return;
        }
        const row = e.target.closest('.yp-layer-item');
        if (!row) return;
        if (drawing) return;
        activeLayerId = row.dataset.lid;
        renderLayersList();
      });

      body.querySelectorAll('[data-lact]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (drawing) return;
          const act = btn.dataset.lact;
          const idx = layers.findIndex((l) => l.id === activeLayerId);
          if (act === 'add') {
            if (layers.length >= MAX_LAYERS) {
              notifySafe('レイヤー上限です', `最大 ${MAX_LAYERS} 枚まで追加できます`);
              return;
            }
            const nl = createLayer();
            layers.push(nl);
            activeLayerId = nl.id;
          } else if (act === 'del') {
            if (layers.length <= 1 || idx < 0) return;
            const removedId = layers[idx].id;
            layers.splice(idx, 1);
            undoStack = undoStack.filter((h) => h.layerId !== removedId);
            redoStack = redoStack.filter((h) => h.layerId !== removedId);
            activeLayerId = layers[Math.max(0, idx - 1)].id;
            updateHistoryButtons();
          } else if (act === 'up' && idx >= 0 && idx < layers.length - 1) {
            [layers[idx], layers[idx + 1]] = [layers[idx + 1], layers[idx]];
          } else if (act === 'down' && idx > 0) {
            [layers[idx], layers[idx - 1]] = [layers[idx - 1], layers[idx]];
          }
          composite();
          renderLayersList();
        });
      });

      undoBtn.addEventListener('click', runUndo);
      redoBtn.addEventListener('click', runRedo);

      body.querySelector('[data-act="clear-layer"]').addEventListener('click', () => {
        if (drawing) return;
        const active = getActiveLayer();
        if (!active) return;
        const before = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
        if (isImageDataEmpty(before)) return;
        active.ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        const after = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
        pushHistory(active.id, before, after);
        composite();
      });

      resetBtn.addEventListener('click', () => {
        if (!confirmReset) {
          confirmReset = true;
          resetBtn.textContent = '本当に初期化？';
          resetBtn.classList.remove('is-danger');
          resetBtn.classList.add('is-confirm');
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            confirmReset = false;
            resetBtn.textContent = '新規';
            resetBtn.classList.remove('is-confirm');
            resetBtn.classList.add('is-danger');
          }, 3500);
          return;
        }
        clearTimeout(resetTimer);
        confirmReset = false;
        resetBtn.textContent = '新規';
        resetBtn.classList.remove('is-confirm');
        resetBtn.classList.add('is-danger');
        initCanvas();
      });

      body.querySelector('[data-act="save"]').addEventListener('click', saveCanvasToStorage);

      loadBtn.addEventListener('click', () => {
        const saved = storageGet(SAVE_KEY, null);
        if (!saved?.dataUrl) return;
        const img = new Image();
        img.onload = () => {
          if (closed) return;
          const active = getActiveLayer();
          if (!active) return;
          const before = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
          active.ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
          active.ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
          const after = active.ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
          pushHistory(active.id, before, after);
          composite();
          notifySafe('保存データを読み込みました', active.name);
        };
        img.onerror = () => {
          if (!closed) notifySafe('読込に失敗しました', '保存データが破損している可能性があります');
        };
        img.src = saved.dataUrl;
      });

      body.querySelector('[data-act="export"]').addEventListener('click', () => {
        composite();
        const a = document.createElement('a');
        a.href = viewCanvas.toDataURL('image/png');
        a.download = `yuito-paint-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        notifySafe('PNG を書き出しました', a.download);
      });

      const onKeyDown = (e) => {
        if (ctx?.winEl && !ctx.winEl.classList.contains('is-focused')) return;
        if (e.target.matches('input, select, textarea')) return;

        if (e.ctrlKey || e.metaKey) {
          const k = e.key.toLowerCase();
          if (k === 'z' && !e.shiftKey) {
            e.preventDefault();
            runUndo();
          } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
            e.preventDefault();
            runRedo();
          } else if (k === 's') {
            e.preventDefault();
            saveCanvasToStorage();
          }
        } else if (e.key === '[') {
          e.preventDefault();
          setBrushSize(brushSize - 2);
        } else if (e.key === ']') {
          e.preventDefault();
          setBrushSize(brushSize + 2);
        }
      };

      document.addEventListener('keydown', onKeyDown);
      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          clearTimeout(resetTimer);
          document.removeEventListener('keydown', onKeyDown);
        });
      }

      initCanvas();
      refreshLoadBtn();
    },
  });
})();