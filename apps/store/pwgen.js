/* ===== YuitoOS Store App: Password Generator ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'pwgen';
  const STYLE_ID = 'yuito-pwgen-style';
  const UINT32_RANGE = 0x100000000;

  const SETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    num: '0123456789',
    sym: '!@#$%^&*()-_=+[]{}',
  };
  const AMBIGUOUS_RE = /[0Oo1lI]/g;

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

  function createRng() {
    const cryptoObj =
      typeof globalThis !== 'undefined' &&
      globalThis.crypto &&
      typeof globalThis.crypto.getRandomValues === 'function'
        ? globalThis.crypto
        : null;
    const buf = cryptoObj ? new Uint32Array(1) : null;

    return {
      isSecure: Boolean(cryptoObj),
      nextInt(max) {
        const m = Math.floor(max);
        if (!Number.isFinite(m) || m <= 1) return 0;
        if (cryptoObj && buf) {
          const limit = UINT32_RANGE - (UINT32_RANGE % m);
          let val;
          do {
            cryptoObj.getRandomValues(buf);
            val = buf[0];
          } while (val >= limit);
          return val % m;
        }
        return Math.floor(Math.random() * m);
      },
    };
  }

  async function writeClipboard(text) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
    const prevFocus = document.activeElement;
    document.body.appendChild(ta);
    try {
      ta.select();
      ta.setSelectionRange(0, text.length);
      return document.execCommand('copy') === true;
    } catch {
      return false;
    } finally {
      ta.remove();
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try {
          prevFocus.focus({ preventScroll: true });
        } catch {
          // ignore
        }
      }
    }
  }

  function selectElementText(el) {
    try {
      const sel = window.getSelection();
      if (!sel) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
    } catch {
      // ignore
    }
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ypwg-app, .ypwg-app * {
        box-sizing: border-box;
      }
      .ypwg-app {
        container-type: size;
        width: 100%;
        height: 100%;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        font-size: 13px;
        overflow-y: auto;
        outline: none;
        user-select: none;
      }
      .ypwg-btn,
      .ypwg-range {
        font-family: inherit;
      }
      .ypwg-btn:focus-visible,
      .ypwg-range:focus-visible,
      .ypwg-check input:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ypwg-out {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ypwg-value {
        flex: 1;
        min-width: 0;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 14.5px;
        font-weight: 700;
        line-height: 1.35;
        letter-spacing: 0.02em;
        word-break: break-all;
        user-select: text;
        cursor: text;
      }
      .ypwg-warn {
        padding: 6px 10px;
        border-radius: 9px;
        border: 1px solid rgba(245, 158, 11, 0.45);
        background: rgba(245, 158, 11, 0.14);
        color: #b45309;
        font-size: 11px;
        font-weight: 600;
        flex-shrink: 0;
      }
      [data-theme="dark"] .ypwg-warn {
        color: #fcd34d;
      }
      .ypwg-block {
        display: flex;
        flex-direction: column;
        gap: 4px;
        flex-shrink: 0;
      }
      .ypwg-row-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
      }
      .ypwg-row-len {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
      }
      .ypwg-meter {
        height: 6px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .ypwg-meter-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.2s ease, background 0.2s ease;
      }
      .ypwg-range {
        width: 100%;
        accent-color: var(--accent-cyan, #06b6d4);
        cursor: pointer;
      }
      .ypwg-opts {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
        flex-shrink: 0;
      }
      .ypwg-check {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        font-size: 11.5px;
        min-width: 0;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ypwg-check:hover:not(.is-locked) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ypwg-check.is-full {
        grid-column: 1 / -1;
      }
      .ypwg-check.is-locked {
        cursor: not-allowed;
        opacity: 0.72;
      }
      .ypwg-check input {
        margin: 0;
        accent-color: var(--accent-cyan, #06b6d4);
        cursor: inherit;
        flex-shrink: 0;
      }
      .ypwg-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 14px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ypwg-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ypwg-btn.is-primary {
        background: var(--accent-gradient, linear-gradient(135deg, #4f46e5, #06b6d4));
        border-color: transparent;
        color: #fff;
      }
      .ypwg-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ypwg-btn.is-copied {
        background: #10b981;
        border-color: transparent;
        color: #fff;
      }
      .ypwg-gen-btn {
        padding: 9px 14px;
        margin-top: auto;
      }
      /* 最小ウィンドウサイズ時のコンパクト調整 */
      @container (max-height: 330px) {
        .ypwg-app {
          padding: 10px 12px;
          gap: 7px;
        }
        .ypwg-out {
          padding: 8px 10px;
        }
        .ypwg-value {
          font-size: 13px;
        }
        .ypwg-opts {
          gap: 5px;
        }
        .ypwg-check {
          padding: 5px 8px;
          font-size: 11px;
        }
        .ypwg-gen-btn {
          padding: 7px 12px;
        }
      }
      @container (max-width: 310px) {
        .ypwg-opts {
          grid-template-columns: 1fr;
        }
      }
    `;
    document.head.appendChild(style);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'パスワード生成',
    description: '暗号論的乱数（crypto API）で安全なパスワードを即生成・コピー',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    accent: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
    width: 390,
    height: 400,
    minWidth: 320,
    minHeight: 300,
    order: 150,
    onOpen(body, ctx) {
      injectStyle();

      const rng = createRng();
      let closed = false;
      let copyResetTimer = null;

      body.innerHTML = `
        <div class="ypwg-app" tabindex="0">
          ${rng.isSecure ? '' : '<div class="ypwg-warn" role="alert">この環境では暗号論的乱数が使えないため、通常乱数で生成しています。</div>'}
          <div class="ypwg-out">
            <div class="ypwg-value" id="ypwg-val" aria-label="生成されたパスワード"></div>
            <button type="button" class="ypwg-btn is-primary" id="ypwg-copy" aria-label="パスワードをコピー">コピー</button>
          </div>
          <div class="ypwg-block">
            <div class="ypwg-row-meta">
              <span>強度</span><strong id="ypwg-str" style="font-variant-numeric:tabular-nums"></strong>
            </div>
            <div class="ypwg-meter" aria-hidden="true"><div class="ypwg-meter-fill" id="ypwg-fill"></div></div>
          </div>
          <div class="ypwg-block">
            <div class="ypwg-row-len">
              <label for="ypwg-len">文字数</label><strong id="ypwg-len-val" style="font-variant-numeric:tabular-nums">16 文字</strong>
            </div>
            <input class="ypwg-range" id="ypwg-len" type="range" min="6" max="40" value="16" />
          </div>
          <div class="ypwg-opts" role="group" aria-label="使用する文字種">
            <label class="ypwg-check"><input type="checkbox" data-set="upper" checked />大文字 (A-Z)</label>
            <label class="ypwg-check"><input type="checkbox" data-set="lower" checked />小文字 (a-z)</label>
            <label class="ypwg-check"><input type="checkbox" data-set="num" checked />数字 (0-9)</label>
            <label class="ypwg-check"><input type="checkbox" data-set="sym" checked />記号 (!@#...)</label>
            <label class="ypwg-check is-full"><input type="checkbox" id="ypwg-no-ambig" />紛らわしい文字を除外 (0/O/1/l/I)</label>
          </div>
          <button type="button" class="ypwg-btn is-primary ypwg-gen-btn" id="ypwg-gen">新しく生成する</button>
        </div>
      `;

      const appRoot = body.querySelector('.ypwg-app');
      const valEl = body.querySelector('#ypwg-val');
      const copyBtn = body.querySelector('#ypwg-copy');
      const strEl = body.querySelector('#ypwg-str');
      const fillEl = body.querySelector('#ypwg-fill');
      const lenIn = body.querySelector('#ypwg-len');
      const lenVal = body.querySelector('#ypwg-len-val');
      const noAmbigEl = body.querySelector('#ypwg-no-ambig');
      const setCheckboxes = Array.from(body.querySelectorAll('[data-set]'));

      function resetCopyButton() {
        if (copyResetTimer !== null) {
          clearTimeout(copyResetTimer);
          copyResetTimer = null;
        }
        copyBtn.textContent = 'コピー';
        copyBtn.classList.remove('is-copied');
      }

      function syncSetLocks() {
        const checked = setCheckboxes.filter((cb) => cb.checked);
        const lockOnlyOne = checked.length <= 1;
        setCheckboxes.forEach((cb) => {
          const locked = lockOnlyOne && cb.checked;
          cb.disabled = locked;
          const lbl = cb.closest('.ypwg-check');
          if (lbl) {
            lbl.classList.toggle('is-locked', locked);
            if (locked) lbl.title = '最低1種類の文字種が必要です';
            else lbl.removeAttribute('title');
          }
        });
      }

      function getFilteredSet(key) {
        const raw = SETS[key] || '';
        return noAmbigEl.checked ? raw.replace(AMBIGUOUS_RE, '') : raw;
      }

      function generate() {
        const len = clamp(Math.round(Number(lenIn.value) || 16), 6, 40);
        lenIn.value = String(len);
        lenVal.textContent = `${len} 文字`;

        const activeSets = setCheckboxes
          .filter((cb) => cb.checked)
          .map((cb) => getFilteredSet(cb.dataset.set))
          .filter(Boolean);
        const pool = activeSets.join('');
        if (!pool) return;

        const chars = [];
        if (len >= activeSets.length) {
          activeSets.forEach((s) => chars.push(s[rng.nextInt(s.length)]));
        }
        while (chars.length < len) {
          chars.push(pool[rng.nextInt(pool.length)]);
        }
        for (let i = chars.length - 1; i > 0; i -= 1) {
          const j = rng.nextInt(i + 1);
          [chars[i], chars[j]] = [chars[j], chars[i]];
        }

        resetCopyButton();
        valEl.textContent = chars.join('');

        const bits = Math.round(len * Math.log2(pool.length));
        let label = `弱 (${bits} bit)`;
        let color = '#ef4444';
        if (bits >= 85) {
          label = `非常に強力 (${bits} bit)`;
          color = '#10b981';
        } else if (bits >= 60) {
          label = `強力 (${bits} bit)`;
          color = '#06b6d4';
        } else if (bits >= 40) {
          label = `普通 (${bits} bit)`;
          color = '#f59e0b';
        }
        strEl.textContent = label;
        fillEl.style.width = `${clamp((bits / 110) * 100, 12, 100)}%`;
        fillEl.style.background = color;
      }

      async function handleCopy() {
        const text = valEl.textContent;
        if (!text) return;
        const ok = await writeClipboard(text);
        if (closed) return;
        if (ok) {
          if (copyResetTimer !== null) clearTimeout(copyResetTimer);
          copyBtn.textContent = '✓ コピー済';
          copyBtn.classList.add('is-copied');
          copyResetTimer = setTimeout(() => {
            if (!closed) resetCopyButton();
          }, 1500);
          notifySafe('パスワードをコピーしました', `${text.length} 文字をクリップボードにコピー`);
        } else {
          selectElementText(valEl);
          notifySafe('自動コピーに失敗しました', '選択状態にしたので Ctrl+C でコピーしてください');
        }
      }

      setCheckboxes.forEach((cb) => {
        cb.addEventListener('change', () => {
          if (setCheckboxes.every((el) => !el.checked)) {
            cb.checked = true;
          }
          syncSetLocks();
          generate();
        });
      });

      noAmbigEl.addEventListener('change', generate);
      lenIn.addEventListener('input', generate);
      body.querySelector('#ypwg-gen').addEventListener('click', generate);
      copyBtn.addEventListener('click', handleCopy);

      appRoot.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest('button, input, select, textarea, a')) return;
        if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          generate();
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          if (copyResetTimer !== null) {
            clearTimeout(copyResetTimer);
            copyResetTimer = null;
          }
        });
      }

      syncSetLocks();
      generate();
    },
  });
})();