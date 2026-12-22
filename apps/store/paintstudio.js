/* ===== YuitoOS Store App: Paint & Image Editor ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  // 既存アプリと ID が被る場合は、ここ（と appstore.js の id/script）だけ変更すればOK
  const APP_ID = 'paintstudio';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const MAX_HISTORY = 25;
  const MAX_LAYERS = 12;

  const PALETTE = [
    '#000000', '#ffffff', '#64748b', '#ef4444', '#f97316', '#f59e0b',
    '#eab308', '#22c55e', '#10b981', '#06b6d4', '#0ea5e9', '#3b82f6',
    '#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e', '#78350f',
  ];

  const TOOLS = [
    { id: 'brush', icon: '✏️', label: 'ブラシ (B)' },
    { id: 'eraser', icon: '🧽', label: '消しゴム (E)' },
    { id: 'fill', icon: '🪣', label: '塗りつぶし (G)' },
    { id: 'line', icon: '╱', label: '直線 (L / Shiftで45°)' },
    { id: 'rect', icon: '▢', label: '四角形 (R / Shiftで正方形)' },
    { id: 'ellipse', icon: '◯', label: '円・楕円 (O / Shiftで正円)' },
    { id: 'text', icon: 'T', label: 'テキスト (T)' },
    { id: 'picker', icon: '💉', label: 'スポイト (I)' },
  ];

  const SIZE_PRESETS = [
    [720, 480],
    [1024, 768],
    [1280, 720],
    [1080, 1080],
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

  function normalizeHex(hex, fallback = '#000000') {
    const raw = String(hex ?? '').trim();
    const m3 = raw.match(/^#?([0-9a-f]{3})$/i);
    if (m3) return `#${m3[1].split('').map((c) => c + c).join('').toLowerCase()}`;
    const m6 = raw.match(/^#?([0-9a-f]{6})$/i);
    if (m6) return `#${m6[1].toLowerCase()}`;
    return fallback;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ypnt-app, .ypnt-app * {
        box-sizing: border-box;
      }
      .ypnt-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .ypnt-btn,
      .ypnt-select,
      .ypnt-tool-btn,
      .ypnt-mini-btn,
      .ypnt-swatch,
      .ypnt-input,
      .ypnt-textarea {
        font-family: inherit;
      }
      .ypnt-btn:focus-visible,
      .ypnt-select:focus-visible,
      .ypnt-tool-btn:focus-visible,
      .ypnt-mini-btn:focus-visible,
      .ypnt-swatch:focus-visible,
      .ypnt-color-input:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      /* 上部メニュー＆オプションバー */
      .ypnt-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ypnt-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 7px;
        border-right: 1px solid var(--border);
      }
      .ypnt-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .ypnt-btn {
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
      .ypnt-btn[hidden] {
        display: none;
      }
      .ypnt-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ypnt-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .ypnt-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        color: #fff;
      }
      .ypnt-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ypnt-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ypnt-select {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 7px;
        font-size: 11px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
      }
      .ypnt-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ypnt-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ypnt-lbl {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ypnt-range {
        width: 72px;
        accent-color: #ec4899;
        cursor: pointer;
      }
      .ypnt-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* ワークスペース */
      .ypnt-work {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      /* 左ツールバー */
      .ypnt-tools {
        width: 48px;
        flex-shrink: 0;
        padding: 8px 6px;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        overflow-y: auto;
      }
      .ypnt-tool-btn {
        width: 34px;
        height: 34px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: var(--text);
        font-size: 15px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background 0.1s ease, border-color 0.1s ease;
      }
      .ypnt-tool-btn:hover {
        background: var(--hover);
      }
      .ypnt-tool-btn.is-active {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        color: #fff;
        box-shadow: 0 4px 12px rgba(236, 72, 153, 0.35);
      }
      .ypnt-color-box {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .ypnt-color-input {
        width: 32px;
        height: 32px;
        padding: 0;
        border: 2px solid var(--border-strong);
        border-radius: 8px;
        background: transparent;
        cursor: pointer;
      }
      /* 中央キャンバスエリア */
      .ypnt-stage {
        flex: 1;
        min-width: 0;
        min-height: 0;
        overflow: auto;
        background: radial-gradient(circle at 50% 40%, rgba(148, 163, 184, 0.14), rgba(15, 23, 42, 0.25));
        display: flex;
        padding: 20px;
      }
      .ypnt-canvas-frame {
        position: relative;
        margin: auto;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.38);
        border: 1px solid rgba(255, 255, 255, 0.16);
        background-color: #ffffff;
        background-image: conic-gradient(
          #d1d5db 90deg,
          #f8fafc 90deg 180deg,
          #d1d5db 180deg 270deg,
          #f8fafc 270deg
        );
        background-size: 16px 16px;
        flex-shrink: 0;
        line-height: 0;
      }
      .ypnt-display-canvas {
        display: block;
        touch-action: none;
        cursor: crosshair;
        image-rendering: auto;
      }
      .ypnt-display-canvas.is-picker {
        cursor: copy;
      }
      .ypnt-display-canvas.is-text {
        cursor: text;
      }
      .ypnt-display-canvas.is-fill {
        cursor: cell;
      }
      /* 右パネル（パレット＆レイヤー＆フィルター） */
      .ypnt-right {
        width: 214px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-left: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow-y: auto;
      }
      @container (max-width: 680px) {
        .ypnt-right {
          width: 172px;
        }
      }
      @media (max-width: 680px) {
        .ypnt-right {
          width: 172px;
        }
      }
      .ypnt-sec {
        padding: 9px 10px;
        border-bottom: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ypnt-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--text-muted);
      }
      .ypnt-palette {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 5px;
      }
      .ypnt-swatch {
        width: 100%;
        aspect-ratio: 1;
        border-radius: 6px;
        border: 1.5px solid rgba(148, 163, 184, 0.4);
        cursor: pointer;
        padding: 0;
      }
      .ypnt-swatch.is-sel {
        border-color: #fff;
        box-shadow: 0 0 0 2px #ec4899;
      }
      .ypnt-layer-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 190px;
        overflow-y: auto;
      }
      .ypnt-layer-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 7px;
        border-radius: 8px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        cursor: pointer;
      }
      .ypnt-layer-item.is-active {
        border-color: #ec4899;
        background: rgba(236, 72, 153, 0.16);
      }
      .ypnt-layer-name {
        flex: 1;
        min-width: 0;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ypnt-mini-btn {
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--input-bg);
        color: var(--text);
        width: 22px;
        height: 22px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }
      .ypnt-mini-btn:hover:not(:disabled) {
        background: var(--hover);
      }
      .ypnt-mini-btn:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .ypnt-filter-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 4px;
      }
      /* ステータスバー */
      .ypnt-status {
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
      }
      .ypnt-drop-overlay {
        position: absolute;
        inset: 8px;
        z-index: 25;
        border-radius: 14px;
        border: 2px dashed #ec4899;
        background: rgba(15, 23, 42, 0.8);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        color: #fff;
        font-size: 14px;
        font-weight: 800;
        pointer-events: none;
      }
      .ypnt-drop-overlay[hidden] {
        display: none;
      }
      /* アプリ内モーダル */
      .ypnt-modal-backdrop {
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
      .ypnt-modal-backdrop[hidden] {
        display: none;
      }
      .ypnt-modal {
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
      [data-theme="light"] .ypnt-modal {
        background: var(--window-bg, #ffffff);
      }
      .ypnt-modal-title {
        font-size: 13px;
        font-weight: 800;
      }
      .ypnt-modal-desc {
        font-size: 11px;
        color: var(--text-muted);
      }
      .ypnt-input,
      .ypnt-textarea {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        outline: none;
      }
      .ypnt-input:focus,
      .ypnt-textarea:focus {
        border-color: #ec4899;
      }
      .ypnt-textarea {
        resize: vertical;
        min-height: 68px;
      }
      .ypnt-size-grid {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 6px;
      }
      .ypnt-preset-row {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .ypnt-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
        margin-top: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  function hexToRgba(hex, alpha01 = 1) {
    const clean = normalizeHex(hex, '#000000').slice(1);
    const num = parseInt(clean, 16) || 0;
    return [
      (num >> 16) & 255,
      (num >> 8) & 255,
      num & 255,
      Math.round(clamp(alpha01, 0, 1) * 255),
    ];
  }

  function rgbToHex(r, g, b) {
    const to2 = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return `#${to2(r)}${to2(g)}${to2(b)}`;
  }

  function makeLayerCanvas(w, h, fillBg = '') {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    if (fillBg) {
      const c = cv.getContext('2d');
      c.fillStyle = fillBg;
      c.fillRect(0, 0, w, h);
    }
    return cv;
  }

  // スキャンライン型フラッドフィル（source-over アルファ合成＆透明領域対応）
  function floodFillCanvas(canvas, startX, startY, fillRgba, tolerance = 28) {
    const w = canvas.width;
    const h = canvas.height;
    const sx = Math.floor(startX);
    const sy = Math.floor(startY);
    if (sx < 0 || sx >= w || sy < 0 || sy >= h) return false;

    const [fr, fg, fb, fa] = fillRgba;
    const srcA = fa / 255;
    if (srcA <= 0) return false;

    const c = canvas.getContext('2d', { willReadFrequently: true });
    const img = c.getImageData(0, 0, w, h);
    const data = img.data;
    const startOff = (sy * w + sx) * 4;
    const tr = data[startOff];
    const tg = data[startOff + 1];
    const tb = data[startOff + 2];
    const ta = data[startOff + 3];

    if (srcA >= 1 && tr === fr && tg === fg && tb === fb && ta === 255) return false;

    const matches = (idx) => {
      const da = data[idx + 3];
      if (ta === 0 && da === 0) return true;
      return (
        Math.abs(data[idx] - tr) <= tolerance &&
        Math.abs(data[idx + 1] - tg) <= tolerance &&
        Math.abs(data[idx + 2] - tb) <= tolerance &&
        Math.abs(da - ta) <= tolerance
      );
    };

    const visited = new Uint8Array(w * h);
    const stack = [[sx, sy]];
    let changed = false;

    while (stack.length > 0) {
      const [x0, y] = stack.pop();
      let x = x0;
      while (x >= 0 && !visited[y * w + x] && matches((y * w + x) * 4)) x--;
      x++;
      let spanUp = false;
      let spanDown = false;
      while (x < w && !visited[y * w + x] && matches((y * w + x) * 4)) {
        const p = y * w + x;
        visited[p] = 1;
        const off = p * 4;
        if (srcA >= 1) {
          data[off] = fr;
          data[off + 1] = fg;
          data[off + 2] = fb;
          data[off + 3] = 255;
        } else {
          const dstA = data[off + 3] / 255;
          const outA = srcA + dstA * (1 - srcA);
          data[off] = Math.round((fr * srcA + data[off] * dstA * (1 - srcA)) / outA);
          data[off + 1] = Math.round((fg * srcA + data[off + 1] * dstA * (1 - srcA)) / outA);
          data[off + 2] = Math.round((fb * srcA + data[off + 2] * dstA * (1 - srcA)) / outA);
          data[off + 3] = Math.round(outA * 255);
        }
        changed = true;

        if (y > 0) {
          const up = (y - 1) * w + x;
          const upMatch = !visited[up] && matches(up * 4);
          if (!spanUp && upMatch) {
            stack.push([x, y - 1]);
            spanUp = true;
          } else if (spanUp && !upMatch) {
            spanUp = false;
          }
        }
        if (y < h - 1) {
          const dn = (y + 1) * w + x;
          const dnMatch = !visited[dn] && matches(dn * 4);
          if (!spanDown && dnMatch) {
            stack.push([x, y + 1]);
            spanDown = true;
          } else if (spanDown && !dnMatch) {
            spanDown = false;
          }
        }
        x++;
      }
    }

    if (changed) c.putImageData(img, 0, 0);
    return changed;
  }

  function constrainShapePoint(kind, p0, p1, shiftKey) {
    if (!shiftKey) return p1;
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    if (kind === 'line') {
      const len = Math.hypot(dx, dy);
      const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
      return { x: p0.x + Math.cos(ang) * len, y: p0.y + Math.sin(ang) * len };
    }
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    return {
      x: p0.x + (dx >= 0 ? side : -side),
      y: p0.y + (dy >= 0 ? side : -side),
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ペイントスタジオ',
    description: 'マルチレイヤー・図形・塗りつぶし・画像フィルター・PNG/JPG出力に対応した画像編集アプリ',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
    accent: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    width: 920,
    height: 640,
    minWidth: 560,
    minHeight: 440,
    order: 290,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let canvasW = 720;
      let canvasH = 480;
      let zoom = 1;
      let tool = 'brush';
      let prevTool = 'brush';
      let color = '#0ea5e9';
      let brushSize = 8;
      let brushOpacity = 1;
      let shapeFilled = false;

      let layerSeq = 1;
      let layers = [
        { id: 'ly_bg', name: '背景', isBg: true, visible: true, opacity: 1, canvas: makeLayerCanvas(canvasW, canvasH, '#ffffff') },
        { id: 'ly_1', name: 'レイヤー 1', isBg: false, visible: true, opacity: 1, canvas: makeLayerCanvas(canvasW, canvasH) },
      ];
      let activeLayerId = 'ly_1';

      // Undo / Redo 履歴
      let history = [];
      let historyIdx = -1;

      // 描画中ステート
      let isDrawing = false;
      let drawingLayerId = null;
      let startPt = null;
      let lastPt = null;
      let previewCanvas = makeLayerCanvas(canvasW, canvasH);
      let beforeLayerCanvas = makeLayerCanvas(canvasW, canvasH);
      let lyOpStartVal = 1;
      let dragCounter = 0;

      body.innerHTML = `
        <div class="ypnt-app" tabindex="0">
          <header class="ypnt-top">
            <div class="ypnt-grp">
              <button type="button" class="ypnt-btn" id="ypnt-undo" title="元に戻す (Ctrl+Z)" disabled>↶ 戻す</button>
              <button type="button" class="ypnt-btn" id="ypnt-redo" title="やり直す (Ctrl+Y)" disabled>↷ 進む</button>
            </div>

            <div class="ypnt-grp">
              <label class="ypnt-lbl">太さ
                <input type="range" class="ypnt-range" id="ypnt-size" min="1" max="64" value="${brushSize}" aria-label="ブラシの太さ" />
                <span class="ypnt-mono" id="ypnt-size-val">${brushSize}px</span>
              </label>
              <label class="ypnt-lbl">不透明度
                <input type="range" class="ypnt-range" id="ypnt-alpha" min="10" max="100" value="100" aria-label="描画の不透明度" />
                <span class="ypnt-mono" id="ypnt-alpha-val">100%</span>
              </label>
              <button type="button" class="ypnt-btn" id="ypnt-fill-mode" title="四角形・円の塗りつぶし切替" aria-pressed="false">枠線のみ</button>
            </div>

            <div class="ypnt-grp">
              <select class="ypnt-select" id="ypnt-zoom" title="表示倍率" aria-label="表示倍率">
                <option value="0.5">50%</option>
                <option value="0.75">75%</option>
                <option value="1" selected>100%</option>
                <option value="1.5">150%</option>
                <option value="2">200%</option>
              </select>
              <button type="button" class="ypnt-btn" id="ypnt-resize">サイズ変更</button>
              <button type="button" class="ypnt-btn" id="ypnt-clear-layer">レイヤー消去</button>
            </div>

            <div class="ypnt-grp" style="margin-left:auto">
              <button type="button" class="ypnt-btn" id="ypnt-import">📂 画像読込</button>
              <input type="file" id="ypnt-file-input" accept="image/*" multiple hidden />
              <button type="button" class="ypnt-btn is-primary" id="ypnt-export-png">PNG保存</button>
              <button type="button" class="ypnt-btn" id="ypnt-export-jpg">JPG</button>
            </div>
          </header>

          <div class="ypnt-work">
            <aside class="ypnt-tools" id="ypnt-tools" role="toolbar" aria-label="描画ツール">
              ${TOOLS.map(
                (t) =>
                  `<button type="button" class="ypnt-tool-btn${t.id === tool ? ' is-active' : ''}" data-tool="${t.id}" title="${esc(t.label)}" aria-label="${esc(t.label)}" aria-pressed="${t.id === tool ? 'true' : 'false'}">${t.icon}</button>`
              ).join('')}
              <div class="ypnt-color-box">
                <input type="color" class="ypnt-color-input" id="ypnt-color" value="${color}" title="描画色を選択" aria-label="描画色を選択" />
                <span class="ypnt-mono" id="ypnt-color-hex" style="font-size:9px;color:var(--text-muted)">${color}</span>
              </div>
            </aside>

            <main class="ypnt-stage" id="ypnt-stage">
              <div class="ypnt-canvas-frame" id="ypnt-frame">
                <canvas class="ypnt-display-canvas" id="ypnt-display"></canvas>
              </div>
            </main>

            <aside class="ypnt-right">
              <section class="ypnt-sec">
                <div class="ypnt-sec-head"><span>カラーパレット</span></div>
                <div class="ypnt-palette" id="ypnt-palette"></div>
              </section>

              <section class="ypnt-sec">
                <div class="ypnt-sec-head">
                  <span id="ypnt-ly-head">レイヤー (2/${MAX_LAYERS})</span>
                  <div style="display:flex;gap:3px">
                    <button type="button" class="ypnt-mini-btn" id="ypnt-ly-add" title="新規レイヤー" aria-label="新規レイヤー">＋</button>
                    <button type="button" class="ypnt-mini-btn" id="ypnt-ly-dup" title="レイヤー複製" aria-label="レイヤー複製">⧉</button>
                    <button type="button" class="ypnt-mini-btn" id="ypnt-ly-up" title="上へ移動" aria-label="上へ移動">↑</button>
                    <button type="button" class="ypnt-mini-btn" id="ypnt-ly-dn" title="下へ移動" aria-label="下へ移動">↓</button>
                    <button type="button" class="ypnt-mini-btn" id="ypnt-ly-del" title="削除" aria-label="レイヤー削除">×</button>
                  </div>
                </div>
                <label class="ypnt-lbl" style="justify-content:space-between">
                  <span>レイヤー不透明度</span>
                  <span class="ypnt-mono" id="ypnt-ly-op-val">100%</span>
                </label>
                <input type="range" class="ypnt-range" id="ypnt-ly-op" style="width:100%" min="0" max="100" value="100" aria-label="レイヤー不透明度" />
                <div class="ypnt-layer-list" id="ypnt-layers"></div>
                <button type="button" class="ypnt-btn" id="ypnt-ly-merge" style="width:100%;font-size:10.5px">全レイヤーを1枚に結合</button>
              </section>

              <section class="ypnt-sec">
                <div class="ypnt-sec-head"><span>フィルター＆変形</span></div>
                <div class="ypnt-filter-grid" id="ypnt-filters">
                  <button type="button" class="ypnt-btn" data-filter="grayscale">白黒</button>
                  <button type="button" class="ypnt-btn" data-filter="sepia">セピア</button>
                  <button type="button" class="ypnt-btn" data-filter="invert">色反転</button>
                  <button type="button" class="ypnt-btn" data-filter="bright">明るく</button>
                  <button type="button" class="ypnt-btn" data-filter="contrast">くっきり</button>
                  <button type="button" class="ypnt-btn" data-filter="blur">ぼかし</button>
                  <button type="button" class="ypnt-btn" data-filter="flipH">左右反転</button>
                  <button type="button" class="ypnt-btn" data-filter="flipV">上下反転</button>
                </div>
              </section>
            </aside>
          </div>

          <footer class="ypnt-status">
            <span id="ypnt-status-tool">ツール: ブラシ (B)</span>
            <span class="ypnt-mono" id="ypnt-status-coord">X: 0, Y: 0</span>
            <span class="ypnt-mono" id="ypnt-status-size">${canvasW} × ${canvasH} px (${Math.round(zoom * 100)}%)</span>
          </footer>

          <div class="ypnt-drop-overlay" id="ypnt-drop-overlay" hidden>
            <div>🖼 画像をドロップして新規レイヤーに追加</div>
          </div>

          <div class="ypnt-modal-backdrop" id="ypnt-modal-backdrop" hidden>
            <div class="ypnt-modal" id="ypnt-modal" role="dialog" aria-modal="true"></div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ypnt-app');
      const undoBtn = body.querySelector('#ypnt-undo');
      const redoBtn = body.querySelector('#ypnt-redo');
      const sizeEl = body.querySelector('#ypnt-size');
      const sizeValEl = body.querySelector('#ypnt-size-val');
      const alphaEl = body.querySelector('#ypnt-alpha');
      const alphaValEl = body.querySelector('#ypnt-alpha-val');
      const fillModeBtn = body.querySelector('#ypnt-fill-mode');
      const zoomEl = body.querySelector('#ypnt-zoom');
      const fileInputEl = body.querySelector('#ypnt-file-input');
      const colorEl = body.querySelector('#ypnt-color');
      const colorHexEl = body.querySelector('#ypnt-color-hex');
      const displayCanvas = body.querySelector('#ypnt-display');
      const displayCtx = displayCanvas.getContext('2d', { willReadFrequently: true });
      const paletteEl = body.querySelector('#ypnt-palette');
      const layersEl = body.querySelector('#ypnt-layers');
      const lyHeadEl = body.querySelector('#ypnt-ly-head');
      const lyAddBtn = body.querySelector('#ypnt-ly-add');
      const lyDupBtn = body.querySelector('#ypnt-ly-dup');
      const lyUpBtn = body.querySelector('#ypnt-ly-up');
      const lyDnBtn = body.querySelector('#ypnt-ly-dn');
      const lyDelBtn = body.querySelector('#ypnt-ly-del');
      const lyMergeBtn = body.querySelector('#ypnt-ly-merge');
      const lyOpEl = body.querySelector('#ypnt-ly-op');
      const lyOpValEl = body.querySelector('#ypnt-ly-op-val');
      const statusToolEl = body.querySelector('#ypnt-status-tool');
      const statusCoordEl = body.querySelector('#ypnt-status-coord');
      const statusSizeEl = body.querySelector('#ypnt-status-size');
      const dropOverlay = body.querySelector('#ypnt-drop-overlay');
      const modalBackdrop = body.querySelector('#ypnt-modal-backdrop');
      const modalBox = body.querySelector('#ypnt-modal');

      function getActiveLayer() {
        return layers.find((l) => l.id === activeLayerId) || layers[layers.length - 1] || null;
      }

      // ===== アプリ内モーダル =====
      function closeModal() {
        modalBackdrop.hidden = true;
        modalBox.innerHTML = '';
      }

      function openTextModal(pt) {
        const defaultSize = clamp(Math.max(16, brushSize * 3), 12, 96);
        modalBox.innerHTML = `
          <div class="ypnt-modal-title">テキストを配置</div>
          <textarea class="ypnt-textarea" id="ypnt-m-text" placeholder="配置する文字を入力（改行対応）...">YuitoOS</textarea>
          <label class="ypnt-lbl" style="justify-content:space-between;width:100%">
            <span>文字サイズ</span>
            <span class="ypnt-mono" id="ypnt-m-fsize-val">${defaultSize}px</span>
          </label>
          <input type="range" class="ypnt-range" id="ypnt-m-fsize" style="width:100%" min="12" max="96" value="${defaultSize}" />
          <div class="ypnt-modal-actions">
            <button type="button" class="ypnt-btn" id="ypnt-m-cancel">キャンセル</button>
            <button type="button" class="ypnt-btn is-primary" id="ypnt-m-ok">配置</button>
          </div>
        `;
        modalBackdrop.hidden = false;
        const ta = modalBox.querySelector('#ypnt-m-text');
        const fsInp = modalBox.querySelector('#ypnt-m-fsize');
        const fsVal = modalBox.querySelector('#ypnt-m-fsize-val');

        fsInp.addEventListener('input', () => {
          fsVal.textContent = `${fsInp.value}px`;
        });
        const submit = () => {
          const txt = ta.value;
          if (!txt.trim()) {
            closeModal();
            return;
          }
          const ly = getActiveLayer();
          if (!ly) {
            closeModal();
            return;
          }
          const fontPx = clamp(Number(fsInp.value) || defaultSize, 12, 96);
          const c = ly.canvas.getContext('2d');
          c.save();
          c.globalAlpha = brushOpacity;
          c.fillStyle = color;
          c.font = `700 ${fontPx}px "Segoe UI", "Hiragino Sans", sans-serif`;
          c.textBaseline = 'middle';
          const lines = txt.split(/\r?\n/);
          const lineH = fontPx * 1.25;
          lines.forEach((line, idx) => {
            c.fillText(line, pt.x, pt.y + idx * lineH);
          });
          c.restore();
          composite();
          pushHistory();
          closeModal();
        };
        modalBox.querySelector('#ypnt-m-cancel').addEventListener('click', closeModal);
        modalBox.querySelector('#ypnt-m-ok').addEventListener('click', submit);
        ta.addEventListener('keydown', (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });
        ta.focus();
        ta.select();
      }

      function openResizeModal() {
        modalBox.innerHTML = `
          <div class="ypnt-modal-title">キャンバスサイズ変更</div>
          <div class="ypnt-modal-desc">64 〜 2400 px の範囲で指定できます。</div>
          <div class="ypnt-size-grid">
            <input type="number" class="ypnt-input ypnt-mono" id="ypnt-m-w" min="64" max="2400" value="${canvasW}" aria-label="幅" />
            <span style="color:var(--text-muted);font-weight:700">×</span>
            <input type="number" class="ypnt-input ypnt-mono" id="ypnt-m-h" min="64" max="2400" value="${canvasH}" aria-label="高さ" />
          </div>
          <div class="ypnt-preset-row">
            ${SIZE_PRESETS.map(
              ([pw, ph]) =>
                `<button type="button" class="ypnt-btn" data-sp="${pw}x${ph}" style="font-size:10px;padding:3px 7px">${pw}×${ph}</button>`
            ).join('')}
          </div>
          <div class="ypnt-modal-actions">
            <button type="button" class="ypnt-btn" id="ypnt-m-cancel">キャンセル</button>
            <button type="button" class="ypnt-btn is-primary" id="ypnt-m-ok">変更</button>
          </div>
        `;
        modalBackdrop.hidden = false;
        const wInp = modalBox.querySelector('#ypnt-m-w');
        const hInp = modalBox.querySelector('#ypnt-m-h');

        modalBox.querySelectorAll('[data-sp]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [pw, ph] = btn.dataset.sp.split('x');
            wInp.value = pw;
            hInp.value = ph;
          });
        });

        const submit = () => {
          const nw = clamp(Math.round(Number(wInp.value) || canvasW), 64, 2400);
          const nh = clamp(Math.round(Number(hInp.value) || canvasH), 64, 2400);
          if (nw === canvasW && nh === canvasH) {
            closeModal();
            return;
          }
          canvasW = nw;
          canvasH = nh;
          layers.forEach((ly) => {
            const nextCv = makeLayerCanvas(nw, nh, ly.isBg ? '#ffffff' : '');
            nextCv.getContext('2d').drawImage(ly.canvas, 0, 0);
            ly.canvas = nextCv;
          });
          previewCanvas = makeLayerCanvas(nw, nh);
          beforeLayerCanvas = makeLayerCanvas(nw, nh);
          syncCanvasSize();
          composite();
          pushHistory();
          closeModal();
        };

        modalBox.querySelector('#ypnt-m-cancel').addEventListener('click', closeModal);
        modalBox.querySelector('#ypnt-m-ok').addEventListener('click', submit);
        [wInp, hInp].forEach((el) => {
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          });
        });
        wInp.focus();
        wInp.select();
      }

      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });

      // ===== 履歴スナップショット =====
      function cloneLayer(l) {
        const cv = makeLayerCanvas(l.canvas.width, l.canvas.height);
        cv.getContext('2d').drawImage(l.canvas, 0, 0);
        return {
          id: l.id,
          name: l.name,
          isBg: Boolean(l.isBg),
          visible: l.visible,
          opacity: l.opacity,
          canvas: cv,
        };
      }

      function pushHistory() {
        history = history.slice(0, historyIdx + 1);
        history.push({
          w: canvasW,
          h: canvasH,
          activeLayerId,
          layers: layers.map(cloneLayer),
        });
        if (history.length > MAX_HISTORY) {
          history.shift();
        }
        historyIdx = history.length - 1;
        updateHistoryBtns();
      }

      function restoreSnapshot(snap) {
        if (!snap) return;
        canvasW = snap.w;
        canvasH = snap.h;
        layers = snap.layers.map(cloneLayer);
        activeLayerId = layers.some((l) => l.id === snap.activeLayerId)
          ? snap.activeLayerId
          : layers[layers.length - 1].id;
        previewCanvas = makeLayerCanvas(canvasW, canvasH);
        beforeLayerCanvas = makeLayerCanvas(canvasW, canvasH);
        syncCanvasSize();
        renderLayersPanel();
        composite();
        updateHistoryBtns();
      }

      function updateHistoryBtns() {
        undoBtn.disabled = historyIdx <= 0;
        redoBtn.disabled = historyIdx >= history.length - 1;
      }

      // ===== 合成＆サイズ反映 =====
      function syncCanvasSize() {
        displayCanvas.width = canvasW;
        displayCanvas.height = canvasH;
        displayCanvas.style.width = `${Math.round(canvasW * zoom)}px`;
        displayCanvas.style.height = `${Math.round(canvasH * zoom)}px`;
        statusSizeEl.textContent = `${canvasW} × ${canvasH} px (${Math.round(zoom * 100)}%)`;
      }

      function composite() {
        displayCtx.clearRect(0, 0, canvasW, canvasH);
        for (const ly of layers) {
          if (!ly.visible) continue;
          displayCtx.save();
          displayCtx.globalAlpha = ly.opacity;
          displayCtx.drawImage(ly.canvas, 0, 0);
          displayCtx.restore();
        }
      }

      function applyPreviewToLayer(ly) {
        if (!ly) return;
        const lc = ly.canvas.getContext('2d');
        lc.save();
        lc.clearRect(0, 0, canvasW, canvasH);
        lc.globalCompositeOperation = 'source-over';
        lc.globalAlpha = 1;
        lc.drawImage(beforeLayerCanvas, 0, 0);
        lc.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
        lc.globalAlpha = brushOpacity;
        lc.drawImage(previewCanvas, 0, 0);
        lc.restore();
      }

      function cancelDrawing() {
        if (!isDrawing) return;
        const ly = layers.find((l) => l.id === drawingLayerId);
        if (ly) {
          const lc = ly.canvas.getContext('2d');
          lc.clearRect(0, 0, canvasW, canvasH);
          lc.drawImage(beforeLayerCanvas, 0, 0);
        }
        previewCanvas.getContext('2d').clearRect(0, 0, canvasW, canvasH);
        isDrawing = false;
        drawingLayerId = null;
        startPt = null;
        lastPt = null;
        composite();
      }

      // ===== UI 描画 =====
      function setColor(hex) {
        color = normalizeHex(hex, color);
        colorEl.value = color;
        colorHexEl.textContent = color;
        paletteEl.querySelectorAll('.ypnt-swatch').forEach((s) => {
          const active = s.dataset.color.toLowerCase() === color;
          s.classList.toggle('is-sel', active);
          s.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function renderPalette() {
        paletteEl.innerHTML = PALETTE.map(
          (c) =>
            `<button type="button" class="ypnt-swatch${c.toLowerCase() === color.toLowerCase() ? ' is-sel' : ''}" style="background:${c}" data-color="${c}" title="${c}" aria-label="${c}" aria-pressed="${c.toLowerCase() === color.toLowerCase() ? 'true' : 'false'}"></button>`
        ).join('');
      }

      function setTool(next) {
        if (isDrawing) cancelDrawing();
        if (tool !== 'picker') prevTool = tool;
        tool = next;
        body.querySelectorAll('[data-tool]').forEach((b) => {
          const active = b.dataset.tool === tool;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        displayCanvas.classList.toggle('is-picker', tool === 'picker');
        displayCanvas.classList.toggle('is-text', tool === 'text');
        displayCanvas.classList.toggle('is-fill', tool === 'fill');
        const info = TOOLS.find((t) => t.id === tool);
        statusToolEl.textContent = `ツール: ${info ? info.label : tool}`;
      }

      function setBrushSize(nextSize) {
        brushSize = clamp(Math.round(Number(nextSize) || 1), 1, 64);
        sizeEl.value = String(brushSize);
        sizeValEl.textContent = `${brushSize}px`;
      }

      function updateLayerButtons() {
        const idx = layers.findIndex((l) => l.id === activeLayerId);
        lyHeadEl.textContent = `レイヤー (${layers.length}/${MAX_LAYERS})`;
        lyAddBtn.disabled = layers.length >= MAX_LAYERS;
        lyDupBtn.disabled = layers.length >= MAX_LAYERS || idx < 0;
        lyUpBtn.disabled = idx < 0 || idx >= layers.length - 1;
        lyDnBtn.disabled = idx <= 0;
        lyDelBtn.disabled = layers.length <= 1 || idx < 0;
        lyMergeBtn.disabled = layers.length <= 1;
      }

      function renderLayersPanel() {
        const active = getActiveLayer();
        if (active) {
          const pct = Math.round(active.opacity * 100);
          lyOpEl.value = String(pct);
          lyOpValEl.textContent = `${pct}%`;
        }
        updateLayerButtons();
        // 上のレイヤーをリスト上部に表示
        layersEl.innerHTML = [...layers]
          .reverse()
          .map(
            (ly) => `
          <div class="ypnt-layer-item${ly.id === activeLayerId ? ' is-active' : ''}" data-layer-id="${esc(ly.id)}">
            <button type="button" class="ypnt-mini-btn" data-ly-vis="${esc(ly.id)}" title="${ly.visible ? '非表示にする' : '表示する'}" aria-label="${esc(ly.name)}の表示切替" aria-pressed="${ly.visible ? 'true' : 'false'}">${ly.visible ? '👁' : '✕'}</button>
            <span class="ypnt-layer-name" title="${esc(ly.name)}">${esc(ly.name)}</span>
            <span class="ypnt-mono ypnt-layer-pct" style="font-size:10px;color:var(--text-muted)">${Math.round(ly.opacity * 100)}%</span>
          </div>
        `
          )
          .join('');
      }

      // ===== 座標変換 =====
      function getCanvasPoint(e) {
        const rect = displayCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const x = ((e.clientX - rect.left) / rect.width) * canvasW;
        const y = ((e.clientY - rect.top) / rect.height) * canvasH;
        return { x, y };
      }

      function drawShapeOn(targetCtx, kind, p0, p1) {
        targetCtx.save();
        targetCtx.globalAlpha = 1;
        targetCtx.strokeStyle = color;
        targetCtx.fillStyle = color;
        targetCtx.lineWidth = brushSize;
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';

        if (kind === 'line') {
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();
        } else if (kind === 'rect') {
          const x = Math.min(p0.x, p1.x);
          const y = Math.min(p0.y, p1.y);
          const w = Math.abs(p1.x - p0.x);
          const h = Math.abs(p1.y - p0.y);
          if (shapeFilled) targetCtx.fillRect(x, y, w, h);
          else targetCtx.strokeRect(x, y, w, h);
        } else if (kind === 'ellipse') {
          const cx = (p0.x + p1.x) / 2;
          const cy = (p0.y + p1.y) / 2;
          const rx = Math.abs(p1.x - p0.x) / 2;
          const ry = Math.abs(p1.y - p0.y) / 2;
          targetCtx.beginPath();
          targetCtx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
          if (shapeFilled) targetCtx.fill();
          else targetCtx.stroke();
        }
        targetCtx.restore();
      }

      // ===== ポインター描画 =====
      displayCanvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || isDrawing) return;
        const pt = getCanvasPoint(e);
        if (!pt) return;
        const ly = getActiveLayer();
        if (!ly) return;

        if (tool === 'picker') {
          const px = displayCtx.getImageData(
            clamp(Math.floor(pt.x), 0, canvasW - 1),
            clamp(Math.floor(pt.y), 0, canvasH - 1),
            1,
            1
          ).data;
          if (px[3] > 0) {
            setColor(rgbToHex(px[0], px[1], px[2]));
            notifySafe('色を抽出しました', color.toUpperCase());
          }
          setTool(prevTool || 'brush');
          return;
        }

        if (!ly.visible) {
          notifySafe('非表示レイヤーです', '目のアイコンから表示にして描画してください');
          return;
        }

        if (tool === 'fill') {
          const changed = floodFillCanvas(ly.canvas, pt.x, pt.y, hexToRgba(color, brushOpacity));
          if (changed) {
            composite();
            pushHistory();
          }
          return;
        }

        if (tool === 'text') {
          openTextModal(pt);
          return;
        }

        isDrawing = true;
        drawingLayerId = ly.id;
        startPt = pt;
        lastPt = pt;
        try {
          displayCanvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failures
        }

        // 描画前レイヤーを退避し、ストローク／図形は previewCanvas へ不透明で描いて一括合成
        const bc = beforeLayerCanvas.getContext('2d');
        bc.clearRect(0, 0, canvasW, canvasH);
        bc.drawImage(ly.canvas, 0, 0);
        const pc = previewCanvas.getContext('2d');
        pc.clearRect(0, 0, canvasW, canvasH);

        if (tool === 'brush' || tool === 'eraser') {
          pc.save();
          pc.globalAlpha = 1;
          pc.fillStyle = tool === 'eraser' ? '#000000' : color;
          pc.beginPath();
          pc.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
          pc.fill();
          pc.restore();
          applyPreviewToLayer(ly);
          composite();
        }
      });

      displayCanvas.addEventListener('pointermove', (e) => {
        const pt = getCanvasPoint(e);
        if (!pt) return;
        statusCoordEl.textContent = `X: ${Math.round(pt.x)}, Y: ${Math.round(pt.y)}`;
        if (!isDrawing) return;

        const ly = layers.find((l) => l.id === drawingLayerId);
        if (!ly) return;

        const pc = previewCanvas.getContext('2d');
        if (tool === 'brush' || tool === 'eraser') {
          pc.save();
          pc.globalAlpha = 1;
          pc.strokeStyle = tool === 'eraser' ? '#000000' : color;
          pc.lineWidth = brushSize;
          pc.lineCap = 'round';
          pc.lineJoin = 'round';
          pc.beginPath();
          pc.moveTo(lastPt.x, lastPt.y);
          pc.lineTo(pt.x, pt.y);
          pc.stroke();
          pc.restore();
          lastPt = pt;
          applyPreviewToLayer(ly);
          composite();
        } else {
          const endPt = constrainShapePoint(tool, startPt, pt, e.shiftKey);
          pc.clearRect(0, 0, canvasW, canvasH);
          drawShapeOn(pc, tool, startPt, endPt);
          applyPreviewToLayer(ly);
          composite();
        }
      });

      function finishStroke(e) {
        if (!isDrawing) return;
        if (displayCanvas.hasPointerCapture?.(e.pointerId)) {
          try {
            displayCanvas.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        if (e.type === 'pointercancel') {
          cancelDrawing();
          return;
        }
        const pt = getCanvasPoint(e) || lastPt;
        const ly = layers.find((l) => l.id === drawingLayerId);
        if (ly && ['line', 'rect', 'ellipse'].includes(tool) && startPt && pt) {
          const pc = previewCanvas.getContext('2d');
          const endPt = constrainShapePoint(tool, startPt, pt, e.shiftKey);
          pc.clearRect(0, 0, canvasW, canvasH);
          drawShapeOn(pc, tool, startPt, endPt);
          applyPreviewToLayer(ly);
        }
        previewCanvas.getContext('2d').clearRect(0, 0, canvasW, canvasH);
        isDrawing = false;
        drawingLayerId = null;
        startPt = null;
        lastPt = null;
        composite();
        pushHistory();
      }

      displayCanvas.addEventListener('pointerup', finishStroke);
      displayCanvas.addEventListener('pointercancel', finishStroke);

      // ===== フィルター適用 =====
      function applyFilter(kind) {
        if (isDrawing) return;
        const ly = getActiveLayer();
        if (!ly) return;
        const tmp = makeLayerCanvas(canvasW, canvasH);
        const tc = tmp.getContext('2d');

        if (kind === 'flipH' || kind === 'flipV') {
          tc.save();
          if (kind === 'flipH') {
            tc.translate(canvasW, 0);
            tc.scale(-1, 1);
          } else {
            tc.translate(0, canvasH);
            tc.scale(1, -1);
          }
          tc.drawImage(ly.canvas, 0, 0);
          tc.restore();
        } else {
          const filterMap = {
            grayscale: 'grayscale(100%)',
            sepia: 'sepia(85%)',
            invert: 'invert(100%)',
            bright: 'brightness(118%)',
            contrast: 'contrast(125%)',
            blur: 'blur(2.5px)',
          };
          tc.filter = filterMap[kind] || 'none';
          tc.drawImage(ly.canvas, 0, 0);
        }

        const lc = ly.canvas.getContext('2d');
        lc.clearRect(0, 0, canvasW, canvasH);
        lc.drawImage(tmp, 0, 0);
        composite();
        pushHistory();
      }

      // ===== 画像読込＆書き出し =====
      function importImageFile(file) {
        if (!file || !file.type.startsWith('image/')) return;
        if (layers.length >= MAX_LAYERS) {
          notifySafe('レイヤー上限です', `最大 ${MAX_LAYERS} 枚まで追加できます`);
          return;
        }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          if (closed || layers.length >= MAX_LAYERS) return;
          const cv = makeLayerCanvas(canvasW, canvasH);
          const c = cv.getContext('2d');
          // キャンバス内に収まるようアスペクト比維持で中央配置
          const scale = Math.min(canvasW / img.width, canvasH / img.height, 1);
          const dw = Math.round(img.width * scale);
          const dh = Math.round(img.height * scale);
          const dx = Math.round((canvasW - dw) / 2);
          const dy = Math.round((canvasH - dh) / 2);
          c.drawImage(img, dx, dy, dw, dh);

          layerSeq += 1;
          const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 14) || `画像 ${layerSeq}`;
          const nl = {
            id: `ly_${Date.now()}_${layerSeq}`,
            name: cleanName,
            isBg: false,
            visible: true,
            opacity: 1,
            canvas: cv,
          };
          layers.push(nl);
          activeLayerId = nl.id;
          renderLayersPanel();
          composite();
          pushHistory();
          notifySafe('画像を読み込みました', `レイヤー「${cleanName}」を追加`);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          if (!closed) notifySafe('画像を読み込めませんでした');
        };
        img.src = url;
      }

      function importImageFiles(fileList) {
        const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
        if (files.length === 0) {
          notifySafe('画像ファイルが見つかりません', 'PNG / JPG / WebP / GIF などに対応しています');
          return;
        }
        files.forEach((f) => importImageFile(f));
      }

      function exportImage(mime, ext) {
        const out = makeLayerCanvas(canvasW, canvasH, mime === 'image/jpeg' ? '#ffffff' : '');
        const oc = out.getContext('2d');
        for (const ly of layers) {
          if (!ly.visible) continue;
          oc.save();
          oc.globalAlpha = ly.opacity;
          oc.drawImage(ly.canvas, 0, 0);
          oc.restore();
        }
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const a = document.createElement('a');
        a.href = out.toDataURL(mime, 0.92);
        a.download = `yuito-paint-${stamp}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        notifySafe('画像を保存しました', a.download);
      }

      // ===== コントロールイベント =====
      undoBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (historyIdx > 0) {
          historyIdx -= 1;
          restoreSnapshot(history[historyIdx]);
        }
      });

      redoBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (historyIdx < history.length - 1) {
          historyIdx += 1;
          restoreSnapshot(history[historyIdx]);
        }
      });

      sizeEl.addEventListener('input', () => setBrushSize(sizeEl.value));

      alphaEl.addEventListener('input', () => {
        const v = clamp(Number(alphaEl.value) || 100, 10, 100);
        brushOpacity = v / 100;
        alphaValEl.textContent = `${v}%`;
      });

      fillModeBtn.addEventListener('click', () => {
        shapeFilled = !shapeFilled;
        fillModeBtn.classList.toggle('is-active', shapeFilled);
        fillModeBtn.setAttribute('aria-pressed', shapeFilled ? 'true' : 'false');
        fillModeBtn.textContent = shapeFilled ? '塗りつぶし' : '枠線のみ';
      });

      zoomEl.addEventListener('change', () => {
        zoom = Number(zoomEl.value) || 1;
        syncCanvasSize();
      });

      body.querySelector('#ypnt-resize').addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        openResizeModal();
      });

      body.querySelector('#ypnt-clear-layer').addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        const ly = getActiveLayer();
        if (!ly) return;
        const c = ly.canvas.getContext('2d');
        c.clearRect(0, 0, canvasW, canvasH);
        if (ly.isBg) {
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, canvasW, canvasH);
        }
        composite();
        pushHistory();
      });

      body.querySelector('#ypnt-import').addEventListener('click', () => fileInputEl.click());
      fileInputEl.addEventListener('change', () => {
        if (fileInputEl.files?.length) importImageFiles(fileInputEl.files);
        fileInputEl.value = '';
      });

      body.querySelector('#ypnt-export-png').addEventListener('click', () => exportImage('image/png', 'png'));
      body.querySelector('#ypnt-export-jpg').addEventListener('click', () => exportImage('image/jpeg', 'jpg'));

      body.querySelector('#ypnt-tools').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tool]');
        if (btn) setTool(btn.dataset.tool);
      });

      colorEl.addEventListener('input', () => setColor(colorEl.value));
      paletteEl.addEventListener('click', (e) => {
        const sw = e.target.closest('[data-color]');
        if (sw) setColor(sw.dataset.color);
      });

      // レイヤー操作
      lyAddBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (layers.length >= MAX_LAYERS) {
          notifySafe('レイヤー上限です', `最大 ${MAX_LAYERS} 枚まで追加できます`);
          return;
        }
        layerSeq += 1;
        const nl = {
          id: `ly_${Date.now()}_${layerSeq}`,
          name: `レイヤー ${layerSeq}`,
          isBg: false,
          visible: true,
          opacity: 1,
          canvas: makeLayerCanvas(canvasW, canvasH),
        };
        layers.push(nl);
        activeLayerId = nl.id;
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyDupBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (layers.length >= MAX_LAYERS) {
          notifySafe('レイヤー上限です', `最大 ${MAX_LAYERS} 枚まで追加できます`);
          return;
        }
        const cur = getActiveLayer();
        if (!cur) return;
        layerSeq += 1;
        const copy = cloneLayer(cur);
        copy.id = `ly_${Date.now()}_${layerSeq}_dup`;
        copy.isBg = false;
        copy.name = `${cur.name} のコピー`;
        const idx = layers.findIndex((l) => l.id === cur.id);
        layers.splice(idx + 1, 0, copy);
        activeLayerId = copy.id;
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyUpBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        const idx = layers.findIndex((l) => l.id === activeLayerId);
        if (idx === -1 || idx >= layers.length - 1) return;
        [layers[idx], layers[idx + 1]] = [layers[idx + 1], layers[idx]];
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyDnBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        const idx = layers.findIndex((l) => l.id === activeLayerId);
        if (idx <= 0) return;
        [layers[idx], layers[idx - 1]] = [layers[idx - 1], layers[idx]];
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyDelBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (layers.length <= 1) {
          notifySafe('最後の1枚は削除できません');
          return;
        }
        const idx = layers.findIndex((l) => l.id === activeLayerId);
        layers = layers.filter((l) => l.id !== activeLayerId);
        activeLayerId = layers[Math.max(0, Math.min(idx - 1, layers.length - 1))].id;
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyMergeBtn.addEventListener('click', () => {
        if (isDrawing) cancelDrawing();
        if (layers.length <= 1) return;
        const merged = makeLayerCanvas(canvasW, canvasH);
        const mc = merged.getContext('2d');
        layers.forEach((ly) => {
          if (!ly.visible) return;
          mc.save();
          mc.globalAlpha = ly.opacity;
          mc.drawImage(ly.canvas, 0, 0);
          mc.restore();
        });
        layers = [
          {
            id: `ly_merged_${Date.now()}`,
            name: '結合レイヤー',
            isBg: false,
            visible: true,
            opacity: 1,
            canvas: merged,
          },
        ];
        activeLayerId = layers[0].id;
        renderLayersPanel();
        composite();
        pushHistory();
      });

      lyOpEl.addEventListener('pointerdown', () => {
        const cur = getActiveLayer();
        lyOpStartVal = cur ? cur.opacity : 1;
      });
      lyOpEl.addEventListener('input', () => {
        const cur = getActiveLayer();
        if (!cur) return;
        const v = clamp(Number(lyOpEl.value) || 0, 0, 100);
        cur.opacity = v / 100;
        lyOpValEl.textContent = `${v}%`;
        const pctEl = layersEl.querySelector(`.ypnt-layer-item[data-layer-id="${cur.id}"] .ypnt-layer-pct`);
        if (pctEl) pctEl.textContent = `${v}%`;
        composite();
      });
      lyOpEl.addEventListener('change', () => {
        const cur = getActiveLayer();
        if (cur && cur.opacity !== lyOpStartVal) {
          lyOpStartVal = cur.opacity;
          pushHistory();
        }
      });

      layersEl.addEventListener('click', (e) => {
        const visBtn = e.target.closest('[data-ly-vis]');
        if (visBtn) {
          e.stopPropagation();
          const ly = layers.find((l) => l.id === visBtn.dataset.lyVis);
          if (!ly) return;
          ly.visible = !ly.visible;
          renderLayersPanel();
          composite();
          pushHistory();
          return;
        }
        const row = e.target.closest('[data-layer-id]');
        if (row) {
          if (isDrawing) return;
          activeLayerId = row.dataset.layerId;
          renderLayersPanel();
        }
      });

      body.querySelector('#ypnt-filters').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter]');
        if (btn) applyFilter(btn.dataset.filter);
      });

      // 画像ドラッグ＆ドロップ（ファイルドラッグ時のみ反応）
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
        if (e.dataTransfer?.files?.length) importImageFiles(e.dataTransfer.files);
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
        if (e.target.matches('input, select, textarea')) return;
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && k === 'z') {
          e.preventDefault();
          if (e.shiftKey) redoBtn.click();
          else undoBtn.click();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && k === 'y') {
          e.preventDefault();
          redoBtn.click();
          return;
        }
        if (!e.ctrlKey && !e.metaKey) {
          if (e.key === '[') {
            e.preventDefault();
            setBrushSize(brushSize - 2);
            return;
          }
          if (e.key === ']') {
            e.preventDefault();
            setBrushSize(brushSize + 2);
            return;
          }
          const map = { b: 'brush', e: 'eraser', g: 'fill', l: 'line', r: 'rect', o: 'ellipse', t: 'text', i: 'picker' };
          if (map[k]) {
            e.preventDefault();
            setTool(map[k]);
          }
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          window.removeEventListener('dragend', clearDropOverlay);
          window.removeEventListener('blur', clearDropOverlay);
          history = [];
          layers = [];
          previewCanvas = null;
          beforeLayerCanvas = null;
        });
      }

      // 初期セットアップ
      syncCanvasSize();
      renderPalette();
      renderLayersPanel();
      composite();
      pushHistory();
    },
  });
})();