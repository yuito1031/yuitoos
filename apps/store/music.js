/* ===== YuitoOS App: Music ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'music';
  const STYLE_ID = 'yuito-music-style';
  const SETTINGS_KEY = 'music_settings';

  const EQ_PRESETS = {
    flat: { label: 'フラット', gains: [0, 0, 0] },
    bass: { label: '重低音', gains: [7, 1, 0] },
    vocal: { label: 'ボーカル', gains: [-2, 5, 2] },
    electronic: { label: 'エレクトロ', gains: [5, -2, 6] },
  };

  const SYNTH_TRACKS = [
    {
      id: 'synthwave',
      title: 'Neon Horizon',
      artist: 'YuitoOS Synthwave',
      bpm: 112,
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 55%, #06b6d4 100%)',
      chords: [
        { bass: 45, arp: [57, 60, 64, 69] }, // Am
        { bass: 41, arp: [53, 57, 60, 65] }, // F
        { bass: 48, arp: [60, 64, 67, 72] }, // C
        { bass: 43, arp: [55, 59, 62, 67] }, // G
      ],
    },
    {
      id: 'lofi',
      title: 'Rainy Desk',
      artist: 'YuitoOS Lo-Fi Beats',
      bpm: 78,
      gradient: 'linear-gradient(135deg, #1e293b 0%, #0ea5e9 60%, #10b981 100%)',
      chords: [
        { bass: 50, arp: [57, 60, 64, 67] }, // Dm9
        { bass: 43, arp: [55, 59, 62, 65] }, // G7
        { bass: 48, arp: [55, 59, 64, 67] }, // Cmaj7
        { bass: 45, arp: [52, 55, 60, 64] }, // Am7
      ],
    },
    {
      id: 'ambient',
      title: 'Aurora Drift',
      artist: 'YuitoOS Ambient',
      bpm: 66,
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #10b981 55%, #7c3aed 100%)',
      chords: [
        { bass: 48, arp: [60, 67, 71, 74] }, // Cmaj9
        { bass: 45, arp: [57, 64, 67, 72] }, // Am7
        { bass: 41, arp: [53, 60, 64, 69] }, // Fmaj7
        { bass: 43, arp: [55, 62, 67, 71] }, // G6
      ],
    },
    {
      id: 'cyber',
      title: 'Cyber Pulse',
      artist: 'YuitoOS Electronic',
      bpm: 124,
      gradient: 'linear-gradient(135deg, #0f172a 0%, #7c3aed 50%, #10b981 100%)',
      chords: [
        { bass: 40, arp: [52, 55, 59, 64] }, // Em
        { bass: 40, arp: [52, 55, 62, 64] }, // Em7
        { bass: 43, arp: [55, 59, 62, 67] }, // G
        { bass: 42, arp: [54, 57, 62, 66] }, // D/F#
      ],
    },
  ];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(n, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(n, min, max);
    }
    return Math.min(max, Math.max(min, n));
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function loadSettings() {
    let raw = null;
    try {
      raw = OS.storage?.get(SETTINGS_KEY, {});
    } catch {
      raw = {};
    }
    const obj = raw && typeof raw === 'object' ? raw : {};
    const eq =
      Array.isArray(obj.eq) && obj.eq.length === 3
        ? obj.eq.map((v) => (Number.isFinite(Number(v)) ? clamp(Math.round(Number(v)), -12, 12) : 0))
        : [0, 0, 0];
    const preset =
      typeof obj.preset === 'string' && (obj.preset === 'custom' || Object.prototype.hasOwnProperty.call(EQ_PRESETS, obj.preset))
        ? obj.preset
        : 'flat';
    const vizMode = ['bars', 'wave', 'mirror'].includes(obj.vizMode) ? obj.vizMode : 'bars';
    const repeat = Boolean(obj.repeat);
    const rawScale = Number(obj.tempoScale);
    const tempoScale = Number.isFinite(rawScale) ? clamp(rawScale, 0.7, 1.4) : 1;
    return { eq, preset, vizMode, repeat, tempoScale };
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ym-app, .ym-app * {
        box-sizing: border-box;
      }
      .ym-app {
        container-type: inline-size;
        display: grid;
        grid-template-columns: 1fr 228px;
        height: 100%;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
      }
      .ym-viz-mode,
      .ym-ctrl-btn,
      .ym-chip,
      .ym-add-btn,
      .ym-track,
      .ym-track-del {
        font-family: inherit;
      }
      .ym-viz-mode:focus-visible,
      .ym-ctrl-btn:focus-visible,
      .ym-chip:focus-visible,
      .ym-add-btn:focus-visible,
      .ym-track:focus-visible,
      .ym-track-del:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .ym-main {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 0;
        overflow-y: auto;
      }
      .ym-now {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .ym-art {
        width: 68px;
        height: 68px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        color: #fff;
        font-size: 26px;
        flex-shrink: 0;
        box-shadow: var(--shadow-md);
      }
      .ym-art.is-playing {
        animation: ymPulse 1.8s ease-in-out infinite;
      }
      @keyframes ymPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.04); }
      }
      .ym-meta {
        min-width: 0;
        flex: 1;
      }
      .ym-title {
        font-size: 18px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ym-artist {
        font-size: 12px;
        color: var(--text-muted);
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ym-viz-wrap {
        position: relative;
        height: 126px;
        flex-shrink: 0;
        border-radius: 16px;
        overflow: hidden;
        background: rgba(9, 13, 22, 0.82);
        border: 1px solid var(--border);
      }
      [data-theme="light"] .ym-viz-wrap {
        background: rgba(15, 23, 42, 0.92);
      }
      .ym-viz-wrap canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .ym-viz-mode {
        position: absolute;
        top: 8px;
        right: 8px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.72);
        color: #f8fafc;
        padding: 3px 9px;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
      }
      .ym-viz-mode:hover {
        background: rgba(30, 41, 59, 0.92);
      }
      .ym-progress-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .ym-progress-row span {
        min-width: 38px;
      }
      .ym-progress-row span:last-child {
        text-align: right;
      }
      .ym-progress-row input[type="range"] {
        flex: 1;
        min-width: 0;
        accent-color: var(--accent-cyan);
        cursor: pointer;
      }
      .ym-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .ym-transport {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ym-ctrl-btn {
        width: 34px;
        height: 34px;
        border: 1px solid var(--border);
        border-radius: 50%;
        background: var(--tile-bg);
        color: var(--text);
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .ym-ctrl-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ym-ctrl-btn.is-active {
        border-color: var(--accent-cyan, #06b6d4);
        color: var(--accent-cyan, #06b6d4);
      }
      [data-theme="light"] .ym-ctrl-btn.is-active {
        border-color: #0284c7;
        color: #0284c7;
      }
      .ym-ctrl-btn.is-play {
        width: 44px;
        height: 44px;
        border: none;
        background: var(--accent-gradient);
        color: #fff;
        box-shadow: 0 8px 20px rgba(6, 182, 212, 0.35);
      }
      .ym-ctrl-btn.is-play:hover {
        filter: brightness(1.08);
        transform: scale(1.04);
      }
      .ym-ctrl-btn svg {
        width: 16px;
        height: 16px;
      }
      .ym-ctrl-btn.is-play svg {
        width: 20px;
        height: 20px;
      }
      .ym-vol-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 120px;
      }
      .ym-vol-wrap input[type="range"] {
        width: 84px;
        accent-color: var(--accent-cyan);
        cursor: pointer;
      }
      .ym-eq-card {
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ym-eq-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ym-eq-head strong {
        font-size: 12px;
      }
      .ym-presets {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ym-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 3px 8px;
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
      }
      .ym-chip:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ym-chip.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ym-eq-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
      }
      .ym-eq-band {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .ym-eq-band label {
        display: flex;
        justify-content: space-between;
        gap: 4px;
        font-size: 10px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .ym-eq-band input[type="range"] {
        width: 100%;
        accent-color: var(--accent-emerald);
        cursor: pointer;
      }
      .ym-side {
        border-left: 1px solid var(--border);
        background: var(--tile-bg);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        min-width: 0;
      }
      .ym-side-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .ym-side-head strong {
        font-size: 12px;
      }
      .ym-add-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }
      .ym-add-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ym-playlist {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .ym-track-row {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .ym-track {
        flex: 1;
        min-width: 0;
        border: 1px solid transparent;
        border-radius: 12px;
        background: transparent;
        color: var(--text);
        padding: 7px 9px;
        display: flex;
        align-items: center;
        gap: 9px;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ym-track:hover {
        background: var(--hover);
      }
      .ym-track.is-active {
        background: var(--tile-active-bg);
        color: #fff;
      }
      .ym-track-dot {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        flex-shrink: 0;
        display: grid;
        place-items: center;
        font-size: 12px;
        color: #fff;
      }
      .ym-track-info {
        min-width: 0;
        flex: 1;
      }
      .ym-track-info strong {
        display: block;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ym-track-info small {
        display: block;
        font-size: 10px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ym-track.is-active .ym-track-info small {
        color: rgba(255, 255, 255, 0.85);
      }
      .ym-track-del {
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        border: 1px solid transparent;
        border-radius: 7px;
        background: transparent;
        color: var(--text-muted);
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
        display: grid;
        place-items: center;
      }
      .ym-track-del:hover {
        background: rgba(239, 68, 68, 0.16);
        color: #f87171;
      }
      [data-theme="light"] .ym-track-del:hover {
        color: #dc2626;
      }
      .ym-bpm-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--text-muted);
      }
      .ym-bpm-row[hidden] {
        display: none;
      }
      .ym-bpm-row input[type="range"] {
        flex: 1;
        min-width: 0;
        accent-color: var(--accent-purple);
        cursor: pointer;
      }
      .ym-bpm-row strong {
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      @container (max-width: 560px) {
        .ym-app {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr auto;
        }
        .ym-side {
          border-left: none;
          border-top: 1px solid var(--border);
          max-height: 155px;
        }
      }
      @media (max-width: 620px) {
        .ym-app {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr auto;
        }
        .ym-side {
          border-left: none;
          border-top: 1px solid var(--border);
          max-height: 155px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ミュージック',
    description: 'Web Audio シンセ音源・3バンドEQ・ビジュアライザー',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    accent: 'linear-gradient(135deg, #7c3aed, #ec4899)',
    width: 720,
    height: 490,
    minWidth: 440,
    minHeight: 360,
    order: 50,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const initSettings = loadSettings();
      let eqGains = initSettings.eq;
      let eqPreset = initSettings.preset;
      let vizMode = initSettings.vizMode;
      let repeat = initSettings.repeat;
      let tempoScale = initSettings.tempoScale;

      const playlist = SYNTH_TRACKS.map((t) => ({ ...t, type: 'synth' }));
      const objectUrls = new Set();
      let trackIdx = 0;
      let isPlaying = false;
      let isSeeking = false;
      let currentStep = 0;
      let nextNoteTime = 0;
      let schedulerTimer = null;
      let rafId = null;
      let playToken = 0;
      let loadedLocalUrl = null;
      let closed = false;

      // ローカル音量フォールバック（OS.state が無い環境向け）
      const getOsVolume = () => {
        const v = Number(OS.state?.volume);
        return Number.isFinite(v) ? clamp(v, 0, 100) : 80;
      };
      const getOsMuted = () => Boolean(OS.state?.muted);

      // Web Audio ノード
      let audioCtx = null;
      let noiseBuffer = null;
      let synthBus = null;
      let mediaSource = null;
      let eqNodes = [];
      let masterGain = null;
      let analyser = null;
      let timeBuf = null;
      let freqBuf = null;
      const audioEl = document.createElement('audio');
      audioEl.preload = 'metadata';

      function saveSettings() {
        try {
          if (OS.storage && typeof OS.storage.set === 'function') {
            OS.storage.set(SETTINGS_KEY, {
              eq: eqGains,
              preset: eqPreset,
              vizMode,
              repeat,
              tempoScale,
            });
          }
        } catch {
          // ignore storage errors
        }
      }

      function currentTrack() {
        return playlist[trackIdx] || playlist[0];
      }

      function ensureAudio() {
        if (audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
          return true;
        }
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        try {
          audioCtx = new Ctx();

          synthBus = audioCtx.createGain();
          synthBus.gain.value = 0.55;

          const eqLow = audioCtx.createBiquadFilter();
          eqLow.type = 'lowshelf';
          eqLow.frequency.value = 120;
          eqLow.gain.value = eqGains[0];

          const eqMid = audioCtx.createBiquadFilter();
          eqMid.type = 'peaking';
          eqMid.frequency.value = 1000;
          eqMid.Q.value = 1.0;
          eqMid.gain.value = eqGains[1];

          const eqHigh = audioCtx.createBiquadFilter();
          eqHigh.type = 'highshelf';
          eqHigh.frequency.value = 8000;
          eqHigh.gain.value = eqGains[2];

          eqNodes = [eqLow, eqMid, eqHigh];

          const comp = audioCtx.createDynamicsCompressor();
          masterGain = audioCtx.createGain();
          masterGain.gain.value = getOsMuted() ? 0 : getOsVolume() / 100;

          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.82;
          timeBuf = new Uint8Array(analyser.fftSize);
          freqBuf = new Uint8Array(analyser.frequencyBinCount);

          synthBus.connect(eqLow);
          mediaSource = audioCtx.createMediaElementSource(audioEl);
          mediaSource.connect(eqLow);

          eqLow.connect(eqMid);
          eqMid.connect(eqHigh);
          eqHigh.connect(comp);
          comp.connect(masterGain);
          masterGain.connect(analyser);
          analyser.connect(audioCtx.destination);

          // スネア・ハイハット・Lo-Fiノイズ用バッファ
          const len = audioCtx.sampleRate;
          noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
          const ch = noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
          return true;
        } catch {
          audioCtx = null;
          return false;
        }
      }

      // ===== UI 構築 =====
      body.innerHTML = `
        <div class="ym-app" tabindex="0">
          <section class="ym-main">
            <div class="ym-now">
              <div class="ym-art" id="ym-art">♪</div>
              <div class="ym-meta">
                <div class="ym-title" id="ym-title"></div>
                <div class="ym-artist" id="ym-artist"></div>
              </div>
            </div>

            <div class="ym-viz-wrap" id="ym-viz-wrap">
              <canvas id="ym-viz" width="460" height="126"></canvas>
              <button type="button" class="ym-viz-mode" id="ym-viz-mode" title="ビジュアライザー表示切替"></button>
            </div>

            <div class="ym-progress-row">
              <span id="ym-cur">1 小節</span>
              <input id="ym-seek" type="range" min="0" max="63" value="0" aria-label="再生位置" />
              <span id="ym-dur">4 小節</span>
            </div>

            <div class="ym-controls">
              <div class="ym-transport">
                <button type="button" class="ym-ctrl-btn" data-act="prev" title="前の曲" aria-label="前の曲">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
                </button>
                <button type="button" class="ym-ctrl-btn is-play" data-act="play" title="再生 / 一時停止 (Space)" aria-label="再生 / 一時停止"></button>
                <button type="button" class="ym-ctrl-btn" data-act="next" title="次の曲" aria-label="次の曲">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
                </button>
                <button type="button" class="ym-ctrl-btn" data-act="repeat" title="1曲リピート" aria-label="1曲リピート" aria-pressed="false">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                </button>
              </div>
              <div class="ym-vol-wrap">
                <button type="button" class="ym-ctrl-btn" data-act="mute" title="ミュート" aria-label="ミュート" aria-pressed="false" style="width:30px;height:30px"></button>
                <input id="ym-vol" type="range" min="0" max="100" value="${getOsVolume()}" aria-label="音量" />
              </div>
            </div>

            <div class="ym-bpm-row" id="ym-bpm-row">
              <span>テンポ倍率</span>
              <input id="ym-tempo" type="range" min="70" max="140" value="${Math.round(tempoScale * 100)}" aria-label="テンポ倍率" />
              <strong id="ym-tempo-val">${Math.round(tempoScale * 100)}%</strong>
            </div>

            <div class="ym-eq-card">
              <div class="ym-eq-head">
                <strong>3バンド イコライザー</strong>
                <div class="ym-presets" role="group" aria-label="EQプリセット">
                  ${Object.entries(EQ_PRESETS)
                    .map(
                      ([id, p]) =>
                        `<button type="button" class="ym-chip ${id === eqPreset ? 'is-active' : ''}" data-preset="${id}" aria-pressed="${id === eqPreset ? 'true' : 'false'}">${esc(p.label)}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="ym-eq-grid">
                <div class="ym-eq-band">
                  <label><span>低音 (120Hz)</span><strong id="ym-eq-0">0 dB</strong></label>
                  <input type="range" data-eq="0" min="-12" max="12" step="1" value="${eqGains[0]}" aria-label="低音イコライザー" />
                </div>
                <div class="ym-eq-band">
                  <label><span>中音 (1kHz)</span><strong id="ym-eq-1">0 dB</strong></label>
                  <input type="range" data-eq="1" min="-12" max="12" step="1" value="${eqGains[1]}" aria-label="中音イコライザー" />
                </div>
                <div class="ym-eq-band">
                  <label><span>高音 (8kHz)</span><strong id="ym-eq-2">0 dB</strong></label>
                  <input type="range" data-eq="2" min="-12" max="12" step="1" value="${eqGains[2]}" aria-label="高音イコライザー" />
                </div>
              </div>
            </div>
          </section>

          <aside class="ym-side">
            <div class="ym-side-head">
              <strong>プレイリスト</strong>
              <button type="button" class="ym-add-btn" id="ym-add-file">＋ 音声追加</button>
              <input type="file" id="ym-file-input" accept="audio/*" multiple hidden />
            </div>
            <div class="ym-playlist" id="ym-playlist"></div>
          </aside>
        </div>
      `;

      const appRoot = body.querySelector('.ym-app');
      const artEl = body.querySelector('#ym-art');
      const titleEl = body.querySelector('#ym-title');
      const artistEl = body.querySelector('#ym-artist');
      const vizWrap = body.querySelector('#ym-viz-wrap');
      const vizCanvas = body.querySelector('#ym-viz');
      const vCtx = vizCanvas.getContext('2d');
      const vizModeBtn = body.querySelector('#ym-viz-mode');
      const curEl = body.querySelector('#ym-cur');
      const durEl = body.querySelector('#ym-dur');
      const seekEl = body.querySelector('#ym-seek');
      const playBtn = body.querySelector('[data-act="play"]');
      const repeatBtn = body.querySelector('[data-act="repeat"]');
      const muteBtn = body.querySelector('[data-act="mute"]');
      const volRange = body.querySelector('#ym-vol');
      const bpmRowEl = body.querySelector('#ym-bpm-row');
      const tempoEl = body.querySelector('#ym-tempo');
      const tempoValEl = body.querySelector('#ym-tempo-val');
      const playlistEl = body.querySelector('#ym-playlist');
      const fileInput = body.querySelector('#ym-file-input');

      const VIZ_LABELS = { bars: 'バー', wave: '波形', mirror: 'ミラー' };
      let vizCssW = 460;
      let vizCssH = 126;
      let vizDpr = 1;

      function resizeVizCanvas() {
        const rect = vizWrap.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        vizDpr = Math.min(window.devicePixelRatio || 1, 2);
        vizCssW = Math.round(rect.width);
        vizCssH = Math.round(rect.height);
        vizCanvas.width = Math.round(vizCssW * vizDpr);
        vizCanvas.height = Math.round(vizCssH * vizDpr);
        if (!isPlaying) drawVisualizerFrame();
      }

      function syncVolume() {
        const vol = getOsVolume();
        const muted = getOsMuted();
        const gainVal = muted ? 0 : vol / 100;
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(gainVal, audioCtx.currentTime, 0.02);
          audioEl.volume = 1;
          audioEl.muted = false;
        } else {
          audioEl.volume = clamp(vol / 100, 0, 1);
          audioEl.muted = muted;
        }
        volRange.value = String(vol);
        muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
        muteBtn.innerHTML =
          muted || vol === 0
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
      }

      // ===== シンセ音源トリガー =====
      function playKick(time, strength = 0.65) {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
        g.gain.setValueAtTime(strength, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
        osc.connect(g);
        g.connect(synthBus);
        osc.start(time);
        osc.stop(time + 0.25);
      }

      function playNoiseHit(time, dur, freq, filterType, vol) {
        const safeDur = Math.max(0.02, dur);
        const src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        const filt = audioCtx.createBiquadFilter();
        filt.type = filterType;
        filt.frequency.value = freq;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(vol, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + safeDur);
        src.connect(filt);
        filt.connect(g);
        g.connect(synthBus);
        src.start(time);
        src.stop(time + safeDur + 0.02);
      }

      function playTone(freq, time, dur, type, vol, cutoff = 2400) {
        const safeDur = Math.max(0.03, dur);
        const osc = audioCtx.createOscillator();
        const filt = audioCtx.createBiquadFilter();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(cutoff, time);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(vol, time + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, time + safeDur);
        osc.connect(filt);
        filt.connect(g);
        g.connect(synthBus);
        osc.start(time);
        osc.stop(time + safeDur + 0.02);
      }

      function triggerSynthStep(track, step, time) {
        const bar = Math.floor(step / 16) % track.chords.length;
        const beatStep = step % 16;
        const chord = track.chords[bar];
        const stepDur = (60 / (track.bpm * tempoScale)) / 4;

        if (track.id === 'synthwave') {
          if (beatStep % 4 === 0) playKick(time, 0.72);
          if (beatStep === 4 || beatStep === 12) playNoiseHit(time, 0.16, 1500, 'bandpass', 0.28);
          if (beatStep % 2 === 1) playNoiseHit(time, 0.05, 8000, 'highpass', 0.09);

          const bassNote = chord.bass - (beatStep % 2 === 1 ? 12 : 0);
          playTone(midiToFreq(bassNote), time, stepDur * 0.9, 'sawtooth', 0.22, 620);

          const arpNote = chord.arp[beatStep % chord.arp.length] + (beatStep >= 8 ? 12 : 0);
          playTone(midiToFreq(arpNote), time, stepDur * 1.15, 'triangle', 0.12, 2600);
        } else if (track.id === 'lofi') {
          if (beatStep === 0 || beatStep === 10) playKick(time, 0.45);
          if (beatStep === 4 || beatStep === 12) playNoiseHit(time, 0.11, 950, 'bandpass', 0.16);
          if (beatStep % 2 === 0) playNoiseHit(time, 0.04, 4200, 'highpass', 0.04);
          if (beatStep === 0) {
            chord.arp.forEach((m) => playTone(midiToFreq(m), time, stepDur * 14, 'sine', 0.08, 1300));
            playTone(midiToFreq(chord.bass), time, stepDur * 12, 'triangle', 0.16, 400);
          }
        } else if (track.id === 'ambient') {
          if (beatStep === 0) {
            chord.arp.forEach((m, i) => {
              playTone(midiToFreq(m), time + i * 0.04, stepDur * 16, 'sine', 0.075, 1100);
            });
            playTone(midiToFreq(chord.bass - 12), time, stepDur * 16, 'triangle', 0.14, 300);
          }
          if (beatStep === 6 || beatStep === 13) {
            const chime = chord.arp[(bar + beatStep) % chord.arp.length] + 12;
            playTone(midiToFreq(chime), time, stepDur * 5, 'triangle', 0.07, 3200);
          }
        } else if (track.id === 'cyber') {
          if (beatStep % 4 === 0) playKick(time, 0.78);
          if (beatStep % 4 === 2) playNoiseHit(time, 0.07, 7500, 'highpass', 0.14);
          if (beatStep === 4 || beatStep === 12) playNoiseHit(time, 0.12, 2200, 'bandpass', 0.2);

          const acid = chord.bass + (beatStep === 7 || beatStep === 15 ? 7 : 0);
          playTone(midiToFreq(acid), time, stepDur * 0.75, 'sawtooth', 0.22, 920);
          if ([0, 3, 6, 10, 14].includes(beatStep)) {
            playTone(midiToFreq(chord.arp[beatStep % chord.arp.length] + 12), time, stepDur * 0.85, 'square', 0.07, 2100);
          }
        }
      }

      function stopScheduler() {
        if (schedulerTimer !== null) {
          clearInterval(schedulerTimer);
          schedulerTimer = null;
        }
      }

      function startScheduler() {
        stopScheduler();
        if (!audioCtx) return;
        nextNoteTime = audioCtx.currentTime + 0.05;
        schedulerTimer = setInterval(() => {
          const track = currentTrack();
          if (!isPlaying || track.type !== 'synth' || !audioCtx) return;
          if (nextNoteTime < audioCtx.currentTime - 0.1) {
            nextNoteTime = audioCtx.currentTime + 0.05;
          }
          const stepDur = (60 / (track.bpm * tempoScale)) / 4;
          while (nextNoteTime < audioCtx.currentTime + 0.12) {
            triggerSynthStep(track, currentStep, nextNoteTime);
            nextNoteTime += stepDur;
            currentStep = (currentStep + 1) % 64;
          }
        }, 25);
      }

      function applyEqUI() {
        eqGains.forEach((g, i) => {
          const input = body.querySelector(`[data-eq="${i}"]`);
          const label = body.querySelector(`#ym-eq-${i}`);
          if (input) input.value = String(g);
          if (label) label.textContent = `${g > 0 ? '+' : ''}${g} dB`;
          if (eqNodes[i] && audioCtx) {
            eqNodes[i].gain.setTargetAtTime(g, audioCtx.currentTime, 0.03);
          }
        });
        body.querySelectorAll('[data-preset]').forEach((btn) => {
          const active = btn.dataset.preset === eqPreset;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function updateProgressUI() {
        const t = currentTrack();
        if (t.type === 'synth') {
          seekEl.max = '63';
          if (!isSeeking) seekEl.value = String(currentStep);
          const stepVal = Number(seekEl.value) || 0;
          curEl.textContent = `${Math.floor(stepVal / 16) + 1} 小節`;
          durEl.textContent = '4 小節';
        } else {
          const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
          seekEl.max = String(Math.max(1, Math.floor(dur)));
          if (!isSeeking) {
            seekEl.value = String(Math.floor(audioEl.currentTime || 0));
            curEl.textContent = formatTime(audioEl.currentTime);
          } else {
            curEl.textContent = formatTime(Number(seekEl.value));
          }
          durEl.textContent = formatTime(dur);
        }
      }

      function updateNowPlayingUI() {
        const t = currentTrack();
        artEl.style.background = t.gradient;
        artEl.classList.toggle('is-playing', isPlaying);
        titleEl.textContent = t.title;
        artistEl.textContent =
          t.type === 'synth' ? `${t.artist} ・ ${Math.round(t.bpm * tempoScale)} BPM` : t.artist;
        bpmRowEl.hidden = t.type !== 'synth';
        repeatBtn.classList.toggle('is-active', repeat);
        repeatBtn.setAttribute('aria-pressed', repeat ? 'true' : 'false');
        vizModeBtn.textContent = VIZ_LABELS[vizMode];
        playBtn.innerHTML = isPlaying
          ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
        updateProgressUI();
      }

      function renderPlaylist() {
        playlistEl.innerHTML = playlist
          .map(
            (item, i) => `
            <div class="ym-track-row">
              <button type="button" class="ym-track ${i === trackIdx ? 'is-active' : ''}" data-tidx="${i}" ${i === trackIdx ? 'aria-current="true"' : ''}>
                <span class="ym-track-dot" style="background:${item.gradient}">${item.type === 'local' ? '🎧' : '♫'}</span>
                <span class="ym-track-info">
                  <strong>${esc(item.title)}</strong>
                  <small>${esc(item.type === 'synth' ? `${item.bpm} BPM` : 'ローカル音声')}</small>
                </span>
              </button>
              ${
                item.type === 'local'
                  ? `<button type="button" class="ym-track-del" data-del-idx="${i}" aria-label="プレイリストから削除" title="削除">×</button>`
                  : ''
              }
            </div>`
          )
          .join('');
      }

      // ===== ビジュアライザー描画（再生中のみ rAF ループ） =====
      function drawVisualizerFrame() {
        if (!vCtx) return;
        const w = vizCssW;
        const h = vizCssH;
        vCtx.setTransform(vizDpr, 0, 0, vizDpr, 0, 0);
        vCtx.clearRect(0, 0, w, h);

        const grad = vCtx.createLinearGradient(0, h, w, 0);
        grad.addColorStop(0, '#7c3aed');
        grad.addColorStop(0.5, '#06b6d4');
        grad.addColorStop(1, '#10b981');

        updateProgressUI();

        if (!analyser || !isPlaying) {
          vCtx.strokeStyle = grad;
          vCtx.lineWidth = 2;
          vCtx.globalAlpha = 0.55;
          vCtx.beginPath();
          vCtx.moveTo(0, h / 2);
          vCtx.lineTo(w, h / 2);
          vCtx.stroke();
          vCtx.globalAlpha = 1;
          return;
        }

        if (vizMode === 'wave') {
          analyser.getByteTimeDomainData(timeBuf);
          vCtx.strokeStyle = grad;
          vCtx.lineWidth = 2.5;
          vCtx.beginPath();
          const slice = w / timeBuf.length;
          for (let i = 0; i < timeBuf.length; i++) {
            const v = timeBuf[i] / 128;
            const y = (v * h) / 2;
            if (i === 0) vCtx.moveTo(0, y);
            else vCtx.lineTo(i * slice, y);
          }
          vCtx.stroke();
        } else {
          analyser.getByteFrequencyData(freqBuf);
          const count = 48;
          const gap = 3;
          const barW = Math.max(2, (w - gap * (count - 1)) / count);
          vCtx.fillStyle = grad;
          for (let i = 0; i < count; i++) {
            const val = freqBuf[i] / 255;
            const bh = Math.max(4, val * (h - 14));
            const x = i * (barW + gap);
            if (vizMode === 'mirror') {
              vCtx.fillRect(x, (h - bh) / 2, barW, bh);
            } else {
              vCtx.fillRect(x, h - bh, barW, bh);
            }
          }
        }
      }

      function stopVizLoop() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      function startVizLoop() {
        if (rafId !== null || closed) return;
        const tick = () => {
          if (closed || !isPlaying) {
            rafId = null;
            drawVisualizerFrame();
            return;
          }
          drawVisualizerFrame();
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }

      function playCurrent() {
        const t = currentTrack();
        const hasAudio = ensureAudio();
        if (t.type === 'synth' && !hasAudio) {
          notifySafe('シンセ音源を再生できません', 'お使いのブラウザは Web Audio に対応していません');
          return;
        }
        syncVolume();
        const token = ++playToken;
        isPlaying = true;

        if (t.type === 'synth') {
          audioEl.pause();
          startScheduler();
        } else {
          stopScheduler();
          if (loadedLocalUrl !== t.url) {
            audioEl.src = t.url;
            loadedLocalUrl = t.url;
          }
          const p = audioEl.play();
          if (p && typeof p.catch === 'function') {
            p.catch((err) => {
              if (closed || token !== playToken) return;
              if (err && err.name === 'AbortError') return;
              isPlaying = false;
              stopVizLoop();
              notifySafe('再生できませんでした', err?.message || 'ファイル形式を確認してください');
              updateNowPlayingUI();
              drawVisualizerFrame();
            });
          }
        }
        updateNowPlayingUI();
        startVizLoop();
      }

      function pauseCurrent() {
        playToken += 1;
        isPlaying = false;
        stopScheduler();
        stopVizLoop();
        audioEl.pause();
        updateNowPlayingUI();
        drawVisualizerFrame();
      }

      function selectTrack(idx, autoPlay = false) {
        if (playlist.length === 0) return;
        const shouldPlay = autoPlay || isPlaying;
        trackIdx = ((idx % playlist.length) + playlist.length) % playlist.length;
        currentStep = 0;
        const t = currentTrack();
        if (t.type === 'local') {
          audioEl.src = t.url;
          loadedLocalUrl = t.url;
          audioEl.currentTime = 0;
        } else {
          audioEl.pause();
        }
        renderPlaylist();
        if (shouldPlay) {
          playCurrent();
        } else {
          updateNowPlayingUI();
          drawVisualizerFrame();
        }
      }

      function removeLocalTrack(delIdx) {
        const item = playlist[delIdx];
        if (!item || item.type !== 'local') return;
        const wasActive = delIdx === trackIdx;
        const wasPlaying = isPlaying;

        if (wasActive && loadedLocalUrl === item.url) {
          audioEl.pause();
          audioEl.removeAttribute('src');
          audioEl.load();
          loadedLocalUrl = null;
        }
        URL.revokeObjectURL(item.url);
        objectUrls.delete(item.url);
        playlist.splice(delIdx, 1);

        if (wasActive) {
          trackIdx = Math.min(delIdx, playlist.length - 1);
          currentStep = 0;
          renderPlaylist();
          if (wasPlaying) playCurrent();
          else {
            updateNowPlayingUI();
            drawVisualizerFrame();
          }
        } else {
          if (delIdx < trackIdx) trackIdx -= 1;
          renderPlaylist();
        }
      }

      // ===== イベント =====
      playBtn.addEventListener('click', () => (isPlaying ? pauseCurrent() : playCurrent()));
      body.querySelector('[data-act="prev"]').addEventListener('click', () => selectTrack(trackIdx - 1, true));
      body.querySelector('[data-act="next"]').addEventListener('click', () => selectTrack(trackIdx + 1, true));
      repeatBtn.addEventListener('click', () => {
        repeat = !repeat;
        saveSettings();
        updateNowPlayingUI();
      });
      muteBtn.addEventListener('click', () => {
        if (typeof OS.setMuted === 'function') OS.setMuted(!getOsMuted());
        else {
          audioEl.muted = !audioEl.muted;
          syncVolume();
        }
      });
      volRange.addEventListener('input', (e) => {
        const v = clamp(Number(e.target.value), 0, 100);
        if (typeof OS.setVolume === 'function') OS.setVolume(v);
        else {
          audioEl.volume = v / 100;
          syncVolume();
        }
      });

      tempoEl.addEventListener('input', (e) => {
        tempoScale = clamp(Number(e.target.value) / 100, 0.7, 1.4);
        tempoValEl.textContent = `${Math.round(tempoScale * 100)}%`;
        updateNowPlayingUI();
      });
      tempoEl.addEventListener('change', saveSettings);

      const finishSeek = () => {
        if (!isSeeking) return;
        isSeeking = false;
        const t = currentTrack();
        if (t.type === 'local' && Number.isFinite(audioEl.duration)) {
          audioEl.currentTime = clamp(Number(seekEl.value), 0, audioEl.duration);
        }
        updateProgressUI();
      };
      seekEl.addEventListener('pointerdown', () => {
        isSeeking = true;
      });
      seekEl.addEventListener('input', (e) => {
        const t = currentTrack();
        const val = Number(e.target.value);
        if (t.type === 'synth') {
          currentStep = clamp(Math.floor(val), 0, 63);
          curEl.textContent = `${Math.floor(currentStep / 16) + 1} 小節`;
        } else {
          curEl.textContent = formatTime(val);
        }
      });
      seekEl.addEventListener('change', finishSeek);
      seekEl.addEventListener('pointerup', finishSeek);
      seekEl.addEventListener('pointercancel', finishSeek);

      vizModeBtn.addEventListener('click', () => {
        const order = ['bars', 'wave', 'mirror'];
        vizMode = order[(order.indexOf(vizMode) + 1) % order.length];
        saveSettings();
        vizModeBtn.textContent = VIZ_LABELS[vizMode];
        if (!isPlaying) drawVisualizerFrame();
      });

      body.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = EQ_PRESETS[btn.dataset.preset];
          if (!p) return;
          eqPreset = btn.dataset.preset;
          eqGains = [...p.gains];
          saveSettings();
          applyEqUI();
        });
      });

      body.querySelectorAll('[data-eq]').forEach((input) => {
        input.addEventListener('input', () => {
          eqGains[Number(input.dataset.eq)] = clamp(Math.round(Number(input.value)), -12, 12);
          eqPreset = 'custom';
          applyEqUI();
        });
        input.addEventListener('change', saveSettings);
      });

      playlistEl.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-idx]');
        if (delBtn) {
          e.stopPropagation();
          removeLocalTrack(Number(delBtn.dataset.delIdx));
          return;
        }
        const trackBtn = e.target.closest('[data-tidx]');
        if (trackBtn) {
          selectTrack(Number(trackBtn.dataset.tidx), true);
        }
      });

      body.querySelector('#ym-add-file').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const files = Array.from(fileInput.files || []);
        if (files.length === 0) return;
        const firstNewIdx = playlist.length;
        files.forEach((f) => {
          const url = URL.createObjectURL(f);
          objectUrls.add(url);
          playlist.push({
            id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: f.name.replace(/\.[^.]+$/, '') || f.name,
            artist: f.type || 'オーディオファイル',
            gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            type: 'local',
            url,
          });
        });
        fileInput.value = '';
        selectTrack(firstNewIdx, true);
      });

      audioEl.addEventListener('loadedmetadata', updateProgressUI);
      audioEl.addEventListener('ended', () => {
        if (closed) return;
        if (repeat) {
          audioEl.currentTime = 0;
          const token = ++playToken;
          const p = audioEl.play();
          if (p && typeof p.catch === 'function') {
            p.catch((err) => {
              if (closed || token !== playToken || err?.name === 'AbortError') return;
              pauseCurrent();
            });
          }
        } else {
          selectTrack(trackIdx + 1, true);
        }
      });

      appRoot.addEventListener('keydown', (e) => {
        if (e.target.matches('input, button, select, textarea')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          if (isPlaying) pauseCurrent();
          else playCurrent();
        }
      });

      const unsubVol = typeof OS.on === 'function' ? OS.on('volume:change', syncVolume) : () => {};
      const unsubMute = typeof OS.on === 'function' ? OS.on('mute:change', syncVolume) : () => {};

      const resizeObserver =
        typeof ResizeObserver === 'function' ? new ResizeObserver(resizeVizCanvas) : null;
      resizeObserver?.observe(vizWrap);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          playToken += 1;
          saveSettings();
          stopScheduler();
          stopVizLoop();
          resizeObserver?.disconnect();
          audioEl.pause();
          audioEl.removeAttribute('src');
          audioEl.load();
          objectUrls.forEach((u) => URL.revokeObjectURL(u));
          objectUrls.clear();
          unsubVol();
          unsubMute();
          if (audioCtx) {
            audioCtx.close().catch(() => {});
            audioCtx = null;
          }
        });
      }

      applyEqUI();
      syncVolume();
      renderPlaylist();
      updateNowPlayingUI();
      requestAnimationFrame(() => {
        if (!closed) {
          resizeVizCanvas();
          drawVisualizerFrame();
        }
      });
    },
  });
})();