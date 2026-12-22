/* ===== YuitoOS Store App: Unit Converter ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-converter-style';

  const CATS = {
    length: {
      label: '長さ',
      units: {
        mm: ['mm', 0.001],
        cm: ['cm', 0.01],
        m: ['m', 1],
        km: ['km', 1000],
        in: ['inch', 0.0254],
        ft: ['feet', 0.3048],
        mi: ['mile', 1609.344],
      },
      defFrom: 'km',
      defTo: 'mi',
    },
    weight: {
      label: '重さ',
      units: {
        mg: ['mg', 0.000001],
        g: ['g', 0.001],
        kg: ['kg', 1],
        t: ['トン (t)', 1000],
        oz: ['oz', 0.028349523125],
        lb: ['lb', 0.45359237],
      },
      defFrom: 'kg',
      defTo: 'lb',
    },
    temp: {
      label: '温度',
      units: {
        C: ['℃ (摂氏)', 1],
        F: ['℉ (華氏)', 1],
        K: ['K (ケルビン)', 1],
      },
      defFrom: 'C',
      defTo: 'F',
    },
    data: {
      label: '容量',
      units: {
        B: ['B', 1],
        KB: ['KB', 1024],
        MB: ['MB', 1024 ** 2],
        GB: ['GB', 1024 ** 3],
        TB: ['TB', 1024 ** 4],
      },
      defFrom: 'GB',
      defTo: 'MB',
    },
  };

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
      .ycnv-app, .ycnv-app * {
        box-sizing: border-box;
      }
      .ycnv-app {
        height: 100%;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 11px;
        color: var(--text);
        font-size: 13px;
        overflow-y: auto;
      }
      .ycnv-cats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
        flex-shrink: 0;
      }
      .ycnv-cat-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        font-family: inherit;
        padding: 6px 6px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ycnv-cat-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ycnv-cat-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ycnv-cat-btn:focus-visible,
      .ycnv-btn:focus-visible,
      .ycnv-select:focus-visible,
      .ycnv-field:focus-visible {
        outline: 2px solid var(--accent-cyan, #06b6d4);
        outline-offset: 2px;
      }
      .ycnv-card {
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ycnv-lbl {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ycnv-input-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 118px;
        gap: 8px;
      }
      .ycnv-field {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        font-family: "JetBrains Mono", Consolas, monospace;
        padding: 8px 11px;
        font-size: 15px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        outline: none;
        min-width: 0;
      }
      .ycnv-field:focus {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .ycnv-select {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 8px;
        font-size: 12px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
        min-width: 0;
      }
      .ycnv-select:focus {
        border-color: var(--accent-cyan, #06b6d4);
      }
      .ycnv-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ycnv-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ycnv-actions {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ycnv-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 6px 13px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ycnv-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ycnv-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ycnv-foot {
        margin-top: auto;
        padding: 7px 10px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        color: var(--text-muted);
        text-align: center;
        font-variant-numeric: tabular-nums;
        word-break: break-word;
      }
      .ycnv-foot.is-warn {
        color: #f59e0b;
        border-color: rgba(245, 158, 11, 0.35);
      }
      [data-theme="light"] .ycnv-foot.is-warn {
        color: #b45309;
      }
    `;
    document.head.appendChild(style);
  }

  function convertVal(val, f, t, c) {
    if (!Number.isFinite(val)) return NaN;
    if (f === t) return val;
    if (c === 'temp') {
      let celsius = val;
      if (f === 'F') celsius = ((val - 32) * 5) / 9;
      else if (f === 'K') celsius = val - 273.15;
      if (t === 'F') return (celsius * 9) / 5 + 32;
      if (t === 'K') return celsius + 273.15;
      return celsius;
    }
    const units = CATS[c].units;
    return (val * units[f][1]) / units[t][1];
  }

  function isBelowAbsoluteZero(val, unit) {
    if (!Number.isFinite(val)) return false;
    const k = convertVal(val, unit, 'K', 'temp');
    return Number.isFinite(k) && k < -1e-9;
  }

  function fmt(n, isTemp = false) {
    if (!Number.isFinite(n)) return '';
    if (n === 0 || (isTemp && Math.abs(n) < 1e-12)) return '0';
    const abs = Math.abs(n);
    if (Number.isInteger(n) && abs < 1e15) {
      return String(n);
    }
    if (abs >= 1e13 || abs < 1e-6) {
      return n.toExponential(6).replace(/\.?0+e/, 'e');
    }
    return String(Number(n.toPrecision(9)));
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      notifySafe('コピーしました', label || text);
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
          notifySafe('コピーしました', label || text);
          return true;
        }
      } catch {
        // ignore fallback copy errors
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      }
      notifySafe('コピーに失敗しました', '数値を手動で選択してコピーしてください');
      return false;
    }
  }

  OS.registerApp({
    id: 'converter',
    title: '単位変換',
    description: '長さ・重さ・温度・データ容量（B〜TB）をリアルタイムで双方向変換',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    accent: 'linear-gradient(135deg, #10b981, #06b6d4)',
    width: 390,
    height: 395,
    minWidth: 320,
    minHeight: 330,
    order: 130,
    onOpen(body, ctx) {
      injectStyle();

      const unitMemory = {};
      Object.entries(CATS).forEach(([id, info]) => {
        unitMemory[id] = { from: info.defFrom, to: info.defTo };
      });

      let cat = 'length';
      let fromUnit = unitMemory[cat].from;
      let toUnit = unitMemory[cat].to;
      let isClosed = false;
      let copyTimer = null;

      body.innerHTML = `
        <div class="ycnv-app">
          <div class="ycnv-cats" role="tablist" aria-label="変換カテゴリ">
            ${Object.entries(CATS)
              .map(
                ([id, c]) =>
                  `<button type="button" class="ycnv-cat-btn ${id === cat ? 'is-active' : ''}" data-ccat="${id}" role="tab" aria-selected="${id === cat ? 'true' : 'false'}">${c.label}</button>`
              )
              .join('')}
          </div>

          <div class="ycnv-card">
            <label class="ycnv-lbl" for="ycnv-from">変換元</label>
            <div class="ycnv-input-row">
              <input id="ycnv-from" type="number" step="any" class="ycnv-field" value="1" aria-label="変換元の数値" />
              <select id="ycnv-ufrom" class="ycnv-select" aria-label="変換元の単位"></select>
            </div>
          </div>

          <div class="ycnv-actions">
            <button type="button" class="ycnv-btn" id="ycnv-swap">⇅ 単位を入れ替え</button>
            <button type="button" class="ycnv-btn" id="ycnv-copy">結果をコピー</button>
          </div>

          <div class="ycnv-card">
            <label class="ycnv-lbl" for="ycnv-to">変換後</label>
            <div class="ycnv-input-row">
              <input id="ycnv-to" type="number" step="any" class="ycnv-field" aria-label="変換後の数値" />
              <select id="ycnv-uto" class="ycnv-select" aria-label="変換後の単位"></select>
            </div>
          </div>

          <div class="ycnv-foot" id="ycnv-rate"></div>
        </div>
      `;

      const fromIn = body.querySelector('#ycnv-from');
      const toIn = body.querySelector('#ycnv-to');
      const uFrom = body.querySelector('#ycnv-ufrom');
      const uTo = body.querySelector('#ycnv-uto');
      const swapBtn = body.querySelector('#ycnv-swap');
      const copyBtn = body.querySelector('#ycnv-copy');
      const rateEl = body.querySelector('#ycnv-rate');

      const updateFooter = () => {
        const isTemp = cat === 'temp';
        const fLabel = CATS[cat].units[uFrom.value]?.[0] || uFrom.value;
        const tLabel = CATS[cat].units[uTo.value]?.[0] || uTo.value;

        copyBtn.disabled = toIn.value === '';

        if (isTemp && fromIn.value !== '' && isBelowAbsoluteZero(Number(fromIn.value), uFrom.value)) {
          rateEl.textContent = '⚠ 絶対零度 (-273.15 ℃ / 0 K) 未満の値です';
          rateEl.classList.add('is-warn');
          return;
        }

        rateEl.classList.remove('is-warn');
        if (isTemp) {
          const sample = fmt(convertVal(0, uFrom.value, uTo.value, cat), true);
          rateEl.textContent = `基準: 0 ${fLabel} = ${sample} ${tLabel}`;
        } else {
          const unitRate = fmt(convertVal(1, uFrom.value, uTo.value, cat), false);
          rateEl.textContent = `1 ${fLabel} = ${unitRate} ${tLabel}`;
        }
      };

      const populateUnits = () => {
        const opts = Object.entries(CATS[cat].units)
          .map(([id, info]) => `<option value="${id}">${info[0]}</option>`)
          .join('');
        uFrom.innerHTML = opts;
        uTo.innerHTML = opts;
        uFrom.value = fromUnit;
        uTo.value = toUnit;
      };

      const calcForward = () => {
        if (fromIn.value === '' || fromIn.validity?.badInput) {
          toIn.value = '';
          updateFooter();
          return;
        }
        toIn.value = fmt(convertVal(Number(fromIn.value), uFrom.value, uTo.value, cat), cat === 'temp');
        updateFooter();
      };

      const calcBackward = () => {
        if (toIn.value === '' || toIn.validity?.badInput) {
          fromIn.value = '';
          updateFooter();
          return;
        }
        fromIn.value = fmt(convertVal(Number(toIn.value), uTo.value, uFrom.value, cat), cat === 'temp');
        updateFooter();
      };

      body.querySelectorAll('[data-ccat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextCat = btn.dataset.ccat;
          if (!CATS[nextCat] || nextCat === cat) return;
          cat = nextCat;
          fromUnit = unitMemory[cat].from;
          toUnit = unitMemory[cat].to;
          body.querySelectorAll('[data-ccat]').forEach((b) => {
            const active = b.dataset.ccat === cat;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          populateUnits();
          calcForward();
        });
      });

      fromIn.addEventListener('input', calcForward);
      toIn.addEventListener('input', calcBackward);

      uFrom.addEventListener('change', () => {
        fromUnit = uFrom.value;
        unitMemory[cat].from = fromUnit;
        calcForward();
      });

      uTo.addEventListener('change', () => {
        toUnit = uTo.value;
        unitMemory[cat].to = toUnit;
        calcForward();
      });

      swapBtn.addEventListener('click', () => {
        [fromUnit, toUnit] = [uTo.value, uFrom.value];
        unitMemory[cat] = { from: fromUnit, to: toUnit };
        uFrom.value = fromUnit;
        uTo.value = toUnit;
        calcForward();
      });

      copyBtn.addEventListener('click', async () => {
        if (!toIn.value) return;
        const tLabel = CATS[cat].units[uTo.value]?.[0] || uTo.value;
        const ok = await copyText(toIn.value, `${toIn.value} ${tLabel}`);
        if (ok && !isClosed) {
          copyBtn.textContent = 'コピー済';
          if (copyTimer) clearTimeout(copyTimer);
          copyTimer = setTimeout(() => {
            copyTimer = null;
            if (!isClosed) copyBtn.textContent = '結果をコピー';
          }, 1200);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          if (copyTimer) clearTimeout(copyTimer);
        });
      }

      populateUnits();
      calcForward();
    },
  });
})();