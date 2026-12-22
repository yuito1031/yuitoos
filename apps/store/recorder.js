/* ===== YuitoOS Store App: Voice Recorder & Wave Studio ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'recorder';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const IDB_NAME = 'yuito_recorder_db';
  const IDB_STORE = 'clips';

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

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yrec-app, .yrec-app * {
        box-sizing: border-box;
      }
      .yrec-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
      }
      .yrec-app [hidden] {
        display: none !important;
      }
      .yrec-btn,
      .yrec-input,
      .yrec-marker-btn,
      .yrec-marker-del {
        font-family: inherit;
      }
      .yrec-btn:focus-visible,
      .yrec-input:focus-visible,
      .yrec-range:focus-visible,
      .yrec-marker-btn:focus-visible,
      .yrec-marker-del:focus-visible,
      .yrec-item:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      /* トップバー */
      .yrec-top {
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
      .yrec-title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .yrec-live-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--text-muted);
        opacity: 0.4;
      }
      .yrec-live-dot.is-rec {
        background: #ef4444;
        opacity: 1;
        box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.25);
        animation: yrec-pulse 1.1s infinite ease-in-out;
      }
      .yrec-live-dot.is-paused {
        background: #f59e0b;
        opacity: 1;
      }
      @keyframes yrec-pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.25); opacity: 0.65; }
      }
      .yrec-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease, opacity 0.12s ease;
      }
      .yrec-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yrec-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .yrec-btn.is-rec {
        border: none;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
      }
      .yrec-btn.is-rec:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yrec-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #6366f1);
        color: #fff;
      }
      .yrec-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yrec-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yrec-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .yrec-btn.is-danger {
        color: #dc2626;
      }
      .yrec-btn.is-danger.is-confirm {
        border-color: transparent;
        background: #ef4444;
        color: #fff;
      }
      .yrec-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 2ペイン本体 */
      .yrec-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      /* 左：録音＆プレイヤー */
      .yrec-studio {
        flex: 1.2;
        min-width: 0;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
      }
      .yrec-vis-card {
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .yrec-vis-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .yrec-timer {
        font-size: 26px;
        font-weight: 900;
        letter-spacing: 0.02em;
      }
      .yrec-canvas-wrap {
        width: 100%;
        height: 124px;
        border-radius: 10px;
        background: rgba(2, 6, 23, 0.55);
        border: 1px solid var(--border);
        overflow: hidden;
        position: relative;
      }
      [data-theme="light"] .yrec-canvas-wrap {
        background: #0f172a;
      }
      .yrec-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .yrec-meter-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .yrec-meter-track {
        flex: 1;
        height: 7px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .yrec-meter-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #10b981 0%, #f59e0b 75%, #ef4444 100%);
        transition: width 0.06s linear;
      }
      /* 録音コントロール */
      .yrec-controls {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
        padding: 2px 0;
      }
      .yrec-rec-big {
        min-width: 124px;
        padding: 8px 16px;
        border-radius: 999px;
        font-size: 12.5px;
      }
      /* 再生＆詳細カード */
      .yrec-player-card {
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        padding: 11px 13px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yrec-clip-title-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .yrec-input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 8px;
        font-size: 12px;
        outline: none;
      }
      .yrec-input:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .yrec-input:focus {
        border-color: var(--accent-cyan, #0ea5e9);
      }
      .yrec-seek-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .yrec-range {
        flex: 1;
        accent-color: #ef4444;
        cursor: pointer;
      }
      .yrec-range:disabled {
        cursor: default;
      }
      .yrec-play-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yrec-mark-editor {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .yrec-markers {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .yrec-marker-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 2px 6px 2px 9px;
        font-size: 10.5px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yrec-marker-chip:hover {
        background: var(--hover);
        border-color: #ef4444;
      }
      .yrec-marker-btn {
        border: none;
        background: none;
        color: inherit;
        padding: 1px 0;
        font-size: inherit;
        font-weight: inherit;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .yrec-marker-del {
        border: none;
        background: none;
        color: var(--text-muted);
        padding: 0 3px;
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        border-radius: 999px;
      }
      .yrec-marker-del:hover {
        color: #ef4444;
      }
      /* 右：録音一覧 */
      .yrec-list-pane {
        width: 268px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-left: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      @container (max-width: 680px) {
        .yrec-body {
          flex-direction: column;
        }
        .yrec-list-pane {
          width: 100%;
          height: 185px;
          border-left: none;
          border-top: 1px solid var(--border);
        }
      }
      @media (max-width: 680px) {
        .yrec-body {
          flex-direction: column;
        }
        .yrec-list-pane {
          width: 100%;
          height: 185px;
          border-left: none;
          border-top: 1px solid var(--border);
        }
      }
      .yrec-list-head {
        padding: 9px 11px;
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
      }
      .yrec-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .yrec-item {
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .yrec-item:hover {
        background: var(--hover);
      }
      .yrec-item.is-active {
        border-color: #ef4444;
        background: rgba(239, 68, 68, 0.12);
      }
      .yrec-item-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .yrec-item-name {
        font-weight: 800;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yrec-item-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10px;
        color: var(--text-muted);
      }
      .yrec-empty {
        padding: 24px 12px;
        text-align: center;
        color: var(--text-muted);
        font-size: 11.5px;
        line-height: 1.6;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== IndexedDB ヘルパー（接続キャッシュ付き） =====
  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
    return dbPromise;
  }

  function sanitizeClip(raw) {
    if (!raw || typeof raw.id !== 'string' || !(raw.blob instanceof Blob)) return null;
    const markers = Array.isArray(raw.markers)
      ? raw.markers
          .filter((m) => m && Number.isFinite(Number(m.sec)) && Number(m.sec) >= 0)
          .map((m, idx) => ({
            sec: Number(Number(m.sec).toFixed(1)),
            label: typeof m.label === 'string' && m.label.trim() ? m.label.trim().slice(0, 40) : `ポイント ${idx + 1}`,
          }))
      : [];
    return {
      id: raw.id,
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 60) : '無題の録音',
      createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now(),
      duration: Number.isFinite(Number(raw.duration)) && Number(raw.duration) > 0 ? Number(raw.duration) : 0.1,
      mime: typeof raw.mime === 'string' ? raw.mime : raw.blob.type || 'audio/webm',
      markers,
      blob: raw.blob,
    };
  }

  async function dbGetAll() {
    try {
      const db = await openDb();
      const rows = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      return rows.map(sanitizeClip).filter(Boolean);
    } catch {
      return [];
    }
  }

  async function dbPut(record) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch {
      return false;
    }
  }

  async function dbDelete(id) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch {
      return false;
    }
  }

  function fmtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    const d = Math.floor((s - Math.floor(s)) * 10);
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}.${d}`;
  }

  function fmtShortTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function fmtBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function sanitizeFilename(name) {
    const cleaned = String(name || '')
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim();
    return cleaned || 'recording';
  }

  function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (const m of candidates) {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  // AudioBuffer -> 16bit PCM WAV Blob
  function encodeWav(audioBuffer) {
    const numCh = Math.min(2, audioBuffer.numberOfChannels || 1);
    const sampleRate = audioBuffer.sampleRate;
    const len = audioBuffer.length;
    const blockAlign = numCh * 2;
    const byteRate = sampleRate * blockAlign;
    const dataSize = len * blockAlign;
    const buf = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buf);

    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    const channels = [];
    for (let ch = 0; ch < numCh; ch++) channels.push(audioBuffer.getChannelData(ch));

    let offset = 44;
    for (let i = 0; i < len; i++) {
      for (let ch = 0; ch < numCh; ch++) {
        const sample = clamp(channels[ch][i], -1, 1);
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  // マイク無し環境用のテスト音声（5秒のコードアルペジオ WAV）を生成
  function generateDemoWavBlob() {
    const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineAC) return Promise.reject(new Error('OfflineAudioContext unavailable'));
    const sampleRate = 44100;
    const duration = 5;
    const len = sampleRate * duration;
    const ctx = new OfflineAC(1, len, sampleRate);
    const freqs = [261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63];

    freqs.forEach((f, idx) => {
      const t0 = idx * 0.58;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.28, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    });

    return ctx.startRendering().then((buf) => ({
      blob: encodeWav(buf),
      duration,
    }));
  }

  OS.registerApp({
    id: APP_ID,
    title: 'ボイスレコーダー',
    description: 'リアルタイム波形表示・録音マーカー・速度変更・WAV書き出しに対応した録音スタジオ',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>',
    accent: 'linear-gradient(135deg, #ef4444, #f97316)',
    width: 840,
    height: 580,
    minWidth: 520,
    minHeight: 420,
    order: 330,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let clips = [];
      let activeClipId = null;
      let visMode = 'wave'; // 'wave' | 'bars'

      // 録音ステート
      let recStatus = 'idle'; // 'idle' | 'requesting' | 'recording' | 'paused'
      let mediaRecorder = null;
      let micStream = null;
      let recChunks = [];
      let recMarkers = [];
      let recAccumulatedMs = 0;
      let recSegmentStart = 0;

      // AudioContext & 分離された Analyser（ハウリング防止）
      let audioCtx = null;
      let micAnalyser = null;
      let playAnalyser = null;
      let micSource = null;
      let playSource = null;
      let timeBuf = null;
      let freqBuf = null;
      let rafId = null;

      // 再生用 Audio 要素
      const audioEl = new Audio();
      audioEl.preload = 'metadata';
      let currentObjUrl = null;
      let playbackRate = 1;
      let isSeeking = false;
      let pendingMarkSec = null;
      let delConfirmTimer = null;
      const tempObjectUrls = new Set();

      body.innerHTML = `
        <div class="yrec-app">
          <header class="yrec-top">
            <div class="yrec-title-wrap">
              <span class="yrec-live-dot" id="yrec-dot"></span>
              <strong style="font-size:13px" id="yrec-status-lbl">待機中</strong>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <button type="button" class="yrec-btn is-active" data-vis="wave" aria-pressed="true">〜 波形</button>
              <button type="button" class="yrec-btn" data-vis="bars" aria-pressed="false">ılıl スペクトラム</button>
              <button type="button" class="yrec-btn" id="yrec-demo-btn" title="マイク無しでテスト音声を作成">🎹 テスト音声作成</button>
            </div>
          </header>

          <div class="yrec-body">
            <section class="yrec-studio">
              <div class="yrec-vis-card">
                <div class="yrec-vis-head">
                  <div class="yrec-timer yrec-mono" id="yrec-timer">00:00.0</div>
                  <span style="font-size:11px;color:var(--text-muted)" id="yrec-mode-hint">マイクボタンを押して録音開始</span>
                </div>
                <div class="yrec-canvas-wrap">
                  <canvas class="yrec-canvas" id="yrec-canvas"></canvas>
                </div>
                <div class="yrec-meter-row">
                  <span>入力/出力レベル</span>
                  <div class="yrec-meter-track"><div class="yrec-meter-fill" id="yrec-meter"></div></div>
                  <span class="yrec-mono" id="yrec-db" style="min-width:46px;text-align:right">-∞ dB</span>
                </div>
                <div class="yrec-controls">
                  <button type="button" class="yrec-btn is-rec yrec-rec-big" id="yrec-rec-btn">● 録音開始</button>
                  <button type="button" class="yrec-btn" id="yrec-pause-btn" disabled>⏸ 一時停止</button>
                  <button type="button" class="yrec-btn" id="yrec-stop-btn" disabled>■ 停止して保存</button>
                  <button type="button" class="yrec-btn" id="yrec-mark-btn" disabled title="現在の秒数にマーカーを打刻">🔖 マーカー</button>
                </div>
              </div>

              <div class="yrec-player-card" id="yrec-player-card">
                <div class="yrec-clip-title-row">
                  <input type="text" class="yrec-input" id="yrec-clip-title" placeholder="録音クリップを選択してください" disabled maxlength="60" aria-label="クリップのタイトル" />
                  <button type="button" class="yrec-btn" id="yrec-dl-raw" disabled title="元の形式で保存">保存</button>
                  <button type="button" class="yrec-btn is-primary" id="yrec-dl-wav" disabled title="WAV形式に変換して保存">WAV出力</button>
                </div>

                <div class="yrec-seek-row">
                  <span class="yrec-mono" id="yrec-cur-t" style="font-size:11px;min-width:40px">00:00</span>
                  <input type="range" class="yrec-range" id="yrec-seek" min="0" max="1000" value="0" disabled aria-label="再生位置シークバー" />
                  <span class="yrec-mono" id="yrec-dur-t" style="font-size:11px;min-width:40px;text-align:right">00:00</span>
                </div>

                <div class="yrec-play-bar">
                  <div style="display:flex;align-items:center;gap:5px">
                    <button type="button" class="yrec-btn" id="yrec-back5" disabled aria-label="5秒戻す">-5秒</button>
                    <button type="button" class="yrec-btn is-primary" id="yrec-play-btn" disabled style="min-width:86px">▶ 再生</button>
                    <button type="button" class="yrec-btn" id="yrec-fwd5" disabled aria-label="5秒進める">+5秒</button>
                    <button type="button" class="yrec-btn" id="yrec-add-play-mark" disabled title="現在の再生位置にマーカー追加" aria-label="現在の再生位置にマーカー追加">🔖</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px">
                    <button type="button" class="yrec-btn yrec-mono" id="yrec-rate-btn" disabled title="再生速度切替">1.0x</button>
                    <button type="button" class="yrec-btn is-danger" id="yrec-del-clip" disabled>削除</button>
                  </div>
                </div>

                <div class="yrec-mark-editor" id="yrec-mark-editor" hidden>
                  <span class="yrec-mono" id="yrec-mark-sec-lbl" style="font-size:11px;color:#f97316;font-weight:700">00:00</span>
                  <input type="text" class="yrec-input" id="yrec-mark-input" maxlength="40" placeholder="マーカー名を入力..." aria-label="マーカーのラベル" />
                  <button type="button" class="yrec-btn is-primary" id="yrec-mark-save">追加</button>
                  <button type="button" class="yrec-btn" id="yrec-mark-cancel">✕</button>
                </div>

                <div>
                  <div style="font-size:10.5px;font-weight:800;color:var(--text-muted);margin-bottom:5px">🔖 タイムスタンプマーカー（クリックでジャンプ）</div>
                  <div class="yrec-markers" id="yrec-markers">
                    <span style="font-size:11px;color:var(--text-muted)">マーカーはまだありません</span>
                  </div>
                </div>
              </div>
            </section>

            <aside class="yrec-list-pane">
              <div class="yrec-list-head">
                <span>録音ライブラリ</span>
                <span class="yrec-mono" id="yrec-clip-count">0 件</span>
              </div>
              <div class="yrec-list" id="yrec-list"></div>
            </aside>
          </div>
        </div>
      `;

      const dotEl = body.querySelector('#yrec-dot');
      const statusLblEl = body.querySelector('#yrec-status-lbl');
      const timerEl = body.querySelector('#yrec-timer');
      const modeHintEl = body.querySelector('#yrec-mode-hint');
      const canvasEl = body.querySelector('#yrec-canvas');
      const canvasCtx = canvasEl.getContext('2d');
      const meterEl = body.querySelector('#yrec-meter');
      const dbEl = body.querySelector('#yrec-db');
      const demoBtn = body.querySelector('#yrec-demo-btn');
      const recBtn = body.querySelector('#yrec-rec-btn');
      const pauseBtn = body.querySelector('#yrec-pause-btn');
      const stopBtn = body.querySelector('#yrec-stop-btn');
      const markBtn = body.querySelector('#yrec-mark-btn');
      const clipTitleEl = body.querySelector('#yrec-clip-title');
      const dlRawBtn = body.querySelector('#yrec-dl-raw');
      const dlWavBtn = body.querySelector('#yrec-dl-wav');
      const curTEl = body.querySelector('#yrec-cur-t');
      const durTEl = body.querySelector('#yrec-dur-t');
      const seekEl = body.querySelector('#yrec-seek');
      const back5Btn = body.querySelector('#yrec-back5');
      const playBtn = body.querySelector('#yrec-play-btn');
      const fwd5Btn = body.querySelector('#yrec-fwd5');
      const addPlayMarkBtn = body.querySelector('#yrec-add-play-mark');
      const markEditorEl = body.querySelector('#yrec-mark-editor');
      const markSecLblEl = body.querySelector('#yrec-mark-sec-lbl');
      const markInputEl = body.querySelector('#yrec-mark-input');
      const markSaveBtn = body.querySelector('#yrec-mark-save');
      const markCancelBtn = body.querySelector('#yrec-mark-cancel');
      const rateBtn = body.querySelector('#yrec-rate-btn');
      const delClipBtn = body.querySelector('#yrec-del-clip');
      const markersEl = body.querySelector('#yrec-markers');
      const clipCountEl = body.querySelector('#yrec-clip-count');
      const listEl = body.querySelector('#yrec-list');

      const getActiveClip = () => clips.find((c) => c.id === activeClipId) || null;
      const getRecElapsedMs = () =>
        recStatus === 'recording' ? recAccumulatedMs + (performance.now() - recSegmentStart) : recAccumulatedMs;

      function getEffectiveDuration(clip) {
        if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) return audioEl.duration;
        return clip && clip.duration > 0 ? clip.duration : 0;
      }

      function ensureAudioContext() {
        if (closed) return false;
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return false;
          try {
            audioCtx = new AC();
            micAnalyser = audioCtx.createAnalyser();
            micAnalyser.fftSize = 1024;
            micAnalyser.smoothingTimeConstant = 0.8;

            playAnalyser = audioCtx.createAnalyser();
            playAnalyser.fftSize = 1024;
            playAnalyser.smoothingTimeConstant = 0.8;

            timeBuf = new Uint8Array(micAnalyser.fftSize);
            freqBuf = new Uint8Array(micAnalyser.frequencyBinCount);
          } catch {
            audioCtx = null;
            return false;
          }
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return true;
      }

      function attachPlaybackAnalyser() {
        if (!ensureAudioContext()) return;
        if (!playSource) {
          try {
            playSource = audioCtx.createMediaElementSource(audioEl);
            playSource.connect(playAnalyser);
            playAnalyser.connect(audioCtx.destination);
          } catch {
            // 接続済み等
          }
        }
      }

      function resetDeleteConfirm() {
        if (delConfirmTimer !== null) {
          clearTimeout(delConfirmTimer);
          delConfirmTimer = null;
        }
        delClipBtn.classList.remove('is-confirm');
        delClipBtn.textContent = '削除';
      }

      function closeMarkerEditor() {
        pendingMarkSec = null;
        markEditorEl.hidden = true;
        markInputEl.value = '';
      }

      function triggerDownloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        tempObjectUrls.add(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => {
          URL.revokeObjectURL(url);
          tempObjectUrls.delete(url);
        }, 1200);
      }

      // ===== 波形＆メーター描画ループ =====
      function drawVisualizer() {
        if (closed) return;
        rafId = requestAnimationFrame(drawVisualizer);

        if (recStatus === 'recording') {
          timerEl.textContent = fmtTime(getRecElapsedMs() / 1000);
        }

        if (!canvasCtx) return;
        const rect = canvasEl.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
          canvasEl.width = targetW;
          canvasEl.height = targetH;
        }

        canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = rect.width;
        const h = rect.height;

        canvasCtx.clearRect(0, 0, w, h);

        canvasCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        canvasCtx.lineWidth = 1;
        canvasCtx.beginPath();
        canvasCtx.moveTo(0, h / 2);
        canvasCtx.lineTo(w, h / 2);
        canvasCtx.stroke();

        const activeAnalyser =
          recStatus === 'recording'
            ? micAnalyser
            : !audioEl.paused && !audioEl.ended
              ? playAnalyser
              : null;

        if (!activeAnalyser || !timeBuf || !freqBuf) {
          meterEl.style.width = '0%';
          dbEl.textContent = '-∞ dB';
          canvasCtx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
          canvasCtx.lineWidth = 2;
          canvasCtx.beginPath();
          canvasCtx.moveTo(0, h / 2);
          canvasCtx.lineTo(w, h / 2);
          canvasCtx.stroke();
          return;
        }

        activeAnalyser.getByteTimeDomainData(timeBuf);

        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) {
          const v = (timeBuf[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / timeBuf.length);
        const pct = clamp(Math.round(rms * 240), 0, 100);
        meterEl.style.width = `${pct}%`;
        const db = rms > 0.0001 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;
        dbEl.textContent = rms > 0.0001 ? `${db} dB` : '-∞ dB';

        if (visMode === 'bars') {
          activeAnalyser.getByteFrequencyData(freqBuf);
          const barCount = 48;
          const step = Math.max(1, Math.floor((freqBuf.length * 0.65) / barCount));
          const gap = 3;
          const bw = Math.max(2, (w - gap * (barCount - 1)) / barCount);
          const grad = canvasCtx.createLinearGradient(0, h, 0, 0);
          grad.addColorStop(0, '#0ea5e9');
          grad.addColorStop(0.6, '#f97316');
          grad.addColorStop(1, '#ef4444');
          canvasCtx.fillStyle = grad;

          for (let i = 0; i < barCount; i++) {
            const val = freqBuf[i * step] / 255;
            const bh = Math.max(3, val * (h - 14));
            canvasCtx.fillRect(i * (bw + gap), h - bh - 4, bw, bh);
          }
        } else {
          const grad = canvasCtx.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, recStatus === 'recording' ? '#ef4444' : '#0ea5e9');
          grad.addColorStop(0.5, recStatus === 'recording' ? '#f97316' : '#8b5cf6');
          grad.addColorStop(1, '#ec4899');
          canvasCtx.strokeStyle = grad;
          canvasCtx.lineWidth = 2.4;
          canvasCtx.beginPath();
          const slice = w / timeBuf.length;
          for (let i = 0; i < timeBuf.length; i++) {
            const y = (timeBuf[i] / 255) * h;
            if (i === 0) canvasCtx.moveTo(0, y);
            else canvasCtx.lineTo(i * slice, y);
          }
          canvasCtx.stroke();
        }
      }

      // ===== UI レンダリング =====
      function updateRecControls() {
        dotEl.classList.toggle('is-rec', recStatus === 'recording');
        dotEl.classList.toggle('is-paused', recStatus === 'paused');

        if (recStatus === 'requesting') {
          statusLblEl.textContent = 'マイク準備中...';
          modeHintEl.textContent = 'マイクへのアクセス許可を確認しています';
          recBtn.disabled = true;
          pauseBtn.disabled = true;
          stopBtn.disabled = true;
          markBtn.disabled = true;
        } else if (recStatus === 'recording') {
          statusLblEl.textContent = '録音中...';
          modeHintEl.textContent = `マーカー: ${recMarkers.length}件`;
          recBtn.disabled = true;
          pauseBtn.disabled = false;
          pauseBtn.textContent = '⏸ 一時停止';
          stopBtn.disabled = false;
          markBtn.disabled = false;
        } else if (recStatus === 'paused') {
          statusLblEl.textContent = '一時停止中';
          recBtn.disabled = true;
          pauseBtn.disabled = false;
          pauseBtn.textContent = '▶ 再開';
          stopBtn.disabled = false;
          markBtn.disabled = false;
        } else {
          statusLblEl.textContent = !audioEl.paused && !audioEl.ended ? '再生中' : '待機中';
          modeHintEl.textContent = 'マイクボタンを押して録音開始';
          recBtn.disabled = false;
          pauseBtn.disabled = true;
          pauseBtn.textContent = '⏸ 一時停止';
          stopBtn.disabled = true;
          markBtn.disabled = true;
        }
      }

      function renderMarkers(clip) {
        const list = (clip && clip.markers) || [];
        if (list.length === 0) {
          markersEl.innerHTML =
            '<span style="font-size:11px;color:var(--text-muted)">マーカーはまだありません（録音中や再生中に 🔖 で追加）</span>';
          return;
        }
        markersEl.innerHTML = list
          .map(
            (m, idx) => `
            <span class="yrec-marker-chip">
              <button type="button" class="yrec-marker-btn" data-jump-sec="${m.sec}" title="クリックで再生位置を移動">
                <span class="yrec-mono" style="color:#f97316">${fmtShortTime(m.sec)}</span>
                <span>${esc(m.label || `ポイント ${idx + 1}`)}</span>
              </button>
              <button type="button" class="yrec-marker-del" data-del-mark="${idx}" title="マーカーを削除" aria-label="マーカーを削除">✕</button>
            </span>
          `
          )
          .join('');
      }

      function renderList() {
        clipCountEl.textContent = `${clips.length} 件`;
        if (clips.length === 0) {
          listEl.innerHTML =
            '<div class="yrec-empty">まだ録音がありません。<br>「● 録音開始」または右上の「🎹 テスト音声作成」を試してみましょう！</div>';
          return;
        }
        listEl.innerHTML = clips
          .map((c) => {
            const dt = new Date(c.createdAt).toLocaleString('ja-JP', {
              month: 'numeric',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });
            return `
              <div class="yrec-item${c.id === activeClipId ? ' is-active' : ''}" data-clip-id="${esc(c.id)}" tabindex="0" role="button" aria-pressed="${
                c.id === activeClipId ? 'true' : 'false'
              }">
                <div class="yrec-item-top">
                  <span class="yrec-item-name">${esc(c.title)}</span>
                  <span class="yrec-mono" style="font-size:11px;font-weight:700">${fmtShortTime(c.duration)}</span>
                </div>
                <div class="yrec-item-meta">
                  <span>${esc(dt)}</span>
                  <span>${fmtBytes((c.blob && c.blob.size) || 0)}${c.markers && c.markers.length ? ` ・ 🔖${c.markers.length}` : ''}</span>
                </div>
              </div>
            `;
          })
          .join('');
      }

      function selectClip(id, autoPlay = false) {
        activeClipId = id;
        const clip = getActiveClip();
        resetDeleteConfirm();
        closeMarkerEditor();

        audioEl.pause();
        if (currentObjUrl) {
          URL.revokeObjectURL(currentObjUrl);
          currentObjUrl = null;
        }

        const hasClip = Boolean(clip);
        clipTitleEl.disabled = !hasClip;
        dlRawBtn.disabled = !hasClip;
        dlWavBtn.disabled = !hasClip;
        seekEl.disabled = !hasClip;
        back5Btn.disabled = !hasClip;
        playBtn.disabled = !hasClip;
        fwd5Btn.disabled = !hasClip;
        addPlayMarkBtn.disabled = !hasClip;
        rateBtn.disabled = !hasClip;
        delClipBtn.disabled = !hasClip;

        if (recStatus === 'idle') {
          timerEl.textContent = fmtTime(0);
        }

        if (!clip) {
          audioEl.removeAttribute('src');
          audioEl.load();
          clipTitleEl.value = '';
          curTEl.textContent = '00:00';
          durTEl.textContent = '00:00';
          seekEl.value = '0';
          playBtn.textContent = '▶ 再生';
          renderMarkers(null);
          renderList();
          updateRecControls();
          return;
        }

        clipTitleEl.value = clip.title;
        curTEl.textContent = '00:00';
        durTEl.textContent = fmtShortTime(clip.duration);
        seekEl.value = '0';
        playBtn.textContent = '▶ 再生';

        currentObjUrl = URL.createObjectURL(clip.blob);
        audioEl.src = currentObjUrl;
        audioEl.playbackRate = playbackRate;
        renderMarkers(clip);
        renderList();
        updateRecControls();

        if (autoPlay && recStatus === 'idle') {
          attachPlaybackAnalyser();
          audioEl.play().catch(() => {});
        }
      }

      // ===== 録音処理 =====
      function releaseMic() {
        if (micSource) {
          try {
            micSource.disconnect();
          } catch {
            // ignore
          }
          micSource = null;
        }
        if (micStream) {
          micStream.getTracks().forEach((t) => t.stop());
          micStream = null;
        }
      }

      async function startRecording() {
        if (recStatus !== 'idle' || closed) return;
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
          notifySafe('マイク録音に非対応の環境です', '右上の「テスト音声作成」でお試しください');
          return;
        }
        audioEl.pause();
        recStatus = 'requesting';
        updateRecControls();

        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
          if (!closed) {
            recStatus = 'idle';
            updateRecControls();
            notifySafe('マイクにアクセスできません', 'ブラウザのマイク許可を確認するか「テスト音声作成」をお試しください');
          }
          return;
        }

        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        micStream = stream;
        if (ensureAudioContext()) {
          try {
            micSource = audioCtx.createMediaStreamSource(micStream);
            micSource.connect(micAnalyser);
          } catch {
            micSource = null;
          }
        }

        const mime = pickRecorderMime();
        recChunks = [];
        recMarkers = [];
        recAccumulatedMs = 0;
        recSegmentStart = performance.now();
        timerEl.textContent = fmtTime(0);

        try {
          mediaRecorder = mime ? new MediaRecorder(micStream, { mimeType: mime }) : new MediaRecorder(micStream);
        } catch {
          releaseMic();
          recStatus = 'idle';
          updateRecControls();
          notifySafe('録音を開始できませんでした', 'このブラウザでは録音の初期化に失敗しました');
          return;
        }

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) recChunks.push(e.data);
        };
        mediaRecorder.onstop = async () => {
          const finalMime = (mediaRecorder && mediaRecorder.mimeType) || mime || 'audio/webm';
          const duration = Math.max(0.1, recAccumulatedMs / 1000);
          const chunks = recChunks;
          const markers = [...recMarkers];
          releaseMic();
          mediaRecorder = null;
          recStatus = 'idle';
          if (closed) return;
          updateRecControls();

          const blob = new Blob(chunks, { type: finalMime });
          if (blob.size === 0) {
            notifySafe('録音データが空でした', 'もう一度録音をお試しください');
            return;
          }

          const now = new Date();
          const clip = {
            id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            title: `録音 ${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(
              now.getMinutes()
            ).padStart(2, '0')}`,
            createdAt: Date.now(),
            duration,
            mime: finalMime,
            markers,
            blob,
          };
          clips.unshift(clip);
          const saved = await dbPut(clip);
          if (closed) return;
          selectClip(clip.id);
          if (saved) {
            notifySafe('録音を保存しました', `${clip.title}（${fmtShortTime(duration)}）`);
          } else {
            notifySafe('一時保存しました（DB書込不可）', '必要な場合は「保存」または「WAV出力」で書き出してください');
          }
        };

        mediaRecorder.start(250);
        recStatus = 'recording';
        updateRecControls();
      }

      // ===== イベント =====
      body.querySelectorAll('[data-vis]').forEach((btn) => {
        btn.addEventListener('click', () => {
          visMode = btn.dataset.vis;
          body.querySelectorAll('[data-vis]').forEach((b) => {
            const active = b.dataset.vis === visMode;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });

      recBtn.addEventListener('click', startRecording);

      pauseBtn.addEventListener('click', () => {
        if (!mediaRecorder) return;
        try {
          if (recStatus === 'recording' && mediaRecorder.state === 'recording') {
            recAccumulatedMs += performance.now() - recSegmentStart;
            mediaRecorder.pause();
            recStatus = 'paused';
            timerEl.textContent = fmtTime(recAccumulatedMs / 1000);
          } else if (recStatus === 'paused' && mediaRecorder.state === 'paused') {
            mediaRecorder.resume();
            recSegmentStart = performance.now();
            recStatus = 'recording';
          }
        } catch {
          notifySafe('一時停止に非対応の環境です', '停止して保存をご利用ください');
        }
        updateRecControls();
      });

      stopBtn.addEventListener('click', () => {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          if (recStatus === 'recording') {
            recAccumulatedMs += performance.now() - recSegmentStart;
          }
          mediaRecorder.stop();
        }
      });

      markBtn.addEventListener('click', () => {
        if (recStatus !== 'recording' && recStatus !== 'paused') return;
        const sec = Number((getRecElapsedMs() / 1000).toFixed(1));
        recMarkers.push({ sec, label: `メモ ${recMarkers.length + 1}` });
        modeHintEl.textContent = `マーカー: ${recMarkers.length}件（${fmtShortTime(sec)} に追加）`;
      });

      demoBtn.addEventListener('click', async () => {
        if (demoBtn.disabled) return;
        demoBtn.disabled = true;
        try {
          const { blob, duration } = await generateDemoWavBlob();
          if (closed) return;
          const clip = {
            id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            title: 'テスト音声（シンセ和音）',
            createdAt: Date.now(),
            duration,
            mime: 'audio/wav',
            markers: [
              { sec: 0.6, label: '立ち上がり' },
              { sec: 2.3, label: '高音ピーク' },
            ],
            blob,
          };
          clips.unshift(clip);
          await dbPut(clip);
          if (closed) return;
          selectClip(clip.id, recStatus === 'idle');
          notifySafe('テスト音声を作成しました', '再生と波形表示を確認できます');
        } catch {
          if (!closed) notifySafe('テスト音声の作成に失敗しました', '');
        } finally {
          if (!closed) demoBtn.disabled = false;
        }
      });

      // プレイヤーイベント
      playBtn.addEventListener('click', () => {
        if (!getActiveClip()) return;
        if (recStatus !== 'idle') {
          notifySafe('録音中は再生できません', '録音を停止してから再生してください');
          return;
        }
        attachPlaybackAnalyser();
        if (audioEl.paused) {
          audioEl.play().catch(() => {});
        } else {
          audioEl.pause();
        }
      });

      audioEl.addEventListener('play', () => {
        playBtn.textContent = '⏸ 一時停止';
        updateRecControls();
      });
      audioEl.addEventListener('pause', () => {
        playBtn.textContent = '▶ 再生';
        updateRecControls();
      });
      audioEl.addEventListener('ended', () => {
        playBtn.textContent = '▶ 再生';
        seekEl.value = '1000';
        const dur = getEffectiveDuration(getActiveClip());
        if (dur > 0) curTEl.textContent = fmtShortTime(dur);
        updateRecControls();
      });
      audioEl.addEventListener('loadedmetadata', () => {
        const dur = getEffectiveDuration(getActiveClip());
        if (dur > 0) durTEl.textContent = fmtShortTime(dur);
      });
      audioEl.addEventListener('timeupdate', () => {
        const clip = getActiveClip();
        const dur = getEffectiveDuration(clip) || 1;
        curTEl.textContent = fmtShortTime(audioEl.currentTime);
        durTEl.textContent = fmtShortTime(dur);
        if (!isSeeking) {
          seekEl.value = String(Math.round(clamp(audioEl.currentTime / dur, 0, 1) * 1000));
        }
        if (recStatus === 'idle') {
          timerEl.textContent = fmtTime(audioEl.currentTime);
        }
      });

      seekEl.addEventListener('pointerdown', () => {
        isSeeking = true;
      });
      const finishSeek = () => {
        isSeeking = false;
      };
      seekEl.addEventListener('pointerup', finishSeek);
      seekEl.addEventListener('pointercancel', finishSeek);
      seekEl.addEventListener('change', finishSeek);
      seekEl.addEventListener('input', () => {
        const dur = getEffectiveDuration(getActiveClip());
        if (dur > 0) {
          const nextSec = (Number(seekEl.value) / 1000) * dur;
          audioEl.currentTime = nextSec;
          curTEl.textContent = fmtShortTime(nextSec);
          if (recStatus === 'idle') timerEl.textContent = fmtTime(nextSec);
        }
      });

      back5Btn.addEventListener('click', () => {
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 5);
      });
      fwd5Btn.addEventListener('click', () => {
        const dur = getEffectiveDuration(getActiveClip());
        const target = audioEl.currentTime + 5;
        audioEl.currentTime = dur > 0 ? Math.min(dur, target) : target;
      });

      // インラインマーカー追加（window.prompt 不使用）
      addPlayMarkBtn.addEventListener('click', () => {
        const clip = getActiveClip();
        if (!clip) return;
        pendingMarkSec = Number((audioEl.currentTime || 0).toFixed(1));
        markSecLblEl.textContent = fmtShortTime(pendingMarkSec);
        markInputEl.value = `ポイント ${(clip.markers ? clip.markers.length : 0) + 1}`;
        markEditorEl.hidden = false;
        markInputEl.focus();
        markInputEl.select();
      });

      async function commitMarkerEditor() {
        const clip = getActiveClip();
        if (!clip || pendingMarkSec === null) {
          closeMarkerEditor();
          return;
        }
        const label = markInputEl.value.trim() || `ポイント ${(clip.markers ? clip.markers.length : 0) + 1}`;
        clip.markers = clip.markers || [];
        clip.markers.push({ sec: pendingMarkSec, label });
        clip.markers.sort((a, b) => a.sec - b.sec);
        closeMarkerEditor();
        await dbPut(clip);
        if (closed) return;
        renderMarkers(clip);
        renderList();
      }

      markSaveBtn.addEventListener('click', commitMarkerEditor);
      markCancelBtn.addEventListener('click', closeMarkerEditor);
      markInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitMarkerEditor();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeMarkerEditor();
        }
      });

      const RATES = [0.75, 1, 1.25, 1.5, 2];
      rateBtn.addEventListener('click', () => {
        const idx = RATES.indexOf(playbackRate);
        playbackRate = RATES[(idx + 1) % RATES.length];
        audioEl.playbackRate = playbackRate;
        rateBtn.textContent = `${Number.isInteger(playbackRate) ? playbackRate.toFixed(1) : playbackRate}x`;
      });

      clipTitleEl.addEventListener('change', async () => {
        const clip = getActiveClip();
        if (!clip) return;
        const next = clipTitleEl.value.trim();
        if (next) {
          clip.title = next;
          await dbPut(clip);
          if (!closed) renderList();
        } else {
          clipTitleEl.value = clip.title;
        }
      });

      markersEl.addEventListener('click', async (e) => {
        const delBtn = e.target.closest('[data-del-mark]');
        if (delBtn) {
          const clip = getActiveClip();
          if (!clip || !Array.isArray(clip.markers)) return;
          const idx = Number(delBtn.dataset.delMark);
          if (Number.isInteger(idx) && idx >= 0 && idx < clip.markers.length) {
            clip.markers.splice(idx, 1);
            await dbPut(clip);
            if (!closed) {
              renderMarkers(clip);
              renderList();
            }
          }
          return;
        }

        const jumpBtn = e.target.closest('[data-jump-sec]');
        if (!jumpBtn || !getActiveClip()) return;
        if (recStatus !== 'idle') {
          notifySafe('録音中は再生できません', '録音を停止してからお試しください');
          return;
        }
        attachPlaybackAnalyser();
        audioEl.currentTime = Number(jumpBtn.dataset.jumpSec) || 0;
        audioEl.play().catch(() => {});
      });

      dlRawBtn.addEventListener('click', () => {
        const clip = getActiveClip();
        if (!clip) return;
        const mime = clip.mime || '';
        const ext = mime.includes('wav')
          ? 'wav'
          : mime.includes('mp4')
            ? 'm4a'
            : mime.includes('ogg')
              ? 'ogg'
              : 'webm';
        const filename = `${sanitizeFilename(clip.title)}.${ext}`;
        triggerDownloadBlob(clip.blob, filename);
        notifySafe('音声ファイルを保存しました', filename);
      });

      dlWavBtn.addEventListener('click', async () => {
        const clip = getActiveClip();
        if (!clip || dlWavBtn.disabled) return;
        dlWavBtn.disabled = true;
        const origLabel = dlWavBtn.textContent;
        dlWavBtn.textContent = '変換中...';
        try {
          let wavBlob = clip.blob;
          if (!(clip.mime || '').includes('wav')) {
            if (!ensureAudioContext()) throw new Error('AudioContext unavailable');
            const arr = await clip.blob.arrayBuffer();
            const decoded = await audioCtx.decodeAudioData(arr.slice(0));
            wavBlob = encodeWav(decoded);
          }
          if (closed) return;
          const filename = `${sanitizeFilename(clip.title)}.wav`;
          triggerDownloadBlob(wavBlob, filename);
          notifySafe('WAVファイルを書き出しました', filename);
        } catch {
          if (!closed) {
            notifySafe('WAV変換に失敗しました', '「保存」から元の形式でダウンロードできます');
          }
        } finally {
          if (!closed) {
            dlWavBtn.textContent = origLabel;
            dlWavBtn.disabled = !getActiveClip();
          }
        }
      });

      // 2段階削除確認（window.confirm 不使用）
      delClipBtn.addEventListener('click', async () => {
        const clip = getActiveClip();
        if (!clip) return;
        if (!delClipBtn.classList.contains('is-confirm')) {
          delClipBtn.classList.add('is-confirm');
          delClipBtn.textContent = '本当に削除？';
          delConfirmTimer = setTimeout(() => {
            if (!closed) resetDeleteConfirm();
          }, 3000);
          return;
        }
        resetDeleteConfirm();
        clips = clips.filter((c) => c.id !== clip.id);
        await dbDelete(clip.id);
        if (closed) return;
        selectClip(clips[0] ? clips[0].id : null);
        notifySafe('録音を削除しました', clip.title);
      });

      listEl.addEventListener('click', (e) => {
        const item = e.target.closest('[data-clip-id]');
        if (item) selectClip(item.dataset.clipId);
      });

      listEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const item = e.target.closest('[data-clip-id]');
        if (!item) return;
        e.preventDefault();
        selectClip(item.dataset.clipId);
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          resetDeleteConfirm();
          if (rafId) cancelAnimationFrame(rafId);
          if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            try {
              mediaRecorder.onstop = null;
              mediaRecorder.stop();
            } catch {
              // ignore
            }
          }
          releaseMic();
          audioEl.pause();
          audioEl.removeAttribute('src');
          audioEl.load();
          if (currentObjUrl) {
            URL.revokeObjectURL(currentObjUrl);
            currentObjUrl = null;
          }
          tempObjectUrls.forEach((u) => URL.revokeObjectURL(u));
          tempObjectUrls.clear();
          if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
        });
      }

      // 初期化：IndexedDB から読み込み
      (async () => {
        const saved = await dbGetAll();
        if (closed) return;
        clips = saved.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        selectClip(clips[0] ? clips[0].id : null);
        drawVisualizer();
      })();
    },
  });
})();