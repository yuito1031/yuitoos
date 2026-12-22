/* ===== YuitoOS Store App: Minesweeper ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'minesweeper';
  const STYLE_ID = 'yuito-minesweeper-style';
  const BEST_KEY = 'minesweeper_best';

  const LEVELS = {
    easy: { label: '初級', rows: 9, cols: 9, mines: 10, cell: 32 },
    medium: { label: '中級', rows: 16, cols: 16, mines: 40, cell: 26 },
    hard: { label: '上級', rows: 16, cols: 30, mines: 99, cell: 22 },
  };

  function notifySafe(title, message = '', silent = true) {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent });
    }
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yms-app, .yms-app * {
        box-sizing: border-box;
      }
      .yms-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--text);
        user-select: none;
        font-size: 13px;
        overflow: hidden;
        outline: none;
      }
      .yms-pill,
      .yms-face,
      .yms-cell {
        font-family: inherit;
      }
      .yms-pill:focus-visible,
      .yms-face:focus-visible,
      .yms-cell:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
        position: relative;
        z-index: 2;
      }
      .yms-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yms-levels {
        display: flex;
        gap: 5px;
      }
      .yms-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .yms-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yms-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yms-hud {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .yms-stat {
        min-width: 78px;
        padding: 4px 10px;
        border-radius: 9px;
        background: var(--input-bg);
        text-align: center;
        font-family: "JetBrains Mono", "Consolas", monospace;
        font-size: 15px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .yms-stat.is-neg {
        color: #f87171;
      }
      [data-theme="light"] .yms-stat.is-neg {
        color: #dc2626;
      }
      .yms-face {
        width: 36px;
        height: 36px;
        border-radius: 11px;
        border: 1px solid var(--border-strong);
        background: var(--input-bg);
        font-size: 18px;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: transform 0.08s ease, background 0.12s ease;
      }
      .yms-face:hover {
        background: var(--hover);
      }
      .yms-face:active {
        transform: scale(0.94);
      }
      .yms-board-scroll {
        flex: 1;
        min-height: 0;
        overflow: auto;
        display: flex;
        padding: 10px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
      }
      .yms-grid {
        display: grid;
        gap: 2px;
        margin: auto;
        flex-shrink: 0;
        padding: 4px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.36);
      }
      [data-theme="light"] .yms-grid {
        background: rgba(148, 163, 184, 0.35);
      }
      .yms-cell {
        width: var(--yms-size, 28px);
        height: var(--yms-size, 28px);
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 5px;
        background: rgba(100, 116, 139, 0.42);
        color: var(--text);
        font-size: calc(var(--yms-size, 28px) * 0.56);
        font-weight: 800;
        line-height: 1;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background 0.08s ease;
      }
      [data-theme="light"] .yms-cell {
        background: rgba(255, 255, 255, 0.88);
        border-color: rgba(15, 23, 42, 0.16);
      }
      .yms-cell:hover:not(.is-open) {
        background: rgba(148, 163, 184, 0.58);
      }
      [data-theme="light"] .yms-cell:hover:not(.is-open) {
        background: rgba(226, 232, 240, 0.98);
      }
      .yms-cell.is-open {
        border-color: rgba(148, 163, 184, 0.16);
        background: rgba(15, 23, 42, 0.32);
        cursor: default;
      }
      [data-theme="light"] .yms-cell.is-open {
        background: rgba(226, 232, 240, 0.65);
        border-color: rgba(15, 23, 42, 0.08);
      }
      .yms-cell.is-open.has-num {
        cursor: pointer;
      }
      .yms-cell.is-exploded {
        background: #ef4444 !important;
        border-color: #f87171 !important;
        color: #fff;
      }
      .yms-cell.is-wrong {
        background: rgba(239, 68, 68, 0.28) !important;
        border-color: rgba(239, 68, 68, 0.55) !important;
        color: #fca5a5;
      }
      [data-theme="light"] .yms-cell.is-wrong {
        background: rgba(239, 68, 68, 0.18) !important;
        color: #dc2626;
      }
      .yms-cell.is-flag-ok {
        background: rgba(16, 185, 129, 0.24) !important;
        border-color: rgba(16, 185, 129, 0.55) !important;
      }
      .yms-n1 { color: #38bdf8; }
      .yms-n2 { color: #34d399; }
      .yms-n3 { color: #f87171; }
      .yms-n4 { color: #a78bfa; }
      .yms-n5 { color: #fb923c; }
      .yms-n6 { color: #2dd4bf; }
      .yms-n7 { color: #f472b6; }
      .yms-n8 { color: #94a3b8; }
      [data-theme="light"] .yms-n1 { color: #0284c7; }
      [data-theme="light"] .yms-n2 { color: #059669; }
      [data-theme="light"] .yms-n3 { color: #dc2626; }
      [data-theme="light"] .yms-n4 { color: #6d28d9; }
      [data-theme="light"] .yms-n5 { color: #c2410c; }
      [data-theme="light"] .yms-n6 { color: #0f766e; }
      [data-theme="light"] .yms-n7 { color: #be185d; }
      [data-theme="light"] .yms-n8 { color: #475569; }
      .yms-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function loadBest() {
    let raw = null;
    try {
      raw = OS.storage?.get(BEST_KEY, {});
    } catch {
      raw = {};
    }
    const clean = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(LEVELS).forEach((key) => {
        const v = Number(raw[key]);
        if (Number.isInteger(v) && v >= 0 && v <= 999) {
          clean[key] = v;
        }
      });
    }
    return clean;
  }

  function saveBest(bestMap) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        OS.storage.set(BEST_KEY, bestMap);
      }
    } catch {
      // ignore storage quota errors
    }
  }

  OS.registerApp({
    id: APP_ID,
    title: 'マインスイーパー',
    description: '初級〜上級対応の定番地雷探し。右クリックで旗立て・自己ベスト記録つき',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="4.9" y2="19.1"/></svg>',
    accent: 'linear-gradient(135deg, #475569, #ef4444)',
    width: 500,
    height: 580,
    minWidth: 340,
    minHeight: 400,
    order: 160,
    onOpen(body, ctx) {
      injectStyle();

      let levelKey = 'easy';
      let flagMode = false;
      let board = [];
      let btns = [];
      let started = false;
      let ended = false;
      let won = false;
      let startAt = 0;
      let elapsed = 0;
      let timerId = null;
      let pressingBoard = false;

      body.innerHTML = `
        <div class="yms-app" tabindex="0">
          <div class="yms-top">
            <div class="yms-levels" role="group" aria-label="難易度選択">
              ${Object.entries(LEVELS)
                .map(
                  ([k, v]) =>
                    `<button type="button" class="yms-pill ${k === levelKey ? 'is-active' : ''}" data-level="${k}" aria-pressed="${k === levelKey ? 'true' : 'false'}">${v.label}</button>`
                )
                .join('')}
            </div>
            <button type="button" class="yms-pill" id="yms-flag-mode" aria-pressed="false" title="オンにすると左クリックで旗を立てます">🚩 旗モード: オフ</button>
          </div>
          <div class="yms-hud">
            <div class="yms-stat" id="yms-mines" title="残り地雷数">💣 010</div>
            <button type="button" class="yms-face" id="yms-reset" aria-label="やり直す" title="やり直す (R)">🙂</button>
            <div class="yms-stat" id="yms-time" title="経過時間（秒）">⏱ 000</div>
          </div>
          <div class="yms-board-scroll" id="yms-board-scroll">
            <div class="yms-grid" id="yms-grid" role="grid" aria-label="マインスイーパー盤面"></div>
          </div>
          <div class="yms-foot">
            <span id="yms-best">自己ベスト: —</span>
            <span>右クリック/F: 旗 ｜ 数字クリック: 周囲オープン ｜ R: リトライ</span>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.yms-app');
      const gridEl = body.querySelector('#yms-grid');
      const boardScrollEl = body.querySelector('#yms-board-scroll');
      const minesEl = body.querySelector('#yms-mines');
      const timeEl = body.querySelector('#yms-time');
      const faceBtn = body.querySelector('#yms-reset');
      const flagBtn = body.querySelector('#yms-flag-mode');
      const bestEl = body.querySelector('#yms-best');
      const levelBtns = Array.from(body.querySelectorAll('[data-level]'));

      const pad3 = (n) => {
        const sign = n < 0 ? '-' : '';
        return sign + String(Math.abs(n)).padStart(3, '0');
      };

      function syncElapsed() {
        if (!started || startAt <= 0) return;
        elapsed = Math.min(999, Math.max(0, Math.floor((Date.now() - startAt) / 1000)));
        timeEl.textContent = `⏱ ${pad3(elapsed)}`;
      }

      function stopTimer() {
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startTimer() {
        stopTimer();
        startAt = Date.now();
        elapsed = 0;
        timeEl.textContent = '⏱ 000';
        timerId = setInterval(syncElapsed, 250);
      }

      function getNeighbors(r, c) {
        const cfg = LEVELS[levelKey];
        const list = [];
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < cfg.rows && nc >= 0 && nc < cfg.cols) list.push([nr, nc]);
          }
        }
        return list;
      }

      function updateBestLabel() {
        const best = loadBest()[levelKey];
        bestEl.textContent =
          typeof best === 'number'
            ? `${LEVELS[levelKey].label} 自己ベスト: ${best} 秒`
            : `${LEVELS[levelKey].label} 自己ベスト: まだ記録なし`;
      }

      function updateMinesLabel() {
        let flagged = 0;
        for (const row of board) {
          for (const cell of row) {
            if (cell.flagged) flagged += 1;
          }
        }
        const remain = LEVELS[levelKey].mines - flagged;
        minesEl.textContent = `💣 ${pad3(remain)}`;
        minesEl.classList.toggle('is-neg', remain < 0);
      }

      function renderCell(r, c) {
        const cell = board[r][c];
        const btn = btns[r][c];
        btn.className = 'yms-cell';
        btn.textContent = '';

        let stateLabel = '未開放';
        if (cell.revealed) {
          btn.classList.add('is-open');
          if (cell.mine) {
            if (cell.exploded) {
              btn.classList.add('is-exploded');
              btn.textContent = '💥';
              stateLabel = '爆発した地雷';
            } else {
              btn.textContent = '💣';
              stateLabel = '地雷';
            }
          } else if (cell.adj > 0) {
            btn.classList.add('has-num', `yms-n${cell.adj}`);
            btn.textContent = String(cell.adj);
            stateLabel = `周囲に地雷 ${cell.adj}`;
          } else {
            stateLabel = '空きマス';
          }
        } else if (ended && !won) {
          if (cell.flagged && !cell.mine) {
            btn.classList.add('is-wrong');
            btn.textContent = '✕';
            stateLabel = '誤った旗';
          } else if (cell.flagged && cell.mine) {
            btn.classList.add('is-flag-ok');
            btn.textContent = '🚩';
            stateLabel = '正解の旗';
          } else if (cell.mine) {
            btn.classList.add('is-open');
            btn.textContent = '💣';
            stateLabel = '地雷';
          }
        } else if (cell.flagged) {
          btn.textContent = '🚩';
          stateLabel = '旗あり';
        }
        btn.setAttribute('aria-label', `${r + 1}行${c + 1}列: ${stateLabel}`);
      }

      function renderAll() {
        const cfg = LEVELS[levelKey];
        for (let r = 0; r < cfg.rows; r++) {
          for (let c = 0; c < cfg.cols; c++) renderCell(r, c);
        }
        updateMinesLabel();
      }

      function placeMines(safeR, safeC) {
        const cfg = LEVELS[levelKey];
        const forbidden = new Set([`${safeR},${safeC}`]);
        getNeighbors(safeR, safeC).forEach(([nr, nc]) => forbidden.add(`${nr},${nc}`));

        const candidates = [];
        for (let r = 0; r < cfg.rows; r++) {
          for (let c = 0; c < cfg.cols; c++) {
            if (!forbidden.has(`${r},${c}`)) candidates.push([r, c]);
          }
        }
        if (candidates.length < cfg.mines) {
          candidates.length = 0;
          for (let r = 0; r < cfg.rows; r++) {
            for (let c = 0; c < cfg.cols; c++) {
              if (r !== safeR || c !== safeC) candidates.push([r, c]);
            }
          }
        }

        for (let i = candidates.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }
        for (let i = 0; i < cfg.mines; i++) {
          const [r, c] = candidates[i];
          board[r][c].mine = true;
        }
        for (let r = 0; r < cfg.rows; r++) {
          for (let c = 0; c < cfg.cols; c++) {
            if (board[r][c].mine) continue;
            board[r][c].adj = getNeighbors(r, c).reduce((acc, [nr, nc]) => acc + (board[nr][nc].mine ? 1 : 0), 0);
          }
        }
      }

      function checkWin() {
        const cfg = LEVELS[levelKey];
        let safeLeft = 0;
        for (let r = 0; r < cfg.rows; r++) {
          for (let c = 0; c < cfg.cols; c++) {
            if (!board[r][c].mine && !board[r][c].revealed) safeLeft += 1;
          }
        }
        if (safeLeft > 0) return;

        syncElapsed();
        ended = true;
        won = true;
        pressingBoard = false;
        stopTimer();

        for (let r = 0; r < cfg.rows; r++) {
          for (let c = 0; c < cfg.cols; c++) {
            if (board[r][c].mine) board[r][c].flagged = true;
          }
        }
        faceBtn.textContent = '😎';
        renderAll();

        const bestMap = loadBest();
        const prev = bestMap[levelKey];
        if (typeof prev !== 'number' || elapsed < prev) {
          bestMap[levelKey] = elapsed;
          saveBest(bestMap);
          notifySafe('自己ベスト更新！', `${cfg.label}を ${elapsed} 秒でクリアしました！`, false);
        } else {
          notifySafe('クリア！', `${cfg.label}を ${elapsed} 秒でクリアしました`, true);
        }
        updateBestLabel();
      }

      function loseAt(r, c) {
        syncElapsed();
        ended = true;
        won = false;
        pressingBoard = false;
        stopTimer();
        board[r][c].revealed = true;
        board[r][c].exploded = true;
        faceBtn.textContent = '😵';
        renderAll();
      }

      function revealCells(startR, startC) {
        if (ended) return;
        const startCell = board[startR][startC];
        if (startCell.flagged || startCell.revealed) return;

        if (!started) {
          started = true;
          placeMines(startR, startC);
          startTimer();
        }

        if (startCell.mine) {
          loseAt(startR, startC);
          return;
        }

        // BFS で周囲の空きマスを重複なく一括オープン
        startCell.revealed = true;
        renderCell(startR, startC);
        const queue = [[startR, startC]];
        let head = 0;
        while (head < queue.length) {
          const [r, c] = queue[head++];
          if (board[r][c].adj !== 0) continue;
          for (const [nr, nc] of getNeighbors(r, c)) {
            const nb = board[nr][nc];
            if (!nb.revealed && !nb.flagged && !nb.mine) {
              nb.revealed = true;
              renderCell(nr, nc);
              if (nb.adj === 0) queue.push([nr, nc]);
            }
          }
        }
        checkWin();
      }

      function chordAt(r, c) {
        const cell = board[r][c];
        if (!cell.revealed || cell.adj === 0 || ended) return;
        const nbs = getNeighbors(r, c);
        const flaggedCount = nbs.reduce((acc, [nr, nc]) => acc + (board[nr][nc].flagged ? 1 : 0), 0);
        if (flaggedCount !== cell.adj) return;
        for (const [nr, nc] of nbs) {
          const nb = board[nr][nc];
          if (!nb.revealed && !nb.flagged) {
            revealCells(nr, nc);
            if (ended) break;
          }
        }
      }

      function toggleFlag(r, c) {
        if (ended) return;
        const cell = board[r][c];
        if (cell.revealed) return;
        cell.flagged = !cell.flagged;
        renderCell(r, c);
        updateMinesLabel();
      }

      function getCellCoords(target) {
        const btn = target.closest('.yms-cell');
        if (!btn || !gridEl.contains(btn)) return null;
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        if (!Number.isInteger(r) || !Number.isInteger(c) || !board[r]?.[c]) return null;
        return { r, c, btn };
      }

      function newGame() {
        stopTimer();
        const cfg = LEVELS[levelKey];
        started = false;
        ended = false;
        won = false;
        startAt = 0;
        elapsed = 0;
        pressingBoard = false;
        faceBtn.textContent = '🙂';
        timeEl.textContent = '⏱ 000';
        board = Array.from({ length: cfg.rows }, () =>
          Array.from({ length: cfg.cols }, () => ({
            mine: false,
            adj: 0,
            revealed: false,
            flagged: false,
            exploded: false,
          }))
        );
        btns = [];

        gridEl.innerHTML = '';
        gridEl.style.gridTemplateColumns = `repeat(${cfg.cols}, ${cfg.cell}px)`;
        gridEl.style.setProperty('--yms-size', `${cfg.cell}px`);

        const frag = document.createDocumentFragment();
        for (let r = 0; r < cfg.rows; r++) {
          const rowBtns = [];
          for (let c = 0; c < cfg.cols; c++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'yms-cell';
            btn.dataset.r = String(r);
            btn.dataset.c = String(c);
            btn.setAttribute('aria-label', `${r + 1}行${c + 1}列: 未開放`);
            rowBtns.push(btn);
            frag.appendChild(btn);
          }
          btns.push(rowBtns);
        }
        gridEl.appendChild(frag);
        boardScrollEl.scrollLeft = 0;
        boardScrollEl.scrollTop = 0;
        updateMinesLabel();
        updateBestLabel();
      }

      // ===== 盤面イベント（委譲） =====
      gridEl.addEventListener('click', (e) => {
        const hit = getCellCoords(e.target);
        if (!hit) return;
        const { r, c } = hit;
        if (board[r][c].revealed) chordAt(r, c);
        else if (flagMode) toggleFlag(r, c);
        else revealCells(r, c);
      });

      gridEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const hit = getCellCoords(e.target);
        if (hit) toggleFlag(hit.r, hit.c);
      });

      gridEl.addEventListener('auxclick', (e) => {
        if (e.button !== 1) return;
        const hit = getCellCoords(e.target);
        if (!hit) return;
        e.preventDefault();
        chordAt(hit.r, hit.c);
      });

      gridEl.addEventListener('pointerdown', (e) => {
        if (ended || e.button !== 0 || flagMode) return;
        const hit = getCellCoords(e.target);
        if (!hit) return;
        const cell = board[hit.r][hit.c];
        if (!cell.revealed && !cell.flagged) {
          pressingBoard = true;
          faceBtn.textContent = '😮';
        }
      });

      const releaseFace = () => {
        if (!pressingBoard) return;
        pressingBoard = false;
        if (!ended) faceBtn.textContent = '🙂';
      };
      window.addEventListener('pointerup', releaseFace);
      window.addEventListener('pointercancel', releaseFace);

      // キーボード操作（矢印移動・F で旗・R でリトライ）
      appRoot.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (k === 'r') {
          e.preventDefault();
          newGame();
          return;
        }
        const hit = getCellCoords(e.target);
        if (!hit) return;
        const { r, c } = hit;
        const cfg = LEVELS[levelKey];
        if (k === 'f') {
          e.preventDefault();
          toggleFlag(r, c);
        } else if (e.key === 'ArrowUp' && r > 0) {
          e.preventDefault();
          btns[r - 1][c].focus();
        } else if (e.key === 'ArrowDown' && r < cfg.rows - 1) {
          e.preventDefault();
          btns[r + 1][c].focus();
        } else if (e.key === 'ArrowLeft' && c > 0) {
          e.preventDefault();
          btns[r][c - 1].focus();
        } else if (e.key === 'ArrowRight' && c < cfg.cols - 1) {
          e.preventDefault();
          btns[r][c + 1].focus();
        }
      });

      levelBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          levelKey = btn.dataset.level;
          levelBtns.forEach((b) => {
            const active = b.dataset.level === levelKey;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          newGame();
        });
      });

      flagBtn.addEventListener('click', () => {
        flagMode = !flagMode;
        flagBtn.classList.toggle('is-active', flagMode);
        flagBtn.setAttribute('aria-pressed', flagMode ? 'true' : 'false');
        flagBtn.textContent = `🚩 旗モード: ${flagMode ? 'オン' : 'オフ'}`;
      });

      faceBtn.addEventListener('click', newGame);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          stopTimer();
          window.removeEventListener('pointerup', releaseFace);
          window.removeEventListener('pointercancel', releaseFace);
        });
      }

      newGame();
    },
  });
})();