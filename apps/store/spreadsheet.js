/* ===== YuitoOS Store App: Spreadsheet Editor ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-spreadsheet-style';
  const STORAGE_KEY = 'spreadsheet_data';
  const MAX_COLS = 26; // A..Z
  const MAX_ROWS = 100;
  const MAX_UNDO = 30;
  const DEFAULT_COL_WIDTH = 96;
  const MIN_COL_WIDTH = 44;
  const MAX_COL_WIDTH = 360;

  const BG_SWATCHES = [
    { label: 'なし', value: '' },
    { label: '青', value: 'rgba(14, 165, 233, 0.22)' },
    { label: '緑', value: 'rgba(16, 185, 129, 0.22)' },
    { label: '黄', value: 'rgba(245, 158, 11, 0.24)' },
    { label: '赤', value: 'rgba(239, 68, 68, 0.22)' },
    { label: '紫', value: 'rgba(139, 92, 246, 0.22)' },
    { label: '灰', value: 'rgba(148, 163, 184, 0.24)' },
  ];

  const TEXT_SWATCHES = [
    { label: '既定', value: '' },
    { label: '青', value: '#38bdf8' },
    { label: '緑', value: '#10b981' },
    { label: '橙', value: '#f59e0b' },
    { label: '赤', value: '#ef4444' },
    { label: '紫', value: '#a78bfa' },
  ];

  const VALID_ALIGNS = new Set(['left', 'center', 'right']);
  const VALID_FMTS = new Set(['', 'currency', 'percent', 'fixed2']);
  const VALID_BGS = new Set(BG_SWATCHES.map((s) => s.value));
  const VALID_COLORS = new Set(TEXT_SWATCHES.map((s) => s.value));
  const SAFE_CSS_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;
  const SUMMARY_LABELS = new Set(['合計', '総合計', '平均', '最大', '最小', '小計']);

  const CHART_COLORS = [
    '#0ea5e9',
    '#10b981',
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#14b8a6',
    '#f97316',
    '#6366f1',
    '#22c55e',
    '#ef4444',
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

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yss-app, .yss-app * {
        box-sizing: border-box;
      }
      .yss-app {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
      }
      .yss-app [hidden] {
        display: none !important;
      }
      .yss-btn,
      .yss-select,
      .yss-sheet-tab,
      .yss-sheet-del,
      .yss-sheet-rename-in {
        font-family: inherit;
      }
      .yss-btn:focus-visible,
      .yss-select:focus-visible,
      .yss-fx-input:focus-visible,
      .yss-sheet-tab:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 1px;
      }
      .yss-toolbar {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .yss-tgroup {
        display: flex;
        align-items: center;
        gap: 3px;
        flex-wrap: wrap;
      }
      .yss-sep {
        width: 1px;
        height: 18px;
        background: var(--border);
        margin: 0 3px;
      }
      .yss-btn {
        height: 26px;
        min-width: 26px;
        padding: 0 8px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: var(--text);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        transition: background 0.1s ease, border-color 0.1s ease, filter 0.1s ease;
      }
      .yss-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yss-btn:disabled {
        opacity: 0.38;
        cursor: default;
      }
      .yss-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yss-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #059669, #10b981));
        color: #fff;
        padding: 0 11px;
      }
      .yss-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yss-select {
        height: 26px;
        padding: 0 6px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: var(--text);
        font-size: 11px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
      }
      .yss-select:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .yss-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .yss-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .yss-fxbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .yss-cell-badge {
        min-width: 58px;
        height: 26px;
        padding: 0 8px;
        border-radius: 7px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11.5px;
        font-weight: 800;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .yss-fx-label {
        font-family: Georgia, "Times New Roman", serif;
        font-style: italic;
        font-weight: 800;
        font-size: 13px;
        color: var(--accent-cyan, #38bdf8);
        padding: 0 2px;
        user-select: none;
      }
      .yss-fx-input {
        flex: 1;
        min-width: 0;
        height: 26px;
        padding: 0 9px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: var(--text);
        font-family: "JetBrains Mono", "Consolas", "Meiryo", monospace;
        font-size: 12px;
        outline: none;
      }
      .yss-fx-input:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .yss-grid-wrap {
        position: relative;
        flex: 1;
        min-height: 0;
        overflow: auto;
        outline: none;
        background: rgba(15, 23, 42, 0.35);
        user-select: none;
      }
      [data-theme="light"] .yss-grid-wrap {
        background: #f8fafc;
      }
      .yss-table {
        border-collapse: separate;
        border-spacing: 0;
        table-layout: fixed;
        width: max-content;
      }
      .yss-th-corner,
      .yss-th-col,
      .yss-th-row {
        background: #1e2636;
        color: #94a3b8;
        font-size: 10.5px;
        font-weight: 700;
        border-right: 1px solid rgba(148, 163, 184, 0.22);
        border-bottom: 1px solid rgba(148, 163, 184, 0.22);
        padding: 0;
        text-align: center;
      }
      [data-theme="light"] .yss-th-corner,
      [data-theme="light"] .yss-th-col,
      [data-theme="light"] .yss-th-row {
        background: #e2e8f0;
        color: #475569;
        border-right-color: rgba(100, 116, 139, 0.28);
        border-bottom-color: rgba(100, 116, 139, 0.28);
      }
      .yss-th-corner {
        position: sticky;
        top: 0;
        left: 0;
        z-index: 6;
        width: 42px;
        height: 24px;
        background: #161d2b;
        cursor: pointer;
      }
      [data-theme="light"] .yss-th-corner {
        background: #cbd5e1;
      }
      .yss-th-col {
        position: sticky;
        top: 0;
        z-index: 5;
        height: 24px;
        cursor: pointer;
      }
      .yss-th-col.is-sel-col {
        background: rgba(14, 165, 233, 0.28);
        color: #e0f2fe;
      }
      [data-theme="light"] .yss-th-col.is-sel-col {
        background: #bae6fd;
        color: #0369a1;
      }
      .yss-col-resizer {
        position: absolute;
        top: 0;
        right: -2px;
        width: 6px;
        height: 100%;
        cursor: col-resize;
        z-index: 7;
      }
      .yss-col-resizer:hover {
        background: rgba(56, 189, 248, 0.65);
      }
      .yss-th-row {
        position: sticky;
        left: 0;
        z-index: 4;
        width: 42px;
        height: 25px;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      .yss-th-row.is-sel-row {
        background: rgba(14, 165, 233, 0.28);
        color: #e0f2fe;
      }
      [data-theme="light"] .yss-th-row.is-sel-row {
        background: #bae6fd;
        color: #0369a1;
      }
      .yss-td {
        position: relative;
        height: 25px;
        padding: 0 6px;
        border-right: 1px solid rgba(148, 163, 184, 0.16);
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
        background: transparent;
        color: var(--text);
        font-size: 12px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: cell;
        vertical-align: middle;
        font-variant-numeric: tabular-nums;
      }
      [data-theme="light"] .yss-td {
        border-right-color: rgba(100, 116, 139, 0.2);
        border-bottom-color: rgba(100, 116, 139, 0.2);
      }
      .yss-td.is-in-range::after {
        content: '';
        position: absolute;
        inset: 0;
        background: rgba(14, 165, 233, 0.18);
        pointer-events: none;
      }
      .yss-td.is-active {
        box-shadow: inset 0 0 0 2px #0ea5e9;
        z-index: 2;
      }
      .yss-td.is-error {
        color: #f87171 !important;
        font-weight: 700;
      }
      [data-theme="light"] .yss-td.is-error {
        color: #dc2626 !important;
      }
      .yss-td.is-editing {
        padding: 0;
        overflow: visible;
        z-index: 3;
      }
      .yss-cell-editor {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        padding: 0 5px;
        border: 2px solid #0ea5e9;
        background: #0f172a;
        color: #f8fafc;
        font-family: "JetBrains Mono", "Consolas", "Meiryo", monospace;
        font-size: 12px;
        outline: none;
      }
      [data-theme="light"] .yss-cell-editor {
        background: #ffffff;
        color: #0f172a;
      }
      .yss-sheetbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px 10px;
        flex-wrap: wrap;
        padding: 5px 10px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        flex-shrink: 0;
        min-height: 36px;
      }
      .yss-sheets {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow-x: auto;
        min-width: 140px;
        flex: 1;
      }
      .yss-sheet-tab {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 25px;
        padding: 0 9px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: var(--text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .yss-sheet-tab:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yss-sheet-tab.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yss-sheet-rename-in {
        width: 92px;
        height: 19px;
        padding: 0 4px;
        border: 1px solid rgba(255, 255, 255, 0.55);
        border-radius: 4px;
        background: rgba(15, 23, 42, 0.6);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        outline: none;
      }
      [data-theme="light"] .yss-sheet-tab:not(.is-active) .yss-sheet-rename-in {
        background: #fff;
        color: #0f172a;
        border-color: #0ea5e9;
      }
      .yss-sheet-del {
        border: none;
        background: transparent;
        color: inherit;
        opacity: 0.72;
        font-size: 11px;
        font-weight: 800;
        padding: 0 2px;
        cursor: pointer;
        line-height: 1;
      }
      .yss-sheet-del:hover {
        opacity: 1;
      }
      .yss-sheet-del.is-confirm {
        background: rgba(239, 68, 68, 0.9);
        color: #fff;
        border-radius: 4px;
        padding: 1px 4px;
        opacity: 1;
        font-size: 10px;
      }
      .yss-status {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 10.5px;
        color: var(--text-muted);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .yss-status strong {
        color: var(--text);
      }
      .yss-save-dot {
        font-family: inherit;
        font-weight: 700;
        color: #34d399;
      }
      [data-theme="light"] .yss-save-dot {
        color: #059669;
      }
      .yss-modal-backdrop {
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
      .yss-modal {
        width: 100%;
        max-width: 580px;
        padding: 14px 16px;
        border-radius: 16px;
        background: rgba(15, 23, 42, 0.96);
        border: 1px solid var(--border-strong);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
      }
      [data-theme="light"] .yss-modal {
        background: rgba(255, 255, 255, 0.98);
      }
      .yss-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .yss-modal-head h3 {
        margin: 0;
        font-size: 13.5px;
        font-weight: 800;
      }
      .yss-chart-canvas-wrap {
        width: 100%;
        height: 280px;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .yss-chart-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .yss-chart-note {
        font-size: 11px;
        color: var(--text-muted);
      }
      .yss-help-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 6px 12px;
        font-size: 11px;
        line-height: 1.5;
      }
      .yss-help-list code {
        padding: 1px 5px;
        border-radius: 4px;
        background: var(--input-bg);
        font-family: "JetBrains Mono", "Consolas", monospace;
      }
    `;
    document.head.appendChild(style);
  }

  function makeId() {
    return `sh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function colToName(col) {
    let n = col + 1;
    let out = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function nameToCol(letters) {
    let col = 0;
    const up = letters.toUpperCase();
    for (let i = 0; i < up.length; i++) {
      col = col * 26 + (up.charCodeAt(i) - 64);
    }
    return col - 1;
  }

  function addrOf(r, c) {
    return `${colToName(c)}${r + 1}`;
  }

  function parseCellRef(ref) {
    const m = /^\$?([A-Za-z]{1,2})\$?(\d+)$/.exec(String(ref).trim());
    if (!m) return null;
    const col = nameToCol(m[1]);
    const row = parseInt(m[2], 10) - 1;
    if (col < 0 || col >= MAX_COLS || row < 0 || row >= MAX_ROWS) return null;
    return { row, col };
  }

  function sanitizeStyle(rawStyle) {
    if (!rawStyle || typeof rawStyle !== 'object' || Array.isArray(rawStyle)) return null;
    const st = {};
    if (rawStyle.bold === true) st.bold = true;
    if (rawStyle.italic === true) st.italic = true;
    if (typeof rawStyle.align === 'string' && VALID_ALIGNS.has(rawStyle.align)) st.align = rawStyle.align;
    if (typeof rawStyle.fmt === 'string' && VALID_FMTS.has(rawStyle.fmt) && rawStyle.fmt) st.fmt = rawStyle.fmt;
    if (typeof rawStyle.bg === 'string' && (VALID_BGS.has(rawStyle.bg) || SAFE_CSS_COLOR_RE.test(rawStyle.bg.trim()))) {
      if (rawStyle.bg) st.bg = rawStyle.bg.trim();
    }
    if (typeof rawStyle.color === 'string' && (VALID_COLORS.has(rawStyle.color) || SAFE_CSS_COLOR_RE.test(rawStyle.color.trim()))) {
      if (rawStyle.color) st.color = rawStyle.color.trim();
    }
    return Object.keys(st).length > 0 ? st : null;
  }

  function sanitizeCells(rawCells) {
    const out = {};
    if (!rawCells || typeof rawCells !== 'object' || Array.isArray(rawCells)) return out;
    Object.keys(rawCells).forEach((addr) => {
      const ref = parseCellRef(addr);
      if (!ref) return;
      const cell = rawCells[addr];
      if (!cell || typeof cell !== 'object') return;
      const raw = typeof cell.raw === 'string' ? cell.raw : cell.raw == null ? '' : String(cell.raw);
      const style = sanitizeStyle(cell.style);
      if (!raw && !style) return;
      const key = addrOf(ref.row, ref.col);
      out[key] = style ? { raw, style } : { raw };
    });
    return out;
  }

  // 行移動時に数式内の単一セル相対行参照（$ なし）を deltaRow 分だけ調整
  function shiftFormulaRowRefs(raw, deltaRow) {
    if (typeof raw !== 'string' || !raw.startsWith('=') || deltaRow === 0) return raw;
    let out = '';
    let i = 0;
    const n = raw.length;
    while (i < n) {
      if (raw[i] === '"') {
        let j = i + 1;
        while (j < n) {
          if (raw[j] === '"') {
            if (raw[j + 1] === '"') {
              j += 2;
              continue;
            }
            j += 1;
            break;
          }
          j += 1;
        }
        out += raw.slice(i, j);
        i = j;
        continue;
      }
      const slice = raw.slice(i);
      const rangeMatch = /^(\$?[A-Za-z]{1,2}\$?\d+):(\$?[A-Za-z]{1,2}\$?\d+)/.exec(slice);
      if (rangeMatch) {
        // 範囲参照（例: B2:B7）は集計範囲を壊さないようそのまま保持
        out += rangeMatch[0];
        i += rangeMatch[0].length;
        continue;
      }
      const prevCh = i > 0 ? raw[i - 1] : '';
      const cellMatch = /^(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9_(])/.exec(slice);
      if (cellMatch && !/[A-Za-z0-9_.]/.test(prevCh)) {
        const [, colAbs, colLetters, rowAbs, rowDigits] = cellMatch;
        const colIdx = nameToCol(colLetters);
        const rowNum = parseInt(rowDigits, 10);
        if (colIdx >= 0 && colIdx < MAX_COLS && rowNum >= 1 && rowNum <= MAX_ROWS && !rowAbs) {
          const nextRowNum = clamp(rowNum + deltaRow, 1, MAX_ROWS);
          out += `${colAbs}${colLetters}${nextRowNum}`;
          i += cellMatch[0].length;
          continue;
        }
      }
      out += raw[i];
      i += 1;
    }
    return out;
  }

  function makeErr(code) {
    return { __err: code };
  }
  function isErr(val) {
    return val !== null && typeof val === 'object' && typeof val.__err === 'string';
  }

  function parseStrictNumber(str) {
    const s = String(str).trim();
    if (!s) return null;
    if (/^0\d+$/.test(s)) return null; // 先頭0のコード（郵便番号など）は文字列のまま扱う
    const cleaned = s.replace(/^[¥$]/, '').replace(/,/g, '');
    if (/^-?\d+(\.\d+)?%$/.test(cleaned)) {
      const n = Number(cleaned.slice(0, -1));
      return Number.isFinite(n) ? n / 100 : null;
    }
    if (/^[+-]?(\d+(\.\d+)?|\.\d+)(e[+-]?\d+)?$/i.test(cleaned)) {
      const n = Number(cleaned);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  }

  function parseLiteralRaw(raw) {
    if (raw === '' || raw === null || raw === undefined) return '';
    const s = String(raw);
    if (s.startsWith("'")) return s.slice(1);
    const up = s.trim().toUpperCase();
    if (up === 'TRUE') return true;
    if (up === 'FALSE') return false;
    const num = parseStrictNumber(s);
    if (num !== null) return num;
    return s;
  }

  function toNumberStrict(val) {
    if (isErr(val)) return val;
    if (typeof val === 'number') return Number.isFinite(val) ? val : makeErr('#NUM!');
    if (typeof val === 'boolean') return val ? 1 : 0;
    if (val === '' || val === null || val === undefined) return 0;
    const n = parseStrictNumber(String(val));
    return n !== null ? n : makeErr('#VALUE!');
  }

  function toText(val) {
    if (isErr(val)) return val.__err;
    if (val === null || val === undefined) return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) return '#NUM!';
      return String(parseFloat(val.toPrecision(12)));
    }
    return String(val);
  }

  function toBool(val) {
    if (isErr(val)) return val;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    const s = String(val).trim().toUpperCase();
    if (s === '' || s === 'FALSE' || s === '0') return false;
    return true;
  }

  function compareValues(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    const na = typeof a === 'number' ? a : parseStrictNumber(String(a));
    const nb = typeof b === 'number' ? b : parseStrictNumber(String(b));
    if (na !== null && nb !== null) return na - nb;
    return toText(a).localeCompare(toText(b), 'ja');
  }

  function valuesEqual(a, b) {
    if (a === b) return true;
    if (typeof a === 'string' && typeof b === 'string') {
      return a.toLowerCase() === b.toLowerCase();
    }
    const na = typeof a === 'number' ? a : a === '' ? 0 : parseStrictNumber(String(a));
    const nb = typeof b === 'number' ? b : b === '' ? 0 : parseStrictNumber(String(b));
    if (na !== null && nb !== null) return na === nb;
    return toText(a).toLowerCase() === toText(b).toLowerCase();
  }

  // ===== 安全な数式トークナイザ & 再帰下降パーサー =====
  function tokenizeFormula(expr) {
    const tokens = [];
    let i = 0;
    const n = expr.length;
    while (i < n) {
      const ch = expr[i];
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      if (ch === '"') {
        let j = i + 1;
        let str = '';
        let closed = false;
        while (j < n) {
          if (expr[j] === '"') {
            if (expr[j + 1] === '"') {
              str += '"';
              j += 2;
              continue;
            }
            closed = true;
            j += 1;
            break;
          }
          str += expr[j];
          j += 1;
        }
        if (!closed) return makeErr('#ERROR!');
        tokens.push({ type: 'str', value: str });
        i = j;
        continue;
      }
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(expr[i + 1] || ''))) {
        let j = i;
        while (j < n && /[\d.]/.test(expr[j])) j += 1;
        if ((expr[j] === 'e' || expr[j] === 'E') && /[+-]?\d/.test(expr.slice(j + 1))) {
          j += 1;
          if (expr[j] === '+' || expr[j] === '-') j += 1;
          while (j < n && /\d/.test(expr[j])) j += 1;
        }
        const num = Number(expr.slice(i, j));
        if (!Number.isFinite(num)) return makeErr('#NUM!');
        tokens.push({ type: 'num', value: num });
        i = j;
        continue;
      }
      const two = expr.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
        tokens.push({ type: 'op', value: two === '!=' ? '<>' : two });
        i += 2;
        continue;
      }
      if ('+-*/%^&=<>(),:'.includes(ch)) {
        if (ch === '(' || ch === ')' || ch === ',' || ch === ':') {
          tokens.push({ type: ch, value: ch });
        } else {
          tokens.push({ type: 'op', value: ch });
        }
        i += 1;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_$.]/.test(expr[j])) j += 1;
        tokens.push({ type: 'ident', value: expr.slice(i, j) });
        i = j;
        continue;
      }
      return makeErr('#ERROR!');
    }
    return tokens;
  }

  function flattenNumbers(items) {
    const out = [];
    for (const item of items) {
      if (Array.isArray(item)) {
        for (const sub of item) {
          if (isErr(sub)) return sub;
          if (typeof sub === 'number' && Number.isFinite(sub)) out.push(sub);
          else if (typeof sub === 'string' && sub.trim() !== '') {
            const parsed = parseStrictNumber(sub);
            if (parsed !== null) out.push(parsed);
          }
        }
      } else if (isErr(item)) {
        return item;
      } else if (typeof item === 'number' && Number.isFinite(item)) {
        out.push(item);
      } else if (typeof item === 'boolean') {
        out.push(item ? 1 : 0);
      } else if (item !== '' && item !== null && item !== undefined) {
        const parsed = parseStrictNumber(item);
        if (parsed !== null) out.push(parsed);
      }
    }
    return out;
  }

  function flattenAllValues(items) {
    const out = [];
    for (const item of items) {
      if (Array.isArray(item)) {
        for (const sub of item) out.push(sub);
      } else {
        out.push(item);
      }
    }
    return out;
  }

  function matchesCriteria(val, criteriaRaw) {
    const isEmpty = val === '' || val === null || val === undefined;
    if (typeof criteriaRaw === 'string') {
      const m = /^(<=|>=|<>|!=|<|>|=)(.*)$/.exec(criteriaRaw.trim());
      if (m) {
        const op = m[1] === '!=' ? '<>' : m[1];
        const rhsStr = m[2].trim();
        if (isEmpty) {
          if (rhsStr === '') return op === '=' || op === '<=' || op === '>=';
          return op === '<>';
        }
        const rhsNum = parseStrictNumber(rhsStr);
        const valNum = typeof val === 'number' ? val : parseStrictNumber(String(val));
        if (rhsNum !== null && valNum !== null) {
          if (op === '=') return valNum === rhsNum;
          if (op === '<>') return valNum !== rhsNum;
          if (op === '<') return valNum < rhsNum;
          if (op === '<=') return valNum <= rhsNum;
          if (op === '>') return valNum > rhsNum;
          if (op === '>=') return valNum >= rhsNum;
        }
        const a = toText(val).toLowerCase();
        const b = rhsStr.toLowerCase();
        if (op === '=') return a === b;
        if (op === '<>') return a !== b;
        if (op === '<') return a < b;
        if (op === '<=') return a <= b;
        if (op === '>') return a > b;
        if (op === '>=') return a >= b;
      }
    }
    if (isEmpty) {
      return criteriaRaw === '' || criteriaRaw === null || criteriaRaw === undefined;
    }
    return valuesEqual(val, criteriaRaw);
  }

  function evalFormulaString(formulaStr, sheet, evalCell, visiting) {
    const expr = formulaStr.slice(1).trim();
    if (!expr) return '';
    const tokens = tokenizeFormula(expr);
    if (isErr(tokens)) return tokens;

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const take = () => tokens[pos++] || null;

    function expandRange(refA, refB) {
      const a = parseCellRef(refA);
      const b = parseCellRef(refB);
      if (!a || !b) return makeErr('#REF!');
      const r1 = Math.min(a.row, b.row);
      const r2 = Math.max(a.row, b.row);
      const c1 = Math.min(a.col, b.col);
      const c2 = Math.max(a.col, b.col);
      const vals = [];
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          vals.push(evalCell(sheet, r, c, visiting));
        }
      }
      return vals;
    }

    function unwrapSingle(v) {
      if (Array.isArray(v)) return v.length > 0 ? v[0] : '';
      return v;
    }

    function parseComparison() {
      let left = parseConcat();
      while (peek() && peek().type === 'op' && ['=', '<>', '<', '<=', '>', '>='].includes(peek().value)) {
        const op = take().value;
        const right = parseConcat();
        const a = unwrapSingle(left);
        const b = unwrapSingle(right);
        if (isErr(a)) return a;
        if (isErr(b)) return b;
        if (op === '=') left = valuesEqual(a, b);
        else if (op === '<>') left = !valuesEqual(a, b);
        else {
          const cmp = compareValues(a, b);
          if (op === '<') left = cmp < 0;
          else if (op === '<=') left = cmp <= 0;
          else if (op === '>') left = cmp > 0;
          else if (op === '>=') left = cmp >= 0;
        }
      }
      return left;
    }

    function parseConcat() {
      let left = parseAdditive();
      while (peek() && peek().type === 'op' && peek().value === '&') {
        take();
        const right = parseAdditive();
        const a = unwrapSingle(left);
        const b = unwrapSingle(right);
        if (isErr(a)) return a;
        if (isErr(b)) return b;
        left = toText(a) + toText(b);
      }
      return left;
    }

    function parseAdditive() {
      let left = parseMultiplicative();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = take().value;
        const right = parseMultiplicative();
        const a = toNumberStrict(unwrapSingle(left));
        if (isErr(a)) return a;
        const b = toNumberStrict(unwrapSingle(right));
        if (isErr(b)) return b;
        left = op === '+' ? a + b : a - b;
      }
      return left;
    }

    function parseMultiplicative() {
      let left = parseUnary();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
        const op = take().value;
        const right = parseUnary();
        const a = toNumberStrict(unwrapSingle(left));
        if (isErr(a)) return a;
        const b = toNumberStrict(unwrapSingle(right));
        if (isErr(b)) return b;
        if (op === '*') left = a * b;
        else if (op === '/') {
          if (b === 0) return makeErr('#DIV/0!');
          left = a / b;
        } else {
          if (b === 0) return makeErr('#DIV/0!');
          left = a % b;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = take().value;
        const v = toNumberStrict(unwrapSingle(parseUnary()));
        if (isErr(v)) return v;
        return op === '-' ? -v : v;
      }
      return parsePower();
    }

    function parsePower() {
      let left = parsePrimary();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        take();
        const right = parseUnary();
        const a = toNumberStrict(unwrapSingle(left));
        if (isErr(a)) return a;
        const b = toNumberStrict(unwrapSingle(right));
        if (isErr(b)) return b;
        const res = Math.pow(a, b);
        left = Number.isFinite(res) ? res : makeErr('#NUM!');
      }
      return left;
    }

    // 遅延評価用：IF / IFERROR の分岐スキップに使う
    function skipExpr() {
      let depth = 0;
      while (pos < tokens.length) {
        const t = tokens[pos];
        if (t.type === '(') depth += 1;
        else if (t.type === ')') {
          if (depth === 0) return;
          depth -= 1;
        } else if (t.type === ',' && depth === 0) {
          return;
        }
        pos += 1;
      }
    }

    function callFunction(rawName) {
      const fn = rawName.toUpperCase();
      take(); // '('

      if (fn === 'IF') {
        if (peek()?.type === ')') return makeErr('#ERROR!');
        const cond = unwrapSingle(parseComparison());
        if (isErr(cond)) {
          while (peek() && peek().type !== ')') {
            if (peek().type === ',') take();
            skipExpr();
          }
          if (peek()?.type !== ')') return makeErr('#ERROR!');
          take();
          return cond;
        }
        const condBool = toBool(cond);
        if (isErr(condBool)) return condBool;

        if (peek()?.type !== ',') return makeErr('#ERROR!');
        take();
        let result = false;
        if (condBool) {
          result = unwrapSingle(parseComparison());
          if (peek()?.type === ',') {
            take();
            skipExpr();
          }
        } else {
          skipExpr();
          if (peek()?.type === ',') {
            take();
            result = unwrapSingle(parseComparison());
          } else {
            result = false;
          }
        }
        if (peek()?.type !== ')') return makeErr('#ERROR!');
        take();
        return result;
      }

      if (fn === 'IFERROR') {
        if (peek()?.type === ')') return makeErr('#ERROR!');
        const val = unwrapSingle(parseComparison());
        if (peek()?.type !== ',') return makeErr('#ERROR!');
        take();
        let result = val;
        if (isErr(val)) {
          result = unwrapSingle(parseComparison());
        } else {
          skipExpr();
        }
        if (peek()?.type !== ')') return makeErr('#ERROR!');
        take();
        return result;
      }

      const args = [];
      if (peek() && peek().type !== ')') {
        while (true) {
          args.push(parseComparison());
          if (peek()?.type === ',') {
            take();
            continue;
          }
          break;
        }
      }
      if (peek()?.type !== ')') return makeErr('#ERROR!');
      take();

      if (fn === 'SUM') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        return nums.reduce((a, b) => a + b, 0);
      }
      if (fn === 'AVERAGE' || fn === 'AVG') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        if (nums.length === 0) return makeErr('#DIV/0!');
        return nums.reduce((a, b) => a + b, 0) / nums.length;
      }
      if (fn === 'MIN') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        return nums.length === 0 ? 0 : Math.min(...nums);
      }
      if (fn === 'MAX') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        return nums.length === 0 ? 0 : Math.max(...nums);
      }
      if (fn === 'MEDIAN') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        if (nums.length === 0) return makeErr('#NUM!');
        nums.sort((a, b) => a - b);
        const mid = Math.floor(nums.length / 2);
        return nums.length % 2 === 1 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
      }
      if (fn === 'PRODUCT') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        return nums.length === 0 ? 0 : nums.reduce((a, b) => a * b, 1);
      }
      if (fn === 'STDEV' || fn === 'STDEV.S') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        if (nums.length < 2) return makeErr('#DIV/0!');
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        const sq = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0);
        return Math.sqrt(sq / (nums.length - 1));
      }
      if (fn === 'COUNT') {
        const nums = flattenNumbers(args);
        if (isErr(nums)) return nums;
        return nums.length;
      }
      if (fn === 'COUNTA') {
        const all = flattenAllValues(args);
        return all.filter((v) => v !== '' && v !== null && v !== undefined).length;
      }
      if (fn === 'COUNTIF') {
        if (args.length < 2) return makeErr('#ERROR!');
        const range = Array.isArray(args[0]) ? args[0] : [args[0]];
        const crit = unwrapSingle(args[1]);
        if (isErr(crit)) return crit;
        let cnt = 0;
        for (const v of range) {
          if (isErr(v)) continue;
          if (matchesCriteria(v, crit)) cnt += 1;
        }
        return cnt;
      }
      if (fn === 'SUMIF') {
        if (args.length < 2) return makeErr('#ERROR!');
        const range = Array.isArray(args[0]) ? args[0] : [args[0]];
        const crit = unwrapSingle(args[1]);
        if (isErr(crit)) return crit;
        const sumRange = args.length >= 3 ? (Array.isArray(args[2]) ? args[2] : [args[2]]) : range;
        let sum = 0;
        for (let idx = 0; idx < range.length; idx++) {
          const v = range[idx];
          if (isErr(v)) continue;
          if (matchesCriteria(v, crit)) {
            const sv = sumRange[idx];
            if (typeof sv === 'number' && Number.isFinite(sv)) sum += sv;
            else if (typeof sv === 'string') {
              const p = parseStrictNumber(sv);
              if (p !== null) sum += p;
            }
          }
        }
        return sum;
      }
      if (fn === 'AND') {
        const all = flattenAllValues(args);
        if (all.length === 0) return makeErr('#VALUE!');
        for (const v of all) {
          const b = toBool(v);
          if (isErr(b)) return b;
          if (!b) return false;
        }
        return true;
      }
      if (fn === 'OR') {
        const all = flattenAllValues(args);
        if (all.length === 0) return makeErr('#VALUE!');
        for (const v of all) {
          const b = toBool(v);
          if (isErr(b)) return b;
          if (b) return true;
        }
        return false;
      }
      if (fn === 'NOT') {
        if (args.length < 1) return makeErr('#ERROR!');
        const b = toBool(unwrapSingle(args[0]));
        return isErr(b) ? b : !b;
      }
      if (fn === 'ROUND') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        if (isErr(num)) return num;
        const digits = args.length >= 2 ? toNumberStrict(unwrapSingle(args[1])) : 0;
        if (isErr(digits)) return digits;
        const factor = Math.pow(10, Math.round(digits));
        return Math.round(num * factor) / factor;
      }
      if (fn === 'FLOOR') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        return isErr(num) ? num : Math.floor(num);
      }
      if (fn === 'CEIL' || fn === 'CEILING') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        return isErr(num) ? num : Math.ceil(num);
      }
      if (fn === 'INT') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        return isErr(num) ? num : Math.floor(num);
      }
      if (fn === 'ABS') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        return isErr(num) ? num : Math.abs(num);
      }
      if (fn === 'SQRT') {
        if (args.length < 1) return makeErr('#ERROR!');
        const num = toNumberStrict(unwrapSingle(args[0]));
        if (isErr(num)) return num;
        return num < 0 ? makeErr('#NUM!') : Math.sqrt(num);
      }
      if (fn === 'POW' || fn === 'POWER') {
        if (args.length < 2) return makeErr('#ERROR!');
        const a = toNumberStrict(unwrapSingle(args[0]));
        if (isErr(a)) return a;
        const b = toNumberStrict(unwrapSingle(args[1]));
        if (isErr(b)) return b;
        const r = Math.pow(a, b);
        return Number.isFinite(r) ? r : makeErr('#NUM!');
      }
      if (fn === 'MOD') {
        if (args.length < 2) return makeErr('#ERROR!');
        const a = toNumberStrict(unwrapSingle(args[0]));
        if (isErr(a)) return a;
        const b = toNumberStrict(unwrapSingle(args[1]));
        if (isErr(b)) return b;
        return b === 0 ? makeErr('#DIV/0!') : a % b;
      }
      if (fn === 'CONCAT' || fn === 'CONCATENATE') {
        const all = flattenAllValues(args);
        for (const v of all) if (isErr(v)) return v;
        return all.map((v) => toText(v)).join('');
      }
      if (fn === 'LEN') {
        if (args.length < 1) return makeErr('#ERROR!');
        const v = unwrapSingle(args[0]);
        return isErr(v) ? v : Array.from(toText(v)).length;
      }
      if (fn === 'UPPER') {
        if (args.length < 1) return makeErr('#ERROR!');
        const v = unwrapSingle(args[0]);
        return isErr(v) ? v : toText(v).toUpperCase();
      }
      if (fn === 'LOWER') {
        if (args.length < 1) return makeErr('#ERROR!');
        const v = unwrapSingle(args[0]);
        return isErr(v) ? v : toText(v).toLowerCase();
      }
      if (fn === 'TRIM') {
        if (args.length < 1) return makeErr('#ERROR!');
        const v = unwrapSingle(args[0]);
        return isErr(v) ? v : toText(v).trim();
      }

      return makeErr('#NAME?');
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) return makeErr('#ERROR!');
      if (tok.type === 'num' || tok.type === 'str') {
        take();
        return tok.value;
      }
      if (tok.type === '(') {
        take();
        const v = parseComparison();
        if (peek()?.type !== ')') return makeErr('#ERROR!');
        take();
        return v;
      }
      if (tok.type === 'ident') {
        take();
        if (peek()?.type === '(') {
          return callFunction(tok.value);
        }
        if (peek()?.type === ':') {
          take();
          const endTok = take();
          if (!endTok || endTok.type !== 'ident') return makeErr('#REF!');
          return expandRange(tok.value, endTok.value);
        }
        const up = tok.value.toUpperCase();
        if (up === 'TRUE') return true;
        if (up === 'FALSE') return false;
        const ref = parseCellRef(tok.value);
        if (!ref) return makeErr('#NAME?');
        return evalCell(sheet, ref.row, ref.col, visiting);
      }
      return makeErr('#ERROR!');
    }

    const res = parseComparison();
    if (pos !== tokens.length) return makeErr('#ERROR!');
    return unwrapSingle(res);
  }

  // ===== CSV パーサー & シリアライザー =====
  function parseCsv(text) {
    const src = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (src[i + 1] === '\n') i += 1;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function csvEscape(val) {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function sanitizeFilename(name) {
    return String(name || 'sheet').trim().replace(/[\\/:*?"<>|]+/g, '_') || 'sheet';
  }

  // ===== サンプルデータ =====
  function makeEmptySheet(name, rows = 30, cols = 12) {
    return {
      id: makeId(),
      name,
      rows,
      cols,
      colWidths: {},
      cells: {},
    };
  }

  function createSampleWorkbook() {
    const budget = makeEmptySheet('月次予算', 28, 10);
    budget.colWidths = { 0: 148, 1: 108, 2: 108, 3: 108, 4: 96 };
    const headStyle = { bold: true, align: 'center', bg: 'rgba(14, 165, 233, 0.22)' };
    const set = (r, c, raw, style) => {
      budget.cells[addrOf(r, c)] = style ? { raw: String(raw), style } : { raw: String(raw) };
    };
    set(0, 0, 'カテゴリ', headStyle);
    set(0, 1, '予算', headStyle);
    set(0, 2, '実績', headStyle);
    set(0, 3, '差額', headStyle);
    set(0, 4, '判定', headStyle);

    const items = [
      ['家賃・住居', 78000, 78000],
      ['食費', 40000, 36500],
      ['光熱・通信', 18000, 19200],
      ['交通・交際', 22000, 17400],
      ['趣味・サブスク', 15000, 12800],
      ['日用品', 8000, 6400],
    ];
    items.forEach(([name, bud, act], i) => {
      const r = i + 1;
      set(r, 0, name);
      set(r, 1, bud, { fmt: 'currency', align: 'right' });
      set(r, 2, act, { fmt: 'currency', align: 'right' });
      set(r, 3, `=B${r + 1}-C${r + 1}`, { fmt: 'currency', align: 'right' });
      set(r, 4, `=IF(D${r + 1}>=0,"OK","超過")`, { align: 'center' });
    });

    const totStyle = { bold: true, bg: 'rgba(16, 185, 129, 0.22)' };
    set(7, 0, '合計', totStyle);
    set(7, 1, '=SUM(B2:B7)', { ...totStyle, fmt: 'currency', align: 'right' });
    set(7, 2, '=SUM(C2:C7)', { ...totStyle, fmt: 'currency', align: 'right' });
    set(7, 3, '=SUM(D2:D7)', { ...totStyle, fmt: 'currency', align: 'right' });
    set(7, 4, '=IF(D8>=0,"黒字","赤字")', { ...totStyle, align: 'center' });

    set(8, 0, '平均');
    set(8, 1, '=AVERAGE(B2:B7)', { fmt: 'currency', align: 'right' });
    set(8, 2, '=AVERAGE(C2:C7)', { fmt: 'currency', align: 'right' });

    set(9, 0, '最大');
    set(9, 1, '=MAX(B2:B7)', { fmt: 'currency', align: 'right' });
    set(9, 2, '=MAX(C2:C7)', { fmt: 'currency', align: 'right' });

    set(11, 0, '消化率', { bold: true });
    set(11, 1, '=C8/B8', { fmt: 'percent', align: 'right', bold: true });

    const sales = makeEmptySheet('売上集計', 24, 10);
    sales.colWidths = { 0: 140, 1: 94, 2: 84, 3: 108, 4: 90 };
    const sSet = (r, c, raw, style) => {
      sales.cells[addrOf(r, c)] = style ? { raw: String(raw), style } : { raw: String(raw) };
    };
    ['商品名', '単価', '数量', '売上金額', '構成比'].forEach((h, i) => sSet(0, i, h, headStyle));
    [
      ['ブレンドコーヒー', 480, 120],
      ['カフェラテ', 550, 95],
      ['チーズケーキ', 620, 48],
      ['サンドイッチ', 780, 34],
      ['焼き菓子セット', 1200, 22],
    ].forEach(([name, price, qty], i) => {
      const r = i + 1;
      sSet(r, 0, name);
      sSet(r, 1, price, { fmt: 'currency', align: 'right' });
      sSet(r, 2, qty, { align: 'right' });
      sSet(r, 3, `=B${r + 1}*C${r + 1}`, { fmt: 'currency', align: 'right' });
      sSet(r, 4, `=D${r + 1}/$D$7`, { fmt: 'percent', align: 'right' });
    });
    sSet(6, 0, '総合計', totStyle);
    sSet(6, 1, '', totStyle);
    sSet(6, 2, '=SUM(C2:C6)', { ...totStyle, align: 'right' });
    sSet(6, 3, '=SUM(D2:D6)', { ...totStyle, fmt: 'currency', align: 'right' });
    sSet(6, 4, '=SUM(E2:E6)', { ...totStyle, fmt: 'percent', align: 'right' });

    return {
      activeSheetId: budget.id,
      sheets: [budget, sales],
    };
  }

  function loadWorkbook() {
    const raw = storageGet(STORAGE_KEY, null);
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.sheets) || raw.sheets.length === 0) {
      return createSampleWorkbook();
    }
    const sheets = raw.sheets
      .filter((s) => s && typeof s === 'object' && typeof s.name === 'string')
      .map((s) => {
        const colWidths = {};
        if (s.colWidths && typeof s.colWidths === 'object' && !Array.isArray(s.colWidths)) {
          Object.entries(s.colWidths).forEach(([k, v]) => {
            const idx = Number(k);
            const w = Number(v);
            if (Number.isInteger(idx) && idx >= 0 && idx < MAX_COLS && Number.isFinite(w)) {
              colWidths[idx] = clamp(Math.round(w), MIN_COL_WIDTH, MAX_COL_WIDTH);
            }
          });
        }
        return {
          id: typeof s.id === 'string' && s.id ? s.id : makeId(),
          name: s.name.trim().slice(0, 24) || 'Sheet',
          rows: clamp(Math.round(Number(s.rows) || 30), 10, MAX_ROWS),
          cols: clamp(Math.round(Number(s.cols) || 12), 4, MAX_COLS),
          colWidths,
          cells: sanitizeCells(s.cells),
        };
      });
    if (sheets.length === 0) return createSampleWorkbook();
    const activeSheetId = sheets.some((s) => s.id === raw.activeSheetId)
      ? raw.activeSheetId
      : sheets[0].id;
    return { activeSheetId, sheets };
  }

  function formatDisplayValue(val, fmt) {
    if (isErr(val)) return val.__err;
    if (val === '' || val === null || val === undefined) return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) return '#NUM!';
      if (fmt === 'currency') {
        const rounded = Math.round(val);
        return rounded < 0 ? `-¥${Math.abs(rounded).toLocaleString('ja-JP')}` : `¥${rounded.toLocaleString('ja-JP')}`;
      }
      if (fmt === 'percent') {
        return `${(val * 100).toFixed(1).replace(/\.0$/, '')}%`;
      }
      if (fmt === 'fixed2') {
        return val.toLocaleString('ja-JP', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      const clean = parseFloat(val.toPrecision(12));
      return Math.abs(clean) >= 1000
        ? clean.toLocaleString('ja-JP', { maximumFractionDigits: 10 })
        : String(clean);
    }
    return String(val);
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  // ===== グラフ描画 =====
  function drawChartCanvas(canvas, chartType, labels, values, seriesTitle) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textColor = isLight ? '#334155' : '#cbd5e1';
    const gridColor = isLight ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.2)';

    if (values.length === 0) {
      ctx.fillStyle = textColor;
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('数値を含むセル範囲を選択してから「グラフ」を押してください', w / 2, h / 2);
      return;
    }

    if (chartType === 'pie') {
      const positive = values.map((v, i) => ({ label: labels[i], val: Math.max(0, v) })).filter((d) => d.val > 0);
      const total = positive.reduce((a, b) => a + b.val, 0);
      if (total <= 0) {
        ctx.fillStyle = textColor;
        ctx.font = '700 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('円グラフには正の数値が必要です', w / 2, h / 2);
        return;
      }
      const radius = Math.max(24, Math.min(w * 0.24, h * 0.38));
      const cx = Math.max(radius + 16, Math.min(w * 0.3, radius + 34));
      const cy = h * 0.5;
      let angle = -Math.PI / 2;
      positive.forEach((d, idx) => {
        const slice = (d.val / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, angle, angle + slice);
        ctx.closePath();
        ctx.fillStyle = CHART_COLORS[idx % CHART_COLORS.length];
        ctx.fill();
        angle += slice;
      });
      // 凡例
      const lx = cx + radius + 22;
      const availW = Math.max(40, w - lx - 10);
      let ly = 24;
      ctx.font = '600 11px "JetBrains Mono", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      positive.slice(0, 10).forEach((d, idx) => {
        ctx.fillStyle = CHART_COLORS[idx % CHART_COLORS.length];
        ctx.fillRect(lx, ly - 5, 10, 10);
        ctx.fillStyle = textColor;
        const pct = ((d.val / total) * 100).toFixed(1);
        const name = d.label.length > 10 ? `${d.label.slice(0, 10)}…` : d.label;
        ctx.fillText(`${name} (${pct}%)`, lx + 16, ly, availW - 16);
        ly += 22;
      });
      return;
    }

    const padL = 56;
    const padR = 18;
    const padT = seriesTitle ? 28 : 16;
    const padB = 38;
    const plotW = Math.max(20, w - padL - padR);
    const plotH = Math.max(20, h - padT - padB);
    const minVal = Math.min(0, ...values);
    const maxVal = Math.max(0, ...values);
    const span = Math.max(1, maxVal - minVal);
    const yOf = (v) => padT + plotH - ((v - minVal) / span) * plotH;

    if (seriesTitle) {
      ctx.fillStyle = textColor;
      ctx.font = '700 11.5px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(seriesTitle, padL, 14, plotW);
    }

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    for (let s = 0; s <= 4; s++) {
      const val = minVal + (span * s) / 4;
      const y = yOf(val);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.fillText(
        Math.abs(val) >= 1000 ? `${Math.round(val).toLocaleString()}` : `${parseFloat(val.toFixed(1))}`,
        padL - 7,
        y
      );
    }

    const zeroY = yOf(0);
    const slotW = plotW / values.length;

    if (chartType === 'bar') {
      const barW = Math.max(6, Math.min(48, slotW * 0.64));
      values.forEach((v, i) => {
        const x = padL + i * slotW + (slotW - barW) / 2;
        const y = yOf(v);
        const bh = Math.abs(zeroY - y);
        ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
        roundedRectPath(ctx, x, Math.min(y, zeroY), barW, Math.max(2, bh), 4);
        ctx.fill();
      });
    } else {
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = padL + i * slotW + slotW / 2;
        const y = yOf(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
      values.forEach((v, i) => {
        const x = padL + i * slotW + slotW / 2;
        const y = yOf(v);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#0ea5e9';
        ctx.fill();
      });
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 10px sans-serif';
    values.forEach((_, i) => {
      const x = padL + i * slotW + slotW / 2;
      const lbl = labels[i];
      const maxChars = slotW < 42 ? 3 : slotW < 70 ? 5 : 8;
      const short = lbl.length > maxChars ? `${lbl.slice(0, maxChars)}…` : lbl;
      ctx.fillText(short, x, padT + plotH + 8, Math.max(18, slotW - 4));
    });
  }

  OS.registerApp({
    id: 'spreadsheet',
    title: '表計算エディタ',
    description: 'SUM・IF などの数式、複数シート、列幅調整、簡易グラフ、CSV 入出力に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="9" x2="15" y2="21"/></svg>',
    accent: 'linear-gradient(135deg, #059669, #10b981)',
    width: 860,
    height: 600,
    minWidth: 500,
    minHeight: 400,
    order: 260,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let wb = loadWorkbook();
      let undoStack = [];
      let redoStack = [];
      let saveTimer = null;

      let activeCell = { r: 0, c: 0 };
      let selAnchor = { r: 0, c: 0 };
      let selEnd = { r: 0, c: 0 };
      let isDraggingSel = false;
      let editingCell = null; // { r, c, original }
      let isCommitting = false;
      let fxEditTarget = null; // { sheetId, r, c }
      let fxDirty = false;
      let deleteSheetConfirmId = null;
      let deleteSheetTimer = null;
      let resizeState = null; // { col, startX, startW, beforeSnap, changed }
      let evalCache = new Map();
      let chartType = 'bar';
      const pendingObjectUrls = new Set();

      body.innerHTML = `
        <div class="yss-app">
          <div class="yss-toolbar">
            <div class="yss-tgroup">
              <button type="button" class="yss-btn" id="yss-undo" title="元に戻す (Ctrl+Z)" aria-label="元に戻す" disabled>↩</button>
              <button type="button" class="yss-btn" id="yss-redo" title="やり直し (Ctrl+Y)" aria-label="やり直し" disabled>↪</button>
              <span class="yss-sep"></span>
              <button type="button" class="yss-btn" id="yss-bold" title="太字 (Ctrl+B)" aria-pressed="false"><b>B</b></button>
              <button type="button" class="yss-btn" id="yss-italic" title="斜体 (Ctrl+I)" aria-pressed="false"><i>I</i></button>
              <button type="button" class="yss-btn" data-align="left" title="左揃え" aria-pressed="false">左</button>
              <button type="button" class="yss-btn" data-align="center" title="中央揃え" aria-pressed="false">中</button>
              <button type="button" class="yss-btn" data-align="right" title="右揃え" aria-pressed="false">右</button>
              <select class="yss-select" id="yss-fmt" title="表示形式" aria-label="表示形式">
                <option value="">標準</option>
                <option value="currency">¥ 通貨</option>
                <option value="percent">% 割合</option>
                <option value="fixed2">0.00 小数</option>
              </select>
              <select class="yss-select" id="yss-bg" title="背景色" aria-label="背景色">
                ${BG_SWATCHES.map((s) => `<option value="${s.value}">塗:${s.label}</option>`).join('')}
              </select>
              <select class="yss-select" id="yss-fg" title="文字色" aria-label="文字色">
                ${TEXT_SWATCHES.map((s) => `<option value="${s.value}">字:${s.label}</option>`).join('')}
              </select>
              <span class="yss-sep"></span>
              <button type="button" class="yss-btn" id="yss-sort-asc" title="選択列で昇順ソート">↑順</button>
              <button type="button" class="yss-btn" id="yss-sort-desc" title="選択列で降順ソート">↓順</button>
              <button type="button" class="yss-btn" id="yss-chart-btn" title="選択範囲をグラフ化">📊 グラフ</button>
              <span class="yss-sep"></span>
              <button type="button" class="yss-btn" id="yss-add-row" title="行を5行追加">＋行</button>
              <button type="button" class="yss-btn" id="yss-add-col" title="列を2列追加">＋列</button>
            </div>
            <div class="yss-tgroup" style="margin-left:auto">
              <button type="button" class="yss-btn" id="yss-help-btn" title="使える関数一覧" aria-label="関数ヘルプ">?</button>
              <button type="button" class="yss-btn" id="yss-import-csv">CSV読込</button>
              <input type="file" id="yss-csv-file" accept=".csv,text/csv,text/plain" hidden />
              <button type="button" class="yss-btn is-primary" id="yss-export-csv">CSV保存</button>
            </div>
          </div>

          <div class="yss-fxbar">
            <span class="yss-cell-badge" id="yss-addr-badge">A1</span>
            <span class="yss-fx-label">fx</span>
            <input type="text" class="yss-fx-input" id="yss-fx-input" placeholder="値または =SUM(A1:A5) などの数式..." aria-label="数式バー" spellcheck="false" autocomplete="off" />
          </div>

          <div class="yss-grid-wrap" id="yss-grid-wrap" tabindex="0"></div>

          <div class="yss-sheetbar">
            <div class="yss-sheets" id="yss-sheets"></div>
            <div class="yss-status">
              <span id="yss-sel-stats"></span>
              <span class="yss-save-dot" id="yss-save-state">保存済み</span>
            </div>
          </div>

          <!-- グラフモーダル -->
          <div class="yss-modal-backdrop" id="yss-chart-modal" role="dialog" aria-modal="true" aria-label="簡易グラフ" hidden>
            <div class="yss-modal">
              <div class="yss-modal-head">
                <h3>簡易グラフ（選択範囲から生成）</h3>
                <div class="yss-tgroup">
                  <button type="button" class="yss-btn is-active" data-chart-type="bar" aria-pressed="true">棒</button>
                  <button type="button" class="yss-btn" data-chart-type="line" aria-pressed="false">折れ線</button>
                  <button type="button" class="yss-btn" data-chart-type="pie" aria-pressed="false">円</button>
                  <button type="button" class="yss-btn" id="yss-chart-close">閉じる</button>
                </div>
              </div>
              <div class="yss-chart-canvas-wrap">
                <canvas class="yss-chart-canvas" id="yss-chart-canvas"></canvas>
              </div>
              <div class="yss-chart-note" id="yss-chart-note"></div>
            </div>
          </div>

          <!-- 関数ヘルプモーダル -->
          <div class="yss-modal-backdrop" id="yss-help-modal" role="dialog" aria-modal="true" aria-label="対応している数式・関数" hidden>
            <div class="yss-modal" style="max-width:500px">
              <div class="yss-modal-head">
                <h3>対応している数式・関数</h3>
                <button type="button" class="yss-btn" id="yss-help-close">閉じる</button>
              </div>
              <div class="yss-help-list">
                <div><code>SUM(A1:A5)</code> 合計</div>
                <div><code>AVERAGE(A1:A5)</code> 平均</div>
                <div><code>MIN / MAX / MEDIAN</code> 最小/最大/中央値</div>
                <div><code>COUNT / COUNTA</code> 数値数/入力数</div>
                <div><code>COUNTIF(A1:A5, "&gt;100")</code> 条件数</div>
                <div><code>SUMIF(A1:A5, "OK", B1:B5)</code> 条件合計</div>
                <div><code>IF(A1&gt;=0, "OK", "NG")</code> 条件分岐</div>
                <div><code>IFERROR(A1/B1, 0)</code> エラー回避</div>
                <div><code>AND / OR / NOT</code> 論理演算</div>
                <div><code>ROUND / FLOOR / CEIL</code> 丸め</div>
                <div><code>ABS / SQRT / POW / MOD</code> 数学</div>
                <div><code>PRODUCT / STDEV</code> 積 / 標準偏差</div>
                <div><code>CONCAT / LEN / UPPER / TRIM</code> 文字</div>
              </div>
              <div class="yss-chart-note">
                ショートカット: <code>Ctrl+C/V</code>（TSVコピペ）・<code>Ctrl+Z/Y</code>・<code>Ctrl+B/I</code>・<code>F2</code>（編集）・列ヘッダ右端ドラッグ（列幅調整）・タブダブルクリック（シート名変更）
              </div>
            </div>
          </div>
        </div>
      `;

      const undoBtn = body.querySelector('#yss-undo');
      const redoBtn = body.querySelector('#yss-redo');
      const boldBtn = body.querySelector('#yss-bold');
      const italicBtn = body.querySelector('#yss-italic');
      const fmtSel = body.querySelector('#yss-fmt');
      const bgSel = body.querySelector('#yss-bg');
      const fgSel = body.querySelector('#yss-fg');
      const addrBadge = body.querySelector('#yss-addr-badge');
      const fxInput = body.querySelector('#yss-fx-input');
      const gridWrap = body.querySelector('#yss-grid-wrap');
      const sheetsEl = body.querySelector('#yss-sheets');
      const selStatsEl = body.querySelector('#yss-sel-stats');
      const saveStateEl = body.querySelector('#yss-save-state');
      const csvFileEl = body.querySelector('#yss-csv-file');
      const chartModal = body.querySelector('#yss-chart-modal');
      const chartCanvas = body.querySelector('#yss-chart-canvas');
      const chartNote = body.querySelector('#yss-chart-note');
      const helpModal = body.querySelector('#yss-help-modal');

      const getSheet = () => wb.sheets.find((s) => s.id === wb.activeSheetId) || wb.sheets[0];

      function clampSelectionToSheet() {
        const sheet = getSheet();
        activeCell = {
          r: clamp(activeCell.r, 0, sheet.rows - 1),
          c: clamp(activeCell.c, 0, sheet.cols - 1),
        };
        selAnchor = {
          r: clamp(selAnchor.r, 0, sheet.rows - 1),
          c: clamp(selAnchor.c, 0, sheet.cols - 1),
        };
        selEnd = {
          r: clamp(selEnd.r, 0, sheet.rows - 1),
          c: clamp(selEnd.c, 0, sheet.cols - 1),
        };
      }

      function getNormRange() {
        return {
          r1: Math.min(selAnchor.r, selEnd.r),
          r2: Math.max(selAnchor.r, selEnd.r),
          c1: Math.min(selAnchor.c, selEnd.c),
          c2: Math.max(selAnchor.c, selEnd.c),
        };
      }

      function snapshotWb() {
        return JSON.stringify(wb);
      }

      function pushUndo(customSnap = null) {
        undoStack.push(customSnap !== null ? customSnap : snapshotWb());
        if (undoStack.length > MAX_UNDO) undoStack.shift();
        redoStack = [];
        updateUndoButtons();
      }

      function updateUndoButtons() {
        undoBtn.disabled = undoStack.length === 0;
        redoBtn.disabled = redoStack.length === 0;
      }

      function persistNow() {
        const ok = storageSet(STORAGE_KEY, wb);
        if (!closed) {
          saveStateEl.textContent = ok ? '自動保存済み' : '容量不足';
        }
      }

      function scheduleSave() {
        if (saveTimer !== null) clearTimeout(saveTimer);
        saveStateEl.textContent = '保存中...';
        saveTimer = setTimeout(() => {
          saveTimer = null;
          persistNow();
        }, 300);
      }

      function downloadBlob(content, filename, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        pendingObjectUrls.add(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => {
          URL.revokeObjectURL(url);
          pendingObjectUrls.delete(url);
        }, 1200);
      }

      function resetCache() {
        evalCache = new Map();
      }

      function evalCell(sheet, r, c, visiting = new Set()) {
        if (r < 0 || c < 0 || r >= MAX_ROWS || c >= MAX_COLS) return makeErr('#REF!');
        const key = `${sheet.id}:${r}:${c}`;
        if (evalCache.has(key)) return evalCache.get(key);
        if (visiting.has(key)) return makeErr('#CYCLE!');

        const cell = sheet.cells[addrOf(r, c)];
        const raw = cell && typeof cell.raw === 'string' ? cell.raw : '';
        if (!raw) {
          evalCache.set(key, '');
          return '';
        }

        if (raw.startsWith('=')) {
          visiting.add(key);
          const result = evalFormulaString(raw, sheet, evalCell, visiting);
          visiting.delete(key);
          evalCache.set(key, result);
          return result;
        }

        const lit = parseLiteralRaw(raw);
        evalCache.set(key, lit);
        return lit;
      }

      function getCellObj(sheet, r, c) {
        return sheet.cells[addrOf(r, c)] || null;
      }

      function setCellRaw(sheet, r, c, rawVal) {
        const addr = addrOf(r, c);
        const raw = String(rawVal ?? '');
        const existing = sheet.cells[addr];
        if (!raw) {
          if (existing?.style && Object.keys(existing.style).length > 0) {
            sheet.cells[addr] = { raw: '', style: { ...existing.style } };
          } else {
            delete sheet.cells[addr];
          }
          return;
        }
        sheet.cells[addr] = existing?.style ? { raw, style: { ...existing.style } } : { raw };
      }

      function commitFxInput() {
        const target = fxEditTarget;
        const dirty = fxDirty;
        fxEditTarget = null;
        fxDirty = false;
        if (!target || !dirty) return false;
        const sheet = wb.sheets.find((s) => s.id === target.sheetId);
        if (!sheet) return false;
        const curRaw = sheet.cells[addrOf(target.r, target.c)]?.raw || '';
        const nextRaw = fxInput.value;
        if (nextRaw === curRaw) return false;
        pushUndo();
        setCellRaw(sheet, target.r, target.c, nextRaw);
        scheduleSave();
        renderGrid();
        return true;
      }

      function updateSelectionUI() {
        clampSelectionToSheet();
        const sheet = getSheet();
        const nr = getNormRange();
        const single = nr.r1 === nr.r2 && nr.c1 === nr.c2;
        addrBadge.textContent = single ? addrOf(nr.r1, nr.c1) : `${addrOf(nr.r1, nr.c1)}:${addrOf(nr.r2, nr.c2)}`;

        const activeObj = getCellObj(sheet, activeCell.r, activeCell.c);
        if (document.activeElement !== fxInput) {
          fxInput.value = activeObj?.raw || '';
        }

        // ツールバーの現在セル状態反映
        const st = activeObj?.style || {};
        const isBold = Boolean(st.bold);
        const isItalic = Boolean(st.italic);
        boldBtn.classList.toggle('is-active', isBold);
        boldBtn.setAttribute('aria-pressed', isBold ? 'true' : 'false');
        italicBtn.classList.toggle('is-active', isItalic);
        italicBtn.setAttribute('aria-pressed', isItalic ? 'true' : 'false');
        body.querySelectorAll('[data-align]').forEach((btn) => {
          const active = st.align === btn.dataset.align;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        fmtSel.value = st.fmt || '';
        bgSel.value = st.bg || '';
        fgSel.value = st.color || '';

        // セルとヘッダのハイライト更新（全再描画しないので高速）
        gridWrap.querySelectorAll('.yss-td.is-active, .yss-td.is-in-range').forEach((el) => {
          el.classList.remove('is-active', 'is-in-range');
        });
        gridWrap.querySelectorAll('.yss-th-col.is-sel-col').forEach((el) => el.classList.remove('is-sel-col'));
        gridWrap.querySelectorAll('.yss-th-row.is-sel-row').forEach((el) => el.classList.remove('is-sel-row'));

        for (let c = nr.c1; c <= nr.c2; c++) {
          const th = gridWrap.querySelector(`.yss-th-col[data-col="${c}"]`);
          if (th) th.classList.add('is-sel-col');
        }
        for (let r = nr.r1; r <= nr.r2; r++) {
          const th = gridWrap.querySelector(`.yss-th-row[data-row="${r}"]`);
          if (th) th.classList.add('is-sel-row');
          for (let c = nr.c1; c <= nr.c2; c++) {
            const td = gridWrap.querySelector(`.yss-td[data-r="${r}"][data-c="${c}"]`);
            if (td) {
              if (!single) td.classList.add('is-in-range');
              if (r === activeCell.r && c === activeCell.c) td.classList.add('is-active');
            }
          }
        }

        // ステータスバー自動集計
        const nums = [];
        let nonEmpty = 0;
        const limitCells = 500;
        let checked = 0;
        for (let r = nr.r1; r <= nr.r2 && checked < limitCells; r++) {
          for (let c = nr.c1; c <= nr.c2 && checked < limitCells; c++) {
            checked += 1;
            const v = evalCell(sheet, r, c);
            if (v !== '' && !isErr(v)) nonEmpty += 1;
            if (typeof v === 'number' && Number.isFinite(v)) nums.push(v);
          }
        }
        if (nums.length >= 2) {
          const sum = nums.reduce((a, b) => a + b, 0);
          const avg = sum / nums.length;
          const fmtNum = (x) => parseFloat(x.toPrecision(10)).toLocaleString('ja-JP');
          selStatsEl.innerHTML = `個数: <strong>${nums.length}</strong> / 合計: <strong>${fmtNum(sum)}</strong> / 平均: <strong>${fmtNum(avg)}</strong> / 最小: <strong>${fmtNum(Math.min(...nums))}</strong> / 最大: <strong>${fmtNum(Math.max(...nums))}</strong>`;
        } else if (nonEmpty > 0 && !single) {
          selStatsEl.innerHTML = `入力セル: <strong>${nonEmpty}</strong>`;
        } else {
          selStatsEl.textContent = '';
        }
      }

      function renderGrid() {
        resetCache();
        clampSelectionToSheet();
        const sheet = getSheet();
        const widths = Array.from({ length: sheet.cols }, (_, c) => {
          const w = Number(sheet.colWidths[c]);
          return Number.isFinite(w) ? clamp(w, MIN_COL_WIDTH, MAX_COL_WIDTH) : DEFAULT_COL_WIDTH;
        });

        let html = '<table class="yss-table"><colgroup><col style="width:42px">';
        for (let c = 0; c < sheet.cols; c++) {
          html += `<col data-col-w="${c}" style="width:${widths[c]}px">`;
        }
        html += '</colgroup><thead><tr><th class="yss-th-corner" title="全選択">◢</th>';
        for (let c = 0; c < sheet.cols; c++) {
          html += `<th class="yss-th-col" data-col="${c}">${colToName(c)}<div class="yss-col-resizer" data-resize-col="${c}" title="ドラッグで列幅変更"></div></th>`;
        }
        html += '</tr></thead><tbody>';

        for (let r = 0; r < sheet.rows; r++) {
          html += `<tr><th class="yss-th-row" data-row="${r}">${r + 1}</th>`;
          for (let c = 0; c < sheet.cols; c++) {
            const cellObj = sheet.cells[addrOf(r, c)];
            const st = cellObj?.style || {};
            const val = evalCell(sheet, r, c);
            const errFlag = isErr(val);
            const disp = formatDisplayValue(val, st.fmt || '');
            const cssParts = [];
            if (st.bold) cssParts.push('font-weight:800');
            if (st.italic) cssParts.push('font-style:italic');
            if (st.align) cssParts.push(`text-align:${st.align}`);
            else if (typeof val === 'number') cssParts.push('text-align:right');
            if (st.bg) cssParts.push(`background:${st.bg}`);
            if (st.color) cssParts.push(`color:${st.color}`);
            const styleAttr = cssParts.length > 0 ? ` style="${esc(cssParts.join(';'))}"` : '';
            html += `<td class="yss-td${errFlag ? ' is-error' : ''}" data-r="${r}" data-c="${c}"${styleAttr}>${esc(disp)}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table>';
        gridWrap.innerHTML = html;
        updateSelectionUI();
      }

      function renderSheetTabs() {
        sheetsEl.innerHTML =
          wb.sheets
            .map((s) => {
              const active = s.id === wb.activeSheetId;
              const isConfirm = deleteSheetConfirmId === s.id;
              const delBtn =
                wb.sheets.length > 1
                  ? `<button type="button" class="yss-sheet-del${isConfirm ? ' is-confirm' : ''}" data-del-sheet="${esc(s.id)}" title="シート削除">${isConfirm ? '削除?' : '×'}</button>`
                  : '';
              return `<div class="yss-sheet-tab${active ? ' is-active' : ''}" data-sheet-id="${esc(s.id)}" title="ダブルクリックで名前変更"><span class="yss-sheet-name">${esc(s.name)}</span>${delBtn}</div>`;
            })
            .join('') +
          `<button type="button" class="yss-btn" id="yss-add-sheet" style="height:25px;padding:0 8px" title="新規シート追加" aria-label="新規シート追加">＋</button>`;
      }

      function startInlineSheetRename(tabEl, sheet) {
        const nameSpan = tabEl.querySelector('.yss-sheet-name');
        if (!nameSpan || tabEl.querySelector('.yss-sheet-rename-in')) return;
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'yss-sheet-rename-in';
        inp.value = sheet.name;
        inp.maxLength = 24;
        nameSpan.replaceWith(inp);
        inp.focus();
        inp.select();

        let done = false;
        const finish = (save) => {
          if (done) return;
          done = true;
          const next = inp.value.trim().slice(0, 24);
          if (save && next && next !== sheet.name) {
            pushUndo();
            sheet.name = next;
            scheduleSave();
          }
          renderSheetTabs();
        };

        inp.addEventListener('click', (ev) => ev.stopPropagation());
        inp.addEventListener('keydown', (ev) => {
          if (ev.isComposing || ev.keyCode === 229) return;
          if (ev.key === 'Enter') {
            ev.preventDefault();
            finish(true);
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            finish(false);
          }
        });
        inp.addEventListener('blur', () => finish(true));
      }

      function scrollActiveIntoView() {
        const td = gridWrap.querySelector(`.yss-td[data-r="${activeCell.r}"][data-c="${activeCell.c}"]`);
        if (td) td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }

      function moveActive(dr, dc, extendRange = false) {
        const sheet = getSheet();
        const nr = clamp((extendRange ? selEnd.r : activeCell.r) + dr, 0, sheet.rows - 1);
        const nc = clamp((extendRange ? selEnd.c : activeCell.c) + dc, 0, sheet.cols - 1);
        if (extendRange) {
          selEnd = { r: nr, c: nc };
        } else {
          activeCell = { r: nr, c: nc };
          selAnchor = { r: nr, c: nc };
          selEnd = { r: nr, c: nc };
        }
        updateSelectionUI();
        const td = gridWrap.querySelector(`.yss-td[data-r="${nr}"][data-c="${nc}"]`);
        if (td) td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }

      function startEditCell(r, c, initialChar = null) {
        if (editingCell) commitEdit(true);
        const sheet = getSheet();
        const td = gridWrap.querySelector(`.yss-td[data-r="${r}"][data-c="${c}"]`);
        if (!td) return;

        activeCell = { r, c };
        selAnchor = { r, c };
        selEnd = { r, c };
        updateSelectionUI();

        const origRaw = sheet.cells[addrOf(r, c)]?.raw || '';
        editingCell = { r, c, original: origRaw };
        td.classList.add('is-editing');
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'yss-cell-editor';
        input.value = initialChar !== null ? initialChar : origRaw;
        input.spellcheck = false;
        td.appendChild(input);
        input.focus();
        const len = input.value.length;
        input.setSelectionRange(len, len);

        input.addEventListener('input', () => {
          fxInput.value = input.value;
        });
        input.addEventListener('keydown', (e) => {
          if (e.isComposing || e.keyCode === 229) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            const dir = e.shiftKey ? -1 : 1;
            commitEdit(true);
            moveActive(dir, 0, false);
            gridWrap.focus();
          } else if (e.key === 'Tab') {
            e.preventDefault();
            e.stopPropagation();
            const dir = e.shiftKey ? -1 : 1;
            commitEdit(true);
            moveActive(0, dir, false);
            gridWrap.focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            commitEdit(false);
            gridWrap.focus();
          }
        });
        input.addEventListener('blur', () => {
          if (editingCell && !isCommitting) commitEdit(true);
        });
      }

      function commitEdit(save) {
        if (!editingCell || isCommitting) return;
        isCommitting = true;
        const { r, c, original } = editingCell;
        const td = gridWrap.querySelector(`.yss-td[data-r="${r}"][data-c="${c}"]`);
        const input = td?.querySelector('.yss-cell-editor');
        const nextVal = input ? input.value : original;
        editingCell = null;
        if (input) input.remove();
        if (td) td.classList.remove('is-editing');

        if (save && nextVal !== original) {
          pushUndo();
          setCellRaw(getSheet(), r, c, nextVal);
          scheduleSave();
          renderGrid();
        } else {
          updateSelectionUI();
        }
        isCommitting = false;
      }

      function applyStyleToRange(patchFn) {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        const sheet = getSheet();
        const nr = getNormRange();
        pushUndo();
        for (let r = nr.r1; r <= nr.r2; r++) {
          for (let c = nr.c1; c <= nr.c2; c++) {
            const addr = addrOf(r, c);
            const cur = sheet.cells[addr] || { raw: '' };
            const nextStyle = patchFn({ ...(cur.style || {}) });
            Object.keys(nextStyle).forEach((k) => {
              if (nextStyle[k] === '' || nextStyle[k] === false || nextStyle[k] === undefined) {
                delete nextStyle[k];
              }
            });
            if (!cur.raw && Object.keys(nextStyle).length === 0) {
              delete sheet.cells[addr];
            } else {
              sheet.cells[addr] = { raw: cur.raw || '', style: nextStyle };
            }
          }
        }
        scheduleSave();
        renderGrid();
      }

      function rowHasData(sheet, r) {
        for (let c = 0; c < sheet.cols; c++) {
          if (sheet.cells[addrOf(r, c)]?.raw) return true;
        }
        return false;
      }

      function isSummaryRow(sheet, r) {
        const firstRaw = (sheet.cells[addrOf(r, 0)]?.raw || '').trim();
        if (SUMMARY_LABELS.has(firstRaw)) return true;
        for (let c = 0; c < sheet.cols; c++) {
          const raw = sheet.cells[addrOf(r, c)]?.raw || '';
          if (/^=\s*(SUM|AVERAGE|AVG|MAX|MIN)\s*\(/i.test(raw)) return true;
        }
        return false;
      }

      function sortActiveColumn(asc) {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        const sheet = getSheet();
        const nr = getNormRange();
        const col = activeCell.c;
        let rStart = nr.r1;
        let rEnd = nr.r2;
        if (rStart === rEnd) {
          // 1行のみ選択時はヘッダ(0行目)を除き、連続するデータ行（集計行の手前まで）を自動対象にする
          rStart = 1;
          let lastData = 0;
          for (let r = 1; r < sheet.rows; r++) {
            if (!rowHasData(sheet, r) || isSummaryRow(sheet, r)) break;
            lastData = r;
          }
          rEnd = lastData;
        }
        if (rEnd <= rStart) return;

        pushUndo();
        const rowData = [];
        for (let r = rStart; r <= rEnd; r++) {
          const cells = [];
          for (let c = 0; c < sheet.cols; c++) {
            const obj = sheet.cells[addrOf(r, c)];
            cells.push(obj ? { raw: obj.raw, style: obj.style ? { ...obj.style } : undefined } : null);
          }
          const keyVal = evalCell(sheet, r, col);
          rowData.push({ origRow: r, cells, keyVal });
        }

        rowData.sort((a, b) => {
          const aEmpty = a.keyVal === '' || a.keyVal === null;
          const bEmpty = b.keyVal === '' || b.keyVal === null;
          if (aEmpty && bEmpty) return 0;
          if (aEmpty) return 1;
          if (bEmpty) return -1;
          const cmp = compareValues(a.keyVal, b.keyVal);
          return asc ? cmp : -cmp;
        });

        rowData.forEach((rowObj, idx) => {
          const targetRow = rStart + idx;
          const deltaRow = targetRow - rowObj.origRow;
          for (let c = 0; c < sheet.cols; c++) {
            const addr = addrOf(targetRow, c);
            const cell = rowObj.cells[c];
            if (cell) {
              const nextRaw = shiftFormulaRowRefs(cell.raw, deltaRow);
              sheet.cells[addr] = cell.style ? { raw: nextRaw, style: cell.style } : { raw: nextRaw };
            } else {
              delete sheet.cells[addr];
            }
          }
        });
        scheduleSave();
        renderGrid();
        notifySafe('並び替え完了', `${colToName(col)} 列（${rStart + 1}〜${rEnd + 1}行）を${asc ? '昇順' : '降順'}にソートしました`);
      }

      // ===== グラフデータ抽出 =====
      function extractChartData() {
        const sheet = getSheet();
        let nr = getNormRange();
        // 単一セル選択時は「左上からの入力データ範囲」を自動推定
        if (nr.r1 === nr.r2 && nr.c1 === nr.c2) {
          nr = { r1: 0, c1: 0, r2: Math.min(sheet.rows - 1, 12), c2: Math.min(sheet.cols - 1, 3) };
          let lastR = 0;
          for (let r = 0; r <= nr.r2; r++) {
            const hasVal = sheet.cells[addrOf(r, 0)]?.raw || sheet.cells[addrOf(r, 1)]?.raw;
            if (hasVal) lastR = r;
          }
          nr.r2 = lastR;
        }
        const labels = [];
        const values = [];
        let seriesTitle = '';
        const colSpan = nr.c2 - nr.c1 + 1;

        if (colSpan >= 2) {
          let startR = nr.r1;
          const topVal = evalCell(sheet, startR, nr.c1 + 1);
          if (typeof topVal === 'string' && parseStrictNumber(topVal) === null) {
            seriesTitle = topVal;
            startR += 1;
          }
          for (let r = startR; r <= nr.r2; r++) {
            const lv = toText(evalCell(sheet, r, nr.c1)).trim();
            const vv = evalCell(sheet, r, nr.c1 + 1);
            if (SUMMARY_LABELS.has(lv)) continue;
            if (typeof vv === 'number' && Number.isFinite(vv)) {
              labels.push(lv || `行${r + 1}`);
              values.push(vv);
            }
          }
        } else {
          for (let r = nr.r1; r <= nr.r2; r++) {
            const vv = evalCell(sheet, r, nr.c1);
            if (typeof vv === 'number' && Number.isFinite(vv)) {
              labels.push(addrOf(r, nr.c1));
              values.push(vv);
            }
          }
        }
        return { labels, values, seriesTitle, rangeLabel: `${addrOf(nr.r1, nr.c1)}:${addrOf(nr.r2, nr.c2)}` };
      }

      function renderChartModal() {
        const data = extractChartData();
        chartNote.textContent =
          data.values.length > 0
            ? `対象範囲: ${data.rangeLabel}（${data.values.length} 件）※1列目＝ラベル、2列目＝数値として描画`
            : `範囲 ${data.rangeLabel} にグラフ化できる数値が見つかりませんでした（例: A2:B7 のようにラベル列＋数値列を選択してください）`;
        drawChartCanvas(chartCanvas, chartType, data.labels, data.values, data.seriesTitle);
      }

      // ===== グリッド内イベント =====
      gridWrap.addEventListener('mousedown', (e) => {
        const resizer = e.target.closest('.yss-col-resizer');
        if (resizer) {
          e.preventDefault();
          const col = Number(resizer.dataset.resizeCol);
          const sheet = getSheet();
          const startW = Number(sheet.colWidths[col]) || DEFAULT_COL_WIDTH;
          resizeState = { col, startX: e.clientX, startW, beforeSnap: snapshotWb(), changed: false };
          return;
        }
        if (e.target.closest('.yss-cell-editor')) return;

        // ターゲット情報を先に取得（commit による renderGrid で DOM が差し替わる前に確定）
        const corner = e.target.closest('.yss-th-corner');
        const thCol = e.target.closest('.yss-th-col');
        const thRow = e.target.closest('.yss-th-row');
        const td = e.target.closest('.yss-td');
        const colIdx = thCol ? Number(thCol.dataset.col) : null;
        const rowIdx = thRow ? Number(thRow.dataset.row) : null;
        const tdR = td ? Number(td.dataset.r) : null;
        const tdC = td ? Number(td.dataset.c) : null;

        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();

        if (corner) {
          const sheet = getSheet();
          activeCell = { r: 0, c: 0 };
          selAnchor = { r: 0, c: 0 };
          selEnd = { r: sheet.rows - 1, c: sheet.cols - 1 };
          gridWrap.focus();
          updateSelectionUI();
          return;
        }

        if (colIdx !== null) {
          const sheet = getSheet();
          activeCell = { r: 0, c: colIdx };
          selAnchor = { r: 0, c: colIdx };
          selEnd = { r: sheet.rows - 1, c: colIdx };
          gridWrap.focus();
          updateSelectionUI();
          return;
        }

        if (rowIdx !== null) {
          const sheet = getSheet();
          activeCell = { r: rowIdx, c: 0 };
          selAnchor = { r: rowIdx, c: 0 };
          selEnd = { r: rowIdx, c: sheet.cols - 1 };
          gridWrap.focus();
          updateSelectionUI();
          return;
        }

        if (tdR === null || tdC === null) return;
        if (e.shiftKey) {
          selEnd = { r: tdR, c: tdC };
        } else {
          activeCell = { r: tdR, c: tdC };
          selAnchor = { r: tdR, c: tdC };
          selEnd = { r: tdR, c: tdC };
          isDraggingSel = true;
        }
        gridWrap.focus();
        updateSelectionUI();
      });

      gridWrap.addEventListener('mouseover', (e) => {
        if (!isDraggingSel) return;
        const td = e.target.closest('.yss-td');
        if (!td) return;
        selEnd = { r: Number(td.dataset.r), c: Number(td.dataset.c) };
        updateSelectionUI();
      });

      gridWrap.addEventListener('dblclick', (e) => {
        const td = e.target.closest('.yss-td');
        if (!td) return;
        startEditCell(Number(td.dataset.r), Number(td.dataset.c));
      });

      const onDocMouseMove = (e) => {
        if (!resizeState) return;
        const delta = e.clientX - resizeState.startX;
        const nextW = clamp(Math.round(resizeState.startW + delta), MIN_COL_WIDTH, MAX_COL_WIDTH);
        if (nextW !== resizeState.startW) resizeState.changed = true;
        getSheet().colWidths[resizeState.col] = nextW;
        const colEl = gridWrap.querySelector(`col[data-col-w="${resizeState.col}"]`);
        if (colEl) colEl.style.width = `${nextW}px`;
      };
      const onDocMouseUp = () => {
        isDraggingSel = false;
        if (resizeState) {
          const st = resizeState;
          resizeState = null;
          if (st.changed) {
            pushUndo(st.beforeSnap);
            scheduleSave();
          }
        }
      };
      document.addEventListener('mousemove', onDocMouseMove);
      document.addEventListener('mouseup', onDocMouseUp);

      const onDocKeyDown = (e) => {
        if (e.key !== 'Escape') return;
        if (!chartModal.hidden) {
          e.preventDefault();
          chartModal.hidden = true;
        } else if (!helpModal.hidden) {
          e.preventDefault();
          helpModal.hidden = true;
        }
      };
      document.addEventListener('keydown', onDocKeyDown);

      // ===== キーボード操作 =====
      gridWrap.addEventListener('keydown', (e) => {
        if (editingCell || e.isComposing || e.keyCode === 229) return;
        if (!chartModal.hidden || !helpModal.hidden) return;
        const isMod = e.ctrlKey || e.metaKey;

        if (isMod && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) redoBtn.click();
          else undoBtn.click();
          return;
        }
        if (isMod && e.key.toLowerCase() === 'y') {
          e.preventDefault();
          redoBtn.click();
          return;
        }
        if (isMod && e.key.toLowerCase() === 'b') {
          e.preventDefault();
          boldBtn.click();
          return;
        }
        if (isMod && e.key.toLowerCase() === 'i') {
          e.preventDefault();
          italicBtn.click();
          return;
        }

        if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1, 0, e.shiftKey); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1, 0, e.shiftKey); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveActive(0, -1, e.shiftKey); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moveActive(0, 1, e.shiftKey); }
        else if (e.key === 'Tab') { e.preventDefault(); moveActive(0, e.shiftKey ? -1 : 1, false); }
        else if (e.key === 'Enter' || e.key === 'F2') {
          e.preventDefault();
          startEditCell(activeCell.r, activeCell.c);
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          const nr = getNormRange();
          const sheet = getSheet();
          pushUndo();
          for (let r = nr.r1; r <= nr.r2; r++) {
            for (let c = nr.c1; c <= nr.c2; c++) {
              setCellRaw(sheet, r, c, '');
            }
          }
          scheduleSave();
          renderGrid();
        } else if (!isMod && !e.altKey && e.key.length === 1) {
          e.preventDefault();
          startEditCell(activeCell.r, activeCell.c, e.key);
        }
      });

      // ===== コピー & 貼り付け（TSV互換） =====
      body.addEventListener('copy', (e) => {
        if (!chartModal.hidden || !helpModal.hidden) return;
        if (e.target.matches('input, textarea')) return;
        const sheet = getSheet();
        const nr = getNormRange();
        const lines = [];
        for (let r = nr.r1; r <= nr.r2; r++) {
          const vals = [];
          for (let c = nr.c1; c <= nr.c2; c++) {
            vals.push(toText(evalCell(sheet, r, c)));
          }
          lines.push(vals.join('\t'));
        }
        if (e.clipboardData) {
          e.preventDefault();
          e.clipboardData.setData('text/plain', lines.join('\n'));
        }
      });

      body.addEventListener('paste', (e) => {
        if (!chartModal.hidden || !helpModal.hidden) return;
        if (e.target.matches('input, textarea')) return;
        const text = e.clipboardData?.getData('text/plain');
        if (typeof text !== 'string' || !text) return;
        e.preventDefault();
        const sheet = getSheet();
        const rows = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map((l) => l.split('\t'));
        if (rows.length === 0) return;
        pushUndo();
        const maxLen = Math.max(1, ...rows.map((r) => r.length));
        const needRows = activeCell.r + rows.length;
        const needCols = activeCell.c + maxLen;
        if (needRows > sheet.rows) sheet.rows = Math.min(MAX_ROWS, needRows);
        if (needCols > sheet.cols) sheet.cols = Math.min(MAX_COLS, needCols);
        rows.forEach((colsArr, dr) => {
          colsArr.forEach((val, dc) => {
            const rr = activeCell.r + dr;
            const cc = activeCell.c + dc;
            if (rr < sheet.rows && cc < sheet.cols) {
              setCellRaw(sheet, rr, cc, val);
            }
          });
        });
        selAnchor = { r: activeCell.r, c: activeCell.c };
        selEnd = {
          r: Math.min(sheet.rows - 1, activeCell.r + rows.length - 1),
          c: Math.min(sheet.cols - 1, activeCell.c + maxLen - 1),
        };
        scheduleSave();
        renderGrid();
      });

      // ===== 数式バー =====
      fxInput.addEventListener('focus', () => {
        if (editingCell) commitEdit(true);
        fxEditTarget = { sheetId: wb.activeSheetId, r: activeCell.r, c: activeCell.c };
        fxDirty = false;
      });

      fxInput.addEventListener('input', () => {
        fxDirty = true;
      });

      fxInput.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          commitFxInput();
          moveActive(e.shiftKey ? -1 : 1, 0, false);
          gridWrap.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          fxEditTarget = null;
          fxDirty = false;
          const curRaw = getSheet().cells[addrOf(activeCell.r, activeCell.c)]?.raw || '';
          fxInput.value = curRaw;
          gridWrap.focus();
        }
      });

      fxInput.addEventListener('blur', () => {
        commitFxInput();
      });

      // ===== ツールバー操作 =====
      undoBtn.addEventListener('click', () => {
        if (editingCell) commitEdit(false);
        if (document.activeElement === fxInput) commitFxInput();
        if (undoStack.length === 0) return;
        redoStack.push(snapshotWb());
        wb = JSON.parse(undoStack.pop());
        clampSelectionToSheet();
        updateUndoButtons();
        scheduleSave();
        renderSheetTabs();
        renderGrid();
      });

      redoBtn.addEventListener('click', () => {
        if (editingCell) commitEdit(false);
        if (document.activeElement === fxInput) commitFxInput();
        if (redoStack.length === 0) return;
        undoStack.push(snapshotWb());
        wb = JSON.parse(redoStack.pop());
        clampSelectionToSheet();
        updateUndoButtons();
        scheduleSave();
        renderSheetTabs();
        renderGrid();
      });

      boldBtn.addEventListener('click', () => {
        const curBold = Boolean(getCellObj(getSheet(), activeCell.r, activeCell.c)?.style?.bold);
        applyStyleToRange((s) => ({ ...s, bold: !curBold }));
      });

      italicBtn.addEventListener('click', () => {
        const curItalic = Boolean(getCellObj(getSheet(), activeCell.r, activeCell.c)?.style?.italic);
        applyStyleToRange((s) => ({ ...s, italic: !curItalic }));
      });

      body.querySelectorAll('[data-align]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const al = btn.dataset.align;
          applyStyleToRange((s) => ({ ...s, align: al }));
        });
      });

      fmtSel.addEventListener('change', (e) => {
        const v = e.target.value;
        applyStyleToRange((s) => ({ ...s, fmt: v }));
      });
      bgSel.addEventListener('change', (e) => {
        const v = e.target.value;
        applyStyleToRange((s) => ({ ...s, bg: v }));
      });
      fgSel.addEventListener('change', (e) => {
        const v = e.target.value;
        applyStyleToRange((s) => ({ ...s, color: v }));
      });

      body.querySelector('#yss-sort-asc').addEventListener('click', () => sortActiveColumn(true));
      body.querySelector('#yss-sort-desc').addEventListener('click', () => sortActiveColumn(false));

      body.querySelector('#yss-add-row').addEventListener('click', () => {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        const sheet = getSheet();
        if (sheet.rows >= MAX_ROWS) {
          notifySafe('上限に達しました', `行は最大 ${MAX_ROWS} 行までです`);
          return;
        }
        pushUndo();
        sheet.rows = Math.min(MAX_ROWS, sheet.rows + 5);
        scheduleSave();
        renderGrid();
      });

      body.querySelector('#yss-add-col').addEventListener('click', () => {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        const sheet = getSheet();
        if (sheet.cols >= MAX_COLS) {
          notifySafe('上限に達しました', `列は最大 ${MAX_COLS} 列（Z）までです`);
          return;
        }
        pushUndo();
        sheet.cols = Math.min(MAX_COLS, sheet.cols + 2);
        scheduleSave();
        renderGrid();
      });

      // ===== グラフ / ヘルプ モーダル =====
      let chartResizeObserver = null;
      if (typeof ResizeObserver === 'function') {
        chartResizeObserver = new ResizeObserver(() => {
          if (!closed && !chartModal.hidden) renderChartModal();
        });
        chartResizeObserver.observe(chartCanvas);
      }

      body.querySelector('#yss-chart-btn').addEventListener('click', () => {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        chartModal.hidden = false;
        requestAnimationFrame(renderChartModal);
      });
      body.querySelector('#yss-chart-close').addEventListener('click', () => {
        chartModal.hidden = true;
      });
      chartModal.addEventListener('click', (e) => {
        if (e.target === chartModal) chartModal.hidden = true;
      });
      body.querySelectorAll('[data-chart-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chartType = btn.dataset.chartType;
          body.querySelectorAll('[data-chart-type]').forEach((b) => {
            const active = b.dataset.chartType === chartType;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          renderChartModal();
        });
      });

      body.querySelector('#yss-help-btn').addEventListener('click', () => {
        helpModal.hidden = false;
      });
      body.querySelector('#yss-help-close').addEventListener('click', () => {
        helpModal.hidden = true;
      });
      helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) helpModal.hidden = true;
      });

      // ===== CSV 入出力 =====
      body.querySelector('#yss-import-csv').addEventListener('click', () => csvFileEl.click());
      csvFileEl.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        csvFileEl.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onerror = () => {
          if (!closed) notifySafe('CSV を読み込めませんでした', file.name);
        };
        reader.onload = () => {
          if (closed) return;
          const text = typeof reader.result === 'string' ? reader.result : '';
          const rows = parseCsv(text);
          if (rows.length === 0) {
            notifySafe('CSV にデータがありません', file.name);
            return;
          }
          pushUndo();
          const rowCount = clamp(Math.max(25, rows.length + 5), 10, MAX_ROWS);
          const maxC = Math.max(10, ...rows.map((r) => r.length));
          const colCount = clamp(maxC + 2, 4, MAX_COLS);
          const name = file.name.replace(/\.csv$/i, '').slice(0, 18) || 'CSV';
          const newSheet = makeEmptySheet(name, rowCount, colCount);
          rows.slice(0, MAX_ROWS).forEach((arr, r) => {
            arr.slice(0, MAX_COLS).forEach((val, c) => {
              if (val !== '') newSheet.cells[addrOf(r, c)] = { raw: String(val) };
            });
          });
          wb.sheets.push(newSheet);
          wb.activeSheetId = newSheet.id;
          activeCell = { r: 0, c: 0 };
          selAnchor = { r: 0, c: 0 };
          selEnd = { r: 0, c: 0 };
          scheduleSave();
          renderSheetTabs();
          renderGrid();
          const truncated = rows.length > MAX_ROWS || maxC > MAX_COLS;
          notifySafe(
            'CSV を読み込みました',
            truncated ? `${file.name}（最大${MAX_ROWS}行×${MAX_COLS}列まで反映）` : file.name
          );
        };
        reader.readAsText(file, 'UTF-8');
      });

      body.querySelector('#yss-export-csv').addEventListener('click', () => {
        if (editingCell) commitEdit(true);
        if (document.activeElement === fxInput) commitFxInput();
        const sheet = getSheet();
        let maxR = -1;
        let maxC = -1;
        Object.keys(sheet.cells).forEach((addr) => {
          const obj = sheet.cells[addr];
          if (!obj?.raw) return;
          const ref = parseCellRef(addr);
          if (ref) {
            maxR = Math.max(maxR, ref.row);
            maxC = Math.max(maxC, ref.col);
          }
        });
        const lines = [];
        for (let r = 0; r <= Math.max(0, maxR); r++) {
          const row = [];
          for (let c = 0; c <= Math.max(0, maxC); c++) {
            row.push(csvEscape(toText(evalCell(sheet, r, c))));
          }
          lines.push(row.join(','));
        }
        const filename = `${sanitizeFilename(sheet.name)}.csv`;
        downloadBlob(`\uFEFF${lines.join('\r\n')}`, filename, 'text/csv;charset=utf-8');
        notifySafe('CSV を保存しました', filename);
      });

      // ===== シートタブ操作 =====
      sheetsEl.addEventListener('click', (e) => {
        if (e.target.closest('.yss-sheet-rename-in')) return;
        if (e.target.closest('#yss-add-sheet')) {
          if (editingCell) commitEdit(true);
          if (document.activeElement === fxInput) commitFxInput();
          pushUndo();
          const n = wb.sheets.length + 1;
          const sh = makeEmptySheet(`Sheet${n}`, 30, 12);
          wb.sheets.push(sh);
          wb.activeSheetId = sh.id;
          activeCell = { r: 0, c: 0 };
          selAnchor = { r: 0, c: 0 };
          selEnd = { r: 0, c: 0 };
          scheduleSave();
          renderSheetTabs();
          renderGrid();
          return;
        }
        const delBtn = e.target.closest('[data-del-sheet]');
        if (delBtn) {
          e.stopPropagation();
          const id = delBtn.dataset.delSheet;
          if (wb.sheets.length <= 1) return;
          if (deleteSheetConfirmId !== id) {
            deleteSheetConfirmId = id;
            if (deleteSheetTimer !== null) clearTimeout(deleteSheetTimer);
            renderSheetTabs();
            deleteSheetTimer = setTimeout(() => {
              deleteSheetConfirmId = null;
              if (!closed) renderSheetTabs();
            }, 3000);
            return;
          }
          if (editingCell) commitEdit(false);
          if (document.activeElement === fxInput) commitFxInput();
          pushUndo();
          wb.sheets = wb.sheets.filter((s) => s.id !== id);
          if (wb.activeSheetId === id) wb.activeSheetId = wb.sheets[0].id;
          deleteSheetConfirmId = null;
          if (deleteSheetTimer !== null) clearTimeout(deleteSheetTimer);
          activeCell = { r: 0, c: 0 };
          selAnchor = { r: 0, c: 0 };
          selEnd = { r: 0, c: 0 };
          scheduleSave();
          renderSheetTabs();
          renderGrid();
          return;
        }
        const tabEl = e.target.closest('[data-sheet-id]');
        if (tabEl) {
          if (editingCell) commitEdit(true);
          if (document.activeElement === fxInput) commitFxInput();
          const id = tabEl.dataset.sheetId;
          if (id === wb.activeSheetId) return;
          wb.activeSheetId = id;
          activeCell = { r: 0, c: 0 };
          selAnchor = { r: 0, c: 0 };
          selEnd = { r: 0, c: 0 };
          scheduleSave();
          renderSheetTabs();
          renderGrid();
          scrollActiveIntoView();
        }
      });

      sheetsEl.addEventListener('dblclick', (e) => {
        const tabEl = e.target.closest('[data-sheet-id]');
        if (!tabEl || e.target.closest('[data-del-sheet]') || e.target.closest('.yss-sheet-rename-in')) return;
        const sh = wb.sheets.find((s) => s.id === tabEl.dataset.sheetId);
        if (!sh) return;
        startInlineSheetRename(tabEl, sh);
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          document.removeEventListener('mousemove', onDocMouseMove);
          document.removeEventListener('mouseup', onDocMouseUp);
          document.removeEventListener('keydown', onDocKeyDown);
          if (chartResizeObserver) chartResizeObserver.disconnect();
          if (deleteSheetTimer !== null) clearTimeout(deleteSheetTimer);
          if (saveTimer !== null) {
            clearTimeout(saveTimer);
            saveTimer = null;
            persistNow();
          }
          pendingObjectUrls.forEach((u) => URL.revokeObjectURL(u));
          pendingObjectUrls.clear();
        });
      }

      updateUndoButtons();
      renderSheetTabs();
      renderGrid();
    },
  });
})();