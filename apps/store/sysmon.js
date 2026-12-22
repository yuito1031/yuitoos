/* ===== YuitoOS Store App: System Monitor ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-sysmon-style';
  const MAX_SAMPLES = 60;
  const LOCAL_STORAGE_QUOTA_BYTES = 5 * 1024 * 1024; // 概算 5 MB 目安
  const PREVIEW_MAX_CHARS = 12000;
  const STORAGE_POLL_INTERVAL_MS = 4000;

  const KNOWN_KEY_LABELS = [
    ['todo_items', 'ToDo リスト'],
    ['habit_tracker_data', '習慣トラッカー'],
    ['kanban_board_data', 'カンバンボード'],
    ['colorpicker_favorites', 'カラーピッカー'],
    ['texttools_draft', 'テキストツール'],
    ['markdown_editor_data', 'Markdown エディタ'],
    ['spreadsheet_data', '表計算エディタ'],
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
      .ysys-app, .ysys-app * {
        box-sizing: border-box;
      }
      .ysys-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
      }
      .ysys-app [hidden] {
        display: none !important;
      }
      .ysys-pill,
      .ysys-btn,
      .ysys-select,
      .ysys-input {
        font-family: inherit;
      }
      .ysys-pill:focus-visible,
      .ysys-btn:focus-visible,
      .ysys-select:focus-visible,
      .ysys-input:focus-visible {
        outline: 2px solid #06b6d4;
        outline-offset: 1px;
      }
      .ysys-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ysys-tabs,
      .ysys-controls {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ysys-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ysys-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ysys-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ysys-select,
      .ysys-input {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 11px;
        outline: none;
        min-width: 0;
      }
      .ysys-select:focus,
      .ysys-input:focus {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .ysys-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ysys-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ysys-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ysys-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ysys-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #06b6d4, #22c55e));
        color: #fff;
        padding: 5px 12px;
      }
      .ysys-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ysys-btn.is-paused {
        border-color: rgba(245, 158, 11, 0.55);
        background: rgba(245, 158, 11, 0.18);
        color: #fcd34d;
      }
      [data-theme="light"] .ysys-btn.is-paused {
        color: #b45309;
      }
      .ysys-btn.is-sm {
        padding: 3px 8px;
        font-size: 10.5px;
      }
      .ysys-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 2px;
      }
      .ysys-panel {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ysys-kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(136px, 1fr));
        gap: 8px;
      }
      .ysys-kpi {
        padding: 10px 11px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .ysys-kpi-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ysys-kpi-val {
        font-size: 19px;
        font-weight: 800;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysys-kpi-sub {
        font-size: 10.5px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysys-badge {
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 800;
        border: 1px solid var(--border);
        background: var(--input-bg);
        color: var(--text-muted);
        white-space: nowrap;
      }
      .ysys-badge.is-good {
        background: rgba(16, 185, 129, 0.18);
        border-color: rgba(16, 185, 129, 0.45);
        color: #6ee7b7;
      }
      .ysys-badge.is-warn {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.45);
        color: #fcd34d;
      }
      .ysys-badge.is-bad {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      [data-theme="light"] .ysys-badge.is-good { color: #047857; }
      [data-theme="light"] .ysys-badge.is-warn { color: #b45309; }
      [data-theme="light"] .ysys-badge.is-bad { color: #b91c1c; }
      .ysys-card {
        padding: 11px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
      }
      .ysys-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ysys-card-title {
        font-size: 11.5px;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ysys-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .ysys-chart-meta {
        font-size: 10.5px;
        color: var(--text-muted);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-variant-numeric: tabular-nums;
      }
      .ysys-canvas-wrap {
        position: relative;
        width: 100%;
        height: 116px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .ysys-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .ysys-bar {
        height: 8px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
      }
      .ysys-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: var(--accent-gradient, linear-gradient(90deg, #06b6d4, #22c55e));
        transition: width 0.25s ease;
      }
      .ysys-bar-fill.is-storage {
        background: linear-gradient(90deg, #06b6d4, #22c55e);
      }
      .ysys-bar-fill.is-warn {
        background: linear-gradient(90deg, #f59e0b, #ef4444);
      }
      .ysys-summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 8px;
      }
      .ysys-mini-kv {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .ysys-mini-kv strong {
        color: var(--text);
        font-family: "JetBrains Mono", "Consolas", monospace;
      }
      .ysys-storage-head {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ysys-storage-search {
        flex: 1;
        min-width: 140px;
      }
      .ysys-storage-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ysys-key-item {
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ysys-key-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ysys-key-name-wrap {
        min-width: 0;
        flex: 1;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ysys-key-name {
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11.5px;
        font-weight: 700;
        word-break: break-all;
      }
      .ysys-key-tag {
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 700;
        background: rgba(14, 165, 233, 0.16);
        border: 1px solid rgba(14, 165, 233, 0.35);
        color: #7dd3fc;
        white-space: nowrap;
      }
      [data-theme="light"] .ysys-key-tag {
        color: #0369a1;
      }
      .ysys-key-right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .ysys-key-size {
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .ysys-key-bar {
        height: 4px;
        border-radius: 999px;
        background: var(--tile-bg);
        overflow: hidden;
      }
      .ysys-key-bar > span {
        display: block;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #06b6d4, #22c55e);
      }
      .ysys-preview-pre {
        margin: 0;
        padding: 8px 10px;
        max-height: 160px;
        overflow: auto;
        border-radius: 8px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        line-height: 1.5;
        white-space: pre-wrap;
        word-break: break-all;
        user-select: text;
      }
      .ysys-env-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 9px;
      }
      .ysys-kv-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ysys-kv-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 5px;
        border-bottom: 1px dashed var(--border);
        font-size: 11.5px;
      }
      .ysys-kv-row:last-child {
        padding-bottom: 0;
        border-bottom: none;
      }
      .ysys-kv-row span {
        color: var(--text-muted);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .ysys-kv-row strong {
        text-align: right;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        word-break: break-word;
        user-select: text;
      }
      .ysys-ua-box {
        padding: 8px 10px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 10.5px;
        line-height: 1.5;
        color: var(--text-muted);
        word-break: break-all;
        user-select: text;
      }
      .ysys-empty {
        padding: 18px 10px;
        text-align: center;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px dashed var(--border);
        color: var(--text-muted);
        font-size: 11.5px;
      }
      .ysys-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 10.5px;
        color: var(--text-muted);
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '—';
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  function formatUptime(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const hms = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    return days > 0 ? `${days}日 ${hms}` : hms;
  }

  function formatMs(ms) {
    if (!Number.isFinite(ms) || ms < 0) return '—';
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
  }

  function findKeyLabel(key) {
    const hit = KNOWN_KEY_LABELS.find(
      ([suffix]) => key === suffix || key.endsWith(`_${suffix}`) || key.endsWith(`:${suffix}`)
    );
    return hit ? hit[1] : '';
  }

  function readStorageSnapshot() {
    const entries = [];
    const enc = typeof TextEncoder === 'function' ? new TextEncoder() : null;
    const byteLen = (s) => (enc ? enc.encode(s).length : s.length * 2);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key === null) continue;
        const value = localStorage.getItem(key) ?? '';
        const bytes = byteLen(key) + byteLen(value);
        entries.push({
          key,
          value,
          bytes,
          chars: value.length,
          label: findKeyLabel(key),
        });
      }
    } catch {
      return { ok: false, entries: [], totalBytes: 0, sig: 'ERR' };
    }
    entries.sort((a, b) => b.bytes - a.bytes);
    const totalBytes = entries.reduce((sum, e) => sum + e.bytes, 0);
    const sig = entries.map((e) => `${e.key}:${e.bytes}`).join('|');
    return { ok: true, entries, totalBytes, sig };
  }

  function formatPreviewText(raw) {
    if (typeof raw !== 'string') return '';
    if (raw.length <= 20000) {
      const trimmed = raw.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          const pretty = JSON.stringify(JSON.parse(trimmed), null, 2);
          return pretty.length > PREVIEW_MAX_CHARS
            ? `${pretty.slice(0, PREVIEW_MAX_CHARS)}\n…（${pretty.length.toLocaleString()} 文字中 ${PREVIEW_MAX_CHARS.toLocaleString()} 文字まで表示）`
            : pretty;
        } catch {
          // 通常テキストとして扱う
        }
      }
    }
    return raw.length > PREVIEW_MAX_CHARS
      ? `${raw.slice(0, PREVIEW_MAX_CHARS)}\n…（${raw.length.toLocaleString()} 文字中 ${PREVIEW_MAX_CHARS.toLocaleString()} 文字まで表示）`
      : raw;
  }

  function getMemorySnapshot() {
    const mem = performance && performance.memory;
    if (!mem || typeof mem.usedJSHeapSize !== 'number') return null;
    const usedMB = mem.usedJSHeapSize / (1024 * 1024);
    const totalMB = (mem.totalJSHeapSize || 0) / (1024 * 1024);
    const limitMB = (mem.jsHeapSizeLimit || 0) / (1024 * 1024);
    const pct = limitMB > 0 ? clamp((usedMB / limitMB) * 100, 0, 100) : 0;
    return { usedMB, totalMB, limitMB, pct };
  }

  function readPerfInfo() {
    const nav = performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    const resources = performance && performance.getEntriesByType ? performance.getEntriesByType('resource').length : null;
    if (!nav) return { type: '—', ttfb: null, domReady: null, loadEnd: null, transferSize: null, resources };
    const origin = Number.isFinite(nav.startTime) ? nav.startTime : 0;
    return {
      type: nav.type || '—',
      ttfb: nav.responseStart > 0 && nav.requestStart >= 0 ? nav.responseStart - nav.requestStart : null,
      domReady: nav.domContentLoadedEventEnd > 0 ? nav.domContentLoadedEventEnd - origin : null,
      loadEnd: nav.loadEventEnd > 0 ? nav.loadEventEnd - origin : null,
      transferSize: typeof nav.transferSize === 'number' && nav.transferSize > 0 ? nav.transferSize : null,
      resources,
    };
  }

  function drawSparkline(canvas, samples, opts) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const c = canvas.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(148, 163, 184, 0.16)';
    const labelColor = isLight ? 'rgba(15, 23, 42, 0.58)' : 'rgba(226, 232, 240, 0.58)';

    const padL = 44;
    const padR = 10;
    const padT = 10;
    const padB = 12;
    const plotW = Math.max(10, w - padL - padR);
    const plotH = Math.max(10, h - padT - padB);

    const minVal = opts.min ?? 0;
    const rawMax = samples.length > 0 ? Math.max(...samples) : 0;
    const maxVal = Math.max(opts.minMax ?? 10, opts.maxFn ? opts.maxFn(rawMax) : rawMax * 1.15);
    const span = Math.max(1e-6, maxVal - minVal);
    const yOf = (v) => padT + plotH - clamp((v - minVal) / span, 0, 1) * plotH;

    // 水平グリッド
    c.font = '600 9.5px "JetBrains Mono", Consolas, monospace';
    c.textBaseline = 'middle';
    const ticks = [maxVal, minVal + span / 2, minVal];
    ticks.forEach((tv) => {
      const y = yOf(tv);
      c.strokeStyle = gridColor;
      c.lineWidth = 1;
      c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(padL, y);
      c.lineTo(w - padR, y);
      c.stroke();
      c.setLineDash([]);
      c.textAlign = 'right';
      c.fillStyle = labelColor;
      c.fillText(opts.formatTick ? opts.formatTick(tv) : String(Math.round(tv)), padL - 6, y);
    });

    // 参照ライン
    if (Array.isArray(opts.refs)) {
      opts.refs.forEach((ref) => {
        if (ref.value < minVal || ref.value > maxVal) return;
        const y = yOf(ref.value);
        c.strokeStyle = ref.color;
        c.lineWidth = 1;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(padL, y);
        c.lineTo(w - padR, y);
        c.stroke();
        c.setLineDash([]);
        if (ref.label) {
          c.textAlign = 'left';
          c.fillStyle = ref.color;
          c.fillText(ref.label, padL + 4, Math.max(padT + 6, y - 7));
        }
      });
    }

    if (samples.length === 0) {
      c.textAlign = 'center';
      c.fillStyle = labelColor;
      c.fillText('計測中...', padL + plotW / 2, padT + plotH / 2);
      return;
    }

    const maxSlots = Math.max(2, opts.maxSlots || MAX_SAMPLES);
    const stepX = plotW / (maxSlots - 1);
    const startOffset = maxSlots - samples.length;
    const pts = samples.map((v, i) => ({
      x: padL + (startOffset + i) * stepX,
      y: yOf(v),
    }));

    if (pts.length >= 2) {
      const grad = c.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, opts.fillTop);
      grad.addColorStop(1, opts.fillBottom);
      c.beginPath();
      c.moveTo(pts[0].x, padT + plotH);
      pts.forEach((p) => c.lineTo(p.x, p.y));
      c.lineTo(pts[pts.length - 1].x, padT + plotH);
      c.closePath();
      c.fillStyle = grad;
      c.fill();

      c.beginPath();
      pts.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
      c.strokeStyle = opts.stroke;
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.stroke();
    }

    const last = pts[pts.length - 1];
    c.beginPath();
    c.arc(last.x, last.y, 4.5, 0, Math.PI * 2);
    c.fillStyle = opts.fillTop;
    c.fill();
    c.beginPath();
    c.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
    c.fillStyle = opts.stroke;
    c.fill();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.readOnly = true;
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  OS.registerApp({
    id: 'sysmon',
    title: 'システムモニター',
    description: '実測 FPS・フレーム時間・JS ヒープメモリ・ストレージ容量・環境情報を可視化',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2.5"/><polyline points="6 11 9 11 11 7 13.5 13 15.5 10 18 10"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #22c55e)',
    width: 680,
    height: 600,
    minWidth: 420,
    minHeight: 440,
    order: 250,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const hasHeapApi = Boolean(getMemorySnapshot());
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;

      let closed = false;
      let tab = 'overview'; // 'overview' | 'storage' | 'env'
      let paused = false;
      let intervalMs = 1000;
      let storageQuery = '';
      let expandedKey = null;

      let rafId = 0;
      let chartRafId = 0;
      let sampleTimer = null;
      let lastFrameTs = 0;
      let lastSampleTs = performance.now();
      let lastStoragePollTs = performance.now();
      let frameCount = 0;
      let frameTimeSum = 0;
      let maxFrameDt = 0;

      const fpsHistory = [];
      const frameMsHistory = [];
      const memHistory = [];
      let lastFps = null;
      let lastAvgFrameMs = null;
      let lastMaxFrameMs = null;

      let storageSnap = readStorageSnapshot();
      let renderedStorageSig = '';
      let renderedStorageQuery = null;
      let renderedExpandedKey = null;
      let visibleEntries = [];

      let quotaState =
        navigator.storage && typeof navigator.storage.estimate === 'function' ? 'loading' : 'unsupported';
      let quotaEstimate = null;
      let batteryState = typeof navigator.getBattery === 'function' ? 'loading' : 'unsupported';
      let batteryRef = null;

      body.innerHTML = `
        <div class="ysys-app">
          <div class="ysys-topbar">
            <div class="ysys-tabs" role="tablist" aria-label="モニター表示切替">
              <button type="button" class="ysys-pill is-active" role="tab" aria-selected="true" data-tab="overview">概要</button>
              <button type="button" class="ysys-pill" role="tab" aria-selected="false" data-tab="storage">ストレージ</button>
              <button type="button" class="ysys-pill" role="tab" aria-selected="false" data-tab="env">環境・デバイス</button>
            </div>
            <div class="ysys-controls">
              <select class="ysys-select" id="ysys-interval" aria-label="更新間隔">
                <option value="500">0.5秒間隔</option>
                <option value="1000" selected>1秒間隔</option>
                <option value="2000">2秒間隔</option>
              </select>
              <button type="button" class="ysys-btn" id="ysys-toggle-pause" aria-pressed="false">一時停止</button>
              <button type="button" class="ysys-btn" id="ysys-refresh">更新</button>
              <button type="button" class="ysys-btn is-primary" id="ysys-copy-report">レポートコピー</button>
            </div>
          </div>

          <div class="ysys-scroll">
            <!-- 概要タブ -->
            <section class="ysys-panel" role="tabpanel" data-panel="overview">
              <div class="ysys-kpi-grid">
                <div class="ysys-kpi">
                  <div class="ysys-kpi-head">
                    <span>FPS（描画）</span>
                    <span class="ysys-badge" id="ysys-fps-badge">計測中</span>
                  </div>
                  <div class="ysys-kpi-val" id="ysys-fps-val">—</div>
                  <div class="ysys-kpi-sub" id="ysys-fps-sub">平均 — / 最低 —</div>
                </div>

                <div class="ysys-kpi">
                  <div class="ysys-kpi-head">
                    <span>フレーム間隔</span>
                    <span class="ysys-badge" id="ysys-ft-badge">—</span>
                  </div>
                  <div class="ysys-kpi-val" id="ysys-ft-val">—</div>
                  <div class="ysys-kpi-sub" id="ysys-ft-sub">ピーク —</div>
                </div>

                <div class="ysys-kpi">
                  <div class="ysys-kpi-head">
                    <span>${hasHeapApi ? 'JS ヒープ' : '端末メモリ'}</span>
                    <span class="ysys-badge" id="ysys-mem-badge">${hasHeapApi ? '—' : '概算'}</span>
                  </div>
                  <div class="ysys-kpi-val" id="ysys-mem-val">—</div>
                  <div class="ysys-kpi-sub" id="ysys-mem-sub">—</div>
                </div>

                <div class="ysys-kpi">
                  <div class="ysys-kpi-head">
                    <span>稼働時間</span>
                    <span class="ysys-badge" id="ysys-net-badge">—</span>
                  </div>
                  <div class="ysys-kpi-val" id="ysys-up-val">00:00:00</div>
                  <div class="ysys-kpi-sub" id="ysys-up-sub">起動からの経過</div>
                </div>
              </div>

              <div class="ysys-card">
                <div class="ysys-card-head">
                  <div class="ysys-card-title">
                    <span class="ysys-dot" style="background:#06b6d4"></span>
                    <span>FPS 推移（直近 ${MAX_SAMPLES} サンプル）</span>
                  </div>
                  <span class="ysys-chart-meta" id="ysys-fps-chart-meta">計測待機中...</span>
                </div>
                <div class="ysys-canvas-wrap">
                  <canvas class="ysys-canvas" id="ysys-canvas-fps"></canvas>
                </div>
              </div>

              <div class="ysys-card">
                <div class="ysys-card-head">
                  <div class="ysys-card-title">
                    <span class="ysys-dot" style="background:${hasHeapApi ? '#22c55e' : '#a855f7'}"></span>
                    <span>${hasHeapApi ? 'JS ヒープ使用量（MB）' : 'フレーム間隔推移（ms）'}</span>
                  </div>
                  <span class="ysys-chart-meta" id="ysys-sec-chart-meta">—</span>
                </div>
                <div class="ysys-canvas-wrap">
                  <canvas class="ysys-canvas" id="ysys-canvas-sec"></canvas>
                </div>
              </div>

              <div class="ysys-summary-grid">
                <div class="ysys-card">
                  <div class="ysys-card-head">
                    <span class="ysys-card-title">localStorage 使用状況</span>
                    <span class="ysys-chart-meta" id="ysys-ov-st-pct">0%</span>
                  </div>
                  <div class="ysys-bar"><div class="ysys-bar-fill is-storage" id="ysys-ov-st-bar"></div></div>
                  <div class="ysys-mini-kv">
                    <span id="ysys-ov-st-keys">0 キー</span>
                    <strong id="ysys-ov-st-bytes">0 B / 5.0 MB</strong>
                  </div>
                </div>

                <div class="ysys-card">
                  <div class="ysys-card-head">
                    <span class="ysys-card-title">電源 / クイック環境</span>
                    <span class="ysys-chart-meta" id="ysys-ov-bat-state">取得中</span>
                  </div>
                  <div class="ysys-bar"><div class="ysys-bar-fill" id="ysys-ov-bat-bar"></div></div>
                  <div class="ysys-mini-kv">
                    <span id="ysys-ov-hw">—</span>
                    <strong id="ysys-ov-bat-pct">—</strong>
                  </div>
                </div>
              </div>
            </section>

            <!-- ストレージタブ -->
            <section class="ysys-panel" role="tabpanel" data-panel="storage" hidden>
              <div class="ysys-card">
                <div class="ysys-card-head">
                  <span class="ysys-card-title">localStorage 容量内訳</span>
                  <span class="ysys-chart-meta" id="ysys-st-head-meta">—</span>
                </div>
                <div class="ysys-bar"><div class="ysys-bar-fill is-storage" id="ysys-st-bar"></div></div>
                <div class="ysys-mini-kv">
                  <span id="ysys-st-quota-note">ブラウザの localStorage 上限目安（約 5 MB）で算出</span>
                  <strong id="ysys-st-origin">—</strong>
                </div>
              </div>

              <div class="ysys-card">
                <div class="ysys-storage-head">
                  <input type="search" class="ysys-input ysys-storage-search" id="ysys-st-search" placeholder="キー名・アプリ名で絞り込み..." aria-label="ストレージキーを検索" />
                  <span class="ysys-chart-meta" id="ysys-st-count">0 件</span>
                </div>
                <div class="ysys-storage-list" id="ysys-st-list"></div>
              </div>
            </section>

            <!-- 環境・デバイスタブ -->
            <section class="ysys-panel" role="tabpanel" data-panel="env" hidden>
              <div class="ysys-env-grid">
                <div class="ysys-card">
                  <div class="ysys-card-title">ハードウェア / ブラウザ</div>
                  <div class="ysys-kv-list" id="ysys-env-hw"></div>
                </div>
                <div class="ysys-card">
                  <div class="ysys-card-title">画面・表示設定</div>
                  <div class="ysys-kv-list" id="ysys-env-screen"></div>
                </div>
                <div class="ysys-card">
                  <div class="ysys-card-title">ネットワーク / 電源</div>
                  <div class="ysys-kv-list" id="ysys-env-net"></div>
                </div>
                <div class="ysys-card">
                  <div class="ysys-card-title">起動パフォーマンス</div>
                  <div class="ysys-kv-list" id="ysys-env-perf"></div>
                </div>
              </div>
              <div class="ysys-card">
                <div class="ysys-card-title">User-Agent</div>
                <div class="ysys-ua-box" id="ysys-env-ua"></div>
              </div>
            </section>
          </div>

          <div class="ysys-foot">
            <span id="ysys-foot-state">ライブ計測中（1秒間隔）</span>
            <span id="ysys-foot-updated">最終更新: —</span>
          </div>
        </div>
      `;

      // DOM 参照
      const intervalEl = body.querySelector('#ysys-interval');
      const pauseBtn = body.querySelector('#ysys-toggle-pause');
      const refreshBtn = body.querySelector('#ysys-refresh');
      const copyReportBtn = body.querySelector('#ysys-copy-report');

      const fpsBadgeEl = body.querySelector('#ysys-fps-badge');
      const fpsValEl = body.querySelector('#ysys-fps-val');
      const fpsSubEl = body.querySelector('#ysys-fps-sub');
      const ftBadgeEl = body.querySelector('#ysys-ft-badge');
      const ftValEl = body.querySelector('#ysys-ft-val');
      const ftSubEl = body.querySelector('#ysys-ft-sub');
      const memBadgeEl = body.querySelector('#ysys-mem-badge');
      const memValEl = body.querySelector('#ysys-mem-val');
      const memSubEl = body.querySelector('#ysys-mem-sub');
      const netBadgeEl = body.querySelector('#ysys-net-badge');
      const upValEl = body.querySelector('#ysys-up-val');
      const upSubEl = body.querySelector('#ysys-up-sub');

      const fpsCanvas = body.querySelector('#ysys-canvas-fps');
      const secCanvas = body.querySelector('#ysys-canvas-sec');
      const fpsChartMetaEl = body.querySelector('#ysys-fps-chart-meta');
      const secChartMetaEl = body.querySelector('#ysys-sec-chart-meta');

      const ovStPctEl = body.querySelector('#ysys-ov-st-pct');
      const ovStBarEl = body.querySelector('#ysys-ov-st-bar');
      const ovStKeysEl = body.querySelector('#ysys-ov-st-keys');
      const ovStBytesEl = body.querySelector('#ysys-ov-st-bytes');
      const ovBatStateEl = body.querySelector('#ysys-ov-bat-state');
      const ovBatBarEl = body.querySelector('#ysys-ov-bat-bar');
      const ovBatPctEl = body.querySelector('#ysys-ov-bat-pct');
      const ovHwEl = body.querySelector('#ysys-ov-hw');

      const stHeadMetaEl = body.querySelector('#ysys-st-head-meta');
      const stBarEl = body.querySelector('#ysys-st-bar');
      const stOriginEl = body.querySelector('#ysys-st-origin');
      const stSearchEl = body.querySelector('#ysys-st-search');
      const stCountEl = body.querySelector('#ysys-st-count');
      const stListEl = body.querySelector('#ysys-st-list');

      const envHwEl = body.querySelector('#ysys-env-hw');
      const envScreenEl = body.querySelector('#ysys-env-screen');
      const envNetEl = body.querySelector('#ysys-env-net');
      const envPerfEl = body.querySelector('#ysys-env-perf');
      const envUaEl = body.querySelector('#ysys-env-ua');

      const footStateEl = body.querySelector('#ysys-foot-state');
      const footUpdatedEl = body.querySelector('#ysys-foot-updated');

      function stampUpdated() {
        const now = new Date();
        const t = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        footUpdatedEl.textContent = `最終更新: ${t}`;
      }

      function updateFootState() {
        if (paused) {
          footStateEl.textContent = '一時停止中';
        } else if (document.hidden) {
          footStateEl.textContent = 'バックグラウンド待機中';
        } else {
          const sec = intervalMs === 500 ? '0.5秒' : `${intervalMs / 1000}秒`;
          footStateEl.textContent = `ライブ計測中（${sec}間隔）`;
        }
      }

      function setBadge(el, text, cls) {
        el.textContent = text;
        el.className = 'ysys-badge';
        if (cls) el.classList.add(cls);
      }

      function renderCharts() {
        if (closed || tab !== 'overview') return;

        drawSparkline(fpsCanvas, fpsHistory, {
          min: 0,
          minMax: 75,
          maxFn: (m) => (m > 70 ? Math.ceil(m / 30) * 30 : 75),
          maxSlots: MAX_SAMPLES,
          stroke: '#06b6d4',
          fillTop: 'rgba(6, 182, 212, 0.34)',
          fillBottom: 'rgba(6, 182, 212, 0.02)',
          formatTick: (v) => `${Math.round(v)}`,
          refs: [
            { value: 60, color: 'rgba(16, 185, 129, 0.6)', label: '60fps' },
            { value: 30, color: 'rgba(245, 158, 11, 0.6)', label: '30fps' },
          ],
        });

        if (hasHeapApi) {
          const latestMem = getMemorySnapshot();
          const peakMem = Math.max(...memHistory, latestMem ? latestMem.usedMB : 0);
          const cap = Math.max(64, Math.ceil((peakMem * 1.25) / 32) * 32);
          drawSparkline(secCanvas, memHistory, {
            min: 0,
            minMax: cap,
            maxFn: () => cap,
            maxSlots: MAX_SAMPLES,
            stroke: '#22c55e',
            fillTop: 'rgba(34, 197, 94, 0.34)',
            fillBottom: 'rgba(34, 197, 94, 0.02)',
            formatTick: (v) => `${Math.round(v)}`,
          });
          if (memHistory.length > 0) {
            const mn = Math.min(...memHistory);
            const mx = Math.max(...memHistory);
            secChartMetaEl.textContent = `最小 ${mn.toFixed(1)} / 最大 ${mx.toFixed(1)} MB`;
          }
        } else {
          drawSparkline(secCanvas, frameMsHistory, {
            min: 0,
            minMax: 40,
            maxFn: (m) => Math.max(40, Math.ceil(m / 10) * 10),
            maxSlots: MAX_SAMPLES,
            stroke: '#a855f7',
            fillTop: 'rgba(168, 85, 247, 0.34)',
            fillBottom: 'rgba(168, 85, 247, 0.02)',
            formatTick: (v) => `${Math.round(v)}ms`,
            refs: [{ value: 16.7, color: 'rgba(16, 185, 129, 0.6)', label: '16.7ms' }],
          });
          if (frameMsHistory.length > 0) {
            const avg = frameMsHistory.reduce((a, b) => a + b, 0) / frameMsHistory.length;
            secChartMetaEl.textContent = `平均 ${avg.toFixed(1)} ms`;
          }
        }
      }

      function scheduleRenderCharts() {
        if (chartRafId || closed || tab !== 'overview') return;
        chartRafId = requestAnimationFrame(() => {
          chartRafId = 0;
          if (!closed) renderCharts();
        });
      }

      function renderOverviewMetrics() {
        // FPS
        if (lastFps !== null && fpsHistory.length > 0) {
          fpsValEl.textContent = `${Math.round(lastFps)}`;
          if (lastFps >= 50) setBadge(fpsBadgeEl, '快適', 'is-good');
          else if (lastFps >= 30) setBadge(fpsBadgeEl, 'やや重め', 'is-warn');
          else setBadge(fpsBadgeEl, '低フレーム', 'is-bad');

          const avg = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length;
          const min = Math.min(...fpsHistory);
          const max = Math.max(...fpsHistory);
          fpsSubEl.textContent = `平均 ${avg.toFixed(0)} / 最低 ${min.toFixed(0)}`;
          fpsChartMetaEl.textContent = `最小 ${min.toFixed(0)} / 平均 ${avg.toFixed(0)} / 最大 ${max.toFixed(0)} fps`;
        }

        // フレーム間隔
        if (lastAvgFrameMs !== null) {
          ftValEl.textContent = `${lastAvgFrameMs.toFixed(1)} ms`;
          ftSubEl.textContent = `ピーク ${lastMaxFrameMs.toFixed(1)} ms`;
          if (lastAvgFrameMs <= 20) setBadge(ftBadgeEl, '滑らか', 'is-good');
          else if (lastAvgFrameMs <= 34) setBadge(ftBadgeEl, '標準', 'is-warn');
          else setBadge(ftBadgeEl, '遅延気味', 'is-bad');
        }

        // メモリ
        const mem = getMemorySnapshot();
        if (mem) {
          memValEl.textContent = `${mem.usedMB.toFixed(1)} MB`;
          memSubEl.textContent = `割当 ${mem.totalMB.toFixed(0)} / 上限 ${mem.limitMB.toFixed(0)} MB`;
          const badgeCls = mem.pct >= 80 ? 'is-bad' : mem.pct >= 55 ? 'is-warn' : 'is-good';
          setBadge(memBadgeEl, `${mem.pct.toFixed(1)}%`, badgeCls);
        } else {
          const dm = navigator.deviceMemory;
          memValEl.textContent = dm ? `約 ${dm} GB` : '非対応';
          memSubEl.textContent = dm ? 'ヒープ API 非対応' : 'Chromium 系で計測可';
        }

        // 稼働時間・ネットワーク
        upValEl.textContent = formatUptime(performance.now());
        if (navigator.onLine) {
          const label = conn?.effectiveType ? `オンライン (${conn.effectiveType})` : 'オンライン';
          setBadge(netBadgeEl, label, 'is-good');
          upSubEl.textContent = conn?.downlink ? `下り目安 ${conn.downlink} Mbps` : 'ページ読込からの経過';
        } else {
          setBadge(netBadgeEl, 'オフライン', 'is-bad');
          upSubEl.textContent = '接続を確認してください';
        }

        // 電源・クイック環境
        const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} コア` : 'コア不明';
        const dpr = `DPR ${(window.devicePixelRatio || 1).toFixed(2).replace(/\.00$/, '')}`;
        ovHwEl.textContent = `${cores} ・ ${dpr}`;
        if (batteryState === 'ready' && batteryRef) {
          const pct = Math.round(batteryRef.level * 100);
          ovBatStateEl.textContent = batteryRef.charging ? '充電中' : 'バッテリー';
          ovBatPctEl.textContent = `${pct}%`;
          ovBatBarEl.style.width = `${pct}%`;
          ovBatBarEl.className = `ysys-bar-fill${!batteryRef.charging && pct <= 20 ? ' is-warn' : ''}`;
        } else {
          ovBatStateEl.textContent = batteryState === 'loading' ? '取得中' : '非対応';
          ovBatPctEl.textContent = '—';
          ovBatBarEl.style.width = '0%';
          ovBatBarEl.className = 'ysys-bar-fill';
        }
      }

      function renderStorageSection(forceList = false) {
        const pct = clamp((storageSnap.totalBytes / LOCAL_STORAGE_QUOTA_BYTES) * 100, 0, 100);
        const pctStr = `${pct.toFixed(1)}%`;
        const isWarn = pct >= 80;

        // 概要側サマリー
        ovStPctEl.textContent = storageSnap.ok ? pctStr : '不可';
        ovStBarEl.style.width = storageSnap.ok ? `${pct}%` : '0%';
        ovStBarEl.className = `ysys-bar-fill is-storage${isWarn ? ' is-warn' : ''}`;
        ovStKeysEl.textContent = storageSnap.ok ? `${storageSnap.entries.length} キー` : 'アクセス不可';
        ovStBytesEl.textContent = storageSnap.ok
          ? `${formatBytes(storageSnap.totalBytes)} / 5.0 MB`
          : '—';

        // ストレージタブヘッダ
        stHeadMetaEl.textContent = storageSnap.ok
          ? `${formatBytes(storageSnap.totalBytes)}（${pctStr}）`
          : '読取エラー';
        stBarEl.style.width = storageSnap.ok ? `${pct}%` : '0%';
        stBarEl.className = `ysys-bar-fill is-storage${isWarn ? ' is-warn' : ''}`;
        if (quotaState === 'ready' && quotaEstimate) {
          stOriginEl.textContent = `全体割当: ${formatBytes(quotaEstimate.usage)} / ${formatBytes(quotaEstimate.quota)}`;
        } else if (quotaState === 'loading') {
          stOriginEl.textContent = '全体割当: 取得中...';
        } else {
          stOriginEl.textContent = '全体割当: 非対応';
        }

        if (
          !forceList &&
          renderedStorageSig === storageSnap.sig &&
          renderedStorageQuery === storageQuery &&
          renderedExpandedKey === expandedKey
        ) {
          return;
        }
        renderedStorageSig = storageSnap.sig;
        renderedStorageQuery = storageQuery;
        renderedExpandedKey = expandedKey;

        if (!storageSnap.ok) {
          visibleEntries = [];
          stCountEl.textContent = '0 件';
          stListEl.innerHTML = '<div class="ysys-empty">localStorage にアクセスできませんでした。</div>';
          return;
        }

        const q = storageQuery.trim().toLowerCase();
        visibleEntries = storageSnap.entries.filter((it) => {
          if (!q) return true;
          return `${it.key} ${it.label}`.toLowerCase().includes(q);
        });

        stCountEl.textContent = `${visibleEntries.length} / ${storageSnap.entries.length} 件`;

        if (visibleEntries.length === 0) {
          stListEl.innerHTML = `<div class="ysys-empty">${
            storageSnap.entries.length === 0
              ? '保存されているデータはありません。'
              : '条件に一致するキーはありません。'
          }</div>`;
          return;
        }

        const maxBytes = Math.max(1, storageSnap.entries[0]?.bytes || 1);
        stListEl.innerHTML = visibleEntries
          .map((it, idx) => {
            const sharePct = clamp((it.bytes / maxBytes) * 100, 2, 100);
            const totalShare = storageSnap.totalBytes > 0 ? (it.bytes / storageSnap.totalBytes) * 100 : 0;
            const isOpen = expandedKey === it.key;
            return `
              <div class="ysys-key-item">
                <div class="ysys-key-top">
                  <div class="ysys-key-name-wrap">
                    <span class="ysys-key-name">${esc(it.key)}</span>
                    ${it.label ? `<span class="ysys-key-tag">${esc(it.label)}</span>` : ''}
                  </div>
                  <div class="ysys-key-right">
                    <span class="ysys-key-size">${formatBytes(it.bytes)}（${totalShare.toFixed(0)}%）</span>
                    <button type="button" class="ysys-btn is-sm" data-st-act="toggle" data-idx="${idx}" aria-expanded="${isOpen ? 'true' : 'false'}">${isOpen ? '閉じる' : '中身'}</button>
                    <button type="button" class="ysys-btn is-sm" data-st-act="copy" data-idx="${idx}">コピー</button>
                  </div>
                </div>
                <div class="ysys-key-bar"><span style="width:${sharePct.toFixed(1)}%"></span></div>
                ${isOpen ? `<pre class="ysys-preview-pre">${esc(formatPreviewText(it.value))}</pre>` : ''}
              </div>
            `;
          })
          .join('');
      }

      function renderKvRows(container, rows) {
        container.innerHTML = rows
          .map(([k, v]) => `<div class="ysys-kv-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`)
          .join('');
      }

      function renderEnvSection() {
        const tz = (() => {
          try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || '—';
          } catch {
            return '—';
          }
        })();
        const plat = navigator.userAgentData?.platform || navigator.platform || '—';
        const themeAttr = document.documentElement.getAttribute('data-theme') || 'dark (既定)';
        const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const perf = readPerfInfo();

        renderKvRows(envHwEl, [
          ['論理 CPU コア', navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} コア` : '取得不可'],
          ['端末メモリ概算', navigator.deviceMemory ? `約 ${navigator.deviceMemory} GB` : '非対応'],
          ['最大タッチ点数', String(navigator.maxTouchPoints ?? 0)],
          ['プラットフォーム', plat],
          ['言語', navigator.language || '—'],
          ['タイムゾーン', tz],
          ['Cookie 有効', navigator.cookieEnabled ? 'はい' : 'いいえ'],
        ]);

        renderKvRows(envScreenEl, [
          ['ウィンドウ内', `${window.innerWidth} × ${window.innerHeight} px`],
          ['画面解像度', `${window.screen.width} × ${window.screen.height} px`],
          ['利用可能領域', `${window.screen.availWidth} × ${window.screen.availHeight} px`],
          ['ピクセル比 (DPR)', (window.devicePixelRatio || 1).toFixed(2)],
          ['色深度', `${window.screen.colorDepth || 0} bit`],
          ['YuitoOS テーマ', themeAttr],
          ['OS 外観設定', sysDark ? 'ダーク' : 'ライト'],
          ['視覚効果軽減', reduced ? '有効' : '無効'],
        ]);

        const netRows = [
          ['通信状態', navigator.onLine ? 'オンライン' : 'オフライン'],
          ['回線種別', conn?.effectiveType || '非対応'],
          ['下り速度目安', conn?.downlink ? `${conn.downlink} Mbps` : '非対応'],
          ['往復遅延 (RTT)', typeof conn?.rtt === 'number' ? `${conn.rtt} ms` : '非対応'],
          ['データ節約', conn ? (conn.saveData ? '有効' : '無効') : '非対応'],
        ];
        if (batteryState === 'ready' && batteryRef) {
          netRows.push(['バッテリー残量', `${Math.round(batteryRef.level * 100)}%`]);
          netRows.push(['充電状態', batteryRef.charging ? '充電中' : '放電中']);
        } else {
          netRows.push(['バッテリー API', batteryState === 'loading' ? '取得中' : '非対応']);
        }
        renderKvRows(envNetEl, netRows);

        renderKvRows(envPerfEl, [
          ['稼働時間', formatUptime(performance.now())],
          ['読込種別', perf.type],
          ['TTFB', formatMs(perf.ttfb)],
          ['DOM 完了', formatMs(perf.domReady)],
          ['全体読込', formatMs(perf.loadEnd)],
          ['文書転送量', perf.transferSize ? formatBytes(perf.transferSize) : 'キャッシュ/ローカル'],
          ['読込リソース数', perf.resources !== null ? `${perf.resources} 件` : '—'],
        ]);

        envUaEl.textContent = navigator.userAgent || '—';
      }

      async function refreshQuota() {
        if (!navigator.storage || typeof navigator.storage.estimate !== 'function') {
          quotaState = 'unsupported';
          renderStorageSection(false);
          return;
        }
        try {
          const est = await navigator.storage.estimate();
          if (closed) return;
          if (typeof est.usage === 'number' && typeof est.quota === 'number') {
            quotaEstimate = est;
            quotaState = 'ready';
          } else {
            quotaState = 'unsupported';
          }
          renderStorageSection(false);
        } catch {
          if (closed) return;
          quotaState = 'unsupported';
          renderStorageSection(false);
        }
      }

      function refreshAllStatic(forceList = false) {
        storageSnap = readStorageSnapshot();
        lastStoragePollTs = performance.now();
        renderStorageSection(forceList);
        renderEnvSection();
        renderOverviewMetrics();
        refreshQuota();
        stampUpdated();
      }

      // ===== FPS / メインスレッド計測 =====
      function onFrame(ts) {
        if (closed || paused || document.hidden) {
          rafId = 0;
          return;
        }
        if (lastFrameTs > 0) {
          const dt = ts - lastFrameTs;
          if (dt > 0 && dt < 2000) {
            frameCount += 1;
            frameTimeSum += dt;
            if (dt > maxFrameDt) maxFrameDt = dt;
          }
        }
        lastFrameTs = ts;
        rafId = requestAnimationFrame(onFrame);
      }

      function resetFrameCounters(clearTimestamp = false) {
        if (clearTimestamp) lastFrameTs = 0;
        lastSampleTs = performance.now();
        frameCount = 0;
        frameTimeSum = 0;
        maxFrameDt = 0;
      }

      function pushHistory(arr, val) {
        arr.push(val);
        if (arr.length > MAX_SAMPLES) arr.shift();
      }

      function takeSample() {
        if (closed || paused || document.hidden) return;
        const now = performance.now();
        const elapsed = now - lastSampleTs;

        if (elapsed >= 120) {
          if (frameCount > 0 && frameTimeSum > 0) {
            const fpsByDt = (frameCount * 1000) / frameTimeSum;
            const fpsByWall = ((frameCount + 1) * 1000) / elapsed;
            const fps = clamp(Math.min(fpsByDt, fpsByWall), 0, 240);
            const avgDt = frameTimeSum / frameCount;
            lastFps = fps;
            lastAvgFrameMs = avgDt;
            lastMaxFrameMs = maxFrameDt;
            pushHistory(fpsHistory, fps);
            pushHistory(frameMsHistory, avgDt);
            resetFrameCounters(false);
          } else if (elapsed >= Math.max(1500, intervalMs * 2)) {
            lastFps = 0;
            pushHistory(fpsHistory, 0);
            resetFrameCounters(true);
          }
        }

        const mem = getMemorySnapshot();
        if (mem) pushHistory(memHistory, mem.usedMB);

        if (now - lastStoragePollTs >= STORAGE_POLL_INTERVAL_MS) {
          lastStoragePollTs = now;
          storageSnap = readStorageSnapshot();
          renderStorageSection(false);
        }

        renderOverviewMetrics();
        renderCharts();
        if (tab === 'env') renderEnvSection();
        stampUpdated();
      }

      function stopLoops() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (sampleTimer !== null) {
          clearInterval(sampleTimer);
          sampleTimer = null;
        }
      }

      function startLoops() {
        stopLoops();
        updateFootState();
        if (closed || paused || document.hidden) return;
        resetFrameCounters(true);
        rafId = requestAnimationFrame(onFrame);
        sampleTimer = setInterval(takeSample, intervalMs);
      }

      function buildReportText() {
        storageSnap = readStorageSnapshot();
        renderStorageSection(false);
        const mem = getMemorySnapshot();
        const lines = [
          `=== YuitoOS システム診断レポート (${new Date().toLocaleString('ja-JP')}) ===`,
          `稼働時間: ${formatUptime(performance.now())}`,
          `FPS: ${lastFps !== null ? `${Math.round(lastFps)} fps` : '計測中'}${
            fpsHistory.length > 0
              ? ` (平均 ${(fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length).toFixed(1)} / 最低 ${Math.min(...fpsHistory).toFixed(1)})`
              : ''
          }`,
          `フレーム間隔: ${lastAvgFrameMs !== null ? `${lastAvgFrameMs.toFixed(1)} ms (ピーク ${lastMaxFrameMs.toFixed(1)} ms)` : '計測中'}`,
          `JS ヒープ: ${mem ? `${mem.usedMB.toFixed(1)} / ${mem.limitMB.toFixed(0)} MB (${mem.pct.toFixed(1)}%)` : '非対応'}`,
          `localStorage: ${storageSnap.ok ? `${formatBytes(storageSnap.totalBytes)} (${storageSnap.entries.length} キー)` : '読取不可'}`,
        ];
        if (storageSnap.ok && storageSnap.entries.length > 0) {
          lines.push('容量上位:');
          storageSnap.entries.slice(0, 5).forEach((e) => {
            lines.push(`  - ${e.key}: ${formatBytes(e.bytes)}`);
          });
        }
        lines.push(
          `CPU コア / 端末メモリ: ${navigator.hardwareConcurrency || '不明'} コア / ${navigator.deviceMemory ? `約 ${navigator.deviceMemory} GB` : '非対応'}`,
          `画面 / ウィンドウ / DPR: ${window.screen.width}x${window.screen.height} / ${window.innerWidth}x${window.innerHeight} / ${(window.devicePixelRatio || 1).toFixed(2)}`,
          `通信状態: ${navigator.onLine ? `オンライン${conn?.effectiveType ? ` (${conn.effectiveType})` : ''}` : 'オフライン'}`,
          `バッテリー: ${batteryState === 'ready' && batteryRef ? `${Math.round(batteryRef.level * 100)}% (${batteryRef.charging ? '充電中' : '放電中'})` : '非対応'}`,
          `UA: ${navigator.userAgent}`
        );
        return lines.join('\n');
      }

      // ===== イベント登録 =====
      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          tab = btn.dataset.tab;
          body.querySelectorAll('[data-tab]').forEach((b) => {
            const active = b.dataset.tab === tab;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          body.querySelectorAll('[data-panel]').forEach((p) => {
            p.hidden = p.dataset.panel !== tab;
          });
          if (tab === 'overview') {
            renderOverviewMetrics();
            scheduleRenderCharts();
          } else if (tab === 'storage') {
            storageSnap = readStorageSnapshot();
            lastStoragePollTs = performance.now();
            renderStorageSection(false);
            refreshQuota();
          } else if (tab === 'env') {
            renderEnvSection();
          }
        });
      });

      intervalEl.addEventListener('change', (e) => {
        intervalMs = Number(e.target.value) || 1000;
        startLoops();
      });

      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.classList.toggle('is-paused', paused);
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pauseBtn.textContent = paused ? '再開' : '一時停止';
        if (paused) stopLoops();
        else startLoops();
        updateFootState();
      });

      refreshBtn.addEventListener('click', () => {
        refreshAllStatic(true);
        if (tab === 'overview') renderCharts();
      });

      copyReportBtn.addEventListener('click', async () => {
        const ok = await copyText(buildReportText());
        if (closed) return;
        notifySafe(
          ok ? 'レポートをコピーしました' : 'コピーに失敗しました',
          ok ? '現在の計測値と環境情報をクリップボードに保存しました' : ''
        );
      });

      stSearchEl.addEventListener('input', (e) => {
        storageQuery = e.target.value;
        renderStorageSection(false);
      });

      stListEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-st-act]');
        if (!btn) return;
        const item = visibleEntries[Number(btn.dataset.idx)];
        if (!item) return;
        if (btn.dataset.stAct === 'toggle') {
          expandedKey = expandedKey === item.key ? null : item.key;
          renderStorageSection(false);
        } else if (btn.dataset.stAct === 'copy') {
          const ok = await copyText(item.value);
          if (closed) return;
          notifySafe(ok ? 'キーの値をコピーしました' : 'コピーに失敗しました', item.key);
        }
      });

      // 環境・可視性・他タブストレージリスナー
      const onVisibility = () => {
        updateFootState();
        if (document.hidden) stopLoops();
        else startLoops();
      };
      const onNetChange = () => {
        renderOverviewMetrics();
        if (tab === 'env') renderEnvSection();
      };
      const onResize = () => {
        if (tab === 'env') renderEnvSection();
        scheduleRenderCharts();
      };
      const onBatteryChange = () => {
        renderOverviewMetrics();
        if (tab === 'env') renderEnvSection();
      };
      const onStorageEvent = () => {
        storageSnap = readStorageSnapshot();
        lastStoragePollTs = performance.now();
        renderStorageSection(false);
      };

      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('online', onNetChange);
      window.addEventListener('offline', onNetChange);
      window.addEventListener('resize', onResize);
      window.addEventListener('storage', onStorageEvent);
      if (conn && typeof conn.addEventListener === 'function') {
        conn.addEventListener('change', onNetChange);
      }

      const themeObserver =
        typeof MutationObserver === 'function'
          ? new MutationObserver(() => {
              scheduleRenderCharts();
              if (tab === 'env') renderEnvSection();
            })
          : null;
      themeObserver?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      const resizeObserver =
        typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              scheduleRenderCharts();
            })
          : null;
      resizeObserver?.observe(body);

      if (typeof navigator.getBattery === 'function') {
        navigator
          .getBattery()
          .then((bat) => {
            if (closed) return;
            batteryRef = bat;
            batteryState = 'ready';
            bat.addEventListener('chargingchange', onBatteryChange);
            bat.addEventListener('levelchange', onBatteryChange);
            renderOverviewMetrics();
            if (tab === 'env') renderEnvSection();
          })
          .catch(() => {
            if (closed) return;
            batteryState = 'unsupported';
            renderOverviewMetrics();
            if (tab === 'env') renderEnvSection();
          });
      }

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          stopLoops();
          if (chartRafId) {
            cancelAnimationFrame(chartRafId);
            chartRafId = 0;
          }
          document.removeEventListener('visibilitychange', onVisibility);
          window.removeEventListener('online', onNetChange);
          window.removeEventListener('offline', onNetChange);
          window.removeEventListener('resize', onResize);
          window.removeEventListener('storage', onStorageEvent);
          if (conn && typeof conn.removeEventListener === 'function') {
            conn.removeEventListener('change', onNetChange);
          }
          if (batteryRef) {
            batteryRef.removeEventListener('chargingchange', onBatteryChange);
            batteryRef.removeEventListener('levelchange', onBatteryChange);
          }
          themeObserver?.disconnect();
          resizeObserver?.disconnect();
        });
      }

      // 初期描画（メモリ履歴の1点目だけ即座に反映）
      const initMem = getMemorySnapshot();
      if (initMem) memHistory.push(initMem.usedMB);
      refreshAllStatic(true);
      scheduleRenderCharts();
      startLoops();
    },
  });
})();