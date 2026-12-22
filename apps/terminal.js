/* ===== YuitoOS App: Terminal ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-terminal-style';
  const HISTORY_KEY = 'terminal_history';
  const MAX_HISTORY = 100;
  const MAX_LOG = 300;

  const COMMAND_NAMES = [
    'help',
    'clear',
    'echo',
    'date',
    'whoami',
    'sysinfo',
    'neofetch',
    'apps',
    'open',
    'close',
    'wp',
    'theme',
    'vol',
    'bright',
    'notify',
    'calc',
    'notes',
    'storage',
    'history',
    'lock',
    'reboot',
    'exit',
  ];

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yt-app, .yt-app * {
        box-sizing: border-box;
      }
      .yt-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: #0c1018;
        color: #e2e8f0;
        font-family: "JetBrains Mono", "Cascadia Code", "Consolas", "SFMono-Regular", monospace;
        font-size: 13px;
        line-height: 1.55;
      }
      .yt-log {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 8px;
        display: flex;
        flex-direction: column;
        gap: 3px;
        user-select: text;
      }
      .yt-line {
        white-space: pre-wrap;
        word-break: break-word;
      }
      .yt-line.is-cmd { color: #f8fafc; }
      .yt-line.is-ok { color: #34d399; }
      .yt-line.is-info { color: #38bdf8; }
      .yt-line.is-warn { color: #fbbf24; }
      .yt-line.is-err { color: #f87171; }
      .yt-line.is-dim { color: #94a3b8; }
      .yt-prompt {
        white-space: nowrap;
        flex-shrink: 0;
      }
      .yt-prompt-tag {
        color: #10b981;
        font-weight: 700;
      }
      .yt-prompt-path {
        color: #a78bfa;
        font-weight: 700;
      }
      .yt-fetch {
        display: flex;
        gap: 18px;
        align-items: center;
        padding: 8px 0;
        flex-wrap: wrap;
        white-space: normal;
      }
      .yt-fetch-art {
        color: #06b6d4;
        line-height: 1.25;
        font-weight: 700;
        margin: 0;
        white-space: pre;
        overflow-x: auto;
        max-width: 100%;
      }
      .yt-fetch-info {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 2px 10px;
        font-size: 12px;
        min-width: 0;
      }
      .yt-fetch-key {
        color: #a78bfa;
        font-weight: 700;
      }
      .yt-input-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.02);
        flex-shrink: 0;
      }
      .yt-input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #f8fafc;
        font-family: inherit;
        font-size: 13px;
        caret-color: #06b6d4;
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

  function tokenizeArgs(input) {
    const args = [];
    let current = '';
    let quote = null;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === '\\' && i + 1 < input.length) {
        current += input[++i];
      } else if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current) {
          args.push(current);
          current = '';
        }
      } else {
        current += ch;
      }
    }
    if (current) args.push(current);
    return args;
  }

  function formatBytes(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return '0 B';
    if (num < 1024) return `${Math.round(num)} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getKeyBytes(key) {
    try {
      const fullKey = `yuitoos_${key}`;
      const raw = localStorage.getItem(fullKey) || '';
      return (fullKey.length + raw.length) * 2;
    } catch {
      return 0;
    }
  }

  function getUserName() {
    try {
      const acc = OS.storage.get('auth_account', null);
      const raw = acc && typeof acc === 'object' ? acc.name || acc.username : '';
      const clean = String(raw || '').trim().replace(/\s+/g, '_').slice(0, 20);
      if (clean) return clean;
    } catch {
      // ignore
    }
    return 'yuito';
  }

  function longestCommonPrefix(list) {
    if (!list.length) return '';
    let prefix = list[0];
    for (let i = 1; i < list.length; i++) {
      const cur = list[i];
      let j = 0;
      while (j < prefix.length && j < cur.length && prefix[j].toLowerCase() === cur[j].toLowerCase()) {
        j += 1;
      }
      prefix = prefix.slice(0, j);
      if (!prefix) break;
    }
    return prefix;
  }

  function addSafe(a, b) {
    const res = a + b;
    const scale = Math.max(Math.abs(a), Math.abs(b));
    if (scale > 0 && Math.abs(res) < scale * 1e-12) return 0;
    return res;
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

  // eval / Function 不使用の簡易数式パーサー
  function safeCalc(raw) {
    const s = normalizeMathInput(raw).replace(/\s+/g, '');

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
        const val = Number(num);
        if (!Number.isFinite(val)) throw new Error('数値が大きすぎます');
        rawTokens.push({ type: 'num', value: val });
      } else if ('+-*/^%()'.includes(ch)) {
        rawTokens.push({ type: 'sym', value: ch });
        i += 1;
      } else {
        throw new Error(`未対応の文字: ${ch}`);
      }
    }
    if (rawTokens.length === 0) throw new Error('式が空です');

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
        if (op === '/' && right === 0) throw new Error('0 では割れません');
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
      if (!tok) throw new Error('式が途中で終わっています');
      if (tok.type === 'num') {
        eat();
        return tok.value;
      }
      if (tok.type === 'sym' && tok.value === '(') {
        eat();
        const v = parseExpr();
        if (peek()?.type === 'sym' && peek().value === ')') eat();
        else throw new Error('カッコが閉じていません');
        return v;
      }
      throw new Error('式が正しくありません');
    }

    const res = parseExpr();
    if (pos < tokens.length) throw new Error('式が正しくありません');
    if (!Number.isFinite(res)) throw new Error('計算エラー');
    return res === 0 ? 0 : Number(res.toPrecision(12));
  }

  OS.registerApp({
    id: 'terminal',
    title: 'ターミナル',
    description: '壁紙・テーマ切替やアプリ起動ができる CLI',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    accent: 'linear-gradient(135deg, #1e293b, #06b6d4)',
    width: 680,
    height: 440,
    minWidth: 380,
    minHeight: 260,
    order: 30,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const userName = getUserName();
      const savedHistory = OS.storage.get(HISTORY_KEY, []);
      let history = Array.isArray(savedHistory)
        ? savedHistory.filter((item) => typeof item === 'string' && item.trim()).slice(-MAX_HISTORY)
        : [];
      let historyIdx = history.length;
      let draftInput = '';
      let rebootTimer = null;

      body.innerHTML = `
        <div class="yt-app">
          <div class="yt-log" role="log" aria-live="polite"></div>
          <form class="yt-input-row" autocomplete="off">
            <span class="yt-prompt"><span class="yt-prompt-tag">${esc(userName)}@yuitoos</span>:<span class="yt-prompt-path">~</span>$</span>
            <input class="yt-input" type="text" spellcheck="false" autocomplete="off" aria-label="コマンド入力" />
          </form>
        </div>
      `;

      const appEl = body.querySelector('.yt-app');
      const logEl = body.querySelector('.yt-log');
      const formEl = body.querySelector('.yt-input-row');
      const inputEl = body.querySelector('.yt-input');

      function getAppsSafe() {
        return typeof OS.getApps === 'function' ? OS.getApps() : [];
      }

      function getWallpapersSafe() {
        return Array.isArray(OS.WALLPAPERS) ? OS.WALLPAPERS : [];
      }

      function getThemeSafe() {
        return typeof OS.getTheme === 'function' ? OS.getTheme() : 'dark';
      }

      function getWallpaperSafe() {
        return typeof OS.getWallpaper === 'function' ? OS.getWallpaper() : '';
      }

      function getStorageKeysSafe() {
        try {
          if (OS.storage && typeof OS.storage.keys === 'function') {
            const list = OS.storage.keys();
            if (Array.isArray(list)) return list.filter((k) => typeof k === 'string');
          }
        } catch {
          // ignore
        }
        return [];
      }

      function getStorageUsageSafe() {
        try {
          if (OS.storage && typeof OS.storage.usage === 'function') {
            const u = Number(OS.storage.usage());
            if (Number.isFinite(u) && u >= 0) return u;
          }
        } catch {
          // ignore
        }
        return getStorageKeysSafe().reduce((sum, key) => sum + getKeyBytes(key), 0);
      }

      function trimLog() {
        while (logEl.children.length > MAX_LOG) {
          logEl.removeChild(logEl.firstElementChild);
        }
      }

      function print(text, cls = '') {
        const div = document.createElement('div');
        div.className = `yt-line ${cls}`.trim();
        div.textContent = text;
        logEl.appendChild(div);
        trimLog();
        logEl.scrollTop = logEl.scrollHeight;
      }

      function printHtml(html) {
        const div = document.createElement('div');
        div.className = 'yt-line';
        div.innerHTML = html;
        logEl.appendChild(div);
        trimLog();
        logEl.scrollTop = logEl.scrollHeight;
      }

      function printEcho(cmdText) {
        printHtml(
          `<span class="yt-prompt-tag">${esc(userName)}@yuitoos</span>:<span class="yt-prompt-path">~</span>$ ${esc(cmdText)}`
        );
      }

      function setInputAtEnd(value) {
        inputEl.value = value;
        const len = value.length;
        try {
          inputEl.setSelectionRange(len, len);
        } catch {
          // ignore
        }
      }

      function printSysInfo() {
        const curWp = getWallpaperSafe();
        const wp = getWallpapersSafe().find((w) => w && w.id === curWp);
        const volume = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
        const muted = Boolean(OS.state?.muted);
        const brightness = typeof OS.state?.brightness === 'number' ? OS.state.brightness : 100;
        const art = [
          ' __   __        _ _        ___  ____  ',
          ' \\ \\ / /_   _ (_) |_ ___ / _ \\/ ___| ',
          '  \\ V /| | | || | __/ _ \\ | | \\___ \\ ',
          '   | | | |_| || | || (_) | |_| |___) |',
          '   |_|  \\__,_||_|\\__\\___/ \\___/|____/ ',
        ].join('\n');

        printHtml(`
          <div class="yt-fetch">
            <pre class="yt-fetch-art">${esc(art)}</pre>
            <div class="yt-fetch-info">
              <span class="yt-fetch-key">OS</span><span>YuitoOS Chromebook Edition</span>
              <span class="yt-fetch-key">Theme</span><span>${esc(getThemeSafe())}</span>
              <span class="yt-fetch-key">Wallpaper</span><span>${esc(wp ? `${wp.name} (${wp.id})` : curWp || '—')}</span>
              <span class="yt-fetch-key">Volume</span><span>${muted ? 'muted' : `${volume}%`}</span>
              <span class="yt-fetch-key">Brightness</span><span>${brightness}%</span>
              <span class="yt-fetch-key">Screen</span><span>${window.innerWidth} × ${window.innerHeight}</span>
              <span class="yt-fetch-key">Apps</span><span>${getAppsSafe().length} registered</span>
              <span class="yt-fetch-key">Storage</span><span>${formatBytes(getStorageUsageSafe())}</span>
            </div>
          </div>
        `);
      }

      function runCommand(rawInput) {
        const trimmed = rawInput.trim();
        printEcho(rawInput);
        if (!trimmed) return;

        if (history[history.length - 1] !== trimmed) {
          history.push(trimmed);
          if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
          OS.storage.set(HISTORY_KEY, history);
        }
        historyIdx = history.length;
        draftInput = '';

        const args = tokenizeArgs(trimmed);
        const cmd = (args.shift() || '').toLowerCase();

        switch (cmd) {
          case 'help':
            print('利用可能なコマンド:', 'is-info');
            print('  help                         この一覧を表示');
            print('  clear / cls                  画面をクリア (Ctrl+L)');
            print('  echo <text>                  テキストを表示');
            print('  date / whoami                日時 / ユーザー情報');
            print('  sysinfo / neofetch           システム情報を表示');
            print('  apps                         登録済みアプリ一覧');
            print('  open <appId>                 アプリを開く');
            print('  close <appId>                アプリを閉じる');
            print('  wp [id]                      壁紙の一覧表示・切替');
            print('  theme [dark|light|toggle]    テーマ切替');
            print('  vol [0-100|mute|unmute]      音量・ミュート操作');
            print('  bright [40-100]              画面の明るさ調整');
            print('  notify <title> [message]     通知を表示');
            print('  calc <expr>                  数式を計算');
            print('  notes [番号]                 メモ一覧表示 / 指定番号を開く');
            print('  storage                      localStorage 使用状況');
            print('  history [clear]              コマンド履歴の表示 / 消去');
            print('  lock / reboot / exit         ロック / 再読み込み / 終了');
            break;

          case 'clear':
          case 'cls':
            logEl.innerHTML = '';
            break;

          case 'echo':
            print(args.join(' '));
            break;

          case 'date':
            print(new Date().toLocaleString('ja-JP', { dateStyle: 'full', timeStyle: 'medium' }), 'is-info');
            break;

          case 'whoami':
            print(`${userName} (YuitoOS Local User)`, 'is-ok');
            break;

          case 'sysinfo':
          case 'neofetch':
            printSysInfo();
            break;

          case 'apps': {
            const list = getAppsSafe();
            print(`登録済みアプリ (${list.length} 本):`, 'is-info');
            list.forEach((a) => {
              print(`  ${String(a.id || '').padEnd(14, ' ')} ${a.title || a.id}`);
            });
            break;
          }

          case 'open': {
            const target = (args[0] || '').toLowerCase();
            if (!target) {
              print('使い方: open <appId>', 'is-warn');
              break;
            }
            const apps = getAppsSafe();
            const found = apps.find((a) => String(a.id || '').toLowerCase() === target);
            if (!found) {
              print(`アプリが見つかりません: ${target}`, 'is-err');
              print(`候補: ${apps.map((a) => a.id).join(', ')}`, 'is-dim');
              break;
            }
            OS.openApp?.(found.id);
            print(`${found.title || found.id} (${found.id}) を開きました`, 'is-ok');
            break;
          }

          case 'close': {
            const target = (args[0] || '').toLowerCase();
            if (!target) {
              print('使い方: close <appId>', 'is-warn');
              break;
            }
            const apps = getAppsSafe();
            const found = apps.find((a) => String(a.id || '').toLowerCase() === target);
            if (!found) {
              print(`アプリが見つかりません: ${target}`, 'is-err');
              print(`候補: ${apps.map((a) => a.id).join(', ')}`, 'is-dim');
              break;
            }
            OS.closeApp?.(found.id);
            print(`${found.title || found.id} (${found.id}) を閉じる要求を送りました`, 'is-ok');
            break;
          }

          case 'wp':
          case 'wallpaper': {
            const target = (args[0] || '').toLowerCase();
            const wallpapers = getWallpapersSafe();
            if (!target) {
              const cur = getWallpaperSafe();
              print('壁紙一覧 (* は現在使用中):', 'is-info');
              wallpapers.forEach((w) => {
                const mark = w.id === cur ? '*' : ' ';
                print(`  ${mark} ${String(w.id || '').padEnd(10, ' ')} ${w.name || w.id}`);
              });
              print('切替例: wp aurora', 'is-dim');
              break;
            }
            if (typeof OS.setWallpaper === 'function' && OS.setWallpaper(target)) {
              const wp = wallpapers.find((w) => w && w.id === target);
              print(`壁紙を ${wp ? wp.name : target} (${target}) に変更しました`, 'is-ok');
            } else {
              print(`無効な壁紙ID: ${target}`, 'is-err');
              print(`候補: ${wallpapers.map((w) => w.id).join(', ')}`, 'is-dim');
            }
            break;
          }

          case 'theme': {
            const mode = (args[0] || '').toLowerCase();
            if (!mode) {
              print(`現在のテーマ: ${getThemeSafe()}`, 'is-info');
              print('使い方: theme dark | light | toggle', 'is-dim');
            } else if (mode === 'toggle') {
              const next = getThemeSafe() === 'dark' ? 'light' : 'dark';
              OS.setTheme?.(next);
              print(`テーマを ${next} に切り替えました`, 'is-ok');
            } else if (mode === 'dark' || mode === 'light') {
              OS.setTheme?.(mode);
              print(`テーマを ${mode} に切り替えました`, 'is-ok');
            } else {
              print('使い方: theme dark | light | toggle', 'is-warn');
            }
            break;
          }

          case 'vol':
          case 'volume': {
            const val = (args[0] || '').toLowerCase();
            if (!val) {
              const curVol = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
              print(`音量: ${curVol}% (${OS.state?.muted ? 'ミュート中' : 'オン'})`, 'is-info');
            } else if (val === 'mute') {
              OS.setMuted?.(true);
              print('ミュートにしました', 'is-ok');
            } else if (val === 'unmute') {
              OS.setMuted?.(false);
              const curVol = typeof OS.state?.volume === 'number' ? OS.state.volume : 0;
              print(`ミュート解除しました (${curVol}%)`, 'is-ok');
            } else if (/^\d+$/.test(val)) {
              const clamped = Math.max(0, Math.min(100, Number(val)));
              OS.setVolume?.(clamped);
              const curVol = typeof OS.state?.volume === 'number' ? OS.state.volume : clamped;
              print(`音量を ${curVol}% に設定しました`, 'is-ok');
            } else {
              print('使い方: vol [0-100|mute|unmute]', 'is-warn');
            }
            break;
          }

          case 'bright':
          case 'brightness': {
            const val = args[0];
            if (!val) {
              const curBright = typeof OS.state?.brightness === 'number' ? OS.state.brightness : 100;
              print(`明るさ: ${curBright}%`, 'is-info');
            } else if (/^\d+$/.test(val)) {
              const clamped = Math.max(40, Math.min(100, Number(val)));
              OS.setBrightness?.(clamped);
              const curBright = typeof OS.state?.brightness === 'number' ? OS.state.brightness : clamped;
              print(`明るさを ${curBright}% に設定しました`, 'is-ok');
            } else {
              print('使い方: bright [40-100]', 'is-warn');
            }
            break;
          }

          case 'notify': {
            if (args.length === 0) {
              print('使い方: notify <title> [message]', 'is-warn');
              break;
            }
            const [title, ...rest] = args;
            OS.notify?.(title, rest.join(' '), { force: true });
            print('通知を送信しました', 'is-ok');
            break;
          }

          case 'calc': {
            const expr = args.join(' ');
            if (!expr) {
              print('使い方: calc <式>  (例: calc (12+8)*3)', 'is-warn');
              break;
            }
            try {
              print(`= ${safeCalc(expr)}`, 'is-ok');
            } catch (err) {
              print(`エラー: ${err.message}`, 'is-err');
            }
            break;
          }

          case 'notes': {
            const rawList = OS.storage.get('notes_data', []);
            const list = Array.isArray(rawList) ? rawList.filter((n) => n && typeof n === 'object') : [];
            if (list.length === 0) {
              print('保存されたメモはありません', 'is-dim');
              break;
            }
            if (args[0] && /^\d+$/.test(args[0])) {
              const idx = Number(args[0]) - 1;
              const target = list[idx];
              if (!target) {
                print(`メモ番号が範囲外です (1〜${list.length})`, 'is-err');
                break;
              }
              if (target.id) OS.storage.set('notes_active', target.id);
              window.dispatchEvent(new CustomEvent('yuitoos:notes-change'));
              OS.openApp?.('notes', target.id ? { noteId: target.id } : undefined);
              print(`メモ「${target.title || '無題のメモ'}」を開きました`, 'is-ok');
              break;
            }
            print(`メモ一覧 (${list.length} 件):`, 'is-info');
            list.forEach((n, idx) => {
              const pin = n.pinned ? '📌 ' : '   ';
              const title = n.title || '無題のメモ';
              const len = String(n.content || '').length;
              print(`  ${idx + 1}. ${pin}${title} (${len} 文字)`);
            });
            print('開くには: notes <番号> または open notes', 'is-dim');
            break;
          }

          case 'storage': {
            const keys = getStorageKeysSafe().sort();
            print(`保存項目: ${keys.length} 件 / 合計 ${formatBytes(getStorageUsageSafe())}`, 'is-info');
            keys.forEach((k) => {
              print(`  ${k.padEnd(22, ' ')} ${formatBytes(getKeyBytes(k))}`);
            });
            break;
          }

          case 'history':
            if ((args[0] || '').toLowerCase() === 'clear') {
              history = [];
              historyIdx = 0;
              draftInput = '';
              OS.storage.remove?.(HISTORY_KEY);
              print('コマンド履歴を消去しました', 'is-ok');
            } else if (history.length === 0) {
              print('履歴はまだありません', 'is-dim');
            } else {
              history.forEach((h, i) => print(`  ${String(i + 1).padStart(2, ' ')}  ${h}`));
            }
            break;

          case 'lock':
            OS.lock?.();
            break;

          case 'reboot':
            print('再読み込みしています...', 'is-warn');
            clearTimeout(rebootTimer);
            rebootTimer = setTimeout(() => location.reload(), 300);
            break;

          case 'exit':
            if (ctx && typeof ctx.close === 'function') ctx.close();
            else OS.closeApp?.('terminal');
            break;

          default:
            print(`コマンドが見つかりません: ${cmd}`, 'is-err');
            print('help で利用可能なコマンドを確認できます', 'is-dim');
        }
      }

      function autocomplete() {
        const val = inputEl.value.trimStart();
        const hasTrailingSpace = /\s$/.test(val);
        const parts = val ? val.split(/\s+/) : [];

        if (parts.length === 0 || (parts.length === 1 && !hasTrailingSpace)) {
          const prefix = (parts[0] || '').toLowerCase();
          const matches = COMMAND_NAMES.filter((c) => c.startsWith(prefix));
          if (matches.length === 1) {
            setInputAtEnd(`${matches[0]} `);
          } else if (matches.length > 1) {
            const common = longestCommonPrefix(matches);
            if (common.length > prefix.length) setInputAtEnd(common);
            print(`候補: ${matches.join('  ')}`, 'is-dim');
          }
          return;
        }

        const cmd = parts[0].toLowerCase();
        const prefix = hasTrailingSpace ? '' : (parts[1] || '').toLowerCase();
        if (parts.length > 2) return;

        let pool = [];
        if (cmd === 'open' || cmd === 'close') pool = getAppsSafe().map((a) => String(a.id || ''));
        else if (cmd === 'wp' || cmd === 'wallpaper') pool = getWallpapersSafe().map((w) => String(w.id || ''));
        else if (cmd === 'theme') pool = ['dark', 'light', 'toggle'];
        else if (cmd === 'vol' || cmd === 'volume') pool = ['mute', 'unmute'];
        else if (cmd === 'history') pool = ['clear'];

        const matches = pool.filter((item) => item && item.toLowerCase().startsWith(prefix));
        if (matches.length === 1) {
          setInputAtEnd(`${parts[0]} ${matches[0]}`);
        } else if (matches.length > 1) {
          const common = longestCommonPrefix(matches);
          if (common.length > prefix.length) setInputAtEnd(`${parts[0]} ${common}`);
          print(`候補: ${matches.join('  ')}`, 'is-dim');
        }
      }

      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = inputEl.value;
        inputEl.value = '';
        runCommand(val);
      });

      inputEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (history.length === 0) return;
          if (historyIdx === history.length) draftInput = inputEl.value;
          historyIdx = Math.max(0, historyIdx - 1);
          setInputAtEnd(history[historyIdx] || '');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (historyIdx < history.length - 1) {
            historyIdx += 1;
            setInputAtEnd(history[historyIdx] || '');
          } else {
            historyIdx = history.length;
            setInputAtEnd(draftInput);
          }
        } else if (e.key === 'Tab') {
          e.preventDefault();
          autocomplete();
        } else if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'l') {
          e.preventDefault();
          logEl.innerHTML = '';
        } else if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'c') {
          if (window.getSelection()?.toString()) return;
          e.preventDefault();
          printEcho(`${inputEl.value}^C`);
          inputEl.value = '';
          historyIdx = history.length;
          draftInput = '';
        }
      });

      appEl.addEventListener('click', () => {
        if (!window.getSelection()?.toString()) {
          inputEl.focus();
        }
      });

      print('YuitoOS Terminal — help でコマンド一覧を表示', 'is-info');
      print('例: wp aurora / theme light / notes 1 / calc 2(12+8)', 'is-dim');

      const focusTimer = setTimeout(() => inputEl.focus(), 30);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          clearTimeout(focusTimer);
          clearTimeout(rebootTimer);
        });
      }
    },
  });
})();