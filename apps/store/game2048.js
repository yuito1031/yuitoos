/* ===== YuitoOS Store App: 2048 Puzzle ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-game2048-style';
  const BEST_KEY = 'game2048_best';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .y2k-app, .y2k-app * {
        box-sizing: border-box;
      }
      .y2k-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        color: var(--text);
        user-select: none;
        font-size: 13px;
        overflow-y: auto;
      }
      .y2k-head {
        width: 100%;
        max-width: 296px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .y2k-scores {
        display: flex;
        gap: 6px;
      }
      .y2k-actions {
        display: flex;
        gap: 6px;
      }
      .y2k-score-box {
        padding: 4px 10px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        text-align: center;
        min-width: 60px;
      }
      .y2k-score-box small {
        display: block;
        font-size: 9px;
        color: var(--text-muted);
      }
      .y2k-score-box strong {
        font-size: 14px;
        font-variant-numeric: tabular-nums;
      }
      .y2k-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 6px 11px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .y2k-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .y2k-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .y2k-btn.is-primary {
        background: var(--accent-gradient, linear-gradient(135deg, #f59e0b, #ec4899));
        border-color: transparent;
        color: #fff;
      }
      .y2k-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .y2k-btn:focus-visible,
      .y2k-pad-btn:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .y2k-board-box {
        width: 100%;
        max-width: 296px;
        flex-shrink: 0;
        container-type: inline-size;
      }
      .y2k-board-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 1;
        padding: 8px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        touch-action: none;
      }
      .y2k-grid {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-template-rows: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .y2k-cell {
        border-radius: 10px;
        display: grid;
        place-items: center;
        font-size: clamp(15px, 7.4cqi, 22px);
        font-weight: 800;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        background: rgba(148, 163, 184, 0.14);
        color: var(--text);
        overflow: hidden;
      }
      [data-theme="light"] .y2k-cell {
        background: rgba(148, 163, 184, 0.2);
      }
      .y2k-cell.v-2 { background: #334155; color: #f8fafc; }
      .y2k-cell.v-4 { background: #475569; color: #f8fafc; }
      .y2k-cell.v-8 { background: #0284c7; color: #fff; }
      .y2k-cell.v-16 { background: #0891b2; color: #fff; }
      .y2k-cell.v-32 { background: #059669; color: #fff; }
      .y2k-cell.v-64 { background: #7c3aed; color: #fff; }
      .y2k-cell.v-128 { background: #c026d3; color: #fff; font-size: clamp(13px, 6.2cqi, 19px); }
      .y2k-cell.v-256 { background: #e11d48; color: #fff; font-size: clamp(13px, 6.2cqi, 19px); }
      .y2k-cell.v-512 { background: #ea580c; color: #fff; font-size: clamp(13px, 6.2cqi, 19px); }
      .y2k-cell.v-1024 { background: #d97706; color: #fff; font-size: clamp(11px, 5.1cqi, 16px); }
      .y2k-cell.v-2048 { background: linear-gradient(135deg, #f59e0b, #ec4899); color: #fff; font-size: clamp(11px, 5.1cqi, 16px); }
      .y2k-cell.v-hi { background: linear-gradient(135deg, #06b6d4, #7c3aed); color: #fff; font-size: clamp(10px, 4.4cqi, 14px); }
      @keyframes y2k-pop {
        0% { transform: scale(0.35); opacity: 0.4; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes y2k-merge {
        0% { transform: scale(0.92); }
        55% { transform: scale(1.13); }
        100% { transform: scale(1); }
      }
      .y2k-cell.is-new {
        animation: y2k-pop 0.16s ease-out;
      }
      .y2k-cell.is-merged {
        animation: y2k-merge 0.18s ease-out;
      }
      @media (prefers-reduced-motion: reduce) {
        .y2k-cell.is-new,
        .y2k-cell.is-merged {
          animation: none;
        }
      }
      .y2k-over {
        position: absolute;
        inset: 0;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: #fff;
        font-weight: 700;
        font-size: 19px;
        text-align: center;
        padding: 12px;
      }
      .y2k-over[hidden] {
        display: none;
      }
      .y2k-over small {
        font-size: 12px;
        font-weight: 600;
        color: rgba(248, 250, 252, 0.85);
        font-variant-numeric: tabular-nums;
      }
      .y2k-pad {
        display: grid;
        grid-template-columns: repeat(3, 44px);
        gap: 4px;
        flex-shrink: 0;
      }
      .y2k-pad-btn {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 6px 0;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .y2k-pad-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .y2k-hint {
        color: var(--text-muted);
        font-size: 11px;
        text-align: center;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function loadBest() {
    try {
      const raw = Number(OS.storage?.get(BEST_KEY, 0));
      return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
    } catch {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      OS.storage?.set(BEST_KEY, val);
    } catch {
      // ignore storage errors
    }
  }

  function notifySafe(title, message = '', opts = {}) {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, opts);
    }
  }

  const cloneGrid = (m) => m.map((row) => row.slice());

  const gridsEqual = (a, b) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  };

  const transpose = (m) => m[0].map((_, c) => m.map((row) => row[c]));

  const slideLine = (line) => {
    const vals = line.filter((v) => v !== 0);
    const merged = [];
    const mergedFlags = [];
    let gained = 0;
    let reached2048 = false;

    for (let i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        const v = vals[i] * 2;
        merged.push(v);
        mergedFlags.push(true);
        gained += v;
        if (v === 2048) reached2048 = true;
        i += 1;
      } else {
        merged.push(vals[i]);
        mergedFlags.push(false);
      }
    }
    while (merged.length < 4) {
      merged.push(0);
      mergedFlags.push(false);
    }
    return { line: merged, mergedFlags, gained, reached2048 };
  };

  OS.registerApp({
    id: 'game2048',
    title: '2048 パズル',
    description: '矢印キー・スワイプ・ボタンで数字を合体させて 2048 を目指す定番パズル',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    accent: 'linear-gradient(135deg, #f59e0b, #ec4899)',
    width: 368,
    height: 520,
    minWidth: 320,
    minHeight: 450,
    order: 140,
    onOpen(body, ctx) {
      injectStyle();

      let grid = [];
      let score = 0;
      let best = loadBest();
      let gameOver = false;
      let wonNotified = false;
      let prevState = null;
      let animNewKeys = new Set();
      let animMergedKeys = new Set();
      let dragStart = null;
      let isClosed = false;

      body.innerHTML = `
        <div class="y2k-app">
          <div class="y2k-head">
            <div class="y2k-scores">
              <div class="y2k-score-box"><small>スコア</small><strong id="y2k-score">0</strong></div>
              <div class="y2k-score-box"><small>ベスト</small><strong id="y2k-best">${best}</strong></div>
            </div>
            <div class="y2k-actions">
              <button type="button" class="y2k-btn" id="y2k-undo" disabled title="直前の1手を戻す">戻す</button>
              <button type="button" class="y2k-btn is-primary" id="y2k-new">やり直す</button>
            </div>
          </div>
          <div class="y2k-board-box">
            <div class="y2k-board-wrap" id="y2k-board" aria-label="2048 ゲーム盤面">
              <div class="y2k-grid" id="y2k-grid"></div>
              <div class="y2k-over" id="y2k-over" hidden>
                <span>ゲームオーバー</span>
                <small id="y2k-over-score"></small>
                <button type="button" class="y2k-btn is-primary" id="y2k-retry">もう一度</button>
              </div>
            </div>
          </div>
          <div class="y2k-pad">
            <span></span>
            <button type="button" class="y2k-pad-btn" data-dir="up" aria-label="上へ移動">↑</button>
            <span></span>
            <button type="button" class="y2k-pad-btn" data-dir="left" aria-label="左へ移動">←</button>
            <button type="button" class="y2k-pad-btn" data-dir="down" aria-label="下へ移動">↓</button>
            <button type="button" class="y2k-pad-btn" data-dir="right" aria-label="右へ移動">→</button>
          </div>
          <small class="y2k-hint">矢印キー / WASD / スワイプで操作できます</small>
        </div>
      `;

      const boardEl = body.querySelector('#y2k-board');
      const gridEl = body.querySelector('#y2k-grid');
      const overEl = body.querySelector('#y2k-over');
      const overScoreEl = body.querySelector('#y2k-over-score');
      const scoreEl = body.querySelector('#y2k-score');
      const bestEl = body.querySelector('#y2k-best');
      const undoBtn = body.querySelector('#y2k-undo');

      const spawn = () => {
        const empty = [];
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (grid[r][c] === 0) empty.push([r, c]);
          }
        }
        if (empty.length === 0) return null;
        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        grid[r][c] = Math.random() < 0.9 ? 2 : 4;
        return [r, c];
      };

      const hasMoves = () => {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (grid[r][c] === 0) return true;
            if (c + 1 < 4 && grid[r][c] === grid[r][c + 1]) return true;
            if (r + 1 < 4 && grid[r][c] === grid[r + 1][c]) return true;
          }
        }
        return false;
      };

      const render = () => {
        scoreEl.textContent = String(score);
        bestEl.textContent = String(best);
        undoBtn.disabled = !prevState;

        let html = '';
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const v = grid[r][c];
            const key = `${r},${c}`;
            const valCls = v === 0 ? '' : v > 2048 ? 'v-hi' : `v-${v}`;
            const animCls = animNewKeys.has(key) ? 'is-new' : animMergedKeys.has(key) ? 'is-merged' : '';
            html += `<div class="y2k-cell ${valCls} ${animCls}">${v || ''}</div>`;
          }
        }
        gridEl.innerHTML = html;

        overEl.hidden = !gameOver;
        if (gameOver) {
          overScoreEl.textContent = `最終スコア: ${score}`;
        }
      };

      const move = (dir) => {
        if (gameOver) return;

        let nextGrid;
        const mergedKeys = new Set();
        let gainedTotal = 0;
        let hit2048 = false;

        if (dir === 'left' || dir === 'right') {
          nextGrid = grid.map((row, r) => {
            const rev = dir === 'right';
            const src = rev ? row.slice().reverse() : row.slice();
            const res = slideLine(src);
            gainedTotal += res.gained;
            if (res.reached2048) hit2048 = true;
            const outLine = rev ? res.line.reverse() : res.line;
            const outFlags = rev ? res.mergedFlags.reverse() : res.mergedFlags;
            outFlags.forEach((m, c) => {
              if (m) mergedKeys.add(`${r},${c}`);
            });
            return outLine;
          });
        } else {
          const rev = dir === 'down';
          const tSrc = transpose(grid);
          const tOut = tSrc.map((col, c) => {
            const src = rev ? col.slice().reverse() : col.slice();
            const res = slideLine(src);
            gainedTotal += res.gained;
            if (res.reached2048) hit2048 = true;
            const outLine = rev ? res.line.reverse() : res.line;
            const outFlags = rev ? res.mergedFlags.reverse() : res.mergedFlags;
            outFlags.forEach((m, r) => {
              if (m) mergedKeys.add(`${r},${c}`);
            });
            return outLine;
          });
          nextGrid = transpose(tOut);
        }

        if (gridsEqual(grid, nextGrid)) return;

        prevState = { grid: cloneGrid(grid), score, wonNotified };
        grid = nextGrid;
        score += gainedTotal;
        if (score > best) {
          best = score;
          saveBest(best);
        }
        if (hit2048 && !wonNotified) {
          wonNotified = true;
          notifySafe('2048 達成！', 'おめでとう！そのまま続けることもできます', { force: true });
        }

        const spawned = spawn();
        animNewKeys = spawned ? new Set([`${spawned[0]},${spawned[1]}`]) : new Set();
        animMergedKeys = mergedKeys;
        if (!hasMoves()) gameOver = true;
        render();
      };

      const undo = () => {
        if (!prevState) return;
        grid = prevState.grid;
        score = prevState.score;
        wonNotified = prevState.wonNotified;
        prevState = null;
        gameOver = false;
        animNewKeys = new Set();
        animMergedKeys = new Set();
        render();
      };

      const reset = () => {
        grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        score = 0;
        gameOver = false;
        wonNotified = false;
        prevState = null;
        animMergedKeys = new Set();
        const s1 = spawn();
        const s2 = spawn();
        animNewKeys = new Set([s1, s2].filter(Boolean).map(([r, c]) => `${r},${c}`));
        render();
      };

      body.querySelector('#y2k-new').addEventListener('click', reset);
      body.querySelector('#y2k-retry').addEventListener('click', reset);
      undoBtn.addEventListener('click', undo);
      body.querySelectorAll('[data-dir]').forEach((b) => {
        b.addEventListener('click', () => move(b.dataset.dir));
      });

      // スワイプ / マウスドラッグ操作
      boardEl.addEventListener('pointerdown', (e) => {
        if (gameOver || e.button > 0 || e.target.closest('button')) return;
        dragStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
        try {
          boardEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture errors
        }
      });
      boardEl.addEventListener('pointerup', (e) => {
        if (!dragStart || e.pointerId !== dragStart.id) return;
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        dragStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });
      boardEl.addEventListener('pointercancel', (e) => {
        if (dragStart && e.pointerId === dragStart.id) dragStart = null;
      });

      const onKey = (e) => {
        if (isClosed) return;
        if (ctx?.winEl && !ctx.winEl.classList.contains('is-focused')) return;
        if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target?.matches?.('input, textarea, select, [contenteditable]')) return;

        const map = {
          ArrowUp: 'up', w: 'up', W: 'up',
          ArrowDown: 'down', s: 'down', S: 'down',
          ArrowLeft: 'left', a: 'left', A: 'left',
          ArrowRight: 'right', d: 'right', D: 'right',
        };
        const dir = map[e.key];
        if (!dir) return;
        e.preventDefault();
        if (!gameOver) move(dir);
      };

      document.addEventListener('keydown', onKey);
      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          document.removeEventListener('keydown', onKey);
        });
      }

      reset();
    },
  });
})();