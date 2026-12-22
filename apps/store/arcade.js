/* ===== YuitoOS Store App: Retro Arcade 3-in-1 ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'arcade';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'arcade_scores_data';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yarc-app, .yarc-app * {
        box-sizing: border-box;
      }
      .yarc-app [hidden] {
        display: none !important;
      }
      .yarc-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        outline: none;
        user-select: none;
      }
      /* トップバー */
      .yarc-top {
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
      .yarc-tabs {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .yarc-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 11px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .yarc-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yarc-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .yarc-btn:focus-visible {
        outline: 2px solid var(--accent-cyan, #06b6d4);
        outline-offset: 2px;
      }
      .yarc-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yarc-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #8b5cf6, #ec4899);
        color: #fff;
      }
      .yarc-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yarc-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* ステージ全体 */
      .yarc-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px;
        display: flex;
        justify-content: center;
        align-items: flex-start;
      }
      .yarc-panel {
        width: 100%;
        max-width: 700px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      /* スコアバー */
      .yarc-hud {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding: 8px 11px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
      }
      .yarc-stats {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .yarc-stat {
        display: flex;
        flex-direction: column;
        padding: 3px 9px;
        border-radius: 8px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        min-width: 72px;
      }
      .yarc-stat-lbl {
        font-size: 9.5px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.04em;
      }
      .yarc-stat-val {
        font-size: 15px;
        font-weight: 900;
      }
      .yarc-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      /* ===== 2048 ===== */
      .yarc-2048-wrap {
        display: flex;
        gap: 16px;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
      }
      .yarc-2048-board {
        position: relative;
        width: min(344px, 100%);
        aspect-ratio: 1 / 1;
        padding: 10px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid var(--border);
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        grid-template-rows: repeat(4, 1fr);
        gap: 10px;
        touch-action: none;
      }
      [data-theme="light"] .yarc-2048-board {
        background: #cbd5e1;
      }
      .yarc-2048-cell {
        border-radius: 10px;
        background: rgba(148, 163, 184, 0.16);
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 26px;
        font-weight: 900;
        color: #fff;
        transition: transform 0.09s ease, background 0.12s ease;
      }
      [data-theme="light"] .yarc-2048-cell.is-empty {
        background: rgba(255, 255, 255, 0.55);
      }
      .yarc-2048-cell.is-sm { font-size: 21px; }
      .yarc-2048-cell.is-xs { font-size: 17px; }
      .yarc-2048-cell.is-xxs { font-size: 14px; }
      .yarc-overlay {
        position: absolute;
        inset: 0;
        border-radius: 12px;
        background: rgba(2, 6, 23, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #f8fafc;
        text-align: center;
        padding: 16px;
        z-index: 4;
      }
      .yarc-dpad {
        display: grid;
        grid-template-columns: repeat(3, 44px);
        grid-template-rows: repeat(3, 40px);
        gap: 5px;
      }
      .yarc-side-box {
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: center;
        padding: 12px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        min-width: 176px;
      }
      /* ===== テトリス ===== */
      .yarc-tet-wrap {
        display: flex;
        gap: 16px;
        justify-content: center;
        align-items: flex-start;
        flex-wrap: wrap;
      }
      .yarc-canvas-box {
        position: relative;
        max-width: 100%;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid var(--border);
        background: #090d1a;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.34);
      }
      .yarc-canvas-box canvas {
        display: block;
        max-width: 100%;
        height: auto;
      }
      .yarc-tet-side {
        width: 176px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yarc-next-card {
        padding: 10px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .yarc-mini-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5px;
        width: 100%;
      }
      /* ===== ブロック崩し ===== */
      .yarc-brk-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        width: 100%;
      }
      .yarc-brk-canvas {
        touch-action: none;
      }
      .yarc-hint {
        font-size: 11px;
        color: var(--text-muted);
        text-align: center;
        line-height: 1.5;
      }
    `;
    document.head.appendChild(style);
  }

  const TILE_STYLE = {
    2: { bg: '#334155', fg: '#f8fafc' },
    4: { bg: '#475569', fg: '#f8fafc' },
    8: { bg: '#f97316', fg: '#ffffff' },
    16: { bg: '#ea580c', fg: '#ffffff' },
    32: { bg: '#ef4444', fg: '#ffffff' },
    64: { bg: '#dc2626', fg: '#ffffff' },
    128: { bg: '#eab308', fg: '#0f172a' },
    256: { bg: '#facc15', fg: '#0f172a' },
    512: { bg: '#10b981', fg: '#ffffff' },
    1024: { bg: '#06b6d4', fg: '#ffffff' },
    2048: { bg: '#8b5cf6', fg: '#ffffff' },
  };

  const TET_PIECES = [
    { id: 'I', color: '#22d3ee', shape: [[1, 1, 1, 1]] },
    { id: 'O', color: '#facc15', shape: [[1, 1], [1, 1]] },
    { id: 'T', color: '#a855f7', shape: [[0, 1, 0], [1, 1, 1]] },
    { id: 'S', color: '#22c55e', shape: [[0, 1, 1], [1, 1, 0]] },
    { id: 'Z', color: '#ef4444', shape: [[1, 1, 0], [0, 1, 1]] },
    { id: 'J', color: '#3b82f6', shape: [[1, 0, 0], [1, 1, 1]] },
    { id: 'L', color: '#f97316', shape: [[0, 0, 1], [1, 1, 1]] },
  ];

  const BRICK_COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#a855f7'];

  function clamp(val, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(val, min, max);
    }
    return Math.min(max, Math.max(min, val));
  }

  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function fillRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
    ctx.fill();
  }

  function safeScore(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function loadBestScores() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    return {
      g2048: safeScore(raw && raw.g2048),
      tetris: safeScore(raw && raw.tetris),
      breakout: safeScore(raw && raw.breakout),
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'アーケードゲーム集',
    description: '2048・テトリス・ブロック崩しの3in1ミニゲーム集（ハイスコア保存・効果音付き）',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="3"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    width: 780,
    height: 620,
    minWidth: 520,
    minHeight: 480,
    order: 340,
    onOpen(body, ctx) {
      injectStyle();

      const best = loadBestScores();
      let activeGame = 'g2048'; // 'g2048' | 'tetris' | 'breakout'
      let sfxEnabled = true;
      let audioCtx = null;

      function saveBest(key, score) {
        const clean = safeScore(score);
        if (clean > best[key]) {
          best[key] = clean;
          try {
            OS.storage?.set(STORAGE_KEY, best);
          } catch {
            // ignore storage errors
          }
          return true;
        }
        return false;
      }

      function playTone(freq, dur = 0.06, type = 'triangle', gainVal = 0.07) {
        if (!sfxEnabled) return;
        if (OS.state && OS.state.muted) return;
        const volScale =
          OS.state && typeof OS.state.volume === 'number'
            ? clamp(OS.state.volume / 100, 0, 1)
            : 1;
        if (volScale <= 0) return;

        try {
          if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (typeof AC !== 'function') return;
            audioCtx = new AC();
          }
          if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(Math.max(0.0002, gainVal * volScale), now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          osc.connect(g);
          g.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.01);
        } catch {
          // ignore audio failure
        }
      }

      body.innerHTML = `
        <div class="yarc-app" tabindex="0">
          <header class="yarc-top">
            <div class="yarc-tabs" role="tablist" aria-label="ゲーム選択">
              <button type="button" class="yarc-btn is-active" data-game="g2048" role="tab" aria-selected="true">🔢 2048</button>
              <button type="button" class="yarc-btn" data-game="tetris" role="tab" aria-selected="false">🧱 テトリス</button>
              <button type="button" class="yarc-btn" data-game="breakout" role="tab" aria-selected="false">🏓 ブロック崩し</button>
            </div>
            <button type="button" class="yarc-btn" id="yarc-sfx-btn" aria-pressed="true">🔊 効果音 ON</button>
          </header>

          <main class="yarc-main">
            <!-- ===== 1. 2048 ===== -->
            <section class="yarc-panel" id="yarc-p-g2048">
              <div class="yarc-hud">
                <div class="yarc-stats">
                  <div class="yarc-stat"><span class="yarc-stat-lbl">SCORE</span><span class="yarc-stat-val yarc-mono" id="y2048-score">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">BEST</span><span class="yarc-stat-val yarc-mono" id="y2048-best">0</span></div>
                </div>
                <div class="yarc-actions">
                  <button type="button" class="yarc-btn" id="y2048-undo" disabled>↩ 1手戻す</button>
                  <button type="button" class="yarc-btn is-primary" id="y2048-new">リスタート</button>
                </div>
              </div>

              <div class="yarc-2048-wrap">
                <div class="yarc-2048-board" id="y2048-board">
                  <div class="yarc-overlay" id="y2048-ov" hidden>
                    <strong style="font-size:20px" id="y2048-ov-title">GAME OVER</strong>
                    <span style="font-size:12px;color:#cbd5e1" id="y2048-ov-sub"></span>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
                      <button type="button" class="yarc-btn" id="y2048-keep" hidden>続けて遊ぶ</button>
                      <button type="button" class="yarc-btn is-primary" id="y2048-retry">もう一度</button>
                    </div>
                  </div>
                </div>

                <div class="yarc-side-box">
                  <strong style="font-size:11.5px;color:var(--text-muted)">操作パッド</strong>
                  <div class="yarc-dpad">
                    <span></span>
                    <button type="button" class="yarc-btn" data-dir="up" aria-label="上">▲</button>
                    <span></span>
                    <button type="button" class="yarc-btn" data-dir="left" aria-label="左">◀</button>
                    <button type="button" class="yarc-btn" data-dir="down" aria-label="下">▼</button>
                    <button type="button" class="yarc-btn" data-dir="right" aria-label="右">▶</button>
                  </div>
                  <div class="yarc-hint">矢印キー / WASD / ドラッグ<br>同じ数字を合体して 2048 を目指そう</div>
                </div>
              </div>
            </section>

            <!-- ===== 2. テトリス ===== -->
            <section class="yarc-panel" id="yarc-p-tetris" hidden>
              <div class="yarc-hud">
                <div class="yarc-stats">
                  <div class="yarc-stat"><span class="yarc-stat-lbl">SCORE</span><span class="yarc-stat-val yarc-mono" id="ytet-score">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">BEST</span><span class="yarc-stat-val yarc-mono" id="ytet-best">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">LINES</span><span class="yarc-stat-val yarc-mono" id="ytet-lines">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">LEVEL</span><span class="yarc-stat-val yarc-mono" id="ytet-lv">1</span></div>
                </div>
                <div class="yarc-actions">
                  <button type="button" class="yarc-btn" id="ytet-pause" disabled>⏸ 一時停止</button>
                  <button type="button" class="yarc-btn is-primary" id="ytet-start">スタート</button>
                </div>
              </div>

              <div class="yarc-tet-wrap">
                <div class="yarc-canvas-box">
                  <canvas id="ytet-canvas" width="220" height="440"></canvas>
                  <div class="yarc-overlay" id="ytet-ov">
                    <strong style="font-size:18px" id="ytet-ov-title">TETRIS</strong>
                    <span style="font-size:11.5px;color:#cbd5e1" id="ytet-ov-sub">スペースで即落下 / ↑で回転</span>
                    <button type="button" class="yarc-btn is-primary" id="ytet-ov-btn">ゲーム開始</button>
                  </div>
                </div>

                <div class="yarc-tet-side">
                  <div class="yarc-next-card">
                    <span style="font-size:10.5px;font-weight:800;color:var(--text-muted)">NEXT</span>
                    <canvas id="ytet-next" width="104" height="72"></canvas>
                  </div>
                  <div class="yarc-next-card">
                    <span style="font-size:10.5px;font-weight:800;color:var(--text-muted)">クリック操作</span>
                    <div class="yarc-mini-grid">
                      <button type="button" class="yarc-btn" data-tet="left" aria-label="左移動">◀</button>
                      <button type="button" class="yarc-btn" data-tet="rot" aria-label="回転">↻</button>
                      <button type="button" class="yarc-btn" data-tet="right" aria-label="右移動">▶</button>
                      <button type="button" class="yarc-btn" data-tet="down" aria-label="1段下げる">▼</button>
                      <button type="button" class="yarc-btn is-primary" style="grid-column:span 2" data-tet="drop">⬇ 落下</button>
                    </div>
                  </div>
                  <div class="yarc-hint">← → 移動 ｜ ↑ 回転<br>↓ 加速 ｜ Space 即落下 ｜ P 停止</div>
                </div>
              </div>
            </section>

            <!-- ===== 3. ブロック崩し ===== -->
            <section class="yarc-panel" id="yarc-p-breakout" hidden>
              <div class="yarc-hud">
                <div class="yarc-stats">
                  <div class="yarc-stat"><span class="yarc-stat-lbl">SCORE</span><span class="yarc-stat-val yarc-mono" id="ybrk-score">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">BEST</span><span class="yarc-stat-val yarc-mono" id="ybrk-best">0</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">STAGE</span><span class="yarc-stat-val yarc-mono" id="ybrk-stage">1</span></div>
                  <div class="yarc-stat"><span class="yarc-stat-lbl">LIVES</span><span class="yarc-stat-val yarc-mono" id="ybrk-lives">♥♥♥</span></div>
                </div>
                <div class="yarc-actions">
                  <button type="button" class="yarc-btn" id="ybrk-pause" disabled>⏸ 一時停止</button>
                  <button type="button" class="yarc-btn is-primary" id="ybrk-start">スタート</button>
                </div>
              </div>

              <div class="yarc-brk-wrap">
                <div class="yarc-canvas-box">
                  <canvas id="ybrk-canvas" class="yarc-brk-canvas" width="560" height="390"></canvas>
                  <div class="yarc-overlay" id="ybrk-ov">
                    <strong style="font-size:19px" id="ybrk-ov-title">BREAKOUT</strong>
                    <span style="font-size:12px;color:#cbd5e1" id="ybrk-ov-sub">マウス移動または ← → キーでパドル操作</span>
                    <button type="button" class="yarc-btn is-primary" id="ybrk-ov-btn">ゲーム開始</button>
                  </div>
                </div>
                <div class="yarc-hint">キャンバス上でマウス／タッチを動かすとパドルが追従します ｜ P: 一時停止</div>
              </div>
            </section>
          </main>
        </div>
      `;

      const appRoot = body.querySelector('.yarc-app');
      const sfxBtn = body.querySelector('#yarc-sfx-btn');

      function focusApp() {
        try {
          appRoot.focus({ preventScroll: true });
        } catch {
          appRoot.focus();
        }
      }

      // ================================================================
      // 1. 2048 ロジック
      // ================================================================
      const g2048BoardEl = body.querySelector('#y2048-board');
      const g2048ScoreEl = body.querySelector('#y2048-score');
      const g2048BestEl = body.querySelector('#y2048-best');
      const g2048UndoBtn = body.querySelector('#y2048-undo');
      const g2048OvEl = body.querySelector('#y2048-ov');
      const g2048OvTitle = body.querySelector('#y2048-ov-title');
      const g2048OvSub = body.querySelector('#y2048-ov-sub');
      const g2048KeepBtn = body.querySelector('#y2048-keep');

      const g2048 = {
        grid: Array(16).fill(0),
        score: 0,
        history: [],
        wonShown: false,
        over: false,
        newBest: false,
      };

      const g2048Cells = [];
      for (let i = 0; i < 16; i++) {
        const d = document.createElement('div');
        d.className = 'yarc-2048-cell is-empty';
        g2048BoardEl.appendChild(d);
        g2048Cells.push(d);
      }

      function spawn2048Tile() {
        const empty = [];
        for (let i = 0; i < 16; i++) if (g2048.grid[i] === 0) empty.push(i);
        if (empty.length === 0) return;
        const idx = empty[Math.floor(Math.random() * empty.length)];
        g2048.grid[idx] = Math.random() < 0.9 ? 2 : 4;
      }

      function canMove2048() {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const v = g2048.grid[r * 4 + c];
            if (v === 0) return true;
            if (c < 3 && g2048.grid[r * 4 + c + 1] === v) return true;
            if (r < 3 && g2048.grid[(r + 1) * 4 + c] === v) return true;
          }
        }
        return false;
      }

      function render2048() {
        g2048ScoreEl.textContent = String(g2048.score);
        g2048BestEl.textContent = String(best.g2048);
        g2048UndoBtn.disabled = g2048.history.length === 0;

        for (let i = 0; i < 16; i++) {
          const v = g2048.grid[i];
          const el = g2048Cells[i];
          el.textContent = v ? String(v) : '';
          el.className = 'yarc-2048-cell';
          if (!v) {
            el.classList.add('is-empty');
            el.style.background = '';
            el.style.color = '';
          } else {
            const st = TILE_STYLE[v] || { bg: '#ec4899', fg: '#ffffff' };
            el.style.background = st.bg;
            el.style.color = st.fg;
            if (v >= 16384) el.classList.add('is-xxs');
            else if (v >= 1024) el.classList.add('is-xs');
            else if (v >= 128) el.classList.add('is-sm');
          }
        }
      }

      function reset2048() {
        g2048.grid = Array(16).fill(0);
        g2048.score = 0;
        g2048.history = [];
        g2048.wonShown = false;
        g2048.over = false;
        g2048.newBest = false;
        g2048OvEl.hidden = true;
        spawn2048Tile();
        spawn2048Tile();
        render2048();
      }

      function slideLine2048(line) {
        const nums = line.filter((v) => v !== 0);
        let gained = 0;
        const out = [];
        for (let i = 0; i < nums.length; i++) {
          if (nums[i] === nums[i + 1]) {
            const merged = nums[i] * 2;
            out.push(merged);
            gained += merged;
            i++;
          } else {
            out.push(nums[i]);
          }
        }
        while (out.length < 4) out.push(0);
        return { out, gained };
      }

      function move2048(dir) {
        if (g2048.over || !g2048OvEl.hidden) return;
        const prevGrid = [...g2048.grid];
        const prevScore = g2048.score;
        const prevWonShown = g2048.wonShown;
        let gainedTotal = 0;

        for (let i = 0; i < 4; i++) {
          const idxs = [];
          for (let j = 0; j < 4; j++) {
            if (dir === 'left') idxs.push(i * 4 + j);
            else if (dir === 'right') idxs.push(i * 4 + (3 - j));
            else if (dir === 'up') idxs.push(j * 4 + i);
            else if (dir === 'down') idxs.push((3 - j) * 4 + i);
          }
          const line = idxs.map((k) => g2048.grid[k]);
          const { out, gained } = slideLine2048(line);
          gainedTotal += gained;
          idxs.forEach((k, p) => {
            g2048.grid[k] = out[p];
          });
        }

        const changed = prevGrid.some((v, idx) => v !== g2048.grid[idx]);
        if (!changed) return;

        g2048.history.push({ grid: prevGrid, score: prevScore, wonShown: prevWonShown });
        if (g2048.history.length > 20) g2048.history.shift();
        g2048.score += gainedTotal;
        if (saveBest('g2048', g2048.score)) g2048.newBest = true;
        spawn2048Tile();
        playTone(gainedTotal > 0 ? 480 : 240, 0.055, 'triangle', 0.06);
        render2048();

        if (!g2048.wonShown && g2048.grid.includes(2048)) {
          g2048.wonShown = true;
          g2048OvTitle.textContent = '🎉 2048 達成！';
          g2048OvSub.textContent = `スコア: ${g2048.score}${g2048.newBest ? '（NEW BEST!）' : ''}`;
          g2048KeepBtn.hidden = false;
          g2048OvEl.hidden = false;
          playTone(880, 0.18, 'sine', 0.09);
        } else if (!canMove2048()) {
          g2048.over = true;
          g2048OvTitle.textContent = 'GAME OVER';
          g2048OvSub.textContent = `最終スコア: ${g2048.score}${g2048.newBest ? '（NEW BEST!）' : ''}`;
          g2048KeepBtn.hidden = true;
          g2048OvEl.hidden = false;
          playTone(160, 0.22, 'sawtooth', 0.06);
        }
      }

      body.querySelector('#y2048-new').addEventListener('click', () => {
        reset2048();
        focusApp();
      });
      body.querySelector('#y2048-retry').addEventListener('click', () => {
        reset2048();
        focusApp();
      });
      g2048KeepBtn.addEventListener('click', () => {
        g2048OvEl.hidden = true;
        focusApp();
      });
      g2048UndoBtn.addEventListener('click', () => {
        const last = g2048.history.pop();
        if (!last) return;
        g2048.grid = last.grid;
        g2048.score = last.score;
        g2048.wonShown = Boolean(last.wonShown);
        g2048.over = false;
        g2048OvEl.hidden = true;
        render2048();
        focusApp();
      });
      body.querySelectorAll('[data-dir]').forEach((b) => {
        b.addEventListener('click', () => {
          move2048(b.dataset.dir);
          focusApp();
        });
      });

      // スワイプ / ドラッグ操作（2048）
      let swipeStart = null;
      g2048BoardEl.addEventListener('pointerdown', (e) => {
        if (!g2048OvEl.hidden || e.target.closest('.yarc-overlay')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
        try {
          g2048BoardEl.setPointerCapture?.(e.pointerId);
        } catch {
          // ignore
        }
      });
      g2048BoardEl.addEventListener('pointerup', (e) => {
        if (!swipeStart || e.pointerId !== swipeStart.id) return;
        const dx = e.clientX - swipeStart.x;
        const dy = e.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.hypot(dx, dy) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? 'right' : 'left');
        else move2048(dy > 0 ? 'down' : 'up');
      });
      g2048BoardEl.addEventListener('pointercancel', (e) => {
        if (swipeStart && e.pointerId === swipeStart.id) swipeStart = null;
      });

      // ================================================================
      // 2. テトリス ロジック
      // ================================================================
      const TET_COLS = 10;
      const TET_ROWS = 20;
      const TET_CELL = 22;
      const tetCv = body.querySelector('#ytet-canvas');
      const tetCtx = tetCv.getContext('2d');
      const tetNextCv = body.querySelector('#ytet-next');
      const tetNextCtx = tetNextCv.getContext('2d');
      const tetScoreEl = body.querySelector('#ytet-score');
      const tetBestEl = body.querySelector('#ytet-best');
      const tetLinesEl = body.querySelector('#ytet-lines');
      const tetLvEl = body.querySelector('#ytet-lv');
      const tetPauseBtn = body.querySelector('#ytet-pause');
      const tetStartBtn = body.querySelector('#ytet-start');
      const tetOvEl = body.querySelector('#ytet-ov');
      const tetOvTitle = body.querySelector('#ytet-ov-title');
      const tetOvSub = body.querySelector('#ytet-ov-sub');
      const tetOvBtn = body.querySelector('#ytet-ov-btn');

      const tet = {
        board: [],
        bag: [],
        cur: null,
        next: null,
        score: 0,
        lines: 0,
        level: 1,
        running: false,
        paused: false,
        over: false,
        newBest: false,
        dropAcc: 0,
      };

      function emptyTetBoard() {
        return Array.from({ length: TET_ROWS }, () => Array(TET_COLS).fill(null));
      }

      function pullTetPiece() {
        if (tet.bag.length === 0) {
          tet.bag = shuffleArray(TET_PIECES);
        }
        const tpl = tet.bag.pop();
        return {
          id: tpl.id,
          color: tpl.color,
          shape: tpl.shape.map((r) => [...r]),
          x: Math.floor((TET_COLS - tpl.shape[0].length) / 2),
          y: 0,
        };
      }

      function rotateMatrix(mat) {
        const rows = mat.length;
        const cols = mat[0].length;
        const out = Array.from({ length: cols }, () => Array(rows).fill(0));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            out[c][rows - 1 - r] = mat[r][c];
          }
        }
        return out;
      }

      function tetCollides(shape, ox, oy) {
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const nx = ox + c;
            const ny = oy + r;
            if (nx < 0 || nx >= TET_COLS || ny >= TET_ROWS) return true;
            if (ny >= 0 && tet.board[ny][nx]) return true;
          }
        }
        return false;
      }

      function updateTetHud() {
        tetScoreEl.textContent = String(tet.score);
        tetBestEl.textContent = String(best.tetris);
        tetLinesEl.textContent = String(tet.lines);
        tetLvEl.textContent = String(tet.level);
        tetPauseBtn.disabled = !tet.running;
        tetPauseBtn.textContent = tet.paused ? '▶ 再開' : '⏸ 一時停止';
        tetStartBtn.textContent = tet.running ? 'リスタート' : 'スタート';
      }

      function drawTetNext() {
        tetNextCtx.clearRect(0, 0, tetNextCv.width, tetNextCv.height);
        if (!tet.next) return;
        const s = tet.next.shape;
        const sz = 18;
        const offX = Math.floor((tetNextCv.width - s[0].length * sz) / 2);
        const offY = Math.floor((tetNextCv.height - s.length * sz) / 2);
        s.forEach((row, r) => {
          row.forEach((v, c) => {
            if (!v) return;
            tetNextCtx.fillStyle = tet.next.color;
            tetNextCtx.fillRect(offX + c * sz + 1, offY + r * sz + 1, sz - 2, sz - 2);
            tetNextCtx.fillStyle = 'rgba(255,255,255,0.22)';
            tetNextCtx.fillRect(offX + c * sz + 1, offY + r * sz + 1, sz - 2, 3);
          });
        });
      }

      function drawTet() {
        tetCtx.fillStyle = '#090d1a';
        tetCtx.fillRect(0, 0, tetCv.width, tetCv.height);

        // グリッド線
        tetCtx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
        tetCtx.lineWidth = 1;
        for (let x = 1; x < TET_COLS; x++) {
          tetCtx.beginPath();
          tetCtx.moveTo(x * TET_CELL, 0);
          tetCtx.lineTo(x * TET_CELL, tetCv.height);
          tetCtx.stroke();
        }
        for (let y = 1; y < TET_ROWS; y++) {
          tetCtx.beginPath();
          tetCtx.moveTo(0, y * TET_CELL);
          tetCtx.lineTo(tetCv.width, y * TET_CELL);
          tetCtx.stroke();
        }

        const drawBlock = (x, y, col, alpha = 1) => {
          if (y < 0) return;
          tetCtx.save();
          tetCtx.globalAlpha = alpha;
          tetCtx.fillStyle = col;
          tetCtx.fillRect(x * TET_CELL + 1, y * TET_CELL + 1, TET_CELL - 2, TET_CELL - 2);
          tetCtx.fillStyle = 'rgba(255,255,255,0.22)';
          tetCtx.fillRect(x * TET_CELL + 1, y * TET_CELL + 1, TET_CELL - 2, 4);
          tetCtx.restore();
        };

        // 固定ブロック
        for (let r = 0; r < TET_ROWS; r++) {
          for (let c = 0; c < TET_COLS; c++) {
            if (tet.board[r][c]) drawBlock(c, r, tet.board[r][c]);
          }
        }

        if (tet.cur) {
          // ゴースト位置
          let gy = tet.cur.y;
          while (!tetCollides(tet.cur.shape, tet.cur.x, gy + 1)) gy++;
          tet.cur.shape.forEach((row, r) => {
            row.forEach((v, c) => {
              if (v) drawBlock(tet.cur.x + c, gy + r, tet.cur.color, 0.2);
            });
          });
          // 現在ミノ
          tet.cur.shape.forEach((row, r) => {
            row.forEach((v, c) => {
              if (v) drawBlock(tet.cur.x + c, tet.cur.y + r, tet.cur.color, 1);
            });
          });
        }
      }

      function lockTetPiece() {
        const p = tet.cur;
        p.shape.forEach((row, r) => {
          row.forEach((v, c) => {
            if (v && p.y + r >= 0) tet.board[p.y + r][p.x + c] = p.color;
          });
        });

        let cleared = 0;
        for (let r = TET_ROWS - 1; r >= 0; r--) {
          if (tet.board[r].every(Boolean)) {
            tet.board.splice(r, 1);
            tet.board.unshift(Array(TET_COLS).fill(null));
            cleared++;
            r++;
          }
        }

        if (cleared > 0) {
          const pts = [0, 100, 300, 500, 800][cleared] || 1000;
          tet.score += pts * tet.level;
          tet.lines += cleared;
          tet.level = Math.floor(tet.lines / 10) + 1;
          if (saveBest('tetris', tet.score)) tet.newBest = true;
          playTone(cleared >= 4 ? 880 : 620, 0.12, 'square', 0.05);
        } else {
          playTone(190, 0.04, 'triangle', 0.05);
        }

        tet.cur = tet.next;
        tet.next = pullTetPiece();
        tet.dropAcc = 0;
        drawTetNext();

        if (tetCollides(tet.cur.shape, tet.cur.x, tet.cur.y)) {
          tet.running = false;
          tet.over = true;
          tetOvTitle.textContent = 'GAME OVER';
          tetOvSub.textContent = `スコア: ${tet.score} / ${tet.lines} ライン${tet.newBest ? '（NEW BEST!）' : ''}`;
          tetOvBtn.textContent = 'もう一度';
          tetOvEl.hidden = false;
          playTone(140, 0.25, 'sawtooth', 0.06);
        }
        updateTetHud();
      }

      function tetMove(dx, dy, isManualDown = false) {
        if (!tet.running || tet.paused || !tet.cur) return false;
        if (!tetCollides(tet.cur.shape, tet.cur.x + dx, tet.cur.y + dy)) {
          tet.cur.x += dx;
          tet.cur.y += dy;
          if (isManualDown) tet.dropAcc = 0;
          drawTet();
          return true;
        }
        if (dy > 0) {
          lockTetPiece();
          drawTet();
        }
        return false;
      }

      function tetRotate() {
        if (!tet.running || tet.paused || !tet.cur) return;
        if (tet.cur.id === 'O') return;
        const rot = rotateMatrix(tet.cur.shape);
        for (const kick of [0, -1, 1, -2, 2]) {
          if (!tetCollides(rot, tet.cur.x + kick, tet.cur.y)) {
            tet.cur.shape = rot;
            tet.cur.x += kick;
            playTone(360, 0.04, 'triangle', 0.05);
            drawTet();
            return;
          }
        }
      }

      function tetHardDrop() {
        if (!tet.running || tet.paused || !tet.cur) return;
        let dropped = 0;
        while (!tetCollides(tet.cur.shape, tet.cur.x, tet.cur.y + 1)) {
          tet.cur.y++;
          dropped++;
        }
        tet.score += dropped * 2;
        if (saveBest('tetris', tet.score)) tet.newBest = true;
        lockTetPiece();
        drawTet();
      }

      function startTetris() {
        tet.board = emptyTetBoard();
        tet.bag = [];
        tet.score = 0;
        tet.lines = 0;
        tet.level = 1;
        tet.cur = pullTetPiece();
        tet.next = pullTetPiece();
        tet.running = true;
        tet.paused = false;
        tet.over = false;
        tet.newBest = false;
        tet.dropAcc = 0;
        tetOvEl.hidden = true;
        updateTetHud();
        drawTetNext();
        drawTet();
        focusApp();
      }

      function toggleTetPause(forcePause = null) {
        if (!tet.running) return;
        tet.paused = forcePause !== null ? forcePause : !tet.paused;
        if (tet.paused) {
          tetOvTitle.textContent = 'PAUSED';
          tetOvSub.textContent = '再開ボタンまたは P キーで続行';
          tetOvBtn.textContent = '再開';
          tetOvEl.hidden = false;
        } else {
          tet.dropAcc = 0;
          tetOvEl.hidden = true;
        }
        updateTetHud();
      }

      tetStartBtn.addEventListener('click', startTetris);
      tetPauseBtn.addEventListener('click', () => {
        toggleTetPause();
        focusApp();
      });
      tetOvBtn.addEventListener('click', () => {
        if (tet.running && tet.paused) toggleTetPause(false);
        else startTetris();
        focusApp();
      });
      body.querySelectorAll('[data-tet]').forEach((b) => {
        b.addEventListener('click', () => {
          const act = b.dataset.tet;
          if (act === 'left') tetMove(-1, 0);
          else if (act === 'right') tetMove(1, 0);
          else if (act === 'down') tetMove(0, 1, true);
          else if (act === 'rot') tetRotate();
          else if (act === 'drop') tetHardDrop();
          focusApp();
        });
      });

      // ================================================================
      // 3. ブロック崩し ロジック
      // ================================================================
      const brkCv = body.querySelector('#ybrk-canvas');
      const brkCtx = brkCv.getContext('2d');
      const brkScoreEl = body.querySelector('#ybrk-score');
      const brkBestEl = body.querySelector('#ybrk-best');
      const brkStageEl = body.querySelector('#ybrk-stage');
      const brkLivesEl = body.querySelector('#ybrk-lives');
      const brkPauseBtn = body.querySelector('#ybrk-pause');
      const brkStartBtn = body.querySelector('#ybrk-start');
      const brkOvEl = body.querySelector('#ybrk-ov');
      const brkOvTitle = body.querySelector('#ybrk-ov-title');
      const brkOvSub = body.querySelector('#ybrk-ov-sub');
      const brkOvBtn = body.querySelector('#ybrk-ov-btn');

      const brk = {
        W: brkCv.width,
        H: brkCv.height,
        paddleW: 96,
        paddleH: 12,
        paddleX: 232,
        ballX: 280,
        ballY: 340,
        vx: 220,
        vy: -240,
        ballR: 7,
        bricks: [],
        score: 0,
        stage: 1,
        lives: 3,
        running: false,
        paused: false,
        newBest: false,
        serveTimer: 0,
        keys: { left: false, right: false },
      };

      function clearBrkKeys() {
        brk.keys.left = false;
        brk.keys.right = false;
      }

      function buildBricks(stage) {
        const rows = Math.min(6, 4 + Math.floor((stage - 1) / 2));
        const cols = 9;
        const padX = 24;
        const padTop = 42;
        const gap = 6;
        const bw = (brk.W - padX * 2 - gap * (cols - 1)) / cols;
        const bh = 20;
        brk.bricks = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const hp = stage >= 2 && r === 0 ? 2 : 1;
            brk.bricks.push({
              x: padX + c * (bw + gap),
              y: padTop + r * (bh + gap),
              w: bw,
              h: bh,
              hp,
              color: BRICK_COLORS[r % BRICK_COLORS.length],
            });
          }
        }
      }

      function resetBall(stage, serveDelay = 0.75) {
        brk.paddleX = (brk.W - brk.paddleW) / 2;
        brk.ballX = brk.paddleX + brk.paddleW / 2;
        brk.ballY = brk.H - 26 - brk.ballR - 2;
        const speed = 290 + (stage - 1) * 32;
        const angle = -Math.PI / 2 + (Math.random() * 0.7 - 0.35);
        brk.vx = Math.cos(angle) * speed;
        brk.vy = Math.sin(angle) * speed;
        brk.serveTimer = serveDelay;
      }

      function updateBrkHud() {
        brkScoreEl.textContent = String(brk.score);
        brkBestEl.textContent = String(best.breakout);
        brkStageEl.textContent = String(brk.stage);
        brkLivesEl.textContent = '♥'.repeat(Math.max(0, brk.lives)) || '—';
        brkPauseBtn.disabled = !brk.running;
        brkPauseBtn.textContent = brk.paused ? '▶ 再開' : '⏸ 一時停止';
        brkStartBtn.textContent = brk.running ? 'リスタート' : 'スタート';
      }

      function drawBreakout() {
        brkCtx.fillStyle = '#090d1a';
        brkCtx.fillRect(0, 0, brk.W, brk.H);

        // ブロック
        brk.bricks.forEach((b) => {
          if (b.hp <= 0) return;
          brkCtx.fillStyle = b.color;
          brkCtx.fillRect(b.x, b.y, b.w, b.h);
          brkCtx.fillStyle = b.hp > 1 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.2)';
          brkCtx.fillRect(b.x, b.y, b.w, 4);
          if (b.hp > 1) {
            brkCtx.strokeStyle = '#ffffff';
            brkCtx.lineWidth = 1.5;
            brkCtx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
          }
        });

        // パドル
        const py = brk.H - 26;
        const grad = brkCtx.createLinearGradient(brk.paddleX, py, brk.paddleX + brk.paddleW, py);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(1, '#818cf8');
        brkCtx.fillStyle = grad;
        fillRoundedRect(brkCtx, brk.paddleX, py, brk.paddleW, brk.paddleH, 6);

        // ボール
        brkCtx.fillStyle = '#f8fafc';
        brkCtx.beginPath();
        brkCtx.arc(brk.ballX, brk.ballY, brk.ballR, 0, Math.PI * 2);
        brkCtx.fill();

        // サーブ待機ラベル
        if (brk.running && !brk.paused && brk.serveTimer > 0) {
          brkCtx.save();
          brkCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
          brkCtx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
          brkCtx.textAlign = 'center';
          brkCtx.fillText(`STAGE ${brk.stage} READY`, brk.W / 2, brk.H * 0.68);
          brkCtx.restore();
        }
      }

      function stepBreakoutPhysics(dt) {
        brk.ballX += brk.vx * dt;
        brk.ballY += brk.vy * dt;

        // 壁反射
        if (brk.ballX - brk.ballR < 0) {
          brk.ballX = brk.ballR;
          brk.vx = Math.abs(brk.vx);
          playTone(300, 0.03, 'sine', 0.04);
        } else if (brk.ballX + brk.ballR > brk.W) {
          brk.ballX = brk.W - brk.ballR;
          brk.vx = -Math.abs(brk.vx);
          playTone(300, 0.03, 'sine', 0.04);
        }
        if (brk.ballY - brk.ballR < 0) {
          brk.ballY = brk.ballR;
          brk.vy = Math.abs(brk.vy);
          playTone(320, 0.03, 'sine', 0.04);
        }

        // パドル反射
        const py = brk.H - 26;
        if (
          brk.vy > 0 &&
          brk.ballY + brk.ballR >= py &&
          brk.ballY - brk.ballR <= py + brk.paddleH &&
          brk.ballX >= brk.paddleX - brk.ballR &&
          brk.ballX <= brk.paddleX + brk.paddleW + brk.ballR
        ) {
          const hit = clamp((brk.ballX - (brk.paddleX + brk.paddleW / 2)) / (brk.paddleW / 2), -1, 1);
          const speed = Math.min(540, Math.hypot(brk.vx, brk.vy) * 1.015);
          const angle = -Math.PI / 2 + hit * 1.05;
          brk.vx = Math.cos(angle) * speed;
          brk.vy = Math.min(-120, Math.sin(angle) * speed);
          brk.ballY = py - brk.ballR;
          playTone(440, 0.05, 'triangle', 0.06);
        }

        // ブロック衝突（押し出し処理付き）
        for (const b of brk.bricks) {
          if (b.hp <= 0) continue;
          const cx = clamp(brk.ballX, b.x, b.x + b.w);
          const cy = clamp(brk.ballY, b.y, b.y + b.h);
          const dx = brk.ballX - cx;
          const dy = brk.ballY - cy;
          const distSq = dx * dx + dy * dy;
          if (distSq <= brk.ballR * brk.ballR) {
            if (distSq === 0) {
              const penLeft = Math.abs(brk.ballX - b.x);
              const penRight = Math.abs(b.x + b.w - brk.ballX);
              const penTop = Math.abs(brk.ballY - b.y);
              const penBottom = Math.abs(b.y + b.h - brk.ballY);
              const minPen = Math.min(penLeft, penRight, penTop, penBottom);
              if (minPen === penLeft) {
                brk.ballX = b.x - brk.ballR;
                brk.vx = -Math.abs(brk.vx);
              } else if (minPen === penRight) {
                brk.ballX = b.x + b.w + brk.ballR;
                brk.vx = Math.abs(brk.vx);
              } else if (minPen === penTop) {
                brk.ballY = b.y - brk.ballR;
                brk.vy = -Math.abs(brk.vy);
              } else {
                brk.ballY = b.y + b.h + brk.ballR;
                brk.vy = Math.abs(brk.vy);
              }
            } else if (Math.abs(dx) > Math.abs(dy)) {
              brk.ballX = cx + (dx > 0 ? brk.ballR : -brk.ballR);
              brk.vx = dx > 0 ? Math.abs(brk.vx) : -Math.abs(brk.vx);
            } else {
              brk.ballY = cy + (dy > 0 ? brk.ballR : -brk.ballR);
              brk.vy = dy > 0 ? Math.abs(brk.vy) : -Math.abs(brk.vy);
            }
            b.hp -= 1;
            brk.score += b.hp === 0 ? 20 * brk.stage : 10;
            if (saveBest('breakout', brk.score)) brk.newBest = true;
            playTone(b.hp === 0 ? 640 : 420, 0.05, 'square', 0.04);
            updateBrkHud();
            break;
          }
        }

        // ステージクリア判定
        if (brk.bricks.every((b) => b.hp <= 0)) {
          brk.stage += 1;
          brk.score += 150;
          if (saveBest('breakout', brk.score)) brk.newBest = true;
          buildBricks(brk.stage);
          resetBall(brk.stage, 0.85);
          updateBrkHud();
          playTone(880, 0.16, 'sine', 0.08);
          if (typeof OS.notify === 'function') {
            OS.notify(`ブロック崩し ステージ ${brk.stage}`, 'スピードアップ！', { silent: true });
          }
          return;
        }

        // 落下ミス
        if (brk.ballY - brk.ballR > brk.H) {
          brk.lives -= 1;
          updateBrkHud();
          playTone(150, 0.2, 'sawtooth', 0.06);
          if (brk.lives <= 0) {
            brk.running = false;
            clearBrkKeys();
            brkOvTitle.textContent = 'GAME OVER';
            brkOvSub.textContent = `スコア: ${brk.score}（ステージ ${brk.stage}）${brk.newBest ? ' — NEW BEST!' : ''}`;
            brkOvBtn.textContent = 'もう一度';
            brkOvEl.hidden = false;
          } else {
            resetBall(brk.stage, 0.75);
          }
        }
      }

      function stepBreakout(dt) {
        if (!brk.running || brk.paused) return;

        const moveSpd = 420;
        if (brk.keys.left) brk.paddleX -= moveSpd * dt;
        if (brk.keys.right) brk.paddleX += moveSpd * dt;
        brk.paddleX = clamp(brk.paddleX, 4, brk.W - brk.paddleW - 4);

        if (brk.serveTimer > 0) {
          brk.serveTimer = Math.max(0, brk.serveTimer - dt);
          brk.ballX = brk.paddleX + brk.paddleW / 2;
          brk.ballY = brk.H - 26 - brk.ballR - 2;
          return;
        }

        const maxDist = Math.hypot(brk.vx, brk.vy) * dt;
        const steps = Math.max(1, Math.ceil(maxDist / 4));
        const subDt = dt / steps;
        for (let s = 0; s < steps; s++) {
          if (!brk.running || brk.paused || brk.serveTimer > 0) break;
          stepBreakoutPhysics(subDt);
        }
      }

      function startBreakout() {
        brk.score = 0;
        brk.stage = 1;
        brk.lives = 3;
        brk.running = true;
        brk.paused = false;
        brk.newBest = false;
        clearBrkKeys();
        buildBricks(1);
        resetBall(1, 0.65);
        brkOvEl.hidden = true;
        updateBrkHud();
        drawBreakout();
        focusApp();
      }

      function toggleBrkPause(forcePause = null) {
        if (!brk.running) return;
        brk.paused = forcePause !== null ? forcePause : !brk.paused;
        clearBrkKeys();
        if (brk.paused) {
          brkOvTitle.textContent = 'PAUSED';
          brkOvSub.textContent = '再開ボタンまたは P キーで続行';
          brkOvBtn.textContent = '再開';
          brkOvEl.hidden = false;
        } else {
          brkOvEl.hidden = true;
        }
        updateBrkHud();
      }

      function updatePaddleFromPointer(e) {
        if (!brk.running || brk.paused) return;
        const rect = brkCv.getBoundingClientRect();
        if (rect.width <= 0) return;
        const x = ((e.clientX - rect.left) / rect.width) * brk.W;
        brk.paddleX = clamp(x - brk.paddleW / 2, 4, brk.W - brk.paddleW - 4);
      }

      brkStartBtn.addEventListener('click', startBreakout);
      brkPauseBtn.addEventListener('click', () => {
        toggleBrkPause();
        focusApp();
      });
      brkOvBtn.addEventListener('click', () => {
        if (brk.running && brk.paused) toggleBrkPause(false);
        else startBreakout();
        focusApp();
      });

      brkCv.addEventListener('pointerdown', updatePaddleFromPointer);
      brkCv.addEventListener('pointermove', updatePaddleFromPointer);

      // ================================================================
      // 共通ループ・タブ切替・キーボード制御
      // ================================================================
      let rafId = null;
      let lastTs = performance.now();

      function tick(ts) {
        rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.033, Math.max(0, (ts - lastTs) / 1000));
        lastTs = ts;

        if (activeGame === 'tetris' && tet.running && !tet.paused) {
          tet.dropAcc += dt;
          const interval = Math.max(0.11, 0.72 - (tet.level - 1) * 0.065);
          if (tet.dropAcc >= interval) {
            tet.dropAcc = 0;
            tetMove(0, 1);
          }
        }

        if (activeGame === 'breakout' && brk.running && !brk.paused) {
          stepBreakout(dt);
          drawBreakout();
        }
      }

      function pauseActiveActionGame() {
        clearBrkKeys();
        if (activeGame === 'tetris' && tet.running && !tet.paused) toggleTetPause(true);
        if (activeGame === 'breakout' && brk.running && !brk.paused) toggleBrkPause(true);
      }

      function switchGame(next) {
        if (next === activeGame) {
          focusApp();
          return;
        }
        pauseActiveActionGame();

        activeGame = next;
        body.querySelectorAll('[data-game]').forEach((b) => {
          const isActive = b.dataset.game === activeGame;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        body.querySelector('#yarc-p-g2048').hidden = activeGame !== 'g2048';
        body.querySelector('#yarc-p-tetris').hidden = activeGame !== 'tetris';
        body.querySelector('#yarc-p-breakout').hidden = activeGame !== 'breakout';
        focusApp();
      }

      body.querySelectorAll('[data-game]').forEach((btn) => {
        btn.addEventListener('click', () => switchGame(btn.dataset.game));
      });

      sfxBtn.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        sfxBtn.setAttribute('aria-pressed', sfxEnabled ? 'true' : 'false');
        sfxBtn.textContent = sfxEnabled ? '🔊 効果音 ON' : '🔇 効果音 OFF';
        focusApp();
      });

      appRoot.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('button')) focusApp();
      });

      appRoot.addEventListener('blur', clearBrkKeys);

      appRoot.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const k = e.key;
        const lower = k.toLowerCase();
        const isBtnFocused = e.target instanceof Element && Boolean(e.target.closest('button'));
        if (isBtnFocused && (k === ' ' || k === 'Enter')) return;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k) || (k === ' ' && !isBtnFocused)) {
          e.preventDefault();
        }

        if (activeGame === 'g2048') {
          if (k === 'ArrowLeft' || lower === 'a') move2048('left');
          else if (k === 'ArrowRight' || lower === 'd') move2048('right');
          else if (k === 'ArrowUp' || lower === 'w') move2048('up');
          else if (k === 'ArrowDown' || lower === 's') move2048('down');
          return;
        }

        if (activeGame === 'tetris') {
          if (lower === 'p') {
            if (!e.repeat) toggleTetPause();
            return;
          }
          if (!tet.running || tet.paused) return;
          if (k === 'ArrowLeft' || lower === 'a') tetMove(-1, 0);
          else if (k === 'ArrowRight' || lower === 'd') tetMove(1, 0);
          else if (k === 'ArrowDown' || lower === 's') tetMove(0, 1, true);
          else if ((k === 'ArrowUp' || lower === 'w' || lower === 'x') && !e.repeat) tetRotate();
          else if (k === ' ' && !e.repeat) tetHardDrop();
          return;
        }

        if (activeGame === 'breakout') {
          if (lower === 'p') {
            if (!e.repeat) toggleBrkPause();
            return;
          }
          if (k === 'ArrowLeft' || lower === 'a') brk.keys.left = true;
          else if (k === 'ArrowRight' || lower === 'd') brk.keys.right = true;
        }
      });

      appRoot.addEventListener('keyup', (e) => {
        const lower = e.key.toLowerCase();
        if (e.key === 'ArrowLeft' || lower === 'a') brk.keys.left = false;
        if (e.key === 'ArrowRight' || lower === 'd') brk.keys.right = false;
      });

      const onWindowBlur = () => clearBrkKeys();
      const onVisibilityChange = () => {
        if (document.hidden) pauseActiveActionGame();
      };

      window.addEventListener('blur', onWindowBlur);
      document.addEventListener('visibilitychange', onVisibilityChange);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          if (rafId) cancelAnimationFrame(rafId);
          window.removeEventListener('blur', onWindowBlur);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          if (audioCtx) audioCtx.close().catch(() => {});
        });
      }

      // 初期描画
      reset2048();
      tet.board = emptyTetBoard();
      updateTetHud();
      drawTet();
      buildBricks(1);
      resetBall(1, 0);
      updateBrkHud();
      drawBreakout();
      rafId = requestAnimationFrame(tick);
      requestAnimationFrame(focusApp);
    },
  });
})();