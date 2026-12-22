/* ===== YuitoOS App: Calculator ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-calc-style';
  const HISTORY_KEY = 'calc_history';
  const MEMORY_KEY = 'calc_memory';
  const MAX_HISTORY = 50;

  const OP_CHARS = ['+', '−', '×', '÷', '^'];
  const FN_TOKENS = ['sqrt(', 'sin(', 'cos(', 'tan(', 'log(', 'ln('];

  const isOpChar = (ch) => OP_CHARS.includes(ch) || ch === '-';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yc-app, .yc-app * {
        box-sizing: border-box;
      }
      .yc-app {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 12px;
        gap: 10px;
        color: var(--text);
        user-select: none;
      }
      .yc-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .yc-tool-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .yc-pill-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--tile-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .yc-pill-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yc-pill-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yc-display {
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 12px 14px;
        min-height: 92px;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: flex-end;
        gap: 4px;
        cursor: pointer;
        overflow: hidden;
      }
      .yc-display-meta {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        min-height: 14px;
      }
      .yc-mem-badge {
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .yc-last-expr {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
      }
      .yc-expr {
        width: 100%;
        text-align: right;
        font-size: 30px;
        font-weight: 700;
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .yc-expr::-webkit-scrollbar { display: none; }
      .yc-expr.is-error {
        color: #ef4444;
        font-size: 20px;
      }
      [data-theme="light"] .yc-expr.is-error {
        color: #dc2626;
      }
      .yc-preview {
        font-size: 14px;
        color: var(--text-muted);
        min-height: 18px;
        font-variant-numeric: tabular-nums;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .yc-mem-row {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 6px;
      }
      .yc-mem-btn {
        border: none;
        border-radius: 10px;
        padding: 6px 0;
        background: transparent;
        color: var(--text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yc-mem-btn:hover:not(:disabled) {
        background: var(--hover);
        color: var(--text);
      }
      .yc-mem-btn:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .yc-mem-btn.is-bs {
        color: var(--text);
        font-size: 13px;
      }
      .yc-sci-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 6px;
      }
      .yc-keys {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        grid-auto-rows: 1fr;
        gap: 8px;
      }
      .yc-key {
        border: 1px solid var(--border);
        border-radius: 14px;
        background: var(--tile-bg);
        color: var(--text);
        font-size: 18px;
        font-weight: 600;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: transform 0.08s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .yc-key:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yc-key:active {
        transform: scale(0.95);
      }
      .yc-key.is-fn {
        font-size: 13px;
        padding: 8px 0;
        border-radius: 11px;
        background: var(--input-bg);
      }
      .yc-key.is-op {
        color: var(--accent-cyan);
        font-size: 20px;
        background: rgba(6, 182, 212, 0.11);
        border-color: rgba(6, 182, 212, 0.25);
      }
      [data-theme="light"] .yc-key.is-op {
        color: #0284c7;
        background: rgba(2, 132, 199, 0.1);
        border-color: rgba(2, 132, 199, 0.28);
      }
      .yc-key.is-clear {
        color: #f43f5e;
      }
      [data-theme="light"] .yc-key.is-clear {
        color: #e11d48;
      }
      .yc-key.is-eq {
        background: var(--accent-gradient);
        border-color: transparent;
        color: #fff;
        font-size: 22px;
      }
      .yc-key.is-eq:hover {
        filter: brightness(1.08);
      }
      .yc-history-panel {
        position: absolute;
        inset: 44px 12px 12px 12px;
        z-index: 10;
        background: var(--win-bg);
        border: 1px solid var(--border-strong);
        border-radius: 16px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-shadow: var(--shadow-md);
      }
      .yc-history-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 13px;
        font-weight: 700;
      }
      .yc-history-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .yc-history-item {
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 8px 10px;
        text-align: right;
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yc-history-item:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yc-history-expr {
        font-size: 12px;
        color: var(--text-muted);
        word-break: break-all;
      }
      .yc-history-res {
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }

  function addSafe(a, b) {
    const res = a + b;
    const scale = Math.max(Math.abs(a), Math.abs(b));
    if (scale > 0 && Math.abs(res) < scale * 1e-12) return 0;
    return res;
  }

  // ===== 自前トークナイザー & 再帰下降パーサー =====
  function tokenize(raw) {
    const s = String(raw)
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/√/g, 'sqrt')
      .replace(/π/g, 'pi')
      .replace(/\s+/g, '');

    const rawTokens = [];
    let i = 0;

    while (i < s.length) {
      const ch = s[i];

      if (/\d/.test(ch) || ch === '.') {
        let num = '';
        let dots = 0;
        while (i < s.length && (/\d/.test(s[i]) || s[i] === '.')) {
          if (s[i] === '.') dots += 1;
          if (dots > 1) throw new Error('小数点が不正です');
          num += s[i++];
        }
        if (num === '.') throw new Error('数値が不正です');

        // 大文字 E を用いた指数表記（例: 1.5E+12, 2E-8）を数値トークンとして解釈
        // 小文字 e はネイピア数（例: 2e+3 = 2×e + 3）として扱う
        if (s[i] === 'E') {
          let j = i + 1;
          if (s[j] === '+' || s[j] === '-') j += 1;
          if (j < s.length && /\d/.test(s[j])) {
            while (j < s.length && /\d/.test(s[j])) j += 1;
            num += s.slice(i, j);
            i = j;
          }
        }

        const value = Number(num);
        if (!Number.isFinite(value)) throw new Error('数値が大きすぎます');
        rawTokens.push({ type: 'num', value });
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        let id = '';
        while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
        const lower = id.toLowerCase();
        if (lower === 'pi' || lower === 'e') {
          rawTokens.push({ type: 'const', value: lower });
        } else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'].includes(lower)) {
          rawTokens.push({ type: 'fn', value: lower });
        } else {
          throw new Error(`未対応の記号: ${id}`);
        }
        continue;
      }

      if ('+-*/^%()'.includes(ch)) {
        rawTokens.push({ type: 'sym', value: ch });
        i += 1;
        continue;
      }

      throw new Error(`未対応の文字: ${ch}`);
    }

    // 暗黙の乗算を挿入（例: 2π, 2(3+4), (2)(3), 2sin(30)）
    const tokens = [];
    for (let k = 0; k < rawTokens.length; k++) {
      const curr = rawTokens[k];
      if (tokens.length > 0) {
        const prev = tokens[tokens.length - 1];
        const prevEndsValue =
          prev.type === 'num' ||
          prev.type === 'const' ||
          (prev.type === 'sym' && (prev.value === ')' || prev.value === '%'));
        const currStartsValue =
          curr.type === 'num' ||
          curr.type === 'const' ||
          curr.type === 'fn' ||
          (curr.type === 'sym' && curr.value === '(');
        if (prevEndsValue && currStartsValue) {
          tokens.push({ type: 'sym', value: '*' });
        }
      }
      tokens.push(curr);
    }

    return tokens;
  }

  function evaluate(raw, angleMode = 'DEG') {
    const tokens = tokenize(raw);
    if (tokens.length === 0) return 0;

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const eat = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek()?.type === 'sym' && (peek().value === '+' || peek().value === '-')) {
        const op = eat().value;
        const right = parseTerm();
        left = op === '+' ? addSafe(left, right) : addSafe(left, -right);
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      while (peek()?.type === 'sym' && (peek().value === '*' || peek().value === '/')) {
        const op = eat().value;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) throw new Error('0 では割れません');
          left /= right;
        } else {
          left *= right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek()?.type === 'sym' && (peek().value === '+' || peek().value === '-')) {
        const op = eat().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek()?.type === 'sym' && peek().value === '^') {
        eat();
        const exp = parseUnary();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek()?.type === 'sym' && peek().value === '%') {
        eat();
        val /= 100;
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('式が途中で終わっています');

      if (tok.type === 'num') {
        eat();
        return tok.value;
      }

      if (tok.type === 'const') {
        eat();
        return tok.value === 'pi' ? Math.PI : Math.E;
      }

      if (tok.type === 'fn') {
        eat();
        let arg;
        if (peek()?.type === 'sym' && peek().value === '(') {
          eat();
          arg = parseExpr();
          if (peek()?.type === 'sym' && peek().value === ')') eat();
          else throw new Error('カッコが閉じていません');
        } else {
          arg = parseUnary();
        }
        const toRad = (v) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v);
        if (tok.value === 'sqrt') {
          if (arg < 0) throw new Error('負の数の平方根です');
          return Math.sqrt(arg);
        }
        if (tok.value === 'log') {
          if (arg <= 0) throw new Error('対数の引数が不正です');
          return Math.log10(arg);
        }
        if (tok.value === 'ln') {
          if (arg <= 0) throw new Error('対数の引数が不正です');
          return Math.log(arg);
        }
        if (tok.value === 'sin') {
          const r = Math.sin(toRad(arg));
          return Math.abs(r) < 1e-12 ? 0 : r;
        }
        if (tok.value === 'cos') {
          const r = Math.cos(toRad(arg));
          return Math.abs(r) < 1e-12 ? 0 : r;
        }
        if (tok.value === 'tan') {
          const rad = toRad(arg);
          if (Math.abs(Math.cos(rad)) < 1e-12) throw new Error('定義されない値です');
          const r = Math.tan(rad);
          return Math.abs(r) < 1e-12 ? 0 : r;
        }
      }

      if (tok.type === 'sym' && tok.value === '(') {
        eat();
        const val = parseExpr();
        if (peek()?.type === 'sym' && peek().value === ')') eat();
        else throw new Error('カッコが閉じていません');
        return val;
      }

      throw new Error('式が正しくありません');
    }

    const result = parseExpr();
    if (pos < tokens.length) throw new Error('式が正しくありません');
    if (!Number.isFinite(result)) throw new Error('計算エラー');
    return result === 0 ? 0 : Number(result.toPrecision(12));
  }

  function toRawResult(num) {
    if (!Number.isFinite(num) || num === 0) return '0';
    if (Math.abs(num) >= 1e12 || Math.abs(num) < 1e-7) {
      return num.toExponential(6).replace(/\.?0+e/, 'E');
    }
    return String(num);
  }

  function formatDisplayNumber(num) {
    const raw = toRawResult(num);
    if (raw.includes('E') || raw.includes('e')) return raw;
    const [intPart, decPart] = raw.split('.');
    const withComma = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${withComma}.${decPart}` : withComma;
  }

  function countUnclosedParens(str) {
    let open = 0;
    for (const ch of str) {
      if (ch === '(') open += 1;
      else if (ch === ')') open -= 1;
    }
    return open;
  }

  function autoCloseParens(str) {
    const open = countUnclosedParens(str);
    return open > 0 ? str + ')'.repeat(open) : str;
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  OS.registerApp({
    id: 'calculator',
    title: '電卓',
    description: 'リアルタイム計算・関数・メモリ・履歴対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="3"/><line x1="8" y1="6" x2="16" y2="6"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="12" cy="11" r="1" fill="currentColor"/><circle cx="16" cy="11" r="1" fill="currentColor"/><circle cx="8" cy="15" r="1" fill="currentColor"/><circle cx="12" cy="15" r="1" fill="currentColor"/><line x1="16" y1="14" x2="16" y2="18"/><circle cx="8" cy="18.5" r="0.6" fill="currentColor"/><circle cx="12" cy="18.5" r="0.6" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #10b981)',
    width: 344,
    height: 540,
    minWidth: 290,
    minHeight: 430,
    order: 20,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let expr = '';
      let justEvaluated = false;
      let isError = false;
      let angleMode = 'DEG';
      let sciOpen = false;
      let historyOpen = false;

      const savedMem = Number(OS.storage.get(MEMORY_KEY, 0));
      let memory = Number.isFinite(savedMem) ? savedMem : 0;

      const rawHist = OS.storage.get(HISTORY_KEY, []);
      let history = Array.isArray(rawHist)
        ? rawHist
            .filter((item) => item && typeof item.expr === 'string' && Number.isFinite(Number(item.result)))
            .map((item) => ({ expr: item.expr, result: String(item.result) }))
            .slice(0, MAX_HISTORY)
        : [];

      body.innerHTML = `
        <div class="yc-app">
          <div class="yc-toolbar">
            <div class="yc-tool-group">
              <button type="button" class="yc-pill-btn" data-action="toggle-sci">関数</button>
              <button type="button" class="yc-pill-btn" data-action="toggle-angle" hidden>DEG</button>
            </div>
            <div class="yc-tool-group">
              <button type="button" class="yc-pill-btn" data-action="copy" title="結果をコピー">コピー</button>
              <button type="button" class="yc-pill-btn" data-action="toggle-history">履歴</button>
            </div>
          </div>

          <div class="yc-display" title="クリックで表示をコピー">
            <div class="yc-display-meta">
              <span class="yc-mem-badge"></span>
              <span class="yc-last-expr"></span>
            </div>
            <div class="yc-expr">0</div>
            <div class="yc-preview"></div>
          </div>

          <div class="yc-mem-row">
            <button type="button" class="yc-mem-btn" data-mem="MC">MC</button>
            <button type="button" class="yc-mem-btn" data-mem="MR">MR</button>
            <button type="button" class="yc-mem-btn" data-mem="M+">M+</button>
            <button type="button" class="yc-mem-btn" data-mem="M-">M-</button>
            <button type="button" class="yc-mem-btn is-bs" data-action="backspace" title="1文字削除">⌫</button>
          </div>

          <div class="yc-sci-grid" hidden>
            <button type="button" class="yc-key is-fn" data-token="sin(">sin</button>
            <button type="button" class="yc-key is-fn" data-token="cos(">cos</button>
            <button type="button" class="yc-key is-fn" data-token="tan(">tan</button>
            <button type="button" class="yc-key is-fn" data-token="log(">log</button>
            <button type="button" class="yc-key is-fn" data-token="ln(">ln</button>
            <button type="button" class="yc-key is-fn" data-token="√(">√</button>
            <button type="button" class="yc-key is-fn" data-token="^2">x²</button>
            <button type="button" class="yc-key is-fn" data-token="^">^</button>
            <button type="button" class="yc-key is-fn" data-token="π">π</button>
            <button type="button" class="yc-key is-fn" data-token="e">e</button>
          </div>

          <div class="yc-keys">
            <button type="button" class="yc-key is-clear" data-action="clear">C</button>
            <button type="button" class="yc-key" data-token="(">(</button>
            <button type="button" class="yc-key" data-token=")">)</button>
            <button type="button" class="yc-key is-op" data-token="÷">÷</button>

            <button type="button" class="yc-key" data-token="7">7</button>
            <button type="button" class="yc-key" data-token="8">8</button>
            <button type="button" class="yc-key" data-token="9">9</button>
            <button type="button" class="yc-key is-op" data-token="×">×</button>

            <button type="button" class="yc-key" data-token="4">4</button>
            <button type="button" class="yc-key" data-token="5">5</button>
            <button type="button" class="yc-key" data-token="6">6</button>
            <button type="button" class="yc-key is-op" data-token="−">−</button>

            <button type="button" class="yc-key" data-token="1">1</button>
            <button type="button" class="yc-key" data-token="2">2</button>
            <button type="button" class="yc-key" data-token="3">3</button>
            <button type="button" class="yc-key is-op" data-token="+">+</button>

            <button type="button" class="yc-key" data-token="%">%</button>
            <button type="button" class="yc-key" data-token="0">0</button>
            <button type="button" class="yc-key" data-token=".">.</button>
            <button type="button" class="yc-key is-eq" data-action="equals">=</button>
          </div>

          <div class="yc-history-panel" hidden>
            <div class="yc-history-head">
              <span>計算履歴</span>
              <div style="display:flex;gap:6px">
                <button type="button" class="yc-pill-btn" data-action="clear-history">全消去</button>
                <button type="button" class="yc-pill-btn" data-action="toggle-history">閉じる</button>
              </div>
            </div>
            <div class="yc-history-list"></div>
          </div>
        </div>
      `;

      const exprEl = body.querySelector('.yc-expr');
      const previewEl = body.querySelector('.yc-preview');
      const lastExprEl = body.querySelector('.yc-last-expr');
      const memBadgeEl = body.querySelector('.yc-mem-badge');
      const sciGridEl = body.querySelector('.yc-sci-grid');
      const sciBtn = body.querySelector('[data-action="toggle-sci"]');
      const angleBtn = body.querySelector('[data-action="toggle-angle"]');
      const historyBtn = body.querySelector('[data-action="toggle-history"]');
      const historyPanelEl = body.querySelector('.yc-history-panel');
      const historyListEl = body.querySelector('.yc-history-list');
      const memClearBtn = body.querySelector('[data-mem="MC"]');
      const memRecallBtn = body.querySelector('[data-mem="MR"]');

      function saveMemory() {
        OS.storage.set(MEMORY_KEY, memory);
        memBadgeEl.textContent = memory !== 0 ? `M = ${formatDisplayNumber(memory)}` : '';
        memClearBtn.disabled = memory === 0;
        memRecallBtn.disabled = memory === 0;
      }

      function saveHistory() {
        OS.storage.set(HISTORY_KEY, history);
      }

      function setHistoryOpen(open) {
        historyOpen = Boolean(open);
        historyPanelEl.hidden = !historyOpen;
        historyBtn.classList.toggle('is-active', historyOpen);
        if (historyOpen) renderHistory();
      }

      function renderHistory() {
        if (history.length === 0) {
          historyListEl.innerHTML =
            '<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:24px 0">まだ履歴はありません</div>';
          return;
        }
        historyListEl.innerHTML = history
          .map(
            (item, idx) => `
            <button type="button" class="yc-history-item" data-hidx="${idx}">
              <div class="yc-history-expr">${esc(item.expr)} =</div>
              <div class="yc-history-res">${esc(formatDisplayNumber(Number(item.result)))}</div>
            </button>`
          )
          .join('');
        historyListEl.querySelectorAll('[data-hidx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const item = history[Number(btn.dataset.hidx)];
            if (!item) return;
            expr = toRawResult(Number(item.result));
            lastExprEl.textContent = `${item.expr} =`;
            justEvaluated = true;
            isError = false;
            setHistoryOpen(false);
            updateDisplay();
          });
        });
      }

      function updateDisplay() {
        exprEl.classList.toggle('is-error', isError);
        if (isError) {
          previewEl.textContent = '';
          return;
        }
        exprEl.textContent = expr || '0';
        exprEl.scrollLeft = exprEl.scrollWidth;

        // 演算子・関数・カッコ・定数が含まれる場合のみリアルタイムプレビューを表示
        const hasCalcOp = /[+\-−×÷^%√πe]|sin|cos|tan|log|ln|\(/.test(expr);
        if (!justEvaluated && expr && hasCalcOp) {
          try {
            const val = evaluate(autoCloseParens(expr), angleMode);
            const raw = toRawResult(val);
            previewEl.textContent = raw !== expr ? `= ${formatDisplayNumber(val)}` : '';
          } catch {
            previewEl.textContent = '';
          }
        } else {
          previewEl.textContent = '';
        }
      }

      function appendToken(token) {
        if (isError) {
          expr = '';
          isError = false;
          lastExprEl.textContent = '';
        }

        const isOp = OP_CHARS.includes(token);
        const isPowerToken = token === '^' || token === '^2';
        const isBinaryContinue = isOp || token === '%' || token === '^2';

        // '=' の直後は演算子・べき乗・%なら結果を引き継ぎ、数字・関数などなら新規入力にする
        if (justEvaluated) {
          if (isBinaryContinue) {
            if (isPowerToken && (expr.startsWith('-') || expr.startsWith('−'))) {
              expr = `(${expr})`;
            }
            justEvaluated = false;
          } else {
            expr = '';
            lastExprEl.textContent = '';
            justEvaluated = false;
          }
        }

        if (token === '.') {
          if (/E[+-]?\d*$/.test(expr)) return;
          const lastNum = expr.split(/[+\-−×÷*/()^%]/).pop() || '';
          if (lastNum.includes('.')) return;
          expr += lastNum === '' ? '0.' : '.';
          updateDisplay();
          return;
        }

        if (token === ')') {
          const last = expr.slice(-1);
          if (countUnclosedParens(expr) <= 0 || !expr || last === '(' || isOpChar(last)) {
            return;
          }
          expr += ')';
          updateDisplay();
          return;
        }

        if (token === '^2') {
          const last = expr.slice(-1);
          if (!expr) {
            expr = '0^2';
            updateDisplay();
            return;
          }
          if (last === '(' || isOpChar(last)) return;
          expr += '^2';
          updateDisplay();
          return;
        }

        if (isOp) {
          const last = expr.slice(-1);
          const prev = expr.slice(-2, -1);

          if (!expr) {
            expr = token === '−' ? '−' : `0${token}`;
            updateDisplay();
            return;
          }

          // 先頭が単項マイナスだけの状態で別演算子が押された場合は無視
          if ((expr === '−' || expr === '-') && token !== '−') {
            return;
          }

          // ×, ÷, ^, ( の直後の '−' は負数の符号として許可
          if (token === '−' && ['×', '÷', '^', '('].includes(last)) {
            expr += '−';
            updateDisplay();
            return;
          }

          // '(' の直後は '−' 以外の演算子を許可しない
          if (last === '(' && token !== '−') {
            return;
          }

          // '5×−' の状態で別演算子を押したら '×−' ごと置換
          if ((last === '−' || last === '-') && ['×', '÷', '^'].includes(prev)) {
            expr = expr.slice(0, -2) + token;
            updateDisplay();
            return;
          }

          // 指数部 '1E+' の途中でなければ末尾演算子を置換
          if (isOpChar(last) && prev !== 'E') {
            expr = expr.slice(0, -1) + token;
            updateDisplay();
            return;
          }
        }

        if (token === '%' && (!expr || isOpChar(expr.slice(-1)) || expr.slice(-1) === '(')) {
          return;
        }

        // 先頭の単独 '0'（例: 0, 5+0）に続けて数字を押した場合は '05' にせず置換
        if (/^[0-9]$/.test(token) && /(^|[+\-−×÷^(])0$/.test(expr)) {
          expr = expr.slice(0, -1) + token;
          updateDisplay();
          return;
        }

        expr += token;
        updateDisplay();
      }

      function backspace() {
        if (isError) {
          clearAll();
          return;
        }
        if (justEvaluated) {
          justEvaluated = false;
        }
        for (const fn of [...FN_TOKENS, '√(']) {
          if (expr.endsWith(fn)) {
            expr = expr.slice(0, -fn.length);
            updateDisplay();
            return;
          }
        }
        expr = expr.slice(0, -1);
        updateDisplay();
      }

      function clearAll() {
        expr = '';
        isError = false;
        justEvaluated = false;
        lastExprEl.textContent = '';
        updateDisplay();
      }

      function runEquals() {
        if (!expr || isError) return;
        const target = autoCloseParens(expr);
        try {
          const val = evaluate(target, angleMode);
          const raw = toRawResult(val);
          lastExprEl.textContent = `${target} =`;
          history.unshift({ expr: target, result: raw });
          if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;
          saveHistory();
          if (historyOpen) renderHistory();
          expr = raw;
          justEvaluated = true;
          isError = false;
          updateDisplay();
        } catch (err) {
          isError = true;
          exprEl.textContent = err.message || '計算エラー';
          updateDisplay();
        }
      }

      function getCurrentValue() {
        if (!expr) return 0;
        return evaluate(autoCloseParens(expr), angleMode);
      }

      function copyDisplay() {
        const text = isError ? '' : expr || '0';
        if (!text) return;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(text)
            .then(() => OS.notify('コピーしました', text, { silent: true }))
            .catch(() => {
              if (fallbackCopyText(text)) {
                OS.notify('コピーしました', text, { silent: true });
              } else {
                OS.notify('コピーに失敗しました', '', { silent: true });
              }
            });
        } else if (fallbackCopyText(text)) {
          OS.notify('コピーしました', text, { silent: true });
        } else {
          OS.notify('コピー未対応の環境です', text, { silent: true });
        }
      }

      // ボタン操作
      body.querySelectorAll('[data-token]').forEach((btn) => {
        btn.addEventListener('click', () => appendToken(btn.dataset.token));
      });

      body.querySelectorAll('[data-mem]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const m = btn.dataset.mem;
          if (m === 'MC') {
            memory = 0;
            saveMemory();
          } else if (m === 'MR') {
            const memStr = toRawResult(memory);
            const isNeg = memStr.startsWith('-');
            if (justEvaluated || isError || !expr) {
              expr = memStr;
            } else {
              const last = expr.slice(-1);
              if (isOpChar(last) || last === '(') {
                expr += isNeg ? `(${memStr})` : memStr;
              } else {
                expr += isNeg ? `×(${memStr})` : `×${memStr}`;
              }
            }
            isError = false;
            justEvaluated = false;
            updateDisplay();
          } else if (m === 'M+' || m === 'M-') {
            try {
              const cur = getCurrentValue();
              const next = addSafe(memory, m === 'M+' ? cur : -cur);
              if (!Number.isFinite(next)) return;
              memory = next === 0 ? 0 : Number(next.toPrecision(12));
              saveMemory();
              OS.notify('メモリ更新', `M = ${formatDisplayNumber(memory)}`, { silent: true });
            } catch {}
          }
        });
      });

      body.querySelector('[data-action="clear"]').addEventListener('click', clearAll);
      body.querySelector('[data-action="backspace"]').addEventListener('click', backspace);
      body.querySelector('[data-action="equals"]').addEventListener('click', runEquals);
      body.querySelector('[data-action="copy"]').addEventListener('click', copyDisplay);
      body.querySelector('.yc-display').addEventListener('click', copyDisplay);

      sciBtn.addEventListener('click', () => {
        sciOpen = !sciOpen;
        sciGridEl.hidden = !sciOpen;
        angleBtn.hidden = !sciOpen;
        sciBtn.classList.toggle('is-active', sciOpen);
      });

      angleBtn.addEventListener('click', () => {
        angleMode = angleMode === 'DEG' ? 'RAD' : 'DEG';
        angleBtn.textContent = angleMode;
        updateDisplay();
      });

      body.querySelectorAll('[data-action="toggle-history"]').forEach((btn) => {
        btn.addEventListener('click', () => setHistoryOpen(!historyOpen));
      });

      body.querySelector('[data-action="clear-history"]').addEventListener('click', () => {
        history = [];
        saveHistory();
        renderHistory();
      });

      // キーボード入力（電卓ウィンドウがアクティブなときだけ反応）
      const onKeyDown = (e) => {
        if (!ctx.winEl.classList.contains('is-focused')) return;
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;

        if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'c') {
          if (!window.getSelection?.()?.toString()) {
            e.preventDefault();
            copyDisplay();
          }
          return;
        }

        if (e.ctrlKey || e.metaKey || e.altKey) return;

        if (e.key === 'Escape') {
          e.preventDefault();
          if (historyOpen) setHistoryOpen(false);
          else clearAll();
          return;
        }

        if (historyOpen) return;

        const key = e.key;
        if (/^[0-9]$/.test(key) || ['.', '(', ')', '%', '^'].includes(key)) {
          e.preventDefault();
          appendToken(key);
        } else if (key === '+') {
          e.preventDefault();
          appendToken('+');
        } else if (key === '-') {
          e.preventDefault();
          appendToken('−');
        } else if (key === '*') {
          e.preventDefault();
          appendToken('×');
        } else if (key === '/') {
          e.preventDefault();
          appendToken('÷');
        } else if (key === 'Enter' || key === '=') {
          e.preventDefault();
          runEquals();
        } else if (key === 'Backspace') {
          e.preventDefault();
          backspace();
        } else if (key === 'Delete' || key === 'c' || key === 'C') {
          e.preventDefault();
          clearAll();
        }
      };

      document.addEventListener('keydown', onKeyDown);
      ctx.onClose(() => document.removeEventListener('keydown', onKeyDown));

      saveMemory();
      updateDisplay();
    },
  });
})();