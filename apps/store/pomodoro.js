/* ===== YuitoOS Store App: Pomodoro ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'pomodoro';
  const STYLE_ID = 'yuito-pomodoro-style';
  const POMO_KEY = 'pomodoro_count';
  const CYCLE_LEN = 4;

  const MODES = {
    focus: { label: '集中タイム', shortLabel: '集中 25分', sec: 25 * 60, color: '#f43f5e' },
    short: { label: '小休憩', shortLabel: '休憩 5分', sec: 5 * 60, color: '#10b981' },
    long: { label: '長休憩', shortLabel: '長休憩 15分', sec: 15 * 60, color: '#06b6d4' },
  };

  function clamp(n, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(n, min, max);
    }
    return Math.min(max, Math.max(min, n));
  }

  function notifySafe(title, message = '', opts = {}) {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, opts);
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
        const res = OS.storage.set(key, value);
        return res !== false;
      }
    } catch {
      // ignore quota/storage errors
    }
    return false;
  }

  function getChimeVolume() {
    if (OS.state && OS.state.muted) return 0;
    const raw = OS.state ? Number(OS.state.volume) : NaN;
    const pct = Number.isFinite(raw) ? clamp(raw, 0, 100) : 50;
    if (pct <= 0) return 0;
    return Math.min(0.45, (pct / 100) * 0.4);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ypom-app, .ypom-app * {
        box-sizing: border-box;
      }
      .ypom-app {
        container-type: size;
        width: 100%;
        height: 100%;
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        color: var(--text);
        font-size: 13px;
        overflow-y: auto;
        outline: none;
        user-select: none;
      }
      .ypom-mode-btn,
      .ypom-btn {
        font-family: inherit;
      }
      .ypom-mode-btn:focus-visible,
      .ypom-btn:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ypom-modes {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: center;
        flex-shrink: 0;
      }
      .ypom-mode-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 5px 12px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .ypom-mode-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ypom-mode-btn.is-suggested:not(.is-active) {
        border-color: var(--mode-color, #10b981);
        border-style: dashed;
        color: var(--text);
      }
      .ypom-mode-btn.is-active {
        background: var(--tile-active-bg, var(--mode-color, #f43f5e));
        border-color: transparent;
        color: #fff;
      }
      .ypom-ring-wrap {
        position: relative;
        width: 196px;
        height: 196px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }
      .ypom-ring-wrap svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }
      .ypom-arc {
        transition: stroke 0.2s ease;
      }
      .ypom-ring-wrap.is-running .ypom-arc {
        transition: stroke-dashoffset 0.24s linear, stroke 0.2s ease;
      }
      .ypom-center {
        text-align: center;
        z-index: 1;
        padding: 0 18px;
      }
      .ypom-time {
        font-size: 38px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
      }
      .ypom-label {
        margin-top: 4px;
        font-size: 11px;
        color: var(--text-muted);
        text-align: center;
        min-height: 1.3em;
      }
      .ypom-row {
        display: flex;
        gap: 8px;
        justify-content: center;
        flex-shrink: 0;
      }
      .ypom-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 15px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease, opacity 0.12s ease;
      }
      .ypom-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ypom-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .ypom-btn.is-primary {
        background: var(--accent-gradient, linear-gradient(135deg, #f43f5e, #fb923c));
        border-color: transparent;
        color: #fff;
      }
      .ypom-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ypom-foot {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .ypom-cycle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .ypom-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.28);
        transition: background 0.18s ease, transform 0.18s ease;
      }
      .ypom-dot.is-done {
        background: #f43f5e;
        transform: scale(1.08);
      }
      .ypom-sub {
        font-size: 12px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      /* 最小ウィンドウ高さ時のコンパクト調整 */
      @container (max-height: 410px) {
        .ypom-app {
          padding: 10px 12px;
          gap: 9px;
        }
        .ypom-mode-btn {
          padding: 4px 9px;
          font-size: 10.5px;
        }
        .ypom-ring-wrap {
          width: 156px;
          height: 156px;
        }
        .ypom-time {
          font-size: 31px;
        }
        .ypom-btn {
          padding: 6px 13px;
          font-size: 11.5px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ポモドーロ',
    description: '25分集中・5分休憩のフォーカスタイマー。進捗リングと完了回数を記録',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/><path d="M12 2v3"/></svg>',
    accent: 'linear-gradient(135deg, #f43f5e, #fb923c)',
    width: 340,
    height: 430,
    minWidth: 280,
    minHeight: 360,
    order: 120,
    onOpen(body, ctx) {
      injectStyle();

      const CIRC = 2 * Math.PI * 84;
      let closed = false;
      let mode = 'focus';
      let remaining = MODES.focus.sec;
      let endTime = 0;
      let running = false;
      let completed = false;
      let suggestedMode = null;
      let tickId = null;
      let audioCtx = null;

      const savedData = storageGet(POMO_KEY, { count: 0 });
      const rawCount = Number(savedData && savedData.count);
      let count = Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;

      body.innerHTML = `
        <div class="ypom-app" tabindex="0">
          <div class="ypom-modes" role="group" aria-label="タイマーモード">
            <button type="button" class="ypom-mode-btn is-active" data-pm="focus" style="--mode-color:${MODES.focus.color}" aria-pressed="true">${MODES.focus.shortLabel}</button>
            <button type="button" class="ypom-mode-btn" data-pm="short" style="--mode-color:${MODES.short.color}" aria-pressed="false">${MODES.short.shortLabel}</button>
            <button type="button" class="ypom-mode-btn" data-pm="long" style="--mode-color:${MODES.long.color}" aria-pressed="false">${MODES.long.shortLabel}</button>
          </div>
          <div class="ypom-ring-wrap" id="ypom-ring-wrap">
            <svg viewBox="0 0 196 196" aria-hidden="true">
              <circle cx="98" cy="98" r="84" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="10" />
              <circle id="ypom-arc" class="ypom-arc" cx="98" cy="98" r="84" fill="none" stroke="${MODES.focus.color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${CIRC}" stroke-dashoffset="0" />
            </svg>
            <div class="ypom-center">
              <div class="ypom-time" id="ypom-time" role="timer">25:00</div>
              <div class="ypom-label" id="ypom-label" aria-live="polite">${MODES.focus.label}</div>
            </div>
          </div>
          <div class="ypom-row">
            <button type="button" class="ypom-btn is-primary" id="ypom-toggle">スタート</button>
            <button type="button" class="ypom-btn" id="ypom-reset" disabled>リセット</button>
          </div>
          <div class="ypom-foot">
            <div class="ypom-cycle" id="ypom-cycle" title="長休憩までのサイクル進捗（4回）">
              ${Array.from({ length: CYCLE_LEN }, () => '<span class="ypom-dot"></span>').join('')}
            </div>
            <div class="ypom-sub" id="ypom-count">完了セッション: ${count} 回</div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ypom-app');
      const modeBtns = Array.from(body.querySelectorAll('[data-pm]'));
      const ringWrapEl = body.querySelector('#ypom-ring-wrap');
      const arcEl = body.querySelector('#ypom-arc');
      const timeEl = body.querySelector('#ypom-time');
      const labelEl = body.querySelector('#ypom-label');
      const toggleBtn = body.querySelector('#ypom-toggle');
      const resetBtn = body.querySelector('#ypom-reset');
      const countEl = body.querySelector('#ypom-count');
      const cycleDots = Array.from(body.querySelectorAll('#ypom-cycle .ypom-dot'));

      function ensureAudio() {
        if (closed) return null;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!audioCtx) {
          try {
            audioCtx = new Ctx();
          } catch {
            return null;
          }
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return audioCtx;
      }

      function playChime() {
        const vol = getChimeVolume();
        if (vol <= 0) return;
        const ac = ensureAudio();
        if (!ac || ac.state === 'closed') return;
        try {
          const now = ac.currentTime;
          const master = ac.createGain();
          master.gain.setValueAtTime(vol, now);
          master.connect(ac.destination);

          const freqs = [523.25, 659.25, 783.99];
          let finished = 0;
          freqs.forEach((freq, i) => {
            const osc = ac.createOscillator();
            const g = ac.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            const t = now + i * 0.14;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(1, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
            osc.connect(g);
            g.connect(master);
            osc.onended = () => {
              try {
                osc.disconnect();
                g.disconnect();
              } catch {
                // ignore
              }
              finished += 1;
              if (finished === freqs.length) {
                try {
                  master.disconnect();
                } catch {
                  // ignore
                }
              }
            };
            osc.start(t);
            osc.stop(t + 0.38);
          });
        } catch {
          // ignore audio failures
        }
      }

      function stopTick() {
        if (tickId !== null) {
          clearInterval(tickId);
          tickId = null;
        }
      }

      function render() {
        const m = MODES[mode];
        const sec = Math.max(0, Math.ceil(remaining));
        timeEl.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

        if (completed) {
          labelEl.textContent = mode === 'focus' ? '集中タイム完了！' : '休憩終了';
        } else if (!running && remaining < m.sec) {
          labelEl.textContent = `${m.label}（一時停止）`;
        } else {
          labelEl.textContent = m.label;
        }

        ringWrapEl.classList.toggle('is-running', running);
        arcEl.setAttribute('stroke', m.color);
        const ratio = clamp(1 - remaining / m.sec, 0, 1);
        arcEl.setAttribute('stroke-dashoffset', String(CIRC * ratio));
        arcEl.style.opacity = remaining <= 0 ? '0' : '1';

        if (running) {
          toggleBtn.textContent = '一時停止';
        } else if (!completed && remaining < m.sec) {
          toggleBtn.textContent = '再開';
        } else {
          toggleBtn.textContent = 'スタート';
        }
        resetBtn.disabled = !running && !completed && remaining >= m.sec;

        modeBtns.forEach((b) => {
          const isAct = b.dataset.pm === mode;
          b.classList.toggle('is-active', isAct);
          b.classList.toggle('is-suggested', !isAct && b.dataset.pm === suggestedMode);
          b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });

        const filledDots = count === 0 ? 0 : count % CYCLE_LEN === 0 ? CYCLE_LEN : count % CYCLE_LEN;
        cycleDots.forEach((dot, idx) => dot.classList.toggle('is-done', idx < filledDots));
        countEl.textContent = `完了セッション: ${count} 回`;
      }

      function completeSession() {
        if (closed) return;
        remaining = 0;
        running = false;
        completed = true;
        stopTick();

        if (mode === 'focus') {
          count += 1;
          suggestedMode = count % CYCLE_LEN === 0 ? 'long' : 'short';
          render();
          const saved = storageSet(POMO_KEY, { count });
          playChime();
          notifySafe('集中タイム完了！', `おつかれさま！通算 ${count} 回目の完了です`, { force: true });
          if (!saved) {
            notifySafe('記録を保存できませんでした', 'ストレージ容量上限を確認してください', { silent: true });
          }
        } else {
          suggestedMode = 'focus';
          render();
          playChime();
          notifySafe('休憩終了', 'そろそろ次の集中タイムを始めましょう', { force: true });
        }
      }

      function syncTick() {
        if (!running || closed) return;
        remaining = clamp((endTime - Date.now()) / 1000, 0, MODES[mode].sec);
        if (remaining <= 0) {
          completeSession();
          return;
        }
        render();
      }

      function startTick() {
        stopTick();
        tickId = setInterval(syncTick, 250);
      }

      function setMode(next) {
        if (!MODES[next]) return;
        stopTick();
        running = false;
        completed = false;
        suggestedMode = null;
        mode = next;
        remaining = MODES[mode].sec;
        render();
      }

      function toggleRunning() {
        if (!running) {
          ensureAudio();
          if (remaining <= 0 || completed) {
            remaining = MODES[mode].sec;
          }
          completed = false;
          suggestedMode = null;
          running = true;
          endTime = Date.now() + remaining * 1000;
          startTick();
          render();
        } else {
          const nextRemaining = clamp((endTime - Date.now()) / 1000, 0, MODES[mode].sec);
          if (nextRemaining <= 0) {
            completeSession();
            return;
          }
          stopTick();
          running = false;
          remaining = nextRemaining;
          render();
        }
      }

      modeBtns.forEach((b) => {
        b.addEventListener('click', () => setMode(b.dataset.pm));
      });
      toggleBtn.addEventListener('click', toggleRunning);
      resetBtn.addEventListener('click', () => setMode(mode));

      const onVisibilityChange = () => {
        if (!document.hidden && running) syncTick();
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      appRoot.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest('button, input, select, textarea, a')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          toggleRunning();
        } else if (e.key.toLowerCase() === 'r' && !resetBtn.disabled) {
          e.preventDefault();
          setMode(mode);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          stopTick();
          document.removeEventListener('visibilitychange', onVisibilityChange);
          if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
        });
      }

      render();
    },
  });
})();