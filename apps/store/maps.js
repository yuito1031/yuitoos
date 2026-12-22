/* ===== YuitoOS Store App: Maps (XYZ Tile Engine, Search, Pins & Measure) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'maps';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'maps_app_data';

  const TILE_SIZE = 256;

  const LAYERS = {
    osm: {
      id: 'osm',
      label: '標準地図',
      minZoom: 3,
      maxZoom: 18,
      credit: '© OpenStreetMap contributors',
      url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    },
    gsi_std: {
      id: 'gsi_std',
      label: '地理院標準',
      minZoom: 5,
      maxZoom: 18,
      credit: '地理院タイル（国土地理院）',
      url: (z, x, y) => `https://cyberjapandata.gsi.go.jp/xyz/std/${z}/${x}/${y}.png`,
    },
    gsi_pale: {
      id: 'gsi_pale',
      label: '淡色地図',
      minZoom: 5,
      maxZoom: 18,
      credit: '地理院タイル（国土地理院）',
      url: (z, x, y) => `https://cyberjapandata.gsi.go.jp/xyz/pale/${z}/${x}/${y}.png`,
    },
    gsi_photo: {
      id: 'gsi_photo',
      label: '航空写真',
      minZoom: 5,
      maxZoom: 18,
      credit: '地理院タイル・写真（国土地理院）',
      url: (z, x, y) => `https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/${z}/${x}/${y}.jpg`,
    },
  };

  const PIN_COLORS = ['#ef4444', '#f97316', '#eab308', '#10b981', '#0ea5e9', '#6366f1', '#ec4899'];

  const PRESET_SPOTS = [
    { name: '東京駅', sub: '東京都千代田区', lat: 35.681236, lon: 139.767125, zoom: 14 },
    { name: '東京スカイツリー', sub: '東京都墨田区', lat: 35.710063, lon: 139.8107, zoom: 15 },
    { name: '大阪城', sub: '大阪府大阪市', lat: 34.687315, lon: 135.526201, zoom: 15 },
    { name: '富士山', sub: '静岡県・山梨県', lat: 35.360626, lon: 138.727363, zoom: 12 },
    { name: '札幌時計台', sub: '北海道札幌市', lat: 43.062568, lon: 141.353511, zoom: 15 },
    { name: '福岡タワー', sub: '福岡県福岡市', lat: 33.593282, lon: 130.351513, zoom: 15 },
    { name: '首里城公園', sub: '沖縄県那覇市', lat: 26.217014, lon: 127.719507, zoom: 15 },
  ];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampVal(v, min, max) {
    if (OS.utils && typeof OS.utils.clamp === 'function') {
      return OS.utils.clamp(v, min, max);
    }
    return Math.min(max, Math.max(min, v));
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function makePinId() {
    return `pin_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  // =========================================================================
  // 1. Web Mercator 座標変換 & 距離計算（Haversine）
  // =========================================================================
  function clampLat(lat) {
    return Math.max(-85.05112878, Math.min(85.05112878, lat));
  }

  function wrapLon(lon) {
    return ((((lon + 180) % 360) + 360) % 360) - 180;
  }

  function latLonToWorld(lat, lon, zoom) {
    const scale = TILE_SIZE * Math.pow(2, zoom);
    const wx = ((wrapLon(lon) + 180) / 360) * scale;
    const sin = Math.sin((clampLat(lat) * Math.PI) / 180);
    const wy = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
    return { x: wx, y: wy };
  }

  function worldToLatLon(wx, wy, zoom) {
    const scale = TILE_SIZE * Math.pow(2, zoom);
    const lon = wrapLon((wx / scale) * 360 - 180);
    const clampedWy = Math.max(0, Math.min(scale, wy));
    const n = Math.PI - (2 * Math.PI * clampedWy) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat: clampLat(lat), lon };
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistance(meters) {
    if (meters < 1000) return `${Math.round(meters)} m`;
    if (meters < 10000) return `${(meters / 1000).toFixed(2)} km`;
    return `${(meters / 1000).toFixed(1)} km`;
  }

  function formatDuration(minutes) {
    if (minutes < 1) return '約1分未満';
    if (minutes < 60) return `約${Math.round(minutes)}分`;
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m > 0 ? `約${h}時間${m}分` : `約${h}時間`;
  }

  function calcScaleBar(lat, zoom) {
    const metersPerPx = (156543.03392 * Math.cos((clampLat(lat) * Math.PI) / 180)) / Math.pow(2, zoom);
    const maxMeters = metersPerPx * 110;
    const steps = [
      2, 5, 10, 20, 50, 100, 200, 500,
      1000, 2000, 5000, 10000, 20000, 50000,
      100000, 200000, 500000, 1000000, 2000000, 5000000,
    ];
    let picked = steps[0];
    for (const s of steps) {
      if (s <= maxMeters) picked = s;
    }
    const widthPx = clampVal(Math.round(picked / metersPerPx), 36, 130);
    const label = picked >= 1000 ? `${picked / 1000} km` : `${picked} m`;
    return { widthPx, label };
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      throw new Error('fallback');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Boolean(ok);
      } catch {
        return false;
      }
    }
  }

  // =========================================================================
  // 2. スタイル & 初期データ
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ymap-app, .ymap-app * {
        box-sizing: border-box;
      }
      .ymap-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        user-select: none;
        container-type: inline-size;
      }
      .ymap-top {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ymap-search-wrap {
        position: relative;
        flex: 1;
        min-width: 170px;
        max-width: 310px;
        display: flex;
        gap: 5px;
      }
      .ymap-input {
        flex: 1;
        min-width: 0;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 9px;
        font-size: 12px;
        font-family: inherit;
        outline: none;
        user-select: text;
      }
      .ymap-input:focus {
        border-color: #10b981;
      }
      .ymap-drop {
        position: absolute;
        left: 0;
        right: 0;
        top: calc(100% + 5px);
        background: #182032;
        border: 1px solid var(--border-strong);
        border-radius: 10px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
        z-index: 30;
        overflow: hidden;
        max-height: 240px;
        overflow-y: auto;
      }
      [data-theme="light"] .ymap-drop {
        background: #ffffff;
      }
      .ymap-drop-item {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--text);
        font-family: inherit;
        text-align: left;
        padding: 8px 10px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 2px;
        border-bottom: 1px solid var(--border);
      }
      .ymap-drop-item:last-child { border-bottom: none; }
      .ymap-drop-item:hover { background: var(--hover); }
      .ymap-btn,
      .ymap-layer-btn,
      .ymap-zbtn {
        font-family: inherit;
      }
      .ymap-btn:focus-visible,
      .ymap-layer-btn:focus-visible,
      .ymap-zbtn:focus-visible,
      .ymap-drop-item:focus-visible,
      .ymap-swatch:focus-visible,
      .ymap-input:focus-visible,
      .ymap-pin-row:focus-visible {
        outline: 2px solid #10b981;
        outline-offset: 2px;
      }
      .ymap-btn {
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
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ymap-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ymap-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ymap-btn.is-active {
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        border-color: transparent;
        color: #fff;
      }
      .ymap-btn.is-danger {
        color: #f87171;
      }
      [data-theme="light"] .ymap-btn.is-danger {
        color: #dc2626;
      }
      .ymap-btn.is-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.14);
        border-color: rgba(239, 68, 68, 0.42);
      }
      .ymap-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 2ペイン本体 */
      .ymap-body {
        flex: 1;
        min-height: 0;
        display: flex;
        position: relative;
        overflow: hidden;
      }
      .ymap-side {
        width: 224px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .ymap-side.is-hidden {
        display: none;
      }
      @container (max-width: 680px) {
        .ymap-side {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 25;
          box-shadow: 8px 0 24px rgba(0, 0, 0, 0.35);
        }
      }
      .ymap-side-sec {
        padding: 9px 10px 6px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .ymap-pin-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 0 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .ymap-pin-row {
        width: 100%;
        text-align: left;
        font-family: inherit;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 8px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ymap-pin-row:hover {
        background: var(--hover);
      }
      .ymap-pin-row.is-active {
        border-color: #10b981;
        background: rgba(16, 185, 129, 0.16);
      }
      .ymap-dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        flex-shrink: 0;
      }
      /* マップビューポート */
      .ymap-stage {
        flex: 1;
        min-width: 0;
        min-height: 0;
        position: relative;
        overflow: hidden;
        cursor: grab;
        touch-action: none;
        background-color: #1e293b;
        background-image:
          linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
          linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px);
        background-size: 48px 48px;
      }
      [data-theme="light"] .ymap-stage {
        background-color: #dbeafe;
      }
      .ymap-stage.is-dragging {
        cursor: grabbing;
      }
      .ymap-stage.is-crosshair {
        cursor: crosshair;
      }
      .ymap-tiles {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .ymap-tile {
        position: absolute;
        left: 0;
        top: 0;
        width: 256px;
        height: 256px;
        pointer-events: none;
        image-rendering: auto;
        opacity: 0;
        transition: opacity 0.14s ease;
      }
      .ymap-tile.is-loaded {
        opacity: 1;
      }
      .ymap-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 3;
      }
      .ymap-markers {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 4;
      }
      .ymap-marker {
        position: absolute;
        transform: translate(-50%, -100%);
        pointer-events: auto;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .ymap-marker-pin {
        width: 26px;
        height: 26px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        background: var(--pin-col, #ef4444);
        border: 2px solid #ffffff;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.12s ease;
      }
      .ymap-marker:hover .ymap-marker-pin,
      .ymap-marker.is-selected .ymap-marker-pin {
        transform: rotate(-45deg) scale(1.16);
      }
      .ymap-marker-inner {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #ffffff;
      }
      .ymap-marker-lbl {
        margin-top: 4px;
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.85);
        color: #f8fafc;
        font-size: 10.5px;
        font-weight: 800;
        white-space: nowrap;
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
      }
      .ymap-gps-dot {
        position: absolute;
        transform: translate(-50%, -50%);
        width: 16px;
        height: 16px;
        border-radius: 999px;
        background: #0ea5e9;
        border: 3px solid #ffffff;
        box-shadow: 0 0 0 8px rgba(14, 165, 233, 0.28), 0 3px 10px rgba(0, 0, 0, 0.35);
        pointer-events: none;
      }
      /* ポップアップカード */
      .ymap-popup {
        position: absolute;
        left: 12px;
        top: 12px;
        width: 245px;
        max-width: calc(100% - 24px);
        padding: 11px 12px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);
        z-index: 12;
        display: flex;
        flex-direction: column;
        gap: 8px;
        backdrop-filter: blur(12px);
      }
      .ymap-popup[hidden],
      .ymap-measure-hud[hidden],
      .ymap-drop[hidden] {
        display: none;
      }
      .ymap-swatches {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ymap-swatch {
        width: 19px;
        height: 19px;
        border-radius: 999px;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        transition: transform 0.08s ease;
      }
      .ymap-swatch:hover {
        transform: scale(1.1);
      }
      .ymap-swatch.is-active {
        border-color: var(--tile-bg);
        box-shadow: 0 0 0 2px #10b981;
      }
      /* フローティングHUD */
      .ymap-hud-layers {
        position: absolute;
        right: 10px;
        top: 10px;
        display: flex;
        gap: 4px;
        padding: 4px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(8px);
        z-index: 10;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .ymap-layer-btn {
        border: none;
        border-radius: 7px;
        background: transparent;
        color: #e2e8f0;
        padding: 4px 8px;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .ymap-layer-btn:hover { background: rgba(255, 255, 255, 0.14); }
      .ymap-layer-btn.is-active {
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        color: #fff;
      }
      .ymap-hud-zoom {
        position: absolute;
        right: 10px;
        bottom: 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        z-index: 10;
      }
      .ymap-zbtn {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(15, 23, 42, 0.84);
        color: #f8fafc;
        font-size: 15px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(8px);
      }
      .ymap-zbtn:hover:not(:disabled) { background: rgba(30, 41, 59, 0.96); }
      .ymap-zbtn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .ymap-hud-scale {
        position: absolute;
        left: 10px;
        bottom: 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        z-index: 10;
        pointer-events: none;
      }
      .ymap-scale-bar {
        padding: 1px 6px;
        border: 2px solid #0f172a;
        border-top: none;
        background: rgba(255, 255, 255, 0.85);
        color: #0f172a;
        font-size: 10px;
        font-weight: 800;
        text-align: center;
        border-radius: 0 0 3px 3px;
      }
      .ymap-credit {
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.72);
        color: #e2e8f0;
        font-size: 9.5px;
        width: fit-content;
      }
      .ymap-measure-hud {
        position: absolute;
        left: 50%;
        top: 52px;
        transform: translateX(-50%);
        max-width: calc(100% - 24px);
        padding: 7px 12px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid #38bdf8;
        color: #f8fafc;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        z-index: 11;
        font-size: 11.5px;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
      }
      .ymap-measure-hud .ymap-btn {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.22);
        color: #f8fafc;
      }
      .ymap-measure-hud .ymap-btn:hover {
        background: rgba(255, 255, 255, 0.2);
      }
      .ymap-measure-hud .ymap-btn.is-danger {
        color: #fca5a5;
        border-color: rgba(248, 113, 113, 0.45);
      }
      .ymap-foot {
        padding: 5px 12px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function createDefaultState() {
    return {
      lat: 35.681236,
      lon: 139.767125,
      zoom: 12,
      layer: 'osm',
      pins: [
        { id: 'pin_tokyo', name: '東京駅', note: '丸の内駅舎・新幹線ターミナル', lat: 35.681236, lon: 139.767125, color: '#ef4444' },
        { id: 'pin_sky', name: '東京スカイツリー', note: '高さ634mの電波塔＆展望台', lat: 35.710063, lon: 139.8107, color: '#0ea5e9' },
        { id: 'pin_fuji', name: '富士山', note: '標高3,776m 日本最高峰', lat: 35.360626, lon: 138.727363, color: '#6366f1' },
      ],
    };
  }

  function loadState() {
    let raw = null;
    try {
      raw = OS.storage?.get(STORAGE_KEY, null);
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pins)) {
      return createDefaultState();
    }
    const layer = LAYERS[raw.layer] ? raw.layer : 'osm';
    const layerDef = LAYERS[layer];
    const seenIds = new Set();
    const pins = raw.pins
      .filter((p) => p && typeof p === 'object' && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lon)))
      .map((p, idx) => {
        let id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : makePinId();
        if (seenIds.has(id)) id = makePinId();
        seenIds.add(id);
        return {
          id,
          name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 40) : `ピン ${idx + 1}`,
          note: typeof p.note === 'string' ? p.note.slice(0, 120) : '',
          lat: Number(clampLat(Number(p.lat)).toFixed(6)),
          lon: Number(wrapLon(Number(p.lon)).toFixed(6)),
          color: typeof p.color === 'string' && /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : PIN_COLORS[idx % PIN_COLORS.length],
        };
      });

    return {
      lat: Number.isFinite(Number(raw.lat)) ? clampLat(Number(raw.lat)) : 35.681236,
      lon: Number.isFinite(Number(raw.lon)) ? wrapLon(Number(raw.lon)) : 139.767125,
      zoom: Number.isFinite(Number(raw.zoom))
        ? clampVal(Math.round(Number(raw.zoom)), layerDef.minZoom, layerDef.maxZoom)
        : 12,
      layer,
      pins,
    };
  }

  function saveStateNow(state) {
    try {
      OS.storage?.set(STORAGE_KEY, state);
    } catch {
      // ignore storage errors
    }
  }

  OS.registerApp({
    id: APP_ID,
    title: 'マップ',
    description: 'OSM＆国土地理院4レイヤー・地名検索・お気に入りピン・多点距離測定・GPS対応の地図アプリ',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
    width: 960,
    height: 620,
    minWidth: 580,
    minHeight: 440,
    order: 430,
    onOpen(body, ctx) {
      injectStyle();

      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let state = loadState();
      let mode = 'pan'; // 'pan' | 'pin' | 'measure'
      let selectedPinId = null;
      let gpsPos = null; // { lat, lon }
      let measurePts = []; // [{ lat, lon }]
      let dragInfo = null;
      let saveTimer = null;
      let isDirty = false;
      let isClosed = false;
      let searchSeq = 0;
      let searchAbort = null;
      let wheelAccum = 0;
      let wheelResetTimer = null;
      let lastWheelZoomAt = 0;

      // タイルDOMキャッシュ (key: "layer/z/x/y" -> HTMLImageElement)
      const tileDomMap = new Map();

      body.innerHTML = `
        <div class="ymap-app">
          <header class="ymap-top">
            <button type="button" class="ymap-btn" id="ymap-toggle-side" aria-expanded="true" title="サイドバー開閉">☰ 一覧</button>

            <div class="ymap-search-wrap">
              <input type="text" class="ymap-input" id="ymap-q" aria-label="場所を検索" placeholder="駅名・住所・施設を検索..." autocomplete="off" />
              <button type="button" class="ymap-btn" id="ymap-search-btn" aria-label="検索" title="検索">🔍</button>
              <div class="ymap-drop" id="ymap-drop" hidden></div>
            </div>

            <button type="button" class="ymap-btn" id="ymap-mode-pin" aria-pressed="false" title="クリックした場所にピンを刺す">📍 ピン設置</button>
            <button type="button" class="ymap-btn" id="ymap-mode-measure" aria-pressed="false" title="複数地点をクリックして距離を測定">📏 距離測定</button>
            <button type="button" class="ymap-btn" id="ymap-gps" title="現在地へ移動">🎯 現在地</button>
          </header>

          <div class="ymap-body">
            <aside class="ymap-side" id="ymap-side" aria-label="ピン一覧と主要スポット">
              <div class="ymap-side-sec">
                <span>保存したピン</span>
                <span class="ymap-mono" id="ymap-pin-cnt">0</span>
              </div>
              <div class="ymap-pin-list" id="ymap-pin-list"></div>

              <div class="ymap-side-sec" style="border-top:1px solid var(--border)">
                <span>主要スポットへ移動</span>
              </div>
              <div style="padding:0 8px 9px;display:flex;flex-wrap:wrap;gap:4px" id="ymap-presets">
                ${PRESET_SPOTS.map(
                  (s, idx) =>
                    `<button type="button" class="ymap-btn" data-spot="${idx}" style="padding:3px 7px;font-size:10.5px">${esc(s.name)}</button>`
                ).join('')}
              </div>
            </aside>

            <main class="ymap-stage" id="ymap-stage" aria-label="地図キャンバス">
              <div class="ymap-tiles" id="ymap-tiles"></div>
              <svg class="ymap-svg" id="ymap-svg" aria-hidden="true"></svg>
              <div class="ymap-markers" id="ymap-markers"></div>

              <div class="ymap-popup" id="ymap-popup" hidden></div>
              <div class="ymap-measure-hud" id="ymap-measure-hud" hidden></div>

              <div class="ymap-hud-layers" id="ymap-layers" role="group" aria-label="地図レイヤー切替">
                ${Object.values(LAYERS)
                  .map(
                    (l) =>
                      `<button type="button" class="ymap-layer-btn${state.layer === l.id ? ' is-active' : ''}" data-layer="${l.id}" aria-pressed="${
                        state.layer === l.id ? 'true' : 'false'
                      }">${esc(l.label)}</button>`
                  )
                  .join('')}
              </div>

              <div class="ymap-hud-zoom">
                <button type="button" class="ymap-zbtn" id="ymap-zin" aria-label="拡大" title="拡大">＋</button>
                <button type="button" class="ymap-zbtn" id="ymap-zout" aria-label="縮小" title="縮小">−</button>
              </div>

              <div class="ymap-hud-scale">
                <div class="ymap-scale-bar ymap-mono" id="ymap-scale-bar">1 km</div>
                <div class="ymap-credit" id="ymap-credit"></div>
              </div>
            </main>
          </div>

          <footer class="ymap-foot">
            <span><strong>ドラッグ</strong>: 移動 ｜ <strong>ホイール / ダブルクリック</strong>: ズーム ｜ <strong>右クリック</strong>: その場にピン追加</span>
            <span class="ymap-mono" id="ymap-coords">35.6812, 139.7671 ｜ Z12</span>
          </footer>
        </div>
      `;

      const toggleSideBtn = body.querySelector('#ymap-toggle-side');
      const sideEl = body.querySelector('#ymap-side');
      const stageEl = body.querySelector('#ymap-stage');
      const tilesEl = body.querySelector('#ymap-tiles');
      const svgEl = body.querySelector('#ymap-svg');
      const markersEl = body.querySelector('#ymap-markers');
      const popupEl = body.querySelector('#ymap-popup');
      const measureHudEl = body.querySelector('#ymap-measure-hud');
      const pinListEl = body.querySelector('#ymap-pin-list');
      const pinCntEl = body.querySelector('#ymap-pin-cnt');
      const scaleBarEl = body.querySelector('#ymap-scale-bar');
      const creditEl = body.querySelector('#ymap-credit');
      const coordsEl = body.querySelector('#ymap-coords');
      const qInput = body.querySelector('#ymap-q');
      const dropEl = body.querySelector('#ymap-drop');
      const modePinBtn = body.querySelector('#ymap-mode-pin');
      const modeMeasureBtn = body.querySelector('#ymap-mode-measure');
      const zoomInBtn = body.querySelector('#ymap-zin');
      const zoomOutBtn = body.querySelector('#ymap-zout');

      function schedulePersist() {
        isDirty = true;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          saveTimer = null;
          isDirty = false;
          saveStateNow(state);
        }, 220);
      }

      function persistImmediate() {
        clearTimeout(saveTimer);
        saveTimer = null;
        isDirty = false;
        saveStateNow(state);
      }

      function latLonToScreen(lat, lon) {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        const worldSize = TILE_SIZE * Math.pow(2, state.zoom);
        const cWorld = latLonToWorld(state.lat, state.lon, state.zoom);
        const pWorld = latLonToWorld(lat, lon, state.zoom);
        let dx = pWorld.x - cWorld.x;
        if (dx > worldSize / 2) dx -= worldSize;
        if (dx < -worldSize / 2) dx += worldSize;
        return {
          x: dx + w / 2,
          y: pWorld.y - cWorld.y + h / 2,
        };
      }

      function screenToLatLon(sx, sy) {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        const cWorld = latLonToWorld(state.lat, state.lon, state.zoom);
        return worldToLatLon(cWorld.x + (sx - w / 2), cWorld.y + (sy - h / 2), state.zoom);
      }

      // ===== タイル＆レイヤー描画 =====
      function clearAllTiles() {
        tileDomMap.forEach((img) => img.remove());
        tileDomMap.clear();
      }

      function renderTiles() {
        if (isClosed) return;
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        if (w < 10 || h < 10) return;

        const layerDef = LAYERS[state.layer] || LAYERS.osm;
        const z = state.zoom;
        const maxTile = Math.pow(2, z);
        const cWorld = latLonToWorld(state.lat, state.lon, z);
        const originX = cWorld.x - w / 2;
        const originY = cWorld.y - h / 2;

        const minTx = Math.floor(originX / TILE_SIZE) - 1;
        const maxTx = Math.floor((originX + w) / TILE_SIZE) + 1;
        const minTy = Math.floor(originY / TILE_SIZE) - 1;
        const maxTy = Math.floor((originY + h) / TILE_SIZE) + 1;

        const activeKeys = new Set();

        for (let ty = minTy; ty <= maxTy; ty++) {
          if (ty < 0 || ty >= maxTile) continue;
          for (let tx = minTx; tx <= maxTx; tx++) {
            const wrappedTx = ((tx % maxTile) + maxTile) % maxTile;
            const key = `${layerDef.id}/${z}/${tx}/${ty}`;
            activeKeys.add(key);

            let img = tileDomMap.get(key);
            if (!img) {
              img = document.createElement('img');
              img.className = 'ymap-tile';
              img.alt = '';
              img.draggable = false;
              img.referrerPolicy = 'no-referrer';
              img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
              img.addEventListener('error', () => {
                img.style.display = 'none';
              });
              img.src = layerDef.url(z, wrappedTx, ty);
              if (img.complete && img.naturalWidth > 0) {
                img.classList.add('is-loaded');
              }
              tilesEl.appendChild(img);
              tileDomMap.set(key, img);
            }
            const px = Math.round(tx * TILE_SIZE - originX);
            const py = Math.round(ty * TILE_SIZE - originY);
            img.style.transform = `translate(${px}px, ${py}px)`;
          }
        }

        // 画面外・別ズームのタイルを削除
        tileDomMap.forEach((img, key) => {
          if (!activeKeys.has(key)) {
            img.remove();
            tileDomMap.delete(key);
          }
        });

        // スケールバー・ズームボタン・座標表示更新
        const sb = calcScaleBar(state.lat, state.zoom);
        scaleBarEl.style.width = `${sb.widthPx}px`;
        scaleBarEl.textContent = sb.label;
        creditEl.textContent = layerDef.credit;
        coordsEl.textContent = `${state.lat.toFixed(5)}, ${state.lon.toFixed(5)} ｜ Z${state.zoom}`;
        zoomInBtn.disabled = state.zoom >= layerDef.maxZoom;
        zoomOutBtn.disabled = state.zoom <= layerDef.minZoom;
      }

      // ===== マーカー＆距離測定ライン描画 =====
      function renderOverlay() {
        if (isClosed) return;
        const worldSize = TILE_SIZE * Math.pow(2, state.zoom);

        // 距離測定 SVG
        if (measurePts.length > 0) {
          const ptsScreen = measurePts.map((p) => latLonToScreen(p.lat, p.lon));
          // 日付変更線またぎでも線分が最短経路でつながるよう連続補正
          for (let i = 1; i < ptsScreen.length; i++) {
            const diff = ptsScreen[i].x - ptsScreen[i - 1].x;
            if (diff > worldSize / 2) ptsScreen[i].x -= worldSize;
            else if (diff < -worldSize / 2) ptsScreen[i].x += worldSize;
          }

          const polyPts = ptsScreen.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
          let segLabels = '';
          let totalDist = 0;

          for (let i = 1; i < measurePts.length; i++) {
            const d = haversineMeters(measurePts[i - 1].lat, measurePts[i - 1].lon, measurePts[i].lat, measurePts[i].lon);
            totalDist += d;
            const mx = (ptsScreen[i - 1].x + ptsScreen[i].x) / 2;
            const my = (ptsScreen[i - 1].y + ptsScreen[i].y) / 2;
            const dLabel = formatDistance(d);
            const rw = Math.max(48, Math.round(dLabel.length * 6.8 + 14));
            segLabels += `
              <rect x="${(mx - rw / 2).toFixed(1)}" y="${(my - 10).toFixed(1)}" width="${rw}" height="18" rx="5" fill="rgba(15,23,42,0.86)" />
              <text x="${mx.toFixed(1)}" y="${(my + 3).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#38bdf8">${dLabel}</text>
            `;
          }

          const circles = ptsScreen
            .map((p, idx) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${idx === 0 ? 6 : 5}" fill="#0ea5e9" stroke="#ffffff" stroke-width="2" />`)
            .join('');

          svgEl.innerHTML = `
            <polyline points="${polyPts}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
            <polyline points="${polyPts}" fill="none" stroke="#0ea5e9" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round" />
            ${circles}
            ${segLabels}
          `;

          const walkMin = totalDist / 80; // 4.8km/h
          const carMin = totalDist / 666; // 40km/h
          measureHudEl.hidden = false;
          measureHudEl.innerHTML = `
            <span>📏 <strong>${formatDistance(totalDist)}</strong>（${measurePts.length}点）</span>
            ${
              totalDist > 0
                ? `<span style="color:#cbd5e1">🚶${formatDuration(walkMin)} / 🚗${formatDuration(carMin)}</span>`
                : '<span style="color:#cbd5e1">次の地点をクリック</span>'
            }
            <button type="button" class="ymap-btn" id="ymap-m-undo" style="padding:2px 7px;font-size:10px">1点戻す</button>
            <button type="button" class="ymap-btn is-danger" id="ymap-m-clr" style="padding:2px 7px;font-size:10px">クリア</button>
          `;
        } else {
          svgEl.innerHTML = '';
          if (mode === 'measure') {
            measureHudEl.hidden = false;
            measureHudEl.innerHTML = '<span>📏 地図上をクリックして始点を設定してください</span>';
          } else {
            measureHudEl.hidden = true;
          }
        }

        // ピン＆GPSドット
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        const parts = [];

        if (gpsPos) {
          const gp = latLonToScreen(gpsPos.lat, gpsPos.lon);
          if (gp.x > -40 && gp.x < w + 40 && gp.y > -40 && gp.y < h + 40) {
            parts.push(`<div class="ymap-gps-dot" style="left:${gp.x.toFixed(1)}px;top:${gp.y.toFixed(1)}px" title="現在地"></div>`);
          }
        }

        state.pins.forEach((p) => {
          const sp = latLonToScreen(p.lat, p.lon);
          if (sp.x < -80 || sp.x > w + 80 || sp.y < -80 || sp.y > h + 80) return;
          const isSel = p.id === selectedPinId;
          parts.push(`
            <div class="ymap-marker${isSel ? ' is-selected' : ''}" data-pin-id="${esc(p.id)}" style="left:${sp.x.toFixed(1)}px;top:${sp.y.toFixed(
            1
          )}px;--pin-col:${p.color || '#ef4444'}">
              <div class="ymap-marker-pin"><div class="ymap-marker-inner"></div></div>
              <div class="ymap-marker-lbl">${esc(p.name || '無題のピン')}</div>
            </div>
          `);
        });
        markersEl.innerHTML = parts.join('');
      }

      function renderPinList() {
        pinCntEl.textContent = String(state.pins.length);
        if (state.pins.length === 0) {
          pinListEl.innerHTML = '<div style="padding:8px;color:var(--text-muted);font-size:11px">地図上で右クリックするとピンを追加できます</div>';
          return;
        }
        pinListEl.innerHTML = state.pins
          .map(
            (p) => `
            <button type="button" class="ymap-pin-row${p.id === selectedPinId ? ' is-active' : ''}" data-list-pin="${esc(p.id)}">
              <span class="ymap-dot" style="background:${p.color || '#ef4444'}"></span>
              <span style="flex:1;min-width:0;display:block">
                <span style="display:block;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name || '無題のピン')}</span>
                <span class="ymap-mono" style="display:block;font-size:9.5px;color:var(--text-muted)">${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}</span>
              </span>
            </button>
          `
          )
          .join('');
      }

      function renderPopup() {
        const pin = state.pins.find((p) => p.id === selectedPinId);
        if (!pin) {
          popupEl.hidden = true;
          return;
        }
        popupEl.hidden = false;
        popupEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <span style="font-size:10.5px;font-weight:800;color:var(--text-muted)">選択中のピン</span>
            <button type="button" class="ymap-btn" id="ymap-pop-close" aria-label="閉じる" style="padding:1px 6px;font-size:10px">✕</button>
          </div>
          <input type="text" class="ymap-input" id="ymap-pop-name" aria-label="スポット名" value="${esc(pin.name)}" maxlength="40" placeholder="スポット名" />
          <input type="text" class="ymap-input" id="ymap-pop-note" aria-label="メモ" value="${esc(pin.note || '')}" maxlength="120" placeholder="メモ（営業時間・感想など）" />
          <div class="ymap-swatches" role="radiogroup" aria-label="ピンの色">
            ${PIN_COLORS.map(
              (c, idx) =>
                `<button type="button" class="ymap-swatch${pin.color === c ? ' is-active' : ''}" data-pcol="${c}" style="background:${c}" role="radio" aria-checked="${
                  pin.color === c ? 'true' : 'false'
                }" aria-label="色 ${idx + 1}"></button>`
            ).join('')}
          </div>
          <div class="ymap-mono" style="font-size:10.5px;color:var(--text-muted)">
            緯度 ${pin.lat.toFixed(5)} / 経度 ${pin.lon.toFixed(5)}
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button type="button" class="ymap-btn" id="ymap-pop-copy" style="flex:1">📋 座標コピー</button>
            <button type="button" class="ymap-btn is-danger" id="ymap-pop-del">削除</button>
          </div>
        `;
      }

      function renderMap() {
        renderTiles();
        renderOverlay();
      }

      // ===== ズーム＆移動ヘルパー =====
      function setZoomAround(nextZoom, anchorX, anchorY) {
        const layerDef = LAYERS[state.layer] || LAYERS.osm;
        const clampedZ = clampVal(Math.round(nextZoom), layerDef.minZoom, layerDef.maxZoom);
        if (clampedZ === state.zoom) return;

        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        const ax = anchorX !== undefined ? anchorX : w / 2;
        const ay = anchorY !== undefined ? anchorY : h / 2;

        const target = screenToLatLon(ax, ay);
        state.zoom = clampedZ;
        const targetWorld = latLonToWorld(target.lat, target.lon, state.zoom);
        const newCenter = worldToLatLon(targetWorld.x - (ax - w / 2), targetWorld.y - (ay - h / 2), state.zoom);
        state.lat = newCenter.lat;
        state.lon = newCenter.lon;
        schedulePersist();
        renderMap();
      }

      function jumpTo(lat, lon, zoom) {
        const layerDef = LAYERS[state.layer] || LAYERS.osm;
        state.lat = clampLat(lat);
        state.lon = wrapLon(lon);
        if (zoom !== undefined) {
          state.zoom = clampVal(Math.round(zoom), layerDef.minZoom, layerDef.maxZoom);
        }
        schedulePersist();
        renderMap();
      }

      function addPinAt(lat, lon, name = '') {
        const cleanName = String(name || '').trim().slice(0, 40);
        const pin = {
          id: makePinId(),
          name: cleanName || `ピン ${state.pins.length + 1}`,
          note: '',
          lat: Number(clampLat(lat).toFixed(6)),
          lon: Number(wrapLon(lon).toFixed(6)),
          color: PIN_COLORS[state.pins.length % PIN_COLORS.length],
        };
        state.pins.unshift(pin);
        selectedPinId = pin.id;
        persistImmediate();
        renderPinList();
        renderOverlay();
        renderPopup();
      }

      function setMode(nextMode) {
        mode = mode === nextMode ? 'pan' : nextMode;
        modePinBtn.classList.toggle('is-active', mode === 'pin');
        modePinBtn.setAttribute('aria-pressed', mode === 'pin' ? 'true' : 'false');
        modeMeasureBtn.classList.toggle('is-active', mode === 'measure');
        modeMeasureBtn.setAttribute('aria-pressed', mode === 'measure' ? 'true' : 'false');
        stageEl.classList.toggle('is-crosshair', mode !== 'pan');
        if (mode !== 'measure') measurePts = [];
        renderOverlay();
      }

      // ===== 検索（Nominatim + プリセットフォールバック） =====
      async function runSearch() {
        const q = qInput.value.trim();
        if (!q) {
          dropEl.hidden = true;
          return;
        }
        const seq = ++searchSeq;
        if (searchAbort) searchAbort.abort();
        searchAbort = typeof AbortController === 'function' ? new AbortController() : null;

        dropEl.hidden = false;
        dropEl.innerHTML = '<div style="padding:10px;color:var(--text-muted);font-size:11px">場所を検索中...</div>';

        const qLower = q.toLowerCase();
        const localMatches = PRESET_SPOTS.filter(
          (s) => s.name.toLowerCase().includes(qLower) || s.sub.toLowerCase().includes(qLower)
        ).map((s) => ({
          name: s.name,
          display: `${s.name}（${s.sub}）`,
          lat: s.lat,
          lon: s.lon,
        }));

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&limit=6&accept-language=ja&q=${encodeURIComponent(q)}`,
            searchAbort ? { signal: searchAbort.signal } : undefined
          );
          if (!res.ok) throw new Error('err');
          const json = await res.json();
          if (isClosed || seq !== searchSeq) return;
          const list = Array.isArray(json)
            ? json
                .map((item) => ({
                  name: String(item.name || String(item.display_name || '').split(',')[0] || q).trim().slice(0, 40),
                  display: String(item.display_name || q),
                  lat: Number(item.lat),
                  lon: Number(item.lon),
                }))
                .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lon))
            : [];
          const merged = list.length ? list : localMatches;
          renderSearchDrop(merged);
        } catch (err) {
          if (isClosed || seq !== searchSeq || (err && err.name === 'AbortError')) return;
          if (localMatches.length) {
            renderSearchDrop(localMatches);
          } else {
            dropEl.innerHTML = '<div style="padding:10px;color:#f87171;font-size:11px">オフラインのため検索できません</div>';
          }
        }
      }

      function renderSearchDrop(list) {
        if (!list.length) {
          dropEl.innerHTML = '<div style="padding:10px;color:var(--text-muted);font-size:11px">該当する場所が見つかりませんでした</div>';
          return;
        }
        dropEl._results = list;
        dropEl.innerHTML = list
          .map(
            (r, idx) => `
            <button type="button" class="ymap-drop-item" data-sidx="${idx}">
              <span style="font-weight:800;font-size:12px">${esc(r.name)}</span>
              <span style="font-size:10px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.display)}</span>
            </button>
          `
          )
          .join('');
      }

      // ===== イベント =====
      toggleSideBtn.addEventListener('click', () => {
        const hidden = sideEl.classList.toggle('is-hidden');
        toggleSideBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        requestAnimationFrame(renderMap);
      });

      body.querySelector('#ymap-search-btn').addEventListener('click', runSearch);
      qInput.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          runSearch();
        } else if (e.key === 'Escape') {
          dropEl.hidden = true;
        }
      });

      dropEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sidx]');
        if (!btn || !dropEl._results) return;
        const r = dropEl._results[Number(btn.dataset.sidx)];
        if (!r) return;
        dropEl.hidden = true;
        qInput.value = r.name;
        jumpTo(r.lat, r.lon, 15);
        addPinAt(r.lat, r.lon, r.name);
      });

      body.addEventListener('click', (e) => {
        if (!e.target.closest('.ymap-search-wrap')) dropEl.hidden = true;
      });

      modePinBtn.addEventListener('click', () => setMode('pin'));
      modeMeasureBtn.addEventListener('click', () => setMode('measure'));

      body.querySelector('#ymap-gps').addEventListener('click', () => {
        if (!navigator.geolocation) {
          notifySafe('位置情報非対応', 'このブラウザでは現在地を取得できません');
          return;
        }
        notifySafe('現在地を取得中...');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (isClosed) return;
            gpsPos = { lat: clampLat(pos.coords.latitude), lon: wrapLon(pos.coords.longitude) };
            jumpTo(gpsPos.lat, gpsPos.lon, 15);
            notifySafe('現在地へ移動しました', `${gpsPos.lat.toFixed(4)}, ${gpsPos.lon.toFixed(4)}`);
          },
          () => {
            if (isClosed) return;
            notifySafe('現在地を取得できませんでした', 'ブラウザの位置情報許可をご確認ください');
          },
          { timeout: 8000 }
        );
      });

      // レイヤー切替
      body.querySelector('#ymap-layers').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-layer]');
        if (!btn) return;
        const nextLayer = btn.dataset.layer;
        if (!LAYERS[nextLayer] || nextLayer === state.layer) return;
        state.layer = nextLayer;
        const def = LAYERS[nextLayer];
        state.zoom = clampVal(state.zoom, def.minZoom, def.maxZoom);
        body.querySelectorAll('[data-layer]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        clearAllTiles();
        schedulePersist();
        renderMap();
      });

      zoomInBtn.addEventListener('click', () => setZoomAround(state.zoom + 1));
      zoomOutBtn.addEventListener('click', () => setZoomAround(state.zoom - 1));

      // サイドバー：ピン一覧 & プリセット
      pinListEl.addEventListener('click', (e) => {
        const row = e.target.closest('[data-list-pin]');
        if (!row) return;
        const pin = state.pins.find((p) => p.id === row.dataset.listPin);
        if (!pin) return;
        selectedPinId = pin.id;
        jumpTo(pin.lat, pin.lon, Math.max(state.zoom, 14));
        renderPinList();
        renderPopup();
      });

      body.querySelector('#ymap-presets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-spot]');
        if (!btn) return;
        const s = PRESET_SPOTS[Number(btn.dataset.spot)];
        if (!s) return;
        jumpTo(s.lat, s.lon, s.zoom);
      });

      // 測定HUDボタン
      measureHudEl.addEventListener('click', (e) => {
        if (e.target.id === 'ymap-m-undo') {
          measurePts.pop();
          renderOverlay();
        } else if (e.target.id === 'ymap-m-clr') {
          measurePts = [];
          renderOverlay();
        }
      });

      // ポップアップ編集
      popupEl.addEventListener('click', async (e) => {
        const pin = state.pins.find((p) => p.id === selectedPinId);
        if (e.target.id === 'ymap-pop-close') {
          selectedPinId = null;
          renderPinList();
          renderOverlay();
          renderPopup();
          return;
        }
        if (!pin) return;
        const colBtn = e.target.closest('[data-pcol]');
        if (colBtn) {
          pin.color = colBtn.dataset.pcol;
          persistImmediate();
          renderPinList();
          renderOverlay();
          renderPopup();
          return;
        }
        if (e.target.id === 'ymap-pop-copy') {
          const ok = await copyText(`${pin.lat.toFixed(6)}, ${pin.lon.toFixed(6)}`);
          if (ok) notifySafe('緯度経度をコピーしました', pin.name);
          else notifySafe('クリップボードへのコピーに失敗しました');
          return;
        }
        if (e.target.id === 'ymap-pop-del') {
          state.pins = state.pins.filter((p) => p.id !== pin.id);
          selectedPinId = null;
          persistImmediate();
          renderPinList();
          renderOverlay();
          renderPopup();
        }
      });

      popupEl.addEventListener('input', (e) => {
        const pin = state.pins.find((p) => p.id === selectedPinId);
        if (!pin) return;
        if (e.target.id === 'ymap-pop-name') {
          pin.name = e.target.value.slice(0, 40);
          schedulePersist();
          renderPinList();
          renderOverlay();
        } else if (e.target.id === 'ymap-pop-note') {
          pin.note = e.target.value.slice(0, 120);
          schedulePersist();
        }
      });

      popupEl.addEventListener('focusout', (e) => {
        if (e.target.id !== 'ymap-pop-name') return;
        const pin = state.pins.find((p) => p.id === selectedPinId);
        if (!pin) return;
        const trimmed = e.target.value.trim().slice(0, 40);
        pin.name = trimmed || '無題のピン';
        e.target.value = pin.name;
        schedulePersist();
        renderPinList();
        renderOverlay();
      });

      // ===== マップ ドラッグ・クリック・ホイール・右クリック =====
      stageEl.addEventListener('pointerdown', (e) => {
        if (
          e.button !== 0 ||
          e.target.closest('.ymap-popup') ||
          e.target.closest('.ymap-hud-layers') ||
          e.target.closest('.ymap-hud-zoom') ||
          e.target.closest('.ymap-measure-hud')
        ) {
          return;
        }

        const marker = e.target.closest('[data-pin-id]');
        if (marker && mode === 'pan') {
          selectedPinId = marker.dataset.pinId;
          renderPinList();
          renderOverlay();
          renderPopup();
          return;
        }

        const startWorld = latLonToWorld(state.lat, state.lon, state.zoom);
        dragInfo = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startWx: startWorld.x,
          startWy: startWorld.y,
          moved: false,
        };
        stageEl.classList.add('is-dragging');
      });

      const onPointerMove = (e) => {
        if (isClosed || !dragInfo || e.pointerId !== dragInfo.pointerId) return;
        const dx = e.clientX - dragInfo.startX;
        const dy = e.clientY - dragInfo.startY;
        if (Math.hypot(dx, dy) > 4) dragInfo.moved = true;
        if (!dragInfo.moved) return;

        const nextCenter = worldToLatLon(dragInfo.startWx - dx, dragInfo.startWy - dy, state.zoom);
        state.lat = nextCenter.lat;
        state.lon = nextCenter.lon;
        renderMap();
      };

      const finishDrag = (e, cancelled = false) => {
        if (!dragInfo) return;
        if (e && typeof e.pointerId === 'number' && e.pointerId !== dragInfo.pointerId) return;
        const wasMoved = dragInfo.moved;
        dragInfo = null;
        stageEl.classList.remove('is-dragging');

        if (isClosed || cancelled) {
          if (wasMoved && !isClosed) schedulePersist();
          return;
        }

        if (wasMoved) {
          schedulePersist();
          return;
        }

        // ドラッグなしクリック時のモード処理
        if (!e) return;
        const rect = stageEl.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        if (sx < 0 || sy < 0 || sx > rect.width || sy > rect.height) return;

        if (mode === 'pin') {
          const pos = screenToLatLon(sx, sy);
          addPinAt(pos.lat, pos.lon);
          setMode('pan');
        } else if (mode === 'measure') {
          const pos = screenToLatLon(sx, sy);
          measurePts.push(pos);
          renderOverlay();
        }
      };

      const onPointerUp = (e) => finishDrag(e, false);
      const onPointerCancel = (e) => finishDrag(e, true);
      const onWindowBlur = () => finishDrag(null, true);

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerCancel);
      window.addEventListener('blur', onWindowBlur);

      stageEl.addEventListener('dblclick', (e) => {
        if (e.target.closest('.ymap-popup, .ymap-hud-layers, .ymap-hud-zoom, .ymap-measure-hud')) return;
        if (mode === 'measure') return;
        const rect = stageEl.getBoundingClientRect();
        setZoomAround(state.zoom + 1, e.clientX - rect.left, e.clientY - rect.top);
      });

      stageEl.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.ymap-popup, .ymap-hud-layers, .ymap-hud-zoom, .ymap-measure-hud')) return;
        e.preventDefault();
        const rect = stageEl.getBoundingClientRect();
        const pos = screenToLatLon(e.clientX - rect.left, e.clientY - rect.top);
        addPinAt(pos.lat, pos.lon);
      });

      stageEl.addEventListener(
        'wheel',
        (e) => {
          if (e.target.closest('.ymap-popup')) return;
          e.preventDefault();
          const now = performance.now();
          wheelAccum += e.deltaY;
          clearTimeout(wheelResetTimer);
          wheelResetTimer = setTimeout(() => {
            wheelAccum = 0;
          }, 140);

          if (Math.abs(wheelAccum) < 45 || now - lastWheelZoomAt < 85) return;
          const delta = wheelAccum < 0 ? 1 : -1;
          wheelAccum = 0;
          lastWheelZoomAt = now;
          const rect = stageEl.getBoundingClientRect();
          setZoomAround(state.zoom + delta, e.clientX - rect.left, e.clientY - rect.top);
        },
        { passive: false }
      );

      let resizeObs = null;
      if (typeof ResizeObserver === 'function') {
        resizeObs = new ResizeObserver(() => {
          if (!isClosed) renderMap();
        });
        resizeObs.observe(stageEl);
      }

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          if (isDirty) persistImmediate();
          clearTimeout(saveTimer);
          clearTimeout(wheelResetTimer);
          if (searchAbort) searchAbort.abort();
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerCancel);
          window.removeEventListener('blur', onWindowBlur);
          if (resizeObs) resizeObs.disconnect();
          clearAllTiles();
        });
      }

      renderPinList();
      requestAnimationFrame(renderMap);
    },
  });
})();