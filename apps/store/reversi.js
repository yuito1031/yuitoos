/* ===== YuitoOS Store App: Reversi (Othello) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-reversi-style';
  const STATS_KEY = 'reversi_stats';

  const EMPTY = 0;
  const BLACK = 1;
  const WHITE = -1;

  const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const DIRS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  // 盤面の位置評価（角を重視し、角の隣を避ける定番の重み）
  const WEIGHTS = [
    [120, -20, 20,  5,  5, 20, -20, 120],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [ 20,  -5, 15,  3,  3, 15,  -5,  20],
    [  5,  -5,  3,  3,  3,  3,  -5,   5],
    [  5,  -5,  3,  3,  3,  3,  -5,   5],
    [ 20,  -5, 15,  3,  3, 15,  -5,  20],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [120, -20, 20,  5,  5, 20, -20, 120],
  ];

  const LEVELS = {
    easy: 'かんたん',
    normal: 'ふつう',
    hard: 'つよい',
  };

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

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
        OS.storage.set(key, value);
      }
    } catch {
      // ignore storage errors
    }
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yrev-app, .yrev-app * {
        box-sizing: border-box;
      }
      .yrev-app {
        height: 100%;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        color: var(--text);
        user-select: none;
        font-size: 13px;
        overflow: auto;
      }
      .yrev-app [hidden] {
        display: none !important;
      }
      .yrev-pill,
      .yrev-btn,
      .yrev-cell {
        font-family: inherit;
      }
      .yrev-pill:focus-visible,
      .yrev-btn:focus-visible,
      .yrev-cell:focus-visible {
        outline: 2px solid #10b981;
        outline-offset: 2px;
      }
      .yrev-controls {
        width: 100%;
        max-width: 392px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yrev-group {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .yrev-pill {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .yrev-pill:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yrev-pill.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yrev-subbar {
        width: 100%;
        max-width: 392px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yrev-hud {
        width: 100%;
        max-width: 392px;
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .yrev-score {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        border-radius: 10px;
        border: 1px solid transparent;
        transition: background 0.14s ease, border-color 0.14s ease;
      }
      .yrev-score.is-right {
        justify-content: flex-end;
      }
      .yrev-score.is-turn {
        background: rgba(16, 185, 129, 0.18);
        border-color: rgba(16, 185, 129, 0.55);
      }
      .yrev-side-lbl {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
        white-space: nowrap;
      }
      .yrev-mini-disc {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        flex-shrink: 0;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35);
      }
      .yrev-mini-disc.is-black {
        background: radial-gradient(circle at 32% 30%, #475569, #0f172a 72%);
        border: 1px solid rgba(255, 255, 255, 0.25);
      }
      .yrev-mini-disc.is-white {
        background: radial-gradient(circle at 32% 30%, #ffffff, #cbd5e1 78%);
        border: 1px solid rgba(15, 23, 42, 0.2);
      }
      .yrev-score strong {
        font-size: 16px;
        font-variant-numeric: tabular-nums;
      }
      .yrev-status {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        text-align: center;
        white-space: nowrap;
      }
      .yrev-board-wrap {
        position: relative;
        width: 100%;
        max-width: 392px;
        aspect-ratio: 1;
        flex-shrink: 0;
        padding: 7px;
        border-radius: 14px;
        background: #064e3b;
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.32);
      }
      .yrev-board {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        grid-template-rows: repeat(8, 1fr);
        gap: 2px;
        background: #042f2e;
        padding: 2px;
        border-radius: 9px;
      }
      .yrev-cell {
        position: relative;
        border: none;
        padding: 0;
        background: #0f766e;
        display: grid;
        place-items: center;
        cursor: default;
        border-radius: 2px;
        transition: background 0.12s ease;
      }
      .yrev-cell:disabled {
        opacity: 1;
      }
      .yrev-cell.is-alt {
        background: #0d6962;
      }
      .yrev-cell.is-valid {
        cursor: pointer;
      }
      .yrev-cell.is-valid:hover {
        background: #149187;
      }
      .yrev-hint-dot {
        width: 24%;
        height: 24%;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.38);
        pointer-events: none;
      }
      .yrev-disc {
        width: 82%;
        height: 82%;
        border-radius: 50%;
        position: relative;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.42);
        transition: transform 0.18s ease;
      }
      .yrev-disc.is-black {
        background: radial-gradient(circle at 30% 26%, #64748b, #1e293b 45%, #020617 95%);
        border: 1px solid rgba(255, 255, 255, 0.18);
      }
      .yrev-disc.is-white {
        background: radial-gradient(circle at 30% 26%, #ffffff, #e2e8f0 60%, #94a3b8 98%);
        border: 1px solid rgba(15, 23, 42, 0.22);
      }
      .yrev-disc.is-pop {
        animation: yrev-flip 0.24s ease;
      }
      .yrev-disc.is-last::after {
        content: '';
        position: absolute;
        width: 22%;
        height: 22%;
        border-radius: 50%;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #f43f5e;
        box-shadow: 0 0 6px rgba(244, 63, 94, 0.8);
      }
      @keyframes yrev-flip {
        0% { transform: scaleX(1); }
        45% { transform: scaleX(0.15); }
        100% { transform: scaleX(1); }
      }
      .yrev-overlay {
        position: absolute;
        inset: 7px;
        border-radius: 9px;
        background: rgba(15, 23, 42, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #f8fafc;
        text-align: center;
        padding: 16px;
        z-index: 2;
      }
      .yrev-overlay h3 {
        margin: 0;
        font-size: 22px;
      }
      .yrev-overlay p {
        margin: 0;
        font-size: 13px;
        opacity: 0.9;
      }
      .yrev-actions {
        width: 100%;
        max-width: 392px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yrev-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 13px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .yrev-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yrev-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .yrev-btn.is-primary {
        border: none;
        background: var(--accent-gradient, linear-gradient(135deg, #059669, #0ea5e9));
        color: #fff;
      }
      .yrev-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yrev-foot {
        width: 100%;
        max-width: 392px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function createInitialBoard() {
    const b = Array.from({ length: 8 }, () => Array(8).fill(EMPTY));
    b[3][3] = WHITE;
    b[3][4] = BLACK;
    b[4][3] = BLACK;
    b[4][4] = WHITE;
    return b;
  }

  function cloneBoard(b) {
    return b.map((row) => row.slice());
  }

  function getFlips(b, r, c, player) {
    if (b[r][c] !== EMPTY) return [];
    const opp = -player;
    const flips = [];
    for (let i = 0; i < 8; i++) {
      const dr = DIRS[i][0];
      const dc = DIRS[i][1];
      let nr = r + dr;
      let nc = c + dc;
      const line = [];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
        line.push([nr, nc]);
        nr += dr;
        nc += dc;
      }
      if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === player) {
        flips.push(...line);
      }
    }
    return flips;
  }

  function hasFlipAt(b, r, c, player) {
    if (b[r][c] !== EMPTY) return false;
    const opp = -player;
    for (let i = 0; i < 8; i++) {
      const dr = DIRS[i][0];
      const dc = DIRS[i][1];
      let nr = r + dr;
      let nc = c + dc;
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8 || b[nr][nc] !== opp) continue;
      nr += dr;
      nc += dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
        nr += dr;
        nc += dc;
      }
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === player) {
        return true;
      }
    }
    return false;
  }

  function countValidMoves(b, player) {
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (hasFlipAt(b, r, c, player)) count += 1;
      }
    }
    return count;
  }

  function getValidMoves(b, player) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const flips = getFlips(b, r, c, player);
        if (flips.length > 0) moves.push({ r, c, flips });
      }
    }
    return moves;
  }

  function applyMove(b, r, c, player, flips) {
    const next = cloneBoard(b);
    next[r][c] = player;
    for (let i = 0; i < flips.length; i++) {
      next[flips[i][0]][flips[i][1]] = player;
    }
    return next;
  }

  function countPieces(b) {
    let black = 0;
    let white = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] === BLACK) black += 1;
        else if (b[r][c] === WHITE) white += 1;
      }
    }
    return { black, white, empty: 64 - black - white };
  }

  function terminalScore(b, perspective) {
    const { black, white } = countPieces(b);
    const diff = (black - white) * perspective;
    if (diff > 0) return 100000 + diff;
    if (diff < 0) return -100000 + diff;
    return 0;
  }

  function evaluateBoard(b, perspective) {
    let posScore = 0;
    let empty = 0;
    let diff = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const v = b[r][c];
        if (v === EMPTY) {
          empty += 1;
          continue;
        }
        diff += v * perspective;
        let w = WEIGHTS[r][c];
        // 角がすでに取られている場合、その隣接マス（X/C打ち）のペナルティを解除
        if (r <= 1 && c <= 1 && (r !== 0 || c !== 0) && b[0][0] !== EMPTY) {
          w = b[0][0] === v ? 15 : 0;
        } else if (r <= 1 && c >= 6 && (r !== 0 || c !== 7) && b[0][7] !== EMPTY) {
          w = b[0][7] === v ? 15 : 0;
        } else if (r >= 6 && c <= 1 && (r !== 7 || c !== 0) && b[7][0] !== EMPTY) {
          w = b[7][0] === v ? 15 : 0;
        } else if (r >= 6 && c >= 6 && (r !== 7 || c !== 7) && b[7][7] !== EMPTY) {
          w = b[7][7] === v ? 15 : 0;
        }
        posScore += v * perspective * w;
      }
    }

    const myMoves = countValidMoves(b, perspective);
    const oppMoves = countValidMoves(b, -perspective);
    if (myMoves === 0 && oppMoves === 0) return terminalScore(b, perspective);

    const mobility = (myMoves - oppMoves) * (empty > 16 ? 8 : 4);
    const countWeight = empty <= 12 ? 12 : 1;
    return posScore + mobility + diff * countWeight;
  }

  function minimax(b, current, depth, maxColor, alpha, beta, prevPassed) {
    const moves = getValidMoves(b, current);
    const opp = -current;
    if (moves.length === 0) {
      if (prevPassed) return terminalScore(b, maxColor);
      return minimax(b, opp, depth, maxColor, alpha, beta, true);
    }
    if (depth === 0) return evaluateBoard(b, maxColor);

    moves.sort((a, bMove) => WEIGHTS[bMove.r][bMove.c] - WEIGHTS[a.r][a.c]);

    if (current === maxColor) {
      let best = -Infinity;
      for (const m of moves) {
        const next = applyMove(b, m.r, m.c, current, m.flips);
        const val = minimax(next, opp, depth - 1, maxColor, alpha, beta, false);
        if (val > best) best = val;
        if (best > alpha) alpha = best;
        if (beta <= alpha) break;
      }
      return best;
    }

    let best = Infinity;
    for (const m of moves) {
      const next = applyMove(b, m.r, m.c, current, m.flips);
      const val = minimax(next, opp, depth - 1, maxColor, alpha, beta, false);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }

  function pickCpuMove(b, cpuColor, level) {
    const moves = getValidMoves(b, cpuColor);
    if (moves.length === 0) return null;
    if (level === 'easy') {
      return moves[Math.floor(Math.random() * moves.length)];
    }
    if (level === 'normal') {
      let bestVal = -Infinity;
      let bestMove = moves[0];
      for (const m of moves) {
        const next = applyMove(b, m.r, m.c, cpuColor, m.flips);
        const val = evaluateBoard(next, cpuColor) + (Math.random() * 14 - 7);
        if (val > bestVal) {
          bestVal = val;
          bestMove = m;
        }
      }
      return bestMove;
    }
    const { empty } = countPieces(b);
    const depth = empty <= 8 ? 8 : 4;
    moves.sort((a, bMove) => WEIGHTS[bMove.r][bMove.c] - WEIGHTS[a.r][a.c]);
    let bestVal = -Infinity;
    let bestMoves = [];
    for (const m of moves) {
      const next = applyMove(b, m.r, m.c, cpuColor, m.flips);
      const val = minimax(next, -cpuColor, depth - 1, cpuColor, -Infinity, Infinity, false);
      if (val > bestVal) {
        bestVal = val;
        bestMoves = [m];
      } else if (val === bestVal) {
        bestMoves.push(m);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  function loadStats() {
    const raw = storageGet(STATS_KEY, null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { wins: 0, losses: 0, draws: 0 };
    }
    return {
      wins: Math.max(0, Number(raw.wins) || 0),
      losses: Math.max(0, Number(raw.losses) || 0),
      draws: Math.max(0, Number(raw.draws) || 0),
    };
  }

  OS.registerApp({
    id: 'reversi',
    title: 'オセロ / リバーシ',
    description: '2人対戦と3段階の CPU 対戦に対応。ガイド表示・待った・成績記録つき',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="2.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="2.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="2.5"/><circle cx="8.5" cy="15.5" r="2.5"/></svg>',
    accent: 'linear-gradient(135deg, #059669, #0f172a)',
    width: 452,
    height: 620,
    minWidth: 360,
    minHeight: 480,
    order: 170,
    onOpen(body, ctx) {
      injectStyle();
      let closed = false;
      let mode = 'cpu'; // 'cpu' | 'pvp'
      let level = 'normal';
      let playerColor = BLACK;
      let showHints = true;
      let board = createInitialBoard();
      let turn = BLACK;
      let lastMove = null;
      let flippedKeys = new Set();
      let history = [];
      let ended = false;
      let statsRecorded = false;
      let passNote = '';
      let cpuTimer = null;

      body.innerHTML = `
        <div class="yrev-app">
          <div class="yrev-controls">
            <div class="yrev-group" role="group" aria-label="対戦モード">
              <button type="button" class="yrev-pill is-active" data-mode="cpu" aria-pressed="true">CPU 対戦</button>
              <button type="button" class="yrev-pill" data-mode="pvp" aria-pressed="false">2人対戦</button>
            </div>
            <button type="button" class="yrev-pill is-active" id="yrev-hint" aria-pressed="true">ガイド: オン</button>
          </div>

          <div class="yrev-subbar" id="yrev-cpu-bar">
            <div class="yrev-group" role="group" aria-label="CPUの強さ">
              ${Object.entries(LEVELS)
                .map(
                  ([id, label]) =>
                    `<button type="button" class="yrev-pill ${id === level ? 'is-active' : ''}" data-level="${id}" aria-pressed="${
                      id === level ? 'true' : 'false'
                    }">${label}</button>`
                )
                .join('')}
            </div>
            <div class="yrev-group" role="group" aria-label="手番選択">
              <button type="button" class="yrev-pill is-active" data-color="1" aria-pressed="true">先手（黒）</button>
              <button type="button" class="yrev-pill" data-color="-1" aria-pressed="false">後手（白）</button>
            </div>
          </div>

          <div class="yrev-hud">
            <div class="yrev-score" id="yrev-black-box">
              <span class="yrev-mini-disc is-black"></span>
              <span class="yrev-side-lbl" id="yrev-black-lbl">あなた</span>
              <strong id="yrev-black-cnt">2</strong>
            </div>
            <div class="yrev-status" id="yrev-status">黒の番</div>
            <div class="yrev-score is-right" id="yrev-white-box">
              <strong id="yrev-white-cnt">2</strong>
              <span class="yrev-side-lbl" id="yrev-white-lbl">CPU</span>
              <span class="yrev-mini-disc is-white"></span>
            </div>
          </div>

          <div class="yrev-board-wrap">
            <div class="yrev-board" id="yrev-board" role="grid" aria-label="オセロ盤"></div>
            <div class="yrev-overlay" id="yrev-overlay" hidden></div>
          </div>

          <div class="yrev-actions">
            <button type="button" class="yrev-btn" id="yrev-undo" disabled>↩ 待った</button>
            <button type="button" class="yrev-btn is-primary" id="yrev-new">新しい対局</button>
          </div>

          <div class="yrev-foot">
            <span id="yrev-stats"></span>
            <span id="yrev-moves-info"></span>
          </div>
        </div>
      `;

      const cpuBarEl = body.querySelector('#yrev-cpu-bar');
      const hintBtn = body.querySelector('#yrev-hint');
      const blackBox = body.querySelector('#yrev-black-box');
      const whiteBox = body.querySelector('#yrev-white-box');
      const blackLbl = body.querySelector('#yrev-black-lbl');
      const whiteLbl = body.querySelector('#yrev-white-lbl');
      const blackCntEl = body.querySelector('#yrev-black-cnt');
      const whiteCntEl = body.querySelector('#yrev-white-cnt');
      const statusEl = body.querySelector('#yrev-status');
      const boardEl = body.querySelector('#yrev-board');
      const overlayEl = body.querySelector('#yrev-overlay');
      const undoBtn = body.querySelector('#yrev-undo');
      const statsEl = body.querySelector('#yrev-stats');
      const movesInfoEl = body.querySelector('#yrev-moves-info');

      function cancelCpu() {
        if (cpuTimer !== null) {
          clearTimeout(cpuTimer);
          cpuTimer = null;
        }
      }

      function updateSideLabels() {
        if (mode === 'cpu') {
          blackLbl.textContent = playerColor === BLACK ? 'あなた' : 'CPU';
          whiteLbl.textContent = playerColor === WHITE ? 'あなた' : 'CPU';
        } else {
          blackLbl.textContent = '黒';
          whiteLbl.textContent = '白';
        }
      }

      function updateStatsLabel() {
        const s = loadStats();
        statsEl.textContent = mode === 'cpu' ? `対CPU戦績: ${s.wins}勝 ${s.losses}敗 ${s.draws}分` : '2人対戦モード';
      }

      function finishGame() {
        ended = true;
        passNote = '';
        cancelCpu();
        const { black, white } = countPieces(board);
        let title = '引き分け';
        if (black > white) title = '黒の勝ち！';
        else if (white > black) title = '白の勝ち！';

        if (mode === 'cpu') {
          if (black === white) {
            title = '引き分け！';
          } else if ((black > white && playerColor === BLACK) || (white > black && playerColor === WHITE)) {
            title = 'あなたの勝ち！';
          } else {
            title = 'CPU の勝ち';
          }

          if (!statsRecorded) {
            statsRecorded = true;
            const s = loadStats();
            if (black === white) s.draws += 1;
            else if ((black > white && playerColor === BLACK) || (white > black && playerColor === WHITE)) s.wins += 1;
            else s.losses += 1;
            storageSet(STATS_KEY, s);
            updateStatsLabel();
          }
        }

        overlayEl.innerHTML = `
          <h3>${title}</h3>
          <p>黒 ${black} − ${white} 白</p>
          <button type="button" class="yrev-btn is-primary" id="yrev-retry">もう一度対局</button>
        `;
        overlayEl.hidden = false;
        overlayEl.querySelector('#yrev-retry').addEventListener('click', newGame);
        statusEl.textContent = '対局終了';
      }

      function scheduleCpuMove() {
        cancelCpu();
        if (closed || ended || mode !== 'cpu' || turn === playerColor) return;
        statusEl.textContent = `${passNote}CPU 思考中...`;
        cpuTimer = setTimeout(() => {
          cpuTimer = null;
          if (closed || ended) return;
          const move = pickCpuMove(board, turn, level);
          if (move) {
            executeMove(move.r, move.c, move.flips);
          } else {
            advanceTurn();
          }
        }, level === 'hard' ? 260 : 360);
      }

      function advanceTurn() {
        const opp = -turn;
        if (countValidMoves(board, opp) > 0) {
          turn = opp;
          render();
          if (mode === 'cpu' && turn !== playerColor) scheduleCpuMove();
          return;
        }
        if (countValidMoves(board, turn) > 0) {
          const passedName = opp === BLACK ? '黒' : '白';
          passNote = `${passedName}パス → `;
          notifySafe('パス', `${passedName}は置ける場所がありません`);
          render();
          if (mode === 'cpu' && turn !== playerColor) scheduleCpuMove();
          return;
        }
        render();
        finishGame();
      }

      function executeMove(r, c, flips) {
        passNote = '';
        board = applyMove(board, r, c, turn, flips);
        lastMove = { r, c };
        flippedKeys = new Set(flips.map(([fr, fc]) => `${fr},${fc}`));
        flippedKeys.add(`${r},${c}`);
        advanceTurn();
      }

      function playHumanAt(r, c) {
        if (closed || ended || cpuTimer !== null) return;
        if (mode === 'cpu' && turn !== playerColor) return;
        const flips = getFlips(board, r, c, turn);
        if (flips.length === 0) return;
        history.push({ board: cloneBoard(board), turn, lastMove });
        executeMove(r, c, flips);
      }

      function render() {
        const { black, white } = countPieces(board);
        blackCntEl.textContent = String(black);
        whiteCntEl.textContent = String(white);
        blackBox.classList.toggle('is-turn', !ended && turn === BLACK);
        whiteBox.classList.toggle('is-turn', !ended && turn === WHITE);

        const isCpuTurn = mode === 'cpu' && turn !== playerColor;
        const validMoves = ended ? [] : getValidMoves(board, turn);
        const validMap = new Map(validMoves.map((m) => [`${m.r},${m.c}`, m]));

        if (!ended) {
          const baseLabel = isCpuTurn ? 'CPU の番' : turn === BLACK ? '黒の番' : '白の番';
          statusEl.textContent = `${passNote}${baseLabel}`;
        }
        movesInfoEl.textContent = ended ? '' : `置ける場所: ${validMoves.length}`;
        undoBtn.disabled = history.length === 0;

        boardEl.innerHTML = '';
        const frag = document.createDocumentFragment();
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const key = `${r},${c}`;
            const val = board[r][c];
            const moveInfo = !ended && !isCpuTurn ? validMap.get(key) : null;
            const isValid = Boolean(moveInfo);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `yrev-cell ${(r + c) % 2 === 1 ? 'is-alt' : ''} ${isValid ? 'is-valid' : ''}`;
            const coord = `${COL_LABELS[c]}${r + 1}`;
            const stateDesc =
              val === BLACK
                ? '黒'
                : val === WHITE
                  ? '白'
                  : isValid
                    ? `置ける（${moveInfo.flips.length}枚返し）`
                    : '空き';
            btn.setAttribute('aria-label', `${coord} ${stateDesc}`);
            if (isValid) {
              btn.title = `${coord}（${moveInfo.flips.length}枚返し）`;
              btn.addEventListener('click', () => playHumanAt(r, c));
            } else {
              btn.disabled = true;
            }

            if (val !== EMPTY) {
              const disc = document.createElement('span');
              disc.className = `yrev-disc ${val === BLACK ? 'is-black' : 'is-white'}`;
              if (flippedKeys.has(key)) disc.classList.add('is-pop');
              if (lastMove && lastMove.r === r && lastMove.c === c) disc.classList.add('is-last');
              btn.appendChild(disc);
            } else if (isValid && showHints) {
              const dot = document.createElement('span');
              dot.className = 'yrev-hint-dot';
              btn.appendChild(dot);
            }

            frag.appendChild(btn);
          }
        }
        boardEl.appendChild(frag);
        flippedKeys = new Set();
      }

      function newGame() {
        cancelCpu();
        board = createInitialBoard();
        turn = BLACK;
        lastMove = null;
        flippedKeys = new Set();
        history = [];
        ended = false;
        statsRecorded = false;
        passNote = '';
        overlayEl.hidden = true;
        cpuBarEl.hidden = mode !== 'cpu';
        updateSideLabels();
        updateStatsLabel();
        render();
        if (mode === 'cpu' && playerColor === WHITE) {
          scheduleCpuMove();
        }
      }

      body.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.mode;
          body.querySelectorAll('[data-mode]').forEach((b) => {
            const active = b.dataset.mode === mode;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          newGame();
        });
      });

      body.querySelectorAll('[data-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          level = btn.dataset.level;
          body.querySelectorAll('[data-level]').forEach((b) => {
            const active = b.dataset.level === level;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });

      body.querySelectorAll('[data-color]').forEach((btn) => {
        btn.addEventListener('click', () => {
          playerColor = Number(btn.dataset.color);
          body.querySelectorAll('[data-color]').forEach((b) => {
            const active = Number(b.dataset.color) === playerColor;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          newGame();
        });
      });

      hintBtn.addEventListener('click', () => {
        showHints = !showHints;
        hintBtn.classList.toggle('is-active', showHints);
        hintBtn.setAttribute('aria-pressed', showHints ? 'true' : 'false');
        hintBtn.textContent = `ガイド: ${showHints ? 'オン' : 'オフ'}`;
        render();
      });

      undoBtn.addEventListener('click', () => {
        cancelCpu();
        if (history.length === 0) return;
        const snap = history.pop();
        board = snap.board;
        turn = snap.turn;
        lastMove = snap.lastMove;
        flippedKeys = new Set();
        ended = false;
        passNote = '';
        overlayEl.hidden = true;
        render();
      });

      body.querySelector('#yrev-new').addEventListener('click', newGame);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          cancelCpu();
        });
      }

      newGame();
    },
  });
})();