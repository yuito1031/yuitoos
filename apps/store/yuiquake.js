/* ===== YuitoOS Store App: YuiQuake (Kyoshin Monitor & Earthquake Info) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuiquake';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiquake_app_data';

  // 日本列島の簡易海岸線ポリゴン [lon, lat]
  const MAP_POLYGONS = {
    hokkaido: [
      [140.0, 41.4], [141.0, 42.3], [142.4, 42.0], [143.2, 42.0], [144.4, 42.9],
      [145.6, 43.4], [145.1, 44.2], [144.2, 44.0], [143.0, 44.5], [141.7, 45.5],
      [141.3, 44.2], [141.3, 43.2], [140.2, 43.1], [139.8, 42.2], [140.0, 41.4],
    ],
    honshu: [
      [140.3, 41.2], [141.4, 41.4], [141.5, 40.5], [142.0, 39.6], [141.5, 38.3],
      [140.9, 37.8], [141.0, 36.8], [140.6, 35.7], [139.8, 35.1], [139.6, 35.5],
      [139.1, 35.1], [138.8, 34.6], [138.3, 34.9], [137.4, 34.7], [136.9, 34.4],
      [135.8, 33.4], [135.1, 34.2], [135.4, 34.7], [134.8, 34.7], [133.9, 34.5],
      [132.4, 34.2], [131.0, 33.9], [130.9, 34.4], [131.7, 34.7], [132.8, 35.4],
      [134.2, 35.6], [135.7, 35.6], [136.6, 36.6], [137.3, 37.4], [137.0, 36.9],
      [138.2, 37.1], [139.1, 37.9], [139.8, 39.0], [140.0, 40.0], [140.3, 41.2],
    ],
    shikoku: [
      [132.1, 33.4], [132.8, 33.9], [134.0, 34.3], [134.7, 34.2],
      [134.2, 33.3], [133.3, 33.4], [132.7, 32.8], [132.1, 33.4],
    ],
    kyushu: [
      [130.9, 33.9], [131.7, 33.6], [131.9, 32.8], [131.4, 31.9],
      [130.7, 31.0], [130.2, 31.3], [130.1, 32.5], [129.7, 33.2],
      [130.4, 33.6], [130.9, 33.9],
    ],
    okinawa: [
      [127.65, 26.08], [127.95, 26.35], [128.25, 26.82],
      [128.12, 26.88], [127.82, 26.55], [127.62, 26.20], [127.65, 26.08],
    ],
    ishigaki: [
      [124.10, 24.33], [124.25, 24.42], [124.32, 24.58], [124.16, 24.45], [124.10, 24.33],
    ],
  };

  // 全国観測点（主要都市＋沿岸部）
  const STATIONS = [
    { id: 'wakkanai', name: '稚内', pref: '北海道', lon: 141.67, lat: 45.41, site: 0.1 },
    { id: 'asahikawa', name: '旭川', pref: '北海道', lon: 142.36, lat: 43.77, site: 0.0 },
    { id: 'sapporo', name: '札幌', pref: '北海道', lon: 141.35, lat: 43.06, site: 0.2 },
    { id: 'kushiro', name: '釧路', pref: '北海道', lon: 144.38, lat: 42.98, site: 0.25 },
    { id: 'nemuro', name: '根室', pref: '北海道', lon: 145.58, lat: 43.33, site: 0.15 },
    { id: 'obihiro', name: '帯広', pref: '北海道', lon: 143.20, lat: 42.92, site: 0.1 },
    { id: 'hakodate', name: '函館', pref: '北海道', lon: 140.73, lat: 41.77, site: 0.15 },
    { id: 'aomori', name: '青森', pref: '青森県', lon: 140.74, lat: 40.82, site: 0.1 },
    { id: 'hachinohe', name: '八戸', pref: '青森県', lon: 141.49, lat: 40.51, site: 0.15 },
    { id: 'morioka', name: '盛岡', pref: '岩手県', lon: 141.15, lat: 39.70, site: 0.0 },
    { id: 'miyako', name: '宮古', pref: '岩手県', lon: 141.95, lat: 39.64, site: 0.1 },
    { id: 'akita', name: '秋田', pref: '秋田県', lon: 140.10, lat: 39.72, site: 0.2 },
    { id: 'sendai', name: '仙台', pref: '宮城県', lon: 140.87, lat: 38.27, site: 0.25 },
    { id: 'ishinomaki', name: '石巻', pref: '宮城県', lon: 141.30, lat: 38.43, site: 0.3 },
    { id: 'yamagata', name: '山形', pref: '山形県', lon: 140.36, lat: 38.24, site: 0.1 },
    { id: 'fukushima', name: '福島', pref: '福島県', lon: 140.47, lat: 37.75, site: 0.15 },
    { id: 'iwaki', name: 'いわき', pref: '福島県', lon: 140.89, lat: 37.05, site: 0.2 },
    { id: 'mito', name: '水戸', pref: '茨城県', lon: 140.45, lat: 36.34, site: 0.25 },
    { id: 'utsunomiya', name: '宇都宮', pref: '栃木県', lon: 139.88, lat: 36.56, site: 0.1 },
    { id: 'maebashi', name: '前橋', pref: '群馬県', lon: 139.06, lat: 36.39, site: 0.05 },
    { id: 'saitama', name: 'さいたま', pref: '埼玉県', lon: 139.65, lat: 35.86, site: 0.3 },
    { id: 'funabashi', name: '船橋', pref: '千葉県', lon: 139.98, lat: 35.69, site: 0.35 },
    { id: 'chiba', name: '千葉', pref: '千葉県', lon: 140.12, lat: 35.61, site: 0.3 },
    { id: 'choshi', name: '銚子', pref: '千葉県', lon: 140.83, lat: 35.73, site: 0.2 },
    { id: 'tokyo', name: '東京', pref: '東京都', lon: 139.75, lat: 35.68, site: 0.25 },
    { id: 'yokohama', name: '横浜', pref: '神奈川県', lon: 139.64, lat: 35.44, site: 0.25 },
    { id: 'odawara', name: '小田原', pref: '神奈川県', lon: 139.15, lat: 35.25, site: 0.2 },
    { id: 'niigata', name: '新潟', pref: '新潟県', lon: 139.02, lat: 37.90, site: 0.3 },
    { id: 'toyama', name: '富山', pref: '富山県', lon: 137.21, lat: 36.70, site: 0.2 },
    { id: 'wajima', name: '輪島', pref: '石川県', lon: 136.90, lat: 37.39, site: 0.25 },
    { id: 'kanazawa', name: '金沢', pref: '石川県', lon: 136.63, lat: 36.59, site: 0.2 },
    { id: 'fukui', name: '福井', pref: '福井県', lon: 136.22, lat: 36.06, site: 0.2 },
    { id: 'kofu', name: '甲府', pref: '山梨県', lon: 138.57, lat: 35.66, site: 0.15 },
    { id: 'nagano', name: '長野', pref: '長野県', lon: 138.18, lat: 36.65, site: 0.1 },
    { id: 'gifu', name: '岐阜', pref: '岐阜県', lon: 136.72, lat: 35.39, site: 0.15 },
    { id: 'shizuoka', name: '静岡', pref: '静岡県', lon: 138.38, lat: 34.98, site: 0.25 },
    { id: 'hamamatsu', name: '浜松', pref: '静岡県', lon: 137.73, lat: 34.71, site: 0.25 },
    { id: 'nagoya', name: '名古屋', pref: '愛知県', lon: 136.91, lat: 35.18, site: 0.3 },
    { id: 'tsu', name: '津', pref: '三重県', lon: 136.51, lat: 34.73, site: 0.2 },
    { id: 'otsu', name: '大津', pref: '滋賀県', lon: 135.87, lat: 35.00, site: 0.15 },
    { id: 'kyoto', name: '京都', pref: '京都府', lon: 135.76, lat: 35.02, site: 0.15 },
    { id: 'osaka', name: '大阪', pref: '大阪府', lon: 135.52, lat: 34.69, site: 0.3 },
    { id: 'kobe', name: '神戸', pref: '兵庫県', lon: 135.18, lat: 34.69, site: 0.2 },
    { id: 'nara', name: '奈良', pref: '奈良県', lon: 135.83, lat: 34.68, site: 0.1 },
    { id: 'wakayama', name: '和歌山', pref: '和歌山県', lon: 135.17, lat: 34.23, site: 0.2 },
    { id: 'shionomisaki', name: '潮岬', pref: '和歌山県', lon: 135.76, lat: 33.45, site: 0.15 },
    { id: 'tottori', name: '鳥取', pref: '鳥取県', lon: 134.24, lat: 35.50, site: 0.15 },
    { id: 'matsue', name: '松江', pref: '島根県', lon: 133.05, lat: 35.47, site: 0.15 },
    { id: 'okayama', name: '岡山', pref: '岡山県', lon: 133.93, lat: 34.66, site: 0.2 },
    { id: 'hiroshima', name: '広島', pref: '広島県', lon: 132.46, lat: 34.39, site: 0.2 },
    { id: 'yamaguchi', name: '山口', pref: '山口県', lon: 131.47, lat: 34.18, site: 0.05 },
    { id: 'tokushima', name: '徳島', pref: '徳島県', lon: 134.56, lat: 34.07, site: 0.25 },
    { id: 'takamatsu', name: '高松', pref: '香川県', lon: 134.04, lat: 34.34, site: 0.2 },
    { id: 'matsuyama', name: '松山', pref: '愛媛県', lon: 132.77, lat: 33.84, site: 0.15 },
    { id: 'kochi', name: '高知', pref: '高知県', lon: 133.53, lat: 33.56, site: 0.3 },
    { id: 'fukuoka', name: '福岡', pref: '福岡県', lon: 130.42, lat: 33.61, site: 0.2 },
    { id: 'saga', name: '佐賀', pref: '佐賀県', lon: 130.30, lat: 33.25, site: 0.25 },
    { id: 'nagasaki', name: '長崎', pref: '長崎県', lon: 129.87, lat: 32.74, site: 0.1 },
    { id: 'kumamoto', name: '熊本', pref: '熊本県', lon: 130.74, lat: 32.79, site: 0.25 },
    { id: 'oita', name: '大分', pref: '大分県', lon: 131.61, lat: 33.24, site: 0.2 },
    { id: 'miyazaki', name: '宮崎', pref: '宮崎県', lon: 131.42, lat: 31.91, site: 0.3 },
    { id: 'kagoshima', name: '鹿児島', pref: '鹿児島県', lon: 130.56, lat: 31.56, site: 0.2 },
    { id: 'naha', name: '那覇', pref: '沖縄県', lon: 127.68, lat: 26.21, site: 0.15, inset: true },
    { id: 'nago', name: '名護', pref: '沖縄県', lon: 127.98, lat: 26.59, site: 0.1, inset: true },
    { id: 'ishigaki', name: '石垣島', pref: '沖縄県', lon: 124.16, lat: 24.34, site: 0.15, inset: true },
  ];

  // シミュレーション用プリセット震源
  const SIM_PRESETS = [
    { id: 'chiba', label: '千葉県北西部 M5.6', epicName: '千葉県北西部', lon: 140.10, lat: 35.65, mag: 5.6, depth: 60, tsunami: '津波の心配なし' },
    { id: 'miyagi', label: '宮城県沖 M6.8', epicName: '宮城県沖', lon: 142.10, lat: 38.30, mag: 6.8, depth: 45, tsunami: '津波注意報（沿岸部）' },
    { id: 'noto', label: '能登半島付近 M6.4', epicName: '石川県能登地方', lon: 137.15, lat: 37.45, mag: 6.4, depth: 15, tsunami: '若干の海面変動' },
    { id: 'hyuga', label: '日向灘 M6.7', epicName: '日向灘', lon: 131.85, lat: 31.95, mag: 6.7, depth: 30, tsunami: '津波注意報（九州・四国）' },
    { id: 'nankai', label: '紀伊水道沖 M7.8（訓練）', epicName: '和歌山県南方沖（想定訓練）', lon: 135.50, lat: 33.05, mag: 7.8, depth: 25, tsunami: '大津波警報（訓練想定）' },
  ];

  // 初期サンプル地震履歴
  const SEED_HISTORY = [
    {
      id: 'eq_seed_1',
      time: '本日 05:42',
      epicName: '千葉県東方沖',
      lon: 140.92,
      lat: 35.68,
      mag: 4.5,
      depth: 40,
      maxScale: 3,
      maxLabel: '3',
      tsunami: 'この地震による津波の心配はありません。',
      source: 'サンプル情報',
      points: [
        { name: '銚子', scale: '3' },
        { name: '千葉', scale: '2' },
        { name: '船橋', scale: '2' },
        { name: '東京', scale: '2' },
        { name: '水戸', scale: '2' },
      ],
    },
    {
      id: 'eq_seed_2',
      time: '昨日 21:18',
      epicName: '福島県沖',
      lon: 141.35,
      lat: 37.48,
      mag: 5.1,
      depth: 50,
      maxScale: 4,
      maxLabel: '4',
      tsunami: 'この地震による津波の心配はありません。',
      source: 'サンプル情報',
      points: [
        { name: 'いわき', scale: '4' },
        { name: '福島', scale: '3' },
        { name: '仙台', scale: '3' },
        { name: '水戸', scale: '3' },
        { name: '東京', scale: '2' },
      ],
    },
    {
      id: 'eq_seed_3',
      time: '昨日 14:05',
      epicName: '熊本県熊本地方',
      lon: 130.80,
      lat: 32.78,
      mag: 4.1,
      depth: 10,
      maxScale: 3,
      maxLabel: '3',
      tsunami: 'この地震による津波の心配はありません。',
      source: 'サンプル情報',
      points: [
        { name: '熊本', scale: '3' },
        { name: '福岡', scale: '2' },
        { name: '大分', scale: '2' },
      ],
    },
    {
      id: 'eq_seed_4',
      time: '2日前 09:31',
      epicName: '十勝沖',
      lon: 143.95,
      lat: 42.40,
      mag: 5.4,
      depth: 60,
      maxScale: 4,
      maxLabel: '4',
      tsunami: 'この地震による津波の心配はありません。',
      source: 'サンプル情報',
      points: [
        { name: '釧路', scale: '4' },
        { name: '帯広', scale: '4' },
        { name: '札幌', scale: '2' },
      ],
    },
    {
      id: 'eq_seed_5',
      time: '3日前 18:54',
      epicName: '沖縄本島近海',
      lon: 128.20,
      lat: 26.35,
      mag: 4.6,
      depth: 30,
      maxScale: 3,
      maxLabel: '3',
      tsunami: 'この地震による津波の心配はありません。',
      source: 'サンプル情報',
      points: [
        { name: '那覇', scale: '3' },
        { name: '名護', scale: '3' },
      ],
    },
  ];

  const CHECKLIST_ITEMS = [
    { id: 'water', label: '飲料水（1人あたり1日3L × 3日分）' },
    { id: 'food', label: '非常食（アルファ米・缶詰・栄養補助食品）' },
    { id: 'battery', label: 'モバイルバッテリー＆充電ケーブル（満充電）' },
    { id: 'light', label: '懐中電灯・LEDランタン・予備乾電池' },
    { id: 'toilet', label: '簡易トイレ（15〜20回分以上）' },
    { id: 'radio', label: '携帯ラジオ・ホイッスル（救助用）' },
    { id: 'cash', label: '現金（千円札・100円玉・10円玉）' },
    { id: 'med', label: '常備薬・救急セット・お薬手帳コピー' },
    { id: 'shoes', label: '寝室に厚底スリッパまたはスニーカー配置' },
    { id: 'furniture', label: '家具・テレビ・本棚の転倒防止対策' },
  ];

  // =========================================================================
  // 1. 計算・震度ユーティリティ
  // =========================================================================
  function calcDistanceKm(lon1, lat1, lon2, lat2, depthKm = 0) {
    const dy = (lat1 - lat2) * 111.0;
    const meanLatRad = ((lat1 + lat2) * 0.5 * Math.PI) / 180;
    const dx = (lon1 - lon2) * 111.0 * Math.cos(meanLatRad);
    return Math.sqrt(dx * dx + dy * dy + depthKm * depthKm);
  }

  function calcExpectedIntensity(mag, distKm, siteAmp = 0) {
    const raw = 1.55 * mag - 2.35 * Math.log10(Math.max(12, distKm)) - 0.1 + siteAmp;
    return Math.max(-1.0, Math.min(7.2, raw));
  }

  function intensityToLabel(val) {
    if (val < 0.5) return '0';
    if (val < 1.5) return '1';
    if (val < 2.5) return '2';
    if (val < 3.5) return '3';
    if (val < 4.5) return '4';
    if (val < 5.0) return '5弱';
    if (val < 5.5) return '5強';
    if (val < 6.0) return '6弱';
    if (val < 6.5) return '6強';
    return '7';
  }

  function intensityToColor(val) {
    if (val < 0.0) return '#1d4ed8'; // 静穏（深青）
    if (val < 0.5) return '#0284c7'; // 微動（青）
    if (val < 1.5) return '#0ea5e9'; // 震度1（水色）
    if (val < 2.5) return '#10b981'; // 震度2（緑）
    if (val < 3.5) return '#eab308'; // 震度3（黄）
    if (val < 4.5) return '#f97316'; // 震度4（橙）
    if (val < 5.5) return '#ef4444'; // 震度5（赤）
    if (val < 6.5) return '#dc2626'; // 震度6（濃赤）
    return '#a855f7';                // 震度7（紫）
  }

  function scaleBadgeColor(label) {
    const map = {
      '0': '#475569',
      '1': '#0284c7',
      '2': '#059669',
      '3': '#ca8a04',
      '4': '#ea580c',
      '5弱': '#dc2626',
      '5強': '#b91c1c',
      '6弱': '#991b1b',
      '6強': '#7f1d1d',
      '7': '#9333ea',
    };
    return map[String(label)] || '#475569';
  }

  function p2pScaleToLabel(code) {
    const m = { 10: '1', 20: '2', 30: '3', 40: '4', 45: '5弱', 50: '5強', 55: '6弱', 60: '6強', 70: '7' };
    return m[code] || '不明';
  }

  function p2pScaleToNum(code) {
    const m = { 10: 1, 20: 2, 30: 3, 40: 4, 45: 4.7, 50: 5.2, 55: 5.7, 60: 6.2, 70: 7 };
    return m[code] || 0;
  }

  function formatNowTime() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // =========================================================================
  // 2. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yqk-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .yqk-header {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yqk-brand {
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
      }
      .yqk-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
        font-size: 11.5px;
        font-weight: 900;
      }
      .yqk-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #10b981;
        box-shadow: 0 0 8px #10b981;
        display: inline-block;
        animation: yqkPulse 1.4s infinite;
      }
      @keyframes yqkPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.82); }
      }
      .yqk-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .yqk-nav-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 10px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .yqk-nav-btn:hover { background: var(--hover); color: var(--text); }
      .yqk-nav-btn.is-active {
        background: rgba(239, 68, 68, 0.16);
        color: #f87171;
      }
      [data-theme="light"] .yqk-nav-btn.is-active { color: #dc2626; }
      .yqk-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .yqk-btn:hover { background: var(--hover); border-color: var(--border-strong); }
      .yqk-btn.is-active {
        background: rgba(14, 165, 233, 0.2);
        border-color: #0ea5e9;
        color: #38bdf8;
      }
      [data-theme="light"] .yqk-btn.is-active { color: #0284c7; }
      .yqk-btn.is-danger {
        border: none;
        background: linear-gradient(135deg, #dc2626, #ea580c);
        color: #fff;
      }
      .yqk-btn.is-danger:hover { filter: brightness(1.08); }
      .yqk-select,
      .yqk-input {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 9px;
        font-size: 11px;
        font-family: inherit;
        outline: none;
      }
      .yqk-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* EEW 緊急バナー */
      .yqk-eew-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 14px;
        background: linear-gradient(90deg, #991b1b, #dc2626, #ea580c);
        color: #fff;
        font-weight: 900;
        flex-shrink: 0;
        flex-wrap: wrap;
        animation: yqkFlash 0.9s infinite alternate;
      }
      .yqk-eew-bar.is-forecast {
        background: linear-gradient(90deg, #92400e, #d97706);
        animation: none;
      }
      @keyframes yqkFlash {
        from { filter: brightness(1); }
        to { filter: brightness(1.16); }
      }
      /* メイン2カラム */
      .yqk-body {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
      }
      .yqk-monitor-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(280px, 340px);
        gap: 12px;
        padding: 12px 14px;
        overflow: hidden;
      }
      @media (max-width: 780px) {
        .yqk-monitor-grid {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
      }
      .yqk-map-card {
        display: flex;
        flex-direction: column;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: #070d19;
        overflow: hidden;
        min-height: 320px;
        position: relative;
      }
      .yqk-map-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 7px 10px;
        background: rgba(15, 23, 42, 0.92);
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        color: #e2e8f0;
        flex-wrap: wrap;
      }
      .yqk-canvas-wrap {
        flex: 1;
        min-height: 0;
        position: relative;
      }
      .yqk-canvas-wrap canvas {
        width: 100%;
        height: 100%;
        display: block;
        cursor: crosshair;
      }
      .yqk-side {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        overflow-y: auto;
      }
      .yqk-box {
        padding: 11px 13px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .yqk-scale-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 34px;
        height: 30px;
        padding: 0 7px;
        border-radius: 8px;
        color: #fff;
        font-size: 13px;
        font-weight: 900;
        flex-shrink: 0;
      }
      .yqk-eq-row {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 7px 9px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .yqk-eq-row:hover { border-color: rgba(239, 68, 68, 0.55); background: var(--hover); }
      .yqk-eq-row.is-selected {
        border-color: #ef4444;
        background: rgba(239, 68, 68, 0.12);
      }
      .yqk-scroll-page {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .yqk-check-item {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 10px;
        border-radius: 9px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        cursor: pointer;
      }
      .yqk-check-item.is-done { opacity: 0.65; text-decoration: line-through; }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    if (raw && typeof raw === 'object') {
      return {
        homeStationId: raw.homeStationId || 'funabashi',
        soundEnabled: Boolean(raw.soundEnabled),
        alertThreshold: typeof raw.alertThreshold === 'number' ? raw.alertThreshold : 3,
        checklist: raw.checklist && typeof raw.checklist === 'object' ? raw.checklist : { water: true, battery: true },
        memo: raw.memo || '近所の避難所：市民体育館（徒歩8分）',
      };
    }
    return {
      homeStationId: 'funabashi',
      soundEnabled: false,
      alertThreshold: 3,
      checklist: { water: true, battery: true },
      memo: '近所の避難所：市民体育館（徒歩8分）',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiQuake',
    description: 'リアルタイム強震モニタ・3成分地震計・緊急地震速報シミュレーター・最新地震履歴（API取得対応）＆防災チェック',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 12 6 12 9 4 13 20 16 12 22 12"/></svg>',
    accent: 'linear-gradient(135deg, #ef4444, #f97316)',
    width: 1020,
    height: 670,
    minWidth: 660,
    minHeight: 480,
    order: 495,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let tab = 'monitor'; // 'monitor' | 'history' | 'prep'
      let displayMetric = 'shindo'; // 'shindo' | 'pga'
      let sensorDepth = 'surface'; // 'surface' | 'borehole'
      let clickModeSim = false;
      let history = [...SEED_HISTORY];
      let selectedEqId = history[0]?.id || null;
      let minHistoryFilter = 0;
      let apiLoading = false;
      let apiStatus = '待機中（内蔵データ表示）';

      // アクティブなシミュレーション地震イベント
      let activeQuake = null;
      // 3成分波形バッファ（120サンプル）
      const waveLen = 120;
      const waveNS = new Float32Array(waveLen);
      const waveEW = new Float32Array(waveLen);
      const waveUD = new Float32Array(waveLen);
      let rafId = null;
      let clockInterval = null;
      let audioCtx = null;

      const persist = () => OS.storage.set(STORAGE_KEY, store);

      function getHomeStation() {
        return STATIONS.find((s) => s.id === store.homeStationId) || STATIONS[0];
      }

      // 簡易チャイム音（Web Audio API）
      function playEewChime(isWarning) {
        if (!store.soundEnabled) return;
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          if (!audioCtx) audioCtx = new AC();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const now = audioCtx.currentTime;
          const freqs = isWarning ? [587.3, 880, 587.3, 880] : [523.25, 659.25];
          freqs.forEach((f, idx) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = isWarning ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(f, now + idx * 0.19);
            gain.gain.setValueAtTime(0.001, now + idx * 0.19);
            gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.19 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.19 + 0.17);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + idx * 0.19);
            osc.stop(now + idx * 0.19 + 0.18);
          });
        } catch {
          // 音声再生不可時は無視
        }
      }

      // =====================================================================
      // 地震シミュレーション発火
      // =====================================================================
      function triggerQuake({ epicName, lon, lat, mag, depth, tsunami }) {
        const startMs = performance.now();
        // 各観測点の予想最大震度を事前計算
        const stationResults = STATIONS.map((st) => {
          const dist = calcDistanceKm(lon, lat, st.lon, st.lat, depth);
          const expected = calcExpectedIntensity(mag, dist, st.site);
          return { st, dist, expected };
        });

        const maxObs = Math.max(...stationResults.map((r) => r.expected));
        const maxLabel = intensityToLabel(maxObs);
        const homeRes = stationResults.find((r) => r.st.id === store.homeStationId) || stationResults[0];
        const isWarning = maxObs >= 4.5;

        activeQuake = {
          id: `sim_${Date.now().toString(36)}`,
          epicName,
          lon,
          lat,
          mag,
          depth,
          tsunami: tsunami || (mag >= 6.5 ? '津波注意報（シミュレーション）' : '津波の心配なし'),
          startMs,
          maxObs,
          maxLabel,
          isWarning,
          durationSec: Math.min(55, 22 + mag * 4.5),
          vp: 6.0, // km/s
          vs: 3.5, // km/s
        };

        // 履歴の先頭へ追加
        const topPoints = stationResults
          .filter((r) => r.expected >= 0.8)
          .sort((a, b) => b.expected - a.expected)
          .slice(0, 8)
          .map((r) => ({ name: r.st.name, scale: intensityToLabel(r.expected) }));

        const newRecord = {
          id: activeQuake.id,
          time: `たった今 (${formatNowTime().slice(0, 5)})`,
          epicName: `${epicName} [訓練]`,
          lon,
          lat,
          mag,
          depth,
          maxScale: Math.max(1, Math.round(maxObs)),
          maxLabel,
          tsunami: activeQuake.tsunami,
          source: 'シミュレーション',
          points: topPoints.length ? topPoints : [{ name: homeRes.st.name, scale: '1' }],
        };
        history.unshift(newRecord);
        selectedEqId = newRecord.id;

        if (maxObs >= store.alertThreshold) {
          playEewChime(isWarning);
          OS.notify(
            isWarning ? `🚨 緊急地震速報（警報・訓練）` : `⚠️ 地震検知（訓練）`,
            `${epicName} M${mag.toFixed(1)} 最大予想震度${maxLabel}（${homeRes.st.name} 予想震度${intensityToLabel(homeRes.expected)}）`
          );
        }

        updateEewBanner();
        if (tab === 'monitor') renderSideHistory();
        else if (tab === 'history') renderHistoryPage();
      }

      // =====================================================================
      // P2P地震情報 公開APIから実データ取得（フォールバック付き）
      // =====================================================================
      async function fetchLiveQuakeHistory() {
        if (apiLoading) return;
        apiLoading = true;
        apiStatus = 'P2P地震情報APIへ接続中...';
        updateApiStatusEl();

        try {
          const res = await fetch('https://api.p2pquake.net/v2/history?codes=551&limit=18', { cache: 'no-store' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          if (!Array.isArray(json) || !json.length) throw new Error('Empty payload');

          const tsunamiMap = {
            None: 'この地震による津波の心配はありません。',
            Unknown: '津波の有無は調査中です。',
            Checking: '津波の有無を調査しています。',
            NonEffective: '若干の海面変動があるかもしれませんが、被害の心配はありません。',
            Watch: '津波注意報が発表されています。',
            Warning: '津波警報等が発表されています。',
          };

          const parsed = json
            .filter((item) => item && item.earthquake)
            .map((item) => {
              const eq = item.earthquake;
              const hypo = eq.hypocenter || {};
              const pts = Array.isArray(item.points)
                ? item.points
                    .slice()
                    .sort((a, b) => (b.scale || 0) - (a.scale || 0))
                    .slice(0, 8)
                    .map((pt) => ({ name: pt.addr || pt.pref || '観測点', scale: p2pScaleToLabel(pt.scale) }))
                : [];
              return {
                id: item.id || `p2p_${Math.random().toString(36).slice(2)}`,
                time: (eq.time || '').slice(5, 16),
                epicName: hypo.name || '震源地調査中',
                lon: Number(hypo.longitude) > 0 ? Number(hypo.longitude) : 139.75,
                lat: Number(hypo.latitude) > 0 ? Number(hypo.latitude) : 35.68,
                mag: Number(hypo.magnitude) > 0 ? Number(hypo.magnitude) : 0,
                depth: Number(hypo.depth) >= 0 ? Number(hypo.depth) : 0,
                maxScale: p2pScaleToNum(eq.maxScale),
                maxLabel: p2pScaleToLabel(eq.maxScale),
                tsunami: tsunamiMap[eq.domesticTsunami] || '津波情報確認中',
                source: '気象庁 / P2P地震情報',
                points: pts,
              };
            });

          if (parsed.length) {
            history = parsed;
            selectedEqId = history[0].id;
            apiStatus = `実データ取得済 (${formatNowTime()})`;
            OS.notify('最新の地震情報を取得しました', `最新：${history[0].epicName} 最大震度${history[0].maxLabel}`, { silent: true });
          }
        } catch {
          apiStatus = 'オフライン／取得不可（内蔵データを表示中）';
          OS.notify('外部APIに接続できませんでした', '内蔵データおよびシミュレーターで引き続き利用できます', { silent: true });
        } finally {
          apiLoading = false;
          updateApiStatusEl();
          if (tab === 'monitor') renderSideHistory();
          else if (tab === 'history') renderHistoryPage();
        }
      }

      // =====================================================================
      // UI 骨格構築
      // =====================================================================
      body.innerHTML = `
        <div class="yqk-app" tabindex="0">
          <header class="yqk-header">
            <button type="button" class="yqk-brand" id="yqk-logo">
              <span class="yqk-brand-mark">YuiQuake</span>
              <span class="yqk-live-dot"></span>
              <span style="font-size:11.5px;font-weight:800;color:var(--text-muted)">強震モニタ</span>
            </button>

            <nav class="yqk-nav" id="yqk-nav">
              <button type="button" class="yqk-nav-btn is-active" data-tab="monitor">強震モニタ</button>
              <button type="button" class="yqk-nav-btn" data-tab="history">地震履歴</button>
              <button type="button" class="yqk-nav-btn" data-tab="prep">防災・設定</button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:7px;flex-wrap:wrap">
              <span class="yqk-mono" id="yqk-clock" style="font-size:11.5px;font-weight:900;color:var(--text-muted)">--:--:-- JST</span>
              <button type="button" class="yqk-btn" id="yqk-sound-btn"></button>
              <button type="button" class="yqk-btn" id="yqk-fetch-btn">📡 最新取得</button>
            </div>
          </header>

          <div class="yqk-eew-bar" id="yqk-eew-bar" hidden></div>
          <div class="yqk-body" id="yqk-body"></div>
        </div>
      `;

      const bodyEl = body.querySelector('#yqk-body');
      const eewBar = body.querySelector('#yqk-eew-bar');
      const clockEl = body.querySelector('#yqk-clock');
      const soundBtn = body.querySelector('#yqk-sound-btn');

      let mapCanvas = null;
      let waveCanvas = null;
      let sideHistoryEl = null;
      let homeStatusEl = null;

      function updateHeader() {
        body.querySelectorAll('#yqk-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
        soundBtn.textContent = store.soundEnabled ? '🔊 警報音 ON' : '🔇 警報音 OFF';
        soundBtn.classList.toggle('is-active', store.soundEnabled);
      }

      function updateApiStatusEl() {
        const el = body.querySelector('#yqk-api-status');
        if (el) el.textContent = apiStatus;
      }

      function updateEewBanner() {
        if (!activeQuake) {
          eewBar.hidden = true;
          return;
        }
        const elapsed = (performance.now() - activeQuake.startMs) / 1000;
        if (elapsed > activeQuake.durationSec) {
          activeQuake = null;
          eewBar.hidden = true;
          return;
        }
        const home = getHomeStation();
        const dist = calcDistanceKm(activeQuake.lon, activeQuake.lat, home.lon, home.lat, activeQuake.depth);
        const sArrivalSec = dist / activeQuake.vs;
        const remainS = Math.max(0, Math.ceil(sArrivalSec - elapsed));
        const homeExp = calcExpectedIntensity(activeQuake.mag, dist, home.site);

        eewBar.hidden = false;
        eewBar.classList.toggle('is-forecast', !activeQuake.isWarning);
        eewBar.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="padding:2px 7px;border-radius:5px;background:rgba(0,0,0,0.34);font-size:10.5px">${activeQuake.isWarning ? '🚨 緊急地震速報（警報・訓練）' : '⚠️ 緊急地震速報（予報・訓練）'}</span>
            <span>震源：${esc(activeQuake.epicName)}</span>
            <span class="yqk-mono">M${activeQuake.mag.toFixed(1)} / 深さ${activeQuake.depth}km</span>
            <span>最大予想震度 <strong>${esc(activeQuake.maxLabel)}</strong></span>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <span class="yqk-mono" style="padding:2px 9px;border-radius:999px;background:rgba(0,0,0,0.35)">
              ${esc(home.name)}：予想震度${esc(intensityToLabel(homeExp))} ／ ${remainS > 0 ? `主要動まで あと ${remainS} 秒` : '揺れ到達中！身の安全を確保'}
            </span>
            <button type="button" class="yqk-btn" id="yqk-stop-sim" style="background:rgba(0,0,0,0.35);color:#fff;border-color:rgba(255,255,255,0.35)">終了</button>
          </div>
        `;
        eewBar.querySelector('#yqk-stop-sim')?.addEventListener('click', () => {
          activeQuake = null;
          updateEewBanner();
        });
      }

      // =====================================================================
      // 地図座標変換ヘルパー
      // =====================================================================
      function getMapProjection(w, h) {
        const pad = 16;
        const lonMin = 128.8;
        const lonMax = 146.4;
        const latMin = 30.2;
        const latMax = 45.9;
        const scale = Math.min((w - pad * 2) / (lonMax - lonMin), (h - pad * 2) / ((latMax - latMin) * 1.18));
        const mapW = (lonMax - lonMin) * scale;
        const mapH = (latMax - latMin) * 1.18 * scale;
        const ox = (w - mapW) * 0.5 + 14;
        const oy = (h - mapH) * 0.5;

        const projectMain = (lon, lat) => [
          ox + (lon - lonMin) * scale,
          oy + (latMax - lat) * 1.18 * scale,
        ];

        const unprojectMain = (x, y) => [
          lonMin + (x - ox) / scale,
          latMax - (y - oy) / (1.18 * scale),
        ];

        // 沖縄インセット枠（左上）
        const insetBox = { x: 12, y: 12, w: Math.min(132, w * 0.28), h: Math.min(92, h * 0.24) };
        const projectInset = (lon, lat) => [
          insetBox.x + ((lon - 123.3) / (129.2 - 123.3)) * insetBox.w,
          insetBox.y + ((27.6 - lat) / (27.6 - 23.8)) * insetBox.h,
        ];

        return { projectMain, unprojectMain, projectInset, insetBox, scale };
      }

      // 現在の各観測点の揺れを計算
      function evaluateStationNow(st, nowMs) {
        // 平常時の常時微動ノイズ（滑らかな正弦波合成）
        const t = nowMs * 0.001;
        const hash = st.lon * 13.7 + st.lat * 29.3;
        let shindo = -0.55 + Math.sin(t * 2.1 + hash) * 0.22 + Math.cos(t * 3.7 + hash * 1.3) * 0.16;
        if (sensorDepth === 'borehole') shindo -= 0.45;

        if (activeQuake) {
          const elapsed = (nowMs - activeQuake.startMs) / 1000;
          const dist = calcDistanceKm(activeQuake.lon, activeQuake.lat, st.lon, st.lat, activeQuake.depth);
          const tP = dist / activeQuake.vp;
          const tS = dist / activeQuake.vs;
          const peak = calcExpectedIntensity(activeQuake.mag, dist, sensorDepth === 'borehole' ? st.site - 0.55 : st.site);

          if (elapsed >= tS) {
            const dt = elapsed - tS;
            const env = Math.min(1, dt / 1.4) * Math.exp(-dt / (7.5 + activeQuake.mag * 1.4));
            const osc = 0.85 + 0.15 * Math.sin(t * 16 + hash);
            shindo = Math.max(shindo, peak * env * osc);
          } else if (elapsed >= tP) {
            const dt = elapsed - tP;
            const env = Math.min(1, dt / 0.8) * 0.34;
            const osc = 0.8 + 0.2 * Math.sin(t * 26 + hash);
            shindo = Math.max(shindo, peak * env * osc);
          }
        }
        // gal (PGA) 換算近似
        const pga = Math.max(0.1, Math.pow(10, (shindo + 0.9) * 0.48));
        return { shindo, pga };
      }

      // =====================================================================
      // Canvas アニメーションループ（強震モニタ＋3成分地震計）
      // =====================================================================
      function drawLoop(nowMs) {
        if (activeQuake) {
          const elapsed = (nowMs - activeQuake.startMs) / 1000;
          if (elapsed > activeQuake.durationSec) {
            activeQuake = null;
            updateEewBanner();
          } else if (Math.floor(nowMs / 250) !== Math.floor((nowMs - 16) / 250)) {
            updateEewBanner();
          }
        }

        // 1. 強震モニタマップ描画
        if (tab === 'monitor' && mapCanvas && mapCanvas.isConnected) {
          const rect = mapCanvas.getBoundingClientRect();
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const cw = Math.max(200, Math.floor(rect.width));
          const ch = Math.max(200, Math.floor(rect.height));
          if (mapCanvas.width !== cw * dpr || mapCanvas.height !== ch * dpr) {
            mapCanvas.width = cw * dpr;
            mapCanvas.height = ch * dpr;
          }
          const g = mapCanvas.getContext('2d');
          g.setTransform(dpr, 0, 0, dpr, 0, 0);

          // 背景海＆緯度経度グリッド
          g.fillStyle = '#070d19';
          g.fillRect(0, 0, cw, ch);

          const proj = getMapProjection(cw, ch);

          g.strokeStyle = 'rgba(56, 189, 248, 0.08)';
          g.lineWidth = 1;
          for (let lon = 130; lon <= 146; lon += 2) {
            const [x1, y1] = proj.projectMain(lon, 30);
            const [x2, y2] = proj.projectMain(lon, 46);
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          }
          for (let lat = 32; lat <= 46; lat += 2) {
            const [x1, y1] = proj.projectMain(128, lat);
            const [x2, y2] = proj.projectMain(147, lat);
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          }

          // 日本列島ポリゴン描画
          const drawPoly = (pts, fn) => {
            g.beginPath();
            pts.forEach(([lo, la], i) => {
              const [x, y] = fn(lo, la);
              if (i === 0) g.moveTo(x, y);
              else g.lineTo(x, y);
            });
            g.closePath();
            g.fillStyle = '#142033';
            g.fill();
            g.strokeStyle = '#334155';
            g.lineWidth = 1.2;
            g.stroke();
          };
          drawPoly(MAP_POLYGONS.hokkaido, proj.projectMain);
          drawPoly(MAP_POLYGONS.honshu, proj.projectMain);
          drawPoly(MAP_POLYGONS.shikoku, proj.projectMain);
          drawPoly(MAP_POLYGONS.kyushu, proj.projectMain);

          // 沖縄インセット小窓
          const ib = proj.insetBox;
          g.fillStyle = 'rgba(15, 23, 42, 0.88)';
          g.fillRect(ib.x, ib.y, ib.w, ib.h);
          g.strokeStyle = 'rgba(148, 163, 184, 0.4)';
          g.lineWidth = 1;
          g.strokeRect(ib.x, ib.y, ib.w, ib.h);
          drawPoly(MAP_POLYGONS.okinawa, proj.projectInset);
          drawPoly(MAP_POLYGONS.ishigaki, proj.projectInset);
          g.fillStyle = '#94a3b8';
          g.font = 'bold 9.5px sans-serif';
          g.fillText('沖縄・南西諸島', ib.x + 6, ib.y + 13);

          // 選択中の過去地震の震源×マーカー
          const selEq = history.find((e) => e.id === selectedEqId);
          if (selEq && !activeQuake) {
            const isOki = selEq.lat < 29;
            const [ex, ey] = isOki ? proj.projectInset(selEq.lon, selEq.lat) : proj.projectMain(selEq.lon, selEq.lat);
            g.strokeStyle = 'rgba(248, 113, 113, 0.85)';
            g.lineWidth = 2.2;
            g.beginPath();
            g.moveTo(ex - 6, ey - 6); g.lineTo(ex + 6, ey + 6);
            g.moveTo(ex + 6, ey - 6); g.lineTo(ex - 6, ey + 6);
            g.stroke();
          }

          // アクティブ地震のP波・S波の伝播円
          if (activeQuake) {
            const elapsed = (nowMs - activeQuake.startMs) / 1000;
            const isOki = activeQuake.lat < 29;
            const [ex, ey] = isOki
              ? proj.projectInset(activeQuake.lon, activeQuake.lat)
              : proj.projectMain(activeQuake.lon, activeQuake.lat);
            const pxPerKm = (proj.scale / 92);
            const rP = Math.max(0, Math.sqrt(Math.max(0, (elapsed * activeQuake.vp) ** 2 - activeQuake.depth ** 2))) * pxPerKm;
            const rS = Math.max(0, Math.sqrt(Math.max(0, (elapsed * activeQuake.vs) ** 2 - activeQuake.depth ** 2))) * pxPerKm;

            if (rP > 1) {
              g.beginPath();
              g.arc(ex, ey, rP, 0, Math.PI * 2);
              g.strokeStyle = 'rgba(56, 189, 248, 0.72)';
              g.lineWidth = 1.8;
              g.stroke();
            }
            if (rS > 1) {
              g.beginPath();
              g.arc(ex, ey, rS, 0, Math.PI * 2);
              g.fillStyle = 'rgba(239, 68, 68, 0.08)';
              g.fill();
              g.strokeStyle = 'rgba(239, 68, 68, 0.92)';
              g.lineWidth = 2.4;
              g.stroke();
            }

            // 震央×印
            g.strokeStyle = '#ef4444';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(ex - 7, ey - 7); g.lineTo(ex + 7, ey + 7);
            g.moveTo(ex + 7, ey - 7); g.lineTo(ex - 7, ey + 7);
            g.stroke();
          }

          // 各観測点のプロット
          let maxLiveShindo = -1;
          let maxLiveStation = null;
          let homeLive = { shindo: -0.5, pga: 0.2 };

          STATIONS.forEach((st) => {
            const val = evaluateStationNow(st, nowMs);
            if (val.shindo > maxLiveShindo) {
              maxLiveShindo = val.shindo;
              maxLiveStation = st;
            }
            if (st.id === store.homeStationId) homeLive = val;

            const [sx, sy] = st.inset ? proj.projectInset(st.lon, st.lat) : proj.projectMain(st.lon, st.lat);
            const colorVal = displayMetric === 'pga' ? Math.log10(val.pga) * 2.1 - 0.6 : val.shindo;
            const col = intensityToColor(colorVal);
            const radius = val.shindo >= 3.5 ? 5.8 : val.shindo >= 1.5 ? 4.4 : 3.2;

            if (val.shindo >= 2.5) {
              g.beginPath();
              g.arc(sx, sy, radius + 4.5, 0, Math.PI * 2);
              g.fillStyle = `${col}44`;
              g.fill();
            }

            g.beginPath();
            g.arc(sx, sy, radius, 0, Math.PI * 2);
            g.fillStyle = col;
            g.fill();

            // 自宅・現在地観測点リング
            if (st.id === store.homeStationId) {
              g.beginPath();
              g.arc(sx, sy, radius + 3.5, 0, Math.PI * 2);
              g.strokeStyle = '#ffffff';
              g.lineWidth = 1.6;
              g.stroke();
            }
          });

          // 右下カラースケール凡例
          const lx = cw - 34;
          const ly = ch - 134;
          const grad = g.createLinearGradient(0, ly, 0, ly + 108);
          grad.addColorStop(0.0, '#a855f7');
          grad.addColorStop(0.2, '#ef4444');
          grad.addColorStop(0.4, '#f97316');
          grad.addColorStop(0.6, '#eab308');
          grad.addColorStop(0.8, '#10b981');
          grad.addColorStop(1.0, '#1d4ed8');
          g.fillStyle = grad;
          g.fillRect(lx, ly, 10, 108);
          g.strokeStyle = 'rgba(255,255,255,0.28)';
          g.strokeRect(lx, ly, 10, 108);

          g.fillStyle = '#cbd5e1';
          g.font = 'bold 9px monospace';
          g.textAlign = 'right';
          const scaleLabels = displayMetric === 'pga' ? ['1000', '200', '50', '10', '1', '0.1'] : ['7', '5強', '4', '3', '1', '-1'];
          scaleLabels.forEach((lb, i) => {
            g.fillText(lb, lx - 4, ly + i * 21 + 4);
          });
          g.textAlign = 'left';

          // 左下ステータスオーバーレイ
          g.fillStyle = 'rgba(15, 23, 42, 0.8)';
          g.fillRect(10, ch - 44, 218, 34);
          g.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          g.strokeRect(10, ch - 44, 218, 34);
          g.fillStyle = '#e2e8f0';
          g.font = 'bold 10.5px sans-serif';
          const peakStr = maxLiveShindo >= 0.5 ? `震度${intensityToLabel(maxLiveShindo)} (${maxLiveStation?.name || ''})` : '静穏（揺れなし）';
          g.fillText(`全国最大：${peakStr}`, 17, ch - 29);
          g.fillStyle = '#94a3b8';
          g.font = '10px monospace';
          g.fillText(
            clickModeSim ? 'マップをクリックで任意震源テスト' : `${sensorDepth === 'surface' ? '地表' : '地中'} / ${displayMetric === 'shindo' ? 'リアルタイム震度' : '最大加速度(gal)'}`,
            17,
            ch - 15
          );

          // 自宅ステータスカードの更新
          if (homeStatusEl) {
            const home = getHomeStation();
            const curLabel = intensityToLabel(homeLive.shindo);
            const bgCol = scaleBadgeColor(curLabel);
            homeStatusEl.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div>
                  <div style="font-size:10.5px;color:var(--text-muted);font-weight:800">📍 現在地モニタ（${esc(home.pref)} ${esc(home.name)}）</div>
                  <div class="yqk-mono" style="font-size:12px;margin-top:2px">計測値 <strong>${homeLive.shindo.toFixed(2)}</strong> ／ <strong>${homeLive.pga.toFixed(1)}</strong> gal</div>
                </div>
                <span class="yqk-scale-badge" style="background:${bgCol};height:34px;min-width:46px;font-size:14px">震度${esc(curLabel)}</span>
              </div>
            `;
          }

          // 2. リアルタイム3成分地震計波形更新＆描画
          const amp = Math.max(0.05, Math.min(1.0, (homeLive.shindo + 0.8) / 5.5));
          const t = nowMs * 0.015;
          waveNS.copyWithin(0, 1);
          waveEW.copyWithin(0, 1);
          waveUD.copyWithin(0, 1);
          waveNS[waveLen - 1] = (Math.sin(t * 2.4) * 0.5 + (Math.random() - 0.5) * 1.4) * amp;
          waveEW[waveLen - 1] = (Math.cos(t * 2.9) * 0.5 + (Math.random() - 0.5) * 1.4) * amp;
          waveUD[waveLen - 1] = (Math.sin(t * 4.1) * 0.4 + (Math.random() - 0.5) * 1.1) * amp * 0.7;

          if (waveCanvas && waveCanvas.isConnected) {
            const wr = waveCanvas.getBoundingClientRect();
            const ww = Math.max(180, Math.floor(wr.width));
            const wh = Math.max(84, Math.floor(wr.height));
            if (waveCanvas.width !== ww * dpr || waveCanvas.height !== wh * dpr) {
              waveCanvas.width = ww * dpr;
              waveCanvas.height = wh * dpr;
            }
            const wg = waveCanvas.getContext('2d');
            wg.setTransform(dpr, 0, 0, dpr, 0, 0);
            wg.fillStyle = '#070d19';
            wg.fillRect(0, 0, ww, wh);

            const drawWave = (arr, cy, col, label) => {
              wg.strokeStyle = 'rgba(148,163,184,0.14)';
              wg.lineWidth = 1;
              wg.beginPath(); wg.moveTo(0, cy); wg.lineTo(ww, cy); wg.stroke();

              wg.strokeStyle = col;
              wg.lineWidth = 1.4;
              wg.beginPath();
              for (let i = 0; i < waveLen; i++) {
                const x = (i / (waveLen - 1)) * ww;
                const y = cy + arr[i] * 14;
                if (i === 0) wg.moveTo(x, y);
                else wg.lineTo(x, y);
              }
              wg.stroke();

              wg.fillStyle = col;
              wg.font = 'bold 9.5px monospace';
              wg.fillText(label, 5, cy - 6);
            };
            drawWave(waveNS, wh * 0.22, '#38bdf8', 'NS');
            drawWave(waveEW, wh * 0.52, '#34d399', 'EW');
            drawWave(waveUD, wh * 0.82, '#fbbf24', 'UD');
          }
        }

        rafId = requestAnimationFrame(drawLoop);
      }

      // =====================================================================
      // タブ1：強震モニタ画面
      // =====================================================================
      function renderSideHistory() {
        if (!sideHistoryEl) return;
        const recent = history.slice(0, 7);
        sideHistoryEl.innerHTML = recent
          .map(
            (eq) => `
          <div class="yqk-eq-row${selectedEqId === eq.id ? ' is-selected' : ''}" data-sel-eq="${esc(eq.id)}">
            <span class="yqk-scale-badge" style="background:${scaleBadgeColor(eq.maxLabel)}">${esc(eq.maxLabel)}</span>
            <div style="flex:1;min-width:0">
              <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(eq.epicName)}</div>
              <div style="font-size:10.5px;color:var(--text-muted)">${esc(eq.time)} ・ M${eq.mag ? eq.mag.toFixed(1) : '-'} ・ 深さ${eq.depth}km</div>
            </div>
          </div>
        `
          )
          .join('');
      }

      function renderMonitorTab() {
        tab = 'monitor';
        updateHeader();

        bodyEl.innerHTML = `
          <div class="yqk-monitor-grid">
            <section class="yqk-map-card">
              <div class="yqk-map-toolbar">
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  <button type="button" class="yqk-btn${displayMetric === 'shindo' ? ' is-active' : ''}" data-metric="shindo" style="color:#e2e8f0">リアルタイム震度</button>
                  <button type="button" class="yqk-btn${displayMetric === 'pga' ? ' is-active' : ''}" data-metric="pga" style="color:#e2e8f0">最大加速度(gal)</button>
                  <button type="button" class="yqk-btn${sensorDepth === 'surface' ? ' is-active' : ''}" data-depth="surface" style="color:#e2e8f0">地表</button>
                  <button type="button" class="yqk-btn${sensorDepth === 'borehole' ? ' is-active' : ''}" data-depth="borehole" style="color:#e2e8f0">地中</button>
                </div>
                <button type="button" class="yqk-btn${clickModeSim ? ' is-danger' : ''}" id="yqk-click-sim" style="${clickModeSim ? '' : 'color:#e2e8f0'}">
                  ${clickModeSim ? '🎯 地図クリック震源 ON' : '🎯 地図クリック発生'}
                </button>
              </div>
              <div class="yqk-canvas-wrap">
                <canvas id="yqk-map-canvas"></canvas>
              </div>
            </section>

            <aside class="yqk-side">
              <div class="yqk-box" id="yqk-home-box"></div>

              <div class="yqk-box">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="font-size:11.5px">📈 リアルタイム地震計（3成分）</strong>
                  <span style="font-size:10px;color:var(--text-muted)">${esc(getHomeStation().name)}観測点</span>
                </div>
                <canvas id="yqk-wave-canvas" style="width:100%;height:92px;border-radius:8px;display:block"></canvas>
              </div>

              <div class="yqk-box">
                <strong style="font-size:11.5px">🧪 緊急地震速報テスト（シミュレーション）</strong>
                <div style="display:flex;gap:5px;flex-wrap:wrap" id="yqk-sim-presets">
                  ${SIM_PRESETS.map(
                    (p) => `<button type="button" class="yqk-btn" data-sim="${esc(p.id)}">⚡ ${esc(p.label)}</button>`
                  ).join('')}
                </div>
              </div>

              <div class="yqk-box" style="flex:1">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="font-size:11.5px">📋 最近の地震情報</strong>
                  <span id="yqk-api-status" style="font-size:9.5px;color:var(--text-muted)">${esc(apiStatus)}</span>
                </div>
                <div id="yqk-side-hist" style="display:flex;flex-direction:column;gap:6px"></div>
              </div>
            </aside>
          </div>
        `;

        mapCanvas = bodyEl.querySelector('#yqk-map-canvas');
        waveCanvas = bodyEl.querySelector('#yqk-wave-canvas');
        sideHistoryEl = bodyEl.querySelector('#yqk-side-hist');
        homeStatusEl = bodyEl.querySelector('#yqk-home-box');

        renderSideHistory();

        bodyEl.querySelectorAll('[data-metric]').forEach((b) => {
          b.addEventListener('click', () => {
            displayMetric = b.dataset.metric;
            renderMonitorTab();
          });
        });
        bodyEl.querySelectorAll('[data-depth]').forEach((b) => {
          b.addEventListener('click', () => {
            sensorDepth = b.dataset.depth;
            renderMonitorTab();
          });
        });
        bodyEl.querySelector('#yqk-click-sim')?.addEventListener('click', () => {
          clickModeSim = !clickModeSim;
          renderMonitorTab();
        });

        bodyEl.querySelector('#yqk-sim-presets')?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-sim]');
          if (!btn) return;
          const p = SIM_PRESETS.find((x) => x.id === btn.dataset.sim);
          if (p) triggerQuake(p);
        });

        sideHistoryEl.addEventListener('click', (e) => {
          const row = e.target.closest('[data-sel-eq]');
          if (!row) return;
          selectedEqId = row.dataset.selEq;
          renderSideHistory();
        });

        // 地図クリックで任意震源発生
        mapCanvas.addEventListener('click', (e) => {
          if (!clickModeSim) return;
          const rect = mapCanvas.getBoundingClientRect();
          const proj = getMapProjection(rect.width, rect.height);
          const [lon, lat] = proj.unprojectMain(e.clientX - rect.left, e.clientY - rect.top);
          // 最寄り観測点名から仮の震源名を生成
          let nearest = STATIONS[0];
          let minD = Infinity;
          STATIONS.forEach((st) => {
            const d = calcDistanceKm(lon, lat, st.lon, st.lat, 0);
            if (d < minD) { minD = d; nearest = st; }
          });
          triggerQuake({
            epicName: `${nearest.pref} ${nearest.name}付近`,
            lon,
            lat,
            mag: 6.2,
            depth: 35,
            tsunami: '津波の有無を調査中（訓練）',
          });
        });
      }

      // =====================================================================
      // タブ2：地震履歴＆各地震度詳細
      // =====================================================================
      function renderHistoryPage() {
        tab = 'history';
        updateHeader();

        const filtered = history.filter((e) => (e.maxScale || 0) >= minHistoryFilter);
        const sel = filtered.find((e) => e.id === selectedEqId) || filtered[0] || null;
        if (sel) selectedEqId = sel.id;

        bodyEl.innerHTML = `
          <div class="yqk-scroll-page">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div>
                <strong style="font-size:15.5px">📋 地震情報履歴（${filtered.length}件）</strong>
                <span id="yqk-api-status" style="font-size:10.5px;color:var(--text-muted);margin-left:8px">${esc(apiStatus)}</span>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                <select class="yqk-select" id="yqk-min-scale">
                  <option value="0"${minHistoryFilter === 0 ? ' selected' : ''}>すべての震度</option>
                  <option value="3"${minHistoryFilter === 3 ? ' selected' : ''}>最大震度 3 以上</option>
                  <option value="4"${minHistoryFilter === 4 ? ' selected' : ''}>最大震度 4 以上</option>
                  <option value="4.5"${minHistoryFilter === 4.5 ? ' selected' : ''}>最大震度 5弱 以上</option>
                </select>
                <button type="button" class="yqk-btn" id="yqk-hist-refresh">📡 APIから最新取得</button>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:minmax(260px,1fr) minmax(280px,1.15fr);gap:14px;align-items:start">
              <div style="display:flex;flex-direction:column;gap:7px">
                ${
                  filtered.length
                    ? filtered
                        .map(
                          (eq) => `
                      <div class="yqk-eq-row${sel && sel.id === eq.id ? ' is-selected' : ''}" data-h-sel="${esc(eq.id)}">
                        <span class="yqk-scale-badge" style="background:${scaleBadgeColor(eq.maxLabel)}">${esc(eq.maxLabel)}</span>
                        <div style="flex:1;min-width:0">
                          <div style="font-weight:800">${esc(eq.epicName)}</div>
                          <div style="font-size:10.5px;color:var(--text-muted)">${esc(eq.time)} ・ M${eq.mag ? eq.mag.toFixed(1) : '-'} ・ 深さ${eq.depth}km</div>
                        </div>
                      </div>
                    `
                        )
                        .join('')
                    : '<div class="yqk-box" style="text-align:center;color:var(--text-muted);padding:32px">該当する地震履歴がありません。</div>'
                }
              </div>

              <div class="yqk-box">
                ${
                  sel
                    ? `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid var(--border);padding-bottom:10px">
                    <div>
                      <div style="font-size:10.5px;color:var(--text-muted)">${esc(sel.time)} ・ ${esc(sel.source || '')}</div>
                      <h3 style="margin:3px 0 0;font-size:17px;font-weight:900">${esc(sel.epicName)}</h3>
                    </div>
                    <span class="yqk-scale-badge" style="background:${scaleBadgeColor(sel.maxLabel)};height:38px;min-width:52px;font-size:15px">震度${esc(sel.maxLabel)}</span>
                  </div>

                  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">
                    <div style="padding:8px;border-radius:9px;background:var(--input-bg)">
                      <div style="font-size:10px;color:var(--text-muted)">マグニチュード</div>
                      <strong class="yqk-mono" style="font-size:16px">M${sel.mag ? sel.mag.toFixed(1) : '-'}</strong>
                    </div>
                    <div style="padding:8px;border-radius:9px;background:var(--input-bg)">
                      <div style="font-size:10px;color:var(--text-muted)">震源の深さ</div>
                      <strong class="yqk-mono" style="font-size:16px">${sel.depth}km</strong>
                    </div>
                    <div style="padding:8px;border-radius:9px;background:var(--input-bg)">
                      <div style="font-size:10px;color:var(--text-muted)">緯度 / 経度</div>
                      <strong class="yqk-mono" style="font-size:11.5px">${sel.lat.toFixed(1)}N / ${sel.lon.toFixed(1)}E</strong>
                    </div>
                  </div>

                  <div style="padding:9px 11px;border-radius:9px;background:rgba(14,165,233,0.12);border:1px solid rgba(14,165,233,0.3);font-weight:800">
                    🌊 津波情報：${esc(sel.tsunami)}
                  </div>

                  <div>
                    <strong style="font-size:12px">各地の震度（抜粋）</strong>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
                      ${(sel.points || [])
                        .map(
                          (pt) => `
                        <span style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:8px;background:var(--input-bg);border:1px solid var(--border);font-weight:800">
                          <span style="width:18px;height:18px;border-radius:5px;background:${scaleBadgeColor(pt.scale)};color:#fff;font-size:10px;display:inline-flex;align-items:center;justify-content:center">${esc(pt.scale)}</span>
                          ${esc(pt.name)}
                        </span>
                      `
                        )
                        .join('')}
                    </div>
                  </div>

                  <div style="display:flex;justify-content:flex-end;margin-top:4px">
                    <button type="button" class="yqk-btn is-danger" id="yqk-replay-eq">⚡ この震源で伝播を再現</button>
                  </div>
                `
                    : '<div style="padding:30px;text-align:center;color:var(--text-muted)">左のリストから地震を選択してください。</div>'
                }
              </div>
            </div>
          </div>
        `;

        bodyEl.querySelector('#yqk-min-scale')?.addEventListener('change', (e) => {
          minHistoryFilter = Number(e.target.value) || 0;
          renderHistoryPage();
        });
        bodyEl.querySelector('#yqk-hist-refresh')?.addEventListener('click', fetchLiveQuakeHistory);
        bodyEl.querySelectorAll('[data-h-sel]').forEach((row) => {
          row.addEventListener('click', () => {
            selectedEqId = row.dataset.hSel;
            renderHistoryPage();
          });
        });
        bodyEl.querySelector('#yqk-replay-eq')?.addEventListener('click', () => {
          if (!sel) return;
          renderMonitorTab();
          triggerQuake({
            epicName: sel.epicName.replace(' [訓練]', ''),
            lon: sel.lon,
            lat: sel.lat,
            mag: sel.mag || 5.2,
            depth: sel.depth || 35,
            tsunami: sel.tsunami,
          });
        });
      }

      // =====================================================================
      // タブ3：防災チェックリスト＆設定
      // =====================================================================
      function renderPrepPage() {
        tab = 'prep';
        updateHeader();

        const checkedCount = CHECKLIST_ITEMS.filter((it) => store.checklist[it.id]).length;
        const pct = Math.round((checkedCount / CHECKLIST_ITEMS.length) * 100);

        bodyEl.innerHTML = `
          <div class="yqk-scroll-page">
            <div class="yqk-box">
              <strong style="font-size:14.5px">⚙️ モニタ・通知設定</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
                <div>
                  <label style="display:block;font-size:11px;font-weight:800;margin-bottom:4px">現在地（S波カウントダウン基準地点）</label>
                  <select class="yqk-select" id="yqk-set-home" style="width:100%">
                    ${STATIONS.map(
                      (st) => `<option value="${esc(st.id)}"${store.homeStationId === st.id ? ' selected' : ''}>${esc(st.pref)} ${esc(st.name)}</option>`
                    ).join('')}
                  </select>
                </div>

                <div>
                  <label style="display:block;font-size:11px;font-weight:800;margin-bottom:4px">通知する最大震度しきい値</label>
                  <select class="yqk-select" id="yqk-set-th" style="width:100%">
                    <option value="1"${store.alertThreshold === 1 ? ' selected' : ''}>震度 1 以上</option>
                    <option value="3"${store.alertThreshold === 3 ? ' selected' : ''}>震度 3 以上</option>
                    <option value="4"${store.alertThreshold === 4 ? ' selected' : ''}>震度 4 以上</option>
                    <option value="5"${store.alertThreshold === 5 ? ' selected' : ''}>震度 5弱 以上</option>
                  </select>
                </div>

                <div>
                  <label style="display:block;font-size:11px;font-weight:800;margin-bottom:4px">緊急地震速報チャイム音</label>
                  <button type="button" class="yqk-btn${store.soundEnabled ? ' is-active' : ''}" id="yqk-set-sound" style="width:100%;justify-content:center;padding:6px">
                    ${store.soundEnabled ? '🔊 警報音 ON（クリックでOFF）' : '🔇 警報音 OFF（クリックでON）'}
                  </button>
                </div>
              </div>
            </div>

            <div class="yqk-box">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14.5px">🎒 非常用持ち出し袋＆地震対策チェック</strong>
                <strong class="yqk-mono" style="color:#10b981;font-size:14px">${checkedCount} / ${CHECKLIST_ITEMS.length}（${pct}%）</strong>
              </div>
              <div style="height:8px;border-radius:999px;background:var(--input-bg);overflow:hidden">
                <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#10b981,#0ea5e9);transition:width 0.2s ease"></div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:7px">
                ${CHECKLIST_ITEMS.map(
                  (it) => `
                  <label class="yqk-check-item${store.checklist[it.id] ? ' is-done' : ''}">
                    <input type="checkbox" data-chk="${esc(it.id)}" ${store.checklist[it.id] ? 'checked' : ''} />
                    <span>${esc(it.label)}</span>
                  </label>
                `
                ).join('')}
              </div>

              <div style="display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap">
                <span style="font-weight:800;font-size:11px">🏠 避難場所・家族連絡メモ：</span>
                <input type="text" class="yqk-input" id="yqk-prep-memo" value="${esc(store.memo)}" style="flex:1;min-width:200px" />
                <button type="button" class="yqk-btn is-active" id="yqk-save-memo">保存</button>
              </div>
            </div>
          </div>
        `;

        bodyEl.querySelector('#yqk-set-home')?.addEventListener('change', (e) => {
          store.homeStationId = e.target.value;
          persist();
          OS.notify('現在地を変更しました', `${getHomeStation().pref} ${getHomeStation().name}`, { silent: true });
        });
        bodyEl.querySelector('#yqk-set-th')?.addEventListener('change', (e) => {
          store.alertThreshold = Number(e.target.value) || 3;
          persist();
        });
        bodyEl.querySelector('#yqk-set-sound')?.addEventListener('click', () => {
          store.soundEnabled = !store.soundEnabled;
          persist();
          if (store.soundEnabled) playEewChime(false);
          renderPrepPage();
        });
        bodyEl.querySelectorAll('[data-chk]').forEach((cb) => {
          cb.addEventListener('change', () => {
            store.checklist[cb.dataset.chk] = cb.checked;
            persist();
            renderPrepPage();
          });
        });
        bodyEl.querySelector('#yqk-save-memo')?.addEventListener('click', () => {
          store.memo = bodyEl.querySelector('#yqk-prep-memo').value.trim();
          persist();
          OS.notify('防災メモを保存しました', '', { silent: true });
        });
      }

      // =====================================================================
      // 共通イベント & ライフサイクル
      // =====================================================================
      body.querySelector('#yqk-logo').addEventListener('click', renderMonitorTab);
      body.querySelector('#yqk-nav').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        if (b.dataset.tab === 'monitor') renderMonitorTab();
        else if (b.dataset.tab === 'history') renderHistoryPage();
        else if (b.dataset.tab === 'prep') renderPrepPage();
      });

      soundBtn.addEventListener('click', () => {
        store.soundEnabled = !store.soundEnabled;
        persist();
        updateHeader();
        if (store.soundEnabled) playEewChime(false);
      });

      body.querySelector('#yqk-fetch-btn').addEventListener('click', fetchLiveQuakeHistory);

      const updateClock = () => {
        clockEl.textContent = `${formatNowTime()} JST`;
      };
      updateClock();
      clockInterval = setInterval(updateClock, 1000);

      renderMonitorTab();
      rafId = requestAnimationFrame(drawLoop);

      ctx.onClose(() => {
        if (rafId) cancelAnimationFrame(rafId);
        if (clockInterval) clearInterval(clockInterval);
        if (audioCtx) {
          audioCtx.close().catch(() => {});
          audioCtx = null;
        }
      });
    },
  });
})();