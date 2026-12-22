/* ===== YuitoOS Store App: YuiPrime Video (Prime Video-style Movie Streaming & X-Ray) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuiprime';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiprime_app_data';

  const GENRES = [
    { id: 'all', label: 'すべて' },
    { id: 'scifi', label: 'SF' },
    { id: 'action', label: 'アクション' },
    { id: 'anime', label: 'アニメ映画' },
    { id: 'thriller', label: 'スリラー' },
    { id: 'mystery', label: 'ミステリー' },
    { id: 'drama', label: 'ドラマ' },
  ];

  // オリジナル映画カタログ（6作品・3幕映像＆チャプター＆X-Rayデータ付き）
  const SEED_MOVIES = [
    {
      id: 'mv_neotokyo',
      title: 'ネオ・トーキョー 2099',
      enTitle: 'NEO TOKYO 2099',
      year: 2026,
      runtimeLabel: '2時間18分',
      duration: 90,
      rating: 8.7,
      age: 'PG12',
      badges: ['4K UHD', 'HDR10+', 'Dolby Atmos'],
      prime: true,
      topRank: 1,
      genre: 'scifi',
      genreLabel: 'SF・アクション',
      director: '黒澤ケイ',
      scene: 'neotokyo',
      posterTime: 14,
      posterGrad: 'linear-gradient(135deg, #090d1f, #1e1b4b, #0284c7)',
      accentColor: '#38bdf8',
      emoji: '🏙️',
      cast: [
        { actor: '神谷ハヤト', role: 'カイ（電脳捜査官）' },
        { actor: 'レイラ・サトウ', role: 'ミラ（記憶修復師）' },
        { actor: '渡部ゴウ', role: 'クロノス社 CEO' },
      ],
      synopsis:
        '西暦2099年、空中に浮かぶ多層都市ネオ・トーキョー。人間の記憶をデータ化して売買する闇市場を追っていた捜査官カイは、自分の過去そのものが書き換えられている衝撃の事実に辿り着く。',
      chapters: [
        { num: 1, title: '第1幕：雨のネオン街', start: 0 },
        { num: 2, title: '第2幕：軌道エレベーター逃走', start: 30 },
        { num: 3, title: '第3幕：最上層の真実', start: 60 },
      ],
      xray: [
        {
          start: 0,
          end: 30,
          sceneTitle: '下層エリア・ホログラム市場',
          cast: ['神谷ハヤト（カイ）', 'レイラ・サトウ（ミラ）'],
          track: 'Rain Over Sector 9 — Kenji Synth',
          trivia: '冒頭の雨粒の反射表現は、実際の渋谷の夜景データをもとに3,200個の光源でシミュレーションされています。',
        },
        {
          start: 30,
          end: 60,
          sceneTitle: '成層圏モノレール追跡戦',
          cast: ['神谷ハヤト（カイ）', '渡部ゴウ（CEO）'],
          track: 'Velocity Override — Kenji Synth',
          trivia: '無重力トンネルのアクションは長回しワンカット風に構成され、速度感を出すためカメラを秒間48フレームで撮影。',
        },
        {
          start: 60,
          end: 90,
          sceneTitle: 'メモリコア最上層',
          cast: ['神谷ハヤト（カイ）', 'レイラ・サトウ（ミラ）', '渡部ゴウ（CEO）'],
          track: 'Dawn of 2099 — Tokyo Cyber Orchestra',
          trivia: 'ラストの朝焼けのシーンは、1作目の構想ノートにあった「光がノイズを塗り替える」という一文から生まれました。',
        },
      ],
      script: [
        [1, 8, '【2099年・ネオ・トーキョー 下層エリア】', '[2099 - Neo Tokyo Lower District]'],
        [9, 19, 'ミラ「カイ、あなたの記憶ログ……3年前の日付から完全に空白になってる。」', 'Mira: "Kai, your memory log... everything from 3 years ago is blank."'],
        [20, 29, 'カイ「俺が追っていた事件の犯人が、俺自身だったって言うのか？」', 'Kai: "Are you telling me I was chasing myself all along?"'],
        [31, 42, '【第2幕：軌道エレベーター 高度4,000m】', '[Act II: Orbital Elevator - Altitude 4,000m]'],
        [43, 55, 'CEO「記憶は書き換えてこそ価値がある。君もその傑作の一つだよ、カイ。」', 'CEO: "Memories only hold value once rewritten. You are my masterpiece."'],
        [56, 68, 'カイ「嘘の幸せなんていらない。たとえ痛みでも、自分の記憶を取り戻す！」', 'Kai: "I don\'t want a fake paradise. I\'m taking my real past back!"'],
        [69, 80, 'ミラ「メインコア解放完了！街中のホログラムが……本物の空に変わっていく！」', 'Mira: "Main core unlocked! The holograms are fading... look at the real sky!"'],
        [81, 89, '— FIN —  NEO TOKYO 2099', '— FIN —  NEO TOKYO 2099'],
      ],
    },
    {
      id: 'mv_heist',
      title: 'ミッドナイト・エクスプレス・ハイスト',
      enTitle: 'MIDNIGHT EXPRESS HEIST',
      year: 2025,
      runtimeLabel: '2時間04分',
      duration: 84,
      rating: 8.4,
      age: 'PG12',
      badges: ['4K UHD', '5.1ch'],
      prime: true,
      topRank: 2,
      genre: 'action',
      genreLabel: 'スパイ・アクション',
      director: 'アレックス・モーガン',
      scene: 'train',
      posterTime: 10,
      posterGrad: 'linear-gradient(135deg, #1f1108, #7c2d12, #d97706)',
      accentColor: '#f59e0b',
      emoji: '🚄',
      cast: [
        { actor: 'ダニエル・クレイグソン', role: 'イーサン（元諜報員）' },
        { actor: 'ソフィア・ベル', role: 'クララ（暗号解読家）' },
        { actor: 'ヴィクトル・ノヴァク', role: '謎の仲介人' },
      ],
      synopsis:
        'アルプス山脈を時速280kmで駆け抜ける豪華寝台特急。その最後尾の金庫車両に積まれた極秘マイクロチップを巡り、5人の凄腕エージェントが終着駅までの120分間で頭脳とアクションの限界戦を繰り広げる。',
      chapters: [
        { num: 1, title: '第1幕：チューリッヒ発23:55', start: 0 },
        { num: 2, title: '第2幕：雪原トンネルの暗号解読', start: 28 },
        { num: 3, title: '第3幕：列車屋根上の最終決着', start: 56 },
      ],
      xray: [
        {
          start: 0,
          end: 28,
          sceneTitle: '1等展望ラウンジ車両',
          cast: ['ダニエル・クレイグソン（イーサン）', 'ソフィア・ベル（クララ）'],
          track: 'Velvet Rail — Hans & Studio Brass',
          trivia: '列車内の豪華な木目インテリアは、1930年代のオリエント急行の図面を参考に実物大セットとして組まれました。',
        },
        {
          start: 28,
          end: 56,
          sceneTitle: '金庫車両・レーザーセキュリティ',
          cast: ['ソフィア・ベル（クララ）', 'ヴィクトル・ノヴァク'],
          track: '60 Seconds to Alpine Tunnel — Studio Brass',
          trivia: 'クララが使う暗号解読端末の画面UIは、本物のセキュリティ研究者が監修したアルゴリズムが表示されています。',
        },
        {
          start: 56,
          end: 84,
          sceneTitle: 'アルプス鉄橋・列車ルーフ',
          cast: ['ダニエル・クレイグソン（イーサン）', 'ヴィクトル・ノヴァク'],
          track: 'Final Station — Studio Brass',
          trivia: '雪の吹き荒れる鉄橋シーンでは、実際の風速20mの大型送風機を使いスタント無しで撮影されました。',
        },
      ],
      script: [
        [1, 12, '【アルプス横断・深夜特急 グランド・アルパイン号】', '[Trans-Alpine Night Train - Grand Alpine Express]'],
        [13, 27, 'クララ「次のトンネルまであと4分。衛星通信が切れる90秒間が唯一のチャンスよ。」', 'Clara: "4 minutes to the tunnel. That 90-second blackout is our only shot."'],
        [29, 42, 'イーサン「金庫の二重ロックは任せた。俺が3号車の警備を引きつける。」', 'Ethan: "Leave the guards in Car 3 to me. Crack that vault."'],
        [43, 55, 'ヴィクトル「お見事だ。だが、そのチップには追跡ビーコンを仕込んである。」', 'Viktor: "Impressive. Too bad the chip carries a live tracker."'],
        [57, 72, 'イーサン「それはダミーさ。本物はもうクララのポケットの中だ。」', 'Ethan: "That\'s a decoy. Clara already has the real one."'],
        [73, 83, '— FIN —  MIDNIGHT EXPRESS HEIST', '— FIN —  MIDNIGHT EXPRESS HEIST'],
      ],
    },
    {
      id: 'mv_stardust',
      title: '星屑のピアノと君の記憶',
      enTitle: 'STARDUST PIANO',
      year: 2026,
      runtimeLabel: '1時間52分',
      duration: 84,
      rating: 8.9,
      age: 'G',
      badges: ['4K UHD', 'HDR', 'Dolby Atmos'],
      prime: true,
      topRank: 3,
      genre: 'anime',
      genreLabel: 'アニメ・青春音楽',
      director: '新海ユウキ',
      scene: 'stardust',
      posterTime: 38,
      posterGrad: 'linear-gradient(135deg, #1e1b4b, #6d28d9, #ec4899)',
      accentColor: '#f472b6',
      emoji: '🎹',
      cast: [
        { actor: '花澤アオイ（声）', role: '星野カナデ' },
        { actor: '梶山ソウタ（声）', role: '霧島ハル' },
        { actor: '早見リノ（声）', role: '音楽教師・佐伯' },
      ],
      synopsis:
        'コンクールの挫折からピアノを弾けなくなった少年ハルは、海辺の廃校で夜な夜な美しい旋律を奏でる少女カナデと出会う。星明かりの音楽室で重ねた連弾が、止まっていた2人の時間を再び動かし始める。',
      chapters: [
        { num: 1, title: '第1幕：海辺の古いアップライトピアノ', start: 0 },
        { num: 2, title: '第2幕：ふたりの連弾', start: 28 },
        { num: 3, title: '第3幕：満天の星コンサート', start: 56 },
      ],
      xray: [
        {
          start: 0,
          end: 28,
          sceneTitle: '夕暮れの海辺・旧校舎音楽室',
          cast: ['梶山ソウタ（ハル）', '花澤アオイ（カナデ）'],
          track: 'Nocturne in Blue — Piano Solo',
          trivia: '作中のピアノ演奏モーションは、若手クラシックピアニストの手元を6方向からモーションキャプチャして作画されました。',
        },
        {
          start: 28,
          end: 56,
          sceneTitle: '流星群の夜の連弾シーン',
          cast: ['花澤アオイ（カナデ）', '梶山ソウタ（ハル）'],
          track: 'Stardust Duet — Symphony Ver.',
          trivia: '背景の星空は実際の湘南海岸の夏の大三角を正確に再現しています。',
        },
        {
          start: 56,
          end: 84,
          sceneTitle: '夏の野外音楽堂フィナーレ',
          cast: ['花澤アオイ（カナデ）', '梶山ソウタ（ハル）', '早見リノ（佐伯先生）'],
          track: 'Encore of Tomorrow — Piano & Strings',
          trivia: 'エンディングの拍手音は、本作の試写会に集まった500人の観客のリアルな拍手を収録したものです。',
        },
      ],
      script: [
        [1, 12, '【海辺の町・旧音楽室】', '[Seaside Town - Old Music Room]'],
        [13, 27, 'カナデ「ねえ、そのメロディ……続き、一緒に弾いてみない？」', 'Kanade: "Hey, that melody... want to play the rest together?"'],
        [29, 42, 'ハル「俺はもう、人前で弾く資格なんてないんだ。」', 'Haru: "I don\'t have the right to play on stage anymore."'],
        [43, 55, 'カナデ「誰かのためじゃなくていいよ。星に聴かせるつもりで、一音だけ。」', 'Kanade: "Don\'t play for anyone else. Just one note for the stars."'],
        [57, 72, 'ハル「――聴こえるよ、カナデ。あの夜と同じ、星屑の音だ！」', 'Haru: "I can hear it, Kanade. The sound of stardust from that night!"'],
        [73, 83, '— FIN —  STARDUST PIANO', '— FIN —  STARDUST PIANO'],
      ],
    },
    {
      id: 'mv_abyss',
      title: '深海ステーション・アビス',
      enTitle: 'DEEP STATION ABYSS',
      year: 2024,
      runtimeLabel: '1時間59分',
      duration: 81,
      rating: 8.2,
      age: 'PG12',
      badges: ['4K UHD', 'HDR'],
      prime: true,
      topRank: 4,
      genre: 'thriller',
      genreLabel: 'SF・スリラー',
      director: 'ジェームズ・リード',
      scene: 'abyss',
      posterTime: 36,
      posterGrad: 'linear-gradient(135deg, #020617, #0c4a6e, #0d9488)',
      accentColor: '#14b8a6',
      emoji: '🌊',
      cast: [
        { actor: 'エマ・ストーンフィールド', role: 'Dr. エレナ（海洋学者）' },
        { actor: '真田ヒロシ', role: 'ケンジ（基地指令）' },
      ],
      synopsis:
        '水深8,200メートルのマリアナ海溝研究基地「アビス」。海底地震で通信ケーブルが切断された直後、ソナー画面に既知の生物とは明らかに異なる規則的なパルス信号が浮かび上がる。',
      chapters: [
        { num: 1, title: '第1幕：水深8,200mの静寂', start: 0 },
        { num: 2, title: '第2幕：未知のソナー反応', start: 27 },
        { num: 3, title: '第3幕：緊急浮上カウントダウン', start: 54 },
      ],
      xray: [
        {
          start: 0,
          end: 27,
          sceneTitle: '深海基地アビス・中央管制室',
          cast: ['エマ・ストーンフィールド（エレナ）', '真田ヒロシ（ケンジ）'],
          track: 'Pressure 800 ATM — Sub Bass Lab',
          trivia: '圧迫感を演出するため、すべての艦内照明の色温度を通常の映画より2,000K低い青緑色に統一しています。',
        },
        {
          start: 27,
          end: 54,
          sceneTitle: '観測ドーム・ソナー解析',
          cast: ['エマ・ストーンフィールド（エレナ）'],
          track: 'Echo in the Trench — Sub Bass Lab',
          trivia: 'ソナーの反響音は本物の海洋調査船の協力を得て録音された実音をベースにしています。',
        },
        {
          start: 54,
          end: 81,
          sceneTitle: '脱出ポッド・浮上シークエンス',
          cast: ['エマ・ストーンフィールド（エレナ）', '真田ヒロシ（ケンジ）'],
          track: 'Surface Light — Horizon Strings',
          trivia: 'ラストの海面突破シーンは、巨大水槽スタジオで実際に水圧をかけて撮影されました。',
        },
      ],
      script: [
        [1, 12, '【マリアナ海溝 水深8,200m・研究基地アビス】', '[Mariana Trench 8,200m - Research Station Abyss]'],
        [13, 26, 'エレナ「ソナーに反応！……違う、これ地震波じゃない。素数のリズムで返答してる！」', 'Elena: "Sonar ping! Wait... that\'s not seismic. It\'s pulsing in prime numbers!"'],
        [28, 42, 'ケンジ「隔壁Bに亀裂発生！全セクション、脱出ポッドへ移動しろ！」', 'Kenji: "Hull breach in Sector B! Everyone to the escape pods!"'],
        [43, 55, 'エレナ「待って、窓の外を見て！――あれが、この海溝を守っていたのね。」', 'Elena: "Wait, look outside the viewport! It\'s illuminating our ascent path."'],
        [56, 72, 'ケンジ「バラスト切り離し完了！海面まであと100メートル……光が見えるぞ！」', 'Kenji: "Ballast released! 100 meters to the surface... I see the light!"'],
        [73, 80, '— FIN —  DEEP STATION ABYSS', '— FIN —  DEEP STATION ABYSS'],
      ],
    },
    {
      id: 'mv_hotel',
      title: 'グランド・ホテル・ヴァレンシア',
      enTitle: 'THE GRAND VALENCIA',
      year: 2025,
      runtimeLabel: '2時間11分',
      duration: 81,
      rating: 8.5,
      age: 'G',
      badges: ['HD', '5.1ch'],
      prime: true,
      topRank: 5,
      genre: 'mystery',
      genreLabel: 'ミステリー・群像劇',
      director: 'ウェス・ベルナルド',
      scene: 'hotel',
      posterTime: 12,
      posterGrad: 'linear-gradient(135deg, #3b0764, #9f1239, #f59e0b)',
      accentColor: '#fbbf24',
      emoji: '🏨',
      cast: [
        { actor: 'レイフ・カーター', role: 'コンシェルジュ・ルカ' },
        { actor: 'クレア・デュポン', role: '伯爵夫人イザベル' },
      ],
      synopsis:
        '吹雪に閉ざされたヨーロッパの老舗ホテルで、伝説のサファイア「ヴァレンシアの星」が消えた。名物コンシェルジュ・ルカが、癖の強い12人の宿泊客たちの秘密を鮮やかに紐解く極上のクラシック・ミステリー。',
      chapters: [
        { num: 1, title: '第1幕：吹雪のチェックイン', start: 0 },
        { num: 2, title: '第2幕：晩餐会の消えた宝石', start: 27 },
        { num: 3, title: '第3幕：ロビーの謎解き', start: 54 },
      ],
      xray: [
        {
          start: 0,
          end: 27,
          sceneTitle: '大階段とシャンデリアロビー',
          cast: ['レイフ・カーター（ルカ）', 'クレア・デュポン（イザベル）'],
          track: 'Waltz of the Concierge — Chamber Quartet',
          trivia: 'シンメトリー構図を徹底するため、すべての廊下シーンでカメラの中心線をミリ単位で計測しています。',
        },
        {
          start: 27,
          end: 81,
          sceneTitle: 'クリスタル大広間・真相披露',
          cast: ['レイフ・カーター（ルカ）', 'クレア・デュポン（イザベル）'],
          track: 'The Missing Sapphire — Chamber Quartet',
          trivia: '物語の鍵となる宝石ケースには、劇中の伏線となる12星座の彫刻がこっそり刻まれています。',
        },
      ],
      script: [
        [1, 14, '【1968年冬・グランド・ホテル・ヴァレンシア】', '[Winter 1968 - The Grand Hotel Valencia]'],
        [15, 32, 'ルカ「皆様ご安心ください。当ホテルで失くしたものは、翌朝までに必ず見つかります。」', 'Luca: "Rest assured. Nothing lost in this hotel stays lost by morning."'],
        [33, 53, 'イザベル「鍵は私の手袋の中にあったのよ。誰がどうやって開けたというの？」', 'Isabelle: "The key never left my glove. Who could possibly open the safe?"'],
        [55, 72, 'ルカ「答えは時計塔の鏡と、3時のお茶の銀トレーにございます――さあ、幕引きです。」', 'Luca: "The answer lies in the silver tea tray. Shall we reveal the truth?"'],
        [73, 80, '— FIN —  THE GRAND VALENCIA', '— FIN —  THE GRAND VALENCIA'],
      ],
    },
    {
      id: 'mv_summer',
      title: 'ラスト・サマー・ロード',
      enTitle: 'LAST SUMMER ROAD',
      year: 2023,
      runtimeLabel: '1時間48分',
      duration: 78,
      rating: 8.1,
      age: 'G',
      badges: ['4K UHD', '5.1ch'],
      prime: false,
      rentPrice: 'レンタル ¥400（Prime会員特典対象外・お試し再生可）',
      topRank: 6,
      genre: 'drama',
      genreLabel: 'ヒューマン・ロードムービー',
      director: '是枝マコト',
      scene: 'road',
      posterTime: 52,
      posterGrad: 'linear-gradient(135deg, #0c4a6e, #ea580c, #facc15)',
      accentColor: '#fb923c',
      emoji: '🚗',
      cast: [
        { actor: '佐藤ミナト', role: 'リク' },
        { actor: '永野ハナ', role: 'アカリ' },
      ],
      synopsis:
        '大学の卒業を目前に控えた幼なじみ2人が、古いオープンカーで日本の海岸線を北上する5日間の旅。立ち寄る小さな町と夕暮れの海が、大人になることへの迷いを優しく照らしていく爽やかなロードムービー。',
      chapters: [
        { num: 1, title: '第1幕：朝の国道134号', start: 0 },
        { num: 2, title: '第2幕：夕焼けの灯台', start: 39 },
      ],
      xray: [
        {
          start: 0,
          end: 39,
          sceneTitle: '海岸線ドライブ・午前7時',
          cast: ['佐藤ミナト（リク）', '永野ハナ（アカリ）'],
          track: 'Route 134 Breeze — Acoustic Duo',
          trivia: '車内の会話の半分以上はアドリブで、実際に海沿いを200km走りながら自然光だけで撮影されました。',
        },
        {
          start: 39,
          end: 78,
          sceneTitle: '最北端の灯台・マジックアワー',
          cast: ['佐藤ミナト（リク）', '永野ハナ（アカリ）'],
          track: 'Golden Horizon — Acoustic Duo',
          trivia: '日没前のわずか12分間のマジックアワーを狙い、3日連続で待機して撮られた奇跡のワンシーンです。',
        },
      ],
      script: [
        [1, 18, '【夏の海岸線・国道ルート】', '[Summer Coastline Highway]'],
        [19, 38, 'アカリ「地図見ないで走るの最高だね。この先、絶対きれいな海に出るよ！」', 'Akari: "Driving without a map feels amazing. I bet the ocean is right ahead!"'],
        [40, 64, 'リク「卒業して別々の街に行っても、この夏の風だけは忘れない気がするな。」', 'Riku: "Even when we live in different cities, I\'ll never forget this summer breeze."'],
        [65, 77, '— FIN —  LAST SUMMER ROAD', '— FIN —  LAST SUMMER ROAD'],
      ],
    },
  ];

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

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function isSafeHttpUrl(url) {
    try {
      const u = new URL(String(url || '').trim());
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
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

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function drawRoundedRect(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  // 決定論的な乱数（ポスター・映像で安定した美しい配置を生成）
  function makeSeededParticles(count = 130) {
    let s = 20261221;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    return Array.from({ length: count }, () => ({
      x: rand(),
      y: rand(),
      s: 0.25 + rand() * 0.95,
      r: 0.8 + rand() * 2.8,
      p: rand() * Math.PI * 2,
      z: 0.3 + rand() * 0.7,
    }));
  }

  const SHARED_PTS = makeSeededParticles(140);

  // =========================================================================
  // 2. 高精細シネマシーン描画レンダラー（全6作品・3幕構成 + ポスター生成共用）
  // =========================================================================
  function renderCinemaScene(c, w, h, scene, t, dur, pts = SHARED_PTS) {
    const progress = clamp01(t / Math.max(1, dur));

    if (scene === 'neotokyo') {
      // Act 1 (0..30): 雨のネオン街 / Act 2 (30..60): 軌道エレベーター追跡 / Act 3 (60..90): 最上層の朝焼け解放
      const act = t < 30 ? 1 : t < 60 ? 2 : 3;

      if (act === 1) {
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#020617');
        bg.addColorStop(0.5, '#17153b');
        bg.addColorStop(0.75, '#0c4a6e');
        bg.addColorStop(1, '#020617');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 遠景の巨大ホログラム＆月の光環
        const glow = c.createRadialGradient(w * 0.52, h * 0.36, 15, w * 0.52, h * 0.36, w * 0.32);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        glow.addColorStop(0.5, 'rgba(236, 72, 153, 0.14)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, w, h);

        c.save();
        c.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(w * 0.52, h * 0.34, w * 0.22 + Math.sin(t * 1.4) * 8, h * 0.08, -0.08, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = 'rgba(236, 72, 153, 0.35)';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(w * 0.52, h * 0.34, w * 0.16, h * 0.05, 0.12, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        // 遠景ビル群（ゆっくりパララックス）
        for (let i = 0; i < 18; i++) {
          const bw = w / 15;
          const x = i * bw - ((t * 14) % bw);
          const bh = h * (0.28 + ((i * 37) % 30) / 100);
          c.fillStyle = '#0b1126';
          c.fillRect(x, h * 0.72 - bh, bw * 0.85, bh);
        }

        // 近景サイバー摩天楼＆ネオン看板
        const signs = ['電脳', '東京', '2099', '記憶', 'NEO', '光'];
        for (let i = 0; i < 13; i++) {
          const bw = w / 10.5;
          const x = i * bw - ((t * 36) % bw);
          const bh = h * (0.3 + ((i * 53) % 36) / 100);
          const topY = h * 0.75 - bh;
          c.fillStyle = '#070b18';
          c.fillRect(x, topY, bw * 0.82, bh);

          // 窓グリッド
          const accent = i % 3 === 0 ? '#ec4899' : i % 3 === 1 ? '#38bdf8' : '#f59e0b';
          c.fillStyle = accent;
          c.globalAlpha = 0.75;
          c.fillRect(x + 8, topY + 14, bw * 0.56, 8);
          c.globalAlpha = 0.28;
          for (let wy = topY + 34; wy < h * 0.72; wy += 16) {
            c.fillRect(x + 10, wy, bw * 0.5, 4);
          }
          c.globalAlpha = 1;

          // ネオン縦看板
          if (i % 2 === 0) {
            c.save();
            c.fillStyle = 'rgba(2, 6, 23, 0.85)';
            c.strokeStyle = accent;
            c.lineWidth = 2;
            drawRoundedRect(c, x + bw * 0.55, topY + 28, 28, 64, 5);
            c.fill();
            c.stroke();
            c.fillStyle = accent;
            c.font = `900 ${Math.round(h * 0.022)}px sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(signs[i % signs.length], x + bw * 0.55 + 14, topY + 60);
            c.restore();
          }
        }

        // 空飛ぶスピナー＆テールライト軌跡
        for (let i = 0; i < 14; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const spd = (170 + (i % 4) * 90) * dir;
          const lx = (((i * 210 + t * spd) % (w + 220)) + (w + 220)) % (w + 220) - 110;
          const ly = h * (0.18 + (i % 6) * 0.075);
          const grad = c.createLinearGradient(lx, ly, lx - dir * 85, ly);
          grad.addColorStop(0, dir > 0 ? '#38bdf8' : '#f43f5e');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = grad;
          c.fillRect(dir > 0 ? lx - 85 : lx, ly, 85, 3);
        }

        // 濡れたアスファルトのネオン反射
        const road = c.createLinearGradient(0, h * 0.74, 0, h);
        road.addColorStop(0, '#091024');
        road.addColorStop(1, '#02040a');
        c.fillStyle = road;
        c.fillRect(0, h * 0.74, w, h * 0.26);
        for (let i = 0; i < 28; i++) {
          const rx = ((i * 73 - t * 36) % w + w) % w;
          const ry = h * 0.76 + (i % 5) * (h * 0.042);
          c.fillStyle = i % 3 === 0 ? 'rgba(236,72,153,0.34)' : i % 3 === 1 ? 'rgba(56,189,248,0.34)' : 'rgba(245,158,11,0.22)';
          c.fillRect(rx, ry, 28 + (i % 4) * 18, 4);
        }

        // 斜めに降るサイバー雨
        c.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        c.lineWidth = 1.3;
        c.beginPath();
        pts.forEach((p) => {
          const rx = ((p.x * w - t * 90 * p.s) % w + w) % w;
          const ry = ((p.y * h + t * 520 * p.s) % h);
          c.moveTo(rx, ry);
          c.lineTo(rx - 6, ry + 22 * p.s);
        });
        c.stroke();
      } else if (act === 2) {
        // 第2幕：軌道エレベーター・成層圏ハイスピード追跡
        const lt = t - 30;
        const bg = c.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, w * 0.65);
        bg.addColorStop(0, '#38bdf8');
        bg.addColorStop(0.22, '#1e3a8a');
        bg.addColorStop(0.65, '#0f172a');
        bg.addColorStop(1, '#020617');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // カメラ微振動
        c.save();
        const shakeX = Math.sin(lt * 29) * 2.5;
        const shakeY = Math.cos(lt * 23) * 2.5;
        c.translate(w / 2 + shakeX, h / 2 + shakeY);

        // 奥行きトンネルリング
        for (let i = 0; i < 14; i++) {
          const depth = ((i / 14 + lt * 0.85) % 1);
          const rad = 25 + depth * depth * (w * 0.65);
          c.strokeStyle = i % 3 === 0 ? `rgba(244, 63, 94, ${depth * 0.7})` : `rgba(56, 189, 248, ${depth * 0.8})`;
          c.lineWidth = 1.5 + depth * 5;
          c.beginPath();
          c.arc(0, 0, rad, 0, Math.PI * 2);
          c.stroke();
        }

        // 放射状スピードライン
        for (let i = 0; i < 42; i++) {
          const ang = (i / 42) * Math.PI * 2 + lt * 0.15;
          const r1 = 50 + ((lt * 340 + i * 47) % (w * 0.35));
          const r2 = r1 + 110;
          c.strokeStyle = i % 5 === 0 ? 'rgba(244, 63, 94, 0.75)' : 'rgba(186, 230, 253, 0.55)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          c.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          c.stroke();
        }

        // 軌道レールと疾走ポッドのシルエット
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(-w * 0.08, 25);
        c.lineTo(-w * 0.45, h * 0.5);
        c.moveTo(w * 0.08, 25);
        c.lineTo(w * 0.45, h * 0.5);
        c.stroke();

        // 中央の追跡機エンジン光
        const podY = 20 + Math.sin(lt * 6) * 8;
        c.fillStyle = '#090d1f';
        drawRoundedRect(c, -64, podY - 22, 128, 44, 14);
        c.fill();
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.arc(-32, podY + 4, 10, 0, Math.PI * 2);
        c.arc(32, podY + 4, 10, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else {
        // 第3幕：メモリコア解放 → 本物の朝焼けの空へ
        const lt = clamp01((t - 60) / 25);
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, lt > 0.4 ? '#1e3a8a' : '#0f172a');
        sky.addColorStop(0.45, lt > 0.3 ? '#db2777' : '#312e81');
        sky.addColorStop(0.75, '#fb923c');
        sky.addColorStop(1, '#fef08a');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // 昇る朝日とゴッドレイ
        const sunY = h * (0.72 - lt * 0.22);
        const sunGlow = c.createRadialGradient(w * 0.5, sunY, 12, w * 0.5, sunY, w * 0.45);
        sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
        sunGlow.addColorStop(0.3, 'rgba(251, 146, 60, 0.5)');
        sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        c.fillStyle = sunGlow;
        c.fillRect(0, 0, w, h);

        c.fillStyle = '#fffbeb';
        c.beginPath();
        c.arc(w * 0.5, sunY, h * 0.1, 0, Math.PI * 2);
        c.fill();

        // 解けて消えていくデジタルグリッド
        const gridAlpha = Math.max(0, 0.45 * (1 - lt * 1.15));
        if (gridAlpha > 0.01) {
          c.strokeStyle = `rgba(56, 189, 248, ${gridAlpha.toFixed(2)})`;
          c.lineWidth = 1.2;
          for (let gx = 0; gx < w; gx += 48) {
            c.beginPath();
            c.moveTo(gx, 0);
            c.lineTo(gx, h);
            c.stroke();
          }
          for (let gy = 0; gy < h; gy += 48) {
            c.beginPath();
            c.moveTo(0, gy);
            c.lineTo(w, gy);
            c.stroke();
          }
        }

        // 雲海＆舞い上がる光の粒子
        c.fillStyle = 'rgba(15, 23, 42, 0.78)';
        for (let i = 0; i < 16; i++) {
          const bw = w / 14;
          const bh = h * (0.14 + ((i * 29) % 20) / 100);
          c.fillRect(i * bw, h * 0.88 - bh, bw * 0.84, bh + h * 0.2);
        }
        pts.slice(0, 60).forEach((p) => {
          const py = ((p.y - t * 0.06 * p.s) % 1 + 1) % 1;
          c.fillStyle = `rgba(254, 240, 138, ${(0.3 + 0.6 * Math.abs(Math.sin(t * 2 + p.p))).toFixed(2)})`;
          c.beginPath();
          c.arc(p.x * w, py * h, p.r * 1.3, 0, Math.PI * 2);
          c.fill();
        });
      }
    } else if (scene === 'train') {
      const act = t < 28 ? 1 : t < 56 ? 2 : 3;

      if (act === 1) {
        // 第1幕：月夜のアルプスを疾走する豪華寝台特急
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#030712');
        sky.addColorStop(0.55, '#1e293b');
        sky.addColorStop(1, '#0f172a');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // 満月と月光
        const mg = c.createRadialGradient(w * 0.78, h * 0.24, 10, w * 0.78, h * 0.24, w * 0.26);
        mg.addColorStop(0, 'rgba(241, 245, 249, 0.85)');
        mg.addColorStop(0.35, 'rgba(148, 163, 184, 0.22)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = mg;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.arc(w * 0.78, h * 0.24, h * 0.065, 0, Math.PI * 2);
        c.fill();

        // 遠景雪山（パララックス）
        c.fillStyle = '#334155';
        c.beginPath();
        c.moveTo(0, h * 0.68);
        for (let x = -180; x <= w + 180; x += 180) {
          const ox = x - ((t * 36) % 180);
          c.lineTo(ox + 90, h * 0.26);
          c.lineTo(ox + 180, h * 0.68);
        }
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.fill();

        // 針葉樹のシルエット
        c.fillStyle = '#0f172a';
        for (let i = 0; i < 24; i++) {
          const tx = i * (w / 18) - ((t * 110) % (w / 18));
          c.beginPath();
          c.moveTo(tx, h * 0.56);
          c.lineTo(tx - 16, h * 0.72);
          c.lineTo(tx + 16, h * 0.72);
          c.fill();
        }

        // 石造りの高架橋
        c.fillStyle = '#1e293b';
        c.fillRect(0, h * 0.7, w, h * 0.3);
        c.fillStyle = '#090d16';
        for (let i = 0; i < 8; i++) {
          const ax = i * (w / 6) - ((t * 240) % (w / 6));
          c.beginPath();
          c.arc(ax, h * 0.9, w * 0.055, Math.PI, 0);
          c.lineTo(ax + w * 0.055, h);
          c.lineTo(ax - w * 0.055, h);
          c.fill();
        }

        // 豪華寝台特急と暖色の窓光
        c.fillStyle = '#1c1917';
        c.fillRect(0, h * 0.5, w, h * 0.2);
        c.fillStyle = '#b45309';
        c.fillRect(0, h * 0.535, w, 4);
        c.fillRect(0, h * 0.665, w, 3);

        for (let i = 0; i < 12; i++) {
          const wx = i * (w / 9) - ((t * 280) % (w / 9));
          const wg = c.createRadialGradient(wx + 42, h * 0.6, 5, wx + 42, h * 0.6, 54);
          wg.addColorStop(0, '#fef08a');
          wg.addColorStop(0.55, '#f59e0b');
          wg.addColorStop(1, '#92400e');
          c.fillStyle = wg;
          drawRoundedRect(c, wx + 10, h * 0.555, w / 13.5, h * 0.09, 6);
          c.fill();
        }

        // 吹雪
        c.fillStyle = 'rgba(241, 245, 249, 0.72)';
        pts.forEach((p) => {
          const sx = ((p.x * w - t * 390 * p.s) % w + w) % w;
          const sy = ((p.y * h + t * 95 * p.s) % h);
          c.beginPath();
          c.arc(sx, sy, p.r, 0, Math.PI * 2);
          c.fill();
        });
      } else if (act === 2) {
        // 第2幕：トンネル内・金庫車両のレーザーセキュリティ＆暗号解読
        const lt = t - 28;
        c.fillStyle = '#090b10';
        c.fillRect(0, 0, w, h);

        // 車両の金属フレーム遠近線
        c.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        c.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const pad = 60 + i * 52;
          c.strokeRect(pad, pad * 0.55, w - pad * 2, h - pad * 1.1);
        }

        // 中央の極秘金庫コア
        const pulse = 0.7 + 0.3 * Math.sin(lt * 5);
        const vg = c.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.34);
        vg.addColorStop(0, `rgba(245, 158, 11, ${(0.5 * pulse).toFixed(2)})`);
        vg.addColorStop(0.5, 'rgba(220, 38, 38, 0.18)');
        vg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = vg;
        c.fillRect(0, 0, w, h);

        c.strokeStyle = '#f59e0b';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(w / 2, h / 2, h * 0.16, 0, Math.PI * 2);
        c.stroke();
        c.save();
        c.translate(w / 2, h / 2);
        c.rotate(lt * 0.9);
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4);
          c.fillStyle = '#fbbf24';
          c.fillRect(-4, -h * 0.19, 8, 22);
        }
        c.restore();

        // 交差する赤いレーザーグリッド
        for (let i = 0; i < 7; i++) {
          const y1 = h * (0.18 + i * 0.1) + Math.sin(lt * 2.2 + i) * 32;
          const y2 = h * (0.82 - i * 0.1) + Math.cos(lt * 1.8 + i) * 32;
          c.strokeStyle = 'rgba(239, 68, 68, 0.75)';
          c.lineWidth = 2.5;
          c.beginPath();
          c.moveTo(0, y1);
          c.lineTo(w, y2);
          c.stroke();
        }

        // 暗号解読HUDバー
        c.fillStyle = 'rgba(56, 189, 248, 0.75)';
        const pct = clamp01(lt / 24);
        for (let i = 0; i < 24; i++) {
          const barH = 12 + Math.abs(Math.sin(lt * 7 + i * 0.7)) * 34;
          c.fillRect(w * 0.12 + i * 11, h * 0.22 - barH / 2, 6, barH);
        }
        c.font = `700 ${Math.round(h * 0.022)}px monospace`;
        c.fillText(`DECRYPTING VAULT... ${Math.round(pct * 100)}%`, w * 0.12, h * 0.28);
      } else {
        // 第3幕：アルプス鉄橋・列車屋根上の最終決着＆ヘリサーチライト
        const lt = t - 56;
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#020617');
        sky.addColorStop(0.6, '#1e1b4b');
        sky.addColorStop(1, '#312e81');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // 上空ヘリのサーチライト2本
        const sweep1 = w * (0.35 + Math.sin(lt * 1.4) * 0.25);
        const sweep2 = w * (0.68 + Math.cos(lt * 1.1) * 0.22);
        [sweep1, sweep2].forEach((sx, idx) => {
          const beam = c.createLinearGradient(sx, 0, sx + (idx ? -160 : 160), h * 0.85);
          beam.addColorStop(0, 'rgba(224, 242, 254, 0.48)');
          beam.addColorStop(1, 'rgba(224, 242, 254, 0)');
          c.fillStyle = beam;
          c.beginPath();
          c.moveTo(sx - 18, 0);
          c.lineTo(sx + 18, 0);
          c.lineTo(sx + (idx ? -240 : 240), h * 0.85);
          c.lineTo(sx + (idx ? -40 : 40), h * 0.85);
          c.fill();
        });

        // 鉄橋トラスが高速で横切る
        c.strokeStyle = 'rgba(15, 23, 42, 0.88)';
        c.lineWidth = 10;
        for (let i = 0; i < 9; i++) {
          const bx = i * (w / 6) - ((lt * 520) % (w / 6));
          c.beginPath();
          c.moveTo(bx, h * 0.14);
          c.lineTo(bx - 70, h * 0.82);
          c.moveTo(bx, h * 0.14);
          c.lineTo(bx + 70, h * 0.82);
          c.stroke();
        }

        // 列車屋根パース＆火花
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(w * 0.35, h * 0.56);
        c.lineTo(w * 0.65, h * 0.56);
        c.lineTo(w * 0.92, h);
        c.lineTo(w * 0.08, h);
        c.fill();

        // 激しい吹雪＋オレンジの火花
        pts.forEach((p, idx) => {
          const sx = ((p.x * w - lt * 540 * p.s) % w + w) % w;
          const sy = ((p.y * h + lt * 120 * p.s) % h);
          c.fillStyle = idx % 11 === 0 ? '#fbbf24' : 'rgba(248, 250, 252, 0.78)';
          c.fillRect(sx, sy, idx % 11 === 0 ? 12 : p.r * 2.2, 2.2);
        });
      }
    } else if (scene === 'stardust') {
      const act = t < 28 ? 1 : t < 56 ? 2 : 3;

      if (act === 1) {
        // 第1幕：海辺の夕暮れ・旧音楽室
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#1e1b4b');
        sky.addColorStop(0.45, '#6d28d9');
        sky.addColorStop(0.72, '#ec4899');
        sky.addColorStop(1, '#fb923c');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // 海面のきらめき
        c.fillStyle = '#1e1b4b';
        c.fillRect(0, h * 0.68, w, h * 0.32);
        for (let i = 0; i < 22; i++) {
          const y = h * 0.7 + i * 7;
          const rw = 160 - i * 5 + Math.sin(t * 3 + i) * 18;
          c.fillStyle = 'rgba(253, 186, 116, 0.45)';
          c.fillRect(w * 0.5 - rw / 2, y, rw, 2.5);
        }

        // 旧音楽室の窓枠シルエットと差し込む光
        c.fillStyle = 'rgba(15, 10, 30, 0.55)';
        c.fillRect(0, 0, w * 0.1, h);
        c.fillRect(w * 0.9, 0, w * 0.1, h);
        c.fillRect(w * 0.36, 0, 12, h);
        c.fillRect(w * 0.64, 0, 12, h);

        // 舞う光のほこり
        pts.slice(0, 55).forEach((p) => {
          const a = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.5 + p.p));
          c.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
          c.beginPath();
          c.arc(p.x * w + Math.sin(t + p.p) * 16, p.y * h, p.r * 1.4, 0, Math.PI * 2);
          c.fill();
        });
      } else if (act === 2) {
        // 第2幕：流星群とふたりの連弾
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#09041d');
        bg.addColorStop(0.5, '#2e1065');
        bg.addColorStop(1, '#831843');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 天の川バンド
        c.save();
        c.translate(w * 0.5, h * 0.36);
        c.rotate(-0.3);
        const mw = c.createRadialGradient(0, 0, 20, 0, 0, w * 0.45);
        mw.addColorStop(0, 'rgba(244, 114, 182, 0.28)');
        mw.addColorStop(0.5, 'rgba(129, 140, 248, 0.22)');
        mw.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = mw;
        c.fillRect(-w * 0.5, -h * 0.2, w, h * 0.4);
        c.restore();

        // 星屑＆流れ星
        pts.forEach((p) => {
          const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.4 + p.p));
          c.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
          c.beginPath();
          c.arc(p.x * w, p.y * (h * 0.74), p.r * 0.9, 0, Math.PI * 2);
          c.fill();
        });
        for (let m = 0; m < 3; m++) {
          const cycle = ((t * 0.65 + m * 0.37) % 1);
          const mx = w * (0.15 + m * 0.3 + cycle * 0.42);
          const my = h * (0.08 + m * 0.08 + cycle * 0.34);
          const grad = c.createLinearGradient(mx, my, mx - 110, my - 65);
          grad.addColorStop(0, 'rgba(255,255,255,0.95)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          c.strokeStyle = grad;
          c.lineWidth = 2.5;
          c.beginPath();
          c.moveTo(mx, my);
          c.lineTo(mx - 110, my - 65);
          c.stroke();
        }

        // 光るピアノ鍵盤と音の波紋
        const keys = 32;
        const kw = w / keys;
        for (let i = 0; i < keys; i++) {
          const glow = Math.max(0, Math.sin(t * 4.2 - i * 0.48));
          const col = i % 2 === 0 ? '244, 114, 182' : '167, 139, 250';
          c.fillStyle = `rgba(${col}, ${(0.12 + glow * 0.55).toFixed(2)})`;
          c.fillRect(i * kw + 2, h * 0.76 - glow * 85, kw - 4, 80 + glow * 85);
        }
      } else {
        // 第3幕：満天の星・野外音楽堂フィナーレ
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0f0728');
        bg.addColorStop(0.55, '#4c1d95');
        bg.addColorStop(1, '#be185d');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // オーロラ状の旋律ウェーブ
        for (let wave = 0; wave < 3; wave++) {
          c.beginPath();
          c.moveTo(0, h * 0.55);
          for (let x = 0; x <= w; x += 24) {
            const y = h * (0.42 + wave * 0.07) + Math.sin(x * 0.008 + t * 2.2 + wave) * 38;
            c.lineTo(x, y);
          }
          c.strokeStyle = wave === 0 ? 'rgba(253, 224, 71, 0.55)' : wave === 1 ? 'rgba(244, 114, 182, 0.55)' : 'rgba(56, 189, 248, 0.45)';
          c.lineWidth = 4;
          c.stroke();
        }

        // ステージスポットライト
        for (let s = 0; s < 4; s++) {
          const bx = w * (0.15 + s * 0.23);
          const ang = Math.sin(t * 1.1 + s) * 140;
          const sg = c.createLinearGradient(bx, h * 0.85, bx + ang, h * 0.1);
          sg.addColorStop(0, 'rgba(254, 249, 195, 0.35)');
          sg.addColorStop(1, 'rgba(254, 249, 195, 0)');
          c.fillStyle = sg;
          c.beginPath();
          c.moveTo(bx - 16, h * 0.88);
          c.lineTo(bx + 16, h * 0.88);
          c.lineTo(bx + ang + 120, h * 0.08);
          c.lineTo(bx + ang - 120, h * 0.08);
          c.fill();
        }

        // 舞い降りる星屑の紙吹雪
        pts.forEach((p) => {
          const py = ((p.y + t * 0.09 * p.s) % 1);
          const px = (p.x * w + Math.sin(t * 2 + p.p) * 28 + w) % w;
          c.fillStyle = p.p > 3 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(249, 168, 212, 0.85)';
          c.beginPath();
          c.arc(px, py * h, p.r * 1.35, 0, Math.PI * 2);
          c.fill();
        });
      }
    } else if (scene === 'abyss') {
      const act = t < 27 ? 1 : t < 54 ? 2 : 3;

      if (act === 1) {
        // 第1幕：水深8,200mの静寂・探査ライト
        const bg = c.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.65);
        bg.addColorStop(0, '#083344');
        bg.addColorStop(0.55, '#041c2c');
        bg.addColorStop(1, '#020617');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 揺れる深海サーチライト
        const lx = w * (0.5 + Math.sin(t * 0.7) * 0.22);
        const cone = c.createLinearGradient(w * 0.5, h * 0.85, lx, h * 0.15);
        cone.addColorStop(0, 'rgba(45, 212, 191, 0.35)');
        cone.addColorStop(1, 'rgba(45, 212, 191, 0)');
        c.fillStyle = cone;
        c.beginPath();
        c.moveTo(w * 0.48, h * 0.85);
        c.lineTo(w * 0.52, h * 0.85);
        c.lineTo(lx + 190, h * 0.12);
        c.lineTo(lx - 190, h * 0.12);
        c.fill();

        // 発光プランクトン＆気泡
        pts.slice(0, 75).forEach((p) => {
          const by = ((p.y - t * 0.05 * p.s) % 1 + 1) % 1;
          c.fillStyle = `rgba(94, 234, 212, ${(0.25 + 0.45 * Math.sin(t * 2 + p.p)).toFixed(2)})`;
          c.beginPath();
          c.arc(p.x * w + Math.sin(t + p.p) * 12, by * h, p.r * 1.2, 0, Math.PI * 2);
          c.fill();
        });
      } else if (act === 2) {
        // 第2幕：未知のソナー反応＆素数パルス
        const lt = t - 27;
        const bg = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.58);
        bg.addColorStop(0, '#0f3f4c');
        bg.addColorStop(0.55, '#041a26');
        bg.addColorStop(1, '#020617');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 警告の微細な赤フラッシュ
        const alarm = Math.max(0, Math.sin(lt * 3.8)) * 0.12;
        c.fillStyle = `rgba(239, 68, 68, ${alarm.toFixed(2)})`;
        c.fillRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        c.strokeStyle = 'rgba(20, 184, 166, 0.3)';
        c.lineWidth = 1.8;
        [80, 155, 230, 305].forEach((r) => {
          c.beginPath();
          c.arc(cx, cy, r, 0, Math.PI * 2);
          c.stroke();
        });

        // 拡大する未知の応答リング
        for (let k = 0; k < 3; k++) {
          const pr = ((lt * 110 + k * 105) % 315);
          c.strokeStyle = `rgba(45, 212, 191, ${(1 - pr / 315).toFixed(2)})`;
          c.lineWidth = 3;
          c.beginPath();
          c.arc(cx, cy, pr, 0, Math.PI * 2);
          c.stroke();
        }

        // スイープ針
        const ang = lt * 1.8;
        c.strokeStyle = '#5eead4';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(ang) * 305, cy + Math.sin(ang) * 305);
        c.stroke();

        // 発光ターゲット点
        c.fillStyle = '#2dd4bf';
        [0.8, 2.3, 4.1].forEach((a, i) => {
          const dist = 120 + i * 55;
          c.beginPath();
          c.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 7 + Math.sin(lt * 6) * 2, 0, Math.PI * 2);
          c.fill();
        });
      } else {
        // 第3幕：緊急浮上・海面の光へ
        const lt = clamp01((t - 54) / 24);
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, lt > 0.35 ? '#7dd3fc' : '#0ea5e9');
        bg.addColorStop(0.45, '#0284c7');
        bg.addColorStop(1, '#082f49');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 海面から差し込む光のカーテン（ゴッドレイ）
        for (let i = 0; i < 7; i++) {
          const rx = w * (0.14 + i * 0.12) + Math.sin(t + i) * 24;
          const rg = c.createLinearGradient(rx, 0, rx + 50, h * 0.85);
          rg.addColorStop(0, `rgba(224, 242, 254, ${(0.25 + lt * 0.35).toFixed(2)})`);
          rg.addColorStop(1, 'rgba(224, 242, 254, 0)');
          c.fillStyle = rg;
          c.beginPath();
          c.moveTo(rx - 28, 0);
          c.lineTo(rx + 28, 0);
          c.lineTo(rx + 120, h * 0.9);
          c.lineTo(rx - 30, h * 0.9);
          c.fill();
        }

        // 高速上昇する気泡
        pts.forEach((p) => {
          const by = ((p.y - t * 0.42 * p.s) % 1 + 1) % 1;
          c.strokeStyle = 'rgba(224, 242, 254, 0.55)';
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(p.x * w, by * h, p.r * 2.1, 0, Math.PI * 2);
          c.stroke();
        });
      }
    } else if (scene === 'hotel') {
      const act = t < 27 ? 1 : t < 54 ? 2 : 3;

      if (act === 1) {
        // 第1幕：シンメトリーの大階段とシャンデリア
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#2e1065');
        bg.addColorStop(0.55, '#881337');
        bg.addColorStop(1, '#451a03');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 黄金シンメトリーアーチ
        c.strokeStyle = 'rgba(251, 191, 36, 0.5)';
        c.lineWidth = 5;
        [140, 260, 390, 520].forEach((r) => {
          c.beginPath();
          c.arc(w / 2, h * 0.82, r, Math.PI, 0);
          c.stroke();
        });

        // 豪華なシャンデリア
        const sway = Math.sin(t * 1.2) * 8;
        const cg = c.createRadialGradient(w / 2 + sway, h * 0.32, 10, w / 2 + sway, h * 0.32, 160);
        cg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        cg.addColorStop(0.45, 'rgba(251, 191, 36, 0.32)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = cg;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(w / 2 + sway, h * 0.32, 26, 0, Math.PI * 2);
        c.fill();
        for (let i = -3; i <= 3; i++) {
          c.beginPath();
          c.arc(w / 2 + sway + i * 24, h * 0.36 + Math.abs(i) * 4, 5, 0, Math.PI * 2);
          c.fill();
        }
      } else if (act === 2) {
        // 第2幕：晩餐会・伝説のサファイア「ヴァレンシアの星」
        const lt = t - 27;
        const bg = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.55);
        bg.addColorStop(0, '#1e3a8a');
        bg.addColorStop(0.45, '#4c0519');
        bg.addColorStop(1, '#1c0515');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // ベルベットカーテン（左右対称）
        c.fillStyle = '#7f1d1d';
        c.fillRect(0, 0, w * 0.14, h);
        c.fillRect(w * 0.86, 0, w * 0.14, h);

        // 回転するサファイア結晶
        c.save();
        c.translate(w / 2, h * 0.46 + Math.sin(lt * 2) * 8);
        c.rotate(Math.sin(lt * 0.9) * 0.18);
        const gem = c.createLinearGradient(-70, -90, 70, 90);
        gem.addColorStop(0, '#93c5fd');
        gem.addColorStop(0.5, '#2563eb');
        gem.addColorStop(1, '#1e3a8a');
        c.fillStyle = gem;
        c.beginPath();
        c.moveTo(0, -105);
        c.lineTo(78, -20);
        c.lineTo(54, 88);
        c.lineTo(-54, 88);
        c.lineTo(-78, -20);
        c.closePath();
        c.fill();
        c.strokeStyle = '#dbeafe';
        c.lineWidth = 3;
        c.stroke();
        c.restore();

        // きらめく星形ハイライト
        const sp = 0.5 + 0.5 * Math.sin(lt * 5);
        c.fillStyle = `rgba(255,255,255,${sp.toFixed(2)})`;
        c.beginPath();
        c.arc(w / 2 - 22, h * 0.38, 6 + sp * 6, 0, Math.PI * 2);
        c.fill();
      } else {
        // 第3幕：時計塔の歯車と真相披露スポットライト
        const lt = t - 54;
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1e1b4b');
        bg.addColorStop(0.5, '#701a75');
        bg.addColorStop(1, '#78350f');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 噛み合う黄金の時計歯車
        const drawGear = (gx, gy, rad, dir) => {
          c.save();
          c.translate(gx, gy);
          c.rotate(lt * 0.55 * dir);
          c.strokeStyle = 'rgba(251, 191, 36, 0.55)';
          c.lineWidth = 10;
          c.beginPath();
          c.arc(0, 0, rad, 0, Math.PI * 2);
          c.stroke();
          for (let i = 0; i < 12; i++) {
            c.rotate(Math.PI / 6);
            c.fillStyle = 'rgba(251, 191, 36, 0.65)';
            c.fillRect(-7, -rad - 18, 14, 22);
          }
          c.restore();
        };
        drawGear(w * 0.34, h * 0.48, 110, 1);
        drawGear(w * 0.66, h * 0.48, 110, -1);

        // 中央スポットライト
        const spot = c.createRadialGradient(w / 2, h * 0.5, 10, w / 2, h * 0.5, 240);
        spot.addColorStop(0, 'rgba(254, 243, 199, 0.45)');
        spot.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = spot;
        c.fillRect(0, 0, w, h);
      }
    } else {
      // road: 第1幕 朝の国道134号 / 第2幕 夕焼けの灯台・マジックアワー
      const act = t < 39 ? 1 : 2;
      if (act === 1) {
        const sky = c.createLinearGradient(0, 0, 0, h * 0.58);
        sky.addColorStop(0, '#0284c7');
        sky.addColorStop(0.65, '#38bdf8');
        sky.addColorStop(1, '#bae6fd');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h * 0.58);

        // 流れる入道雲
        c.fillStyle = 'rgba(255,255,255,0.9)';
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 260 - t * 22) % (w + 200) + (w + 200)) % (w + 200) - 100;
          const cy = h * (0.2 + (i % 3) * 0.08);
          c.beginPath();
          c.arc(cx, cy, 44, 0, Math.PI * 2);
          c.arc(cx + 38, cy - 10, 52, 0, Math.PI * 2);
          c.arc(cx + 76, cy + 4, 38, 0, Math.PI * 2);
          c.fill();
        }

        // きらめく夏の海
        c.fillStyle = '#0369a1';
        c.fillRect(0, h * 0.56, w, h * 0.44);
        for (let i = 0; i < 30; i++) {
          const sx = ((i * 89 + t * 40) % w);
          const sy = h * 0.58 + (i % 6) * 14;
          c.fillStyle = 'rgba(224, 242, 254, 0.55)';
          c.fillRect(sx, sy, 24, 3);
        }

        // 海岸道路パース
        c.fillStyle = '#334155';
        c.beginPath();
        c.moveTo(w * 0.44, h * 0.58);
        c.lineTo(w * 0.56, h * 0.58);
        c.lineTo(w * 0.9, h);
        c.lineTo(w * 0.1, h);
        c.fill();

        // 流れる白センターライン
        c.fillStyle = '#f8fafc';
        const phase = (t * 2.1) % 1;
        for (let i = 0; i < 7; i++) {
          const p = (i + phase) / 7;
          const y = h * 0.58 + p * p * (h * 0.42);
          c.fillRect(w / 2 - 2 - p * 5, y, 4 + p * 10, 5 + p * 24);
        }
      } else {
        // 第2幕：マジックアワーの灯台と夕焼け海岸
        const lt = t - 39;
        const sky = c.createLinearGradient(0, 0, 0, h * 0.62);
        sky.addColorStop(0, '#1e1b4b');
        sky.addColorStop(0.45, '#be185d');
        sky.addColorStop(0.8, '#ea580c');
        sky.addColorStop(1, '#fde047');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h * 0.62);

        // 沈む太陽と光輪
        const sunY = h * (0.52 + clamp01(lt / 36) * 0.08);
        const sg = c.createRadialGradient(w * 0.5, sunY, 12, w * 0.5, sunY, w * 0.35);
        sg.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
        sg.addColorStop(0.45, 'rgba(251, 146, 60, 0.4)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(w * 0.5, sunY, h * 0.1, 0, Math.PI * 2);
        c.fill();

        // 海面と黄金のサンロード
        const sea = c.createLinearGradient(0, h * 0.6, 0, h);
        sea.addColorStop(0, '#9d174d');
        sea.addColorStop(0.55, '#1e3a8a');
        sea.addColorStop(1, '#0f172a');
        c.fillStyle = sea;
        c.fillRect(0, h * 0.6, w, h * 0.4);
        for (let i = 0; i < 20; i++) {
          const rw = 210 - i * 8 + Math.sin(lt * 3 + i) * 18;
          c.fillStyle = 'rgba(254, 240, 138, 0.58)';
          c.fillRect(w * 0.5 - rw / 2, h * 0.62 + i * 11, rw, 3.5);
        }

        // 岬の灯台と回転する光線
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(w * 0.72, h * 0.64);
        c.lineTo(w * 0.84, h * 0.56);
        c.lineTo(w, h * 0.56);
        c.lineTo(w, h * 0.66);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.fillRect(w * 0.82, h * 0.41, 20, h * 0.16);
        const beamDir = Math.sin(lt * 1.3);
        const lb = c.createLinearGradient(w * 0.83, h * 0.42, w * 0.83 - 380, h * 0.36 + beamDir * 70);
        lb.addColorStop(0, 'rgba(254, 249, 195, 0.75)');
        lb.addColorStop(1, 'rgba(254, 249, 195, 0)');
        c.fillStyle = lb;
        c.beginPath();
        c.moveTo(w * 0.83, h * 0.41);
        c.lineTo(w * 0.83, h * 0.43);
        c.lineTo(w * 0.83 - 420, h * 0.47 + beamDir * 70);
        c.lineTo(w * 0.83 - 420, h * 0.27 + beamDir * 70);
        c.fill();
      }
    }

    // 共通シネマ・ビネット＆微細なアナモルフィック光彩
    const vig = c.createRadialGradient(w / 2, h / 2, w * 0.26, w / 2, h / 2, w * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.48)');
    c.fillStyle = vig;
    c.fillRect(0, 0, w, h);

    // ほのかなシネマ水平フレア（シーン変化に合わせて脈動）
    const flareY = h * (0.34 + 0.08 * Math.sin(progress * Math.PI * 2));
    const fg = c.createLinearGradient(0, flareY, w, flareY);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.5, 'rgba(186, 230, 253, 0.09)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = fg;
    c.fillRect(0, flareY - 2, w, 4);
  }

  // キーアート・ポスターのキャッシュ生成（カタログ＆ヒーロー用）
  const posterCache = new Map();
  function getMoviePosterUrl(movie) {
    if (movie.thumbUrl && isSafeHttpUrl(movie.thumbUrl)) return movie.thumbUrl;
    if (!movie.scene) return '';
    if (posterCache.has(movie.id)) return posterCache.get(movie.id);
    try {
      const cv = document.createElement('canvas');
      cv.width = 480;
      cv.height = 270;
      const c = cv.getContext('2d');
      if (!c) return '';
      renderCinemaScene(c, cv.width, cv.height, movie.scene, movie.posterTime || 12, movie.duration || 84);
      const url = cv.toDataURL('image/jpeg', 0.84);
      posterCache.set(movie.id, url);
      return url;
    } catch {
      return '';
    }
  }

  // =========================================================================
  // 3. シネマスコープ映画再生エンジン（1280×720 HD・3幕・多層劇伴・字幕）
  // =========================================================================
  class CinemaPlayerEngine {
    constructor(canvas, onTick, onEnded) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onTick = onTick;
      this.onEnded = onEnded;

      this.movie = null;
      this.isTrailer = false;
      this.duration = 90;
      this.currentTime = 0;
      this.playing = false;
      this.rate = 1;
      this.volume = 0.65;
      this.muted = false;
      this.subLang = 'ja'; // 'ja' | 'en' | 'off'
      this.controlsVisible = true;

      this.rafId = null;
      this.lastTs = 0;
      this.audioCtx = null;
      this.masterGain = null;
      this.bgmTimer = null;
      this.step = 0;
    }

    load(movie, startSec = 0, isTrailer = false) {
      this.stopAudio();
      this.movie = movie;
      this.isTrailer = Boolean(isTrailer);
      this.duration = this.isTrailer ? 18 : movie.duration || 84;
      this.currentTime = Math.max(0, Math.min(this.duration - 0.5, startSec || 0));
      this.step = 0;
      this.drawFrame(this.currentTime);
      this.onTick?.(this.currentTime, this.duration);
    }

    play() {
      if (this.playing) return;
      if (this.currentTime >= this.duration - 0.4) this.currentTime = 0;
      this.playing = true;
      this.lastTs = performance.now();
      this.startAudio();
      this.loop(this.lastTs);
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
      this.onTick?.(this.currentTime, this.duration);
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

    setSubLang(lang) {
      this.subLang = lang;
      this.drawFrame(this.currentTime);
    }

    setControlsVisible(vis) {
      if (this.controlsVisible === vis) return;
      this.controlsVisible = vis;
      if (!this.playing) this.drawFrame(this.currentTime);
    }

    syncGain() {
      if (this.masterGain && this.audioCtx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.16, this.audioCtx.currentTime, 0.05);
      }
    }

    startAudio() {
      this.stopAudio();
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!this.audioCtx) {
          this.audioCtx = new AC();
          this.masterGain = this.audioCtx.createGain();
          this.masterGain.connect(this.audioCtx.destination);
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        this.syncGain();

        const sc = this.movie?.scene || 'neotokyo';
        const scoreMap = {
          neotokyo: {
            chords: [[110, 164.8, 220], [98, 146.8, 196], [130.8, 196, 261.6], [87.3, 130.8, 174.6]],
            arp: [440, 523.3, 659.3, 523.3],
            wave: 'sawtooth',
            leadWave: 'triangle',
            ms: 820,
          },
          train: {
            chords: [[146.8, 220, 293.6], [130.8, 196, 261.6], [164.8, 246.9, 329.6]],
            arp: [293.6, 349.2, 440, 349.2],
            wave: 'triangle',
            leadWave: 'sawtooth',
            ms: 460,
          },
          stardust: {
            chords: [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.6]],
            arp: [523.3, 659.3, 784, 987.8],
            wave: 'sine',
            leadWave: 'sine',
            ms: 680,
          },
          abyss: {
            chords: [[73.4, 110], [65.4, 98], [82.4, 123.5]],
            arp: [880, 0, 1174.6, 0],
            wave: 'sine',
            leadWave: 'sine',
            ms: 1120,
          },
          hotel: {
            chords: [[293.6, 349.2, 440], [261.6, 329.6, 392], [220, 261.6, 329.6]],
            arp: [587.3, 698.5, 880, 698.5],
            wave: 'triangle',
            leadWave: 'triangle',
            ms: 580,
          },
          road: {
            chords: [[196, 246.9, 293.6], [164.8, 207.7, 246.9], [146.8, 185, 220], [196, 246.9, 293.6]],
            arp: [392, 493.9, 587.3, 493.9],
            wave: 'sine',
            leadWave: 'triangle',
            ms: 720,
          },
        };
        const cfg = scoreMap[sc] || scoreMap.neotokyo;
        const stepMs = this.isTrailer ? Math.max(260, Math.round(cfg.ms * 0.72)) : cfg.ms;

        const trigger = () => {
          if (!this.playing || !this.audioCtx) return;
          const now = this.audioCtx.currentTime;
          const chord = cfg.chords[this.step % cfg.chords.length];
          const leadNote = cfg.arp[this.step % cfg.arp.length];
          this.step++;
          const dur = (stepMs / 1000) * 1.2;

          // サブベース
          const subOsc = this.audioCtx.createOscillator();
          const subGain = this.audioCtx.createGain();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(chord[0] * 0.5, now);
          subGain.gain.setValueAtTime(0.001, now);
          subGain.gain.linearRampToValueAtTime(0.22, now + 0.08);
          subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
          subOsc.connect(subGain);
          subGain.connect(this.masterGain);
          subOsc.start(now);
          subOsc.stop(now + dur + 0.05);

          // コードパッド
          chord.forEach((freq) => {
            const osc = this.audioCtx.createOscillator();
            const lp = this.audioCtx.createBiquadFilter();
            const g = this.audioCtx.createGain();
            osc.type = cfg.wave;
            osc.frequency.setValueAtTime(freq, now);
            lp.type = 'lowpass';
            lp.frequency.value = cfg.wave === 'sawtooth' ? 680 : 1400;
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.12, now + 0.09);
            g.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(lp);
            lp.connect(g);
            g.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + dur + 0.06);
          });

          // モチーフアルペジオ（控えめにシネマ感を演出）
          if (leadNote > 0) {
            const lOsc = this.audioCtx.createOscillator();
            const lLp = this.audioCtx.createBiquadFilter();
            const lGain = this.audioCtx.createGain();
            lOsc.type = cfg.leadWave;
            lOsc.frequency.setValueAtTime(leadNote, now + 0.06);
            lLp.type = 'lowpass';
            lLp.frequency.value = 1800;
            lGain.gain.setValueAtTime(0.001, now + 0.06);
            lGain.gain.linearRampToValueAtTime(0.075, now + 0.12);
            lGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.8);
            lOsc.connect(lLp);
            lLp.connect(lGain);
            lGain.connect(this.masterGain);
            lOsc.start(now + 0.06);
            lOsc.stop(now + dur * 0.85);
          }
        };

        trigger();
        this.bgmTimer = setInterval(trigger, Math.max(200, Math.round(stepMs / this.rate)));
      } catch {
        // 無音フォールバック
      }
    }

    stopAudio() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    loop = (ts) => {
      if (!this.playing) return;
      const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.currentTime += dt * this.rate;

      if (this.currentTime >= this.duration) {
        this.currentTime = this.duration;
        this.drawFrame(this.currentTime);
        this.onTick?.(this.currentTime, this.duration);
        this.pause();
        this.onEnded?.();
        return;
      }

      this.drawFrame(this.currentTime);
      this.onTick?.(this.currentTime, this.duration);
      this.rafId = requestAnimationFrame(this.loop);
    };

    getSubtitleAt(t) {
      if (this.subLang === 'off') return '';
      if (this.isTrailer) {
        if (t < 5.5) return this.subLang === 'en' ? `A FILM BY ${this.movie.director}` : `監督：${this.movie.director}`;
        if (t < 11.5) return this.subLang === 'en' ? this.movie.enTitle : `『${this.movie.title}』`;
        return this.subLang === 'en' ? 'STREAMING NOW ON YUIPRIME VIDEO' : 'YuiPrime Video にて好評配信中';
      }
      const list = this.movie?.script || [];
      for (const [st, ed, ja, en] of list) {
        if (t >= st && t <= ed) return this.subLang === 'en' ? en || ja : ja;
      }
      return '';
    }

    drawFrame(t) {
      const c = this.ctx;
      if (!c) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const sc = this.movie?.scene || 'neotokyo';
      const totalDur = this.movie?.duration || 84;

      // 予告編モードは全3幕をテンポよくモンタージュ切替
      let sceneTime = t;
      let montageFlash = 0;
      if (this.isTrailer) {
        const seg = Math.floor(t / 6); // 0, 1, 2
        const local = t % 6;
        const base = seg === 0 ? 6 : seg === 1 ? totalDur * 0.42 : totalDur * 0.78;
        sceneTime = Math.min(totalDur - 1, base + local * 1.9);
        if (local < 0.35) montageFlash = 1 - local / 0.35;
      }

      c.save();
      renderCinemaScene(c, w, h, sc, sceneTime, totalDur);
      c.restore();

      // 幕間ディップ（本編チャプター切替時の滑らかな暗転演出）
      let fadeAlpha = 0;
      if (!this.isTrailer) {
        if (t < 1.2) fadeAlpha = Math.max(fadeAlpha, 1 - t / 1.2);
        if (t > this.duration - 1.6) fadeAlpha = Math.max(fadeAlpha, clamp01((t - (this.duration - 1.6)) / 1.6));
        (this.movie?.chapters || []).forEach((ch) => {
          if (ch.start > 0) {
            const dist = Math.abs(t - ch.start);
            if (dist < 0.55) fadeAlpha = Math.max(fadeAlpha, (1 - dist / 0.55) * 0.85);
          }
        });
      } else if (montageFlash > 0) {
        fadeAlpha = montageFlash * 0.9;
      }

      if (fadeAlpha > 0.01) {
        c.fillStyle = `rgba(0, 0, 0, ${clamp01(fadeAlpha).toFixed(2)})`;
        c.fillRect(0, 0, w, h);
      }

      // シネマスコープ（2.35:1 映画館の上下ワイド黒帯）
      const barTop = Math.round(h * 0.095);
      const barBot = Math.round(h * 0.105);
      c.fillStyle = '#000000';
      c.fillRect(0, 0, w, barTop);
      c.fillRect(0, h - barBot, w, barBot);

      // 本編の幕タイトルカード（各チャプター開始後3.5秒間フェード表示）
      if (!this.isTrailer && this.movie?.chapters?.length) {
        const ch = this.movie.chapters.find((x) => t >= x.start + 0.4 && t <= x.start + 4.2);
        if (ch) {
          const el = t - (ch.start + 0.4);
          const alpha = el < 0.6 ? el / 0.6 : el > 3.1 ? Math.max(0, (3.8 - el) / 0.7) : 1;
          c.save();
          c.globalAlpha = clamp01(alpha);
          c.fillStyle = 'rgba(0, 168, 225, 0.92)';
          c.fillRect(36, barTop + 26, 4, 34);
          c.fillStyle = '#ffffff';
          c.font = '800 18px sans-serif';
          c.textAlign = 'left';
          c.textBaseline = 'top';
          c.shadowColor = 'rgba(0,0,0,0.85)';
          c.shadowBlur = 8;
          c.fillText(ch.title, 50, barTop + 33);
          c.restore();
        }
      }

      // 予告編タイトル演出
      if (this.isTrailer) {
        c.save();
        c.fillStyle = 'rgba(0, 168, 225, 0.95)';
        c.font = '900 16px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('OFFICIAL TRAILER  |  4K UHD  |  DOLBY ATMOS', 28, barTop / 2);

        const titlePulse = t >= 5.5 && t <= 12 ? 1 : 0.3;
        c.globalAlpha = titlePulse;
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = 'rgba(0,0,0,0.8)';
        c.shadowBlur = 20;
        c.fillText(this.movie?.enTitle || this.movie?.title || '', w / 2, h * 0.46, w - 120);
        c.restore();
      }

      // シネマ字幕（操作バー表示中は少し上に逃がして干渉を防止）
      const sub = this.getSubtitleAt(t);
      if (sub) {
        c.save();
        c.font = '700 25px sans-serif';
        const maxW = w - 120;
        const measured = Math.min(maxW, c.measureText(sub).width + 44);
        const bx = (w - measured) / 2;
        const lift = this.controlsVisible ? 64 : 16;
        const by = h - barBot - 56 - lift;

        c.fillStyle = 'rgba(6, 10, 18, 0.8)';
        drawRoundedRect(c, bx, by, measured, 50, 10);
        c.fill();
        c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        c.lineWidth = 1.2;
        c.stroke();

        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = 'rgba(0,0,0,0.9)';
        c.shadowBlur = 6;
        c.fillText(sub, w / 2, by + 25, maxW - 30);
        c.restore();
      }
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
  // 4. スタイル & 永続化
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ypv-app, .ypv-app * {
        box-sizing: border-box;
      }
      .ypv-app [hidden] {
        display: none !important;
      }
      .ypv-app button,
      .ypv-app input,
      .ypv-app select {
        font-family: inherit;
      }
      .ypv-app button:focus-visible,
      .ypv-app input:focus-visible,
      .ypv-app select:focus-visible,
      .ypv-card:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
      }
      .ypv-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        background: #0f171e;
        color: #f2f4f8;
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
        container-type: inline-size;
        container-name: ypv;
      }
      [data-theme="light"] .ypv-app {
        background: #0f171e;
        color: #f2f4f8;
      }
      /* ヘッダー（Prime Video風ダークバー） */
      .ypv-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 15px;
        background: rgba(15, 23, 30, 0.96);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ypv-brand {
        border: none;
        background: none;
        color: #ffffff;
        display: inline-flex;
        align-items: baseline;
        gap: 4px;
        font-size: 15.5px;
        font-weight: 900;
        letter-spacing: -0.02em;
        cursor: pointer;
        padding: 0;
        white-space: nowrap;
      }
      .ypv-brand-prime {
        color: #00a8e1;
      }
      .ypv-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ypv-nav-btn {
        border: none;
        background: transparent;
        color: #94a3b8;
        padding: 5px 11px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .ypv-nav-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
      }
      .ypv-nav-btn.is-active {
        background: rgba(0, 168, 225, 0.18);
        color: #38bdf8;
      }
      .ypv-input,
      .ypv-select {
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.07);
        color: #f8fafc;
        padding: 5px 10px;
        font-size: 11.5px;
        outline: none;
      }
      .ypv-input:focus {
        border-color: #00a8e1;
      }
      .ypv-select option {
        background: #1a242f;
        color: #f8fafc;
      }
      .ypv-btn {
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        padding: 6px 13px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background 0.12s ease, transform 0.1s ease, filter 0.12s ease;
      }
      .ypv-btn:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .ypv-btn.is-prime {
        border: none;
        background: linear-gradient(135deg, #00a8e1, #1a98ff);
        color: #041524;
      }
      .ypv-btn.is-prime:hover {
        filter: brightness(1.1);
      }
      .ypv-btn.is-white {
        border: none;
        background: #ffffff;
        color: #0f171e;
      }
      .ypv-btn.is-white:hover {
        background: #e2e8f0;
      }
      .ypv-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* スクロール領域 */
      .ypv-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 15px 18px 28px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .ypv-main > section {
        flex-shrink: 0;
      }
      /* 巨大ヒーローバナー（キーアート背景付き） */
      .ypv-hero {
        position: relative;
        border-radius: 16px;
        padding: 24px 26px;
        min-height: 225px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        flex-wrap: wrap;
        overflow: hidden;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.48);
        border: 1px solid rgba(255, 255, 255, 0.12);
        background-size: cover;
        background-position: center;
      }
      .ypv-hero-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.42;
        pointer-events: none;
      }
      .ypv-hero-scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(95deg, rgba(8, 13, 20, 0.94) 15%, rgba(8, 13, 20, 0.68) 60%, rgba(8, 13, 20, 0.35) 100%);
        pointer-events: none;
      }
      .ypv-hero-content {
        position: relative;
        z-index: 2;
        flex: 1;
        min-width: 240px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ypv-prime-tag {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        font-weight: 900;
        color: #38bdf8;
      }
      .ypv-spec-pill {
        display: inline-flex;
        align-items: center;
        padding: 2px 7px;
        border-radius: 5px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(15, 23, 30, 0.65);
        font-size: 10px;
        font-weight: 800;
        color: #e2e8f0;
      }
      .ypv-imdb {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 7px;
        border-radius: 5px;
        background: #f5c518;
        color: #0f171e;
        font-size: 10.5px;
        font-weight: 900;
      }
      .ypv-dots {
        display: flex;
        gap: 6px;
        margin-top: 6px;
      }
      .ypv-dot {
        width: 22px;
        height: 4px;
        border-radius: 999px;
        border: none;
        background: rgba(255, 255, 255, 0.28);
        cursor: pointer;
        padding: 0;
        transition: width 0.2s ease, background 0.2s ease;
      }
      .ypv-dot.is-active {
        background: #00a8e1;
        width: 36px;
      }
      /* 棚グリッド */
      .ypv-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .ypv-sec-title {
        font-size: 14.5px;
        font-weight: 900;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .ypv-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 14px;
      }
      .ypv-card {
        border-radius: 12px;
        overflow: hidden;
        background: #1a242f;
        border: 1px solid rgba(255, 255, 255, 0.08);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .ypv-card:hover {
        transform: translateY(-3px) scale(1.01);
        border-color: #00a8e1;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
      }
      .ypv-poster {
        position: relative;
        aspect-ratio: 16 / 9;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .ypv-poster img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.28s ease;
      }
      .ypv-card:hover .ypv-poster img {
        transform: scale(1.05);
      }
      .ypv-poster-play {
        position: absolute;
        inset: 0;
        background: rgba(4, 10, 18, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.18s ease;
      }
      .ypv-card:hover .ypv-poster-play {
        opacity: 1;
      }
      .ypv-poster-play-badge {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: rgba(0, 168, 225, 0.92);
        color: #041524;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        font-weight: 900;
        padding-left: 3px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
      }
      .ypv-rank {
        position: absolute;
        left: 9px;
        top: 6px;
        font-size: 26px;
        font-weight: 900;
        font-style: italic;
        color: #ffffff;
        text-shadow: 0 3px 10px rgba(0, 0, 0, 0.9);
      }
      .ypv-prime-ribbon {
        position: absolute;
        right: 8px;
        top: 8px;
        padding: 2px 7px;
        border-radius: 5px;
        background: rgba(0, 168, 225, 0.94);
        color: #041524;
        font-size: 9.5px;
        font-weight: 900;
      }
      .ypv-prog {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.22);
      }
      .ypv-prog-fill {
        height: 100%;
        background: #00a8e1;
      }
      .ypv-card-body {
        padding: 10px 11px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ypv-card-title {
        font-size: 13px;
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ypv-card-meta {
        font-size: 10.5px;
        color: #94a3b8;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      /* ジャンルチップ */
      .ypv-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ypv-chip {
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        padding: 4px 12px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ypv-chip:hover { background: rgba(255, 255, 255, 0.14); }
      .ypv-chip.is-active {
        background: #00a8e1;
        color: #041524;
        border-color: transparent;
      }
      /* 詳細ページ */
      .ypv-detail-grid {
        display: grid;
        grid-template-columns: 1fr 290px;
        gap: 16px;
        align-items: start;
      }
      @container ypv (max-width: 760px) {
        .ypv-detail-grid {
          grid-template-columns: 1fr;
        }
      }
      .ypv-panel {
        padding: 13px 15px;
        border-radius: 13px;
        background: #1a242f;
        border: 1px solid rgba(255, 255, 255, 0.09);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ypv-chap-btn {
        width: 100%;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 9px;
        background: rgba(255, 255, 255, 0.04);
        color: #f8fafc;
        padding: 8px 10px;
        text-align: left;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .ypv-chap-btn:hover {
        background: rgba(0, 168, 225, 0.16);
        border-color: #00a8e1;
      }
      .ypv-stars {
        display: flex;
        gap: 4px;
      }
      .ypv-star {
        border: none;
        background: none;
        font-size: 20px;
        cursor: pointer;
        color: #475569;
        padding: 0 2px;
      }
      .ypv-star.is-on {
        color: #f5c518;
      }
      /* プレイヤー＆X-Rayオーバーレイ */
      .ypv-player-box {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 14px;
        overflow: hidden;
        background: #000;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
        user-select: none;
      }
      .ypv-player-box:fullscreen {
        border-radius: 0;
        width: 100vw;
        height: 100vh;
      }
      .ypv-player-box canvas,
      .ypv-player-box video,
      .ypv-player-box iframe {
        width: 100%;
        height: 100%;
        display: block;
        border: none;
        object-fit: contain;
        background: #000;
      }
      .ypv-xray-btn {
        position: absolute;
        left: 14px;
        top: 12px;
        z-index: 8;
        border: 1px solid rgba(255, 255, 255, 0.35);
        border-radius: 8px;
        background: rgba(15, 23, 30, 0.82);
        color: #f8fafc;
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.04em;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: opacity 0.25s ease, background 0.15s ease;
      }
      .ypv-xray-btn.is-open {
        background: #00a8e1;
        color: #041524;
        border-color: #00a8e1;
      }
      .ypv-player-box.is-idle .ypv-xray-btn:not(.is-open) {
        opacity: 0;
        pointer-events: none;
      }
      .ypv-xray-panel {
        position: absolute;
        left: 14px;
        top: 48px;
        width: min(335px, calc(100% - 28px));
        max-height: calc(100% - 130px);
        overflow-y: auto;
        z-index: 8;
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(15, 23, 30, 0.92);
        border: 1px solid rgba(0, 168, 225, 0.45);
        backdrop-filter: blur(12px);
        display: flex;
        flex-direction: column;
        gap: 9px;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
      }
      .ypv-center-flash {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) scale(0.85);
        width: 66px;
        height: 66px;
        border-radius: 50%;
        background: rgba(15, 23, 30, 0.72);
        border: 2px solid rgba(255, 255, 255, 0.35);
        color: #ffffff;
        font-size: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.22s ease, transform 0.22s ease;
        z-index: 6;
      }
      .ypv-center-flash.is-show {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      /* 再生終了・次のおすすめオーバーレイ */
      .ypv-end-overlay {
        position: absolute;
        inset: 0;
        z-index: 9;
        background: rgba(6, 10, 18, 0.84);
        backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 20px;
        text-align: center;
      }
      .ypv-controls {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 7;
        padding: 26px 14px 11px;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.92));
        display: flex;
        flex-direction: column;
        gap: 7px;
        transition: opacity 0.25s ease;
      }
      .ypv-player-box.is-idle .ypv-controls {
        opacity: 0;
        pointer-events: none;
      }
      .ypv-seek-wrap {
        position: relative;
        height: 16px;
        display: flex;
        align-items: center;
      }
      .ypv-seek {
        width: 100%;
        accent-color: #00a8e1;
        cursor: pointer;
        height: 5px;
        position: relative;
        z-index: 2;
      }
      .ypv-chap-tick {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 3px;
        height: 9px;
        border-radius: 2px;
        background: rgba(255, 255, 255, 0.85);
        pointer-events: none;
        z-index: 3;
      }
      .ypv-seek-tip {
        position: absolute;
        bottom: 18px;
        transform: translateX(-50%);
        padding: 2px 7px;
        border-radius: 5px;
        background: rgba(15, 23, 30, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #f8fafc;
        font-size: 10.5px;
        font-weight: 800;
        white-space: nowrap;
        pointer-events: none;
        z-index: 4;
      }
      .ypv-ctrl-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ypv-cbtn {
        border: none;
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
        border-radius: 7px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ypv-cbtn:hover { background: rgba(255, 255, 255, 0.26); }
      .ypv-vol-sl {
        width: 68px;
        accent-color: #00a8e1;
        cursor: pointer;
        height: 4px;
      }
      /* 追加モーダル */
      .ypv-modal-bg {
        position: absolute;
        inset: 0;
        background: rgba(4, 10, 18, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        padding: 16px;
      }
      .ypv-modal {
        width: 100%;
        max-width: 450px;
        padding: 16px;
        border-radius: 14px;
        background: #1a242f;
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.6);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ypv-modal .ypv-input,
      .ypv-modal .ypv-select {
        width: 100%;
      }
    `;
    document.head.appendChild(style);
  }

  function sanitizeCustomMovie(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    if (!id) return null;
    const source = raw.source === 'youtube' ? 'youtube' : raw.source === 'url' ? 'url' : '';
    if (!source) return null;
    const ytId = source === 'youtube' ? extractYouTubeId(raw.ytId || '') : undefined;
    if (source === 'youtube' && !ytId) return null;
    const mediaUrl = source === 'url' && isSafeHttpUrl(raw.mediaUrl) ? String(raw.mediaUrl).trim() : undefined;
    if (source === 'url' && !mediaUrl) return null;

    return {
      id,
      source,
      ytId,
      mediaUrl,
      thumbUrl: raw.thumbUrl && isSafeHttpUrl(raw.thumbUrl) ? String(raw.thumbUrl).trim() : ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : '追加映画',
      year: Math.min(2099, Math.max(1900, Number(raw.year) || 2026)),
      runtimeLabel: typeof raw.runtimeLabel === 'string' ? raw.runtimeLabel : source === 'youtube' ? 'YouTube配信' : 'Web映画',
      rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 8.3,
      age: typeof raw.age === 'string' ? raw.age : 'G',
      badges: Array.isArray(raw.badges) ? raw.badges.map(String) : ['HD'],
      prime: false,
      genre: GENRES.some((g) => g.id === raw.genre) ? raw.genre : 'drama',
      genreLabel: typeof raw.genreLabel === 'string' ? raw.genreLabel : '映画',
      director: typeof raw.director === 'string' ? raw.director : 'マイコレクション',
      posterGrad: 'linear-gradient(135deg, #0f172a, #1d4ed8)',
      emoji: '🎬',
      cast: [],
      synopsis: typeof raw.synopsis === 'string' ? raw.synopsis : '',
      chapters: [],
    };
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const watchlist = Array.isArray(raw?.watchlist)
      ? [...new Set(raw.watchlist.filter((x) => typeof x === 'string' && x.trim()))]
      : ['mv_neotokyo', 'mv_stardust'];

    const progress = {};
    if (raw?.progress && typeof raw.progress === 'object') {
      Object.entries(raw.progress).forEach(([k, v]) => {
        if (v && typeof v === 'object' && Number.isFinite(Number(v.sec)) && Number.isFinite(Number(v.dur))) {
          progress[k] = {
            movieId: k,
            sec: Math.max(0, Math.floor(Number(v.sec))),
            dur: Math.max(1, Math.floor(Number(v.dur))),
            updatedAt: Number(v.updatedAt) || Date.now(),
          };
        }
      });
    }

    const ratings = {};
    if (raw?.ratings && typeof raw.ratings === 'object') {
      Object.entries(raw.ratings).forEach(([k, v]) => {
        if (v && typeof v === 'object') {
          ratings[k] = {
            stars: Math.min(5, Math.max(0, Math.round(Number(v.stars) || 0))),
            review: typeof v.review === 'string' ? v.review.slice(0, 140) : '',
          };
        }
      });
    }

    const customMovies = Array.isArray(raw?.customMovies)
      ? raw.customMovies.map(sanitizeCustomMovie).filter(Boolean)
      : [];

    return { watchlist, progress, ratings, customMovies };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiPrime Video',
    description: 'Prime Video風の映画配信。3幕シネマ映像・X-Ray・予告編・字幕切替・ウォッチリスト対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor"/><path d="M7 18.5c3.5 1.8 6.5 1.8 10 0"/></svg>',
    accent: 'linear-gradient(135deg, #00a8e1, #1d4ed8)',
    width: 980,
    height: 640,
    minWidth: 620,
    minHeight: 460,
    order: 460,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      const sessionMovies = [];
      const objUrlMap = new Map(); // movieId -> blob URL

      let view = 'home'; // 'home' | 'movies' | 'watchlist' | 'library' | 'detail' | 'player'
      let activeMovieId = null;
      let activeGenre = 'all';
      let searchQ = '';
      let heroIdx = 0;
      let heroHovering = false;
      let xrayOpen = false;
      let lastXrayScene = '';
      let engine = null;
      let htmlVideo = null;
      let idleTimer = null;
      let flashTimer = null;
      let tickSaveCount = 0;
      let pickedFile = null;

      body.innerHTML = `
        <div class="ypv-app" tabindex="0">
          <header class="ypv-header">
            <button type="button" class="ypv-brand" id="ypv-logo">
              <span class="ypv-brand-prime">prime</span><span>video</span>
            </button>

            <nav class="ypv-nav" id="ypv-nav" aria-label="メインナビゲーション">
              <button type="button" class="ypv-nav-btn is-active" data-nav="home">ホーム</button>
              <button type="button" class="ypv-nav-btn" data-nav="movies">映画</button>
              <button type="button" class="ypv-nav-btn" data-nav="watchlist">ウォッチリスト</button>
              <button type="button" class="ypv-nav-btn" data-nav="library">マイライブラリ</button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <input type="search" class="ypv-input" id="ypv-q" placeholder="映画名・監督・キャスト検索..." aria-label="映画検索" style="width:185px" />
              <button type="button" class="ypv-btn is-prime" id="ypv-open-add">＋ 映画を追加</button>
            </div>
          </header>

          <main class="ypv-main" id="ypv-main"></main>

          <div class="ypv-modal-bg" id="ypv-modal-bg" role="dialog" aria-modal="true" aria-label="映画を追加" hidden>
            <div class="ypv-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14px">🎬 マイライブラリに映画を追加</strong>
                <button type="button" class="ypv-btn" id="ypv-m-close" aria-label="閉じる" style="padding:2px 8px">✕</button>
              </div>
              <input type="text" class="ypv-input" id="ypv-m-title" placeholder="映画タイトル" maxlength="60" />
              <input type="text" class="ypv-input" id="ypv-m-url" placeholder="YouTube予告編/映画URL または MP4直リンク" />
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
                <input type="text" class="ypv-input" id="ypv-m-dir" placeholder="監督名（任意）" maxlength="30" />
                <input type="number" class="ypv-input" id="ypv-m-year" value="2026" min="1920" max="2099" />
                <select class="ypv-select" id="ypv-m-genre">
                  <option value="scifi">SF</option>
                  <option value="action">アクション</option>
                  <option value="anime">アニメ映画</option>
                  <option value="thriller">スリラー</option>
                  <option value="mystery">ミステリー</option>
                  <option value="drama">ドラマ</option>
                </select>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <input type="file" id="ypv-m-file" accept="video/*" hidden />
                <button type="button" class="ypv-btn" id="ypv-m-pick">📂 ローカル映画ファイルを選ぶ</button>
                <span id="ypv-m-fname" style="font-size:10.5px;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:4px">
                <button type="button" class="ypv-btn" id="ypv-m-cancel">キャンセル</button>
                <button type="button" class="ypv-btn is-prime" id="ypv-m-save">追加して詳細へ</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ypv-app');
      const mainEl = body.querySelector('#ypv-main');
      const qInput = body.querySelector('#ypv-q');
      const modalBg = body.querySelector('#ypv-modal-bg');
      const fileIn = body.querySelector('#ypv-m-file');

      const persist = () => storageSet(STORAGE_KEY, store);

      function getAllMovies() {
        return [...sessionMovies, ...store.customMovies, ...SEED_MOVIES];
      }

      function findMovie(id) {
        return getAllMovies().find((m) => m.id === id) || null;
      }

      function destroyPlayer() {
        if (idleTimer) {
          clearTimeout(idleTimer);
          idleTimer = null;
        }
        if (flashTimer) {
          clearTimeout(flashTimer);
          flashTimer = null;
        }
        if (document.fullscreenElement && appRoot.contains(document.fullscreenElement)) {
          document.exitFullscreen?.().catch(() => {});
        }
        if (engine) {
          engine.destroy();
          engine = null;
        }
        if (htmlVideo) {
          htmlVideo.pause();
          htmlVideo = null;
        }
      }

      function updateNav() {
        body.querySelectorAll('#ypv-nav [data-nav]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.nav === view);
        });
      }

      function toggleWatchlist(movieId) {
        const idx = store.watchlist.indexOf(movieId);
        if (idx >= 0) store.watchlist.splice(idx, 1);
        else store.watchlist.unshift(movieId);
        persist();
        const inList = store.watchlist.includes(movieId);
        const m = findMovie(movieId);
        notifySafe(inList ? 'ウォッチリストに追加しました' : 'ウォッチリストから削除しました', m?.title || '');
        return inList;
      }

      function saveProgress(movieId, sec, dur) {
        if (!Number.isFinite(sec) || !Number.isFinite(dur) || dur <= 0) return;
        store.progress[movieId] = {
          movieId,
          sec: Math.floor(sec),
          dur: Math.max(1, Math.floor(dur)),
          updatedAt: Date.now(),
        };
        persist();
      }

      function renderMovieCard(m, opts = {}) {
        const prog = store.progress[m.id];
        const pct = prog && prog.dur > 0 ? Math.min(100, Math.round((prog.sec / prog.dur) * 100)) : 0;
        const myRate = store.ratings[m.id]?.stars || 0;
        const posterUrl = getMoviePosterUrl(m);

        return `
          <article class="ypv-card" data-open-detail="${esc(m.id)}" role="button" tabindex="0" aria-label="${esc(m.title)}">
            <div class="ypv-poster" style="background:${m.posterGrad}">
              ${
                posterUrl
                  ? `<img src="${esc(posterUrl)}" alt="" loading="lazy" />`
                  : `<span style="font-size:40px;filter:drop-shadow(0 8px 16px rgba(0,0,0,0.5))">${m.emoji || '🎬'}</span>`
              }
              <div class="ypv-poster-play" aria-hidden="true"><span class="ypv-poster-play-badge">▶</span></div>
              ${opts.rank ? `<span class="ypv-rank">${opts.rank}</span>` : ''}
              ${m.prime ? '<span class="ypv-prime-ribbon">✓ prime</span>' : ''}
              ${pct > 2 ? `<div class="ypv-prog"><div class="ypv-prog-fill" style="width:${pct}%"></div></div>` : ''}
            </div>
            <div class="ypv-card-body">
              <div class="ypv-card-title">${esc(m.title)}</div>
              <div class="ypv-card-meta">
                <span class="ypv-imdb">IMDb ${m.rating ? m.rating.toFixed(1) : '8.0'}</span>
                <span>${m.year || 2026}</span>
                <span>${esc(m.runtimeLabel || '')}</span>
                ${myRate ? `<span style="color:#f5c518">★${myRate}</span>` : ''}
              </div>
              <div style="font-size:10.5px;color:#94a3b8">${esc(m.genreLabel || '')}</div>
            </div>
          </article>
        `;
      }

      function buildHeroInnerHtml(hero, heroList) {
        const heroInWL = store.watchlist.includes(hero.id);
        const posterUrl = getMoviePosterUrl(hero);
        return `
          ${posterUrl ? `<img class="ypv-hero-bg" src="${esc(posterUrl)}" alt="" />` : ''}
          <div class="ypv-hero-scrim"></div>
          <div class="ypv-hero-content">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
              ${hero.prime ? '<span class="ypv-prime-tag">✓ プライム会員特典</span>' : ''}
              <span class="ypv-imdb">IMDb ${hero.rating.toFixed(1)}</span>
              <span class="ypv-spec-pill">${hero.year}</span>
              <span class="ypv-spec-pill">${esc(hero.runtimeLabel)}</span>
              ${(hero.badges || []).map((b) => `<span class="ypv-spec-pill">${esc(b)}</span>`).join('')}
            </div>
            <h1 style="margin:0;font-size:24px;font-weight:900;letter-spacing:-0.01em">${esc(hero.title)}</h1>
            <div style="font-size:11.5px;color:#e2e8f0;line-height:1.58;max-width:560px">${esc(hero.synopsis)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
              <button type="button" class="ypv-btn is-white" data-play-now="${esc(hero.id)}">▶ 今すぐ観る</button>
              <button type="button" class="ypv-btn" data-play-trailer="${esc(hero.id)}">🎬 予告編</button>
              <button type="button" class="ypv-btn" data-open-detail="${esc(hero.id)}">ℹ 詳細</button>
              <button type="button" class="ypv-btn" id="ypv-hero-wl" data-wl-id="${esc(hero.id)}">${
          heroInWL ? '✓ ウォッチリスト済' : '＋ ウォッチリスト'
        }</button>
            </div>
            <div class="ypv-dots" id="ypv-hero-dots">
              ${heroList
                .map(
                  (hm, i) =>
                    `<button type="button" class="ypv-dot${i === heroIdx % heroList.length ? ' is-active' : ''}" data-hidx="${i}" aria-label="${esc(
                      hm.title
                    )}" title="${esc(hm.title)}"></button>`
                )
                .join('')}
            </div>
          </div>
        `;
      }

      function bindHeroEvents(heroSection, heroList) {
        if (!heroSection) return;
        heroSection.querySelector('#ypv-hero-dots')?.addEventListener('click', (e) => {
          const d = e.target.closest('[data-hidx]');
          if (!d) return;
          heroIdx = Number(d.dataset.hidx);
          updateHeroInPlace(heroList);
        });
        heroSection.querySelector('#ypv-hero-wl')?.addEventListener('click', (e) => {
          e.stopPropagation();
          const inList = toggleWatchlist(e.currentTarget.dataset.wlId);
          e.currentTarget.textContent = inList ? '✓ ウォッチリスト済' : '＋ ウォッチリスト';
        });
      }

      function updateHeroInPlace(heroList = SEED_MOVIES.slice(0, 4)) {
        const heroSection = mainEl.querySelector('#ypv-hero-banner');
        if (!heroSection) return;
        const hero = heroList[heroIdx % heroList.length];
        heroSection.style.background = hero.posterGrad;
        heroSection.innerHTML = buildHeroInnerHtml(hero, heroList);
        bindHeroEvents(heroSection, heroList);
      }

      // ===== 1. ホーム =====
      function renderHome() {
        destroyPlayer();
        view = 'home';
        activeMovieId = null;
        updateNav();

        const all = getAllMovies();
        const q = searchQ.trim().toLowerCase();

        if (q) {
          const hits = all.filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              (m.enTitle || '').toLowerCase().includes(q) ||
              (m.director || '').toLowerCase().includes(q) ||
              (m.genreLabel || '').toLowerCase().includes(q) ||
              (m.cast || []).some((c) => c.actor.toLowerCase().includes(q) || c.role.toLowerCase().includes(q))
          );
          mainEl.innerHTML = `
            <section>
              <div class="ypv-sec-head"><div class="ypv-sec-title">🔍 「${esc(searchQ)}」の検索結果（${hits.length}件）</div></div>
              ${
                hits.length
                  ? `<div class="ypv-grid">${hits.map((m) => renderMovieCard(m)).join('')}</div>`
                  : '<div style="padding:40px;text-align:center;color:#94a3b8">該当する映画が見つかりませんでした。</div>'
              }
            </section>
          `;
          mainEl.scrollTop = 0;
          return;
        }

        const heroList = SEED_MOVIES.slice(0, 4);
        const hero = heroList[heroIdx % heroList.length];

        const continueList = Object.values(store.progress)
          .filter((p) => p.sec > 3 && p.sec < p.dur - 4)
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .map((p) => findMovie(p.movieId))
          .filter(Boolean);

        const primePicks = all.filter((m) => m.prime);
        const topMovies = [...all].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 6);

        mainEl.innerHTML = `
          <section class="ypv-hero" id="ypv-hero-banner" style="background:${hero.posterGrad}">
            ${buildHeroInnerHtml(hero, heroList)}
          </section>

          ${
            continueList.length
              ? `
            <section>
              <div class="ypv-sec-head"><div class="ypv-sec-title">⏯ 視聴を続ける</div></div>
              <div class="ypv-grid">${continueList.map((m) => renderMovieCard(m)).join('')}</div>
            </section>
          `
              : ''
          }

          <section>
            <div class="ypv-sec-head">
              <div class="ypv-sec-title"><span style="color:#00a8e1">Prime</span> 日本のTOP映画</div>
              <button type="button" class="ypv-btn" data-jump-nav="movies" style="padding:4px 10px">すべて見る ▸</button>
            </div>
            <div class="ypv-grid">${topMovies.map((m, i) => renderMovieCard(m, { rank: i + 1 })).join('')}</div>
          </section>

          <section>
            <div class="ypv-sec-head">
              <div class="ypv-sec-title">✨ プライム会員特典のおすすめ映画</div>
            </div>
            <div class="ypv-grid">${primePicks.map((m) => renderMovieCard(m)).join('')}</div>
          </section>
        `;

        const heroEl = mainEl.querySelector('#ypv-hero-banner');
        bindHeroEvents(heroEl, heroList);
        heroEl?.addEventListener('mouseenter', () => {
          heroHovering = true;
        });
        heroEl?.addEventListener('mouseleave', () => {
          heroHovering = false;
        });
        mainEl.scrollTop = 0;
      }

      // ===== 2. 映画一覧（ジャンル別） =====
      function renderMovies() {
        destroyPlayer();
        view = 'movies';
        activeMovieId = null;
        updateNav();

        const all = getAllMovies();
        const list = activeGenre === 'all' ? all : all.filter((m) => m.genre === activeGenre);

        mainEl.innerHTML = `
          <section>
            <div class="ypv-sec-head"><div class="ypv-sec-title">🎞️ 映画カタログ</div></div>
            <div class="ypv-chips" id="ypv-gchips">
              ${GENRES.map(
                (g) => `<button type="button" class="ypv-chip${activeGenre === g.id ? ' is-active' : ''}" data-genre="${g.id}">${esc(g.label)}</button>`
              ).join('')}
            </div>
          </section>
          <section>
            ${
              list.length
                ? `<div class="ypv-grid">${list.map((m) => renderMovieCard(m)).join('')}</div>`
                : '<div style="padding:40px;text-align:center;color:#94a3b8">このジャンルの映画はまだありません。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#ypv-gchips')?.addEventListener('click', (e) => {
          const c = e.target.closest('[data-genre]');
          if (!c) return;
          activeGenre = c.dataset.genre;
          renderMovies();
        });
        mainEl.scrollTop = 0;
      }

      // ===== 3. ウォッチリスト =====
      function renderWatchlist() {
        destroyPlayer();
        view = 'watchlist';
        activeMovieId = null;
        updateNav();

        const list = store.watchlist.map((id) => findMovie(id)).filter(Boolean);
        mainEl.innerHTML = `
          <section>
            <div class="ypv-sec-head"><div class="ypv-sec-title">🔖 ウォッチリスト（${list.length}作品）</div></div>
            ${
              list.length
                ? `<div class="ypv-grid">${list.map((m) => renderMovieCard(m)).join('')}</div>`
                : '<div style="padding:46px;text-align:center;color:#94a3b8">気になる映画の「＋ ウォッチリスト」を押すとここに保存されます。</div>'
            }
          </section>
        `;
        mainEl.scrollTop = 0;
      }

      // ===== 4. マイライブラリ（追加した映画） =====
      function renderLibrary() {
        destroyPlayer();
        view = 'library';
        activeMovieId = null;
        updateNav();

        const list = [...sessionMovies, ...store.customMovies];
        mainEl.innerHTML = `
          <section>
            <div class="ypv-sec-head">
              <div class="ypv-sec-title">📂 マイライブラリ（追加した映画 ${list.length}作品）</div>
              <button type="button" class="ypv-btn is-prime" id="ypv-lib-add">＋ 映画を追加</button>
            </div>
            ${
              list.length
                ? `<div class="ypv-grid">${list.map((m) => renderMovieCard(m)).join('')}</div>`
                : '<div style="padding:46px;text-align:center;color:#94a3b8">PC内のMP4/WebMファイルやYouTubeの映画URLを追加して、自分だけのシアターを作れます。</div>'
            }
          </section>
        `;
        mainEl.querySelector('#ypv-lib-add')?.addEventListener('click', openAddModal);
        mainEl.scrollTop = 0;
      }

      // ===== 5. 映画詳細ページ =====
      function openDetail(movieId) {
        const m = findMovie(movieId);
        if (!m) return;
        destroyPlayer();
        view = 'detail';
        activeMovieId = m.id;
        updateNav();

        const inWL = store.watchlist.includes(m.id);
        const prog = store.progress[m.id];
        const hasResume = prog && prog.sec > 3 && prog.sec < prog.dur - 4;
        const myRating = store.ratings[m.id] || { stars: 0, review: '' };
        const related = getAllMovies().filter((x) => x.id !== m.id).slice(0, 4);
        const isRemovable = store.customMovies.some((x) => x.id === m.id) || sessionMovies.some((x) => x.id === m.id);
        const posterUrl = getMoviePosterUrl(m);

        mainEl.innerHTML = `
          <div><button type="button" class="ypv-btn" id="ypv-det-back">← ホームへ戻る</button></div>

          <section class="ypv-hero" style="background:${m.posterGrad}">
            ${posterUrl ? `<img class="ypv-hero-bg" src="${esc(posterUrl)}" alt="" />` : ''}
            <div class="ypv-hero-scrim"></div>
            <div class="ypv-hero-content">
              <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">
                ${m.prime ? '<span class="ypv-prime-tag">✓ プライム会員特典</span>' : `<span style="font-size:11px;color:#fbbf24;font-weight:800">${esc(m.rentPrice || 'マイライブラリ')}</span>`}
                <span class="ypv-imdb">IMDb ${(m.rating || 8.0).toFixed(1)}</span>
                <span class="ypv-spec-pill">${m.year || 2026}</span>
                <span class="ypv-spec-pill">${esc(m.runtimeLabel || '')}</span>
                <span class="ypv-spec-pill">${esc(m.age || 'G')}</span>
                ${(m.badges || []).map((b) => `<span class="ypv-spec-pill">${esc(b)}</span>`).join('')}
              </div>

              <h1 style="margin:0;font-size:24px;font-weight:900">${esc(m.title)}</h1>
              ${m.enTitle ? `<div style="font-size:11px;letter-spacing:0.12em;color:#cbd5e1;font-weight:700">${esc(m.enTitle)}</div>` : ''}
              <div style="font-size:12px;color:#e2e8f0;line-height:1.6;max-width:580px">${esc(m.synopsis || '')}</div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                <button type="button" class="ypv-btn is-white" id="ypv-det-play">${
          hasResume ? `▶ 続きから再生（${formatSec(prog.sec)}〜）` : '▶ 本編を再生'
        }</button>
                ${
                  !m.source || m.source === 'demo'
                    ? '<button type="button" class="ypv-btn" id="ypv-det-trailer">🎬 予告編を観る</button>'
                    : ''
                }
                <button type="button" class="ypv-btn" id="ypv-det-wl">${inWL ? '✓ ウォッチリスト済' : '＋ ウォッチリスト'}</button>
                ${isRemovable ? '<button type="button" class="ypv-btn" id="ypv-det-del" style="color:#f87171">🗑 削除</button>' : ''}
              </div>
            </div>
          </section>

          <div class="ypv-detail-grid">
            <div style="display:flex;flex-direction:column;gap:14px">
              <section class="ypv-panel">
                <strong style="font-size:13px">🎬 作品情報・キャスト</strong>
                <div style="font-size:11.5px;color:#cbd5e1"><strong>監督：</strong>${esc(m.director || '—')} ｜ <strong>ジャンル：</strong>${esc(
          m.genreLabel || '—'
        )}</div>
                ${
                  m.cast?.length
                    ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin-top:4px">
                        ${m.cast
                          .map(
                            (c) => `
                          <div style="padding:8px 10px;border-radius:9px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08)">
                            <div style="font-weight:800;font-size:12px">${esc(c.actor)}</div>
                            <div style="font-size:10.5px;color:#94a3b8">${esc(c.role)}</div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </section>

              <section class="ypv-panel">
                <strong style="font-size:13px">⭐ マイ評価＆感想メモ</strong>
                <div class="ypv-stars" id="ypv-stars">
                  ${[1, 2, 3, 4, 5]
                    .map((n) => `<button type="button" class="ypv-star${n <= myRating.stars ? ' is-on' : ''}" data-star="${n}" aria-label="${n}つ星">★</button>`)
                    .join('')}
                </div>
                <div style="display:flex;gap:7px">
                  <input type="text" class="ypv-input" id="ypv-rev-in" style="flex:1" value="${esc(
          myRating.review || ''
        )}" placeholder="観た感想をひとことメモ..." maxlength="140" />
                  <button type="button" class="ypv-btn is-prime" id="ypv-rev-save">保存</button>
                </div>
              </section>
            </div>

            <aside class="ypv-panel">
              <strong style="font-size:13px">📑 チャプターから再生</strong>
              ${
                m.chapters?.length
                  ? m.chapters
                      .map(
                        (ch) => `
                      <button type="button" class="ypv-chap-btn" data-chap-sec="${ch.start}">
                        <span style="font-weight:800;font-size:11.5px">${esc(ch.title)}</span>
                        <span class="ypv-mono" style="font-size:10.5px;color:#38bdf8">${formatSec(ch.start)}</span>
                      </button>
                    `
                      )
                      .join('')
                  : '<div style="font-size:11px;color:#94a3b8">チャプター情報はありません。</div>'
              }
              <div style="font-size:10.5px;color:#94a3b8;margin-top:4px;line-height:1.45">
                💡 再生中に左上の <strong>X-Ray</strong>（または X キー）を開くと、そのシーンの登場キャスト・使用楽曲・撮影トリビアを確認できます。
              </div>
            </aside>
          </div>

          <section>
            <div class="ypv-sec-head"><div class="ypv-sec-title">🍿 この映画を観た人におすすめ</div></div>
            <div class="ypv-grid">${related.map((rm) => renderMovieCard(rm)).join('')}</div>
          </section>
        `;

        mainEl.scrollTop = 0;

        mainEl.querySelector('#ypv-det-back').addEventListener('click', renderHome);
        mainEl.querySelector('#ypv-det-play').addEventListener('click', () => openPlayer(m.id, hasResume ? prog.sec : 0, false));
        mainEl.querySelector('#ypv-det-trailer')?.addEventListener('click', () => openPlayer(m.id, 0, true));
        mainEl.querySelector('#ypv-det-wl').addEventListener('click', (e) => {
          const nowIn = toggleWatchlist(m.id);
          e.currentTarget.textContent = nowIn ? '✓ ウォッチリスト済' : '＋ ウォッチリスト';
        });

        mainEl.querySelector('#ypv-det-del')?.addEventListener('click', () => {
          if (!window.confirm(`「${m.title}」をライブラリから削除しますか？`)) return;
          store.customMovies = store.customMovies.filter((x) => x.id !== m.id);
          const idx = sessionMovies.findIndex((x) => x.id === m.id);
          if (idx >= 0) sessionMovies.splice(idx, 1);
          const objUrl = objUrlMap.get(m.id);
          if (objUrl) {
            URL.revokeObjectURL(objUrl);
            objUrlMap.delete(m.id);
          }
          store.watchlist = store.watchlist.filter((x) => x !== m.id);
          delete store.progress[m.id];
          delete store.ratings[m.id];
          persist();
          notifySafe('ライブラリから削除しました', m.title);
          renderHome();
        });

        mainEl.querySelectorAll('[data-chap-sec]').forEach((btn) => {
          btn.addEventListener('click', () => openPlayer(m.id, Number(btn.dataset.chapSec), false));
        });

        mainEl.querySelector('#ypv-stars').addEventListener('click', (e) => {
          const s = e.target.closest('[data-star]');
          if (!s) return;
          const val = Number(s.dataset.star);
          store.ratings[m.id] = { stars: val, review: mainEl.querySelector('#ypv-rev-in').value.trim() };
          persist();
          mainEl.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.star) <= val));
          notifySafe(`★${val} で評価しました`, m.title);
        });

        mainEl.querySelector('#ypv-rev-save').addEventListener('click', () => {
          const curStars = store.ratings[m.id]?.stars || 5;
          store.ratings[m.id] = { stars: curStars, review: mainEl.querySelector('#ypv-rev-in').value.trim() };
          persist();
          notifySafe('感想メモを保存しました', m.title);
        });
      }

      // ===== 6. シアタープレイヤー画面（HD映像・自動隠れHUD・X-Ray・全画面対応） =====
      function openPlayer(movieId, startSec = 0, isTrailer = false) {
        const m = findMovie(movieId);
        if (!m) return;
        destroyPlayer();
        view = 'player';
        activeMovieId = m.id;
        updateNav();
        xrayOpen = false;
        lastXrayScene = '';

        const isDemo = !m.source || m.source === 'demo';
        const dur = isTrailer ? 18 : m.duration || 84;
        const nextMovie = SEED_MOVIES.find((x) => x.id !== m.id) || SEED_MOVIES[0];

        const chapTicksHtml =
          isDemo && !isTrailer && m.chapters?.length
            ? m.chapters
                .filter((ch) => ch.start > 0 && ch.start < dur)
                .map((ch) => `<span class="ypv-chap-tick" style="left:${((ch.start / dur) * 100).toFixed(2)}%" title="${esc(ch.title)}"></span>`)
                .join('')
            : '';

        let stageHtml = '';
        if (m.source === 'youtube') {
          stageHtml = `
            <iframe
              src="https://www.youtube.com/embed/${esc(m.ytId)}?autoplay=1&rel=0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>
          `;
        } else if (m.source === 'local' || m.source === 'url') {
          stageHtml = `<video id="ypv-html-vid" src="${esc(m.mediaUrl)}" controls autoplay playsinline></video>`;
        } else {
          stageHtml = `
            <canvas id="ypv-canvas" width="1280" height="720" style="cursor:pointer"></canvas>
            <div class="ypv-center-flash" id="ypv-flash" aria-hidden="true">▶</div>
            <button type="button" class="ypv-xray-btn" id="ypv-xray-toggle">X-Ray</button>
            <div class="ypv-xray-panel" id="ypv-xray-panel" hidden></div>

            <div class="ypv-end-overlay" id="ypv-end-overlay" hidden>
              <div style="font-size:11px;font-weight:800;color:#38bdf8;letter-spacing:0.08em">${isTrailer ? 'TRAILER ENDED' : 'UP NEXT'}</div>
              <strong style="font-size:20px">${esc(m.title)}</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px">
                <button type="button" class="ypv-btn" id="ypv-end-replay">↺ もう一度観る</button>
                ${
                  isTrailer
                    ? '<button type="button" class="ypv-btn is-prime" id="ypv-end-main">▶ 本編を再生</button>'
                    : `<button type="button" class="ypv-btn is-prime" id="ypv-end-next">▶ 次のおすすめ：${esc(nextMovie.title)}</button>`
                }
              </div>
            </div>

            <div class="ypv-controls" id="ypv-controls">
              <div class="ypv-seek-wrap" id="ypv-seek-wrap">
                <div class="ypv-seek-tip ypv-mono" id="ypv-seek-tip" hidden>0:00</div>
                <input type="range" class="ypv-seek" id="ypv-seek" min="0" max="${dur}" step="0.1" value="${startSec}" aria-label="再生位置" />
                ${chapTicksHtml}
              </div>
              <div class="ypv-ctrl-row">
                <button type="button" class="ypv-cbtn" id="ypv-play">⏸ 一時停止</button>
                <button type="button" class="ypv-cbtn" id="ypv-back10">↺ 10秒</button>
                <button type="button" class="ypv-cbtn" id="ypv-fwd10">↻ 10秒</button>
                <button type="button" class="ypv-cbtn" id="ypv-mute" aria-label="ミュート切替">🔊</button>
                <input type="range" class="ypv-vol-sl" id="ypv-vol" min="0" max="1" step="0.05" value="0.65" aria-label="音量" />
                <span class="ypv-mono" id="ypv-time" style="font-size:11px">${formatSec(startSec)} / ${formatSec(dur)}</span>

                <div style="margin-left:auto;display:flex;gap:5px;align-items:center">
                  <select class="ypv-cbtn" id="ypv-sub" aria-label="字幕" style="background:#0f171e">
                    <option value="ja" selected>字幕：日本語</option>
                    <option value="en">Sub: English</option>
                    <option value="off">字幕：OFF</option>
                  </select>
                  <select class="ypv-cbtn" id="ypv-rate" aria-label="再生速度" style="background:#0f171e">
                    <option value="0.75">0.75x</option>
                    <option value="1" selected>1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2">2.0x</option>
                  </select>
                  <button type="button" class="ypv-cbtn" id="ypv-fs" title="フルスクリーン (F)">⛶</button>
                </div>
              </div>
            </div>
          `;
        }

        mainEl.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <button type="button" class="ypv-btn" id="ypv-pl-back">← 作品詳細へ戻る</button>
              <strong style="font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.title)}</strong>
              ${isTrailer ? '<span class="ypv-spec-pill" style="border-color:#00a8e1;color:#38bdf8">公式予告編</span>' : ''}
            </div>
            <div style="display:flex;gap:6px">
              ${
                isDemo && isTrailer
                  ? '<button type="button" class="ypv-btn is-prime" id="ypv-to-main">▶ 本編を観る</button>'
                  : ''
              }
            </div>
          </div>

          <div class="ypv-player-box" id="ypv-player-box">${stageHtml}</div>

          ${
            isDemo && m.chapters?.length && !isTrailer
              ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <span style="font-size:11px;font-weight:800;color:#94a3b8">チャプター：</span>
              ${m.chapters
                .map(
                  (ch) =>
                    `<button type="button" class="ypv-btn" data-seek-chap="${ch.start}" style="padding:4px 10px;font-size:11px">${esc(
                      ch.title
                    )} (${formatSec(ch.start)})</button>`
                )
                .join('')}
            </div>
          `
              : ''
          }
        `;

        mainEl.scrollTop = 0;

        mainEl.querySelector('#ypv-pl-back').addEventListener('click', () => {
          if (engine && !isTrailer) saveProgress(m.id, engine.currentTime, engine.duration);
          if (htmlVideo && htmlVideo.duration) saveProgress(m.id, htmlVideo.currentTime, htmlVideo.duration);
          openDetail(m.id);
        });
        mainEl.querySelector('#ypv-to-main')?.addEventListener('click', () => openPlayer(m.id, 0, false));

        const playerBox = mainEl.querySelector('#ypv-player-box');

        if (isDemo) {
          const cv = mainEl.querySelector('#ypv-canvas');
          const flashEl = mainEl.querySelector('#ypv-flash');
          const endOverlay = mainEl.querySelector('#ypv-end-overlay');
          const seekWrap = mainEl.querySelector('#ypv-seek-wrap');
          const seekTip = mainEl.querySelector('#ypv-seek-tip');
          const seekEl = mainEl.querySelector('#ypv-seek');
          const timeEl = mainEl.querySelector('#ypv-time');
          const playBtn = mainEl.querySelector('#ypv-play');
          const muteBtn = mainEl.querySelector('#ypv-mute');
          const volEl = mainEl.querySelector('#ypv-vol');
          const fsBtn = mainEl.querySelector('#ypv-fs');
          const xrayBtn = mainEl.querySelector('#ypv-xray-toggle');
          const xrayPanel = mainEl.querySelector('#ypv-xray-panel');
          const controlsEl = mainEl.querySelector('#ypv-controls');

          let hoveringControls = false;

          function showCenterFlash(icon) {
            flashEl.textContent = icon;
            flashEl.classList.add('is-show');
            clearTimeout(flashTimer);
            flashTimer = setTimeout(() => flashEl.classList.remove('is-show'), 420);
          }

          function bumpControls() {
            playerBox.classList.remove('is-idle');
            engine?.setControlsVisible(true);
            clearTimeout(idleTimer);
            if (engine?.playing && !hoveringControls && !xrayOpen && endOverlay.hidden) {
              idleTimer = setTimeout(() => {
                if (engine?.playing && !hoveringControls && !xrayOpen && endOverlay.hidden) {
                  playerBox.classList.add('is-idle');
                  engine?.setControlsVisible(false);
                }
              }, 2600);
            }
          }

          playerBox.addEventListener('mousemove', bumpControls);
          playerBox.addEventListener('mouseleave', () => {
            hoveringControls = false;
            if (engine?.playing && !xrayOpen && endOverlay.hidden) {
              playerBox.classList.add('is-idle');
              engine?.setControlsVisible(false);
            }
          });
          controlsEl.addEventListener('mouseenter', () => {
            hoveringControls = true;
            bumpControls();
          });
          controlsEl.addEventListener('mouseleave', () => {
            hoveringControls = false;
            bumpControls();
          });

          function updateXray(curSec) {
            if (!xrayOpen) return;
            const list = m.xray || [];
            const found = list.find((x) => curSec >= x.start && curSec <= x.end) || list[0];
            if (!found || found.sceneTitle === lastXrayScene) return;
            lastXrayScene = found.sceneTitle;
            xrayPanel.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <span style="font-size:10.5px;font-weight:900;color:#00a8e1;letter-spacing:0.06em">X-RAY ・ このシーンの情報</span>
                <span style="font-size:10px;color:#94a3b8">${esc(found.sceneTitle)}</span>
              </div>
              <div>
                <div style="font-size:10px;color:#94a3b8;font-weight:800;margin-bottom:3px">出演キャスト</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px">
                  ${found.cast
                    .map(
                      (c) =>
                        `<span style="padding:3px 8px;border-radius:6px;background:rgba(255,255,255,0.1);font-size:11px;font-weight:700">${esc(
                          c
                        )}</span>`
                    )
                    .join('')}
                </div>
              </div>
              <div>
                <div style="font-size:10px;color:#94a3b8;font-weight:800;margin-bottom:2px">🎵 使用楽曲</div>
                <div style="font-size:11.5px;font-weight:700;color:#e2e8f0">${esc(found.track)}</div>
              </div>
              <div>
                <div style="font-size:10px;color:#94a3b8;font-weight:800;margin-bottom:2px">💡 撮影トリビア</div>
                <div style="font-size:11px;line-height:1.5;color:#cbd5e1">${esc(found.trivia)}</div>
              </div>
            `;
          }

          xrayBtn.addEventListener('click', () => {
            xrayOpen = !xrayOpen;
            xrayBtn.classList.toggle('is-open', xrayOpen);
            xrayPanel.hidden = !xrayOpen;
            lastXrayScene = '';
            if (xrayOpen && engine) updateXray(engine.currentTime);
            bumpControls();
          });

          engine = new CinemaPlayerEngine(
            cv,
            (cur, total) => {
              seekEl.value = String(cur);
              timeEl.textContent = `${formatSec(cur)} / ${formatSec(total)}`;
              updateXray(cur);
              if (!isTrailer) {
                tickSaveCount++;
                if (tickSaveCount % 45 === 0) saveProgress(m.id, cur, total);
              }
            },
            () => {
              playBtn.textContent = '▶ 再生';
              endOverlay.hidden = false;
              bumpControls();
              if (!isTrailer) saveProgress(m.id, dur, dur);
              notifySafe(isTrailer ? '予告編が終了しました' : '映画の再生が終了しました', m.title);
            }
          );

          engine.load(m, startSec, isTrailer);
          engine.play();
          bumpControls();

          const togglePlay = () => {
            if (!engine) return;
            endOverlay.hidden = true;
            if (engine.playing) {
              engine.pause();
              playBtn.textContent = '▶ 再生';
              showCenterFlash('⏸');
              if (!isTrailer) saveProgress(m.id, engine.currentTime, engine.duration);
            } else {
              engine.play();
              playBtn.textContent = '⏸ 一時停止';
              showCenterFlash('▶');
            }
            bumpControls();
          };

          const toggleFs = () => {
            if (document.fullscreenElement === playerBox) {
              document.exitFullscreen?.().catch(() => {});
            } else {
              playerBox.requestFullscreen?.().catch(() => {});
            }
          };

          playBtn.addEventListener('click', togglePlay);
          cv.addEventListener('click', togglePlay);
          cv.addEventListener('dblclick', (e) => {
            e.preventDefault();
            toggleFs();
          });
          fsBtn.addEventListener('click', toggleFs);

          mainEl.querySelector('#ypv-end-replay')?.addEventListener('click', () => {
            endOverlay.hidden = true;
            engine?.seek(0);
            engine?.play();
            playBtn.textContent = '⏸ 一時停止';
            bumpControls();
          });
          mainEl.querySelector('#ypv-end-main')?.addEventListener('click', () => openPlayer(m.id, 0, false));
          mainEl.querySelector('#ypv-end-next')?.addEventListener('click', () => openPlayer(nextMovie.id, 0, false));

          mainEl.querySelector('#ypv-back10').addEventListener('click', () => {
            endOverlay.hidden = true;
            engine?.seek(engine.currentTime - 10);
            showCenterFlash('↺');
            bumpControls();
          });
          mainEl.querySelector('#ypv-fwd10').addEventListener('click', () => {
            endOverlay.hidden = true;
            engine?.seek(engine.currentTime + 10);
            showCenterFlash('↻');
            bumpControls();
          });
          seekEl.addEventListener('input', () => {
            endOverlay.hidden = true;
            engine?.seek(Number(seekEl.value));
            bumpControls();
          });
          seekWrap.addEventListener('mousemove', (e) => {
            const rect = seekWrap.getBoundingClientRect();
            const ratio = clamp01((e.clientX - rect.left) / Math.max(1, rect.width));
            const previewSec = ratio * dur;
            const ch = !isTrailer ? [...(m.chapters || [])].reverse().find((c) => previewSec >= c.start) : null;
            seekTip.textContent = ch ? `${formatSec(previewSec)} ・ ${ch.title}` : formatSec(previewSec);
            seekTip.style.left = `${(ratio * 100).toFixed(1)}%`;
            seekTip.hidden = false;
          });
          seekWrap.addEventListener('mouseleave', () => {
            seekTip.hidden = true;
          });

          muteBtn.addEventListener('click', () => {
            if (!engine) return;
            engine.setMuted(!engine.muted);
            muteBtn.textContent = engine.muted || engine.volume === 0 ? '🔇' : '🔊';
          });
          volEl.addEventListener('input', () => {
            if (!engine) return;
            const v = Number(volEl.value);
            engine.setVolume(v);
            if (v > 0 && engine.muted) engine.setMuted(false);
            muteBtn.textContent = engine.muted || v === 0 ? '🔇' : '🔊';
          });
          mainEl.querySelector('#ypv-sub').addEventListener('change', (e) => engine?.setSubLang(e.target.value));
          mainEl.querySelector('#ypv-rate').addEventListener('change', (e) => engine?.setRate(Number(e.target.value)));

          mainEl.querySelectorAll('[data-seek-chap]').forEach((b) => {
            b.addEventListener('click', () => {
              endOverlay.hidden = true;
              engine?.seek(Number(b.dataset.seekChap));
              if (!engine.playing) {
                engine.play();
                playBtn.textContent = '⏸ 一時停止';
              }
              bumpControls();
            });
          });
        } else if (m.source === 'local' || m.source === 'url') {
          htmlVideo = mainEl.querySelector('#ypv-html-vid');
          if (htmlVideo) {
            let lastSaved = 0;
            htmlVideo.addEventListener('loadedmetadata', () => {
              if (startSec > 2 && htmlVideo.duration && startSec < htmlVideo.duration - 2) {
                htmlVideo.currentTime = startSec;
              }
            });
            htmlVideo.addEventListener('timeupdate', () => {
              if (!htmlVideo.duration) return;
              const now = Date.now();
              if (now - lastSaved > 3000) {
                lastSaved = now;
                saveProgress(m.id, htmlVideo.currentTime, htmlVideo.duration);
              }
            });
            htmlVideo.addEventListener('pause', () => {
              if (htmlVideo.duration) saveProgress(m.id, htmlVideo.currentTime, htmlVideo.duration);
            });
            htmlVideo.addEventListener('ended', () => {
              if (htmlVideo.duration) saveProgress(m.id, htmlVideo.duration, htmlVideo.duration);
              notifySafe('映画の再生が終了しました', m.title);
            });
            htmlVideo.addEventListener('error', () => {
              notifySafe('動画を再生できませんでした', '対応形式またはURLのアクセス制限を確認してください');
            });
          }
        }
      }

      // ===== 映画追加モーダル =====
      function openAddModal() {
        modalBg.hidden = false;
        pickedFile = null;
        body.querySelector('#ypv-m-title').value = '';
        body.querySelector('#ypv-m-url').value = '';
        body.querySelector('#ypv-m-dir').value = '';
        body.querySelector('#ypv-m-fname').textContent = '';
        body.querySelector('#ypv-m-title').focus();
      }

      function closeAddModal() {
        modalBg.hidden = true;
        pickedFile = null;
        appRoot.focus();
      }

      body.querySelector('#ypv-open-add').addEventListener('click', openAddModal);
      body.querySelector('#ypv-m-close').addEventListener('click', closeAddModal);
      body.querySelector('#ypv-m-cancel').addEventListener('click', closeAddModal);
      modalBg.addEventListener('click', (e) => {
        if (e.target === modalBg) closeAddModal();
      });
      body.querySelector('#ypv-m-pick').addEventListener('click', () => fileIn.click());

      fileIn.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        fileIn.value = '';
        if (!f) return;
        pickedFile = f;
        body.querySelector('#ypv-m-fname').textContent = f.name;
        const tEl = body.querySelector('#ypv-m-title');
        if (!tEl.value.trim()) tEl.value = f.name.replace(/\.[^.]+$/, '');
      });

      body.querySelector('#ypv-m-save').addEventListener('click', () => {
        const title = body.querySelector('#ypv-m-title').value.trim();
        const url = body.querySelector('#ypv-m-url').value.trim();
        const director = body.querySelector('#ypv-m-dir').value.trim() || 'マイコレクション';
        const year = Math.min(2099, Math.max(1920, Number(body.querySelector('#ypv-m-year').value) || 2026));
        const genre = body.querySelector('#ypv-m-genre').value;
        const genreLabel = GENRES.find((g) => g.id === genre)?.label || '映画';

        if (!pickedFile && !url) {
          notifySafe('URLまたは動画ファイルを選択してください');
          return;
        }

        const id = `mv_usr_${Date.now().toString(36)}`;
        let movieObj;

        if (pickedFile) {
          const objUrl = URL.createObjectURL(pickedFile);
          objUrlMap.set(id, objUrl);
          movieObj = {
            id,
            source: 'local',
            mediaUrl: objUrl,
            title: title || pickedFile.name,
            year,
            runtimeLabel: 'ローカル映画',
            rating: 8.5,
            age: 'G',
            badges: ['LOCAL', 'HD'],
            prime: false,
            genre,
            genreLabel,
            director,
            posterGrad: 'linear-gradient(135deg, #0f172a, #0284c7)',
            emoji: '🎞️',
            cast: [],
            synopsis: `ローカルファイル: ${pickedFile.name}`,
            chapters: [],
          };
          sessionMovies.unshift(movieObj);
        } else {
          const ytId = extractYouTubeId(url);
          if (!ytId && !isSafeHttpUrl(url)) {
            notifySafe('有効なURLを入力してください', 'YouTube URL または https:// で始まる動画URLに対応しています');
            return;
          }
          movieObj = {
            id,
            source: ytId ? 'youtube' : 'url',
            ytId: ytId || undefined,
            mediaUrl: ytId ? undefined : url,
            thumbUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
            title: title || (ytId ? `映画 (${ytId})` : '追加映画'),
            year,
            runtimeLabel: ytId ? 'YouTube配信' : 'Web映画',
            rating: 8.3,
            age: 'G',
            badges: ['HD'],
            prime: false,
            genre,
            genreLabel,
            director,
            posterGrad: 'linear-gradient(135deg, #0f172a, #1d4ed8)',
            emoji: '🎬',
            cast: [],
            synopsis: `追加元URL: ${url}`,
            chapters: [],
          };
          store.customMovies.unshift(movieObj);
          persist();
        }

        closeAddModal();
        openDetail(movieObj.id);
      });

      // ===== 共通ナビ＆イベント委譲 =====
      const goNav = (target) => {
        if (target === 'home') renderHome();
        else if (target === 'movies') renderMovies();
        else if (target === 'watchlist') renderWatchlist();
        else if (target === 'library') renderLibrary();
      };

      body.querySelector('#ypv-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        renderHome();
      });

      body.querySelector('#ypv-nav').addEventListener('click', (e) => {
        const b = e.target.closest('[data-nav]');
        if (!b) return;
        searchQ = '';
        qInput.value = '';
        goNav(b.dataset.nav);
      });

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        renderHome();
      });

      mainEl.addEventListener('click', (e) => {
        const jump = e.target.closest('[data-jump-nav]');
        if (jump) {
          goNav(jump.dataset.jumpNav);
          return;
        }
        const playNow = e.target.closest('[data-play-now]');
        if (playNow) {
          const mid = playNow.dataset.playNow;
          const p = store.progress[mid];
          const resume = p && p.sec > 3 && p.sec < p.dur - 4 ? p.sec : 0;
          openPlayer(mid, resume, false);
          return;
        }
        const playTr = e.target.closest('[data-play-trailer]');
        if (playTr) {
          openPlayer(playTr.dataset.playTrailer, 0, true);
          return;
        }
        const det = e.target.closest('[data-open-detail]');
        if (det) {
          openDetail(det.dataset.openDetail);
        }
      });

      mainEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.ypv-card[data-open-detail]');
        if (!card) return;
        e.preventDefault();
        openDetail(card.dataset.openDetail);
      });

      appRoot.addEventListener('keydown', (e) => {
        if (!modalBg.hidden && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeAddModal();
          return;
        }

        if (view !== 'player' || e.target?.matches?.('input, select, textarea')) return;

        const key = e.key.toLowerCase();
        if (e.key === 'Escape') {
          if (xrayOpen) {
            e.preventDefault();
            e.stopPropagation();
            mainEl.querySelector('#ypv-xray-toggle')?.click();
          } else if (activeMovieId && !document.fullscreenElement) {
            e.preventDefault();
            e.stopPropagation();
            mainEl.querySelector('#ypv-pl-back')?.click();
          }
          return;
        }

        if (engine) {
          if (e.key === ' ' || key === 'k') {
            e.preventDefault();
            mainEl.querySelector('#ypv-play')?.click();
          } else if (key === 'x') {
            e.preventDefault();
            mainEl.querySelector('#ypv-xray-toggle')?.click();
          } else if (key === 'm') {
            e.preventDefault();
            mainEl.querySelector('#ypv-mute')?.click();
          } else if (key === 'f') {
            e.preventDefault();
            mainEl.querySelector('#ypv-fs')?.click();
          } else if (key === 'c') {
            e.preventDefault();
            const subSel = mainEl.querySelector('#ypv-sub');
            if (subSel) {
              const order = ['ja', 'en', 'off'];
              const next = order[(order.indexOf(subSel.value) + 1) % order.length];
              subSel.value = next;
              engine.setSubLang(next);
            }
          } else if (e.key === 'ArrowLeft' || key === 'j') {
            e.preventDefault();
            mainEl.querySelector('#ypv-back10')?.click();
          } else if (e.key === 'ArrowRight' || key === 'l') {
            e.preventDefault();
            mainEl.querySelector('#ypv-fwd10')?.click();
          }
        } else if (htmlVideo) {
          if (e.key === ' ' || key === 'k') {
            e.preventDefault();
            if (htmlVideo.paused) htmlVideo.play().catch(() => {});
            else htmlVideo.pause();
          } else if (e.key === 'ArrowLeft' || key === 'j') {
            e.preventDefault();
            htmlVideo.currentTime = Math.max(0, htmlVideo.currentTime - 10);
          } else if (e.key === 'ArrowRight' || key === 'l') {
            e.preventDefault();
            htmlVideo.currentTime = Math.min(htmlVideo.duration || 0, htmlVideo.currentTime + 10);
          } else if (key === 'm') {
            e.preventDefault();
            htmlVideo.muted = !htmlVideo.muted;
          }
        }
      });

      // ホーム表示中のみヒーローバナーを8秒ごとにインプレース切替（スクロール維持・ホバー中停止）
      const heroTimer = setInterval(() => {
        if (view === 'home' && !searchQ.trim() && !heroHovering && modalBg.hidden) {
          heroIdx = (heroIdx + 1) % 4;
          updateHeroInPlace();
        }
      }, 8000);

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          clearInterval(heroTimer);
          destroyPlayer();
          objUrlMap.forEach((u) => URL.revokeObjectURL(u));
          objUrlMap.clear();
        });
      }

      renderHome();
    },
  });
})();