/* ===== YuitoOS Store App: YuiDrop (Physics Merge Puzzle Game) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuidrop';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuidrop_save_v1';

  // =========================================================================
  // 1. テーマ・進化ティア・物理定数
  // =========================================================================
  const RADII = [14, 19, 25, 31, 38, 46, 54, 63, 73, 84, 96];
  const SCORES = [2, 6, 12, 24, 45, 80, 140, 240, 400, 700, 1200];

  const THEMES = {
    fruit: {
      name: '🍓 フルーツ',
      bgTop: '#1e1b4b',
      bgBot: '#0f172a',
      boxBg: 'rgba(255, 247, 237, 0.08)',
      boxBorder: 'rgba(251, 191, 36, 0.55)',
      items: [
        { name: 'サクランボ', fill: '#ef4444', rim: '#b91c1c', hi: '#fca5a5', stem: '#4ade80' },
        { name: 'イチゴ', fill: '#fb7185', rim: '#be123c', hi: '#fecdd3', stem: '#22c55e' },
        { name: 'ブドウ', fill: '#a855f7', rim: '#6b21a8', hi: '#e9d5ff', stem: '#4ade80' },
        { name: 'デコポン', fill: '#fb923c', rim: '#c2410c', hi: '#fed7aa', stem: '#22c55e' },
        { name: 'カキ', fill: '#f97316', rim: '#9a3412', hi: '#ffedd5', stem: '#16a34a' },
        { name: 'リンゴ', fill: '#dc2626', rim: '#7f1d1d', hi: '#fca5a5', stem: '#84cc16' },
        { name: 'ナシ', fill: '#eab308', rim: '#a16207', hi: '#fef08a', stem: '#65a30d' },
        { name: 'モモ', fill: '#f472b6', rim: '#be185d', hi: '#fbcfe8', stem: '#4ade80' },
        { name: 'パイン', fill: '#facc15', rim: '#b45309', hi: '#fef9c3', stem: '#16a34a' },
        { name: 'メロン', fill: '#86efac', rim: '#15803d', hi: '#dcfce7', stem: '#22c55e' },
        { name: 'スイカ', fill: '#16a34a', rim: '#14532d', hi: '#86efac', stripe: '#052e16' },
      ],
    },
    planet: {
      name: '🪐 プラネット',
      bgTop: '#020617',
      bgBot: '#0f172a',
      boxBg: 'rgba(56, 189, 248, 0.06)',
      boxBorder: 'rgba(56, 189, 248, 0.5)',
      items: [
        { name: '小惑星', fill: '#94a3b8', rim: '#475569', hi: '#e2e8f0' },
        { name: '月', fill: '#cbd5e1', rim: '#64748b', hi: '#f8fafc' },
        { name: '水星', fill: '#a8a29e', rim: '#57534e', hi: '#e7e5e4' },
        { name: '火星', fill: '#ea580c', rim: '#9a3412', hi: '#fdba74' },
        { name: '金星', fill: '#f59e0b', rim: '#b45309', hi: '#fde68a' },
        { name: '地球', fill: '#2563eb', rim: '#1d4ed8', hi: '#93c5fd', stripe: '#22c55e' },
        { name: '海王星', fill: '#38bdf8', rim: '#0369a1', hi: '#bae6fd' },
        { name: '天王星', fill: '#2dd4bf', rim: '#0f766e', hi: '#99f6e4' },
        { name: '土星', fill: '#eab308', rim: '#a16207', hi: '#fef08a', ring: '#fde047' },
        { name: '木星', fill: '#fb923c', rim: '#9a3412', hi: '#fed7aa', stripe: '#fed7aa' },
        { name: '太陽', fill: '#facc15', rim: '#ea580c', hi: '#ffffff', glow: '#fb923c' },
      ],
    },
    sweets: {
      name: '🍰 スイーツ',
      bgTop: '#3b0764',
      bgBot: '#1f102e',
      boxBg: 'rgba(244, 114, 182, 0.08)',
      boxBorder: 'rgba(244, 114, 182, 0.5)',
      items: [
        { name: 'こんぺいとう', fill: '#f9a8d4', rim: '#db2777', hi: '#fce7f3' },
        { name: 'マカロン', fill: '#c084fc', rim: '#7e22ce', hi: '#f3e8ff' },
        { name: 'トリュフ', fill: '#92400e', rim: '#451a03', hi: '#d97706' },
        { name: 'ドーナツ', fill: '#f472b6', rim: '#be185d', hi: '#fbcfe8', stripe: '#fef08a' },
        { name: 'プリン', fill: '#facc15', rim: '#92400e', hi: '#fef9c3', stripe: '#78350f' },
        { name: 'カップケーキ', fill: '#fb7185', rim: '#be123c', hi: '#ffe4e6' },
        { name: 'シュークリーム', fill: '#fbbf24', rim: '#b45309', hi: '#fef3c7' },
        { name: 'パンケーキ', fill: '#f59e0b', rim: '#92400e', hi: '#fde68a' },
        { name: 'モンブラン', fill: '#d97706', rim: '#78350f', hi: '#fde68a' },
        { name: 'ショートケーキ', fill: '#f8fafc', rim: '#f43f5e', hi: '#ffffff', stripe: '#fb7185' },
        { name: '特大ケーキ', fill: '#fde047', rim: '#ec4899', hi: '#ffffff', glow: '#f472b6' },
      ],
    },
  };

  // ゲーム盤面（論理座標）
  const CW = 360;
  const CH = 490;
  const BOX_L = 18;
  const BOX_R = CW - 18; // 幅324
  const BOX_T = 76;
  const BOX_B = CH - 16; // 高さ398
  const DANGER_Y = 116;
  const GRAVITY = 1180;
  const SUBSTEPS = 8;

  // =========================================================================
  // 2. Web Audio API シンセ効果音
  // =========================================================================
  const PENTATONIC = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7];
  let audioCtx = null;

  function ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playDropSound(enabled) {
    if (!enabled) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // ignore
    }
  }

  function playMergeSound(enabled, tier, combo) {
    if (!enabled) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const idx = Math.min(PENTATONIC.length - 1, tier + Math.min(3, combo - 1));
      const baseFreq = PENTATONIC[idx];

      [1, 1.5].forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(baseFreq * mult, now + i * 0.03);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * mult * 1.15, now + 0.16 + i * 0.03);
        gain.gain.setValueAtTime(i === 0 ? 0.11 : 0.06, now + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22 + i * 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + 0.24 + i * 0.03);
      });
    } catch {
      // ignore
    }
  }

  function playShakeSound(enabled) {
    if (!enabled) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(65, now + 0.22);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // ignore
    }
  }

  function playGameOverSound(enabled) {
    if (!enabled) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [392, 330, 261, 196].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.11);
        gain.gain.setValueAtTime(0.09, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.2);
      });
    } catch {
      // ignore
    }
  }

  // =========================================================================
  // 3. スタイル & セーブデータ
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ydr-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        background: #0b1021;
        color: #f8fafc;
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
      }
      .ydr-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: #111831;
        border-bottom: 1px solid #1e293b;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ydr-brand {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 14.5px;
        font-weight: 900;
      }
      .ydr-badge {
        padding: 2px 8px;
        border-radius: 8px;
        background: linear-gradient(135deg, #f43f5e, #f59e0b);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .ydr-btn {
        border: 1px solid #334155;
        border-radius: 999px;
        background: #17203d;
        color: #e2e8f0;
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
      }
      .ydr-btn:hover { background: #223059; border-color: #64748b; }
      .ydr-btn.is-active {
        background: rgba(244, 63, 94, 0.25);
        border-color: #fb7185;
        color: #fecdd3;
      }
      .ydr-btn.is-accent {
        background: linear-gradient(135deg, #f43f5e, #f59e0b);
        border-color: transparent;
        color: #fff;
      }
      .ydr-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .ydr-body {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: stretch;
        overflow: hidden;
      }
      .ydr-stage-wrap {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
        position: relative;
        background: radial-gradient(circle at 50% 25%, #1e1b4b, #090d1b);
        overflow: hidden;
      }
      .ydr-canvas-box {
        position: relative;
        width: 100%;
        max-width: 390px;
        aspect-ratio: 360 / 490;
        max-height: 100%;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.18);
      }
      .ydr-canvas {
        width: 100%;
        height: 100%;
        display: block;
        cursor: crosshair;
        touch-action: none;
      }
      .ydr-gameover {
        position: absolute;
        inset: 0;
        background: rgba(9, 13, 27, 0.84);
        backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 20px;
        text-align: center;
      }
      .ydr-gameover[hidden] { display: none; }
      .ydr-side {
        width: 245px;
        flex-shrink: 0;
        background: #0f162b;
        border-left: 1px solid #1e293b;
        padding: 11px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
      }
      @media (max-width: 660px) {
        .ydr-body { flex-direction: column; }
        .ydr-side { width: 100%; height: 185px; border-left: none; border-top: 1px solid #1e293b; }
      }
      .ydr-card {
        padding: 10px 11px;
        border-radius: 12px;
        background: #161f3b;
        border: 1px solid #243256;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ydr-mono { font-family: "JetBrains Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
      .ydr-score-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .ydr-stat {
        padding: 7px 8px;
        border-radius: 9px;
        background: #0d1428;
        border: 1px solid #1e293b;
      }
      .ydr-stat-lbl { font-size: 9.5px; color: #94a3b8; font-weight: 800; }
      .ydr-stat-val { font-size: 16px; font-weight: 900; margin-top: 1px; }
      .ydr-next-wrap {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ydr-next-circle {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: #0d1428;
        border: 1px solid #334155;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .ydr-evo-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .ydr-evo-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        background: #0d1428;
        border: 1px solid #1e293b;
        font-size: 10px;
        color: #94a3b8;
      }
      .ydr-evo-chip.is-hit {
        border-color: rgba(250, 204, 21, 0.55);
        color: #f8fafc;
        background: rgba(250, 204, 21, 0.12);
      }
      .ydr-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function loadSave() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      bestScore: typeof raw?.bestScore === 'number' ? raw.bestScore : 0,
      bestCombo: typeof raw?.bestCombo === 'number' ? raw.bestCombo : 0,
      maxTierEver: typeof raw?.maxTierEver === 'number' ? raw.maxTierEver : 0,
      theme: THEMES[raw?.theme] ? raw.theme : 'fruit',
      sound: typeof raw?.sound === 'boolean' ? raw.sound : true,
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiDrop',
    description: '落として合体・大連鎖！フルーツ・惑星・スイーツの3テーマで遊べる中毒性抜群の物理マージパズルゲーム',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="7"/><path d="M12 7c0-2.5 2-4 4-4"/><path d="M12 7c-1-1.5-2.5-2-4-1.5"/><circle cx="9.5" cy="13.5" r="0.8" fill="currentColor"/><circle cx="14.5" cy="13.5" r="0.8" fill="currentColor"/><path d="M10 16.5c.8.8 3.2.8 4 0"/></svg>',
    accent: 'linear-gradient(135deg, #f43f5e, #f59e0b)',
    width: 675,
    height: 600,
    minWidth: 520,
    minHeight: 490,
    order: 530,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      const save = loadSave();
      const persist = () => {
        try {
          OS.storage.set(STORAGE_KEY, save);
        } catch {
          // ignore
        }
      };

      // ゲーム状態
      let nextBallId = 1;
      let balls = [];
      let particles = [];
      let shockwaves = [];
      let popups = [];

      let score = 0;
      let combo = 0;
      let lastMergeTs = 0;
      let shakesLeft = 2;
      let screenShake = 0;
      let gameOver = false;
      let newBestNotified = false;
      let reachedTiers = new Set([0]);

      let dropperX = CW / 2;
      let currentTier = 0;
      let nextTier = 1;
      let dropCooldown = 0;
      let keys = { left: false, right: false };

      function pickSpawnTier() {
        const r = Math.random();
        if (r < 0.28) return 0;
        if (r < 0.56) return 1;
        if (r < 0.78) return 2;
        if (r < 0.93) return 3;
        return 4;
      }

      // =========================================================================
      // 4. DOM 構築
      // =========================================================================
      body.innerHTML = `
        <div class="ydr-app" tabindex="0">
          <header class="ydr-header">
            <div class="ydr-brand">
              <span class="ydr-badge">YuiDrop</span>
              <span style="font-size:11.5px;color:#cbd5e1">物理マージパズル</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
              <div style="display:flex;gap:4px" id="ydr-themes">
                ${Object.entries(THEMES)
                  .map(
                    ([k, v]) =>
                      `<button type="button" class="ydr-btn${save.theme === k ? ' is-active' : ''}" data-theme="${k}">${esc(v.name)}</button>`
                  )
                  .join('')}
              </div>
              <button type="button" class="ydr-btn" id="ydr-sound">${save.sound ? '🔊 SE ON' : '🔇 SE OFF'}</button>
              <button type="button" class="ydr-btn" id="ydr-restart">↻ やり直す</button>
            </div>
          </header>

          <div class="ydr-body">
            <div class="ydr-stage-wrap">
              <div class="ydr-canvas-box">
                <canvas class="ydr-canvas" id="ydr-canvas"></canvas>
                <div class="ydr-gameover" id="ydr-gameover" hidden>
                  <div style="font-size:24px;font-weight:900;color:#fb7185">GAME OVER</div>
                  <div class="ydr-mono" id="ydr-go-score" style="font-size:28px;font-weight:900;color:#facc15">0</div>
                  <div id="ydr-go-meta" style="font-size:11.5px;color:#cbd5e1"></div>
                  <button type="button" class="ydr-btn is-accent" id="ydr-go-retry" style="padding:8px 20px;font-size:13px;margin-top:4px">🔥 もう一回あそぶ</button>
                </div>
              </div>
            </div>

            <aside class="ydr-side">
              <div class="ydr-card">
                <div class="ydr-score-row">
                  <div class="ydr-stat">
                    <div class="ydr-stat-lbl">SCORE</div>
                    <div class="ydr-stat-val ydr-mono" id="ydr-score" style="color:#facc15">0</div>
                  </div>
                  <div class="ydr-stat">
                    <div class="ydr-stat-lbl">BEST</div>
                    <div class="ydr-stat-val ydr-mono" id="ydr-best" style="color:#38bdf8">${save.bestScore.toLocaleString()}</div>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8">
                  <span id="ydr-combo-lbl">コンボ: -</span>
                  <span id="ydr-best-combo">最高 ${save.bestCombo}連鎖</span>
                </div>
              </div>

              <div class="ydr-card">
                <div class="ydr-next-wrap">
                  <div>
                    <div style="font-size:10px;color:#94a3b8;font-weight:800">NEXT（次に落ちる）</div>
                    <strong id="ydr-next-name" style="font-size:13px;color:#f8fafc">-</strong>
                  </div>
                  <div class="ydr-next-circle">
                    <canvas id="ydr-next-canvas" width="44" height="44" style="width:44px;height:44px"></canvas>
                  </div>
                </div>
                <button type="button" class="ydr-btn is-accent" id="ydr-shake-btn" style="justify-content:center;padding:7px 10px">
                  💥 箱を揺らす（残り 2回）
                </button>
              </div>

              <div class="ydr-card">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="font-size:11px;color:#cbd5e1">✨ 進化チャート（11段階）</strong>
                  <span style="font-size:10px;color:#94a3b8" id="ydr-max-tier-lbl">最大到達: -</span>
                </div>
                <div class="ydr-evo-grid" id="ydr-evo-grid"></div>
              </div>

              <div style="font-size:10px;color:#64748b;line-height:1.5;padding:0 2px">
                操作：マウス移動＋クリックで落とす<br />
                キーボード：← → 移動 ／ Space 落とす ／ S 揺らす
              </div>
            </aside>
          </div>
        </div>
      `;

      const appEl = body.querySelector('.ydr-app');
      const canvas = body.querySelector('#ydr-canvas');
      const ctx2d = canvas.getContext('2d');
      const nextCanvas = body.querySelector('#ydr-next-canvas');
      const nextCtx = nextCanvas.getContext('2d');
      const goOverlay = body.querySelector('#ydr-gameover');
      const scoreEl = body.querySelector('#ydr-score');
      const bestEl = body.querySelector('#ydr-best');
      const comboLbl = body.querySelector('#ydr-combo-lbl');
      const bestComboEl = body.querySelector('#ydr-best-combo');
      const nextNameEl = body.querySelector('#ydr-next-name');
      const shakeBtn = body.querySelector('#ydr-shake-btn');
      const evoGridEl = body.querySelector('#ydr-evo-grid');
      const maxTierLbl = body.querySelector('#ydr-max-tier-lbl');

      // 高DPIセットアップ
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = CW * dpr;
      canvas.height = CH * dpr;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      nextCanvas.width = 44 * dpr;
      nextCanvas.height = 44 * dpr;
      nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // =========================================================================
      // 5. ボール描画ユーティリティ（可愛い顔・光沢・テーマ装飾）
      // =========================================================================
      function drawOrb(c, x, y, r, tier, angle, themeKey, isDanger = false, timeSec = 0) {
        const theme = THEMES[themeKey] || THEMES.fruit;
        const item = theme.items[tier] || theme.items[0];

        c.save();
        c.translate(x, y);

        // 発光（太陽・特大ケーキなど）
        if (item.glow) {
          c.shadowColor = item.glow;
          c.shadowBlur = 16;
        }

        // 土星の輪（背面）
        if (item.ring) {
          c.save();
          c.rotate(angle * 0.2 - 0.3);
          c.strokeStyle = item.ring;
          c.lineWidth = Math.max(2.5, r * 0.12);
          c.beginPath();
          c.ellipse(0, 0, r * 1.25, r * 0.32, 0, Math.PI, Math.PI * 2);
          c.stroke();
          c.restore();
        }

        c.rotate(angle);

        // 本体グラデーション
        const grad = c.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.12, 0, 0, r);
        grad.addColorStop(0, item.hi);
        grad.addColorStop(0.45, item.fill);
        grad.addColorStop(1, item.rim);

        c.fillStyle = grad;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();

        // 縞模様・アクセント
        if (item.stripe) {
          c.save();
          c.beginPath();
          c.arc(0, 0, r - 0.5, 0, Math.PI * 2);
          c.clip();
          c.strokeStyle = item.stripe;
          c.lineWidth = Math.max(2, r * 0.11);
          c.globalAlpha = 0.55;
          for (let i = -2; i <= 2; i++) {
            c.beginPath();
            c.moveTo(i * r * 0.42, -r);
            c.quadraticCurveTo(i * r * 0.65, 0, i * r * 0.42, r);
            c.stroke();
          }
          c.restore();
        }

        // 縁取り
        c.strokeStyle = isDanger ? '#ef4444' : 'rgba(255, 255, 255, 0.28)';
        c.lineWidth = isDanger ? 2.8 : 1.5;
        c.beginPath();
        c.arc(0, 0, r - 0.6, 0, Math.PI * 2);
        c.stroke();

        // フルーツのヘタ
        if (item.stem) {
          c.fillStyle = item.stem;
          c.beginPath();
          c.ellipse(0, -r * 0.88, r * 0.22, r * 0.11, -0.2, 0, Math.PI * 2);
          c.fill();
        }

        // ハイライト光沢
        c.fillStyle = 'rgba(255, 255, 255, 0.42)';
        c.beginPath();
        c.ellipse(-r * 0.32, -r * 0.36, r * 0.24, r * 0.13, -0.55, 0, Math.PI * 2);
        c.fill();

        // 可愛い顔（小サイズでも潰れないよう調整）
        if (r >= 13) {
          const eyeY = -r * 0.04;
          const eyeX = r * 0.28;
          const eyeR = Math.max(1.6, r * 0.09);
          const blink = Math.sin(timeSec * 2.1 + tier * 1.7) > 0.96;

          c.fillStyle = '#1e1b4b';
          c.strokeStyle = '#1e1b4b';
          c.lineWidth = Math.max(1.2, r * 0.055);
          c.lineCap = 'round';

          if (blink) {
            c.beginPath();
            c.moveTo(-eyeX - eyeR, eyeY);
            c.lineTo(-eyeX + eyeR, eyeY);
            c.moveTo(eyeX - eyeR, eyeY);
            c.lineTo(eyeX + eyeR, eyeY);
            c.stroke();
          } else {
            c.beginPath();
            c.arc(-eyeX, eyeY, eyeR, 0, Math.PI * 2);
            c.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(-eyeX - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
            c.arc(eyeX - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
            c.fill();
          }

          // ほっぺ
          c.fillStyle = 'rgba(244, 63, 94, 0.35)';
          c.beginPath();
          c.arc(-eyeX * 1.35, eyeY + r * 0.17, r * 0.11, 0, Math.PI * 2);
          c.arc(eyeX * 1.35, eyeY + r * 0.17, r * 0.11, 0, Math.PI * 2);
          c.fill();

          // 口（ピンチ時は焦り顔）
          c.strokeStyle = '#1e1b4b';
          c.beginPath();
          if (isDanger) {
            c.arc(0, eyeY + r * 0.26, r * 0.12, Math.PI, Math.PI * 2);
          } else {
            c.arc(0, eyeY + r * 0.12, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
          }
          c.stroke();
        }

        // 土星の輪（前面）
        if (item.ring) {
          c.rotate(-angle);
          c.rotate(angle * 0.2 - 0.3);
          c.strokeStyle = item.ring;
          c.lineWidth = Math.max(2.5, r * 0.12);
          c.beginPath();
          c.ellipse(0, 0, r * 1.25, r * 0.32, 0, 0, Math.PI);
          c.stroke();
        }

        c.restore();
      }

      // =========================================================================
      // 6. UI 同期
      // =========================================================================
      function updateSidebar() {
        const theme = THEMES[save.theme];
        scoreEl.textContent = score.toLocaleString();
        bestEl.textContent = save.bestScore.toLocaleString();
        bestComboEl.textContent = `最高 ${save.bestCombo}連鎖`;
        comboLbl.textContent = combo >= 2 ? `🔥 ${combo} 連鎖中！` : 'コンボ: -';
        comboLbl.style.color = combo >= 2 ? '#fbbf24' : '#94a3b8';

        // NEXT プレビュー
        const nextItem = theme.items[nextTier];
        nextNameEl.textContent = nextItem.name;
        nextCtx.clearRect(0, 0, 44, 44);
        drawOrb(nextCtx, 22, 22, 16, nextTier, 0, save.theme, false, 0);

        // シェイクボタン
        shakeBtn.textContent = `💥 箱を揺らす（残り ${shakesLeft}回）`;
        shakeBtn.disabled = gameOver || shakesLeft <= 0 || balls.length === 0;

        // 進化チャート
        maxTierLbl.textContent = `最大: ${theme.items[save.maxTierEver]?.name || '-'}`;
        evoGridEl.innerHTML = theme.items
          .map(
            (it, idx) => `
          <span class="ydr-evo-chip${reachedTiers.has(idx) ? ' is-hit' : ''}">
            <span class="ydr-dot" style="background:${it.fill}"></span>
            ${idx + 1}.${esc(it.name)}
          </span>
        `
          )
          .join('');
      }

      function resetGame() {
        balls = [];
        particles = [];
        shockwaves = [];
        popups = [];
        score = 0;
        combo = 0;
        lastMergeTs = 0;
        shakesLeft = 2;
        screenShake = 0;
        gameOver = false;
        newBestNotified = false;
        currentTier = pickSpawnTier();
        nextTier = pickSpawnTier();
        reachedTiers = new Set([currentTier]);
        dropperX = CW / 2;
        dropCooldown = 0.15;
        goOverlay.hidden = true;
        updateSidebar();
      }

      function addScore(pts, x, y, labelOverride = '') {
        score += pts;
        popups.push({
          x,
          y,
          vy: -48,
          text: labelOverride || `+${pts}`,
          life: 0.95,
          maxLife: 0.95,
          color: combo >= 2 ? '#fde047' : '#ffffff',
          big: combo >= 2 || pts >= 400,
        });
        if (score > save.bestScore) {
          save.bestScore = score;
          persist();
          if (!newBestNotified && score >= 500) {
            newBestNotified = true;
            OS.notify('🏆 ハイスコア更新！', `YuiDrop で自己ベストを更新中！`, { silent: true });
          }
        }
      }

      function spawnBurst(x, y, color, count = 16, big = false) {
        shockwaves.push({ x, y, r: 8, maxR: big ? 130 : 62, color, life: 0.36, maxLife: 0.36 });
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
          const spd = (big ? 160 : 85) + Math.random() * (big ? 190 : 125);
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            r: (big ? 3.5 : 2.2) + Math.random() * 3,
            color,
            life: 0.45 + Math.random() * 0.35,
            maxLife: 0.8,
          });
        }
      }

      function dropBall() {
        if (gameOver || dropCooldown > 0) return;
        const r = RADII[currentTier];
        const x = Math.max(BOX_L + r + 2, Math.min(BOX_R - r - 2, dropperX));
        balls.push({
          id: nextBallId++,
          tier: currentTier,
          x,
          y: BOX_T + 8,
          vx: (Math.random() - 0.5) * 8,
          vy: 30,
          angle: 0,
          vAngle: 0,
          r,
          mass: r * r,
          merged: false,
          age: 0,
          dangerTime: 0,
          popScale: 1,
        });
        reachedTiers.add(currentTier);
        playDropSound(save.sound);

        currentTier = nextTier;
        nextTier = pickSpawnTier();
        dropCooldown = 0.42;
        updateSidebar();
      }

      function triggerShake() {
        if (gameOver || shakesLeft <= 0 || balls.length === 0) return;
        shakesLeft -= 1;
        screenShake = 0.38;
        playShakeSound(save.sound);
        balls.forEach((b) => {
          b.vy -= 210 + Math.random() * 140;
          b.vx += (Math.random() - 0.5) * 260;
          b.vAngle += (Math.random() - 0.5) * 5;
        });
        updateSidebar();
      }

      // =========================================================================
      // 7. 物理シミュレーション（サブステップ衝突＆マージ）
      // =========================================================================
      function stepPhysics(dt, nowMs) {
        if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt);
        if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);
        if (combo > 0 && nowMs - lastMergeTs > 1350) {
          combo = 0;
          updateSidebar();
        }

        // キーボードでのドロッパー移動
        const curR = RADII[currentTier];
        const moveSpd = 260;
        if (keys.left) dropperX -= moveSpd * dt;
        if (keys.right) dropperX += moveSpd * dt;
        dropperX = Math.max(BOX_L + curR + 2, Math.min(BOX_R - curR - 2, dropperX));

        const sdt = dt / SUBSTEPS;
        const mergeQueue = [];

        for (let step = 0; step < SUBSTEPS; step++) {
          for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            if (b.merged) continue;
            b.vy += GRAVITY * sdt;
            b.x += b.vx * sdt;
            b.y += b.vy * sdt;
            b.angle += b.vAngle * sdt;
            b.vx *= 0.999;
            b.vAngle *= 0.992;

            // 壁・床との衝突
            if (b.x - b.r < BOX_L) {
              b.x = BOX_L + b.r;
              b.vx = Math.abs(b.vx) * 0.24;
            } else if (b.x + b.r > BOX_R) {
              b.x = BOX_R - b.r;
              b.vx = -Math.abs(b.vx) * 0.24;
            }
            if (b.y + b.r > BOX_B) {
              b.y = BOX_B - b.r;
              if (b.vy > 0) b.vy = -b.vy * 0.16;
              b.vx *= 0.965;
              b.vAngle = b.vx / b.r;
            }
          }

          // ボール同士の衝突判定
          for (let i = 0; i < balls.length; i++) {
            const a = balls[i];
            if (a.merged) continue;
            for (let j = i + 1; j < balls.length; j++) {
              const b = balls[j];
              if (b.merged) continue;

              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minDist = a.r + b.r;
              const distSq = dx * dx + dy * dy;

              if (distSq < minDist * minDist) {
                // 同ランク合体！
                if (a.tier === b.tier) {
                  a.merged = true;
                  b.merged = true;
                  mergeQueue.push([a, b]);
                  continue;
                }

                const dist = Math.sqrt(distSq) || 0.001;
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;
                const invMassA = 1 / a.mass;
                const invMassB = 1 / b.mass;
                const invMassSum = invMassA + invMassB;

                // 位置補正
                const corr = overlap * 0.86;
                a.x -= nx * corr * (invMassA / invMassSum);
                a.y -= ny * corr * (invMassA / invMassSum);
                b.x += nx * corr * (invMassB / invMassSum);
                b.y += ny * corr * (invMassB / invMassSum);

                // 法線速度インパルス
                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const velAlongNormal = rvx * nx + rvy * ny;
                if (velAlongNormal < 0) {
                  const restitution = 0.15;
                  const jImp = (-(1 + restitution) * velAlongNormal) / invMassSum;
                  const ix = jImp * nx;
                  const iy = jImp * ny;
                  a.vx -= ix * invMassA;
                  a.vy -= iy * invMassA;
                  b.vx += ix * invMassB;
                  b.vy += iy * invMassB;

                  // 接線摩擦（自然な転がり）
                  const tx = -ny;
                  const ty = nx;
                  const vt = rvx * tx + rvy * ty;
                  const jt = (-vt * 0.08) / invMassSum;
                  a.vx -= jt * tx * invMassA;
                  a.vy -= jt * ty * invMassA;
                  b.vx += jt * tx * invMassB;
                  b.vy += jt * ty * invMassB;
                  a.vAngle += (jt * 0.004) / a.r;
                  b.vAngle -= (jt * 0.004) / b.r;
                }
              }
            }
          }
        }

        // 合体処理
        if (mergeQueue.length > 0) {
          const theme = THEMES[save.theme];
          let didUpdate = false;

          mergeQueue.forEach(([a, b]) => {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;

            if (nowMs - lastMergeTs <= 1350) combo += 1;
            else combo = 1;
            lastMergeTs = nowMs;
            if (combo > save.bestCombo) {
              save.bestCombo = combo;
              persist();
            }

            const mult = 1 + Math.min(2.0, (combo - 1) * 0.35);

            // 最大ランク同士が合体 → 大爆発ボーナス！
            if (a.tier >= RADII.length - 1) {
              const pts = Math.round(3000 * mult);
              addScore(pts, mx, my, `🎉 MAX合体 +${pts}`);
              spawnBurst(mx, my, '#facc15', 32, true);
              playMergeSound(save.sound, 11, combo);
              screenShake = Math.max(screenShake, 0.25);
              didUpdate = true;
              return;
            }

            const nextT = a.tier + 1;
            const nr = RADII[nextT];
            const clampedX = Math.max(BOX_L + nr + 1, Math.min(BOX_R - nr - 1, mx));
            const clampedY = Math.min(BOX_B - nr - 1, my);

            balls.push({
              id: nextBallId++,
              tier: nextT,
              x: clampedX,
              y: clampedY,
              vx: (a.vx + b.vx) * 0.35,
              vy: Math.min(-45, (a.vy + b.vy) * 0.35 - 50),
              angle: 0,
              vAngle: (Math.random() - 0.5) * 1.5,
              r: nr,
              mass: nr * nr,
              merged: false,
              age: 0.6,
              dangerTime: 0,
              popScale: 0.45,
            });

            reachedTiers.add(nextT);
            if (nextT > save.maxTierEver) {
              save.maxTierEver = nextT;
              persist();
            }

            const pts = Math.round(SCORES[nextT] * mult);
            const comboTxt = combo >= 2 ? ` (${combo}連鎖!)` : '';
            addScore(pts, clampedX, clampedY - nr * 0.4, `+${pts}${comboTxt}`);
            spawnBurst(clampedX, clampedY, theme.items[nextT].fill, 14 + nextT * 2, nextT >= 8);
            playMergeSound(save.sound, nextT, combo);
            didUpdate = true;
          });

          balls = balls.filter((b) => !b.merged);
          if (didUpdate) updateSidebar();
        }

        // 年齢・ポップアニメ・ゲームオーバー判定
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          b.age += dt;
          if (b.popScale < 1) {
            b.popScale = Math.min(1, b.popScale + dt * 4.5);
          }
          if (b.age > 1.15 && b.y - b.r < DANGER_Y) {
            b.dangerTime += dt;
            if (b.dangerTime >= 2.1 && !gameOver) {
              triggerGameOver();
            }
          } else {
            b.dangerTime = Math.max(0, b.dangerTime - dt * 2.5);
          }
        }

        // エフェクト更新
        particles.forEach((p) => {
          p.vy += 380 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
        });
        particles = particles.filter((p) => p.life > 0);

        shockwaves.forEach((s) => {
          s.life -= dt;
          const k = 1 - s.life / s.maxLife;
          s.r = 8 + (s.maxR - 8) * k;
        });
        shockwaves = shockwaves.filter((s) => s.life > 0);

        popups.forEach((p) => {
          p.y += p.vy * dt;
          p.life -= dt;
        });
        popups = popups.filter((p) => p.life > 0);
      }

      function triggerGameOver() {
        gameOver = true;
        playGameOverSound(save.sound);
        const theme = THEMES[save.theme];
        const maxInRun = Math.max(...Array.from(reachedTiers));
        body.querySelector('#ydr-go-score').textContent = `${score.toLocaleString()} pts`;
        body.querySelector('#ydr-go-meta').textContent = `最大進化：${theme.items[maxInRun].name} ／ BEST：${save.bestScore.toLocaleString()} pts`;
        goOverlay.hidden = false;
        updateSidebar();
      }

      // =========================================================================
      // 8. 描画ループ
      // =========================================================================
      function render(ts) {
        const theme = THEMES[save.theme];
        const timeSec = ts / 1000;

        ctx2d.save();
        if (screenShake > 0) {
          const mag = screenShake * 16;
          ctx2d.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
        }

        // 背景
        const bgGrad = ctx2d.createLinearGradient(0, 0, 0, CH);
        bgGrad.addColorStop(0, theme.bgTop);
        bgGrad.addColorStop(1, theme.bgBot);
        ctx2d.fillStyle = bgGrad;
        ctx2d.fillRect(0, 0, CW, CH);

        // 容器（ボックス）
        ctx2d.fillStyle = theme.boxBg;
        ctx2d.fillRect(BOX_L, BOX_T, BOX_R - BOX_L, BOX_B - BOX_T);

        // 危険ライン判定
        const maxDanger = balls.reduce((m, b) => Math.max(m, b.dangerTime), 0);
        ctx2d.save();
        ctx2d.setLineDash([7, 6]);
        ctx2d.strokeStyle =
          maxDanger > 0.35
            ? `rgba(239, 68, 68, ${0.55 + Math.sin(timeSec * 14) * 0.4})`
            : 'rgba(248, 250, 252, 0.22)';
        ctx2d.lineWidth = maxDanger > 0.35 ? 2.4 : 1.3;
        ctx2d.beginPath();
        ctx2d.moveTo(BOX_L, DANGER_Y);
        ctx2d.lineTo(BOX_R, DANGER_Y);
        ctx2d.stroke();
        ctx2d.restore();

        if (maxDanger > 0.45) {
          ctx2d.font = '800 10px "JetBrains Mono", sans-serif';
          ctx2d.fillStyle = '#fca5a5';
          ctx2d.textAlign = 'right';
          ctx2d.fillText(`DANGER ${(Math.max(0, 2.1 - maxDanger)).toFixed(1)}s`, BOX_R - 6, DANGER_Y - 5);
        }

        // ドロッパー＆落下ガイド線
        if (!gameOver && dropCooldown <= 0.12) {
          const curR = RADII[currentTier];
          const dx = Math.max(BOX_L + curR + 2, Math.min(BOX_R - curR - 2, dropperX));

          ctx2d.save();
          ctx2d.setLineDash([4, 5]);
          ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.26)';
          ctx2d.lineWidth = 1.4;
          ctx2d.beginPath();
          ctx2d.moveTo(dx, 44 + curR);
          ctx2d.lineTo(dx, BOX_B);
          ctx2d.stroke();
          ctx2d.restore();

          // ドロッパーの雲
          ctx2d.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx2d.beginPath();
          ctx2d.arc(dx - 11, 22, 9, 0, Math.PI * 2);
          ctx2d.arc(dx + 11, 22, 9, 0, Math.PI * 2);
          ctx2d.arc(dx, 17, 12, 0, Math.PI * 2);
          ctx2d.fill();

          drawOrb(ctx2d, dx, 46, curR, currentTier, 0, save.theme, false, timeSec);
        }

        // 衝撃波
        shockwaves.forEach((s) => {
          ctx2d.save();
          ctx2d.globalAlpha = (s.life / s.maxLife) * 0.75;
          ctx2d.strokeStyle = s.color;
          ctx2d.lineWidth = 3;
          ctx2d.beginPath();
          ctx2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        });

        // ボール描画
        balls.forEach((b) => {
          const rDraw = b.r * (0.85 + 0.15 * b.popScale);
          drawOrb(ctx2d, b.x, b.y, rDraw, b.tier, b.angle, save.theme, b.dangerTime > 0.35, timeSec);
        });

        // パーティクル
        particles.forEach((p) => {
          ctx2d.save();
          ctx2d.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx2d.fillStyle = p.color;
          ctx2d.beginPath();
          ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
        });

        // 容器の枠線（コの字）
        ctx2d.strokeStyle = theme.boxBorder;
        ctx2d.lineWidth = 4;
        ctx2d.lineCap = 'round';
        ctx2d.lineJoin = 'round';
        ctx2d.beginPath();
        ctx2d.moveTo(BOX_L, BOX_T);
        ctx2d.lineTo(BOX_L, BOX_B);
        ctx2d.lineTo(BOX_R, BOX_B);
        ctx2d.lineTo(BOX_R, BOX_T);
        ctx2d.stroke();

        // スコアポップアップ
        popups.forEach((p) => {
          ctx2d.save();
          ctx2d.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.4);
          ctx2d.font = p.big ? '900 15px "JetBrains Mono", sans-serif' : '800 12px "JetBrains Mono", sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillStyle = '#0f172a';
          ctx2d.fillText(p.text, p.x + 1, p.y + 1);
          ctx2d.fillStyle = p.color;
          ctx2d.fillText(p.text, p.x, p.y);
          ctx2d.restore();
        });

        ctx2d.restore();
      }

      // =========================================================================
      // 9. 入力イベント＆メインループ
      // =========================================================================
      function updateDropperFromClientX(clientX) {
        const rect = canvas.getBoundingClientRect();
        const normX = ((clientX - rect.left) / rect.width) * CW;
        const r = RADII[currentTier];
        dropperX = Math.max(BOX_L + r + 2, Math.min(BOX_R - r - 2, normX));
      }

      canvas.addEventListener('pointermove', (e) => {
        updateDropperFromClientX(e.clientX);
      });
      canvas.addEventListener('pointerdown', (e) => {
        appEl.focus();
        updateDropperFromClientX(e.clientX);
        dropBall();
      });

      const onKeyDown = (e) => {
        if (!appEl.contains(document.activeElement) && document.activeElement !== appEl) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          keys.left = true;
          e.preventDefault();
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          keys.right = true;
          e.preventDefault();
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (gameOver) resetGame();
          else dropBall();
        } else if (e.key === 's' || e.key === 'S') {
          triggerShake();
        } else if (e.key === 'r' || e.key === 'R') {
          resetGame();
        }
      };

      const onKeyUp = (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      body.querySelector('#ydr-themes').addEventListener('click', (e) => {
        const b = e.target.closest('[data-theme]');
        if (!b) return;
        save.theme = b.dataset.theme;
        persist();
        body.querySelectorAll('#ydr-themes [data-theme]').forEach((el) => {
          el.classList.toggle('is-active', el.dataset.theme === save.theme);
        });
        updateSidebar();
      });

      body.querySelector('#ydr-sound').addEventListener('click', (e) => {
        save.sound = !save.sound;
        persist();
        e.currentTarget.textContent = save.sound ? '🔊 SE ON' : '🔇 SE OFF';
      });

      body.querySelector('#ydr-restart').addEventListener('click', resetGame);
      body.querySelector('#ydr-go-retry').addEventListener('click', resetGame);
      shakeBtn.addEventListener('click', triggerShake);

      resetGame();

      let rafId = 0;
      let lastTs = performance.now();

      function loop(ts) {
        const dt = Math.min(0.04, (ts - lastTs) / 1000);
        lastTs = ts;
        if (!gameOver) stepPhysics(dt, ts);
        render(ts);
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);

      ctx.onClose(() => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      });
    },
  });
})();