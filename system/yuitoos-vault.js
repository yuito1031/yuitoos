/* ===== YuitoOS Core System: Shared State & Admin-Only Account Vault ===== */
(() => {
  'use strict';

  const SYSTEM_APP_ID = 'yuitoos-vault';
  const STYLE_ID = 'yuito-system-vault-style';
  const STORAGE_KEY = 'yuitoos_system_vault_v1';
  const SCHEMA_VERSION = 1;

  const USERNAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{2,23}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  const DEFAULT_CONFIG = {
    osName: 'YuitoOS',
    announcement: '',
    maintenanceMode: false,
    allowRegistration: true,
    allowGuestAppInstall: true,
  };

  // Chrome/Edge の File System Access API 用ハンドル（メモリ内のみ保持）
  let linkedFileHandle = null;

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

  function safeGet(key, fallback) {
    try {
      if (typeof OS !== 'undefined' && OS?.storage?.get) {
        return OS.storage.get(key, fallback);
      }
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      if (typeof OS !== 'undefined' && OS?.storage?.set) {
        return OS.storage.set(key, value) !== false;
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

  function nowIso() {
    return new Date().toISOString();
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleString('ja-JP');
  }

  function makeId(prefix = 'u') {
    if (window.crypto?.randomUUID) {
      return `${prefix}_${window.crypto.randomUUID().slice(0, 12)}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function generateSalt() {
    const bytes = new Uint8Array(16);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  const supportsSubtleCrypto = () => Boolean(window.crypto?.subtle && typeof TextEncoder !== 'undefined');

  function fnv1aHash(input) {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv1a$' + (h >>> 0).toString(16).padStart(8, '0');
  }

  async function sha256Hash(input) {
    if (!supportsSubtleCrypto()) return null;
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return 'sha256$' + Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function hashPassword(password, salt) {
    const input = `${salt}:${String(password ?? '')}`;
    const sha = await sha256Hash(input);
    if (sha) return sha;
    // 非HTTPS/file://環境向けフォールバック（本番公開には非推奨）
    return fnv1aHash(input);
  }

  async function verifyPassword(password, salt, storedHash) {
    if (typeof storedHash !== 'string' || !storedHash) return { ok: false, reason: 'invalid' };
    const input = `${salt}:${String(password ?? '')}`;
    if (storedHash.startsWith('fnv1a$')) {
      return { ok: fnv1aHash(input) === storedHash, needsUpgrade: supportsSubtleCrypto() };
    }
    if (storedHash.startsWith('sha256$')) {
      if (!supportsSubtleCrypto()) return { ok: false, reason: 'no-subtle' };
      return { ok: (await sha256Hash(input)) === storedHash, needsUpgrade: false };
    }
    return { ok: false, reason: 'unknown' };
  }

  function isSafeKey(key) {
    return typeof key === 'string' && key.trim().length > 0 && key.length <= 64 && !FORBIDDEN_KEYS.has(key);
  }

  function sanitizeJsonValue(val, depth = 0) {
    if (depth > 12) return null;
    if (val === null || typeof val === 'string' || typeof val === 'boolean') return val;
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    if (Array.isArray(val)) return val.map((item) => sanitizeJsonValue(item, depth + 1));
    if (typeof val === 'object') {
      const out = {};
      for (const key of Object.keys(val)) {
        if (FORBIDDEN_KEYS.has(key)) continue;
        const next = sanitizeJsonValue(val[key], depth + 1);
        if (next !== undefined) out[key] = next;
      }
      return out;
    }
    return undefined;
  }

  function cloneSafeObject(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
    for (const key of Object.keys(obj)) {
      if (!isSafeKey(key)) continue;
      const next = sanitizeJsonValue(obj[key], 0);
      if (next !== undefined) out[key] = next;
    }
    return out;
  }

  function sanitizeAuditLogs(rawLogs) {
    if (!Array.isArray(rawLogs)) return [];
    const list = [];
    for (const item of rawLogs.slice(0, 150)) {
      if (!item || typeof item !== 'object') continue;
      list.push({
        id: String(item.id || makeId('log')).slice(0, 64),
        at: String(item.at || nowIso()),
        action: String(item.action || '').slice(0, 80),
        actor: String(item.actor || 'system').slice(0, 64),
        detail: String(item.detail || '').slice(0, 240),
      });
    }
    return list;
  }

  // =========================================================================
  // 1. Vault（アカウント台帳 ＋ OS共有データ）読み書き
  // =========================================================================
  function loadVault() {
    const raw = safeGet(STORAGE_KEY, null);
    const cfgRaw = raw?.shared?.config && typeof raw.shared.config === 'object' ? raw.shared.config : {};
    const osName = (String(cfgRaw.osName ?? '').trim() || DEFAULT_CONFIG.osName).slice(0, 40);
    return {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: raw?.updatedAt || nowIso(),
      sessionUserId: typeof raw?.sessionUserId === 'string' ? raw.sessionUserId : null,
      users: Array.isArray(raw?.users) ? raw.users : [],
      shared: {
        config: {
          osName,
          announcement: String(cfgRaw.announcement ?? '').slice(0, 240),
          maintenanceMode: Boolean(cfgRaw.maintenanceMode),
          allowRegistration: cfgRaw.allowRegistration !== false,
          allowGuestAppInstall: cfgRaw.allowGuestAppInstall !== false,
        },
        data: cloneSafeObject(raw?.shared?.data),
      },
      auditLogs: sanitizeAuditLogs(raw?.auditLogs),
    };
  }

  function saveVault(vault) {
    vault.schemaVersion = SCHEMA_VERSION;
    vault.updatedAt = nowIso();
    const ok = safeSet(STORAGE_KEY, vault);
    if (!ok) {
      throw new Error('ブラウザストレージへの保存に失敗しました（容量不足または保存制限）。');
    }
    return true;
  }

  function addAudit(vault, action, actor, detail = '') {
    vault.auditLogs.unshift({
      id: makeId('log'),
      at: nowIso(),
      action: String(action || '').slice(0, 80),
      actor: String(actor || 'system').slice(0, 64),
      detail: String(detail || '').slice(0, 240),
    });
    vault.auditLogs = vault.auditLogs.slice(0, 150);
  }

  function toPublicUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      email: u.email,
      role: u.role === 'admin' ? 'admin' : 'user',
      status: u.status === 'suspended' ? 'suspended' : 'active',
      createdAt: u.createdAt || '',
      lastLoginAt: u.lastLoginAt || '',
    };
  }

  function getActiveUser(vault = loadVault()) {
    if (!vault.sessionUserId) return null;
    const u = vault.users.find((x) => x.id === vault.sessionUserId) || null;
    if (!u || u.status === 'suspended') return null;
    return u;
  }

  function countActiveAdmins(vault) {
    return vault.users.filter((u) => u.role === 'admin' && u.status === 'active').length;
  }

  function assertAdmin(vault = loadVault()) {
    const user = getActiveUser(vault);
    if (!user || user.role !== 'admin') {
      throw new Error('この操作は管理者（admin）アカウントのみ許可されています。');
    }
    return user;
  }

  function findUserByLogin(vault, identifier) {
    const key = String(identifier || '').trim().toLowerCase();
    if (!key) return null;
    return (
      vault.users.find(
        (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
      ) || null
    );
  }

  function emitChange(type = 'update', extra = {}) {
    const vault = loadVault();
    window.dispatchEvent(
      new CustomEvent('yuito:system-updated', {
        detail: {
          type,
          user: toPublicUser(getActiveUser(vault)),
          config: { ...vault.shared.config },
          ...extra,
        },
      })
    );
  }

  // 保存ファイル（JSON）出力・検証・読み込み
  function buildExportPayload(vault, { includeCredentials = false } = {}) {
    assertAdmin(vault);
    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: nowIso(),
      shared: {
        config: { ...vault.shared.config },
        data: cloneSafeObject(vault.shared.data),
      },
      users: vault.users.map((u) => {
        const pub = toPublicUser(u);
        if (includeCredentials) {
          return {
            ...pub,
            passwordSalt: u.passwordSalt,
            passwordHash: u.passwordHash,
          };
        }
        return pub;
      }),
      auditLogs: vault.auditLogs,
    };
  }

  function validateAndImportJson(jsonText, actorName) {
    const vault = loadVault();
    assertAdmin(vault);

    let parsed;
    try {
      parsed = JSON.parse(String(jsonText || ''));
    } catch {
      throw new Error('JSONの形式が正しくありません。');
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.users)) {
      throw new Error('yuitoos-accounts.json の構造（users 配列）が見つかりません。');
    }

    const seenIds = new Set();
    const seenUsers = new Set();
    const seenEmails = new Set();
    const importedUsers = [];

    for (const raw of parsed.users) {
      if (!raw || typeof raw !== 'object') continue;
      const username = String(raw.username || '').trim();
      const email = String(raw.email || '').trim().toLowerCase();
      const displayName = (String(raw.displayName ?? '').trim() || username).slice(0, 40);
      const id = String(raw.id || makeId('u')).trim();
      const role = raw.role === 'admin' ? 'admin' : 'user';
      const status = raw.status === 'suspended' ? 'suspended' : 'active';
      const passwordSalt = String(raw.passwordSalt ?? '').trim();
      const passwordHash = String(raw.passwordHash ?? '').trim();

      if (!USERNAME_RE.test(username) || !EMAIL_RE.test(email)) {
        throw new Error(`ユーザー "${username || id}" のIDまたはメールアドレス形式が不正です。`);
      }
      if (!passwordSalt || !passwordHash) {
        throw new Error(`ユーザー "${username}" に認証情報（passwordHash/passwordSalt）がありません。完全バックアップJSONを使用してください。`);
      }
      if (seenIds.has(id) || seenUsers.has(username.toLowerCase()) || seenEmails.has(email)) {
        throw new Error(`重複するユーザー（${username} / ${email}）が含まれています。`);
      }
      seenIds.add(id);
      seenUsers.add(username.toLowerCase());
      seenEmails.add(email);

      importedUsers.push({
        id,
        username,
        displayName,
        email,
        role,
        status,
        passwordSalt,
        passwordHash,
        createdAt: String(raw.createdAt || nowIso()),
        lastLoginAt: String(raw.lastLoginAt || ''),
      });
    }

    const activeAdmins = importedUsers.filter((u) => u.role === 'admin' && u.status === 'active');
    if (activeAdmins.length === 0) {
      throw new Error('有効な管理者アカウントが1人以上含まれている必要があります。');
    }

    const cfgRaw = parsed.shared?.config && typeof parsed.shared.config === 'object' ? parsed.shared.config : {};
    vault.users = importedUsers;
    vault.shared = {
      config: {
        osName: (String(cfgRaw.osName ?? '').trim() || DEFAULT_CONFIG.osName).slice(0, 40),
        announcement: String(cfgRaw.announcement ?? '').slice(0, 240),
        maintenanceMode: Boolean(cfgRaw.maintenanceMode),
        allowRegistration: cfgRaw.allowRegistration !== false,
        allowGuestAppInstall: cfgRaw.allowGuestAppInstall !== false,
      },
      data: cloneSafeObject(parsed.shared?.data),
    };
    if (Array.isArray(parsed.auditLogs)) {
      vault.auditLogs = sanitizeAuditLogs(parsed.auditLogs);
    }

    // 現在のセッションユーザーが新台帳にいない場合はログアウト扱い
    if (!importedUsers.some((u) => u.id === vault.sessionUserId && u.status === 'active')) {
      vault.sessionUserId = null;
    }

    addAudit(vault, 'JSONファイル読込', actorName, `${importedUsers.length}件のアカウントと共有設定を反映`);
    saveVault(vault);
    emitChange('import');
    return { userCount: importedUsers.length };
  }

  // ローカル実ファイル（yuitoos-accounts.json）直接保存・読込（Chrome/Edge）
  const supportsFileSystemApi = () =>
    typeof window.showSaveFilePicker === 'function' && typeof window.showOpenFilePicker === 'function';

  async function linkSaveFile() {
    assertAdmin();
    if (!supportsFileSystemApi()) {
      throw new Error('このブラウザは直接ファイル保存に未対応です。「ダウンロード」を使ってください。');
    }
    const handle = await window.showSaveFilePicker({
      suggestedName: 'yuitoos-accounts.json',
      types: [{ description: 'YuitoOS Vault JSON', accept: { 'application/json': ['.json'] } }],
    });
    linkedFileHandle = handle;
    return handle.name;
  }

  async function linkExistingFile() {
    assertAdmin();
    if (!supportsFileSystemApi()) {
      throw new Error('このブラウザは直接ファイル読込に未対応です。「JSON読込」を使ってください。');
    }
    const [handle] = await window.showOpenFilePicker({
      multiple: false,
      types: [{ description: 'YuitoOS Vault JSON', accept: { 'application/json': ['.json'] } }],
    });
    linkedFileHandle = handle;
    return handle.name;
  }

  async function saveToLinkedFile() {
    const vault = loadVault();
    const admin = assertAdmin(vault);
    if (!linkedFileHandle) {
      throw new Error('保存先の JSON ファイルが未接続です。先にファイルを選択してください。');
    }
    const perm = await linkedFileHandle.requestPermission?.({ mode: 'readwrite' });
    if (perm && perm !== 'granted') {
      throw new Error('ファイルへの書き込み権限が許可されませんでした。');
    }
    const payload = buildExportPayload(vault, { includeCredentials: true });
    const writable = await linkedFileHandle.createWritable();
    await writable.write(JSON.stringify(payload, null, 2));
    await writable.close();

    addAudit(vault, '実ファイル保存', admin.username, linkedFileHandle.name || 'yuitoos-accounts.json');
    saveVault(vault);
    emitChange('file-save');
    return linkedFileHandle.name;
  }

  async function loadFromLinkedFile() {
    const vault = loadVault();
    const admin = assertAdmin(vault);
    if (!linkedFileHandle) {
      throw new Error('JSON ファイルが未接続です。先にファイルを選択してください。');
    }
    const perm = await linkedFileHandle.requestPermission?.({ mode: 'read' });
    if (perm && perm !== 'granted') {
      throw new Error('ファイルの読み込み権限が許可されませんでした。');
    }
    const file = await linkedFileHandle.getFile();
    const text = await file.text();
    return validateAndImportJson(text, admin.username);
  }

  function downloadJsonFile(payload, filename) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // 2. OS 公開グローバル API: window.YuitoSystem
  // =========================================================================
  window.YuitoSystem = {
    // 認証状態の参照（パスワード等の秘匿情報は返さない）
    getCurrentUser: () => toPublicUser(getActiveUser()),
    isLoggedIn: () => Boolean(getActiveUser()),
    isAdmin: () => getActiveUser()?.role === 'admin',

    // OS 共有データ領域（参照は全アプリOK、書き込みは管理者のみ）
    shared: {
      getConfig: () => ({ ...loadVault().shared.config }),
      get(key, fallback = undefined) {
        if (!isSafeKey(key)) return fallback;
        const data = loadVault().shared.data;
        return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
      },
      listKeys: () => Object.keys(loadVault().shared.data),
      set(key, value) {
        const vault = loadVault();
        const admin = assertAdmin(vault);
        if (!isSafeKey(key)) throw new Error('共有キー名が不正です。');
        const safeVal = sanitizeJsonValue(value, 0);
        if (safeVal === undefined) throw new Error('この値は共有データとして保存できません。');
        vault.shared.data[key] = safeVal;
        addAudit(vault, '共有データ更新', admin.username, `key: ${key}`);
        saveVault(vault);
        emitChange('shared-set', { key });
      },
      remove(key) {
        const vault = loadVault();
        const admin = assertAdmin(vault);
        if (!isSafeKey(key)) throw new Error('共有キー名が不正です。');
        delete vault.shared.data[key];
        addAudit(vault, '共有データ削除', admin.username, `key: ${key}`);
        saveVault(vault);
        emitChange('shared-remove', { key });
      },
    },

    // 管理者専用 API（非管理者から呼ぶとエラー）
    admin: {
      listUsers() {
        const vault = loadVault();
        assertAdmin(vault);
        return vault.users.map(toPublicUser);
      },
      updateConfig(patch = {}) {
        const vault = loadVault();
        const admin = assertAdmin(vault);
        const cfg = vault.shared.config;
        if (typeof patch.osName === 'string' && patch.osName.trim()) {
          cfg.osName = patch.osName.trim().slice(0, 40);
        }
        if (typeof patch.announcement === 'string') {
          cfg.announcement = patch.announcement.trim().slice(0, 240);
        }
        if (typeof patch.maintenanceMode === 'boolean') cfg.maintenanceMode = patch.maintenanceMode;
        if (typeof patch.allowRegistration === 'boolean') cfg.allowRegistration = patch.allowRegistration;
        if (typeof patch.allowGuestAppInstall === 'boolean') cfg.allowGuestAppInstall = patch.allowGuestAppInstall;
        addAudit(vault, 'OS設定更新', admin.username, JSON.stringify(patch));
        saveVault(vault);
        emitChange('config');
        return { ...cfg };
      },
      getAuditLogs() {
        const vault = loadVault();
        assertAdmin(vault);
        return [...vault.auditLogs];
      },
      exportVaultJson({ includeCredentials = false } = {}) {
        const vault = loadVault();
        const payload = buildExportPayload(vault, { includeCredentials });
        return JSON.stringify(payload, null, 2);
      },
      importVaultJson(jsonText) {
        const vault = loadVault();
        const admin = assertAdmin(vault);
        return validateAndImportJson(jsonText, admin.username);
      },
    },

    // 管理画面を開く / 変更監視
    openVault() {
      if (typeof OS !== 'undefined' && typeof OS.openApp === 'function') {
        OS.openApp(SYSTEM_APP_ID);
      }
    },
    onChange(cb) {
      if (typeof cb !== 'function') return () => {};
      const handler = (e) => cb(e.detail);
      window.addEventListener('yuito:system-updated', handler);
      return () => window.removeEventListener('yuito:system-updated', handler);
    },
  };

  // =========================================================================
  // 3. スタイル注入（管理者専用コンソール UI）
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yv-app, .yv-app * { box-sizing:border-box; }
      .yv-app { height:100%; display:flex; flex-direction:column; color:var(--text); font-size:12.5px; overflow:hidden; position:relative; }
      .yv-center { flex:1; overflow-y:auto; display:flex; align-items:center; justify-content:center; padding:20px; }
      .yv-auth-card { width:min(440px,100%); background:var(--tile-bg); border:1px solid var(--border-strong); border-radius:16px; padding:22px; display:flex; flex-direction:column; gap:13px; box-shadow:0 18px 46px rgba(0,0,0,.3); }
      .yv-top { display:flex; align-items:center; gap:10px; padding:10px 14px; background:var(--tile-bg); border-bottom:1px solid var(--border); flex-wrap:wrap; flex-shrink:0; }
      .yv-tabs { display:flex; gap:5px; flex-wrap:wrap; }
      .yv-tab { border:none; background:transparent; color:var(--text-muted); padding:6px 11px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer; }
      .yv-tab:hover { background:var(--hover); color:var(--text); }
      .yv-tab.is-active { background:rgba(245,158,11,.2); color:#fbbf24; }
      [data-theme="light"] .yv-tab.is-active { background:rgba(217,119,6,.16); color:#b45309; }
      .yv-main { flex:1; min-height:0; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:13px; }
      .yv-card { padding:14px; border-radius:13px; background:var(--tile-bg); border:1px solid var(--border); display:flex; flex-direction:column; gap:10px; }
      .yv-form { display:flex; flex-direction:column; gap:9px; }
      .yv-label { display:flex; flex-direction:column; gap:4px; font-size:11.5px; font-weight:700; }
      .yv-field { width:100%; border:1px solid var(--border); border-radius:8px; background:var(--input-bg); color:var(--text); padding:7px 10px; font-size:12px; font-family:inherit; outline:none; }
      .yv-field:focus { border-color:#f59e0b; }
      .yv-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 12px; border-radius:10px; background:var(--input-bg); border:1px solid var(--border); flex-wrap:wrap; }
      .yv-btn { border:1px solid var(--border); border-radius:8px; background:var(--input-bg); color:var(--text); padding:6px 11px; font-size:11.5px; font-weight:800; cursor:pointer; white-space:nowrap; }
      .yv-btn:hover:not(:disabled) { background:var(--hover); }
      .yv-btn:disabled { opacity:.5; cursor:not-allowed; }
      .yv-btn.is-primary { border:none; background:linear-gradient(135deg,#d97706,#ea580c); color:#fff; }
      .yv-btn.is-danger { border-color:rgba(239,68,68,.4); color:#f87171; background:rgba(239,68,68,.1); }
      [data-theme="light"] .yv-btn.is-danger { color:#dc2626; background:rgba(239,68,68,.08); }
      .yv-badge { font-size:10px; font-weight:800; padding:2px 7px; border-radius:999px; background:rgba(148,163,184,.2); white-space:nowrap; }
      .yv-badge.is-admin { background:rgba(245,158,11,.22); color:#fbbf24; }
      .yv-badge.is-ok { background:rgba(16,185,129,.18); color:#34d399; }
      .yv-badge.is-ng { background:rgba(239,68,68,.18); color:#f87171; }
      [data-theme="light"] .yv-badge.is-admin { background:rgba(217,119,6,.16); color:#b45309; }
      [data-theme="light"] .yv-badge.is-ok { background:rgba(16,185,129,.16); color:#047857; }
      [data-theme="light"] .yv-badge.is-ng { background:rgba(239,68,68,.14); color:#dc2626; }
      .yv-err { padding:8px 10px; border-radius:9px; background:rgba(239,68,68,.15); border:1px solid rgba(239,68,68,.38); color:#f87171; font-size:11.5px; }
      [data-theme="light"] .yv-err { color:#dc2626; background:rgba(239,68,68,.1); }
      .yv-warn { padding:9px 11px; border-radius:9px; background:rgba(245,158,11,.13); border:1px solid rgba(245,158,11,.35); font-size:11.5px; line-height:1.5; }
      .yv-code { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:11px; background:rgba(0,0,0,.22); padding:8px 10px; border-radius:8px; overflow-x:auto; white-space:pre-wrap; word-break:break-all; }
      [data-theme="light"] .yv-code { background:rgba(15,23,42,.07); }
      .yv-modal-bg { position:absolute; inset:0; background:rgba(2,6,23,.68); backdrop-filter:blur(4px); -webkit-backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:50; padding:16px; }
      .yv-modal { width:min(420px,100%); max-height:92%; overflow-y:auto; padding:17px; border-radius:14px; background:var(--win-bg,#1a1e2a); border:1px solid var(--border-strong,rgba(255,255,255,.16)); box-shadow:var(--shadow-lg,0 24px 60px rgba(0,0,0,.55)); display:flex; flex-direction:column; gap:11px; }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 4. 管理者専用システム画面の登録（App Store カタログには入れない）
  // =========================================================================
  if (typeof OS !== 'undefined' && typeof OS.registerApp === 'function') {
    OS.registerApp({
      id: SYSTEM_APP_ID,
      title: 'システム保管庫（管理者）',
      description: 'OS共有データとアカウント保存ファイルを管理する管理者専用コンソール',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 9v6"/><path d="M9 12h6"/><path d="M3 9h18"/></svg>',
      accent: 'linear-gradient(135deg, #d97706, #b91c1c)',
      width: 900,
      height: 620,
      minWidth: 560,
      minHeight: 440,
      order: 999,
      onOpen(body, ctx) {
        injectStyle();
        let activeTab = 'accounts'; // 'accounts' | 'shared' | 'file' | 'logs'
        let errorMsg = '';
        let modalKeyHandler = null;

        body.innerHTML = `<div class="yv-app" id="yv-root"></div>`;
        const root = body.querySelector('#yv-root');

        function closeModal() {
          if (modalKeyHandler) {
            document.removeEventListener('keydown', modalKeyHandler, true);
            modalKeyHandler = null;
          }
          root.querySelector('#yv-modal-bg')?.remove();
        }

        function openModal(title, html, onMount) {
          closeModal();
          const bg = document.createElement('div');
          bg.className = 'yv-modal-bg';
          bg.id = 'yv-modal-bg';
          bg.innerHTML = `
            <div class="yv-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong style="font-size:14px">${esc(title)}</strong>
                <button type="button" class="yv-btn" data-yv-close aria-label="閉じる" style="padding:3px 9px">✕</button>
              </div>
              <div>${html}</div>
            </div>
          `;
          bg.addEventListener('click', (e) => {
            if (e.target === bg || e.target.closest('[data-yv-close]')) closeModal();
          });
          modalKeyHandler = (e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closeModal();
            }
          };
          document.addEventListener('keydown', modalKeyHandler, true);
          root.appendChild(bg);
          if (onMount) onMount(bg, closeModal);
        }

        function openConfirmModal(title, message, confirmLabel, onConfirm, isDanger = false) {
          openModal(
            title,
            `
              <div style="font-size:12px;line-height:1.6;margin-bottom:12px">${esc(message)}</div>
              <div style="display:flex;justify-content:flex-end;gap:6px">
                <button type="button" class="yv-btn" data-yv-close>キャンセル</button>
                <button type="button" class="yv-btn ${isDanger ? 'is-danger' : 'is-primary'}" id="yv-confirm-ok">${esc(confirmLabel)}</button>
              </div>
            `,
            (bg, close) => {
              bg.querySelector('#yv-confirm-ok').addEventListener('click', () => {
                close();
                onConfirm();
              });
            }
          );
        }

        // 未ログイン または 一般ユーザー時のゲート画面
        function renderGate(vault, user) {
          const isInitial = vault.users.length === 0;
          const isNonAdminUser = user && user.role !== 'admin';

          root.innerHTML = `
            <div class="yv-center">
              <div class="yv-auth-card">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="font-size:26px">🔐</span>
                  <div>
                    <h2 style="margin:0;font-size:16.5px;font-weight:900">システム保管庫（管理者専用）</h2>
                    <div style="font-size:11px;color:var(--text-muted)">OS共有データ・アカウント保存ファイル</div>
                  </div>
                </div>

                ${
                  isInitial
                    ? `
                      <div class="yv-warn">初期セットアップ：まだ管理者が登録されていません。最初に作成するアカウントが <strong>管理者（admin）</strong> として保存ファイルに記録されます。</div>
                      ${errorMsg ? `<div class="yv-err">${esc(errorMsg)}</div>` : ''}
                      <form class="yv-form" id="yv-init-form">
                        <label class="yv-label">管理者表示名<input type="text" class="yv-field" id="yv-in-name" required maxlength="40" placeholder="例: Yuito Admin" /></label>
                        <label class="yv-label">ユーザーID（英数字・_・-、3〜24文字）<input type="text" class="yv-field" id="yv-in-user" required maxlength="24" placeholder="例: admin" /></label>
                        <label class="yv-label">メールアドレス<input type="email" class="yv-field" id="yv-in-email" required placeholder="admin@yuitoos.local" /></label>
                        <label class="yv-label">パスワード（8文字以上推奨）<input type="password" class="yv-field" id="yv-in-pw" required minlength="6" autocomplete="new-password" /></label>
                        <label class="yv-label">パスワード（確認）<input type="password" class="yv-field" id="yv-in-pw2" required minlength="6" autocomplete="new-password" /></label>
                        <button type="submit" class="yv-btn is-primary" style="padding:9px">管理者アカウントを作成して開く</button>
                      </form>
                    `
                    : `
                      <div class="yv-warn">
                        ${
                          isNonAdminUser
                            ? `現在のアカウント（<strong>@${esc(user.username)}</strong>）は一般ユーザーのため、システム保管庫と保存ファイルにはアクセスできません。管理者アカウントでログインし直してください。`
                            : 'この領域は <strong>管理者（admin）のみ</strong> アクセスできます。保存ファイル・共有設定を扱うには管理者アカウントでログインしてください。'
                        }
                      </div>
                      ${errorMsg ? `<div class="yv-err">${esc(errorMsg)}</div>` : ''}
                      <form class="yv-form" id="yv-login-form">
                        <label class="yv-label">管理者ID または メールアドレス<input type="text" class="yv-field" id="yv-lg-id" required autocomplete="username" /></label>
                        <label class="yv-label">パスワード<input type="password" class="yv-field" id="yv-lg-pw" required autocomplete="current-password" /></label>
                        <button type="submit" class="yv-btn is-primary" style="padding:9px">管理者としてログイン</button>
                      </form>
                    `
                }
              </div>
            </div>
          `;

          root.querySelector('#yv-init-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorMsg = '';
            const displayName = root.querySelector('#yv-in-name').value.trim();
            const username = root.querySelector('#yv-in-user').value.trim();
            const email = root.querySelector('#yv-in-email').value.trim().toLowerCase();
            const pw = root.querySelector('#yv-in-pw').value;
            const pw2 = root.querySelector('#yv-in-pw2').value;
            if (!displayName) {
              errorMsg = '管理者表示名を入力してください。';
              render();
              return;
            }
            if (!USERNAME_RE.test(username)) {
              errorMsg = 'ユーザーIDは半角英数字・_・- の3〜24文字で入力してください。';
              render();
              return;
            }
            if (!EMAIL_RE.test(email)) {
              errorMsg = '有効なメールアドレスを入力してください。';
              render();
              return;
            }
            if (pw !== pw2 || pw.length < 6) {
              errorMsg = 'パスワードは6文字以上で一致させてください。';
              render();
              return;
            }
            try {
              const latest = loadVault();
              if (latest.users.length > 0) {
                render();
                return;
              }
              const salt = generateSalt();
              const adminUser = {
                id: makeId('u'),
                username,
                displayName,
                email,
                role: 'admin',
                status: 'active',
                passwordSalt: salt,
                passwordHash: await hashPassword(pw, salt),
                createdAt: nowIso(),
                lastLoginAt: nowIso(),
              };
              latest.users.push(adminUser);
              latest.sessionUserId = adminUser.id;
              addAudit(latest, '初期管理者作成', adminUser.username, 'OS Vault初期化');
              saveVault(latest);
              safeNotify('システム保管庫を作成しました', `@${adminUser.username} (管理者)`);
              emitChange('login');
            } catch (ex) {
              errorMsg = ex.message;
              render();
            }
          });

          root.querySelector('#yv-login-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorMsg = '';
            const id = root.querySelector('#yv-lg-id').value.trim();
            const pw = root.querySelector('#yv-lg-pw').value;
            try {
              const latest = loadVault();
              const target = findUserByLogin(latest, id);
              if (!target) {
                addAudit(latest, '認証失敗', id, 'Vaultログイン拒否');
                saveVault(latest);
                errorMsg = 'IDまたはパスワードが正しくありません。';
                render();
                return;
              }
              const check = await verifyPassword(pw, target.passwordSalt, target.passwordHash);
              if (!check.ok) {
                if (check.reason === 'no-subtle') {
                  errorMsg = 'このアカウントはHTTPS環境で作成されたため、現在の環境では照合できません。HTTPSまたはlocalhostで開いてください。';
                } else {
                  addAudit(latest, '認証失敗', id, 'Vaultログイン拒否');
                  saveVault(latest);
                  errorMsg = 'IDまたはパスワードが正しくありません。';
                }
                render();
                return;
              }
              if (target.status !== 'active') {
                errorMsg = 'このアカウントは停止されています。';
                render();
                return;
              }
              if (target.role !== 'admin') {
                addAudit(latest, 'アクセス拒否', target.username, '非管理者によるVault閲覧試行');
                saveVault(latest);
                errorMsg = '管理者アカウントではありません。';
                render();
                return;
              }
              if (check.needsUpgrade) {
                const newSalt = generateSalt();
                target.passwordSalt = newSalt;
                target.passwordHash = await hashPassword(pw, newSalt);
              }
              target.lastLoginAt = nowIso();
              latest.sessionUserId = target.id;
              addAudit(latest, 'Vaultログイン', target.username, '管理者認証成功');
              saveVault(latest);
              emitChange('login');
            } catch (ex) {
              errorMsg = ex.message;
              render();
            }
          });
        }

        // 管理者専用メイン画面
        function renderAdminConsole(vault, admin) {
          errorMsg = '';
          root.innerHTML = `
            <header class="yv-top">
              <strong style="font-size:14px">🔐 システム保管庫</strong>
              <nav class="yv-tabs">
                <button type="button" class="yv-tab${activeTab === 'accounts' ? ' is-active' : ''}" data-tab="accounts">👥 アカウント台帳</button>
                <button type="button" class="yv-tab${activeTab === 'shared' ? ' is-active' : ''}" data-tab="shared">🌐 OS共有データ</button>
                <button type="button" class="yv-tab${activeTab === 'file' ? ' is-active' : ''}" data-tab="file">💾 保存ファイル管理</button>
                <button type="button" class="yv-tab${activeTab === 'logs' ? ' is-active' : ''}" data-tab="logs">🧾 監査ログ</button>
              </nav>
              <div style="margin-left:auto;display:flex;align-items:center;gap:7px">
                <span class="yv-badge is-admin">管理者: @${esc(admin.username)}</span>
                <button type="button" class="yv-btn" id="yv-lock" style="padding:4px 9px;font-size:11px">ロック／ログアウト</button>
              </div>
            </header>
            <main class="yv-main" id="yv-main"></main>
          `;

          root.querySelectorAll('[data-tab]').forEach((b) => {
            b.addEventListener('click', () => {
              activeTab = b.dataset.tab;
              render();
            });
          });

          root.querySelector('#yv-lock').addEventListener('click', () => {
            try {
              const latest = loadVault();
              addAudit(latest, 'Vaultロック', admin.username, '管理者セッション終了');
              latest.sessionUserId = null;
              saveVault(latest);
              emitChange('logout');
            } catch (ex) {
              safeNotify('エラー', ex.message);
            }
          });

          const main = root.querySelector('#yv-main');
          if (activeTab === 'accounts') renderAccountsTab(main, vault, admin);
          else if (activeTab === 'shared') renderSharedTab(main, vault);
          else if (activeTab === 'file') renderFileTab(main, vault);
          else if (activeTab === 'logs') renderLogsTab(main, vault);
        }

        function renderAccountsTab(main, vault, admin) {
          main.innerHTML = `
            <section class="yv-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:14px">登録アカウント台帳（${vault.users.length}件）</strong>
                <button type="button" class="yv-btn is-primary" id="yv-add-user">＋ アカウント追加</button>
              </div>
              ${vault.users
                .map(
                  (u) => `
                  <div class="yv-row">
                    <div>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        <strong>${esc(u.displayName)}</strong>
                        <span style="font-size:11px;color:var(--text-muted)">@${esc(u.username)}</span>
                        <span class="yv-badge${u.role === 'admin' ? ' is-admin' : ''}">${u.role}</span>
                        <span class="yv-badge ${u.status === 'active' ? 'is-ok' : 'is-ng'}">${u.status === 'active' ? '有効' : '停止'}</span>
                      </div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px">
                        ${esc(u.email)} ・ 最終ログイン: ${esc(fmtDate(u.lastLoginAt))}
                      </div>
                    </div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap">
                      <button type="button" class="yv-btn" data-role="${esc(u.id)}" style="padding:4px 8px;font-size:10.5px">${u.role === 'admin' ? '一般へ' : '管理者へ'}</button>
                      <button type="button" class="yv-btn" data-pw="${esc(u.id)}" style="padding:4px 8px;font-size:10.5px">PW変更</button>
                      ${
                        u.id !== admin.id
                          ? `
                        <button type="button" class="yv-btn" data-status="${esc(u.id)}" style="padding:4px 8px;font-size:10.5px">${u.status === 'active' ? '停止' : '有効化'}</button>
                        <button type="button" class="yv-btn is-danger" data-del="${esc(u.id)}" style="padding:4px 8px;font-size:10.5px">削除</button>
                      `
                          : ''
                      }
                    </div>
                  </div>
                `
                )
                .join('')}
            </section>
          `;

          main.querySelector('#yv-add-user').addEventListener('click', () => {
            openModal(
              'アカウントを追加',
              `
              <form class="yv-form" id="yv-new-u">
                <label class="yv-label">表示名<input type="text" class="yv-field" id="nu-name" required maxlength="40" /></label>
                <label class="yv-label">ユーザーID<input type="text" class="yv-field" id="nu-user" required maxlength="24" /></label>
                <label class="yv-label">メール<input type="email" class="yv-field" id="nu-email" required /></label>
                <label class="yv-label">初期パスワード（6文字以上）<input type="password" class="yv-field" id="nu-pw" required minlength="6" autocomplete="new-password" /></label>
                <label class="yv-label">ロール
                  <select class="yv-field" id="nu-role">
                    <option value="user">user（一般）</option>
                    <option value="admin">admin（管理者）</option>
                  </select>
                </label>
                <div class="yv-err" id="nu-err" hidden></div>
                <div style="display:flex;justify-content:flex-end;gap:6px">
                  <button type="button" class="yv-btn" data-yv-close>キャンセル</button>
                  <button type="submit" class="yv-btn is-primary">追加する</button>
                </div>
              </form>
            `,
              (bg, close) => {
                bg.querySelector('#yv-new-u').addEventListener('submit', async (ev) => {
                  ev.preventDefault();
                  const err = bg.querySelector('#nu-err');
                  err.hidden = true;
                  try {
                    const latest = loadVault();
                    const actor = assertAdmin(latest);
                    const displayName = bg.querySelector('#nu-name').value.trim();
                    const username = bg.querySelector('#nu-user').value.trim();
                    const email = bg.querySelector('#nu-email').value.trim().toLowerCase();
                    const pw = bg.querySelector('#nu-pw').value;
                    const role = bg.querySelector('#nu-role').value === 'admin' ? 'admin' : 'user';
                    if (!displayName) throw new Error('表示名を入力してください。');
                    if (!USERNAME_RE.test(username) || !EMAIL_RE.test(email)) {
                      throw new Error('IDまたはメール形式が不正です。');
                    }
                    if (pw.length < 6) throw new Error('パスワードは6文字以上で入力してください。');
                    if (
                      latest.users.some(
                        (u) => u.username.toLowerCase() === username.toLowerCase() || u.email === email
                      )
                    ) {
                      throw new Error('IDまたはメールアドレスが既に登録されています。');
                    }
                    const salt = generateSalt();
                    latest.users.push({
                      id: makeId('u'),
                      username,
                      displayName,
                      email,
                      role,
                      status: 'active',
                      passwordSalt: salt,
                      passwordHash: await hashPassword(pw, salt),
                      createdAt: nowIso(),
                      lastLoginAt: '',
                    });
                    addAudit(latest, 'アカウント追加', actor.username, `${username} (${role})`);
                    saveVault(latest);
                    close();
                    safeNotify('アカウントを追加しました', `@${username}`);
                    emitChange('user-add');
                  } catch (ex) {
                    err.textContent = ex.message;
                    err.hidden = false;
                  }
                });
              }
            );
          });

          main.querySelectorAll('[data-role]').forEach((b) => {
            b.addEventListener('click', () => {
              const tid = b.dataset.role;
              const applyRoleChange = () => {
                try {
                  const latest = loadVault();
                  const actor = assertAdmin(latest);
                  const t = latest.users.find((u) => u.id === tid);
                  if (!t) return;
                  if (t.role === 'admin' && t.status === 'active' && countActiveAdmins(latest) <= 1) {
                    safeNotify('変更できません', '有効な管理者が最低1人必要です。');
                    return;
                  }
                  t.role = t.role === 'admin' ? 'user' : 'admin';
                  addAudit(latest, 'ロール変更', actor.username, `${t.username} → ${t.role}`);
                  saveVault(latest);
                  emitChange('role');
                } catch (ex) {
                  safeNotify('変更失敗', ex.message);
                }
              };

              const cur = vault.users.find((u) => u.id === tid);
              if (cur && cur.id === admin.id && cur.role === 'admin') {
                if (countActiveAdmins(vault) <= 1) {
                  safeNotify('変更できません', '有効な管理者が最低1人必要です。');
                  return;
                }
                openConfirmModal(
                  '自身のロール変更',
                  '自分自身を一般ユーザーに変更すると、このシステム保管庫の操作権限を失います。続行しますか？',
                  '一般ユーザーへ変更',
                  applyRoleChange,
                  true
                );
              } else {
                applyRoleChange();
              }
            });
          });

          main.querySelectorAll('[data-status]').forEach((b) => {
            b.addEventListener('click', () => {
              try {
                const latest = loadVault();
                const actor = assertAdmin(latest);
                const t = latest.users.find((u) => u.id === b.dataset.status);
                if (!t || t.id === actor.id) return;
                if (t.role === 'admin' && t.status === 'active' && countActiveAdmins(latest) <= 1) {
                  safeNotify('変更できません', '有効な管理者が最低1人必要です。');
                  return;
                }
                t.status = t.status === 'active' ? 'suspended' : 'active';
                addAudit(latest, 'ステータス変更', actor.username, `${t.username} → ${t.status}`);
                saveVault(latest);
                emitChange('status');
              } catch (ex) {
                safeNotify('変更失敗', ex.message);
              }
            });
          });

          main.querySelectorAll('[data-pw]').forEach((b) => {
            b.addEventListener('click', () => {
              const tid = b.dataset.pw;
              openModal(
                'パスワードリセット',
                `
                <form class="yv-form" id="yv-rpw">
                  <label class="yv-label">新しいパスワード（6文字以上）<input type="password" class="yv-field" id="rp-1" required minlength="6" autocomplete="new-password" /></label>
                  <label class="yv-label">確認<input type="password" class="yv-field" id="rp-2" required minlength="6" autocomplete="new-password" /></label>
                  <div class="yv-err" id="rp-err" hidden></div>
                  <div style="display:flex;justify-content:flex-end;gap:6px">
                    <button type="button" class="yv-btn" data-yv-close>キャンセル</button>
                    <button type="submit" class="yv-btn is-primary">更新</button>
                  </div>
                </form>
              `,
                (bg, close) => {
                  bg.querySelector('#yv-rpw').addEventListener('submit', async (ev) => {
                    ev.preventDefault();
                    const er = bg.querySelector('#rp-err');
                    er.hidden = true;
                    const p1 = bg.querySelector('#rp-1').value;
                    const p2 = bg.querySelector('#rp-2').value;
                    if (p1 !== p2 || p1.length < 6) {
                      er.textContent = '6文字以上で一致させてください。';
                      er.hidden = false;
                      return;
                    }
                    try {
                      const latest = loadVault();
                      const actor = assertAdmin(latest);
                      const t = latest.users.find((u) => u.id === tid);
                      if (!t) {
                        close();
                        return;
                      }
                      const salt = generateSalt();
                      t.passwordSalt = salt;
                      t.passwordHash = await hashPassword(p1, salt);
                      addAudit(latest, 'パスワード変更', actor.username, `対象: ${t.username}`);
                      saveVault(latest);
                      close();
                      safeNotify('パスワードを更新しました', `@${t.username}`);
                      emitChange('password');
                    } catch (ex) {
                      er.textContent = ex.message;
                      er.hidden = false;
                    }
                  });
                }
              );
            });
          });

          main.querySelectorAll('[data-del]').forEach((b) => {
            b.addEventListener('click', () => {
              const tid = b.dataset.del;
              const target = vault.users.find((u) => u.id === tid);
              if (!target || target.id === admin.id) return;
              if (target.role === 'admin' && target.status === 'active' && countActiveAdmins(vault) <= 1) {
                safeNotify('削除できません', '有効な管理者が最低1人必要です。');
                return;
              }
              openConfirmModal(
                'アカウントの削除',
                `「${target.displayName}（@${target.username}）」を削除します。この操作は元に戻せません。`,
                '削除する',
                () => {
                  try {
                    const latest = loadVault();
                    const actor = assertAdmin(latest);
                    const t = latest.users.find((u) => u.id === tid);
                    if (!t || t.id === actor.id) return;
                    if (t.role === 'admin' && t.status === 'active' && countActiveAdmins(latest) <= 1) return;
                    latest.users = latest.users.filter((u) => u.id !== t.id);
                    addAudit(latest, 'アカウント削除', actor.username, `対象: ${t.username}`);
                    saveVault(latest);
                    safeNotify('アカウントを削除しました', `@${t.username}`);
                    emitChange('user-delete');
                  } catch (ex) {
                    safeNotify('削除失敗', ex.message);
                  }
                },
                true
              );
            });
          });
        }

        function renderSharedTab(main, vault) {
          const cfg = vault.shared.config;
          const entries = Object.entries(vault.shared.data);

          main.innerHTML = `
            <section class="yv-card">
              <strong style="font-size:14px">OS 全体共有設定（全アプリが参照可能／編集は管理者のみ）</strong>
              <form class="yv-form" id="yv-cfg-form">
                <label class="yv-label">OS表示名<input type="text" class="yv-field" id="cfg-name" value="${esc(cfg.osName)}" maxlength="40" /></label>
                <label class="yv-label">全体お知らせバナー文言<input type="text" class="yv-field" id="cfg-ann" value="${esc(cfg.announcement)}" maxlength="240" placeholder="全アプリ共通で表示するお知らせ" /></label>
                <label class="yv-row" style="cursor:pointer"><span>新規ユーザー登録を許可</span><input type="checkbox" id="cfg-reg"${cfg.allowRegistration ? ' checked' : ''} /></label>
                <label class="yv-row" style="cursor:pointer"><span>ゲストのアプリ導入を許可</span><input type="checkbox" id="cfg-guest"${cfg.allowGuestAppInstall ? ' checked' : ''} /></label>
                <label class="yv-row" style="cursor:pointer"><span>メンテナンスモード</span><input type="checkbox" id="cfg-maint"${cfg.maintenanceMode ? ' checked' : ''} /></label>
                <div><button type="submit" class="yv-btn is-primary">共有設定を保存</button></div>
              </form>
            </section>

            <section class="yv-card">
              <strong style="font-size:14px">アプリ間共有キー・バリュー（shared.data）</strong>
              <form id="yv-kv-form" style="display:flex;gap:7px;flex-wrap:wrap">
                <input type="text" class="yv-field" id="kv-key" placeholder="キー名（例: themePreset）" style="width:180px" required maxlength="64" />
                <input type="text" class="yv-field" id="kv-val" placeholder="値（文字列またはJSON）" style="flex:1;min-width:160px" required />
                <button type="submit" class="yv-btn is-primary">保存／更新</button>
              </form>
              ${
                entries.length
                  ? entries
                      .map(
                        ([k, v]) => `
                      <div class="yv-row">
                        <div style="min-width:0;flex:1">
                          <strong>${esc(k)}</strong>
                          <div class="yv-code" style="margin-top:4px">${esc(typeof v === 'string' ? v : JSON.stringify(v))}</div>
                        </div>
                        <button type="button" class="yv-btn is-danger" data-kv-del="${esc(k)}">削除</button>
                      </div>
                    `
                      )
                      .join('')
                  : '<div style="font-size:11.5px;color:var(--text-muted)">登録された共有データはありません。</div>'
              }
            </section>
          `;

          main.querySelector('#yv-cfg-form').addEventListener('submit', (e) => {
            e.preventDefault();
            try {
              window.YuitoSystem.admin.updateConfig({
                osName: main.querySelector('#cfg-name').value,
                announcement: main.querySelector('#cfg-ann').value,
                allowRegistration: main.querySelector('#cfg-reg').checked,
                allowGuestAppInstall: main.querySelector('#cfg-guest').checked,
                maintenanceMode: main.querySelector('#cfg-maint').checked,
              });
              safeNotify('OS共有設定を保存しました');
            } catch (ex) {
              safeNotify('保存失敗', ex.message);
            }
          });

          main.querySelector('#yv-kv-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const k = main.querySelector('#kv-key').value.trim();
            const rawV = main.querySelector('#kv-val').value;
            let val = rawV;
            try {
              val = JSON.parse(rawV);
            } catch {
              /* 文字列のまま保存 */
            }
            try {
              window.YuitoSystem.shared.set(k, val);
              safeNotify('共有データを保存しました', k);
            } catch (ex) {
              safeNotify('保存失敗', ex.message);
            }
          });

          main.querySelectorAll('[data-kv-del]').forEach((b) => {
            b.addEventListener('click', () => {
              try {
                window.YuitoSystem.shared.remove(b.dataset.kvDel);
              } catch (ex) {
                safeNotify('削除失敗', ex.message);
              }
            });
          });
        }

        function renderFileTab(main, vault) {
          const canDirect = supportsFileSystemApi();
          const statusMsg = linkedFileHandle
            ? `接続中ファイル: ${linkedFileHandle.name}`
            : '未接続（ブラウザ内ストレージに保存中）';

          main.innerHTML = `
            <section class="yv-card">
              <strong style="font-size:14px">保存ファイル連携（yuitoos-accounts.json）</strong>
              <div class="yv-warn">
                静的HTML/JS構成のため、サーバー側の <code>system/yuitoos-accounts.json</code> へ自動で書き込むことはできません。通常は保護ストレージへ保存し、ここから JSON ファイルとして直接書き出し・同期できます。
              </div>
              <div class="yv-row">
                <div>
                  <strong>現在の状態</strong>
                  <div style="font-size:11px;color:var(--text-muted)">${esc(statusMsg)} ・ 最終更新: ${esc(fmtDate(vault.updatedAt))}</div>
                </div>
                <span class="yv-badge is-ok">${vault.users.length} ユーザー / ${Object.keys(vault.shared.data).length} 共有キー</span>
              </div>

              ${
                canDirect
                  ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="yv-btn" id="yv-link-save">📁 保存先JSONファイルを指定</button>
                  <button type="button" class="yv-btn" id="yv-link-open">📂 既存JSONファイルを接続</button>
                  <button type="button" class="yv-btn is-primary" id="yv-direct-write"${linkedFileHandle ? '' : ' disabled'}>直接上書き保存</button>
                  <button type="button" class="yv-btn" id="yv-direct-read"${linkedFileHandle ? '' : ' disabled'}>接続ファイルから読込</button>
                  ${linkedFileHandle ? '<button type="button" class="yv-btn" id="yv-unlink">接続解除</button>' : ''}
                </div>
              `
                  : ''
              }

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                <button type="button" class="yv-btn is-primary" id="yv-dl-full">⬇ 完全バックアップ保存（復元用・認証ハッシュ含む）</button>
                <button type="button" class="yv-btn" id="yv-dl-safe">⬇ 確認用JSON書き出し（認証情報なし）</button>
                <label class="yv-btn" style="cursor:pointer">
                  ⬆ JSONファイルから復元
                  <input type="file" id="yv-import-input" accept="application/json,.json" hidden />
                </label>
              </div>
              <div id="yv-file-err" class="yv-err" hidden></div>
            </section>
          `;

          const showErr = (m) => {
            const el = main.querySelector('#yv-file-err');
            el.textContent = m;
            el.hidden = false;
          };

          main.querySelector('#yv-link-save')?.addEventListener('click', async () => {
            try {
              await linkSaveFile();
              render();
            } catch (ex) {
              if (ex.name !== 'AbortError') showErr(ex.message);
            }
          });
          main.querySelector('#yv-link-open')?.addEventListener('click', async () => {
            try {
              await linkExistingFile();
              render();
            } catch (ex) {
              if (ex.name !== 'AbortError') showErr(ex.message);
            }
          });
          main.querySelector('#yv-unlink')?.addEventListener('click', () => {
            linkedFileHandle = null;
            render();
          });
          main.querySelector('#yv-direct-write')?.addEventListener('click', async () => {
            try {
              const name = await saveToLinkedFile();
              safeNotify('JSONファイルへ保存しました', name);
            } catch (ex) {
              showErr(ex.message);
            }
          });
          main.querySelector('#yv-direct-read')?.addEventListener('click', async () => {
            try {
              const res = await loadFromLinkedFile();
              safeNotify('JSONファイルを読み込みました', `${res.userCount}件反映`);
            } catch (ex) {
              showErr(ex.message);
            }
          });

          main.querySelector('#yv-dl-full').addEventListener('click', () => {
            try {
              const latest = loadVault();
              const actor = assertAdmin(latest);
              const payload = buildExportPayload(latest, { includeCredentials: true });
              downloadJsonFile(payload, 'yuitoos-accounts.json');
              addAudit(latest, '完全バックアップ出力', actor.username, 'yuitoos-accounts.json');
              saveVault(latest);
              safeNotify('完全バックアップを保存しました', 'yuitoos-accounts.json');
              emitChange('export');
            } catch (ex) {
              showErr(ex.message);
            }
          });

          main.querySelector('#yv-dl-safe').addEventListener('click', () => {
            try {
              const latest = loadVault();
              const actor = assertAdmin(latest);
              const payload = buildExportPayload(latest, { includeCredentials: false });
              downloadJsonFile(payload, 'yuitoos-accounts-public.json');
              addAudit(latest, '確認用JSON出力', actor.username, 'yuitoos-accounts-public.json');
              saveVault(latest);
              emitChange('export');
            } catch (ex) {
              showErr(ex.message);
            }
          });

          main.querySelector('#yv-import-input').addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              const text = await file.text();
              const latest = loadVault();
              const actor = assertAdmin(latest);
              const res = validateAndImportJson(text, actor.username);
              safeNotify('復元しました', `${res.userCount}件のアカウントを取り込みました`);
            } catch (ex) {
              showErr(ex.message);
            }
          });
        }

        function renderLogsTab(main, vault) {
          main.innerHTML = `
            <section class="yv-card">
              <strong style="font-size:14px">監査ログ（最新${vault.auditLogs.length}件）</strong>
              ${
                vault.auditLogs.length
                  ? vault.auditLogs
                      .map(
                        (l) => `
                      <div class="yv-row" style="padding:8px 11px">
                        <div>
                          <strong>${esc(l.action)}</strong>
                          <span style="font-size:11px;color:var(--text-muted)"> ・ 実行: ${esc(l.actor)}</span>
                          ${l.detail ? `<div style="font-size:11px;color:var(--text-muted)">${esc(l.detail)}</div>` : ''}
                        </div>
                        <span style="font-size:10.5px;color:var(--text-muted)">${esc(fmtDate(l.at))}</span>
                      </div>
                    `
                      )
                      .join('')
                  : '<div style="color:var(--text-muted)">まだログはありません。</div>'
              }
            </section>
          `;
        }

        function render() {
          closeModal();
          const vault = loadVault();
          const user = getActiveUser(vault);
          if (!user || user.role !== 'admin') {
            renderGate(vault, user);
          } else {
            renderAdminConsole(vault, user);
          }
        }

        const unsub = window.YuitoSystem.onChange(() => render());
        ctx?.onClose?.(() => {
          closeModal();
          unsub();
        });
        render();
      },
    });
  }
})();