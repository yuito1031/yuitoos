/* ===== YuitoOS Store App: YuiPhotos (Google Photos-style Gallery & Editor) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuiphotos';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiphotos_app_data';

  const FILTER_PRESETS = [
    { id: 'none', label: 'オリジナル', b: 100, c: 100, s: 100, sep: 0, hue: 0 },
    { id: 'vivid', label: 'ビビッド', b: 105, c: 118, s: 145, sep: 0, hue: 0 },
    { id: 'mono', label: 'モノクロ', b: 104, c: 122, s: 0, sep: 0, hue: 0 },
    { id: 'warm', label: 'ノスタルジー', b: 104, c: 106, s: 112, sep: 35, hue: -6 },
    { id: 'cinema', label: 'シネマ', b: 96, c: 124, s: 88, sep: 12, hue: -10 },
    { id: 'cool', label: 'クール', b: 102, c: 108, s: 108, sep: 0, hue: 14 },
    { id: 'golden', label: 'ゴールデン', b: 108, c: 112, s: 132, sep: 24, hue: -8 },
  ];

  // 初期収録のサンプル写真（Canvasで自動生成される高精細フォト）
  const SEED_PHOTOS = [
    {
      id: 'ph_1',
      scene: 'shibuya_neon',
      title: '雨上がりの渋谷スクランブル',
      date: '2026-12-20',
      time: '19:42',
      location: '東京都 渋谷区',
      tags: ['夜景', '東京', '街並み'],
      camera: 'YuiPhone 16 Pro ・ f/1.8 ・ 1/60s ・ ISO 400',
      memo: 'ネオンが濡れたアスファルトに反射してきれいだった。',
      favorite: true,
    },
    {
      id: 'ph_2',
      scene: 'cafe_latte',
      title: '午後のカフェラテと読書',
      date: '2026-12-20',
      time: '14:15',
      location: '千葉県 船橋市',
      tags: ['カフェ', 'グルメ', '日常'],
      camera: 'YuiPhone 16 Pro ・ f/2.0 ・ 1/120s ・ ISO 100',
      memo: 'お気に入りの焙煎所で見つけた冬限定ブレンド。',
      favorite: true,
    },
    {
      id: 'ph_3',
      scene: 'snow_cabin',
      title: '白馬の朝と雪化粧の山小屋',
      date: '2026-12-08',
      time: '08:25',
      location: '長野県 白馬村',
      tags: ['冬', '雪', '山', '旅行'],
      camera: 'YuiCam α7 ・ 35mm ・ f/2.8 ・ ISO 125',
      memo: '冷たい空気と薪ストーブの煙が最高だった。',
      favorite: false,
    },
    {
      id: 'ph_4',
      scene: 'autumn_temple',
      title: '紅葉に染まる古都の小道',
      date: '2026-11-18',
      time: '16:05',
      location: '京都府 東山区',
      tags: ['紅葉', '京都', '旅行', '風景'],
      camera: 'YuiCam α7 ・ 50mm ・ f/2.0 ・ ISO 200',
      memo: '夕陽が差し込む時間帯にちょうど到着できた。',
      favorite: true,
    },
    {
      id: 'ph_5',
      scene: 'ramen_bowl',
      title: '特製ゆず塩ラーメン',
      date: '2026-11-18',
      time: '12:30',
      location: '京都府 中京区',
      tags: ['グルメ', '京都', 'ラーメン'],
      camera: 'YuiPhone 16 Pro ・ f/1.8 ・ 1/100s ・ ISO 160',
      memo: '透き通ったスープが絶品。',
      favorite: false,
    },
    {
      id: 'ph_6',
      scene: 'starry_fuji',
      title: '河口湖から見た満天の天の川',
      date: '2026-08-15',
      time: '23:18',
      location: '山梨県 富士河口湖町',
      tags: ['星空', '夜景', '山', '夏'],
      camera: 'YuiCam α7 ・ 24mm ・ f/1.4 ・ 15s ・ ISO 1600',
      memo: 'ペルセウス座流星群の夜に三脚で撮影。',
      favorite: true,
    },
    {
      id: 'ph_7',
      scene: 'sunset_beach',
      title: '湘南のサンセットビーチ',
      date: '2026-08-15',
      time: '18:12',
      location: '神奈川県 鎌倉市',
      tags: ['海', '夕焼け', '夏', '風景'],
      camera: 'YuiPhone 16 Pro ・ f/1.8 ・ 1/500s ・ ISO 64',
      memo: '波の音を聴きながら日没までのんびり。',
      favorite: true,
    },
    {
      id: 'ph_8',
      scene: 'sunflower_field',
      title: '青空とひまわり畑',
      date: '2026-08-03',
      time: '11:20',
      location: '山梨県 北杜市',
      tags: ['花', '夏', '風景'],
      camera: 'YuiCam α7 ・ 35mm ・ f/4.0 ・ ISO 100',
      memo: '一面の黄色と入道雲が夏らしさ満点。',
      favorite: false,
    },
    {
      id: 'ph_9',
      scene: 'sakura_river',
      title: '目黒川の桜並木と花筏',
      date: '2026-04-04',
      time: '15:40',
      location: '東京都 目黒区',
      tags: ['桜', '春', '東京', '花'],
      camera: 'YuiCam α7 ・ 50mm ・ f/1.8 ・ ISO 100',
      memo: 'ちょうど満開の週末。川面の花びらがきれい。',
      favorite: true,
    },
    {
      id: 'ph_10',
      scene: 'cat_window',
      title: '日向ぼっこする窓辺の猫',
      date: '2026-04-04',
      time: '10:12',
      location: '千葉県 船橋市',
      tags: ['動物', '日常', '春'],
      camera: 'YuiPhone 16 Pro ・ f/1.8 ・ 1/250s ・ ISO 80',
      memo: '春の陽気で気持ちよさそうにうとうとしていた。',
      favorite: false,
    },
  ];

  // =========================================================================
  // 0. ユーティリティ & OS安全ラッパー
  // =========================================================================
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
      // ignore
    }
    return fallback;
  }

  function storageSet(key, value) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        return OS.storage.set(key, value) !== false;
      }
    } catch {
      // ignore
    }
    return false;
  }

  function notifySafe(title, msg = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, msg, { silent: true });
    }
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeRotate(deg) {
    const n = Math.round(Number(deg) || 0);
    return (((n % 360) + 360) % 360);
  }

  function isSafeImageSrc(src) {
    if (typeof src !== 'string') return false;
    const s = src.trim();
    if (!s) return false;
    if (/^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return true;
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s)) return true;
    if (/^blob:/i.test(s)) return true;
    return false;
  }

  function hasDraggedFiles(e) {
    const types = e.dataTransfer?.types;
    if (!types) return false;
    return [...types].includes('Files');
  }

  // =========================================================================
  // 1. サンプル写真ジェネレーター（オフラインでも美しい画像データURLを生成）
  // =========================================================================
  const sceneUrlCache = new Map();

  function renderSceneDataUrl(scene) {
    if (sceneUrlCache.has(scene)) return sceneUrlCache.get(scene);
    const cv = document.createElement('canvas');
    cv.width = 720;
    cv.height = 500;
    const c = cv.getContext('2d');
    if (!c) return '';
    const w = cv.width;
    const h = cv.height;

    if (scene === 'shibuya_neon') {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#020617');
      g.addColorStop(0.55, '#1e1b4b');
      g.addColorStop(1, '#0f172a');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 11; i++) {
        const bx = i * 68 - 10;
        const bh = 160 + ((i * 59) % 190);
        c.fillStyle = '#090d1f';
        c.fillRect(bx, h * 0.7 - bh, 58, bh);
        c.fillStyle = i % 3 === 0 ? '#ec4899' : i % 3 === 1 ? '#06b6d4' : '#f59e0b';
        c.globalAlpha = 0.72;
        c.fillRect(bx + 8, h * 0.7 - bh + 18, 42, 22);
        c.globalAlpha = 0.35;
        for (let wy = h * 0.7 - bh + 52; wy < h * 0.68; wy += 18) {
          c.fillRect(bx + 10, wy, 38, 7);
        }
        c.globalAlpha = 1;
      }
      // 濡れた路面の反射
      const road = c.createLinearGradient(0, h * 0.7, 0, h);
      road.addColorStop(0, '#0f172a');
      road.addColorStop(1, '#020617');
      c.fillStyle = road;
      c.fillRect(0, h * 0.7, w, h * 0.3);
      for (let i = 0; i < 24; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(236,72,153,0.28)' : 'rgba(56,189,248,0.28)';
        c.fillRect(30 + i * 28, h * 0.72 + (i % 4) * 26, 20 + (i % 3) * 14, 6);
      }
    } else if (scene === 'cafe_latte') {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#78350f');
      g.addColorStop(1, '#451a03');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // 木目テーブルライン
      c.strokeStyle = 'rgba(255,237,213,0.08)';
      c.lineWidth = 4;
      for (let y = 30; y < h; y += 44) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      }
      // ソーサー＆マグカップ
      c.fillStyle = 'rgba(0,0,0,0.32)';
      c.beginPath(); c.arc(w * 0.52, h * 0.54, 152, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.arc(w * 0.5, h * 0.5, 146, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.arc(w * 0.5, h * 0.5, 108, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#92400e';
      c.beginPath(); c.arc(w * 0.5, h * 0.5, 96, 0, Math.PI * 2); c.fill();
      // ラテアート（ハート）
      c.fillStyle = '#fef3c7';
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.5 + 48);
      c.bezierCurveTo(w * 0.5 - 66, h * 0.5 + 4, w * 0.5 - 52, h * 0.5 - 58, w * 0.5, h * 0.5 - 20);
      c.bezierCurveTo(w * 0.5 + 52, h * 0.5 - 58, w * 0.5 + 66, h * 0.5 + 4, w * 0.5, h * 0.5 + 48);
      c.fill();
    } else if (scene === 'snow_cabin') {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0284c7');
      g.addColorStop(0.55, '#bae6fd');
      g.addColorStop(1, '#f8fafc');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // 雪山
      c.fillStyle = '#cbd5e1';
      c.beginPath(); c.moveTo(0, h * 0.7); c.lineTo(w * 0.3, h * 0.24); c.lineTo(w * 0.62, h * 0.7); c.fill();
      c.fillStyle = '#94a3b8';
      c.beginPath(); c.moveTo(w * 0.38, h * 0.72); c.lineTo(w * 0.74, h * 0.2); c.lineTo(w, h * 0.72); c.fill();
      // 雪原
      c.fillStyle = '#f8fafc';
      c.fillRect(0, h * 0.66, w, h * 0.34);
      // 山小屋
      c.fillStyle = '#78350f';
      c.fillRect(w * 0.38, h * 0.56, 150, 96);
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(w * 0.34, h * 0.57); c.lineTo(w * 0.38 + 75, h * 0.43); c.lineTo(w * 0.38 + 180, h * 0.57); c.fill();
      c.fillStyle = '#fde047';
      c.fillRect(w * 0.38 + 26, h * 0.6, 36, 32);
      c.fillRect(w * 0.38 + 86, h * 0.6, 36, 32);
    } else if (scene === 'autumn_temple') {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7c2d12');
      g.addColorStop(0.45, '#ea580c');
      g.addColorStop(1, '#451a03');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // 五重塔シルエット
      c.fillStyle = '#1c1917';
      for (let i = 0; i < 4; i++) {
        const rw = 140 - i * 20;
        const ry = 320 - i * 52;
        c.fillRect(w * 0.66 - rw * 0.32, ry, rw * 0.64, 52);
        c.beginPath();
        c.moveTo(w * 0.66 - rw * 0.65, ry + 12);
        c.lineTo(w * 0.66, ry - 18);
        c.lineTo(w * 0.66 + rw * 0.65, ry + 12);
        c.fill();
      }
      // 紅葉のもみじクラスター
      const colors = ['#dc2626', '#ea580c', '#f59e0b', '#b91c1c'];
      for (let i = 0; i < 55; i++) {
        c.fillStyle = colors[i % colors.length];
        c.beginPath();
        c.arc(((i * 97) % w), ((i * 43) % (h * 0.55)), 18 + (i % 4) * 10, 0, Math.PI * 2);
        c.fill();
      }
    } else if (scene === 'ramen_bowl') {
      c.fillStyle = '#292524';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1c1917';
      c.beginPath(); c.arc(w / 2, h / 2, 195, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.arc(w / 2, h / 2, 168, 0, Math.PI * 2); c.fill();
      // 麺
      c.strokeStyle = '#fef08a';
      c.lineWidth = 6;
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.arc(w / 2 + i * 14, h / 2 + 12, 85, 0.2, Math.PI * 1.1);
        c.stroke();
      }
      // 味玉＆チャーシュー＆ねぎ
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.ellipse(w * 0.62, h * 0.42, 42, 34, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f97316';
      c.beginPath(); c.arc(w * 0.62, h * 0.42, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#9a3412';
      c.beginPath(); c.arc(w * 0.38, h * 0.55, 52, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#22c55e';
      for (let i = 0; i < 14; i++) {
        c.beginPath();
        c.arc(w * 0.5 + Math.cos(i) * 44, h * 0.56 + Math.sin(i * 2) * 32, 8, 0, Math.PI * 2);
        c.fill();
      }
    } else if (scene === 'starry_fuji') {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#020617');
      g.addColorStop(0.6, '#1e1b4b');
      g.addColorStop(1, '#0f172a');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // 天の川
      c.save();
      c.translate(w * 0.5, h * 0.35);
      c.rotate(-0.45);
      const mw = c.createRadialGradient(0, 0, 10, 0, 0, 260);
      mw.addColorStop(0, 'rgba(165, 180, 252, 0.45)');
      mw.addColorStop(1, 'rgba(165, 180, 252, 0)');
      c.fillStyle = mw;
      c.fillRect(-350, -90, 700, 180);
      c.restore();
      for (let i = 0; i < 120; i++) {
        c.fillStyle = `rgba(255,255,255,${0.3 + ((i * 17) % 70) / 100})`;
        c.beginPath();
        c.arc((i * 83) % w, (i * 53) % (h * 0.68), 0.9 + (i % 3) * 0.7, 0, Math.PI * 2);
        c.fill();
      }
      // 富士山と逆さ富士
      c.fillStyle = '#0f172a';
      c.beginPath(); c.moveTo(w * 0.14, h * 0.74); c.lineTo(w * 0.44, h * 0.38); c.lineTo(w * 0.56, h * 0.38); c.lineTo(w * 0.86, h * 0.74); c.fill();
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(w * 0.38, h * 0.46); c.lineTo(w * 0.44, h * 0.38); c.lineTo(w * 0.56, h * 0.38); c.lineTo(w * 0.62, h * 0.46); c.fill();
      c.fillStyle = 'rgba(30, 58, 138, 0.45)';
      c.fillRect(0, h * 0.74, w, h * 0.26);
    } else if (scene === 'sunset_beach') {
      const g = c.createLinearGradient(0, 0, 0, h * 0.62);
      g.addColorStop(0, '#312e81');
      g.addColorStop(0.5, '#db2777');
      g.addColorStop(1, '#fb923c');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h * 0.62);
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(w * 0.5, h * 0.56, 68, 0, Math.PI * 2); c.fill();
      const sea = c.createLinearGradient(0, h * 0.62, 0, h);
      sea.addColorStop(0, '#9d174d');
      sea.addColorStop(0.6, '#1e3a8a');
      sea.addColorStop(1, '#0f172a');
      c.fillStyle = sea;
      c.fillRect(0, h * 0.62, w, h * 0.38);
      for (let i = 0; i < 16; i++) {
        c.fillStyle = 'rgba(254, 240, 138, 0.55)';
        const rw = 120 - i * 5;
        c.fillRect(w * 0.5 - rw / 2, h * 0.64 + i * 10, rw, 3.5);
      }
    } else if (scene === 'sunflower_field') {
      const sky = c.createLinearGradient(0, 0, 0, h * 0.58);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#7dd3fc');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h * 0.58);
      // 入道雲
      c.fillStyle = '#ffffff';
      [210, 265, 320, 520, 570].forEach((cx, i) => {
        c.beginPath(); c.arc(cx, 150 + (i % 2) * 24, 48 + (i % 3) * 12, 0, Math.PI * 2); c.fill();
      });
      c.fillStyle = '#15803d';
      c.fillRect(0, h * 0.55, w, h * 0.45);
      for (let i = 0; i < 14; i++) {
        const fx = 55 + (i % 7) * 102 + (i >= 7 ? 38 : 0);
        const fy = i < 7 ? 320 : 415;
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(fx, fy, 36, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#713f12';
        c.beginPath(); c.arc(fx, fy, 17, 0, Math.PI * 2); c.fill();
      }
    } else if (scene === 'sakura_river') {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#e0f2fe');
      g.addColorStop(0.55, '#fce7f3');
      g.addColorStop(1, '#7dd3fc');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // 桜の満開の枝
      const pinks = ['#fbcfe8', '#f9a8d4', '#f472b6', '#ffffff'];
      for (let i = 0; i < 75; i++) {
        c.fillStyle = pinks[i % pinks.length];
        c.beginPath();
        c.arc(((i * 71) % w), ((i * 29) % 260), 22 + (i % 4) * 12, 0, Math.PI * 2);
        c.fill();
      }
      // 川と花びら
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.moveTo(w * 0.25, h); c.lineTo(w * 0.45, h * 0.52); c.lineTo(w * 0.58, h * 0.52); c.lineTo(w * 0.85, h); c.fill();
      c.fillStyle = '#fbcfe8';
      for (let i = 0; i < 40; i++) {
        c.beginPath(); c.ellipse(220 + ((i * 37) % 340), 280 + ((i * 23) % 210), 6, 3, i, 0, Math.PI * 2); c.fill();
      }
    } else {
      // cat_window
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(1, '#fdba74');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#78350f';
      c.fillRect(0, h * 0.72, w, h * 0.28);
      // 猫のシルエット
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(w * 0.5, h * 0.62, 85, 62, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(w * 0.42, h * 0.44, 48, 0, Math.PI * 2); c.fill();
      // 耳
      c.beginPath(); c.moveTo(w * 0.36, h * 0.38); c.lineTo(w * 0.34, h * 0.28); c.lineTo(w * 0.41, h * 0.35); c.fill();
      c.beginPath(); c.moveTo(w * 0.43, h * 0.35); c.lineTo(w * 0.48, h * 0.28); c.lineTo(w * 0.49, h * 0.39); c.fill();
      // 眠そうな目
      c.strokeStyle = '#fde047';
      c.lineWidth = 3;
      c.beginPath(); c.arc(w * 0.39, h * 0.44, 8, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(w * 0.45, h * 0.44, 8, 0.2, Math.PI - 0.2); c.stroke();
    }

    const url = cv.toDataURL('image/jpeg', 0.86);
    sceneUrlCache.set(scene, url);
    return url;
  }

  // =========================================================================
  // 2. 編集スタイル & サニタイズ
  // =========================================================================
  function defaultEdit() {
    return { preset: 'none', b: 100, c: 100, s: 100, sep: 0, hue: 0, rotate: 0 };
  }

  function sanitizeEdit(raw) {
    if (!raw || typeof raw !== 'object') return defaultEdit();
    return {
      preset: typeof raw.preset === 'string' ? raw.preset : 'none',
      b: Math.round(clampNum(raw.b, 50, 160, 100)),
      c: Math.round(clampNum(raw.c, 50, 170, 100)),
      s: Math.round(clampNum(raw.s, 0, 200, 100)),
      sep: Math.round(clampNum(raw.sep, 0, 100, 0)),
      hue: Math.round(clampNum(raw.hue, -180, 180, 0)),
      rotate: normalizeRotate(raw.rotate),
    };
  }

  function buildFilterCss(edit) {
    const e = sanitizeEdit(edit);
    return `brightness(${e.b}%) contrast(${e.c}%) saturate(${e.s}%) sepia(${e.sep}%) hue-rotate(${e.hue}deg)`;
  }

  function tileTransformCss(rotate, scaleFactor = 1.34) {
    const r = normalizeRotate(rotate);
    return r % 180 !== 0 ? `rotate(${r}deg) scale(${scaleFactor})` : `rotate(${r}deg)`;
  }

  function formatDateHeading(dateStr) {
    if (!dateStr) return '日付不明';
    const [y, m, d] = String(dateStr).split('-').map(Number);
    if (!y || !m || !d) return String(dateStr);
    const dt = new Date(y, m - 1, d);
    const w = ['日', '月', '火', '水', '木', '金', '土'][dt.getDay()];
    return `${y}年${m}月${d}日（${w}）`;
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // アップロード画像を保存用にリサイズ圧縮（localStorage容量対策・無効blob保存を回避）
  function compressImageFile(file) {
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 960;
          let w = img.naturalWidth || 800;
          let h = img.naturalHeight || 600;
          const scale = Math.min(1, maxSide / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          const ctx2d = cv.getContext('2d');
          if (!ctx2d) {
            resolve(null);
            return;
          }
          ctx2d.drawImage(img, 0, 0, w, h);
          const mime = file.type === 'image/png' || file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
          const dataUrl = cv.toDataURL(mime, 0.82);
          if (!dataUrl || !dataUrl.startsWith('data:image/')) {
            resolve(null);
            return;
          }
          resolve({ dataUrl, width: w, height: h });
        } catch {
          resolve(null);
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  }

  // =========================================================================
  // 3. スタイル & 永続ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yph-app, .yph-app * {
        box-sizing: border-box;
      }
      .yph-app [hidden] {
        display: none !important;
      }
      .yph-app button,
      .yph-app input,
      .yph-app textarea {
        font-family: inherit;
      }
      .yph-app button:focus-visible,
      .yph-app input:focus-visible,
      .yph-app textarea:focus-visible,
      .yph-tile:focus-visible,
      .yph-mem-card:focus-visible,
      .yph-album-card:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 1px;
      }
      .yph-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
        container-type: inline-size;
        container-name: yph;
      }
      .yph-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yph-brand {
        border: none;
        background: none;
        color: var(--text);
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 15.5px;
        font-weight: 900;
        letter-spacing: -0.02em;
        cursor: pointer;
        padding: 0;
        white-space: nowrap;
      }
      .yph-search {
        flex: 1;
        min-width: 170px;
        max-width: 420px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 13px;
        font-size: 12px;
        outline: none;
      }
      .yph-search:focus {
        border-color: #3b82f6;
      }
      .yph-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 12px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yph-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yph-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .yph-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #2563eb, #3b82f6);
        color: #fff;
      }
      .yph-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yph-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.38);
      }
      [data-theme="light"] .yph-btn.is-danger {
        color: #dc2626;
      }
      /* 本体レイアウト */
      .yph-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      .yph-sidebar {
        width: 185px;
        flex-shrink: 0;
        padding: 12px 9px;
        border-right: 1px solid var(--border);
        background: var(--tile-bg);
        display: flex;
        flex-direction: column;
        gap: 4px;
        overflow-y: auto;
      }
      .yph-nav-item {
        border: none;
        background: transparent;
        color: var(--text);
        padding: 8px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        text-align: left;
        white-space: nowrap;
      }
      .yph-nav-item:hover {
        background: var(--hover);
      }
      .yph-nav-item.is-active {
        background: rgba(59, 130, 246, 0.18);
        color: #60a5fa;
        font-weight: 900;
      }
      [data-theme="light"] .yph-nav-item.is-active {
        color: #2563eb;
      }
      .yph-storage {
        margin-top: auto;
        padding: 10px 9px 4px;
        border-top: 1px solid var(--border);
        font-size: 10.5px;
        color: var(--text-muted);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .yph-storage-bar {
        height: 5px;
        border-radius: 999px;
        background: var(--border);
        overflow: hidden;
      }
      .yph-storage-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #10b981);
      }
      /* メインコンテンツ */
      .yph-main {
        flex: 1;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 18px 28px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .yph-main > section {
        flex-shrink: 0;
      }
      /* 思い出ストーリー棚 */
      .yph-memories {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .yph-mem-card {
        position: relative;
        width: 138px;
        height: 178px;
        flex-shrink: 0;
        border-radius: 15px;
        overflow: hidden;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
        transition: transform 0.15s ease;
      }
      .yph-mem-card:hover {
        transform: translateY(-3px);
      }
      .yph-mem-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .yph-mem-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(transparent 45%, rgba(0, 0, 0, 0.82));
        padding: 10px;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        color: #ffffff;
      }
      /* 日付グループ＆写真グリッド */
      .yph-date-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .yph-date-title {
        font-size: 13.5px;
        font-weight: 900;
      }
      .yph-grid {
        display: grid;
        gap: 8px;
      }
      .yph-tile {
        position: relative;
        aspect-ratio: 4 / 3;
        border-radius: 10px;
        overflow: hidden;
        background: var(--tile-bg);
        cursor: pointer;
        border: 2px solid transparent;
        transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .yph-tile:hover {
        transform: scale(1.015);
      }
      .yph-tile.is-selected {
        border-color: #3b82f6;
        transform: scale(0.95);
      }
      .yph-tile img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .yph-check {
        position: absolute;
        left: 7px;
        top: 7px;
        width: 22px;
        height: 22px;
        padding: 0;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.85);
        background: rgba(15, 23, 42, 0.5);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.12s ease, background 0.12s ease;
      }
      .yph-tile:hover .yph-check,
      .yph-tile:focus-within .yph-check,
      .yph-tile.is-selected .yph-check,
      .yph-app.is-selecting .yph-check {
        opacity: 1;
      }
      .yph-tile.is-selected .yph-check {
        background: #3b82f6;
        border-color: #3b82f6;
      }
      .yph-fav-mark {
        position: absolute;
        right: 7px;
        bottom: 6px;
        font-size: 14px;
        color: #facc15;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.75);
        pointer-events: none;
      }
      /* 一括操作バー */
      .yph-sel-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        background: rgba(59, 130, 246, 0.15);
        border-bottom: 1px solid rgba(59, 130, 246, 0.35);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      /* 探索・アルバムカード */
      .yph-album-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 14px;
      }
      .yph-album-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        cursor: pointer;
        flex-shrink: 0;
      }
      .yph-album-cover {
        aspect-ratio: 1 / 1;
        border-radius: 14px;
        overflow: hidden;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .yph-album-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      /* 拡大ビューアー＆エディタ */
      .yph-viewer {
        position: absolute;
        inset: 0;
        background: #090c10;
        color: #f8fafc;
        z-index: 25;
        display: flex;
        flex-direction: column;
      }
      .yph-v-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 14px;
        background: rgba(0, 0, 0, 0.55);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yph-v-btn {
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        padding: 5px 10px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .yph-v-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.18); }
      .yph-v-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .yph-v-btn.is-on { background: #3b82f6; border-color: #3b82f6; }
      .yph-v-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      .yph-v-stage {
        flex: 1;
        min-width: 0;
        min-height: 0;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        overflow: hidden;
        container-type: size;
      }
      .yph-v-stage img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        border-radius: 6px;
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65);
        transition: transform 0.2s ease;
      }
      .yph-v-stage img.is-rotated {
        max-width: 100cqh;
        max-height: 100cqw;
      }
      .yph-v-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: none;
        background: rgba(15, 23, 42, 0.68);
        color: #ffffff;
        font-size: 20px;
        cursor: pointer;
        z-index: 3;
      }
      .yph-v-arrow:hover { background: rgba(59, 130, 246, 0.85); }
      .yph-v-panel {
        width: 285px;
        flex-shrink: 0;
        background: #131820;
        border-left: 1px solid rgba(255, 255, 255, 0.12);
        padding: 14px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .yph-v-input {
        width: 100%;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.07);
        color: #f8fafc;
        padding: 6px 9px;
        font-size: 11.5px;
        outline: none;
      }
      .yph-v-input:focus {
        border-color: #3b82f6;
      }
      .yph-preset-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6px;
      }
      .yph-preset-btn {
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        padding: 6px 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .yph-preset-btn.is-active {
        background: #3b82f6;
        border-color: #3b82f6;
        color: #fff;
      }
      /* 思い出ストーリー再生 */
      .yph-story {
        position: absolute;
        inset: 0;
        background: rgba(5, 8, 14, 0.94);
        z-index: 32;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .yph-story-frame {
        position: relative;
        width: min(440px, 100%);
        height: min(560px, 100%);
        border-radius: 18px;
        overflow: hidden;
        background: #000;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
      }
      .yph-story-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .yph-story-bars {
        position: absolute;
        left: 12px;
        right: 12px;
        top: 12px;
        display: flex;
        gap: 5px;
        z-index: 4;
      }
      .yph-sbar {
        flex: 1;
        height: 3.5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.3);
        overflow: hidden;
      }
      .yph-sbar-fill {
        height: 100%;
        background: #ffffff;
        width: 0%;
      }
      /* ドラッグ＆ドロップガイド */
      .yph-drop-guide {
        position: absolute;
        inset: 10px;
        border: 3px dashed #3b82f6;
        border-radius: 16px;
        background: rgba(37, 99, 235, 0.16);
        backdrop-filter: blur(4px);
        z-index: 40;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        font-weight: 900;
        color: #ffffff;
        pointer-events: none;
      }
      @container yph (max-width: 680px) {
        .yph-sidebar { width: 136px; }
        .yph-main { padding: 12px 12px 24px; }
        .yph-v-body { flex-direction: column; }
        .yph-v-panel {
          width: 100%;
          max-height: 46%;
          border-left: none;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function sanitizePhoto(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    if (!id) return null;
    const src = isSafeImageSrc(raw.src) ? raw.src.trim() : '';
    const scene = typeof raw.scene === 'string' && raw.scene.trim() ? raw.scene.trim() : '';
    if (!src && !scene) return null;
    return {
      id,
      ...(scene ? { scene } : {}),
      ...(src ? { src } : {}),
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : '無題',
      date: typeof raw.date === 'string' ? raw.date.trim() : '',
      time: typeof raw.time === 'string' ? raw.time.trim() : '',
      location: typeof raw.location === 'string' ? raw.location.trim() : '',
      tags: Array.isArray(raw.tags)
        ? raw.tags.map((t) => String(t || '').trim()).filter(Boolean)
        : [],
      camera: typeof raw.camera === 'string' ? raw.camera.trim() : '',
      memo: typeof raw.memo === 'string' ? raw.memo : '',
      favorite: Boolean(raw.favorite),
      trashed: Boolean(raw.trashed),
      edit: sanitizeEdit(raw.edit),
    };
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const seedClone = SEED_PHOTOS.map((p) => ({
      ...p,
      tags: [...p.tags],
      trashed: false,
      edit: defaultEdit(),
    }));
    if (!raw || !Array.isArray(raw.photos)) {
      return {
        photos: seedClone,
        albums: [
          { id: 'alb_travel', title: '2026年 旅行の記録', photoIds: ['ph_3', 'ph_4', 'ph_6', 'ph_7'] },
          { id: 'alb_gourmet', title: 'おいしいもの巡り', photoIds: ['ph_2', 'ph_5'] },
        ],
      };
    }
    const photos = raw.photos.map(sanitizePhoto).filter(Boolean);
    const albums = Array.isArray(raw.albums)
      ? raw.albums
          .filter((a) => a && typeof a === 'object' && typeof a.id === 'string' && a.id.trim())
          .map((a) => ({
            id: a.id.trim(),
            title: typeof a.title === 'string' && a.title.trim() ? a.title.trim() : '無題アルバム',
            photoIds: Array.isArray(a.photoIds)
              ? [...new Set(a.photoIds.filter((pid) => typeof pid === 'string' && pid.trim()))]
              : [],
          }))
      : [];
    return { photos, albums };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiPhotos',
    description: 'Google フォト風の写真管理。思い出ストーリー・場所＆タグ検索・アルバム・フィルター編集・ゴミ箱対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12V4a4 4 0 0 1 4 4v4Z" fill="#ef4444" stroke="none"/><path d="M12 12h8a4 4 0 0 1-4 4h-4Z" fill="#3b82f6" stroke="none"/><path d="M12 12v8a4 4 0 0 1-4-4v-4Z" fill="#22c55e" stroke="none"/><path d="M12 12H4a4 4 0 0 1 4-4h4Z" fill="#facc15" stroke="none"/><circle cx="12" cy="12" r="9.5"/></svg>',
    accent: 'linear-gradient(135deg, #3b82f6, #10b981)',
    width: 980,
    height: 640,
    minWidth: 620,
    minHeight: 460,
    order: 470,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      let isClosed = false;
      let isUploading = false;

      let nav = 'photos'; // 'photos' | 'explore' | 'favorites' | 'albums' | 'album_detail' | 'trash'
      let activeAlbumId = null;
      let searchQ = '';
      let tileMinPx = 165; // 120 | 165 | 225
      const selectedIds = new Set();

      // ビューアー状態
      let viewerId = null;
      let viewerList = [];
      let viewerPanel = 'none'; // 'none' | 'info' | 'edit'
      let slideshowTimer = null;

      // 思い出ストーリー状態
      let storyTimer = null;
      let storyState = null;

      body.innerHTML = `
        <div class="yph-app" tabindex="0">
          <header class="yph-header">
            <button type="button" class="yph-brand" id="yph-logo">
              <span style="display:inline-flex;width:22px;height:22px" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M12 12V3a4.5 4.5 0 0 1 4.5 4.5V12Z" fill="#ef4444"/><path d="M12 12h9a4.5 4.5 0 0 1-4.5 4.5H12Z" fill="#3b82f6"/><path d="M12 12v9a4.5 4.5 0 0 1-4.5-4.5V12Z" fill="#22c55e"/><path d="M12 12H3a4.5 4.5 0 0 1 4.5-4.5H12Z" fill="#facc15"/></svg>
              </span>
              <span>YuiPhotos</span>
            </button>

            <input type="search" class="yph-search" id="yph-q" placeholder="写真を検索（例：東京、海、カフェ、桜、夜景...）" aria-label="写真を検索" />

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px">
              <button type="button" class="yph-btn" id="yph-zoom" title="表示サイズ切替">⊞ 中</button>
              <input type="file" id="yph-upload-in" accept="image/*" multiple hidden />
              <button type="button" class="yph-btn is-primary" id="yph-upload-btn">＋ アップロード</button>
            </div>
          </header>

          <div class="yph-sel-bar" id="yph-sel-bar" hidden>
            <strong id="yph-sel-count">0件選択中</strong>
            <button type="button" class="yph-btn" id="yph-sel-fav">★ お気に入り</button>
            <button type="button" class="yph-btn" id="yph-sel-alb">📚 アルバムに追加</button>
            <button type="button" class="yph-btn" id="yph-sel-alb-rem" hidden>アルバムから外す</button>
            <button type="button" class="yph-btn is-danger" id="yph-sel-trash">🗑 ゴミ箱へ</button>
            <button type="button" class="yph-btn" id="yph-sel-restore" hidden>♻️ 復元</button>
            <button type="button" class="yph-btn is-danger" id="yph-sel-perm" hidden>🗑 完全に削除</button>
            <button type="button" class="yph-btn" id="yph-sel-clear" style="margin-left:auto">選択解除</button>
          </div>

          <div class="yph-body">
            <aside class="yph-sidebar" id="yph-sidebar" aria-label="ナビゲーション"></aside>
            <main class="yph-main" id="yph-main"></main>
          </div>

          <div class="yph-viewer" id="yph-viewer" role="dialog" aria-modal="true" aria-label="写真ビューアー" hidden></div>
          <div class="yph-story" id="yph-story" role="dialog" aria-modal="true" aria-label="思い出ストーリー" hidden></div>
          <div class="yph-drop-guide" id="yph-drop" hidden>📷 ここに写真をドロップしてアップロード</div>
        </div>
      `;

      const appRoot = body.querySelector('.yph-app');
      const sidebarEl = body.querySelector('#yph-sidebar');
      const mainEl = body.querySelector('#yph-main');
      const qInput = body.querySelector('#yph-q');
      const zoomBtn = body.querySelector('#yph-zoom');
      const uploadBtn = body.querySelector('#yph-upload-btn');
      const uploadIn = body.querySelector('#yph-upload-in');
      const selBar = body.querySelector('#yph-sel-bar');
      const selFavBtn = body.querySelector('#yph-sel-fav');
      const selAlbBtn = body.querySelector('#yph-sel-alb');
      const selAlbRemBtn = body.querySelector('#yph-sel-alb-rem');
      const selTrashBtn = body.querySelector('#yph-sel-trash');
      const selRestoreBtn = body.querySelector('#yph-sel-restore');
      const selPermBtn = body.querySelector('#yph-sel-perm');
      const viewerEl = body.querySelector('#yph-viewer');
      const storyEl = body.querySelector('#yph-story');
      const dropEl = body.querySelector('#yph-drop');

      function persist() {
        const ok = storageSet(STORAGE_KEY, store);
        if (!ok) {
          notifySafe('保存容量の上限に達しました', '大きな画像は今回のセッション中のみ表示されます');
        }
        return ok;
      }

      function pruneAlbumRefs() {
        const validIds = new Set(store.photos.map((p) => p.id));
        store.albums.forEach((alb) => {
          alb.photoIds = alb.photoIds.filter((id) => validIds.has(id));
        });
      }

      function getPhotoSrc(p) {
        if (p.src && isSafeImageSrc(p.src)) return p.src;
        if (p.scene) return renderSceneDataUrl(p.scene);
        return '';
      }

      function getActivePhotos() {
        return store.photos
          .filter((p) => !p.trashed)
          .sort((a, b) => `${b.date || ''} ${b.time || ''}`.localeCompare(`${a.date || ''} ${a.time || ''}`));
      }

      function findPhoto(id) {
        return store.photos.find((p) => p.id === id) || null;
      }

      function updateZoomLabel() {
        const label = tileMinPx === 120 ? '小' : tileMinPx === 225 ? '大' : '中';
        zoomBtn.textContent = `⊞ ${label}`;
      }

      function updateSelectionBar() {
        const count = selectedIds.size;
        appRoot.classList.toggle('is-selecting', count > 0);
        selBar.hidden = count === 0;
        body.querySelector('#yph-sel-count').textContent = `${count}件を選択中`;

        const inTrash = nav === 'trash' && !searchQ.trim();
        const inAlbumDetail = nav === 'album_detail' && !searchQ.trim();
        selFavBtn.hidden = inTrash;
        selAlbBtn.hidden = inTrash;
        selTrashBtn.hidden = inTrash;
        selAlbRemBtn.hidden = !inAlbumDetail;
        selRestoreBtn.hidden = !inTrash;
        selPermBtn.hidden = !inTrash;
      }

      // ===== サイドバー描画 =====
      function renderSidebar() {
        const active = getActivePhotos();
        const favCount = active.filter((p) => p.favorite).length;
        const trashCount = store.photos.filter((p) => p.trashed).length;

        let usedBytes = 0;
        store.photos.forEach((p) => {
          if (p.src) usedBytes += p.src.length * 0.75;
          else usedBytes += 2.4 * 1024 * 1024; // 内蔵サンプルの目安容量
        });
        const usedMb = (usedBytes / (1024 * 1024)).toFixed(1);
        const pct = Math.min(100, Math.round((Number(usedMb) / 15000) * 100 * 25));

        sidebarEl.innerHTML = `
          <button type="button" class="yph-nav-item${nav === 'photos' ? ' is-active' : ''}" data-nav="photos">
            <span>🖼️ フォト</span><span style="font-size:10.5px;opacity:0.75">${active.length}</span>
          </button>
          <button type="button" class="yph-nav-item${nav === 'explore' ? ' is-active' : ''}" data-nav="explore">
            <span>🔍 探索</span>
          </button>
          <button type="button" class="yph-nav-item${nav === 'favorites' ? ' is-active' : ''}" data-nav="favorites">
            <span>⭐ お気に入り</span><span style="font-size:10.5px;opacity:0.75">${favCount}</span>
          </button>
          <button type="button" class="yph-nav-item${nav === 'albums' || nav === 'album_detail' ? ' is-active' : ''}" data-nav="albums">
            <span>📚 アルバム</span><span style="font-size:10.5px;opacity:0.75">${store.albums.length}</span>
          </button>
          <button type="button" class="yph-nav-item${nav === 'trash' ? ' is-active' : ''}" data-nav="trash">
            <span>🗑️ ゴミ箱</span>${trashCount ? `<span style="font-size:10.5px;opacity:0.75">${trashCount}</span>` : ''}
          </button>

          <div class="yph-storage">
            <div>☁️ クラウド容量（デモ）</div>
            <div class="yph-storage-bar"><div class="yph-storage-fill" style="width:${Math.max(4, pct)}%"></div></div>
            <div>${usedMb} MB / 15 GB 使用中</div>
          </div>
        `;
      }

      // ===== 写真タイルHTML =====
      function renderPhotoTile(p) {
        const sel = selectedIds.has(p.id);
        const filt = buildFilterCss(p.edit);
        const tfm = tileTransformCss(p.edit?.rotate, 1.34);
        return `
          <div class="yph-tile${sel ? ' is-selected' : ''}" data-photo-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(p.title)}" title="${esc(p.title)}">
            <img src="${esc(getPhotoSrc(p))}" alt="${esc(p.title)}" loading="lazy" style="filter:${filt};transform:${tfm}" />
            <button type="button" class="yph-check" data-toggle-sel="${esc(p.id)}" aria-label="${sel ? '選択を解除' : '写真を選択'}" aria-pressed="${sel ? 'true' : 'false'}">${sel ? '✓' : ''}</button>
            ${p.favorite && !p.trashed ? '<span class="yph-fav-mark" aria-label="お気に入り">★</span>' : ''}
          </div>
        `;
      }

      // ===== 思い出データ生成 =====
      function buildMemories(photos) {
        const list = [];
        const favs = photos.filter((p) => p.favorite);
        if (favs.length >= 2) {
          list.push({ id: 'mem_fav', title: 'お気に入りハイライト', sub: `${favs.length}枚のベストショット`, photos: favs });
        }
        const summer = photos.filter((p) => (p.tags || []).includes('夏') || (p.date || '').includes('-08-'));
        if (summer.length) {
          list.push({ id: 'mem_summer', title: '夏の思い出 2026', sub: '海・星空・ひまわり', photos: summer });
        }
        const night = photos.filter((p) => (p.tags || []).includes('夜景') || (p.tags || []).includes('星空'));
        if (night.length) {
          list.push({ id: 'mem_night', title: 'きらめく夜の風景', sub: '夜景セレクション', photos: night });
        }
        const recent = photos.slice(0, 4);
        if (recent.length) {
          list.push({ id: 'mem_recent', title: '最近のハイライト', sub: 'ピックアップ', photos: recent });
        }
        return list;
      }

      // ===== メインビュー描画 =====
      function renderMain(preserveScroll = false) {
        if (isClosed) return;
        const prevScroll = preserveScroll ? mainEl.scrollTop : 0;

        renderSidebar();
        updateSelectionBar();

        const active = getActivePhotos();
        const q = searchQ.trim().toLowerCase();

        // 検索モード
        if (q) {
          const hits = active.filter(
            (p) =>
              (p.title || '').toLowerCase().includes(q) ||
              (p.location || '').toLowerCase().includes(q) ||
              (p.memo || '').toLowerCase().includes(q) ||
              (p.date || '').includes(q) ||
              (p.tags || []).some((t) => t.toLowerCase().includes(q))
          );
          mainEl.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <strong style="font-size:15px">🔍 「${esc(searchQ)}」の検索結果（${hits.length}枚）</strong>
              <button type="button" class="yph-btn" id="yph-clear-q">検索をクリア</button>
            </div>
            ${
              hits.length
                ? `<div class="yph-grid" style="grid-template-columns:repeat(auto-fill,minmax(${tileMinPx}px,1fr))">${hits
                    .map(renderPhotoTile)
                    .join('')}</div>`
                : '<div style="padding:48px;text-align:center;color:var(--text-muted)">一致する写真が見つかりませんでした。</div>'
            }
          `;
          mainEl.querySelector('#yph-clear-q')?.addEventListener('click', () => {
            searchQ = '';
            qInput.value = '';
            selectedIds.clear();
            renderMain(false);
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 1. フォト（タイムライン）
        if (nav === 'photos') {
          const memories = buildMemories(active);
          const groups = new Map();
          active.forEach((p) => {
            const key = p.date || '日付不明';
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(p);
          });

          mainEl.innerHTML = `
            ${
              memories.length
                ? `
              <section>
                <div style="font-size:13px;font-weight:900;margin-bottom:8px">✨ 思い出</div>
                <div class="yph-memories">
                  ${memories
                    .map((m) => {
                      const cover = m.photos[0];
                      return `
                    <div class="yph-mem-card" data-mem-id="${esc(m.id)}" role="button" tabindex="0" aria-label="${esc(m.title)}">
                      <img src="${esc(getPhotoSrc(cover))}" alt="" style="filter:${buildFilterCss(cover.edit)};transform:${tileTransformCss(cover.edit?.rotate, 1.32)}" />
                      <div class="yph-mem-overlay">
                        <div style="font-weight:900;font-size:12.5px;line-height:1.25">${esc(m.title)}</div>
                        <div style="font-size:10px;opacity:0.85;margin-top:2px">${esc(m.sub)}</div>
                      </div>
                    </div>
                  `;
                    })
                    .join('')}
                </div>
              </section>
            `
                : ''
            }

            ${
              active.length
                ? [...groups.entries()]
                    .map(
                      ([dateKey, items]) => `
                    <section>
                      <div class="yph-date-head">
                        <div class="yph-date-title">${esc(formatDateHeading(dateKey))}</div>
                        <span style="font-size:10.5px;color:var(--text-muted)">${items.length}枚</span>
                      </div>
                      <div class="yph-grid" style="grid-template-columns:repeat(auto-fill,minmax(${tileMinPx}px,1fr))">
                        ${items.map(renderPhotoTile).join('')}
                      </div>
                    </section>
                  `
                    )
                    .join('')
                : '<div style="padding:52px;text-align:center;color:var(--text-muted)">写真がありません。右上の「＋ アップロード」またはドラッグ＆ドロップで追加しましょう。</div>'
            }
          `;

          mainEl.querySelectorAll('[data-mem-id]').forEach((card) => {
            const open = () => {
              const found = memories.find((m) => m.id === card.dataset.memId);
              if (found) openMemoryStory(found);
            };
            card.addEventListener('click', open);
            card.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
              }
            });
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 2. 探索（場所・タグ別）
        if (nav === 'explore') {
          const placeMap = new Map();
          const tagMap = new Map();
          active.forEach((p) => {
            if (p.location) {
              const pref = p.location.split(/[\s ]+/)[0];
              if (pref) {
                if (!placeMap.has(pref)) placeMap.set(pref, []);
                placeMap.get(pref).push(p);
              }
            }
            (p.tags || []).forEach((t) => {
              if (!tagMap.has(t)) tagMap.set(t, []);
              tagMap.get(t).push(p);
            });
          });

          const renderExploreCard = (label, queryVal, list) => {
            const cover = list[0];
            return `
              <div class="yph-album-card" data-quick-q="${esc(queryVal)}" role="button" tabindex="0">
                <div class="yph-album-cover">
                  <img src="${esc(getPhotoSrc(cover))}" alt="" style="filter:${buildFilterCss(cover.edit)};transform:rotate(${normalizeRotate(cover.edit?.rotate)}deg)" />
                </div>
                <div style="font-weight:800;font-size:12.5px">${esc(label)}</div>
                <div style="font-size:10.5px;color:var(--text-muted)">${list.length}枚</div>
              </div>
            `;
          };

          mainEl.innerHTML = `
            <section>
              <div style="font-size:14px;font-weight:900;margin-bottom:10px">📍 撮影場所</div>
              ${
                placeMap.size
                  ? `<div class="yph-album-grid">${[...placeMap.entries()].map(([place, list]) => renderExploreCard(place, place, list)).join('')}</div>`
                  : '<div style="color:var(--text-muted)">撮影場所が設定された写真はありません。</div>'
              }
            </section>
            <section>
              <div style="font-size:14px;font-weight:900;margin-bottom:10px">🏷️ 被写体・タグ</div>
              ${
                tagMap.size
                  ? `<div class="yph-album-grid">${[...tagMap.entries()].map(([tag, list]) => renderExploreCard(`#${tag}`, tag, list)).join('')}</div>`
                  : '<div style="color:var(--text-muted)">タグが設定された写真はありません。</div>'
              }
            </section>
          `;

          mainEl.querySelectorAll('[data-quick-q]').forEach((el) => {
            const go = () => {
              searchQ = el.dataset.quickQ;
              qInput.value = searchQ;
              selectedIds.clear();
              renderMain(false);
            };
            el.addEventListener('click', go);
            el.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                go();
              }
            });
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 3. お気に入り
        if (nav === 'favorites') {
          const favs = active.filter((p) => p.favorite);
          mainEl.innerHTML = `
            <div style="font-size:15px;font-weight:900">⭐ お気に入り（${favs.length}枚）</div>
            ${
              favs.length
                ? `<div class="yph-grid" style="grid-template-columns:repeat(auto-fill,minmax(${tileMinPx}px,1fr))">${favs
                    .map(renderPhotoTile)
                    .join('')}</div>`
                : '<div style="padding:48px;text-align:center;color:var(--text-muted)">お気に入りに登録した写真がここに表示されます。</div>'
            }
          `;
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 4. アルバム一覧
        if (nav === 'albums') {
          mainEl.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <strong style="font-size:15px">📚 アルバム（${store.albums.length}個）</strong>
              <button type="button" class="yph-btn is-primary" id="yph-new-alb">＋ 新しいアルバム</button>
            </div>
            ${
              store.albums.length
                ? `<div class="yph-album-grid">
                    ${store.albums
                      .map((alb) => {
                        const items = alb.photoIds.map(findPhoto).filter((p) => p && !p.trashed);
                        const cover = items[0]
                          ? `<img src="${esc(getPhotoSrc(items[0]))}" alt="" style="filter:${buildFilterCss(items[0].edit)};transform:rotate(${normalizeRotate(items[0].edit?.rotate)}deg)" />`
                          : '<span style="font-size:34px;opacity:0.5" aria-hidden="true">📚</span>';
                        return `
                          <div class="yph-album-card" data-open-alb="${esc(alb.id)}" role="button" tabindex="0">
                            <div class="yph-album-cover">${cover}</div>
                            <div style="font-weight:800;font-size:12.5px">${esc(alb.title)}</div>
                            <div style="font-size:10.5px;color:var(--text-muted)">${items.length}枚のアイテム</div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
                : '<div style="padding:48px;text-align:center;color:var(--text-muted)">アルバムはまだありません。「＋ 新しいアルバム」から作成できます。</div>'
            }
          `;

          mainEl.querySelector('#yph-new-alb').addEventListener('click', () => {
            const name = window.prompt('新しいアルバム名を入力してください', '思い出アルバム');
            if (!name || !name.trim()) return;
            store.albums.unshift({ id: `alb_${Date.now().toString(36)}`, title: name.trim(), photoIds: [] });
            persist();
            renderMain(false);
          });

          mainEl.querySelectorAll('[data-open-alb]').forEach((el) => {
            const open = () => {
              activeAlbumId = el.dataset.openAlb;
              selectedIds.clear();
              nav = 'album_detail';
              renderMain(false);
            };
            el.addEventListener('click', open);
            el.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
              }
            });
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 5. アルバム詳細
        if (nav === 'album_detail') {
          const alb = store.albums.find((a) => a.id === activeAlbumId);
          if (!alb) {
            nav = 'albums';
            renderMain(false);
            return;
          }
          const items = alb.photoIds.map(findPhoto).filter((p) => p && !p.trashed);

          mainEl.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <button type="button" class="yph-btn" id="yph-alb-back">← アルバム一覧</button>
                <strong style="font-size:16px">${esc(alb.title)}</strong>
                <span style="font-size:11px;color:var(--text-muted)">（${items.length}枚）</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${items.length ? '<button type="button" class="yph-btn is-primary" id="yph-alb-story">▶ スライドショー</button>' : ''}
                <button type="button" class="yph-btn" id="yph-alb-rename">名前変更</button>
                <button type="button" class="yph-btn is-danger" id="yph-alb-del">アルバム削除</button>
              </div>
            </div>
            ${
              items.length
                ? `<div class="yph-grid" style="grid-template-columns:repeat(auto-fill,minmax(${tileMinPx}px,1fr))">${items
                    .map(renderPhotoTile)
                    .join('')}</div>`
                : '<div style="padding:48px;text-align:center;color:var(--text-muted)">このアルバムにはまだ写真がありません。「フォト」画面で写真を選んで追加できます。</div>'
            }
          `;

          mainEl.querySelector('#yph-alb-back').addEventListener('click', () => {
            selectedIds.clear();
            nav = 'albums';
            renderMain(false);
          });
          mainEl.querySelector('#yph-alb-story')?.addEventListener('click', () => {
            openMemoryStory({ title: alb.title, sub: `${items.length}枚`, photos: items });
          });
          mainEl.querySelector('#yph-alb-rename').addEventListener('click', () => {
            const name = window.prompt('新しいアルバム名を入力してください', alb.title);
            if (!name || !name.trim()) return;
            alb.title = name.trim();
            persist();
            renderMain(true);
          });
          mainEl.querySelector('#yph-alb-del').addEventListener('click', () => {
            if (!window.confirm(`アルバム「${alb.title}」を削除しますか？（写真自体は消えません）`)) return;
            store.albums = store.albums.filter((a) => a.id !== alb.id);
            selectedIds.clear();
            persist();
            nav = 'albums';
            renderMain(false);
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
          return;
        }

        // 6. ゴミ箱
        if (nav === 'trash') {
          const trashed = store.photos.filter((p) => p.trashed);
          mainEl.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
              <div>
                <strong style="font-size:15px">🗑️ ゴミ箱（${trashed.length}枚）</strong>
                <div style="font-size:11px;color:var(--text-muted)">写真をクリックして復元または完全削除できます</div>
              </div>
              ${trashed.length ? '<button type="button" class="yph-btn is-danger" id="yph-empty-trash">ゴミ箱を空にする</button>' : ''}
            </div>
            ${
              trashed.length
                ? `<div class="yph-grid" style="grid-template-columns:repeat(auto-fill,minmax(${tileMinPx}px,1fr))">${trashed
                    .map(renderPhotoTile)
                    .join('')}</div>`
                : '<div style="padding:48px;text-align:center;color:var(--text-muted)">ゴミ箱は空です。</div>'
            }
          `;
          mainEl.querySelector('#yph-empty-trash')?.addEventListener('click', () => {
            if (!window.confirm('ゴミ箱の写真をすべて完全に削除しますか？')) return;
            store.photos = store.photos.filter((p) => !p.trashed);
            pruneAlbumRefs();
            selectedIds.clear();
            persist();
            notifySafe('ゴミ箱を空にしました');
            renderMain(false);
          });
          if (preserveScroll) mainEl.scrollTop = prevScroll;
        }
      }

      // ===== 拡大ビューアー＆非破壊エディタ =====
      function stopSlideshow() {
        if (slideshowTimer) {
          clearInterval(slideshowTimer);
          slideshowTimer = null;
        }
      }

      function startSlideshowInterval() {
        stopSlideshow();
        if (viewerList.length <= 1) return;
        slideshowTimer = setInterval(() => {
          if (isClosed || !viewerId || viewerList.length <= 1) {
            stopSlideshow();
            return;
          }
          const curIdx = viewerList.indexOf(viewerId);
          const nextId = viewerList[(curIdx + 1) % viewerList.length];
          if (nextId) openViewer(nextId, viewerList);
        }, 3000);
      }

      function closeViewer() {
        stopSlideshow();
        viewerId = null;
        viewerEl.hidden = true;
        viewerEl.innerHTML = '';
        renderMain(true);
        appRoot.focus();
      }

      function downloadEditedPhoto(p) {
        const src = getPhotoSrc(p);
        if (!src) {
          notifySafe('書き出しに失敗しました', '画像データが見つかりません');
          return;
        }
        const img = new Image();
        if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const rot = normalizeRotate(p.edit?.rotate);
            const swap = rot === 90 || rot === 270;
            const nw = img.naturalWidth || 1;
            const nh = img.naturalHeight || 1;
            const cv = document.createElement('canvas');
            cv.width = swap ? nh : nw;
            cv.height = swap ? nw : nh;
            const c = cv.getContext('2d');
            if (!c) {
              notifySafe('書き出しに失敗しました', 'Canvasの初期化に失敗しました');
              return;
            }
            if ('filter' in c) c.filter = buildFilterCss(p.edit);
            c.translate(cv.width / 2, cv.height / 2);
            c.rotate((rot * Math.PI) / 180);
            c.drawImage(img, -nw / 2, -nh / 2);
            const url = cv.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            const baseName = (p.title || 'photo').replace(/[\\/:*?"<>|]/g, '_').trim() || 'photo';
            a.download = `${baseName}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            notifySafe('写真を書き出しました', a.download);
          } catch {
            notifySafe('書き出しに失敗しました', 'セキュリティ制限により書き出せませんでした');
          }
        };
        img.onerror = () => {
          notifySafe('書き出しに失敗しました', '画像を読み込めませんでした');
        };
        img.src = src;
      }

      function openViewer(photoId, listIds = null) {
        const p = findPhoto(photoId);
        if (!p) {
          closeViewer();
          return;
        }
        viewerId = p.id;
        if (listIds) viewerList = [...listIds];
        else if (!viewerList.includes(p.id)) {
          viewerList = (p.trashed ? store.photos.filter((x) => x.trashed) : getActivePhotos()).map((x) => x.id);
        }
        if (!p.edit) p.edit = defaultEdit();
        else p.edit = sanitizeEdit(p.edit);

        const idx = viewerList.indexOf(p.id);
        const hasPrev = idx > 0;
        const hasNext = idx >= 0 && idx < viewerList.length - 1;
        const rot = normalizeRotate(p.edit.rotate);
        const isRot = rot % 180 !== 0;

        let panelHtml = '';
        if (viewerPanel === 'info') {
          panelHtml = `
            <aside class="yph-v-panel">
              <strong style="font-size:13.5px">ℹ️ 写真の情報</strong>
              <div>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:3px">タイトル</div>
                <input type="text" class="yph-v-input" id="yph-ed-title" value="${esc(p.title || '')}" />
              </div>
              <div>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:3px">説明・メモ</div>
                <textarea class="yph-v-input" id="yph-ed-memo" rows="3" style="resize:vertical">${esc(p.memo || '')}</textarea>
              </div>
              <div>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:3px">場所</div>
                <input type="text" class="yph-v-input" id="yph-ed-loc" value="${esc(p.location || '')}" />
              </div>
              <div>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:3px">タグ（スペース区切り）</div>
                <input type="text" class="yph-v-input" id="yph-ed-tags" value="${esc((p.tags || []).join(' '))}" />
              </div>
              <button type="button" class="yph-btn is-primary" id="yph-info-save" style="justify-content:center">情報を保存</button>

              <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;font-size:11px;color:#94a3b8;display:flex;flex-direction:column;gap:5px">
                <div>📅 ${esc(formatDateHeading(p.date))} ${esc(p.time || '')}</div>
                <div>📷 ${esc(p.camera || 'デジタル写真')}</div>
              </div>
            </aside>
          `;
        } else if (viewerPanel === 'edit') {
          const e = p.edit;
          panelHtml = `
            <aside class="yph-v-panel">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:13.5px">🎨 フォト編集</strong>
                <button type="button" class="yph-v-btn" id="yph-edit-reset" style="padding:3px 8px;font-size:10.5px">元に戻す</button>
              </div>

              <div>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:5px">フィルター</div>
                <div class="yph-preset-grid">
                  ${FILTER_PRESETS.map(
                    (pr) => `<button type="button" class="yph-preset-btn${e.preset === pr.id ? ' is-active' : ''}" data-preset="${pr.id}">${esc(pr.label)}</button>`
                  ).join('')}
                </div>
              </div>

              <label style="display:flex;flex-direction:column;gap:3px;font-size:11px">
                <div style="display:flex;justify-content:space-between"><span>☀️ 明るさ</span><span id="yph-val-b">${e.b}%</span></div>
                <input type="range" id="yph-sl-b" min="50" max="160" value="${e.b}" />
              </label>

              <label style="display:flex;flex-direction:column;gap:3px;font-size:11px">
                <div style="display:flex;justify-content:space-between"><span>🌓 コントラスト</span><span id="yph-val-c">${e.c}%</span></div>
                <input type="range" id="yph-sl-c" min="50" max="170" value="${e.c}" />
              </label>

              <label style="display:flex;flex-direction:column;gap:3px;font-size:11px">
                <div style="display:flex;justify-content:space-between"><span>🌈 彩度</span><span id="yph-val-s">${e.s}%</span></div>
                <input type="range" id="yph-sl-s" min="0" max="200" value="${e.s}" />
              </label>

              <div style="display:flex;gap:6px;margin-top:4px">
                <button type="button" class="yph-v-btn" id="yph-rot-l" style="flex:1">↺ 左90°</button>
                <button type="button" class="yph-v-btn" id="yph-rot-r" style="flex:1">↻ 右90°</button>
              </div>
              <button type="button" class="yph-btn is-primary" id="yph-edit-done" style="justify-content:center;margin-top:4px">✓ 編集を完了</button>
            </aside>
          `;
        }

        viewerEl.hidden = false;
        viewerEl.innerHTML = `
          <div class="yph-v-top">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <button type="button" class="yph-v-btn" id="yph-v-close">← 戻る</button>
              <strong style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.title || '無題')}</strong>
              <span style="font-size:11px;color:#94a3b8;white-space:nowrap">${Math.max(1, idx + 1)} / ${viewerList.length}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${
                p.trashed
                  ? `
                <button type="button" class="yph-v-btn is-on" id="yph-v-restore">♻️ 復元する</button>
                <button type="button" class="yph-v-btn" id="yph-v-perm" style="color:#f87171">🗑 完全に削除</button>
              `
                  : `
                <button type="button" class="yph-v-btn${slideshowTimer ? ' is-on' : ''}" id="yph-v-slide"${viewerList.length <= 1 ? ' disabled' : ''}>${slideshowTimer ? '⏸ 停止' : '▶ スライド'}</button>
                <button type="button" class="yph-v-btn${viewerPanel === 'edit' ? ' is-on' : ''}" id="yph-v-edit">🎨 編集</button>
                <button type="button" class="yph-v-btn${p.favorite ? ' is-on' : ''}" id="yph-v-fav">${p.favorite ? '★ お気に入り済' : '☆ お気に入り'}</button>
                <button type="button" class="yph-v-btn" id="yph-v-alb">📚 アルバム</button>
                <button type="button" class="yph-v-btn" id="yph-v-dl">⬇ 保存</button>
                <button type="button" class="yph-v-btn${viewerPanel === 'info' ? ' is-on' : ''}" id="yph-v-info">ℹ️ 情報</button>
                <button type="button" class="yph-v-btn" id="yph-v-trash" aria-label="ゴミ箱へ移動" style="color:#f87171">🗑</button>
              `
              }
            </div>
          </div>
          <div class="yph-v-body">
            <div class="yph-v-stage">
              ${hasPrev ? '<button type="button" class="yph-v-arrow" id="yph-v-prev" aria-label="前の写真" style="left:14px">‹</button>' : ''}
              <img id="yph-v-img" class="${isRot ? 'is-rotated' : ''}" src="${esc(getPhotoSrc(p))}" alt="${esc(p.title)}" style="filter:${buildFilterCss(p.edit)};transform:rotate(${rot}deg)" />
              ${hasNext ? '<button type="button" class="yph-v-arrow" id="yph-v-next" aria-label="次の写真" style="right:14px">›</button>' : ''}
            </div>
            ${panelHtml}
          </div>
        `;

        viewerEl.querySelector('#yph-v-close').addEventListener('click', closeViewer);
        viewerEl.querySelector('#yph-v-prev')?.addEventListener('click', () => {
          if (slideshowTimer) startSlideshowInterval();
          openViewer(viewerList[idx - 1], viewerList);
        });
        viewerEl.querySelector('#yph-v-next')?.addEventListener('click', () => {
          if (slideshowTimer) startSlideshowInterval();
          openViewer(viewerList[idx + 1], viewerList);
        });

        viewerEl.querySelector('#yph-v-restore')?.addEventListener('click', () => {
          p.trashed = false;
          selectedIds.delete(p.id);
          persist();
          notifySafe('写真を復元しました', p.title);
          closeViewer();
        });

        viewerEl.querySelector('#yph-v-perm')?.addEventListener('click', () => {
          if (!window.confirm('この写真を完全に削除しますか？')) return;
          store.photos = store.photos.filter((x) => x.id !== p.id);
          selectedIds.delete(p.id);
          pruneAlbumRefs();
          persist();
          notifySafe('写真を完全に削除しました');
          closeViewer();
        });

        viewerEl.querySelector('#yph-v-slide')?.addEventListener('click', () => {
          if (slideshowTimer) {
            stopSlideshow();
          } else {
            viewerPanel = 'none';
            startSlideshowInterval();
          }
          openViewer(p.id, viewerList);
        });

        viewerEl.querySelector('#yph-v-fav')?.addEventListener('click', () => {
          p.favorite = !p.favorite;
          persist();
          openViewer(p.id, viewerList);
        });

        viewerEl.querySelector('#yph-v-alb')?.addEventListener('click', () => {
          promptAddPhotosToAlbum([p.id]);
        });
        viewerEl.querySelector('#yph-v-dl')?.addEventListener('click', () => downloadEditedPhoto(p));

        viewerEl.querySelector('#yph-v-trash')?.addEventListener('click', () => {
          p.trashed = true;
          selectedIds.delete(p.id);
          persist();
          notifySafe('ゴミ箱へ移動しました', p.title);
          closeViewer();
        });

        viewerEl.querySelector('#yph-v-info')?.addEventListener('click', () => {
          stopSlideshow();
          viewerPanel = viewerPanel === 'info' ? 'none' : 'info';
          openViewer(p.id, viewerList);
        });

        viewerEl.querySelector('#yph-v-edit')?.addEventListener('click', () => {
          stopSlideshow();
          viewerPanel = viewerPanel === 'edit' ? 'none' : 'edit';
          openViewer(p.id, viewerList);
        });

        // 情報保存
        viewerEl.querySelector('#yph-info-save')?.addEventListener('click', () => {
          p.title = viewerEl.querySelector('#yph-ed-title').value.trim() || '無題';
          p.memo = viewerEl.querySelector('#yph-ed-memo').value.trim();
          p.location = viewerEl.querySelector('#yph-ed-loc').value.trim();
          p.tags = viewerEl.querySelector('#yph-ed-tags').value.trim().split(/[\s,、]+/).filter(Boolean);
          persist();
          notifySafe('写真情報を保存しました', p.title);
          openViewer(p.id, viewerList);
        });

        // 編集ライブ反映
        const vImg = viewerEl.querySelector('#yph-v-img');
        const applyLiveEdit = () => {
          const curRot = normalizeRotate(p.edit.rotate);
          vImg.style.filter = buildFilterCss(p.edit);
          vImg.style.transform = `rotate(${curRot}deg)`;
          vImg.classList.toggle('is-rotated', curRot % 180 !== 0);
        };

        viewerEl.querySelectorAll('[data-preset]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pr = FILTER_PRESETS.find((x) => x.id === btn.dataset.preset);
            if (!pr) return;
            p.edit = { ...p.edit, preset: pr.id, b: pr.b, c: pr.c, s: pr.s, sep: pr.sep, hue: pr.hue };
            persist();
            openViewer(p.id, viewerList);
          });
        });

        ['b', 'c', 's'].forEach((k) => {
          const sl = viewerEl.querySelector(`#yph-sl-${k}`);
          const lbl = viewerEl.querySelector(`#yph-val-${k}`);
          sl?.addEventListener('input', () => {
            p.edit[k] = Number(sl.value);
            p.edit.preset = 'custom';
            lbl.textContent = `${sl.value}%`;
            applyLiveEdit();
          });
          sl?.addEventListener('change', () => {
            persist();
          });
        });

        viewerEl.querySelector('#yph-rot-l')?.addEventListener('click', () => {
          p.edit.rotate = normalizeRotate((p.edit.rotate || 0) - 90);
          persist();
          applyLiveEdit();
        });
        viewerEl.querySelector('#yph-rot-r')?.addEventListener('click', () => {
          p.edit.rotate = normalizeRotate((p.edit.rotate || 0) + 90);
          persist();
          applyLiveEdit();
        });
        viewerEl.querySelector('#yph-edit-reset')?.addEventListener('click', () => {
          p.edit = defaultEdit();
          persist();
          openViewer(p.id, viewerList);
        });
        viewerEl.querySelector('#yph-edit-done')?.addEventListener('click', () => {
          persist();
          notifySafe('編集内容を保存しました', p.title);
          viewerPanel = 'none';
          openViewer(p.id, viewerList);
        });
      }

      // ===== 思い出ストーリー再生 =====
      function closeStory() {
        if (storyTimer) {
          clearInterval(storyTimer);
          storyTimer = null;
        }
        storyState = null;
        storyEl.hidden = true;
        storyEl.innerHTML = '';
        appRoot.focus();
      }

      function renderStoryFrame() {
        if (!storyState || !storyState.items.length) return;
        const { memoryTitle, items, sIdx, progress, paused } = storyState;
        const cur = items[sIdx];
        const tfm = tileTransformCss(cur.edit?.rotate, 1.28);

        storyEl.hidden = false;
        storyEl.innerHTML = `
          <div class="yph-story-frame">
            <div class="yph-story-bars">
              ${items
                .map(
                  (_, i) =>
                    `<div class="yph-sbar"><div class="yph-sbar-fill" id="yph-sb-${i}" style="width:${i < sIdx ? 100 : i === sIdx ? progress : 0}%"></div></div>`
                )
                .join('')}
            </div>
            <div style="position:absolute;right:12px;top:24px;z-index:5;display:flex;gap:6px">
              <button type="button" id="yph-st-toggle" aria-label="${paused ? '再生' : '一時停止'}" style="border:none;border-radius:50%;width:30px;height:30px;background:rgba(0,0,0,0.55);color:#fff;cursor:pointer;font-weight:900">${paused ? '▶' : '⏸'}</button>
              <button type="button" id="yph-st-close" aria-label="閉じる" style="border:none;border-radius:50%;width:30px;height:30px;background:rgba(0,0,0,0.55);color:#fff;cursor:pointer;font-weight:900">✕</button>
            </div>
            <img src="${esc(getPhotoSrc(cur))}" alt="${esc(cur.title || '')}" style="filter:${buildFilterCss(cur.edit)};transform:${tfm}" />
            <div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0.45) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.85) 100%);pointer-events:none"></div>
            <div style="position:absolute;left:16px;right:16px;bottom:18px;color:#fff;z-index:4">
              <div style="font-size:11px;opacity:0.85">${esc(memoryTitle)} ・ ${esc(cur.date || '')}</div>
              <div style="font-size:17px;font-weight:900;margin-top:2px">${esc(cur.title)}</div>
              <div style="font-size:11.5px;opacity:0.9;margin-top:3px">${esc(cur.location || '')} ${cur.memo ? `— ${esc(cur.memo)}` : ''}</div>
            </div>
            <div id="yph-st-prev" style="position:absolute;left:0;top:56px;bottom:0;width:35%;cursor:pointer;z-index:3"></div>
            <div id="yph-st-next" style="position:absolute;right:0;top:56px;bottom:0;width:65%;cursor:pointer;z-index:3"></div>
          </div>
        `;
        storyEl.querySelector('#yph-st-close').addEventListener('click', closeStory);
        storyEl.querySelector('#yph-st-toggle').addEventListener('click', () => {
          if (!storyState) return;
          storyState.paused = !storyState.paused;
          renderStoryFrame();
        });
        storyEl.querySelector('#yph-st-prev').addEventListener('click', () => {
          if (!storyState) return;
          storyState.sIdx = Math.max(0, storyState.sIdx - 1);
          storyState.progress = 0;
          renderStoryFrame();
        });
        storyEl.querySelector('#yph-st-next').addEventListener('click', () => {
          if (!storyState) return;
          if (storyState.sIdx < storyState.items.length - 1) {
            storyState.sIdx++;
            storyState.progress = 0;
            renderStoryFrame();
          } else {
            closeStory();
          }
        });
      }

      function openMemoryStory(memory) {
        const items = memory.photos || [];
        if (!items.length) return;
        closeStory();
        storyState = {
          memoryTitle: memory.title || '思い出',
          items,
          sIdx: 0,
          progress: 0,
          paused: false,
        };
        renderStoryFrame();
        storyTimer = setInterval(() => {
          if (isClosed || !storyState) {
            closeStory();
            return;
          }
          if (storyState.paused) return;
          storyState.progress += 2.5;
          const bar = storyEl.querySelector(`#yph-sb-${storyState.sIdx}`);
          if (bar) bar.style.width = `${Math.min(100, storyState.progress)}%`;
          if (storyState.progress >= 100) {
            if (storyState.sIdx < storyState.items.length - 1) {
              storyState.sIdx++;
              storyState.progress = 0;
              renderStoryFrame();
            } else {
              closeStory();
            }
          }
        }, 100);
      }

      // ===== アルバム追加＆ファイルアップロード =====
      function promptAddPhotosToAlbum(ids) {
        if (!ids.length) return false;
        const names = store.albums.map((a, i) => `${i + 1}: ${a.title}`).join('\n');
        const ans = window.prompt(
          `追加先のアルバム番号、または新しいアルバム名を入力してください：\n${names || '（まだアルバムがありません）'}`,
          store.albums[0] ? '1' : '新しいアルバム'
        );
        if (!ans || !ans.trim()) return false;

        const num = Number(ans.trim());
        let alb = Number.isInteger(num) && num >= 1 && num <= store.albums.length ? store.albums[num - 1] : null;
        if (!alb) {
          alb = { id: `alb_${Date.now().toString(36)}`, title: ans.trim(), photoIds: [] };
          store.albums.unshift(alb);
        }
        ids.forEach((id) => {
          if (!alb.photoIds.includes(id)) alb.photoIds.unshift(id);
        });
        persist();
        notifySafe(`「${alb.title}」に追加しました`, `${ids.length}枚の写真`);
        renderSidebar();
        return true;
      }

      async function handleUploadFiles(fileList) {
        if (isUploading || isClosed) return;
        const files = [...fileList].filter((f) => f && String(f.type || '').startsWith('image/'));
        if (!files.length) {
          notifySafe('追加できる画像がありません', 'JPEG / PNG / WebP / GIF ファイルを選択してください');
          return;
        }
        isUploading = true;
        uploadBtn.disabled = true;
        const origLabel = uploadBtn.textContent;
        uploadBtn.textContent = '取り込み中...';

        const today = todayIso();
        const nowStr = new Date().toTimeString().slice(0, 5);
        let added = 0;
        let failed = 0;

        try {
          for (const f of files) {
            if (isClosed) return;
            const res = await compressImageFile(f);
            if (!res) {
              failed++;
              continue;
            }
            store.photos.unshift({
              id: `ph_u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
              src: res.dataUrl,
              title: f.name.replace(/\.[^.]+$/, '') || '無題',
              date: today,
              time: nowStr,
              location: 'マイアップロード',
              tags: ['アップロード'],
              camera: `${res.width}×${res.height} ・ ローカル画像`,
              memo: '',
              favorite: false,
              trashed: false,
              edit: defaultEdit(),
            });
            added++;
          }
          if (isClosed) return;
          if (added > 0) {
            persist();
            if (failed > 0) {
              notifySafe(`${added}枚を追加しました（${failed}枚は読み込み不可）`);
            } else {
              notifySafe(`${added}枚の写真をアップロードしました`, 'フォトに追加されました');
            }
            searchQ = '';
            qInput.value = '';
            selectedIds.clear();
            nav = 'photos';
            renderMain(false);
          } else {
            notifySafe('画像を読み込めませんでした', '対応形式かどうか確認してください');
          }
        } finally {
          isUploading = false;
          if (!isClosed) {
            uploadBtn.disabled = false;
            uploadBtn.textContent = origLabel;
          }
        }
      }

      // ===== イベント結線 =====
      body.querySelector('#yph-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        selectedIds.clear();
        nav = 'photos';
        renderMain(false);
      });

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        selectedIds.clear();
        renderMain(false);
      });

      zoomBtn.addEventListener('click', () => {
        tileMinPx = tileMinPx === 165 ? 225 : tileMinPx === 225 ? 120 : 165;
        updateZoomLabel();
        renderMain(true);
      });

      uploadBtn.addEventListener('click', () => uploadIn.click());
      uploadIn.addEventListener('change', (e) => {
        if (e.target.files?.length) handleUploadFiles(e.target.files);
        uploadIn.value = '';
      });

      // ドラッグ＆ドロップ取り込み（ファイルのみ反応）
      let dragDepth = 0;
      appRoot.addEventListener('dragenter', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
        dragDepth++;
        dropEl.hidden = false;
      });
      appRoot.addEventListener('dragover', (e) => {
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
      });
      appRoot.addEventListener('dragleave', (e) => {
        if (!hasDraggedFiles(e)) return;
        if (e.relatedTarget === null || !appRoot.contains(e.relatedTarget)) {
          dragDepth = 0;
          dropEl.hidden = true;
        } else {
          dragDepth = Math.max(0, dragDepth - 1);
          if (dragDepth === 0) dropEl.hidden = true;
        }
      });
      appRoot.addEventListener('drop', (e) => {
        dragDepth = 0;
        dropEl.hidden = true;
        if (!hasDraggedFiles(e)) return;
        e.preventDefault();
        if (e.dataTransfer?.files?.length) handleUploadFiles(e.dataTransfer.files);
      });

      // ストーリー背景クリックで閉じる
      storyEl.addEventListener('click', (e) => {
        if (e.target === storyEl) closeStory();
      });

      // サイドバー切替
      sidebarEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-nav]');
        if (!btn) return;
        searchQ = '';
        qInput.value = '';
        selectedIds.clear();
        nav = btn.dataset.nav;
        renderMain(false);
      });

      // タイルクリック（拡大表示 / チェック選択）
      function handleTileClick(e) {
        const chk = e.target.closest('[data-toggle-sel]');
        if (chk) {
          e.stopPropagation();
          const id = chk.dataset.toggleSel;
          if (selectedIds.has(id)) selectedIds.delete(id);
          else selectedIds.add(id);
          renderMain(true);
          return;
        }
        const tile = e.target.closest('[data-photo-id]');
        if (tile) {
          const id = tile.dataset.photoId;
          if (selectedIds.size > 0) {
            if (selectedIds.has(id)) selectedIds.delete(id);
            else selectedIds.add(id);
            renderMain(true);
          } else {
            const visibleIds = [...mainEl.querySelectorAll('[data-photo-id]')].map((el) => el.dataset.photoId);
            viewerPanel = 'none';
            openViewer(id, visibleIds);
          }
        }
      }

      mainEl.addEventListener('click', handleTileClick);
      mainEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target.closest('[data-toggle-sel]')) return;
        const tile = e.target.closest('[data-photo-id]');
        if (!tile) return;
        e.preventDefault();
        handleTileClick(e);
      });

      // 一括選択アクション
      selFavBtn.addEventListener('click', () => {
        selectedIds.forEach((id) => {
          const p = findPhoto(id);
          if (p) p.favorite = true;
        });
        persist();
        selectedIds.clear();
        notifySafe('選択した写真をお気に入りに登録しました');
        renderMain(true);
      });
      selAlbBtn.addEventListener('click', () => {
        if (promptAddPhotosToAlbum([...selectedIds])) {
          selectedIds.clear();
          renderMain(true);
        }
      });
      selAlbRemBtn.addEventListener('click', () => {
        const alb = store.albums.find((a) => a.id === activeAlbumId);
        if (!alb) return;
        alb.photoIds = alb.photoIds.filter((id) => !selectedIds.has(id));
        persist();
        selectedIds.clear();
        notifySafe(`「${alb.title}」から外しました`);
        renderMain(true);
      });
      selTrashBtn.addEventListener('click', () => {
        selectedIds.forEach((id) => {
          const p = findPhoto(id);
          if (p) p.trashed = true;
        });
        persist();
        selectedIds.clear();
        notifySafe('選択した写真をゴミ箱へ移動しました');
        renderMain(true);
      });
      selRestoreBtn.addEventListener('click', () => {
        selectedIds.forEach((id) => {
          const p = findPhoto(id);
          if (p) p.trashed = false;
        });
        persist();
        selectedIds.clear();
        notifySafe('選択した写真を復元しました');
        renderMain(true);
      });
      selPermBtn.addEventListener('click', () => {
        if (!selectedIds.size) return;
        if (!window.confirm(`選択した${selectedIds.size}枚の写真を完全に削除しますか？`)) return;
        store.photos = store.photos.filter((p) => !selectedIds.has(p.id));
        pruneAlbumRefs();
        selectedIds.clear();
        persist();
        notifySafe('選択した写真を完全に削除しました');
        renderMain(true);
      });
      body.querySelector('#yph-sel-clear').addEventListener('click', () => {
        selectedIds.clear();
        renderMain(true);
      });

      // キーボード操作（ビューアー＆ストーリー＆選択解除）
      appRoot.addEventListener('keydown', (e) => {
        if (e.target?.matches?.('input, textarea, select')) return;

        if (!storyEl.hidden && storyState) {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeStory();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            storyState.sIdx = Math.max(0, storyState.sIdx - 1);
            storyState.progress = 0;
            renderStoryFrame();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (storyState.sIdx < storyState.items.length - 1) {
              storyState.sIdx++;
              storyState.progress = 0;
              renderStoryFrame();
            } else {
              closeStory();
            }
          } else if (e.key === ' ') {
            e.preventDefault();
            storyState.paused = !storyState.paused;
            renderStoryFrame();
          }
          return;
        }

        if (viewerId) {
          const idx = viewerList.indexOf(viewerId);
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeViewer();
          } else if (e.key === 'ArrowLeft' && idx > 0) {
            e.preventDefault();
            if (slideshowTimer) startSlideshowInterval();
            openViewer(viewerList[idx - 1], viewerList);
          } else if (e.key === 'ArrowRight' && idx < viewerList.length - 1) {
            e.preventDefault();
            if (slideshowTimer) startSlideshowInterval();
            openViewer(viewerList[idx + 1], viewerList);
          }
          return;
        }

        if (selectedIds.size > 0 && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          selectedIds.clear();
          renderMain(true);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          stopSlideshow();
          closeStory();
        });
      }

      updateZoomLabel();
      renderMain(false);
    },
  });
})();