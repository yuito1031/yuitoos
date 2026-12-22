/* ===== YuitoOS Store App: YuiSearch (Live Web Search & Mini Browser) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuisearch';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuisearch_app_data';

  const EXTERNAL_ENGINES = [
    { id: 'google', label: 'Google', url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
    { id: 'yahoo', label: 'Yahoo! JAPAN', url: (q) => `https://search.yahoo.co.jp/search?p=${encodeURIComponent(q)}` },
    { id: 'ddg', label: 'DuckDuckGo', url: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}` },
    { id: 'bing', label: 'Bing', url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
    { id: 'youtube', label: 'YouTube', url: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
  ];

  const DEFAULT_BOOKMARKS = [
    { title: 'Wikipedia 日本語版', url: 'https://ja.wikipedia.org/' },
    { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/ja/' },
    { title: 'Qiita', url: 'https://qiita.com/' },
    { title: 'GitHub', url: 'https://github.com/' },
  ];

  const TRENDING_TOPICS = ['人工知能', '宇宙開発', 'JavaScript', '富士山', '日本の城', '量子コンピュータ'];

  const COMMON_TLDS =
    /^(?:[a-z0-9-]+\.)+(?:com|net|org|jp|io|dev|app|ai|edu|gov|co|me|info|biz|tv|gg|xyz|wiki|site|tech|cloud|page|news|blog)(?:\/.*)?$/i;

  // =========================================================================
  // 1. ユーティリティ & OS安全ラッパー
  // =========================================================================
  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function storageGet(key, fallback) {
    try {
      if (OS.storage && typeof OS.storage.get === 'function') {
        const val = OS.storage.get(key, fallback);
        return val === undefined ? fallback : val;
      }
    } catch {
      // ignore
    }
    return fallback;
  }

  function storageSet(key, value) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        OS.storage.set(key, value);
      }
    } catch {
      // ignore
    }
  }

  function notifySafe(title, msg = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, msg, { silent: true });
    }
  }

  function stripHtmlSafe(html) {
    try {
      const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
      return (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
    } catch {
      return String(html || '').replace(/<[^>]*>/g, '').trim();
    }
  }

  function safeHttpUrl(url) {
    try {
      const u = new URL(String(url || '').trim());
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch {
      // ignore
    }
    return '';
  }

  // 検索バー用：Node.js / Vue.js 等をURL誤判定しない厳密チェック
  function detectDirectUrl(raw) {
    const s = String(raw || '').trim();
    if (!s || /\s/.test(s)) return '';
    if (/^https?:\/\//i.test(s)) return safeHttpUrl(s);
    if (/^www\.[a-z0-9-]+(?:\.[a-z0-9-]+)+/i.test(s)) return safeHttpUrl(`https://${s}`);
    if (COMMON_TLDS.test(s)) return safeHttpUrl(`https://${s}`);
    return '';
  }

  // URLブラウザのアドレスバー用：ホスト名入力にも https:// を自動補完
  function normalizeAddressBarUrl(raw) {
    const s = String(raw || '').trim();
    if (!s || /\s/.test(s)) return '';
    if (/^https?:\/\//i.test(s)) return safeHttpUrl(s);
    if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/.*)?$/i.test(s)) return safeHttpUrl(`https://${s}`);
    return '';
  }

  function formatDateJp(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function highlightQueryHtml(text, query, esc) {
    const safe = esc(text || '');
    const tokens = String(query || '')
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 2)
      .slice(0, 5);
    if (!tokens.length) return safe;
    const escapedRe = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return safe.replace(new RegExp(`(${escapedRe})`, 'gi'), '<mark class="ysr-mark">$1</mark>');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  // =========================================================================
  // 2. ライブネットワーク検索API群（CORS対応・APIキー不要・AbortSignal対応）
  // =========================================================================
  async function fetchSuggest(query, lang, signal) {
    const host = lang === 'en' ? 'en.wikipedia.org' : 'ja.wikipedia.org';
    const url = `https://${host}/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=6&format=json&origin=*`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.[1]) ? data[1] : [];
  }

  async function searchWikipedia(query, lang, signal) {
    const t0 = performance.now();
    const host = lang === 'en' ? 'en.wikipedia.org' : 'ja.wikipedia.org';
    const url =
      `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}` +
      `&srlimit=12&utf8=1&format=json&origin=*`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Wikipedia検索エラー (HTTP ${res.status})`);
    const data = await res.json();
    const list = data?.query?.search || [];
    const latency = Math.round(performance.now() - t0);
    const total = data?.query?.searchinfo?.totalhits || list.length;

    return {
      lang,
      latency,
      total,
      items: list.map((it) => ({
        pageid: it.pageid,
        title: it.title,
        snippet: stripHtmlSafe(it.snippet),
        updated: formatDateJp(it.timestamp),
        wordcount: it.wordcount || 0,
        url: `https://${host}/wiki/${encodeURIComponent(it.title)}`,
      })),
    };
  }

  async function fetchWikiArticle(pageid, lang, signal) {
    const host = lang === 'en' ? 'en.wikipedia.org' : 'ja.wikipedia.org';
    const url =
      `https://${host}/w/api.php?action=query&prop=extracts|pageimages|info&inprop=url` +
      `&exintro=1&explaintext=1&pithumbsize=640&pageids=${encodeURIComponent(pageid)}&format=json&origin=*`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`記事取得エラー (HTTP ${res.status})`);
    const data = await res.json();
    const page = data?.query?.pages?.[String(pageid)];
    if (!page) throw new Error('記事データが見つかりませんでした');
    return {
      pageid: String(pageid),
      title: page.title || '',
      extract: page.extract || '概要テキストがありません。元のページで詳細をご覧ください。',
      thumb: safeHttpUrl(page.thumbnail?.source || ''),
      url: safeHttpUrl(page.fullurl || `https://${host}/?curid=${pageid}`),
    };
  }

  async function searchImages(query, signal) {
    const t0 = performance.now();
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6` +
      `&gsrsearch=${encodeURIComponent(query)}&gsrlimit=24&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=480&format=json&origin=*`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`画像検索エラー (HTTP ${res.status})`);
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    const items = pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        if (!info || !String(info.mime || '').startsWith('image/')) return null;
        const thumb = safeHttpUrl(info.thumburl || info.url);
        const orig = safeHttpUrl(info.url);
        const pageUrl = safeHttpUrl(info.descriptionurl || info.url);
        if (!thumb || !orig) return null;
        return {
          title: String(p.title || '').replace(/^File:/i, ''),
          thumb,
          url: orig,
          pageUrl: pageUrl || orig,
          width: info.width || 0,
          height: info.height || 0,
        };
      })
      .filter(Boolean);

    return { latency: Math.round(performance.now() - t0), items };
  }

  async function searchTech(query, signal) {
    const t0 = performance.now();
    const [qiitaRes, ghRes] = await Promise.allSettled([
      fetch(`https://qiita.com/api/v2/items?page=1&per_page=8&query=${encodeURIComponent(query)}`, { signal }).then(
        async (r) => {
          if (r.status === 403 || r.status === 429) return { rateLimited: true, items: [] };
          if (!r.ok) return { error: `HTTP ${r.status}`, items: [] };
          const json = await r.json();
          return { items: Array.isArray(json) ? json : [] };
        }
      ),
      fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=8&sort=stars`, { signal }).then(
        async (r) => {
          if (r.status === 403 || r.status === 429) return { rateLimited: true, items: [] };
          if (!r.ok) return { error: `HTTP ${r.status}`, items: [] };
          const json = await r.json();
          return { items: Array.isArray(json?.items) ? json.items : [] };
        }
      ),
    ]);

    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (qiitaRes.status === 'rejected' && ghRes.status === 'rejected') {
      throw new Error('ネットワークに接続できませんでした');
    }

    const qVal = qiitaRes.status === 'fulfilled' ? qiitaRes.value : { error: '取得失敗', items: [] };
    const gVal = ghRes.status === 'fulfilled' ? ghRes.value : { error: '取得失敗', items: [] };

    const qiita = (qVal.items || [])
      .map((a) => {
        const url = safeHttpUrl(a.url);
        if (!url) return null;
        return {
          title: a.title || '',
          url,
          author: a.user?.id || 'unknown',
          likes: a.likes_count || 0,
          tags: (a.tags || []).slice(0, 4).map((t) => t.name).filter(Boolean),
          updated: formatDateJp(a.updated_at),
        };
      })
      .filter(Boolean);

    const repos = (gVal.items || [])
      .map((r) => {
        const url = safeHttpUrl(r.html_url);
        if (!url) return null;
        return {
          name: r.full_name || '',
          desc: r.description || '',
          url,
          stars: r.stargazers_count || 0,
          forks: r.forks_count || 0,
          lang: r.language || '',
          updated: formatDateJp(r.updated_at),
        };
      })
      .filter(Boolean);

    return {
      latency: Math.round(performance.now() - t0),
      qiita,
      repos,
      qiitaNote: qVal.rateLimited ? 'Qiita API の一時的なリクエスト上限に達しました。しばらく待ってから再試行してください。' : qVal.error || '',
      ghNote: gVal.rateLimited ? 'GitHub API のレート制限に達しました。1分ほど待ってから再試行してください。' : gVal.error || '',
    };
  }

  // =========================================================================
  // 3. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ysr-app, .ysr-app * {
        box-sizing: border-box;
      }
      .ysr-app [hidden] {
        display: none !important;
      }
      .ysr-app button,
      .ysr-app input,
      .ysr-app select {
        font-family: inherit;
      }
      .ysr-app button:focus-visible,
      .ysr-app input:focus-visible,
      .ysr-app select:focus-visible,
      .ysr-app a:focus-visible,
      .ysr-img-card:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ysr-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        position: relative;
        container-type: inline-size;
        container-name: ysr;
      }
      /* トップバー */
      .ysr-header {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 14px 8px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ysr-bar-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ysr-brand {
        border: none;
        background: none;
        color: var(--text);
        font-size: 15px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        padding: 0;
        white-space: nowrap;
      }
      .ysr-search-wrap {
        flex: 1;
        min-width: 220px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ysr-input-box {
        flex: 1;
        min-width: 0;
        position: relative;
        display: flex;
        align-items: center;
      }
      .ysr-input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 32px 7px 14px;
        font-size: 12.5px;
        outline: none;
        min-width: 0;
      }
      .ysr-input:focus {
        border-color: #0ea5e9;
        box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.2);
      }
      .ysr-clear-btn {
        position: absolute;
        right: 8px;
        border: none;
        background: transparent;
        color: var(--text-muted);
        width: 22px;
        height: 22px;
        border-radius: 50%;
        font-size: 11px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ysr-clear-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ysr-suggest {
        position: absolute;
        left: 0;
        right: 0;
        top: calc(100% + 5px);
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        border-radius: 12px;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.35);
        z-index: 30;
        overflow: hidden;
      }
      .ysr-sug-item {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--text);
        padding: 8px 13px;
        text-align: left;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ysr-sug-item:hover,
      .ysr-sug-item.is-selected {
        background: var(--hover);
      }
      .ysr-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 12px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: background 0.12s ease, filter 0.12s ease;
      }
      .ysr-btn:hover:not(:disabled) { background: var(--hover); }
      .ysr-btn:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }
      .ysr-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #ffffff;
      }
      .ysr-btn.is-primary:hover:not(:disabled) { filter: brightness(1.08); }
      .ysr-net-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        background: rgba(16, 185, 129, 0.16);
        color: #10b981;
        white-space: nowrap;
      }
      .ysr-net-pill.is-off {
        background: rgba(239, 68, 68, 0.16);
        color: #ef4444;
      }
      /* タブバー */
      .ysr-tabs {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ysr-tab {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 11px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .ysr-tab:hover { background: var(--hover); color: var(--text); }
      .ysr-tab.is-active {
        background: rgba(14, 165, 233, 0.18);
        color: #0ea5e9;
      }
      .ysr-select {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 3px 8px;
        font-size: 11px;
        font-weight: 700;
        outline: none;
      }
      /* メインコンテンツ */
      .ysr-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 15px 18px 26px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .ysr-main > :not(.ysr-browser-wrap) {
        flex-shrink: 0;
      }
      /* ホーム画面 */
      .ysr-home {
        max-width: 700px;
        width: 100%;
        margin: 10px auto;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .ysr-hero-box {
        text-align: center;
        padding: 22px 18px;
        border-radius: 16px;
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.15), rgba(37, 99, 235, 0.14));
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 9px;
      }
      .ysr-chips {
        display: flex;
        gap: 7px;
        flex-wrap: wrap;
      }
      .ysr-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .ysr-chip:hover {
        border-color: #0ea5e9;
        background: var(--hover);
      }
      /* 検索結果レイアウト */
      .ysr-split {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 320px;
        gap: 16px;
        align-items: start;
      }
      @container ysr (max-width: 740px) {
        .ysr-split {
          grid-template-columns: 1fr;
        }
      }
      .ysr-results {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ysr-card {
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 5px;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .ysr-card:hover {
        border-color: #0ea5e9;
      }
      .ysr-card.is-selected {
        border-color: #0ea5e9;
        box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.35);
      }
      .ysr-card-title {
        font-size: 14.5px;
        font-weight: 900;
        color: #38bdf8;
        cursor: pointer;
        text-decoration: none;
        background: none;
        border: none;
        padding: 0;
        text-align: left;
      }
      [data-theme="light"] .ysr-card-title {
        color: #0284c7;
      }
      .ysr-card-title:hover { text-decoration: underline; }
      .ysr-card-url {
        font-size: 10.5px;
        color: var(--text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ysr-card-desc {
        font-size: 12px;
        line-height: 1.58;
        color: var(--text);
      }
      .ysr-mark {
        background: rgba(14, 165, 233, 0.25);
        color: inherit;
        border-radius: 3px;
        padding: 0 2px;
        font-weight: 800;
      }
      /* 記事プレビューサイドパネル */
      .ysr-reader {
        position: sticky;
        top: 0;
        padding: 14px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ysr-reader img {
        width: 100%;
        max-height: 195px;
        object-fit: cover;
        border-radius: 9px;
        background: #0f172a;
      }
      /* 画像グリッド */
      .ysr-img-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 12px;
      }
      .ysr-img-card {
        border-radius: 11px;
        overflow: hidden;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        transition: transform 0.13s ease, border-color 0.13s ease;
      }
      .ysr-img-card:hover {
        transform: translateY(-2px);
        border-color: #0ea5e9;
      }
      .ysr-img-card img {
        width: 100%;
        aspect-ratio: 4 / 3;
        object-fit: cover;
        background: #0f172a;
        display: block;
      }
      /* 技術タグボタン */
      .ysr-tag-btn {
        border: none;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 6px;
        background: var(--hover);
        color: var(--text);
        cursor: pointer;
      }
      .ysr-tag-btn:hover {
        background: rgba(14, 165, 233, 0.22);
        color: #0ea5e9;
      }
      /* URLブラウザビュー */
      .ysr-browser-wrap {
        flex: 1;
        min-height: 360px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ysr-iframe-box {
        flex: 1;
        min-height: 320px;
        position: relative;
        display: flex;
        flex-direction: column;
      }
      .ysr-iframe {
        flex: 1;
        width: 100%;
        min-height: 320px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: #ffffff;
      }
      .ysr-load-bar {
        position: absolute;
        left: 12px;
        right: 12px;
        top: 0;
        height: 3px;
        border-radius: 999px;
        background: linear-gradient(90deg, #0ea5e9, #38bdf8, #2563eb);
        opacity: 0.9;
        z-index: 2;
      }
      /* 画像拡大モーダル */
      .ysr-modal-bg {
        position: absolute;
        inset: 0;
        background: rgba(2, 6, 23, 0.84);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 35;
        padding: 16px;
      }
      .ysr-modal {
        width: min(680px, 100%);
        max-height: 94%;
        overflow-y: auto;
        padding: 15px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
      }
      .ysr-modal img {
        width: 100%;
        max-height: 380px;
        object-fit: contain;
        border-radius: 9px;
        background: #090d16;
      }
      /* ローディングスケルトン */
      .ysr-skel {
        height: 82px;
        border-radius: 12px;
        background: linear-gradient(90deg, var(--tile-bg) 25%, var(--hover) 50%, var(--tile-bg) 75%);
        background-size: 200% 100%;
        animation: ysr-shimmer 1.2s infinite linear;
        border: 1px solid var(--border);
      }
      @keyframes ysr-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const history = Array.isArray(raw?.history)
      ? [...new Set(raw.history.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()))].slice(0, 15)
      : [];

    const rawBm = Array.isArray(raw?.bookmarks) ? raw.bookmarks : [];
    const bookmarks = rawBm
      .map((b) => {
        if (!b || typeof b !== 'object') return null;
        const url = safeHttpUrl(b.url);
        if (!url) return null;
        const title = typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 40) : new URL(url).hostname;
        return { title, url };
      })
      .filter(Boolean);

    const defaultEngine = EXTERNAL_ENGINES.some((e) => e.id === raw?.defaultEngine) ? raw.defaultEngine : 'google';

    return {
      history,
      bookmarks: bookmarks.length ? bookmarks : [...DEFAULT_BOOKMARKS],
      defaultEngine,
      wikiLang: raw?.wikiLang === 'en' ? 'en' : 'ja',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiSearch',
    description: 'リアルタイムネット検索＆ミニブラウザ。ウェブ百科・画像・技術記事(Qiita/GitHub)検索と検索サジェスト対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7.5"/><line x1="20" y1="20" x2="16.4" y2="16.4"/><path d="M11 3.5c2.2 2 2.2 13 0 15"/><path d="M11 3.5c-2.2 2-2.2 13 0 15"/><line x1="3.8" y1="11" x2="18.2" y2="11"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    width: 980,
    height: 640,
    minWidth: 620,
    minHeight: 460,
    order: 490,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      let activeTab = 'web'; // 'web' | 'images' | 'tech' | 'browser'
      let currentQuery = '';
      let lastLatency = null;
      let isLoading = false;
      let lastError = '';

      // ブラウザ履歴スタック
      let navStack = ['https://ja.wikipedia.org/'];
      let navIndex = 0;
      const getBrowserUrl = () => navStack[navIndex] || 'https://ja.wikipedia.org/';

      // サジェスト状態
      let suggestTimer = null;
      let suggestAbort = null;
      let suggestItems = [];
      let suggestIdx = -1;

      // 検索・記事取得の中断制御とキャッシュ
      let searchAbort = null;
      let searchSeq = 0;
      let articleAbort = null;
      let articleSeq = 0;
      const resultCache = new Map();

      let webData = null;
      let imgData = null;
      let techData = null;
      let selectedArticle = null;
      let selectedPageId = '';
      let articleLoading = false;
      let activeModalImgIdx = -1;

      body.innerHTML = `
        <div class="ysr-app">
          <header class="ysr-header">
            <div class="ysr-bar-row">
              <button type="button" class="ysr-brand" id="ysr-logo">🌐 YuiSearch</button>

              <div class="ysr-search-wrap">
                <div class="ysr-input-box">
                  <input type="text" class="ysr-input" id="ysr-q" placeholder="キーワード検索、またはURLを入力（Ctrl+K）" autocomplete="off" aria-label="検索キーワードまたはURL" />
                  <button type="button" class="ysr-clear-btn" id="ysr-clear" aria-label="入力をクリア" hidden>✕</button>
                  <div class="ysr-suggest" id="ysr-suggest" role="listbox" hidden></div>
                </div>
                <button type="button" class="ysr-btn is-primary" id="ysr-go">🔍 検索</button>
              </div>

              <span class="ysr-net-pill" id="ysr-net-pill">🟢 オンライン</span>
            </div>

            <div class="ysr-tabs" id="ysr-tabs" role="tablist">
              <button type="button" class="ysr-tab is-active" data-tab="web" role="tab">🌐 ウェブ・百科</button>
              <button type="button" class="ysr-tab" data-tab="images" role="tab">🖼️ 画像</button>
              <button type="button" class="ysr-tab" data-tab="tech" role="tab">💻 技術・開発</button>
              <button type="button" class="ysr-tab" data-tab="browser" role="tab">🧭 URLブラウザ</button>

              <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span style="font-size:10.5px;color:var(--text-muted)">外部検索:</span>
                <select class="ysr-select" id="ysr-ext-eng" aria-label="外部検索エンジン">
                  ${EXTERNAL_ENGINES.map(
                    (e) => `<option value="${e.id}"${store.defaultEngine === e.id ? ' selected' : ''}>${esc(e.label)}</option>`
                  ).join('')}
                </select>
                <button type="button" class="ysr-btn" id="ysr-ext-open" style="padding:4px 9px;font-size:11px">↗ 外部で開く</button>
              </div>
            </div>
          </header>

          <main class="ysr-main" id="ysr-main"></main>

          <div class="ysr-modal-bg" id="ysr-img-modal" role="dialog" aria-modal="true" aria-label="画像プレビュー" hidden></div>
        </div>
      `;

      const appRoot = body.querySelector('.ysr-app');
      const qInput = body.querySelector('#ysr-q');
      const clearBtn = body.querySelector('#ysr-clear');
      const suggestEl = body.querySelector('#ysr-suggest');
      const netPill = body.querySelector('#ysr-net-pill');
      const mainEl = body.querySelector('#ysr-main');
      const imgModal = body.querySelector('#ysr-img-modal');
      const extSel = body.querySelector('#ysr-ext-eng');

      const persist = () => storageSet(STORAGE_KEY, store);

      function syncClearBtn() {
        clearBtn.hidden = !qInput.value.length;
      }

      function hideSuggest() {
        suggestEl.hidden = true;
        suggestItems = [];
        suggestIdx = -1;
      }

      function renderSuggest() {
        if (!suggestItems.length) {
          hideSuggest();
          return;
        }
        suggestEl.innerHTML = suggestItems
          .map(
            (s, i) =>
              `<button type="button" class="ysr-sug-item${i === suggestIdx ? ' is-selected' : ''}" data-sug="${esc(
                s
              )}" role="option" aria-selected="${i === suggestIdx}">🔍 ${esc(s)}</button>`
          )
          .join('');
        suggestEl.hidden = false;
      }

      function updateNetStatus() {
        const online = navigator.onLine !== false;
        netPill.classList.toggle('is-off', !online);
        if (!online) {
          netPill.textContent = '🔴 オフライン';
        } else {
          netPill.textContent = lastLatency !== null ? `🟢 オンライン ・ ${lastLatency}ms` : '🟢 オンライン';
        }
      }

      function updateTabs() {
        body.querySelectorAll('#ysr-tabs [data-tab]').forEach((b) => {
          const on = b.dataset.tab === activeTab;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
      }

      function addHistory(query) {
        const q = query.trim();
        if (!q) return;
        store.history = [q, ...store.history.filter((x) => x !== q)].slice(0, 15);
        persist();
      }

      function navigateBrowser(url, push = true) {
        const safe = safeHttpUrl(url);
        if (!safe) return;
        if (push && navStack[navIndex] !== safe) {
          navStack = navStack.slice(0, navIndex + 1);
          navStack.push(safe);
          if (navStack.length > 30) navStack.shift();
          navIndex = navStack.length - 1;
        }
        activeTab = 'browser';
        updateTabs();
        renderMain();
      }

      function openExternalSearch(query, engineId = store.defaultEngine) {
        const q = (query || qInput.value || '').trim();
        if (!q) {
          notifySafe('検索キーワードを入力してください');
          return;
        }
        const eng = EXTERNAL_ENGINES.find((e) => e.id === engineId) || EXTERNAL_ENGINES[0];
        window.open(eng.url(q), '_blank', 'noopener,noreferrer');
      }

      // ===== 検索実行（中断制御＋キャッシュ付き） =====
      async function runSearch(rawInput, forceTab = null, forceRefresh = false) {
        hideSuggest();
        const text = String(rawInput ?? qInput.value).trim();
        if (!text) return;

        // 検索バーからの直接URL入力ならブラウザタブへ
        if (!forceTab) {
          const directUrl = detectDirectUrl(text);
          if (directUrl) {
            qInput.value = directUrl;
            syncClearBtn();
            navigateBrowser(directUrl, true);
            return;
          }
        }

        if (forceTab) activeTab = forceTab;
        if (activeTab === 'browser') activeTab = 'web';

        currentQuery = text;
        qInput.value = text;
        syncClearBtn();
        addHistory(text);
        updateTabs();

        const targetTab = activeTab;
        const lang = store.wikiLang;
        const cacheKey = targetTab === 'web' ? `web:${lang}:${text}` : `${targetTab}:${text}`;

        if (!forceRefresh && resultCache.has(cacheKey)) {
          const cached = resultCache.get(cacheKey);
          isLoading = false;
          lastError = '';
          lastLatency = cached.latency ?? 0;
          if (targetTab === 'web') {
            webData = cached;
            if (!webData.items.some((x) => String(x.pageid) === selectedPageId)) {
              selectedArticle = null;
              selectedPageId = '';
              if (webData.items[0]) loadArticlePreview(webData.items[0].pageid, lang);
            }
          } else if (targetTab === 'images') {
            imgData = cached;
          } else if (targetTab === 'tech') {
            techData = cached;
          }
          updateNetStatus();
          renderMain();
          return;
        }

        if (searchAbort) searchAbort.abort();
        if (articleAbort) articleAbort.abort();
        searchAbort = new AbortController();
        const mySeq = ++searchSeq;
        const { signal } = searchAbort;

        isLoading = true;
        lastError = '';
        renderMain();

        try {
          if (targetTab === 'web') {
            const res = await searchWikipedia(text, lang, signal);
            if (mySeq !== searchSeq) return;
            webData = res;
            resultCache.set(cacheKey, res);
            lastLatency = res.latency;
            selectedArticle = null;
            selectedPageId = '';
            isLoading = false;
            updateNetStatus();
            renderMain();
            if (res.items[0]) {
              loadArticlePreview(res.items[0].pageid, lang);
            }
          } else if (targetTab === 'images') {
            const res = await searchImages(text, signal);
            if (mySeq !== searchSeq) return;
            imgData = res;
            resultCache.set(cacheKey, res);
            lastLatency = res.latency;
            isLoading = false;
            updateNetStatus();
            renderMain();
          } else if (targetTab === 'tech') {
            const res = await searchTech(text, signal);
            if (mySeq !== searchSeq) return;
            techData = res;
            resultCache.set(cacheKey, res);
            lastLatency = res.latency;
            isLoading = false;
            updateNetStatus();
            renderMain();
          }
        } catch (err) {
          if (err?.name === 'AbortError' || mySeq !== searchSeq) return;
          lastError =
            navigator.onLine === false
              ? '現在オフラインです。ネットワーク接続を確認してください。'
              : err?.message || '通信エラーが発生しました。';
          isLoading = false;
          updateNetStatus();
          renderMain();
        }
      }

      // 記事サイドパネルだけを部分更新（検索結果のスクロール位置を維持）
      function renderReaderHtml() {
        if (articleLoading) {
          return '<div style="padding:26px;text-align:center;color:var(--text-muted)">📖 記事を読み込み中...</div>';
        }
        if (!selectedArticle) {
          return '<div style="font-size:11.5px;color:var(--text-muted);line-height:1.55">検索結果のタイトルまたは「📖 アプリ内で読む」を押すと、ここに記事の概要と写真が表示されます。</div>';
        }
        const safeUrl = safeHttpUrl(selectedArticle.url);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <span style="font-size:10.5px;font-weight:800;color:#0ea5e9">📖 クイックリーダー</span>
            <button type="button" class="ysr-btn" id="ysr-copy-ext" style="padding:2px 8px;font-size:10px">📋 概要コピー</button>
          </div>
          ${selectedArticle.thumb ? `<img src="${esc(selectedArticle.thumb)}" alt="" />` : ''}
          <h2 style="margin:0;font-size:16px;font-weight:900">${esc(selectedArticle.title)}</h2>
          <div style="font-size:12px;line-height:1.68;white-space:pre-wrap">${esc(selectedArticle.extract.slice(0, 900))}${
            selectedArticle.extract.length > 900 ? '...' : ''
          }</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
            ${
              safeUrl
                ? `<a class="ysr-btn is-primary" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">↗ 全文を読む</a>
                   <button type="button" class="ysr-btn" data-open-in-browser="${esc(safeUrl)}">🧭 内部ブラウザ</button>`
                : ''
            }
          </div>
        `;
      }

      function syncReaderPanel() {
        const readerEl = mainEl.querySelector('#ysr-reader');
        if (readerEl) {
          readerEl.innerHTML = renderReaderHtml();
          readerEl.querySelector('#ysr-copy-ext')?.addEventListener('click', async () => {
            if (!selectedArticle) return;
            const ok = await copyText(`${selectedArticle.title}\n\n${selectedArticle.extract}\n${selectedArticle.url}`);
            notifySafe(ok ? '記事概要をコピーしました' : 'コピーできませんでした');
          });
        }
        mainEl.querySelectorAll('.ysr-card[data-card-pid]').forEach((card) => {
          card.classList.toggle('is-selected', card.dataset.cardPid === selectedPageId);
        });
      }

      async function loadArticlePreview(pageid, lang = store.wikiLang) {
        if (articleAbort) articleAbort.abort();
        articleAbort = new AbortController();
        const mySeq = ++articleSeq;
        selectedPageId = String(pageid);
        articleLoading = true;
        syncReaderPanel();

        try {
          const art = await fetchWikiArticle(pageid, lang, articleAbort.signal);
          if (mySeq !== articleSeq || activeTab !== 'web') return;
          selectedArticle = art;
        } catch (err) {
          if (err?.name === 'AbortError' || mySeq !== articleSeq) return;
          selectedArticle = null;
        } finally {
          if (mySeq === articleSeq) {
            articleLoading = false;
            syncReaderPanel();
          }
        }
      }

      // ===== 外部検索ショートカットバー =====
      function renderExternalBar(q) {
        return `
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 11px;border-radius:10px;background:var(--tile-bg);border:1px solid var(--border)">
            <span style="font-size:11px;font-weight:800;color:var(--text-muted)">↗ 「${esc(q)}」を外部サイトで検索：</span>
            ${EXTERNAL_ENGINES.map(
              (e) => `<button type="button" class="ysr-btn" data-ext-go="${e.id}" style="padding:3px 9px;font-size:11px">${esc(e.label)}</button>`
            ).join('')}
          </div>
        `;
      }

      // ===== メイン描画 =====
      function renderMain() {
        updateTabs();
        updateNetStatus();

        // URLブラウザタブ
        if (activeTab === 'browser') {
          const currentUrl = getBrowserUrl();
          const safeUrl = safeHttpUrl(currentUrl);
          const isBookmarked = store.bookmarks.some((b) => b.url === safeUrl);

          mainEl.innerHTML = `
            <div class="ysr-browser-wrap">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <button type="button" class="ysr-btn" id="ysr-b-back" ${navIndex <= 0 ? 'disabled' : ''} aria-label="戻る" style="padding:5px 9px">◀</button>
                <button type="button" class="ysr-btn" id="ysr-b-fwd" ${navIndex >= navStack.length - 1 ? 'disabled' : ''} aria-label="進む" style="padding:5px 9px">▶</button>
                <button type="button" class="ysr-btn" id="ysr-b-reload" aria-label="再読み込み" style="padding:5px 9px">↻</button>
                <input type="text" class="ysr-input" id="ysr-b-url" value="${esc(currentUrl)}" placeholder="https://example.com" style="flex:1;min-width:180px;border-radius:10px;padding:6px 11px" />
                <button type="button" class="ysr-btn is-primary" id="ysr-b-go">開く</button>
                <button type="button" class="ysr-btn" id="ysr-b-bm">${isBookmarked ? '★ 登録済' : '☆ ブックマーク'}</button>
                ${safeUrl ? `<a class="ysr-btn" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">↗ 外部タブ</a>` : ''}
              </div>

              <div class="ysr-chips">
                ${store.bookmarks
                  .map(
                    (b, i) => `
                  <span class="ysr-chip" data-bm-open="${esc(b.url)}">
                    <span>🔖 ${esc(b.title)}</span>
                    <button type="button" data-bm-del="${i}" aria-label="${esc(b.title)}を削除" style="border:none;background:none;color:var(--text-muted);cursor:pointer;padding:0 2px;font-size:10px">✕</button>
                  </span>
                `
                  )
                  .join('')}
              </div>

              <div style="font-size:11px;color:var(--text-muted)">
                ※ 一部のサイト（Google・YouTube・GitHub等）はセキュリティ仕様（X-Frame-Options）によりフレーム内表示が制限されます。表示されない場合は「↗ 外部タブ」をご利用ください。
              </div>

              <div class="ysr-iframe-box">
                ${safeUrl ? '<div class="ysr-load-bar" id="ysr-if-bar"></div>' : ''}
                ${
                  safeUrl
                    ? `<iframe class="ysr-iframe" id="ysr-iframe" src="${esc(safeUrl)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerpolicy="no-referrer"></iframe>`
                    : ''
                }
              </div>
            </div>
          `;

          const urlIn = mainEl.querySelector('#ysr-b-url');
          const iframeEl = mainEl.querySelector('#ysr-iframe');
          const loadBar = mainEl.querySelector('#ysr-if-bar');
          if (iframeEl && loadBar) {
            iframeEl.addEventListener('load', () => {
              loadBar.hidden = true;
            });
          }

          const openB = () => {
            const u = normalizeAddressBarUrl(urlIn.value);
            if (!u) {
              notifySafe('有効なURL（https://...）を入力してください');
              return;
            }
            navigateBrowser(u, true);
          };

          mainEl.querySelector('#ysr-b-back').addEventListener('click', () => {
            if (navIndex > 0) {
              navIndex--;
              renderMain();
            }
          });
          mainEl.querySelector('#ysr-b-fwd').addEventListener('click', () => {
            if (navIndex < navStack.length - 1) {
              navIndex++;
              renderMain();
            }
          });
          mainEl.querySelector('#ysr-b-reload').addEventListener('click', () => {
            renderMain();
          });
          mainEl.querySelector('#ysr-b-go').addEventListener('click', openB);
          urlIn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.isComposing) openB();
          });
          mainEl.querySelector('#ysr-b-bm').addEventListener('click', () => {
            const u = normalizeAddressBarUrl(urlIn.value);
            if (!u) {
              notifySafe('ブックマークできる有効なURLがありません');
              return;
            }
            const existingIdx = store.bookmarks.findIndex((b) => b.url === u);
            if (existingIdx >= 0) {
              store.bookmarks.splice(existingIdx, 1);
              notifySafe('ブックマークから削除しました');
            } else {
              const host = new URL(u).hostname.replace(/^www\./, '');
              store.bookmarks.unshift({ title: host, url: u });
              notifySafe('ブックマークに追加しました', host);
            }
            persist();
            renderMain();
          });
          mainEl.querySelectorAll('[data-bm-open]').forEach((el) => {
            el.addEventListener('click', (e) => {
              if (e.target.closest('[data-bm-del]')) return;
              navigateBrowser(el.dataset.bmOpen, true);
            });
          });
          mainEl.querySelectorAll('[data-bm-del]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              store.bookmarks.splice(Number(btn.dataset.bmDel), 1);
              persist();
              renderMain();
            });
          });
          return;
        }

        // 未検索時（スタート画面）
        if (!currentQuery) {
          mainEl.innerHTML = `
            <div class="ysr-home">
              <div class="ysr-hero-box">
                <div style="font-size:38px">🌐</div>
                <h1 style="margin:0;font-size:21px;font-weight:900">YuiSearch ライブネット検索</h1>
                <div style="font-size:12px;color:var(--text-muted);line-height:1.6">
                  インターネットに接続して、百科事典・画像・技術記事（Qiita / GitHub）をアプリ内ですぐに検索できます。<br>
                  上のバーに気になる言葉を入力して Enter を押してみよう！
                </div>
              </div>

              <section>
                <div style="font-size:12.5px;font-weight:900;margin-bottom:8px">🔥 おすすめの検索キーワード</div>
                <div class="ysr-chips">
                  ${TRENDING_TOPICS.map((t) => `<button type="button" class="ysr-chip" data-run-q="${esc(t)}">🔍 ${esc(t)}</button>`).join('')}
                </div>
              </section>

              ${
                store.history.length
                  ? `
                <section>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <strong style="font-size:12.5px">🕒 最近の検索履歴</strong>
                    <button type="button" class="ysr-btn" id="ysr-clr-hist" style="padding:3px 9px;font-size:10.5px">履歴を消去</button>
                  </div>
                  <div class="ysr-chips">
                    ${store.history.map((h) => `<button type="button" class="ysr-chip" data-run-q="${esc(h)}">${esc(h)}</button>`).join('')}
                  </div>
                </section>
              `
                  : ''
              }

              <section>
                <div style="font-size:12.5px;font-weight:900;margin-bottom:8px">🔖 クイックブックマーク</div>
                <div class="ysr-chips">
                  ${store.bookmarks
                    .map(
                      (b) =>
                        `<button type="button" class="ysr-chip" data-open-in-browser="${esc(b.url)}">🧭 ${esc(b.title)}</button>`
                    )
                    .join('')}
                </div>
              </section>
            </div>
          `;

          mainEl.querySelector('#ysr-clr-hist')?.addEventListener('click', () => {
            store.history = [];
            persist();
            renderMain();
          });
          return;
        }

        // ローディング表示（スケルトン付き）
        if (isLoading) {
          mainEl.innerHTML = `
            ${renderExternalBar(currentQuery)}
            <div style="font-size:12px;color:var(--text-muted);font-weight:700">
              🌐 ネットワーク経由で「${esc(currentQuery)}」を検索しています...
            </div>
            <div class="ysr-results">
              <div class="ysr-skel"></div>
              <div class="ysr-skel"></div>
              <div class="ysr-skel"></div>
            </div>
          `;
          return;
        }

        // エラー表示
        if (lastError) {
          mainEl.innerHTML = `
            ${renderExternalBar(currentQuery)}
            <div class="ysr-card" style="border-color:rgba(239,68,68,0.45)">
              <strong style="color:#f87171">⚠️ 検索エラー</strong>
              <div>${esc(lastError)}</div>
              <div style="margin-top:4px"><button type="button" class="ysr-btn is-primary" id="ysr-retry">🔄 再試行</button></div>
            </div>
          `;
          mainEl.querySelector('#ysr-retry')?.addEventListener('click', () => runSearch(currentQuery, activeTab, true));
          return;
        }

        // 1. ウェブ・百科タブ結果
        if (activeTab === 'web') {
          const items = webData?.items || [];
          mainEl.innerHTML = `
            ${renderExternalBar(currentQuery)}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div style="font-size:11.5px;color:var(--text-muted)">
                「<strong>${esc(currentQuery)}</strong>」のライブ検索結果：約 ${(webData?.total || 0).toLocaleString('ja-JP')} 件（応答 ${
            webData?.latency ?? 0
          }ms）
              </div>
              <div style="display:flex;align-items:center;gap:5px">
                <span style="font-size:10.5px;color:var(--text-muted)">百科事典:</span>
                <button type="button" class="ysr-btn${store.wikiLang === 'ja' ? ' is-primary' : ''}" data-wlang="ja" style="padding:3px 9px;font-size:10.5px">日本語</button>
                <button type="button" class="ysr-btn${store.wikiLang === 'en' ? ' is-primary' : ''}" data-wlang="en" style="padding:3px 9px;font-size:10.5px">English</button>
              </div>
            </div>
            <div class="ysr-split">
              <div class="ysr-results">
                ${
                  items.length
                    ? items
                        .map(
                          (it) => `
                        <article class="ysr-card${String(it.pageid) === selectedPageId ? ' is-selected' : ''}" data-card-pid="${it.pageid}">
                          <div class="ysr-card-url">${esc(it.url)}</div>
                          <button type="button" class="ysr-card-title" data-preview-id="${it.pageid}">${esc(it.title)}</button>
                          <div class="ysr-card-desc">${highlightQueryHtml(it.snippet, currentQuery, esc)}...</div>
                          <div style="display:flex;align-items:center;gap:8px;margin-top:3px;font-size:10.5px;color:var(--text-muted);flex-wrap:wrap">
                            <span>更新: ${esc(it.updated)}</span>
                            <button type="button" class="ysr-btn" data-preview-id="${it.pageid}" style="padding:2px 8px;font-size:10.5px">📖 アプリ内で読む</button>
                            <a class="ysr-btn" href="${esc(safeHttpUrl(it.url))}" target="_blank" rel="noopener noreferrer" style="padding:2px 8px;font-size:10.5px;text-decoration:none">↗ 元記事</a>
                          </div>
                        </article>
                      `
                        )
                        .join('')
                    : `<div class="ysr-card">アプリ内百科に一致する結果がありませんでした。上のボタンから外部検索、または「English」版へ切り替えてお試しください。</div>`
                }
              </div>

              <aside class="ysr-reader" id="ysr-reader">${renderReaderHtml()}</aside>
            </div>
          `;
          syncReaderPanel();
          return;
        }

        // 2. 画像検索タブ結果
        if (activeTab === 'images') {
          const items = imgData?.items || [];
          mainEl.innerHTML = `
            ${renderExternalBar(currentQuery)}
            <div style="font-size:11.5px;color:var(--text-muted)">
              「<strong>${esc(currentQuery)}</strong>」の画像検索結果：${items.length}件（Wikimedia Commons ・ ${imgData?.latency ?? 0}ms）
            </div>
            ${
              items.length
                ? `<div class="ysr-img-grid">
                    ${items
                      .map(
                        (im, i) => `
                      <div class="ysr-img-card" data-img-idx="${i}" role="button" tabindex="0" aria-label="${esc(im.title)}を拡大">
                        <img src="${esc(im.thumb)}" alt="${esc(im.title)}" loading="lazy" />
                        <div style="padding:7px 9px">
                          <div style="font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(im.title)}</div>
                          <div style="font-size:10px;color:var(--text-muted)">${im.width} × ${im.height}</div>
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
                : '<div class="ysr-card">画像が見つかりませんでした。英語キーワード（例: Tokyo, Cat, Space）で試すとさらに豊富に見つかります。</div>'
            }
          `;
          return;
        }

        // 3. 技術・開発タブ結果（Qiita + GitHub）
        if (activeTab === 'tech') {
          const qiita = techData?.qiita || [];
          const repos = techData?.repos || [];
          mainEl.innerHTML = `
            ${renderExternalBar(currentQuery)}
            <div class="ysr-split" style="grid-template-columns:repeat(auto-fit,minmax(290px,1fr))">
              <section style="display:flex;flex-direction:column;gap:9px">
                <strong style="font-size:14px">🟩 Qiita 技術記事（${qiita.length}件）</strong>
                ${
                  techData?.qiitaNote
                    ? `<div class="ysr-card" style="color:#fbbf24;font-size:11.5px">⚠️ ${esc(techData.qiitaNote)}</div>`
                    : ''
                }
                ${
                  qiita.length
                    ? qiita
                        .map(
                          (a) => `
                        <article class="ysr-card">
                          <a class="ysr-card-title" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a>
                          <div style="font-size:11px;color:var(--text-muted)">@${esc(a.author)} ・ ❤ ${a.likes} ・ ${esc(a.updated)}</div>
                          <div class="ysr-chips">
                            ${a.tags
                              .map((t) => `<button type="button" class="ysr-tag-btn" data-tech-tag="${esc(t)}">#${esc(t)}</button>`)
                              .join('')}
                          </div>
                        </article>
                      `
                        )
                        .join('')
                    : !techData?.qiitaNote
                    ? '<div class="ysr-card" style="color:var(--text-muted)">該当するQiita記事がありませんでした。</div>'
                    : ''
                }
              </section>

              <section style="display:flex;flex-direction:column;gap:9px">
                <strong style="font-size:14px">🐙 GitHub リポジトリ（${repos.length}件）</strong>
                ${
                  techData?.ghNote
                    ? `<div class="ysr-card" style="color:#fbbf24;font-size:11.5px">⚠️ ${esc(techData.ghNote)}</div>`
                    : ''
                }
                ${
                  repos.length
                    ? repos
                        .map(
                          (r) => `
                        <article class="ysr-card">
                          <a class="ysr-card-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}</a>
                          <div class="ysr-card-desc" style="font-size:11.5px">${esc(r.desc || '説明なし')}</div>
                          <div style="font-size:11px;color:var(--text-muted)">
                            ⭐ ${r.stars.toLocaleString('ja-JP')} ・ 🍴 ${r.forks.toLocaleString('ja-JP')}${r.lang ? ` ・ 💻 ${esc(r.lang)}` : ''}${
                            r.updated ? ` ・ ${esc(r.updated)}` : ''
                          }
                          </div>
                        </article>
                      `
                        )
                        .join('')
                    : !techData?.ghNote
                    ? '<div class="ysr-card" style="color:var(--text-muted)">該当するGitHubリポジトリがありませんでした。</div>'
                    : ''
                }
              </section>
            </div>
          `;
        }
      }

      // ===== 画像拡大モーダル（前後送り対応） =====
      function openImgModal(idx) {
        const items = imgData?.items || [];
        if (idx < 0 || idx >= items.length) return;
        activeModalImgIdx = idx;
        const item = items[idx];
        imgModal.hidden = false;
        imgModal.innerHTML = `
          <div class="ysr-modal">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <strong style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.title)}</strong>
              <span style="font-size:11px;color:var(--text-muted);white-space:nowrap">${idx + 1} / ${items.length}</span>
              <button type="button" class="ysr-btn" id="ysr-im-close" aria-label="閉じる" style="padding:3px 9px">✕</button>
            </div>
            <img src="${esc(item.thumb)}" alt="${esc(item.title)}" />
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:6px">
                <button type="button" class="ysr-btn" id="ysr-im-prev" ${idx <= 0 ? 'disabled' : ''} style="padding:4px 9px">◀ 前へ</button>
                <button type="button" class="ysr-btn" id="ysr-im-next" ${idx >= items.length - 1 ? 'disabled' : ''} style="padding:4px 9px">次へ ▶</button>
                <span style="font-size:11px;color:var(--text-muted)">${item.width} × ${item.height}</span>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="ysr-btn" id="ysr-im-copy">📋 画像URLコピー</button>
                <a class="ysr-btn is-primary" href="${esc(item.pageUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">↗ 元ページ</a>
              </div>
            </div>
          </div>
        `;
        imgModal.querySelector('#ysr-im-close').addEventListener('click', closeImgModal);
        imgModal.querySelector('#ysr-im-prev').addEventListener('click', () => openImgModal(idx - 1));
        imgModal.querySelector('#ysr-im-next').addEventListener('click', () => openImgModal(idx + 1));
        imgModal.querySelector('#ysr-im-copy').addEventListener('click', async () => {
          const ok = await copyText(item.url);
          notifySafe(ok ? '画像URLをコピーしました' : 'コピーできませんでした');
        });
      }

      function closeImgModal() {
        imgModal.hidden = true;
        activeModalImgIdx = -1;
      }

      // ===== イベント結線 =====
      body.querySelector('#ysr-logo').addEventListener('click', () => {
        if (searchAbort) searchAbort.abort();
        if (articleAbort) articleAbort.abort();
        searchSeq++;
        articleSeq++;
        currentQuery = '';
        qInput.value = '';
        syncClearBtn();
        activeTab = 'web';
        isLoading = false;
        lastError = '';
        webData = null;
        imgData = null;
        techData = null;
        selectedArticle = null;
        selectedPageId = '';
        hideSuggest();
        renderMain();
      });

      clearBtn.addEventListener('click', () => {
        qInput.value = '';
        syncClearBtn();
        hideSuggest();
        qInput.focus();
      });

      body.querySelector('#ysr-go').addEventListener('click', () => runSearch(qInput.value));

      qInput.addEventListener('keydown', (e) => {
        if (e.isComposing) return;
        if (e.key === 'ArrowDown' && !suggestEl.hidden && suggestItems.length) {
          e.preventDefault();
          suggestIdx = (suggestIdx + 1) % suggestItems.length;
          renderSuggest();
        } else if (e.key === 'ArrowUp' && !suggestEl.hidden && suggestItems.length) {
          e.preventDefault();
          suggestIdx = suggestIdx <= 0 ? suggestItems.length - 1 : suggestIdx - 1;
          renderSuggest();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = !suggestEl.hidden && suggestIdx >= 0 ? suggestItems[suggestIdx] : qInput.value;
          runSearch(chosen);
        } else if (e.key === 'Escape') {
          hideSuggest();
        }
      });

      // 入力中のリアルタイム検索サジェスト
      qInput.addEventListener('input', () => {
        syncClearBtn();
        clearTimeout(suggestTimer);
        const val = qInput.value.trim();
        if (val.length < 2 || /^https?:\/\//i.test(val) || navigator.onLine === false) {
          hideSuggest();
          return;
        }
        suggestTimer = setTimeout(async () => {
          if (suggestAbort) suggestAbort.abort();
          suggestAbort = new AbortController();
          try {
            const list = await fetchSuggest(val, store.wikiLang, suggestAbort.signal);
            if (!list.length || qInput.value.trim() !== val) {
              hideSuggest();
              return;
            }
            suggestItems = list;
            suggestIdx = -1;
            renderSuggest();
          } catch {
            hideSuggest();
          }
        }, 220);
      });

      suggestEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sug]');
        if (!btn) return;
        runSearch(btn.dataset.sug);
      });

      const onDocClick = (e) => {
        if (!e.target?.closest?.('.ysr-search-wrap')) hideSuggest();
      };
      document.addEventListener('click', onDocClick);

      appRoot.addEventListener('keydown', (e) => {
        if (!imgModal.hidden) {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeImgModal();
          } else if (e.key === 'ArrowLeft' && activeModalImgIdx > 0) {
            e.preventDefault();
            openImgModal(activeModalImgIdx - 1);
          } else if (e.key === 'ArrowRight' && imgData?.items && activeModalImgIdx < imgData.items.length - 1) {
            e.preventDefault();
            openImgModal(activeModalImgIdx + 1);
          }
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          qInput.focus();
          qInput.select();
        } else if (e.key === '/' && !e.target?.matches?.('input, textarea, select')) {
          e.preventDefault();
          qInput.focus();
        }
      });

      // タブ切替
      body.querySelector('#ysr-tabs').addEventListener('click', (e) => {
        const tabBtn = e.target.closest('[data-tab]');
        if (!tabBtn) return;
        const nextTab = tabBtn.dataset.tab;
        activeTab = nextTab;
        if (nextTab === 'browser' || !currentQuery) {
          renderMain();
        } else {
          runSearch(currentQuery, nextTab);
        }
      });

      extSel.addEventListener('change', () => {
        store.defaultEngine = extSel.value;
        persist();
      });

      body.querySelector('#ysr-ext-open').addEventListener('click', () => openExternalSearch(qInput.value || currentQuery));

      // メイン領域イベント委譲
      mainEl.addEventListener('click', (e) => {
        const wlang = e.target.closest('[data-wlang]');
        if (wlang) {
          const next = wlang.dataset.wlang === 'en' ? 'en' : 'ja';
          if (store.wikiLang !== next) {
            store.wikiLang = next;
            persist();
            if (currentQuery) runSearch(currentQuery, 'web');
          }
          return;
        }
        const runQ = e.target.closest('[data-run-q]');
        if (runQ) {
          runSearch(runQ.dataset.runQ, activeTab === 'browser' ? 'web' : activeTab);
          return;
        }
        const techTag = e.target.closest('[data-tech-tag]');
        if (techTag) {
          runSearch(techTag.dataset.techTag, 'tech');
          return;
        }
        const extGo = e.target.closest('[data-ext-go]');
        if (extGo) {
          openExternalSearch(currentQuery, extGo.dataset.extGo);
          return;
        }
        const prevBtn = e.target.closest('[data-preview-id]');
        if (prevBtn) {
          loadArticlePreview(prevBtn.dataset.previewId, store.wikiLang);
          return;
        }
        const openB = e.target.closest('[data-open-in-browser]');
        if (openB) {
          navigateBrowser(openB.dataset.openInBrowser, true);
          return;
        }
        const imgCard = e.target.closest('[data-img-idx]');
        if (imgCard && imgData?.items) {
          openImgModal(Number(imgCard.dataset.imgIdx));
        }
      });

      mainEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const imgCard = e.target.closest('.ysr-img-card[data-img-idx]');
        if (imgCard && imgData?.items) {
          e.preventDefault();
          openImgModal(Number(imgCard.dataset.imgIdx));
        }
      });

      imgModal.addEventListener('click', (e) => {
        if (e.target === imgModal) closeImgModal();
      });

      window.addEventListener('online', updateNetStatus);
      window.addEventListener('offline', updateNetStatus);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          clearTimeout(suggestTimer);
          if (suggestAbort) suggestAbort.abort();
          if (searchAbort) searchAbort.abort();
          if (articleAbort) articleAbort.abort();
          document.removeEventListener('click', onDocClick);
          window.removeEventListener('online', updateNetStatus);
          window.removeEventListener('offline', updateNetStatus);
        });
      }

      renderMain();
    },
  });
})();