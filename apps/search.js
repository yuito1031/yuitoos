/* ===== YuitoOS App: Search ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-search-style';
  const HISTORY_KEY = 'search_history';
  const MAX_HISTORY = 15;
  const WALLPAPER_KEYWORDS = ['壁紙', 'wallpaper', '背景', 'かべがみ'];

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ysh-app, .ysh-app * {
        box-sizing: border-box;
      }
      .ysh-app [hidden] {
        display: none !important;
      }
      .ysh-app {
        display: flex;
        flex-direction: column;
        height: 100%;
        color: var(--text);
        font-size: 13px;
        overflow: hidden;
      }
      .ysh-bar {
        padding: 14px 16px;
        border-bottom: 1px solid var(--border);
        background: var(--tile-bg);
        display: flex;
        align-items: center;
        gap: 10px;
        flex-shrink: 0;
      }
      .ysh-bar svg {
        width: 19px;
        height: 19px;
        color: var(--accent-cyan);
        flex-shrink: 0;
      }
      .ysh-input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text);
        font-size: 16px;
        font-weight: 500;
      }
      .ysh-input::placeholder {
        color: var(--text-muted);
      }
      .ysh-clear {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        flex-shrink: 0;
      }
      .ysh-clear:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ysh-results {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ysh-group-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        padding: 0 6px;
        margin-bottom: 4px;
      }
      .ysh-group-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ysh-item {
        width: 100%;
        border: 1px solid transparent;
        border-radius: 12px;
        background: transparent;
        color: var(--text);
        padding: 9px 11px;
        display: flex;
        align-items: center;
        gap: 11px;
        text-align: left;
        cursor: pointer;
        transition: background 0.1s ease, border-color 0.1s ease;
      }
      .ysh-item:hover,
      .ysh-item.is-selected {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ysh-item.is-selected {
        box-shadow: inset 0 0 0 1px rgba(6, 182, 212, 0.45);
      }
      [data-theme="light"] .ysh-item.is-selected {
        box-shadow: inset 0 0 0 1px rgba(2, 132, 199, 0.5);
      }
      .ysh-badge {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        color: #fff;
        font-size: 15px;
        font-weight: 700;
        flex-shrink: 0;
        background: var(--input-bg);
      }
      .ysh-badge svg {
        width: 18px;
        height: 18px;
      }
      .ysh-meta {
        min-width: 0;
        flex: 1;
      }
      .ysh-meta strong {
        display: block;
        font-size: 13px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysh-meta small {
        display: block;
        font-size: 11px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysh-kind {
        font-size: 10px;
        color: var(--text-muted);
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ysh-calc-card {
        border: 1px solid rgba(6, 182, 212, 0.45);
        background: linear-gradient(125deg, rgba(6, 182, 212, 0.14), rgba(16, 185, 129, 0.1));
        border-radius: 14px;
        padding: 12px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        cursor: pointer;
        width: 100%;
        text-align: left;
        color: var(--text);
      }
      [data-theme="light"] .ysh-calc-card {
        border-color: rgba(2, 132, 199, 0.4);
        background: linear-gradient(125deg, rgba(2, 132, 199, 0.1), rgba(16, 185, 129, 0.08));
      }
      .ysh-calc-card.is-selected {
        box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.45);
      }
      .ysh-calc-body {
        min-width: 0;
        flex: 1;
      }
      .ysh-calc-expr {
        display: block;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysh-calc-res {
        font-size: 24px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        word-break: break-all;
      }
      .ysh-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 0 4px;
      }
      .ysh-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        cursor: pointer;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ysh-chip:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ysh-link-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        font-size: 11px;
        cursor: pointer;
        padding: 0;
      }
      .ysh-link-btn:hover {
        color: var(--text);
        text-decoration: underline;
      }
      .ysh-foot {
        height: 28px;
        padding: 0 14px;
        border-top: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .ysh-foot span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ysh-count {
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .ysh-empty {
        text-align: center;
        padding: 36px 12px;
        color: var(--text-muted);
      }
    `;
    document.head.appendChild(style);
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addSafe(a, b) {
    const res = a + b;
    const scale = Math.max(Math.abs(a), Math.abs(b));
    if (scale > 0 && Math.abs(res) < scale * 1e-12) return 0;
    return res;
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

  function normalizeMathInput(raw) {
    return String(raw || '')
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/＋/g, '+')
      .replace(/[－−ー―]/g, '-')
      .replace(/[＊×]/g, '*')
      .replace(/[／÷]/g, '/')
      .replace(/＾/g, '^')
      .replace(/％/g, '%')
      .replace(/（/g, '(')
      .replace(/）/g, ')')
      .replace(/．/g, '.');
  }

  // eval / Function 不使用の安全数式パーサー
  function tryEvaluateMath(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;

    const normalized = normalizeMathInput(trimmed);
    if (!/[+\-*/^%()]/.test(normalized)) return null;
    if (!/^[\d\s.+\-*/^%()]+$/.test(normalized)) return null;

    const s = normalized.replace(/\s+/g, '');
    // 単なる符号付き数値（例: -5, +10）は計算式として扱わない
    if (/^[+-]?\d*(\.\d+)?$/.test(s)) return null;

    const rawTokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\d/.test(ch) || ch === '.') {
        let num = '';
        let dots = 0;
        while (i < s.length && (/\d/.test(s[i]) || s[i] === '.')) {
          if (s[i] === '.') dots += 1;
          if (dots > 1) return null;
          num += s[i++];
        }
        if (num === '.') return null;
        const val = Number(num);
        if (!Number.isFinite(val)) return null;
        rawTokens.push({ type: 'num', value: val });
      } else if ('+-*/^%()'.includes(ch)) {
        rawTokens.push({ type: 'sym', value: ch });
        i += 1;
      } else {
        return null;
      }
    }
    if (rawTokens.length === 0) return null;

    // 暗黙の乗算を挿入（例: 2(3+4), (2)(3), 50%2）
    const tokens = [];
    for (let k = 0; k < rawTokens.length; k++) {
      const curr = rawTokens[k];
      if (tokens.length > 0) {
        const prev = tokens[tokens.length - 1];
        const prevEndsValue =
          prev.type === 'num' || (prev.type === 'sym' && (prev.value === ')' || prev.value === '%'));
        const currStartsValue = curr.type === 'num' || (curr.type === 'sym' && curr.value === '(');
        if (prevEndsValue && currStartsValue) {
          tokens.push({ type: 'sym', value: '*' });
        }
      }
      tokens.push(curr);
    }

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
        if (op === '/' && right === 0) throw new Error('0割');
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parseUnary() {
      if (peek()?.type === 'sym' && (peek().value === '+' || peek().value === '-')) {
        return eat().value === '-' ? -parseUnary() : parseUnary();
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek()?.type === 'sym' && peek().value === '^') {
        eat();
        base = Math.pow(base, parseUnary());
      }
      return base;
    }

    function parsePostfix() {
      let v = parsePrimary();
      while (peek()?.type === 'sym' && peek().value === '%') {
        eat();
        v /= 100;
      }
      return v;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('incomplete');
      if (tok.type === 'num') {
        eat();
        return tok.value;
      }
      if (tok.type === 'sym' && tok.value === '(') {
        eat();
        const v = parseExpr();
        if (peek()?.type === 'sym' && peek().value === ')') eat();
        else throw new Error('paren');
        return v;
      }
      throw new Error('bad');
    }

    try {
      const res = parseExpr();
      if (pos < tokens.length || !Number.isFinite(res)) return null;
      const clean = res === 0 ? 0 : Number(res.toPrecision(12));
      return {
        expr: trimmed,
        raw: toRawResult(clean),
        display: formatDisplayNumber(clean),
      };
    } catch {
      return null;
    }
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

  function copyValue(text) {
    const value = String(text ?? '');
    if (!value) return;
    const done = (ok) => {
      if (typeof OS.notify === 'function') {
        OS.notify(ok ? 'コピーしました' : 'コピーに失敗しました', ok ? value : '', { silent: true });
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(value)
        .then(() => done(true))
        .catch(() => done(fallbackCopyText(value)));
    } else {
      done(fallbackCopyText(value));
    }
  }

  function getHistory() {
    const saved = OS.storage.get(HISTORY_KEY, []);
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((x) => typeof x === 'string' && x.trim())
      .map((x) => x.trim())
      .slice(0, MAX_HISTORY);
  }

  function pushHistory(term) {
    const q = String(term || '').trim();
    if (!q) return;
    const next = [q, ...getHistory().filter((x) => x !== q)].slice(0, MAX_HISTORY);
    OS.storage.set(HISTORY_KEY, next);
  }

  function matchesWallpaperKeyword(ql) {
    if (!ql) return false;
    return WALLPAPER_KEYWORDS.some((kw) => {
      const isAscii = /^[a-z0-9]+$/.test(kw);
      if (isAscii && ql.length < 2) return false;
      return kw.startsWith(ql) || ql.includes(kw);
    });
  }

  function searchCalendarEvents(ql) {
    const map = OS.storage.get('calendar_events', null);
    if (!map || typeof map !== 'object' || Array.isArray(map)) return [];
    const results = [];
    Object.keys(map)
      .sort()
      .forEach((dateKey) => {
        const list = map[dateKey];
        if (!Array.isArray(list)) return;
        list.forEach((ev) => {
          if (!ev || typeof ev !== 'object') return;
          const title = String(ev.title || '');
          const note = String(ev.note || '');
          const time = String(ev.time || '');
          if (
            dateKey.toLowerCase().includes(ql) ||
            title.toLowerCase().includes(ql) ||
            note.toLowerCase().includes(ql) ||
            time.toLowerCase().includes(ql)
          ) {
            results.push({ dateKey, title: title || '（無題の予定）', note, time });
          }
        });
      });
    return results;
  }

  function searchUploads(ql) {
    const list = OS.storage.get('files_uploads', []);
    if (!Array.isArray(list)) return [];
    return list.filter(
      (f) => f && typeof f === 'object' && String(f.name || '').toLowerCase().includes(ql)
    );
  }

  OS.registerApp({
    id: 'search',
    title: '検索',
    description: 'アプリ・メモ・予定・壁紙・履歴・インライン計算の横断検索',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    width: 600,
    height: 490,
    minWidth: 380,
    minHeight: 330,
    order: 80,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let query = typeof ctx?.options?.query === 'string' ? ctx.options.query : '';
      let selectedIdx = 0;
      let flatActions = [];

      body.innerHTML = `
        <div class="ysh-app">
          <div class="ysh-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="ysh-input" placeholder="アプリ・メモ・予定・壁紙・数式（例: 12+8*3）を検索..." autocomplete="off" />
            <button type="button" class="ysh-clear" hidden>クリア</button>
          </div>
          <div class="ysh-results"></div>
          <footer class="ysh-foot">
            <span>↑↓ 移動 ・ Enter 実行 ・ Esc クリア</span>
            <span class="ysh-count"></span>
          </footer>
        </div>
      `;

      const inputEl = body.querySelector('.ysh-input');
      const clearBtn = body.querySelector('.ysh-clear');
      const resultsEl = body.querySelector('.ysh-results');
      const countEl = body.querySelector('.ysh-count');

      function getSystemActions() {
        const isMuted = Boolean(OS.state?.muted);
        const volume = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
        return [
          {
            title: 'ダークテーマに切り替え',
            subtitle: '外観設定',
            keywords: 'dark theme 外観 ダーク テーマ',
            emoji: '🌙',
            run: () => {
              OS.setTheme?.('dark');
              OS.notify?.('テーマ変更', 'ダークモードにしました', { silent: true });
            },
          },
          {
            title: 'ライトテーマに切り替え',
            subtitle: '外観設定',
            keywords: 'light theme 外観 ライト テーマ',
            emoji: '☀️',
            run: () => {
              OS.setTheme?.('light');
              OS.notify?.('テーマ変更', 'ライトモードにしました', { silent: true });
            },
          },
          {
            title: isMuted ? 'ミュートを解除' : 'サウンドをミュート',
            subtitle: `現在の音量: ${volume}%`,
            keywords: 'mute sound volume 音量 消音 ミュート',
            emoji: isMuted ? '🔊' : '🔇',
            run: () => {
              OS.setMuted?.(!isMuted);
              render();
            },
          },
          {
            title: '設定: サウンド・画面',
            subtitle: '音量・明るさ・集中モードを調整',
            keywords: 'sound brightness dnd 画面 明るさ 通知 設定',
            emoji: '🎚️',
            run: () => OS.openApp('settings', { tab: 'sound' }),
          },
          {
            title: '設定: ストレージ管理',
            subtitle: '保存データの確認・個別削除・初期化',
            keywords: 'storage reset ストレージ 保存 容量 削除',
            emoji: '💾',
            run: () => OS.openApp('settings', { tab: 'storage' }),
          },
          {
            title: '設定: システム情報',
            subtitle: 'OS 構成・画面サイズ・登録アプリ数',
            keywords: 'about info sysinfo システム 情報',
            emoji: 'ℹ️',
            run: () => OS.openApp('settings', { tab: 'about' }),
          },
          {
            title: '画面をロック',
            subtitle: 'ロック画面を表示',
            keywords: 'lock ロック',
            emoji: '🔒',
            run: () => OS.lock?.(),
          },
          {
            title: 'YuitoOS を再読み込み',
            subtitle: 'ページをリロードして再起動',
            keywords: 'reboot reload 再起動 リロード',
            emoji: '🔄',
            run: () => location.reload(),
          },
        ];
      }

      function executeAction(idx) {
        const fn = flatActions[idx];
        if (!fn) return;
        if (query.trim()) pushHistory(query);
        fn();
      }

      function updateSelection({ scroll = false } = {}) {
        resultsEl.querySelectorAll('[data-ridx]').forEach((el) => {
          const active = Number(el.dataset.ridx) === selectedIdx;
          el.classList.toggle('is-selected', active);
          if (active && scroll) el.scrollIntoView({ block: 'nearest' });
        });
      }

      function render() {
        const q = query.trim();
        const ql = q.toLowerCase();
        clearBtn.hidden = !q;
        flatActions = [];
        const sections = [];

        const pushItem = (fn) => {
          const idx = flatActions.length;
          flatActions.push(fn);
          return idx;
        };

        const registeredApps = typeof OS.getApps === 'function' ? OS.getApps() : [];
        const wallpapers = Array.isArray(OS.WALLPAPERS) ? OS.WALLPAPERS : [];

        // 空検索時：検索履歴 + クイック起動（アプリ & 操作）
        if (!q) {
          const hist = getHistory();
          if (hist.length > 0) {
            sections.push(`
              <div>
                <div class="ysh-group-head">
                  <span>最近の検索</span>
                  <button type="button" class="ysh-link-btn" id="ysh-clear-hist">履歴をクリア</button>
                </div>
                <div class="ysh-chips">
                  ${hist.map((h) => `<button type="button" class="ysh-chip" data-hval="${esc(h)}">${esc(h)}</button>`).join('')}
                </div>
              </div>
            `);
          }

          const apps = registeredApps.filter((a) => a && a.id !== 'search');
          if (apps.length > 0) {
            const appItems = apps
              .map((a) => {
                const idx = pushItem(() => OS.openApp(a.id));
                return `
                  <button type="button" class="ysh-item" data-ridx="${idx}">
                    <span class="ysh-badge" style="background:${a.accent || 'var(--accent-gradient)'}">${a.icon || ''}</span>
                    <span class="ysh-meta"><strong>${esc(a.title || a.id)}</strong><small>${esc(a.description || a.id)}</small></span>
                    <span class="ysh-kind">アプリ</span>
                  </button>`;
              })
              .join('');
            sections.push(`<div><div class="ysh-group-head"><span>アプリをすぐ開く</span></div><div class="ysh-group-list">${appItems}</div></div>`);
          }

          const quickSys = getSystemActions().slice(0, 4);
          const sysItems = quickSys
            .map((s) => {
              const idx = pushItem(s.run);
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge">${s.emoji}</span>
                  <span class="ysh-meta"><strong>${esc(s.title)}</strong><small>${esc(s.subtitle)}</small></span>
                  <span class="ysh-kind">操作</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>クイック操作</span></div><div class="ysh-group-list">${sysItems}</div></div>`);

          resultsEl.innerHTML = sections.join('');
          countEl.textContent = `${flatActions.length} 件`;
          selectedIdx = 0;
          updateSelection();
          return;
        }

        // 1. インライン数式計算
        const calc = tryEvaluateMath(q);
        if (calc) {
          const idx = pushItem(() => copyValue(calc.raw));
          sections.push(`
            <div>
              <div class="ysh-group-head"><span>計算結果（クリックでコピー）</span></div>
              <button type="button" class="ysh-calc-card" data-ridx="${idx}">
                <div class="ysh-calc-body">
                  <small class="ysh-calc-expr">${esc(calc.expr)} =</small>
                  <div class="ysh-calc-res">${esc(calc.display)}</div>
                </div>
                <span class="ysh-kind">コピー</span>
              </button>
            </div>
          `);
        }

        // 2. アプリ検索
        const matchedApps = registeredApps.filter(
          (a) =>
            a &&
            a.id !== 'search' &&
            (String(a.title || '').toLowerCase().includes(ql) ||
              String(a.description || '').toLowerCase().includes(ql) ||
              String(a.id || '').toLowerCase().includes(ql))
        );
        if (matchedApps.length > 0) {
          const html = matchedApps
            .map((a) => {
              const idx = pushItem(() => OS.openApp(a.id));
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:${a.accent || 'var(--accent-gradient)'}">${a.icon || ''}</span>
                  <span class="ysh-meta"><strong>${esc(a.title || a.id)}</strong><small>${esc(a.description || a.id)}</small></span>
                  <span class="ysh-kind">アプリ</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>アプリ</span><span>${matchedApps.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 3. メモ検索
        const notes = OS.storage.get('notes_data', []);
        const matchedNotes = Array.isArray(notes)
          ? notes.filter(
              (n) =>
                n &&
                typeof n === 'object' &&
                (String(n.title || '').toLowerCase().includes(ql) ||
                  String(n.content || '').toLowerCase().includes(ql))
            )
          : [];
        if (matchedNotes.length > 0) {
          const html = matchedNotes
            .slice(0, 6)
            .map((n) => {
              const snippet = String(n.content || '').replace(/\s+/g, ' ').trim().slice(0, 64) || '（本文なし）';
              const idx = pushItem(() => {
                if (n.id) OS.storage.set('notes_active', n.id);
                window.dispatchEvent(new CustomEvent('yuitoos:notes-change'));
                OS.openApp('notes', n.id ? { noteId: n.id } : undefined);
              });
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:linear-gradient(135deg,#f59e0b,#f97316)">📝</span>
                  <span class="ysh-meta"><strong>${esc(n.title || '無題のメモ')}</strong><small>${esc(snippet)}</small></span>
                  <span class="ysh-kind">メモ</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>メモ</span><span>${matchedNotes.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 4. カレンダー予定検索
        const matchedEvents = searchCalendarEvents(ql);
        if (matchedEvents.length > 0) {
          const html = matchedEvents
            .slice(0, 6)
            .map((ev) => {
              const idx = pushItem(() => OS.openApp('calendar', { date: ev.dateKey }));
              const sub = `${ev.dateKey}${ev.time ? ` ${ev.time}` : ''}${ev.note ? ` ・ ${ev.note.replace(/\s+/g, ' ').slice(0, 48)}` : ''}`;
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:linear-gradient(135deg,#f43f5e,#7c3aed)">📅</span>
                  <span class="ysh-meta"><strong>${esc(ev.title)}</strong><small>${esc(sub)}</small></span>
                  <span class="ysh-kind">予定</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>カレンダーの予定</span><span>${matchedEvents.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 5. 追加ファイル検索
        const matchedUploads = searchUploads(ql);
        if (matchedUploads.length > 0) {
          const html = matchedUploads
            .slice(0, 5)
            .map((f) => {
              const folder = f.isImage ? 'images' : 'data';
              const idx = pushItem(() => OS.openApp('files', { folder }));
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:linear-gradient(135deg,#0ea5e9,#10b981)">${f.isImage ? '🖼️' : '📄'}</span>
                  <span class="ysh-meta"><strong>${esc(f.name || 'ファイル')}</strong><small>ファイルアプリで開く</small></span>
                  <span class="ysh-kind">ファイル</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>ファイル</span><span>${matchedUploads.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 6. 壁紙検索
        const matchedWp = wallpapers.filter(
          (w) =>
            w &&
            (String(w.name || '').toLowerCase().includes(ql) ||
              String(w.id || '').toLowerCase().includes(ql) ||
              matchesWallpaperKeyword(ql))
        );
        if (matchedWp.length > 0) {
          const html = matchedWp
            .map((w) => {
              const idx = pushItem(() => {
                OS.setWallpaper?.(w.id);
                OS.notify?.('壁紙を変更しました', w.name || w.id, { silent: true });
              });
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:${w.preview || 'var(--accent-gradient)'}"></span>
                  <span class="ysh-meta"><strong>${esc(w.name || w.id)}</strong><small>ID: ${esc(w.id)} • クリックで適用</small></span>
                  <span class="ysh-kind">壁紙</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>壁紙</span><span>${matchedWp.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 7. システム操作
        const matchedSys = getSystemActions().filter(
          (s) =>
            s.title.toLowerCase().includes(ql) ||
            s.subtitle.toLowerCase().includes(ql) ||
            s.keywords.toLowerCase().includes(ql)
        );
        if (matchedSys.length > 0) {
          const html = matchedSys
            .map((s) => {
              const idx = pushItem(s.run);
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge">${s.emoji}</span>
                  <span class="ysh-meta"><strong>${esc(s.title)}</strong><small>${esc(s.subtitle)}</small></span>
                  <span class="ysh-kind">操作</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>システム操作</span><span>${matchedSys.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 8. 電卓履歴
        const calcHist = OS.storage.get('calc_history', []);
        const matchedCalcHist = Array.isArray(calcHist)
          ? calcHist.filter(
              (h) =>
                h &&
                typeof h === 'object' &&
                (String(h.expr || '').toLowerCase().includes(ql) ||
                  String(h.result || '').toLowerCase().includes(ql))
            )
          : [];
        if (matchedCalcHist.length > 0) {
          const html = matchedCalcHist
            .slice(0, 5)
            .map((h) => {
              const idx = pushItem(() => copyValue(String(h.result ?? '')));
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:linear-gradient(135deg,#06b6d4,#10b981)">＝</span>
                  <span class="ysh-meta"><strong>${esc(h.expr)} = ${esc(h.result)}</strong><small>クリックで結果をコピー</small></span>
                  <span class="ysh-kind">電卓履歴</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>電卓履歴</span><span>${matchedCalcHist.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        // 9. ターミナル履歴
        const termHist = OS.storage.get('terminal_history', []);
        const matchedTerm = Array.isArray(termHist)
          ? [...termHist].reverse().filter((c) => typeof c === 'string' && c.toLowerCase().includes(ql))
          : [];
        if (matchedTerm.length > 0) {
          const html = matchedTerm
            .slice(0, 5)
            .map((cmd) => {
              const idx = pushItem(() => copyValue(cmd));
              return `
                <button type="button" class="ysh-item" data-ridx="${idx}">
                  <span class="ysh-badge" style="background:linear-gradient(135deg,#1e293b,#06b6d4)">&gt;_</span>
                  <span class="ysh-meta"><strong>${esc(cmd)}</strong><small>クリックでコマンドをコピー</small></span>
                  <span class="ysh-kind">履歴</span>
                </button>`;
            })
            .join('');
          sections.push(`<div><div class="ysh-group-head"><span>ターミナル履歴</span><span>${matchedTerm.length} 件</span></div><div class="ysh-group-list">${html}</div></div>`);
        }

        if (sections.length === 0) {
          resultsEl.innerHTML = `<div class="ysh-empty">「${esc(q)}」に一致する結果が見つかりませんでした<br><small>別のキーワードや数式（例: 120*1.1）を試してみてください</small></div>`;
          countEl.textContent = '0 件';
          return;
        }

        resultsEl.innerHTML = sections.join('');
        countEl.textContent = `${flatActions.length} 件`;
        selectedIdx = 0;
        updateSelection();
      }

      // 結果エリアのイベント委譲
      resultsEl.addEventListener('click', (e) => {
        const clearHistBtn = e.target.closest('#ysh-clear-hist');
        if (clearHistBtn) {
          OS.storage.remove?.(HISTORY_KEY);
          render();
          return;
        }

        const chip = e.target.closest('[data-hval]');
        if (chip) {
          query = chip.dataset.hval || '';
          inputEl.value = query;
          render();
          inputEl.focus();
          return;
        }

        const item = e.target.closest('[data-ridx]');
        if (item) {
          executeAction(Number(item.dataset.ridx));
        }
      });

      resultsEl.addEventListener('mouseover', (e) => {
        const item = e.target.closest('[data-ridx]');
        if (!item) return;
        const nextIdx = Number(item.dataset.ridx);
        if (nextIdx !== selectedIdx) {
          selectedIdx = nextIdx;
          updateSelection({ scroll: false });
        }
      });

      inputEl.value = query;
      inputEl.addEventListener('input', () => {
        query = inputEl.value;
        render();
      });

      clearBtn.addEventListener('click', () => {
        query = '';
        inputEl.value = '';
        render();
        inputEl.focus();
      });

      body.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;

        if (e.key === 'ArrowDown') {
          if (flatActions.length === 0) return;
          e.preventDefault();
          selectedIdx = (selectedIdx + 1) % flatActions.length;
          updateSelection({ scroll: true });
        } else if (e.key === 'ArrowUp') {
          if (flatActions.length === 0) return;
          e.preventDefault();
          selectedIdx = (selectedIdx - 1 + flatActions.length) % flatActions.length;
          updateSelection({ scroll: true });
        } else if (e.key === 'Enter' && document.activeElement === inputEl) {
          e.preventDefault();
          if (flatActions.length > 0) executeAction(selectedIdx);
        } else if (e.key === 'Escape' && query) {
          e.preventDefault();
          query = '';
          inputEl.value = '';
          render();
          inputEl.focus();
        }
      });

      const onDataChange = () => render();
      const unsubReg = typeof OS.on === 'function' ? OS.on('app:register', render) : null;
      window.addEventListener('yuitoos:notes-change', onDataChange);
      window.addEventListener('yuitoos:calendar-change', onDataChange);

      const focusTimer = setTimeout(() => inputEl.focus(), 30);

      ctx?.onClose?.(() => {
        clearTimeout(focusTimer);
        if (typeof unsubReg === 'function') unsubReg();
        window.removeEventListener('yuitoos:notes-change', onDataChange);
        window.removeEventListener('yuitoos:calendar-change', onDataChange);
      });

      render();
    },
  });
})();