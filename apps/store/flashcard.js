/* ===== YuitoOS Store App: Flashcard Trainer (Spaced Repetition) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'flashcard';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'flashcard_decks_data';

  const DAY_MS = 24 * 60 * 60 * 1000;

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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
      .yfc-app, .yfc-app * {
        box-sizing: border-box;
      }
      .yfc-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        outline: none;
        container-type: inline-size;
      }
      /* トップバー */
      .yfc-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yfc-top-l,
      .yfc-top-r {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yfc-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .yfc-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yfc-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .yfc-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yfc-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #6366f1);
        color: #fff;
      }
      .yfc-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yfc-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .yfc-btn.is-danger {
        color: #dc2626;
      }
      .yfc-btn.is-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.14);
        border-color: rgba(239, 68, 68, 0.42);
      }
      .yfc-btn:focus-visible,
      .yfc-deck-item:focus-visible,
      .yfc-card-scene:focus-visible,
      .yfc-rate-btn:focus-visible,
      .yfc-input:focus-visible,
      .yfc-textarea:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .yfc-input,
      .yfc-textarea {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        font-family: inherit;
        outline: none;
      }
      .yfc-textarea {
        resize: vertical;
        line-height: 1.45;
      }
      .yfc-input:focus,
      .yfc-textarea:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .yfc-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .yfc-stat-pill {
        padding: 4px 9px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      /* 2ペイン本体 */
      .yfc-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      /* 左：デッキ一覧 */
      .yfc-side {
        width: 224px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      @container (max-width: 660px) {
        .yfc-body {
          flex-direction: column;
        }
        .yfc-side {
          width: 100%;
          height: 148px;
          border-right: none;
          border-bottom: 1px solid var(--border);
        }
      }
      .yfc-side-head {
        padding: 9px 10px;
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-shrink: 0;
      }
      .yfc-deck-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .yfc-deck-item {
        width: 100%;
        padding: 9px 10px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 5px;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .yfc-deck-item:hover {
        background: var(--hover);
      }
      .yfc-deck-item.is-active {
        border-color: #0ea5e9;
        background: rgba(14, 165, 233, 0.13);
      }
      .yfc-deck-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
      }
      .yfc-deck-name {
        font-weight: 800;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .yfc-due-badge {
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(14, 165, 233, 0.22);
        color: #38bdf8;
        flex-shrink: 0;
      }
      [data-theme="light"] .yfc-due-badge {
        color: #0284c7;
      }
      .yfc-due-badge.is-done {
        background: rgba(16, 185, 129, 0.2);
        color: #34d399;
      }
      [data-theme="light"] .yfc-due-badge.is-done {
        color: #059669;
      }
      .yfc-prog-track {
        width: 100%;
        height: 5px;
        border-radius: 999px;
        background: var(--tile-bg);
        overflow: hidden;
      }
      .yfc-prog-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #0ea5e9, #10b981);
        transition: width 0.25s ease;
      }
      .yfc-deck-meta {
        width: 100%;
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: var(--text-muted);
      }
      /* 右：メイン領域 */
      .yfc-main {
        flex: 1;
        min-width: 0;
        overflow-y: auto;
        padding: 14px 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        container-type: inline-size;
      }
      /* 学習ステージ */
      .yfc-study-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        max-width: 600px;
        width: 100%;
        margin: 0 auto;
      }
      .yfc-study-meta {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        flex-wrap: wrap;
      }
      .yfc-card-scene {
        width: 100%;
        height: 270px;
        perspective: 1100px;
        cursor: pointer;
        border-radius: 18px;
      }
      .yfc-card-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .yfc-card-inner.is-flipped {
        transform: rotateY(180deg);
      }
      .yfc-card-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        border-radius: 18px;
        padding: 36px 26px 34px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.22);
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        overflow-y: auto;
      }
      .yfc-card-face.is-back {
        transform: rotateY(180deg);
        border-color: rgba(14, 165, 233, 0.55);
      }
      .yfc-card-content {
        margin: auto 0;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .yfc-face-tag {
        position: absolute;
        top: 13px;
        left: 16px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: var(--text-muted);
        text-transform: uppercase;
      }
      .yfc-face-tag.is-ans {
        color: #38bdf8;
      }
      [data-theme="light"] .yfc-face-tag.is-ans {
        color: #0284c7;
      }
      .yfc-face-lvl {
        position: absolute;
        top: 13px;
        right: 16px;
        font-size: 10px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
      }
      .yfc-card-main {
        font-size: 21px;
        font-weight: 900;
        line-height: 1.45;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .yfc-card-hint {
        font-size: 12.5px;
        color: var(--text-muted);
        line-height: 1.5;
        max-width: 92%;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .yfc-flip-hint {
        position: absolute;
        bottom: 11px;
        left: 16px;
        right: 16px;
        text-align: center;
        font-size: 10.5px;
        color: var(--text-muted);
        opacity: 0.72;
        pointer-events: none;
      }
      .yfc-study-actions {
        width: 100%;
        min-height: 54px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      /* 評価ボタン群 */
      .yfc-rate-row {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      @container (max-width: 420px) {
        .yfc-rate-row {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .yfc-rate-btn {
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--tile-bg);
        color: var(--text);
        font-family: inherit;
        padding: 9px 6px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        transition: transform 0.08s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .yfc-rate-btn:hover {
        transform: translateY(-1px);
        background: var(--hover);
      }
      .yfc-rate-btn strong { font-size: 12px; }
      .yfc-rate-btn span { font-size: 10px; color: var(--text-muted); }
      .yfc-rate-btn.is-again { border-bottom: 3px solid #ef4444; }
      .yfc-rate-btn.is-hard { border-bottom: 3px solid #f59e0b; }
      .yfc-rate-btn.is-good { border-bottom: 3px solid #10b981; }
      .yfc-rate-btn.is-easy { border-bottom: 3px solid #0ea5e9; }
      /* 完了パネル */
      .yfc-done-box {
        width: 100%;
        padding: 32px 20px;
        border-radius: 18px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      /* カード管理ビュー */
      .yfc-card-box {
        padding: 12px 14px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yfc-form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      @container (max-width: 480px) {
        .yfc-form-grid {
          grid-template-columns: 1fr;
        }
      }
      .yfc-list-rows {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .yfc-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto auto;
        gap: 10px;
        align-items: center;
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      @container (max-width: 460px) {
        .yfc-row {
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 6px 8px;
        }
      }
      .yfc-row-txt {
        min-width: 0;
        overflow: hidden;
      }
      .yfc-row-main {
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yfc-row-sub {
        font-size: 10.5px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yfc-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .yfc-pill.is-new { background: rgba(148, 163, 184, 0.22); color: var(--text-muted); }
      .yfc-pill.is-learn { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
      .yfc-pill.is-master { background: rgba(16, 185, 129, 0.2); color: #34d399; }
      [data-theme="light"] .yfc-pill.is-learn { color: #b45309; }
      [data-theme="light"] .yfc-pill.is-master { color: #059669; }
    `;
    document.head.appendChild(style);
  }

  function makeId(prefix = 'c') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatLocalDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function todayStr() {
    return formatLocalDate(new Date());
  }

  function yesterdayStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatLocalDate(d);
  }

  function makeCard(front, back, hint = '') {
    return {
      id: makeId('card'),
      front,
      back,
      hint,
      reps: 0,
      interval: 0, // 日数
      ease: 2.5,
      dueAt: 0,
    };
  }

  function sanitizeCard(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const front = typeof raw.front === 'string' ? raw.front.trim() : '';
    const back = typeof raw.back === 'string' ? raw.back.trim() : '';
    if (!front || !back) return null;
    const reps = Number(raw.reps);
    const interval = Number(raw.interval);
    const ease = Number(raw.ease);
    const dueAt = Number(raw.dueAt);
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('card'),
      front,
      back,
      hint: typeof raw.hint === 'string' ? raw.hint : '',
      reps: Number.isFinite(reps) && reps >= 0 ? Math.floor(reps) : 0,
      interval: Number.isFinite(interval) && interval >= 0 ? Math.floor(interval) : 0,
      ease: Number.isFinite(ease) ? Math.min(3.0, Math.max(1.3, ease)) : 2.5,
      dueAt: Number.isFinite(dueAt) && dueAt >= 0 ? dueAt : 0,
    };
  }

  function createSeedData() {
    const decks = [
      {
        id: 'deck_en',
        title: '🇬🇧 実用英単語・フレーズ',
        cards: [
          makeCard('implement', '実装する・実行に移す', 'We will implement the new feature next week.'),
          makeCard('concise', '簡潔な・要領を得た', 'Keep your summary concise and clear.'),
          makeCard('streamline', '効率化する・合理化する', 'Automation helps streamline daily workflows.'),
          makeCard('resilient', '回復力のある・しなやかに強い', 'Build resilient systems that handle errors gracefully.'),
          makeCard('leverage', '（強み・資源を）最大限に活用する', 'Leverage existing tools to save development time.'),
          makeCard('prerequisite', '前提条件・必須要件', 'Basic HTML is a prerequisite for web apps.'),
        ],
      },
      {
        id: 'deck_web',
        title: '💻 Web開発・JavaScript基礎',
        cards: [
          makeCard('localStorage と IndexedDB の違いは？', 'localStorage は文字列中心・小容量（数MB）の同期API。\nIndexedDB はバイナリ（Blob）や大容量データを扱える非同期DB。', '音声や画像の永続保存には IndexedDB が向いている'),
          makeCard('HTTP ステータス 201 / 404 / 500 の意味', '201: Created（作成成功）\n404: Not Found（未検出）\n500: Internal Server Error（サーバー内部エラー）', '2xx=成功 / 4xx=クライアント起因 / 5xx=サーバー起因'),
          makeCard('Event Delegation（イベント委譲）とは？', '子要素それぞれではなく親要素に1つだけイベントリスナーを張り、e.target.closest() 等で対象を判定する手法。', '動的リストのパフォーマンス向上とメモリ節約に有効'),
          makeCard('debounce と throttle の違い', 'debounce: 操作が止まって一定時間後に1回実行\nthrottle: 一定間隔ごとに最大1回だけ実行', '検索入力は debounce、スクロール監視は throttle が定番'),
          makeCard('CSS の clamp(min, val, max)', '推奨値 val を採用しつつ、最小値 min と最大値 max の範囲に収める関数。', 'レスポンシブなフォントサイズ指定に便利'),
        ],
      },
      {
        id: 'deck_trivia',
        title: '🌏 世界地理・教養クイズ',
        cards: [
          makeCard('オーストラリアの首都は？', 'キャンベラ（Canberra）', 'シドニーでもメルボルンでもない！'),
          makeCard('地球上で最も深い海溝は？', 'マリアナ海溝（チャレンジャー海淵：約10,920m）', '西太平洋に位置する'),
          makeCard('光が太陽から地球に届くまでの時間は？', '約 8分19秒（約500秒）', '太陽〜地球の距離は約1億5,000万km'),
          makeCard('元素記号「W」が表す金属は？', 'タングステン（Tungsten / Wolfram）', '融点が約3,422℃と全金属中で最も高い'),
        ],
      },
    ];

    return {
      activeDeckId: decks[0].id,
      decks,
      stats: {
        lastStudyDate: '',
        streak: 0,
        reviewedToday: 0,
        reviewedDate: todayStr(),
      },
    };
  }

  function loadData() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }

    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.decks) || raw.decks.length === 0) {
      return createSeedData();
    }
    const decks = raw.decks
      .filter((d) => d && typeof d === 'object' && typeof d.id === 'string' && d.id && Array.isArray(d.cards))
      .map((d) => ({
        id: d.id,
        title: typeof d.title === 'string' && d.title.trim() ? d.title.trim().slice(0, 36) : '無題のデッキ',
        cards: d.cards.map(sanitizeCard).filter(Boolean),
      }));
    if (decks.length === 0) return createSeedData();

    const activeDeckId = decks.some((d) => d.id === raw.activeDeckId) ? raw.activeDeckId : decks[0].id;
    const today = todayStr();
    const yest = yesterdayStr();
    const rawStats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
    const lastStudyDate = typeof rawStats.lastStudyDate === 'string' ? rawStats.lastStudyDate : '';
    const streakAlive = lastStudyDate === today || lastStudyDate === yest;
    const rawStreak = Number(rawStats.streak);
    const rawToday = Number(rawStats.reviewedToday);

    const stats = {
      lastStudyDate,
      streak: streakAlive && Number.isFinite(rawStreak) && rawStreak > 0 ? Math.floor(rawStreak) : 0,
      reviewedToday: rawStats.reviewedDate === today && Number.isFinite(rawToday) && rawToday >= 0 ? Math.floor(rawToday) : 0,
      reviewedDate: today,
    };

    return { activeDeckId, decks, stats };
  }

  // 簡易SM-2アルゴリズムで次回間隔を計算（rating: 0=Again, 1=Hard, 2=Good, 3=Easy）
  function previewIntervalDays(card, rating) {
    const reps = Number(card.reps) || 0;
    const interval = Number(card.interval) || 0;
    const ease = Number(card.ease) || 2.5;

    if (rating === 0) return 0; // すぐ再出題
    if (rating === 1) return Math.max(1, interval ? Math.round(interval * 1.2) : 1);
    if (rating === 2) {
      if (reps === 0) return 1;
      if (reps === 1) return 3;
      return Math.max(2, Math.round(interval * ease));
    }
    // Easy
    if (reps === 0) return 4;
    return Math.max(4, Math.round(Math.max(1, interval) * ease * 1.3));
  }

  function applyRating(card, rating) {
    const nextDays = previewIntervalDays(card, rating);
    const ease = Number(card.ease) || 2.5;
    if (rating === 0) {
      card.reps = 0;
      card.interval = 0;
      card.ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
      card.dueAt = Date.now(); // このセッション内で再出題
    } else if (rating === 1) {
      card.reps = Math.max(1, (Number(card.reps) || 0) + 1);
      card.interval = nextDays;
      card.ease = Math.max(1.3, Number((ease - 0.12).toFixed(2)));
      card.dueAt = Date.now() + nextDays * DAY_MS;
    } else if (rating === 2) {
      card.reps = (Number(card.reps) || 0) + 1;
      card.interval = nextDays;
      card.dueAt = Date.now() + nextDays * DAY_MS;
    } else {
      card.reps = (Number(card.reps) || 0) + 1;
      card.interval = nextDays;
      card.ease = Math.min(3.0, Number((ease + 0.15).toFixed(2)));
      card.dueAt = Date.now() + nextDays * DAY_MS;
    }
  }

  function fmtIntervalLabel(days) {
    if (days <= 0) return 'すぐ再出題';
    if (days === 1) return '1日後';
    if (days < 30) return `${days}日後`;
    return `${Math.round(days / 30)}か月後`;
  }

  function cardStatus(card) {
    if (!card.reps) return { cls: 'is-new', label: '新規' };
    if ((card.interval || 0) >= 6) return { cls: 'is-master', label: '定着' };
    return { cls: 'is-learn', label: '学習中' };
  }

  function parseCsvLine(line) {
    if (line.includes('\t')) {
      return line.split('\t').map((s) => s.trim());
    }
    const cols = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cols.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  }

  function exportDeckCsv(deck) {
    const header = ['問題(表面)', '答え(裏面)', 'ヒント', '定着間隔(日)'];
    const rows = deck.cards.map((c) =>
      [c.front, c.back, c.hint || '', c.interval || 0]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(deck.title || 'flashcards').replace(/[\\/:*?"<>|]/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'フラッシュカード',
    description: '3Dフリップ暗記帳・間隔反復（SM-2）・一括インポート＆CSV書き出し対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 9h6M7 13h4"/><path d="M17 7h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    width: 880,
    height: 600,
    minWidth: 540,
    minHeight: 440,
    order: 360,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadData();
      let mode = 'study'; // 'study' | 'manage'
      let studyScope = 'due'; // 'due' | 'all'
      let reverseSide = false;
      let queue = [];
      let isFlipped = false;
      let searchQ = '';
      let editingCardId = null;

      body.innerHTML = `
        <div class="yfc-app" tabindex="0">
          <header class="yfc-top">
            <div class="yfc-top-l">
              <div style="display:flex;gap:6px" role="tablist" aria-label="表示モード">
                <button type="button" class="yfc-btn is-active" data-mode="study" role="tab" aria-selected="true">🎴 学習モード</button>
                <button type="button" class="yfc-btn" data-mode="manage" role="tab" aria-selected="false">🗂 カード管理</button>
              </div>
              <button type="button" class="yfc-btn" id="yfc-rev-btn" title="表面と裏面を逆にして出題" aria-pressed="false">⇄ 表裏反転: OFF</button>
              <button type="button" class="yfc-btn" id="yfc-shuf-btn" title="出題順をシャッフル">🔀 シャッフル</button>
            </div>
            <div class="yfc-top-r">
              <span class="yfc-stat-pill yfc-mono" id="yfc-today-pill">今日 0枚</span>
              <span class="yfc-stat-pill yfc-mono" id="yfc-streak-pill">🔥 0日連続</span>
            </div>
          </header>

          <div class="yfc-body">
            <aside class="yfc-side">
              <div class="yfc-side-head">
                <strong style="font-size:11.5px">デッキ一覧</strong>
                <button type="button" class="yfc-btn is-primary" id="yfc-new-deck" style="padding:3px 8px;font-size:10.5px">＋ 新規</button>
              </div>
              <div class="yfc-deck-list" id="yfc-deck-list"></div>
            </aside>

            <main class="yfc-main" id="yfc-main"></main>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.yfc-app');
      const deckListEl = body.querySelector('#yfc-deck-list');
      const mainEl = body.querySelector('#yfc-main');
      const revBtn = body.querySelector('#yfc-rev-btn');
      const todayPill = body.querySelector('#yfc-today-pill');
      const streakPill = body.querySelector('#yfc-streak-pill');

      const getDeck = () => state.decks.find((d) => d.id === state.activeDeckId) || state.decks[0];

      function persist() {
        try {
          OS.storage?.set(STORAGE_KEY, state);
        } catch {
          // ignore storage errors
        }
      }

      function focusStudyRoot() {
        if (mode === 'study') {
          appRoot.focus({ preventScroll: true });
        }
      }

      function recordStudyStat() {
        const today = todayStr();
        if (state.stats.reviewedDate !== today) {
          state.stats.reviewedToday = 0;
          state.stats.reviewedDate = today;
        }
        state.stats.reviewedToday += 1;

        if (state.stats.lastStudyDate !== today) {
          const yest = yesterdayStr();
          state.stats.streak = state.stats.lastStudyDate === yest ? (state.stats.streak || 0) + 1 : 1;
          state.stats.lastStudyDate = today;
        }
      }

      function getDueCards(deck) {
        const now = Date.now();
        return deck.cards.filter((c) => !c.dueAt || c.dueAt <= now);
      }

      function getCurrentCard() {
        const deck = getDeck();
        queue = queue.filter((id) => deck.cards.some((c) => c.id === id));
        return queue.length > 0 ? deck.cards.find((c) => c.id === queue[0]) || null : null;
      }

      function rebuildQueue(shuffle = false) {
        const deck = getDeck();
        const source = studyScope === 'all' ? [...deck.cards] : getDueCards(deck);
        queue = source.map((c) => c.id);
        if (shuffle) {
          for (let i = queue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [queue[i], queue[j]] = [queue[j], queue[i]];
          }
        }
        isFlipped = false;
      }

      function renderHeaderStats() {
        const today = todayStr();
        const yest = yesterdayStr();
        const reviewedToday = state.stats.reviewedDate === today ? state.stats.reviewedToday || 0 : 0;
        const streakAlive = state.stats.lastStudyDate === today || state.stats.lastStudyDate === yest;
        const streak = streakAlive ? state.stats.streak || 0 : 0;

        todayPill.textContent = `今日 ${reviewedToday}枚`;
        streakPill.textContent = `🔥 ${streak}日連続`;
        revBtn.textContent = `⇄ 表裏反転: ${reverseSide ? 'ON' : 'OFF'}`;
        revBtn.classList.toggle('is-active', reverseSide);
        revBtn.setAttribute('aria-pressed', reverseSide ? 'true' : 'false');
        body.querySelectorAll('[data-mode]').forEach((b) => {
          const active = b.dataset.mode === mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }

      function renderDecks() {
        const active = getDeck();
        deckListEl.innerHTML = state.decks
          .map((d) => {
            const dueCount = getDueCards(d).length;
            const mastered = d.cards.filter((c) => (c.interval || 0) >= 6).length;
            const pct = d.cards.length ? Math.round((mastered / d.cards.length) * 100) : 0;
            const isActive = d.id === active.id;
            return `
              <button type="button" class="yfc-deck-item${isActive ? ' is-active' : ''}" data-deck-id="${esc(d.id)}" aria-current="${isActive ? 'true' : 'false'}">
                <div class="yfc-deck-top">
                  <span class="yfc-deck-name">${esc(d.title)}</span>
                  <span class="yfc-due-badge yfc-mono${dueCount === 0 ? ' is-done' : ''}">${dueCount === 0 ? '完了' : `残${dueCount}`}</span>
                </div>
                <div class="yfc-prog-track"><div class="yfc-prog-fill" style="width:${pct}%"></div></div>
                <div class="yfc-deck-meta">
                  <span>全 ${d.cards.length} 枚</span>
                  <span>定着 ${pct}%</span>
                </div>
              </button>
            `;
          })
          .join('');
      }

      function buildStudyActionsHtml(curCard) {
        if (!isFlipped) {
          return '<button type="button" class="yfc-btn is-primary" id="yfc-show-ans" style="width:220px;padding:9px 14px;font-size:12.5px">答えを見る (Space)</button>';
        }
        const dAgain = previewIntervalDays(curCard, 0);
        const dHard = previewIntervalDays(curCard, 1);
        const dGood = previewIntervalDays(curCard, 2);
        const dEasy = previewIntervalDays(curCard, 3);
        return `
          <div class="yfc-rate-row">
            <button type="button" class="yfc-rate-btn is-again" data-rate="0"><strong>1. もう一度</strong><span>${fmtIntervalLabel(dAgain)}</span></button>
            <button type="button" class="yfc-rate-btn is-hard" data-rate="1"><strong>2. 難しい</strong><span>${fmtIntervalLabel(dHard)}</span></button>
            <button type="button" class="yfc-rate-btn is-good" data-rate="2"><strong>3. 普通</strong><span>${fmtIntervalLabel(dGood)}</span></button>
            <button type="button" class="yfc-rate-btn is-easy" data-rate="3"><strong>4. 簡単</strong><span>${fmtIntervalLabel(dEasy)}</span></button>
          </div>
        `;
      }

      function toggleFlip() {
        const curCard = getCurrentCard();
        if (!curCard) return;
        const inner = mainEl.querySelector('#yfc-card-inner');
        const actionsEl = mainEl.querySelector('#yfc-study-actions');
        isFlipped = !isFlipped;
        if (inner && actionsEl) {
          inner.classList.toggle('is-flipped', isFlipped);
          actionsEl.innerHTML = buildStudyActionsHtml(curCard);
        } else {
          renderStudyView();
        }
        focusStudyRoot();
      }

      function renderStudyView() {
        const deck = getDeck();
        const curCard = getCurrentCard();
        const dueCount = getDueCards(deck).length;

        if (!curCard) {
          mainEl.innerHTML = `
            <div class="yfc-study-wrap">
              <div class="yfc-done-box">
                <div style="font-size:38px">${deck.cards.length === 0 ? '📝' : '🎉'}</div>
                <strong style="font-size:17px">${
                  deck.cards.length === 0 ? 'このデッキにはまだカードがありません' : `「${esc(deck.title)}」の復習完了！`
                }</strong>
                <div style="font-size:12px;color:var(--text-muted);line-height:1.6">
                  ${
                    deck.cards.length === 0
                      ? '「カード管理」タブから問題と答えを追加しましょう。'
                      : '今日の復習対象カードはすべてクリアしました。全カードで通し練習することもできます。'
                  }
                </div>
                <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;justify-content:center">
                  ${
                    deck.cards.length > 0
                      ? '<button type="button" class="yfc-btn is-primary" id="yfc-practice-all">全カードを通し練習する</button>'
                      : ''
                  }
                  <button type="button" class="yfc-btn" id="yfc-go-manage">カードを追加・編集</button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        const st = cardStatus(curCard);
        const frontText = reverseSide ? curCard.back : curCard.front;
        const backText = reverseSide ? curCard.front : curCard.back;

        mainEl.innerHTML = `
          <div class="yfc-study-wrap">
            <div class="yfc-study-meta">
              <strong style="color:var(--text);font-size:13px">${esc(deck.title)}</strong>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <button type="button" class="yfc-btn${studyScope === 'due' ? ' is-active' : ''}" data-scope="due" style="padding:3px 8px;font-size:10.5px">今日の復習 (${dueCount})</button>
                <button type="button" class="yfc-btn${studyScope === 'all' ? ' is-active' : ''}" data-scope="all" style="padding:3px 8px;font-size:10.5px">全カード (${deck.cards.length})</button>
                <span class="yfc-mono">残り ${queue.length} 枚</span>
              </div>
            </div>

            <div class="yfc-card-scene" id="yfc-card-scene" role="button" tabindex="0" aria-label="カードをめくる">
              <div class="yfc-card-inner${isFlipped ? ' is-flipped' : ''}" id="yfc-card-inner">
                <div class="yfc-card-face">
                  <span class="yfc-face-tag">${reverseSide ? 'ANSWER → QUESTION' : 'QUESTION'}</span>
                  <span class="yfc-face-lvl">${esc(st.label)}</span>
                  <div class="yfc-card-content">
                    <div class="yfc-card-main">${esc(frontText)}</div>
                  </div>
                  <span class="yfc-flip-hint">クリック または Space キーで答えを表示</span>
                </div>
                <div class="yfc-card-face is-back">
                  <span class="yfc-face-tag is-ans">${reverseSide ? 'QUESTION' : 'ANSWER'}</span>
                  <span class="yfc-face-lvl">${esc(st.label)}</span>
                  <div class="yfc-card-content">
                    <div class="yfc-card-main">${esc(backText)}</div>
                    ${curCard.hint ? `<div class="yfc-card-hint">💡 ${esc(curCard.hint)}</div>` : ''}
                  </div>
                  <span class="yfc-flip-hint">下のボタン または 1〜4 キーで記憶度を評価</span>
                </div>
              </div>
            </div>

            <div class="yfc-study-actions" id="yfc-study-actions">
              ${buildStudyActionsHtml(curCard)}
            </div>
          </div>
        `;
      }

      function buildCardRowsHtml(deck) {
        const q = searchQ.trim().toLowerCase();
        const filtered = deck.cards.filter((c) =>
          !q ? true : `${c.front} ${c.back} ${c.hint || ''}`.toLowerCase().includes(q)
        );
        const rowsHtml =
          filtered.length === 0
            ? '<div style="padding:18px;text-align:center;color:var(--text-muted)">該当するカードがありません</div>'
            : filtered
                .map((c) => {
                  const st = cardStatus(c);
                  return `
                    <div class="yfc-row">
                      <div class="yfc-row-txt">
                        <div class="yfc-row-main" title="${esc(c.front)}">${esc(c.front)}</div>
                        ${c.hint ? `<div class="yfc-row-sub" title="${esc(c.hint)}">💡 ${esc(c.hint)}</div>` : ''}
                      </div>
                      <div class="yfc-row-txt">
                        <div class="yfc-row-main" style="font-weight:600" title="${esc(c.back)}">${esc(c.back)}</div>
                      </div>
                      <span class="yfc-pill ${st.cls}">${st.label}</span>
                      <div style="display:flex;gap:4px">
                        <button type="button" class="yfc-btn" style="padding:3px 7px;font-size:10.5px" data-edit-card="${esc(c.id)}">編集</button>
                        <button type="button" class="yfc-btn is-danger" style="padding:3px 7px;font-size:10.5px" data-del-card="${esc(c.id)}">削除</button>
                      </div>
                    </div>
                  `;
                })
                .join('');
        return { count: filtered.length, rowsHtml };
      }

      function renderCardListOnly() {
        const deck = getDeck();
        const listEl = mainEl.querySelector('#yfc-list-rows');
        const cntEl = mainEl.querySelector('#yfc-list-count');
        if (!listEl || !cntEl) return;
        const { count, rowsHtml } = buildCardRowsHtml(deck);
        cntEl.textContent = `カード一覧（${count}件）`;
        listEl.innerHTML = rowsHtml;
      }

      function renderManageView() {
        const deck = getDeck();
        const editTarget = editingCardId ? deck.cards.find((c) => c.id === editingCardId) : null;
        const { count, rowsHtml } = buildCardRowsHtml(deck);

        mainEl.innerHTML = `
          <section class="yfc-card-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <strong style="font-size:13.5px">${esc(deck.title)}（${deck.cards.length}枚）</strong>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button type="button" class="yfc-btn" id="yfc-ren-deck">デッキ名変更</button>
                <button type="button" class="yfc-btn" id="yfc-reset-prog" ${deck.cards.length === 0 ? 'disabled' : ''}>学習履歴リセット</button>
                <button type="button" class="yfc-btn" id="yfc-csv-out" ${deck.cards.length === 0 ? 'disabled' : ''}>CSV保存</button>
                <button type="button" class="yfc-btn is-danger" id="yfc-del-deck" ${state.decks.length <= 1 ? 'disabled' : ''}>デッキ削除</button>
              </div>
            </div>
          </section>

          <section class="yfc-card-box">
            <strong style="font-size:12px">${editTarget ? '✏️ カードを編集' : '➕ 新しいカードを追加'}</strong>
            <form id="yfc-card-form" style="display:flex;flex-direction:column;gap:8px">
              <div class="yfc-form-grid">
                <textarea class="yfc-textarea" id="yfc-f-front" rows="2" placeholder="表面（問題・単語）" aria-label="表面（問題・単語）" required>${esc(editTarget?.front || '')}</textarea>
                <textarea class="yfc-textarea" id="yfc-f-back" rows="2" placeholder="裏面（答え・意味）" aria-label="裏面（答え・意味）" required>${esc(editTarget?.back || '')}</textarea>
              </div>
              <div style="display:flex;gap:8px;align-items:center">
                <input type="text" class="yfc-input" id="yfc-f-hint" placeholder="例文・補足ヒント（任意）" aria-label="例文・補足ヒント" value="${esc(editTarget?.hint || '')}" />
                <button type="submit" class="yfc-btn is-primary">${editTarget ? '更新' : '追加'}</button>
                ${editTarget ? '<button type="button" class="yfc-btn" id="yfc-cancel-edit">キャンセル</button>' : ''}
              </div>
            </form>
          </section>

          <section class="yfc-card-box">
            <details>
              <summary style="cursor:pointer;font-weight:800;font-size:11.5px;color:var(--text-muted)">📋 テキストから一括インポート（1行に「問題, 答え, ヒント」またはタブ区切り）</summary>
              <div style="display:flex;flex-direction:column;gap:7px;margin-top:8px">
                <textarea class="yfc-textarea" id="yfc-bulk-txt" rows="4" placeholder="apple, りんご, An apple a day&#10;banana, バナナ&#10;HTTP, HyperText Transfer Protocol" aria-label="一括インポートテキスト"></textarea>
                <div style="display:flex;justify-content:flex-end">
                  <button type="button" class="yfc-btn is-primary" id="yfc-bulk-add">一括追加する</button>
                </div>
              </div>
            </details>
          </section>

          <section class="yfc-card-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <strong style="font-size:12px" id="yfc-list-count">カード一覧（${count}件）</strong>
              <input type="search" class="yfc-input" id="yfc-search" placeholder="キーワード検索..." aria-label="カード検索" value="${esc(searchQ)}" style="width:180px" />
            </div>
            <div class="yfc-list-rows" id="yfc-list-rows">${rowsHtml}</div>
          </section>
        `;
      }

      function renderAll() {
        renderHeaderStats();
        renderDecks();
        if (mode === 'study') renderStudyView();
        else renderManageView();
      }

      function rateCurrentCard(rating) {
        const deck = getDeck();
        if (queue.length === 0) return;
        const curId = queue.shift();
        const card = deck.cards.find((c) => c.id === curId);
        if (!card) return;

        applyRating(card, rating);
        recordStudyStat();
        if (rating === 0) {
          // 「もう一度」は2枚後ろに再挿入して定着させる
          queue.splice(Math.min(2, queue.length), 0, curId);
        }
        isFlipped = false;
        persist();
        renderAll();
        focusStudyRoot();
      }

      // ===== トップバー＆サイドバーイベント =====
      body.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.mode;
          editingCardId = null;
          if (mode === 'study' && queue.length === 0) rebuildQueue(false);
          renderAll();
          focusStudyRoot();
        });
      });

      revBtn.addEventListener('click', () => {
        reverseSide = !reverseSide;
        isFlipped = false;
        renderAll();
        focusStudyRoot();
      });

      body.querySelector('#yfc-shuf-btn').addEventListener('click', () => {
        rebuildQueue(true);
        mode = 'study';
        renderAll();
        focusStudyRoot();
        notifySafe('出題順をシャッフルしました', getDeck().title);
      });

      body.querySelector('#yfc-new-deck').addEventListener('click', () => {
        const title = window.prompt('新しいデッキ名を入力してください', '新しい暗記帳');
        if (!title || !title.trim()) return;
        const deck = { id: makeId('deck'), title: title.trim().slice(0, 36), cards: [] };
        state.decks.push(deck);
        state.activeDeckId = deck.id;
        mode = 'manage';
        searchQ = '';
        editingCardId = null;
        rebuildQueue(false);
        persist();
        renderAll();
      });

      deckListEl.addEventListener('click', (e) => {
        const item = e.target.closest('[data-deck-id]');
        if (!item) return;
        state.activeDeckId = item.dataset.deckId;
        studyScope = 'due';
        searchQ = '';
        editingCardId = null;
        rebuildQueue(false);
        persist();
        renderAll();
        focusStudyRoot();
      });

      // ===== メイン領域委譲イベント =====
      mainEl.addEventListener('click', (e) => {
        if (e.target.closest('#yfc-card-scene') || e.target.closest('#yfc-show-ans')) {
          toggleFlip();
          return;
        }

        const rateBtn = e.target.closest('[data-rate]');
        if (rateBtn) {
          rateCurrentCard(Number(rateBtn.dataset.rate));
          return;
        }

        const scopeBtn = e.target.closest('[data-scope]');
        if (scopeBtn) {
          studyScope = scopeBtn.dataset.scope;
          rebuildQueue(false);
          renderAll();
          focusStudyRoot();
          return;
        }

        if (e.target.closest('#yfc-practice-all')) {
          studyScope = 'all';
          rebuildQueue(true);
          renderAll();
          focusStudyRoot();
          return;
        }

        if (e.target.closest('#yfc-go-manage')) {
          mode = 'manage';
          renderAll();
          return;
        }

        if (e.target.closest('#yfc-ren-deck')) {
          const deck = getDeck();
          const next = window.prompt('デッキ名を変更', deck.title);
          if (!next || !next.trim()) return;
          deck.title = next.trim().slice(0, 36);
          persist();
          renderAll();
          return;
        }

        if (e.target.closest('#yfc-reset-prog')) {
          const deck = getDeck();
          if (deck.cards.length === 0) return;
          if (!window.confirm(`「${deck.title}」の全カードの学習履歴をリセットしますか？`)) return;
          deck.cards.forEach((c) => {
            c.reps = 0;
            c.interval = 0;
            c.ease = 2.5;
            c.dueAt = 0;
          });
          rebuildQueue(false);
          persist();
          renderAll();
          return;
        }

        if (e.target.closest('#yfc-csv-out')) {
          const deck = getDeck();
          if (deck.cards.length === 0) return;
          exportDeckCsv(deck);
          notifySafe('CSVを保存しました', `${deck.title}（${deck.cards.length}枚）`);
          return;
        }

        if (e.target.closest('#yfc-del-deck')) {
          if (state.decks.length <= 1) {
            notifySafe('最後のデッキは削除できません');
            return;
          }
          const deck = getDeck();
          if (!window.confirm(`デッキ「${deck.title}」を削除しますか？`)) return;
          state.decks = state.decks.filter((d) => d.id !== deck.id);
          state.activeDeckId = state.decks[0].id;
          searchQ = '';
          editingCardId = null;
          rebuildQueue(false);
          persist();
          renderAll();
          return;
        }

        if (e.target.closest('#yfc-cancel-edit')) {
          editingCardId = null;
          renderManageView();
          return;
        }

        if (e.target.closest('#yfc-bulk-add')) {
          const ta = mainEl.querySelector('#yfc-bulk-txt');
          const lines = String(ta?.value || '')
            .replace(/^\uFEFF/, '')
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean);
          let added = 0;
          const deck = getDeck();
          lines.forEach((ln, idx) => {
            const parts = parseCsvLine(ln);
            const front = parts[0] || '';
            const back = parts[1] || '';
            // CSVエクスポートのヘッダー行をそのまま貼り付けた場合はスキップ
            if (idx === 0 && front === '問題(表面)' && back === '答え(裏面)') return;
            const hint = parts[2] || '';
            if (front && back) {
              deck.cards.push(makeCard(front, back, hint));
              added += 1;
            }
          });
          if (added === 0) {
            notifySafe('追加できる行がありませんでした', '「問題, 答え」の形式で1行ずつ入力してください');
            return;
          }
          rebuildQueue(false);
          persist();
          renderAll();
          notifySafe(`${added}枚のカードを一括追加しました`, deck.title);
          return;
        }

        const editBtn = e.target.closest('[data-edit-card]');
        if (editBtn) {
          editingCardId = editBtn.dataset.editCard;
          renderManageView();
          mainEl.querySelector('#yfc-f-front')?.focus();
          return;
        }

        const delBtn = e.target.closest('[data-del-card]');
        if (delBtn) {
          const deck = getDeck();
          const cid = delBtn.dataset.delCard;
          deck.cards = deck.cards.filter((c) => c.id !== cid);
          if (editingCardId === cid) editingCardId = null;
          queue = queue.filter((id) => id !== cid);
          persist();
          renderAll();
        }
      });

      mainEl.addEventListener('submit', (e) => {
        if (e.target.id !== 'yfc-card-form') return;
        e.preventDefault();
        const front = mainEl.querySelector('#yfc-f-front')?.value.trim() || '';
        const back = mainEl.querySelector('#yfc-f-back')?.value.trim() || '';
        const hint = mainEl.querySelector('#yfc-f-hint')?.value.trim() || '';
        if (!front || !back) return;

        const deck = getDeck();
        if (editingCardId) {
          const target = deck.cards.find((c) => c.id === editingCardId);
          if (target) {
            target.front = front;
            target.back = back;
            target.hint = hint;
          }
          editingCardId = null;
        } else {
          const card = makeCard(front, back, hint);
          deck.cards.push(card);
          queue.push(card.id);
        }
        persist();
        renderAll();
      });

      mainEl.addEventListener('input', (e) => {
        if (e.target.id === 'yfc-search') {
          searchQ = e.target.value;
          renderCardListOnly();
        }
      });

      // キーボードショートカット（学習モード）
      appRoot.addEventListener('keydown', (e) => {
        if (mode !== 'study' || e.isComposing) return;
        if (e.target.matches('input, textarea, select')) return;
        if (queue.length === 0) return;

        if (e.code === 'Space') {
          e.preventDefault();
          toggleFlip();
        } else if (e.key === 'Enter' && e.target.id === 'yfc-card-scene') {
          e.preventDefault();
          toggleFlip();
        } else if (isFlipped && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          rateCurrentCard(Number(e.key) - 1);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          // 永続化済み・外部タイマーなし
        });
      }

      rebuildQueue(false);
      renderAll();
      requestAnimationFrame(() => focusStudyRoot());
    },
  });
})();