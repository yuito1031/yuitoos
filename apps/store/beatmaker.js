/* ===== YuitoOS Store App: Beat Maker & Drum Machine ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'beatmaker';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'beatmaker_patterns_data';

  const STEPS = 16;
  const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10, 12];
  const BANK_KEYS = ['A', 'B', 'C', 'D'];

  const TRACKS = [
    { id: 'kick', label: 'Kick', short: 'BD', type: 'drum', color: '#ef4444', vol: 0.95 },
    { id: 'snare', label: 'Snare', short: 'SD', type: 'drum', color: '#f97316', vol: 0.85 },
    { id: 'clap', label: 'Clap', short: 'CP', type: 'drum', color: '#f59e0b', vol: 0.72 },
    { id: 'ch', label: 'Hi-Hat C', short: 'CH', type: 'drum', color: '#eab308', vol: 0.65 },
    { id: 'oh', label: 'Hi-Hat O', short: 'OH', type: 'drum', color: '#22c55e', vol: 0.65 },
    { id: 'bass', label: 'Synth Bass', short: 'BS', type: 'melody', color: '#06b6d4', baseMidi: 36, vol: 0.78 },
    { id: 'lead', label: 'Lead Synth', short: 'LD', type: 'melody', color: '#6366f1', baseMidi: 60, vol: 0.62 },
    { id: 'bell', label: 'FM Bell', short: 'BL', type: 'melody', color: '#ec4899', baseMidi: 72, vol: 0.56 },
  ];

  function clamp(val, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(val, min, max);
    }
    return Math.min(max, Math.max(min, val));
  }

  function fallbackEscapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const midiToName = (m) => {
    const n = Number(m);
    if (!Number.isFinite(n)) return '—';
    const rounded = Math.round(n);
    return `${NOTE_NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
  };

  function getTrackScale(track) {
    const base = track.baseMidi || 60;
    return MINOR_SCALE.map((o) => base + o);
  }

  function makeEmptyPattern(name = 'Pattern', bpm = 112, swing = 8) {
    const grid = {};
    TRACKS.forEach((t) => {
      grid[t.id] = Array(STEPS).fill(0);
    });
    return { name, bpm, swing, grid };
  }

  function buildPreset(name, bpm, swing, spec) {
    const pat = makeEmptyPattern(name, bpm, swing);
    Object.entries(spec).forEach(([tid, vals]) => {
      if (!pat.grid[tid]) return;
      if (Array.isArray(vals)) {
        vals.forEach((stepIdx) => {
          const idx = Number(stepIdx);
          if (Number.isInteger(idx) && idx >= 0 && idx < STEPS) pat.grid[tid][idx] = 1;
        });
      } else if (vals && typeof vals === 'object') {
        Object.entries(vals).forEach(([stepIdx, midi]) => {
          const idx = Number(stepIdx);
          const m = Number(midi);
          if (Number.isInteger(idx) && idx >= 0 && idx < STEPS && Number.isFinite(m)) {
            pat.grid[tid][idx] = clamp(Math.round(m), 12, 127);
          }
        });
      }
    });
    return pat;
  }

  const PRESETS = {
    lofi: () =>
      buildPreset('Lo-Fi Chill', 88, 22, {
        kick: [0, 6, 10],
        snare: [4, 12],
        clap: [12],
        ch: [0, 2, 4, 6, 8, 10, 12, 14],
        oh: [14],
        bass: { 0: 36, 6: 36, 8: 41, 10: 43, 14: 39 },
        lead: { 0: 63, 3: 67, 8: 65, 11: 63, 14: 60 },
        bell: { 4: 72, 12: 79 },
      }),
    house: () =>
      buildPreset('Electro House', 124, 0, {
        kick: [0, 4, 8, 12],
        snare: [4, 12],
        clap: [4, 12],
        ch: [2, 6, 10, 14],
        oh: [2, 10],
        bass: { 2: 36, 3: 36, 6: 39, 10: 41, 14: 43, 15: 46 },
        lead: { 0: 60, 2: 63, 4: 67, 7: 65, 10: 63, 12: 67, 14: 70 },
        bell: { 0: 72, 6: 75, 12: 79 },
      }),
    synthwave: () =>
      buildPreset('Synthwave 80s', 110, 6, {
        kick: [0, 4, 8, 12],
        snare: [4, 12],
        clap: [4, 12],
        ch: [0, 2, 4, 6, 8, 10, 12, 14],
        oh: [6, 14],
        bass: { 0: 36, 1: 36, 2: 36, 3: 36, 4: 44, 5: 44, 6: 44, 7: 44, 8: 41, 9: 41, 10: 41, 11: 41, 12: 43, 13: 43, 14: 43, 15: 43 },
        lead: { 0: 67, 3: 65, 6: 63, 8: 60, 12: 62, 14: 63 },
        bell: { 0: 72, 4: 80, 8: 77, 12: 79 },
      }),
    trap: () =>
      buildPreset('Trap 808', 136, 10, {
        kick: [0, 7, 10],
        snare: [8],
        clap: [8],
        ch: [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 15],
        oh: [4, 12],
        bass: { 0: 36, 7: 36, 10: 39, 14: 38 },
        lead: { 0: 67, 4: 68, 8: 67, 12: 63 },
        bell: { 2: 79, 6: 75, 10: 72, 14: 74 },
      }),
  };

  function sanitizePattern(raw, fallback) {
    if (!raw || typeof raw !== 'object') return fallback;
    const rawBpm = Number(raw.bpm);
    const rawSwing = Number(raw.swing);
    const bpm = Number.isFinite(rawBpm) ? Math.round(clamp(rawBpm, 60, 180)) : fallback.bpm;
    const swing = Number.isFinite(rawSwing) ? Math.round(clamp(rawSwing, 0, 40)) : fallback.swing;
    const name =
      typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 40) : fallback.name;

    const grid = {};
    const srcGrid = raw.grid && typeof raw.grid === 'object' ? raw.grid : {};
    TRACKS.forEach((trk) => {
      const srcArr = srcGrid[trk.id];
      const out = Array(STEPS).fill(0);
      if (Array.isArray(srcArr)) {
        for (let i = 0; i < STEPS; i++) {
          const n = Number(srcArr[i]);
          if (trk.type === 'melody') {
            out[i] = Number.isFinite(n) && n > 0 ? clamp(Math.round(n), 12, 127) : 0;
          } else {
            out[i] = Number.isFinite(n) && n > 0 ? 1 : 0;
          }
        }
      } else if (fallback.grid && Array.isArray(fallback.grid[trk.id])) {
        for (let i = 0; i < STEPS; i++) out[i] = fallback.grid[trk.id][i] || 0;
      }
      grid[trk.id] = out;
    });
    return { name, bpm, swing, grid };
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ybm-app, .ybm-app * {
        box-sizing: border-box;
      }
      .ybm-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
      }
      /* トランスポート＆ツールバー */
      .ybm-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ybm-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 8px;
        border-right: 1px solid var(--border);
        flex-wrap: wrap;
      }
      .ybm-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .ybm-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ybm-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ybm-btn:disabled {
        opacity: 0.48;
        cursor: default;
      }
      .ybm-btn:focus-visible,
      .ybm-cell:focus-visible,
      .ybm-pad-btn:focus-visible,
      .ybm-mini-btn:focus-visible,
      .ybm-select:focus-visible {
        outline: 2px solid var(--accent-cyan, #38bdf8);
        outline-offset: 1px;
      }
      .ybm-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ybm-btn.is-play {
        border: none;
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        color: #fff;
        min-width: 82px;
      }
      .ybm-btn.is-play.is-playing {
        background: linear-gradient(135deg, #ef4444, #f97316);
      }
      .ybm-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #6366f1, #ec4899);
        color: #fff;
      }
      .ybm-btn.is-play:hover:not(:disabled),
      .ybm-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .ybm-select {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        font-family: inherit;
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
      }
      .ybm-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ybm-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ybm-ctrl {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ybm-ctrl input[type="range"] {
        width: 72px;
        accent-color: #0ea5e9;
        cursor: pointer;
      }
      .ybm-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* シーケンサー本体 */
      .ybm-main {
        flex: 1;
        min-height: 0;
        overflow: auto;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ybm-grid-wrap {
        min-width: 720px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ybm-step-hdr {
        display: grid;
        grid-template-columns: 168px repeat(16, minmax(28px, 1fr));
        gap: 4px;
        align-items: center;
        padding-bottom: 2px;
      }
      .ybm-sticky-col {
        position: sticky;
        left: 0;
        z-index: 2;
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(8px);
        padding-right: 6px;
      }
      [data-theme="light"] .ybm-sticky-col {
        background: rgba(248, 250, 252, 0.92);
      }
      .ybm-hdr-lbl {
        font-size: 10px;
        font-weight: 800;
        color: var(--text-muted);
        padding: 3px 4px;
        border-radius: 6px;
      }
      .ybm-beat-num {
        text-align: center;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 10px;
        font-weight: 800;
        color: var(--text-muted);
        padding: 2px 0;
        border-radius: 5px;
      }
      .ybm-beat-num.is-downbeat {
        color: var(--text);
        background: var(--tile-bg);
      }
      .ybm-beat-num.is-now {
        background: #0ea5e9;
        color: #fff;
      }
      .ybm-row {
        display: grid;
        grid-template-columns: 168px repeat(16, minmax(28px, 1fr));
        gap: 4px;
        align-items: center;
      }
      .ybm-row.is-muted .ybm-cell {
        opacity: 0.42;
      }
      .ybm-row.is-muted .ybm-pad-btn {
        opacity: 0.65;
      }
      .ybm-track-ctrl {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
      }
      .ybm-pad-btn {
        flex: 1;
        min-width: 0;
        height: 36px;
        border: 1px solid var(--border);
        border-left: 4px solid var(--trk-col);
        border-radius: 8px;
        background: var(--tile-bg);
        color: var(--text);
        font-family: inherit;
        padding: 0 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        transition: transform 0.06s ease, background 0.1s ease;
      }
      .ybm-pad-btn:hover {
        background: var(--hover);
      }
      .ybm-pad-btn:active,
      .ybm-pad-btn.is-hit {
        transform: scale(0.96);
        background: var(--trk-col);
        color: #fff;
        border-color: transparent;
      }
      .ybm-mini-btn {
        width: 22px;
        height: 22px;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--input-bg);
        color: var(--text-muted);
        font-family: inherit;
        font-size: 9.5px;
        font-weight: 900;
        cursor: pointer;
        padding: 0;
        flex-shrink: 0;
      }
      .ybm-mini-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ybm-mini-btn.is-mute {
        background: rgba(239, 68, 68, 0.85);
        border-color: transparent;
        color: #fff;
      }
      .ybm-mini-btn.is-solo {
        background: rgba(245, 158, 11, 0.9);
        border-color: transparent;
        color: #fff;
      }
      /* ステップセル */
      .ybm-cell {
        height: 36px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--input-bg);
        color: transparent;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 9.5px;
        font-weight: 800;
        cursor: pointer;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.07s ease, background 0.08s ease, box-shadow 0.08s ease;
      }
      .ybm-cell.is-alt {
        background: rgba(148, 163, 184, 0.14);
      }
      [data-theme="light"] .ybm-cell.is-alt {
        background: rgba(100, 116, 139, 0.16);
      }
      .ybm-cell:hover {
        border-color: var(--border-strong);
      }
      .ybm-cell.is-on {
        background: var(--trk-col);
        border-color: rgba(255, 255, 255, 0.28);
        color: #fff;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
      }
      .ybm-cell.is-now {
        box-shadow: inset 0 0 0 2px #38bdf8;
      }
      .ybm-cell.is-on.is-now {
        transform: scale(1.06);
        filter: brightness(1.16);
        box-shadow: 0 0 14px var(--trk-col);
      }
      /* 下部ステータス */
      .ybm-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== Web Audio 統合シンセエンジン（ライブ再生＆WAV書き出し共用） =====
  function createMasterChain(ctx, initialGain = 1) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-6, ctx.currentTime);
    compressor.knee.setValueAtTime(12, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.15, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(clamp(initialGain, 0, 1), ctx.currentTime);

    compressor.connect(gain);
    gain.connect(ctx.destination);
    return { input: compressor, gain, compressor };
  }

  function createNoiseBuffer(ctx) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.5));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function triggerTrackSound(ctx, dest, noiseBuf, track, rawTime, value, masterVol = 1) {
    const vol = (track.vol || 0.7) * masterVol;
    if (!Number.isFinite(vol) || vol <= 0.0005) return;
    const time = Math.max(0, Number.isFinite(rawTime) ? rawTime : ctx.currentTime);

    if (track.id === 'kick') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);
      g.gain.setValueAtTime(vol, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);
      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + 0.3);
      return;
    }

    if (track.id === 'snare') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(1100, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.65, time);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
      src.connect(filt);
      filt.connect(ng);
      ng.connect(dest);
      src.start(time);
      src.stop(time + 0.2);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, time);
      osc.frequency.exponentialRampToValueAtTime(110, time + 0.09);
      og.gain.setValueAtTime(vol * 0.45, time);
      og.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      osc.connect(og);
      og.connect(dest);
      osc.start(time);
      osc.stop(time + 0.14);
      return;
    }

    if (track.id === 'clap') {
      [0, 0.011, 0.023].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1600, time + offset);
        filt.Q.setValueAtTime(1.8, time + offset);
        const g = ctx.createGain();
        const peak = idx === 2 ? vol * 0.72 : vol * 0.45;
        const decay = idx === 2 ? 0.18 : 0.035;
        g.gain.setValueAtTime(peak, time + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, time + offset + decay);
        src.connect(filt);
        filt.connect(g);
        g.connect(dest);
        src.start(time + offset);
        src.stop(time + offset + decay + 0.02);
      });
      return;
    }

    if (track.id === 'ch' || track.id === 'oh') {
      const dur = track.id === 'oh' ? 0.28 : 0.06;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(6800, time);
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * 0.48, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(dest);
      src.start(time);
      src.stop(time + dur + 0.02);
      return;
    }

    // メロディックシンセ系
    const midi = Number(value) > 12 ? clamp(Math.round(Number(value)), 12, 127) : track.baseMidi || 60;
    const freq = midiToFreq(midi);

    if (track.id === 'bass') {
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(980, time);
      filt.frequency.exponentialRampToValueAtTime(180, time + 0.22);
      filt.Q.setValueAtTime(3.2, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.001, vol * 0.65), time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);
      osc.connect(filt);
      filt.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + 0.3);
      return;
    }

    if (track.id === 'lead') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 1.004, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2800, time);
      filt.frequency.exponentialRampToValueAtTime(650, time + 0.26);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.001, vol * 0.36), time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
      osc1.connect(filt);
      osc2.connect(filt);
      filt.connect(g);
      g.connect(dest);
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + 0.35);
      osc2.stop(time + 0.35);
      return;
    }

    if (track.id === 'bell') {
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const g = ctx.createGain();
      carrier.type = 'sine';
      mod.type = 'sine';
      carrier.frequency.setValueAtTime(freq, time);
      mod.frequency.setValueAtTime(freq * 2, time);
      modGain.gain.setValueAtTime(freq * 0.7, time);
      modGain.gain.exponentialRampToValueAtTime(1, time + 0.25);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.001, vol * 0.42), time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.48);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(g);
      g.connect(dest);
      carrier.start(time);
      mod.start(time);
      carrier.stop(time + 0.5);
      mod.stop(time + 0.5);
    }
  }

  function encodeWav(audioBuffer) {
    const numCh = Math.min(2, audioBuffer.numberOfChannels || 1);
    const sampleRate = audioBuffer.sampleRate;
    const len = audioBuffer.length;
    const blockAlign = numCh * 2;
    const dataSize = len * blockAlign;
    const buf = new ArrayBuffer(44 + dataSize);
    const v = new DataView(buf);
    const wr = (o, s) => {
      for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    };
    wr(0, 'RIFF');
    v.setUint32(4, 36 + dataSize, true);
    wr(8, 'WAVE');
    wr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, numCh, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * blockAlign, true);
    v.setUint16(32, blockAlign, true);
    v.setUint16(34, 16, true);
    wr(36, 'data');
    v.setUint32(40, dataSize, true);

    const chs = [];
    for (let c = 0; c < numCh; c++) chs.push(audioBuffer.getChannelData(c));
    let off = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < numCh; c++) {
        const s = clamp(chs[c][i], -1, 1);
        const intSample = Math.round(s < 0 ? s * 0x8000 : s * 0x7fff);
        v.setInt16(off, clamp(intSample, -32768, 32767), true);
        off += 2;
      }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  function loadState() {
    const defaults = {
      A: PRESETS.lofi(),
      B: PRESETS.house(),
      C: PRESETS.synthwave(),
      D: PRESETS.trap(),
    };

    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }

    const banks = {};
    const rawBanks = raw && raw.banks && typeof raw.banks === 'object' ? raw.banks : {};
    BANK_KEYS.forEach((k) => {
      banks[k] = sanitizePattern(rawBanks[k], defaults[k]);
    });

    const rawVol = Number(raw?.volume);
    return {
      activeBank: raw && BANK_KEYS.includes(raw.activeBank) ? raw.activeBank : 'A',
      volume: Number.isFinite(rawVol) ? clamp(rawVol, 0, 1) : 0.85,
      banks,
    };
  }

  function getOsVolumeScale() {
    if (!OS.state) return 1;
    if (OS.state.muted) return 0;
    if (typeof OS.state.volume === 'number' && Number.isFinite(OS.state.volume)) {
      return clamp(OS.state.volume / 100, 0, 1);
    }
    return 1;
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ビートメイカー',
    description: '16ステップシーケンサー＆ドラムマシン・シンセ音程編集・WAV書き出しに対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><rect x="6.5" y="6.5" width="4" height="4" rx="1" fill="currentColor"/><rect x="13.5" y="6.5" width="4" height="4" rx="1"/><rect x="6.5" y="13.5" width="4" height="4" rx="1"/><rect x="13.5" y="13.5" width="4" height="4" rx="1" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #6366f1, #ec4899)',
    width: 920,
    height: 580,
    minWidth: 580,
    minHeight: 450,
    order: 350,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadState();
      const muted = new Set();
      let soloTrackId = null;

      // 再生スケジューラ状態
      let audioCtx = null;
      let masterChain = null;
      let noiseBuf = null;
      let isPlaying = false;
      let isClosed = false;
      let currentStep = 0;
      let nextNoteTime = 0;
      let schedTimer = null;
      let activeStepUi = -1;
      let playSessionId = 0;
      const uiTimers = new Set();
      const padTimers = new Map();

      body.innerHTML = `
        <div class="ybm-app" tabindex="0">
          <header class="ybm-top">
            <div class="ybm-grp">
              <button type="button" class="ybm-btn is-play" id="ybm-play" aria-pressed="false">▶ 再生</button>
              <div style="display:inline-flex;gap:3px" id="ybm-banks" role="group" aria-label="パターンバンク">
                ${BANK_KEYS.map((b) => `<button type="button" class="ybm-btn" data-bank="${b}" aria-pressed="false">${b}</button>`).join('')}
              </div>
            </div>

            <div class="ybm-grp">
              <label class="ybm-ctrl">BPM
                <input type="range" id="ybm-bpm" min="60" max="180" step="1" />
                <span class="ybm-mono" id="ybm-bpm-val" style="min-width:28px;color:var(--text)">110</span>
              </label>
              <label class="ybm-ctrl">Swing
                <input type="range" id="ybm-swing" min="0" max="40" step="2" />
                <span class="ybm-mono" id="ybm-swing-val" style="min-width:30px;color:var(--text)">0%</span>
              </label>
              <label class="ybm-ctrl">Vol
                <input type="range" id="ybm-vol" min="0" max="100" step="1" />
                <span class="ybm-mono" id="ybm-vol-val" style="min-width:34px;color:var(--text)">85%</span>
              </label>
            </div>

            <div class="ybm-grp" style="margin-left:auto">
              <select class="ybm-select" id="ybm-preset" aria-label="プリセット読込">
                <option value="">プリセット読込...</option>
                <option value="lofi">☕ Lo-Fi Chill</option>
                <option value="house">⚡ Electro House</option>
                <option value="synthwave">🌆 Synthwave 80s</option>
                <option value="trap">🔥 Trap 808</option>
              </select>
              <button type="button" class="ybm-btn" id="ybm-rand" title="ランダムビート生成">🎲 ランダム</button>
              <button type="button" class="ybm-btn" id="ybm-clear">クリア</button>
              <button type="button" class="ybm-btn is-primary" id="ybm-wav" title="2小節ループをWAV保存">WAV保存</button>
            </div>
          </header>

          <main class="ybm-main">
            <div class="ybm-grid-wrap" id="ybm-grid"></div>
          </main>

          <footer class="ybm-foot">
            <span>左クリック: ON/OFF ｜ メロディ行は <strong>右クリック / Shift+クリック / ホイール</strong> で音程変更 ｜ Space: 再生・停止</span>
            <span class="ybm-mono" id="ybm-bank-lbl">Bank A</span>
          </footer>
        </div>
      `;

      const appRoot = body.querySelector('.ybm-app');
      const playBtn = body.querySelector('#ybm-play');
      const bpmEl = body.querySelector('#ybm-bpm');
      const bpmValEl = body.querySelector('#ybm-bpm-val');
      const swingEl = body.querySelector('#ybm-swing');
      const swingValEl = body.querySelector('#ybm-swing-val');
      const volEl = body.querySelector('#ybm-vol');
      const volValEl = body.querySelector('#ybm-vol-val');
      const presetEl = body.querySelector('#ybm-preset');
      const wavBtn = body.querySelector('#ybm-wav');
      const gridEl = body.querySelector('#ybm-grid');
      const bankLblEl = body.querySelector('#ybm-bank-lbl');

      const getPat = () => state.banks[state.activeBank];

      function persist() {
        try {
          OS.storage?.set(STORAGE_KEY, state);
        } catch {
          // ignore storage errors
        }
      }

      function getLiveMasterGain() {
        return clamp(state.volume * getOsVolumeScale(), 0, 1);
      }

      function syncLiveMasterGain() {
        if (!audioCtx || !masterChain) return;
        try {
          const target = getLiveMasterGain();
          masterChain.gain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.015);
        } catch {
          // ignore
        }
      }

      function ensureAudio() {
        try {
          if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (typeof AC !== 'function') return false;
            audioCtx = new AC();
            noiseBuf = createNoiseBuffer(audioCtx);
            masterChain = createMasterChain(audioCtx, getLiveMasterGain());
          }
          if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
          }
          syncLiveMasterGain();
          return true;
        } catch {
          return false;
        }
      }

      function isTrackAudible(tid) {
        if (soloTrackId) return soloTrackId === tid;
        return !muted.has(tid);
      }

      function renderControls() {
        const pat = getPat();
        bpmEl.value = String(pat.bpm);
        bpmValEl.textContent = String(pat.bpm);
        swingEl.value = String(pat.swing);
        swingValEl.textContent = `${pat.swing}%`;
        const volPct = Math.round(state.volume * 100);
        volEl.value = String(volPct);
        volValEl.textContent = `${volPct}%`;
        bankLblEl.textContent = `Bank ${state.activeBank} — ${pat.name || 'Custom'}`;

        body.querySelectorAll('#ybm-banks [data-bank]').forEach((b) => {
          const active = b.dataset.bank === state.activeBank;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      function renderGrid() {
        const pat = getPat();
        const hdrCells = Array.from({ length: STEPS }, (_, i) => {
          const down = i % 4 === 0 ? ' is-downbeat' : '';
          const now = i === activeStepUi ? ' is-now' : '';
          return `<div class="ybm-beat-num${down}${now}" data-hdr-step="${i}">${i + 1}</div>`;
        }).join('');

        const rowsHtml = TRACKS.map((trk) => {
          const steps = pat.grid[trk.id] || Array(STEPS).fill(0);
          const isMuted = !isTrackAudible(trk.id);
          const isSolo = soloTrackId === trk.id;
          const isMuteBtn = muted.has(trk.id);

          const cells = steps
            .map((val, i) => {
              const on = Number(val) > 0;
              const alt = Math.floor(i / 4) % 2 === 1 ? ' is-alt' : '';
              const now = i === activeStepUi ? ' is-now' : '';
              const lbl = on ? (trk.type === 'melody' ? midiToName(val) : '●') : '';
              const hint =
                trk.type === 'melody'
                  ? `${trk.label} ステップ${i + 1}${on ? ` (${midiToName(val)})` : ''} — 右クリック/Shift+クリック/ホイールで音程変更`
                  : `${trk.label} ステップ${i + 1}`;
              return `<button type="button" class="ybm-cell${alt}${on ? ' is-on' : ''}${now}" data-tid="${trk.id}" data-step="${i}" title="${esc(hint)}" aria-pressed="${on ? 'true' : 'false'}">${lbl}</button>`;
            })
            .join('');

          return `
            <div class="ybm-row${isMuted ? ' is-muted' : ''}" data-row-tid="${trk.id}" style="--trk-col:${trk.color}">
              <div class="ybm-track-ctrl ybm-sticky-col">
                <button type="button" class="ybm-pad-btn" data-pad="${trk.id}" title="クリックで単発試聴">
                  <span>${esc(trk.label)}</span>
                  <span class="ybm-mono" style="font-size:9.5px;opacity:0.65">${trk.short}</span>
                </button>
                <button type="button" class="ybm-mini-btn${isMuteBtn ? ' is-mute' : ''}" data-mute="${trk.id}" title="ミュート" aria-pressed="${isMuteBtn ? 'true' : 'false'}">M</button>
                <button type="button" class="ybm-mini-btn${isSolo ? ' is-solo' : ''}" data-solo="${trk.id}" title="ソロ" aria-pressed="${isSolo ? 'true' : 'false'}">S</button>
              </div>
              ${cells}
            </div>
          `;
        }).join('');

        gridEl.innerHTML = `
          <div class="ybm-step-hdr">
            <span class="ybm-sticky-col ybm-hdr-lbl">TRACK / LIVE PAD</span>
            ${hdrCells}
          </div>
          ${rowsHtml}
        `;
      }

      function updateCellEl(tid, stepIdx) {
        const trk = TRACKS.find((t) => t.id === tid);
        if (!trk) return;
        const cell = gridEl.querySelector(`.ybm-cell[data-tid="${tid}"][data-step="${stepIdx}"]`);
        if (!cell) return;
        const val = getPat().grid[tid]?.[stepIdx] || 0;
        const on = Number(val) > 0;
        cell.classList.toggle('is-on', on);
        cell.textContent = on ? (trk.type === 'melody' ? midiToName(val) : '●') : '';
        cell.setAttribute('aria-pressed', on ? 'true' : 'false');
        cell.title =
          trk.type === 'melody'
            ? `${trk.label} ステップ${stepIdx + 1}${on ? ` (${midiToName(val)})` : ''} — 右クリック/Shift+クリック/ホイールで音程変更`
            : `${trk.label} ステップ${stepIdx + 1}`;
      }

      function updateMuteSoloUI() {
        TRACKS.forEach((trk) => {
          const row = gridEl.querySelector(`.ybm-row[data-row-tid="${trk.id}"]`);
          if (!row) return;
          const isMuted = !isTrackAudible(trk.id);
          const isMuteBtn = muted.has(trk.id);
          const isSolo = soloTrackId === trk.id;
          row.classList.toggle('is-muted', isMuted);
          const muteBtn = row.querySelector(`[data-mute="${trk.id}"]`);
          const soloBtn = row.querySelector(`[data-solo="${trk.id}"]`);
          if (muteBtn) {
            muteBtn.classList.toggle('is-mute', isMuteBtn);
            muteBtn.setAttribute('aria-pressed', isMuteBtn ? 'true' : 'false');
          }
          if (soloBtn) {
            soloBtn.classList.toggle('is-solo', isSolo);
            soloBtn.setAttribute('aria-pressed', isSolo ? 'true' : 'false');
          }
        });
      }

      function highlightStep(stepIdx) {
        activeStepUi = stepIdx;
        gridEl.querySelectorAll('.is-now').forEach((el) => el.classList.remove('is-now'));
        if (stepIdx < 0) return;
        const hdr = gridEl.querySelector(`[data-hdr-step="${stepIdx}"]`);
        if (hdr) hdr.classList.add('is-now');
        gridEl.querySelectorAll(`[data-step="${stepIdx}"]`).forEach((el) => el.classList.add('is-now'));
      }

      // ===== 高精度スケジューラ =====
      function scheduleStep(stepIdx, time, session) {
        const pat = getPat();
        TRACKS.forEach((trk) => {
          if (!isTrackAudible(trk.id)) return;
          const val = pat.grid[trk.id]?.[stepIdx] || 0;
          if (val > 0 && masterChain) {
            triggerTrackSound(audioCtx, masterChain.input, noiseBuf, trk, time, val, 1);
          }
        });

        const delayMs = Math.max(0, (time - audioCtx.currentTime) * 1000);
        const tid = setTimeout(() => {
          uiTimers.delete(tid);
          if (!isClosed && isPlaying && session === playSessionId) {
            highlightStep(stepIdx);
          }
        }, delayMs);
        uiTimers.add(tid);
      }

      function schedulerTick() {
        if (!isPlaying || !audioCtx || isClosed) return;
        syncLiveMasterGain();
        if (audioCtx.state === 'suspended') return;

        const pat = getPat();
        const safeBpm = clamp(Number(pat.bpm) || 112, 60, 180);
        const stepDur = 60 / safeBpm / 4; // 16分音符の長さ(秒)
        const swingSec = stepDur * (clamp(Number(pat.swing) || 0, 0, 40) / 100) * 0.55;

        // タブ復帰時などに過去ステップが溜まって一気に鳴るのを防止
        if (nextNoteTime < audioCtx.currentTime - 0.12) {
          nextNoteTime = audioCtx.currentTime + 0.04;
        }

        const session = playSessionId;
        let guard = 0;
        while (nextNoteTime < audioCtx.currentTime + 0.1 && guard < STEPS) {
          const playAt = currentStep % 2 === 1 ? nextNoteTime + swingSec : nextNoteTime;
          scheduleStep(currentStep, playAt, session);
          nextNoteTime += stepDur;
          currentStep = (currentStep + 1) % STEPS;
          guard += 1;
        }
      }

      function startPlay() {
        if (!ensureAudio()) {
          notifySafe('音声出力を初期化できませんでした', 'ブラウザのオーディオ設定を確認してください');
          return;
        }
        playSessionId += 1;
        isPlaying = true;
        currentStep = 0;
        nextNoteTime = audioCtx.currentTime + 0.04;
        playBtn.textContent = '■ 停止';
        playBtn.classList.add('is-playing');
        playBtn.setAttribute('aria-pressed', 'true');
        if (schedTimer) clearInterval(schedTimer);
        schedTimer = setInterval(schedulerTick, 25);
        schedulerTick();
      }

      function stopPlay() {
        isPlaying = false;
        playSessionId += 1;
        if (schedTimer) {
          clearInterval(schedTimer);
          schedTimer = null;
        }
        uiTimers.forEach((tid) => clearTimeout(tid));
        uiTimers.clear();
        playBtn.textContent = '▶ 再生';
        playBtn.classList.remove('is-playing');
        playBtn.setAttribute('aria-pressed', 'false');
        highlightStep(-1);
      }

      function cyclePitch(tid, stepIdx, dir = 1) {
        const trk = TRACKS.find((t) => t.id === tid);
        if (!trk || trk.type !== 'melody') return;
        const pat = getPat();
        const scale = getTrackScale(trk);
        const cur = Number(pat.grid[tid][stepIdx]) || 0;
        if (!cur) {
          pat.grid[tid][stepIdx] = scale[0];
        } else {
          let curIdx = scale.indexOf(cur);
          if (curIdx === -1) {
            curIdx = 0;
            let bestDiff = Math.abs(scale[0] - cur);
            for (let i = 1; i < scale.length; i++) {
              const diff = Math.abs(scale[i] - cur);
              if (diff < bestDiff) {
                bestDiff = diff;
                curIdx = i;
              }
            }
          }
          const nextIdx = (curIdx + dir + scale.length) % scale.length;
          pat.grid[tid][stepIdx] = scale[nextIdx];
        }
        if (ensureAudio() && masterChain) {
          triggerTrackSound(audioCtx, masterChain.input, noiseBuf, trk, audioCtx.currentTime, pat.grid[tid][stepIdx], 1);
        }
        persist();
        updateCellEl(tid, stepIdx);
      }

      // ===== WAV 書き出し（2小節ループ） =====
      async function exportPatternWav() {
        const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (typeof OAC !== 'function') {
          notifySafe('WAVの書き出しに対応していません', '別のブラウザでお試しください');
          return;
        }

        const pat = getPat();
        const loops = 2;
        const totalSteps = STEPS * loops;
        const safeBpm = clamp(Number(pat.bpm) || 112, 60, 180);
        const stepDur = 60 / safeBpm / 4;
        const swingSec = stepDur * (clamp(Number(pat.swing) || 0, 0, 40) / 100) * 0.55;
        const tailSec = Math.max(0.6, swingSec + 0.55);
        const duration = totalSteps * stepDur + tailSec + 0.04;
        const sampleRate = 44100;

        wavBtn.disabled = true;
        const prevLabel = wavBtn.textContent;
        wavBtn.textContent = '書出中...';

        try {
          const offCtx = new OAC(2, Math.ceil(duration * sampleRate), sampleRate);
          const offNoise = createNoiseBuffer(offCtx);
          const offMaster = createMasterChain(offCtx, state.volume);

          for (let s = 0; s < totalSteps; s++) {
            const idx = s % STEPS;
            const t = s * stepDur + (idx % 2 === 1 ? swingSec : 0) + 0.02;
            TRACKS.forEach((trk) => {
              if (!isTrackAudible(trk.id)) return;
              const val = pat.grid[trk.id]?.[idx] || 0;
              if (val > 0) {
                triggerTrackSound(offCtx, offMaster.input, offNoise, trk, t, val, 1);
              }
            });
          }

          const rendered = await offCtx.startRendering();
          const blob = encodeWav(rendered);
          const url = URL.createObjectURL(blob);
          const filename = `yuito-beat-${state.activeBank}-${safeBpm}bpm.wav`;
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          notifySafe('WAVファイルを書き出しました', `${filename}（2小節ループ）`);
        } catch {
          notifySafe('WAVの書き出しに失敗しました', '');
        } finally {
          if (!isClosed) {
            wavBtn.disabled = false;
            wavBtn.textContent = prevLabel;
          }
        }
      }

      // ===== イベント =====
      playBtn.addEventListener('click', () => {
        if (isPlaying) stopPlay();
        else startPlay();
      });

      body.querySelector('#ybm-banks').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bank]');
        if (!btn) return;
        const bank = btn.dataset.bank;
        if (!BANK_KEYS.includes(bank)) return;
        state.activeBank = bank;
        persist();
        renderControls();
        renderGrid();
      });

      bpmEl.addEventListener('input', () => {
        const bpm = Math.round(clamp(Number(bpmEl.value) || 112, 60, 180));
        getPat().bpm = bpm;
        bpmValEl.textContent = String(bpm);
        persist();
      });

      swingEl.addEventListener('input', () => {
        const swing = Math.round(clamp(Number(swingEl.value) || 0, 0, 40));
        getPat().swing = swing;
        swingValEl.textContent = `${swing}%`;
        persist();
      });

      volEl.addEventListener('input', () => {
        const pct = Math.round(clamp(Number(volEl.value) || 0, 0, 100));
        state.volume = pct / 100;
        volValEl.textContent = `${pct}%`;
        syncLiveMasterGain();
        persist();
      });

      presetEl.addEventListener('change', () => {
        const key = presetEl.value;
        presetEl.value = '';
        if (!key || !PRESETS[key]) return;
        state.banks[state.activeBank] = PRESETS[key]();
        persist();
        renderControls();
        renderGrid();
      });

      body.querySelector('#ybm-rand').addEventListener('click', () => {
        const pat = getPat();
        pat.name = 'Random Groove';
        TRACKS.forEach((trk) => {
          const arr = Array(STEPS).fill(0);
          if (trk.id === 'kick') {
            arr[0] = 1;
            for (let i = 1; i < STEPS; i++) if (Math.random() < (i % 4 === 0 ? 0.55 : 0.16)) arr[i] = 1;
          } else if (trk.id === 'snare') {
            arr[4] = 1;
            arr[12] = 1;
            if (Math.random() < 0.35) arr[15] = 1;
          } else if (trk.id === 'clap') {
            if (Math.random() < 0.7) arr[4] = 1;
            arr[12] = 1;
          } else if (trk.id === 'ch') {
            for (let i = 0; i < STEPS; i++) if (Math.random() < (i % 2 === 0 ? 0.8 : 0.35)) arr[i] = 1;
          } else if (trk.id === 'oh') {
            for (let i = 0; i < STEPS; i += 2) if (Math.random() < 0.18) arr[i] = 1;
          } else {
            const scale = getTrackScale(trk);
            const prob = trk.id === 'bass' ? 0.36 : trk.id === 'lead' ? 0.3 : 0.2;
            for (let i = 0; i < STEPS; i++) {
              if (Math.random() < prob) arr[i] = scale[Math.floor(Math.random() * scale.length)];
            }
          }
          pat.grid[trk.id] = arr;
        });
        persist();
        renderControls();
        renderGrid();
      });

      body.querySelector('#ybm-clear').addEventListener('click', () => {
        const pat = getPat();
        TRACKS.forEach((t) => {
          pat.grid[t.id] = Array(STEPS).fill(0);
        });
        pat.name = 'Empty';
        persist();
        renderControls();
        renderGrid();
      });

      wavBtn.addEventListener('click', exportPatternWav);

      // グリッド操作
      gridEl.addEventListener('click', (e) => {
        const pad = e.target.closest('[data-pad]');
        if (pad) {
          const tid = pad.dataset.pad;
          const trk = TRACKS.find((t) => t.id === tid);
          if (!trk) return;
          if (ensureAudio() && masterChain) {
            triggerTrackSound(audioCtx, masterChain.input, noiseBuf, trk, audioCtx.currentTime, trk.baseMidi || 1, 1);
          }
          pad.classList.add('is-hit');
          const prevTimer = padTimers.get(tid);
          if (prevTimer) clearTimeout(prevTimer);
          const nextTimer = setTimeout(() => {
            padTimers.delete(tid);
            pad.classList.remove('is-hit');
          }, 110);
          padTimers.set(tid, nextTimer);
          return;
        }

        const muteBtn = e.target.closest('[data-mute]');
        if (muteBtn) {
          const tid = muteBtn.dataset.mute;
          if (muted.has(tid)) muted.delete(tid);
          else muted.add(tid);
          updateMuteSoloUI();
          return;
        }

        const soloBtn = e.target.closest('[data-solo]');
        if (soloBtn) {
          const tid = soloBtn.dataset.solo;
          soloTrackId = soloTrackId === tid ? null : tid;
          updateMuteSoloUI();
          return;
        }

        const cell = e.target.closest('.ybm-cell');
        if (!cell) return;
        const tid = cell.dataset.tid;
        const idx = Number(cell.dataset.step);
        if (!Number.isInteger(idx) || idx < 0 || idx >= STEPS) return;
        const trk = TRACKS.find((t) => t.id === tid);
        if (!trk) return;

        if (e.shiftKey && trk.type === 'melody') {
          cyclePitch(tid, idx, 1);
          return;
        }

        const pat = getPat();
        const cur = Number(pat.grid[tid][idx]) || 0;
        if (cur > 0) {
          pat.grid[tid][idx] = 0;
        } else {
          pat.grid[tid][idx] = trk.type === 'melody' ? trk.baseMidi : 1;
          if (!isPlaying && ensureAudio() && masterChain) {
            triggerTrackSound(audioCtx, masterChain.input, noiseBuf, trk, audioCtx.currentTime, pat.grid[tid][idx], 1);
          }
        }
        persist();
        updateCellEl(tid, idx);
      });

      // 右クリックで音程変更
      gridEl.addEventListener('contextmenu', (e) => {
        const cell = e.target.closest('.ybm-cell');
        if (!cell) return;
        const idx = Number(cell.dataset.step);
        if (!Number.isInteger(idx) || idx < 0 || idx >= STEPS) return;
        const trk = TRACKS.find((t) => t.id === cell.dataset.tid);
        if (!trk || trk.type !== 'melody') return;
        e.preventDefault();
        cyclePitch(cell.dataset.tid, idx, 1);
      });

      // マウスホイールで音程上下（横スクロールを阻害しない）
      gridEl.addEventListener(
        'wheel',
        (e) => {
          if (e.deltaY === 0 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
          const cell = e.target.closest('.ybm-cell');
          if (!cell) return;
          const idx = Number(cell.dataset.step);
          if (!Number.isInteger(idx) || idx < 0 || idx >= STEPS) return;
          const trk = TRACKS.find((t) => t.id === cell.dataset.tid);
          if (!trk || trk.type !== 'melody') return;
          if (!getPat().grid[trk.id][idx]) return;
          e.preventDefault();
          cyclePitch(trk.id, idx, e.deltaY < 0 ? 1 : -1);
        },
        { passive: false }
      );

      appRoot.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          if (e.repeat) return;
          if (isPlaying) stopPlay();
          else startPlay();
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          stopPlay();
          padTimers.forEach((tid) => clearTimeout(tid));
          padTimers.clear();
          if (audioCtx) {
            audioCtx.close().catch(() => {});
            audioCtx = null;
          }
          masterChain = null;
          noiseBuf = null;
        });
      }

      renderControls();
      renderGrid();
    },
  });
})();