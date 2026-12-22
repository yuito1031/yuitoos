/* ===== YuitoOS Store App: YuiTube (YouTube-style Video Platform & Player) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuitube';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuitube_app_data';

  const CATEGORIES = [
    { id: 'all', label: 'すべて' },
    { id: 'music', label: '音楽' },
    { id: 'tech', label: 'テクノロジー' },
    { id: 'chill', label: '自然・癒し' },
    { id: 'game', label: 'ゲーム' },
    { id: 'custom', label: '追加した動画' },
    { id: 'watchlater', label: '🕒 後で見る' },
    { id: 'history', label: '📜 視聴履歴' },
  ];

  // 内蔵デモ動画（チャプター・アンビエントカラー・高精細シーン＆マルチトラック音響対応）
  const SEED_VIDEOS = [
    {
      id: 'demo_lofi',
      source: 'demo',
      scene: 'lofi',
      ambient: 'rgba(236, 72, 153, 0.36)',
      previewTime: 52,
      title: '【作業用BGM】雨のネオン街と深夜カフェのLo-Fiビート 🎧',
      channel: 'Yuito Lo-Fi Radio',
      channelColor: '#ec4899',
      subs: '18.4万',
      category: 'music',
      duration: 180,
      views: 482000,
      date: '2週間前',
      likes: 14200,
      thumbGrad: 'linear-gradient(135deg, #1b0a33, #7c3aed, #ec4899)',
      thumbEmoji: '🎧',
      chapters: [
        { time: 0, title: '窓辺の雨音とエレピ導入' },
        { time: 45, title: 'Lo-Fi チルビート展開' },
        { time: 100, title: '深夜のネオン・グルーヴ' },
        { time: 145, title: '静かなアウトロ' },
      ],
      description:
        '窓ガラスを伝う雨粒、回転するレコード、音に連動するミラー・スペクトラム。\nジャジーなセブンスコード進行とビートをブラウザ内でリアルタイム合成しています。',
      comments: [
        { id: 'c1', author: '夜更かし開発者', text: '雨粒とレコードとネオンビルの組み合わせが最高に作業捗る！', time: '3日前', likes: 64 },
        { id: 'c2', author: 'Aoi', text: '和音とビートに合わせてスペクトラムが跳ねるのずっと見ていられる', time: '1週間前', likes: 31 },
      ],
    },
    {
      id: 'demo_space',
      source: 'demo',
      scene: 'space',
      ambient: 'rgba(56, 189, 248, 0.36)',
      previewTime: 82,
      title: '4K 深宇宙クルーズ：星雲・環状惑星・降着円盤ブラックホールの旅',
      channel: 'Cosmos Visuals',
      channelColor: '#3b82f6',
      subs: '62.1万',
      category: 'chill',
      duration: 160,
      views: 1240000,
      date: '1か月前',
      likes: 53800,
      thumbGrad: 'linear-gradient(135deg, #020617, #1e3a8a, #0ea5e9)',
      thumbEmoji: '🌌',
      chapters: [
        { time: 0, title: 'オリオン星雲エリア' },
        { time: 40, title: '環状惑星フライバイ' },
        { time: 80, title: 'ハイパースペース光速ワープ' },
        { time: 120, title: '降着円盤ブラックホール' },
      ],
      description:
        '多層星雲・環状惑星・光速ワープ・降着円盤が輝くブラックホールへと場面が移り変わる深宇宙シネマ映像。\nシアターモード＋アンビエントライトONでの視聴がおすすめです。',
      comments: [
        { id: 'c3', author: 'StarGazer', text: '1:20からのワープ演出と2:00のブラックホールが鳥肌もの！', time: '5日前', likes: 112 },
      ],
    },
    {
      id: 'demo_rain_tokyo',
      source: 'demo',
      scene: 'rain_tokyo',
      ambient: 'rgba(244, 63, 94, 0.34)',
      previewTime: 48,
      title: '【車窓POV】雨の東京・深夜ハイウェイの玉ボケ夜景＆ピアノ',
      channel: 'Midnight Drive JP',
      channelColor: '#f43f5e',
      subs: '33.7万',
      category: 'chill',
      duration: 195,
      views: 745000,
      date: '5日前',
      likes: 28600,
      thumbGrad: 'linear-gradient(135deg, #090d1a, #312e81, #e11d48)',
      thumbEmoji: '🚗',
      chapters: [
        { time: 0, title: '小雨の湾岸ハイウェイ' },
        { time: 50, title: '赤いタワーとネオンの玉ボケ' },
        { time: 115, title: '本降りのワイパーリズム' },
        { time: 160, title: '夜明け前の静寂' },
      ],
      description:
        '雨粒が光るフロントガラスとワイパー、流れていく街灯とテールランプの玉ボケ夜景。\n雨音とメロウな深夜ピアノでリラックスタイムをお届けします。',
      comments: [
        { id: 'c7', author: 'Ren', text: 'ワイパーの動きと玉ボケの光がリアルすぎて癒やされる', time: '2日前', likes: 49 },
      ],
    },
    {
      id: 'demo_cyber',
      source: 'demo',
      scene: 'cyber',
      ambient: 'rgba(168, 85, 247, 0.38)',
      previewTime: 36,
      title: 'YuitoOS 2026 シンセウェーブ：ネオン山脈ハイウェイ疾走デモ',
      channel: 'Yuito Tech Lab',
      channelColor: '#14b8a6',
      subs: '9.6万',
      category: 'tech',
      duration: 140,
      views: 94500,
      date: '4日前',
      likes: 6410,
      thumbGrad: 'linear-gradient(135deg, #0f172a, #4c1d95, #f43f5e)',
      thumbEmoji: '🌆',
      chapters: [
        { time: 0, title: '夕焼けのネオンサンセット' },
        { time: 40, title: 'ワイヤーフレーム山脈コース' },
        { time: 85, title: 'オーバードライブ加速区間' },
        { time: 115, title: 'ミッドナイト・クルージング' },
      ],
      description:
        'レトロサン・ワイヤーフレーム山脈・ネオングリッド・スポーツカーのテールライト残像を60fpsで描くリアルタイム映像。\n再生速度1.5x〜2.0xでさらに疾走感がアップします。',
      comments: [
        { id: 'c4', author: 'RetroDev', text: '80年代シンセウェーブのベースラインとグリッド疾走感が最高！', time: '2日前', likes: 38 },
      ],
    },
    {
      id: 'demo_ocean',
      source: 'demo',
      scene: 'ocean',
      ambient: 'rgba(14, 165, 233, 0.36)',
      previewTime: 64,
      title: '【深海アクアリウム】光のカーテンと発光クラゲのゆらぎ映像',
      channel: 'Blue Abyss Studio',
      channelColor: '#0284c7',
      subs: '29.4万',
      category: 'chill',
      duration: 200,
      views: 618000,
      date: '1週間前',
      likes: 24700,
      thumbGrad: 'linear-gradient(135deg, #021124, #0369a1, #22d3ee)',
      thumbEmoji: '🪼',
      chapters: [
        { time: 0, title: '水面から差し込む光の筋' },
        { time: 55, title: '発光クラゲの群舞' },
        { time: 120, title: '深海トワイライトゾーン' },
        { time: 165, title: '静かな気泡とハープ音響' },
      ],
      description:
        '揺らめくゴッドレイの中を優雅に拍動する半透明のクラゲと小魚の群れ。\n透明感のあるハープ＆アンビエント音響とともに深い癒やしを。',
      comments: [
        { id: 'c8', author: 'Sora', text: 'クラゲの触手の動きと光の筋がすごく綺麗！ずっと流しておきたい', time: '4日前', likes: 44 },
      ],
    },
    {
      id: 'demo_aurora',
      source: 'demo',
      scene: 'aurora',
      ambient: 'rgba(16, 185, 129, 0.36)',
      previewTime: 70,
      title: '北欧オーロラと湖面リフレクション：流れ星と静寂の夜空',
      channel: 'Nature Sleep JP',
      channelColor: '#10b981',
      subs: '41.0万',
      category: 'chill',
      duration: 220,
      views: 830000,
      date: '3週間前',
      likes: 31200,
      thumbGrad: 'linear-gradient(135deg, #022c22, #047857, #38bdf8)',
      thumbEmoji: '✨',
      chapters: [
        { time: 0, title: '静かな星空と山小屋の灯り' },
        { time: 55, title: 'エメラルドオーロラ出現' },
        { time: 125, title: 'バイオレット・ブレークアップ' },
        { time: 175, title: '湖面の揺らめきと余韻' },
      ],
      description:
        '幾重にも揺れるオーロラの光のカーテン、時折よぎる流れ星、そして静かな湖面への鏡面反射をリアルタイム描画。',
      comments: [
        { id: 'c5', author: 'Mina', text: '湖に映るオーロラと小さな山小屋の明かりがエモすぎる', time: '6日前', likes: 52 },
      ],
    },
    {
      id: 'demo_fire',
      source: 'demo',
      scene: 'fire',
      ambient: 'rgba(249, 115, 22, 0.38)',
      previewTime: 40,
      title: '【焚き火ASMR】薪と熾火がパチパチ燃える夜のキャンプファイヤー',
      channel: 'Camp & Chill',
      channelColor: '#f97316',
      subs: '25.8万',
      category: 'chill',
      duration: 210,
      views: 560000,
      date: '2か月前',
      likes: 22900,
      thumbGrad: 'linear-gradient(135deg, #270902, #9a3412, #f59e0b)',
      thumbEmoji: '🔥',
      chapters: [
        { time: 0, title: '着火と柔らかな炎' },
        { time: 55, title: '勢いよく燃える薪と火の粉' },
        { time: 130, title: '赤く光る熾火（おきび）' },
        { time: 175, title: '夜の森の静かな残り火' },
      ],
      description:
        '積み重なった薪の間から立ち上る立体的な炎と渦巻く火の粉、自然なブラウンノイズ＆パチパチ破裂音による癒やしの焚き火映像。',
      comments: [
        { id: 'c9', author: 'CampLover', text: 'カメラのフレーム保存機能で壁紙にしました🔥', time: '1週間前', likes: 21 },
      ],
    },
    {
      id: 'demo_arcade',
      source: 'demo',
      scene: 'arcade',
      ambient: 'rgba(234, 179, 8, 0.34)',
      previewTime: 65,
      title: '【レトロゲーム】16bit 宇宙シューティング・ボス戦＆チップチューン',
      channel: 'Pixel Arcade Ch',
      channelColor: '#eab308',
      subs: '15.2万',
      category: 'game',
      duration: 150,
      views: 215000,
      date: '1週間前',
      likes: 11300,
      thumbGrad: 'linear-gradient(135deg, #1e1b4b, #4338ca, #eab308)',
      thumbEmoji: '🕹️',
      chapters: [
        { time: 0, title: 'STAGE 1：星間スクランブル' },
        { time: 40, title: '敵編隊ラッシュ＆爆発エフェクト' },
        { time: 80, title: 'WARNING!! 巨大ボス出現' },
        { time: 120, title: 'ファイナルレーザー決着' },
      ],
      description:
        '多重スクロール宇宙背景・連射レーザー・編隊バトル・巨大ボス戦まで展開するゲームプレイ風リアルタイム映像。\nパルス波メロディ＋三角波ベース＋ノイズドラムの本格チップチューン付き！',
      comments: [
        { id: 'c6', author: 'ChipTuneFan', text: '1:20のWARNINGから巨大ボス出てくるところ本当にゲーム動画みたい！', time: '3日前', likes: 47 },
      ],
    },
  ];

  // サムネイルキャッシュ（初回描画後に再利用）
  const DEMO_THUMB_CACHE = new Map();

  // =========================================================================
  // 1. ユーティリティ & OS安全ラッパー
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
        OS.storage.set(key, value);
      }
    } catch {
      // ignore
    }
  }

  function notifySafe(title, msg = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, msg, { silent: true });
    }
  }

  function safeHttpUrl(url) {
    try {
      const u = new URL(String(url || '').trim());
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch {
      // ignore
    }
    return '';
  }

  function extractYouTubeId(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const u = new URL(raw);
      const host = u.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = u.pathname.slice(1).split('/')[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
        const v = u.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
        const m = /^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/.exec(u.pathname);
        if (m) return m[1];
      }
    } catch {
      // ignore
    }
    return null;
  }

  async function fetchYouTubeMeta(ytId) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ytId}`)}&format=json`,
        { signal: ctrl.signal }
      );
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      return {
        title: typeof data?.title === 'string' ? data.title.trim().slice(0, 100) : '',
        channel: typeof data?.author_name === 'string' ? data.author_name.trim().slice(0, 50) : '',
      };
    } catch {
      return null;
    }
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
  }

  function formatViews(n) {
    const v = Number(n) || 0;
    if (v >= 10000) return `${(v / 10000).toFixed(v >= 100000 ? 0 : 1)}万回視聴`;
    return `${v.toLocaleString('ja-JP')}回視聴`;
  }

  function formatCount(n) {
    const v = Number(n) || 0;
    if (v >= 10000) return `${(v / 10000).toFixed(1)}万`;
    if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
    return String(v);
  }

  function getChapterAt(video, sec) {
    const chs = Array.isArray(video?.chapters) ? video.chapters : [];
    if (!chs.length) return null;
    let cur = chs[0];
    for (const ch of chs) {
      if (sec >= ch.time) cur = ch;
    }
    return cur;
  }

  function drawRoundRect(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  // 決定論的疑似乱数（サムネやシーク時でも毎回美しい配置を再現）
  function hash01(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // =========================================================================
  // 2. 高精細デモ映像レンダラー（全8シーン・チャプター連動・音同期）
  // =========================================================================
  function renderDemoScene(c, w, h, scene, t, opts = {}) {
    const beat = opts.beat || 0;
    const duration = opts.duration || 180;
    const isThumb = Boolean(opts.isThumb);
    const showHud = Boolean(opts.showHud);
    const chapterTitle = opts.chapterTitle || '';

    c.save();

    if (scene === 'lofi') {
      // ===== 1. 深夜のLo-Fiカフェ窓辺＆雨のネオン街 =====
      const phase = (t / duration) * Math.PI * 2;
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0c0620');
      sky.addColorStop(0.48, '#28104e');
      sky.addColorStop(0.82, '#5b176c');
      sky.addColorStop(1, '#1e0b2e');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);

      // 輝く満月＋淡いオーラ
      const moonX = w * 0.68;
      const moonY = h * 0.27;
      const moonGlow = c.createRadialGradient(moonX, moonY, 10, moonX, moonY, w * 0.22);
      moonGlow.addColorStop(0, `rgba(251, 207, 232, ${(0.42 + beat * 0.16).toFixed(2)})`);
      moonGlow.addColorStop(0.45, 'rgba(236, 72, 153, 0.16)');
      moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = moonGlow;
      c.fillRect(0, 0, w, h);

      c.fillStyle = '#fdf2f8';
      c.beginPath();
      c.arc(moonX, moonY, h * 0.095, 0, Math.PI * 2);
      c.fill();

      // 遠景〜中景のネオン高層ビル群
      const buildingCount = 16;
      for (let i = 0; i < buildingCount; i++) {
        const bx = (i / buildingCount) * w - 10;
        const bw = w / buildingCount + 14;
        const bh = h * (0.24 + hash01(i * 3.1) * 0.34);
        const by = h * 0.82 - bh;
        c.fillStyle = i % 2 === 0 ? '#140c2b' : '#1b1138';
        c.fillRect(bx, by, bw, bh);

        // ビルの窓明かり
        const cols = 3;
        const rows = Math.floor(bh / (h * 0.048));
        for (let r = 1; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const seed = hash01(i * 41 + r * 13 + col * 7);
            if (seed > 0.56) {
              const blink = Math.sin(t * 0.8 + seed * 20) > -0.7;
              if (!blink) continue;
              c.fillStyle = seed > 0.86 ? 'rgba(56, 189, 248, 0.75)' : seed > 0.72 ? 'rgba(244, 114, 182, 0.72)' : 'rgba(254, 240, 138, 0.68)';
              c.fillRect(bx + 6 + col * (bw * 0.28), by + r * (h * 0.045), bw * 0.14, h * 0.02);
            }
          }
        }
        // ネオン看板
        if (i % 4 === 1) {
          c.fillStyle = `rgba(56, 189, 248, ${(0.65 + beat * 0.3).toFixed(2)})`;
          c.fillRect(bx + 4, by - 6, bw * 0.55, 4);
        } else if (i % 4 === 3) {
          c.fillStyle = `rgba(236, 72, 153, ${(0.65 + beat * 0.3).toFixed(2)})`;
          c.fillRect(bx + bw * 0.2, by + 10, bw * 0.45, 5);
        }
      }

      // 雨のストリーク（窓の外）
      c.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      c.lineWidth = 1.1;
      const rainDrops = isThumb ? 35 : 70;
      for (let i = 0; i < rainDrops; i++) {
        const rx = ((hash01(i * 19.3) * w + t * 48) % (w + 60)) - 30;
        const ry = ((hash01(i * 7.7) * h + t * (260 + hash01(i) * 180)) % (h + 60)) - 30;
        const len = 14 + hash01(i * 5) * 18;
        c.beginPath();
        c.moveTo(rx, ry);
        c.lineTo(rx - 4, ry + len);
        c.stroke();
      }

      // 室内のデスク＆ウィンドウフレーム
      c.fillStyle = '#0d071b';
      c.fillRect(0, h * 0.78, w, h * 0.22);
      c.fillStyle = 'rgba(236, 72, 153, 0.12)';
      c.fillRect(0, h * 0.78, w, 3);

      // 回転するレコード盤（左側）
      const recX = w * 0.19;
      const recY = h * 0.56;
      const recR = h * (0.175 + beat * 0.012);
      c.save();
      c.translate(recX, recY);
      c.rotate(t * 1.15);
      c.fillStyle = '#09090b';
      c.beginPath();
      c.arc(0, 0, recR, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 1.5;
      for (let g = 0.48; g <= 0.9; g += 0.14) {
        c.beginPath();
        c.arc(0, 0, recR * g, 0, Math.PI * 2);
        c.stroke();
      }
      // レコードラベル
      const labGrad = c.createLinearGradient(-recR * 0.35, -recR * 0.35, recR * 0.35, recR * 0.35);
      labGrad.addColorStop(0, '#ec4899');
      labGrad.addColorStop(1, '#38bdf8');
      c.fillStyle = labGrad;
      c.beginPath();
      c.arc(0, 0, recR * 0.34, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.fillRect(-recR * 0.22, -2, recR * 0.44, 4);
      c.fillStyle = '#09090b';
      c.beginPath();
      c.arc(0, 0, recR * 0.07, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // 温かいコーヒーカップ＆湯気（右側）
      const cupX = w * 0.84;
      const cupY = h * 0.75;
      c.fillStyle = '#e2e8f0';
      drawRoundRect(c, cupX - 18, cupY - 12, 36, 26, 6);
      c.fill();
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(cupX + 18, cupY + 1, 8, -Math.PI * 0.45, Math.PI * 0.45);
      c.stroke();
      // 湯気
      c.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      c.lineWidth = 2;
      for (let s = 0; s < 3; s++) {
        c.beginPath();
        const sx = cupX - 9 + s * 9;
        c.moveTo(sx, cupY - 16);
        c.quadraticCurveTo(sx + Math.sin(t * 2.1 + s) * 8, cupY - 34, sx - Math.cos(t * 1.8 + s) * 6, cupY - 54);
        c.stroke();
      }

      // ビート連動デュアル・オーディオスペクトラム
      const bars = 44;
      const specLeft = w * 0.34;
      const specW = w * 0.44;
      const bw = specW / bars;
      const baseLine = h * 0.78;
      for (let i = 0; i < bars; i++) {
        const norm = i / bars;
        const centerBoost = 1 - Math.abs(norm - 0.5) * 1.1;
        const wave =
          Math.abs(Math.sin(t * 3.2 + i * 0.34) * Math.cos(t * 1.7 - i * 0.21)) * 0.65 +
          Math.abs(Math.sin(t * 5.8 + i * 0.62)) * 0.35;
        const bh = (10 + wave * h * 0.23 * centerBoost) * (0.78 + beat * 0.52);
        const grad = c.createLinearGradient(0, baseLine - bh, 0, baseLine + bh * 0.3);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(0.55, '#c084fc');
        grad.addColorStop(1, '#ec4899');
        c.fillStyle = grad;
        drawRoundRect(c, specLeft + i * bw + 1, baseLine - bh, Math.max(2, bw - 3), bh, 3);
        c.fill();
        // デスク反射
        c.globalAlpha = 0.28;
        c.fillRect(specLeft + i * bw + 1, baseLine + 3, Math.max(2, bw - 3), bh * 0.32);
        c.globalAlpha = 1;
      }

      // 窓のボケ水滴
      for (let d = 0; d < 16; d++) {
        const dx = hash01(d * 11.1) * w;
        const dy = (hash01(d * 23.7) * h * 0.72 + t * (6 + hash01(d) * 9)) % (h * 0.76);
        const r = 2 + hash01(d * 3) * 3.5;
        c.fillStyle = 'rgba(255, 255, 255, 0.24)';
        c.beginPath();
        c.arc(dx, dy, r, 0, Math.PI * 2);
        c.fill();
      }
      void phase;
    } else if (scene === 'space') {
      // ===== 2. 深宇宙クルーズ：星雲・環状惑星・光速ワープ・ブラックホール =====
      c.fillStyle = '#02040d';
      c.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const warpFactor = t >= 80 && t < 120 ? Math.min(1, Math.sin(((t - 80) / 40) * Math.PI) * 1.4) : 0.12;

      // 多層ネビュラ（星雲）
      const neb1 = c.createRadialGradient(w * 0.28, h * 0.35, 10, w * 0.28, h * 0.35, w * 0.55);
      neb1.addColorStop(0, `rgba(99, 102, 241, ${(0.28 + beat * 0.08).toFixed(2)})`);
      neb1.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
      neb1.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = neb1;
      c.fillRect(0, 0, w, h);

      const neb2 = c.createRadialGradient(w * 0.76, h * 0.64, 10, w * 0.76, h * 0.64, w * 0.5);
      neb2.addColorStop(0, 'rgba(14, 165, 233, 0.26)');
      neb2.addColorStop(0.5, 'rgba(236, 72, 153, 0.09)');
      neb2.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = neb2;
      c.fillRect(0, 0, w, h);

      // 3Dスターフィールド（決定論的Z位置でシーク完全再現）
      const starCount = isThumb ? 120 : 240;
      const speed = 135 + warpFactor * 420;
      for (let i = 0; i < starCount; i++) {
        const sx0 = (hash01(i * 13.7) - 0.5) * 1400;
        const sy0 = (hash01(i * 29.3) - 0.5) * 850;
        const z0 = hash01(i * 5.9) * 1000;
        const z = ((z0 - t * speed) % 1000 + 1000) % 1000 + 20;
        const zPrev = z + 18 + warpFactor * 115;

        const x = cx + (sx0 / z) * (w * 0.34);
        const y = cy + (sy0 / z) * (w * 0.34);
        const px = cx + (sx0 / zPrev) * (w * 0.34);
        const py = cy + (sy0 / zPrev) * (w * 0.34);

        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
        const bright = Math.min(1, (1020 - z) / 760);
        const tint = i % 5 === 0 ? '253, 224, 71' : i % 3 === 0 ? '147, 197, 253' : '241, 245, 249';
        c.strokeStyle = `rgba(${tint}, ${bright.toFixed(2)})`;
        c.lineWidth = Math.max(1, bright * (1.8 + warpFactor * 2.1));
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(x, y);
        c.stroke();
      }

      // チャプター別天体演出
      if (t >= 30 && t < 85) {
        // 環状惑星フライバイ
        const prog = (t - 30) / 55;
        const px = w * (0.86 - prog * 0.55);
        const py = h * (0.58 - Math.sin(prog * Math.PI) * 0.14);
        const pr = h * (0.14 + Math.sin(prog * Math.PI) * 0.11);

        // 惑星の輪（後ろ側）
        c.save();
        c.translate(px, py);
        c.rotate(-0.28);
        c.strokeStyle = 'rgba(186, 230, 253, 0.52)';
        c.lineWidth = pr * 0.16;
        c.beginPath();
        c.ellipse(0, 0, pr * 2.05, pr * 0.44, 0, Math.PI, Math.PI * 2);
        c.stroke();
        c.restore();

        // 惑星本体
        const pGrad = c.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
        pGrad.addColorStop(0, '#7dd3fc');
        pGrad.addColorStop(0.5, '#1d4ed8');
        pGrad.addColorStop(1, '#020617');
        c.fillStyle = pGrad;
        c.beginPath();
        c.arc(px, py, pr, 0, Math.PI * 2);
        c.fill();

        // 惑星の輪（手前側）
        c.save();
        c.translate(px, py);
        c.rotate(-0.28);
        c.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        c.lineWidth = pr * 0.15;
        c.beginPath();
        c.ellipse(0, 0, pr * 2.05, pr * 0.44, 0, 0, Math.PI);
        c.stroke();
        c.restore();
      } else if (t >= 115) {
        // 降着円盤ブラックホール
        const bhR = h * (0.145 + beat * 0.01);
        const halo = c.createRadialGradient(cx, cy, bhR * 0.9, cx, cy, bhR * 3.2);
        halo.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
        halo.addColorStop(0.28, 'rgba(249, 115, 22, 0.42)');
        halo.addColorStop(0.6, 'rgba(139, 92, 246, 0.18)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = halo;
        c.beginPath();
        c.arc(cx, cy, bhR * 3.2, 0, Math.PI * 2);
        c.fill();

        // 回転降着円盤
        c.save();
        c.translate(cx, cy);
        c.rotate(-0.22);
        for (let ring = 0; ring < 3; ring++) {
          c.strokeStyle = ring === 0 ? 'rgba(254, 240, 138, 0.9)' : 'rgba(251, 146, 60, 0.55)';
          c.lineWidth = (4 - ring) * (h / 260);
          c.beginPath();
          c.ellipse(0, 0, bhR * (1.85 + ring * 0.34), bhR * (0.34 + ring * 0.08), 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();

        // 事象の地平面
        c.fillStyle = '#000000';
        c.beginPath();
        c.arc(cx, cy, bhR, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(254, 249, 195, 0.9)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(cx, cy, bhR * 1.03, 0, Math.PI * 2);
        c.stroke();
      } else if (warpFactor > 0.4) {
        // 光速ワープ中心レンズフレア
        const flare = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.28);
        flare.addColorStop(0, `rgba(224, 242, 254, ${(0.55 * warpFactor).toFixed(2)})`);
        flare.addColorStop(0.4, `rgba(56, 189, 248, ${(0.25 * warpFactor).toFixed(2)})`);
        flare.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = flare;
        c.fillRect(0, 0, w, h);
      }
    } else if (scene === 'rain_tokyo') {
      // ===== 3. 雨の東京・深夜ハイウェイ＆玉ボケ夜景 =====
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#040712');
      sky.addColorStop(0.55, '#0f172a');
      sky.addColorStop(1, '#090915');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);

      // 遠景の赤いタワーシルエット（東京タワー風）
      const tx = w * 0.62;
      const ty = h * 0.56;
      const towerGlow = c.createRadialGradient(tx, ty - h * 0.16, 4, tx, ty - h * 0.16, h * 0.28);
      towerGlow.addColorStop(0, 'rgba(251, 113, 133, 0.42)');
      towerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = towerGlow;
      c.fillRect(0, 0, w, h);

      c.strokeStyle = 'rgba(251, 113, 133, 0.85)';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(tx, ty - h * 0.36);
      c.lineTo(tx - w * 0.032, ty);
      c.moveTo(tx, ty - h * 0.36);
      c.lineTo(tx + w * 0.032, ty);
      c.stroke();
      c.fillStyle = '#fda4af';
      c.fillRect(tx - w * 0.015, ty - h * 0.18, w * 0.03, 5);
      c.fillRect(tx - w * 0.008, ty - h * 0.27, w * 0.016, 4);

      // 濡れた路面と遠近レーン
      c.fillStyle = '#070a14';
      c.fillRect(0, h * 0.56, w, h * 0.44);
      const vpX = w * 0.5;
      const vpY = h * 0.56;

      // 流れる白線
      c.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      c.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const p1 = ((i / 6 + t * 0.48) % 1);
        const p2 = Math.min(1, p1 + 0.08);
        const y1 = vpY + p1 * p1 * (h * 0.44);
        const y2 = vpY + p2 * p2 * (h * 0.44);
        c.beginPath();
        c.moveTo(vpX, y1);
        c.lineTo(vpX, y2);
        c.stroke();
      }

      // 玉ボケ（テールランプ・信号・街灯・ネオン）
      const bokehColors = [
        '244, 63, 94',
        '251, 146, 60',
        '56, 189, 248',
        '250, 204, 21',
        '192, 132, 252',
        '248, 250, 252',
      ];
      const bokehCount = isThumb ? 24 : 42;
      for (let i = 0; i < bokehCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const speed = 0.22 + hash01(i * 3.7) * 0.38;
        const prog = (hash01(i * 11.3) + t * speed) % 1;
        const dist = Math.pow(prog, 1.7);
        const bx = vpX + side * (w * (0.04 + hash01(i * 7.1) * 0.55) * (0.3 + dist * 1.1));
        const by = vpY - h * 0.22 * hash01(i * 19.1) + dist * h * 0.28;
        const br = (6 + hash01(i * 5.3) * 18) * (0.45 + dist * 1.15) * (1 + beat * 0.08);
        const col = bokehColors[i % bokehColors.length];

        const bg = c.createRadialGradient(bx, by, 1, bx, by, br);
        bg.addColorStop(0, `rgba(${col}, 0.72)`);
        bg.addColorStop(0.65, `rgba(${col}, 0.28)`);
        bg.addColorStop(1, `rgba(${col}, 0)`);
        c.fillStyle = bg;
        c.beginPath();
        c.arc(bx, by, br, 0, Math.PI * 2);
        c.fill();

        // 濡れた路面への光の縦反射
        if (by > h * 0.32) {
          c.fillStyle = `rgba(${col}, 0.12)`;
          c.fillRect(bx - br * 0.35, h * 0.57, br * 0.7, h * 0.35 * dist);
        }
      }

      // フロントガラスの雨粒
      const glassDrops = isThumb ? 30 : 65;
      for (let i = 0; i < glassDrops; i++) {
        const gx = hash01(i * 31.3) * w;
        const gy = (hash01(i * 17.7) * h + t * (12 + hash01(i) * 24)) % h;
        const gr = 1.6 + hash01(i * 9.1) * 3.8;
        c.fillStyle = 'rgba(226, 232, 240, 0.28)';
        c.beginPath();
        c.arc(gx, gy, gr, 0, Math.PI * 2);
        c.fill();
      }

      // ゆっくり動くワイパー（下端から弧を描く）
      const wiperCycle = (t * 0.55) % 2.4;
      if (wiperCycle < 1.15) {
        const ang = -Math.PI * 0.92 + Math.sin((wiperCycle / 1.15) * Math.PI) * Math.PI * 0.74;
        c.save();
        c.translate(w * 0.36, h * 1.03);
        c.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        c.lineWidth = Math.max(4, w * 0.008);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(ang) * h * 0.88, Math.sin(ang) * h * 0.88);
        c.stroke();
        c.restore();
      }

      // ダッシュボードシルエット
      c.fillStyle = '#05070e';
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(0, h * 0.88);
      c.quadraticCurveTo(w * 0.5, h * 0.82, w, h * 0.88);
      c.lineTo(w, h);
      c.closePath();
      c.fill();
    } else if (scene === 'cyber') {
      // ===== 4. シンセウェーブ・ネオンハイウェイ疾走 =====
      const horizon = h * 0.55;
      const sky = c.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#070518');
      sky.addColorStop(0.5, '#3b0764');
      sky.addColorStop(1, '#e11d48');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, horizon);

      // 星空＋流れ星
      for (let i = 0; i < 45; i++) {
        const sx = hash01(i * 19) * w;
        const sy = hash01(i * 7) * horizon * 0.68;
        c.fillStyle = `rgba(255,255,255,${(0.35 + 0.5 * Math.sin(t * 2 + i)).toFixed(2)})`;
        c.fillRect(sx, sy, 2, 2);
      }

      // 巨大レトロサン（ビート連動グロー）
      const sunR = h * (0.21 + beat * 0.014);
      const sunAura = c.createRadialGradient(w / 2, horizon - sunR * 0.2, sunR * 0.4, w / 2, horizon - sunR * 0.2, sunR * 2.1);
      sunAura.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
      sunAura.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunAura;
      c.fillRect(0, 0, w, horizon);

      const sunGrad = c.createLinearGradient(0, horizon - sunR * 1.2, 0, horizon);
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.5, '#fb7185');
      sunGrad.addColorStop(1, '#c026d3');
      c.fillStyle = sunGrad;
      c.beginPath();
      c.arc(w / 2, horizon - sunR * 0.12, sunR, 0, Math.PI * 2);
      c.fill();

      // レトロサンの水平スリット
      c.fillStyle = '#4c0a4a';
      for (let k = 0; k < 6; k++) {
        const sy = horizon - sunR * 0.55 + k * (sunR * 0.16);
        c.fillRect(w / 2 - sunR - 4, sy, sunR * 2 + 8, 2 + k * 1.15);
      }

      // ワイヤーフレーム山脈（左右パララックス）
      c.fillStyle = '#12082b';
      c.strokeStyle = '#d946ef';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, horizon);
      for (let x = 0; x <= w; x += w / 20) {
        const distCenter = Math.abs(x - w / 2) / (w / 2);
        const peak = distCenter > 0.22 ? Math.abs(Math.sin(x * 0.015 + 1.2)) * h * 0.19 * distCenter : 0;
        c.lineTo(x, horizon - peak);
      }
      c.lineTo(w, horizon);
      c.closePath();
      c.fill();
      c.stroke();

      // ネオングリッド地面
      c.fillStyle = '#090518';
      c.fillRect(0, horizon, w, h - horizon);

      // 地平線グロー
      const hGlow = c.createLinearGradient(0, horizon - 6, 0, horizon + 26);
      hGlow.addColorStop(0, 'rgba(34, 211, 238, 0.8)');
      hGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      c.fillStyle = hGlow;
      c.fillRect(0, horizon, w, 28);

      // 縦パースライン
      c.strokeStyle = 'rgba(34, 211, 238, 0.72)';
      c.lineWidth = 1.5;
      for (let i = -10; i <= 10; i++) {
        c.beginPath();
        c.moveTo(w / 2 + i * (w * 0.025), horizon);
        c.lineTo(w / 2 + i * (w * 0.2), h);
        c.stroke();
      }
      // 横スクロールライン
      const speed = t >= 85 && t < 115 ? 2.8 : 1.7;
      const offset = (t * speed) % 1;
      for (let i = 0; i < 12; i++) {
        const p = (i + offset) / 12;
        const y = horizon + p * p * (h - horizon);
        c.strokeStyle = `rgba(217, 70, 239, ${(0.25 + p * 0.7).toFixed(2)})`;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }

      // 前方を走るネオンスポーツカーシルエット＆テールライト
      const carX = w * 0.5 + Math.sin(t * 0.8) * (w * 0.04);
      const carY = h * 0.81;
      c.fillStyle = '#0f172a';
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(carX - 58, carY + 18);
      c.lineTo(carX - 44, carY - 4);
      c.lineTo(carX - 24, carY - 22);
      c.lineTo(carX + 24, carY - 22);
      c.lineTo(carX + 44, carY - 4);
      c.lineTo(carX + 58, carY + 18);
      c.closePath();
      c.fill();
      c.stroke();
      // 光るテールライト
      c.fillStyle = '#f43f5e';
      c.shadowColor = '#f43f5e';
      c.shadowBlur = 14;
      c.fillRect(carX - 46, carY + 2, 22, 6);
      c.fillRect(carX + 24, carY + 2, 22, 6);
      c.shadowBlur = 0;
    } else if (scene === 'ocean') {
      // ===== 5. 深海アクアリウム：光のカーテン＆発光クラゲ =====
      const depth = t >= 120 && t < 165 ? 0.35 : 0;
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, depth > 0 ? '#03203c' : '#0369a1');
      bg.addColorStop(0.45, '#072a4a');
      bg.addColorStop(1, '#020b18');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      // 水面から差し込むゴッドレイ（光の筋）
      for (let r = 0; r < 6; r++) {
        const rx = w * (0.1 + r * 0.16) + Math.sin(t * 0.5 + r) * 28;
        const rayGrad = c.createLinearGradient(rx, 0, rx + 50, h * 0.82);
        rayGrad.addColorStop(0, `rgba(125, 211, 252, ${(0.22 - depth * 0.12).toFixed(2)})`);
        rayGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        c.fillStyle = rayGrad;
        c.beginPath();
        c.moveTo(rx - 22, 0);
        c.lineTo(rx + 26, 0);
        c.lineTo(rx + 115, h * 0.85);
        c.lineTo(rx - 35, h * 0.85);
        c.closePath();
        c.fill();
      }

      // 群れをなす小魚シルエット
      c.fillStyle = 'rgba(186, 230, 253, 0.25)';
      for (let f = 0; f < 14; f++) {
        const fx = (((f * 68 + t * (28 + (f % 3) * 8)) % (w + 120)) - 60);
        const fy = h * 0.28 + Math.sin(t * 1.4 + f * 0.6) * 24 + (f % 4) * 14;
        c.beginPath();
        c.ellipse(fx, fy, 7, 3, 0, 0, Math.PI * 2);
        c.fill();
      }

      // 発光クラゲ群（拍動アニメーション＋揺れる触手）
      const jellies = [
        { bx: 0.26, by: 0.44, scale: 1.05, col: '56, 189, 248', sp: 0.9 },
        { bx: 0.56, by: 0.36, scale: 1.3, col: '192, 132, 252', sp: 0.72 },
        { bx: 0.78, by: 0.56, scale: 0.85, col: '45, 212, 191', sp: 1.05 },
        { bx: 0.4, by: 0.68, scale: 0.72, col: '244, 114, 182', sp: 0.84 },
      ];

      jellies.forEach((j, idx) => {
        const pulse = Math.sin(t * 2.1 * j.sp + idx * 1.6);
        const jx = w * j.bx + Math.sin(t * 0.45 + idx * 2) * 32;
        const jy = h * j.by + Math.cos(t * 0.65 + idx) * 22 - pulse * 7;
        const rx = 28 * j.scale * (1 + pulse * 0.12) * (h / 450);
        const ry = 22 * j.scale * (1 - pulse * 0.1) * (h / 450);

        // 発光オーラ
        const aura = c.createRadialGradient(jx, jy, 4, jx, jy, rx * 2.4);
        aura.addColorStop(0, `rgba(${j.col}, ${(0.45 + beat * 0.18).toFixed(2)})`);
        aura.addColorStop(1, `rgba(${j.col}, 0)`);
        c.fillStyle = aura;
        c.beginPath();
        c.arc(jx, jy, rx * 2.4, 0, Math.PI * 2);
        c.fill();

        // 揺れる触手
        c.strokeStyle = `rgba(${j.col}, 0.68)`;
        c.lineWidth = Math.max(1.2, 1.8 * j.scale);
        for (let ten = -3; ten <= 3; ten++) {
          c.beginPath();
          const tx0 = jx + ten * (rx * 0.24);
          c.moveTo(tx0, jy + ry * 0.1);
          c.bezierCurveTo(
            tx0 + Math.sin(t * 2.2 + ten + idx) * 14,
            jy + ry * 1.5,
            tx0 - Math.cos(t * 1.9 + ten) * 16,
            jy + ry * 2.6,
            tx0 + Math.sin(t * 1.6 + ten) * 18,
            jy + ry * 3.6
          );
          c.stroke();
        }

        // クラゲの傘
        const bellGrad = c.createRadialGradient(jx, jy - ry * 0.4, 2, jx, jy, rx * 1.2);
        bellGrad.addColorStop(0, `rgba(255, 255, 255, 0.92)`);
        bellGrad.addColorStop(0.5, `rgba(${j.col}, 0.72)`);
        bellGrad.addColorStop(1, `rgba(${j.col}, 0.25)`);
        c.fillStyle = bellGrad;
        c.beginPath();
        c.ellipse(jx, jy, rx, ry, 0, Math.PI, Math.PI * 2);
        c.quadraticCurveTo(jx, jy + ry * 0.35, jx - rx, jy);
        c.fill();
      });

      // 湧き上がる気泡
      for (let b = 0; b < 32; b++) {
        const bx = hash01(b * 13.1) * w + Math.sin(t * 1.6 + b) * 8;
        const by = ((hash01(b * 29.7) * h - t * (26 + hash01(b) * 34)) % h + h) % h;
        const br = 1.5 + hash01(b * 5.7) * 3.8;
        c.strokeStyle = 'rgba(224, 242, 254, 0.48)';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(bx, by, br, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (scene === 'aurora') {
      // ===== 6. 北欧オーロラ・星空・湖面リフレクション =====
      const waterY = h * 0.72;
      const sky = c.createLinearGradient(0, 0, 0, waterY);
      sky.addColorStop(0, '#020617');
      sky.addColorStop(1, '#0c1a30');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, waterY);

      // 瞬く満天の星
      for (let i = 0; i < 85; i++) {
        const sx = hash01(i * 23.1) * w;
        const sy = hash01(i * 11.7) * waterY * 0.85;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * (1 + hash01(i) * 2) + i));
        c.fillStyle = `rgba(241, 245, 249, ${tw.toFixed(2)})`;
        c.fillRect(sx, sy, i % 6 === 0 ? 2.2 : 1.3, i % 6 === 0 ? 2.2 : 1.3);
      }

      // 流れ星
      const meteorCycle = t % 9;
      if (meteorCycle < 1.1) {
        const mp = meteorCycle / 1.1;
        const mx = w * (0.2 + mp * 0.35);
        const my = h * (0.08 + mp * 0.22);
        const mg = c.createLinearGradient(mx - 65, my - 35, mx, my);
        mg.addColorStop(0, 'rgba(255,255,255,0)');
        mg.addColorStop(1, 'rgba(255,255,255,0.95)');
        c.strokeStyle = mg;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(mx - 65, my - 35);
        c.lineTo(mx, my);
        c.stroke();
      }

      // 多層オーロラカーテン（縦筋＋揺らめき）
      const bands = [
        { y: 0.26, col1: '16, 185, 129', col2: '56, 189, 248', sp: 0.65 },
        { y: 0.36, col1: '139, 92, 246', col2: '16, 185, 129', sp: 0.92 },
        { y: 0.44, col1: '45, 212, 191', col2: '192, 132, 252', sp: 0.5 },
      ];
      bands.forEach((b, bi) => {
        const step = isThumb ? 16 : 10;
        for (let x = 0; x <= w; x += step) {
          const wave = Math.sin(x * 0.007 + t * b.sp + bi * 1.8) * 34 + Math.cos(x * 0.014 - t * 0.5) * 16;
          const topY = waterY * b.y + wave;
          const curtainH = h * (0.22 + 0.08 * Math.sin(x * 0.02 + t + bi));
          const ag = c.createLinearGradient(x, topY, x, topY + curtainH);
          const alpha = (0.28 + 0.14 * Math.sin(x * 0.03 + t * 1.4) + beat * 0.08).toFixed(2);
          ag.addColorStop(0, `rgba(${b.col2}, 0)`);
          ag.addColorStop(0.25, `rgba(${b.col1}, ${alpha})`);
          ag.addColorStop(0.75, `rgba(${b.col2}, ${(Number(alpha) * 0.5).toFixed(2)})`);
          ag.addColorStop(1, `rgba(${b.col1}, 0)`);
          c.fillStyle = ag;
          c.fillRect(x, topY, step + 1, curtainH);
        }
      });

      // 雪山シルエット
      c.fillStyle = '#040914';
      c.beginPath();
      c.moveTo(0, waterY);
      c.lineTo(w * 0.14, waterY - h * 0.18);
      c.lineTo(w * 0.32, waterY - h * 0.08);
      c.lineTo(w * 0.52, waterY - h * 0.23);
      c.lineTo(w * 0.72, waterY - h * 0.09);
      c.lineTo(w * 0.88, waterY - h * 0.19);
      c.lineTo(w, waterY - h * 0.06);
      c.lineTo(w, waterY);
      c.closePath();
      c.fill();

      // 灯りのともる小さな山小屋
      const cabX = w * 0.78;
      const cabY = waterY - 12;
      c.fillStyle = '#0f172a';
      c.fillRect(cabX - 12, cabY, 24, 12);
      c.beginPath();
      c.moveTo(cabX - 16, cabY);
      c.lineTo(cabX, cabY - 11);
      c.lineTo(cabX + 16, cabY);
      c.fill();
      c.fillStyle = '#fde047';
      c.fillRect(cabX - 4, cabY + 4, 8, 5);

      // 湖面のリフレクション（オーロラの揺らめく反射）
      const lakeGrad = c.createLinearGradient(0, waterY, 0, h);
      lakeGrad.addColorStop(0, '#071a26');
      lakeGrad.addColorStop(1, '#020612');
      c.fillStyle = lakeGrad;
      c.fillRect(0, waterY, w, h - waterY);

      for (let ry = 0; ry < h - waterY; ry += 4) {
        const ratio = ry / (h - waterY);
        const shift = Math.sin(t * 2.1 + ry * 0.25) * (6 + ratio * 10);
        c.fillStyle = `rgba(16, 185, 129, ${(0.2 * (1 - ratio)).toFixed(2)})`;
        c.fillRect(w * 0.12 + shift, waterY + ry, w * 0.72, 2);
        c.fillStyle = `rgba(139, 92, 246, ${(0.14 * (1 - ratio)).toFixed(2)})`;
        c.fillRect(w * 0.28 - shift, waterY + ry + 1, w * 0.45, 2);
      }
      // 山小屋の灯りの湖面反射
      c.fillStyle = 'rgba(253, 224, 71, 0.36)';
      for (let k = 0; k < 5; k++) {
        c.fillRect(cabX - 5 + Math.sin(t * 3 + k) * 3, waterY + 6 + k * 7, 10 - k, 2);
      }
    } else if (scene === 'fire') {
      // ===== 7. 夜の森の焚き火＆熾火 =====
      const flicker = 0.92 + Math.sin(t * 9.3) * 0.05 + Math.cos(t * 14.7) * 0.03;
      const bg = c.createRadialGradient(w / 2, h * 0.78, 12, w / 2, h * 0.66, w * 0.64 * flicker);
      bg.addColorStop(0, '#9a3412');
      bg.addColorStop(0.45, '#2b0d04');
      bg.addColorStop(1, '#070302');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      // 背景の森シルエット
      c.fillStyle = '#090505';
      for (let tr = 0; tr < 14; tr++) {
        const tx = (tr / 13) * w;
        const th = h * (0.28 + hash01(tr * 9) * 0.26);
        c.beginPath();
        c.moveTo(tx - 26, h);
        c.lineTo(tx, h - th);
        c.lineTo(tx + 26, h);
        c.closePath();
        c.fill();
      }

      // 地面と熾火（おきび）グロー
      c.fillStyle = '#140804';
      c.fillRect(0, h * 0.82, w, h * 0.18);
      const ember = c.createRadialGradient(w / 2, h * 0.83, 8, w / 2, h * 0.83, w * 0.22);
      ember.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      ember.addColorStop(0.45, 'rgba(234, 88, 12, 0.65)');
      ember.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ember;
      c.beginPath();
      c.ellipse(w / 2, h * 0.84, w * 0.22, h * 0.06, 0, 0, Math.PI * 2);
      c.fill();

      // 積み重なった薪
      c.save();
      c.translate(w / 2, h * 0.83);
      const logs = [
        { ang: -0.22, x: -12, y: 0, len: 130 },
        { ang: 0.24, x: 10, y: 2, len: 132 },
        { ang: 0.04, x: 0, y: 12, len: 145 },
      ];
      logs.forEach((lg) => {
        c.save();
        c.rotate(lg.ang);
        c.fillStyle = '#29150c';
        drawRoundRect(c, lg.x - lg.len / 2, lg.y - 10, lg.len, 20, 7);
        c.fill();
        c.strokeStyle = 'rgba(249, 115, 22, 0.45)';
        c.lineWidth = 1.5;
        c.stroke();
        c.restore();
      });
      c.restore();

      // 多層炎（外炎・中炎・内炎）
      const flameCount = 9;
      for (let k = 0; k < flameCount; k++) {
        const offsetNorm = (k - (flameCount - 1) / 2) / (flameCount / 2);
        const fx = w / 2 + offsetNorm * (w * 0.095);
        const sway = Math.sin(t * (4.1 + k * 0.35) + k * 1.4) * 24;
        const fh = h * (0.34 - Math.abs(offsetNorm) * 0.14) + Math.sin(t * 6.2 + k) * 22;
        const fg = c.createLinearGradient(fx, h * 0.82, fx + sway, h * 0.82 - fh);
        fg.addColorStop(0, '#fef9c3');
        fg.addColorStop(0.28, '#facc15');
        fg.addColorStop(0.62, '#ea580c');
        fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        c.fillStyle = fg;
        c.beginPath();
        c.moveTo(fx - 34, h * 0.82);
        c.bezierCurveTo(fx - 36, h * 0.82 - fh * 0.45, fx - 10 + sway * 0.6, h * 0.82 - fh * 0.72, fx + sway, h * 0.82 - fh);
        c.bezierCurveTo(fx + 14 + sway * 0.6, h * 0.82 - fh * 0.7, fx + 36, h * 0.82 - fh * 0.42, fx + 34, h * 0.82);
        c.closePath();
        c.fill();
      }

      // 舞い上がる火の粉
      const sparkCount = isThumb ? 30 : 65;
      for (let i = 0; i < sparkCount; i++) {
        const sp = 0.18 + hash01(i * 11.3) * 0.36;
        const py = ((hash01(i * 5.7) - t * sp) % 1 + 1) % 1;
        const px = w * 0.5 + (hash01(i * 17.9) - 0.5) * w * (0.18 + (1 - py) * 0.42) + Math.sin(t * 2.5 + i) * 22;
        const size = (1.3 + hash01(i * 3.1) * 3) * (0.4 + py * 0.7);
        c.fillStyle = `rgba(253, 186, 116, ${(py * 0.92).toFixed(2)})`;
        c.beginPath();
        c.arc(px, py * h * 0.84, size, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      // ===== 8. 16bit レトロシューティング＆巨大ボス戦 =====
      c.fillStyle = '#070b1e';
      c.fillRect(0, 0, w, h);

      // 多重スクロール星背景
      for (let i = 0; i < 65; i++) {
        const layer = (i % 3) + 1;
        const sx = ((hash01(i * 19.7) * w - t * (55 * layer)) % w + w) % w;
        const sy = hash01(i * 11.3) * h;
        c.fillStyle = layer === 3 ? 'rgba(186, 230, 253, 0.85)' : 'rgba(148, 163, 184, 0.38)';
        c.fillRect(sx, sy, layer + 1, layer + 1);
      }

      // 下部のスクロールする機械惑星サーフェス
      c.fillStyle = '#1e1b4b';
      for (let g = 0; g < 18; g++) {
        const gx = ((g * 70 - t * 140) % (w + 70) + (w + 70)) % (w + 70) - 70;
        const gh = 22 + (g % 3) * 14;
        c.fillRect(gx, h - gh, 66, gh);
        c.fillStyle = '#4338ca';
        c.fillRect(gx + 6, h - gh + 6, 16, 6);
        c.fillStyle = '#1e1b4b';
      }

      // 自機（ドット調戦闘機＋バーニア炎）
      const shipX = w * 0.14;
      const shipY = h * 0.5 + Math.sin(t * 2.2) * (h * 0.24);
      // バーニア炎
      c.fillStyle = beat > 0.3 ? '#fef08a' : '#f97316';
      c.fillRect(shipX - 18 - Math.sin(t * 40) * 6, shipY - 4, 18, 8);
      // 機体
      c.fillStyle = '#e2e8f0';
      c.fillRect(shipX, shipY - 11, 32, 22);
      c.fillStyle = '#38bdf8';
      c.fillRect(shipX + 12, shipY - 6, 16, 12);
      c.fillStyle = '#f43f5e';
      c.fillRect(shipX + 32, shipY - 4, 12, 8);

      // 連射ツインレーザー
      for (let b = 0; b < 9; b++) {
        const bx = shipX + 46 + ((t * 540 + b * 110) % (w - shipX - 60));
        c.fillStyle = '#22d3ee';
        c.fillRect(bx, shipY - 8, 22, 4);
        c.fillRect(bx - 12, shipY + 4, 22, 4);
      }

      const isBoss = t >= 75;
      if (!isBoss) {
        // 敵編隊＆ヒット爆発パーティクル
        for (let e = 0; e < 6; e++) {
          const ex = w * 0.78 + Math.cos(t * 2.1 + e) * 62;
          const ey = h * 0.18 + e * (h * 0.12) + Math.sin(t * 3 + e) * 16;
          c.fillStyle = e % 2 === 0 ? '#f43f5e' : '#a855f7';
          c.fillRect(ex - 16, ey - 14, 32, 28);
          c.fillStyle = '#facc15';
          c.fillRect(ex - 20, ey - 4, 8, 8);
          c.fillStyle = '#fff';
          c.fillRect(ex - 6, ey - 6, 5, 5);
          c.fillRect(ex + 4, ey - 6, 5, 5);

          // 敵弾
          const ebX = ((ex - ((t * 280 + e * 140) % (w * 0.78))) + w) % w;
          c.fillStyle = '#fb7185';
          c.fillRect(ebX, ey, 9, 9);
        }
      } else {
        // 巨大ドット・ボスキャラ登場！
        const bx = w * 0.74 + Math.sin(t * 1.4) * 24;
        const by = h * 0.48 + Math.cos(t * 1.8) * 44;
        c.fillStyle = '#4c1d95';
        c.fillRect(bx - 64, by - 72, 128, 144);
        c.fillStyle = '#7c3aed';
        c.fillRect(bx - 84, by - 46, 36, 92);
        // 脈打つコア
        c.fillStyle = beat > 0.35 ? '#fef08a' : '#f43f5e';
        c.fillRect(bx - 30, by - 22, 44, 44);
        c.fillStyle = '#ffffff';
        c.fillRect(bx - 18, by - 10, 20, 20);

        // ボス巨大レーザー発射サイクル
        if (Math.sin(t * 1.8) > 0.35) {
          c.fillStyle = 'rgba(244, 63, 94, 0.35)';
          c.fillRect(0, by - 26, bx - 80, 52);
          c.fillStyle = '#fef08a';
          c.fillRect(0, by - 8, bx - 80, 16);
        }

        // BOSS HPバー（上部）
        const hpRatio = Math.max(0.05, 1 - (t - 75) / 72);
        c.fillStyle = 'rgba(0,0,0,0.65)';
        c.fillRect(w * 0.28, 16, w * 0.44, 14);
        c.fillStyle = '#f43f5e';
        c.fillRect(w * 0.28 + 2, 18, (w * 0.44 - 4) * hpRatio, 10);
      }

      // レトロHUD（スコア表示）
      if (!isThumb) {
        c.fillStyle = '#f8fafc';
        c.font = '700 13px "JetBrains Mono", monospace';
        c.textAlign = 'left';
        c.fillText(`SCORE ${String(Math.floor(t * 1280)).padStart(7, '0')}`, 18, 28);
        if (t >= 75 && t < 82 && Math.floor(t * 5) % 2 === 0) {
          c.fillStyle = '#f43f5e';
          c.font = '900 26px "JetBrains Mono", monospace';
          c.textAlign = 'center';
          c.fillText('⚠ WARNING!! BOSS APPROACHING', w / 2, h * 0.22);
        }
      }
    }

    // 字幕・チャプターオーバーレイ（CC ON時のみ）
    if (showHud && chapterTitle && !isThumb) {
      c.font = '700 13px sans-serif';
      const label = `♪ ${chapterTitle}`;
      const tw = c.measureText(label).width + 26;
      c.fillStyle = 'rgba(2, 6, 23, 0.72)';
      drawRoundRect(c, (w - tw) / 2, h - 78, tw, 30, 8);
      c.fill();
      c.fillStyle = '#f8fafc';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, w / 2, h - 63);
    }

    c.restore();
  }

  function getDemoThumbUrl(video) {
    if (DEMO_THUMB_CACHE.has(video.id)) return DEMO_THUMB_CACHE.get(video.id);
    try {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 180;
      const ctx2d = c.getContext('2d');
      renderDemoScene(ctx2d, 320, 180, video.scene, video.previewTime || 35, {
        beat: 0.45,
        duration: video.duration,
        isThumb: true,
      });
      const url = c.toDataURL('image/jpeg', 0.84);
      DEMO_THUMB_CACHE.set(video.id, url);
      return url;
    } catch {
      return '';
    }
  }

  // =========================================================================
  // 3. 内蔵デモ動画プレイヤーエンジン（60fps Canvas + マルチトラックWeb Audio）
  // =========================================================================
  class DemoPlayerEngine {
    constructor(canvas, video, onTimeUpdate, onEnded) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.video = video;
      this.scene = video.scene || 'lofi';
      this.duration = video.duration || 180;
      this.onTimeUpdate = onTimeUpdate;
      this.onEnded = onEnded;

      this.currentTime = 0;
      this.playing = false;
      this.rate = 1;
      this.volume = 0.65;
      this.muted = false;
      this.loop = false;
      this.showCaptions = true;

      this.beatEnergy = 0;
      this.rafId = null;
      this.lastTs = 0;

      // Web Audio ノード
      this.audioCtx = null;
      this.masterGain = null;
      this.delaySend = null;
      this.audioTimer = null;
      this.noiseNode = null;
      this.stepIdx = 0;
      this.noiseBuf = null;

      this.drawFrame(0);
    }

    play() {
      if (this.playing) return;
      if (this.currentTime >= this.duration - 0.1) this.currentTime = 0;
      this.playing = true;
      this.lastTs = performance.now();
      this.startAudio();
      this.loopFrame(this.lastTs);
    }

    pause() {
      this.playing = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.stopAudio();
      this.drawFrame(this.currentTime);
    }

    seek(sec) {
      this.currentTime = Math.max(0, Math.min(this.duration, sec));
      this.drawFrame(this.currentTime);
      this.onTimeUpdate?.(this.currentTime, this.duration);
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      this.syncGain();
    }

    setMuted(m) {
      this.muted = Boolean(m);
      this.syncGain();
    }

    setRate(r) {
      this.rate = r;
      if (this.playing) {
        this.stopAudio();
        this.startAudio();
      }
    }

    setLoop(flag) {
      this.loop = Boolean(flag);
    }

    setCaptions(flag) {
      this.showCaptions = Boolean(flag);
      this.drawFrame(this.currentTime);
    }

    syncGain() {
      if (this.masterGain && this.audioCtx) {
        const target = this.muted ? 0 : this.volume * 0.28;
        this.masterGain.gain.setTargetAtTime(target, this.audioCtx.currentTime, 0.03);
      }
    }

    ensureAudioGraph() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!this.audioCtx) {
        const ac = new AC();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 4;

        const master = ac.createGain();
        master.gain.value = 0;

        // 空間的な広がりを加えるステレオ風ディレイ
        const delay = ac.createDelay(1.0);
        delay.delayTime.value = 0.28;
        const fb = ac.createGain();
        fb.gain.value = 0.34;
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1800;
        const wet = ac.createGain();
        wet.gain.value = 0.32;

        delay.connect(lp);
        lp.connect(fb);
        fb.connect(delay);
        lp.connect(wet);
        wet.connect(comp);

        master.connect(comp);
        comp.connect(ac.destination);

        // 共有ノイズバッファ
        const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

        this.audioCtx = ac;
        this.masterGain = master;
        this.delaySend = delay;
        this.noiseBuf = buf;
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      this.syncGain();
      return true;
    }

    playVoice(freq, type, dur, gainPeak, cutoff = 1600, sendDelay = true) {
      const ac = this.audioCtx;
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const lp = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cutoff, now);

      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(gainPeak, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      if (sendDelay && this.delaySend) g.connect(this.delaySend);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    playKick(gainPeak = 0.45) {
      const ac = this.audioCtx;
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
      g.gain.setValueAtTime(gainPeak, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
      this.beatEnergy = 1;
    }

    playSnare(gainPeak = 0.16, freq = 1400) {
      const ac = this.audioCtx;
      if (!ac || !this.noiseBuf) return;
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      const g = ac.createGain();
      g.gain.setValueAtTime(gainPeak, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.12);
      this.beatEnergy = Math.max(this.beatEnergy, 0.72);
    }

    startAmbientNoise(cutoff, gainVal) {
      const ac = this.audioCtx;
      if (!ac || !this.noiseBuf) return;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = cutoff;
      const g = ac.createGain();
      g.gain.value = gainVal;
      src.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      src.start();
      this.noiseNode = src;
    }

    startAudio() {
      this.stopAudio();
      try {
        if (!this.ensureAudioGraph()) return;

        if (this.scene === 'fire') {
          this.startAmbientNoise(340, 0.42);
          this.audioTimer = setInterval(() => {
            if (!this.playing) return;
            if (Math.random() < 0.52) {
              this.playSnare(0.08 + Math.random() * 0.14, 1500 + Math.random() * 2600);
            }
          }, Math.max(90, Math.round(210 / this.rate)));
          return;
        }

        if (this.scene === 'rain_tokyo') {
          this.startAmbientNoise(680, 0.24);
        } else if (this.scene === 'lofi') {
          this.startAmbientNoise(520, 0.08);
        }

        // シーン別マルチトラック・ステップシーケンサー
        const configs = {
          lofi: {
            stepMs: 360,
            chords: [
              [174.61, 220.0, 261.63, 329.63], // Fmaj7
              [164.81, 196.0, 246.94, 293.66], // Em7
              [146.83, 174.61, 220.0, 261.63], // Dm7
              [130.81, 164.81, 196.0, 246.94], // Cmaj7
            ],
            melody: [523.25, 0, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 493.88, 0, 392.0, 329.63, 293.66, 329.63, 0, 261.63],
            wave: 'triangle',
            drums: true,
          },
          rain_tokyo: {
            stepMs: 520,
            chords: [
              [146.83, 220.0, 261.63, 329.63],
              [130.81, 196.0, 246.94, 293.66],
              [116.54, 174.61, 220.0, 261.63],
              [110.0, 164.81, 196.0, 261.63],
            ],
            melody: [440.0, 0, 523.25, 0, 392.0, 0, 329.63, 0, 349.23, 0, 440.0, 0, 329.63, 0, 293.66, 0],
            wave: 'sine',
            drums: false,
          },
          cyber: {
            stepMs: 210,
            chords: [
              [146.83, 220.0, 293.66],
              [116.54, 174.61, 233.08],
              [130.81, 196.0, 261.63],
              [110.0, 164.81, 220.0],
            ],
            melody: [293.66, 349.23, 440.0, 587.33, 440.0, 349.23, 523.25, 440.0],
            wave: 'sawtooth',
            drums: true,
          },
          space: {
            stepMs: 680,
            chords: [
              [130.81, 196.0, 246.94, 293.66],
              [110.0, 164.81, 220.0, 261.63],
              [146.83, 220.0, 261.63, 329.63],
              [98.0, 146.83, 196.0, 246.94],
            ],
            melody: [523.25, 0, 392.0, 0, 493.88, 0, 329.63, 0],
            wave: 'sine',
            drums: false,
          },
          ocean: {
            stepMs: 560,
            chords: [
              [130.81, 196.0, 261.63, 329.63],
              [146.83, 220.0, 293.66, 349.23],
              [164.81, 246.94, 329.63, 392.0],
              [130.81, 196.0, 261.63, 293.66],
            ],
            melody: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0],
            wave: 'sine',
            drums: false,
          },
          aurora: {
            stepMs: 620,
            chords: [
              [146.83, 220.0, 293.66, 369.99],
              [123.47, 185.0, 246.94, 329.63],
              [110.0, 164.81, 220.0, 293.66],
              [98.0, 146.83, 196.0, 293.66],
            ],
            melody: [587.33, 0, 440.0, 493.88, 659.25, 0, 587.33, 0],
            wave: 'sine',
            drums: false,
          },
          arcade: {
            stepMs: 165,
            chords: [
              [130.81, 196.0],
              [146.83, 220.0],
              [164.81, 246.94],
              [174.61, 261.63],
            ],
            melody: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25],
            wave: 'square',
            drums: true,
          },
        };

        const cfg = configs[this.scene] || configs.lofi;

        const tick = () => {
          if (!this.playing) return;
          const step = this.stepIdx++;
          const chordIdx = Math.floor(step / 8) % cfg.chords.length;
          const chord = cfg.chords[chordIdx];

          // 8ステップごとに和音パッド発音
          if (step % 8 === 0) {
            const padDur = (cfg.stepMs / 1000) * 7.2 / this.rate;
            chord.forEach((f) => {
              this.playVoice(f, this.scene === 'cyber' ? 'sawtooth' : 'sine', Math.min(3.5, padDur), 0.14, this.scene === 'cyber' ? 760 : 1200, true);
            });
            this.beatEnergy = Math.max(this.beatEnergy, 0.78);
          }

          // ベースライン
          if (this.scene === 'cyber' || this.scene === 'arcade') {
            const bassFreq = chord[0] * (step % 2 === 0 ? 0.5 : 1);
            this.playVoice(bassFreq, this.scene === 'arcade' ? 'triangle' : 'sawtooth', 0.16, 0.22, 620, false);
          } else if (step % 4 === 0) {
            this.playVoice(chord[0] * 0.5, 'sine', 0.9, 0.2, 400, false);
          }

          // メロディ
          const note = cfg.melody[step % cfg.melody.length];
          if (note > 0) {
            const mDur = (cfg.stepMs / 1000) * (this.scene === 'arcade' ? 0.75 : 1.55);
            this.playVoice(note, cfg.wave, mDur, this.scene === 'arcade' ? 0.11 : 0.18, this.scene === 'arcade' ? 2400 : 1650, true);
            this.beatEnergy = Math.max(this.beatEnergy, 0.45);
          }

          // リズムトラック
          if (cfg.drums) {
            if (step % 4 === 0) this.playKick(this.scene === 'cyber' ? 0.48 : 0.36);
            if (step % 4 === 2) this.playSnare(this.scene === 'arcade' ? 0.14 : 0.12, this.scene === 'cyber' ? 1200 : 1800);
          }
        };

        tick();
        this.audioTimer = setInterval(tick, Math.max(75, Math.round(cfg.stepMs / this.rate)));
      } catch {
        // 音声再生不可時は無音で映像のみ続行
      }
    }

    stopAudio() {
      if (this.audioTimer) {
        clearInterval(this.audioTimer);
        this.audioTimer = null;
      }
      if (this.noiseNode) {
        try {
          this.noiseNode.stop();
        } catch {
          // ignore
        }
        this.noiseNode = null;
      }
    }

    loopFrame = (ts) => {
      if (!this.playing) return;
      const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.currentTime += dt * this.rate;
      this.beatEnergy = Math.max(0, this.beatEnergy - dt * 2.8);

      if (this.currentTime >= this.duration) {
        if (this.loop) {
          this.currentTime = 0;
        } else {
          this.currentTime = this.duration;
          this.drawFrame(this.currentTime);
          this.onTimeUpdate?.(this.currentTime, this.duration);
          this.pause();
          this.onEnded?.();
          return;
        }
      }

      this.drawFrame(this.currentTime);
      this.onTimeUpdate?.(this.currentTime, this.duration);
      this.rafId = requestAnimationFrame(this.loopFrame);
    };

    drawFrame(t) {
      const ch = getChapterAt(this.video, t);
      renderDemoScene(this.ctx, this.canvas.width, this.canvas.height, this.scene, t, {
        beat: this.beatEnergy,
        duration: this.duration,
        isThumb: false,
        showHud: this.showCaptions,
        chapterTitle: ch ? ch.title : '',
      });
    }

    captureDataUrl() {
      return this.canvas.toDataURL('image/png');
    }

    destroy() {
      this.pause();
      if (this.audioCtx) {
        this.audioCtx.close().catch(() => {});
        this.audioCtx = null;
      }
    }
  }

  // =========================================================================
  // 4. スタイル & 永続ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yyt-app, .yyt-app * {
        box-sizing: border-box;
      }
      .yyt-app [hidden] {
        display: none !important;
      }
      .yyt-app button,
      .yyt-app input,
      .yyt-app select {
        font-family: inherit;
      }
      .yyt-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
        container-type: inline-size;
        container-name: yyt;
      }
      /* トップヘッダー */
      .yyt-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 13px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yyt-brand {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 15px;
        font-weight: 900;
        letter-spacing: -0.02em;
        cursor: pointer;
        border: none;
        background: none;
        color: var(--text);
        padding: 0;
      }
      .yyt-brand-badge {
        width: 28px;
        height: 20px;
        border-radius: 6px;
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
      }
      .yyt-search {
        flex: 1;
        min-width: 170px;
        max-width: 420px;
        display: flex;
        gap: 4px;
        margin: 0 auto;
      }
      .yyt-input,
      .yyt-select {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 12px;
        font-size: 12px;
        outline: none;
      }
      .yyt-input:focus {
        border-color: #ef4444;
      }
      .yyt-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .yyt-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yyt-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
      }
      .yyt-btn.is-primary:hover { filter: brightness(1.08); }
      .yyt-btn.is-active {
        background: var(--text);
        color: #0f172a;
        border-color: transparent;
      }
      [data-theme="light"] .yyt-btn.is-active {
        background: #0f172a;
        color: #ffffff;
      }
      .yyt-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* カテゴリバー */
      .yyt-cats {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border-bottom: 1px solid var(--border);
        overflow-x: auto;
        flex-shrink: 0;
        background: rgba(15, 23, 42, 0.16);
      }
      .yyt-chip {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .yyt-chip:hover { background: var(--hover); }
      .yyt-chip.is-active {
        background: var(--text);
        color: #0f172a;
        border-color: transparent;
      }
      [data-theme="light"] .yyt-chip.is-active {
        background: #0f172a;
        color: #fff;
      }
      /* メイン領域 */
      .yyt-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 24px;
      }
      /* ホーム：動画グリッド */
      .yyt-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(238px, 1fr));
        gap: 16px;
      }
      .yyt-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        cursor: pointer;
        border-radius: 12px;
        transition: transform 0.14s ease;
      }
      .yyt-card:hover { transform: translateY(-2px); }
      .yyt-thumb {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        overflow: hidden;
        background: #0f172a;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.26);
      }
      .yyt-thumb img,
      .yyt-thumb canvas.yyt-hover-cv {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .yyt-thumb canvas.yyt-hover-cv {
        position: absolute;
        inset: 0;
        z-index: 2;
      }
      .yyt-thumb-dur {
        position: absolute;
        right: 7px;
        bottom: 7px;
        padding: 2px 6px;
        border-radius: 5px;
        background: rgba(0, 0, 0, 0.84);
        color: #fff;
        font-size: 10.5px;
        font-weight: 800;
        z-index: 3;
      }
      .yyt-thumb-src {
        position: absolute;
        left: 7px;
        top: 7px;
        padding: 2px 6px;
        border-radius: 5px;
        background: rgba(0, 0, 0, 0.72);
        color: #f8fafc;
        font-size: 9.5px;
        font-weight: 800;
        z-index: 3;
      }
      .yyt-card-meta {
        display: flex;
        gap: 9px;
        align-items: flex-start;
      }
      .yyt-avatar {
        width: 32px;
        height: 32px;
        border-radius: 999px;
        color: #fff;
        font-weight: 900;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .yyt-card-title {
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .yyt-card-sub {
        font-size: 10.5px;
        color: var(--text-muted);
        margin-top: 2px;
      }
      /* 視聴画面 */
      .yyt-watch {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 295px;
        gap: 16px;
        align-items: start;
      }
      .yyt-watch.is-theater {
        grid-template-columns: 1fr;
      }
      @container yyt (max-width: 740px) {
        .yyt-watch {
          grid-template-columns: 1fr;
        }
      }
      .yyt-player-wrap {
        position: relative;
        border-radius: 14px;
      }
      .yyt-ambient-glow {
        position: absolute;
        inset: -14px;
        border-radius: 26px;
        filter: blur(28px);
        opacity: 0.75;
        pointer-events: none;
        transition: opacity 0.3s ease;
        z-index: 0;
      }
      .yyt-player-shell {
        position: relative;
        z-index: 1;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 13px;
        overflow: hidden;
        background: #000;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
      }
      .yyt-player-shell canvas,
      .yyt-player-shell video,
      .yyt-player-shell iframe {
        width: 100%;
        height: 100%;
        display: block;
        border: none;
        object-fit: contain;
        background: #000;
      }
      /* 操作フィードバック用オーバーレイ */
      .yyt-osd {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) scale(0.92);
        padding: 10px 18px;
        border-radius: 999px;
        background: rgba(2, 6, 23, 0.78);
        color: #fff;
        font-size: 15px;
        font-weight: 900;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.18s ease, transform 0.18s ease;
        z-index: 6;
      }
      .yyt-osd.is-show {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      /* プレイヤー下部コントロール（自動フェード対応） */
      .yyt-controls {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 24px 12px 9px;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.88));
        display: flex;
        flex-direction: column;
        gap: 6px;
        color: #fff;
        z-index: 5;
        transition: opacity 0.22s ease;
      }
      .yyt-player-shell.is-idle .yyt-controls {
        opacity: 0;
        pointer-events: none;
      }
      .yyt-seek-wrap {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
        height: 16px;
      }
      .yyt-seek {
        width: 100%;
        accent-color: #ef4444;
        cursor: pointer;
        height: 4px;
        margin: 0;
        position: relative;
        z-index: 2;
      }
      .yyt-seek-markers {
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 6px;
        transform: translateY(-50%);
        pointer-events: none;
        z-index: 1;
      }
      .yyt-seek-mark {
        position: absolute;
        top: 0;
        width: 2px;
        height: 6px;
        background: rgba(255, 255, 255, 0.85);
      }
      .yyt-seek-tip {
        position: absolute;
        bottom: 20px;
        transform: translateX(-50%);
        padding: 3px 8px;
        border-radius: 6px;
        background: rgba(2, 6, 23, 0.92);
        color: #fff;
        font-size: 10.5px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
        z-index: 4;
      }
      .yyt-ctrl-row {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        flex-wrap: wrap;
      }
      .yyt-cbtn {
        border: none;
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
        border-radius: 7px;
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .yyt-cbtn:hover { background: rgba(255, 255, 255, 0.26); }
      .yyt-cbtn.is-on {
        background: #ef4444;
        color: #fff;
      }
      .yyt-video-title {
        font-size: 16px;
        font-weight: 900;
        line-height: 1.35;
        margin: 12px 0 8px;
      }
      .yyt-action-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border);
      }
      .yyt-desc-box {
        margin-top: 10px;
        padding: 11px 13px;
        border-radius: 11px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        font-size: 11.5px;
        line-height: 1.6;
        white-space: pre-wrap;
      }
      .yyt-chapters {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 9px;
      }
      .yyt-ch-pill {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .yyt-ch-pill:hover {
        border-color: #ef4444;
        background: var(--hover);
      }
      .yyt-ch-pill.is-cur {
        border-color: #ef4444;
        background: rgba(239, 68, 68, 0.15);
      }
      /* コメント欄 */
      .yyt-comments {
        margin-top: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .yyt-cmt-row {
        display: flex;
        gap: 9px;
        align-items: flex-start;
        padding: 9px 11px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
      }
      /* サイドリスト */
      .yyt-side-list {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yyt-side-card {
        display: grid;
        grid-template-columns: 124px 1fr;
        gap: 8px;
        cursor: pointer;
        padding: 5px;
        border-radius: 10px;
        border: 1px solid transparent;
      }
      .yyt-side-card:hover { background: var(--hover); }
      /* 動画追加モーダル */
      .yyt-modal-bg {
        position: absolute;
        inset: 0;
        background: rgba(2, 6, 23, 0.72);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        padding: 16px;
      }
      .yyt-modal {
        width: 100%;
        max-width: 440px;
        padding: 15px 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .yyt-modal .yyt-input {
        border-radius: 9px;
        width: 100%;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const customVideos = Array.isArray(raw?.customVideos)
      ? raw.customVideos.filter((v) => v && typeof v === 'object' && typeof v.id === 'string')
      : [];
    return {
      customVideos,
      likedIds: Array.isArray(raw?.likedIds) ? raw.likedIds : [],
      likedComments: Array.isArray(raw?.likedComments) ? raw.likedComments : [],
      subscribedChannels: Array.isArray(raw?.subscribedChannels) ? raw.subscribedChannels : [],
      watchLaterIds: Array.isArray(raw?.watchLaterIds) ? raw.watchLaterIds : [],
      historyIds: Array.isArray(raw?.historyIds) ? raw.historyIds : [],
      userComments: raw?.userComments && typeof raw.userComments === 'object' ? raw.userComments : {},
      autoplay: raw?.autoplay !== false,
      ambientLight: raw?.ambientLight !== false,
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiTube',
    description: '高精細リアルタイムデモ動画・YouTube URL・ローカルMP4対応。チャプター・アンビエントライト・ホバープレビュー搭載',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 16 12 10 15 10 9" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #ef4444, #f97316)',
    width: 1000,
    height: 650,
    minWidth: 620,
    minHeight: 460,
    order: 440,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      const sessionVideos = [];
      const createdObjectUrls = new Map(); // videoId -> objectUrl

      let view = 'home'; // 'home' | 'watch'
      let activeCategory = 'all';
      let searchQuery = '';
      let currentVideoId = null;
      let theaterMode = false;
      let demoEngine = null;
      let activeHtmlVideo = null;
      let idleTimer = null;
      let osdTimer = null;
      let hoverPreviewStop = null;
      let pendingDelConfirm = false;

      body.innerHTML = `
        <div class="yyt-app" tabindex="0">
          <header class="yyt-header">
            <button type="button" class="yyt-brand" id="yyt-go-home" title="ホームへ戻る">
              <span class="yyt-brand-badge">▶</span>
              <span>YuiTube</span>
            </button>

            <form class="yyt-search" id="yyt-search-form">
              <input type="text" class="yyt-input" id="yyt-q" style="flex:1" placeholder="動画を検索..." />
              <button type="button" class="yyt-btn" id="yyt-q-clear" title="クリア">✕</button>
            </form>

            <div style="display:flex;gap:6px;align-items:center">
              <input type="file" id="yyt-file-in" accept="video/*" hidden />
              <button type="button" class="yyt-btn" id="yyt-add-file" title="PCの動画ファイル(MP4/WebM)を再生">📂 ローカル動画</button>
              <button type="button" class="yyt-btn is-primary" id="yyt-open-add" title="YouTube URLや動画URLを追加">＋ URL追加</button>
            </div>
          </header>

          <nav class="yyt-cats" id="yyt-cats"></nav>
          <main class="yyt-main" id="yyt-main"></main>

          <div class="yyt-modal-bg" id="yyt-modal-bg" role="dialog" aria-modal="true" hidden>
            <div class="yyt-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14px">📺 YouTube / 動画URLを追加</strong>
                <button type="button" class="yyt-btn" id="yyt-modal-close" style="padding:2px 8px">✕</button>
              </div>
              <input type="text" class="yyt-input" id="yyt-add-url" placeholder="https://www.youtube.com/watch?v=... または MP4直リンク" />
              <input type="text" class="yyt-input" id="yyt-add-title" placeholder="タイトル（YouTubeは空欄で自動取得）" maxlength="100" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <input type="text" class="yyt-input" id="yyt-add-ch" placeholder="チャンネル名（任意）" maxlength="50" />
                <select class="yyt-select" id="yyt-add-cat" style="border-radius:9px">
                  <option value="music">音楽</option>
                  <option value="tech" selected>テクノロジー</option>
                  <option value="chill">自然・癒し</option>
                  <option value="game">ゲーム</option>
                </select>
              </div>
              <div style="font-size:10.5px;color:var(--text-muted);line-height:1.45">
                ※ YouTube URL（watch / youtu.be / shorts）はタイトル・サムネイルを自動取得して再生します。
              </div>
              <div style="display:flex;justify-content:flex-end;gap:6px">
                <button type="button" class="yyt-btn" id="yyt-modal-cancel">キャンセル</button>
                <button type="button" class="yyt-btn is-primary" id="yyt-modal-submit">追加して再生</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.yyt-app');
      const catsEl = body.querySelector('#yyt-cats');
      const mainEl = body.querySelector('#yyt-main');
      const qInput = body.querySelector('#yyt-q');
      const fileIn = body.querySelector('#yyt-file-in');
      const modalBg = body.querySelector('#yyt-modal-bg');
      const submitAddBtn = body.querySelector('#yyt-modal-submit');

      const persist = () => storageSet(STORAGE_KEY, store);

      function getAllVideos() {
        return [...sessionVideos, ...store.customVideos, ...SEED_VIDEOS];
      }

      function findVideo(id) {
        return getAllVideos().find((v) => v.id === id) || null;
      }

      function stopHoverPreview() {
        if (hoverPreviewStop) {
          hoverPreviewStop();
          hoverPreviewStop = null;
        }
      }

      function destroyPlayer() {
        stopHoverPreview();
        clearTimeout(idleTimer);
        clearTimeout(osdTimer);
        if (demoEngine) {
          demoEngine.destroy();
          demoEngine = null;
        }
        if (activeHtmlVideo) {
          activeHtmlVideo.pause();
          activeHtmlVideo = null;
        }
      }

      function renderThumbHtml(v, compact = false) {
        const badge =
          v.source === 'youtube' ? 'YouTube' : v.source === 'local' ? 'LOCAL' : v.source === 'url' ? 'VIDEO' : 'HD';
        const durText = v.duration ? formatSec(v.duration) : v.source === 'youtube' ? 'YT' : 'VIDEO';
        const imgUrl = v.source === 'demo' ? getDemoThumbUrl(v) : safeHttpUrl(v.thumbUrl) || (v.thumbUrl?.startsWith('data:image/') ? v.thumbUrl : '');

        if (imgUrl) {
          return `
            <div class="yyt-thumb" ${v.source === 'demo' && !compact ? `data-hover-vid="${esc(v.id)}"` : ''}>
              <img src="${esc(imgUrl)}" alt="" loading="lazy" />
              <span class="yyt-thumb-src">${badge}</span>
              <span class="yyt-thumb-dur yyt-mono">${durText}</span>
            </div>
          `;
        }
        return `
          <div class="yyt-thumb" style="background:${v.thumbGrad || 'linear-gradient(135deg,#1e293b,#334155)'}">
            <span style="font-size:${compact ? 28 : 42}px;filter:drop-shadow(0 6px 14px rgba(0,0,0,0.4))">${v.thumbEmoji || '🎬'}</span>
            <span class="yyt-thumb-src">${badge}</span>
            <span class="yyt-thumb-dur yyt-mono">${durText}</span>
          </div>
        `;
      }

      function renderCategories() {
        catsEl.innerHTML = CATEGORIES.map(
          (c) => `<button type="button" class="yyt-chip${activeCategory === c.id && view === 'home' ? ' is-active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`
        ).join('');
      }

      // ===== ホーム画面 =====
      function renderHome() {
        destroyPlayer();
        view = 'home';
        renderCategories();

        const q = searchQuery.trim().toLowerCase();
        let list = getAllVideos();

        if (activeCategory === 'custom') {
          list = [...sessionVideos, ...store.customVideos];
        } else if (activeCategory === 'watchlater') {
          list = store.watchLaterIds.map((id) => findVideo(id)).filter(Boolean);
        } else if (activeCategory === 'history') {
          list = store.historyIds.map((id) => findVideo(id)).filter(Boolean);
        } else if (activeCategory !== 'all') {
          list = list.filter((v) => v.category === activeCategory);
        }

        if (q) {
          list = list.filter(
            (v) =>
              v.title.toLowerCase().includes(q) ||
              v.channel.toLowerCase().includes(q) ||
              (v.description || '').toLowerCase().includes(q)
          );
        }

        if (list.length === 0) {
          mainEl.innerHTML = `
            <div style="padding:48px 20px;text-align:center;color:var(--text-muted)">
              <div style="font-size:34px;margin-bottom:8px">📺</div>
              <div style="font-weight:800;font-size:14px;color:var(--text);margin-bottom:6px">該当する動画がありません</div>
              <div>右上の「＋ URL追加」や「📂 ローカル動画」から好きな動画を追加できます。</div>
            </div>
          `;
          return;
        }

        mainEl.innerHTML = `
          <div class="yyt-grid">
            ${list
              .map(
                (v) => `
                <article class="yyt-card" data-play-id="${esc(v.id)}">
                  ${renderThumbHtml(v)}
                  <div class="yyt-card-meta">
                    <span class="yyt-avatar" style="background:${v.channelColor || '#ef4444'}">${esc((v.channel || 'Y').slice(0, 1).toUpperCase())}</span>
                    <div style="flex:1;min-width:0">
                      <div class="yyt-card-title">${esc(v.title)}</div>
                      <div class="yyt-card-sub">${esc(v.channel)}</div>
                      <div class="yyt-card-sub">${formatViews(v.views)} ・ ${esc(v.date || '今日')}</div>
                    </div>
                  </div>
                </article>
              `
              )
              .join('')}
          </div>
        `;

        // ホバーでサムネイルがリアルタイムに動き出すライブプレビュー
        mainEl.querySelectorAll('[data-hover-vid]').forEach((thumbEl) => {
          thumbEl.addEventListener('mouseenter', () => {
            stopHoverPreview();
            const vid = findVideo(thumbEl.dataset.hoverVid);
            if (!vid || vid.source !== 'demo') return;
            const cv = document.createElement('canvas');
            cv.className = 'yyt-hover-cv';
            cv.width = 320;
            cv.height = 180;
            thumbEl.appendChild(cv);
            const c2d = cv.getContext('2d');

            let alive = true;
            let raf = null;
            let simT = vid.previewTime || 20;
            let prev = performance.now();

            const step = (now) => {
              if (!alive) return;
              const dt = Math.min(0.08, (now - prev) / 1000);
              prev = now;
              simT = (simT + dt * 1.45) % (vid.duration || 180);
              renderDemoScene(c2d, 320, 180, vid.scene, simT, {
                beat: 0.35 + Math.abs(Math.sin(simT * 4)) * 0.35,
                duration: vid.duration,
                isThumb: true,
              });
              raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);

            hoverPreviewStop = () => {
              alive = false;
              if (raf) cancelAnimationFrame(raf);
              cv.remove();
            };
          });
          thumbEl.addEventListener('mouseleave', stopHoverPreview);
        });
      }

      // ===== コメント部分レンダリング（動画リセット防止） =====
      function renderCommentsSection(video) {
        const countEl = mainEl.querySelector('#yyt-cmt-count');
        const listEl = mainEl.querySelector('#yyt-cmt-list');
        if (!countEl || !listEl) return;

        const baseComments = Array.isArray(video.comments) ? video.comments : [];
        const userComments = Array.isArray(store.userComments[video.id]) ? store.userComments[video.id] : [];
        const comments = [...userComments, ...baseComments];

        countEl.textContent = `${comments.length} 件のコメント`;

        if (comments.length === 0) {
          listEl.innerHTML =
            '<div style="color:var(--text-muted);font-size:11px">まだコメントはありません。最初のコメントを投稿してみましょう！</div>';
          return;
        }

        listEl.innerHTML = comments
          .map((cm) => {
            const isOwn = userComments.some((u) => u.id === cm.id);
            const liked = store.likedComments.includes(cm.id);
            const likeNum = (cm.likes || 0) + (liked ? 1 : 0);
            return `
              <div class="yyt-cmt-row">
                <span class="yyt-avatar" style="width:28px;height:28px;font-size:11px;background:${isOwn ? '#ef4444' : '#475569'}">${esc(
                  (cm.author || 'U').slice(0, 1)
                )}</span>
                <div style="flex:1;min-width:0">
                  <div style="display:flex;gap:7px;align-items:center;margin-bottom:3px">
                    <strong style="font-size:11.5px">${esc(cm.author)}</strong>
                    <span style="font-size:10px;color:var(--text-muted)">${esc(cm.time)}</span>
                  </div>
                  <div style="line-height:1.48;word-break:break-word">${esc(cm.text)}</div>
                  <div style="display:flex;gap:8px;align-items:center;margin-top:5px">
                    <button type="button" class="yyt-btn${liked ? ' is-active' : ''}" data-cmt-like="${esc(cm.id)}" style="padding:2px 8px;font-size:10px">👍 ${likeNum}</button>
                    ${
                      isOwn
                        ? `<button type="button" class="yyt-btn" data-cmt-del="${esc(cm.id)}" style="padding:2px 8px;font-size:10px;color:#f87171">削除</button>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      // ===== 視聴画面（Watch View） =====
      function openVideo(id) {
        const video = findVideo(id);
        if (!video) return;
        destroyPlayer();
        view = 'watch';
        currentVideoId = video.id;
        pendingDelConfirm = false;

        store.historyIds = [video.id, ...store.historyIds.filter((x) => x !== video.id)].slice(0, 30);
        persist();
        renderCategories();

        const isLiked = store.likedIds.includes(video.id);
        const isSub = store.subscribedChannels.includes(video.channel);
        const isWL = store.watchLaterIds.includes(video.id);
        const isRemovable = store.customVideos.some((x) => x.id === video.id) || sessionVideos.some((x) => x.id === video.id);

        const all = getAllVideos();
        const upNext = [
          ...all.filter((v) => v.id !== video.id && v.category === video.category),
          ...all.filter((v) => v.id !== video.id && v.category !== video.category),
        ];

        const chapters = Array.isArray(video.chapters) ? video.chapters : [];
        const dur = video.duration || 180;

        let playerHtml = '';
        if (video.source === 'youtube') {
          const isFileProto = window.location.protocol === 'file:';
          playerHtml = `
            <iframe
              src="https://www.youtube.com/embed/${esc(video.ytId)}?autoplay=1&rel=0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>
            ${
              isFileProto
                ? `<a href="https://www.youtube.com/watch?v=${esc(
                    video.ytId
                  )}" target="_blank" rel="noopener noreferrer" class="yyt-cbtn" style="position:absolute;right:10px;top:10px;text-decoration:none;background:rgba(239,68,68,0.92)">↗ YouTube本家で開く</a>`
                : ''
            }
          `;
        } else if (video.source === 'local' || video.source === 'url') {
          playerHtml = `<video id="yyt-html-video" src="${esc(video.mediaUrl)}" controls autoplay playsinline></video>`;
        } else {
          playerHtml = `
            <canvas id="yyt-demo-canvas" width="960" height="540" style="cursor:pointer"></canvas>
            <div class="yyt-osd" id="yyt-osd"></div>
            <div class="yyt-controls" id="yyt-controls">
              <div class="yyt-seek-wrap" id="yyt-seek-wrap">
                <div class="yyt-seek-tip" id="yyt-seek-tip" hidden></div>
                <div class="yyt-seek-markers">
                  ${chapters
                    .filter((ch) => ch.time > 0)
                    .map((ch) => `<span class="yyt-seek-mark" style="left:${((ch.time / dur) * 100).toFixed(2)}%"></span>`)
                    .join('')}
                </div>
                <input type="range" class="yyt-seek" id="yyt-seek" min="0" max="${dur}" step="0.2" value="0" aria-label="シークバー" />
              </div>
              <div class="yyt-ctrl-row">
                <button type="button" class="yyt-cbtn" id="yyt-play-btn" title="再生 / 一時停止 (Space / K)">⏸</button>
                <button type="button" class="yyt-cbtn" id="yyt-rew-btn" title="10秒戻す (J)">⏪ 10s</button>
                <button type="button" class="yyt-cbtn" id="yyt-fwd-btn" title="10秒進む (L)">10s ⏩</button>
                <button type="button" class="yyt-cbtn" id="yyt-mute-btn" title="ミュート (M)">🔊</button>
                <input type="range" id="yyt-vol" min="0" max="1" step="0.05" value="0.65" style="width:62px;accent-color:#fff" aria-label="音量" />
                <span class="yyt-mono" id="yyt-time">0:00 / ${formatSec(dur)}</span>
                <div style="margin-left:auto;display:flex;gap:5px;align-items:center">
                  <button type="button" class="yyt-cbtn is-on" id="yyt-cc-btn" title="チャプター字幕表示">CC</button>
                  <button type="button" class="yyt-cbtn" id="yyt-loop-btn" title="ループ再生">🔁</button>
                  <button type="button" class="yyt-cbtn" id="yyt-snap-btn" title="現在のフレームを画像保存">📷</button>
                  <select id="yyt-rate" class="yyt-cbtn" style="background:#1e293b" aria-label="再生速度">
                    <option value="0.5">0.5x</option>
                    <option value="1" selected>1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2">2.0x</option>
                  </select>
                  <button type="button" class="yyt-cbtn" id="yyt-theater-btn" title="シアターモード (T)">▭</button>
                  <button type="button" class="yyt-cbtn" id="yyt-fs-btn" title="全画面 (F)">⛶</button>
                </div>
              </div>
            </div>
          `;
        }

        mainEl.innerHTML = `
          <div class="yyt-watch${theaterMode ? ' is-theater' : ''}" id="yyt-watch-wrap">
            <div>
              <div class="yyt-player-wrap">
                <div class="yyt-ambient-glow" id="yyt-ambient" style="background:${video.ambient || 'rgba(239,68,68,0.28)'};opacity:${
          store.ambientLight ? '0.78' : '0'
        }"></div>
                <div class="yyt-player-shell" id="yyt-player-shell">${playerHtml}</div>
              </div>

              <h2 class="yyt-video-title">${esc(video.title)}</h2>

              <div class="yyt-action-bar">
                <div style="display:flex;align-items:center;gap:9px">
                  <span class="yyt-avatar" style="width:36px;height:36px;background:${video.channelColor || '#ef4444'}">${esc(
          (video.channel || 'Y').slice(0, 1).toUpperCase()
        )}</span>
                  <div>
                    <div style="font-weight:800;font-size:13px">${esc(video.channel)}</div>
                    <div style="font-size:10.5px;color:var(--text-muted)">登録者数 ${esc(video.subs || '1.0万')}人</div>
                  </div>
                  <button type="button" class="yyt-btn${isSub ? '' : ' is-active'}" id="yyt-sub-btn">${
          isSub ? '✓ 登録済み' : 'チャンネル登録'
        }</button>
                </div>

                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="yyt-btn${isLiked ? ' is-active' : ''}" id="yyt-like-btn">👍 ${formatCount(
          (video.likes || 0) + (isLiked ? 1 : 0)
        )}</button>
                  <button type="button" class="yyt-btn${isWL ? ' is-active' : ''}" id="yyt-wl-btn">${
          isWL ? '✓ 後で見る済み' : '🕒 後で見る'
        }</button>
                  <button type="button" class="yyt-btn${store.ambientLight ? ' is-active' : ''}" id="yyt-amb-btn" title="画面周囲のシネマティック発光">✨ アンビエント</button>
                  <button type="button" class="yyt-btn" id="yyt-toggle-theater">▭ ${theaterMode ? '通常幅' : 'シアター'}</button>
                  ${
                    video.source === 'youtube'
                      ? `<a class="yyt-btn" style="text-decoration:none" href="https://www.youtube.com/watch?v=${esc(
                          video.ytId
                        )}" target="_blank" rel="noopener noreferrer">↗ 本家で開く</a>`
                      : ''
                  }
                  ${isRemovable ? '<button type="button" class="yyt-btn" id="yyt-del-vid" style="color:#f87171">🗑 削除</button>' : ''}
                </div>
              </div>

              <div class="yyt-desc-box">
                <div style="font-weight:800;margin-bottom:4px">${formatViews(video.views)} ・ ${esc(video.date || '今日')}</div>
                <div>${esc(video.description || '説明はありません。')}</div>
                ${
                  chapters.length
                    ? `<div class="yyt-chapters" id="yyt-chapters">
                        ${chapters
                          .map(
                            (ch, i) =>
                              `<button type="button" class="yyt-ch-pill${i === 0 ? ' is-cur' : ''}" data-ch-time="${ch.time}">
                                <span class="yyt-mono" style="color:#38bdf8">${formatSec(ch.time)}</span>
                                <span>${esc(ch.title)}</span>
                              </button>`
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </div>

              <section class="yyt-comments">
                <div style="font-weight:800;font-size:13px" id="yyt-cmt-count"></div>
                <form id="yyt-cmt-form" style="display:flex;gap:7px">
                  <input type="text" class="yyt-input" id="yyt-cmt-in" style="flex:1;border-radius:9px" placeholder="コメントを追加..." maxlength="200" />
                  <button type="submit" class="yyt-btn is-primary">投稿</button>
                </form>
                <div id="yyt-cmt-list" style="display:flex;flex-direction:column;gap:7px"></div>
              </section>
            </div>

            <aside class="yyt-side-list">
              <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px">
                <strong style="font-size:12px">次の動画</strong>
                <label style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--text-muted);cursor:pointer">
                  <input type="checkbox" id="yyt-autoplay-chk" ${store.autoplay ? 'checked' : ''} /> 自動再生
                </label>
              </div>
              ${upNext
                .map(
                  (nv) => `
                  <div class="yyt-side-card" data-play-id="${esc(nv.id)}">
                    ${renderThumbHtml(nv, true)}
                    <div style="min-width:0">
                      <div class="yyt-card-title" style="font-size:11.5px">${esc(nv.title)}</div>
                      <div class="yyt-card-sub">${esc(nv.channel)}</div>
                      <div class="yyt-card-sub">${formatViews(nv.views)}</div>
                    </div>
                  </div>
                `
                )
                .join('')}
            </aside>
          </div>
        `;

        mainEl.scrollTop = 0;
        renderCommentsSection(video);

        const shellEl = mainEl.querySelector('#yyt-player-shell');

        function flashOsd(text) {
          const osd = mainEl.querySelector('#yyt-osd');
          if (!osd) return;
          osd.textContent = text;
          osd.classList.add('is-show');
          clearTimeout(osdTimer);
          osdTimer = setTimeout(() => osd.classList.remove('is-show'), 650);
        }

        function wakeControls() {
          shellEl?.classList.remove('is-idle');
          clearTimeout(idleTimer);
          if (demoEngine?.playing) {
            idleTimer = setTimeout(() => shellEl?.classList.add('is-idle'), 2600);
          }
        }

        function toggleFullscreen() {
          if (!shellEl) return;
          if (document.fullscreenElement === shellEl) {
            document.exitFullscreen?.().catch(() => {});
          } else {
            shellEl.requestFullscreen?.().catch(() => {});
          }
        }

        // プレイヤー結線
        if (video.source === 'demo') {
          const cv = mainEl.querySelector('#yyt-demo-canvas');
          const seekEl = mainEl.querySelector('#yyt-seek');
          const seekWrap = mainEl.querySelector('#yyt-seek-wrap');
          const seekTip = mainEl.querySelector('#yyt-seek-tip');
          const timeEl = mainEl.querySelector('#yyt-time');
          const playBtn = mainEl.querySelector('#yyt-play-btn');
          const muteBtn = mainEl.querySelector('#yyt-mute-btn');
          const volEl = mainEl.querySelector('#yyt-vol');
          const rateEl = mainEl.querySelector('#yyt-rate');
          const ccBtn = mainEl.querySelector('#yyt-cc-btn');
          const loopBtn = mainEl.querySelector('#yyt-loop-btn');
          const snapBtn = mainEl.querySelector('#yyt-snap-btn');

          let lastActiveChTime = -1;

          demoEngine = new DemoPlayerEngine(
            cv,
            video,
            (cur, total) => {
              seekEl.value = String(cur);
              timeEl.textContent = `${formatSec(cur)} / ${formatSec(total)}`;
              const curCh = getChapterAt(video, cur);
              if (curCh && curCh.time !== lastActiveChTime) {
                lastActiveChTime = curCh.time;
                mainEl.querySelectorAll('#yyt-chapters [data-ch-time]').forEach((b) => {
                  b.classList.toggle('is-cur', Number(b.dataset.chTime) === curCh.time);
                });
              }
            },
            () => {
              playBtn.textContent = '▶';
              shellEl?.classList.remove('is-idle');
              if (store.autoplay && upNext.length > 0) {
                openVideo(upNext[0].id);
              }
            }
          );
          demoEngine.play();
          wakeControls();

          const togglePlay = () => {
            if (!demoEngine) return;
            if (demoEngine.playing) {
              demoEngine.pause();
              playBtn.textContent = '▶';
              shellEl?.classList.remove('is-idle');
              flashOsd('⏸ 一時停止');
            } else {
              demoEngine.play();
              playBtn.textContent = '⏸';
              wakeControls();
              flashOsd('▶ 再生');
            }
          };

          shellEl.addEventListener('mousemove', wakeControls);
          shellEl.addEventListener('mouseleave', () => {
            if (demoEngine?.playing) shellEl.classList.add('is-idle');
          });
          playBtn.addEventListener('click', togglePlay);
          cv.addEventListener('click', togglePlay);
          cv.addEventListener('dblclick', toggleFullscreen);

          mainEl.querySelector('#yyt-rew-btn')?.addEventListener('click', () => {
            demoEngine?.seek(demoEngine.currentTime - 10);
            flashOsd('⏪ -10秒');
          });
          mainEl.querySelector('#yyt-fwd-btn')?.addEventListener('click', () => {
            demoEngine?.seek(demoEngine.currentTime + 10);
            flashOsd('+10秒 ⏩');
          });

          seekEl.addEventListener('input', () => demoEngine?.seek(Number(seekEl.value)));

          // シークバーホバー時の時刻＆チャプター名プレビュー
          seekWrap.addEventListener('mousemove', (e) => {
            const rect = seekWrap.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const hoverSec = ratio * dur;
            const ch = getChapterAt(video, hoverSec);
            seekTip.textContent = ch ? `${formatSec(hoverSec)} ・ ${ch.title}` : formatSec(hoverSec);
            seekTip.style.left = `${Math.max(10, Math.min(90, ratio * 100))}%`;
            seekTip.hidden = false;
          });
          seekWrap.addEventListener('mouseleave', () => {
            seekTip.hidden = true;
          });

          volEl.addEventListener('input', () => {
            const v = Number(volEl.value);
            demoEngine?.setVolume(v);
            if (v > 0 && demoEngine?.muted) demoEngine.setMuted(false);
            muteBtn.textContent = v === 0 || demoEngine?.muted ? '🔇' : '🔊';
          });
          muteBtn.addEventListener('click', () => {
            if (!demoEngine) return;
            demoEngine.setMuted(!demoEngine.muted);
            muteBtn.textContent = demoEngine.muted ? '🔇' : '🔊';
            flashOsd(demoEngine.muted ? '🔇 ミュート' : '🔊 ミュート解除');
          });
          rateEl.addEventListener('change', () => {
            const r = Number(rateEl.value);
            demoEngine?.setRate(r);
            flashOsd(`⚡ ${r}x`);
          });
          ccBtn.addEventListener('click', () => {
            if (!demoEngine) return;
            const next = !demoEngine.showCaptions;
            demoEngine.setCaptions(next);
            ccBtn.classList.toggle('is-on', next);
          });
          loopBtn.addEventListener('click', () => {
            if (!demoEngine) return;
            const next = !demoEngine.loop;
            demoEngine.setLoop(next);
            loopBtn.classList.toggle('is-on', next);
            flashOsd(next ? '🔁 ループ ON' : '🔁 ループ OFF');
          });
          snapBtn.addEventListener('click', () => {
            if (!demoEngine) return;
            const a = document.createElement('a');
            a.href = demoEngine.captureDataUrl();
            a.download = `yuitube_${video.scene}_${Math.floor(demoEngine.currentTime)}s.png`;
            a.click();
            notifySafe('フレームを画像として保存しました');
          });
          mainEl.querySelector('#yyt-fs-btn')?.addEventListener('click', toggleFullscreen);
          mainEl.querySelector('#yyt-theater-btn')?.addEventListener('click', () => {
            mainEl.querySelector('#yyt-toggle-theater')?.click();
          });

          // チャプターピルクリックで即シーク
          mainEl.querySelector('#yyt-chapters')?.addEventListener('click', (e) => {
            const pill = e.target.closest('[data-ch-time]');
            if (!pill || !demoEngine) return;
            const sec = Number(pill.dataset.chTime);
            demoEngine.seek(sec);
            if (!demoEngine.playing) togglePlay();
            const ch = getChapterAt(video, sec);
            if (ch) flashOsd(`⏭ ${ch.title}`);
          });
        } else if (video.source === 'local' || video.source === 'url') {
          activeHtmlVideo = mainEl.querySelector('#yyt-html-video');
          activeHtmlVideo?.addEventListener('ended', () => {
            if (store.autoplay && upNext.length > 0) openVideo(upNext[0].id);
          });
          activeHtmlVideo?.addEventListener('error', () => {
            notifySafe('動画の読み込みに失敗しました', 'URLまたはファイル形式を確認してください');
          });
        }

        // アクションボタン結線
        mainEl.querySelector('#yyt-like-btn')?.addEventListener('click', () => {
          const idx = store.likedIds.indexOf(video.id);
          if (idx >= 0) store.likedIds.splice(idx, 1);
          else store.likedIds.push(video.id);
          persist();
          const liked = store.likedIds.includes(video.id);
          const btn = mainEl.querySelector('#yyt-like-btn');
          btn.classList.toggle('is-active', liked);
          btn.textContent = `👍 ${formatCount((video.likes || 0) + (liked ? 1 : 0))}`;
        });

        mainEl.querySelector('#yyt-sub-btn')?.addEventListener('click', () => {
          const idx = store.subscribedChannels.indexOf(video.channel);
          if (idx >= 0) store.subscribedChannels.splice(idx, 1);
          else store.subscribedChannels.push(video.channel);
          persist();
          const sub = store.subscribedChannels.includes(video.channel);
          const btn = mainEl.querySelector('#yyt-sub-btn');
          btn.classList.toggle('is-active', !sub);
          btn.textContent = sub ? '✓ 登録済み' : 'チャンネル登録';
          notifySafe(sub ? 'チャンネル登録しました' : '登録を解除しました', video.channel);
        });

        mainEl.querySelector('#yyt-wl-btn')?.addEventListener('click', () => {
          const idx = store.watchLaterIds.indexOf(video.id);
          if (idx >= 0) store.watchLaterIds.splice(idx, 1);
          else store.watchLaterIds.unshift(video.id);
          persist();
          const wl = store.watchLaterIds.includes(video.id);
          const btn = mainEl.querySelector('#yyt-wl-btn');
          btn.classList.toggle('is-active', wl);
          btn.textContent = wl ? '✓ 後で見る済み' : '🕒 後で見る';
        });

        mainEl.querySelector('#yyt-amb-btn')?.addEventListener('click', () => {
          store.ambientLight = !store.ambientLight;
          persist();
          mainEl.querySelector('#yyt-amb-btn')?.classList.toggle('is-active', store.ambientLight);
          const amb = mainEl.querySelector('#yyt-ambient');
          if (amb) amb.style.opacity = store.ambientLight ? '0.78' : '0';
        });

        mainEl.querySelector('#yyt-toggle-theater')?.addEventListener('click', () => {
          theaterMode = !theaterMode;
          mainEl.querySelector('#yyt-watch-wrap')?.classList.toggle('is-theater', theaterMode);
          const btn = mainEl.querySelector('#yyt-toggle-theater');
          if (btn) btn.textContent = `▭ ${theaterMode ? '通常幅' : 'シアター'}`;
        });

        mainEl.querySelector('#yyt-autoplay-chk')?.addEventListener('change', (e) => {
          store.autoplay = e.target.checked;
          persist();
        });

        // 2クリック安全削除
        mainEl.querySelector('#yyt-del-vid')?.addEventListener('click', (e) => {
          const btn = e.currentTarget;
          if (!pendingDelConfirm) {
            pendingDelConfirm = true;
            btn.textContent = '⚠ 本当に削除？';
            setTimeout(() => {
              if (pendingDelConfirm) {
                pendingDelConfirm = false;
                btn.textContent = '🗑 削除';
              }
            }, 3500);
            return;
          }
          store.customVideos = store.customVideos.filter((x) => x.id !== video.id);
          const sIdx = sessionVideos.findIndex((x) => x.id === video.id);
          if (sIdx >= 0) sessionVideos.splice(sIdx, 1);
          if (createdObjectUrls.has(video.id)) {
            URL.revokeObjectURL(createdObjectUrls.get(video.id));
            createdObjectUrls.delete(video.id);
          }
          persist();
          notifySafe('動画を削除しました');
          renderHome();
        });

        // コメント投稿（動画再生を中断せず部分更新）
        mainEl.querySelector('#yyt-cmt-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = mainEl.querySelector('#yyt-cmt-in');
          const text = inp.value.trim();
          if (!text) return;
          if (!store.userComments[video.id]) store.userComments[video.id] = [];
          store.userComments[video.id].unshift({
            id: `uc_${Date.now().toString(36)}`,
            author: 'あなた',
            text,
            time: 'たった今',
            likes: 0,
          });
          inp.value = '';
          persist();
          renderCommentsSection(video);
        });

        // コメントへのいいね・削除（イベント委譲）
        mainEl.querySelector('#yyt-cmt-list')?.addEventListener('click', (e) => {
          const likeBtn = e.target.closest('[data-cmt-like]');
          if (likeBtn) {
            const cid = likeBtn.dataset.cmtLike;
            const idx = store.likedComments.indexOf(cid);
            if (idx >= 0) store.likedComments.splice(idx, 1);
            else store.likedComments.push(cid);
            persist();
            renderCommentsSection(video);
            return;
          }
          const delBtn = e.target.closest('[data-cmt-del]');
          if (delBtn) {
            const cid = delBtn.dataset.cmtDel;
            if (Array.isArray(store.userComments[video.id])) {
              store.userComments[video.id] = store.userComments[video.id].filter((c) => c.id !== cid);
              persist();
              renderCommentsSection(video);
            }
          }
        });
      }

      // ===== 動画追加モーダル＆ローカル動画読み込み =====
      function openAddModal() {
        modalBg.hidden = false;
        body.querySelector('#yyt-add-url').value = '';
        body.querySelector('#yyt-add-title').value = '';
        body.querySelector('#yyt-add-ch').value = '';
        body.querySelector('#yyt-add-url').focus();
      }

      function closeAddModal() {
        modalBg.hidden = true;
      }

      body.querySelector('#yyt-open-add').addEventListener('click', openAddModal);
      body.querySelector('#yyt-modal-close').addEventListener('click', closeAddModal);
      body.querySelector('#yyt-modal-cancel').addEventListener('click', closeAddModal);
      modalBg.addEventListener('click', (e) => {
        if (e.target === modalBg) closeAddModal();
      });

      submitAddBtn.addEventListener('click', async () => {
        const rawUrl = body.querySelector('#yyt-add-url').value.trim();
        if (!rawUrl) {
          notifySafe('URLを入力してください', 'YouTube URL または MP4/WebM のURLに対応しています');
          return;
        }
        const ytId = extractYouTubeId(rawUrl);
        let titleIn = body.querySelector('#yyt-add-title').value.trim();
        let chIn = body.querySelector('#yyt-add-ch').value.trim();
        const cat = body.querySelector('#yyt-add-cat').value;

        let newVid;
        if (ytId) {
          if (!titleIn || !chIn) {
            submitAddBtn.disabled = true;
            submitAddBtn.textContent = '取得中...';
            const meta = await fetchYouTubeMeta(ytId);
            submitAddBtn.disabled = false;
            submitAddBtn.textContent = '追加して再生';
            if (meta) {
              if (!titleIn && meta.title) titleIn = meta.title;
              if (!chIn && meta.channel) chIn = meta.channel;
            }
          }
          newVid = {
            id: `yt_${ytId}_${Date.now().toString(36)}`,
            source: 'youtube',
            ytId,
            ambient: 'rgba(239, 68, 68, 0.34)',
            title: titleIn || `YouTube動画 (${ytId})`,
            channel: chIn || 'YouTube チャンネル',
            channelColor: '#ef4444',
            subs: '—',
            category: cat,
            duration: 0,
            views: 1,
            date: '今日',
            likes: 0,
            thumbUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            description: `追加元URL: https://www.youtube.com/watch?v=${ytId}`,
            comments: [],
          };
        } else {
          const safeMedia = safeHttpUrl(rawUrl);
          if (!safeMedia) {
            notifySafe('有効な http(s) URL を入力してください');
            return;
          }
          newVid = {
            id: `url_${Date.now().toString(36)}`,
            source: 'url',
            mediaUrl: safeMedia,
            ambient: 'rgba(14, 165, 233, 0.34)',
            title: titleIn || decodeURIComponent(safeMedia.split('/').pop()?.split('?')[0] || '') || '外部動画',
            channel: chIn || 'Web Video',
            channelColor: '#0ea5e9',
            subs: '—',
            category: cat,
            duration: 0,
            views: 1,
            date: '今日',
            likes: 0,
            thumbGrad: 'linear-gradient(135deg, #0f172a, #0284c7)',
            thumbEmoji: '🎞️',
            description: `動画URL: ${safeMedia}`,
            comments: [],
          };
        }

        store.customVideos.unshift(newVid);
        persist();
        closeAddModal();
        openVideo(newVid.id);
      });

      // ローカル動画ファイル（MP4 / WebM など）
      body.querySelector('#yyt-add-file').addEventListener('click', () => fileIn.click());
      fileIn.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        fileIn.value = '';
        if (!file) return;
        const vidId = `loc_${Date.now().toString(36)}`;
        const objUrl = URL.createObjectURL(file);
        createdObjectUrls.set(vidId, objUrl);

        const localVid = {
          id: vidId,
          source: 'local',
          mediaUrl: objUrl,
          ambient: 'rgba(16, 185, 129, 0.34)',
          title: file.name.replace(/\.[^.]+$/, ''),
          channel: 'ローカルファイル',
          channelColor: '#10b981',
          subs: 'PC内',
          category: 'custom',
          duration: 0,
          views: 1,
          date: '今日',
          likes: 0,
          thumbGrad: 'linear-gradient(135deg, #064e3b, #10b981)',
          thumbEmoji: '🎬',
          description: `ファイル名: ${file.name}（${(file.size / (1024 * 1024)).toFixed(1)} MB）`,
          comments: [],
        };

        // 先頭フレームからサムネイルと長さを安全に抽出
        const probe = document.createElement('video');
        probe.src = objUrl;
        probe.muted = true;
        probe.preload = 'metadata';
        probe.addEventListener('loadeddata', () => {
          localVid.duration = Math.round(probe.duration || 0);
          probe.currentTime = Math.min(1, (probe.duration || 0) * 0.1);
        });
        probe.addEventListener('seeked', () => {
          try {
            const c = document.createElement('canvas');
            c.width = 320;
            c.height = 180;
            c.getContext('2d').drawImage(probe, 0, 0, 320, 180);
            localVid.thumbUrl = c.toDataURL('image/jpeg', 0.78);
          } catch {
            // ignore
          } finally {
            probe.src = '';
            probe.load();
          }
        });

        sessionVideos.unshift(localVid);
        openVideo(localVid.id);
      });

      // ===== 共通ナビゲーション＆ショートカット =====
      body.querySelector('#yyt-go-home').addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        qInput.value = '';
        renderHome();
      });

      body.querySelector('#yyt-search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        searchQuery = qInput.value;
        renderHome();
      });

      qInput.addEventListener('input', () => {
        searchQuery = qInput.value;
        if (view === 'home') renderHome();
      });

      body.querySelector('#yyt-q-clear').addEventListener('click', () => {
        qInput.value = '';
        searchQuery = '';
        if (view === 'home') renderHome();
      });

      catsEl.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-cat]');
        if (!chip) return;
        activeCategory = chip.dataset.cat;
        renderHome();
      });

      mainEl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-play-id]');
        if (!card) return;
        openVideo(card.dataset.playId);
      });

      appRoot.addEventListener('keydown', (e) => {
        if (!modalBg.hidden) {
          if (e.key === 'Escape') {
            e.preventDefault();
            closeAddModal();
          }
          return;
        }
        if (view !== 'watch' || e.target?.matches?.('input, textarea, select')) return;
        const k = e.key.toLowerCase();

        if (k === 't') {
          e.preventDefault();
          mainEl.querySelector('#yyt-toggle-theater')?.click();
          return;
        }
        if (k === 'f') {
          e.preventDefault();
          mainEl.querySelector('#yyt-fs-btn')?.click();
          return;
        }
        if (demoEngine) {
          if (e.key === ' ' || k === 'k') {
            e.preventDefault();
            mainEl.querySelector('#yyt-play-btn')?.click();
          } else if (k === 'j') {
            e.preventDefault();
            mainEl.querySelector('#yyt-rew-btn')?.click();
          } else if (k === 'l') {
            e.preventDefault();
            mainEl.querySelector('#yyt-fwd-btn')?.click();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            demoEngine.seek(demoEngine.currentTime - 5);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            demoEngine.seek(demoEngine.currentTime + 5);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const nv = Math.min(1, demoEngine.volume + 0.1);
            demoEngine.setVolume(nv);
            const ve = mainEl.querySelector('#yyt-vol');
            if (ve) ve.value = String(nv);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nv = Math.max(0, demoEngine.volume - 0.1);
            demoEngine.setVolume(nv);
            const ve = mainEl.querySelector('#yyt-vol');
            if (ve) ve.value = String(nv);
          } else if (k === 'm') {
            e.preventDefault();
            mainEl.querySelector('#yyt-mute-btn')?.click();
          } else if (/^[0-9]$/.test(k)) {
            e.preventDefault();
            demoEngine.seek((Number(k) / 10) * demoEngine.duration);
          }
        } else if (activeHtmlVideo) {
          if (e.key === ' ' || k === 'k') {
            e.preventDefault();
            if (activeHtmlVideo.paused) activeHtmlVideo.play();
            else activeHtmlVideo.pause();
          } else if (k === 'j') {
            activeHtmlVideo.currentTime = Math.max(0, activeHtmlVideo.currentTime - 10);
          } else if (k === 'l') {
            activeHtmlVideo.currentTime += 10;
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activeHtmlVideo.currentTime = Math.max(0, activeHtmlVideo.currentTime - 5);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            activeHtmlVideo.currentTime += 5;
          } else if (k === 'm') {
            activeHtmlVideo.muted = !activeHtmlVideo.muted;
          }
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          destroyPlayer();
          createdObjectUrls.forEach((u) => URL.revokeObjectURL(u));
          createdObjectUrls.clear();
        });
      }

      renderHome();
    },
  });
})();