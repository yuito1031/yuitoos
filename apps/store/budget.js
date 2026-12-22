/* ===== YuitoOS Store App: Budget Dashboard ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'budget';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'budget_dashboard_data';
  const MAX_AMOUNT = 999999999;

  const EXPENSE_CATS = [
    { id: 'food', label: '食費', icon: '🍽', color: '#f97316', defaultBudget: 45000 },
    { id: 'housing', label: '住居・光熱', icon: '🏠', color: '#6366f1', defaultBudget: 85000 },
    { id: 'daily', label: '日用品', icon: '🧴', color: '#06b6d4', defaultBudget: 15000 },
    { id: 'transport', label: '交通費', icon: '🚃', color: '#3b82f6', defaultBudget: 12000 },
    { id: 'hobby', label: '娯楽・交際', icon: '🎮', color: '#ec4899', defaultBudget: 25000 },
    { id: 'sub', label: '通信・サブスク', icon: '📱', color: '#8b5cf6', defaultBudget: 12000 },
    { id: 'other_exp', label: 'その他支出', icon: '📦', color: '#64748b', defaultBudget: 16000 },
  ];

  const INCOME_CATS = [
    { id: 'salary', label: '給与', icon: '💼', color: '#10b981' },
    { id: 'side', label: '副業・賞与', icon: '✨', color: '#22c55e' },
    { id: 'other_inc', label: 'その他収入', icon: '💰', color: '#14b8a6' },
  ];

  const PAY_METHODS = ['クレジットカード', '電子マネー', '現金', '銀行口座'];

  function clamp(n, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(n, min, max);
    }
    return Math.min(max, Math.max(min, n));
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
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
      .ybdg-app, .ybdg-app * {
        box-sizing: border-box;
      }
      .ybdg-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        position: relative;
      }
      /* トップバー */
      .ybdg-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ybdg-month-nav {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ybdg-month-lbl {
        font-size: 14px;
        font-weight: 900;
        min-width: 96px;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .ybdg-tabs {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ybdg-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 11px;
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
      .ybdg-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ybdg-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ybdg-btn:focus-visible,
      .ybdg-icon-btn:focus-visible,
      .ybdg-type-btn:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .ybdg-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ybdg-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        color: #fff;
      }
      .ybdg-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ybdg-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .ybdg-btn.is-danger {
        color: #dc2626;
      }
      .ybdg-btn.is-confirm {
        background: rgba(239, 68, 68, 0.9);
        border-color: transparent;
        color: #fff !important;
      }
      .ybdg-icon-btn {
        width: 28px;
        height: 28px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .ybdg-icon-btn:hover {
        background: var(--hover);
      }
      /* メインスクロール領域（ウィンドウ幅追従用コンテナ） */
      .ybdg-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        container-type: inline-size;
      }
      /* KPIカード */
      .ybdg-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 9px;
      }
      @container (max-width: 680px) {
        .ybdg-kpis {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .ybdg-kpi {
        padding: 10px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .ybdg-kpi-lbl {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ybdg-kpi-val {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 17px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ybdg-kpi-val.is-inc { color: #34d399; }
      .ybdg-kpi-val.is-exp { color: #fb7185; }
      .ybdg-kpi-val.is-pos { color: #38bdf8; }
      .ybdg-kpi-val.is-neg { color: #f87171; }
      [data-theme="light"] .ybdg-kpi-val.is-inc { color: #059669; }
      [data-theme="light"] .ybdg-kpi-val.is-exp { color: #e11d48; }
      [data-theme="light"] .ybdg-kpi-val.is-pos { color: #0284c7; }
      [data-theme="light"] .ybdg-kpi-val.is-neg { color: #dc2626; }
      .ybdg-kpi-sub {
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .ybdg-bar-track {
        height: 7px;
        border-radius: 999px;
        background: var(--input-bg);
        overflow: hidden;
        margin-top: 2px;
      }
      .ybdg-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #10b981, #0ea5e9);
        transition: width 0.25s ease;
      }
      .ybdg-bar-fill.is-warn {
        background: linear-gradient(90deg, #f59e0b, #f97316);
      }
      .ybdg-bar-fill.is-over {
        background: linear-gradient(90deg, #ef4444, #e11d48);
      }
      /* グラフ2カラム */
      .ybdg-charts {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.15fr);
        gap: 10px;
      }
      @container (max-width: 700px) {
        .ybdg-charts {
          grid-template-columns: 1fr;
        }
      }
      .ybdg-card {
        padding: 12px 13px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
        min-width: 0;
      }
      .ybdg-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ybdg-card-title {
        font-size: 12.5px;
        font-weight: 800;
      }
      .ybdg-donut-wrap {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      @container (max-width: 460px) {
        .ybdg-donut-wrap {
          flex-direction: column;
        }
      }
      .ybdg-donut-box {
        width: 158px;
        height: 158px;
        flex-shrink: 0;
        position: relative;
      }
      .ybdg-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .ybdg-legend {
        flex: 1;
        min-width: 0;
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .ybdg-leg-row {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
      }
      .ybdg-leg-dot {
        width: 9px;
        height: 9px;
        border-radius: 3px;
        flex-shrink: 0;
      }
      .ybdg-leg-name {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ybdg-leg-val {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .ybdg-trend-box {
        width: 100%;
        height: 162px;
      }
      /* クイック入力フォーム */
      .ybdg-form {
        display: grid;
        grid-template-columns: auto 128px 136px 112px 124px minmax(110px, 1fr) auto;
        gap: 7px;
        align-items: center;
      }
      @container (max-width: 780px) {
        .ybdg-form {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .ybdg-form-full {
          grid-column: 1 / -1;
        }
      }
      .ybdg-rec-form {
        display: grid;
        grid-template-columns: auto 136px 110px 124px minmax(110px, 1fr) auto;
        gap: 7px;
        align-items: center;
        padding-top: 6px;
        border-top: 1px solid var(--border);
      }
      @container (max-width: 740px) {
        .ybdg-rec-form {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .ybdg-input,
      .ybdg-select {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 8px;
        font-size: 11.5px;
        font-family: inherit;
        outline: none;
      }
      .ybdg-input:focus,
      .ybdg-select:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .ybdg-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ybdg-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ybdg-type-seg {
        display: inline-flex;
        border-radius: 9px;
        padding: 2px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        justify-self: start;
      }
      .ybdg-type-btn {
        border: none;
        border-radius: 7px;
        background: transparent;
        color: var(--text-muted);
        font-family: inherit;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ybdg-type-btn.is-exp {
        background: rgba(244, 63, 94, 0.22);
        color: #fb7185;
      }
      .ybdg-type-btn.is-inc {
        background: rgba(16, 185, 129, 0.22);
        color: #34d399;
      }
      [data-theme="light"] .ybdg-type-btn.is-exp { color: #e11d48; }
      [data-theme="light"] .ybdg-type-btn.is-inc { color: #059669; }
      /* 取引リスト */
      .ybdg-filters {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ybdg-tx-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .ybdg-tx {
        display: grid;
        grid-template-columns: 78px 30px minmax(0, 1fr) 98px 94px auto;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      @container (max-width: 600px) {
        .ybdg-tx {
          grid-template-columns: 64px 26px minmax(0, 1fr) 84px auto;
        }
        .ybdg-tx-pay {
          display: none;
        }
      }
      .ybdg-tx-date {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11px;
        color: var(--text-muted);
        white-space: nowrap;
      }
      .ybdg-tx-ic {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        color: #fff;
        flex-shrink: 0;
      }
      .ybdg-tx-info {
        min-width: 0;
      }
      .ybdg-tx-cat {
        font-weight: 800;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ybdg-tx-memo {
        font-size: 10.5px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ybdg-tx-pay {
        font-size: 10px;
        color: var(--text-muted);
        text-align: center;
        padding: 2px 6px;
        border-radius: 999px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ybdg-tx-amt {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 12.5px;
        font-weight: 800;
        text-align: right;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .ybdg-tx-amt.is-inc { color: #34d399; }
      .ybdg-tx-amt.is-exp { color: #fb7185; }
      [data-theme="light"] .ybdg-tx-amt.is-inc { color: #059669; }
      [data-theme="light"] .ybdg-tx-amt.is-exp { color: #e11d48; }
      .ybdg-badge {
        font-size: 9.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
        flex-shrink: 0;
      }
      [data-theme="light"] .ybdg-badge {
        color: #059669;
      }
      .ybdg-rec-acts {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      /* 予算＆固定費タブ */
      .ybdg-budget-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }
      @container (max-width: 600px) {
        .ybdg-budget-grid {
          grid-template-columns: 1fr;
        }
      }
      .ybdg-bitem {
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ybdg-bitem-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ybdg-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .ybdg-empty {
        padding: 26px 12px;
        text-align: center;
        color: var(--text-muted);
        font-size: 12px;
      }
    `;
    document.head.appendChild(style);
  }

  function fmtYen(n, signed = false) {
    const num = Math.round(Number(n) || 0);
    const abs = Math.abs(num).toLocaleString('ja-JP');
    if (signed) {
      if (num > 0) return `+¥${abs}`;
      if (num < 0) return `-¥${abs}`;
      return '¥0';
    }
    return num < 0 ? `-¥${abs}` : `¥${abs}`;
  }

  function ymKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function shiftYm(ym, deltaMonths) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + deltaMonths, 1);
    return ymKey(d);
  }

  function formatYmLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return `${y}年${m}月`;
  }

  function formatShortMonth(ym) {
    const m = Number(ym.split('-')[1]);
    return `${m}月`;
  }

  function getCat(type, catId) {
    const list = type === 'income' ? INCOME_CATS : EXPENSE_CATS;
    return list.find((c) => c.id === catId) || list[list.length - 1];
  }

  function makeId(prefix = 'tx') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function sanitizeDate(rawDate, fallbackYm) {
    const s = String(rawDate || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    return `${fallbackYm}-01`;
  }

  function sanitizeTx(raw, fallbackYm) {
    if (!raw || typeof raw !== 'object') return null;
    const type = raw.type === 'income' ? 'income' : 'expense';
    const amt = Math.round(Number(raw.amount));
    if (!Number.isFinite(amt) || amt <= 0) return null;
    const cat = getCat(type, raw.category);
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : makeId('tx'),
      type,
      date: sanitizeDate(raw.date, fallbackYm),
      category: cat.id,
      amount: clamp(amt, 1, MAX_AMOUNT),
      pay: typeof raw.pay === 'string' && raw.pay.trim() ? raw.pay.trim().slice(0, 30) : PAY_METHODS[0],
      memo: typeof raw.memo === 'string' ? raw.memo.trim().slice(0, 50) : '',
    };
  }

  function sanitizeRecurring(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const type = raw.type === 'income' ? 'income' : 'expense';
    const amt = Math.round(Number(raw.amount));
    if (!Number.isFinite(amt) || amt <= 0) return null;
    const cat = getCat(type, raw.category);
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : makeId('rc'),
      type,
      category: cat.id,
      amount: clamp(amt, 1, MAX_AMOUNT),
      pay: typeof raw.pay === 'string' && raw.pay.trim() ? raw.pay.trim().slice(0, 30) : PAY_METHODS[0],
      memo: typeof raw.memo === 'string' && raw.memo.trim() ? raw.memo.trim().slice(0, 50) : cat.label,
    };
  }

  function createSeedData() {
    const now = new Date();
    const curYm = ymKey(now);
    const prev1 = shiftYm(curYm, -1);
    const prev2 = shiftYm(curYm, -2);
    const curDay = Math.min(now.getDate(), 28);
    const dayStr = (ym, d) => `${ym}-${String(clamp(d, 1, 28)).padStart(2, '0')}`;

    const budgets = {};
    EXPENSE_CATS.forEach((c) => {
      budgets[c.id] = c.defaultBudget;
    });

    const txs = [
      // 今月
      { id: 's1', type: 'income', date: dayStr(curYm, 1), category: 'salary', amount: 285000, pay: '銀行口座', memo: '月給振込' },
      { id: 's2', type: 'expense', date: dayStr(curYm, Math.min(2, curDay)), category: 'housing', amount: 74000, pay: '銀行口座', memo: '家賃・共益費' },
      { id: 's3', type: 'expense', date: dayStr(curYm, Math.min(4, curDay)), category: 'sub', amount: 7980, pay: 'クレジットカード', memo: '光回線・スマホ通信費' },
      { id: 's4', type: 'expense', date: dayStr(curYm, Math.min(6, curDay)), category: 'food', amount: 6420, pay: 'クレジットカード', memo: 'スーパーまとめ買い' },
      { id: 's5', type: 'expense', date: dayStr(curYm, Math.min(9, curDay)), category: 'transport', amount: 5000, pay: '電子マネー', memo: 'ICカードチャージ' },
      { id: 's6', type: 'expense', date: dayStr(curYm, Math.min(11, curDay)), category: 'daily', amount: 3850, pay: '電子マネー', memo: 'ドラッグストア日用品' },
      { id: 's7', type: 'expense', date: dayStr(curYm, Math.min(14, curDay)), category: 'hobby', amount: 8900, pay: 'クレジットカード', memo: 'カフェ＆書籍・ゲーム' },
      { id: 's8', type: 'expense', date: dayStr(curYm, Math.min(16, curDay)), category: 'food', amount: 11200, pay: '電子マネー', memo: 'ランチ＆外食まとめ' },
      { id: 's9', type: 'income', date: dayStr(curYm, Math.min(18, curDay)), category: 'side', amount: 24000, pay: '銀行口座', memo: '制作案件・副収入' },
      // 先月
      { id: 'p1_1', type: 'income', date: dayStr(prev1, 25), category: 'salary', amount: 285000, pay: '銀行口座', memo: '月給振込' },
      { id: 'p1_2', type: 'expense', date: dayStr(prev1, 2), category: 'housing', amount: 81200, pay: '銀行口座', memo: '家賃・電気ガス' },
      { id: 'p1_3', type: 'expense', date: dayStr(prev1, 10), category: 'food', amount: 42300, pay: 'クレジットカード', memo: '食費合計' },
      { id: 'p1_4', type: 'expense', date: dayStr(prev1, 15), category: 'hobby', amount: 28500, pay: 'クレジットカード', memo: '週末のお出かけ' },
      { id: 'p1_5', type: 'expense', date: dayStr(prev1, 20), category: 'daily', amount: 12400, pay: '電子マネー', memo: '日用品・雑貨' },
      { id: 'p1_6', type: 'expense', date: dayStr(prev1, 22), category: 'sub', amount: 9800, pay: 'クレジットカード', memo: '通信＆サブスク' },
      // 先々月
      { id: 'p2_1', type: 'income', date: dayStr(prev2, 25), category: 'salary', amount: 280000, pay: '銀行口座', memo: '月給振込' },
      { id: 'p2_2', type: 'expense', date: dayStr(prev2, 2), category: 'housing', amount: 79500, pay: '銀行口座', memo: '家賃・光熱費' },
      { id: 'p2_3', type: 'expense', date: dayStr(prev2, 12), category: 'food', amount: 39800, pay: '電子マネー', memo: '食費合計' },
      { id: 'p2_4', type: 'expense', date: dayStr(prev2, 18), category: 'transport', amount: 11200, pay: '電子マネー', memo: '交通費' },
      { id: 'p2_5', type: 'expense', date: dayStr(prev2, 21), category: 'hobby', amount: 19600, pay: 'クレジットカード', memo: '映画・外食' },
    ];

    const recurring = [
      { id: 'rc_1', type: 'expense', category: 'housing', amount: 74000, pay: '銀行口座', memo: '家賃・共益費' },
      { id: 'rc_2', type: 'expense', category: 'sub', amount: 7980, pay: 'クレジットカード', memo: '通信費・ネット回線' },
      { id: 'rc_3', type: 'expense', category: 'sub', amount: 1480, pay: 'クレジットカード', memo: '音楽＆動画サブスク' },
      { id: 'rc_4', type: 'income', category: 'salary', amount: 285000, pay: '銀行口座', memo: '毎月の給与' },
    ];

    return { txs, budgets, recurring };
  }

  function loadData() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }

    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.txs)) {
      return createSeedData();
    }

    const fallbackYm = ymKey(new Date());
    const budgets = {};
    EXPENSE_CATS.forEach((c) => {
      const v = Number(raw.budgets?.[c.id]);
      budgets[c.id] = Number.isFinite(v) && v >= 0 ? Math.min(MAX_AMOUNT, Math.round(v)) : c.defaultBudget;
    });

    const txs = raw.txs.map((t) => sanitizeTx(t, fallbackYm)).filter(Boolean);
    const recurring = Array.isArray(raw.recurring)
      ? raw.recurring.map(sanitizeRecurring).filter(Boolean)
      : createSeedData().recurring;

    return { txs, budgets, recurring };
  }

  function safeCsvText(val) {
    let s = String(val ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportCsv(txs, ym) {
    const header = ['日付', '種別', 'カテゴリ', '金額', '支払方法', 'メモ'];
    const rows = txs.map((t) => {
      const cat = getCat(t.type, t.category);
      const signedAmt = t.type === 'income' ? t.amount : -t.amount;
      return [
        safeCsvText(t.date),
        safeCsvText(t.type === 'income' ? '収入' : '支出'),
        safeCsvText(cat.label),
        `"${signedAmt}"`,
        safeCsvText(t.pay || ''),
        safeCsvText(t.memo || ''),
      ].join(',');
    });
    const csv = '\uFEFF' + [header.map(safeCsvText).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yuito-budget-${ym}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function formatAxisTick(v) {
    if (v <= 0) return '0';
    if (v >= 10000) {
      const man = v / 10000;
      const rounded = man >= 10 ? Math.round(man) : Number(man.toFixed(1));
      return `${rounded}万`;
    }
    return `${Math.round(v / 1000)}k`;
  }

  OS.registerApp({
    id: APP_ID,
    title: '家計簿ダッシュボード',
    description: '収支グラフ・カテゴリ別予算進捗・固定費ワンクリック計上・CSV出力に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z"/></svg>',
    accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
    width: 900,
    height: 640,
    minWidth: 540,
    minHeight: 440,
    order: 300,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadData();
      let activeYm = ymKey(new Date());
      let activeTab = 'overview'; // 'overview' | 'budgets'
      let formType = 'expense';
      let recFormType = 'expense';
      let filterType = 'all'; // 'all' | 'expense' | 'income'
      let filterCat = 'all';
      let filterQuery = '';
      let deleteConfirmId = null;
      let deleteTimer = null;
      let chartRafId = null;
      let isClosed = false;

      body.innerHTML = `
        <div class="ybdg-app">
          <header class="ybdg-top">
            <div class="ybdg-month-nav">
              <button type="button" class="ybdg-icon-btn" id="ybdg-prev-m" title="前月" aria-label="前月">‹</button>
              <div class="ybdg-month-lbl" id="ybdg-month-lbl"></div>
              <button type="button" class="ybdg-icon-btn" id="ybdg-next-m" title="翌月" aria-label="翌月">›</button>
              <button type="button" class="ybdg-btn" id="ybdg-today-m">今月</button>
            </div>
            <div class="ybdg-tabs" role="tablist" aria-label="表示切替">
              <button type="button" class="ybdg-btn is-active" data-tab="overview" role="tab" aria-selected="true">📊 ダッシュボード</button>
              <button type="button" class="ybdg-btn" data-tab="budgets" role="tab" aria-selected="false">🎯 予算・固定費</button>
              <button type="button" class="ybdg-btn" id="ybdg-csv">CSV保存</button>
            </div>
          </header>

          <div class="ybdg-scroll" id="ybdg-scroll">
            <!-- 概要タブ -->
            <div id="ybdg-view-overview" style="display:flex;flex-direction:column;gap:12px">
              <section class="ybdg-kpis" id="ybdg-kpis"></section>

              <section class="ybdg-charts">
                <div class="ybdg-card">
                  <div class="ybdg-card-head">
                    <span class="ybdg-card-title">🍩 カテゴリ別支出</span>
                    <span style="font-size:10.5px;color:var(--text-muted)" id="ybdg-donut-sub"></span>
                  </div>
                  <div class="ybdg-donut-wrap">
                    <div class="ybdg-donut-box">
                      <canvas class="ybdg-canvas" id="ybdg-donut"></canvas>
                    </div>
                    <div class="ybdg-legend" id="ybdg-legend"></div>
                  </div>
                </div>

                <div class="ybdg-card">
                  <div class="ybdg-card-head">
                    <span class="ybdg-card-title">📈 直近6か月の収支推移</span>
                    <div style="display:flex;gap:10px;font-size:10.5px;color:var(--text-muted)">
                      <span><span style="color:#10b981">■</span> 収入</span>
                      <span><span style="color:#fb7185">■</span> 支出</span>
                    </div>
                  </div>
                  <div class="ybdg-trend-box">
                    <canvas class="ybdg-canvas" id="ybdg-trend"></canvas>
                  </div>
                </div>
              </section>

              <section class="ybdg-card">
                <div class="ybdg-card-head">
                  <span class="ybdg-card-title">➕ クイック記帳</span>
                </div>
                <form class="ybdg-form" id="ybdg-add-form">
                  <div class="ybdg-type-seg" role="group" aria-label="収支種別">
                    <button type="button" class="ybdg-type-btn is-exp" data-ftype="expense" aria-pressed="true">支出</button>
                    <button type="button" class="ybdg-type-btn" data-ftype="income" aria-pressed="false">収入</button>
                  </div>
                  <input type="date" class="ybdg-input" id="ybdg-f-date" aria-label="日付" required />
                  <select class="ybdg-select" id="ybdg-f-cat" aria-label="カテゴリ"></select>
                  <input type="number" class="ybdg-input ybdg-mono" id="ybdg-f-amt" placeholder="金額 (円)" min="1" max="${MAX_AMOUNT}" step="1" aria-label="金額" required />
                  <select class="ybdg-select" id="ybdg-f-pay" aria-label="支払方法">
                    ${PAY_METHODS.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
                  </select>
                  <input type="text" class="ybdg-input ybdg-form-full" id="ybdg-f-memo" placeholder="メモ（お店・内容など）" maxlength="50" aria-label="メモ" />
                  <button type="submit" class="ybdg-btn is-primary ybdg-form-full">追加</button>
                </form>
              </section>

              <section class="ybdg-card">
                <div class="ybdg-card-head">
                  <span class="ybdg-card-title" id="ybdg-list-title">🧾 明細</span>
                  <div class="ybdg-filters">
                    <select class="ybdg-select" id="ybdg-flt-type" style="width:auto" aria-label="種別フィルタ">
                      <option value="all">すべて</option>
                      <option value="expense">支出のみ</option>
                      <option value="income">収入のみ</option>
                    </select>
                    <select class="ybdg-select" id="ybdg-flt-cat" style="width:auto" aria-label="カテゴリフィルタ"></select>
                    <input type="search" class="ybdg-input" id="ybdg-flt-q" placeholder="メモ検索..." style="width:130px" aria-label="メモ検索" />
                  </div>
                </div>
                <div class="ybdg-tx-list" id="ybdg-tx-list"></div>
              </section>
            </div>

            <!-- 予算・固定費タブ -->
            <div id="ybdg-view-budgets" style="display:none;flex-direction:column;gap:12px">
              <section class="ybdg-card">
                <div class="ybdg-card-head">
                  <span class="ybdg-card-title">🎯 カテゴリ別 月額予算（自動保存）</span>
                  <span class="ybdg-mono" style="font-size:11.5px;font-weight:800" id="ybdg-total-budget-lbl"></span>
                </div>
                <div class="ybdg-budget-grid" id="ybdg-budget-grid"></div>
              </section>

              <section class="ybdg-card">
                <div class="ybdg-card-head">
                  <span class="ybdg-card-title">🔁 固定費・定期テンプレート（ワンクリックで表示月へ計上）</span>
                  <button type="button" class="ybdg-btn is-primary" id="ybdg-apply-all-rec">未計上を計上</button>
                </div>
                <div class="ybdg-tx-list" id="ybdg-rec-list"></div>
                <form class="ybdg-rec-form" id="ybdg-rec-form">
                  <div class="ybdg-type-seg" role="group" aria-label="テンプレート種別">
                    <button type="button" class="ybdg-type-btn is-exp" data-rtype="expense" aria-pressed="true">支出</button>
                    <button type="button" class="ybdg-type-btn" data-rtype="income" aria-pressed="false">収入</button>
                  </div>
                  <select class="ybdg-select" id="ybdg-r-cat" aria-label="テンプレートカテゴリ"></select>
                  <input type="number" class="ybdg-input ybdg-mono" id="ybdg-r-amt" placeholder="金額 (円)" min="1" max="${MAX_AMOUNT}" step="1" aria-label="テンプレート金額" required />
                  <select class="ybdg-select" id="ybdg-r-pay" aria-label="テンプレート支払方法">
                    ${PAY_METHODS.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
                  </select>
                  <input type="text" class="ybdg-input ybdg-form-full" id="ybdg-r-memo" placeholder="項目名（家賃・サブスクなど）" maxlength="50" aria-label="テンプレート項目名" required />
                  <button type="submit" class="ybdg-btn ybdg-form-full">テンプレ追加</button>
                </form>
              </section>
            </div>
          </div>
        </div>
      `;

      const scrollEl = body.querySelector('#ybdg-scroll');
      const monthLblEl = body.querySelector('#ybdg-month-lbl');
      const viewOverviewEl = body.querySelector('#ybdg-view-overview');
      const viewBudgetsEl = body.querySelector('#ybdg-view-budgets');
      const kpisEl = body.querySelector('#ybdg-kpis');
      const donutCanvas = body.querySelector('#ybdg-donut');
      const donutSubEl = body.querySelector('#ybdg-donut-sub');
      const legendEl = body.querySelector('#ybdg-legend');
      const trendCanvas = body.querySelector('#ybdg-trend');
      const addFormEl = body.querySelector('#ybdg-add-form');
      const fDateEl = body.querySelector('#ybdg-f-date');
      const fCatEl = body.querySelector('#ybdg-f-cat');
      const fAmtEl = body.querySelector('#ybdg-f-amt');
      const fPayEl = body.querySelector('#ybdg-f-pay');
      const fMemoEl = body.querySelector('#ybdg-f-memo');
      const listTitleEl = body.querySelector('#ybdg-list-title');
      const fltTypeEl = body.querySelector('#ybdg-flt-type');
      const fltCatEl = body.querySelector('#ybdg-flt-cat');
      const fltQEl = body.querySelector('#ybdg-flt-q');
      const txListEl = body.querySelector('#ybdg-tx-list');
      const totalBudgetLblEl = body.querySelector('#ybdg-total-budget-lbl');
      const budgetGridEl = body.querySelector('#ybdg-budget-grid');
      const recListEl = body.querySelector('#ybdg-rec-list');
      const applyAllRecBtn = body.querySelector('#ybdg-apply-all-rec');
      const recFormEl = body.querySelector('#ybdg-rec-form');
      const rCatEl = body.querySelector('#ybdg-r-cat');
      const rAmtEl = body.querySelector('#ybdg-r-amt');
      const rPayEl = body.querySelector('#ybdg-r-pay');
      const rMemoEl = body.querySelector('#ybdg-r-memo');

      function persist() {
        try {
          OS.storage?.set(STORAGE_KEY, state);
        } catch {
          // ignore storage errors
        }
      }

      function defaultDateForActiveMonth() {
        const now = new Date();
        if (ymKey(now) === activeYm) {
          return `${activeYm}-${String(now.getDate()).padStart(2, '0')}`;
        }
        return `${activeYm}-01`;
      }

      function getMonthTxs(ym = activeYm) {
        return state.txs
          .filter((t) => String(t.date || '').startsWith(ym))
          .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
      }

      function countRecurringApplied(rec, monthTxs) {
        return monthTxs.filter(
          (t) =>
            t.type === rec.type &&
            t.category === rec.category &&
            Number(t.amount) === Number(rec.amount) &&
            String(t.memo || '') === String(rec.memo || '')
        ).length;
      }

      function clearDeleteConfirm() {
        if (deleteTimer) {
          clearTimeout(deleteTimer);
          deleteTimer = null;
        }
        if (deleteConfirmId) {
          const prevBtn = txListEl.querySelector(`[data-del-tx="${CSS.escape(deleteConfirmId)}"]`);
          if (prevBtn) {
            prevBtn.classList.remove('is-confirm');
            prevBtn.textContent = '削除';
          }
          deleteConfirmId = null;
        }
      }

      function populateFormCategories() {
        const cats = formType === 'income' ? INCOME_CATS : EXPENSE_CATS;
        fCatEl.innerHTML = cats.map((c) => `<option value="${c.id}">${c.icon} ${esc(c.label)}</option>`).join('');
        body.querySelectorAll('[data-ftype]').forEach((b) => {
          const active = b.dataset.ftype === formType;
          b.classList.remove('is-exp', 'is-inc');
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (active) b.classList.add(formType === 'income' ? 'is-inc' : 'is-exp');
        });
      }

      function populateRecCategories() {
        const cats = recFormType === 'income' ? INCOME_CATS : EXPENSE_CATS;
        rCatEl.innerHTML = cats.map((c) => `<option value="${c.id}">${c.icon} ${esc(c.label)}</option>`).join('');
        body.querySelectorAll('[data-rtype]').forEach((b) => {
          const active = b.dataset.rtype === recFormType;
          b.classList.remove('is-exp', 'is-inc');
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (active) b.classList.add(recFormType === 'income' ? 'is-inc' : 'is-exp');
        });
      }

      function populateFilterCategories() {
        const allCats = [...EXPENSE_CATS, ...INCOME_CATS];
        fltCatEl.innerHTML =
          '<option value="all">全カテゴリ</option>' +
          allCats.map((c) => `<option value="${c.id}">${c.icon} ${esc(c.label)}</option>`).join('');
        fltCatEl.value = filterCat;
      }

      // ===== グラフ描画 =====
      function isLightTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light';
      }

      function scheduleChartRedraw() {
        if (isClosed || activeTab !== 'overview') return;
        if (chartRafId) cancelAnimationFrame(chartRafId);
        chartRafId = requestAnimationFrame(() => {
          chartRafId = null;
          if (isClosed || activeTab !== 'overview') return;
          drawDonut(getMonthTxs());
          drawTrend();
        });
      }

      function drawDonut(monthTxs) {
        const rect = donutCanvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        donutCanvas.width = Math.round(rect.width * dpr);
        donutCanvas.height = Math.round(rect.height * dpr);
        const c = donutCanvas.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, rect.width, rect.height);

        const byCat = new Map();
        monthTxs
          .filter((t) => t.type === 'expense')
          .forEach((t) => {
            byCat.set(t.category, (byCat.get(t.category) || 0) + Number(t.amount));
          });

        const entries = EXPENSE_CATS.map((cat) => ({
          cat,
          val: byCat.get(cat.id) || 0,
        }))
          .filter((e) => e.val > 0)
          .sort((a, b) => b.val - a.val);

        const total = entries.reduce((s, e) => s + e.val, 0);
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const r = Math.min(cx, cy) - 8;
        const thick = 24;

        const light = isLightTheme();
        const textMain = light ? '#0f172a' : '#f1f5f9';
        const textMuted = light ? '#64748b' : '#94a3b8';

        if (total <= 0) {
          c.strokeStyle = light ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.1)';
          c.lineWidth = thick;
          c.beginPath();
          c.arc(cx, cy, r - thick / 2, 0, Math.PI * 2);
          c.stroke();
        } else {
          let angle = -Math.PI / 2;
          entries.forEach((e) => {
            const sweep = (e.val / total) * Math.PI * 2;
            c.strokeStyle = e.cat.color;
            c.lineWidth = thick;
            c.beginPath();
            c.arc(cx, cy, r - thick / 2, angle, angle + sweep);
            c.stroke();
            angle += sweep;
          });
        }

        // 中央ラベル（桁数に応じて自動縮小）
        const totalText = fmtYen(total);
        const valFontSize = totalText.length >= 11 ? 10 : totalText.length >= 9 ? 11.5 : 13;
        c.fillStyle = textMuted;
        c.font = '700 10px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('支出合計', cx, cy - 10);
        c.fillStyle = textMain;
        c.font = `800 ${valFontSize}px "JetBrains Mono", Consolas, monospace`;
        c.fillText(totalText, cx, cy + 8);

        donutSubEl.textContent = entries.length ? `${entries.length} カテゴリ` : '支出データなし';
        if (entries.length === 0) {
          legendEl.innerHTML = '<div style="font-size:11px;color:var(--text-muted)">支出を記帳すると内訳グラフが表示されます。</div>';
        } else {
          legendEl.innerHTML = entries
            .map((e) => {
              const pct = Math.round((e.val / total) * 100);
              return `
                <div class="ybdg-leg-row">
                  <span class="ybdg-leg-dot" style="background:${e.cat.color}"></span>
                  <span class="ybdg-leg-name">${e.cat.icon} ${esc(e.cat.label)}</span>
                  <span style="color:var(--text-muted);font-size:10px">${pct}%</span>
                  <span class="ybdg-leg-val">${fmtYen(e.val)}</span>
                </div>
              `;
            })
            .join('');
        }
      }

      function drawTrend() {
        const rect = trendCanvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        trendCanvas.width = Math.round(rect.width * dpr);
        trendCanvas.height = Math.round(rect.height * dpr);
        const c = trendCanvas.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, rect.width, rect.height);

        const months = [];
        for (let i = -5; i <= 0; i++) {
          const ym = shiftYm(activeYm, i);
          const list = getMonthTxs(ym);
          const inc = list.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
          const exp = list.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
          months.push({ ym, label: formatShortMonth(ym), inc, exp });
        }

        const maxVal = Math.max(50000, ...months.flatMap((m) => [m.inc, m.exp]));
        const padL = 44;
        const padR = 10;
        const padT = 12;
        const padB = 22;
        const plotW = Math.max(20, rect.width - padL - padR);
        const plotH = Math.max(20, rect.height - padT - padB);
        const light = isLightTheme();
        const gridCol = light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
        const textMuted = light ? '#64748b' : '#94a3b8';

        // 横グリッド
        c.strokeStyle = gridCol;
        c.fillStyle = textMuted;
        c.font = '600 9.5px "JetBrains Mono", Consolas, monospace';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        for (let i = 0; i <= 3; i++) {
          const y = padT + (plotH * i) / 3;
          const v = Math.round(maxVal * (1 - i / 3));
          c.beginPath();
          c.moveTo(padL, y);
          c.lineTo(rect.width - padR, y);
          c.stroke();
          c.fillText(formatAxisTick(v), padL - 6, y);
        }

        // バー描画
        const slotW = plotW / months.length;
        const barW = Math.min(18, Math.max(6, slotW * 0.28));
        months.forEach((m, idx) => {
          const cx = padL + slotW * (idx + 0.5);
          if (idx === months.length - 1) {
            c.fillStyle = light ? 'rgba(14, 165, 233, 0.08)' : 'rgba(56, 189, 248, 0.08)';
            c.fillRect(padL + slotW * idx + 3, padT, Math.max(0, slotW - 6), plotH);
          }

          const incH = (m.inc / maxVal) * plotH;
          const expH = (m.exp / maxVal) * plotH;

          // 収入バー
          c.fillStyle = '#10b981';
          c.fillRect(cx - barW - 2, padT + plotH - incH, barW, incH);
          // 支出バー
          c.fillStyle = '#fb7185';
          c.fillRect(cx + 2, padT + plotH - expH, barW, expH);

          // 月ラベル
          c.fillStyle = idx === months.length - 1 ? (light ? '#0f172a' : '#f8fafc') : textMuted;
          c.font = idx === months.length - 1 ? '800 10.5px sans-serif' : '600 10px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'top';
          c.fillText(m.label, cx, padT + plotH + 6);
        });
      }

      // ===== 画面全体レンダリング =====
      function renderOverview() {
        const monthTxs = getMonthTxs();
        const shortM = formatShortMonth(activeYm);
        const inc = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
        const exp = monthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
        const bal = inc - exp;
        const saveRate = inc > 0 ? Math.round((bal / inc) * 100) : 0;
        const totalBudget = EXPENSE_CATS.reduce((s, c) => s + (Number(state.budgets[c.id]) || 0), 0);
        const overNoBudget = totalBudget <= 0 && exp > 0;
        const budgetPct = totalBudget > 0 ? Math.round((exp / totalBudget) * 100) : overNoBudget ? 100 : 0;
        const barCls = overNoBudget || budgetPct >= 100 ? 'is-over' : budgetPct >= 80 ? 'is-warn' : '';
        const budgetValText = overNoBudget ? '超過' : `${budgetPct}%`;
        const budgetSubText =
          totalBudget - exp >= 0
            ? `残り ${fmtYen(totalBudget - exp)}`
            : `超過 ${fmtYen(exp - totalBudget)}`;

        kpisEl.innerHTML = `
          <div class="ybdg-kpi">
            <span class="ybdg-kpi-lbl">${esc(shortM)}の収入</span>
            <span class="ybdg-kpi-val is-inc">${fmtYen(inc)}</span>
            <span class="ybdg-kpi-sub">${monthTxs.filter((t) => t.type === 'income').length} 件</span>
          </div>
          <div class="ybdg-kpi">
            <span class="ybdg-kpi-lbl">${esc(shortM)}の支出</span>
            <span class="ybdg-kpi-val is-exp">${fmtYen(exp)}</span>
            <span class="ybdg-kpi-sub">${monthTxs.filter((t) => t.type === 'expense').length} 件</span>
          </div>
          <div class="ybdg-kpi">
            <span class="ybdg-kpi-lbl">収支バランス</span>
            <span class="ybdg-kpi-val ${bal >= 0 ? 'is-pos' : 'is-neg'}">${fmtYen(bal, true)}</span>
            <span class="ybdg-kpi-sub">${inc > 0 ? `貯蓄率 ${saveRate}%` : '収入未登録'}</span>
          </div>
          <div class="ybdg-kpi">
            <span class="ybdg-kpi-lbl">月間予算の消化</span>
            <span class="ybdg-kpi-val">${budgetValText}</span>
            <div class="ybdg-bar-track"><div class="ybdg-bar-fill ${barCls}" style="width:${Math.min(100, budgetPct)}%"></div></div>
            <span class="ybdg-kpi-sub">${budgetSubText}</span>
          </div>
        `;

        // フィルタ適用
        const q = filterQuery.trim().toLowerCase();
        const filtered = monthTxs.filter((t) => {
          if (filterType !== 'all' && t.type !== filterType) return false;
          if (filterCat !== 'all' && t.category !== filterCat) return false;
          if (q) {
            const cat = getCat(t.type, t.category);
            if (!`${t.memo || ''} ${cat.label} ${t.pay || ''}`.toLowerCase().includes(q)) return false;
          }
          return true;
        });

        listTitleEl.textContent = `🧾 ${formatYmLabel(activeYm)}の明細（${filtered.length}件）`;

        if (filtered.length === 0) {
          txListEl.innerHTML = '<div class="ybdg-empty">条件に一致する取引がありません。上のフォームから記帳してみましょう！</div>';
        } else {
          txListEl.innerHTML = filtered
            .map((t) => {
              const cat = getCat(t.type, t.category);
              const isConfirm = deleteConfirmId === t.id;
              return `
                <div class="ybdg-tx" data-tx-id="${esc(t.id)}">
                  <span class="ybdg-tx-date">${esc(t.date)}</span>
                  <span class="ybdg-tx-ic" style="background:${cat.color}">${cat.icon}</span>
                  <div class="ybdg-tx-info">
                    <div class="ybdg-tx-cat">${esc(cat.label)}</div>
                    <div class="ybdg-tx-memo">${esc(t.memo || '（メモなし）')}</div>
                  </div>
                  <span class="ybdg-tx-pay">${esc(t.pay || 'その他')}</span>
                  <span class="ybdg-tx-amt ${t.type === 'income' ? 'is-inc' : 'is-exp'}">${t.type === 'income' ? '+' : '-'}${fmtYen(t.amount)}</span>
                  <button type="button" class="ybdg-btn is-danger${isConfirm ? ' is-confirm' : ''}" style="padding:3px 8px;font-size:10px" data-del-tx="${esc(t.id)}">${isConfirm ? '確認' : '削除'}</button>
                </div>
              `;
            })
            .join('');
        }

        scheduleChartRedraw();
      }

      function computeBudgetMeta(spent, limit) {
        const overNoBudget = limit <= 0 && spent > 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : overNoBudget ? 100 : 0;
        const cls = overNoBudget || pct >= 100 ? 'is-over' : pct >= 80 ? 'is-warn' : '';
        const usedText = overNoBudget ? `使用: ${fmtYen(spent)} (上限¥0)` : `使用: ${fmtYen(spent)} (${pct}%)`;
        const remainText = limit - spent >= 0 ? `残 ${fmtYen(limit - spent)}` : `超過 ${fmtYen(spent - limit)}`;
        return { pct, cls, usedText, remainText };
      }

      function renderBudgetsTab() {
        const monthAllTxs = getMonthTxs();
        const monthExpTxs = monthAllTxs.filter((t) => t.type === 'expense');
        const totalBudget = EXPENSE_CATS.reduce((s, c) => s + (Number(state.budgets[c.id]) || 0), 0);
        totalBudgetLblEl.textContent = `予算合計: ${fmtYen(totalBudget)}`;

        budgetGridEl.innerHTML = EXPENSE_CATS.map((cat) => {
          const spent = monthExpTxs
            .filter((t) => t.category === cat.id)
            .reduce((s, t) => s + Number(t.amount), 0);
          const limit = Number(state.budgets[cat.id]) || 0;
          const meta = computeBudgetMeta(spent, limit);
          return `
            <div class="ybdg-bitem" data-bitem-cat="${cat.id}" data-spent="${spent}">
              <div class="ybdg-bitem-top">
                <strong style="font-size:12px">${cat.icon} ${esc(cat.label)}</strong>
                <div style="display:flex;align-items:center;gap:4px">
                  <span style="font-size:10.5px;color:var(--text-muted)">上限 ¥</span>
                  <input type="number" class="ybdg-input ybdg-mono" style="width:88px;padding:3px 6px;text-align:right" min="0" max="${MAX_AMOUNT}" step="1000" value="${limit}" data-budget-cat="${cat.id}" aria-label="${esc(cat.label)}の月額予算" />
                </div>
              </div>
              <div class="ybdg-bar-track"><div class="ybdg-bar-fill ${meta.cls}" data-bitem-fill style="width:${Math.min(100, meta.pct)}%"></div></div>
              <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted)">
                <span class="ybdg-mono" data-bitem-used>${meta.usedText}</span>
                <span class="ybdg-mono" data-bitem-remain>${meta.remainText}</span>
              </div>
            </div>
          `;
        }).join('');

        const pendingCount = state.recurring.filter((r) => countRecurringApplied(r, monthAllTxs) === 0).length;
        applyAllRecBtn.textContent =
          pendingCount > 0
            ? `未計上 ${pendingCount}件を${formatShortMonth(activeYm)}に計上`
            : `${formatShortMonth(activeYm)}は全件計上済`;
        applyAllRecBtn.disabled = state.recurring.length === 0 || pendingCount === 0;

        if (state.recurring.length === 0) {
          recListEl.innerHTML = '<div class="ybdg-empty">固定費・定期テンプレートがありません。下のフォームから追加できます。</div>';
        } else {
          recListEl.innerHTML = state.recurring
            .map((r) => {
              const cat = getCat(r.type, r.category);
              const appliedCount = countRecurringApplied(r, monthAllTxs);
              return `
                <div class="ybdg-tx">
                  <span class="ybdg-tx-date">${r.type === 'income' ? '定期収入' : '固定費'}</span>
                  <span class="ybdg-tx-ic" style="background:${cat.color}">${cat.icon}</span>
                  <div class="ybdg-tx-info">
                    <div class="ybdg-tx-cat">
                      <span>${esc(cat.label)}</span>
                      ${appliedCount > 0 ? `<span class="ybdg-badge">計上済${appliedCount > 1 ? ` ×${appliedCount}` : ''}</span>` : ''}
                    </div>
                    <div class="ybdg-tx-memo">${esc(r.memo)}</div>
                  </div>
                  <span class="ybdg-tx-pay">${esc(r.pay)}</span>
                  <span class="ybdg-tx-amt ${r.type === 'income' ? 'is-inc' : 'is-exp'}">${r.type === 'income' ? '+' : '-'}${fmtYen(r.amount)}</span>
                  <div class="ybdg-rec-acts">
                    <button type="button" class="ybdg-btn" style="padding:3px 9px;font-size:10.5px" data-apply-rec="${esc(r.id)}">${appliedCount > 0 ? '追加計上' : '計上'}</button>
                    <button type="button" class="ybdg-btn is-danger" style="padding:3px 7px;font-size:10px" data-del-rec="${esc(r.id)}" title="テンプレート削除">✕</button>
                  </div>
                </div>
              `;
            })
            .join('');
        }
      }

      function updateBudgetItemPartial(catId) {
        const totalBudget = EXPENSE_CATS.reduce((s, c) => s + (Number(state.budgets[c.id]) || 0), 0);
        totalBudgetLblEl.textContent = `予算合計: ${fmtYen(totalBudget)}`;
        const card = budgetGridEl.querySelector(`[data-bitem-cat="${catId}"]`);
        if (!card) return;
        const spent = Number(card.dataset.spent) || 0;
        const limit = Number(state.budgets[catId]) || 0;
        const meta = computeBudgetMeta(spent, limit);
        const fill = card.querySelector('[data-bitem-fill]');
        const used = card.querySelector('[data-bitem-used]');
        const remain = card.querySelector('[data-bitem-remain]');
        if (fill) {
          fill.className = `ybdg-bar-fill ${meta.cls}`.trim();
          fill.style.width = `${Math.min(100, meta.pct)}%`;
        }
        if (used) used.textContent = meta.usedText;
        if (remain) remain.textContent = meta.remainText;
      }

      function renderAll() {
        clearDeleteConfirm();
        monthLblEl.textContent = formatYmLabel(activeYm);
        if (!fDateEl.value || !fDateEl.value.startsWith(activeYm)) {
          fDateEl.value = defaultDateForActiveMonth();
        }
        viewOverviewEl.style.display = activeTab === 'overview' ? 'flex' : 'none';
        viewBudgetsEl.style.display = activeTab === 'budgets' ? 'flex' : 'none';
        body.querySelectorAll('[data-tab]').forEach((b) => {
          const active = b.dataset.tab === activeTab;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (activeTab === 'overview') renderOverview();
        else renderBudgetsTab();
      }

      // ===== イベント =====
      body.querySelector('#ybdg-prev-m').addEventListener('click', () => {
        activeYm = shiftYm(activeYm, -1);
        renderAll();
      });
      body.querySelector('#ybdg-next-m').addEventListener('click', () => {
        activeYm = shiftYm(activeYm, 1);
        renderAll();
      });
      body.querySelector('#ybdg-today-m').addEventListener('click', () => {
        activeYm = ymKey(new Date());
        renderAll();
      });

      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.tab;
          renderAll();
        });
      });

      body.querySelector('#ybdg-csv').addEventListener('click', () => {
        const list = getMonthTxs();
        if (list.length === 0) {
          notifySafe('出力する明細がありません', formatYmLabel(activeYm));
          return;
        }
        exportCsv(list, activeYm);
        notifySafe('CSVを保存しました', `${formatYmLabel(activeYm)}（${list.length}件）`);
      });

      body.querySelectorAll('[data-ftype]').forEach((btn) => {
        btn.addEventListener('click', () => {
          formType = btn.dataset.ftype;
          populateFormCategories();
        });
      });

      body.querySelectorAll('[data-rtype]').forEach((btn) => {
        btn.addEventListener('click', () => {
          recFormType = btn.dataset.rtype;
          populateRecCategories();
        });
      });

      addFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const amt = Math.round(Number(fAmtEl.value));
        const rawDate = fDateEl.value || defaultDateForActiveMonth();
        const date = sanitizeDate(rawDate, activeYm);
        if (!Number.isFinite(amt) || amt <= 0) return;

        state.txs.push({
          id: makeId('tx'),
          type: formType,
          date,
          category: getCat(formType, fCatEl.value).id,
          amount: clamp(amt, 1, MAX_AMOUNT),
          pay: fPayEl.value || PAY_METHODS[0],
          memo: fMemoEl.value.trim().slice(0, 50),
        });
        activeYm = date.slice(0, 7);
        fAmtEl.value = '';
        fMemoEl.value = '';
        persist();
        renderAll();
        fAmtEl.focus();
      });

      recFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const amt = Math.round(Number(rAmtEl.value));
        const memo = rMemoEl.value.trim().slice(0, 50);
        if (!Number.isFinite(amt) || amt <= 0 || !memo) return;

        state.recurring.push({
          id: makeId('rc'),
          type: recFormType,
          category: getCat(recFormType, rCatEl.value).id,
          amount: clamp(amt, 1, MAX_AMOUNT),
          pay: rPayEl.value || PAY_METHODS[0],
          memo,
        });
        rAmtEl.value = '';
        rMemoEl.value = '';
        persist();
        renderBudgetsTab();
        notifySafe('テンプレートを追加しました', memo);
      });

      fltTypeEl.addEventListener('change', () => {
        filterType = fltTypeEl.value;
        clearDeleteConfirm();
        renderOverview();
      });
      fltCatEl.addEventListener('change', () => {
        filterCat = fltCatEl.value;
        clearDeleteConfirm();
        renderOverview();
      });
      fltQEl.addEventListener('input', () => {
        filterQuery = fltQEl.value;
        clearDeleteConfirm();
        renderOverview();
      });

      txListEl.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-tx]');
        if (!delBtn) return;
        const id = delBtn.dataset.delTx;
        if (deleteConfirmId !== id) {
          clearDeleteConfirm();
          deleteConfirmId = id;
          delBtn.classList.add('is-confirm');
          delBtn.textContent = '確認';
          deleteTimer = setTimeout(() => {
            if (!isClosed) clearDeleteConfirm();
          }, 3000);
          return;
        }
        clearDeleteConfirm();
        state.txs = state.txs.filter((t) => t.id !== id);
        persist();
        renderOverview();
      });

      budgetGridEl.addEventListener('change', (e) => {
        const inp = e.target.closest('[data-budget-cat]');
        if (!inp) return;
        const catId = inp.dataset.budgetCat;
        const val = clamp(Math.round(Number(inp.value) || 0), 0, MAX_AMOUNT);
        inp.value = String(val);
        state.budgets[catId] = val;
        persist();
        updateBudgetItemPartial(catId);
      });

      function applyRecurringItem(rec) {
        state.txs.push({
          id: makeId('tx'),
          type: rec.type,
          date: `${activeYm}-01`,
          category: rec.category,
          amount: rec.amount,
          pay: rec.pay,
          memo: rec.memo,
        });
      }

      recListEl.addEventListener('click', (e) => {
        const applyBtn = e.target.closest('[data-apply-rec]');
        if (applyBtn) {
          const rec = state.recurring.find((r) => r.id === applyBtn.dataset.applyRec);
          if (!rec) return;
          applyRecurringItem(rec);
          persist();
          renderBudgetsTab();
          notifySafe('固定費を計上しました', `${formatYmLabel(activeYm)}: ${rec.memo}`);
          return;
        }

        const delBtn = e.target.closest('[data-del-rec]');
        if (delBtn) {
          const recId = delBtn.dataset.delRec;
          state.recurring = state.recurring.filter((r) => r.id !== recId);
          persist();
          renderBudgetsTab();
          notifySafe('テンプレートを削除しました', '');
        }
      });

      applyAllRecBtn.addEventListener('click', () => {
        const monthTxs = getMonthTxs();
        const pending = state.recurring.filter((r) => countRecurringApplied(r, monthTxs) === 0);
        if (pending.length === 0) {
          notifySafe('未計上の定期項目はありません', formatYmLabel(activeYm));
          return;
        }
        pending.forEach(applyRecurringItem);
        persist();
        renderBudgetsTab();
        notifySafe('定期項目をまとめて計上しました', `${formatYmLabel(activeYm)}（${pending.length}件）`);
      });

      const resizeObserver =
        typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              scheduleChartRedraw();
            })
          : null;
      resizeObserver?.observe(scrollEl);

      const themeObserver =
        typeof MutationObserver === 'function'
          ? new MutationObserver(() => {
              scheduleChartRedraw();
            })
          : null;
      themeObserver?.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          clearDeleteConfirm();
          if (chartRafId) cancelAnimationFrame(chartRafId);
          resizeObserver?.disconnect();
          themeObserver?.disconnect();
        });
      }

      populateFormCategories();
      populateRecCategories();
      populateFilterCategories();
      renderAll();
    },
  });
})();