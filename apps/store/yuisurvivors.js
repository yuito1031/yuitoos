/* ===== YuitoOS Store App: YuiSurvivors (Vampire Survivors-like Roguelite Action) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuisurvivors';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuisurvivors_save_v1';

  // =========================================================================
  // 1. キャラクター・武器・パッシブ・永続強化マスタデータ
  // =========================================================================
  const CHARACTERS = [
    {
      id: 'knight',
      name: 'サイバーナイト',
      badge: 'バランス・接近無双',
      color: '#38bdf8',
      startWeapon: 'orbit',
      hp: 120,
      speed: 195,
      might: 1.05,
      desc: '高HPと回転ブレードで敵陣を突っ切る近接アタッカー。',
    },
    {
      id: 'ranger',
      name: 'ネオンレンジャー',
      badge: '高速移動・連射特化',
      color: '#34d399',
      startWeapon: 'plasma',
      hp: 95,
      speed: 220,
      might: 1.0,
      desc: '俊足とプラズマ連射で安全圏から敵を撃ち抜く射撃手。',
    },
    {
      id: 'mage',
      name: 'アークメイジ',
      badge: '高火力・広範囲制圧',
      color: '#c084fc',
      startWeapon: 'lightning',
      hp: 90,
      speed: 190,
      might: 1.2,
      desc: '強力な落雷と高い攻撃倍率で画面中の敵を消し飛ばす魔導士。',
    },
  ];

  const WEAPONS = {
    plasma: {
      id: 'plasma',
      name: 'プラズマ連射砲',
      icon: '🔫',
      color: '#38bdf8',
      maxLv: 6,
      desc: [
        '最寄りの敵へ高速プラズマ弾を自動連射。',
        '同時発射数 +1、威力UP。',
        '連射速度UP＆敵を1体貫通。',
        '同時発射数 +1、弾速・威力UP。',
        '敵を2体貫通＆連射速度さらにUP。',
        '【極】5連装貫通レーザーバースト化！',
      ],
    },
    orbit: {
      id: 'orbit',
      name: 'オービタルブレード',
      icon: '🌀',
      color: '#22d3ee',
      maxLv: 6,
      desc: [
        '周囲を高速回転する光刃2枚で接近敵を斬る。',
        'ブレード +1枚、回転速度UP。',
        '軌道半径拡大＆威力・ノックバックUP。',
        'ブレード +1枚（計4枚）、回転さらに高速化。',
        'ブレード +1枚（計5枚）、威力大幅UP。',
        '【極】6枚の超高速プラズマ刃が常時展開！',
      ],
    },
    lightning: {
      id: 'lightning',
      name: 'サンダーボルト',
      icon: '⚡',
      color: '#facc15',
      maxLv: 6,
      desc: [
        '視界内のランダムな敵へ範囲落雷を落とす。',
        '同時落雷数 +1、爆発範囲UP。',
        'クールダウン短縮＆威力大幅UP。',
        '同時落雷数 +1（計3発）、感電ノックバック強化。',
        '同時落雷数 +1（計4発）、落雷範囲さらに拡大。',
        '【極】6連続スーパーサンダーが戦場を焼き尽くす！',
      ],
    },
    aura: {
      id: 'aura',
      name: '聖域パルスオーラ',
      icon: '💠',
      color: '#a855f7',
      maxLv: 6,
      desc: [
        '周囲にダメージ＆押し返し波動フィールドを展開。',
        'オーラ範囲拡大＆ダメージ周期短縮。',
        '威力UP＆ノックバック強化。',
        'オーラ範囲さらに拡大＆威力UP。',
        '超高速パルス化＆雑魚敵を完全シャットアウト。',
        '【極】巨大重力フィールドで周囲の敵を溶かす！',
      ],
    },
    boomerang: {
      id: 'boomerang',
      name: '貫通ブーメラン刃',
      icon: '🪃',
      color: '#fb923c',
      maxLv: 6,
      desc: [
        '敵を貫通しながら往復する大型ブレードを投擲。',
        '投擲数 +1、威力UP。',
        '刃のサイズ拡大＆投擲間隔短縮。',
        '投擲数 +1（計3本）、飛距離・速度UP。',
        '威力大幅UP＆投擲間隔さらに短縮。',
        '【極】4方向の巨大斬撃ブーメランが乱舞！',
      ],
    },
    meteor: {
      id: 'meteor',
      name: 'メテオ・ノヴァ',
      icon: '☄️',
      color: '#f43f5e',
      maxLv: 6,
      desc: [
        '敵の密集地帯へ大爆発する隕石を投下。',
        '爆発範囲拡大＆威力UP。',
        '同時投下数 +1、クールダウン短縮。',
        '爆発威力大幅UP＆衝撃波強化。',
        '同時投下数 +1（計3発）、範囲さらに拡大。',
        '【極】4連続カタストロフィ隕石で大群を一掃！',
      ],
    },
  };

  const PASSIVES = {
    might: { id: 'might', name: 'バーサーカーコア', icon: '⚔️', color: '#ef4444', maxLv: 5, desc: '全武器のダメージ +18%' },
    haste: { id: 'haste', name: 'オーバードライブ', icon: '⏱️', color: '#38bdf8', maxLv: 5, desc: '全武器の攻撃クールダウン -11%' },
    magnet: { id: 'magnet', name: 'マグネットリング', icon: '🧲', color: '#60a5fa', maxLv: 5, desc: '経験値ジェム吸収範囲 +45%' },
    swift: { id: 'swift', name: 'ブースターブーツ', icon: '👟', color: '#34d399', maxLv: 5, desc: '移動速度 +12% ＆ ダッシュ短縮' },
    vital: { id: 'vital', name: 'バイタルリアクター', icon: '❤️', color: '#f472b6', maxLv: 5, desc: '最大HP +25 ＆ HP即時回復・自然回復UP' },
  };

  const META_UPGRADES = [
    { id: 'might', name: '初期攻撃力', icon: '⚔️', maxLv: 5, baseCost: 40, perLv: '+10% DMG' },
    { id: 'hp', name: '初期最大HP', icon: '❤️', maxLv: 5, baseCost: 35, perLv: '+20 HP' },
    { id: 'speed', name: '初期移動速度', icon: '👟', maxLv: 5, baseCost: 35, perLv: '+6% SPD' },
    { id: 'xp', name: '獲得経験値UP', icon: '💎', maxLv: 5, baseCost: 50, perLv: '+12% EXP' },
    { id: 'magnet', name: '初期回収範囲', icon: '🧲', maxLv: 5, baseCost: 30, perLv: '+20% 範囲' },
  ];

  // =========================================================================
  // 2. Web Audio API サウンド（スロットリング付き）
  // =========================================================================
  let audioCtx = null;
  const lastSfxTime = {};

  function getAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playSfx(enabled, type, pitchOffset = 0) {
    if (!enabled) return;
    const nowMs = performance.now();
    const minGap = type === 'gem' ? 45 : type === 'hit' ? 55 : 25;
    if (nowMs - (lastSfxTime[type] || 0) < minGap) return;
    lastSfxTime[type] = nowMs;

    try {
      const ctx = getAudio();
      if (!ctx) return;
      const t = ctx.currentTime;

      if (type === 'gem') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const base = 660 + Math.min(480, pitchOffset * 45);
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, t + 0.06);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.08);
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.exponentialRampToValueAtTime(75, t + 0.05);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      } else if (type === 'shoot') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
        gain.gain.setValueAtTime(0.035, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      } else if (type === 'thunder' || type === 'meteor') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(type === 'thunder' ? 320 : 140, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
        gain.gain.setValueAtTime(0.07, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      } else if (type === 'levelup') {
        [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + i * 0.06);
          gain.gain.setValueAtTime(0.08, t + i * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + i * 0.06);
          osc.stop(t + i * 0.06 + 0.17);
        });
      } else if (type === 'hurt') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.linearRampToValueAtTime(65, t + 0.14);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      } else if (type === 'dash') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(640, t + 0.1);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      }
    } catch {
      // ignore audio errors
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
      .ysv-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        background: #080a16;
        color: #f8fafc;
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
        position: relative;
      }
      .ysv-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 11px;
        background: #0f1326;
        border-bottom: 1px solid #1e293b;
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ysv-brand {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-weight: 900;
        font-size: 13.5px;
      }
      .ysv-logo {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #7c3aed, #ec4899);
        color: #fff;
        font-size: 11.5px;
      }
      .ysv-mono { font-family: "JetBrains Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
      .ysv-btn {
        border: 1px solid #334155;
        border-radius: 999px;
        background: #161d36;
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
      .ysv-btn:hover { background: #222c4f; border-color: #64748b; }
      .ysv-btn.is-primary {
        background: linear-gradient(135deg, #7c3aed, #ec4899);
        border-color: transparent;
        color: #fff;
      }
      .ysv-btn.is-primary:hover { filter: brightness(1.1); }
      .ysv-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .ysv-stage {
        flex: 1;
        min-height: 0;
        position: relative;
        overflow: hidden;
        background: #090b16;
      }
      .ysv-canvas {
        width: 100%;
        height: 100%;
        display: block;
        cursor: crosshair;
        touch-action: none;
      }
      /* ゲーム内HUD */
      .ysv-hud {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 8px 10px;
      }
      .ysv-xp-track {
        height: 9px;
        width: 100%;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.45);
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      }
      .ysv-xp-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #38bdf8, #a855f7, #ec4899);
        transition: width 0.12s ease-out;
      }
      .ysv-hud-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        margin-top: 6px;
      }
      .ysv-pill-box {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 10px;
        border-radius: 9px;
        background: rgba(11, 15, 31, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.22);
        backdrop-filter: blur(4px);
      }
      .ysv-slots {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
        max-width: 65%;
      }
      .ysv-slot {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 6px;
        border-radius: 7px;
        background: rgba(15, 23, 42, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.28);
        font-size: 10.5px;
        font-weight: 800;
      }
      .ysv-boss-bar {
        align-self: center;
        width: min(360px, 75%);
        padding: 5px 10px;
        border-radius: 10px;
        background: rgba(24, 10, 22, 0.85);
        border: 1px solid rgba(244, 63, 94, 0.6);
      }
      /* オーバーレイ共通 */
      .ysv-overlay {
        position: absolute;
        inset: 0;
        background: rgba(7, 9, 20, 0.84);
        backdrop-filter: blur(7px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 14px;
        z-index: 10;
        overflow-y: auto;
      }
      .ysv-overlay[hidden] { display: none; }
      .ysv-modal {
        width: 100%;
        max-width: 720px;
        background: #11162c;
        border: 1px solid #2b3861;
        border-radius: 16px;
        padding: 16px 18px;
        box-shadow: 0 24px 55px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 100%;
        overflow-y: auto;
      }
      .ysv-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
      }
      @media (max-width: 660px) {
        .ysv-grid-3 { grid-template-columns: 1fr; }
      }
      .ysv-card {
        border: 1px solid #2c3a63;
        border-radius: 12px;
        background: #171f3c;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        cursor: pointer;
        text-align: left;
        color: #f8fafc;
        transition: transform 0.12s, border-color 0.12s, background 0.12s;
      }
      .ysv-card:hover {
        transform: translateY(-2px);
        border-color: #a855f7;
        background: #1e284d;
      }
      .ysv-card.is-sel {
        border-color: #ec4899;
        background: rgba(236, 72, 153, 0.15);
        box-shadow: 0 0 0 1px rgba(236, 72, 153, 0.45);
      }
      .ysv-shop-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
        gap: 7px;
      }
      .ysv-shop-item {
        padding: 8px 9px;
        border-radius: 10px;
        background: #0d1226;
        border: 1px solid #233054;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ysv-tag {
        display: inline-block;
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        width: fit-content;
      }
    `;
    document.head.appendChild(style);
  }

  function loadSave() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      coins: typeof raw?.coins === 'number' ? raw.coins : 0,
      bestTime: typeof raw?.bestTime === 'number' ? raw.bestTime : 0,
      bestKills: typeof raw?.bestKills === 'number' ? raw.bestKills : 0,
      selectedChar: CHARACTERS.some((c) => c.id === raw?.selectedChar) ? raw.selectedChar : 'knight',
      sound: typeof raw?.sound === 'boolean' ? raw.sound : true,
      meta: {
        might: Number(raw?.meta?.might) || 0,
        hp: Number(raw?.meta?.hp) || 0,
        speed: Number(raw?.meta?.speed) || 0,
        xp: Number(raw?.meta?.xp) || 0,
        magnet: Number(raw?.meta?.magnet) || 0,
      },
    };
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiSurvivors',
    description: '自動攻撃×3択スキル強化×永続アップグレードで押し寄せる大群をなぎ倒す、中毒性抜群のヴァンサバ系ローグライクアクション',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="m14.5 6.5 1.8-1.8a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4L17.5 9.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>',
    accent: 'linear-gradient(135deg, #7c3aed, #ec4899)',
    width: 920,
    height: 640,
    minWidth: 620,
    minHeight: 480,
    order: 540,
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

      // =========================================================================
      // 4. DOM 構築
      // =========================================================================
      body.innerHTML = `
        <div class="ysv-app" tabindex="0">
          <header class="ysv-topbar">
            <div class="ysv-brand">
              <span class="ysv-logo">YuiSurvivors</span>
              <span style="font-size:11px;color:#94a3b8" id="ysv-top-status">サバイバー出撃準備</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span class="ysv-mono" id="ysv-coin-top" style="color:#facc15;font-weight:900">🪙 ${save.coins}</span>
              <button type="button" class="ysv-btn" id="ysv-pause-btn" hidden>⏸ 一時停止</button>
              <button type="button" class="ysv-btn" id="ysv-sound-btn">${save.sound ? '🔊 SE ON' : '🔇 SE OFF'}</button>
              <button type="button" class="ysv-btn" id="ysv-home-btn" hidden>🏠 タイトルへ</button>
            </div>
          </header>

          <div class="ysv-stage" id="ysv-stage">
            <canvas class="ysv-canvas" id="ysv-canvas"></canvas>

            <!-- プレイ中HUD -->
            <div class="ysv-hud" id="ysv-hud" hidden>
              <div>
                <div class="ysv-xp-track"><div class="ysv-xp-fill" id="ysv-xp-fill"></div></div>
                <div class="ysv-hud-row">
                  <div class="ysv-pill-box">
                    <strong class="ysv-mono" id="ysv-lv" style="color:#38bdf8;font-size:13px">LV 1</strong>
                    <span class="ysv-mono" id="ysv-hp-txt" style="color:#f472b6;font-weight:800">HP 100/100</span>
                    <span class="ysv-mono" id="ysv-dash-txt" style="color:#34d399;font-size:10.5px">DASH READY</span>
                  </div>
                  <div class="ysv-pill-box">
                    <strong class="ysv-mono" id="ysv-time" style="font-size:14px;color:#f8fafc">00:00</strong>
                    <span class="ysv-mono" id="ysv-kills" style="color:#fb923c;font-weight:800">💀 0</span>
                    <span class="ysv-mono" id="ysv-run-coins" style="color:#facc15;font-weight:800">🪙 0</span>
                  </div>
                </div>
                <div class="ysv-hud-row">
                  <div class="ysv-slots" id="ysv-slots"></div>
                </div>
              </div>

              <div class="ysv-boss-bar" id="ysv-boss-bar" hidden>
                <div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:900;color:#fda4af;margin-bottom:3px">
                  <span id="ysv-boss-name">👑 BOSS</span>
                  <span class="ysv-mono" id="ysv-boss-hp">100%</span>
                </div>
                <div style="height:7px;border-radius:999px;background:#3f0d1e;overflow:hidden">
                  <div id="ysv-boss-fill" style="height:100%;width:100%;background:linear-gradient(90deg,#ef4444,#f43f5e)"></div>
                </div>
              </div>
            </div>

            <!-- タイトル・キャラ選択・永続強化オーバーレイ -->
            <div class="ysv-overlay" id="ysv-title-ov">
              <div class="ysv-modal" id="ysv-title-modal"></div>
            </div>

            <!-- レベルアップ3択オーバーレイ -->
            <div class="ysv-overlay" id="ysv-lv-ov" hidden>
              <div class="ysv-modal" id="ysv-lv-modal"></div>
            </div>

            <!-- ポーズ・ゲームオーバーオーバーレイ -->
            <div class="ysv-overlay" id="ysv-end-ov" hidden>
              <div class="ysv-modal" id="ysv-end-modal" style="max-width:460px;text-align:center"></div>
            </div>
          </div>
        </div>
      `;

      const appEl = body.querySelector('.ysv-app');
      const stageEl = body.querySelector('#ysv-stage');
      const canvas = body.querySelector('#ysv-canvas');
      const ctx2d = canvas.getContext('2d');
      const hudEl = body.querySelector('#ysv-hud');
      const titleOv = body.querySelector('#ysv-title-ov');
      const titleModal = body.querySelector('#ysv-title-modal');
      const lvOv = body.querySelector('#ysv-lv-ov');
      const lvModal = body.querySelector('#ysv-lv-modal');
      const endOv = body.querySelector('#ysv-end-ov');
      const endModal = body.querySelector('#ysv-end-modal');
      const pauseBtn = body.querySelector('#ysv-pause-btn');
      const homeBtn = body.querySelector('#ysv-home-btn');
      const coinTopEl = body.querySelector('#ysv-coin-top');
      const topStatusEl = body.querySelector('#ysv-top-status');

      let cw = 800;
      let ch = 560;
      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const r = stageEl.getBoundingClientRect();
        cw = Math.max(300, Math.floor(r.width));
        ch = Math.max(240, Math.floor(r.height));
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const ro = new ResizeObserver(resizeCanvas);
      ro.observe(stageEl);
      resizeCanvas();

      // =========================================================================
      // 5. ゲーム状態＆エンティティ管理
      // =========================================================================
      let state = 'title'; // 'title' | 'playing' | 'levelup' | 'paused' | 'gameover'
      let currentChoices = [];
      let gemPitchStreak = 0;
      let gemPitchReset = 0;

      const keys = {};
      const pointer = { down: false, x: 0, y: 0 };

      let run = null;

      function createRun(charId) {
        const chDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
        const maxHp = chDef.hp + save.meta.hp * 20;
        const speed = chDef.speed * (1 + save.meta.speed * 0.06);
        return {
          char: chDef,
          elapsed: 0,
          kills: 0,
          coinsEarned: 0,
          nextBossTime: 90,
          spawnAcc: 0,
          screenShake: 0,
          flashAlpha: 0,
          player: {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            facingX: 1,
            facingY: 0,
            r: 14,
            hp: maxHp,
            maxHp,
            baseSpeed: speed,
            baseMight: chDef.might * (1 + save.meta.might * 0.1),
            xpMult: 1 + save.meta.xp * 0.12,
            baseMagnet: 76 * (1 + save.meta.magnet * 0.2),
            lv: 1,
            xp: 0,
            xpNext: 12,
            invuln: 0,
            dashTimer: 0,
            dashCd: 0,
            dashDirX: 1,
            dashDirY: 0,
            regenAcc: 0,
          },
          weapons: { [chDef.startWeapon]: 1 },
          passives: {},
          cd: { plasma: 0, lightning: 0.6, aura: 0, boomerang: 0.4, meteor: 1.0 },
          orbitAngle: 0,
          orbitHitMap: new Map(),
          enemies: [],
          bullets: [],
          gems: [],
          pickups: [],
          effects: [],
          popups: [],
          nextEid: 1,
        };
      }

      // ステータス計算ヘルパー
      function getMight(r) {
        return r.player.baseMight * (1 + (r.passives.might || 0) * 0.18);
      }
      function getCdMult(r) {
        return Math.max(0.38, 1 - (r.passives.haste || 0) * 0.11);
      }
      function getMoveSpeed(r) {
        return r.player.baseSpeed * (1 + (r.passives.swift || 0) * 0.12);
      }
      function getMagnetRange(r) {
        return r.player.baseMagnet * (1 + (r.passives.magnet || 0) * 0.45);
      }

      // =========================================================================
      // 6. タイトル画面＆ショップ描画
      // =========================================================================
      function renderTitleModal() {
        coinTopEl.textContent = `🪙 ${save.coins}`;
        titleModal.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <div style="font-size:20px;font-weight:900;background:linear-gradient(90deg,#38bdf8,#c084fc,#ec4899);-webkit-background-clip:text;color:transparent">
                ⚔️ YuiSurvivors
              </div>
              <div style="font-size:11.5px;color:#94a3b8">自動攻撃×3択スキル進化で大群をなぎ倒すローグライク・サバイバー</div>
            </div>
            <div style="display:flex;gap:10px;font-size:11px;color:#cbd5e1" class="ysv-mono">
              <span>🏆 最長 ${formatTime(save.bestTime)}</span>
              <span>💀 最多 ${save.bestKills}体</span>
              <span style="color:#facc15;font-weight:900">🪙 ${save.coins}</span>
            </div>
          </div>

          <div>
            <strong style="font-size:11.5px;color:#cbd5e1;display:block;margin-bottom:6px">1. サバイバーを選択</strong>
            <div class="ysv-grid-3">
              ${CHARACTERS.map((c) => {
                const w = WEAPONS[c.startWeapon];
                return `
                  <button type="button" class="ysv-card${save.selectedChar === c.id ? ' is-sel' : ''}" data-pick-char="${c.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <strong style="font-size:13.5px;color:${c.color}">${esc(c.name)}</strong>
                      <span style="font-size:16px">${w.icon}</span>
                    </div>
                    <span class="ysv-tag" style="background:rgba(148,163,184,0.16);color:#cbd5e1">${esc(c.badge)}</span>
                    <div style="font-size:10.5px;color:#94a3b8;line-height:1.45">${esc(c.desc)}</div>
                    <div class="ysv-mono" style="font-size:10px;color:#cbd5e1;margin-top:auto">
                      初期武器: ${esc(w.name)} ／ HP ${c.hp + save.meta.hp * 20}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <strong style="font-size:11.5px;color:#cbd5e1">2. 永続パワーアップ（コイン消費でずっと強化）</strong>
              <span style="font-size:10.5px;color:#94a3b8">敵・ボス撃破でコイン獲得</span>
            </div>
            <div class="ysv-shop-grid">
              ${META_UPGRADES.map((u) => {
                const lv = save.meta[u.id] || 0;
                const maxed = lv >= u.maxLv;
                const cost = Math.round(u.baseCost * (1 + lv * 0.8));
                return `
                  <div class="ysv-shop-item">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <span style="font-weight:800;font-size:11px">${u.icon} ${esc(u.name)}</span>
                      <span class="ysv-mono" style="font-size:10px;color:#38bdf8">Lv${lv}/${u.maxLv}</span>
                    </div>
                    <div style="font-size:10px;color:#94a3b8">${esc(u.perLv)}</div>
                    <button type="button" class="ysv-btn${!maxed && save.coins >= cost ? ' is-primary' : ''}" data-buy-meta="${u.id}" ${maxed || save.coins < cost ? 'disabled' : ''} style="justify-content:center;margin-top:2px">
                      ${maxed ? 'MAX' : `🪙 ${cost} 強化`}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:4px;border-top:1px solid #1e293b">
            <div style="font-size:10.5px;color:#94a3b8;line-height:1.5">
              操作：<strong>WASD / 矢印キー</strong> または <strong>マウス押しっぱなし移動</strong><br />
              回避：<strong>Space / Shift</strong> で無敵ダッシュ ／ <strong>1・2・3</strong> でスキル即選択
            </div>
            <button type="button" class="ysv-btn is-primary" id="ysv-start-btn" style="padding:10px 26px;font-size:14px">
              🔥 出撃して無双する
            </button>
          </div>
        `;

        titleModal.querySelectorAll('[data-pick-char]').forEach((b) => {
          b.addEventListener('click', () => {
            save.selectedChar = b.dataset.pickChar;
            persist();
            renderTitleModal();
          });
        });

        titleModal.querySelectorAll('[data-buy-meta]').forEach((b) => {
          b.addEventListener('click', () => {
            const u = META_UPGRADES.find((x) => x.id === b.dataset.buyMeta);
            if (!u) return;
            const lv = save.meta[u.id] || 0;
            const cost = Math.round(u.baseCost * (1 + lv * 0.8));
            if (lv >= u.maxLv || save.coins < cost) return;
            save.coins -= cost;
            save.meta[u.id] = lv + 1;
            persist();
            playSfx(save.sound, 'levelup');
            renderTitleModal();
          });
        });

        titleModal.querySelector('#ysv-start-btn')?.addEventListener('click', startNewRun);
      }

      // =========================================================================
      // 7. レベルアップ3択システム
      // =========================================================================
      function buildLevelUpChoices(r) {
        const pool = [];
        Object.values(WEAPONS).forEach((w) => {
          const cur = r.weapons[w.id] || 0;
          if (cur < w.maxLv) {
            pool.push({
              kind: 'weapon',
              id: w.id,
              name: w.name,
              icon: w.icon,
              color: w.color,
              curLv: cur,
              nextLv: cur + 1,
              isNew: cur === 0,
              desc: w.desc[cur],
            });
          }
        });
        Object.values(PASSIVES).forEach((p) => {
          const cur = r.passives[p.id] || 0;
          if (cur < p.maxLv) {
            pool.push({
              kind: 'passive',
              id: p.id,
              name: p.name,
              icon: p.icon,
              color: p.color,
              curLv: cur,
              nextLv: cur + 1,
              isNew: cur === 0,
              desc: p.desc,
            });
          }
        });

        // シャッフルして3択抽出
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        const picked = pool.slice(0, 3);
        // もし全スキル最大近くで候補が足りない場合はボーナス選択肢を補充
        while (picked.length < 3) {
          picked.push({
            kind: 'bonus',
            id: picked.length === 1 ? 'coin_bag' : 'heal_nova',
            name: picked.length === 1 ? '黄金コイン袋' : '聖なる全回復ノヴァ',
            icon: picked.length === 1 ? '🪙' : '✨',
            color: '#facc15',
            curLv: 0,
            nextLv: 1,
            isNew: false,
            desc: picked.length === 1 ? 'コイン +35 獲得 ＆ 攻撃力 +5%' : 'HPを50%回復し周囲の敵を吹き飛ばす！',
          });
        }
        return picked;
      }

      function openLevelUpModal(titleText = '✨ LEVEL UP! スキルを選択') {
        state = 'levelup';
        currentChoices = buildLevelUpChoices(run);
        playSfx(save.sound, 'levelup');

        lvModal.innerHTML = `
          <div style="text-align:center">
            <div style="font-size:20px;font-weight:900;color:#facc15">${esc(titleText)}</div>
            <div style="font-size:11px;color:#94a3b8">クリック または キーボード [1] [2] [3] で強化を適用</div>
          </div>
          <div class="ysv-grid-3">
            ${currentChoices
              .map(
                (c, idx) => `
              <button type="button" class="ysv-card" data-choice="${idx}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span style="font-size:24px">${c.icon}</span>
                  <span class="ysv-tag" style="background:${c.isNew ? 'rgba(16,185,129,0.22)' : 'rgba(56,189,248,0.2)'};color:${c.isNew ? '#34d399' : '#7dd3fc'}">
                    ${c.kind === 'bonus' ? 'BONUS' : c.isNew ? 'NEW!' : `Lv.${c.curLv} → Lv.${c.nextLv}`}
                  </span>
                </div>
                <strong style="font-size:14px;color:${c.color}">${esc(c.name)}</strong>
                <div style="font-size:11px;color:#cbd5e1;line-height:1.5;min-height:42px">${esc(c.desc)}</div>
                <div class="ysv-mono" style="font-size:10px;color:#64748b;margin-top:auto">キー [${idx + 1}] で決定</div>
              </button>
            `
              )
              .join('')}
          </div>
        `;

        lvModal.querySelectorAll('[data-choice]').forEach((b) => {
          b.addEventListener('click', () => applyChoice(Number(b.dataset.choice)));
        });
        lvOv.hidden = false;
      }

      function applyChoice(idx) {
        if (state !== 'levelup' || !currentChoices[idx]) return;
        const c = currentChoices[idx];
        if (c.kind === 'weapon') {
          run.weapons[c.id] = (run.weapons[c.id] || 0) + 1;
        } else if (c.kind === 'passive') {
          run.passives[c.id] = (run.passives[c.id] || 0) + 1;
          if (c.id === 'vital') {
            run.player.maxHp += 25;
            run.player.hp = Math.min(run.player.maxHp, run.player.hp + 30);
          }
        } else if (c.id === 'coin_bag') {
          run.coinsEarned += 35;
          run.player.baseMight += 0.05;
        } else {
          run.player.hp = Math.min(run.player.maxHp, run.player.hp + run.player.maxHp * 0.5);
          triggerScreenBomb(260, 40 * getMight(run));
        }

        lvOv.hidden = true;
        state = 'playing';
        updateHud();
        appEl.focus();
      }

      // =========================================================================
      // 8. ゲーム開始・一時停止・ゲームオーバー
      // =========================================================================
      function startNewRun() {
        run = createRun(save.selectedChar);
        state = 'playing';
        titleOv.hidden = true;
        lvOv.hidden = true;
        endOv.hidden = true;
        hudEl.hidden = false;
        pauseBtn.hidden = false;
        homeBtn.hidden = false;
        pauseBtn.textContent = '⏸ 一時停止';
        topStatusEl.textContent = `${run.char.name} 出撃中`;
        updateHud();
        appEl.focus();
      }

      function goToTitle() {
        if (run && run.coinsEarned > 0 && state !== 'gameover') {
          save.coins += run.coinsEarned;
          persist();
        }
        state = 'title';
        run = null;
        hudEl.hidden = true;
        lvOv.hidden = true;
        endOv.hidden = true;
        pauseBtn.hidden = true;
        homeBtn.hidden = true;
        titleOv.hidden = false;
        topStatusEl.textContent = 'サバイバー出撃準備';
        renderTitleModal();
      }

      function togglePause() {
        if (state === 'playing') {
          state = 'paused';
          pauseBtn.textContent = '▶ 再開';
          endModal.innerHTML = `
            <div style="font-size:20px;font-weight:900;color:#38bdf8">⏸ PAUSED</div>
            <div style="font-size:12px;color:#94a3b8">生存時間 ${formatTime(run.elapsed)} ／ 撃破 ${run.kills}体 ／ LV ${run.player.lv}</div>
            <div style="display:flex;gap:8px;justify-content:center;margin-top:6px">
              <button type="button" class="ysv-btn is-primary" id="ysv-resume-btn" style="padding:8px 20px">▶ 戦闘を再開</button>
              <button type="button" class="ysv-btn" id="ysv-quit-btn">🏠 帰還（コイン持ち帰り）</button>
            </div>
          `;
          endModal.querySelector('#ysv-resume-btn')?.addEventListener('click', togglePause);
          endModal.querySelector('#ysv-quit-btn')?.addEventListener('click', goToTitle);
          endOv.hidden = false;
        } else if (state === 'paused') {
          state = 'playing';
          pauseBtn.textContent = '⏸ 一時停止';
          endOv.hidden = true;
          appEl.focus();
        }
      }

      function triggerGameOver() {
        state = 'gameover';
        playSfx(save.sound, 'hurt');

        const bonusCoins = Math.floor(run.elapsed / 12) + Math.floor(run.kills / 15);
        const totalGain = run.coinsEarned + bonusCoins;
        save.coins += totalGain;
        const isBestTime = run.elapsed > save.bestTime;
        if (isBestTime) save.bestTime = Math.floor(run.elapsed);
        if (run.kills > save.bestKills) save.bestKills = run.kills;
        persist();
        coinTopEl.textContent = `🪙 ${save.coins}`;

        if (isBestTime && run.elapsed >= 30) {
          OS.notify('🏆 YuiSurvivors 記録更新！', `生存 ${formatTime(run.elapsed)} ／ 撃破 ${run.kills}体`, { silent: true });
        }

        endModal.innerHTML = `
          <div style="font-size:24px;font-weight:900;color:#fb7185">💀 GAME OVER</div>
          <div style="font-size:12px;color:#cbd5e1">${esc(run.char.name)} は大群に飲み込まれた…</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0" class="ysv-mono">
            <div class="ysv-shop-item"><span style="color:#94a3b8;font-size:10px">生存時間</span><strong style="font-size:16px;color:#38bdf8">${formatTime(run.elapsed)}</strong></div>
            <div class="ysv-shop-item"><span style="color:#94a3b8;font-size:10px">撃破数</span><strong style="font-size:16px;color:#fb923c">${run.kills}体</strong></div>
            <div class="ysv-shop-item"><span style="color:#94a3b8;font-size:10px">到達レベル</span><strong style="font-size:16px;color:#c084fc">LV ${run.player.lv}</strong></div>
            <div class="ysv-shop-item"><span style="color:#94a3b8;font-size:10px">獲得コイン</span><strong style="font-size:16px;color:#facc15">+${totalGain} 🪙</strong></div>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:4px;flex-wrap:wrap">
            <button type="button" class="ysv-btn is-primary" id="ysv-retry-btn" style="padding:8px 20px;font-size:13px">🔥 もう一回出撃</button>
            <button type="button" class="ysv-btn" id="ysv-shop-btn" style="padding:8px 16px">🛒 永続強化ショップへ</button>
          </div>
        `;
        endModal.querySelector('#ysv-retry-btn')?.addEventListener('click', startNewRun);
        endModal.querySelector('#ysv-shop-btn')?.addEventListener('click', goToTitle);
        endOv.hidden = false;
      }

      // =========================================================================
      // 9. 戦闘・武器発射・敵スポーン・ダメージ処理
      // =========================================================================
      function addPopup(x, y, text, color = '#fff', big = false) {
        if (run.popups.length > 65) run.popups.shift();
        run.popups.push({ x, y, vy: -36, text, color, big, life: 0.65, maxLife: 0.65 });
      }

      function spawnParticles(x, y, color, count = 6) {
        for (let i = 0; i < count; i++) {
          if (run.effects.length > 140) run.effects.shift();
          const ang = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 130;
          run.effects.push({
            kind: 'part',
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 2 + Math.random() * 2.6,
            color,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6,
          });
        }
      }

      function spawnGem(x, y, val) {
        // ジェムが多すぎたら近くのジェムに統合して60fps維持
        if (run.gems.length > 210) {
          for (let i = 0; i < 18; i++) {
            const g = run.gems[i];
            if (g && Math.hypot(g.x - x, g.y - y) < 160) {
              g.val += val;
              return;
            }
          }
          run.gems[0].val += val;
          return;
        }
        run.gems.push({ x, y, val, magnet: false });
      }

      function triggerScreenBomb(radius, dmg) {
        run.screenShake = Math.max(run.screenShake, 0.35);
        run.flashAlpha = 0.45;
        run.effects.push({
          kind: 'ring',
          x: run.player.x,
          y: run.player.y,
          r: 20,
          maxR: radius,
          color: '#facc15',
          life: 0.35,
          maxLife: 0.35,
        });
        run.enemies.forEach((e) => {
          const d = Math.hypot(e.x - run.player.x, e.y - run.player.y);
          if (d <= radius) {
            damageEnemy(e, dmg, (e.x - run.player.x) / (d || 1), (e.y - run.player.y) / (d || 1), 220);
          }
        });
      }

      function damageEnemy(e, rawDmg, kbX = 0, kbY = 0, kbForce = 70) {
        if (e.dead) return;
        const isCrit = Math.random() < 0.14;
        const dmg = Math.max(1, Math.round(rawDmg * (isCrit ? 1.65 : 1)));
        e.hp -= dmg;
        e.hitFlash = 0.11;
        if (!e.isBoss) {
          e.kx += kbX * kbForce;
          e.ky += kbY * kbForce;
        }
        playSfx(save.sound, 'hit');
        addPopup(e.x + (Math.random() - 0.5) * 14, e.y - e.r, isCrit ? `${dmg}!` : String(dmg), isCrit ? '#fde047' : '#f8fafc', isCrit);

        if (e.hp <= 0) {
          e.dead = true;
          run.kills += 1;
          spawnParticles(e.x, e.y, e.color, e.isBoss ? 26 : 7);

          if (e.isBoss) {
            run.coinsEarned += 30;
            run.screenShake = 0.4;
            spawnGem(e.x, e.y, 45);
            run.pickups.push({ x: e.x + 18, y: e.y, kind: 'chest' });
            OS.notify('👑 ボス撃破！', '宝箱からスキル強化＆大量コインを獲得！', { silent: true });
          } else {
            spawnGem(e.x, e.y, e.xp);
            if (Math.random() < 0.08) run.coinsEarned += e.elite ? 5 : 1;
            const dropRoll = Math.random();
            if (dropRoll < 0.008) run.pickups.push({ x: e.x, y: e.y, kind: 'magnet' });
            else if (dropRoll < 0.015) run.pickups.push({ x: e.x, y: e.y, kind: 'meat' });
            else if (dropRoll < 0.019) run.pickups.push({ x: e.x, y: e.y, kind: 'bomb' });
          }
        }
      }

      function spawnEnemy(isBoss = false) {
        if (!isBoss && run.enemies.length >= 165) return;
        const mins = run.elapsed / 60;
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.hypot(cw, ch) * 0.55 + 45;
        const x = run.player.x + Math.cos(ang) * dist;
        const y = run.player.y + Math.sin(ang) * dist;

        if (isBoss) {
          const tier = Math.floor(run.elapsed / 90);
          const hp = Math.round(420 * Math.pow(1.75, tier));
          run.enemies.push({
            id: run.nextEid++,
            x,
            y,
            r: 30,
            hp,
            maxHp: hp,
            speed: 78 + Math.min(35, tier * 8),
            dmg: 22 + tier * 6,
            xp: 50,
            color: '#f43f5e',
            shape: 'boss',
            name: tier <= 1 ? '👑 アビスロード' : `👑 オメガ・タイタン Mk.${tier}`,
            isBoss: true,
            elite: true,
            kx: 0,
            ky: 0,
            hitFlash: 0,
            dead: false,
          });
          addPopup(run.player.x, run.player.y - 45, '⚠ BOSS 出現！', '#fda4af', true);
          return;
        }

        // 時間経過でバリエーション拡大
        const r = Math.random();
        let type = 'slime';
        if (mins > 0.5 && r < 0.32) type = 'bat';
        if (mins > 1.2 && r < 0.24) type = 'skeleton';
        if (mins > 2.2 && r < 0.16) type = 'golem';

        const scale = 1 + mins * 0.55 + Math.pow(mins, 1.45) * 0.22;
        const elite = mins > 0.8 && Math.random() < 0.045;

        const defs = {
          slime: { r: 12, hp: 18, speed: 68, dmg: 8, xp: 3, color: '#4ade80', shape: 'circle' },
          bat: { r: 10, hp: 13, speed: 112, dmg: 7, xp: 4, color: '#c084fc', shape: 'diamond' },
          skeleton: { r: 13, hp: 32, speed: 82, dmg: 11, xp: 6, color: '#e2e8f0', shape: 'square' },
          golem: { r: 19, hp: 74, speed: 56, dmg: 16, xp: 12, color: '#f97316', shape: 'hex' },
        };
        const d = defs[type];
        const hp = Math.round(d.hp * scale * (elite ? 2.6 : 1));

        run.enemies.push({
          id: run.nextEid++,
          x,
          y,
          r: d.r * (elite ? 1.28 : 1),
          hp,
          maxHp: hp,
          speed: d.speed * (1 + Math.min(0.45, mins * 0.08)),
          dmg: Math.round(d.dmg * (1 + mins * 0.25)),
          xp: Math.round(d.xp * (elite ? 3 : 1)),
          color: elite ? '#facc15' : d.color,
          shape: d.shape,
          isBoss: false,
          elite,
          kx: 0,
          ky: 0,
          hitFlash: 0,
          dead: false,
        });
      }

      function fireWeapons(dt) {
        const p = run.player;
        const might = getMight(run);
        const cdMult = getCdMult(run);

        // 1. プラズマ連射砲
        const pLv = run.weapons.plasma || 0;
        if (pLv > 0) {
          run.cd.plasma -= dt;
          if (run.cd.plasma <= 0 && run.enemies.length > 0) {
            const baseCd = [0, 0.72, 0.65, 0.54, 0.48, 0.40, 0.32][pLv];
            run.cd.plasma = baseCd * cdMult;
            const count = [0, 1, 2, 2, 3, 3, 5][pLv];
            const pierce = [0, 0, 0, 1, 1, 2, 3][pLv];
            const dmg = [0, 14, 18, 22, 27, 34, 42][pLv] * might;

            // 近い順にターゲット取得
            const sorted = run.enemies
              .map((e) => ({ e, d: Math.hypot(e.x - p.x, e.y - p.y) }))
              .filter((x) => x.d < 460)
              .sort((a, b) => a.d - b.d);

            if (sorted.length > 0) {
              playSfx(save.sound, 'shoot');
              for (let i = 0; i < count; i++) {
                const target = sorted[i % sorted.length].e;
                const ang = Math.atan2(target.y - p.y, target.x - p.x) + (count > 2 ? (i - (count - 1) / 2) * 0.09 : 0);
                run.bullets.push({
                  kind: 'plasma',
                  x: p.x,
                  y: p.y,
                  vx: Math.cos(ang) * 460,
                  vy: Math.sin(ang) * 460,
                  r: pLv >= 6 ? 7 : 5,
                  dmg,
                  pierce,
                  hitIds: new Set(),
                  life: 1.3,
                  color: pLv >= 6 ? '#f472b6' : '#38bdf8',
                });
              }
            }
          }
        }

        // 2. オービタルブレード（常時回転）
        const oLv = run.weapons.orbit || 0;
        if (oLv > 0) {
          const rotSpd = [0, 2.7, 3.3, 3.6, 4.2, 4.6, 5.5][oLv] / Math.max(0.55, cdMult);
          run.orbitAngle += dt * rotSpd;
          const count = [0, 2, 3, 3, 4, 5, 6][oLv];
          const radius = [0, 62, 66, 78, 82, 88, 96][oLv];
          const dmg = [0, 13, 17, 23, 28, 36, 48][oLv] * might;
          const nowMs = performance.now();

          for (let i = 0; i < count; i++) {
            const ang = run.orbitAngle + (Math.PI * 2 * i) / count;
            const bx = p.x + Math.cos(ang) * radius;
            const by = p.y + Math.sin(ang) * radius;
            for (let j = 0; j < run.enemies.length; j++) {
              const e = run.enemies[j];
              if (e.dead) continue;
              const d = Math.hypot(e.x - bx, e.y - by);
              if (d < e.r + 13) {
                const key = `${i}_${e.id}`;
                if (nowMs - (run.orbitHitMap.get(key) || 0) > 260) {
                  run.orbitHitMap.set(key, nowMs);
                  damageEnemy(e, dmg, (e.x - p.x) / (Math.hypot(e.x - p.x, e.y - p.y) || 1), (e.y - p.y) / (Math.hypot(e.x - p.x, e.y - p.y) || 1), 115);
                }
              }
            }
          }
          if (run.orbitHitMap.size > 400) run.orbitHitMap.clear();
        }

        // 3. サンダーボルト
        const lLv = run.weapons.lightning || 0;
        if (lLv > 0) {
          run.cd.lightning -= dt;
          if (run.cd.lightning <= 0 && run.enemies.length > 0) {
            const baseCd = [0, 2.1, 1.9, 1.55, 1.4, 1.2, 0.95][lLv];
            run.cd.lightning = baseCd * cdMult;
            const strikes = [0, 1, 2, 2, 3, 4, 6][lLv];
            const aoE = [0, 56, 66, 72, 78, 88, 102][lLv];
            const dmg = [0, 28, 36, 48, 58, 72, 95][lLv] * might;

            const inView = run.enemies.filter((e) => Math.abs(e.x - p.x) < cw * 0.52 && Math.abs(e.y - p.y) < ch * 0.52);
            if (inView.length > 0) {
              playSfx(save.sound, 'thunder');
              run.screenShake = Math.max(run.screenShake, 0.08);
              for (let i = 0; i < strikes; i++) {
                const t = inView[Math.floor(Math.random() * inView.length)];
                if (!t) break;
                run.effects.push({ kind: 'bolt', x: t.x, y: t.y, r: aoE, life: 0.24, maxLife: 0.24 });
                run.enemies.forEach((e) => {
                  const d = Math.hypot(e.x - t.x, e.y - t.y);
                  if (d <= aoE + e.r) {
                    damageEnemy(e, dmg, (e.x - t.x) / (d || 1), (e.y - t.y) / (d || 1), 95);
                  }
                });
              }
            }
          }
        }

        // 4. 聖域パルスオーラ
        const aLv = run.weapons.aura || 0;
        if (aLv > 0) {
          run.cd.aura -= dt;
          if (run.cd.aura <= 0) {
            const baseCd = [0, 0.65, 0.55, 0.5, 0.44, 0.35, 0.28][aLv];
            run.cd.aura = baseCd * cdMult;
            const rad = [0, 74, 88, 98, 114, 126, 146][aLv];
            const dmg = [0, 8, 11, 16, 22, 29, 40][aLv] * might;
            run.effects.push({ kind: 'ring', x: p.x, y: p.y, r: rad * 0.5, maxR: rad, color: '#a855f7', life: 0.22, maxLife: 0.22 });
            run.enemies.forEach((e) => {
              const d = Math.hypot(e.x - p.x, e.y - p.y);
              if (d <= rad + e.r) {
                damageEnemy(e, dmg, (e.x - p.x) / (d || 1), (e.y - p.y) / (d || 1), 130);
              }
            });
          }
        }

        // 5. 貫通ブーメラン刃
        const bLv = run.weapons.boomerang || 0;
        if (bLv > 0) {
          run.cd.boomerang -= dt;
          if (run.cd.boomerang <= 0) {
            const baseCd = [0, 1.85, 1.7, 1.45, 1.35, 1.12, 0.92][bLv];
            run.cd.boomerang = baseCd * cdMult;
            const count = [0, 1, 2, 2, 3, 3, 4][bLv];
            const size = [0, 12, 13, 16, 17, 19, 22][bLv];
            const dmg = [0, 22, 28, 35, 44, 58, 76][bLv] * might;

            const baseAng = Math.atan2(p.facingY, p.facingX);
            playSfx(save.sound, 'shoot');
            for (let i = 0; i < count; i++) {
              const ang = baseAng + (Math.PI * 2 * i) / count;
              run.bullets.push({
                kind: 'boomerang',
                x: p.x,
                y: p.y,
                vx: Math.cos(ang) * 390,
                vy: Math.sin(ang) * 390,
                ax: -Math.cos(ang) * 520,
                ay: -Math.sin(ang) * 520,
                r: size,
                dmg,
                spin: 0,
                hitTimes: new Map(),
                life: 1.65,
                color: '#fb923c',
              });
            }
          }
        }

        // 6. メテオ・ノヴァ
        const mLv = run.weapons.meteor || 0;
        if (mLv > 0) {
          run.cd.meteor -= dt;
          if (run.cd.meteor <= 0 && run.enemies.length > 0) {
            const baseCd = [0, 3.2, 2.9, 2.5, 2.2, 1.9, 1.55][mLv];
            run.cd.meteor = baseCd * cdMult;
            const count = [0, 1, 1, 2, 2, 3, 4][mLv];
            const rad = [0, 74, 92, 98, 112, 125, 145][mLv];
            const dmg = [0, 44, 58, 72, 96, 120, 160][mLv] * might;

            const inView = run.enemies.filter((e) => Math.abs(e.x - p.x) < cw * 0.5 && Math.abs(e.y - p.y) < ch * 0.5);
            if (inView.length > 0) {
              playSfx(save.sound, 'meteor');
              run.screenShake = Math.max(run.screenShake, 0.16);
              for (let i = 0; i < count; i++) {
                const t = inView[Math.floor(Math.random() * inView.length)];
                if (!t) break;
                run.effects.push({ kind: 'meteor', x: t.x, y: t.y, r: rad, life: 0.36, maxLife: 0.36 });
                spawnParticles(t.x, t.y, '#fb7185', 14);
                run.enemies.forEach((e) => {
                  const d = Math.hypot(e.x - t.x, e.y - t.y);
                  if (d <= rad + e.r) {
                    damageEnemy(e, dmg, (e.x - t.x) / (d || 1), (e.y - t.y) / (d || 1), 160);
                  }
                });
              }
            }
          }
        }
      }

      // =========================================================================
      // 10. ゲーム更新ステップ
      // =========================================================================
      function updatePlaying(dt) {
        const p = run.player;
        run.elapsed += dt;
        if (run.screenShake > 0) run.screenShake = Math.max(0, run.screenShake - dt);
        if (run.flashAlpha > 0) run.flashAlpha = Math.max(0, run.flashAlpha - dt * 1.4);
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
        if (gemPitchReset > 0) {
          gemPitchReset -= dt;
          if (gemPitchReset <= 0) gemPitchStreak = 0;
        }

        // 自然回復（バイタルリアクター所持時）
        const vitLv = run.passives.vital || 0;
        if (vitLv > 0 && p.hp < p.maxHp) {
          p.regenAcc += dt * (0.6 + vitLv * 0.55);
          if (p.regenAcc >= 1) {
            const heal = Math.floor(p.regenAcc);
            p.regenAcc -= heal;
            p.hp = Math.min(p.maxHp, p.hp + heal);
          }
        }

        // 移動入力（キーボード + マウスホールド）
        let ix = 0;
        let iy = 0;
        if (keys.KeyW || keys.ArrowUp) iy -= 1;
        if (keys.KeyS || keys.ArrowDown) iy += 1;
        if (keys.KeyA || keys.ArrowLeft) ix -= 1;
        if (keys.KeyD || keys.ArrowRight) ix += 1;

        if (ix === 0 && iy === 0 && pointer.down) {
          const dx = pointer.x - cw / 2;
          const dy = pointer.y - ch / 2;
          const d = Math.hypot(dx, dy);
          if (d > 14) {
            ix = dx / d;
            iy = dy / d;
          }
        }

        const len = Math.hypot(ix, iy);
        if (len > 0) {
          ix /= len;
          iy /= len;
          p.facingX = ix;
          p.facingY = iy;
        }

        if (p.dashTimer > 0) {
          p.dashTimer -= dt;
          const dashSpd = getMoveSpeed(run) * 2.85;
          p.x += p.dashDirX * dashSpd * dt;
          p.y += p.dashDirY * dashSpd * dt;
          if (Math.random() < 0.7) {
            run.effects.push({ kind: 'part', x: p.x, y: p.y, vx: 0, vy: 0, r: 9, color: run.char.color, life: 0.16, maxLife: 0.16 });
          }
        } else {
          const spd = getMoveSpeed(run);
          p.x += ix * spd * dt;
          p.y += iy * spd * dt;
        }

        // 敵スポーン（時間で加速）
        const mins = run.elapsed / 60;
        const spawnRate = Math.min(9.5, 1.45 + mins * 1.45);
        run.spawnAcc += dt * spawnRate;
        while (run.spawnAcc >= 1) {
          run.spawnAcc -= 1;
          spawnEnemy(false);
        }

        // ボス出現（90秒ごと）
        if (run.elapsed >= run.nextBossTime) {
          run.nextBossTime += 90;
          spawnEnemy(true);
        }

        // 自動武器発射
        fireWeapons(dt);

        // 弾丸更新
        const nowMs = performance.now();
        for (let i = run.bullets.length - 1; i >= 0; i--) {
          const b = run.bullets[i];
          b.life -= dt;
          if (b.kind === 'boomerang') {
            b.vx += b.ax * dt;
            b.vy += b.ay * dt;
            b.spin += dt * 16;
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          let remove = b.life <= 0;
          for (let j = 0; j < run.enemies.length && !remove; j++) {
            const e = run.enemies[j];
            if (e.dead) continue;
            const d = Math.hypot(e.x - b.x, e.y - b.y);
            if (d < e.r + b.r) {
              if (b.kind === 'plasma') {
                if (b.hitIds.has(e.id)) continue;
                b.hitIds.add(e.id);
                const vLen = Math.hypot(b.vx, b.vy) || 1;
                damageEnemy(e, b.dmg, b.vx / vLen, b.vy / vLen, 65);
                if (b.pierce <= 0) remove = true;
                else b.pierce -= 1;
              } else if (b.kind === 'boomerang') {
                if (nowMs - (b.hitTimes.get(e.id) || 0) > 220) {
                  b.hitTimes.set(e.id, nowMs);
                  damageEnemy(e, b.dmg, (e.x - b.x) / (d || 1), (e.y - b.y) / (d || 1), 90);
                }
              }
            }
          }
          if (remove) run.bullets.splice(i, 1);
        }

        // 敵移動＆衝突＆プレイヤー接触
        for (let i = run.enemies.length - 1; i >= 0; i--) {
          const e = run.enemies[i];
          if (e.dead) {
            run.enemies.splice(i, 1);
            continue;
          }
          if (e.hitFlash > 0) e.hitFlash -= dt;

          const dx = p.x - e.x;
          const dy = p.y - e.y;
          const dist = Math.hypot(dx, dy) || 1;

          // 遠すぎる通常敵はリスポーン整理
          if (!e.isBoss && dist > 1100) {
            run.enemies.splice(i, 1);
            continue;
          }

          e.x += ((dx / dist) * e.speed + e.kx) * dt;
          e.y += ((dy / dist) * e.speed + e.ky) * dt;
          e.kx *= Math.pow(0.05, dt);
          e.ky *= Math.pow(0.05, dt);

          // プレイヤー被弾
          if (dist < e.r + p.r - 2 && p.invuln <= 0 && p.dashTimer <= 0) {
            p.hp -= e.dmg;
            p.invuln = 0.45;
            run.screenShake = Math.max(run.screenShake, 0.22);
            playSfx(save.sound, 'hurt');
            addPopup(p.x, p.y - 20, `-${e.dmg}`, '#fb7185', true);
            if (p.hp <= 0) {
              p.hp = 0;
              updateHud();
              triggerGameOver();
              return;
            }
          }
        }

        // 敵同士の軽い押し出し（密集して完全に重ならないように）
        const eLen = run.enemies.length;
        for (let i = 0; i < eLen; i++) {
          const a = run.enemies[i];
          for (let j = i + 1; j < Math.min(eLen, i + 12); j++) {
            const b = run.enemies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minD = a.r + b.r;
            const dSq = dx * dx + dy * dy;
            if (dSq > 0.01 && dSq < minD * minD) {
              const d = Math.sqrt(dSq);
              const push = (minD - d) * 0.35;
              const nx = dx / d;
              const ny = dy / d;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
            }
          }
        }

        // 経験値ジェム回収
        const magR = getMagnetRange(run);
        for (let i = run.gems.length - 1; i >= 0; i--) {
          const g = run.gems[i];
          const dx = p.x - g.x;
          const dy = p.y - g.y;
          const d = Math.hypot(dx, dy);
          if (d < magR) g.magnet = true;
          if (g.magnet) {
            const pullSpd = 460;
            g.x += (dx / (d || 1)) * pullSpd * dt;
            g.y += (dy / (d || 1)) * pullSpd * dt;
          }
          if (d < p.r + 10) {
            p.xp += g.val * p.xpMult;
            run.gems.splice(i, 1);
            gemPitchStreak = Math.min(12, gemPitchStreak + 1);
            gemPitchReset = 0.35;
            playSfx(save.sound, 'gem', gemPitchStreak);

            if (p.xp >= p.xpNext) {
              p.xp -= p.xpNext;
              p.lv += 1;
              p.xpNext = Math.round(12 + p.lv * 9 + Math.pow(p.lv, 1.55) * 3.5);
              updateHud();
              openLevelUpModal(`✨ LEVEL ${p.lv} UP! スキルを1つ選択`);
              return;
            }
          }
        }

        // サプライズアイテム回収
        for (let i = run.pickups.length - 1; i >= 0; i--) {
          const it = run.pickups[i];
          const d = Math.hypot(p.x - it.x, p.y - it.y);
          if (d < p.r + 18) {
            run.pickups.splice(i, 1);
            if (it.kind === 'magnet') {
              run.gems.forEach((g) => { g.magnet = true; });
              addPopup(p.x, p.y - 26, '🧲 全ジェム吸収！', '#38bdf8', true);
              playSfx(save.sound, 'levelup');
            } else if (it.kind === 'meat') {
              p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
              addPopup(p.x, p.y - 26, '🍖 HP回復！', '#4ade80', true);
              playSfx(save.sound, 'gem', 8);
            } else if (it.kind === 'bomb') {
              addPopup(p.x, p.y - 26, '💣 メガボム炸裂！', '#facc15', true);
              playSfx(save.sound, 'meteor');
              triggerScreenBomb(440, 140 * getMight(run));
            } else if (it.kind === 'chest') {
              p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.4));
              run.gems.forEach((g) => { g.magnet = true; });
              openLevelUpModal('👑 ボス撃破宝箱！特別スキル強化');
              return;
            }
          }
        }

        // エフェクト＆ポップアップ更新
        for (let i = run.effects.length - 1; i >= 0; i--) {
          const ef = run.effects[i];
          ef.life -= dt;
          if (ef.kind === 'part') {
            ef.x += ef.vx * dt;
            ef.y += ef.vy * dt;
            ef.vx *= 0.92;
            ef.vy *= 0.92;
          } else if (ef.kind === 'ring') {
            const k = 1 - ef.life / ef.maxLife;
            ef.r = ef.maxR * (0.25 + 0.75 * k);
          }
          if (ef.life <= 0) run.effects.splice(i, 1);
        }

        for (let i = run.popups.length - 1; i >= 0; i--) {
          const pop = run.popups[i];
          pop.y += pop.vy * dt;
          pop.life -= dt;
          if (pop.life <= 0) run.popups.splice(i, 1);
        }
      }

      // =========================================================================
      // 11. HUD 更新 & Canvas 描画
      // =========================================================================
      function updateHud() {
        if (!run) return;
        const p = run.player;
        body.querySelector('#ysv-xp-fill').style.width = `${Math.min(100, (p.xp / p.xpNext) * 100)}%`;
        body.querySelector('#ysv-lv').textContent = `LV ${p.lv}`;
        body.querySelector('#ysv-hp-txt').textContent = `HP ${Math.ceil(p.hp)}/${p.maxHp}`;
        const dashEl = body.querySelector('#ysv-dash-txt');
        dashEl.textContent = p.dashCd <= 0 ? '⚡DASH OK' : `DASH ${p.dashCd.toFixed(1)}s`;
        dashEl.style.color = p.dashCd <= 0 ? '#34d399' : '#64748b';

        body.querySelector('#ysv-time').textContent = formatTime(run.elapsed);
        body.querySelector('#ysv-kills').textContent = `💀 ${run.kills}`;
        body.querySelector('#ysv-run-coins').textContent = `🪙 ${run.coinsEarned}`;

        // 装備スロット表示
        const slots = [];
        Object.entries(run.weapons).forEach(([id, lv]) => {
          const w = WEAPONS[id];
          slots.push(`<span class="ysv-slot" style="border-color:${w.color}66">${w.icon} <span class="ysv-mono" style="color:${w.color}">${lv >= w.maxLv ? '極' : lv}</span></span>`);
        });
        Object.entries(run.passives).forEach(([id, lv]) => {
          const pa = PASSIVES[id];
          slots.push(`<span class="ysv-slot" style="opacity:0.88">${pa.icon} <span class="ysv-mono">${lv}</span></span>`);
        });
        body.querySelector('#ysv-slots').innerHTML = slots.join('');

        // ボスHPバー
        const boss = run.enemies.find((e) => e.isBoss);
        const bossBar = body.querySelector('#ysv-boss-bar');
        if (boss) {
          bossBar.hidden = false;
          body.querySelector('#ysv-boss-name').textContent = boss.name;
          const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
          body.querySelector('#ysv-boss-hp').textContent = `${pct}%`;
          body.querySelector('#ysv-boss-fill').style.width = `${pct}%`;
        } else {
          bossBar.hidden = true;
        }
      }

      function renderCanvas(ts) {
        ctx2d.fillStyle = '#090c1a';
        ctx2d.fillRect(0, 0, cw, ch);

        const camX = run ? run.player.x : Math.sin(ts / 3000) * 140;
        const camY = run ? run.player.y : Math.cos(ts / 3600) * 110;

        ctx2d.save();
        if (run && run.screenShake > 0) {
          const m = run.screenShake * 18;
          ctx2d.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
        }

        // 無限サイバーグリッド背景
        const tile = 56;
        const offX = ((-camX % tile) + tile) % tile;
        const offY = ((-camY % tile) + tile) % tile;
        ctx2d.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        for (let x = offX; x < cw; x += tile) {
          ctx2d.moveTo(x, 0);
          ctx2d.lineTo(x, ch);
        }
        for (let y = offY; y < ch; y += tile) {
          ctx2d.moveTo(0, y);
          ctx2d.lineTo(cw, y);
        }
        ctx2d.stroke();

        if (!run) {
          ctx2d.restore();
          return;
        }

        ctx2d.translate(cw / 2 - camX, ch / 2 - camY);
        const p = run.player;

        // 聖域オーラの常時うっすら輪郭
        const aLv = run.weapons.aura || 0;
        if (aLv > 0) {
          const rad = [0, 74, 88, 98, 114, 126, 146][aLv];
          ctx2d.fillStyle = 'rgba(168, 85, 247, 0.08)';
          ctx2d.strokeStyle = 'rgba(168, 85, 247, 0.32)';
          ctx2d.lineWidth = 1.5;
          ctx2d.beginPath();
          ctx2d.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.stroke();
        }

        // 経験値ジェム
        run.gems.forEach((g) => {
          if (Math.abs(g.x - camX) > cw * 0.6 || Math.abs(g.y - camY) > ch * 0.6) return;
          const col = g.val >= 20 ? '#facc15' : g.val >= 8 ? '#c084fc' : g.val >= 5 ? '#4ade80' : '#38bdf8';
          const s = g.val >= 20 ? 6.5 : g.val >= 8 ? 5.2 : 4.2;
          ctx2d.fillStyle = col;
          ctx2d.beginPath();
          ctx2d.moveTo(g.x, g.y - s);
          ctx2d.lineTo(g.x + s * 0.78, g.y);
          ctx2d.lineTo(g.x, g.y + s);
          ctx2d.lineTo(g.x - s * 0.78, g.y);
          ctx2d.closePath();
          ctx2d.fill();
        });

        // サプライズアイテム
        run.pickups.forEach((it) => {
          const pulse = 1 + Math.sin(ts / 150) * 0.14;
          ctx2d.save();
          ctx2d.translate(it.x, it.y);
          ctx2d.scale(pulse, pulse);
          ctx2d.fillStyle = 'rgba(250, 204, 21, 0.22)';
          ctx2d.beginPath();
          ctx2d.arc(0, 0, 15, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.font = '16px sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.textBaseline = 'middle';
          const ico = it.kind === 'magnet' ? '🧲' : it.kind === 'meat' ? '🍖' : it.kind === 'bomb' ? '💣' : '👑';
          ctx2d.fillText(ico, 0, 1);
          ctx2d.restore();
        });

        // 敵描画
        run.enemies.forEach((e) => {
          if (Math.abs(e.x - camX) > cw * 0.62 || Math.abs(e.y - camY) > ch * 0.62) return;
          ctx2d.save();
          ctx2d.translate(e.x, e.y);
          ctx2d.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
          ctx2d.strokeStyle = e.isBoss ? '#fef08a' : '#090c1a';
          ctx2d.lineWidth = e.isBoss ? 3 : 1.6;

          ctx2d.beginPath();
          if (e.shape === 'diamond') {
            ctx2d.moveTo(0, -e.r);
            ctx2d.lineTo(e.r, 0);
            ctx2d.lineTo(0, e.r);
            ctx2d.lineTo(-e.r, 0);
            ctx2d.closePath();
          } else if (e.shape === 'square') {
            ctx2d.rect(-e.r * 0.85, -e.r * 0.85, e.r * 1.7, e.r * 1.7);
          } else if (e.shape === 'hex' || e.shape === 'boss') {
            for (let k = 0; k < 6; k++) {
              const a = (Math.PI / 3) * k + (e.isBoss ? ts / 900 : 0);
              const px = Math.cos(a) * e.r;
              const py = Math.sin(a) * e.r;
              if (k === 0) ctx2d.moveTo(px, py);
              else ctx2d.lineTo(px, py);
            }
            ctx2d.closePath();
          } else {
            ctx2d.arc(0, 0, e.r, 0, Math.PI * 2);
          }
          ctx2d.fill();
          ctx2d.stroke();

          // 敵の赤い目
          ctx2d.fillStyle = '#0f172a';
          const eyeOff = e.r * 0.32;
          ctx2d.beginPath();
          ctx2d.arc(-eyeOff, -e.r * 0.12, Math.max(1.8, e.r * 0.14), 0, Math.PI * 2);
          ctx2d.arc(eyeOff, -e.r * 0.12, Math.max(1.8, e.r * 0.14), 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
        });

        // オービタルブレード描画
        const oLv = run.weapons.orbit || 0;
        if (oLv > 0) {
          const count = [0, 2, 3, 3, 4, 5, 6][oLv];
          const radius = [0, 62, 66, 78, 82, 88, 96][oLv];
          for (let i = 0; i < count; i++) {
            const ang = run.orbitAngle + (Math.PI * 2 * i) / count;
            const bx = p.x + Math.cos(ang) * radius;
            const by = p.y + Math.sin(ang) * radius;
            ctx2d.save();
            ctx2d.translate(bx, by);
            ctx2d.rotate(ang + Math.PI / 2);
            ctx2d.shadowColor = '#22d3ee';
            ctx2d.shadowBlur = 10;
            ctx2d.fillStyle = oLv >= 6 ? '#f472b6' : '#67e8f9';
            ctx2d.beginPath();
            ctx2d.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
            ctx2d.fill();
            ctx2d.restore();
          }
        }

        // 弾丸＆ブーメラン描画
        run.bullets.forEach((b) => {
          ctx2d.save();
          ctx2d.translate(b.x, b.y);
          ctx2d.shadowColor = b.color;
          ctx2d.shadowBlur = 10;
          ctx2d.fillStyle = b.color;
          if (b.kind === 'boomerang') {
            ctx2d.rotate(b.spin);
            ctx2d.strokeStyle = '#fff';
            ctx2d.lineWidth = 2;
            ctx2d.beginPath();
            ctx2d.arc(0, 0, b.r, 0.3, Math.PI * 1.45);
            ctx2d.lineTo(0, 0);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.stroke();
          } else {
            ctx2d.beginPath();
            ctx2d.arc(0, 0, b.r, 0, Math.PI * 2);
            ctx2d.fill();
          }
          ctx2d.restore();
        });

        // プレイヤー描画
        ctx2d.save();
        ctx2d.translate(p.x, p.y);
        if (p.invuln > 0 && Math.floor(ts / 60) % 2 === 0) ctx2d.globalAlpha = 0.45;
        ctx2d.shadowColor = run.char.color;
        ctx2d.shadowBlur = 14;
        ctx2d.fillStyle = run.char.color;
        ctx2d.strokeStyle = '#ffffff';
        ctx2d.lineWidth = 2.4;
        ctx2d.beginPath();
        ctx2d.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.stroke();
        // 向きインジケータ
        ctx2d.fillStyle = '#0f172a';
        ctx2d.beginPath();
        ctx2d.arc(p.facingX * 6, p.facingY * 6, 4.2, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();

        // プレイヤー足元HPバー
        const hpRatio = Math.max(0, p.hp / p.maxHp);
        ctx2d.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx2d.fillRect(p.x - 19, p.y + p.r + 6, 38, 5);
        ctx2d.fillStyle = hpRatio > 0.35 ? '#4ade80' : '#ef4444';
        ctx2d.fillRect(p.x - 19, p.y + p.r + 6, 38 * hpRatio, 5);

        // エフェクト（落雷・メテオ・衝撃波・パーティクル）
        run.effects.forEach((ef) => {
          const alpha = Math.max(0, ef.life / ef.maxLife);
          ctx2d.save();
          ctx2d.globalAlpha = alpha;
          if (ef.kind === 'part') {
            ctx2d.fillStyle = ef.color;
            ctx2d.beginPath();
            ctx2d.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
            ctx2d.fill();
          } else if (ef.kind === 'ring') {
            ctx2d.strokeStyle = ef.color;
            ctx2d.lineWidth = 3;
            ctx2d.beginPath();
            ctx2d.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
            ctx2d.stroke();
          } else if (ef.kind === 'bolt') {
            // 落雷ビーム
            ctx2d.strokeStyle = '#fef08a';
            ctx2d.lineWidth = 4;
            ctx2d.beginPath();
            ctx2d.moveTo(ef.x + (Math.random() - 0.5) * 18, ef.y - 260);
            ctx2d.lineTo(ef.x + (Math.random() - 0.5) * 24, ef.y - 110);
            ctx2d.lineTo(ef.x, ef.y);
            ctx2d.stroke();
            ctx2d.fillStyle = 'rgba(250, 204, 21, 0.25)';
            ctx2d.beginPath();
            ctx2d.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
            ctx2d.fill();
          } else if (ef.kind === 'meteor') {
            const grad = ctx2d.createRadialGradient(ef.x, ef.y, 4, ef.x, ef.y, ef.r);
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
            grad.addColorStop(0.5, 'rgba(244, 63, 94, 0.55)');
            grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
            ctx2d.fillStyle = grad;
            ctx2d.beginPath();
            ctx2d.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
            ctx2d.fill();
          }
          ctx2d.restore();
        });

        // ダメージ＆イベントポップアップ
        run.popups.forEach((pop) => {
          ctx2d.save();
          ctx2d.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
          ctx2d.font = pop.big ? '900 14px "JetBrains Mono", sans-serif' : '700 11px "JetBrains Mono", sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillStyle = '#090c1a';
          ctx2d.fillText(pop.text, pop.x + 1, pop.y + 1);
          ctx2d.fillStyle = pop.color;
          ctx2d.fillText(pop.text, pop.x, pop.y);
          ctx2d.restore();
        });

        ctx2d.restore();

        // ボム時のホワイトフラッシュ
        if (run.flashAlpha > 0) {
          ctx2d.fillStyle = `rgba(255, 255, 255, ${run.flashAlpha})`;
          ctx2d.fillRect(0, 0, cw, ch);
        }
      }

      // =========================================================================
      // 12. 入力イベント＆メインループ
      // =========================================================================
      function triggerDash() {
        if (state !== 'playing' || !run) return;
        const p = run.player;
        if (p.dashCd > 0) return;
        p.dashTimer = 0.18;
        p.dashCd = Math.max(1.2, 2.6 - (run.passives.swift || 0) * 0.25);
        p.dashDirX = p.facingX || 1;
        p.dashDirY = p.facingY || 0;
        playSfx(save.sound, 'dash');
      }

      const onKeyDown = (e) => {
        if (!appEl.contains(document.activeElement) && document.activeElement !== appEl) return;
        keys[e.code] = true;

        if (state === 'levelup') {
          if (e.key === '1') applyChoice(0);
          else if (e.key === '2') applyChoice(1);
          else if (e.key === '3') applyChoice(2);
          return;
        }
        if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          if (state === 'playing') {
            e.preventDefault();
            triggerDash();
          }
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          if (state === 'playing' || state === 'paused') {
            e.preventDefault();
            togglePause();
          }
        }
      };

      const onKeyUp = (e) => {
        keys[e.code] = false;
      };

      canvas.addEventListener('pointerdown', (e) => {
        appEl.focus();
        const rect = canvas.getBoundingClientRect();
        pointer.down = true;
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!pointer.down) return;
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      });
      const onPointerUp = () => {
        pointer.down = false;
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('pointerup', onPointerUp);

      pauseBtn.addEventListener('click', togglePause);
      homeBtn.addEventListener('click', goToTitle);
      body.querySelector('#ysv-sound-btn').addEventListener('click', (e) => {
        save.sound = !save.sound;
        persist();
        e.currentTarget.textContent = save.sound ? '🔊 SE ON' : '🔇 SE OFF';
      });

      renderTitleModal();

      let rafId = 0;
      let lastTs = performance.now();
      let hudAcc = 0;

      function loop(ts) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;

        if (state === 'playing' && run) {
          updatePlaying(dt);
          hudAcc += dt;
          if (hudAcc >= 0.12) {
            hudAcc = 0;
            updateHud();
          }
        }

        renderCanvas(ts);
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);

      ctx.onClose(() => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('pointerup', onPointerUp);
      });
    },
  });
})();