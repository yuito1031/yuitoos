/* ===== YuitoOS Core/Store App: YuiAuth (Google Account & App Permission Manager) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuiauth';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiauth_system_data';
  const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
  const GIS_LOAD_TIMEOUT_MS = 10000;
  const PROFILE_TIMEOUT_MS = 8000;
  const REVOKE_TIMEOUT_MS = 4000;

  // Google OAuth 2.0 スコープ + YuitoOS 内部権限の定義
  const SCOPE_CATALOG = {
    'openid': {
      label: 'Googleアカウントでログイン',
      desc: 'このアプリとGoogleアカウントを安全に関連付けます。',
      googleScope: 'openid',
      group: 'google-basic',
      sensitive: false,
      icon: '🔑',
    },
    'profile': {
      label: '基本プロフィール（名前・アイコン）',
      desc: '公開されている名前とプロフィール画像を表示します。',
      googleScope: 'https://www.googleapis.com/auth/userinfo.profile',
      group: 'google-basic',
      sensitive: false,
      icon: '👤',
    },
    'email': {
      label: 'メールアドレスの閲覧',
      desc: 'Googleアカウントのプライマリメールアドレスを確認します。',
      googleScope: 'https://www.googleapis.com/auth/userinfo.email',
      group: 'google-basic',
      sensitive: false,
      icon: '✉️',
    },
    'drive.file': {
      label: 'Googleドライブ（このアプリが作成・開いたファイル）',
      desc: 'アプリが作成した設定や保存ファイルの読み書きを行います。',
      googleScope: 'https://www.googleapis.com/auth/drive.file',
      group: 'google-api',
      sensitive: true,
      icon: '📁',
    },
    'calendar.readonly': {
      label: 'Googleカレンダーの予定閲覧',
      desc: '予定の一覧を読み取って表示・リマインドに利用します（編集不可）。',
      googleScope: 'https://www.googleapis.com/auth/calendar.readonly',
      group: 'google-api',
      sensitive: true,
      icon: '📅',
    },
    'gmail.readonly': {
      label: 'Gmailメッセージの閲覧',
      desc: 'メールの件名や本文を読み取って要約・通知に利用します（送信・削除不可）。',
      googleScope: 'https://www.googleapis.com/auth/gmail.readonly',
      group: 'google-api',
      sensitive: true,
      icon: '📨',
    },
    'os.network': {
      label: 'インターネット通信',
      desc: '外部APIやニュース・検索サイトへ接続して最新情報を取得します。',
      googleScope: null,
      group: 'os',
      sensitive: false,
      icon: '🌐',
    },
    'os.notify': {
      label: 'YuitoOS 通知の表示',
      desc: 'バックグラウンド処理や更新情報をデスクトップ通知で知らせます。',
      googleScope: null,
      group: 'os',
      sensitive: false,
      icon: '🔔',
    },
  };

  const DEFAULT_LOCAL_ACCOUNT = {
    id: 'local_google_demo',
    provider: 'local',
    name: 'Yuito Demo',
    email: 'yuito.demo@example.com',
    picture: '',
  };

  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  // アクセストークンはセキュリティのため永続ストレージに保存せずメモリのみ保持
  let liveAccessToken = null;
  let liveTokenExpiresAt = 0;
  let gisLoadPromise = null;
  let consentQueue = Promise.resolve();

  const esc = (s) => {
    if (typeof OS !== 'undefined' && OS?.utils?.escapeHtml) {
      return OS.utils.escapeHtml(String(s ?? ''));
    }
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function isSafeKey(key) {
    return typeof key === 'string' && key.trim().length > 0 && !FORBIDDEN_KEYS.has(key);
  }

  function hasOwn(obj, key) {
    return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isSafeHttpUrl(str) {
    if (typeof str !== 'string') return false;
    return /^https?:\/\/[^\s"'<>]+$/i.test(str.trim());
  }

  function sanitizeIconHtml(rawIcon) {
    const str = String(rawIcon || '').trim();
    if (!str) return '📦';
    if (!/^<svg[\s>]/i.test(str)) return esc(str);
    try {
      const doc = new DOMParser().parseFromString(str, 'image/svg+xml');
      const svg = doc.documentElement;
      if (!svg || svg.tagName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
        return '📦';
      }
      const allowedTags = new Set([
        'svg',
        'path',
        'circle',
        'rect',
        'line',
        'polyline',
        'polygon',
        'ellipse',
        'g',
        'defs',
        'lineargradient',
        'radialgradient',
        'stop',
      ]);
      const stripUnsafeAttrs = (el) => {
        for (const attr of [...el.attributes]) {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim();
          if (
            name.startsWith('on') ||
            name === 'href' ||
            name === 'xlink:href' ||
            /javascript:|data:/i.test(val)
          ) {
            el.removeAttribute(attr.name);
          }
        }
      };
      const walk = (node) => {
        for (const child of [...node.children]) {
          if (!allowedTags.has(child.tagName.toLowerCase())) {
            child.remove();
            continue;
          }
          stripUnsafeAttrs(child);
          walk(child);
        }
      };
      stripUnsafeAttrs(svg);
      walk(svg);
      return svg.outerHTML;
    } catch {
      return '📦';
    }
  }

  function decisionBadge(decision) {
    const d = String(decision || '');
    if (d === 'allow') return { text: '全件許可', cls: 'is-allow' };
    if (d === 'partial') return { text: '一部許可', cls: 'is-partial' };
    if (d === 'deny') return { text: '拒否（制限）', cls: 'is-deny' };
    if (d === 'revoked') return { text: '連携解除', cls: 'is-deny' };
    return { text: d || '記録', cls: '' };
  }

  function safeStorageGet(key, fallback) {
    try {
      if (typeof OS !== 'undefined' && OS?.storage?.get) {
        const val = OS.storage.get(key, fallback);
        return val === undefined ? fallback : val;
      }
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (typeof OS !== 'undefined' && OS?.storage?.set) {
        const res = OS.storage.set(key, value);
        return res !== false;
      }
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function safeNotify(title, msg = '') {
    if (typeof OS !== 'undefined' && typeof OS.notify === 'function') {
      OS.notify(title, msg, { silent: true });
    }
  }

  function normalizeScopes(scopes) {
    const list = Array.isArray(scopes) ? scopes : [];
    const unique = [...new Set(list.filter((s) => hasOwn(SCOPE_CATALOG, s)))];
    return unique.length ? unique : ['openid', 'profile', 'email'];
  }

  function sanitizeScopeList(scopes) {
    if (!Array.isArray(scopes)) return [];
    return [...new Set(scopes.filter((s) => hasOwn(SCOPE_CATALOG, s)))];
  }

  function sanitizeAccount(raw) {
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_LOCAL_ACCOUNT };
    const provider = raw.provider === 'google' ? 'google' : 'local';
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : DEFAULT_LOCAL_ACCOUNT.id,
      provider,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : DEFAULT_LOCAL_ACCOUNT.name,
      email: typeof raw.email === 'string' ? raw.email.trim() : DEFAULT_LOCAL_ACCOUNT.email,
      picture: isSafeHttpUrl(raw.picture) ? raw.picture.trim() : '',
    };
  }

  function loadStore() {
    const raw = safeStorageGet(STORAGE_KEY, null);
    const grants = {};
    if (raw?.grants && typeof raw.grants === 'object' && !Array.isArray(raw.grants)) {
      for (const [k, g] of Object.entries(raw.grants)) {
        if (!isSafeKey(k) || !g || typeof g !== 'object') continue;
        const requestedScopes = sanitizeScopeList(g.requestedScopes);
        const grantedScopes = sanitizeScopeList(g.grantedScopes);
        const mergedRequested = [...new Set([...requestedScopes, ...grantedScopes])];
        const deniedScopes = mergedRequested.filter((s) => !grantedScopes.includes(s));
        const decision =
          grantedScopes.length === 0 ? 'deny' : deniedScopes.length === 0 ? 'allow' : 'partial';
        grants[k] = {
          appId: k,
          title: typeof g.title === 'string' && g.title.trim() ? g.title.trim() : k,
          requestedScopes: mergedRequested.length ? mergedRequested : ['openid', 'profile', 'email'],
          grantedScopes,
          deniedScopes,
          decision,
          accountEmail: typeof g.accountEmail === 'string' ? g.accountEmail : '',
          updatedAt: typeof g.updatedAt === 'string' ? g.updatedAt : '',
        };
      }
    }

    const auditLogs = Array.isArray(raw?.auditLogs)
      ? raw.auditLogs
          .filter((entry) => entry && typeof entry === 'object')
          .slice(0, 60)
          .map((entry) => ({
            id: typeof entry.id === 'string' ? entry.id : `log_${Math.random().toString(36).slice(2, 8)}`,
            at: typeof entry.at === 'string' ? entry.at : '',
            appId: typeof entry.appId === 'string' ? entry.appId : '',
            appTitle: typeof entry.appTitle === 'string' ? entry.appTitle : '',
            decision: typeof entry.decision === 'string' ? entry.decision : '',
            grantedCount: Number.isFinite(Number(entry.grantedCount)) ? Number(entry.grantedCount) : 0,
            deniedCount: Number.isFinite(Number(entry.deniedCount)) ? Number(entry.deniedCount) : 0,
          }))
      : [];

    return {
      mode: raw?.mode === 'google' ? 'google' : 'local', // 'local' | 'google'
      clientId: typeof raw?.clientId === 'string' ? raw.clientId.trim() : '',
      account: sanitizeAccount(raw?.account),
      grants,
      auditLogs,
    };
  }

  function saveStore(store) {
    return safeStorageSet(STORAGE_KEY, store);
  }

  function addAudit(store, entry) {
    store.auditLogs.unshift({
      id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      at: new Date().toLocaleString('ja-JP'),
      ...entry,
    });
    store.auditLogs = store.auditLogs.slice(0, 60);
  }

  function emitUpdate(detail = {}) {
    window.dispatchEvent(new CustomEvent('yui:auth-updated', { detail }));
  }

  function isLiveTokenValid() {
    return Boolean(liveAccessToken) && Date.now() < liveTokenExpiresAt - 15000;
  }

  // =========================================================================
  // 1. Google Identity Services (GIS) ローダー & OAuth 2.0 トークン取得
  // =========================================================================
  function loadGisLibrary() {
    if (window.google?.accounts?.oauth2) {
      return Promise.resolve();
    }
    if (gisLoadPromise) return gisLoadPromise;

    gisLoadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
      if (existing && existing.dataset.yauGisState === 'error') {
        existing.remove();
      }
      let script = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
      let done = false;

      const finishOk = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (window.google?.accounts?.oauth2) {
          if (script) script.dataset.yauGisState = 'loaded';
          resolve();
        } else {
          gisLoadPromise = null;
          reject(new Error('Google認証ライブラリの初期化を確認できませんでした。'));
        }
      };

      const finishErr = (msg) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (script) {
          script.dataset.yauGisState = 'error';
          script.remove();
        }
        gisLoadPromise = null;
        reject(new Error(msg));
      };

      const timer = setTimeout(() => {
        finishErr('Google認証ライブラリの読み込みがタイムアウトしました。');
      }, GIS_LOAD_TIMEOUT_MS);

      if (script) {
        if (script.dataset.yauGisState === 'loaded') {
          finishOk();
          return;
        }
        script.addEventListener('load', finishOk, { once: true });
        script.addEventListener(
          'error',
          () => finishErr('Google認証ライブラリの読み込みに失敗しました。'),
          { once: true }
        );
        return;
      }

      script = document.createElement('script');
      script.src = GIS_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.dataset.yauGisState = 'loading';
      script.onload = finishOk;
      script.onerror = () =>
        finishErr('Google認証ライブラリ（gsi/client）を読み込めませんでした。通信環境を確認してください。');
      document.head.appendChild(script);
    });
    return gisLoadPromise;
  }

  function preloadGisIfConfigured() {
    const store = loadStore();
    if (store.mode === 'google' && store.clientId.trim()) {
      loadGisLibrary().catch(() => {});
    }
  }

  async function fetchGoogleUserProfile(accessToken) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), PROFILE_TIMEOUT_MS) : null;
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return {
        id: data.sub || 'google_user',
        provider: 'google',
        name: data.name || data.given_name || 'Google ユーザー',
        email: data.email || '',
        picture: isSafeHttpUrl(data.picture) ? data.picture : '',
      };
    } catch {
      return null;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  // ユーザークリックイベント内から同期的に requestAccessToken() を呼べる設計
  function requestRealGoogleToken(clientId, requestedScopeKeys, onSuccess, onError) {
    if (!window.google?.accounts?.oauth2) {
      loadGisLibrary().catch(() => {});
      onError(new Error('Google認証ライブラリを読み込み中です。数秒後にもう一度押してください。'));
      return;
    }
    const scopeMap = requestedScopeKeys
      .map((k) => ({ key: k, url: SCOPE_CATALOG[k]?.googleScope }))
      .filter((x) => x.url);

    if (!scopeMap.length) {
      onSuccess({ grantedKeys: [], accessToken: null, profile: null });
      return;
    }

    const scopeStr = [...new Set(scopeMap.map((x) => x.url))].join(' ');
    let finished = false;
    const succeed = (payload) => {
      if (finished) return;
      finished = true;
      onSuccess(payload);
    };
    const fail = (err) => {
      if (finished) return;
      finished = true;
      onError(err);
    };

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: scopeStr,
        prompt: 'consent',
        callback: async (tokenResponse) => {
          if (finished) return;
          if (!tokenResponse || tokenResponse.error) {
            fail(new Error(tokenResponse?.error_description || tokenResponse?.error || 'Google認証がキャンセルされました'));
            return;
          }
          const grantedKeys = scopeMap
            .filter((x) => window.google.accounts.oauth2.hasGrantedAllScopes(tokenResponse, x.url))
            .map((x) => x.key);

          liveAccessToken = tokenResponse.access_token || null;
          const expiresInSec = Number(tokenResponse.expires_in) || 3600;
          liveTokenExpiresAt = Date.now() + expiresInSec * 1000;

          let profile = null;
          if (
            liveAccessToken &&
            (grantedKeys.includes('profile') || grantedKeys.includes('email') || grantedKeys.includes('openid'))
          ) {
            profile = await fetchGoogleUserProfile(liveAccessToken);
          }

          succeed({ grantedKeys, accessToken: liveAccessToken, profile });
        },
        error_callback: (err) => {
          fail(new Error(err?.message || 'ポップアップが閉じられたか、ブロックされました。'));
        },
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      fail(err instanceof Error ? err : new Error('Google認証の開始に失敗しました。'));
    }
  }

  function revokeLiveGoogleToken() {
    return new Promise((resolve) => {
      if (!liveAccessToken || !window.google?.accounts?.oauth2?.revoke) {
        liveAccessToken = null;
        liveTokenExpiresAt = 0;
        resolve({ successful: true, localOnly: true });
        return;
      }
      const token = liveAccessToken;
      liveAccessToken = null;
      liveTokenExpiresAt = 0;
      let done = false;
      const finish = (resp) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(resp);
      };
      const timer = setTimeout(() => finish({ successful: true, timedOut: true }), REVOKE_TIMEOUT_MS);
      try {
        window.google.accounts.oauth2.revoke(token, (resp) => {
          finish(resp || { successful: true });
        });
      } catch {
        finish({ successful: false });
      }
    });
  }

  // =========================================================================
  // 2. スタイル注入（モーダル＆管理アプリ共通）
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yau-overlay, .yau-overlay *,
      .yau-app, .yau-app * {
        box-sizing: border-box;
      }
      .yau-overlay [hidden],
      .yau-app [hidden] {
        display: none !important;
      }
      .yau-btn,
      .yau-tab,
      .yau-field {
        font-family: inherit;
      }
      .yau-btn:focus-visible,
      .yau-tab:focus-visible,
      .yau-field:focus-visible,
      .yau-scope-item input:focus-visible,
      .yau-switch-row input:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 1px;
      }
      /* Consent Modal */
      .yau-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: rgba(2, 6, 23, 0.72);
        backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: inherit;
      }
      .yau-dialog {
        width: min(460px, 100%);
        max-height: 92vh;
        overflow-y: auto;
        border-radius: 18px;
        background: var(--tile-bg, #111827);
        color: var(--text, #f8fafc);
        border: 1px solid var(--border-strong, rgba(255,255,255,0.16));
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        font-size: 12.5px;
      }
      .yau-g-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(59, 130, 246, 0.14);
        color: #60a5fa;
        width: fit-content;
      }
      .yau-app-head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .yau-app-ico {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        background: linear-gradient(135deg, #4285f4, #34a853);
        font-size: 22px;
      }
      .yau-app-ico svg {
        width: 24px;
        height: 24px;
      }
      .yau-acct-box {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(255,255,255,0.12));
        background: var(--input-bg, rgba(255,255,255,0.04));
      }
      .yau-avatar {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        object-fit: cover;
        background: linear-gradient(135deg, #4285f4, #ea4335);
        color: #fff;
        font-weight: 900;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .yau-scope-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .yau-scope-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 11px;
        border: 1px solid var(--border, rgba(255,255,255,0.12));
        background: var(--input-bg, rgba(255,255,255,0.03));
        cursor: pointer;
        transition: border-color 0.12s ease;
      }
      .yau-scope-item:hover {
        border-color: #4285f4;
      }
      .yau-scope-item input[type="checkbox"] {
        margin-top: 2px;
        width: 16px;
        height: 16px;
        accent-color: #3b82f6;
        cursor: pointer;
        flex-shrink: 0;
      }
      .yau-warn-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.18);
        color: #fbbf24;
        margin-left: 5px;
      }
      .yau-status-pill {
        display: inline-flex;
        align-items: center;
        font-size: 10px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.16);
        color: var(--text-muted);
        white-space: nowrap;
      }
      .yau-status-pill.is-allow {
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
      }
      .yau-status-pill.is-partial {
        background: rgba(245, 158, 11, 0.18);
        color: #fbbf24;
      }
      .yau-status-pill.is-deny {
        background: rgba(239, 68, 68, 0.18);
        color: #f87171;
      }
      .yau-err {
        padding: 8px 10px;
        border-radius: 9px;
        background: rgba(239, 68, 68, 0.15);
        border: 1px solid rgba(239, 68, 68, 0.35);
        color: #fca5a5;
        font-size: 11.5px;
      }
      .yau-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        flex-wrap: wrap;
        margin-top: 2px;
      }
      .yau-btn {
        border: 1px solid var(--border, rgba(255,255,255,0.15));
        border-radius: 10px;
        background: var(--input-bg, rgba(255,255,255,0.06));
        color: var(--text, #f8fafc);
        padding: 7px 13px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .yau-btn:hover:not(:disabled) { background: var(--hover, rgba(255,255,255,0.12)); }
      .yau-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .yau-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #2563eb, #0ea5e9);
        color: #ffffff;
      }
      .yau-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yau-btn.is-danger {
        border-color: rgba(239, 68, 68, 0.4);
        color: #f87171;
        background: rgba(239, 68, 68, 0.1);
      }

      /* 管理アプリ UI */
      .yau-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        container-type: inline-size;
        container-name: yau;
      }
      .yau-top {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 15px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yau-tabs {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yau-tab {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .yau-tab:hover { background: var(--hover); color: var(--text); }
      .yau-tab.is-active { background: rgba(59, 130, 246, 0.18); color: #60a5fa; }
      .yau-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .yau-card {
        min-width: 0;
        padding: 14px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        flex-shrink: 0;
      }
      .yau-field {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12px;
        outline: none;
      }
      .yau-field:focus {
        border-color: #3b82f6;
      }
      select.yau-field option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] select.yau-field option {
        background: #ffffff;
        color: #0f172a;
      }
      .yau-switch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 10px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .yau-switch-row input[type="checkbox"] {
        width: 16px;
        height: 16px;
        accent-color: #3b82f6;
        cursor: pointer;
        flex-shrink: 0;
      }
      @container yau (max-width: 600px) {
        .yau-top { padding: 9px 11px; gap: 7px; }
        .yau-main { padding: 12px; }
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 3. 公開API: window.YuiAuth（App Store や他アプリから呼び出す）
  // =========================================================================
  function openPermissionDialog(appMeta = {}) {
    injectStyle();
    preloadGisIfConfigured();

    return new Promise((resolve) => {
      const store = loadStore();
      const rawId = String(appMeta.id || 'unknown_app').trim();
      const appId = isSafeKey(rawId) ? rawId : 'unknown_app';
      const appTitle = String(appMeta.title || appId);
      const appDesc = String(appMeta.description || 'YuitoOS アプリ');
      const requestedScopes = normalizeScopes(appMeta.permissions);
      const useRealGoogle = store.mode === 'google' && Boolean(store.clientId.trim());
      const hasGoogleScopes = requestedScopes.some((k) => Boolean(SCOPE_CATALOG[k]?.googleScope));

      const showUnlinkedGoogleAcct = useRealGoogle && store.account?.provider !== 'google';
      const displayName = showUnlinkedGoogleAcct
        ? 'Googleアカウント（認証時に選択）'
        : store.account?.name || 'デモアカウント';
      const displayEmail = showUnlinkedGoogleAcct
        ? 'Google公式ダイアログでログインします'
        : store.account?.email || '';
      const displayPicture = showUnlinkedGoogleAcct ? '' : store.account?.picture || '';
      const acctInitial = (showUnlinkedGoogleAcct ? 'G' : store.account?.name || 'G').slice(0, 1).toUpperCase();

      const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const overlay = document.createElement('div');
      overlay.className = 'yau-overlay';

      overlay.innerHTML = `
        <div class="yau-dialog" role="dialog" aria-modal="true" aria-labelledby="yau-dlg-title">
          <div class="yau-g-badge">
            <span aria-hidden="true">G</span>
            <span>${useRealGoogle && hasGoogleScopes ? 'Google OAuth 2.0 連携確認' : 'アカウント・アクセス権限の確認'}</span>
          </div>

          <div class="yau-app-head">
            <div class="yau-app-ico" id="yau-dlg-ico">${sanitizeIconHtml(appMeta.icon)}</div>
            <div style="min-width:0">
              <h2 id="yau-dlg-title" style="margin:0;font-size:15.5px;font-weight:900">「${esc(appTitle)}」の追加と権限許可</h2>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">${esc(appDesc)}</div>
            </div>
          </div>

          <div class="yau-acct-box">
            <div id="yau-acct-av-wrap" style="flex-shrink:0">
              ${
                displayPicture
                  ? `<img class="yau-avatar" id="yau-acct-img" src="${esc(displayPicture)}" alt="" referrerpolicy="no-referrer" />`
                  : `<div class="yau-avatar">${esc(acctInitial)}</div>`
              }
            </div>
            <div style="min-width:0;flex:1">
              <div style="font-weight:800;font-size:12.5px">${esc(displayName)}</div>
              <div style="font-size:11px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${esc(displayEmail)}
              </div>
            </div>
            <span style="font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:var(--hover);flex-shrink:0">
              ${useRealGoogle ? '本番GISモード' : 'ローカル確認モード'}
            </span>
          </div>

          <div style="font-size:12px;font-weight:800">許可するアクセス権を選択してください（後からいつでも変更できます）：</div>

          <div class="yau-scope-list">
            ${requestedScopes
              .map((key) => {
                const sc = SCOPE_CATALOG[key];
                return `
                  <label class="yau-scope-item">
                    <input type="checkbox" data-scope-chk="${esc(key)}" checked />
                    <div style="min-width:0;flex:1">
                      <div style="font-weight:800;font-size:12px">
                        <span aria-hidden="true">${sc.icon}</span> ${esc(sc.label)}
                        ${sc.sensitive ? '<span class="yau-warn-pill">要注意</span>' : ''}
                      </div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px;line-height:1.45">${esc(sc.desc)}</div>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>

          <div id="yau-dlg-note" style="font-size:10.5px;color:var(--text-muted);line-height:1.5">
            ${
              useRealGoogle && hasGoogleScopes
                ? '※「許可して追加」を押すと Google の公式同意画面（ポップアップ）が開き、選択した範囲の認証を行います。'
                : '※ ローカル確認モードです。アプリ側の権限制御として YuitoOS 内に保存されます（Google本番連携は「アカウントと権限」アプリで設定できます）。'
            }
          </div>

          <div class="yau-err" id="yau-dlg-err" role="alert" hidden></div>

          <div class="yau-actions">
            <button type="button" class="yau-btn" id="yau-btn-cancel" style="margin-right:auto">キャンセル</button>
            <button type="button" class="yau-btn is-danger" id="yau-btn-deny">拒否して追加</button>
            <button type="button" class="yau-btn is-primary" id="yau-btn-allow"></button>
          </div>
        </div>
      `;

      // アクセント背景をCSSOM経由で安全に適用
      const icoEl = overlay.querySelector('#yau-dlg-ico');
      if (
        icoEl &&
        typeof appMeta.accent === 'string' &&
        appMeta.accent.trim() &&
        !/url\s*\(|expression\s*\(/i.test(appMeta.accent)
      ) {
        icoEl.style.background = appMeta.accent.trim();
      }

      // プロフィール画像が読み込めない場合はイニシャルへフォールバック
      const acctImg = overlay.querySelector('#yau-acct-img');
      if (acctImg) {
        acctImg.addEventListener('error', () => {
          const wrap = overlay.querySelector('#yau-acct-av-wrap');
          if (wrap) wrap.innerHTML = `<div class="yau-avatar">${esc(acctInitial)}</div>`;
        });
      }

      const errEl = overlay.querySelector('#yau-dlg-err');
      const cancelBtn = overlay.querySelector('#yau-btn-cancel');
      const denyBtn = overlay.querySelector('#yau-btn-deny');
      const allowBtn = overlay.querySelector('#yau-btn-allow');
      let settled = false;
      let isBusy = false;

      const getCheckedKeys = () =>
        [...overlay.querySelectorAll('[data-scope-chk]:checked')].map((el) => el.dataset.scopeChk);

      const syncAllowButtonLabel = () => {
        if (isBusy) return;
        const count = getCheckedKeys().length;
        allowBtn.textContent =
          count > 0 ? `選択した権限（${count}件）を許可して追加` : '権限なしで追加（制限モード）';
      };
      syncAllowButtonLabel();

      const showError = (msg) => {
        errEl.textContent = msg;
        errEl.hidden = false;
      };

      const finish = (result) => {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKeyDown, true);
        overlay.remove();
        if (prevFocused && prevFocused.isConnected) {
          try {
            prevFocused.focus();
          } catch {
            // ignore
          }
        }
        resolve(result);
      };

      const persistDecision = (decision, grantedScopes, deniedScopes, profileOverride = null) => {
        const latest = loadStore();
        if (profileOverride) {
          latest.account = sanitizeAccount(profileOverride);
        }
        latest.grants[appId] = {
          appId,
          title: appTitle,
          requestedScopes,
          grantedScopes,
          deniedScopes,
          decision,
          accountEmail: latest.account?.email || '',
          updatedAt: new Date().toLocaleString('ja-JP'),
        };
        addAudit(latest, {
          appId,
          appTitle,
          decision,
          grantedCount: grantedScopes.length,
          deniedCount: deniedScopes.length,
        });
        saveStore(latest);
        emitUpdate({ appId, decision, grantedScopes });
      };

      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          finish({ decision: 'cancel', grantedScopes: [], deniedScopes: requestedScopes, account: null, accessToken: null });
        }
      };
      document.addEventListener('keydown', onKeyDown, true);

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay && !isBusy) {
          finish({ decision: 'cancel', grantedScopes: [], deniedScopes: requestedScopes, account: null, accessToken: null });
        }
      });

      overlay.addEventListener('change', (e) => {
        if (e.target.matches('[data-scope-chk]')) syncAllowButtonLabel();
      });

      cancelBtn.addEventListener('click', () => {
        finish({ decision: 'cancel', grantedScopes: [], deniedScopes: requestedScopes, account: null, accessToken: null });
      });

      denyBtn.addEventListener('click', () => {
        if (isBusy) return;
        persistDecision('deny', [], requestedScopes);
        safeNotify(`${appTitle} を制限モードで追加`, 'アカウント権限は許可されていません');
        finish({ decision: 'deny', grantedScopes: [], deniedScopes: requestedScopes, account: null, accessToken: null });
      });

      allowBtn.addEventListener('click', () => {
        if (settled || isBusy) return;
        errEl.hidden = true;
        const checkedKeys = getCheckedKeys();
        const uncheckedKeys = requestedScopes.filter((k) => !checkedKeys.includes(k));

        // 何もチェックされていない場合は制限モードとして扱う
        if (checkedKeys.length === 0) {
          persistDecision('deny', [], requestedScopes);
          safeNotify(`${appTitle} を制限モードで追加`, 'アカウント権限は許可されていません');
          finish({ decision: 'deny', grantedScopes: [], deniedScopes: requestedScopes, account: null, accessToken: null });
          return;
        }

        const checkedGoogleKeys = checkedKeys.filter((k) => Boolean(SCOPE_CATALOG[k]?.googleScope));
        const checkedOsKeys = checkedKeys.filter((k) => !SCOPE_CATALOG[k]?.googleScope);

        // 本番Google GISモードでGoogleスコープが含まれる場合
        if (useRealGoogle && checkedGoogleKeys.length > 0) {
          isBusy = true;
          allowBtn.disabled = true;
          denyBtn.disabled = true;
          allowBtn.textContent = 'Google認証中...';

          requestRealGoogleToken(
            store.clientId.trim(),
            checkedGoogleKeys,
            ({ grantedKeys, accessToken, profile }) => {
              if (settled) return;
              isBusy = false;
              const allGranted = [...new Set([...grantedKeys, ...checkedOsKeys])];
              const allDenied = requestedScopes.filter((k) => !allGranted.includes(k));
              const decision = allGranted.length === 0 ? 'deny' : allDenied.length === 0 ? 'allow' : 'partial';
              persistDecision(decision, allGranted, allDenied, profile);
              safeNotify(`${appTitle} の権限を保存しました`, `${allGranted.length}件許可 / ${allDenied.length}件拒否`);
              finish({
                decision,
                grantedScopes: allGranted,
                deniedScopes: allDenied,
                account: profile || store.account,
                accessToken,
              });
            },
            (err) => {
              if (settled) return;
              isBusy = false;
              allowBtn.disabled = false;
              denyBtn.disabled = false;
              syncAllowButtonLabel();
              showError(err?.message || 'Google認証に失敗しました。');
            }
          );
          return;
        }

        // ローカル確認モード（またはOS内部権限のみ）
        const decision = uncheckedKeys.length === 0 ? 'allow' : 'partial';
        persistDecision(decision, checkedKeys, uncheckedKeys);
        safeNotify(`${appTitle} の権限を保存しました`, `${checkedKeys.length}件許可 / ${uncheckedKeys.length}件拒否`);
        finish({
          decision,
          grantedScopes: checkedKeys,
          deniedScopes: uncheckedKeys,
          account: store.account,
          accessToken: isLiveTokenValid() ? liveAccessToken : null,
        });
      });

      document.body.appendChild(overlay);
      allowBtn.focus();
    });
  }

  function requestAppPermission(appMeta = {}) {
    const run = () => openPermissionDialog(appMeta);
    const next = consentQueue.then(run, run);
    consentQueue = next.catch(() => {});
    return next;
  }

  function getAppGrant(appId) {
    if (!isSafeKey(appId)) return null;
    const grants = loadStore().grants;
    return hasOwn(grants, appId) ? grants[appId] : null;
  }

  function hasScope(appId, scopeKey) {
    if (!isSafeKey(appId) || !hasOwn(SCOPE_CATALOG, scopeKey)) return false;
    const g = getAppGrant(appId);
    return Boolean(g && Array.isArray(g.grantedScopes) && g.grantedScopes.includes(scopeKey));
  }

  function setScopeGrant(appId, scopeKey, allowed) {
    if (!isSafeKey(appId) || !hasOwn(SCOPE_CATALOG, scopeKey)) return;
    const store = loadStore();
    if (!hasOwn(store.grants, appId)) return;
    const g = store.grants[appId];
    const set = new Set(g.grantedScopes || []);
    if (allowed) set.add(scopeKey);
    else set.delete(scopeKey);
    const requested = [...new Set([...(g.requestedScopes || []), scopeKey])];
    g.requestedScopes = requested;
    g.grantedScopes = [...set];
    g.deniedScopes = requested.filter((k) => !set.has(k));
    g.decision = g.grantedScopes.length === 0 ? 'deny' : g.deniedScopes.length === 0 ? 'allow' : 'partial';
    g.updatedAt = new Date().toLocaleString('ja-JP');
    addAudit(store, {
      appId,
      appTitle: g.title || appId,
      decision: allowed ? `許可変更: +${scopeKey}` : `取り消し: -${scopeKey}`,
      grantedCount: g.grantedScopes.length,
      deniedCount: g.deniedScopes.length,
    });
    saveStore(store);
    emitUpdate({ appId });
  }

  function revokeApp(appId) {
    if (!isSafeKey(appId)) return;
    const store = loadStore();
    if (!hasOwn(store.grants, appId)) return;
    const g = store.grants[appId];
    delete store.grants[appId];
    addAudit(store, {
      appId,
      appTitle: g.title || appId,
      decision: '連携解除',
      grantedCount: 0,
      deniedCount: (g.requestedScopes || []).length,
    });
    saveStore(store);
    emitUpdate({ appId, decision: 'revoked' });
  }

  // グローバル公開（appstore.js や他アプリから共通利用）
  window.YuiAuth = {
    SCOPE_CATALOG,
    requestAppPermission,
    getAppGrant,
    hasScope,
    setScopeGrant,
    revokeApp,
    getAccount: () => loadStore().account,
    getAccessToken: () => (isLiveTokenValid() ? liveAccessToken : null),
    revokeGoogleSession: revokeLiveGoogleToken,
  };

  // =========================================================================
  // 4. 管理アプリ UI（アカウントと権限）
  // =========================================================================
  if (typeof OS !== 'undefined' && typeof OS.registerApp === 'function') {
    OS.registerApp({
      id: APP_ID,
      title: 'アカウントと権限',
      description: 'Googleアカウント連携とアプリごとのアクセス許可・取り消しを管理する権限センター',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
      accent: 'linear-gradient(135deg, #2563eb, #10b981)',
      width: 820,
      height: 580,
      minWidth: 540,
      minHeight: 420,
      order: 470,
      onOpen(body, ctx) {
        injectStyle();
        let activeTab = 'apps'; // 'apps' | 'account' | 'logs'
        let isClosed = false;

        body.innerHTML = `
          <div class="yau-app">
            <header class="yau-top">
              <strong style="font-size:14.5px">🛡️ アカウントと権限</strong>
              <div class="yau-tabs" id="yau-tabs" role="tablist" aria-label="管理カテゴリ">
                <button type="button" class="yau-tab is-active" role="tab" aria-selected="true" data-tab="apps">📦 アプリ別の権限</button>
                <button type="button" class="yau-tab" role="tab" aria-selected="false" data-tab="account">G Googleアカウント設定</button>
                <button type="button" class="yau-tab" role="tab" aria-selected="false" data-tab="logs">🧾 変更履歴</button>
              </div>
              <button type="button" class="yau-btn is-primary" id="yau-test-btn" style="margin-left:auto;padding:5px 11px;font-size:11.5px">
                🧪 許可ダイアログを試す
              </button>
            </header>
            <main class="yau-main" id="yau-main"></main>
          </div>
        `;

        const mainEl = body.querySelector('#yau-main');

        function render(preserveScroll = false) {
          if (isClosed) return;
          const prevScroll = preserveScroll ? mainEl.scrollTop : 0;
          const store = loadStore();

          body.querySelectorAll('#yau-tabs [data-tab]').forEach((b) => {
            const active = b.dataset.tab === activeTab;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });

          if (activeTab === 'apps') {
            const entries = Object.values(store.grants);
            mainEl.innerHTML = entries.length
              ? entries
                  .map((g) => {
                    const badge = decisionBadge(g.decision);
                    const allScopes = [...new Set([...(g.requestedScopes || []), ...(g.grantedScopes || [])])];
                    return `
                  <section class="yau-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                      <div style="min-width:0">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                          <strong style="font-size:14px">${esc(g.title || g.appId)}</strong>
                          <span class="yau-status-pill ${badge.cls}">${esc(badge.text)}</span>
                        </div>
                        <div style="font-size:11px;color:var(--text-muted);margin-top:2px">
                          更新: ${esc(g.updatedAt || '—')} ・ アカウント: ${esc(g.accountEmail || '—')}
                        </div>
                      </div>
                      <button type="button" class="yau-btn is-danger" data-revoke-app="${esc(g.appId)}" style="padding:4px 10px;font-size:11px">
                        連携解除
                      </button>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px">
                      ${allScopes
                        .map((sk) => {
                          const sc = hasOwn(SCOPE_CATALOG, sk) ? SCOPE_CATALOG[sk] : null;
                          const checked = (g.grantedScopes || []).includes(sk);
                          return `
                            <label class="yau-switch-row" style="cursor:pointer">
                              <span>
                                <strong>${sc ? `<span aria-hidden="true">${sc.icon}</span> ${esc(sc.label)}` : esc(sk)}</strong>
                                ${sc?.sensitive ? '<span class="yau-warn-pill">要注意</span>' : ''}
                              </span>
                              <input type="checkbox" data-toggle-app="${esc(g.appId)}" data-toggle-scope="${esc(sk)}"${checked ? ' checked' : ''} />
                            </label>
                          `;
                        })
                        .join('')}
                    </div>
                  </section>
                `;
                  })
                  .join('')
              : `
                <div class="yau-card" style="text-align:center;padding:34px 18px;color:var(--text-muted)">
                  <div style="font-size:28px;margin-bottom:6px" aria-hidden="true">🛡️</div>
                  <div>まだ権限設定が記録されたアプリはありません。</div>
                  <div style="margin-top:8px">右上の「🧪 許可ダイアログを試す」を押すか、App Store からアプリを追加するとここに一覧表示されます。</div>
                </div>
              `;
            if (preserveScroll) mainEl.scrollTop = prevScroll;
            return;
          }

          if (activeTab === 'account') {
            const liveActive = isLiveTokenValid();
            const remainMin = liveActive ? Math.max(1, Math.round((liveTokenExpiresAt - Date.now()) / 60000)) : 0;

            mainEl.innerHTML = `
              <section class="yau-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:14px">連携モード設定</strong>
                  <span class="yau-status-pill ${liveActive ? 'is-allow' : ''}">
                    ${liveActive ? `Googleセッション接続中（残り約${remainMin}分）` : 'Googleセッション未接続'}
                  </span>
                </div>

                <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700">
                  認証モード
                  <select class="yau-field" id="yau-mode">
                    <option value="local"${store.mode === 'local' ? ' selected' : ''}>ローカル確認モード（設定不要・デモアカウント）</option>
                    <option value="google"${store.mode === 'google' ? ' selected' : ''}>Google Identity Services OAuth 2.0（本番クライアントID利用）</option>
                  </select>
                </label>

                <div id="yau-local-fields" style="display:flex;flex-direction:column;gap:10px">
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700">
                    表示アカウント名（ローカルモード用）
                    <input type="text" class="yau-field" id="yau-name" value="${esc(store.account?.name || '')}" />
                  </label>

                  <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700">
                    メールアドレス（ローカルモード用）
                    <input type="email" class="yau-field" id="yau-email" value="${esc(store.account?.email || '')}" />
                  </label>
                </div>

                <div id="yau-google-fields" style="display:flex;flex-direction:column;gap:8px">
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700">
                    Google Cloud OAuth 2.0 クライアントID（本番モード用）
                    <input type="text" class="yau-field" id="yau-cid" value="${esc(store.clientId || '')}" placeholder="1234567890-xxxxx.apps.googleusercontent.com" />
                  </label>
                  <div style="font-size:11px;color:var(--text-muted);line-height:1.55">
                    本番モードを使う場合は Google Cloud Console で「ウェブアプリケーション」の OAuth クライアントID を作成し、承認済みの JavaScript 生成元に現在のオリジン（例: <code>http://localhost</code> や公開URL）を登録してください。アクセストークンはメモリ内のみで扱い、保存しません。
                  </div>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="yau-btn is-primary" id="yau-save-acct">保存する</button>
                  <button type="button" class="yau-btn is-danger" id="yau-revoke-token"${liveActive ? '' : ' disabled'}>Googleトークンを失効・切断</button>
                </div>
              </section>
            `;

            const modeSel = mainEl.querySelector('#yau-mode');
            const localFields = mainEl.querySelector('#yau-local-fields');
            const googleFields = mainEl.querySelector('#yau-google-fields');
            const syncModeFields = () => {
              const isGoogle = modeSel.value === 'google';
              localFields.style.display = isGoogle ? 'none' : 'flex';
              googleFields.style.display = isGoogle ? 'flex' : 'none';
            };
            syncModeFields();
            modeSel.addEventListener('change', syncModeFields);

            mainEl.querySelector('#yau-save-acct').addEventListener('click', () => {
              const latest = loadStore();
              const nextMode = modeSel.value === 'google' ? 'google' : 'local';
              const nextCid = mainEl.querySelector('#yau-cid').value.trim();
              latest.mode = nextMode;
              latest.clientId = nextCid;
              if (latest.mode === 'local') {
                latest.account = {
                  id: 'local_google_demo',
                  provider: 'local',
                  name: mainEl.querySelector('#yau-name').value.trim() || 'Yuito Demo',
                  email: mainEl.querySelector('#yau-email').value.trim() || 'yuito.demo@example.com',
                  picture: '',
                };
              }
              saveStore(latest);
              if (latest.mode === 'google' && latest.clientId) {
                preloadGisIfConfigured();
                safeNotify('アカウント設定を保存しました', '本番Google OAuthモードが有効です');
              } else if (latest.mode === 'google' && !latest.clientId) {
                safeNotify('クライアントIDが未入力です', '入力されるまでローカル確認モードで動作します');
              } else {
                safeNotify('アカウント設定を保存しました');
              }
              render(false);
            });

            const revokeBtn = mainEl.querySelector('#yau-revoke-token');
            revokeBtn.addEventListener('click', async () => {
              revokeBtn.disabled = true;
              await revokeLiveGoogleToken();
              if (isClosed) return;
              safeNotify('Googleセッションを切断しました', 'メモリ内のアクセストークンを破棄しました');
              render(false);
            });
            return;
          }

          // 監査ログ
          mainEl.innerHTML = store.auditLogs.length
            ? `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <span style="font-size:11.5px;color:var(--text-muted)">直近 ${store.auditLogs.length} 件の権限変更ログ</span>
                <button type="button" class="yau-btn" id="yau-clear-logs" style="padding:4px 10px;font-size:11px">🗑️ 履歴をクリア</button>
              </div>
              ${store.auditLogs
                .map((log) => {
                  const badge = decisionBadge(log.decision);
                  return `
                <div class="yau-card" style="padding:10px 13px;gap:4px">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;flex-wrap:wrap">
                    <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                      <strong>${esc(log.appTitle || log.appId)}</strong>
                      <span class="yau-status-pill ${badge.cls}">${esc(badge.text)}</span>
                    </span>
                    <span style="color:var(--text-muted)">${esc(log.at)}</span>
                  </div>
                  <div style="font-size:11px;color:var(--text-muted)">許可: ${log.grantedCount}件 / 拒否: ${log.deniedCount}件</div>
                </div>
              `;
                })
                .join('')}
            `
            : '<div class="yau-card" style="color:var(--text-muted)">まだ変更履歴はありません。</div>';

          const clearLogsBtn = mainEl.querySelector('#yau-clear-logs');
          if (clearLogsBtn) {
            clearLogsBtn.addEventListener('click', () => {
              const latest = loadStore();
              latest.auditLogs = [];
              saveStore(latest);
              safeNotify('変更履歴をクリアしました');
              render(false);
            });
          }
          if (preserveScroll) mainEl.scrollTop = prevScroll;
        }

        body.querySelector('#yau-tabs').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-tab]');
          if (!btn || btn.dataset.tab === activeTab) return;
          activeTab = btn.dataset.tab;
          render(false);
        });

        body.querySelector('#yau-test-btn').addEventListener('click', () => {
          requestAppPermission({
            id: 'sample_cloud_notes',
            title: 'YuiCloud サンプル',
            description: 'Googleドライブやカレンダーと連携するテスト用アプリ',
            permissions: ['openid', 'profile', 'email', 'drive.file', 'calendar.readonly', 'os.notify'],
          });
        });

        mainEl.addEventListener('change', (e) => {
          const chk = e.target.closest('[data-toggle-app]');
          if (!chk) return;
          setScopeGrant(chk.dataset.toggleApp, chk.dataset.toggleScope, chk.checked);
        });

        mainEl.addEventListener('click', (e) => {
          const rev = e.target.closest('[data-revoke-app]');
          if (!rev) return;
          revokeApp(rev.dataset.revokeApp);
          safeNotify('アプリの連携を解除しました');
        });

        const onUpdated = () => {
          if (isClosed) return;
          // アカウント設定タブで入力中ならフォームを破棄しない
          if (activeTab === 'account' && mainEl.contains(document.activeElement)) return;
          render(true);
        };
        window.addEventListener('yui:auth-updated', onUpdated);
        if (ctx && typeof ctx.onClose === 'function') {
          ctx.onClose(() => {
            isClosed = true;
            window.removeEventListener('yui:auth-updated', onUpdated);
          });
        }

        render(false);
      },
    });
  }
})();