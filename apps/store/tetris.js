/* ===== YuitoOS Store App: Tetris-style Block Puzzle ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-tetris-style';
  const BEST_KEY = 'tetris_best';

  const COLS = 10;
  const ROWS = 20;
  const CELL = 23;
  const PREVIEW_CELL = 18;
  const LOCK_DELAY_MS = 450;
  const MAX_LOCK_RESETS = 12;
  const FLASH_DURATION_MS = 140;

  const SHAPES = {
    I: {
      color: '#06b6d4',
      matrix: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    },
    O: {
      color: '#eab308',
      matrix: [
        [1, 1],
        [1, 1],
      ],
    },
    T: {
      color: '#a855f7',
      matrix: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
    },
    S: {
      color: '#10b981',
      matrix: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
      ],
    },
    Z: {
      color: '#ef4444',
      matrix: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0],
      ],
    },
    J: {
      color: '#3b82f6',
      matrix: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
    },
    L: {
      color: '#f97316',
      matrix: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0],
      ],
    },
  };

  const PIECE_TYPES = Object.keys(SHAPES);
  const LINE_SCORES = [0, 100, 300, 500, 800];
  const WALL_KICKS = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [-2, 0],
    [2, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
    [0, -2],
  ];

  function storageGet(key, fallback) {
    try {
      if (OS.storage && typeof OS.storage.get === 'function') {
        const val = OS.storage.get(key, fallback);
        return val === undefined ? fallback : val;
      }
    } catch {
      // ignore storage errors
    }
    return fallback;
  }

  function storageSet(key, value) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        const res = OS.storage.set(key, value);
        return res !== false;
      }
    } catch {
      // ignore storage errors
    }
    return false;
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
      .ytet-app, .ytet-app * {
        box-sizing: border-box;
      }
      .ytet-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        color: var(--text);
        user-select: none;
        font-size: 12px;
        overflow: auto;
      }
      .ytet-inner {
        margin: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .ytet-btn,
      .ytet-pad-btn {
        font-family: inherit;
        touch-action: manipulation;
      }
      .ytet-btn:focus-visible,
      .ytet-pad-btn:focus-visible {
        outline: 2px solid #06b6d4;
        outline-offset: 2px;
      }
      .ytet-layout {
        display: flex;
        align-items: flex-start;
        justify-content: center;
        gap: 14px;
      }
      .ytet-stage-wrap {
        position: relative;
        padding: 4px;
        border-radius: 14px;
        background: #0f172a;
        border: 1px solid var(--border-strong);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        flex-shrink: 0;
      }
      .ytet-board {
        display: block;
        width: ${COLS * CELL}px;
        height: ${ROWS * CELL}px;
        border-radius: 10px;
        background: #090e1c;
      }
      .ytet-overlay {
        position: absolute;
        inset: 4px;
        border-radius: 10px;
        background: rgba(9, 14, 28, 0.8);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #f8fafc;
        text-align: center;
        padding: 16px;
      }
      .ytet-overlay[hidden] {
        display: none;
      }
      .ytet-overlay h3 {
        margin: 0;
        font-size: 20px;
      }
      .ytet-overlay p {
        margin: 0;
        font-size: 12px;
        opacity: 0.85;
        font-variant-numeric: tabular-nums;
      }
      .ytet-side {
        width: 144px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex-shrink: 0;
      }
      .ytet-box {
        padding: 8px 10px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }
      .ytet-box-label {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: var(--text-muted);
      }
      .ytet-preview {
        display: block;
        width: ${4 * PREVIEW_CELL}px;
        height: ${3 * PREVIEW_CELL}px;
      }
      .ytet-stats {
        padding: 9px 11px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ytet-stat-row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 6px;
      }
      .ytet-stat-row small {
        font-size: 10px;
        color: var(--text-muted);
        font-weight: 700;
      }
      .ytet-stat-row strong {
        font-size: 14px;
        font-variant-numeric: tabular-nums;
      }
      .ytet-btn {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ytet-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytet-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .ytet-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #6366f1, #06b6d4));
        color: #fff;
      }
      .ytet-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ytet-keys {
        font-size: 10px;
        line-height: 1.5;
        color: var(--text-muted);
        padding: 0 2px;
      }
      .ytet-pad {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        flex-wrap: wrap;
        max-width: 100%;
      }
      .ytet-pad-btn {
        min-width: 40px;
        height: 34px;
        padding: 0 10px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.1s ease, border-color 0.1s ease, transform 0.08s ease;
      }
      .ytet-pad-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytet-pad-btn:active {
        transform: scale(0.95);
      }
    `;
    document.head.appendChild(style);
  }

  function cloneMatrix(m) {
    return m.map((row) => row.slice());
  }

  function rotateMatrix(m, dir) {
    const n = m.length;
    const out = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (dir > 0) out[c][n - 1 - r] = m[r][c];
        else out[n - 1 - c][r] = m[r][c];
      }
    }
    return out;
  }

  function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function createShuffledBag() {
    const bag = PIECE_TYPES.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }

  function collides(board, matrix, px, py) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const nx = px + c;
        const ny = py + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny < 0) continue;
        if (board[ny][nx] !== null) return true;
      }
    }
    return false;
  }

  function isLockVisible() {
    const ov = document.getElementById('yuito-auth-overlay');
    return Boolean(ov && !ov.classList.contains('is-hiding'));
  }

  function drawBlock(g, x, y, size, color, alpha = 1) {
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillRect(x + 1, y + 1, size - 2, size - 2);
    // 上・左のハイライト
    g.fillStyle = 'rgba(255, 255, 255, 0.28)';
    g.fillRect(x + 1, y + 1, size - 2, 3);
    g.fillRect(x + 1, y + 1, 3, size - 2);
    // 下・右のシェード
    g.fillStyle = 'rgba(0, 0, 0, 0.26)';
    g.fillRect(x + 1, y + size - 4, size - 2, 3);
    g.fillRect(x + size - 4, y + 1, 3, size - 2);
    g.restore();
  }

  function drawPreview(g, type, dimmed = false) {
    if (!g) return;
    const w = 4 * PREVIEW_CELL;
    const h = 3 * PREVIEW_CELL;
    g.clearRect(0, 0, w, h);
    if (!type || !SHAPES[type]) return;

    const { matrix, color } = SHAPES[type];
    let minR = matrix.length;
    let maxR = -1;
    let minC = matrix[0].length;
    let maxC = -1;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }
    }
    const pieceW = (maxC - minC + 1) * PREVIEW_CELL;
    const pieceH = (maxR - minR + 1) * PREVIEW_CELL;
    const ox = Math.floor((w - pieceW) / 2);
    const oy = Math.floor((h - pieceH) / 2);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (!matrix[r][c]) continue;
        drawBlock(
          g,
          ox + (c - minC) * PREVIEW_CELL,
          oy + (r - minR) * PREVIEW_CELL,
          PREVIEW_CELL,
          color,
          dimmed ? 0.45 : 1
        );
      }
    }
  }

  OS.registerApp({
    id: 'tetris',
    title: 'テトリス風パズル',
    description: '落下ブロックを揃えて消す定番パズル。ホールド・予測ガイド・ハイスコア保存つき',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="9" y="13" width="6" height="6" rx="1"/><rect x="15" y="13" width="6" height="6" rx="1"/><rect x="9" y="7" width="6" height="6" rx="1"/></svg>',
    accent: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    width: 470,
    height: 590,
    minWidth: 420,
    minHeight: 540,
    order: 180,
    onOpen(body, ctx) {
      injectStyle();

      const rawBest = Number(storageGet(BEST_KEY, 0));
      let best = Number.isFinite(rawBest) && rawBest > 0 ? Math.floor(rawBest) : 0;
      let savedBest = best;
      let startBest = best;

      let board = createEmptyBoard();
      let queue = [];
      let current = null;
      let holdType = null;
      let canHold = true;
      let score = 0;
      let lines = 0;
      let level = 1;
      let status = 'ready'; // 'ready' | 'playing' | 'paused' | 'gameover'

      let dropAcc = 0;
      let lockAcc = 0;
      let lockResets = 0;
      let lowestY = 0;
      let flashRows = [];
      let flashTimer = 0;
      let lastTime = 0;
      let rafId = 0;
      let destroyed = false;

      body.innerHTML = `
        <div class="ytet-app">
          <div class="ytet-inner">
            <div class="ytet-layout">
              <div class="ytet-stage-wrap">
                <canvas id="ytet-board" class="ytet-board" role="img" aria-label="テトリス盤面"></canvas>
                <div id="ytet-overlay" class="ytet-overlay"></div>
              </div>
              <aside class="ytet-side">
                <div class="ytet-box">
                  <span class="ytet-box-label">NEXT</span>
                  <canvas id="ytet-next" class="ytet-preview" aria-label="次のブロック"></canvas>
                </div>
                <div class="ytet-box">
                  <span class="ytet-box-label">HOLD (C)</span>
                  <canvas id="ytet-hold" class="ytet-preview" aria-label="ホールド中のブロック"></canvas>
                </div>
                <div class="ytet-stats">
                  <div class="ytet-stat-row"><small>スコア</small><strong id="ytet-score">0</strong></div>
                  <div class="ytet-stat-row"><small>ベスト</small><strong id="ytet-best">${best.toLocaleString('ja-JP')}</strong></div>
                  <div class="ytet-stat-row"><small>レベル</small><strong id="ytet-level">1</strong></div>
                  <div class="ytet-stat-row"><small>ライン</small><strong id="ytet-lines">0</strong></div>
                </div>
                <button type="button" class="ytet-btn is-primary" id="ytet-toggle">スタート</button>
                <button type="button" class="ytet-btn" id="ytet-restart">やり直す</button>
                <div class="ytet-keys">
                  ←→ / AD: 移動<br>
                  ↓ / S: 高速落下<br>
                  ↑ / X: 右回転 Z: 左回転<br>
                  Space: 一気に落とす<br>
                  C / Shift: ホールド<br>
                  P: 一時停止
                </div>
              </aside>
            </div>
            <div class="ytet-pad">
              <button type="button" class="ytet-pad-btn" data-act="left" title="左へ" aria-label="左へ移動">←</button>
              <button type="button" class="ytet-pad-btn" data-act="down" title="下へ" aria-label="下へ移動">↓</button>
              <button type="button" class="ytet-pad-btn" data-act="right" title="右へ" aria-label="右へ移動">→</button>
              <button type="button" class="ytet-pad-btn" data-act="rotL" title="左回転" aria-label="左に回転">↺</button>
              <button type="button" class="ytet-pad-btn" data-act="rotR" title="右回転" aria-label="右に回転">↻</button>
              <button type="button" class="ytet-pad-btn" data-act="hold" title="ホールド">ホールド</button>
              <button type="button" class="ytet-pad-btn" data-act="drop" title="一気に落とす" aria-label="一気に落とす">⏬</button>
            </div>
          </div>
        </div>
      `;

      const boardCanvas = body.querySelector('#ytet-board');
      const nextCanvas = body.querySelector('#ytet-next');
      const holdCanvas = body.querySelector('#ytet-hold');
      const overlayEl = body.querySelector('#ytet-overlay');
      const scoreEl = body.querySelector('#ytet-score');
      const bestEl = body.querySelector('#ytet-best');
      const levelEl = body.querySelector('#ytet-level');
      const linesEl = body.querySelector('#ytet-lines');
      const toggleBtn = body.querySelector('#ytet-toggle');
      const restartBtn = body.querySelector('#ytet-restart');

      // 高精細（Retina / HiDPI）対応
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      boardCanvas.width = COLS * CELL * dpr;
      boardCanvas.height = ROWS * CELL * dpr;
      const g = boardCanvas.getContext('2d');
      nextCanvas.width = 4 * PREVIEW_CELL * dpr;
      nextCanvas.height = 3 * PREVIEW_CELL * dpr;
      const nextCtx = nextCanvas.getContext('2d');
      holdCanvas.width = 4 * PREVIEW_CELL * dpr;
      holdCanvas.height = 3 * PREVIEW_CELL * dpr;
      const holdCtx = holdCanvas.getContext('2d');

      if (!g || !nextCtx || !holdCtx) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      holdCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      function dropInterval() {
        return Math.max(85, 780 - (level - 1) * 68);
      }

      function persistBest() {
        if (best > savedBest) {
          if (storageSet(BEST_KEY, best)) {
            savedBest = best;
          }
        }
      }

      function ensureQueue() {
        while (queue.length < 7) {
          queue.push(...createShuffledBag());
        }
      }

      function isGrounded() {
        return Boolean(current && collides(board, current.matrix, current.x, current.y + 1));
      }

      function addScore(pts) {
        if (pts <= 0) return;
        score += pts;
        if (score > best) {
          best = score;
        }
        updateHud();
      }

      function updateHud() {
        scoreEl.textContent = score.toLocaleString('ja-JP');
        bestEl.textContent = best.toLocaleString('ja-JP');
        levelEl.textContent = String(level);
        linesEl.textContent = String(lines);
        if (status === 'ready') toggleBtn.textContent = 'スタート';
        else if (status === 'playing') toggleBtn.textContent = '一時停止';
        else if (status === 'paused') toggleBtn.textContent = '再開';
        else toggleBtn.textContent = 'もう一度';
      }

      function renderOverlay() {
        if (status === 'playing') {
          overlayEl.hidden = true;
          overlayEl.innerHTML = '';
          return;
        }
        overlayEl.hidden = false;
        if (status === 'ready') {
          overlayEl.innerHTML = `
            <h3>テトリス風パズル</h3>
            <p>ラインを揃えてハイスコアを目指そう</p>
            <button type="button" class="ytet-btn is-primary" style="width:auto;padding:8px 22px" id="ytet-ov-btn">スタート</button>
          `;
        } else if (status === 'paused') {
          overlayEl.innerHTML = `
            <h3>一時停止中</h3>
            <button type="button" class="ytet-btn is-primary" style="width:auto;padding:8px 22px" id="ytet-ov-btn">再開する</button>
          `;
        } else {
          overlayEl.innerHTML = `
            <h3>ゲームオーバー</h3>
            <p>スコア ${score.toLocaleString('ja-JP')} / ベスト ${best.toLocaleString('ja-JP')}</p>
            <button type="button" class="ytet-btn is-primary" style="width:auto;padding:8px 22px" id="ytet-ov-btn">もう一度</button>
          `;
        }
      }

      function stopLoop() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }

      function startLoop() {
        if (destroyed || document.hidden || rafId) return;
        if (status !== 'playing' && flashTimer <= 0) return;
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }

      function spawnPiece(forcedType = null) {
        ensureQueue();
        const type = forcedType || queue.shift();
        const def = SHAPES[type];
        const matrix = cloneMatrix(def.matrix);
        const x = Math.floor((COLS - matrix[0].length) / 2);
        const y = type === 'I' ? -1 : 0;
        current = { type, matrix, color: def.color, x, y };
        dropAcc = 0;
        lockAcc = 0;
        lockResets = 0;
        lowestY = y;

        if (collides(board, matrix, x, y)) {
          endGame();
        }
        drawPreview(nextCtx, queue[0]);
        drawPreview(holdCtx, holdType, !canHold);
      }

      function endGame() {
        status = 'gameover';
        persistBest();
        updateHud();
        renderOverlay();
        if (score > 0 && score > startBest) {
          notifySafe('ハイスコア更新！', `新記録 ${score.toLocaleString('ja-JP')} 点を達成しました！`);
        }
      }

      function startNewGame() {
        persistBest();
        board = createEmptyBoard();
        queue = [];
        holdType = null;
        canHold = true;
        score = 0;
        startBest = best;
        lines = 0;
        level = 1;
        dropAcc = 0;
        lockAcc = 0;
        lockResets = 0;
        lowestY = 0;
        flashRows = [];
        flashTimer = 0;
        status = 'playing';
        spawnPiece();
        updateHud();
        renderOverlay();
        draw();
        if (status === 'playing') startLoop();
        else stopLoop();
      }

      function togglePause() {
        if (status === 'playing') {
          status = 'paused';
          flashRows = [];
          flashTimer = 0;
          persistBest();
          stopLoop();
        } else if (status === 'paused') {
          status = 'playing';
          startLoop();
        } else {
          startNewGame();
          return;
        }
        updateHud();
        renderOverlay();
        draw();
      }

      function clearFullLines() {
        const clearedRows = [];
        const nextBoard = [];
        for (let r = 0; r < ROWS; r++) {
          if (board[r].every((cell) => cell !== null)) {
            clearedRows.push(r);
          } else {
            nextBoard.push(board[r]);
          }
        }
        while (nextBoard.length < ROWS) {
          nextBoard.unshift(Array(COLS).fill(null));
        }
        const cleared = clearedRows.length;
        if (cleared > 0) {
          board = nextBoard;
          lines += cleared;
          level = Math.floor(lines / 10) + 1;
          flashRows = clearedRows;
          flashTimer = FLASH_DURATION_MS;
          addScore((LINE_SCORES[cleared] || 0) * level);
          persistBest();
          if (cleared === 4) {
            notifySafe('4ライン同時消去！', `+${(800 * level).toLocaleString('ja-JP')} 点`);
          }
        }
      }

      function lockPiece() {
        if (!current) return;
        let overflowed = false;
        for (let r = 0; r < current.matrix.length; r++) {
          for (let c = 0; c < current.matrix[r].length; c++) {
            if (!current.matrix[r][c]) continue;
            const nx = current.x + c;
            const ny = current.y + r;
            if (ny < 0) {
              overflowed = true;
              continue;
            }
            if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
              board[ny][nx] = current.color;
            }
          }
        }
        if (overflowed) {
          endGame();
          draw();
          return;
        }
        canHold = true;
        clearFullLines();
        spawnPiece();
        updateHud();
      }

      function move(dx, dy) {
        if (status !== 'playing' || !current) return false;
        if (!collides(board, current.matrix, current.x + dx, current.y + dy)) {
          const wasGrounded = isGrounded();
          current.x += dx;
          current.y += dy;
          if (current.y > lowestY) {
            lowestY = current.y;
            lockResets = 0;
            lockAcc = 0;
          } else if (dx !== 0 && (wasGrounded || isGrounded()) && lockResets < MAX_LOCK_RESETS) {
            lockAcc = 0;
            lockResets += 1;
          }
          return true;
        }
        return false;
      }

      function rotate(dir) {
        if (status !== 'playing' || !current || current.type === 'O') return;
        const rotated = rotateMatrix(current.matrix, dir);
        const wasGrounded = isGrounded();
        for (const [kx, ky] of WALL_KICKS) {
          if (!collides(board, rotated, current.x + kx, current.y + ky)) {
            current.matrix = rotated;
            current.x += kx;
            current.y += ky;
            if (current.y > lowestY) {
              lowestY = current.y;
              lockResets = 0;
              lockAcc = 0;
            } else if ((wasGrounded || isGrounded()) && lockResets < MAX_LOCK_RESETS) {
              lockAcc = 0;
              lockResets += 1;
            }
            return;
          }
        }
      }

      function softDrop() {
        if (status !== 'playing' || !current) return;
        if (move(0, 1)) {
          addScore(1);
          dropAcc = 0;
        } else {
          lockPiece();
        }
      }

      function hardDrop() {
        if (status !== 'playing' || !current) return;
        let dist = 0;
        while (!collides(board, current.matrix, current.x, current.y + 1)) {
          current.y += 1;
          dist += 1;
        }
        addScore(dist * 2);
        persistBest();
        lockPiece();
      }

      function holdPiece() {
        if (status !== 'playing' || !current || !canHold) return;
        const prevHold = holdType;
        holdType = current.type;
        canHold = false;
        spawnPiece(prevHold);
      }

      function draw() {
        const w = COLS * CELL;
        const h = ROWS * CELL;
        g.fillStyle = '#090e1c';
        g.fillRect(0, 0, w, h);

        // グリッド線
        g.strokeStyle = 'rgba(148, 163, 184, 0.12)';
        g.lineWidth = 1;
        for (let c = 1; c < COLS; c++) {
          g.beginPath();
          g.moveTo(c * CELL + 0.5, 0);
          g.lineTo(c * CELL + 0.5, h);
          g.stroke();
        }
        for (let r = 1; r < ROWS; r++) {
          g.beginPath();
          g.moveTo(0, r * CELL + 0.5);
          g.lineTo(w, r * CELL + 0.5);
          g.stroke();
        }

        // 固定済みブロック
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const color = board[r][c];
            if (color) drawBlock(g, c * CELL, r * CELL, CELL, color);
          }
        }

        // ライン消去フラッシュ演出
        if (flashTimer > 0 && flashRows.length > 0) {
          const alpha = (flashTimer / FLASH_DURATION_MS) * 0.72;
          g.save();
          g.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          for (const r of flashRows) {
            g.fillRect(0, r * CELL, w, CELL);
          }
          g.restore();
        }

        // ゴースト＆操作中ミノ
        if (current) {
          if (status === 'playing') {
            let gy = current.y;
            while (!collides(board, current.matrix, current.x, gy + 1)) gy += 1;

            if (gy > current.y) {
              for (let r = 0; r < current.matrix.length; r++) {
                for (let c = 0; c < current.matrix[r].length; c++) {
                  if (!current.matrix[r][c]) continue;
                  const ny = gy + r;
                  if (ny < 0) continue;
                  drawBlock(g, (current.x + c) * CELL, ny * CELL, CELL, current.color, 0.22);
                }
              }
            }
          }

          for (let r = 0; r < current.matrix.length; r++) {
            for (let c = 0; c < current.matrix[r].length; c++) {
              if (!current.matrix[r][c]) continue;
              const ny = current.y + r;
              if (ny < 0) continue;
              drawBlock(g, (current.x + c) * CELL, ny * CELL, CELL, current.color);
            }
          }
        }
      }

      function loop(now) {
        if (destroyed || document.hidden) {
          rafId = 0;
          return;
        }
        const dt = Math.min(100, Math.max(0, now - lastTime));
        lastTime = now;

        if (flashTimer > 0) {
          flashTimer = Math.max(0, flashTimer - dt);
          if (flashTimer === 0) flashRows = [];
        }

        if (status === 'playing' && !isLockVisible()) {
          if (isGrounded()) {
            lockAcc += dt;
            if (lockAcc >= LOCK_DELAY_MS) {
              lockPiece();
            }
          } else {
            lockAcc = 0;
            dropAcc += dt;
            if (dropAcc >= dropInterval()) {
              dropAcc = 0;
              move(0, 1);
            }
          }
        }

        draw();

        if (status === 'playing' || flashTimer > 0) {
          rafId = requestAnimationFrame(loop);
        } else {
          rafId = 0;
        }
      }

      function runAction(act) {
        if (status !== 'playing') return;
        if (act === 'left') move(-1, 0);
        else if (act === 'right') move(1, 0);
        else if (act === 'down') softDrop();
        else if (act === 'rotR') rotate(1);
        else if (act === 'rotL') rotate(-1);
        else if (act === 'hold') holdPiece();
        else if (act === 'drop') hardDrop();
        draw();
        if (flashTimer > 0) startLoop();
      }

      const onKey = (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (isLockVisible()) return;
        if (ctx && ctx.winEl && !ctx.winEl.classList.contains('is-focused')) return;

        const active = document.activeElement;
        if (
          active &&
          (active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.tagName === 'SELECT' ||
            active.isContentEditable)
        ) {
          return;
        }

        const key = e.key;
        const lower = key.toLowerCase();

        if (lower === 'p') {
          if (e.repeat) return;
          e.preventDefault();
          togglePause();
          return;
        }
        if (status !== 'playing') {
          if (e.repeat) return;
          if (key === 'Enter' || key === ' ') {
            e.preventDefault();
            if (status === 'paused') togglePause();
            else startNewGame();
          }
          return;
        }

        if (key === 'ArrowLeft' || lower === 'a') {
          e.preventDefault();
          runAction('left');
        } else if (key === 'ArrowRight' || lower === 'd') {
          e.preventDefault();
          runAction('right');
        } else if (key === 'ArrowDown' || lower === 's') {
          e.preventDefault();
          runAction('down');
        } else if (key === 'ArrowUp' || lower === 'x') {
          if (e.repeat) return;
          e.preventDefault();
          runAction('rotR');
        } else if (lower === 'z') {
          if (e.repeat) return;
          e.preventDefault();
          runAction('rotL');
        } else if (key === ' ') {
          if (e.repeat) return;
          e.preventDefault();
          runAction('drop');
        } else if (lower === 'c' || key === 'Shift') {
          if (e.repeat) return;
          e.preventDefault();
          runAction('hold');
        }
      };

      const onVisibility = () => {
        if (document.hidden) {
          stopLoop();
        } else if (status === 'playing' || flashTimer > 0) {
          startLoop();
        }
      };

      overlayEl.addEventListener('click', (e) => {
        const btn = e.target.closest('#ytet-ov-btn');
        if (!btn) return;
        if (status === 'paused') togglePause();
        else startNewGame();
      });

      toggleBtn.addEventListener('click', () => {
        togglePause();
        toggleBtn.blur();
      });
      restartBtn.addEventListener('click', () => {
        startNewGame();
        restartBtn.blur();
      });
      body.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          runAction(btn.dataset.act);
          btn.blur();
        });
      });

      document.addEventListener('keydown', onKey);
      document.addEventListener('visibilitychange', onVisibility);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          destroyed = true;
          persistBest();
          stopLoop();
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('visibilitychange', onVisibility);
        });
      }

      updateHud();
      renderOverlay();
      draw();
    },
  });
})();