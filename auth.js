/* ===== YuitoOS Local Auth & Login Screen ===== */
(() => {
  'use strict';

  if (typeof window.OS === 'undefined') {
    console.error('[YuitoOS Auth] os.js を先に読み込んでください。');
    return;
  }

  const STORAGE_KEY = 'auth_account';
  const STYLE_ID = 'yuito-auth-style';
  const OVERLAY_ID = 'yuito-auth-overlay';

  const AVATARS = [
    { id: 'initial', label: '頭文字', icon: '' },
    { id: 'dev', label: '開発', icon: '🧑‍💻' },
    { id: 'rocket', label: 'ロケット', icon: '🚀' },
    { id: 'music', label: '音楽', icon: '🎧' },
    { id: 'art', label: 'アート', icon: '🎨' },
    { id: 'star', label: 'スター', icon: '🌟' },
  ];

  const COLORS = [
    { label: 'シアン・ブルー', value: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
    { label: 'パープル・ピンク', value: 'linear-gradient(135deg, #7c3aed, #ec4899)' },
    { label: 'エメラルド・シアン', value: 'linear-gradient(135deg, #10b981, #06b6d4)' },
    { label: 'アンバー・オレンジ', value: 'linear-gradient(135deg, #f59e0b, #f97316)' },
    { label: 'ピンク・ローズ', value: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
    { label: 'スレート・スカイ', value: 'linear-gradient(135deg, #475569, #0ea5e9)' },
  ];

  const esc = OS.utils.escapeHtml;
  const origUnlock = typeof OS.unlock === 'function' ? OS.unlock.bind(OS) : null;

  let overlayEl = null;
  let clockTimer = null;
  let hideTimer = null;
  let screenCleanup = null;
  let isLocked = false;

  // ===== スタイル注入 =====
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ya-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 18px;
        padding: 20px;
        color: #f8fafc;
        background:
          radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.34), transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.28), transparent 50%),
          rgba(9, 13, 22, 0.78);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        opacity: 1;
        transition: opacity 0.26s ease;
        user-select: none;
        overflow-y: auto;
        box-sizing: border-box;
      }
      .ya-overlay.is-hiding {
        opacity: 0;
        pointer-events: none;
      }
      .ya-clock {
        text-align: center;
        margin-top: auto;
        margin-bottom: 4px;
        flex-shrink: 0;
      }
      .ya-clock-time {
        font-size: clamp(40px, 7vw, 60px);
        font-weight: 700;
        letter-spacing: 0.02em;
        line-height: 1.05;
        font-variant-numeric: tabular-nums;
      }
      .ya-clock-date {
        font-size: 13px;
        color: rgba(248, 250, 252, 0.78);
        margin-top: 4px;
      }
      .ya-card {
        width: min(100%, 380px);
        margin-bottom: auto;
        box-sizing: border-box;
        border-radius: 22px;
        padding: 24px 22px;
        background: rgba(17, 24, 39, 0.76);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 14px;
        flex-shrink: 0;
      }
      .ya-card.is-shake {
        animation: yaShake 0.36s ease;
      }
      @keyframes yaShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-6px); }
        80% { transform: translateX(6px); }
      }
      .ya-head {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        text-align: center;
      }
      .ya-head h2 {
        margin: 0;
        font-size: 19px;
        font-weight: 700;
        word-break: break-word;
      }
      .ya-head p {
        margin: 0;
        font-size: 12px;
        color: rgba(248, 250, 252, 0.72);
      }
      .ya-avatar {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 32px;
        font-weight: 700;
        color: #fff;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        border: 2px solid rgba(255, 255, 255, 0.35);
        flex-shrink: 0;
      }
      .ya-avatar.is-sm {
        width: 52px;
        height: 52px;
        font-size: 24px;
      }
      .ya-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .ya-label {
        font-size: 11px;
        font-weight: 600;
        color: rgba(248, 250, 252, 0.78);
      }
      .ya-input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .ya-input {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        padding: 10px 14px;
        font-size: 14px;
        outline: none;
        transition: border-color 0.14s ease, background 0.14s ease;
      }
      .ya-input:focus {
        border-color: #06b6d4;
        background: rgba(255, 255, 255, 0.12);
      }
      .ya-input.is-pin {
        text-align: center;
        font-size: 20px;
        letter-spacing: 0.32em;
        font-variant-numeric: tabular-nums;
      }
      .ya-input.has-toggle {
        padding-right: 52px;
      }
      .ya-eye-btn {
        position: absolute;
        right: 8px;
        border: none;
        background: transparent;
        color: rgba(248, 250, 252, 0.72);
        padding: 4px 6px;
        font-size: 11px;
        cursor: pointer;
      }
      .ya-eye-btn[hidden] {
        display: none;
      }
      .ya-eye-btn:hover {
        color: #fff;
      }
      .ya-seg {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        padding: 3px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .ya-seg-btn {
        border: none;
        border-radius: 9px;
        background: transparent;
        color: rgba(248, 250, 252, 0.72);
        padding: 7px 0;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .ya-seg-btn.is-active {
        background: linear-gradient(135deg, #06b6d4, #3b82f6);
        color: #fff;
      }
      .ya-picker-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .ya-pick-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 2px solid transparent;
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        font-size: 15px;
        font-weight: 700;
        display: grid;
        place-items: center;
        cursor: pointer;
      }
      .ya-pick-avatar.is-active {
        border-color: #06b6d4;
        background: rgba(6, 182, 212, 0.25);
      }
      .ya-pick-color {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      .ya-pick-color.is-active {
        border-color: #fff;
        transform: scale(1.12);
      }
      .ya-btn {
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        padding: 10px 16px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: filter 0.14s ease, background 0.14s ease, transform 0.08s ease;
      }
      .ya-btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.18);
      }
      .ya-btn:active:not(:disabled) {
        transform: scale(0.98);
      }
      .ya-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .ya-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #06b6d4, #7c3aed);
        color: #fff;
      }
      .ya-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ya-keypad {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .ya-key {
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.07);
        color: #f8fafc;
        padding: 10px 0;
        font-size: 17px;
        font-weight: 700;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      .ya-key:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .ya-key.is-sub {
        font-size: 12px;
        color: rgba(248, 250, 252, 0.8);
      }
      .ya-error {
        min-height: 16px;
        font-size: 12px;
        color: #fca5a5;
        text-align: center;
      }
      .ya-foot-link {
        border: none;
        background: transparent;
        color: rgba(248, 250, 252, 0.62);
        font-size: 11px;
        cursor: pointer;
        text-align: center;
        padding: 2px 6px;
        align-self: center;
      }
      .ya-foot-link:hover {
        color: #fca5a5;
        text-decoration: underline;
      }
      .ya-note {
        font-size: 11px;
        color: rgba(248, 250, 252, 0.58);
        text-align: center;
        line-height: 1.5;
      }

      /* --- Account App UI --- */
      .yacc-app {
        height: 100%;
        box-sizing: border-box;
        padding: 18px 20px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
        color: var(--text);
        font-size: 13px;
      }
      .yacc-card {
        box-sizing: border-box;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 15px 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .yacc-card h3 {
        margin: 0;
        font-size: 13px;
        font-weight: 700;
      }
      .yacc-profile {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 14px;
      }
      .yacc-profile strong {
        display: block;
        font-size: 17px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .yacc-profile small {
        display: block;
        font-size: 11px;
        color: var(--text-muted);
      }
      .yacc-input {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        padding: 8px 11px;
        font-size: 13px;
        outline: none;
      }
      .yacc-input:focus {
        border-color: var(--accent-cyan);
      }
      .yacc-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px 12px;
      }
      .yacc-seg {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        padding: 3px;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .yacc-seg-btn {
        border: none;
        border-radius: 9px;
        background: transparent;
        color: var(--text-muted);
        padding: 7px 0;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .yacc-seg-btn.is-active {
        background: linear-gradient(135deg, #06b6d4, #3b82f6);
        color: #fff;
      }
      .yacc-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 14px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }
      .yacc-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yacc-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .yacc-btn.is-primary {
        border: none;
        background: var(--accent-gradient);
        color: #fff;
      }
      .yacc-btn.is-danger {
        color: #ef4444;
        border-color: rgba(239, 68, 68, 0.45);
      }
      .yacc-btn.is-confirm {
        background: #ef4444;
        border-color: #ef4444;
        color: #fff;
      }
      .yacc-pick-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid var(--border);
        background: var(--input-bg);
        color: var(--text);
        font-size: 14px;
        font-weight: 700;
        display: grid;
        place-items: center;
        cursor: pointer;
      }
      .yacc-pick-avatar.is-active {
        border-color: var(--accent-cyan);
      }
      .yacc-msg {
        font-size: 12px;
        min-height: 16px;
        color: #ef4444;
      }
      .yacc-msg.is-ok {
        color: #10b981;
      }
      .yacc-hint {
        font-size: 12px;
        color: var(--text-muted);
        line-height: 1.5;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== アカウント保存・ハッシュ処理 =====
  function getAccount() {
    const data = OS.storage.get(STORAGE_KEY, null);
    if (!data || typeof data !== 'object' || !data.name) return null;
    if (data.mode === 'guest') return data;
    if (!data.hash || !data.salt) return null;
    return data;
  }

  function saveAccount(acc) {
    return OS.storage.set(STORAGE_KEY, acc) !== false;
  }

  function makeSalt() {
    if (window.crypto?.getRandomValues) {
      const buf = new Uint8Array(16);
      window.crypto.getRandomValues(buf);
      return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;
  }

  // file:// 等 crypto.subtle 非対応環境向けフォールバック（簡易保護）
  function simpleIterativeHash(input) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let round = 0; round < 1000; round++) {
      const s = `${round}:${input}:${h1.toString(16)}`;
      for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        h1 ^= ch;
        h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 ^= (ch + round) & 0xff;
        h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      }
    }
    return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
  }

  async function hashSecret(secret, salt, algoOverride = null) {
    const canSha = Boolean(window.crypto?.subtle && window.isSecureContext);
    const algo = algoOverride || (canSha ? 'sha256' : 'simple');
    if (algo === 'sha256') {
      if (!canSha) {
        throw new Error('この環境（file:// 等）では SHA-256 を検証できません。localhost／https で開くか初期化してください。');
      }
      const enc = new TextEncoder().encode(`${salt}:${secret}`);
      const digest = await window.crypto.subtle.digest('SHA-256', enc);
      const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      return { algo: 'sha256', hash };
    }
    return { algo: 'simple', hash: simpleIterativeHash(`${salt}:${secret}`) };
  }

  function validateSecret(mode, val, confirmVal = null) {
    if (mode === 'pin') {
      if (!/^\d{4,6}$/.test(val)) return 'PIN は 4〜6 桁の数字で入力してください。';
    } else {
      if (val.length < 4) return 'パスワードは 4 文字以上で入力してください。';
      if (val.length > 64) return 'パスワードは 64 文字以内で入力してください。';
    }
    if (confirmVal !== null && val !== confirmVal) {
      return mode === 'pin' ? '確認用 PIN が一致しません。' : '確認用パスワードが一致しません。';
    }
    return '';
  }

  function initialOf(name) {
    return String(name || 'Y').trim().charAt(0).toUpperCase() || 'Y';
  }

  function avatarText(name, avatarId) {
    const found = AVATARS.find((a) => a.id === avatarId);
    if (found && found.icon) return found.icon;
    return initialOf(name);
  }

  function colorValue(colorIdx) {
    const idx = Number(colorIdx);
    if (!Number.isFinite(idx) || idx < 0) return COLORS[0].value;
    return COLORS[Math.floor(idx) % COLORS.length].value;
  }

  function bindPinFilter(inputEl, isPinFn) {
    inputEl.addEventListener('input', () => {
      if (!isPinFn()) return;
      const cleaned = inputEl.value.replace(/\D/g, '').slice(0, 6);
      if (inputEl.value !== cleaned) inputEl.value = cleaned;
    });
  }

  function bindPasswordToggle(btn, input) {
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? '隠す' : '表示';
    });
  }

  // ===== オーバーレイ共通制御 =====
  function closeOsOverlays() {
    ['launcher', 'quick-settings', 'context-menu'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    document.getElementById('launcher-btn')?.classList.remove('is-open');
    document.getElementById('qs-btn')?.classList.remove('is-open');
    document.getElementById('yuito-context-menu')?.remove();
  }

  function cleanupScreen() {
    if (typeof screenCleanup === 'function') {
      screenCleanup();
      screenCleanup = null;
    }
  }

  function ensureOverlay() {
    injectStyle();
    closeOsOverlays();
    cleanupScreen();
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.id = OVERLAY_ID;
      overlayEl.className = 'ya-overlay';
      overlayEl.addEventListener('keydown', (e) => e.stopPropagation());
    }
    if (!document.body.contains(overlayEl)) {
      document.body.appendChild(overlayEl);
    }
    overlayEl.classList.remove('is-hiding');
    isLocked = true;
    startClock();
    return overlayEl;
  }

  function hideOverlay() {
    isLocked = false;
    cleanupScreen();
    stopClock();
    if (!overlayEl) return;
    overlayEl.classList.add('is-hiding');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      hideTimer = null;
      if (!isLocked && overlayEl && overlayEl.parentNode) {
        overlayEl.remove();
      }
    }, 280);
  }

  function stopClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  function startClock() {
    stopClock();
    const update = () => {
      const tEl = overlayEl?.querySelector('#ya-clock-time');
      const dEl = overlayEl?.querySelector('#ya-clock-date');
      if (!tEl || !dEl) return;
      const now = new Date();
      tEl.textContent = now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false });
      dEl.textContent = now.toLocaleDateString('ja-JP', { dateStyle: 'full' });
    };
    clockTimer = setInterval(update, 1000);
    setTimeout(update, 0);
  }

  function clockHtml() {
    const now = new Date();
    const t = now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false });
    const d = now.toLocaleDateString('ja-JP', { dateStyle: 'full' });
    return `
      <div class="ya-clock">
        <div class="ya-clock-time" id="ya-clock-time">${esc(t)}</div>
        <div class="ya-clock-date" id="ya-clock-date">${esc(d)}</div>
      </div>
    `;
  }

  function shakeCard(card) {
    if (!card) return;
    card.classList.remove('is-shake');
    void card.offsetWidth;
    card.classList.add('is-shake');
  }

  // ===== 初回セットアップ画面 =====
  function showSetupScreen() {
    const ov = ensureOverlay();
    let mode = 'pin';
    let avatarId = 'initial';
    let colorIdx = 0;
    let submitting = false;

    ov.innerHTML = `
      ${clockHtml()}
      <form class="ya-card" id="ya-setup-form" autocomplete="off">
        <div class="ya-head">
          <div class="ya-avatar" id="ya-preview-avatar" style="background:${colorValue(colorIdx)}">Y</div>
          <h2>YuitoOS へようこそ</h2>
          <p>最初にローカルアカウントを作成するか、ゲストですぐ始められます</p>
        </div>

        <div class="ya-field">
          <label class="ya-label" for="ya-setup-name">ユーザー名</label>
          <input id="ya-setup-name" class="ya-input" type="text" maxlength="24" placeholder="例: Yuito" autocomplete="off" required />
        </div>

        <div class="ya-picker-row" aria-label="アバター選択">
          ${AVATARS.map(
            (a) => `<button type="button" class="ya-pick-avatar ${a.id === avatarId ? 'is-active' : ''}" data-avatar="${a.id}" title="${esc(a.label)}" aria-label="${esc(a.label)}">${a.icon || 'Y'}</button>`
          ).join('')}
        </div>
        <div class="ya-picker-row" aria-label="カラー選択">
          ${COLORS.map(
            (c, i) => `<button type="button" class="ya-pick-color ${i === colorIdx ? 'is-active' : ''}" data-cidx="${i}" style="background:${c.value}" title="${esc(c.label)}" aria-label="${esc(c.label)}"></button>`
          ).join('')}
        </div>

        <div class="ya-seg" role="group" aria-label="認証方式">
          <button type="button" class="ya-seg-btn is-active" data-mode="pin">数字 PIN</button>
          <button type="button" class="ya-seg-btn" data-mode="password">パスワード</button>
        </div>

        <div class="ya-field">
          <label class="ya-label" id="ya-sec-label" for="ya-setup-secret">PIN（4〜6桁の数字）</label>
          <div class="ya-input-wrap">
            <input id="ya-setup-secret" class="ya-input is-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••" autocomplete="new-password" required />
            <button type="button" class="ya-eye-btn" id="ya-setup-eye-1" hidden>表示</button>
          </div>
        </div>

        <div class="ya-field">
          <label class="ya-label" id="ya-conf-label" for="ya-setup-confirm">確認用 PIN</label>
          <div class="ya-input-wrap">
            <input id="ya-setup-confirm" class="ya-input is-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••" autocomplete="new-password" required />
            <button type="button" class="ya-eye-btn" id="ya-setup-eye-2" hidden>表示</button>
          </div>
        </div>

        <div class="ya-error" id="ya-setup-err"></div>
        <button type="submit" class="ya-btn is-primary" id="ya-setup-submit">アカウントを作成して開始</button>
        <button type="button" class="ya-btn" id="ya-guest-btn">ゲストとしてすぐ始める（登録をスキップ）</button>
        <div class="ya-note">※ この情報はこのブラウザ内にのみ保存される簡易ロックです。<br>本物のパスワードや大事な個人情報は入力しないでください。</div>
      </form>
    `;

    const form = ov.querySelector('#ya-setup-form');
    const nameIn = ov.querySelector('#ya-setup-name');
    const secIn = ov.querySelector('#ya-setup-secret');
    const confIn = ov.querySelector('#ya-setup-confirm');
    const eye1 = ov.querySelector('#ya-setup-eye-1');
    const eye2 = ov.querySelector('#ya-setup-eye-2');
    const secLabel = ov.querySelector('#ya-sec-label');
    const confLabel = ov.querySelector('#ya-conf-label');
    const errEl = ov.querySelector('#ya-setup-err');
    const submitBtn = ov.querySelector('#ya-setup-submit');
    const guestBtn = ov.querySelector('#ya-guest-btn');
    const preview = ov.querySelector('#ya-preview-avatar');
    const initialBtn = ov.querySelector('[data-avatar="initial"]');

    const updatePreview = () => {
      const initChar = initialOf(nameIn.value);
      if (initialBtn) initialBtn.textContent = initChar;
      preview.textContent = avatarText(nameIn.value, avatarId);
      preview.style.background = colorValue(colorIdx);
    };

    const clearErr = () => {
      errEl.textContent = '';
    };

    bindPinFilter(secIn, () => mode === 'pin');
    bindPinFilter(confIn, () => mode === 'pin');
    bindPasswordToggle(eye1, secIn);
    bindPasswordToggle(eye2, confIn);

    nameIn.addEventListener('input', () => {
      updatePreview();
      clearErr();
    });
    secIn.addEventListener('input', clearErr);
    confIn.addEventListener('input', clearErr);

    ov.querySelectorAll('[data-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        avatarId = btn.dataset.avatar;
        ov.querySelectorAll('[data-avatar]').forEach((b) => b.classList.toggle('is-active', b.dataset.avatar === avatarId));
        updatePreview();
      });
    });

    ov.querySelectorAll('[data-cidx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        colorIdx = Number(btn.dataset.cidx);
        ov.querySelectorAll('[data-cidx]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.cidx) === colorIdx));
        updatePreview();
      });
    });

    ov.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        ov.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.mode === mode));
        const isPin = mode === 'pin';
        secLabel.textContent = isPin ? 'PIN（4〜6桁の数字）' : 'パスワード（4文字以上）';
        confLabel.textContent = isPin ? '確認用 PIN' : '確認用パスワード';
        secIn.value = '';
        confIn.value = '';
        secIn.type = 'password';
        confIn.type = 'password';
        eye1.textContent = '表示';
        eye2.textContent = '表示';
        eye1.hidden = isPin;
        eye2.hidden = isPin;
        secIn.classList.toggle('is-pin', isPin);
        confIn.classList.toggle('is-pin', isPin);
        secIn.classList.toggle('has-toggle', !isPin);
        confIn.classList.toggle('has-toggle', !isPin);
        secIn.setAttribute('inputmode', isPin ? 'numeric' : 'text');
        confIn.setAttribute('inputmode', isPin ? 'numeric' : 'text');
        secIn.maxLength = isPin ? 6 : 64;
        confIn.maxLength = isPin ? 6 : 64;
        secIn.placeholder = isPin ? '••••' : '4文字以上';
        confIn.placeholder = isPin ? '••••' : 'もう一度入力';
        clearErr();
      });
    });

    guestBtn.addEventListener('click', () => {
      if (submitting) return;
      const guestName = nameIn.value.trim() || 'ゲスト';
      const saved = saveAccount({
        name: guestName,
        avatarId,
        colorIdx,
        mode: 'guest',
        lockOnBoot: false,
        createdAt: Date.now(),
      });
      if (!saved) {
        errEl.textContent = 'ブラウザへの保存に失敗しました。容量やプライバシー設定を確認してください。';
        shakeCard(form);
        return;
      }
      hideOverlay();
      OS.notify('ようこそ！', `${guestName} として開始しました（「アカウント」からいつでもロック設定できます）`, { silent: true });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitting) return;
      const name = nameIn.value.trim();
      if (!name) {
        errEl.textContent = 'ユーザー名を入力してください。';
        shakeCard(form);
        return;
      }
      const msg = validateSecret(mode, secIn.value, confIn.value);
      if (msg) {
        errEl.textContent = msg;
        shakeCard(form);
        return;
      }
      submitting = true;
      submitBtn.disabled = true;
      guestBtn.disabled = true;
      try {
        const salt = makeSalt();
        const { algo, hash } = await hashSecret(secIn.value, salt);
        const saved = saveAccount({
          name,
          avatarId,
          colorIdx,
          mode,
          salt,
          algo,
          hash,
          lockOnBoot: true,
          createdAt: Date.now(),
        });
        if (!saved) {
          throw new Error('ブラウザへの保存に失敗しました。容量やプライバシー設定を確認してください。');
        }
        hideOverlay();
        OS.notify('ようこそ！', `${name} でサインインしました`, { silent: true });
      } catch (err) {
        errEl.textContent = err.message || '保存に失敗しました。';
        shakeCard(form);
      } finally {
        submitting = false;
        submitBtn.disabled = false;
        guestBtn.disabled = false;
      }
    });

    setTimeout(() => nameIn.focus(), 40);
  }

  // ===== ログイン（ロック解除）画面 =====
  function showLoginScreen() {
    const acc = getAccount();
    if (!acc) {
      showSetupScreen();
      return;
    }

    const ov = ensureOverlay();

    // ゲストモード時のロック画面（クリックで即解除）
    if (acc.mode === 'guest') {
      ov.innerHTML = `
        ${clockHtml()}
        <div class="ya-card">
          <div class="ya-head">
            <div class="ya-avatar" style="background:${colorValue(acc.colorIdx)}">${esc(avatarText(acc.name, acc.avatarId))}</div>
            <h2>${esc(acc.name)}</h2>
            <p>ゲストモード（PIN／パスワード未設定）</p>
          </div>
          <button type="button" class="ya-btn is-primary" id="ya-guest-unlock">ロック解除</button>
          <button type="button" class="ya-btn" id="ya-guest-setup">PIN／パスワードを設定する</button>
        </div>
      `;
      const unlockBtn = ov.querySelector('#ya-guest-unlock');
      unlockBtn.addEventListener('click', () => hideOverlay());
      ov.querySelector('#ya-guest-setup').addEventListener('click', () => {
        hideOverlay();
        if (typeof OS.openApp === 'function') OS.openApp('account');
      });
      setTimeout(() => unlockBtn.focus(), 40);
      return;
    }

    const isPin = acc.mode === 'pin';
    let resetArmed = false;
    let resetTimer = null;
    let submitting = false;

    screenCleanup = () => {
      if (resetTimer) {
        clearTimeout(resetTimer);
        resetTimer = null;
      }
    };

    ov.innerHTML = `
      ${clockHtml()}
      <form class="ya-card" id="ya-login-form" autocomplete="off">
        <div class="ya-head">
          <div class="ya-avatar" style="background:${colorValue(acc.colorIdx)}">${esc(avatarText(acc.name, acc.avatarId))}</div>
          <h2>${esc(acc.name)}</h2>
          <p>${isPin ? 'PIN（4〜6桁）を入力してロック解除' : 'パスワードを入力してロック解除'}</p>
        </div>

        <div class="ya-input-wrap">
          <input
            id="ya-login-input"
            class="ya-input ${isPin ? 'is-pin' : 'has-toggle'}"
            type="password"
            inputmode="${isPin ? 'numeric' : 'text'}"
            maxlength="${isPin ? 6 : 64}"
            placeholder="${isPin ? '••••' : 'パスワード'}"
            autocomplete="current-password"
            required
          />
          ${isPin ? '' : '<button type="button" class="ya-eye-btn" id="ya-toggle-vis">表示</button>'}
        </div>

        ${
          isPin
            ? `<div class="ya-keypad">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="ya-key" data-num="${n}">${n}</button>`).join('')}
                <button type="button" class="ya-key is-sub" data-kp="clear">クリア</button>
                <button type="button" class="ya-key" data-num="0">0</button>
                <button type="button" class="ya-key is-sub" data-kp="back">⌫</button>
              </div>`
            : ''
        }

        <div class="ya-error" id="ya-login-err"></div>
        <button type="submit" class="ya-btn is-primary" id="ya-login-submit">ロック解除</button>
        <button type="button" class="ya-foot-link" id="ya-forgot-btn">${isPin ? 'PIN' : 'パスワード'}を忘れた場合（アカウント初期化）</button>
      </form>
    `;

    const form = ov.querySelector('#ya-login-form');
    const input = ov.querySelector('#ya-login-input');
    const submitBtn = ov.querySelector('#ya-login-submit');
    const errEl = ov.querySelector('#ya-login-err');
    const forgotBtn = ov.querySelector('#ya-forgot-btn');

    bindPinFilter(input, () => isPin);
    bindPasswordToggle(ov.querySelector('#ya-toggle-vis'), input);
    input.addEventListener('input', () => {
      errEl.textContent = '';
    });

    ov.querySelectorAll('[data-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (input.value.length < 6) {
          input.value += btn.dataset.num;
          errEl.textContent = '';
        }
        input.focus();
      });
    });

    ov.querySelector('[data-kp="clear"]')?.addEventListener('click', () => {
      input.value = '';
      errEl.textContent = '';
      input.focus();
    });

    ov.querySelector('[data-kp="back"]')?.addEventListener('click', () => {
      input.value = input.value.slice(0, -1);
      errEl.textContent = '';
      input.focus();
    });

    forgotBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        forgotBtn.textContent = 'もう一度押すとアカウントだけ初期化します（メモ等は残ります）';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetArmed = false;
          forgotBtn.textContent = `${isPin ? 'PIN' : 'パスワード'}を忘れた場合（アカウント初期化）`;
        }, 4500);
        return;
      }
      clearTimeout(resetTimer);
      OS.storage.remove(STORAGE_KEY);
      showSetupScreen();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitting) return;
      const val = input.value;
      if (!val) return;
      submitting = true;
      submitBtn.disabled = true;
      try {
        const { hash } = await hashSecret(val, acc.salt, acc.algo);
        if (hash === acc.hash) {
          hideOverlay();
        } else {
          errEl.textContent = isPin ? 'PIN が違います。' : 'パスワードが違います。';
          input.value = '';
          shakeCard(form);
          input.focus();
        }
      } catch (err) {
        errEl.textContent = err.message || '認証エラーが発生しました。';
        shakeCard(form);
      } finally {
        submitting = false;
        submitBtn.disabled = false;
      }
    });

    setTimeout(() => input.focus(), 40);
  }

  // ===== OS.lock() / OS.unlock() をログイン画面に接続 =====
  OS.lock = () => showLoginScreen();
  OS.unlock = () => {
    if (origUnlock) origUnlock();
    const acc = getAccount();
    if (acc && acc.mode === 'guest') {
      hideOverlay();
    }
  };

  // ロック中に背面アプリ（電卓・2048等）へのキーボード漏れをブロック
  document.addEventListener(
    'keydown',
    (e) => {
      if (!isLocked) return;
      if (!overlayEl || !overlayEl.contains(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Tab' && overlayEl) {
          overlayEl.querySelector('input, button')?.focus();
        }
      }
    },
    true
  );

  // ===== 「アカウント」設定アプリを登録 =====
  OS.registerApp({
    id: 'account',
    title: 'アカウント',
    description: 'ユーザー名・アバター・PIN／パスワード・ロック設定',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #7c3aed)',
    width: 470,
    height: 540,
    minWidth: 360,
    minHeight: 400,
    order: 90,
    onOpen(body, ctx) {
      injectStyle();
      let confirmReset = false;
      let resetTimer = null;

      function render(flashSecMsg = '') {
        const acc = getAccount();
        confirmReset = false;
        clearTimeout(resetTimer);

        if (!acc) {
          body.innerHTML = `
            <div class="yacc-app">
              <div class="yacc-card">
                <h3>アカウント未設定</h3>
                <button type="button" class="yacc-btn is-primary" id="yacc-setup-now">今すぐセットアップ</button>
              </div>
            </div>`;
          body.querySelector('#yacc-setup-now').addEventListener('click', showSetupScreen);
          return;
        }

        const isGuest = acc.mode === 'guest';
        const isPin = acc.mode === 'pin';
        const authLabel = isGuest ? 'ゲストモード（ロックなし）' : isPin ? '数字 PIN 認証' : 'パスワード認証';
        const createdText = acc.createdAt
          ? new Date(acc.createdAt).toLocaleDateString('ja-JP')
          : '不明';
        let nextMode = isGuest ? 'pin' : acc.mode;

        body.innerHTML = `
          <div class="yacc-app">
            <div class="yacc-card">
              <div class="yacc-profile">
                <div class="ya-avatar is-sm" id="yacc-avatar-prev" style="background:${colorValue(acc.colorIdx)}">${esc(avatarText(acc.name, acc.avatarId))}</div>
                <div style="flex:1;min-width:140px">
                  <strong id="yacc-profile-name">${esc(acc.name)}</strong>
                  <small>${esc(authLabel)} • 作成日 ${esc(createdText)}</small>
                </div>
                <button type="button" class="yacc-btn is-primary" id="yacc-lock-now">今すぐロック</button>
              </div>
            </div>

            <div class="yacc-card">
              <h3>プロフィール編集</h3>
              <input id="yacc-name" class="yacc-input" type="text" maxlength="24" value="${esc(acc.name)}" autocomplete="off" />
              <div class="ya-picker-row" style="justify-content:flex-start">
                ${AVATARS.map(
                  (a) => `<button type="button" class="yacc-pick-avatar ${a.id === acc.avatarId ? 'is-active' : ''}" data-a="${a.id}" title="${esc(a.label)}" aria-label="${esc(a.label)}">${a.icon || esc(initialOf(acc.name))}</button>`
                ).join('')}
              </div>
              <div class="ya-picker-row" style="justify-content:flex-start">
                ${COLORS.map(
                  (c, i) => `<button type="button" class="ya-pick-color ${i === Math.floor(Number(acc.colorIdx) || 0) % COLORS.length ? 'is-active' : ''}" data-c="${i}" style="background:${c.value}" title="${esc(c.label)}" aria-label="${esc(c.label)}"></button>`
                ).join('')}
              </div>
              <div class="yacc-row">
                <span class="yacc-msg" id="yacc-prof-msg"></span>
                <button type="button" class="yacc-btn is-primary" id="yacc-prof-save">保存</button>
              </div>
            </div>

            <div class="yacc-card">
              <h3>ログイン設定</h3>
              ${
                isGuest
                  ? '<div class="yacc-hint">ゲストモード中は起動時にロック画面を表示しません。下のフォームで PIN／パスワードを設定すると、起動時ロックを有効にできます。</div>'
                  : `<div class="yacc-row">
                      <span style="font-size:12px">起動時（リロード時）に毎回ロック画面を出す</span>
                      <button type="button" class="yacc-btn ${acc.lockOnBoot !== false ? 'is-primary' : ''}" id="yacc-boot-toggle">
                        ${acc.lockOnBoot !== false ? 'ON' : 'OFF'}
                      </button>
                    </div>`
              }
            </div>

            <form class="yacc-card" id="yacc-sec-form" autocomplete="off">
              <h3>${isGuest ? 'PIN／パスワードを設定' : `${isPin ? 'PIN' : 'パスワード'}の変更`}</h3>
              ${
                isGuest
                  ? ''
                  : `<input id="yacc-cur" class="yacc-input" type="password" inputmode="${isPin ? 'numeric' : 'text'}" maxlength="${isPin ? 6 : 64}" placeholder="現在の${isPin ? 'PIN' : 'パスワード'}" autocomplete="current-password" required />`
              }
              <div class="yacc-seg" role="group" aria-label="新しい認証方式">
                <button type="button" class="yacc-seg-btn ${nextMode === 'pin' ? 'is-active' : ''}" data-nm="pin">数字 PIN</button>
                <button type="button" class="yacc-seg-btn ${nextMode === 'password' ? 'is-active' : ''}" data-nm="password">パスワード</button>
              </div>
              <input id="yacc-new" class="yacc-input" type="password" autocomplete="new-password" required />
              <input id="yacc-conf" class="yacc-input" type="password" autocomplete="new-password" required />
              <div class="yacc-row">
                <span class="yacc-msg ${flashSecMsg ? 'is-ok' : ''}" id="yacc-sec-msg">${esc(flashSecMsg)}</span>
                <button type="submit" class="yacc-btn is-primary" id="yacc-sec-submit">${isGuest ? '設定する' : '更新する'}</button>
              </div>
            </form>

            <div class="yacc-card">
              <div class="yacc-row">
                <div style="font-size:12px;color:var(--text-muted)">
                  アカウントのみ初期化します（メモや設定は残ります）
                </div>
                <button type="button" class="yacc-btn is-danger" id="yacc-reset">初期化</button>
              </div>
            </div>
          </div>
        `;

        let editAvatar = acc.avatarId || 'initial';
        let editColor = Number.isFinite(Number(acc.colorIdx)) && Number(acc.colorIdx) >= 0
          ? Math.floor(Number(acc.colorIdx)) % COLORS.length
          : 0;
        let secSubmitting = false;

        const nameIn = body.querySelector('#yacc-name');
        const profileNameEl = body.querySelector('#yacc-profile-name');
        const prevEl = body.querySelector('#yacc-avatar-prev');
        const initialBtn = body.querySelector('[data-a="initial"]');
        const profMsg = body.querySelector('#yacc-prof-msg');
        const secMsg = body.querySelector('#yacc-sec-msg');
        const secSubmitBtn = body.querySelector('#yacc-sec-submit');
        const curIn = body.querySelector('#yacc-cur');
        const newIn = body.querySelector('#yacc-new');
        const confIn = body.querySelector('#yacc-conf');
        const resetBtn = body.querySelector('#yacc-reset');

        const syncPrev = () => {
          const curName = nameIn.value || acc.name;
          if (initialBtn) initialBtn.textContent = initialOf(curName);
          prevEl.textContent = avatarText(curName, editAvatar);
          prevEl.style.background = colorValue(editColor);
        };

        const syncNewFields = (clearValues = false) => {
          const targetPin = nextMode === 'pin';
          newIn.placeholder = targetPin ? '新しい PIN（4〜6桁の数字）' : '新しいパスワード（4文字以上）';
          confIn.placeholder = targetPin ? '確認用 PIN（もう一度入力）' : '確認用パスワード（もう一度入力）';
          newIn.setAttribute('inputmode', targetPin ? 'numeric' : 'text');
          confIn.setAttribute('inputmode', targetPin ? 'numeric' : 'text');
          newIn.maxLength = targetPin ? 6 : 64;
          confIn.maxLength = targetPin ? 6 : 64;
          if (clearValues) {
            newIn.value = '';
            confIn.value = '';
            secMsg.textContent = '';
          }
        };
        syncNewFields(false);

        if (curIn) bindPinFilter(curIn, () => isPin);
        bindPinFilter(newIn, () => nextMode === 'pin');
        bindPinFilter(confIn, () => nextMode === 'pin');

        nameIn.addEventListener('input', () => {
          syncPrev();
          profMsg.textContent = '';
        });

        body.querySelectorAll('[data-a]').forEach((b) => {
          b.addEventListener('click', () => {
            editAvatar = b.dataset.a;
            body.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('is-active', x.dataset.a === editAvatar));
            syncPrev();
          });
        });

        body.querySelectorAll('[data-c]').forEach((b) => {
          b.addEventListener('click', () => {
            editColor = Number(b.dataset.c);
            body.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('is-active', Number(x.dataset.c) === editColor));
            syncPrev();
          });
        });

        body.querySelector('#yacc-lock-now').addEventListener('click', () => showLoginScreen());

        body.querySelector('#yacc-prof-save').addEventListener('click', () => {
          const nextName = nameIn.value.trim();
          if (!nextName) {
            profMsg.className = 'yacc-msg';
            profMsg.textContent = 'ユーザー名を入力してください。';
            return;
          }
          const latest = getAccount();
          if (!latest) return;
          const nextAcc = {
            ...latest,
            name: nextName,
            avatarId: editAvatar,
            colorIdx: editColor,
          };
          if (!saveAccount(nextAcc)) {
            profMsg.className = 'yacc-msg';
            profMsg.textContent = '保存に失敗しました。容量を確認してください。';
            return;
          }
          profileNameEl.textContent = nextName;
          prevEl.textContent = avatarText(nextName, editAvatar);
          prevEl.style.background = colorValue(editColor);
          if (initialBtn) initialBtn.textContent = initialOf(nextName);
          profMsg.className = 'yacc-msg is-ok';
          profMsg.textContent = '保存しました';
          OS.notify('保存しました', 'プロフィールを更新しました', { silent: true });
        });

        const bootBtn = body.querySelector('#yacc-boot-toggle');
        if (bootBtn) {
          bootBtn.addEventListener('click', () => {
            const latest = getAccount();
            if (!latest || latest.mode === 'guest') return;
            const nextAcc = { ...latest, lockOnBoot: latest.lockOnBoot === false };
            if (!saveAccount(nextAcc)) {
              OS.notify('保存に失敗しました', 'ブラウザの保存容量を確認してください', { silent: true });
              return;
            }
            const enabled = nextAcc.lockOnBoot !== false;
            bootBtn.classList.toggle('is-primary', enabled);
            bootBtn.textContent = enabled ? 'ON' : 'OFF';
          });
        }

        body.querySelectorAll('[data-nm]').forEach((b) => {
          b.addEventListener('click', () => {
            if (nextMode === b.dataset.nm) return;
            nextMode = b.dataset.nm;
            body.querySelectorAll('[data-nm]').forEach((x) => {
              x.classList.toggle('is-active', x.dataset.nm === nextMode);
            });
            syncNewFields(true);
          });
        });

        body.querySelector('#yacc-sec-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          if (secSubmitting) return;
          const latest = getAccount();
          if (!latest) return;
          const newVal = newIn.value;
          const confVal = confIn.value;
          secSubmitting = true;
          secSubmitBtn.disabled = true;
          try {
            if (latest.mode !== 'guest') {
              const curVal = curIn ? curIn.value : '';
              const curCheck = await hashSecret(curVal, latest.salt, latest.algo);
              if (curCheck.hash !== latest.hash) {
                secMsg.className = 'yacc-msg';
                secMsg.textContent = '現在の認証情報が一致しません。';
                return;
              }
            }
            const err = validateSecret(nextMode, newVal, confVal);
            if (err) {
              secMsg.className = 'yacc-msg';
              secMsg.textContent = err;
              return;
            }
            const salt = makeSalt();
            const nextHash = await hashSecret(newVal, salt);
            const nextAcc = {
              ...latest,
              mode: nextMode,
              salt,
              algo: nextHash.algo,
              hash: nextHash.hash,
              lockOnBoot: latest.mode === 'guest' ? true : latest.lockOnBoot !== false,
            };
            if (!saveAccount(nextAcc)) {
              throw new Error('保存に失敗しました。ブラウザの保存容量を確認してください。');
            }
            const label = nextMode === 'pin' ? 'PIN' : 'パスワード';
            const doneText = latest.mode === 'guest' ? `${label}を設定しました` : `${label}を更新しました`;
            render(doneText);
            OS.notify('更新しました', doneText, { silent: true });
          } catch (err) {
            secMsg.className = 'yacc-msg';
            secMsg.textContent = err.message || '更新に失敗しました。';
          } finally {
            secSubmitting = false;
            secSubmitBtn.disabled = false;
          }
        });

        resetBtn.addEventListener('click', () => {
          if (!confirmReset) {
            confirmReset = true;
            resetBtn.classList.remove('is-danger');
            resetBtn.classList.add('is-confirm');
            resetBtn.textContent = '本当に初期化？';
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
              confirmReset = false;
              resetBtn.classList.remove('is-confirm');
              resetBtn.classList.add('is-danger');
              resetBtn.textContent = '初期化';
            }, 4000);
            return;
          }
          clearTimeout(resetTimer);
          OS.storage.remove(STORAGE_KEY);
          if (typeof OS.closeApp === 'function') OS.closeApp('account');
          showSetupScreen();
        });
      }

      ctx?.onClose?.(() => clearTimeout(resetTimer));
      render();
    },
  });

  // ===== 起動時チェック =====
  function bootAuth() {
    const acc = getAccount();
    if (!acc) {
      showSetupScreen();
    } else if (acc.mode !== 'guest' && acc.lockOnBoot !== false) {
      showLoginScreen();
    }
  }

  if (document.body) {
    bootAuth();
  } else {
    document.addEventListener('DOMContentLoaded', bootAuth, { once: true });
  }
})();