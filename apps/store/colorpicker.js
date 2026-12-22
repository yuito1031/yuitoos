/* ===== YuitoOS Store App: Color Picker & Gradient Generator ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-colorpicker-style';
  const STORAGE_KEY = 'colorpicker_favorites';
  const MAX_STOPS = 5;

  const GRAD_TYPES = [
    { id: 'linear', label: '線形 (linear)', short: '線形' },
    { id: 'radial', label: '円形 (radial)', short: '円形' },
    { id: 'conic', label: '扇形 (conic)', short: '扇形' },
  ];

  const RADIAL_POSITIONS = [
    { value: 'circle at center', label: '中央（円）' },
    { value: 'ellipse at center', label: '中央（楕円）' },
    { value: 'circle at top left', label: '左上' },
    { value: 'circle at top right', label: '右上' },
    { value: 'circle at bottom left', label: '左下' },
    { value: 'circle at bottom right', label: '右下' },
  ];

  const GRAD_PRESETS = [
    { name: 'オーシャン', type: 'linear', angle: 135, stops: [{ color: '#0ea5e9', pos: 0 }, { color: '#6366f1', pos: 100 }] },
    { name: 'サンセット', type: 'linear', angle: 135, stops: [{ color: '#f97316', pos: 0 }, { color: '#ec4899', pos: 100 }] },
    { name: 'オーロラ', type: 'linear', angle: 120, stops: [{ color: '#10b981', pos: 0 }, { color: '#06b6d4', pos: 50 }, { color: '#8b5cf6', pos: 100 }] },
    { name: 'ピーチ', type: 'linear', angle: 45, stops: [{ color: '#fb7185', pos: 0 }, { color: '#fde047', pos: 100 }] },
    { name: 'フォレスト', type: 'linear', angle: 135, stops: [{ color: '#064e3b', pos: 0 }, { color: '#10b981', pos: 100 }] },
    { name: 'ミッドナイト', type: 'linear', angle: 160, stops: [{ color: '#0f172a', pos: 0 }, { color: '#334155', pos: 55 }, { color: '#0ea5e9', pos: 100 }] },
  ];

  function clamp(n, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(n, min, max);
    }
    return Math.min(max, Math.max(min, n));
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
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

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ycp-app, .ycp-app * {
        box-sizing: border-box;
      }
      .ycp-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
      }
      .ycp-tabs {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ycp-tab-group {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ycp-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        font-family: inherit;
        padding: 5px 12px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ycp-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ycp-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ycp-pill:focus-visible,
      .ycp-btn:focus-visible,
      .ycp-shade:focus-visible,
      .ycp-preset:focus-visible,
      .ycp-fav-swatch:focus-visible,
      .ycp-fav-label:focus-visible,
      .ycp-fav-del:focus-visible,
      .ycp-code-click:focus-visible,
      .ycp-color-input:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .ycp-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 2px;
        container-type: inline-size;
      }
      .ycp-panel[hidden] {
        display: none;
      }
      .ycp-panel {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ycp-card {
        padding: 10px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
        min-width: 0;
      }
      .ycp-section-label {
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ycp-preview {
        height: 92px;
        border-radius: 12px;
        border: 1px solid rgba(128, 128, 128, 0.28);
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        padding: 10px 12px;
        gap: 6px;
        transition: background-color 0.08s ease;
      }
      .ycp-grad-preview {
        height: 118px;
        border-radius: 12px;
        border: 1px solid rgba(128, 128, 128, 0.28);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18);
      }
      .ycp-contrast-chip {
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        border: 1px solid rgba(128, 128, 128, 0.3);
        backdrop-filter: blur(4px);
        white-space: nowrap;
      }
      .ycp-contrast-chip.is-light-sample {
        color: #f8fafc;
        background: rgba(15, 23, 42, 0.45);
      }
      .ycp-contrast-chip.is-dark-sample {
        color: #0f172a;
        background: rgba(255, 255, 255, 0.65);
      }
      .ycp-row {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .ycp-color-input {
        width: 44px;
        height: 34px;
        padding: 2px;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        cursor: pointer;
        flex-shrink: 0;
      }
      .ycp-color-input.is-sm {
        width: 34px;
        height: 28px;
        border-radius: 7px;
      }
      .ycp-input,
      .ycp-select {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        font-family: inherit;
        outline: none;
        min-width: 0;
      }
      .ycp-input:focus,
      .ycp-select:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ycp-hex-input {
        width: 96px;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-weight: 700;
        text-transform: uppercase;
      }
      .ycp-hex-sm {
        width: 78px;
        padding: 4px 6px;
        font-size: 11px;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-weight: 700;
        text-transform: uppercase;
        flex-shrink: 0;
      }
      .ycp-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ycp-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ycp-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ycp-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ycp-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ycp-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #ec4899, #8b5cf6));
        color: #fff;
        padding: 6px 13px;
      }
      .ycp-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ycp-btn.is-sm {
        padding: 4px 8px;
        font-size: 10.5px;
      }
      .ycp-btn.is-del:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.45);
        color: #fca5a5;
      }
      [data-theme="light"] .ycp-btn.is-del:hover:not(:disabled) {
        color: #b91c1c;
      }
      .ycp-sliders-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      @container (max-width: 440px) {
        .ycp-sliders-grid {
          grid-template-columns: 1fr;
        }
      }
      .ycp-slider-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }
      .ycp-slider-row {
        display: grid;
        grid-template-columns: 18px 1fr 38px;
        align-items: center;
        gap: 7px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ycp-slider-row input[type="range"] {
        width: 100%;
        accent-color: #0ea5e9;
        cursor: pointer;
        margin: 0;
      }
      .ycp-val {
        text-align: right;
        color: var(--text);
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        min-width: 34px;
      }
      .ycp-codes {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      @container (max-width: 450px) {
        .ycp-codes {
          grid-template-columns: 1fr;
        }
      }
      .ycp-code-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        min-width: 0;
      }
      .ycp-code-click {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1px;
        background: transparent;
        border: none;
        padding: 0;
        color: inherit;
        text-align: left;
        cursor: pointer;
        border-radius: 4px;
      }
      .ycp-code-click:hover code {
        color: var(--accent-cyan, #0ea5e9);
      }
      .ycp-code-click small {
        font-size: 9.5px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.04em;
      }
      .ycp-code-click code {
        width: 100%;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: color 0.1s ease;
      }
      .ycp-css-box {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .ycp-css-box code {
        flex: 1;
        min-width: 0;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 11px;
        line-height: 1.45;
        word-break: break-all;
        color: var(--text);
        cursor: pointer;
      }
      .ycp-css-box code:hover {
        color: var(--accent-cyan, #0ea5e9);
      }
      .ycp-shades {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
      }
      .ycp-shade {
        height: 44px;
        border: 1px solid rgba(128, 128, 128, 0.25);
        border-radius: 9px;
        padding: 4px 2px;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        cursor: pointer;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 9px;
        font-weight: 800;
        overflow: hidden;
        white-space: nowrap;
        transition: transform 0.1s ease, border-color 0.1s ease;
      }
      .ycp-shade:hover {
        transform: translateY(-2px);
        border-color: var(--border-strong);
      }
      .ycp-shade.is-current {
        box-shadow: 0 0 0 2px var(--accent-cyan, #0ea5e9);
      }
      .ycp-presets {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      @container (max-width: 340px) {
        .ycp-presets {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .ycp-preset {
        height: 36px;
        border: 1px solid rgba(128, 128, 128, 0.28);
        border-radius: 9px;
        padding: 0 6px;
        color: #fff;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 800;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.58);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.1s ease;
      }
      .ycp-preset:hover {
        transform: translateY(-1px);
      }
      .ycp-stop-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ycp-stop-row {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 7px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        min-width: 0;
      }
      .ycp-stop-row input[type="range"] {
        flex: 1;
        min-width: 44px;
        accent-color: #0ea5e9;
        cursor: pointer;
        margin: 0;
      }
      .ycp-fav-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .ycp-fav-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 6px 4px 5px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        max-width: 100%;
      }
      .ycp-fav-swatch {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 1px solid rgba(128, 128, 128, 0.32);
        cursor: pointer;
        flex-shrink: 0;
        padding: 0;
      }
      .ycp-fav-label {
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text);
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        white-space: nowrap;
      }
      .ycp-fav-del {
        width: 18px;
        height: 18px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--text-muted);
        font-family: inherit;
        font-size: 12px;
        line-height: 1;
        display: grid;
        place-items: center;
        cursor: pointer;
        padding: 0;
        flex-shrink: 0;
      }
      .ycp-fav-del:hover {
        background: rgba(239, 68, 68, 0.22);
        color: #fca5a5;
      }
      [data-theme="light"] .ycp-fav-del:hover {
        color: #b91c1c;
      }
      .ycp-empty-note {
        font-size: 11px;
        color: var(--text-muted);
      }
    `;
    document.head.appendChild(style);
  }

  function normalizeHex(raw) {
    if (typeof raw !== 'string') return null;
    const cleaned = raw.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
      const exp = cleaned.split('').map((ch) => ch + ch).join('');
      return `#${exp.toLowerCase()}`;
    }
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return `#${cleaned.toLowerCase()}`;
    }
    return null;
  }

  function hexToRgb(hex) {
    const h = normalizeHex(hex) || '#000000';
    return {
      r: parseInt(h.slice(1, 3), 16),
      g: parseInt(h.slice(3, 5), 16),
      b: parseInt(h.slice(5, 7), 16),
    };
  }

  function rgbToHex(r, g, b) {
    const to2 = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return `#${to2(r)}${to2(g)}${to2(b)}`;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h /= 6;
    }
    return {
      h: Math.round(h * 360) % 360,
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }

  function hslToRgb(h, s, l) {
    const hn = ((Number(h) % 360) + 360) % 360;
    const sn = clamp(Number(s), 0, 100) / 100;
    const ln = clamp(Number(l), 0, 100) / 100;
    const c = (1 - Math.abs(2 * ln - 1)) * sn;
    const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
    const m = ln - c / 2;
    let rp = 0;
    let gp = 0;
    let bp = 0;
    if (hn < 60) { rp = c; gp = x; }
    else if (hn < 120) { rp = x; gp = c; }
    else if (hn < 180) { gp = c; bp = x; }
    else if (hn < 240) { gp = x; bp = c; }
    else if (hn < 300) { rp = c; bp = x; }
    else { rp = c; bp = x; }
    return {
      r: Math.round((rp + m) * 255),
      g: Math.round((gp + m) * 255),
      b: Math.round((bp + m) * 255),
    };
  }

  function relLuminance({ r, g, b }) {
    const lin = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function contrastRatio(rgbA, rgbB) {
    const la = relLuminance(rgbA);
    const lb = relLuminance(rgbB);
    const hi = Math.max(la, lb);
    const lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  function contrastBadge(ratio) {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA大文字';
    return '低';
  }

  function randomHex() {
    return rgbToHex(
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256)
    );
  }

  function getGradTypeShort(type) {
    return GRAD_TYPES.find((t) => t.id === type)?.short || '線形';
  }

  function formatGradientCss(grad) {
    const sorted = grad.stops.slice().sort((a, b) => a.pos - b.pos);
    const list = sorted.map((s) => `${s.color.toUpperCase()} ${s.pos}%`).join(', ');
    if (grad.type === 'radial') return `radial-gradient(${grad.radialPos}, ${list})`;
    if (grad.type === 'conic') return `conic-gradient(from ${grad.angle}deg, ${list})`;
    return `linear-gradient(${grad.angle}deg, ${list})`;
  }

  function formatGradientFavLabel(g) {
    const typeLabel = getGradTypeShort(g.type);
    const anglePart = g.type === 'radial' ? '' : ` ${g.angle}°`;
    return `${typeLabel}${anglePart} (${g.stops.length}色)`;
  }

  function computeInsertStopPos(stops) {
    const sorted = stops.slice().sort((a, b) => a.pos - b.pos);
    let bestGap = sorted[0].pos;
    let bestPos = Math.round(sorted[0].pos / 2);

    for (let i = 0; i < sorted.length - 1; i++) {
      const gap = sorted[i + 1].pos - sorted[i].pos;
      if (gap > bestGap) {
        bestGap = gap;
        bestPos = Math.round((sorted[i].pos + sorted[i + 1].pos) / 2);
      }
    }

    const endGap = 100 - sorted[sorted.length - 1].pos;
    if (endGap > bestGap) {
      bestPos = Math.round((sorted[sorted.length - 1].pos + 100) / 2);
    }
    return clamp(bestPos, 0, 100);
  }

  function loadFavorites() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { colors: ['#0ea5e9', '#6366f1', '#10b981', '#f97316'], gradients: [] };
    }
    const colors = Array.isArray(raw.colors)
      ? Array.from(new Set(raw.colors.map(normalizeHex).filter(Boolean))).slice(0, 30)
      : [];
    const validTypeIds = new Set(GRAD_TYPES.map((t) => t.id));
    const validRadials = new Set(RADIAL_POSITIONS.map((p) => p.value));
    const gradients = Array.isArray(raw.gradients)
      ? raw.gradients
          .filter((g) => g && typeof g === 'object' && Array.isArray(g.stops) && g.stops.length >= 2)
          .map((g) => {
            const rawAngle = Number(g.angle);
            const angle = Number.isFinite(rawAngle) ? clamp(Math.round(rawAngle), 0, 360) : 135;
            return {
              type: validTypeIds.has(g.type) ? g.type : 'linear',
              angle,
              radialPos: validRadials.has(g.radialPos) ? g.radialPos : 'circle at center',
              stops: g.stops
                .slice(0, MAX_STOPS)
                .map((s) => {
                  const rawPos = Number(s?.pos);
                  return {
                    color: normalizeHex(s?.color) || '#0ea5e9',
                    pos: Number.isFinite(rawPos) ? clamp(Math.round(rawPos), 0, 100) : 0,
                  };
                }),
            };
          })
          .slice(0, 20)
      : [];
    return { colors, gradients };
  }

  function saveFavorites(favs) {
    try {
      OS.storage?.set(STORAGE_KEY, favs);
    } catch {
      // ignore storage errors
    }
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      notifySafe('コピーしました', label ? `${label}: ${text}` : text);
      return true;
    } catch {
      let ta = null;
      try {
        ta = document.createElement('textarea');
        ta.value = text;
        ta.readOnly = true;
        ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        if (ok) {
          notifySafe('コピーしました', label ? `${label}: ${text}` : text);
          return true;
        }
      } catch {
        // ignore fallback copy errors
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      }
      notifySafe('コピーに失敗しました', 'テキストを手動で選択してコピーしてください');
      return false;
    }
  }

  OS.registerApp({
    id: 'colorpicker',
    title: 'カラーピッカー',
    description: '単色ピッカー・コントラスト確認・グラデーション CSS 生成とお気に入り保存に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7C8 7 5 10.4 5 14a7 7 0 0 0 14 0c0-3.6-3-7-7-11.3z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 3 2.4"/></svg>',
    accent: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    width: 560,
    height: 620,
    minWidth: 380,
    minHeight: 460,
    order: 220,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;
      const supportsEyeDropper = typeof window.EyeDropper === 'function';

      let isClosed = false;
      let tab = 'solid'; // 'solid' | 'gradient'
      let rgb = hexToRgb('#0ea5e9');
      let hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      let grad = {
        type: 'linear',
        angle: 135,
        radialPos: 'circle at center',
        stops: [
          { color: '#0ea5e9', pos: 0 },
          { color: '#8b5cf6', pos: 100 },
        ],
      };
      let favorites = loadFavorites();
      const copyTimers = new Map();

      body.innerHTML = `
        <div class="ycp-app">
          <div class="ycp-tabs">
            <div class="ycp-tab-group" role="tablist" aria-label="カラーツール切替">
              <button type="button" class="ycp-pill is-active" data-tab="solid" role="tab" aria-selected="true">単色ピッカー</button>
              <button type="button" class="ycp-pill" data-tab="gradient" role="tab" aria-selected="false">グラデーション生成</button>
            </div>
            <span class="ycp-empty-note" id="ycp-top-hint">コードを押して即コピー</span>
          </div>

          <div class="ycp-scroll">
            <!-- 単色タブ -->
            <section class="ycp-panel" data-panel="solid" role="tabpanel">
              <div class="ycp-card">
                <div class="ycp-preview" id="ycp-solid-preview">
                  <span class="ycp-contrast-chip is-light-sample" id="ycp-cw">白文字 —</span>
                  <span class="ycp-contrast-chip is-dark-sample" id="ycp-cb">黒文字 —</span>
                </div>
                <div class="ycp-row">
                  <input type="color" class="ycp-color-input" id="ycp-native-color" value="#0ea5e9" aria-label="色を選択" />
                  <input type="text" class="ycp-input ycp-hex-input" id="ycp-hex-input" value="#0EA5E9" maxlength="7" aria-label="HEX コード" />
                  ${supportsEyeDropper ? '<button type="button" class="ycp-btn" id="ycp-eyedropper">スポイト</button>' : ''}
                  <button type="button" class="ycp-btn" id="ycp-solid-comp" title="補色（色相+180°）に切替">補色</button>
                  <button type="button" class="ycp-btn" id="ycp-solid-random">ランダム</button>
                  <button type="button" class="ycp-btn is-primary" id="ycp-save-color">★ 保存</button>
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-sliders-grid">
                  <div class="ycp-slider-group">
                    <div class="ycp-section-label"><span>RGB</span></div>
                    <label class="ycp-slider-row"><span>R</span><input type="range" min="0" max="255" id="ycp-r" /><span class="ycp-val" id="ycp-r-v"></span></label>
                    <label class="ycp-slider-row"><span>G</span><input type="range" min="0" max="255" id="ycp-g" /><span class="ycp-val" id="ycp-g-v"></span></label>
                    <label class="ycp-slider-row"><span>B</span><input type="range" min="0" max="255" id="ycp-b" /><span class="ycp-val" id="ycp-b-v"></span></label>
                  </div>
                  <div class="ycp-slider-group">
                    <div class="ycp-section-label"><span>HSL</span></div>
                    <label class="ycp-slider-row"><span>H</span><input type="range" min="0" max="360" id="ycp-h" /><span class="ycp-val" id="ycp-h-v"></span></label>
                    <label class="ycp-slider-row"><span>S</span><input type="range" min="0" max="100" id="ycp-s" /><span class="ycp-val" id="ycp-s-v"></span></label>
                    <label class="ycp-slider-row"><span>L</span><input type="range" min="0" max="100" id="ycp-l" /><span class="ycp-val" id="ycp-l-v"></span></label>
                  </div>
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>カラーコード</span></div>
                <div class="ycp-codes">
                  <div class="ycp-code-item">
                    <button type="button" class="ycp-code-click" data-copy="hex" title="HEX コードをコピー">
                      <small>HEX</small><code id="ycp-out-hex"></code>
                    </button>
                    <button type="button" class="ycp-btn is-sm" data-copy="hex">コピー</button>
                  </div>
                  <div class="ycp-code-item">
                    <button type="button" class="ycp-code-click" data-copy="rgb" title="RGB コードをコピー">
                      <small>RGB</small><code id="ycp-out-rgb"></code>
                    </button>
                    <button type="button" class="ycp-btn is-sm" data-copy="rgb">コピー</button>
                  </div>
                  <div class="ycp-code-item">
                    <button type="button" class="ycp-code-click" data-copy="hsl" title="HSL コードをコピー">
                      <small>HSL</small><code id="ycp-out-hsl"></code>
                    </button>
                    <button type="button" class="ycp-btn is-sm" data-copy="hsl">コピー</button>
                  </div>
                  <div class="ycp-code-item">
                    <button type="button" class="ycp-code-click" data-copy="var" title="CSS 変数をコピー">
                      <small>CSS 変数</small><code id="ycp-out-var"></code>
                    </button>
                    <button type="button" class="ycp-btn is-sm" data-copy="var">コピー</button>
                  </div>
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>明るさバリエーション（クリックで適用）</span></div>
                <div class="ycp-shades" id="ycp-shades"></div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>お気に入りカラー</span><span id="ycp-fav-color-cnt">0 件</span></div>
                <div class="ycp-fav-grid" id="ycp-fav-colors"></div>
              </div>
            </section>

            <!-- グラデーションタブ -->
            <section class="ycp-panel" data-panel="gradient" role="tabpanel" hidden>
              <div class="ycp-card">
                <div class="ycp-grad-preview" id="ycp-grad-preview"></div>
                <div class="ycp-row" style="justify-content:space-between">
                  <div class="ycp-row">
                    <select class="ycp-select" id="ycp-grad-type" aria-label="グラデーション種別">
                      ${GRAD_TYPES.map((t) => `<option value="${t.id}">${t.label}</option>`).join('')}
                    </select>
                    <select class="ycp-select" id="ycp-grad-radial" aria-label="中心位置" hidden>
                      ${RADIAL_POSITIONS.map((p) => `<option value="${p.value}">${p.label}</option>`).join('')}
                    </select>
                  </div>
                  <div class="ycp-row">
                    <button type="button" class="ycp-btn is-sm" id="ycp-grad-flip">反転</button>
                    <button type="button" class="ycp-btn is-sm" id="ycp-grad-random">ランダム</button>
                    <button type="button" class="ycp-btn is-primary" id="ycp-save-grad">★ 保存</button>
                  </div>
                </div>
                <div id="ycp-angle-wrap">
                  <label class="ycp-slider-row" style="grid-template-columns:34px 1fr 44px">
                    <span>角度</span>
                    <input type="range" min="0" max="360" id="ycp-grad-angle" value="135" />
                    <span class="ycp-val" id="ycp-grad-angle-v">135°</span>
                  </label>
                  <div class="ycp-row" style="margin-top:6px">
                    ${[0, 45, 90, 135, 180, 270]
                      .map((deg) => `<button type="button" class="ycp-btn is-sm" data-angle="${deg}">${deg}°</button>`)
                      .join('')}
                  </div>
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label">
                  <span>カラーストップ（2〜${MAX_STOPS}色）</span>
                  <button type="button" class="ycp-btn is-sm" id="ycp-add-stop">＋ 色を追加</button>
                </div>
                <div class="ycp-stop-list" id="ycp-stop-list"></div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>生成された CSS</span></div>
                <div class="ycp-css-box">
                  <code id="ycp-grad-css" title="クリックで CSS をコピー"></code>
                  <button type="button" class="ycp-btn is-primary" id="ycp-copy-grad">コピー</button>
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>プリセット</span></div>
                <div class="ycp-presets" id="ycp-grad-presets">
                  ${GRAD_PRESETS.map((p, idx) => {
                    const bg = formatGradientCss({ type: p.type, angle: p.angle, radialPos: 'circle at center', stops: p.stops });
                    return `<button type="button" class="ycp-preset" data-preset="${idx}" style="background:${bg}">${esc(p.name)}</button>`;
                  }).join('')}
                </div>
              </div>

              <div class="ycp-card">
                <div class="ycp-section-label"><span>お気に入りグラデーション</span><span id="ycp-fav-grad-cnt">0 件</span></div>
                <div class="ycp-fav-grid" id="ycp-fav-grads"></div>
              </div>
            </section>
          </div>
        </div>
      `;

      // 単色 DOM
      const previewEl = body.querySelector('#ycp-solid-preview');
      const cwEl = body.querySelector('#ycp-cw');
      const cbEl = body.querySelector('#ycp-cb');
      const nativeColorEl = body.querySelector('#ycp-native-color');
      const hexInputEl = body.querySelector('#ycp-hex-input');
      const rEl = body.querySelector('#ycp-r');
      const gEl = body.querySelector('#ycp-g');
      const bEl = body.querySelector('#ycp-b');
      const rValEl = body.querySelector('#ycp-r-v');
      const gValEl = body.querySelector('#ycp-g-v');
      const bValEl = body.querySelector('#ycp-b-v');
      const hEl = body.querySelector('#ycp-h');
      const sEl = body.querySelector('#ycp-s');
      const lEl = body.querySelector('#ycp-l');
      const hValEl = body.querySelector('#ycp-h-v');
      const sValEl = body.querySelector('#ycp-s-v');
      const lValEl = body.querySelector('#ycp-l-v');
      const outHexEl = body.querySelector('#ycp-out-hex');
      const outRgbEl = body.querySelector('#ycp-out-rgb');
      const outHslEl = body.querySelector('#ycp-out-hsl');
      const outVarEl = body.querySelector('#ycp-out-var');
      const shadesEl = body.querySelector('#ycp-shades');
      const favColorsEl = body.querySelector('#ycp-fav-colors');
      const favColorCntEl = body.querySelector('#ycp-fav-color-cnt');

      // グラデーション DOM
      const gradPreviewEl = body.querySelector('#ycp-grad-preview');
      const gradTypeEl = body.querySelector('#ycp-grad-type');
      const gradRadialEl = body.querySelector('#ycp-grad-radial');
      const angleWrapEl = body.querySelector('#ycp-angle-wrap');
      const gradAngleEl = body.querySelector('#ycp-grad-angle');
      const gradAngleValEl = body.querySelector('#ycp-grad-angle-v');
      const addStopBtn = body.querySelector('#ycp-add-stop');
      const stopListEl = body.querySelector('#ycp-stop-list');
      const gradCssEl = body.querySelector('#ycp-grad-css');
      const copyGradBtn = body.querySelector('#ycp-copy-grad');
      const favGradsEl = body.querySelector('#ycp-fav-grads');
      const favGradCntEl = body.querySelector('#ycp-fav-grad-cnt');

      function flashCopied(btnEl) {
        if (!btnEl || isClosed) return;
        if (!btnEl.dataset.origLabel) btnEl.dataset.origLabel = btnEl.textContent;
        btnEl.textContent = 'コピー済';
        const prev = copyTimers.get(btnEl);
        if (prev) clearTimeout(prev);
        const tid = setTimeout(() => {
          copyTimers.delete(btnEl);
          if (!isClosed) btnEl.textContent = btnEl.dataset.origLabel || 'コピー';
        }, 1200);
        copyTimers.set(btnEl, tid);
      }

      function getSolidStrings() {
        const hex = rgbToHex(rgb.r, rgb.g, rgb.b).toUpperCase();
        return {
          hex,
          rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
          hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
          var: `--accent-color: ${hex};`,
        };
      }

      function renderSolid(skipHexInput = false) {
        const codes = getSolidStrings();
        const hexLower = codes.hex.toLowerCase();

        previewEl.style.backgroundColor = hexLower;
        nativeColorEl.value = hexLower;
        if (!skipHexInput && document.activeElement !== hexInputEl) {
          hexInputEl.value = codes.hex;
        }

        const whiteRatio = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
        const blackRatio = contrastRatio(rgb, { r: 0, g: 0, b: 0 });
        cwEl.textContent = `白文字 ${whiteRatio.toFixed(2)}:1 (${contrastBadge(whiteRatio)})`;
        cbEl.textContent = `黒文字 ${blackRatio.toFixed(2)}:1 (${contrastBadge(blackRatio)})`;

        rEl.value = String(rgb.r);
        gEl.value = String(rgb.g);
        bEl.value = String(rgb.b);
        rValEl.textContent = String(rgb.r);
        gValEl.textContent = String(rgb.g);
        bValEl.textContent = String(rgb.b);

        hEl.value = String(hsl.h);
        sEl.value = String(hsl.s);
        lEl.value = String(hsl.l);
        hValEl.textContent = `${hsl.h}°`;
        sValEl.textContent = `${hsl.s}%`;
        lValEl.textContent = `${hsl.l}%`;

        outHexEl.textContent = codes.hex;
        outRgbEl.textContent = codes.rgb;
        outHslEl.textContent = codes.hsl;
        outVarEl.textContent = codes.var;

        // 5段階の明るさバリエーション（端でも順序崩れ・重複しないようウィンドウをスライド）
        const rawSteps = [hsl.l + 28, hsl.l + 14, hsl.l, hsl.l - 14, hsl.l - 28];
        let shift = 0;
        if (rawSteps[0] > 96) shift = 96 - rawSteps[0];
        else if (rawSteps[4] < 4) shift = 4 - rawSteps[4];
        const lightSteps = rawSteps.map((lv) => clamp(Math.round(lv + shift), 4, 96));

        shadesEl.innerHTML = lightSteps
          .map((lv) => {
            const c = hslToRgb(hsl.h, hsl.s, lv);
            const hx = rgbToHex(c.r, c.g, c.b).toUpperCase();
            const isCur = hx === codes.hex;
            const whiteCr = contrastRatio(c, { r: 255, g: 255, b: 255 });
            const darkCr = contrastRatio(c, { r: 15, g: 23, b: 42 });
            const textColor = whiteCr >= darkCr ? '#f8fafc' : '#0f172a';
            return `<button type="button" class="ycp-shade${isCur ? ' is-current' : ''}" data-shade="${hx}" style="background:${hx};color:${textColor}" title="${hx} を適用">${hx}</button>`;
          })
          .join('');
      }

      function renderFavColors() {
        favColorCntEl.textContent = `${favorites.colors.length} 件`;
        if (favorites.colors.length === 0) {
          favColorsEl.innerHTML = '<span class="ycp-empty-note">「★ 保存」でよく使う色を登録できます</span>';
          return;
        }
        favColorsEl.innerHTML = favorites.colors
          .map(
            (hex, idx) => `
              <div class="ycp-fav-item">
                <button type="button" class="ycp-fav-swatch" data-load-color="${esc(hex)}" style="background:${esc(hex)}" aria-label="${esc(hex.toUpperCase())} を適用"></button>
                <button type="button" class="ycp-fav-label" data-load-color="${esc(hex)}">${esc(hex.toUpperCase())}</button>
                <button type="button" class="ycp-fav-del" data-del-color="${idx}" title="削除" aria-label="削除">×</button>
              </div>
            `
          )
          .join('');
      }

      function renderGradientOutput() {
        const value = formatGradientCss(grad);
        gradPreviewEl.style.background = value;
        gradCssEl.textContent = `background: ${value};`;
        gradTypeEl.value = grad.type;
        gradRadialEl.value = grad.radialPos;
        gradRadialEl.hidden = grad.type !== 'radial';
        angleWrapEl.hidden = grad.type === 'radial';
        gradAngleEl.value = String(grad.angle);
        gradAngleValEl.textContent = `${grad.angle}°`;
        addStopBtn.disabled = grad.stops.length >= MAX_STOPS;
      }

      function renderStopList() {
        stopListEl.innerHTML = grad.stops
          .map(
            (stop, idx) => `
              <div class="ycp-stop-row" data-stop="${idx}">
                <input type="color" class="ycp-color-input is-sm" data-stop-color="${idx}" value="${esc(stop.color)}" aria-label="ストップ ${idx + 1} の色" />
                <input type="text" class="ycp-input ycp-hex-sm" data-stop-hex="${idx}" value="${esc(stop.color.toUpperCase())}" maxlength="7" aria-label="ストップ ${idx + 1} のHEX" />
                <input type="range" min="0" max="100" data-stop-pos="${idx}" value="${stop.pos}" aria-label="ストップ ${idx + 1} の位置" />
                <span class="ycp-val" data-stop-pos-v="${idx}">${stop.pos}%</span>
                <button type="button" class="ycp-btn is-sm is-del" data-del-stop="${idx}" ${grad.stops.length <= 2 ? 'disabled' : ''} aria-label="ストップを削除">×</button>
              </div>
            `
          )
          .join('');
      }

      function renderFavGrads() {
        favGradCntEl.textContent = `${favorites.gradients.length} 件`;
        if (favorites.gradients.length === 0) {
          favGradsEl.innerHTML = '<span class="ycp-empty-note">「★ 保存」で作成したグラデーションを残せます</span>';
          return;
        }
        favGradsEl.innerHTML = favorites.gradients
          .map((g, idx) => {
            const bg = formatGradientCss(g);
            return `
              <div class="ycp-fav-item">
                <button type="button" class="ycp-fav-swatch" data-load-grad="${idx}" style="background:${esc(bg)}" aria-label="${esc(formatGradientFavLabel(g))} を適用"></button>
                <button type="button" class="ycp-fav-label" data-load-grad="${idx}">${esc(formatGradientFavLabel(g))}</button>
                <button type="button" class="ycp-fav-del" data-del-grad="${idx}" title="削除" aria-label="削除">×</button>
              </div>
            `;
          })
          .join('');
      }

      // ===== タブ切替 =====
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
        });
      });

      // ===== 単色イベント =====
      nativeColorEl.addEventListener('input', (e) => {
        rgb = hexToRgb(e.target.value);
        hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        renderSolid();
      });

      hexInputEl.addEventListener('input', (e) => {
        const norm = normalizeHex(e.target.value);
        if (!norm) return;
        rgb = hexToRgb(norm);
        hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        renderSolid(true);
      });
      hexInputEl.addEventListener('blur', () => {
        hexInputEl.value = rgbToHex(rgb.r, rgb.g, rgb.b).toUpperCase();
      });

      [rEl, gEl, bEl].forEach((el) => {
        el.addEventListener('input', () => {
          rgb = { r: Number(rEl.value), g: Number(gEl.value), b: Number(bEl.value) };
          hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          renderSolid();
        });
      });

      [hEl, sEl, lEl].forEach((el) => {
        el.addEventListener('input', () => {
          hsl = { h: Number(hEl.value), s: Number(sEl.value), l: Number(lEl.value) };
          rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
          renderSolid();
        });
      });

      if (supportsEyeDropper) {
        body.querySelector('#ycp-eyedropper').addEventListener('click', async () => {
          try {
            const dropper = new window.EyeDropper();
            const res = await dropper.open();
            const norm = normalizeHex(res?.sRGBHex);
            if (!norm || isClosed) return;
            rgb = hexToRgb(norm);
            hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
            renderSolid();
          } catch {
            // キャンセル時は何もしない
          }
        });
      }

      body.querySelector('#ycp-solid-comp').addEventListener('click', () => {
        hsl = { h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l };
        rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
        renderSolid();
      });

      body.querySelector('#ycp-solid-random').addEventListener('click', () => {
        rgb = hexToRgb(randomHex());
        hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        renderSolid();
      });

      body.querySelector('#ycp-save-color').addEventListener('click', () => {
        const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
        favorites.colors = [hex, ...favorites.colors.filter((c) => c !== hex)].slice(0, 30);
        saveFavorites(favorites);
        renderFavColors();
        notifySafe('お気に入りに保存しました', hex.toUpperCase());
      });

      body.querySelectorAll('[data-copy]').forEach((el) => {
        el.addEventListener('click', async () => {
          const kind = el.dataset.copy;
          const codes = getSolidStrings();
          const ok = await copyText(codes[kind], kind.toUpperCase());
          if (ok) {
            const btn = el.closest('.ycp-code-item')?.querySelector('.ycp-btn[data-copy]');
            flashCopied(btn);
          }
        });
      });

      shadesEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shade]');
        if (!btn) return;
        rgb = hexToRgb(btn.dataset.shade);
        hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        renderSolid();
      });

      favColorsEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-del-color]');
        if (del) {
          const idx = Number(del.dataset.delColor);
          if (Number.isInteger(idx) && idx >= 0 && idx < favorites.colors.length) {
            favorites.colors.splice(idx, 1);
            saveFavorites(favorites);
            renderFavColors();
          }
          return;
        }
        const load = e.target.closest('[data-load-color]');
        if (load) {
          rgb = hexToRgb(load.dataset.loadColor);
          hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          renderSolid();
        }
      });

      // ===== グラデーションイベント =====
      gradTypeEl.addEventListener('change', (e) => {
        grad.type = e.target.value;
        renderGradientOutput();
      });

      gradRadialEl.addEventListener('change', (e) => {
        grad.radialPos = e.target.value;
        renderGradientOutput();
      });

      gradAngleEl.addEventListener('input', (e) => {
        grad.angle = Number(e.target.value);
        renderGradientOutput();
      });

      body.querySelectorAll('[data-angle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          grad.angle = Number(btn.dataset.angle);
          renderGradientOutput();
        });
      });

      body.querySelector('#ycp-grad-flip').addEventListener('click', () => {
        grad.stops = grad.stops
          .slice()
          .reverse()
          .map((s) => ({ color: s.color, pos: 100 - s.pos }));
        renderStopList();
        renderGradientOutput();
      });

      body.querySelector('#ycp-grad-random').addEventListener('click', () => {
        const count = Math.random() < 0.35 ? 3 : 2;
        grad.angle = Math.floor(Math.random() * 24) * 15;
        grad.stops = Array.from({ length: count }, (_, i) => ({
          color: randomHex(),
          pos: Math.round((i / (count - 1)) * 100),
        }));
        renderStopList();
        renderGradientOutput();
      });

      addStopBtn.addEventListener('click', () => {
        if (grad.stops.length >= MAX_STOPS) return;
        const pos = computeInsertStopPos(grad.stops);
        grad.stops.push({ color: randomHex(), pos });
        renderStopList();
        renderGradientOutput();
      });

      stopListEl.addEventListener('input', (e) => {
        const t = e.target;
        if (t.dataset.stopColor !== undefined) {
          const idx = Number(t.dataset.stopColor);
          if (!grad.stops[idx]) return;
          grad.stops[idx].color = t.value.toLowerCase();
          const hexEl = stopListEl.querySelector(`[data-stop-hex="${idx}"]`);
          if (hexEl) hexEl.value = t.value.toUpperCase();
          renderGradientOutput();
        } else if (t.dataset.stopHex !== undefined) {
          const idx = Number(t.dataset.stopHex);
          const norm = normalizeHex(t.value);
          if (!norm || !grad.stops[idx]) return;
          grad.stops[idx].color = norm;
          const colorEl = stopListEl.querySelector(`[data-stop-color="${idx}"]`);
          if (colorEl) colorEl.value = norm;
          renderGradientOutput();
        } else if (t.dataset.stopPos !== undefined) {
          const idx = Number(t.dataset.stopPos);
          if (!grad.stops[idx]) return;
          const rawPos = Number(t.value);
          const pos = Number.isFinite(rawPos) ? clamp(Math.round(rawPos), 0, 100) : 0;
          grad.stops[idx].pos = pos;
          const valEl = stopListEl.querySelector(`[data-stop-pos-v="${idx}"]`);
          if (valEl) valEl.textContent = `${pos}%`;
          renderGradientOutput();
        }
      });

      // 不正なHEX入力のままフォーカスを外した際に現在の有効色へ復元
      stopListEl.addEventListener('focusout', (e) => {
        const t = e.target;
        if (!t || t.dataset?.stopHex === undefined) return;
        const idx = Number(t.dataset.stopHex);
        if (!grad.stops[idx]) return;
        t.value = grad.stops[idx].color.toUpperCase();
      });

      stopListEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-del-stop]');
        if (!del || grad.stops.length <= 2) return;
        const idx = Number(del.dataset.delStop);
        if (!Number.isInteger(idx) || idx < 0 || idx >= grad.stops.length) return;
        grad.stops.splice(idx, 1);
        renderStopList();
        renderGradientOutput();
      });

      async function handleCopyGrad() {
        const ok = await copyText(`background: ${formatGradientCss(grad)};`, 'CSS');
        if (ok) flashCopied(copyGradBtn);
      }
      copyGradBtn.addEventListener('click', handleCopyGrad);
      gradCssEl.addEventListener('click', handleCopyGrad);

      body.querySelector('#ycp-save-grad').addEventListener('click', () => {
        const snap = {
          type: grad.type,
          angle: grad.angle,
          radialPos: grad.radialPos,
          stops: grad.stops.map((s) => ({ color: s.color, pos: s.pos })),
        };
        const snapKey = formatGradientCss(snap);
        favorites.gradients = [
          snap,
          ...favorites.gradients.filter((g) => formatGradientCss(g) !== snapKey),
        ].slice(0, 20);
        saveFavorites(favorites);
        renderFavGrads();
        notifySafe('グラデーションを保存しました', formatGradientFavLabel(snap));
      });

      body.querySelector('#ycp-grad-presets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const p = GRAD_PRESETS[Number(btn.dataset.preset)];
        if (!p) return;
        grad = {
          type: p.type,
          angle: p.angle,
          radialPos: 'circle at center',
          stops: p.stops.map((s) => ({ color: s.color, pos: s.pos })),
        };
        renderStopList();
        renderGradientOutput();
      });

      favGradsEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-del-grad]');
        if (del) {
          const idx = Number(del.dataset.delGrad);
          if (Number.isInteger(idx) && idx >= 0 && idx < favorites.gradients.length) {
            favorites.gradients.splice(idx, 1);
            saveFavorites(favorites);
            renderFavGrads();
          }
          return;
        }
        const load = e.target.closest('[data-load-grad]');
        if (load) {
          const g = favorites.gradients[Number(load.dataset.loadGrad)];
          if (!g) return;
          grad = {
            type: g.type,
            angle: g.angle,
            radialPos: g.radialPos,
            stops: g.stops.map((s) => ({ color: s.color, pos: s.pos })),
          };
          renderStopList();
          renderGradientOutput();
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          copyTimers.forEach((tid) => clearTimeout(tid));
          copyTimers.clear();
        });
      }

      renderSolid();
      renderFavColors();
      renderStopList();
      renderGradientOutput();
      renderFavGrads();
    },
  });
})();