/* ===== YuitoOS Store App: Developer Toolbox ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'devtools';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const MAX_REGEX_MATCHES = 500;

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function unescapeHtmlSafe(str) {
    const map = {
      amp: '&',
      lt: '<',
      gt: '>',
      quot: '"',
      apos: "'",
      nbsp: '\u00a0',
    };
    return String(str ?? '').replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (full, body) => {
      if (body[0] === '#') {
        const isHex = body[1] === 'x' || body[1] === 'X';
        const code = parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        if (Number.isInteger(code) && code >= 0 && code <= 0x10ffff) {
          try {
            return String.fromCodePoint(code);
          } catch {
            return full;
          }
        }
        return full;
      }
      const key = body.toLowerCase();
      return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : full;
    });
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
      .ydt-app, .ydt-app * {
        box-sizing: border-box;
      }
      .ydt-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
      }
      /* トップタブバー */
      .ydt-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ydt-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ydt-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ydt-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ydt-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ydt-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #10b981);
        color: #fff;
      }
      .ydt-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ydt-btn:focus-visible,
      .ydt-input:focus-visible,
      .ydt-select:focus-visible,
      .ydt-textarea:focus-visible,
      .ydt-swatch:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .ydt-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px;
        container-type: inline-size;
      }
      .ydt-panel {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 100%;
      }
      .ydt-panel[hidden] {
        display: none;
      }
      .ydt-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ydt-grp {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ydt-input,
      .ydt-select,
      .ydt-textarea {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 6px 9px;
        font-size: 12px;
        outline: none;
        min-width: 0;
      }
      .ydt-select {
        cursor: pointer;
      }
      .ydt-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ydt-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ydt-input:focus,
      .ydt-textarea:focus,
      .ydt-select:focus {
        border-color: #0ea5e9;
      }
      .ydt-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .ydt-textarea {
        width: 100%;
        resize: vertical;
        line-height: 1.5;
        font-family: "JetBrains Mono", Consolas, monospace;
      }
      .ydt-split {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 10px;
        flex: 1;
        min-height: 240px;
      }
      @container (max-width: 640px) {
        .ydt-split {
          grid-template-columns: 1fr;
        }
      }
      .ydt-card {
        padding: 11px 12px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
      }
      .ydt-label {
        font-size: 10.5px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.04em;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .ydt-status {
        padding: 5px 10px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 700;
        background: var(--input-bg);
        border: 1px solid var(--border);
        color: var(--text-muted);
      }
      .ydt-status.is-ok {
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(16, 185, 129, 0.45);
        color: #34d399;
      }
      .ydt-status.is-err {
        background: rgba(239, 68, 68, 0.16);
        border-color: rgba(239, 68, 68, 0.45);
        color: #f87171;
      }
      [data-theme="light"] .ydt-status.is-ok { color: #059669; }
      [data-theme="light"] .ydt-status.is-err { color: #dc2626; }
      /* 正規表現ハイライト */
      .ydt-pre {
        margin: 0;
        padding: 9px 10px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 12px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-all;
        overflow-y: auto;
        min-height: 110px;
        max-height: 220px;
      }
      .ydt-mark {
        background: rgba(14, 165, 233, 0.3);
        border-bottom: 2px solid #0ea5e9;
        border-radius: 3px;
        padding: 0 1px;
      }
      [data-theme="light"] .ydt-mark {
        background: rgba(14, 165, 233, 0.22);
      }
      .ydt-match-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
        max-height: 160px;
        overflow-y: auto;
      }
      .ydt-match-item {
        padding: 5px 8px;
        border-radius: 7px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 11px;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        word-break: break-all;
      }
      /* パスワード・UUID */
      .ydt-out-row {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 9px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        min-width: 0;
      }
      .ydt-out-code {
        flex: 1;
        min-width: 0;
        overflow-x: auto;
        white-space: nowrap;
        font-size: 12.5px;
        font-weight: 700;
      }
      .ydt-meter {
        height: 6px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
      }
      .ydt-meter-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.2s ease, background 0.2s ease;
      }
      .ydt-chk {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11.5px;
        cursor: pointer;
        user-select: none;
      }
      /* カラーツール */
      .ydt-color-pick {
        width: 46px;
        height: 34px;
        padding: 2px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        cursor: pointer;
        flex-shrink: 0;
      }
      .ydt-color-pick.is-sm {
        width: 30px;
        height: 26px;
        border-radius: 6px;
      }
      .ydt-color-preview {
        border-radius: 12px;
        padding: 18px 16px;
        border: 1px solid rgba(128, 128, 128, 0.28);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ydt-swatches {
        display: grid;
        grid-template-columns: repeat(9, minmax(0, 1fr));
        gap: 6px;
      }
      @container (max-width: 680px) {
        .ydt-swatches {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      .ydt-swatch {
        height: 48px;
        border-radius: 8px;
        border: 1px solid rgba(128, 128, 128, 0.26);
        cursor: pointer;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding: 3px 2px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 9.5px;
        font-weight: 800;
        overflow: hidden;
        white-space: nowrap;
        transition: transform 0.1s ease;
      }
      .ydt-swatch:hover {
        transform: translateY(-2px);
      }
      .ydt-badge {
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        white-space: nowrap;
      }
      .ydt-badge.pass {
        background: rgba(16, 185, 129, 0.22);
        color: #34d399;
      }
      .ydt-badge.fail {
        background: rgba(239, 68, 68, 0.22);
        color: #f87171;
      }
      [data-theme="light"] .ydt-badge.pass { color: #059669; }
      [data-theme="light"] .ydt-badge.fail { color: #dc2626; }
    `;
    document.head.appendChild(style);
  }

  // ===== 共通ヘルパー =====
  async function copyText(text, label = 'クリップボードにコピーしました') {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      notifySafe(label, text.length > 48 ? `${text.slice(0, 48)}...` : text);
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
          notifySafe(label, text.length > 48 ? `${text.slice(0, 48)}...` : text);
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

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (clean.length % 4 === 1) throw new Error('Base64 文字列の長さが不正です');
    const pad = clean.length % 4 === 0 ? '' : '='.repeat(4 - (clean.length % 4));
    const bin = atob(clean + pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function sortJsonKeys(val) {
    if (Array.isArray(val)) return val.map(sortJsonKeys);
    if (val && typeof val === 'object') {
      const out = {};
      Object.keys(val)
        .sort()
        .forEach((k) => {
          out[k] = sortJsonKeys(val[k]);
        });
      return out;
    }
    return val;
  }

  function countJsonNodes(val) {
    if (Array.isArray(val)) return val.reduce((acc, v) => acc + countJsonNodes(v), 1);
    if (val && typeof val === 'object') {
      return Object.values(val).reduce((acc, v) => acc + countJsonNodes(v), 1);
    }
    return 1;
  }

  function fillRandomBytes(arr) {
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(arr);
      return arr;
    }
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  }

  function genUuidV4() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const b = fillRandomBytes(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // 剰余バイアスを除去した一様乱数（0 .. max-1）
  function randInt(max) {
    if (max <= 1) return 0;
    if (!window.crypto?.getRandomValues) {
      return Math.floor(Math.random() * max);
    }
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const arr = new Uint32Array(1);
    let val;
    do {
      window.crypto.getRandomValues(arr);
      val = arr[0];
    } while (val >= limit);
    return val % max;
  }

  async function digestHex(algo, text) {
    if (!window.crypto?.subtle) return null;
    const data = new TextEncoder().encode(text);
    const hash = await window.crypto.subtle.digest(algo, data);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  // ===== カラー変換ヘルパー =====
  function parseHex(str) {
    const s = String(str || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(s)) {
      return {
        r: parseInt(s[0] + s[0], 16),
        g: parseInt(s[1] + s[1], 16),
        b: parseInt(s[2] + s[2], 16),
      };
    }
    if (/^[0-9a-f]{6}$/i.test(s)) {
      return {
        r: parseInt(s.slice(0, 2), 16),
        g: parseInt(s.slice(2, 4), 16),
        b: parseInt(s.slice(4, 6), 16),
      };
    }
    return null;
  }

  function rgbToHex(r, g, b) {
    const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToRgb(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return {
      r: Math.round(hue2rgb(h + 1 / 3) * 255),
      g: Math.round(hue2rgb(h) * 255),
      b: Math.round(hue2rgb(h - 1 / 3) * 255),
    };
  }

  function relLuminance({ r, g, b }) {
    const f = (v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function contrastRatio(c1, c2) {
    const l1 = relLuminance(c1);
    const l2 = relLuminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  const SAMPLE_JSON = JSON.stringify(
    {
      os: 'YuitoOS',
      version: '2.2',
      features: ['JSON整形', '正規表現', 'JWT解析', 'UUID生成', 'WCAG色判定'],
      author: { name: 'Yuito', active: true },
      stats: { apps: 22, offlineReady: true },
    },
    null,
    2
  );

  const REGEX_PRESETS = {
    email: { pat: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', flags: 'g', text: '連絡先: alice@example.com / dev-team@yuito.os' },
    url: { pat: 'https?:\\/\\/[\\w\\-._~:/?#[\\]@!$&\'()*+,;=%]+', flags: 'g', text: '公式: https://example.com/docs?v=2 と http://localhost:3000' },
    date: { pat: '(\\d{4})[-/](\\d{1,2})[-/](\\d{1,2})', flags: 'g', text: '予定日: 2026-12-20, 予備日: 2027/01/05' },
    zip: { pat: '(\\d{3})-(\\d{4})', flags: 'g', text: '〒100-0001 東京都千代田区 / 〒273-0005 千葉県船橋市' },
    hex: { pat: '#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b', flags: 'g', text: 'メイン: #0ea5e9, アクセント: #10b981, 白: #fff' },
  };

  OS.registerApp({
    id: APP_ID,
    title: '開発者ツールボックス',
    description: 'JSON整形・正規表現テスター・Base64/JWT/ハッシュ・UUID/パスワード生成・カラー変換＆コントラスト判定',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
    width: 900,
    height: 610,
    minWidth: 560,
    minHeight: 450,
    order: 370,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let isClosed = false;
      let hashSeq = 0;
      let jsonMode = 'fmt2';

      body.innerHTML = `
        <div class="ydt-app">
          <header class="ydt-top" role="tablist" aria-label="開発者ツール切替">
            <button type="button" class="ydt-btn is-active" data-tab="json" role="tab" aria-selected="true">🧩 JSON整形</button>
            <button type="button" class="ydt-btn" data-tab="regex" role="tab" aria-selected="false">🔍 正規表現</button>
            <button type="button" class="ydt-btn" data-tab="codec" role="tab" aria-selected="false">🔐 エンコード/JWT</button>
            <button type="button" class="ydt-btn" data-tab="gen" role="tab" aria-selected="false">🔑 UUID/パスワード</button>
            <button type="button" class="ydt-btn" data-tab="color" role="tab" aria-selected="false">🎨 カラー/WCAG</button>
          </header>

          <main class="ydt-main">
            <!-- ===== 1. JSON 整形・検証 ===== -->
            <section class="ydt-panel" id="ydt-p-json" role="tabpanel">
              <div class="ydt-bar">
                <div class="ydt-grp">
                  <button type="button" class="ydt-btn is-primary" data-jmode="fmt2">整形 (2スペース)</button>
                  <button type="button" class="ydt-btn" data-jmode="fmt4">整形 (4スペース)</button>
                  <button type="button" class="ydt-btn" data-jmode="min">圧縮 (Minify)</button>
                  <button type="button" class="ydt-btn" data-jmode="sort">キー昇順ソート</button>
                </div>
                <div class="ydt-grp">
                  <button type="button" class="ydt-btn" id="ydt-j-sample">サンプル</button>
                  <button type="button" class="ydt-btn" id="ydt-j-copy">出力コピー</button>
                </div>
              </div>

              <div class="ydt-status" id="ydt-j-stat">JSONを入力して整形または検証してください</div>

              <div class="ydt-split">
                <div class="ydt-card">
                  <div class="ydt-label"><span>入力 JSON</span><span class="ydt-mono" id="ydt-j-in-meta">0 B</span></div>
                  <textarea class="ydt-textarea" id="ydt-j-in" style="flex:1;min-height:220px" spellcheck="false" aria-label="入力 JSON"></textarea>
                </div>
                <div class="ydt-card">
                  <div class="ydt-label"><span>出力結果</span><span class="ydt-mono" id="ydt-j-out-meta">0 B</span></div>
                  <textarea class="ydt-textarea" id="ydt-j-out" style="flex:1;min-height:220px" readonly spellcheck="false" aria-label="JSON 出力結果"></textarea>
                </div>
              </div>
            </section>

            <!-- ===== 2. 正規表現テスター ===== -->
            <section class="ydt-panel" id="ydt-p-regex" role="tabpanel" hidden>
              <div class="ydt-card">
                <div class="ydt-bar">
                  <div class="ydt-grp" style="flex:1;min-width:240px">
                    <span class="ydt-mono" style="font-size:15px;opacity:0.6">/</span>
                    <input type="text" class="ydt-input ydt-mono" id="ydt-r-pat" style="flex:1;min-width:120px" placeholder="正規表現パターン" aria-label="正規表現パターン" />
                    <span class="ydt-mono" style="font-size:15px;opacity:0.6">/</span>
                    <input type="text" class="ydt-input ydt-mono" id="ydt-r-flags" value="g" style="width:62px" placeholder="gim" aria-label="正規表現フラグ" />
                  </div>
                  <select class="ydt-select" id="ydt-r-preset" aria-label="正規表現プリセット">
                    <option value="">定番プリセット...</option>
                    <option value="email">メールアドレス</option>
                    <option value="url">URL (http/https)</option>
                    <option value="date">日付 (YYYY-MM-DD)</option>
                    <option value="zip">日本の郵便番号</option>
                    <option value="hex">カラーコード (#HEX)</option>
                  </select>
                </div>
                <div class="ydt-status" id="ydt-r-stat">準備完了</div>
              </div>

              <div class="ydt-split">
                <div class="ydt-card">
                  <div class="ydt-label"><span>テスト文字列</span></div>
                  <textarea class="ydt-textarea" id="ydt-r-text" rows="6" spellcheck="false" aria-label="テスト文字列"></textarea>
                  <div class="ydt-label"><span>置換テスト（$1, $2 など使用可）</span></div>
                  <input type="text" class="ydt-input ydt-mono" id="ydt-r-rep" placeholder="置換後文字列（空でスキップ）" aria-label="置換後文字列" />
                  <pre class="ydt-pre" id="ydt-r-rep-out" style="min-height:60px;max-height:110px"></pre>
                </div>
                <div class="ydt-card">
                  <div class="ydt-label"><span>マッチ箇所ハイライト</span><span class="ydt-mono" id="ydt-r-cnt">0 件</span></div>
                  <pre class="ydt-pre" id="ydt-r-hl"></pre>
                  <div class="ydt-label"><span>マッチ詳細・キャプチャグループ</span></div>
                  <div class="ydt-match-list" id="ydt-r-list"></div>
                </div>
              </div>
            </section>

            <!-- ===== 3. エンコード / JWT / ハッシュ ===== -->
            <section class="ydt-panel" id="ydt-p-codec" role="tabpanel" hidden>
              <div class="ydt-bar">
                <div class="ydt-grp">
                  <button type="button" class="ydt-btn is-primary" data-codec="b64e">Base64 変換</button>
                  <button type="button" class="ydt-btn" data-codec="b64d">Base64 復元</button>
                  <button type="button" class="ydt-btn" data-codec="urle">URL エンコード</button>
                  <button type="button" class="ydt-btn" data-codec="urld">URL デコード</button>
                  <button type="button" class="ydt-btn" data-codec="htmle">HTML エスケープ</button>
                  <button type="button" class="ydt-btn" data-codec="htmlu">HTML 復元</button>
                  <button type="button" class="ydt-btn" data-codec="jwt">JWT 解析</button>
                </div>
                <button type="button" class="ydt-btn" id="ydt-c-swap">⇄ 入出力入替</button>
              </div>

              <div class="ydt-split" style="flex:0 0 auto;min-height:190px">
                <div class="ydt-card">
                  <div class="ydt-label"><span>入力テキスト / JWT</span></div>
                  <textarea class="ydt-textarea" id="ydt-c-in" rows="7" placeholder="変換したい文字列や JWT トークンを入力..." spellcheck="false" aria-label="変換元テキスト">こんにちは YuitoOS! 🚀</textarea>
                </div>
                <div class="ydt-card">
                  <div class="ydt-label">
                    <span>変換結果</span>
                    <button type="button" class="ydt-btn" id="ydt-c-copy" style="padding:2px 8px;font-size:10px">コピー</button>
                  </div>
                  <textarea class="ydt-textarea" id="ydt-c-out" rows="7" readonly spellcheck="false" aria-label="変換結果"></textarea>
                </div>
              </div>

              <div class="ydt-card">
                <div class="ydt-label"><span>リアルタイム暗号ハッシュ（入力テキストに対して自動計算）</span></div>
                <div class="ydt-out-row">
                  <span class="ydt-mono" style="width:62px;font-size:10.5px;color:var(--text-muted);flex-shrink:0">SHA-256</span>
                  <span class="ydt-out-code ydt-mono" id="ydt-h-256" style="font-size:11px">—</span>
                  <button type="button" class="ydt-btn" id="ydt-h-256-copy" data-copy-el="ydt-h-256" style="padding:3px 8px;font-size:10.5px">コピー</button>
                </div>
                <div class="ydt-out-row">
                  <span class="ydt-mono" style="width:62px;font-size:10.5px;color:var(--text-muted);flex-shrink:0">SHA-512</span>
                  <span class="ydt-out-code ydt-mono" id="ydt-h-512" style="font-size:11px">—</span>
                  <button type="button" class="ydt-btn" id="ydt-h-512-copy" data-copy-el="ydt-h-512" style="padding:3px 8px;font-size:10.5px">コピー</button>
                </div>
              </div>
            </section>

            <!-- ===== 4. UUID & パスワード生成 ===== -->
            <section class="ydt-panel" id="ydt-p-gen" role="tabpanel" hidden>
              <div class="ydt-split">
                <div class="ydt-card">
                  <div class="ydt-label"><span>高強度パスワードジェネレーター</span><span class="ydt-mono" id="ydt-pw-bits">0 bits</span></div>
                  <div class="ydt-out-row">
                    <span class="ydt-out-code ydt-mono" id="ydt-pw-out">—</span>
                    <button type="button" class="ydt-btn is-primary" id="ydt-pw-gen">再生成</button>
                    <button type="button" class="ydt-btn" id="ydt-pw-copy">コピー</button>
                  </div>
                  <div class="ydt-meter"><div class="ydt-meter-fill" id="ydt-pw-bar" style="width:0%"></div></div>
                  <div class="ydt-bar" style="margin-top:4px">
                    <label class="ydt-chk" for="ydt-pw-len">長さ: <strong class="ydt-mono" id="ydt-pw-len-v">16</strong></label>
                    <input type="range" id="ydt-pw-len" min="8" max="64" value="16" style="flex:1;accent-color:#0ea5e9" />
                  </div>
                  <div class="ydt-grp">
                    <label class="ydt-chk"><input type="checkbox" id="ydt-pw-up" data-pw-set checked /> 大文字 (A-Z)</label>
                    <label class="ydt-chk"><input type="checkbox" id="ydt-pw-lo" data-pw-set checked /> 小文字 (a-z)</label>
                    <label class="ydt-chk"><input type="checkbox" id="ydt-pw-nu" data-pw-set checked /> 数字 (0-9)</label>
                    <label class="ydt-chk"><input type="checkbox" id="ydt-pw-sy" data-pw-set checked /> 記号 (!@#$...)</label>
                    <label class="ydt-chk"><input type="checkbox" id="ydt-pw-noamb" /> 紛らわしい文字を除外 (0O1lI)</label>
                  </div>
                  <hr style="width:100%;border:none;border-top:1px solid var(--border);margin:4px 0" />
                  <div class="ydt-label"><span>ランダム 256-bit HEX トークン</span></div>
                  <div class="ydt-out-row">
                    <span class="ydt-out-code ydt-mono" id="ydt-tok-out" style="font-size:11px">—</span>
                    <button type="button" class="ydt-btn" id="ydt-tok-gen">生成</button>
                    <button type="button" class="ydt-btn" data-copy-el="ydt-tok-out">コピー</button>
                  </div>
                </div>

                <div class="ydt-card">
                  <div class="ydt-bar">
                    <span class="ydt-label">UUID v4 一括生成</span>
                    <div class="ydt-grp">
                      <select class="ydt-select" id="ydt-u-cnt" aria-label="UUID 生成数">
                        <option value="1">1 個</option>
                        <option value="5" selected>5 個</option>
                        <option value="10">10 個</option>
                        <option value="20">20 個</option>
                      </select>
                      <label class="ydt-chk"><input type="checkbox" id="ydt-u-upper" /> 大文字</label>
                      <button type="button" class="ydt-btn is-primary" id="ydt-u-gen">生成</button>
                      <button type="button" class="ydt-btn" id="ydt-u-copy">全コピー</button>
                    </div>
                  </div>
                  <textarea class="ydt-textarea" id="ydt-u-out" style="flex:1;min-height:220px" readonly spellcheck="false" aria-label="生成された UUID"></textarea>
                </div>
              </div>
            </section>

            <!-- ===== 5. カラー変換 & コントラスト比 ===== -->
            <section class="ydt-panel" id="ydt-p-color" role="tabpanel" hidden>
              <div class="ydt-split" style="flex:0 0 auto">
                <div class="ydt-card">
                  <div class="ydt-label"><span>カラーコード相互変換</span></div>
                  <div class="ydt-bar">
                    <input type="color" class="ydt-color-pick" id="ydt-col-pick" value="#0ea5e9" aria-label="前景色を選択" />
                    <input type="text" class="ydt-input ydt-mono" id="ydt-col-hex" value="#0ea5e9" style="flex:1" aria-label="HEX コード" />
                    <button type="button" class="ydt-btn" data-copy-val="ydt-col-hex">HEXコピー</button>
                  </div>
                  <div class="ydt-out-row">
                    <span class="ydt-mono" style="width:36px;font-size:10.5px;color:var(--text-muted);flex-shrink:0">RGB</span>
                    <input type="text" class="ydt-input ydt-mono" id="ydt-col-rgb" style="flex:1" aria-label="RGB コード" />
                    <button type="button" class="ydt-btn" data-copy-val="ydt-col-rgb">コピー</button>
                  </div>
                  <div class="ydt-out-row">
                    <span class="ydt-mono" style="width:36px;font-size:10.5px;color:var(--text-muted);flex-shrink:0">HSL</span>
                    <input type="text" class="ydt-input ydt-mono" id="ydt-col-hsl" style="flex:1" aria-label="HSL コード" />
                    <button type="button" class="ydt-btn" data-copy-val="ydt-col-hsl">コピー</button>
                  </div>
                </div>

                <div class="ydt-card">
                  <div class="ydt-bar">
                    <span class="ydt-label">WCAG コントラスト比チェック</span>
                    <div class="ydt-grp">
                      <span style="font-size:10.5px;color:var(--text-muted)">背景色:</span>
                      <input type="color" class="ydt-color-pick is-sm" id="ydt-bg-pick" value="#0f172a" aria-label="背景色を選択" />
                      <input type="text" class="ydt-input ydt-mono" id="ydt-bg-hex" value="#0f172a" style="width:82px" aria-label="背景色 HEX" />
                      <button type="button" class="ydt-btn" id="ydt-col-swap" title="前景色と背景色を入れ替え" style="padding:4px 8px">⇄</button>
                    </div>
                  </div>
                  <div class="ydt-color-preview" id="ydt-col-prev">
                    <strong style="font-size:19px">見出しテキスト Sample Heading</strong>
                    <span style="font-size:13px">本文サイズ (13px〜16px) での視認性を確認できます。</span>
                  </div>
                  <div class="ydt-bar">
                    <strong class="ydt-mono" style="font-size:16px" id="ydt-wcag-ratio">1.00 : 1</strong>
                    <div class="ydt-grp" id="ydt-wcag-badges"></div>
                  </div>
                </div>
              </div>

              <div class="ydt-card">
                <div class="ydt-label"><span>明度バリエーション（クリックでHEXコピー）</span></div>
                <div class="ydt-swatches" id="ydt-swatches"></div>
              </div>
            </section>
          </main>
        </div>
      `;

      // ===== タブ切り替え =====
      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab;
          body.querySelectorAll('[data-tab]').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          body.querySelectorAll('.ydt-panel').forEach((p) => {
            p.hidden = p.id !== `ydt-p-${tab}`;
          });
        });
      });

      // 共通コピーボタン委譲
      body.addEventListener('click', (e) => {
        const elBtn = e.target.closest('[data-copy-el]');
        if (elBtn && !elBtn.disabled) {
          const t = body.querySelector(`#${elBtn.dataset.copyEl}`)?.textContent || '';
          if (t && t !== '—') copyText(t);
          return;
        }
        const valBtn = e.target.closest('[data-copy-val]');
        if (valBtn && !valBtn.disabled) {
          const t = body.querySelector(`#${valBtn.dataset.copyVal}`)?.value || '';
          if (t) copyText(t);
        }
      });

      // ================================================================
      // 1. JSON 整形・検証
      // ================================================================
      const jIn = body.querySelector('#ydt-j-in');
      const jOut = body.querySelector('#ydt-j-out');
      const jStat = body.querySelector('#ydt-j-stat');
      const jInMeta = body.querySelector('#ydt-j-in-meta');
      const jOutMeta = body.querySelector('#ydt-j-out-meta');
      const jCopyBtn = body.querySelector('#ydt-j-copy');
      const jModeBtns = body.querySelectorAll('[data-jmode]');

      function byteSize(str) {
        return new TextEncoder().encode(str || '').length;
      }

      function updateJsonModeButtons() {
        jModeBtns.forEach((b) => b.classList.toggle('is-primary', b.dataset.jmode === jsonMode));
      }

      function runJson(mode = jsonMode) {
        jsonMode = mode;
        updateJsonModeButtons();

        const raw = jIn.value.trim();
        jInMeta.textContent = `${byteSize(jIn.value)} B`;
        if (!raw) {
          jOut.value = '';
          jOutMeta.textContent = '0 B';
          jCopyBtn.disabled = true;
          jStat.className = 'ydt-status';
          jStat.textContent = 'JSONを入力して整形または検証してください';
          return;
        }
        try {
          let parsed = JSON.parse(raw);
          if (mode === 'sort') parsed = sortJsonKeys(parsed);
          const indent = mode === 'min' ? 0 : mode === 'fmt4' ? 4 : 2;
          const formatted = JSON.stringify(parsed, null, indent);
          jOut.value = formatted;
          jOutMeta.textContent = `${byteSize(formatted)} B`;
          jCopyBtn.disabled = false;
          const kind = Array.isArray(parsed)
            ? `配列 (${parsed.length}件)`
            : parsed && typeof parsed === 'object'
              ? `オブジェクト (${Object.keys(parsed).length}キー)`
              : parsed === null
                ? 'null'
                : typeof parsed;
          jStat.className = 'ydt-status is-ok';
          jStat.textContent = `✓ 有効なJSON — ${kind} / 総ノード数 ${countJsonNodes(parsed)}`;
        } catch (err) {
          jOut.value = '';
          jOutMeta.textContent = '0 B';
          jCopyBtn.disabled = true;
          jStat.className = 'ydt-status is-err';
          jStat.textContent = `✕ 構文エラー: ${err.message}`;
        }
      }

      jModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => runJson(btn.dataset.jmode));
      });
      body.querySelector('#ydt-j-sample').addEventListener('click', () => {
        jIn.value = SAMPLE_JSON;
        runJson(jsonMode);
      });
      jCopyBtn.addEventListener('click', () => copyText(jOut.value, 'JSONをコピーしました'));
      jIn.addEventListener('input', () => runJson(jsonMode));

      // ================================================================
      // 2. 正規表現テスター
      // ================================================================
      const rPat = body.querySelector('#ydt-r-pat');
      const rFlags = body.querySelector('#ydt-r-flags');
      const rText = body.querySelector('#ydt-r-text');
      const rRep = body.querySelector('#ydt-r-rep');
      const rRepOut = body.querySelector('#ydt-r-rep-out');
      const rHl = body.querySelector('#ydt-r-hl');
      const rCnt = body.querySelector('#ydt-r-cnt');
      const rList = body.querySelector('#ydt-r-list');
      const rStat = body.querySelector('#ydt-r-stat');
      const rPreset = body.querySelector('#ydt-r-preset');

      function runRegex() {
        const pat = rPat.value;
        const flags = rFlags.value.trim();
        const text = rText.value;

        if (!pat) {
          rStat.className = 'ydt-status';
          rStat.textContent = 'パターンを入力してください';
          rHl.textContent = text;
          rCnt.textContent = '0 件';
          rList.innerHTML = '';
          rRepOut.textContent = '';
          return;
        }

        let re;
        try {
          re = new RegExp(pat, flags);
        } catch (err) {
          rStat.className = 'ydt-status is-err';
          rStat.textContent = `✕ パターンエラー: ${err.message}`;
          rHl.textContent = text;
          rCnt.textContent = '0 件';
          rList.innerHTML = '';
          rRepOut.textContent = '';
          return;
        }

        const matches = [];
        let truncated = false;
        if (re.global) {
          let m;
          while ((m = re.exec(text)) !== null) {
            if (matches.length >= MAX_REGEX_MATCHES) {
              truncated = true;
              break;
            }
            matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
            if (m[0].length === 0) {
              if (re.lastIndex >= text.length) break;
              re.lastIndex++;
            }
          }
        } else {
          const m = re.exec(text);
          if (m) matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
        }

        // ハイライト構築
        let html = '';
        let pos = 0;
        matches.forEach((m) => {
          if (m.index < pos) return;
          html += esc(text.slice(pos, m.index));
          html += `<span class="ydt-mark">${esc(m.text || '∅')}</span>`;
          pos = m.index + m.text.length;
        });
        html += esc(text.slice(pos));
        rHl.innerHTML = html || '<span style="opacity:0.5">(空)</span>';

        rCnt.textContent = truncated ? `${MAX_REGEX_MATCHES}+ 件` : `${matches.length} 件`;
        rStat.className = matches.length > 0 ? 'ydt-status is-ok' : 'ydt-status';
        rStat.textContent =
          matches.length > 0
            ? truncated
              ? `✓ ${MAX_REGEX_MATCHES} 件以上ヒット（先頭 ${MAX_REGEX_MATCHES} 件を表示）`
              : `✓ ${matches.length} 件ヒットしました`
            : 'マッチする箇所はありません';

        rList.innerHTML =
          matches.length === 0
            ? '<div style="font-size:11px;color:var(--text-muted);padding:4px">マッチなし</div>'
            : matches
                .slice(0, 60)
                .map(
                  (m, idx) => `
                  <div class="ydt-match-item ydt-mono">
                    <span>#${idx + 1} <strong>${esc(m.text || '∅')}</strong>${
                    m.groups.length
                      ? ` <span style="color:var(--text-muted)">[${m.groups.map((g, i) => `$${i + 1}=${esc(g ?? '')}`).join(', ')}]</span>`
                      : ''
                  }</span>
                    <span style="color:var(--text-muted);font-size:10px;flex-shrink:0">idx:${m.index}</span>
                  </div>
                `
                )
                .join('');

        // 置換プレビュー
        if (rRep.value !== '') {
          try {
            rRepOut.textContent = text.replace(new RegExp(pat, flags), rRep.value);
          } catch {
            rRepOut.textContent = '';
          }
        } else {
          rRepOut.textContent = '(置換後文字列を入力すると結果が表示されます)';
        }
      }

      [rPat, rFlags, rText, rRep].forEach((el) => el.addEventListener('input', runRegex));
      rPreset.addEventListener('change', () => {
        const p = REGEX_PRESETS[rPreset.value];
        rPreset.value = '';
        if (!p) return;
        rPat.value = p.pat;
        rFlags.value = p.flags;
        rText.value = p.text;
        runRegex();
      });

      // ================================================================
      // 3. エンコード / JWT / ハッシュ
      // ================================================================
      const cIn = body.querySelector('#ydt-c-in');
      const cOut = body.querySelector('#ydt-c-out');
      const h256 = body.querySelector('#ydt-h-256');
      const h512 = body.querySelector('#ydt-h-512');
      const h256Copy = body.querySelector('#ydt-h-256-copy');
      const h512Copy = body.querySelector('#ydt-h-512-copy');

      async function updateHashes() {
        const seq = ++hashSeq;
        const text = cIn.value;
        const [d256, d512] = await Promise.all([
          digestHex('SHA-256', text),
          digestHex('SHA-512', text),
        ]);
        if (isClosed || seq !== hashSeq) return;

        if (d256 === null || d512 === null) {
          const msg = '(HTTPS または localhost 環境でのみ利用可能)';
          h256.textContent = msg;
          h512.textContent = msg;
          h256Copy.disabled = true;
          h512Copy.disabled = true;
          return;
        }
        h256.textContent = d256;
        h512.textContent = d512;
        h256Copy.disabled = false;
        h512Copy.disabled = false;
      }

      body.querySelectorAll('[data-codec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.codec;
          const src = cIn.value;
          try {
            if (mode === 'b64e') cOut.value = utf8ToBase64(src);
            else if (mode === 'b64d') cOut.value = base64ToUtf8(src);
            else if (mode === 'urle') cOut.value = encodeURIComponent(src);
            else if (mode === 'urld') cOut.value = decodeURIComponent(src);
            else if (mode === 'htmle') cOut.value = esc(src);
            else if (mode === 'htmlu') cOut.value = unescapeHtmlSafe(src);
            else if (mode === 'jwt') {
              const parts = src.trim().split('.');
              if (parts.length < 2 || !parts[0] || !parts[1]) {
                throw new Error('JWTはドット区切り(header.payload.signature)で入力してください');
              }
              const header = JSON.parse(base64ToUtf8(parts[0]));
              const payload = JSON.parse(base64ToUtf8(parts[1]));
              const meta = {};
              if (typeof payload.iat === 'number') meta.issuedAt = new Date(payload.iat * 1000).toLocaleString('ja-JP');
              if (typeof payload.nbf === 'number') meta.notBefore = new Date(payload.nbf * 1000).toLocaleString('ja-JP');
              if (typeof payload.exp === 'number') {
                const expDate = new Date(payload.exp * 1000);
                meta.expiresAt = expDate.toLocaleString('ja-JP');
                meta.expired = Date.now() > expDate.getTime();
              }
              cOut.value = JSON.stringify(
                {
                  header,
                  payload,
                  ...(Object.keys(meta).length ? { _timeInfo: meta } : {}),
                  _signaturePresent: Boolean(parts[2]),
                },
                null,
                2
              );
            }
          } catch (err) {
            cOut.value = `エラー: ${err.message}`;
          }
        });
      });

      body.querySelector('#ydt-c-swap').addEventListener('click', () => {
        const tmp = cIn.value;
        cIn.value = cOut.value;
        cOut.value = tmp;
        updateHashes();
      });
      body.querySelector('#ydt-c-copy').addEventListener('click', () => copyText(cOut.value));
      cIn.addEventListener('input', updateHashes);

      // ================================================================
      // 4. UUID & パスワード生成
      // ================================================================
      const pwOut = body.querySelector('#ydt-pw-out');
      const pwLen = body.querySelector('#ydt-pw-len');
      const pwLenV = body.querySelector('#ydt-pw-len-v');
      const pwBits = body.querySelector('#ydt-pw-bits');
      const pwBar = body.querySelector('#ydt-pw-bar');
      const pwSetChecks = Array.from(body.querySelectorAll('[data-pw-set]'));
      const pwNoAmb = body.querySelector('#ydt-pw-noamb');
      const tokOut = body.querySelector('#ydt-tok-out');
      const uOut = body.querySelector('#ydt-u-out');
      const uCnt = body.querySelector('#ydt-u-cnt');
      const uUpper = body.querySelector('#ydt-u-upper');

      function generatePassword() {
        const len = Number(pwLen.value);
        pwLenV.textContent = String(len);
        const noAmb = pwNoAmb.checked;
        let pools = [];
        if (body.querySelector('#ydt-pw-up').checked) pools.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
        if (body.querySelector('#ydt-pw-lo').checked) pools.push('abcdefghijklmnopqrstuvwxyz');
        if (body.querySelector('#ydt-pw-nu').checked) pools.push('0123456789');
        if (body.querySelector('#ydt-pw-sy').checked) pools.push('!@#$%^&*()-_=+[]{}:;,.?');

        if (pools.length === 0) {
          body.querySelector('#ydt-pw-lo').checked = true;
          pools = ['abcdefghijklmnopqrstuvwxyz'];
        }

        if (noAmb) {
          pools = pools.map((p) => p.replace(/[0O1lI]/g, '')).filter(Boolean);
        }
        const all = pools.join('');
        if (!all) return;

        const chars = [];
        // 各文字種から最低1文字保証
        pools.forEach((p) => {
          if (chars.length < len) chars.push(p[randInt(p.length)]);
        });
        while (chars.length < len) chars.push(all[randInt(all.length)]);
        // Fisher-Yates シャッフル
        for (let i = chars.length - 1; i > 0; i--) {
          const j = randInt(i + 1);
          [chars[i], chars[j]] = [chars[j], chars[i]];
        }
        pwOut.textContent = chars.join('');

        const entropy = Math.round(len * Math.log2(Math.max(2, all.length)));
        const pct = Math.min(100, Math.round((entropy / 128) * 100));
        const col = entropy < 50 ? '#ef4444' : entropy < 80 ? '#f59e0b' : '#10b981';
        const lbl = entropy < 50 ? '弱' : entropy < 80 ? '中' : entropy < 110 ? '強' : '最強';
        pwBits.textContent = `${entropy} bits (${lbl})`;
        pwBar.style.width = `${pct}%`;
        pwBar.style.background = col;
      }

      function generateToken() {
        const b = fillRandomBytes(new Uint8Array(32));
        tokOut.textContent = Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
      }

      function generateUuids() {
        const n = Number(uCnt.value) || 5;
        const up = uUpper.checked;
        const list = Array.from({ length: n }, () => {
          const id = genUuidV4();
          return up ? id.toUpperCase() : id;
        });
        uOut.value = list.join('\n');
      }

      body.querySelector('#ydt-pw-gen').addEventListener('click', generatePassword);
      body.querySelector('#ydt-pw-copy').addEventListener('click', () => copyText(pwOut.textContent, 'パスワードをコピーしました'));
      pwLen.addEventListener('input', generatePassword);
      pwSetChecks.forEach((chk) => {
        chk.addEventListener('change', () => {
          if (!pwSetChecks.some((c) => c.checked)) {
            chk.checked = true;
            return;
          }
          generatePassword();
        });
      });
      pwNoAmb.addEventListener('change', generatePassword);
      uUpper.addEventListener('change', generateUuids);
      body.querySelector('#ydt-tok-gen').addEventListener('click', generateToken);
      body.querySelector('#ydt-u-gen').addEventListener('click', generateUuids);
      uCnt.addEventListener('change', generateUuids);
      body.querySelector('#ydt-u-copy').addEventListener('click', () => copyText(uOut.value, 'UUIDをコピーしました'));

      // ================================================================
      // 5. カラー変換 & WCAG 判定
      // ================================================================
      const colPick = body.querySelector('#ydt-col-pick');
      const colHex = body.querySelector('#ydt-col-hex');
      const colRgb = body.querySelector('#ydt-col-rgb');
      const colHsl = body.querySelector('#ydt-col-hsl');
      const bgPick = body.querySelector('#ydt-bg-pick');
      const bgHex = body.querySelector('#ydt-bg-hex');
      const colPrev = body.querySelector('#ydt-col-prev');
      const wcagRatio = body.querySelector('#ydt-wcag-ratio');
      const wcagBadges = body.querySelector('#ydt-wcag-badges');
      const swatchesEl = body.querySelector('#ydt-swatches');

      let curFg = { r: 14, g: 165, b: 233 };
      let curBg = { r: 15, g: 23, b: 42 };

      function syncColorUi(skipField = '') {
        const hex = rgbToHex(curFg.r, curFg.g, curFg.b);
        const hsl = rgbToHsl(curFg.r, curFg.g, curFg.b);
        const bHex = rgbToHex(curBg.r, curBg.g, curBg.b);

        colPick.value = hex;
        if (skipField !== 'hex') colHex.value = hex;
        if (skipField !== 'rgb') colRgb.value = `rgb(${curFg.r}, ${curFg.g}, ${curFg.b})`;
        if (skipField !== 'hsl') colHsl.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        bgPick.value = bHex;
        if (skipField !== 'bg') bgHex.value = bHex;

        colPrev.style.color = hex;
        colPrev.style.background = bHex;

        const ratio = contrastRatio(curFg, curBg);
        wcagRatio.textContent = `${ratio.toFixed(2)} : 1`;
        const b = (label, ok) => `<span class="ydt-badge ${ok ? 'pass' : 'fail'}">${label} ${ok ? 'PASS' : 'FAIL'}</span>`;
        wcagBadges.innerHTML = [
          b('AA 大文字', ratio >= 3),
          b('AA 通常', ratio >= 4.5),
          b('AAA 通常', ratio >= 7),
        ].join('');

        // 9段階の明度パレット生成（コントラスト比で文字色を自動判定）
        const lights = [92, 82, 72, 62, 52, 42, 32, 22, 14];
        swatchesEl.innerHTML = lights
          .map((lv) => {
            const c = hslToRgb(hsl.h, hsl.s, lv);
            const hx = rgbToHex(c.r, c.g, c.b);
            const whiteCr = contrastRatio(c, { r: 255, g: 255, b: 255 });
            const darkCr = contrastRatio(c, { r: 15, g: 23, b: 42 });
            const txtCol = whiteCr >= darkCr ? '#f8fafc' : '#0f172a';
            return `<button type="button" class="ydt-swatch" data-swatch="${hx}" style="background:${hx};color:${txtCol}" title="${hx} をコピー">${hx}</button>`;
          })
          .join('');
      }

      colPick.addEventListener('input', () => {
        const c = parseHex(colPick.value);
        if (c) {
          curFg = c;
          syncColorUi();
        }
      });
      colHex.addEventListener('input', () => {
        const c = parseHex(colHex.value);
        if (c) {
          curFg = c;
          syncColorUi('hex');
        }
      });
      colRgb.addEventListener('input', () => {
        const m = colRgb.value.match(/^\s*(?:rgb\s*\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?\s*$/i);
        if (m) {
          curFg = { r: Math.min(255, +m[1]), g: Math.min(255, +m[2]), b: Math.min(255, +m[3]) };
          syncColorUi('rgb');
        }
      });
      colHsl.addEventListener('input', () => {
        const m = colHsl.value.match(/^\s*(?:hsl\s*\(\s*)?(-?\d+(?:\.\d+)?)\s*(?:deg)?\s*,\s*(\d+(?:\.\d+)?)%?\s*,\s*(\d+(?:\.\d+)?)%?\s*\)?\s*$/i);
        if (m) {
          curFg = hslToRgb(Number(m[1]), Number(m[2]), Number(m[3]));
          syncColorUi('hsl');
        }
      });
      bgPick.addEventListener('input', () => {
        const c = parseHex(bgPick.value);
        if (c) {
          curBg = c;
          syncColorUi();
        }
      });
      bgHex.addEventListener('input', () => {
        const c = parseHex(bgHex.value);
        if (c) {
          curBg = c;
          syncColorUi('bg');
        }
      });
      [colHex, colRgb, colHsl, bgHex].forEach((el) => {
        el.addEventListener('blur', () => syncColorUi());
      });
      body.querySelector('#ydt-col-swap').addEventListener('click', () => {
        [curFg, curBg] = [curBg, curFg];
        syncColorUi();
      });
      swatchesEl.addEventListener('click', (e) => {
        const sw = e.target.closest('[data-swatch]');
        if (!sw) return;
        const hx = sw.dataset.swatch;
        copyText(hx, `カラー ${hx} をコピーしました`);
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          hashSeq++;
        });
      }

      // 初期値セットアップ
      jIn.value = SAMPLE_JSON;
      runJson('fmt2');
      rPat.value = REGEX_PRESETS.email.pat;
      rFlags.value = REGEX_PRESETS.email.flags;
      rText.value = REGEX_PRESETS.email.text;
      runRegex();
      updateHashes();
      generatePassword();
      generateToken();
      generateUuids();
      syncColorUi();
    },
  });
})();