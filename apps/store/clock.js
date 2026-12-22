/* ===== YuitoOS Store App: Clock & Timer ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-clock-style';

  function clamp(val, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(val, min, max);
    }
    return Math.min(max, Math.max(min, val));
  }

  function notifySafe(title, message = '', opts = {}) {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, opts);
    }
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yclk-app, .yclk-app * {
        box-sizing: border-box;
      }
      .yclk-app {
        height: 100%;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        color: var(--text);
        font-size: 13px;
        overflow: hidden;
        outline: none;
        container-type: inline-size;
      }
      .yclk-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 4px;
        padding: 3px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        flex-shrink: 0;
      }
      .yclk-tab {
        border: none;
        border-radius: 9px;
        padding: 7px 4px;
        background: transparent;
        color: var(--text-muted);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .yclk-tab:hover:not(.is-active) {
        color: var(--text);
      }
      .yclk-tab.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .yclk-tab:focus-visible,
      .yclk-btn:focus-visible,
      .yclk-num-input:focus-visible {
        outline: 2px solid var(--accent-cyan, #0ea5e9);
        outline-offset: 2px;
      }
      .yclk-panel {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
      }
      .yclk-panel[hidden] {
        display: none;
      }
      .yclk-big {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: clamp(32px, 13cqw, 46px);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.02em;
        line-height: 1.1;
        text-align: center;
        max-width: 100%;
        transition: color 0.18s ease;
      }
      .yclk-big.is-done {
        color: #fb7185;
      }
      [data-theme="light"] .yclk-big.is-done {
        color: #e11d48;
      }
      .yclk-sub {
        font-size: 13px;
        color: var(--text-muted);
        text-align: center;
      }
      .yclk-tm-bar {
        width: 100%;
        max-width: 240px;
        height: 6px;
        border-radius: 999px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .yclk-tm-fill {
        height: 100%;
        width: 100%;
        border-radius: 999px;
        background: var(--accent-gradient, linear-gradient(90deg, #0ea5e9, #6366f1));
        transition: width 0.15s linear;
      }
      .yclk-tm-fill.is-low {
        background: linear-gradient(90deg, #f59e0b, #ef4444);
      }
      .yclk-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
      }
      .yclk-num-input {
        width: 68px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--input-bg);
        color: var(--text);
        font-family: "JetBrains Mono", Consolas, monospace;
        padding: 6px 8px;
        font-size: 14px;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .yclk-num-input:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .yclk-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 6px 13px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: filter 0.12s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .yclk-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yclk-btn:disabled {
        opacity: 0.48;
        cursor: default;
      }
      .yclk-btn.is-primary {
        background: var(--accent-gradient, linear-gradient(135deg, #0ea5e9, #6366f1));
        border-color: transparent;
        color: #fff;
      }
      .yclk-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yclk-laps {
        width: 100%;
        flex: 0 1 132px;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yclk-lap {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: center;
        gap: 8px;
        padding: 5px 10px;
        border-radius: 8px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        font-size: 11.5px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .yclk-lap-num {
        font-family: inherit;
        color: var(--text-muted);
        font-weight: 700;
      }
      .yclk-lap-split {
        text-align: right;
        color: var(--text-muted);
      }
      .yclk-hint {
        font-size: 11px;
        color: var(--text-muted);
        min-height: 15px;
      }
    `;
    document.head.appendChild(style);
  }

  function getOsVolumeRatio() {
    if (!OS.state) return 0.8;
    if (OS.state.muted) return 0;
    const raw = typeof OS.state.volume === 'number' && Number.isFinite(OS.state.volume) ? OS.state.volume : 80;
    return clamp(raw / 100, 0, 1);
  }

  OS.registerApp({
    id: 'clock',
    title: '時計・タイマー',
    description: 'デジタル時計・ラップ付きストップウォッチ・通知付きカウントダウンタイマー',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    width: 380,
    height: 420,
    minWidth: 300,
    minHeight: 340,
    order: 110,
    onOpen(body, ctx) {
      injectStyle();

      let tab = 'clock';
      let isClosed = false;

      // ストップウォッチ状態（単調クロック）
      let swRunning = false;
      let swStart = 0;
      let swElapsed = 0;
      let swRafId = null;
      let laps = [];

      // タイマー状態
      let tmRunning = false;
      let tmPaused = false;
      let tmDone = false;
      let tmEnd = 0;
      let tmTotal = 180000;
      let tmRemaining = 180000;

      // 時計キャッシュ（不要な再フォーマット抑制）
      let lastClockSec = '';
      let lastDateKey = '';

      // 音声コンテキスト（開始時アンロックで終了チャイムを確実に鳴らす）
      let sharedAc = null;

      function ensureAudioContext() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (typeof Ctx !== 'function') return null;
        try {
          if (!sharedAc || sharedAc.state === 'closed') {
            sharedAc = new Ctx();
          }
          if (sharedAc.state === 'suspended') {
            sharedAc.resume().catch(() => {});
          }
          return sharedAc;
        } catch {
          return null;
        }
      }

      function playChime() {
        const volRatio = getOsVolumeRatio();
        if (volRatio <= 0) return;
        const ac = ensureAudioContext();
        if (!ac) return;
        try {
          const master = ac.createGain();
          const vol = Math.min(0.45, volRatio * 0.4);
          master.gain.setValueAtTime(vol, ac.currentTime);
          master.connect(ac.destination);
          [523.25, 659.25, 783.99].forEach((freq, i) => {
            const osc = ac.createOscillator();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const g = ac.createGain();
            const t = ac.currentTime + i * 0.14;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(1, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
            osc.connect(g);
            g.connect(master);
            osc.start(t);
            osc.stop(t + 0.38);
          });
        } catch {
          // ignore audio playback errors
        }
      }

      body.innerHTML = `
        <div class="yclk-app" tabindex="0">
          <div class="yclk-tabs" role="tablist" aria-label="時計機能切替">
            <button type="button" class="yclk-tab is-active" data-tab="clock" role="tab" aria-selected="true">時計</button>
            <button type="button" class="yclk-tab" data-tab="sw" role="tab" aria-selected="false">ストップウォッチ</button>
            <button type="button" class="yclk-tab" data-tab="timer" role="tab" aria-selected="false">タイマー</button>
          </div>

          <div class="yclk-panel" data-panel="clock" role="tabpanel">
            <div class="yclk-big" id="yclk-now">--:--:--</div>
            <div class="yclk-sub" id="yclk-date"></div>
          </div>

          <div class="yclk-panel" data-panel="sw" role="tabpanel" hidden>
            <div class="yclk-big" id="yclk-sw">00:00.00</div>
            <div class="yclk-row">
              <button type="button" class="yclk-btn is-primary" id="yclk-sw-toggle">開始</button>
              <button type="button" class="yclk-btn" id="yclk-sw-lap" disabled>ラップ</button>
              <button type="button" class="yclk-btn" id="yclk-sw-reset" disabled>リセット</button>
            </div>
            <div class="yclk-laps" id="yclk-laps"></div>
          </div>

          <div class="yclk-panel" data-panel="timer" role="tabpanel" hidden>
            <div class="yclk-big" id="yclk-tm">03:00</div>
            <div class="yclk-tm-bar" aria-hidden="true">
              <div class="yclk-tm-fill" id="yclk-tm-fill"></div>
            </div>
            <div class="yclk-hint" id="yclk-tm-status"></div>
            <div class="yclk-row">
              <input type="number" class="yclk-num-input" id="yclk-min" min="0" max="999" step="1" value="3" aria-label="分" /> <span>分</span>
              <input type="number" class="yclk-num-input" id="yclk-sec" min="0" max="59" step="1" value="0" aria-label="秒" /> <span>秒</span>
            </div>
            <div class="yclk-row">
              <button type="button" class="yclk-btn" data-preset="60">1分</button>
              <button type="button" class="yclk-btn" data-preset="180">3分</button>
              <button type="button" class="yclk-btn" data-preset="300">5分</button>
              <button type="button" class="yclk-btn" data-preset="600">10分</button>
            </div>
            <div class="yclk-row">
              <button type="button" class="yclk-btn is-primary" id="yclk-tm-toggle">開始</button>
              <button type="button" class="yclk-btn" id="yclk-tm-reset">リセット</button>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.yclk-app');
      const nowEl = body.querySelector('#yclk-now');
      const dateEl = body.querySelector('#yclk-date');
      const swEl = body.querySelector('#yclk-sw');
      const swToggle = body.querySelector('#yclk-sw-toggle');
      const swLap = body.querySelector('#yclk-sw-lap');
      const swReset = body.querySelector('#yclk-sw-reset');
      const lapsEl = body.querySelector('#yclk-laps');
      const tmEl = body.querySelector('#yclk-tm');
      const tmFill = body.querySelector('#yclk-tm-fill');
      const tmStatus = body.querySelector('#yclk-tm-status');
      const minIn = body.querySelector('#yclk-min');
      const secIn = body.querySelector('#yclk-sec');
      const tmToggle = body.querySelector('#yclk-tm-toggle');
      const tmReset = body.querySelector('#yclk-tm-reset');

      const fmtSw = (ms) => {
        const safe = Math.max(0, ms);
        const totalCs = Math.floor(safe / 10);
        const cs = totalCs % 100;
        const totalSec = Math.floor(totalCs / 100);
        const s = totalSec % 60;
        const m = Math.floor(totalSec / 60);
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
      };

      const fmtTm = (ms) => {
        const totalSec = Math.ceil(Math.max(0, ms) / 1000);
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      };

      function updateClockDisplay() {
        const d = new Date();
        const secKey = `${d.getHours()}:${d.getMinutes()}:${d.getSeconds()}`;
        if (secKey !== lastClockSec) {
          lastClockSec = secKey;
          nowEl.textContent = d.toLocaleTimeString('ja-JP', { hour12: false });
        }
        const dateKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        if (dateKey !== lastDateKey) {
          lastDateKey = dateKey;
          dateEl.textContent = d.toLocaleDateString('ja-JP', { dateStyle: 'full' });
        }
      }

      function renderLaps() {
        lapsEl.innerHTML = laps
          .map(
            (item) => `
            <div class="yclk-lap">
              <span class="yclk-lap-num">ラップ ${item.num}</span>
              <span class="yclk-lap-split">+${fmtSw(item.split)}</span>
              <strong>${fmtSw(item.total)}</strong>
            </div>
          `
          )
          .join('');
      }

      function updateSwButtons() {
        swToggle.textContent = swRunning ? '一時停止' : swElapsed > 0 ? '再開' : '開始';
        swLap.disabled = !swRunning;
        swReset.disabled = !swRunning && swElapsed === 0 && laps.length === 0;
      }

      function runSwLoop() {
        if (!swRunning || isClosed) {
          swRafId = null;
          return;
        }
        swElapsed = performance.now() - swStart;
        swEl.textContent = fmtSw(swElapsed);
        swRafId = requestAnimationFrame(runSwLoop);
      }

      function toggleStopwatch() {
        if (!swRunning) {
          swRunning = true;
          swStart = performance.now() - swElapsed;
          updateSwButtons();
          if (!swRafId) swRafId = requestAnimationFrame(runSwLoop);
        } else {
          swRunning = false;
          if (swRafId) {
            cancelAnimationFrame(swRafId);
            swRafId = null;
          }
          swElapsed = performance.now() - swStart;
          swEl.textContent = fmtSw(swElapsed);
          updateSwButtons();
        }
      }

      function recordLap() {
        if (!swRunning) return;
        const total = performance.now() - swStart;
        const prevTotal = laps.length > 0 ? laps[0].total : 0;
        laps.unshift({
          num: laps.length + 1,
          split: Math.max(0, total - prevTotal),
          total,
        });
        renderLaps();
        updateSwButtons();
      }

      function resetStopwatch() {
        swRunning = false;
        if (swRafId) {
          cancelAnimationFrame(swRafId);
          swRafId = null;
        }
        swElapsed = 0;
        laps = [];
        swEl.textContent = '00:00.00';
        renderLaps();
        updateSwButtons();
      }

      function readTimerInputs(normalizeFields = false) {
        const m = clamp(Math.floor(Number(minIn.value) || 0), 0, 999);
        const s = clamp(Math.floor(Number(secIn.value) || 0), 0, 59);
        if (normalizeFields) {
          minIn.value = String(m);
          secIn.value = String(s);
        }
        return (m * 60 + s) * 1000;
      }

      function updateTimerUI() {
        tmEl.textContent = fmtTm(tmRemaining);
        tmEl.classList.toggle('is-done', tmDone);
        const ratio = tmTotal > 0 ? clamp((tmRemaining / tmTotal) * 100, 0, 100) : 0;
        tmFill.style.width = `${ratio}%`;
        tmFill.classList.toggle('is-low', !tmDone && tmRunning && tmRemaining <= 10000);
        tmToggle.textContent = tmRunning ? '一時停止' : tmPaused ? '再開' : '開始';
        tmToggle.disabled = !tmRunning && !tmPaused && tmRemaining <= 0;
        minIn.disabled = tmRunning;
        secIn.disabled = tmRunning;
        tmStatus.textContent = tmDone ? '時間になりました！' : tmPaused ? '一時停止中' : '';
      }

      function loadTimerFromInputs(normalizeFields = false) {
        tmDone = false;
        tmPaused = false;
        tmTotal = readTimerInputs(normalizeFields);
        tmRemaining = tmTotal;
        updateTimerUI();
      }

      function toggleTimer() {
        if (!tmRunning) {
          if (!tmPaused) {
            tmTotal = readTimerInputs(true);
            tmRemaining = tmTotal;
          }
          if (tmRemaining <= 0) {
            updateTimerUI();
            return;
          }
          ensureAudioContext();
          tmRunning = true;
          tmPaused = false;
          tmDone = false;
          tmEnd = Date.now() + tmRemaining;
          updateTimerUI();
        } else {
          tmRunning = false;
          tmPaused = true;
          tmRemaining = Math.max(0, tmEnd - Date.now());
          updateTimerUI();
        }
      }

      function resetTimer() {
        tmRunning = false;
        tmPaused = false;
        tmDone = false;
        loadTimerFromInputs(true);
      }

      function tick() {
        if (isClosed) return;
        updateClockDisplay();

        if (tmRunning) {
          tmRemaining = tmEnd - Date.now();
          if (tmRemaining <= 0) {
            tmRemaining = 0;
            tmRunning = false;
            tmPaused = false;
            tmDone = true;
            updateTimerUI();
            playChime();
            notifySafe('タイマー終了', '設定した時間になりました！', { force: true });
          } else {
            updateTimerUI();
          }
        }
      }

      // ===== イベント =====
      body.querySelectorAll('.yclk-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          tab = btn.dataset.tab;
          body.querySelectorAll('.yclk-tab').forEach((b) => {
            const active = b.dataset.tab === tab;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          body.querySelectorAll('[data-panel]').forEach((p) => {
            p.hidden = p.dataset.panel !== tab;
          });
        });
      });

      swToggle.addEventListener('click', toggleStopwatch);
      swLap.addEventListener('click', recordLap);
      swReset.addEventListener('click', resetStopwatch);

      body.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sec = Math.max(1, Number(btn.dataset.preset) || 60);
          tmRunning = false;
          tmPaused = false;
          tmDone = false;
          minIn.value = String(Math.floor(sec / 60));
          secIn.value = String(sec % 60);
          loadTimerFromInputs(true);
        });
      });

      tmToggle.addEventListener('click', toggleTimer);
      tmReset.addEventListener('click', resetTimer);

      const handleTimeInput = () => {
        if (!tmRunning) loadTimerFromInputs(false);
      };
      const handleTimeBlur = () => {
        if (!tmRunning) loadTimerFromInputs(true);
      };
      const handleTimeKeydown = (e) => {
        if (e.key === 'Enter' && !tmRunning) {
          e.preventDefault();
          loadTimerFromInputs(true);
          toggleTimer();
        }
      };

      minIn.addEventListener('input', handleTimeInput);
      secIn.addEventListener('input', handleTimeInput);
      minIn.addEventListener('change', handleTimeBlur);
      secIn.addEventListener('change', handleTimeBlur);
      minIn.addEventListener('blur', handleTimeBlur);
      secIn.addEventListener('blur', handleTimeBlur);
      minIn.addEventListener('keydown', handleTimeKeydown);
      secIn.addEventListener('keydown', handleTimeKeydown);

      appRoot.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;

        if (e.code === 'Space') {
          if (tab === 'sw') {
            e.preventDefault();
            if (!e.repeat) toggleStopwatch();
          } else if (tab === 'timer') {
            e.preventDefault();
            if (!e.repeat) toggleTimer();
          }
          return;
        }
        if (tab === 'sw' && !e.repeat && (e.key === 'l' || e.key === 'L') && swRunning) {
          e.preventDefault();
          recordLap();
        }
      });

      const interval = setInterval(tick, 200);
      loadTimerFromInputs(true);
      updateSwButtons();
      tick();

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          clearInterval(interval);
          if (swRafId) cancelAnimationFrame(swRafId);
          if (sharedAc && sharedAc.state !== 'closed') {
            sharedAc.close().catch(() => {});
          }
          sharedAc = null;
        });
      }
    },
  });
})();