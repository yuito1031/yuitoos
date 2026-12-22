/* ===== YuitoOS Store App: Weather Forecast (Open-Meteo Live + Offline Fallback) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'weather';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'weather_app_data';
  const ONLINE_CACHE_TTL_MS = 10 * 60 * 1000;
  const OFFLINE_CACHE_TTL_MS = 30 * 1000;
  const FETCH_TIMEOUT_MS = 8000;

  const DEFAULT_CITIES = [
    { id: 'tokyo', name: '東京', sub: '日本・東京都', lat: 35.6762, lon: 139.6503 },
    { id: 'osaka', name: '大阪', sub: '日本・大阪府', lat: 34.6937, lon: 135.5023 },
    { id: 'sapporo', name: '札幌', sub: '日本・北海道', lat: 43.0618, lon: 141.3545 },
    { id: 'fukuoka', name: '福岡', sub: '日本・福岡県', lat: 33.5902, lon: 130.4017 },
    { id: 'naha', name: '那覇', sub: '日本・沖縄県', lat: 26.2124, lon: 127.6809 },
  ];

  const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
      return false;
    }
    return false;
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  function isValidForecast(json) {
    return Boolean(
      json &&
        typeof json === 'object' &&
        json.current &&
        typeof json.current === 'object' &&
        json.hourly &&
        Array.isArray(json.hourly.time) &&
        Array.isArray(json.hourly.temperature_2m) &&
        json.daily &&
        Array.isArray(json.daily.time) &&
        Array.isArray(json.daily.weather_code) &&
        Array.isArray(json.daily.temperature_2m_max) &&
        Array.isArray(json.daily.temperature_2m_min)
    );
  }

  // WMO 天気コード -> 日本語・絵文字・テーマ種別
  function decodeWmo(code, isDay = 1) {
    if (code === null || code === undefined || code === '') {
      return { label: '不明', icon: '☁️', theme: 'cloudy' };
    }
    const c = Number(code);
    if (!Number.isFinite(c)) {
      return { label: '不明', icon: '☁️', theme: 'cloudy' };
    }
    const day = Number(isDay) !== 0;
    if (c === 0) return { label: day ? '快晴' : '晴れ', icon: day ? '☀️' : '🌙', theme: day ? 'clear' : 'night' };
    if (c === 1) return { label: 'おおむね晴れ', icon: day ? '🌤️' : '🌙', theme: day ? 'clear' : 'night' };
    if (c === 2) return { label: '晴れ時々くもり', icon: day ? '⛅' : '☁️', theme: day ? 'partly' : 'night' };
    if (c === 3) return { label: 'くもり', icon: '☁️', theme: 'cloudy' };
    if (c === 45 || c === 48) return { label: '霧', icon: '🌫️', theme: 'cloudy' };
    if ([51, 53, 55, 56, 57].includes(c)) return { label: '霧雨', icon: '🌦️', theme: 'rain' };
    if ([61, 63, 65, 66, 67].includes(c)) return { label: c >= 65 ? '強い雨' : '雨', icon: '🌧️', theme: 'rain' };
    if ([71, 73, 75, 77, 85, 86].includes(c)) return { label: '雪', icon: '❄️', theme: 'snow' };
    if ([80, 81, 82].includes(c)) return { label: 'にわか雨', icon: '🌦️', theme: 'rain' };
    if ([95, 96, 99].includes(c)) return { label: '雷雨', icon: '⛈️', theme: 'storm' };
    return { label: 'くもり', icon: '☁️', theme: 'cloudy' };
  }

  function windDirLabel(deg) {
    if (!Number.isFinite(Number(deg))) return '—';
    const dirs = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
    const norm = ((Number(deg) % 360) + 360) % 360;
    return dirs[Math.round(norm / 45) % 8];
  }

  // オフライン時の自然なデモデータ生成
  function buildOfflineFallback(city) {
    const now = new Date();
    const hourNow = now.getHours();
    const isDay = hourNow >= 6 && hourNow < 18 ? 1 : 0;
    const baseTemp = Math.round(24 - Math.abs(city.lat - 26) * 0.65);

    const hourlyTime = [];
    const hourlyTemp = [];
    const hourlyProb = [];
    const hourlyCode = [];
    const hourlyIsDay = [];
    const pad = (n) => String(n).padStart(2, '0');

    for (let i = 0; i < 30; i++) {
      const d = new Date(now.getTime() + i * 3600000);
      const h = d.getHours();
      hourlyTime.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(h)}:00`);
      const wave = Math.sin(((h - 8) / 24) * Math.PI * 2) * 4.2;
      hourlyTemp.push(Number((baseTemp + wave).toFixed(1)));
      hourlyProb.push(h >= 15 && h <= 20 ? 35 : 10);
      hourlyCode.push(h >= 15 && h <= 19 ? 2 : 1);
      hourlyIsDay.push(h >= 6 && h < 18 ? 1 : 0);
    }

    const dailyTime = [];
    const dailyCode = [];
    const dailyMax = [];
    const dailyMin = [];
    const dailyProb = [];
    const dailyUv = [];
    const dailyRise = [];
    const dailySet = [];
    const sampleCodes = [1, 2, 61, 3, 0, 1, 2];

    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getTime() + i * 86400000);
      const ds = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      dailyTime.push(ds);
      dailyCode.push(sampleCodes[i]);
      dailyMax.push(baseTemp + 4 + ((i * 2) % 3) - 1);
      dailyMin.push(baseTemp - 4 + (i % 2));
      dailyProb.push(sampleCodes[i] === 61 ? 80 : sampleCodes[i] === 3 ? 40 : 15);
      dailyUv.push(sampleCodes[i] <= 1 ? 6.2 : 3.4);
      dailyRise.push(`${ds}T06:25`);
      dailySet.push(`${ds}T17:10`);
    }

    return {
      offline: true,
      fetchedAt: Date.now(),
      current: {
        time: hourlyTime[0],
        temperature_2m: hourlyTemp[0],
        apparent_temperature: Number((hourlyTemp[0] - 0.8).toFixed(1)),
        relative_humidity_2m: 58,
        precipitation: 0,
        weather_code: 1,
        is_day: isDay,
        surface_pressure: 1015,
        wind_speed_10m: 11.5,
        wind_direction_10m: 135,
      },
      hourly: {
        time: hourlyTime,
        temperature_2m: hourlyTemp,
        precipitation_probability: hourlyProb,
        weather_code: hourlyCode,
        is_day: hourlyIsDay,
      },
      daily: {
        time: dailyTime,
        weather_code: dailyCode,
        temperature_2m_max: dailyMax,
        temperature_2m_min: dailyMin,
        precipitation_probability_max: dailyProb,
        uv_index_max: dailyUv,
        sunrise: dailyRise,
        sunset: dailySet,
      },
    };
  }

  function buildAdvice(data, unit) {
    const cur = data.current || {};
    const todayProb = Number.isFinite(data.daily?.precipitation_probability_max?.[0])
      ? data.daily.precipitation_probability_max[0]
      : 0;
    const todayMax = Number.isFinite(data.daily?.temperature_2m_max?.[0])
      ? data.daily.temperature_2m_max[0]
      : cur.temperature_2m;
    const todayMin = Number.isFinite(data.daily?.temperature_2m_min?.[0])
      ? data.daily.temperature_2m_min[0]
      : cur.temperature_2m;
    const uv = Number.isFinite(data.daily?.uv_index_max?.[0]) ? data.daily.uv_index_max[0] : 0;
    const precip = Number.isFinite(cur.precipitation) ? cur.precipitation : 0;
    const wind = Number.isFinite(cur.wind_speed_10m) ? cur.wind_speed_10m : 0;
    const tips = [];

    if (todayProb >= 60 || precip > 0) {
      tips.push('☔ 雨の可能性が高いです。傘を持って出かけましょう。');
    } else if (todayProb >= 30) {
      tips.push('🌂 にわか雨に備えて折りたたみ傘があると安心です。');
    }

    if (Number.isFinite(todayMax)) {
      if (todayMax >= 30) {
        tips.push('🥵 真夏日レベルの暑さ。こまめな水分補給を心がけてください。');
      } else if (todayMax >= 24) {
        tips.push('👕 日中は半袖や薄手のシャツで快適に過ごせそうです。');
      } else if (todayMax >= 16) {
        tips.push('🧥 軽めの羽織ものや長袖シャツがちょうどいい体感です。');
      } else if (todayMax >= 10) {
        tips.push('🧣 肌寒い陽気。ジャケットやニットでしっかり保温を。');
      } else {
        tips.push('🧤 本格的な寒さです。コートやマフラーで防寒対策を万全に。');
      }
    }

    if (Number.isFinite(todayMax) && Number.isFinite(todayMin) && todayMax - todayMin >= 9) {
      const diff = unit === 'F' ? Math.round(((todayMax - todayMin) * 9) / 5) : Math.round(todayMax - todayMin);
      const unitLabel = unit === 'F' ? '℉' : '℃';
      tips.push(`🌡️ 寒暖差が ${diff}${unitLabel} と大きめ。重ね着が便利です。`);
    }
    if (uv >= 6) {
      tips.push(`🕶️ 紫外線が強め（UV ${uv.toFixed(1)}）。日焼け対策がおすすめです。`);
    }
    if (wind >= 28) {
      tips.push('💨 風がやや強めです。体感温度が下がりやすいので注意。');
    }
    if (tips.length === 0) {
      tips.push('🌤️ 大きな気象変化は少ない見込みです。最新の予報もあわせてご確認ください。');
    }
    return tips.slice(0, 3);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ywth-app, .ywth-app * {
        box-sizing: border-box;
      }
      .ywth-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        container-type: inline-size;
        container-name: ywth;
      }
      .ywth-app [hidden] {
        display: none !important;
      }
      .ywth-input,
      .ywth-btn,
      .ywth-drop-item,
      .ywth-city-btn,
      .ywth-city-del {
        font-family: inherit;
      }
      .ywth-input:focus-visible,
      .ywth-btn:focus-visible,
      .ywth-drop-item:focus-visible,
      .ywth-city-btn:focus-visible,
      .ywth-city-del:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 1px;
      }
      .ywth-top {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ywth-search-wrap {
        position: relative;
        flex: 1;
        min-width: 170px;
        max-width: 310px;
        display: flex;
        gap: 5px;
      }
      .ywth-input {
        flex: 1;
        min-width: 0;
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 12px;
        outline: none;
      }
      .ywth-input:focus {
        border-color: #0ea5e9;
      }
      .ywth-dropdown {
        position: absolute;
        left: 0;
        right: 0;
        top: calc(100% + 5px);
        background: #182032;
        border: 1px solid var(--border-strong);
        border-radius: 10px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42);
        z-index: 20;
        max-height: 240px;
        overflow-y: auto;
      }
      [data-theme="light"] .ywth-dropdown {
        background: #ffffff;
      }
      .ywth-drop-item {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--text);
        text-align: left;
        padding: 8px 11px;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 11.5px;
      }
      .ywth-drop-item:hover {
        background: var(--hover);
      }
      .ywth-btn {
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
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ywth-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ywth-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .ywth-btn.is-active {
        background: var(--tile-active-bg, linear-gradient(135deg, #0ea5e9, #3b82f6));
        border-color: transparent;
        color: #fff;
      }
      .ywth-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 2ペイン本体 */
      .ywth-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 200px minmax(0, 1fr);
        overflow: hidden;
      }
      .ywth-side {
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        padding: 9px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }
      .ywth-city-btn {
        position: relative;
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 11px;
        background: var(--input-bg);
        color: var(--text);
        padding: 8px 10px;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ywth-city-btn:hover {
        background: var(--hover);
      }
      .ywth-city-btn.is-active {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.25), rgba(99, 102, 241, 0.25));
        border-color: #38bdf8;
      }
      .ywth-city-del {
        border: none;
        background: none;
        color: var(--text-muted);
        font-size: 11px;
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 5px;
      }
      .ywth-city-del:hover {
        color: #f87171;
        background: rgba(248, 113, 113, 0.15);
      }
      /* コンテナ幅に応じたコンパクト表示（ウィンドウ縮小連動） */
      @container ywth (max-width: 700px) {
        .ywth-body {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto minmax(0, 1fr);
        }
        .ywth-side {
          border-right: none;
          border-bottom: 1px solid var(--border);
          flex-direction: row;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 8px;
        }
        .ywth-city-btn {
          width: auto;
          min-width: 142px;
          flex-shrink: 0;
        }
      }
      /* メインコンテンツ */
      .ywth-main {
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        padding: 13px 15px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      /* ヒーローカード（天候テーマ連動） */
      .ywth-hero {
        border-radius: 16px;
        padding: 18px 20px;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
        position: relative;
        overflow: hidden;
        flex-shrink: 0;
      }
      .ywth-hero.theme-clear { background: linear-gradient(135deg, #0284c7, #38bdf8, #f59e0b); }
      .ywth-hero.theme-partly { background: linear-gradient(135deg, #2563eb, #0ea5e9, #64748b); }
      .ywth-hero.theme-cloudy { background: linear-gradient(135deg, #475569, #64748b, #334155); }
      .ywth-hero.theme-rain { background: linear-gradient(135deg, #1e3a8a, #0369a1, #334155); }
      .ywth-hero.theme-snow { background: linear-gradient(135deg, #0ea5e9, #6366f1, #94a3b8); }
      .ywth-hero.theme-storm { background: linear-gradient(135deg, #1e1b4b, #4c1d95, #0f172a); }
      .ywth-hero.theme-night { background: linear-gradient(135deg, #0f172a, #1e3a8a, #312e81); }

      .ywth-hero-temp {
        font-size: 46px;
        font-weight: 900;
        line-height: 1;
        letter-spacing: -0.03em;
      }
      .ywth-hero-icon {
        font-size: 54px;
        line-height: 1;
        filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.25));
      }
      .ywth-badge-off {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.45);
        font-size: 10px;
        font-weight: 800;
      }
      /* カード共通 */
      .ywth-card {
        min-width: 0;
        padding: 12px 14px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
        flex-shrink: 0;
      }
      .ywth-sec-title {
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.04em;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      /* メトリクスグリッド */
      .ywth-metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
        gap: 8px;
        flex-shrink: 0;
      }
      .ywth-metric {
        min-width: 0;
        padding: 9px 11px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .ywth-metric-lbl {
        font-size: 10px;
        color: var(--text-muted);
        margin-bottom: 4px;
      }
      .ywth-metric-val {
        font-size: 15px;
        font-weight: 800;
      }
      /* 時間別予報 */
      .ywth-hourly-strip {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .ywth-hour-pill {
        min-width: 56px;
        padding: 8px 6px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .ywth-hour-pill.is-now {
        border-color: #38bdf8;
        background: rgba(56, 189, 248, 0.14);
      }
      /* 週間予報 */
      .ywth-daily-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ywth-day-row {
        display: grid;
        grid-template-columns: 76px 32px 50px 42px minmax(0, 1fr) 42px;
        align-items: center;
        gap: 8px;
        padding: 6px 9px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
      }
      .ywth-range-track {
        position: relative;
        height: 7px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.25);
        overflow: hidden;
      }
      .ywth-range-fill {
        position: absolute;
        top: 0;
        bottom: 0;
        border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #f59e0b);
      }
      .ywth-tip-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
        font-size: 11.5px;
        line-height: 1.5;
      }
    `;
    document.head.appendChild(style);
  }

  function loadState() {
    const raw = storageGet(STORAGE_KEY, null);
    if (!raw || !Array.isArray(raw.cities) || raw.cities.length === 0) {
      return {
        unit: 'C',
        activeId: DEFAULT_CITIES[0].id,
        cities: DEFAULT_CITIES.map((c) => ({ ...c })),
      };
    }
    const seenIds = new Set();
    const cities = [];
    for (const c of raw.cities) {
      if (!c || typeof c !== 'object') continue;
      const lat = Number(c.lat);
      const lon = Number(c.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;
      const id = typeof c.id === 'string' && c.id.trim() ? c.id.trim() : `c_${Math.round(lat * 100)}_${Math.round(lon * 100)}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);
      cities.push({
        id,
        name: typeof c.name === 'string' && c.name.trim() ? c.name.trim() : '不明な地点',
        sub: typeof c.sub === 'string' ? c.sub : '',
        lat,
        lon,
      });
    }
    if (cities.length === 0) {
      return {
        unit: 'C',
        activeId: DEFAULT_CITIES[0].id,
        cities: DEFAULT_CITIES.map((c) => ({ ...c })),
      };
    }
    return {
      unit: raw.unit === 'F' ? 'F' : 'C',
      activeId: cities.some((c) => c.id === raw.activeId) ? raw.activeId : cities[0].id,
      cities,
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: '天気予報',
    description: 'リアルタイム天気・24時間気温グラフ・週間予報・服装アドバイス・都市検索＆GPS対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M12 2v1.5M18.4 4.6l-1.1 1.1M5.6 4.6l1.1 1.1M20 11h1.5"/><path d="M16.5 20H7a4 4 0 0 1-.4-8 5 5 0 0 1 9.6-1 3.5 3.5 0 0 1 .3 9Z"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
    width: 900,
    height: 620,
    minWidth: 560,
    minHeight: 440,
    order: 420,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      const winKey = ctx && ctx.winId ? String(ctx.winId) : Math.random().toString(36).slice(2, 8);
      const gradId = `ywth-grad-${winKey.replace(/[^a-zA-Z0-9_-]/g, '')}`;

      let state = loadState();
      const cache = new Map(); // cityId -> forecastData
      let searchResults = [];
      let isClosed = false;
      let reqSeq = 0;
      let searchSeq = 0;

      body.innerHTML = `
        <div class="ywth-app">
          <header class="ywth-top">
            <div class="ywth-search-wrap">
              <input type="text" class="ywth-input" id="ywth-q" placeholder="都市名で検索（例: 横浜, Kyoto, London）" aria-label="都市名で検索" autocomplete="off" />
              <button type="button" class="ywth-btn" id="ywth-search-btn">🔍 検索</button>
              <div class="ywth-dropdown" id="ywth-drop" role="listbox" aria-label="都市の検索候補" hidden></div>
            </div>

            <button type="button" class="ywth-btn" id="ywth-geo" title="現在地の天気を取得">📍 現在地</button>
            <button type="button" class="ywth-btn" id="ywth-refresh" title="最新データに更新">🔄 更新</button>
            <div style="margin-left:auto;display:flex;gap:4px">
              <button type="button" class="ywth-btn${state.unit === 'C' ? ' is-active' : ''}" data-unit="C" aria-pressed="${state.unit === 'C' ? 'true' : 'false'}" aria-label="摂氏表示">℃</button>
              <button type="button" class="ywth-btn${state.unit === 'F' ? ' is-active' : ''}" data-unit="F" aria-pressed="${state.unit === 'F' ? 'true' : 'false'}" aria-label="華氏表示">℉</button>
            </div>
          </header>

          <div class="ywth-body">
            <aside class="ywth-side" id="ywth-side" aria-label="登録都市一覧"></aside>
            <main class="ywth-main" id="ywth-main"></main>
          </div>
        </div>
      `;

      const sideEl = body.querySelector('#ywth-side');
      const mainEl = body.querySelector('#ywth-main');
      const qInput = body.querySelector('#ywth-q');
      const dropEl = body.querySelector('#ywth-drop');
      const geoBtn = body.querySelector('#ywth-geo');
      const refreshBtn = body.querySelector('#ywth-refresh');

      const persist = () => storageSet(STORAGE_KEY, state);
      const getActiveCity = () => state.cities.find((c) => c.id === state.activeId) || state.cities[0];

      const fmtTemp = (cVal, digits = 0) => {
        if (!Number.isFinite(cVal)) return '—';
        const v = state.unit === 'F' ? (cVal * 9) / 5 + 32 : cVal;
        const rounded = Number(v.toFixed(digits));
        const normalized = rounded === 0 ? 0 : rounded;
        return `${normalized.toFixed(digits)}°`;
      };

      // ===== API 取得 =====
      async function fetchCityWeather(city, force = false) {
        const cached = cache.get(city.id);
        const ttl = cached && cached.offline ? OFFLINE_CACHE_TTL_MS : ONLINE_CACHE_TTL_MS;
        if (!force && cached && Date.now() - cached.fetchedAt < ttl) {
          return cached;
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          const fb = buildOfflineFallback(city);
          cache.set(city.id, fb);
          return fb;
        }
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}&longitude=${encodeURIComponent(city.lon)}` +
          `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m` +
          `&hourly=temperature_2m,precipitation_probability,weather_code,is_day` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
          `&timezone=auto&forecast_days=7`;
        try {
          const json = await fetchJsonWithTimeout(url);
          if (!isValidForecast(json)) throw new Error('Invalid forecast payload');
          const payload = { ...json, offline: false, fetchedAt: Date.now() };
          cache.set(city.id, payload);
          return payload;
        } catch {
          const fb = buildOfflineFallback(city);
          cache.set(city.id, fb);
          return fb;
        }
      }

      // ===== サイドバー描画 =====
      function renderSidebar() {
        sideEl.innerHTML = state.cities
          .map((c) => {
            const d = cache.get(c.id);
            const cur = d?.current;
            const w = cur ? decodeWmo(cur.weather_code, cur.is_day) : null;
            const active = c.id === state.activeId;
            return `
              <div class="ywth-city-btn${active ? ' is-active' : ''}" data-cid="${esc(c.id)}" role="button" tabindex="0" aria-current="${active ? 'true' : 'false'}">
                <div style="min-width:0;flex:1">
                  <div style="font-weight:800;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</div>
                  <div style="font-size:10px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${
                    w ? esc(w.label) : esc(c.sub || '')
                  }</div>
                </div>
                <div style="display:flex;align-items:center;gap:5px;flex-shrink:0">
                  ${w ? `<span style="font-size:17px" aria-hidden="true">${w.icon}</span>` : ''}
                  <span class="ywth-mono" style="font-weight:900;font-size:14px">${cur ? fmtTemp(cur.temperature_2m) : '…'}</span>
                  ${
                    state.cities.length > 1
                      ? `<button type="button" class="ywth-city-del" data-cdel="${esc(c.id)}" title="一覧から削除" aria-label="${esc(c.name)}を一覧から削除">✕</button>`
                      : ''
                  }
                </div>
              </div>
            `;
          })
          .join('');
      }

      // ===== 24時間気温 SVG チャート =====
      function buildHourlyChartSvg(hours) {
        const valid = hours
          .map((item, idx) => ({ item, idx }))
          .filter(({ item }) => Number.isFinite(item.temp));
        if (!valid.length) return '';

        const w = 640;
        const h = 115;
        const padX = 24;
        const padTop = 22;
        const padBot = 24;
        const temps = valid.map(({ item }) => item.temp);
        const minT = Math.min(...temps);
        const maxT = Math.max(...temps);
        const span = Math.max(2, maxT - minT);
        const denom = Math.max(1, hours.length - 1);

        const pts = valid.map(({ item, idx }) => {
          const x = padX + (idx / denom) * (w - padX * 2);
          const y = padTop + ((maxT - item.temp) / span) * (h - padTop - padBot);
          return { x, y, item, idx };
        });

        const hasLine = pts.length >= 2;
        const linePath = hasLine
          ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
          : '';
        const areaPath = hasLine
          ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padBot} L ${pts[0].x.toFixed(1)} ${h - padBot} Z`
          : '';

        const labels = pts
          .filter((p) => p.idx % 3 === 0)
          .map(
            (p) => `
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" fill="#38bdf8" stroke="var(--input-bg, #0f172a)" stroke-width="1.5" />
            <text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${fmtTemp(
              p.item.temp
            )}</text>
            <text x="${p.x.toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">${esc(p.item.hh)}時</text>
          `
          )
          .join('');

        return `
          <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="24時間の気温推移グラフ" style="width:100%;height:auto;display:block">
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38" />
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02" />
              </linearGradient>
            </defs>
            ${hasLine ? `<path d="${areaPath}" fill="url(#${gradId})" />` : ''}
            ${hasLine ? `<path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />` : ''}
            ${labels}
          </svg>
        `;
      }

      // ===== メイン詳細描画 =====
      function renderMain(city, data) {
        const cur = data.current || {};
        const w = decodeWmo(cur.weather_code, cur.is_day);
        const daily = data.daily;
        const hourly = data.hourly;

        const todayMax = daily.temperature_2m_max?.[0];
        const todayMin = daily.temperature_2m_min?.[0];
        const sunrise = String(daily.sunrise?.[0] || '').slice(11, 16) || '—';
        const sunset = String(daily.sunset?.[0] || '').slice(11, 16) || '—';
        const uvMax = Number.isFinite(daily.uv_index_max?.[0]) ? daily.uv_index_max[0] : null;
        const humidityStr = Number.isFinite(cur.relative_humidity_2m) ? `${cur.relative_humidity_2m}%` : '—';
        const windStr = Number.isFinite(cur.wind_speed_10m) ? `${(cur.wind_speed_10m / 3.6).toFixed(1)} m/s` : '—';
        const pressureStr = Number.isFinite(cur.surface_pressure) ? `${Math.round(cur.surface_pressure)} hPa` : '—';

        // 現在時刻以降の24時間を抽出
        const curPrefix = String(cur.time || '').slice(0, 13);
        let startIdx = curPrefix ? hourly.time.findIndex((t) => String(t || '').startsWith(curPrefix)) : -1;
        if (startIdx < 0) startIdx = 0;
        const next24 = [];
        for (let i = startIdx; i < Math.min(hourly.time.length, startIdx + 24); i++) {
          const rawTime = String(hourly.time[i] || '');
          const probVal = hourly.precipitation_probability?.[i];
          next24.push({
            hh: rawTime.slice(11, 13) || '--',
            temp: hourly.temperature_2m[i],
            prob: Number.isFinite(probVal) ? probVal : 0,
            code: hourly.weather_code?.[i],
            isDay: hourly.is_day?.[i] ?? 1,
            isNow: i === startIdx,
          });
        }

        // 週間バーの基準温度幅
        const weekMinVals = daily.temperature_2m_min.filter(Number.isFinite);
        const weekMaxVals = daily.temperature_2m_max.filter(Number.isFinite);
        const weekMin = weekMinVals.length ? Math.min(...weekMinVals) : 0;
        const weekMax = weekMaxVals.length ? Math.max(...weekMaxVals) : 1;
        const weekSpan = Math.max(1, weekMax - weekMin);

        const tips = buildAdvice(data, state.unit);
        const updatedStr = new Date(data.fetchedAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });

        mainEl.innerHTML = `
          <section class="ywth-hero theme-${w.theme}">
            <div style="display:flex;flex-direction:column;gap:5px;min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span style="font-size:20px;font-weight:900">${esc(city.name)}</span>
                <span style="font-size:11.5px;opacity:0.85">${esc(city.sub || '')}</span>
                ${
                  data.offline
                    ? '<span class="ywth-badge-off">📡 オフライン・デモ表示</span>'
                    : `<span class="ywth-badge-off">更新 ${updatedStr}</span>`
                }
              </div>
              <div style="display:flex;align-items:baseline;gap:12px;margin-top:4px;flex-wrap:wrap">
                <span class="ywth-hero-temp ywth-mono">${fmtTemp(cur.temperature_2m, 1)}</span>
                <span style="font-size:15px;font-weight:800">${esc(w.label)}</span>
              </div>
              <div style="font-size:11.5px;opacity:0.92" class="ywth-mono">
                体感 ${fmtTemp(cur.apparent_temperature, 1)} ｜ 最高 ${fmtTemp(todayMax)} / 最低 ${fmtTemp(todayMin)}
              </div>
            </div>
            <div class="ywth-hero-icon" aria-hidden="true">${w.icon}</div>
          </section>

          <section class="ywth-card">
            <div class="ywth-sec-title"><span>🧭 今日のアドバイス</span></div>
            <div class="ywth-tip-list">
              ${tips.map((t) => `<div>${esc(t)}</div>`).join('')}
            </div>
          </section>

          <section class="ywth-card">
            <div class="ywth-sec-title">
              <span>📈 24時間の気温＆降水確率</span>
              <span style="font-weight:600">横スクロール可</span>
            </div>
            ${buildHourlyChartSvg(next24)}
            <div class="ywth-hourly-strip">
              ${next24
                .map((h) => {
                  const hw = decodeWmo(h.code, h.isDay);
                  return `
                    <div class="ywth-hour-pill${h.isNow ? ' is-now' : ''}">
                      <span class="ywth-mono" style="font-size:10px;color:var(--text-muted)">${h.isNow ? '現在' : `${esc(h.hh)}時`}</span>
                      <span style="font-size:18px" aria-hidden="true">${hw.icon}</span>
                      <span class="ywth-mono" style="font-weight:800">${fmtTemp(h.temp)}</span>
                      <span class="ywth-mono" style="font-size:10px;color:#38bdf8">💧${h.prob}%</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>

          <section class="ywth-metrics">
            <div class="ywth-metric">
              <div class="ywth-metric-lbl">💧 湿度</div>
              <div class="ywth-metric-val ywth-mono">${humidityStr}</div>
            </div>
            <div class="ywth-metric">
              <div class="ywth-metric-lbl">💨 風速（${windDirLabel(cur.wind_direction_10m)}）</div>
              <div class="ywth-metric-val ywth-mono">${windStr}</div>
            </div>
            <div class="ywth-metric">
              <div class="ywth-metric-lbl">🧭 気圧</div>
              <div class="ywth-metric-val ywth-mono">${pressureStr}</div>
            </div>
            <div class="ywth-metric">
              <div class="ywth-metric-lbl">☀️ 最大UV指数</div>
              <div class="ywth-metric-val ywth-mono">${uvMax !== null ? uvMax.toFixed(1) : '—'}</div>
            </div>
            <div class="ywth-metric">
              <div class="ywth-metric-lbl">🌅 日の出 / 🌇 日の入</div>
              <div class="ywth-metric-val ywth-mono" style="font-size:13px">${esc(sunrise)} / ${esc(sunset)}</div>
            </div>
          </section>

          <section class="ywth-card">
            <div class="ywth-sec-title"><span>📅 7日間の週間予報</span></div>
            <div class="ywth-daily-list">
              ${daily.time
                .map((dtStr, i) => {
                  const dt = new Date(`${dtStr}T12:00:00`);
                  const dayLabel =
                    i === 0
                      ? '今日'
                      : i === 1
                      ? '明日'
                      : !Number.isNaN(dt.getTime())
                      ? `${dt.getMonth() + 1}/${dt.getDate()}(${WEEKDAYS_JA[dt.getDay()]})`
                      : esc(String(dtStr));
                  const dw = decodeWmo(daily.weather_code[i], 1);
                  const dMin = daily.temperature_2m_min[i];
                  const dMax = daily.temperature_2m_max[i];
                  const probVal = daily.precipitation_probability_max?.[i];
                  const prob = Number.isFinite(probVal) ? probVal : 0;
                  let leftPct = 0;
                  let widthPct = 0;
                  if (Number.isFinite(dMin) && Number.isFinite(dMax)) {
                    widthPct = Math.min(100, Math.max(8, ((dMax - dMin) / weekSpan) * 100));
                    leftPct = Math.max(0, Math.min(100 - widthPct, ((dMin - weekMin) / weekSpan) * 100));
                  }
                  return `
                    <div class="ywth-day-row">
                      <span style="font-weight:800;white-space:nowrap">${dayLabel}</span>
                      <span style="font-size:18px;text-align:center" title="${esc(dw.label)}" aria-label="${esc(dw.label)}">${dw.icon}</span>
                      <span class="ywth-mono" style="font-size:10.5px;color:#38bdf8;white-space:nowrap">💧${prob}%</span>
                      <span class="ywth-mono" style="text-align:right;color:var(--text-muted)">${fmtTemp(dMin)}</span>
                      <div class="ywth-range-track">
                        <div class="ywth-range-fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div>
                      </div>
                      <span class="ywth-mono" style="font-weight:800">${fmtTemp(dMax)}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>
        `;
      }

      async function loadActiveCity(force = false) {
        const city = getActiveCity();
        if (!city) return;
        const mySeq = ++reqSeq;
        renderSidebar();

        const cached = cache.get(city.id);
        const ttl = cached && cached.offline ? OFFLINE_CACHE_TTL_MS : ONLINE_CACHE_TTL_MS;
        const needsFetch = force || !cached || Date.now() - cached.fetchedAt >= ttl;
        refreshBtn.disabled = needsFetch;

        if (needsFetch) {
          mainEl.innerHTML = `<div style="padding:36px;text-align:center;color:var(--text-muted)">⛅ ${esc(city.name)} の天気を取得中...</div>`;
        }

        try {
          const data = await fetchCityWeather(city, force);
          if (isClosed || mySeq !== reqSeq) return;
          renderSidebar();
          renderMain(city, data);
        } finally {
          if (!isClosed && mySeq === reqSeq) {
            refreshBtn.disabled = false;
          }
        }
      }

      // 他の登録都市もバックグラウンドで軽く取得してサイドバー気温を埋める
      async function prefetchOtherCities() {
        const snapshot = state.cities.slice();
        for (const c of snapshot) {
          if (isClosed) return;
          if (!state.cities.some((x) => x.id === c.id)) continue;
          if (!cache.has(c.id)) {
            await fetchCityWeather(c, false);
            if (!isClosed && state.cities.some((x) => x.id === c.id)) {
              renderSidebar();
            }
          }
        }
      }

      // ===== 都市検索（Open-Meteo Geocoding） =====
      async function runCitySearch() {
        const q = qInput.value.trim();
        const mySearchSeq = ++searchSeq;
        searchResults = [];
        if (!q) {
          dropEl.hidden = true;
          return;
        }
        dropEl.hidden = false;
        dropEl.innerHTML = '<div style="padding:10px;color:var(--text-muted);font-size:11px">検索中...</div>';
        try {
          const json = await fetchJsonWithTimeout(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=ja&format=json`
          );
          if (isClosed || mySearchSeq !== searchSeq) return;
          const list = Array.isArray(json?.results) ? json.results : [];
          if (!list.length) {
            dropEl.innerHTML = '<div style="padding:10px;color:var(--text-muted);font-size:11px">該当する都市が見つかりませんでした</div>';
            return;
          }
          searchResults = list;
          dropEl.innerHTML = list
            .map(
              (r, idx) => `
              <button type="button" class="ywth-drop-item" role="option" data-gidx="${idx}">
                <span><strong>${esc(r.name)}</strong> <span style="color:var(--text-muted)">${esc(
                  [r.country, r.admin1].filter(Boolean).join('・')
                )}</span></span>
                <span style="color:#38bdf8;font-weight:800">＋追加</span>
              </button>
            `
            )
            .join('');
        } catch {
          if (isClosed || mySearchSeq !== searchSeq) return;
          dropEl.innerHTML = '<div style="padding:10px;color:#f87171;font-size:11px">オフラインのため都市検索できません</div>';
        }
      }

      // ===== イベント =====
      body.querySelector('#ywth-search-btn').addEventListener('click', runCitySearch);
      qInput.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          runCitySearch();
        } else if (e.key === 'Escape' && !dropEl.hidden) {
          e.preventDefault();
          e.stopPropagation();
          dropEl.hidden = true;
        }
      });

      dropEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-gidx]');
        if (!btn) return;
        const r = searchResults[Number(btn.dataset.gidx)];
        if (!r) return;
        const lat = Number(r.latitude);
        const lon = Number(r.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        const existing = state.cities.find(
          (c) =>
            c.id !== 'current_loc' &&
            Math.abs(c.lat - lat) < 0.02 &&
            Math.abs(c.lon - lon) < 0.02
        );
        if (existing) {
          state.activeId = existing.id;
        } else {
          const id = `c_${Math.round(lat * 100)}_${Math.round(lon * 100)}`;
          const duplicateId = state.cities.find((c) => c.id === id);
          if (duplicateId) {
            state.activeId = duplicateId.id;
          } else {
            state.cities.unshift({
              id,
              name: typeof r.name === 'string' && r.name.trim() ? r.name.trim() : '不明な都市',
              sub: [r.country, r.admin1].filter(Boolean).join('・'),
              lat,
              lon,
            });
            state.activeId = id;
          }
        }
        persist();
        qInput.value = '';
        searchResults = [];
        dropEl.hidden = true;
        loadActiveCity(true);
      });

      body.addEventListener('click', (e) => {
        if (!e.target.closest('.ywth-search-wrap')) dropEl.hidden = true;
      });

      sideEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-cdel]');
        if (del) {
          e.stopPropagation();
          if (state.cities.length <= 1) return;
          const id = del.dataset.cdel;
          const wasActive = state.activeId === id;
          state.cities = state.cities.filter((c) => c.id !== id);
          cache.delete(id);
          if (wasActive) {
            state.activeId = state.cities[0].id;
            persist();
            loadActiveCity(false);
          } else {
            persist();
            renderSidebar();
          }
          return;
        }
        const item = e.target.closest('[data-cid]');
        if (!item || state.activeId === item.dataset.cid) return;
        state.activeId = item.dataset.cid;
        persist();
        loadActiveCity(false);
      });

      sideEl.addEventListener('keydown', (e) => {
        if (e.target.closest('[data-cdel]')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          const item = e.target.closest('[data-cid]');
          if (!item) return;
          e.preventDefault();
          if (state.activeId === item.dataset.cid) return;
          state.activeId = item.dataset.cid;
          persist();
          loadActiveCity(false);
        }
      });

      // 現在地取得
      geoBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          notifySafe('位置情報非対応', 'このブラウザでは現在地を取得できません');
          return;
        }
        geoBtn.disabled = true;
        notifySafe('現在地を取得中...');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (isClosed) return;
            geoBtn.disabled = false;
            const lat = Number(pos.coords.latitude.toFixed(4));
            const lon = Number(pos.coords.longitude.toFixed(4));
            const existing = state.cities.find((c) => c.id === 'current_loc');
            if (existing) {
              existing.lat = lat;
              existing.lon = lon;
              existing.sub = `${lat}, ${lon}`;
            } else {
              state.cities.unshift({ id: 'current_loc', name: '現在地', sub: `${lat}, ${lon}`, lat, lon });
            }
            state.activeId = 'current_loc';
            persist();
            loadActiveCity(true);
          },
          () => {
            if (isClosed) return;
            geoBtn.disabled = false;
            notifySafe('位置情報を取得できませんでした', 'ブラウザの位置情報許可をご確認ください');
          },
          { timeout: 8000, maximumAge: 5 * 60 * 1000 }
        );
      });

      refreshBtn.addEventListener('click', () => loadActiveCity(true));

      body.querySelectorAll('[data-unit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextUnit = btn.dataset.unit === 'F' ? 'F' : 'C';
          if (state.unit === nextUnit) return;
          state.unit = nextUnit;
          body.querySelectorAll('[data-unit]').forEach((b) => {
            const active = b.dataset.unit === state.unit;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          persist();
          renderSidebar();
          const city = getActiveCity();
          const data = city ? cache.get(city.id) : null;
          if (city && data) {
            const prevScroll = mainEl.scrollTop;
            renderMain(city, data);
            mainEl.scrollTop = prevScroll;
          }
        });
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
        });
      }

      loadActiveCity(false).then(() => prefetchOtherCities());
    },
  });
})();