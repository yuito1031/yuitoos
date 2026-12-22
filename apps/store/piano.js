/* ===== YuitoOS Store App: Digital Piano & Chord Studio ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'piano';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'piano_recordings_data';
  const MAX_RECORDINGS = 8;
  const MAX_REC_EVENTS = 2000;

  const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const mod12 = (n) => ((n % 12) + 12) % 12;
  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const midiToName = (m) => `${NOTE_NAMES[mod12(m)]}${Math.floor(m / 12) - 1}`;

  // 25鍵 (offset 0..24) の構成と PC キーバインド（e.code 優先）
  const KEY_DEFS = [
    { off: 0, white: true, wi: 0, key: 'z', code: 'KeyZ', lbl: 'Z' },
    { off: 1, white: false, afterW: 0, key: 's', code: 'KeyS', lbl: 'S' },
    { off: 2, white: true, wi: 1, key: 'x', code: 'KeyX', lbl: 'X' },
    { off: 3, white: false, afterW: 1, key: 'd', code: 'KeyD', lbl: 'D' },
    { off: 4, white: true, wi: 2, key: 'c', code: 'KeyC', lbl: 'C' },
    { off: 5, white: true, wi: 3, key: 'v', code: 'KeyV', lbl: 'V' },
    { off: 6, white: false, afterW: 3, key: 'g', code: 'KeyG', lbl: 'G' },
    { off: 7, white: true, wi: 4, key: 'b', code: 'KeyB', lbl: 'B' },
    { off: 8, white: false, afterW: 4, key: 'h', code: 'KeyH', lbl: 'H' },
    { off: 9, white: true, wi: 5, key: 'n', code: 'KeyN', lbl: 'N' },
    { off: 10, white: false, afterW: 5, key: 'j', code: 'KeyJ', lbl: 'J' },
    { off: 11, white: true, wi: 6, key: 'm', code: 'KeyM', lbl: 'M' },
    { off: 12, white: true, wi: 7, key: 'q', code: 'KeyQ', lbl: 'Q' },
    { off: 13, white: false, afterW: 7, key: '2', code: 'Digit2', lbl: '2' },
    { off: 14, white: true, wi: 8, key: 'w', code: 'KeyW', lbl: 'W' },
    { off: 15, white: false, afterW: 8, key: '3', code: 'Digit3', lbl: '3' },
    { off: 16, white: true, wi: 9, key: 'e', code: 'KeyE', lbl: 'E' },
    { off: 17, white: true, wi: 10, key: 'r', code: 'KeyR', lbl: 'R' },
    { off: 18, white: false, afterW: 10, key: '5', code: 'Digit5', lbl: '5' },
    { off: 19, white: true, wi: 11, key: 't', code: 'KeyT', lbl: 'T' },
    { off: 20, white: false, afterW: 11, key: '6', code: 'Digit6', lbl: '6' },
    { off: 21, white: true, wi: 12, key: 'y', code: 'KeyY', lbl: 'Y' },
    { off: 22, white: false, afterW: 12, key: '7', code: 'Digit7', lbl: '7' },
    { off: 23, white: true, wi: 13, key: 'u', code: 'KeyU', lbl: 'U' },
    { off: 24, white: true, wi: 14, key: 'i', code: 'KeyI', lbl: 'I' },
  ];

  const CHORD_TYPES = [
    { id: 'maj', label: 'Major', suffix: '', iv: [0, 4, 7] },
    { id: 'min', label: 'Minor', suffix: 'm', iv: [0, 3, 7] },
    { id: '7', label: '7th', suffix: '7', iv: [0, 4, 7, 10] },
    { id: 'maj7', label: 'Major 7th', suffix: 'Maj7', iv: [0, 4, 7, 11] },
    { id: 'm7', label: 'Minor 7th', suffix: 'm7', iv: [0, 3, 7, 10] },
    { id: 'sus4', label: 'sus4', suffix: 'sus4', iv: [0, 5, 7] },
    { id: 'add9', label: 'add9', suffix: 'add9', iv: [0, 4, 7, 14] },
    { id: 'dim', label: 'dim', suffix: 'dim', iv: [0, 3, 6] },
    { id: 'aug', label: 'aug', suffix: 'aug', iv: [0, 4, 8] },
  ];

  const SCALE_TYPES = [
    { id: 'major', label: 'メジャースケール', iv: [0, 2, 4, 5, 7, 9, 11] },
    { id: 'minor', label: 'ナチュラルマイナー', iv: [0, 2, 3, 5, 7, 8, 10] },
    { id: 'pent_maj', label: 'メジャーペンタトニック', iv: [0, 2, 4, 7, 9] },
    { id: 'pent_min', label: 'マイナーペンタトニック', iv: [0, 3, 5, 7, 10] },
    { id: 'blues', label: 'ブルーススケール', iv: [0, 3, 5, 6, 7, 10] },
  ];

  // デモ曲データ（[開始ms, 持続ms, MIDIノート]）
  const DEMO_SONGS = {
    twinkle: {
      title: '⭐ きらきら星',
      notes: [
        [0, 340, 60], [380, 340, 60], [760, 340, 67], [1140, 340, 67],
        [1520, 340, 69], [1900, 340, 69], [2280, 680, 67],
        [3040, 340, 65], [3420, 340, 65], [3800, 340, 64], [4180, 340, 64],
        [4560, 340, 62], [4940, 340, 62], [5320, 720, 60],
      ],
    },
    canon: {
      title: '🎻 カノン進行アルペジオ',
      notes: [
        // C -> G -> Am -> Em -> F -> C -> F -> G
        [0, 280, 48], [160, 280, 55], [320, 280, 60], [480, 360, 64],
        [720, 280, 55], [880, 280, 59], [1040, 280, 62], [1200, 360, 67],
        [1440, 280, 57], [1600, 280, 60], [1760, 280, 64], [1920, 360, 69],
        [2160, 280, 52], [2320, 280, 59], [2480, 280, 64], [2640, 360, 67],
        [2880, 280, 53], [3040, 280, 57], [3200, 280, 60], [3360, 360, 65],
        [3600, 280, 48], [3760, 280, 55], [3920, 280, 60], [4080, 360, 64],
        [4320, 280, 53], [4480, 280, 60], [4640, 280, 65], [4800, 360, 69],
        [5040, 280, 55], [5200, 280, 59], [5360, 280, 62], [5520, 680, 67],
      ],
    },
    jazz: {
      title: '🎷 ジャズ II-V-I (Dm9-G13-CMaj9)',
      notes: [
        // Dm9
        [0, 950, 50], [40, 910, 57], [80, 870, 60], [120, 830, 64], [160, 790, 65],
        // G13
        [1100, 950, 55], [1140, 910, 59], [1180, 870, 64], [1220, 830, 65], [1260, 790, 69],
        // CMaj9
        [2200, 1400, 48], [2250, 1350, 55], [2300, 1300, 59], [2350, 1250, 62], [2400, 1200, 64],
      ],
    },
  };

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

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ypno-app, .ypno-app * {
        box-sizing: border-box;
      }
      .ypno-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        user-select: none;
      }
      .ypno-btn,
      .ypno-select,
      .ypno-rec-chip button {
        font-family: inherit;
      }
      .ypno-btn:focus-visible,
      .ypno-select:focus-visible,
      .ypno-rec-chip button:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      /* トップツールバー */
      .ypno-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ypno-grp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding-right: 8px;
        border-right: 1px solid var(--border);
      }
      .ypno-grp:last-child {
        border-right: none;
        padding-right: 0;
      }
      .ypno-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 9px;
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
      .ypno-btn[hidden] {
        display: none;
      }
      .ypno-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ypno-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .ypno-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .ypno-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #3b82f6, #8b5cf6);
        color: #fff;
      }
      .ypno-btn.is-rec {
        border: none;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
      }
      .ypno-btn.is-rec.is-recording {
        animation: ypnoRecPulse 1.1s ease-in-out infinite;
      }
      @keyframes ypnoRecPulse {
        0%, 100% { filter: brightness(1); }
        50% { filter: brightness(1.24); }
      }
      .ypno-select {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
      }
      .ypno-select[hidden] {
        display: none;
      }
      .ypno-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .ypno-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .ypno-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 本体 */
      .ypno-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      /* 上段：ディスプレイ＋コードガイド */
      .ypno-deck {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
        gap: 10px;
        flex-shrink: 0;
      }
      @container (max-width: 700px) {
        .ypno-deck {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 700px) {
        .ypno-deck {
          grid-template-columns: 1fr;
        }
      }
      .ypno-card {
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
      }
      .ypno-lcd {
        border-radius: 10px;
        padding: 10px 13px;
        background: rgba(2, 6, 23, 0.62);
        border: 1px solid var(--border);
        color: #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 54px;
        min-width: 0;
      }
      [data-theme="light"] .ypno-lcd {
        background: #0f172a;
      }
      .ypno-lcd-left {
        min-width: 0;
        flex: 1;
      }
      .ypno-chord-big {
        font-size: 20px;
        font-weight: 900;
        color: #38bdf8;
        letter-spacing: 0.02em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ypno-notes-txt {
        font-size: 11px;
        color: #94a3b8;
        text-align: right;
        max-width: 48%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ypno-guide-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ypno-pill-row {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ypno-rec-list {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .ypno-rec-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 10.5px;
        font-weight: 700;
      }
      .ypno-rec-chip button {
        border: none;
        background: none;
        color: inherit;
        cursor: pointer;
        padding: 0 2px;
        font-weight: 800;
      }
      .ypno-rec-del {
        color: #f87171;
      }
      [data-theme="light"] .ypno-rec-del {
        color: #dc2626;
      }
      /* ===== 鍵盤エリア ===== */
      .ypno-kb-shell {
        padding: 12px 12px 14px;
        border-radius: 14px;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.55));
        border: 1px solid var(--border);
        box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.35);
        flex-shrink: 0;
      }
      [data-theme="light"] .ypno-kb-shell {
        background: #1e293b;
      }
      .ypno-kb {
        position: relative;
        width: 100%;
        height: 210px;
        display: flex;
        touch-action: none;
      }
      .ypno-wkey {
        position: relative;
        flex: 1;
        height: 100%;
        background: linear-gradient(180deg, #f8fafc 0%, #ffffff 78%, #e2e8f0 100%);
        border: 1px solid #94a3b8;
        border-radius: 0 0 8px 8px;
        margin: 0 0.5px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding-bottom: 10px;
        gap: 3px;
        color: #334155;
        transition: background 0.05s ease, transform 0.05s ease;
        z-index: 1;
      }
      .ypno-wkey:hover {
        background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
      }
      .ypno-wkey.is-guide {
        background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 88%, #7dd3fc 100%);
      }
      .ypno-wkey.is-guide-root {
        background: linear-gradient(180deg, #ede9fe 0%, #c4b5fd 88%, #a78bfa 100%);
      }
      .ypno-wkey.is-sustained {
        box-shadow: inset 0 -5px 0 rgba(56, 189, 248, 0.78);
      }
      .ypno-wkey.is-down {
        background: linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%) !important;
        color: #ffffff;
        transform: translateY(2px);
        box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.25);
      }
      .ypno-bkey {
        position: absolute;
        top: 0;
        height: 61%;
        background: linear-gradient(180deg, #334155 0%, #0f172a 85%, #020617 100%);
        border: 1px solid #020617;
        border-radius: 0 0 6px 6px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding-bottom: 8px;
        gap: 2px;
        color: #cbd5e1;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.45);
        transition: background 0.05s ease, transform 0.05s ease;
        z-index: 3;
      }
      .ypno-bkey.is-guide {
        background: linear-gradient(180deg, #0284c7 0%, #0369a1 90%);
        color: #fff;
      }
      .ypno-bkey.is-guide-root {
        background: linear-gradient(180deg, #7c3aed 0%, #5b21b6 90%);
        color: #fff;
      }
      .ypno-bkey.is-sustained {
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.45), inset 0 -4px 0 rgba(244, 114, 182, 0.85);
      }
      .ypno-bkey.is-down {
        background: linear-gradient(180deg, #f472b6 0%, #db2777 100%) !important;
        color: #fff;
        transform: translateY(2px);
      }
      .ypno-k-note {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 10px;
        font-weight: 800;
        pointer-events: none;
      }
      .ypno-k-bind {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 9px;
        font-weight: 700;
        opacity: 0.62;
        padding: 1px 4px;
        border-radius: 4px;
        background: rgba(148, 163, 184, 0.22);
        pointer-events: none;
      }
      .ypno-kb.hide-labels .ypno-k-note,
      .ypno-kb.hide-labels .ypno-k-bind {
        opacity: 0;
      }
      .ypno-foot {
        padding: 6px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        display: flex;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  // 現在押されている MIDI 配列からコード名を推測
  function detectChordName(midiList) {
    if (!midiList || midiList.length === 0) return '—';
    const sorted = [...midiList].sort((a, b) => a - b);
    const pcs = [...new Set(sorted.map(mod12))];
    if (pcs.length === 1) return midiToName(sorted[0]);
    if (pcs.length === 2) {
      const iv = mod12(pcs[1] - pcs[0]);
      if (iv === 7) return `${NOTE_NAMES[pcs[0]]}5`;
      return `${midiToName(sorted[0])} + ${midiToName(sorted[1])}`;
    }

    // ベース音優先で一致するコードタイプを探す
    const bassPc = mod12(sorted[0]);
    const roots = [bassPc, ...pcs.filter((p) => p !== bassPc)];
    for (const root of roots) {
      const rel = new Set(pcs.map((p) => mod12(p - root)));
      for (const ct of CHORD_TYPES) {
        const req = new Set(ct.iv.map(mod12));
        if (req.size === rel.size && [...req].every((x) => rel.has(x))) {
          const slash = root !== bassPc ? `/${NOTE_NAMES[bassPc]}` : '';
          return `${NOTE_NAMES[root]}${ct.suffix}${slash}`;
        }
      }
    }
    return pcs.map((p) => NOTE_NAMES[p]).join(' - ');
  }

  function loadRecordings() {
    const raw = storageGet(STORAGE_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((r) => r && typeof r.id === 'string' && typeof r.title === 'string' && Array.isArray(r.events))
      .map((r) => ({
        id: r.id,
        title: r.title.slice(0, 48),
        events: r.events
          .filter(
            (ev) =>
              ev &&
              (ev.type === 'on' || ev.type === 'off') &&
              Number.isFinite(Number(ev.midi)) &&
              Number.isFinite(Number(ev.t)) &&
              Number(ev.t) >= 0
          )
          .slice(0, MAX_REC_EVENTS)
          .map((ev) => ({
            type: ev.type,
            midi: clamp(Math.round(Number(ev.midi)), 0, 127),
            t: Math.round(Number(ev.t)),
          })),
      }))
      .filter((r) => r.events.length > 0)
      .slice(0, MAX_RECORDINGS);
  }

  OS.registerApp({
    id: APP_ID,
    title: '電子ピアノ',
    description: '25鍵シンセピアノ・5音色・コード＆スケール可視化・和音自動判定・演奏録音＆デモ演奏対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><rect x="5.5" y="4" width="3" height="9" fill="currentColor"/><rect x="10.5" y="4" width="3" height="9" fill="currentColor"/><rect x="15.5" y="4" width="3" height="9" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
    width: 900,
    height: 590,
    minWidth: 580,
    minHeight: 460,
    order: 380,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let baseOctave = 3; // C3..C5
      let voiceType = 'piano'; // piano | epiano | organ | synth | musicbox
      let volume = 0.72;
      let echoOn = true;
      let sustainLatch = false; // ボタンでの固定状態
      let sustainPedal = false; // Shift キー押下状態
      let showLabels = true;

      // ガイド状態
      let guideMode = 'chord'; // 'off' | 'chord' | 'scale'
      let guideRoot = 0; // C=0 .. B=11
      let guideChordId = 'maj';
      let guideScaleId = 'major';

      // Audio 状態
      let audioCtx = null;
      let masterGain = null;
      let compressor = null;
      let echoDelay = null;
      let echoFeedback = null;
      let echoWet = null;
      const activeVoices = new Map(); // midi -> { stop(quick) }
      const heldNotes = new Set(); // 物理的に押されている MIDI
      const sustainedNotes = new Set(); // サステインで鳴り続けている MIDI

      // 入力状態
      const activePointers = new Map(); // pointerId -> midi
      const pressedKeys = new Map(); // physical key code/key -> midi

      // 録音・再生・メトロノーム
      let recordings = loadRecordings();
      let isRecording = false;
      let recStartTs = 0;
      let recEvents = [];
      let playbackTimers = [];
      let metroTimer = null;
      let metroBpm = 100;
      let metroBeat = 0;

      const isSustainOn = () => sustainLatch || sustainPedal;

      body.innerHTML = `
        <div class="ypno-app" tabindex="0">
          <header class="ypno-top">
            <div class="ypno-grp">
              <select class="ypno-select" id="ypno-voice" title="音色" aria-label="音色">
                <option value="piano">🎹 グランドピアノ</option>
                <option value="epiano">✨ エレクトリックピアノ</option>
                <option value="organ">⛪ オルガン</option>
                <option value="synth">⚡ シンセリード</option>
                <option value="musicbox">🎵 オルゴール</option>
              </select>
              <button type="button" class="ypno-btn" id="ypno-oct-dn" aria-label="オクターブを下げる">Oct −</button>
              <span class="ypno-mono" id="ypno-oct-lbl" style="font-weight:800;min-width:48px;text-align:center">C3–C5</span>
              <button type="button" class="ypno-btn" id="ypno-oct-up" aria-label="オクターブを上げる">Oct ＋</button>
            </div>

            <div class="ypno-grp">
              <button type="button" class="ypno-btn" id="ypno-sustain" title="Shiftキーでも押下中サステイン" aria-pressed="false">サステイン: OFF</button>
              <button type="button" class="ypno-btn is-active" id="ypno-echo" aria-pressed="true">エコー: ON</button>
              <button type="button" class="ypno-btn is-active" id="ypno-lbl-btn" aria-pressed="true">音名表示</button>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--text-muted)">
                音量<input type="range" id="ypno-vol" min="0" max="100" value="72" style="width:64px;accent-color:#3b82f6" aria-label="音量" />
              </label>
            </div>

            <div class="ypno-grp" style="margin-left:auto">
              <button type="button" class="ypno-btn" id="ypno-metro" aria-pressed="false">⏱ メトロノーム</button>
              <input type="number" class="ypno-select ypno-mono" id="ypno-bpm" min="40" max="200" value="100" style="width:56px" title="メトロノームBPM" aria-label="メトロノームBPM" />
            </div>
          </header>

          <main class="ypno-main">
            <div class="ypno-deck">
              <section class="ypno-card">
                <div class="ypno-lcd">
                  <div class="ypno-lcd-left">
                    <div style="font-size:9.5px;letter-spacing:0.08em;color:#94a3b8">DETECTED CHORD / NOTE</div>
                    <div class="ypno-chord-big ypno-mono" id="ypno-detected">—</div>
                  </div>
                  <div class="ypno-notes-txt ypno-mono" id="ypno-held-txt">鍵盤またはキーで演奏</div>
                </div>

                <div class="ypno-guide-row">
                  <button type="button" class="ypno-btn is-rec" id="ypno-rec-btn" aria-pressed="false">● 録音</button>
                  <button type="button" class="ypno-btn" id="ypno-stop-play">■ 再生停止</button>
                  <select class="ypno-select" id="ypno-demo" aria-label="デモ曲を自動演奏">
                    <option value="">🎼 デモ曲を自動演奏...</option>
                    <option value="twinkle">⭐ きらきら星</option>
                    <option value="canon">🎻 カノン進行アルペジオ</option>
                    <option value="jazz">🎷 ジャズ II-V-I</option>
                  </select>
                </div>

                <div class="ypno-rec-list" id="ypno-rec-list"></div>
              </section>

              <section class="ypno-card">
                <div class="ypno-guide-row" style="justify-content:space-between">
                  <strong style="font-size:11.5px">🎓 コード＆スケール練習ガイド</strong>
                  <div class="ypno-pill-row">
                    <button type="button" class="ypno-btn" data-gmode="off" style="padding:3px 8px;font-size:10.5px" aria-pressed="false">OFF</button>
                    <button type="button" class="ypno-btn is-active" data-gmode="chord" style="padding:3px 8px;font-size:10.5px" aria-pressed="true">コード</button>
                    <button type="button" class="ypno-btn" data-gmode="scale" style="padding:3px 8px;font-size:10.5px" aria-pressed="false">スケール</button>
                  </div>
                </div>

                <div class="ypno-guide-row">
                  <select class="ypno-select" id="ypno-root" aria-label="ルート音">
                    ${NOTE_NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join('')}
                  </select>
                  <select class="ypno-select" id="ypno-ctype" aria-label="コード種別">
                    ${CHORD_TYPES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
                  </select>
                  <select class="ypno-select" id="ypno-stype" aria-label="スケール種別" hidden>
                    ${SCALE_TYPES.map((s) => `<option value="${s.id}">${s.label}</option>`).join('')}
                  </select>
                  <button type="button" class="ypno-btn is-primary" id="ypno-play-guide">▶ 試聴</button>
                  <button type="button" class="ypno-btn" id="ypno-arp-guide">♫ アルペジオ</button>
                </div>

                <div style="font-size:11px;color:var(--text-muted);line-height:1.5" id="ypno-guide-desc"></div>
              </section>
            </div>

            <div class="ypno-kb-shell">
              <div class="ypno-kb" id="ypno-kb" role="group" aria-label="ピアノ鍵盤"></div>
            </div>
          </main>

          <footer class="ypno-foot">
            <span>PCキーボード下段: <strong>Z〜M</strong>（低オクターブ）／上段: <strong>Q〜I</strong>（高オクターブ）｜ <strong>Shift</strong>: サステイン</span>
            <span class="ypno-mono" id="ypno-status">Ready</span>
          </footer>
        </div>
      `;

      const appRoot = body.querySelector('.ypno-app');
      const kbEl = body.querySelector('#ypno-kb');
      const detectedEl = body.querySelector('#ypno-detected');
      const heldTxtEl = body.querySelector('#ypno-held-txt');
      const octLblEl = body.querySelector('#ypno-oct-lbl');
      const sustainBtn = body.querySelector('#ypno-sustain');
      const echoBtn = body.querySelector('#ypno-echo');
      const lblBtn = body.querySelector('#ypno-lbl-btn');
      const recBtn = body.querySelector('#ypno-rec-btn');
      const recListEl = body.querySelector('#ypno-rec-list');
      const rootSel = body.querySelector('#ypno-root');
      const ctypeSel = body.querySelector('#ypno-ctype');
      const stypeSel = body.querySelector('#ypno-stype');
      const guideDescEl = body.querySelector('#ypno-guide-desc');
      const metroBtn = body.querySelector('#ypno-metro');
      const bpmInput = body.querySelector('#ypno-bpm');
      const statusEl = body.querySelector('#ypno-status');

      const baseMidi = () => (baseOctave + 1) * 12; // C3 = 48

      function ensureAudio() {
        if (closed) return false;
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return false;
          try {
            audioCtx = new AC();
            compressor = audioCtx.createDynamicsCompressor();
            compressor.threshold.value = -10;
            compressor.knee.value = 18;
            compressor.ratio.value = 8;
            compressor.attack.value = 0.003;
            compressor.release.value = 0.16;
            compressor.connect(audioCtx.destination);

            masterGain = audioCtx.createGain();
            masterGain.gain.value = volume;

            echoDelay = audioCtx.createDelay(1.0);
            echoDelay.delayTime.value = 0.24;
            echoFeedback = audioCtx.createGain();
            echoFeedback.gain.value = 0.28;
            echoWet = audioCtx.createGain();
            echoWet.gain.value = echoOn ? 0.25 : 0;

            masterGain.connect(compressor);
            masterGain.connect(echoDelay);
            echoDelay.connect(echoFeedback);
            echoFeedback.connect(echoDelay);
            echoDelay.connect(echoWet);
            echoWet.connect(compressor);
          } catch {
            audioCtx = null;
            return false;
          }
        }
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return true;
      }

      // ===== 音色シンセサイザー =====
      function createVoice(midi) {
        if (!ensureAudio()) return null;
        const now = audioCtx.currentTime;
        const freq = midiToFreq(midi);
        const nyquist = audioCtx.sampleRate * 0.48;
        const out = audioCtx.createGain();
        out.connect(masterGain);

        const oscs = [];
        const nodesToDisconnect = [out];
        let maxAutoStop = 0;

        if (voiceType === 'piano') {
          const filt = audioCtx.createBiquadFilter();
          filt.type = 'lowpass';
          const startFreq = Math.min(nyquist, Math.min(5500, freq * 7));
          const endFreq = Math.min(startFreq, Math.max(420, freq * 1.6));
          filt.frequency.setValueAtTime(startFreq, now);
          filt.frequency.exponentialRampToValueAtTime(endFreq, now + 1.1);
          filt.connect(out);
          nodesToDisconnect.push(filt);

          const o1 = audioCtx.createOscillator();
          const o2 = audioCtx.createOscillator();
          const g2 = audioCtx.createGain();
          o1.type = 'triangle';
          o2.type = 'sawtooth';
          o1.frequency.setValueAtTime(freq, now);
          o2.frequency.setValueAtTime(Math.min(nyquist, freq * 2), now);
          g2.gain.value = 0.16;
          o1.connect(filt);
          o2.connect(g2);
          g2.connect(filt);
          nodesToDisconnect.push(g2);

          out.gain.setValueAtTime(0.0001, now);
          out.gain.linearRampToValueAtTime(0.46, now + 0.008);
          out.gain.exponentialRampToValueAtTime(0.08, now + 1.4);
          out.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);
          maxAutoStop = 3.4;
          o1.start(now);
          o2.start(now);
          oscs.push(o1, o2);
        } else if (voiceType === 'epiano') {
          const car = audioCtx.createOscillator();
          const mod = audioCtx.createOscillator();
          const mg = audioCtx.createGain();
          car.type = 'sine';
          mod.type = 'sine';
          car.frequency.setValueAtTime(freq, now);
          mod.frequency.setValueAtTime(Math.min(nyquist, freq * 4), now);
          mg.gain.setValueAtTime(freq * 1.1, now);
          mg.gain.exponentialRampToValueAtTime(0.5, now + 0.35);
          mod.connect(mg);
          mg.connect(car.frequency);
          car.connect(out);
          nodesToDisconnect.push(mg);

          out.gain.setValueAtTime(0.0001, now);
          out.gain.linearRampToValueAtTime(0.42, now + 0.01);
          out.gain.exponentialRampToValueAtTime(0.14, now + 1.1);
          out.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
          maxAutoStop = 3.2;
          car.start(now);
          mod.start(now);
          oscs.push(car, mod);
        } else if (voiceType === 'organ') {
          [1, 2, 3].forEach((mult, idx) => {
            if (freq * mult > nyquist) return;
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.type = idx === 0 ? 'triangle' : 'sine';
            o.frequency.setValueAtTime(freq * mult, now);
            g.gain.value = [0.3, 0.14, 0.07][idx];
            o.connect(g);
            g.connect(out);
            nodesToDisconnect.push(g);
            o.start(now);
            oscs.push(o);
          });
          out.gain.setValueAtTime(0.0001, now);
          out.gain.linearRampToValueAtTime(0.52, now + 0.02);
        } else if (voiceType === 'synth') {
          const filt = audioCtx.createBiquadFilter();
          filt.type = 'lowpass';
          filt.frequency.setValueAtTime(Math.min(nyquist, 2800), now);
          filt.frequency.exponentialRampToValueAtTime(900, now + 0.45);
          filt.Q.value = 3.5;
          filt.connect(out);
          nodesToDisconnect.push(filt);

          [-4, 4].forEach((det) => {
            const o = audioCtx.createOscillator();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(freq, now);
            o.detune.setValueAtTime(det, now);
            o.connect(filt);
            o.start(now);
            oscs.push(o);
          });
          out.gain.setValueAtTime(0.0001, now);
          out.gain.linearRampToValueAtTime(0.24, now + 0.015);
          out.gain.exponentialRampToValueAtTime(0.16, now + 0.4);
        } else {
          // musicbox
          const o1 = audioCtx.createOscillator();
          o1.type = 'sine';
          o1.frequency.setValueAtTime(Math.min(nyquist, freq * 2), now);
          o1.connect(out);
          o1.start(now);
          oscs.push(o1);

          if (freq * 6 <= nyquist) {
            const o2 = audioCtx.createOscillator();
            const g2 = audioCtx.createGain();
            o2.type = 'sine';
            o2.frequency.setValueAtTime(freq * 6, now);
            g2.gain.setValueAtTime(0.12, now);
            g2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            o2.connect(g2);
            g2.connect(out);
            nodesToDisconnect.push(g2);
            o2.start(now);
            oscs.push(o2);
          }

          out.gain.setValueAtTime(0.0001, now);
          out.gain.linearRampToValueAtTime(0.32, now + 0.004);
          out.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
          maxAutoStop = 2.4;
        }

        let stopped = false;
        let disconnected = false;
        const disconnectAll = () => {
          if (disconnected) return;
          disconnected = true;
          nodesToDisconnect.forEach((n) => {
            try {
              n.disconnect();
            } catch {
              // ignore
            }
          });
          oscs.forEach((o) => {
            try {
              o.disconnect();
            } catch {
              // ignore
            }
          });
          if (activeVoices.get(midi) === voice) {
            activeVoices.delete(midi);
          }
        };

        const primaryOsc = oscs[0];
        if (primaryOsc) {
          primaryOsc.onended = disconnectAll;
        }
        if (maxAutoStop > 0) {
          oscs.forEach((o) => {
            try {
              o.stop(now + maxAutoStop);
            } catch {
              // ignore
            }
          });
        }

        const voice = {
          stop(quick = false) {
            if (stopped || !audioCtx || audioCtx.state === 'closed') {
              disconnectAll();
              return;
            }
            stopped = true;
            const t = audioCtx.currentTime;
            const rel = quick ? 0.045 : voiceType === 'organ' ? 0.12 : 0.34;
            try {
              if (typeof out.gain.cancelAndHoldAtTime === 'function') {
                out.gain.cancelAndHoldAtTime(t);
              } else {
                out.gain.cancelScheduledValues(t);
                out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), t);
              }
              out.gain.exponentialRampToValueAtTime(0.0001, t + rel);
              oscs.forEach((o) => {
                try {
                  o.stop(t + rel + 0.03);
                } catch {
                  // already stopped
                }
              });
            } catch {
              disconnectAll();
            }
          },
        };
        return voice;
      }

      function updateLcd() {
        const active = [...new Set([...heldNotes, ...sustainedNotes])].sort((a, b) => a - b);
        detectedEl.textContent = detectChordName(active);
        heldTxtEl.textContent = active.length ? active.map(midiToName).join(' · ') : '鍵盤またはキーで演奏';
      }

      function setKeyVisual(midi, isDown, isSustained = sustainedNotes.has(midi)) {
        const el = kbEl.querySelector(`[data-midi="${midi}"]`);
        if (!el) return;
        el.classList.toggle('is-down', isDown);
        el.classList.toggle('is-sustained', !isDown && isSustained);
      }

      function isMidiHeldExternally(midi) {
        for (const m of activePointers.values()) {
          if (m === midi) return true;
        }
        for (const m of pressedKeys.values()) {
          if (m === midi) return true;
        }
        return false;
      }

      function noteOn(midi, recordable = true) {
        if (closed) return;
        const prev = activeVoices.get(midi);
        if (prev) {
          activeVoices.delete(midi);
          prev.stop(true);
        }
        const v = createVoice(midi);
        if (v) activeVoices.set(midi, v);
        heldNotes.add(midi);
        sustainedNotes.delete(midi);
        setKeyVisual(midi, true, false);
        updateLcd();

        if (isRecording && recordable && recEvents.length < MAX_REC_EVENTS) {
          recEvents.push({ type: 'on', midi, t: Math.round(performance.now() - recStartTs) });
        }
      }

      function noteOff(midi, recordable = true, ignoreSustain = false) {
        heldNotes.delete(midi);
        if (isRecording && recordable && recEvents.length < MAX_REC_EVENTS) {
          recEvents.push({ type: 'off', midi, t: Math.round(performance.now() - recStartTs) });
        }
        if (!ignoreSustain && isSustainOn()) {
          sustainedNotes.add(midi);
          setKeyVisual(midi, false, true);
          updateLcd();
          return;
        }
        const v = activeVoices.get(midi);
        if (v) {
          activeVoices.delete(midi);
          v.stop(false);
        }
        sustainedNotes.delete(midi);
        setKeyVisual(midi, false, false);
        updateLcd();
      }

      function releaseAllNotes() {
        const all = new Set([...activeVoices.keys(), ...heldNotes, ...sustainedNotes]);
        activeVoices.forEach((v) => v.stop(true));
        activeVoices.clear();
        heldNotes.clear();
        sustainedNotes.clear();
        all.forEach((m) => setKeyVisual(m, false, false));
        updateLcd();
      }

      function syncSustainUI() {
        const on = isSustainOn();
        sustainBtn.textContent = `サステイン: ${on ? 'ON' : 'OFF'}`;
        sustainBtn.classList.toggle('is-active', on);
        sustainBtn.setAttribute('aria-pressed', sustainLatch ? 'true' : 'false');
        if (!on) {
          [...sustainedNotes].forEach((m) => {
            if (!heldNotes.has(m)) {
              const v = activeVoices.get(m);
              if (v) {
                activeVoices.delete(m);
                v.stop(false);
              }
            }
            setKeyVisual(m, heldNotes.has(m), false);
          });
          sustainedNotes.clear();
          updateLcd();
        }
      }

      // ===== ガイド（コード＆スケール）計算 =====
      function getGuideInfo() {
        if (guideMode === 'off') {
          return { pcs: new Set(), rootPc: -1, notes: [], text: 'ガイド表示 OFF（自由に演奏できます）' };
        }
        if (guideMode === 'chord') {
          const ct = CHORD_TYPES.find((c) => c.id === guideChordId) || CHORD_TYPES[0];
          const rootMidi = baseMidi() + guideRoot;
          const notes = ct.iv.map((iv) => rootMidi + iv);
          const pcs = new Set(ct.iv.map((iv) => mod12(guideRoot + iv)));
          return {
            pcs,
            rootPc: guideRoot,
            notes,
            text: `${NOTE_NAMES[guideRoot]}${ct.suffix} の構成音: ${notes.map((m) => NOTE_NAMES[mod12(m)]).join(' - ')}（紫＝ルート音 / 青＝構成音）`,
          };
        }
        const st = SCALE_TYPES.find((s) => s.id === guideScaleId) || SCALE_TYPES[0];
        const rootMidi = baseMidi() + guideRoot;
        const notes = [...st.iv.map((iv) => rootMidi + iv), rootMidi + 12];
        const pcs = new Set(st.iv.map((iv) => mod12(guideRoot + iv)));
        return {
          pcs,
          rootPc: guideRoot,
          notes,
          text: `${NOTE_NAMES[guideRoot]} ${st.label}: ${st.iv.map((iv) => NOTE_NAMES[mod12(guideRoot + iv)]).join(' - ')}`,
        };
      }

      function renderKeyboard() {
        const start = baseMidi();
        const guide = getGuideInfo();
        octLblEl.textContent = `${midiToName(start)}–${midiToName(start + 24)}`;
        guideDescEl.textContent = guide.text;
        kbEl.classList.toggle('hide-labels', !showLabels);

        const whiteW = 100 / 15;
        const blackW = whiteW * 0.62;
        const whites = KEY_DEFS.filter((k) => k.white);
        const blacks = KEY_DEFS.filter((k) => !k.white);

        const whiteHtml = whites
          .map((k) => {
            const midi = start + k.off;
            const pc = mod12(midi);
            const cls = [
              'ypno-wkey',
              heldNotes.has(midi) ? 'is-down' : sustainedNotes.has(midi) ? 'is-sustained' : '',
              guide.pcs.has(pc) ? (pc === guide.rootPc ? 'is-guide-root' : 'is-guide') : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `
              <div class="${cls}" data-midi="${midi}" aria-label="${midiToName(midi)}">
                <span class="ypno-k-bind">${k.lbl}</span>
                <span class="ypno-k-note">${midiToName(midi)}</span>
              </div>
            `;
          })
          .join('');

        const blackHtml = blacks
          .map((k) => {
            const midi = start + k.off;
            const pc = mod12(midi);
            const leftPct = (k.afterW + 1) * whiteW - blackW / 2;
            const cls = [
              'ypno-bkey',
              heldNotes.has(midi) ? 'is-down' : sustainedNotes.has(midi) ? 'is-sustained' : '',
              guide.pcs.has(pc) ? (pc === guide.rootPc ? 'is-guide-root' : 'is-guide') : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `
              <div class="${cls}" data-midi="${midi}" style="left:${leftPct.toFixed(3)}%;width:${blackW.toFixed(3)}%" aria-label="${midiToName(midi)}">
                <span class="ypno-k-bind">${k.lbl}</span>
                <span class="ypno-k-note">${NOTE_NAMES[pc]}</span>
              </div>
            `;
          })
          .join('');

        kbEl.innerHTML = whiteHtml + blackHtml;
      }

      // ===== 自動再生（ガイド試聴・デモ曲・録音再生） =====
      function stopPlayback() {
        playbackTimers.forEach((id) => clearTimeout(id));
        playbackTimers = [];
        releaseAllNotes();
        statusEl.textContent = isRecording ? '● 録音中... 鍵盤を弾いてください' : 'Ready';
      }

      function playSequence(noteTuples, label = 'Playing...') {
        stopPlayback();
        statusEl.textContent = label;
        let maxEnd = 0;
        noteTuples.forEach(([startMs, durMs, midi]) => {
          maxEnd = Math.max(maxEnd, startMs + durMs);
          playbackTimers.push(setTimeout(() => { if (!closed) noteOn(midi, false); }, startMs));
          playbackTimers.push(setTimeout(() => { if (!closed) noteOff(midi, false, true); }, startMs + durMs));
        });
        playbackTimers.push(
          setTimeout(() => {
            if (!closed) statusEl.textContent = isRecording ? '● 録音中... 鍵盤を弾いてください' : 'Ready';
          }, maxEnd + 120)
        );
      }

      function playRecordedEvents(rec) {
        stopPlayback();
        statusEl.textContent = `再生中: ${rec.title}`;
        let maxT = 0;
        rec.events.forEach((ev) => {
          maxT = Math.max(maxT, ev.t);
          playbackTimers.push(
            setTimeout(() => {
              if (closed) return;
              if (ev.type === 'on') noteOn(ev.midi, false);
              else noteOff(ev.midi, false, true);
            }, ev.t)
          );
        });
        playbackTimers.push(
          setTimeout(() => {
            if (closed) return;
            releaseAllNotes();
            statusEl.textContent = isRecording ? '● 録音中... 鍵盤を弾いてください' : 'Ready';
          }, maxT + 450)
        );
      }

      function renderRecordings() {
        if (recordings.length === 0) {
          recListEl.innerHTML = '<span style="font-size:10.5px;color:var(--text-muted)">録音トラックはまだありません</span>';
          return;
        }
        recListEl.innerHTML = recordings
          .map(
            (r) => `
            <span class="ypno-rec-chip">
              <button type="button" data-play-rec="${esc(r.id)}" title="再生" aria-label="${esc(r.title)}を再生">▶ ${esc(r.title)}</button>
              <button type="button" class="ypno-rec-del" data-del-rec="${esc(r.id)}" title="削除" aria-label="${esc(r.title)}を削除">✕</button>
            </span>
          `
          )
          .join('');
      }

      // ===== メトロノーム =====
      function playMetroClick(accent) {
        if (!ensureAudio()) return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(accent ? 1200 : 820, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        osc.connect(g);
        g.connect(compressor);
        osc.onended = () => {
          try {
            osc.disconnect();
            g.disconnect();
          } catch {
            // ignore
          }
        };
        osc.start(t);
        osc.stop(t + 0.055);
      }

      function stopMetronome() {
        if (metroTimer) {
          clearInterval(metroTimer);
          metroTimer = null;
        }
        metroBtn.classList.remove('is-active');
        metroBtn.setAttribute('aria-pressed', 'false');
        metroBtn.textContent = '⏱ メトロノーム';
      }

      function startMetronome() {
        stopMetronome();
        metroBpm = clamp(Math.round(Number(bpmInput.value) || 100), 40, 200);
        bpmInput.value = String(metroBpm);
        metroBeat = 0;
        playMetroClick(true);
        metroTimer = setInterval(() => {
          if (closed) return;
          metroBeat = (metroBeat + 1) % 4;
          playMetroClick(metroBeat === 0);
        }, Math.round((60 / metroBpm) * 1000));
        metroBtn.classList.add('is-active');
        metroBtn.setAttribute('aria-pressed', 'true');
        metroBtn.textContent = `⏱ 動作中 (${metroBpm})`;
      }

      function toggleMetronome() {
        if (metroTimer) stopMetronome();
        else startMetronome();
      }

      // ===== イベント =====
      body.querySelector('#ypno-voice').addEventListener('change', (e) => {
        voiceType = e.target.value;
        appRoot.focus();
      });

      body.querySelector('#ypno-oct-dn').addEventListener('click', () => {
        if (baseOctave > 1) {
          pressedKeys.clear();
          activePointers.clear();
          releaseAllNotes();
          baseOctave -= 1;
          renderKeyboard();
        }
        appRoot.focus();
      });

      body.querySelector('#ypno-oct-up').addEventListener('click', () => {
        if (baseOctave < 5) {
          pressedKeys.clear();
          activePointers.clear();
          releaseAllNotes();
          baseOctave += 1;
          renderKeyboard();
        }
        appRoot.focus();
      });

      sustainBtn.addEventListener('click', () => {
        sustainLatch = !sustainLatch;
        syncSustainUI();
        appRoot.focus();
      });

      echoBtn.addEventListener('click', () => {
        echoOn = !echoOn;
        echoBtn.textContent = `エコー: ${echoOn ? 'ON' : 'OFF'}`;
        echoBtn.classList.toggle('is-active', echoOn);
        echoBtn.setAttribute('aria-pressed', echoOn ? 'true' : 'false');
        if (echoWet && audioCtx) {
          echoWet.gain.setTargetAtTime(echoOn ? 0.25 : 0, audioCtx.currentTime, 0.02);
        }
        appRoot.focus();
      });

      lblBtn.addEventListener('click', () => {
        showLabels = !showLabels;
        lblBtn.classList.toggle('is-active', showLabels);
        lblBtn.setAttribute('aria-pressed', showLabels ? 'true' : 'false');
        kbEl.classList.toggle('hide-labels', !showLabels);
        appRoot.focus();
      });

      body.querySelector('#ypno-vol').addEventListener('input', (e) => {
        volume = clamp(Number(e.target.value) / 100, 0, 1);
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(volume, audioCtx.currentTime, 0.015);
        }
      });

      metroBtn.addEventListener('click', () => {
        toggleMetronome();
        appRoot.focus();
      });
      bpmInput.addEventListener('change', () => {
        metroBpm = clamp(Math.round(Number(bpmInput.value) || 100), 40, 200);
        bpmInput.value = String(metroBpm);
        if (metroTimer) startMetronome();
      });

      // ガイドUI
      body.querySelectorAll('[data-gmode]').forEach((b) => {
        b.addEventListener('click', () => {
          guideMode = b.dataset.gmode;
          body.querySelectorAll('[data-gmode]').forEach((x) => {
            const active = x === b;
            x.classList.toggle('is-active', active);
            x.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          ctypeSel.hidden = guideMode !== 'chord';
          stypeSel.hidden = guideMode !== 'scale';
          renderKeyboard();
          appRoot.focus();
        });
      });

      rootSel.addEventListener('change', () => {
        guideRoot = Number(rootSel.value);
        renderKeyboard();
        appRoot.focus();
      });
      ctypeSel.addEventListener('change', () => {
        guideChordId = ctypeSel.value;
        renderKeyboard();
        appRoot.focus();
      });
      stypeSel.addEventListener('change', () => {
        guideScaleId = stypeSel.value;
        renderKeyboard();
        appRoot.focus();
      });

      body.querySelector('#ypno-play-guide').addEventListener('click', () => {
        const g = getGuideInfo();
        if (g.notes.length === 0) return;
        const seq =
          guideMode === 'chord'
            ? g.notes.map((m, i) => [i * 38, 950, m])
            : g.notes.map((m, i) => [i * 210, 260, m]);
        playSequence(seq, 'ガイド試聴中');
        appRoot.focus();
      });

      body.querySelector('#ypno-arp-guide').addEventListener('click', () => {
        const g = getGuideInfo();
        if (g.notes.length === 0) return;
        const upDown = [...g.notes, ...g.notes.slice(0, -1).reverse()];
        playSequence(
          upDown.map((m, i) => [i * 150, 220, m]),
          'アルペジオ再生中'
        );
        appRoot.focus();
      });

      // 録音＆デモ
      recBtn.addEventListener('click', () => {
        if (!isRecording) {
          isRecording = true;
          recStartTs = performance.now();
          recEvents = [];
          recBtn.textContent = '■ 録音停止';
          recBtn.classList.add('is-recording');
          recBtn.setAttribute('aria-pressed', 'true');
          statusEl.textContent = '● 録音中... 鍵盤を弾いてください';
        } else {
          // 押しっぱなしの音を閉じて終了
          const endT = Math.round(performance.now() - recStartTs);
          heldNotes.forEach((m) => {
            if (recEvents.length < MAX_REC_EVENTS) recEvents.push({ type: 'off', midi: m, t: endT });
          });
          isRecording = false;
          recBtn.textContent = '● 録音';
          recBtn.classList.remove('is-recording');
          recBtn.setAttribute('aria-pressed', 'false');
          statusEl.textContent = 'Ready';
          if (recEvents.length > 0) {
            const now = new Date();
            const rec = {
              id: `pno_${Date.now()}`,
              title: `Take ${recordings.length + 1} (${String(now.getHours()).padStart(2, '0')}:${String(
                now.getMinutes()
              ).padStart(2, '0')})`,
              events: recEvents,
            };
            recordings.unshift(rec);
            if (recordings.length > MAX_RECORDINGS) recordings.pop();
            const ok = storageSet(STORAGE_KEY, recordings);
            renderRecordings();
            if (ok) {
              notifySafe('演奏を保存しました', `${rec.title}（${recEvents.filter((e) => e.type === 'on').length}音）`);
            } else {
              notifySafe('保存に失敗しました', 'ストレージ容量上限を超えています（このセッション中のみ保持）');
            }
          }
        }
        appRoot.focus();
      });

      body.querySelector('#ypno-stop-play').addEventListener('click', () => {
        stopPlayback();
        appRoot.focus();
      });

      body.querySelector('#ypno-demo').addEventListener('change', (e) => {
        const key = e.target.value;
        e.target.value = '';
        const song = DEMO_SONGS[key];
        if (!song) return;
        playSequence(song.notes, `デモ演奏: ${song.title}`);
        appRoot.focus();
      });

      recListEl.addEventListener('click', (e) => {
        const playEl = e.target.closest('[data-play-rec]');
        if (playEl) {
          const rec = recordings.find((r) => r.id === playEl.dataset.playRec);
          if (rec) playRecordedEvents(rec);
          appRoot.focus();
          return;
        }
        const delEl = e.target.closest('[data-del-rec]');
        if (delEl) {
          recordings = recordings.filter((r) => r.id !== delEl.dataset.delRec);
          storageSet(STORAGE_KEY, recordings);
          renderRecordings();
        }
      });

      // マウス＆マルチタッチ鍵盤操作（グリッサンド対応）
      function resolveKeyMidi(clientX, clientY) {
        const el = document.elementFromPoint(clientX, clientY);
        const keyEl = el ? el.closest('.ypno-wkey, .ypno-bkey') : null;
        if (!keyEl || !kbEl.contains(keyEl)) return null;
        const m = Number(keyEl.dataset.midi);
        return Number.isFinite(m) ? m : null;
      }

      kbEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const midi = resolveKeyMidi(e.clientX, e.clientY);
        if (midi === null) return;
        e.preventDefault();
        try {
          kbEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        activePointers.set(e.pointerId, midi);
        noteOn(midi);
        appRoot.focus();
      });

      kbEl.addEventListener('pointermove', (e) => {
        if (!activePointers.has(e.pointerId)) return;
        const prevMidi = activePointers.get(e.pointerId);
        const nextMidi = resolveKeyMidi(e.clientX, e.clientY);
        if (nextMidi === prevMidi) return;

        if (nextMidi === null) {
          activePointers.delete(e.pointerId);
        } else {
          activePointers.set(e.pointerId, nextMidi);
        }
        if (prevMidi !== null && !isMidiHeldExternally(prevMidi)) {
          noteOff(prevMidi);
        }
        if (nextMidi !== null) {
          noteOn(nextMidi);
        }
      });

      const releasePointer = (e) => {
        if (!activePointers.has(e.pointerId)) return;
        const midi = activePointers.get(e.pointerId);
        activePointers.delete(e.pointerId);
        if (kbEl.hasPointerCapture?.(e.pointerId)) {
          try {
            kbEl.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        if (midi !== null && !isMidiHeldExternally(midi)) {
          noteOff(midi);
        }
      };

      kbEl.addEventListener('pointerup', releasePointer);
      kbEl.addEventListener('pointercancel', releasePointer);
      window.addEventListener('pointerup', releasePointer);
      window.addEventListener('pointercancel', releasePointer);

      // PCキーボード演奏（e.code 優先で Shift+数字キーにも対応）
      const codeMap = new Map(KEY_DEFS.map((k) => [k.code, k.off]));
      const keyCharMap = new Map(KEY_DEFS.map((k) => [k.key, k.off]));

      function resolveKeyBinding(e) {
        if (codeMap.has(e.code)) return { id: e.code, off: codeMap.get(e.code) };
        const low = e.key.toLowerCase();
        if (keyCharMap.has(low)) return { id: `k:${low}`, off: keyCharMap.get(low) };
        return null;
      }

      appRoot.addEventListener('keydown', (e) => {
        if (e.target.matches('input, select, textarea')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Shift') {
          if (!e.repeat && !sustainPedal) {
            sustainPedal = true;
            syncSustainUI();
          }
          return;
        }
        const bind = resolveKeyBinding(e);
        if (!bind || e.repeat || pressedKeys.has(bind.id)) return;
        e.preventDefault();
        const midi = baseMidi() + bind.off;
        pressedKeys.set(bind.id, midi);
        noteOn(midi);
      });

      appRoot.addEventListener('keyup', (e) => {
        if (e.key === 'Shift') {
          if (sustainPedal) {
            sustainPedal = false;
            syncSustainUI();
          }
          return;
        }
        const bind = resolveKeyBinding(e);
        if (!bind || !pressedKeys.has(bind.id)) return;
        const midi = pressedKeys.get(bind.id);
        pressedKeys.delete(bind.id);
        if (!isMidiHeldExternally(midi)) {
          noteOff(midi);
        }
      });

      const handleBlur = () => {
        pressedKeys.clear();
        activePointers.clear();
        if (sustainPedal) {
          sustainPedal = false;
          syncSustainUI();
        }
        releaseAllNotes();
      };

      appRoot.addEventListener('blur', handleBlur);
      window.addEventListener('blur', handleBlur);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          window.removeEventListener('pointerup', releasePointer);
          window.removeEventListener('pointercancel', releasePointer);
          window.removeEventListener('blur', handleBlur);
          stopPlayback();
          stopMetronome();
          if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
        });
      }

      renderKeyboard();
      renderRecordings();
      requestAnimationFrame(() => {
        if (!closed) appRoot.focus();
      });
    },
  });
})();