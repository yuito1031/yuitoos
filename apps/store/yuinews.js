/* ===== YuitoOS Store App: YuiNews (Live News Reader & Clip Board) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuinews';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuinews_app_data';
  const HANDOFF_KEY = 'yuiai_pending_handoff';
  const FETCH_TIMEOUT_MS = 10000;

  const CATEGORIES = [
    { id: 'all', label: '📰 総合' },
    { id: 'politics', label: '🏛️ 政治・経済' },
    { id: 'disaster', label: '🚨 災害・社会' },
    { id: 'tech', label: '💻 テクノロジー' },
    { id: 'culture', label: '🎭 文化・スポーツ' },
    { id: 'saved', label: '★ 保存済み' },
  ];

  const VALID_CATEGORIES = new Set(CATEGORIES.map((c) => c.id));

  // 通信不可・初動用の主要ヘッドライン（2026年12月時点の整理）
  const SEED_ARTICLES = [
    {
      id: 'seed-boj-202612',
      category: 'politics',
      source: '経済ヘッドライン',
      published: '2026-12-18',
      title: '日銀が政策金利を1.5%へ引き上げ、令和9年度税制改正大綱も決定',
      summary: '金融政策決定会合で利上げが決定されたほか、投資と賃上げの好循環や子育て支援・住宅取引の見直しを盛り込んだ税制改正大綱がまとまりました。',
      url: 'https://www.jimin.jp/news/policy/214884.html',
    },
    {
      id: 'seed-eq-202612',
      category: 'disaster',
      source: '防災・地震情報',
      published: '2026-12-19',
      title: '北海道東方沖でM7.4の地震、北海道・三陸沖後発地震注意情報が発表',
      summary: '18日夜の地震で別海町などで強い揺れを観測。気象庁は後発地震への注意を呼びかけており、太平洋沿岸では引き続き備えが求められています。',
      url: 'https://weathernews.jp/news/202612/200081/',
    },
    {
      id: 'seed-sec-202612',
      category: 'politics',
      source: '国際・安保',
      published: '2026-12-18',
      title: '国家安全保障3文書を改定、防衛力整備と周辺情勢の議論が本格化',
      summary: '政府は安全保障関連文書の改定を決定し、無人機やAI活用、装備体制のあり方について方針を示しました。',
      url: 'https://ja.wikipedia.org/wiki/Portal:%E6%9C%80%E8%BF%91%E3%81%AE%E5%87%BA%E6%9D%A5%E4%BA%8B/2026%E5%B9%B412%E6%9C%88',
    },
    {
      id: 'seed-tax-202612',
      category: 'politics',
      source: '生活・制度',
      published: '2026-12-14',
      title: '食料品の消費税減税関連法案が成立、支援策の運用に注目',
      summary: '家計負担の軽減を目的とした制度改正が成立し、対象品目や給付・減税のスケジュールに関心が集まっています。',
      url: 'https://ja.wikipedia.org/wiki/Portal:%E6%9C%80%E8%BF%91%E3%81%AE%E5%87%BA%E6%9D%A5%E4%BA%8B/2026%E5%B9%B412%E6%9C%88',
    },
    {
      id: 'seed-kanji-202612',
      category: 'culture',
      source: '文化・話題',
      published: '2026-12-14',
      title: '2026年の「今年の漢字」に「嵐」が選出、フィギュアGPも話題に',
      summary: '年末恒例の発表や国際大会のニュースが相次ぎ、SNSや検索ランキングでも関連ワードが上位に入っています。',
      url: 'https://ja.wikipedia.org/wiki/Portal:%E6%9C%80%E8%BF%91%E3%81%AE%E5%87%BA%E6%9D%A5%E4%BA%8B/2026%E5%B9%B412%E6%9C%88',
    },
  ];

  // =========================================================================
  // 0. ユーティリティ & OS安全ラッパー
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
        return OS.storage.set(key, value) !== false;
      }
    } catch {
      // ignore
    }
    return false;
  }

  function notifySafe(title, msg = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, msg, { silent: true });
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

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function formatUnixDate(sec) {
    const n = Number(sec);
    if (!Number.isFinite(n) || n <= 0) return '最新';
    const d = new Date(n * 1000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.readOnly = true;
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function classifyCategory(text) {
    const t = String(text || '').toLowerCase();
    if (/地震|津波|気象|警報|事故|事件|火災|避難|災害|earthquake|storm/.test(t)) return 'disaster';
    if (/ai|llm|gpu|rust|python|linux|github|security|browser|chip|半導体|ソフトウェア|開発|tech/.test(t)) return 'tech';
    if (/首相|議会|選挙|法案|税|日銀|金利|株|経済|外交|安保|budget|market|policy/.test(t)) return 'politics';
    if (/映画|五輪|大会|優勝|音楽|文化|受賞|スポーツ|game|film/.test(t)) return 'culture';
    return 'all';
  }

  function sanitizeArticle(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : '';
    if (!id || !title) return null;
    const cat = VALID_CATEGORIES.has(raw.category) && raw.category !== 'saved' ? raw.category : classifyCategory(title);
    return {
      id,
      category: cat,
      source: typeof raw.source === 'string' && raw.source.trim() ? raw.source.trim() : 'ニュース',
      published: typeof raw.published === 'string' ? raw.published.trim() : '',
      title,
      summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
      url: safeHttpUrl(raw.url),
    };
  }

  async function fetchJsonWithTimeout(url, externalSignal, timeoutMs = FETCH_TIMEOUT_MS) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const onExternalAbort = () => {
      if (controller) controller.abort();
    };
    if (externalSignal && controller) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      if (timer !== null) clearTimeout(timer);
      if (externalSignal && controller) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  // =========================================================================
  // 1. ライブニュース取得（Wikipedia最近の出来事 + Qiita新着 + Hacker News）
  // =========================================================================
  function cleanWikiLine(line) {
    return String(line || '')
      .replace(/^\*+\s*/, '')
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '')
      .replace(/<ref\b[^>]*\/>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
      .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, '$1')
      .replace(/\[https?:\/\/[^\s\]]+\]/g, '')
      .replace(/\{\{[^{}]*\}\}/g, '')
      .replace(/\{\{[^{}]*\}\}/g, '')
      .replace(/'{2,3}/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function fetchWikipediaCurrentEvents(signal) {
    const now = new Date();
    const candidates = [
      { y: now.getFullYear(), m: now.getMonth() + 1 },
      (() => {
        const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return { y: prev.getFullYear(), m: prev.getMonth() + 1 };
      })(),
    ];

    for (const { y, m } of candidates) {
      if (signal?.aborted) return [];
      const pageName = `Portal:最近の出来事/${y}年${m}月`;
      const encodedPage = encodeURIComponent(pageName);
      const apiUrl = `https://ja.wikipedia.org/w/api.php?action=parse&page=${encodedPage}&prop=wikitext&format=json&origin=*`;
      const wikiData = await fetchJsonWithTimeout(apiUrl, signal);
      const wikitext = wikiData?.parse?.wikitext?.['*'] || '';
      if (!wikitext) continue;

      const pageUrl = `https://ja.wikipedia.org/wiki/${encodedPage}`;
      const lines = wikitext.split(/\r?\n/);
      let currentDate = `${y}-${String(m).padStart(2, '0')}`;
      const results = [];
      const seen = new Set();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        const dMatch = trimmed.match(/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/);
        if (dMatch && !trimmed.startsWith('*')) {
          currentDate = `${dMatch[1]}-${String(dMatch[2]).padStart(2, '0')}-${String(dMatch[3]).padStart(2, '0')}`;
          continue;
        }
        if (!/^\*[^*]/.test(trimmed)) continue;

        const clean = cleanWikiLine(trimmed);
        if (clean.length < 12) continue;

        const id = `wiki-${hashString(clean)}`;
        if (seen.has(id)) continue;
        seen.add(id);

        const title = clean.slice(0, 74) + (clean.length > 74 ? '…' : '');
        results.push({
          id,
          category: classifyCategory(clean),
          source: 'Wikipedia 最近の出来事',
          published: currentDate,
          title,
          summary: clean,
          url: pageUrl,
        });
        if (results.length >= 12) break;
      }

      if (results.length > 0) return results;
    }
    return [];
  }

  async function fetchLiveNews(signal) {
    const fetched = [];

    const tasks = await Promise.allSettled([
      fetchWikipediaCurrentEvents(signal),
      fetchJsonWithTimeout('https://qiita.com/api/v2/items?page=1&per_page=8', signal),
      fetchJsonWithTimeout('https://hacker-news.firebaseio.com/v0/topstories.json', signal).then(async (ids) => {
        if (!Array.isArray(ids) || signal?.aborted) return [];
        const top = ids.slice(0, 6);
        const rows = await Promise.all(
          top.map((id) =>
            fetchJsonWithTimeout(`https://hacker-news.firebaseio.com/v0/item/${encodeURIComponent(id)}.json`, signal)
          )
        );
        return rows.filter(Boolean);
      }),
    ]);

    if (signal?.aborted) return [];

    // Wikipedia 整形
    const wikiItems = tasks[0].status === 'fulfilled' && Array.isArray(tasks[0].value) ? tasks[0].value : [];
    fetched.push(...wikiItems);

    // Qiita 整形
    const qiitaList = tasks[1].status === 'fulfilled' && Array.isArray(tasks[1].value) ? tasks[1].value : [];
    qiitaList.forEach((a, i) => {
      if (!a || typeof a !== 'object') return;
      const tags = Array.isArray(a.tags) ? a.tags.slice(0, 3).map((t) => t?.name).filter(Boolean).join(', ') : '';
      const item = sanitizeArticle({
        id: `qiita-${a.id || i}`,
        category: 'tech',
        source: `Qiita (@${a.user?.id || 'dev'})`,
        published: String(a.created_at || '').slice(0, 10) || '最新',
        title: a.title || '技術記事',
        summary: `いいね ${Number(a.likes_count) || 0} 件 / タグ: ${tags || '開発'}`,
        url: a.url || 'https://qiita.com/',
      });
      if (item) fetched.push(item);
    });

    // Hacker News 整形
    const hnList = tasks[2].status === 'fulfilled' && Array.isArray(tasks[2].value) ? tasks[2].value : [];
    hnList.forEach((item, i) => {
      if (!item?.title) return;
      const clean = sanitizeArticle({
        id: `hn-${item.id || i}`,
        category: classifyCategory(item.title),
        source: `Hacker News (${Number(item.score) || 0} pts)`,
        published: formatUnixDate(item.time),
        title: item.title,
        summary: `海外テック系注目トピック（コメント ${Number(item.descendants) || 0} 件）`,
        url: item.url || `https://news.ycombinator.com/item?id=${encodeURIComponent(item.id)}`,
      });
      if (clean) fetched.push(clean);
    });

    return fetched;
  }

  // =========================================================================
  // 2. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ynw-app, .ynw-app * {
        box-sizing: border-box;
      }
      .ynw-app [hidden] {
        display: none !important;
      }
      .ynw-tab,
      .ynw-input,
      .ynw-btn,
      .ynw-link {
        font-family: inherit;
      }
      .ynw-tab:focus-visible,
      .ynw-input:focus-visible,
      .ynw-btn:focus-visible,
      .ynw-card:focus-visible,
      .ynw-link:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 1px;
      }
      .ynw-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        container-type: inline-size;
        container-name: ynw;
      }
      .ynw-top {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ynw-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ynw-tabs {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ynw-tab {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 11px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .ynw-tab:hover { background: var(--hover); color: var(--text); }
      .ynw-tab.is-active { background: rgba(239, 68, 68, 0.16); color: #f87171; }
      [data-theme="light"] .ynw-tab.is-active { color: #dc2626; }
      .ynw-input {
        flex: 1;
        min-width: 160px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 13px;
        font-size: 12px;
        outline: none;
      }
      .ynw-input:focus {
        border-color: #ef4444;
      }
      .ynw-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .ynw-btn:hover:not(:disabled) { background: var(--hover); }
      .ynw-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .ynw-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 320px;
        overflow: hidden;
      }
      .ynw-list {
        min-height: 0;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ynw-card {
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 5px;
        transition: border-color 0.12s ease;
        flex-shrink: 0;
      }
      .ynw-card:hover,
      .ynw-card.is-selected {
        border-color: #ef4444;
      }
      .ynw-meta {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 10.5px;
        color: var(--text-muted);
        flex-wrap: wrap;
      }
      .ynw-badge {
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(239, 68, 68, 0.14);
        color: #f87171;
        font-weight: 800;
      }
      [data-theme="light"] .ynw-badge {
        color: #dc2626;
      }
      .ynw-title {
        font-size: 14px;
        font-weight: 900;
        line-height: 1.42;
        word-break: break-word;
      }
      .ynw-reader {
        min-height: 0;
        border-left: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ynw-back-btn {
        display: none;
        align-self: flex-start;
      }
      .ynw-link {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 7px 13px;
        border-radius: 10px;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #ffffff;
        font-weight: 800;
        text-decoration: none;
        font-size: 12px;
        width: fit-content;
        white-space: nowrap;
      }
      .ynw-link:hover { filter: brightness(1.06); }
      @container ynw (max-width: 700px) {
        .ynw-body {
          grid-template-columns: 1fr;
        }
        .ynw-body:not(.is-reader-open) .ynw-reader {
          display: none;
        }
        .ynw-body.is-reader-open .ynw-list {
          display: none;
        }
        .ynw-reader {
          border-left: none;
        }
        .ynw-back-btn {
          display: inline-flex;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const savedIds = Array.isArray(raw?.savedIds)
      ? [...new Set(raw.savedIds.filter((id) => typeof id === 'string' && id.trim()))]
      : [];
    const readIds = Array.isArray(raw?.readIds)
      ? [...new Set(raw.readIds.filter((id) => typeof id === 'string' && id.trim()))].slice(0, 120)
      : [];
    const cachedArticles = Array.isArray(raw?.cachedArticles)
      ? raw.cachedArticles.map(sanitizeArticle).filter(Boolean)
      : [];
    const savedArticles = {};
    if (raw?.savedArticles && typeof raw.savedArticles === 'object' && !Array.isArray(raw.savedArticles)) {
      for (const [k, v] of Object.entries(raw.savedArticles)) {
        const clean = sanitizeArticle(v);
        if (clean && savedIds.includes(k)) {
          savedArticles[k] = clean;
        }
      }
    }
    return {
      savedIds,
      readIds,
      cachedArticles,
      savedArticles,
      lastSync: typeof raw?.lastSync === 'string' ? raw.lastSync : '',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiNews',
    description: 'リアルタイムニュースリーダー。総合・政治経済・災害・テック・文化のカテゴリ切替と保存・検索・YuiAI要約対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="8" x2="17" y2="8"/><line x1="7" y1="12" x2="13" y2="12"/><rect x="7" y1="15" x2="11" y2="17"/></svg>',
    accent: 'linear-gradient(135deg, #ef4444, #f97316)',
    width: 960,
    height: 620,
    minWidth: 580,
    minHeight: 440,
    order: 495,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      let activeCat = 'all';
      let query = '';
      let isClosed = false;
      let loading = false;
      let mobileReaderOpen = false;
      let activeController = null;

      function mergeArticles(primaryList) {
        const map = new Map();
        for (const a of primaryList) {
          if (a?.id) map.set(a.id, a);
        }
        for (const a of SEED_ARTICLES) {
          if (!map.has(a.id)) map.set(a.id, a);
        }
        for (const id of store.savedIds) {
          const savedItem = store.savedArticles[id];
          if (savedItem && !map.has(id)) map.set(id, savedItem);
        }
        return [...map.values()];
      }

      let articles = mergeArticles(store.cachedArticles);
      let selectedId = articles[0]?.id || null;
      let statusText = store.lastSync ? `最終更新: ${store.lastSync}` : '初期ヘッドライン表示中';

      const persist = () => storageSet(STORAGE_KEY, store);

      body.innerHTML = `
        <div class="ynw-app">
          <header class="ynw-top">
            <div class="ynw-row">
              <strong style="font-size:15px">📰 YuiNews</strong>
              <input type="search" class="ynw-input" id="ynw-q" placeholder="ニュースを検索..." aria-label="ニュースを検索" />
              <button type="button" class="ynw-btn" id="ynw-refresh">🔄 最新取得</button>
              <span id="ynw-status" style="font-size:10.5px;color:var(--text-muted)">${esc(statusText)}</span>
            </div>
            <div class="ynw-tabs" id="ynw-tabs" role="tablist" aria-label="ニュースカテゴリ">
              ${CATEGORIES.map(
                (c) =>
                  `<button type="button" class="ynw-tab${c.id === activeCat ? ' is-active' : ''}" role="tab" aria-selected="${c.id === activeCat ? 'true' : 'false'}" data-cat="${c.id}">${esc(c.label)}</button>`
              ).join('')}
            </div>
          </header>
          <div class="ynw-body" id="ynw-body">
            <section class="ynw-list" id="ynw-list" aria-label="記事一覧"></section>
            <aside class="ynw-reader" id="ynw-reader" aria-label="記事詳細"></aside>
          </div>
        </div>
      `;

      const bodyGridEl = body.querySelector('#ynw-body');
      const listEl = body.querySelector('#ynw-list');
      const readerEl = body.querySelector('#ynw-reader');
      const statusEl = body.querySelector('#ynw-status');
      const refreshBtn = body.querySelector('#ynw-refresh');
      const savedTabBtn = body.querySelector('#ynw-tabs [data-cat="saved"]');

      function updateSavedTabLabel() {
        if (!savedTabBtn) return;
        const count = store.savedIds.length;
        savedTabBtn.textContent = count > 0 ? `★ 保存済み (${count})` : '★ 保存済み';
      }

      function syncMobileReaderClass() {
        bodyGridEl.classList.toggle('is-reader-open', mobileReaderOpen);
      }

      function getFiltered() {
        const q = query.trim().toLowerCase();
        return articles.filter((a) => {
          if (activeCat === 'saved' && !store.savedIds.includes(a.id)) return false;
          if (activeCat !== 'all' && activeCat !== 'saved' && a.category !== activeCat) return false;
          if (!q) return true;
          return `${a.title} ${a.summary} ${a.source}`.toLowerCase().includes(q);
        });
      }

      function renderReader(item) {
        if (!item) {
          mobileReaderOpen = false;
          syncMobileReaderClass();
          readerEl.innerHTML = '<div style="color:var(--text-muted)">記事を選択すると詳細が表示されます。</div>';
          return;
        }
        const saved = store.savedIds.includes(item.id);
        const safeUrl = safeHttpUrl(item.url);

        readerEl.innerHTML = `
          <button type="button" class="ynw-btn ynw-back-btn" id="ynw-back-btn">← 一覧に戻る</button>
          <div class="ynw-meta">
            <span class="ynw-badge">${esc(item.source)}</span>
            <span>${esc(item.published || '')}</span>
          </div>
          <h2 style="margin:0;font-size:16px;font-weight:900;line-height:1.45;word-break:break-word">${esc(item.title)}</h2>
          <p style="margin:0;line-height:1.7;color:var(--text);word-break:break-word">${esc(item.summary)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${safeUrl ? `<a class="ynw-link" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">↗ 元記事を開く</a>` : ''}
            <button type="button" class="ynw-btn" id="ynw-save-btn">${saved ? '★ 保存済み' : '☆ 後で読む'}</button>
            <button type="button" class="ynw-btn" id="ynw-ai-btn">✨ YuiAIで3行要約</button>
            ${safeUrl ? '<button type="button" class="ynw-btn" id="ynw-copy-url">🔗 リンクコピー</button>' : ''}
          </div>
        `;

        readerEl.querySelector('#ynw-back-btn')?.addEventListener('click', () => {
          mobileReaderOpen = false;
          syncMobileReaderClass();
        });

        readerEl.querySelector('#ynw-save-btn')?.addEventListener('click', () => {
          if (store.savedIds.includes(item.id)) {
            store.savedIds = store.savedIds.filter((id) => id !== item.id);
            delete store.savedArticles[item.id];
          } else {
            store.savedIds.unshift(item.id);
            store.savedArticles[item.id] = { ...item };
          }
          persist();
          render(true);
        });

        readerEl.querySelector('#ynw-copy-url')?.addEventListener('click', async () => {
          const ok = await copyText(safeUrl);
          if (!isClosed) {
            notifySafe(ok ? '記事URLをコピーしました' : 'コピーに失敗しました');
          }
        });

        // YuiAI への3行要約ハンドオフ連携
        readerEl.querySelector('#ynw-ai-btn')?.addEventListener('click', () => {
          const payload = {
            type: 'news-summary',
            source: item.source || '',
            published: item.published || '',
            title: item.title || '',
            summary: item.summary || '',
            url: safeHttpUrl(item.url),
            createdAt: Date.now(),
          };

          storageSet(HANDOFF_KEY, payload);
          window.dispatchEvent(new CustomEvent('yui:handoff', { detail: payload }));

          if (typeof OS.openApp === 'function') {
            OS.openApp('yuiai');
          } else if (OS.apps?.yuiai?.open) {
            OS.apps.yuiai.open();
          }
          notifySafe('YuiAIへ送信しました', item.title.slice(0, 36));
        });
      }

      function render(preserveScroll = false) {
        if (isClosed) return;
        const prevScroll = preserveScroll ? listEl.scrollTop : 0;
        updateSavedTabLabel();
        syncMobileReaderClass();

        const rows = getFiltered();
        const current = rows.find((r) => r.id === selectedId) || rows[0] || null;
        selectedId = current ? current.id : null;

        if (loading && !rows.length) {
          listEl.innerHTML = '<div style="padding:32px;text-align:center;color:var(--text-muted)">最新ニュースを取得中...</div>';
        } else if (!rows.length) {
          listEl.innerHTML =
            activeCat === 'saved'
              ? '<div class="ynw-card" style="color:var(--text-muted);cursor:default">保存済みのニュースはまだありません。記事の「☆ 後で読む」から追加できます。</div>'
              : '<div class="ynw-card" style="color:var(--text-muted);cursor:default">条件に一致するニュースがありません。</div>';
        } else {
          listEl.innerHTML = rows
            .map((a) => {
              const isRead = store.readIds.includes(a.id);
              const isSaved = store.savedIds.includes(a.id);
              const isSelected = a.id === selectedId;
              return `
                <article class="ynw-card${isSelected ? ' is-selected' : ''}" data-id="${esc(a.id)}" role="button" tabindex="0" aria-current="${isSelected ? 'true' : 'false'}">
                  <div class="ynw-meta">
                    <span class="ynw-badge">${esc(a.source)}</span>
                    <span>${esc(a.published || '')}</span>
                    ${isRead ? '<span>既読</span>' : '<span style="color:#38bdf8;font-weight:800">NEW</span>'}
                    ${isSaved ? '<span style="margin-left:auto" aria-label="保存済み">★</span>' : ''}
                  </div>
                  <div class="ynw-title">${esc(a.title)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);line-height:1.5">${esc(a.summary.slice(0, 120))}${a.summary.length > 120 ? '…' : ''}</div>
                </article>
              `;
            })
            .join('');
        }

        if (preserveScroll) listEl.scrollTop = prevScroll;
        renderReader(current);
      }

      async function syncNews(notify = false) {
        if (loading || isClosed) return;
        loading = true;
        refreshBtn.disabled = true;
        statusEl.textContent = '取得中...';

        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        activeController = controller;
        render(true);

        try {
          const live = await fetchLiveNews(controller ? controller.signal : undefined);
          if (isClosed) return;
          if (live.length) {
            articles = mergeArticles(live);
            store.cachedArticles = articles.slice(0, 40);
            store.lastSync = new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
            persist();
            statusEl.textContent = `ライブ更新: ${store.lastSync}`;
            if (notify) notifySafe('YuiNews', `${live.length}件の最新記事を取得しました`);
          } else {
            statusEl.textContent = 'キャッシュ表示中';
            if (notify) notifySafe('YuiNews', '最新記事を取得できなかったためキャッシュを表示しています');
          }
        } catch {
          if (!isClosed) statusEl.textContent = 'オフライン/キャッシュ表示';
        } finally {
          if (activeController === controller) activeController = null;
          loading = false;
          if (!isClosed) {
            refreshBtn.disabled = false;
            render(true);
          }
        }
      }

      function selectArticle(id) {
        selectedId = id;
        mobileReaderOpen = true;
        if (!store.readIds.includes(id)) {
          store.readIds = [id, ...store.readIds].slice(0, 120);
          persist();
        }
        render(true);
      }

      body.querySelector('#ynw-tabs').addEventListener('click', (e) => {
        const tab = e.target.closest('[data-cat]');
        if (!tab || !VALID_CATEGORIES.has(tab.dataset.cat)) return;
        activeCat = tab.dataset.cat;
        mobileReaderOpen = false;
        body.querySelectorAll('.ynw-tab').forEach((b) => {
          const active = b.dataset.cat === activeCat;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        render(false);
      });

      body.querySelector('#ynw-q').addEventListener('input', (e) => {
        query = e.target.value;
        mobileReaderOpen = false;
        render(false);
      });

      refreshBtn.addEventListener('click', () => syncNews(true));

      listEl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-id]');
        if (!card) return;
        selectArticle(card.dataset.id);
      });

      listEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const card = e.target.closest('[data-id]');
          if (!card) return;
          e.preventDefault();
          selectArticle(card.dataset.id);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          if (activeController) {
            try {
              activeController.abort();
            } catch {
              // ignore
            }
            activeController = null;
          }
        });
      }

      render(false);
      syncNews(false);
    },
  });
})();