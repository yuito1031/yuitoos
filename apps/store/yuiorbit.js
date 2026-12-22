/* ===== YuitoOS Store App: YuiOrbit (Space Colony Idle & Clicker Tycoon) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuiorbit';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiorbit_save_v1';

  // =========================================================================
  // 1. 施設・アップグレード・実績マスタデータ
  // =========================================================================
  const BUILDINGS = [
    { id: 'solar', name: '軌道ソーラーパネル', icon: '🛰️', baseCost: 15, baseCps: 0.5, desc: '衛星軌道上で太陽光を集光して発電。' },
    { id: 'drone', name: '自動採掘ドローン', icon: '🤖', baseCost: 100, baseCps: 3.5, desc: '惑星地表を巡回しレア鉱石をレーザー採掘。' },
    { id: 'elevator', name: '軌道エレベーター', icon: '🏗️', baseCost: 850, baseCps: 22, desc: '地上と宇宙港を直結し資源輸送を高速化。' },
    { id: 'moonbase', name: '月面精製コロニー', icon: '🌙', baseCost: 6500, baseCps: 130, desc: '衛星のヘリウム3を精製して大規模発電。' },
    { id: 'warpgate', name: '亜空間ワープゲート', icon: '🌀', baseCost: 48000, baseCps: 760, desc: '遠方星系から希少エネルギーを即時転送。' },
    { id: 'reactor', name: '恒星プラズマ炉', icon: '☀️', baseCost: 380000, baseCps: 4500, desc: '人工の小型恒星で膨大なエネルギーを生成。' },
    { id: 'dyson', name: 'ダイソン球リング', icon: '💍', baseCost: 3200000, baseCps: 28000, desc: '惑星系全体を覆う巨大構造物で光を完全吸収。' },
    { id: 'singularity', name: '次元特異点コア', icon: '🌌', baseCost: 28000000, baseCps: 185000, desc: '別次元の真空エネルギーを引き出す最終機関。' },
  ];

  const UPGRADES = [
    { id: 'tap1', name: '強化採掘レーザー', icon: '⚡', cost: 80, req: (s) => s.totalClicks >= 15, desc: 'クリック獲得量 ×2', kind: 'click', mult: 2 },
    { id: 'tap2', name: '量子タップ増幅器', icon: '💎', cost: 1200, req: (s) => s.totalClicks >= 80, desc: 'クリック獲得量 ×3 ＆ 毎秒生産の2%加算', kind: 'clickCps', mult: 3 },
    { id: 'tap3', name: 'ハイパーパルス連打', icon: '🔥', cost: 25000, req: (s) => s.totalClicks >= 220, desc: 'クリック獲得量 ×4', kind: 'click', mult: 4 },
    { id: 'b_solar', name: '高効率ペロブスカイト', icon: '🛰️', cost: 220, req: (s) => (s.buildings.solar || 0) >= 5, desc: 'ソーラーパネル生産 ×2', kind: 'bld', target: 'solar', mult: 2 },
    { id: 'b_drone', name: 'AI群制御アルゴリズム', icon: '🤖', cost: 1400, req: (s) => (s.buildings.drone || 0) >= 5, desc: '採掘ドローン生産 ×2', kind: 'bld', target: 'drone', mult: 2 },
    { id: 'b_elevator', name: 'カーボンナノケーブル', icon: '🏗️', cost: 9800, req: (s) => (s.buildings.elevator || 0) >= 5, desc: '軌道エレベーター生産 ×2', kind: 'bld', target: 'elevator', mult: 2 },
    { id: 'b_moon', name: '核融合リファイナリー', icon: '🌙', cost: 72000, req: (s) => (s.buildings.moonbase || 0) >= 5, desc: '月面コロニー生産 ×2', kind: 'bld', target: 'moonbase', mult: 2 },
    { id: 'b_warp', name: '安定化ワームホール', icon: '🌀', cost: 520000, req: (s) => (s.buildings.warpgate || 0) >= 5, desc: 'ワープゲート生産 ×2', kind: 'bld', target: 'warpgate', mult: 2 },
    { id: 'b_dyson', name: '完全球殻フィールド', icon: '💍', cost: 35000000, req: (s) => (s.buildings.dyson || 0) >= 3, desc: 'ダイソン球リング生産 ×3', kind: 'bld', target: 'dyson', mult: 3 },
    { id: 'global1', name: '銀河標準規格の統合', icon: '🌟', cost: 5000, req: (s) => s.lifetimeEnergy >= 3500, desc: '全施設の生産効率 +35%', kind: 'global', mult: 1.35 },
    { id: 'global2', name: '超伝導エネルギー網', icon: '🌐', cost: 180000, req: (s) => s.lifetimeEnergy >= 120000, desc: '全施設の生産効率 +50%', kind: 'global', mult: 1.5 },
    { id: 'global3', name: 'タイプII文明宣言', icon: '👑', cost: 9000000, req: (s) => s.lifetimeEnergy >= 6000000, desc: '全施設の生産効率 ×2', kind: 'global', mult: 2 },
  ];

  const ACHIEVEMENTS = [
    { id: 'a_click1', name: '最初の一歩', icon: '👆', desc: '惑星を50回クリックする', check: (s) => s.totalClicks >= 50 },
    { id: 'a_click2', name: '光の連打師', icon: '⚡', desc: '惑星を300回クリックする', check: (s) => s.totalClicks >= 300 },
    { id: 'a_bld1', name: '開拓団発足', icon: '🏗️', desc: '施設を合計25個建設する', check: (s) => sumBuildings(s) >= 25 },
    { id: 'a_bld2', name: '星系インフラ王', icon: '🏙️', desc: '施設を合計100個建設する', check: (s) => sumBuildings(s) >= 100 },
    { id: 'a_comet', name: '彗星ハンター', icon: '☄️', desc: '黄金彗星を3回キャッチする', check: (s) => s.cometsCaught >= 3 },
    { id: 'a_energy1', name: 'メガワット級', icon: '🔋', desc: '累計 100K エネルギー達成', check: (s) => s.lifetimeEnergy >= 1e5 },
    { id: 'a_energy2', name: '恒星文明', icon: '☀️', desc: '累計 10M エネルギー達成', check: (s) => s.lifetimeEnergy >= 1e7 },
    { id: 'a_dyson', name: 'ダイソン建造者', icon: '💍', desc: 'ダイソン球リングを1基建造する', check: (s) => (s.buildings.dyson || 0) >= 1 },
    { id: 'a_prestige', name: '銀河の輪廻', icon: '🌌', desc: '銀河転生を1回実行する', check: (s) => s.prestiges >= 1 },
  ];

  function sumBuildings(s) {
    return Object.values(s.buildings || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  function fmtNum(n) {
    if (!Number.isFinite(n)) return '0';
    const abs = Math.abs(n);
    if (abs < 1000) return abs < 10 && abs !== Math.floor(abs) ? n.toFixed(1) : String(Math.floor(n));
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp'];
    const idx = Math.min(units.length - 1, Math.floor(Math.log10(abs) / 3) - 1);
    const val = n / Math.pow(1000, idx + 1);
    return `${val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)}${units[idx]}`;
  }

  // =========================================================================
  // 2. Web Audio API 効果音
  // =========================================================================
  let audioCtx = null;
  function getAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playSfx(enabled, type, pitch = 0) {
    if (!enabled) return;
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const t = ctx.currentTime;
      if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const f = 380 + Math.min(360, pitch * 18);
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.055);
        gain.gain.setValueAtTime(0.055, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      } else if (type === 'buy') {
        [523.3, 659.3].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + i * 0.045);
          gain.gain.setValueAtTime(0.07, t + i * 0.045);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + i * 0.045);
          osc.stop(t + i * 0.045 + 0.13);
        });
      } else if (type === 'comet' || type === 'fever') {
        [587.3, 784.0, 987.8, 1174.7].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t + i * 0.055);
          gain.gain.setValueAtTime(0.08, t + i * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + i * 0.055);
          osc.stop(t + i * 0.055 + 0.23);
        });
      }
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
      .yor-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        background: #060a18;
        color: #f8fafc;
        font-size: 12px;
        overflow: hidden;
        user-select: none;
      }
      .yor-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: #0d1429;
        border-bottom: 1px solid #1e293b;
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yor-brand {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-weight: 900;
        font-size: 14px;
      }
      .yor-logo {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #06b6d4, #6366f1);
        color: #fff;
        font-size: 11.5px;
      }
      .yor-mono { font-family: "JetBrains Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
      .yor-btn {
        border: 1px solid #334155;
        border-radius: 999px;
        background: #141d38;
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
      .yor-btn:hover { background: #1f2d54; border-color: #64748b; }
      .yor-btn.is-active { background: rgba(6, 182, 212, 0.22); border-color: #22d3ee; color: #67e8f9; }
      .yor-btn.is-accent {
        background: linear-gradient(135deg, #06b6d4, #6366f1);
        border-color: transparent;
        color: #fff;
      }
      .yor-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .yor-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      .yor-left {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        position: relative;
        background: radial-gradient(circle at 50% 48%, #131c3d, #050814);
        overflow: hidden;
      }
      .yor-stats-banner {
        position: absolute;
        top: 10px;
        left: 12px;
        right: 12px;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        z-index: 2;
      }
      .yor-energy-val {
        font-size: 28px;
        font-weight: 900;
        color: #f8fafc;
        text-shadow: 0 2px 16px rgba(56, 189, 248, 0.55);
        line-height: 1.1;
      }
      .yor-sub-metrics {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: center;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(9, 14, 30, 0.72);
        border: 1px solid rgba(56, 189, 248, 0.25);
        font-size: 11px;
      }
      .yor-buff-pill {
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 900;
        background: rgba(250, 204, 21, 0.22);
        border: 1px solid #facc15;
        color: #fef08a;
        animation: yorPulse 0.8s infinite alternate;
      }
      @keyframes yorPulse {
        from { transform: scale(1); }
        to { transform: scale(1.05); }
      }
      .yor-canvas {
        width: 100%;
        height: 100%;
        display: block;
        cursor: pointer;
        touch-action: manipulation;
      }
      .yor-fever-bar-wrap {
        position: absolute;
        bottom: 10px;
        left: 14px;
        right: 14px;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        gap: 3px;
        z-index: 2;
      }
      .yor-fever-track {
        height: 8px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.3);
        overflow: hidden;
      }
      .yor-fever-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #06b6d4, #a855f7, #f59e0b);
        transition: width 0.08s linear;
      }
      .yor-right {
        width: 345px;
        flex-shrink: 0;
        background: #0b1124;
        border-left: 1px solid #1e293b;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      @media (max-width: 740px) {
        .yor-body { flex-direction: column; }
        .yor-right { width: 100%; height: 52%; border-left: none; border-top: 1px solid #1e293b; }
      }
      .yor-tabs {
        display: flex;
        gap: 4px;
        padding: 8px 10px;
        border-bottom: 1px solid #1e293b;
        background: #0f162d;
        flex-shrink: 0;
      }
      .yor-tab-btn {
        flex: 1;
        border: none;
        background: transparent;
        color: #94a3b8;
        padding: 6px 4px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        position: relative;
      }
      .yor-tab-btn:hover { background: rgba(148, 163, 184, 0.1); color: #f8fafc; }
      .yor-tab-btn.is-active { background: rgba(6, 182, 212, 0.2); color: #67e8f9; }
      .yor-badge-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #f43f5e;
        margin-left: 3px;
        vertical-align: middle;
      }
      .yor-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 9px 10px 18px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .yor-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 10px;
        border-radius: 11px;
        background: #131c36;
        border: 1px solid #223056;
        cursor: pointer;
        text-align: left;
        color: #f8fafc;
        width: 100%;
        transition: border-color 0.12s, background 0.12s, transform 0.08s;
      }
      .yor-item:hover:not(:disabled) { border-color: #22d3ee; background: #192647; }
      .yor-item:active:not(:disabled) { transform: scale(0.99); }
      .yor-item:disabled { opacity: 0.48; cursor: not-allowed; }
      .yor-item-icon {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: #0a1022;
        border: 1px solid #1e293b;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }
      .yor-card {
        padding: 11px;
        border-radius: 11px;
        background: #131c36;
        border: 1px solid #223056;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
    `;
    document.head.appendChild(style);
  }

  function defaultSave() {
    return {
      energy: 0,
      runEnergy: 0,
      lifetimeEnergy: 0,
      totalClicks: 0,
      cometsCaught: 0,
      darkMatter: 0,
      prestiges: 0,
      buildings: {},
      upgrades: [],
      achievements: [],
      sound: true,
      lastSavedAt: Date.now(),
    };
  }

  function loadSave() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    const d = defaultSave();
    if (!raw || typeof raw !== 'object') return d;
    return {
      energy: Number(raw.energy) || 0,
      runEnergy: Number(raw.runEnergy) || 0,
      lifetimeEnergy: Number(raw.lifetimeEnergy) || 0,
      totalClicks: Number(raw.totalClicks) || 0,
      cometsCaught: Number(raw.cometsCaught) || 0,
      darkMatter: Number(raw.darkMatter) || 0,
      prestiges: Number(raw.prestiges) || 0,
      buildings: raw.buildings && typeof raw.buildings === 'object' ? { ...raw.buildings } : {},
      upgrades: Array.isArray(raw.upgrades) ? [...raw.upgrades] : [],
      achievements: Array.isArray(raw.achievements) ? [...raw.achievements] : [],
      sound: typeof raw.sound === 'boolean' ? raw.sound : true,
      lastSavedAt: Number(raw.lastSavedAt) || Date.now(),
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiOrbit',
    description: '惑星クリックと放置経営でダイソン球を建造！黄金彗星・フィーバー・銀河転生・オフライン収益を備えた宇宙開拓クリッカー',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="19" cy="7" r="1.5" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #6366f1)',
    width: 900,
    height: 615,
    minWidth: 600,
    minHeight: 470,
    order: 550,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;
      const save = loadSave();

      // UI・演出状態
      let tab = 'build'; // 'build' | 'upgrade' | 'achieve' | 'prestige'
      let buyMode = 1; // 1 | 10 | 'max'
      let feverCharge = 0; // 0..100
      let feverTime = 0;
      let cometBuffTime = 0;
      let planetPulse = 0;
      let tapStreak = 0;

      let particles = [];
      let popups = [];
      let beams = [];
      let comet = null;
      let nextCometIn = 22 + Math.random() * 18;

      // 背景星
      const stars = Array.from({ length: 85 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.5,
        tw: Math.random() * Math.PI * 2,
      }));

      // =========================================================================
      // 4. 経済計算ロジック
      // =========================================================================
      function getGlobalMult() {
        let m = 1 + save.darkMatter * 0.25 + save.achievements.length * 0.08;
        UPGRADES.forEach((u) => {
          if (u.kind === 'global' && save.upgrades.includes(u.id)) m *= u.mult;
        });
        if (feverTime > 0) m *= 3;
        if (cometBuffTime > 0) m *= 7;
        return m;
      }

      function getBuildingCps(b) {
        let cps = b.baseCps;
        UPGRADES.forEach((u) => {
          if (u.kind === 'bld' && u.target === b.id && save.upgrades.includes(u.id)) {
            cps *= u.mult;
          }
        });
        return cps * getGlobalMult();
      }

      function getTotalCps() {
        let total = 0;
        BUILDINGS.forEach((b) => {
          const count = save.buildings[b.id] || 0;
          if (count > 0) total += getBuildingCps(b) * count;
        });
        return total;
      }

      function getClickPower() {
        let base = 1;
        let cpsShare = 0;
        UPGRADES.forEach((u) => {
          if (!save.upgrades.includes(u.id)) return;
          if (u.kind === 'click') base *= u.mult;
          else if (u.kind === 'clickCps') {
            base *= u.mult;
            cpsShare += 0.02;
          }
        });
        return base * getGlobalMult() + getTotalCps() * cpsShare;
      }

      function getBuyQuote(b, mode) {
        const owned = save.buildings[b.id] || 0;
        const rate = 1.15;
        const firstPrice = b.baseCost * Math.pow(rate, owned);
        if (mode === 1) return { count: 1, cost: Math.ceil(firstPrice) };
        if (mode === 10) {
          const cost = firstPrice * ((Math.pow(rate, 10) - 1) / (rate - 1));
          return { count: 10, cost: Math.ceil(cost) };
        }
        // MAX
        let count = 0;
        let cost = 0;
        let nextP = firstPrice;
        while (count < 200 && cost + nextP <= save.energy) {
          cost += nextP;
          nextP *= rate;
          count += 1;
        }
        if (count === 0) return { count: 1, cost: Math.ceil(firstPrice) };
        return { count, cost: Math.ceil(cost) };
      }

      function getPendingDarkMatter() {
        const total = Math.floor(Math.pow(save.runEnergy / 1e6, 0.5));
        return Math.max(0, total);
      }

      function persist() {
        save.lastSavedAt = Date.now();
        try {
          OS.storage.set(STORAGE_KEY, save);
        } catch {
          // ignore
        }
      }

      // オフライン放置収益の計算
      const baseCpsInit = getTotalCps();
      const offlineSec = Math.min(8 * 3600, Math.max(0, (Date.now() - save.lastSavedAt) / 1000));
      if (offlineSec >= 20 && baseCpsInit > 0) {
        const gained = baseCpsInit * offlineSec * 0.65;
        save.energy += gained;
        save.runEnergy += gained;
        save.lifetimeEnergy += gained;
        OS.notify('🛰️ オフライン収益を回収しました', `${Math.floor(offlineSec / 60)}分の放置で +${fmtNum(gained)} ⚡ 獲得！`, { silent: true });
      }

      function checkAchievements() {
        let unlockedAny = false;
        ACHIEVEMENTS.forEach((a) => {
          if (!save.achievements.includes(a.id) && a.check(save)) {
            save.achievements.push(a.id);
            unlockedAny = true;
            OS.notify('🏆 実績解除！', `${a.icon} ${a.name}（全生産 +8%）`, { silent: true });
          }
        });
        if (unlockedAny) {
          persist();
          renderRightPanel();
        }
      }

      // =========================================================================
      // 5. DOM 構築
      // =========================================================================
      body.innerHTML = `
        <div class="yor-app">
          <header class="yor-header">
            <div class="yor-brand">
              <span class="yor-logo">YuiOrbit</span>
              <span style="font-size:11px;color:#94a3b8" id="yor-civ-lbl">開拓フェーズ</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span class="yor-mono" id="yor-dm-top" style="color:#c084fc;font-weight:900">🌌 DM ${save.darkMatter}</span>
              <button type="button" class="yor-btn" id="yor-sound-btn">${save.sound ? '🔊 SE ON' : '🔇 SE OFF'}</button>
              <button type="button" class="yor-btn" id="yor-save-btn">💾 保存</button>
            </div>
          </header>

          <div class="yor-body">
            <section class="yor-left" id="yor-left">
              <div class="yor-stats-banner">
                <div class="yor-energy-val yor-mono" id="yor-energy">0 ⚡</div>
                <div class="yor-sub-metrics yor-mono">
                  <span id="yor-cps" style="color:#38bdf8;font-weight:800">0 / 秒</span>
                  <span id="yor-tap" style="color:#34d399;font-weight:800">+1 / タップ</span>
                  <span id="yor-mult" style="color:#c084fc;font-weight:800">倍率 ×1.0</span>
                </div>
                <div class="yor-buff-pill" id="yor-buff-pill" hidden></div>
              </div>

              <canvas class="yor-canvas" id="yor-canvas"></canvas>

              <div class="yor-fever-bar-wrap">
                <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#cbd5e1">
                  <span id="yor-fever-lbl">🔥 連打フィーバーゲージ（惑星をクリック！）</span>
                  <span class="yor-mono" id="yor-fever-pct">0%</span>
                </div>
                <div class="yor-fever-track"><div class="yor-fever-fill" id="yor-fever-fill"></div></div>
              </div>
            </section>

            <aside class="yor-right">
              <div class="yor-tabs" id="yor-tabs">
                <button type="button" class="yor-tab-btn is-active" data-tab="build">🏗️ 施設</button>
                <button type="button" class="yor-tab-btn" data-tab="upgrade" id="yor-tab-upg">⚡ 強化</button>
                <button type="button" class="yor-tab-btn" data-tab="achieve">🏆 実績</button>
                <button type="button" class="yor-tab-btn" data-tab="prestige">🌌 転生</button>
              </div>
              <div class="yor-scroll" id="yor-panel"></div>
            </aside>
          </div>
        </div>
      `;

      const leftEl = body.querySelector('#yor-left');
      const canvas = body.querySelector('#yor-canvas');
      const ctx2d = canvas.getContext('2d');
      const energyEl = body.querySelector('#yor-energy');
      const cpsEl = body.querySelector('#yor-cps');
      const tapEl = body.querySelector('#yor-tap');
      const multEl = body.querySelector('#yor-mult');
      const buffPill = body.querySelector('#yor-buff-pill');
      const feverFill = body.querySelector('#yor-fever-fill');
      const feverLbl = body.querySelector('#yor-fever-lbl');
      const feverPct = body.querySelector('#yor-fever-pct');
      const panelEl = body.querySelector('#yor-panel');
      const dmTopEl = body.querySelector('#yor-dm-top');
      const civLbl = body.querySelector('#yor-civ-lbl');
      const upgTabBtn = body.querySelector('#yor-tab-upg');

      let cw = 480;
      let ch = 500;
      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const r = leftEl.getBoundingClientRect();
        cw = Math.max(240, Math.floor(r.width));
        ch = Math.max(240, Math.floor(r.height));
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const ro = new ResizeObserver(resizeCanvas);
      ro.observe(leftEl);
      resizeCanvas();

      // =========================================================================
      // 6. 右パネル描画（施設 / アップグレード / 実績 / 転生）
      // =========================================================================
      function getAvailableUpgrades() {
        return UPGRADES.filter((u) => !save.upgrades.includes(u.id) && u.req(save));
      }

      function updateUpgradeBadge() {
        const avail = getAvailableUpgrades();
        const canBuy = avail.some((u) => save.energy >= u.cost);
        upgTabBtn.innerHTML = canBuy ? '⚡ 強化<span class="yor-badge-dot"></span>' : '⚡ 強化';
      }

      function renderRightPanel() {
        updateUpgradeBadge();
        dmTopEl.textContent = `🌌 DM ${save.darkMatter}`;

        if (tab === 'build') {
          panelEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:0 2px">
              <span style="font-size:10.5px;color:#94a3b8;font-weight:800">まとめ買い設定</span>
              <div style="display:flex;gap:4px" id="yor-buy-modes">
                <button type="button" class="yor-btn${buyMode === 1 ? ' is-active' : ''}" data-bm="1">×1</button>
                <button type="button" class="yor-btn${buyMode === 10 ? ' is-active' : ''}" data-bm="10">×10</button>
                <button type="button" class="yor-btn${buyMode === 'max' ? ' is-active' : ''}" data-bm="max">MAX</button>
              </div>
            </div>
            ${BUILDINGS.map((b, idx) => {
              const owned = save.buildings[b.id] || 0;
              const unlocked = idx === 0 || save.lifetimeEnergy >= b.baseCost * 0.35 || owned > 0;
              if (!unlocked) {
                return `
                  <div class="yor-item" style="opacity:0.45;cursor:default">
                    <div class="yor-item-icon">🔒</div>
                    <div style="flex:1">
                      <strong style="color:#64748b">未発見の宇宙施設</strong>
                      <div style="font-size:10px;color:#64748b">累計 ${fmtNum(b.baseCost * 0.35)} ⚡ で解放</div>
                    </div>
                  </div>
                `;
              }
              const q = getBuyQuote(b, buyMode);
              const affordable = save.energy >= q.cost;
              const eachCps = getBuildingCps(b);
              return `
                <button type="button" class="yor-item" data-buy-bld="${b.id}" ${affordable ? '' : 'disabled'}>
                  <div class="yor-item-icon">${b.icon}</div>
                  <div style="flex:1;min-width:0">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                      <strong style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.name)}</strong>
                      <span class="yor-mono" style="font-size:12px;color:#38bdf8;font-weight:900">${owned}</span>
                    </div>
                    <div style="font-size:10px;color:#94a3b8;margin-top:1px">${esc(b.desc)}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px" class="yor-mono">
                      <span style="font-size:10.5px;color:${affordable ? '#facc15' : '#f87171'};font-weight:900">⚡ ${fmtNum(q.cost)}${q.count > 1 ? ` (×${q.count})` : ''}</span>
                      <span style="font-size:10px;color:#34d399">+${fmtNum(eachCps * q.count)}/s</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          `;

          panelEl.querySelectorAll('[data-bm]').forEach((btn) => {
            btn.addEventListener('click', () => {
              buyMode = btn.dataset.bm === 'max' ? 'max' : Number(btn.dataset.bm);
              renderRightPanel();
            });
          });

          panelEl.querySelectorAll('[data-buy-bld]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const b = BUILDINGS.find((x) => x.id === btn.dataset.buyBld);
              if (!b) return;
              const q = getBuyQuote(b, buyMode);
              if (save.energy < q.cost) return;
              save.energy -= q.cost;
              save.buildings[b.id] = (save.buildings[b.id] || 0) + q.count;
              playSfx(save.sound, 'buy');
              checkAchievements();
              persist();
              renderRightPanel();
            });
          });
        } else if (tab === 'upgrade') {
          const avail = getAvailableUpgrades();
          const bought = UPGRADES.filter((u) => save.upgrades.includes(u.id));
          panelEl.innerHTML = `
            <strong style="font-size:11px;color:#94a3b8">研究可能なアップグレード（${avail.length}件）</strong>
            ${
              avail.length
                ? avail
                    .map((u) => {
                      const can = save.energy >= u.cost;
                      return `
                        <button type="button" class="yor-item" data-buy-upg="${u.id}" ${can ? '' : 'disabled'}>
                          <div class="yor-item-icon">${u.icon}</div>
                          <div style="flex:1">
                            <strong style="font-size:12px">${esc(u.name)}</strong>
                            <div style="font-size:10.5px;color:#38bdf8">${esc(u.desc)}</div>
                            <div class="yor-mono" style="font-size:10.5px;margin-top:3px;color:${can ? '#facc15' : '#f87171'};font-weight:900">⚡ ${fmtNum(u.cost)}</div>
                          </div>
                        </button>
                      `;
                    })
                    .join('')
                : '<div class="yor-card" style="color:#64748b;text-align:center">条件を満たす新しい研究がここに現れます。<br />施設を増やすかクリックを重ねよう！</div>'
            }
            ${
              bought.length
                ? `
              <strong style="font-size:11px;color:#94a3b8;margin-top:6px">研究済み（${bought.length}件）</strong>
              <div style="display:flex;flex-wrap:wrap;gap:5px">
                ${bought
                  .map((u) => `<span style="padding:3px 8px;border-radius:999px;background:#131c36;border:1px solid #223056;font-size:10px;color:#94a3b8">${u.icon} ${esc(u.name)}</span>`)
                  .join('')}
              </div>
            `
                : ''
            }
          `;
          panelEl.querySelectorAll('[data-buy-upg]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const u = UPGRADES.find((x) => x.id === btn.dataset.buyUpg);
              if (!u || save.energy < u.cost || save.upgrades.includes(u.id)) return;
              save.energy -= u.cost;
              save.upgrades.push(u.id);
              playSfx(save.sound, 'comet');
              persist();
              renderRightPanel();
            });
          });
        } else if (tab === 'achieve') {
          panelEl.innerHTML = `
            <div class="yor-card">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong>🏆 解除済み実績 ${save.achievements.length} / ${ACHIEVEMENTS.length}</strong>
                <span class="yor-mono" style="color:#34d399;font-weight:800">ボーナス +${save.achievements.length * 8}%</span>
              </div>
              <div style="font-size:10.5px;color:#94a3b8">実績を1つ解除するごとに全生産力が永続 +8% アップ！</div>
            </div>
            ${ACHIEVEMENTS.map((a) => {
              const ok = save.achievements.includes(a.id);
              return `
                <div class="yor-item" style="cursor:default;border-color:${ok ? '#facc15' : '#1e293b'};opacity:${ok ? 1 : 0.55}">
                  <div class="yor-item-icon">${ok ? a.icon : '🔒'}</div>
                  <div style="flex:1">
                    <strong style="color:${ok ? '#fef08a' : '#94a3b8'}">${esc(a.name)}</strong>
                    <div style="font-size:10.5px;color:#94a3b8">${esc(a.desc)}</div>
                  </div>
                  <span style="font-size:11px;font-weight:900;color:${ok ? '#34d399' : '#64748b'}">${ok ? '達成' : '未達成'}</span>
                </div>
              `;
            }).join('')}
          `;
        } else {
          const pending = getPendingDarkMatter();
          panelEl.innerHTML = `
            <div class="yor-card" style="border-color:#7c3aed">
              <strong style="font-size:14px;color:#c084fc">🌌 銀河ワープ転生（プレステージ）</strong>
              <div style="font-size:11px;color:#cbd5e1;line-height:1.55">
                現在の施設とエネルギーをリセットする代わりに、永続倍率をもたらす<strong>ダークマター (DM)</strong> を獲得して最初から超高速で開拓できます。
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px" class="yor-mono">
                <div style="padding:8px;border-radius:8px;background:#0a1022;border:1px solid #1e293b">
                  <div style="font-size:9.5px;color:#94a3b8">所持ダークマター</div>
                  <strong style="font-size:15px;color:#c084fc">${save.darkMatter} DM (+${save.darkMatter * 25}%)</strong>
                </div>
                <div style="padding:8px;border-radius:8px;background:#0a1022;border:1px solid #1e293b">
                  <div style="font-size:9.5px;color:#94a3b8">今転生すると獲得</div>
                  <strong style="font-size:15px;color:#facc15">+${pending} DM</strong>
                </div>
              </div>
              <div style="font-size:10.5px;color:#94a3b8">※ 今周回の累計エネルギーが <strong>1M ⚡</strong> 以上でDM獲得可能（現在 ${fmtNum(save.runEnergy)} ⚡）</div>
              <button type="button" class="yor-btn is-accent" id="yor-do-prestige" ${pending <= 0 ? 'disabled' : ''} style="justify-content:center;padding:9px;font-size:12.5px">
                🌌 銀河転生を実行（+${pending} DM 獲得）
              </button>
            </div>
            <div class="yor-card">
              <strong style="font-size:11.5px;color:#94a3b8">📊 統計レコード</strong>
              <div class="yor-mono" style="font-size:11px;display:flex;flex-direction:column;gap:4px;color:#cbd5e1">
                <div>累計エネルギー：${fmtNum(save.lifetimeEnergy)} ⚡</div>
                <div>総クリック回数：${save.totalClicks.toLocaleString()} 回</div>
                <div>黄金彗星キャッチ：${save.cometsCaught} 回</div>
                <div>銀河転生回数：${save.prestiges} 回</div>
              </div>
            </div>
          `;
          panelEl.querySelector('#yor-do-prestige')?.addEventListener('click', () => {
            const gain = getPendingDarkMatter();
            if (gain <= 0) return;
            save.darkMatter += gain;
            save.prestiges += 1;
            save.energy = 0;
            save.runEnergy = 0;
            save.buildings = {};
            save.upgrades = [];
            feverCharge = 0;
            feverTime = 0;
            playSfx(save.sound, 'comet');
            OS.notify('🌌 銀河転生 完了！', `ダークマター +${gain} 獲得！（累計生産 +${save.darkMatter * 25}%）`);
            checkAchievements();
            persist();
            renderRightPanel();
          });
        }
      }

      // 現在の残高に応じたボタン活性だけを軽量更新（毎秒の再描画負荷を抑える）
      function syncButtonAffordability() {
        updateUpgradeBadge();
        if (tab === 'build') {
          panelEl.querySelectorAll('[data-buy-bld]').forEach((btn) => {
            const b = BUILDINGS.find((x) => x.id === btn.dataset.buyBld);
            if (!b) return;
            const q = getBuyQuote(b, buyMode);
            btn.disabled = save.energy < q.cost;
          });
        } else if (tab === 'upgrade') {
          panelEl.querySelectorAll('[data-buy-upg]').forEach((btn) => {
            const u = UPGRADES.find((x) => x.id === btn.dataset.buyUpg);
            if (!u) return;
            btn.disabled = save.energy < u.cost;
          });
        }
      }

      // =========================================================================
      // 7. 惑星クリック・黄金彗星キャッチ
      // =========================================================================
      function spawnClickBurst(x, y, text, color = '#67e8f9', count = 8) {
        popups.push({ x, y, vy: -52, text, color, life: 0.85, maxLife: 0.85 });
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = 45 + Math.random() * 115;
          particles.push({
            x,
            y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            r: 2 + Math.random() * 2.5,
            color,
            life: 0.45 + Math.random() * 0.25,
            maxLife: 0.7,
          });
        }
      }

      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        // 1. 黄金彗星ヒット判定
        if (comet && Math.hypot(mx - comet.x, my - comet.y) <= 32) {
          save.cometsCaught += 1;
          const instant = Math.max(40, getTotalCps() * 22);
          save.energy += instant;
          save.runEnergy += instant;
          save.lifetimeEnergy += instant;
          cometBuffTime = 16;
          playSfx(save.sound, 'comet');
          spawnClickBurst(comet.x, comet.y, `☄️ 7倍ブースト! +${fmtNum(instant)}`, '#fde047', 22);
          comet = null;
          checkAchievements();
          renderRightPanel();
          return;
        }

        // 2. 惑星クリック（画面全体どこでも反応しやすくしつつ中心付近なら強パルス）
        const cx = cw / 2;
        const cy = ch / 2 + 10;
        const gain = getClickPower();
        save.energy += gain;
        save.runEnergy += gain;
        save.lifetimeEnergy += gain;
        save.totalClicks += 1;
        planetPulse = 1;
        tapStreak = Math.min(20, tapStreak + 1);

        if (feverTime <= 0) {
          feverCharge = Math.min(100, feverCharge + 6.5);
          if (feverCharge >= 100) {
            feverTime = 12;
            feverCharge = 100;
            playSfx(save.sound, 'fever');
            spawnClickBurst(cx, cy - 55, '🔥 FEVER ×3 発動！', '#f472b6', 24);
          } else {
            playSfx(save.sound, 'tap', tapStreak);
          }
        } else {
          playSfx(save.sound, 'tap', 16);
        }

        spawnClickBurst(mx, my - 8, `+${fmtNum(gain)}`, feverTime > 0 ? '#fde047' : '#67e8f9', 7);
        if (save.totalClicks % 15 === 0) checkAchievements();
      });

      // =========================================================================
      // 8. 宇宙コロニー Canvas 描画（施設の視覚的反映）
      // =========================================================================
      function drawSpaceScene(ts) {
        const t = ts / 1000;
        const cx = cw / 2;
        const cy = ch / 2 + 10;
        const baseR = Math.min(cw, ch) * 0.175;
        const r = baseR * (1 + planetPulse * 0.075);

        ctx2d.clearRect(0, 0, cw, ch);

        // 星空
        stars.forEach((st) => {
          const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.4 + st.tw));
          ctx2d.fillStyle = `rgba(226, 232, 240, ${a})`;
          ctx2d.beginPath();
          ctx2d.arc(st.x * cw, st.y * ch, st.r, 0, Math.PI * 2);
          ctx2d.fill();
        });

        // 恒星炉 / 次元コアの背面オーラ
        const highTier = (save.buildings.reactor || 0) + (save.buildings.singularity || 0) * 2;
        if (highTier > 0 || feverTime > 0 || cometBuffTime > 0) {
          const glowR = r * (2.2 + Math.sin(t * 3) * 0.1);
          const g = ctx2d.createRadialGradient(cx, cy, r * 0.5, cx, cy, glowR);
          g.addColorStop(0, cometBuffTime > 0 ? 'rgba(250, 204, 21, 0.34)' : feverTime > 0 ? 'rgba(236, 72, 153, 0.32)' : 'rgba(99, 102, 241, 0.28)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx2d.fillStyle = g;
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, glowR, 0, Math.PI * 2);
          ctx2d.fill();
        }

        // ダイソン球リング（背面）
        const dysonCnt = Math.min(4, save.buildings.dyson || 0);
        for (let i = 0; i < dysonCnt; i++) {
          ctx2d.save();
          ctx2d.translate(cx, cy);
          ctx2d.rotate(0.45 * i - 0.35 + t * (0.12 + i * 0.04));
          ctx2d.strokeStyle = 'rgba(250, 204, 21, 0.55)';
          ctx2d.lineWidth = 3;
          ctx2d.beginPath();
          ctx2d.ellipse(0, 0, r * (1.75 + i * 0.2), r * 0.42, 0, Math.PI, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        }

        // 軌道エレベーターのタワー
        const elevCnt = Math.min(6, save.buildings.elevator || 0);
        for (let i = 0; i < elevCnt; i++) {
          const ang = (Math.PI * 2 * i) / Math.max(1, elevCnt) + t * 0.08;
          ctx2d.strokeStyle = 'rgba(148, 163, 184, 0.55)';
          ctx2d.lineWidth = 2;
          ctx2d.beginPath();
          ctx2d.moveTo(cx + Math.cos(ang) * r * 0.96, cy + Math.sin(ang) * r * 0.96);
          ctx2d.lineTo(cx + Math.cos(ang) * r * 1.48, cy + Math.sin(ang) * r * 1.48);
          ctx2d.stroke();
          ctx2d.fillStyle = '#38bdf8';
          ctx2d.beginPath();
          ctx2d.arc(cx + Math.cos(ang) * r * 1.48, cy + Math.sin(ang) * r * 1.48, 3.2, 0, Math.PI * 2);
          ctx2d.fill();
        }

        // 中心惑星本体
        const pGrad = ctx2d.createRadialGradient(cx - r * 0.32, cy - r * 0.35, r * 0.1, cx, cy, r);
        pGrad.addColorStop(0, feverTime > 0 ? '#f472b6' : '#38bdf8');
        pGrad.addColorStop(0.55, feverTime > 0 ? '#7c3aed' : '#1d4ed8');
        pGrad.addColorStop(1, '#0c1445');
        ctx2d.fillStyle = pGrad;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
        ctx2d.fill();

        // 惑星の光帯（回転する大陸・都市ライト風）
        ctx2d.save();
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
        ctx2d.clip();
        ctx2d.fillStyle = 'rgba(52, 211, 153, 0.25)';
        for (let i = 0; i < 4; i++) {
          const ox = ((t * 14 + i * r * 0.9) % (r * 3)) - r * 1.5;
          ctx2d.beginPath();
          ctx2d.ellipse(cx + ox, cy + (i - 1.5) * r * 0.36, r * 0.45, r * 0.16, 0.2, 0, Math.PI * 2);
          ctx2d.fill();
        }
        ctx2d.restore();

        // 惑星大気リム
        ctx2d.strokeStyle = feverTime > 0 ? 'rgba(244, 114, 182, 0.85)' : 'rgba(103, 232, 249, 0.65)';
        ctx2d.lineWidth = 2.4;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
        ctx2d.stroke();

        // ダイソン球リング（前面）
        for (let i = 0; i < dysonCnt; i++) {
          ctx2d.save();
          ctx2d.translate(cx, cy);
          ctx2d.rotate(0.45 * i - 0.35 + t * (0.12 + i * 0.04));
          ctx2d.strokeStyle = 'rgba(254, 240, 138, 0.85)';
          ctx2d.lineWidth = 3;
          ctx2d.beginPath();
          ctx2d.ellipse(0, 0, r * (1.75 + i * 0.2), r * 0.42, 0, 0, Math.PI);
          ctx2d.stroke();
          ctx2d.restore();
        }

        // 周回するソーラー衛星
        const solarCnt = Math.min(12, save.buildings.solar || 0);
        for (let i = 0; i < solarCnt; i++) {
          const ang = t * 0.55 + (Math.PI * 2 * i) / solarCnt;
          const sx = cx + Math.cos(ang) * (r * 1.38);
          const sy = cy + Math.sin(ang) * (r * 1.38);
          ctx2d.fillStyle = '#38bdf8';
          ctx2d.fillRect(sx - 5, sy - 2, 10, 4);
          ctx2d.fillStyle = '#f8fafc';
          ctx2d.fillRect(sx - 2, sy - 2.5, 4, 5);
        }

        // 周回する採掘ドローン＆レーザービーム
        const droneCnt = Math.min(10, save.buildings.drone || 0);
        for (let i = 0; i < droneCnt; i++) {
          const ang = -t * 0.85 + (Math.PI * 2 * i) / droneCnt;
          const dx = cx + Math.cos(ang) * (r * 1.18);
          const dy = cy + Math.sin(ang) * (r * 1.18);
          if (Math.sin(t * 6 + i * 2) > 0.35) {
            ctx2d.strokeStyle = 'rgba(52, 211, 153, 0.55)';
            ctx2d.lineWidth = 1.4;
            ctx2d.beginPath();
            ctx2d.moveTo(dx, dy);
            ctx2d.lineTo(cx + Math.cos(ang) * r * 0.9, cy + Math.sin(ang) * r * 0.9);
            ctx2d.stroke();
          }
          ctx2d.fillStyle = '#34d399';
          ctx2d.beginPath();
          ctx2d.arc(dx, dy, 3.2, 0, Math.PI * 2);
          ctx2d.fill();
        }

        // 月面コロニー
        if ((save.buildings.moonbase || 0) > 0) {
          const ang = t * 0.25;
          const mx = cx + Math.cos(ang) * (r * 1.92);
          const my = cy + Math.sin(ang) * (r * 1.35);
          ctx2d.fillStyle = '#cbd5e1';
          ctx2d.beginPath();
          ctx2d.arc(mx, my, 10, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.fillStyle = '#22d3ee';
          ctx2d.beginPath();
          ctx2d.arc(mx + 2, my - 2, 3, 0, Math.PI * 2);
          ctx2d.fill();
        }

        // 黄金彗星（クリックチャンス！）
        if (comet) {
          ctx2d.save();
          const tailGrad = ctx2d.createLinearGradient(comet.x, comet.y, comet.x - comet.vx * 0.35, comet.y - comet.vy * 0.35);
          tailGrad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
          tailGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx2d.strokeStyle = tailGrad;
          ctx2d.lineWidth = 9;
          ctx2d.lineCap = 'round';
          ctx2d.beginPath();
          ctx2d.moveTo(comet.x, comet.y);
          ctx2d.lineTo(comet.x - comet.vx * 0.35, comet.y - comet.vy * 0.35);
          ctx2d.stroke();

          ctx2d.shadowColor = '#facc15';
          ctx2d.shadowBlur = 16;
          ctx2d.fillStyle = '#fef08a';
          ctx2d.beginPath();
          ctx2d.arc(comet.x, comet.y, 11, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.font = '900 10px sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillStyle = '#fef08a';
          ctx2d.fillText('CLICK! ×7', comet.x, comet.y - 16);
          ctx2d.restore();
        }

        // パーティクル＆ポップアップ
        particles.forEach((p) => {
          ctx2d.save();
          ctx2d.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx2d.fillStyle = p.color;
          ctx2d.beginPath();
          ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
        });

        popups.forEach((p) => {
          ctx2d.save();
          ctx2d.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.4);
          ctx2d.font = '900 14px "JetBrains Mono", sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillStyle = '#060a18';
          ctx2d.fillText(p.text, p.x + 1, p.y + 1);
          ctx2d.fillStyle = p.color;
          ctx2d.fillText(p.text, p.x, p.y);
          ctx2d.restore();
        });
      }

      // =========================================================================
      // 9. イベント＆メインループ
      // =========================================================================
      body.querySelector('#yor-tabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        tab = b.dataset.tab;
        body.querySelectorAll('#yor-tabs [data-tab]').forEach((el) => el.classList.toggle('is-active', el.dataset.tab === tab));
        renderRightPanel();
      });

      body.querySelector('#yor-sound-btn').addEventListener('click', (e) => {
        save.sound = !save.sound;
        persist();
        e.currentTarget.textContent = save.sound ? '🔊 SE ON' : '🔇 SE OFF';
      });

      body.querySelector('#yor-save-btn').addEventListener('click', () => {
        persist();
        OS.notify('YuiOrbit セーブ完了', `現在 ${fmtNum(save.energy)} ⚡ を保存しました`, { silent: true });
      });

      renderRightPanel();

      let rafId = 0;
      let lastTs = performance.now();
      let uiAcc = 0;
      let saveAcc = 0;

      function loop(ts) {
        const dt = Math.min(0.1, (ts - lastTs) / 1000);
        lastTs = ts;

        // 生産加算
        const cps = getTotalCps();
        if (cps > 0) {
          const prod = cps * dt;
          save.energy += prod;
          save.runEnergy += prod;
          save.lifetimeEnergy += prod;
        }

        // フィーバー＆彗星バフ更新
        if (planetPulse > 0) planetPulse = Math.max(0, planetPulse - dt * 5.5);
        if (tapStreak > 0) tapStreak = Math.max(0, tapStreak - dt * 3.5);

        if (feverTime > 0) {
          feverTime = Math.max(0, feverTime - dt);
          feverCharge = (feverTime / 12) * 100;
        } else if (feverCharge > 0) {
          feverCharge = Math.max(0, feverCharge - dt * 11);
        }
        if (cometBuffTime > 0) cometBuffTime = Math.max(0, cometBuffTime - dt);

        // 黄金彗星スポーン＆移動
        if (!comet) {
          nextCometIn -= dt;
          if (nextCometIn <= 0) {
            const fromLeft = Math.random() < 0.5;
            comet = {
              x: fromLeft ? -25 : cw + 25,
              y: 85 + Math.random() * (ch - 180),
              vx: (fromLeft ? 1 : -1) * (88 + Math.random() * 45),
              vy: (Math.random() - 0.5) * 35,
            };
            nextCometIn = 28 + Math.random() * 24;
          }
        } else {
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;
          if (comet.x < -70 || comet.x > cw + 70 || comet.y < -50 || comet.y > ch + 50) {
            comet = null;
          }
        }

        // エフェクト更新
        particles.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;
          p.life -= dt;
        });
        particles = particles.filter((p) => p.life > 0);
        popups.forEach((p) => {
          p.y += p.vy * dt;
          p.life -= dt;
        });
        popups = popups.filter((p) => p.life > 0);

        // 上部数値＆ゲージ更新
        energyEl.textContent = `${fmtNum(save.energy)} ⚡`;
        cpsEl.textContent = `${fmtNum(cps)} / 秒`;
        tapEl.textContent = `+${fmtNum(getClickPower())} / タップ`;
        multEl.textContent = `倍率 ×${getGlobalMult().toFixed(1)}`;
        feverFill.style.width = `${Math.min(100, feverCharge)}%`;
        feverPct.textContent = feverTime > 0 ? `残り ${feverTime.toFixed(1)}s` : `${Math.round(feverCharge)}%`;
        feverLbl.textContent = feverTime > 0 ? '🔥 FEVER TIME 発動中！（生産・クリック 3倍）' : '🔥 連打フィーバーゲージ（惑星をクリック！）';

        if (cometBuffTime > 0 || feverTime > 0) {
          buffPill.hidden = false;
          const parts = [];
          if (cometBuffTime > 0) parts.push(`☄️ 彗星ブースト ×7 (${Math.ceil(cometBuffTime)}s)`);
          if (feverTime > 0) parts.push(`🔥 フィーバー ×3 (${Math.ceil(feverTime)}s)`);
          buffPill.textContent = parts.join(' ／ ');
        } else {
          buffPill.hidden = true;
        }

        uiAcc += dt;
        if (uiAcc >= 0.35) {
          uiAcc = 0;
          syncButtonAffordability();
          const bSum = sumBuildings(save);
          civLbl.textContent =
            (save.buildings.singularity || 0) > 0
              ? '🌌 次元超越文明'
              : (save.buildings.dyson || 0) > 0
                ? '💍 タイプII 恒星文明'
                : bSum >= 25
                  ? '🚀 惑星間開拓時代'
                  : '🛰️ 軌道開拓フェーズ';
        }

        saveAcc += dt;
        if (saveAcc >= 8) {
          saveAcc = 0;
          checkAchievements();
          persist();
        }

        drawSpaceScene(ts);
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);

      ctx.onClose(() => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        persist();
      });
    },
  });
})();