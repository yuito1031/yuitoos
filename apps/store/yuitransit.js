/* ===== YuitoOS Store App: YuiTransit (Nationwide Transit, Commuter Pass & Station Maps) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuitransit';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuitransit_app_data';

  // =========================================================================
  // 1. 全国駅・事業者・路線ネットワークデータ（56駅 / 40路線）
  // =========================================================================
  const AREAS = [
    { id: 'all', label: '全国すべて' },
    { id: 'shinkansen', label: '新幹線' },
    { id: 'hokkaido_tohoku', label: '北海道・東北' },
    { id: 'kanto', label: '関東' },
    { id: 'chubu', label: '中部・北陸' },
    { id: 'kansai', label: '関西' },
    { id: 'chugoku_shikoku', label: '中国・四国' },
    { id: 'kyushu', label: '九州' },
  ];

  const STATIONS = [
    // 北海道・東北
    { id: 'sapporo', name: '札幌', kana: 'さっぽろ', romaji: 'sapporo', area: '北海道', region: 'hokkaido_tohoku' },
    { id: 'odori', name: '大通', kana: 'おおどおり', romaji: 'odori', area: '北海道', region: 'hokkaido_tohoku' },
    { id: 'shinchitose', name: '新千歳空港', kana: 'しんちとせくうこう', romaji: 'shinchitose', area: '北海道', region: 'hokkaido_tohoku' },
    { id: 'hakodate', name: '函館', kana: 'はこだて', romaji: 'hakodate', area: '北海道', region: 'hokkaido_tohoku' },
    { id: 'shinaomori', name: '新青森', kana: 'しんあおもり', romaji: 'shinaomori', area: '青森', region: 'hokkaido_tohoku' },
    { id: 'morioka', name: '盛岡', kana: 'もりおか', romaji: 'morioka', area: '岩手', region: 'hokkaido_tohoku' },
    { id: 'sendai', name: '仙台', kana: 'せんだい', romaji: 'sendai', area: '宮城', region: 'hokkaido_tohoku' },
    // 関東
    { id: 'omiya', name: '大宮', kana: 'おおみや', romaji: 'omiya', area: '埼玉', region: 'kanto' },
    { id: 'tokorozawa', name: '所沢', kana: 'ところざわ', romaji: 'tokorozawa', area: '埼玉', region: 'kanto' },
    { id: 'ueno', name: '上野', kana: 'うえの', romaji: 'ueno', area: '東京', region: 'kanto' },
    { id: 'tokyo', name: '東京', kana: 'とうきょう', romaji: 'tokyo', area: '東京', region: 'kanto' },
    { id: 'otemachi', name: '大手町', kana: 'おおてまち', romaji: 'otemachi', area: '東京', region: 'kanto' },
    { id: 'ginza', name: '銀座', kana: 'ぎんざ', romaji: 'ginza', area: '東京', region: 'kanto' },
    { id: 'shimbashi', name: '新橋', kana: 'しんばし', romaji: 'shimbashi', area: '東京', region: 'kanto' },
    { id: 'shinagawa', name: '品川', kana: 'しながわ', romaji: 'shinagawa', area: '東京', region: 'kanto' },
    { id: 'shibuya', name: '渋谷', kana: 'しぶや', romaji: 'shibuya', area: '東京', region: 'kanto' },
    { id: 'shinjuku', name: '新宿', kana: 'しんじゅく', romaji: 'shinjuku', area: '東京', region: 'kanto' },
    { id: 'ikebukuro', name: '池袋', kana: 'いけぶくろ', romaji: 'ikebukuro', area: '東京', region: 'kanto' },
    { id: 'akihabara', name: '秋葉原', kana: 'あきはばら', romaji: 'akihabara', area: '東京', region: 'kanto' },
    { id: 'kinshicho', name: '錦糸町', kana: 'きんしちょう', romaji: 'kinshicho', area: '東京', region: 'kanto' },
    { id: 'tachikawa', name: '立川', kana: 'たちかわ', romaji: 'tachikawa', area: '東京', region: 'kanto' },
    { id: 'machida', name: '町田', kana: 'まちだ', romaji: 'machida', area: '東京', region: 'kanto' },
    { id: 'haneda', name: '羽田空港', kana: 'はねだくうこう', romaji: 'haneda', area: '東京', region: 'kanto' },
    { id: 'funabashi', name: '船橋', kana: 'ふなばし', romaji: 'funabashi', area: '千葉', region: 'kanto' },
    { id: 'nishifunabashi', name: '西船橋', kana: 'にしふなばし', romaji: 'nishifunabashi', area: '千葉', region: 'kanto' },
    { id: 'tsudanuma', name: '津田沼', kana: 'つだぬま', romaji: 'tsudanuma', area: '千葉', region: 'kanto' },
    { id: 'chiba', name: '千葉', kana: 'ちば', romaji: 'chiba', area: '千葉', region: 'kanto' },
    { id: 'maihama', name: '舞浜', kana: 'まいはま', romaji: 'maihama', area: '千葉', region: 'kanto' },
    { id: 'kaihinmakuhari', name: '海浜幕張', kana: 'かいひんまくはり', romaji: 'kaihinmakuhari', area: '千葉', region: 'kanto' },
    { id: 'kashiwa', name: '柏', kana: 'かしわ', romaji: 'kashiwa', area: '千葉', region: 'kanto' },
    { id: 'narita', name: '成田空港', kana: 'なりたくうこう', romaji: 'narita', area: '千葉', region: 'kanto' },
    { id: 'yokohama', name: '横浜', kana: 'よこはま', romaji: 'yokohama', area: '神奈川', region: 'kanto' },
    // 中部・北陸
    { id: 'niigata', name: '新潟', kana: 'にいがた', romaji: 'niigata', area: '新潟', region: 'chubu' },
    { id: 'nagano', name: '長野', kana: 'ながの', romaji: 'nagano', area: '長野', region: 'chubu' },
    { id: 'kanazawa', name: '金沢', kana: 'かなざわ', romaji: 'kanazawa', area: '石川', region: 'chubu' },
    { id: 'shizuoka', name: '静岡', kana: 'しずおか', romaji: 'shizuoka', area: '静岡', region: 'chubu' },
    { id: 'nagoya', name: '名古屋', kana: 'なごや', romaji: 'nagoya', area: '愛知', region: 'chubu' },
    { id: 'chubu_ap', name: '中部国際空港', kana: 'ちゅうぶこくさいくうこう', romaji: 'centrair', area: '愛知', region: 'chubu' },
    // 関西
    { id: 'kyoto', name: '京都', kana: 'きょうと', romaji: 'kyoto', area: '京都', region: 'kansai' },
    { id: 'shinosaka', name: '新大阪', kana: 'しんおおさか', romaji: 'shinosaka', area: '大阪', region: 'kansai' },
    { id: 'osaka', name: '大阪・梅田', kana: 'おおさか うめだ', romaji: 'osaka umeda', area: '大阪', region: 'kansai' },
    { id: 'namba', name: '難波', kana: 'なんば', romaji: 'namba', area: '大阪', region: 'kansai' },
    { id: 'tennoji', name: '天王寺', kana: 'てんのうじ', romaji: 'tennoji', area: '大阪', region: 'kansai' },
    { id: 'kobe', name: '三ノ宮・神戸', kana: 'さんのみや こうべ', romaji: 'kobe sannomiya', area: '兵庫', region: 'kansai' },
    { id: 'kix', name: '関西空港', kana: 'かんさいくうこう', romaji: 'kix kansai', area: '大阪', region: 'kansai' },
    { id: 'nara', name: '奈良', kana: 'なら', romaji: 'nara', area: '奈良', region: 'kansai' },
    // 中国・四国
    { id: 'okayama', name: '岡山', kana: 'おかやま', romaji: 'okayama', area: '岡山', region: 'chugoku_shikoku' },
    { id: 'hiroshima', name: '広島', kana: 'ひろしま', romaji: 'hiroshima', area: '広島', region: 'chugoku_shikoku' },
    { id: 'takamatsu', name: '高松', kana: 'たかまつ', romaji: 'takamatsu', area: '香川', region: 'chugoku_shikoku' },
    // 九州
    { id: 'kokura', name: '小倉', kana: 'こくら', romaji: 'kokura', area: '福岡', region: 'kyushu' },
    { id: 'hakata', name: '博多', kana: 'はかた', romaji: 'hakata', area: '福岡', region: 'kyushu' },
    { id: 'tenjin', name: '天神', kana: 'てんじん', romaji: 'tenjin', area: '福岡', region: 'kyushu' },
    { id: 'fukuoka_ap', name: '福岡空港', kana: 'ふくおかくうこう', romaji: 'fukuoka', area: '福岡', region: 'kyushu' },
    { id: 'kurume', name: '久留米', kana: 'くるめ', romaji: 'kurume', area: '福岡', region: 'kyushu' },
    { id: 'kumamoto', name: '熊本', kana: 'くまもと', romaji: 'kumamoto', area: '熊本', region: 'kyushu' },
    { id: 'kagoshima', name: '鹿児島中央', kana: 'かごしまちゅうおう', romaji: 'kagoshima', area: '鹿児島', region: 'kyushu' },
  ];

  const STATION_MAP = Object.fromEntries(STATIONS.map((s) => [s.id, s]));

  // passRate: 通勤1ヶ月定期の係数（片道×60に対する比率）
  const OPERATORS = {
    jrh: { name: 'JR北海道', type: 'jr', baseIc: 200, perKm: 20, passWork: 0.61, passUni: 0.30, passHigh: 0.27 },
    jre: { name: 'JR東日本', type: 'jr', baseIc: 146, perKm: 16, passWork: 0.59, passUni: 0.28, passHigh: 0.25 },
    jrc: { name: 'JR東海', type: 'jr', baseIc: 150, perKm: 16, passWork: 0.60, passUni: 0.29, passHigh: 0.26 },
    jrw: { name: 'JR西日本', type: 'jr', baseIc: 140, perKm: 16, passWork: 0.59, passUni: 0.28, passHigh: 0.25 },
    jrs: { name: 'JR四国', type: 'jr', baseIc: 190, perKm: 19, passWork: 0.61, passUni: 0.30, passHigh: 0.27 },
    jrk: { name: 'JR九州', type: 'jr', baseIc: 170, perKm: 18, passWork: 0.60, passUni: 0.29, passHigh: 0.26 },
    sapporometro: { name: '札幌市営地下鉄', type: 'private', baseIc: 210, perKm: 16, passWork: 0.68, passUni: 0.42, passHigh: 0.38 },
    metro: { name: '東京メトロ', type: 'private', baseIc: 178, perKm: 11, passWork: 0.62, passUni: 0.33, passHigh: 0.30 },
    keisei: { name: '京成電鉄', type: 'private', baseIc: 147, perKm: 15, passWork: 0.61, passUni: 0.31, passHigh: 0.28 },
    tobu: { name: '東武鉄道', type: 'private', baseIc: 157, perKm: 14, passWork: 0.60, passUni: 0.30, passHigh: 0.27 },
    tokyu: { name: '東急電鉄', type: 'private', baseIc: 140, perKm: 12, passWork: 0.58, passUni: 0.29, passHigh: 0.26 },
    keikyu: { name: '京急電鉄', type: 'private', baseIc: 150, perKm: 15, passWork: 0.60, passUni: 0.30, passHigh: 0.27 },
    odakyu: { name: '小田急電鉄', type: 'private', baseIc: 136, perKm: 13, passWork: 0.58, passUni: 0.29, passHigh: 0.26 },
    keio: { name: '京王電鉄', type: 'private', baseIc: 140, perKm: 12, passWork: 0.58, passUni: 0.28, passHigh: 0.25 },
    seibu: { name: '西武鉄道', type: 'private', baseIc: 157, perKm: 13, passWork: 0.60, passUni: 0.30, passHigh: 0.27 },
    meitetsu: { name: '名古屋鉄道', type: 'private', baseIc: 180, perKm: 16, passWork: 0.62, passUni: 0.31, passHigh: 0.28 },
    kintetsu: { name: '近畿日本鉄道', type: 'private', baseIc: 180, perKm: 15, passWork: 0.62, passUni: 0.31, passHigh: 0.28 },
    hankyu: { name: '阪急電鉄', type: 'private', baseIc: 170, perKm: 12, passWork: 0.60, passUni: 0.30, passHigh: 0.27 },
    hanshin: { name: '阪神電鉄', type: 'private', baseIc: 150, perKm: 12, passWork: 0.60, passUni: 0.30, passHigh: 0.27 },
    keihan: { name: '京阪電鉄', type: 'private', baseIc: 170, perKm: 13, passWork: 0.61, passUni: 0.30, passHigh: 0.27 },
    nankai: { name: '南海電鉄', type: 'private', baseIc: 180, perKm: 15, passWork: 0.61, passUni: 0.31, passHigh: 0.28 },
    osakametro: { name: 'Osaka Metro', type: 'private', baseIc: 190, perKm: 14, passWork: 0.65, passUni: 0.36, passHigh: 0.33 },
    fukuokametro: { name: '福岡市地下鉄', type: 'private', baseIc: 210, perKm: 15, passWork: 0.66, passUni: 0.38, passHigh: 0.35 },
    nishitetsu: { name: '西日本鉄道', type: 'private', baseIc: 170, perKm: 14, passWork: 0.61, passUni: 0.31, passHigh: 0.28 },
  };

  const LINES = [
    // === 新幹線 ===
    {
      id: 'shinkansen_tohoku', name: '東北・北海道新幹線', short: '東北新幹線', op: 'jre', region: 'shinkansen', isShinkansen: true,
      color: '#16a34a', freq: 20, types: ['はやぶさ', 'やまびこ'],
      segments: [
        ['tokyo', 'ueno', 6, 3.6, 1], ['ueno', 'omiya', 20, 26.7, 1], ['omiya', 'sendai', 66, 321, 1],
        ['sendai', 'morioka', 40, 183, 1], ['morioka', 'shinaomori', 55, 178, 2], ['shinaomori', 'hakodate', 60, 148, 2],
      ],
    },
    {
      id: 'shinkansen_joetsu', name: '上越新幹線', short: '上越新幹線', op: 'jre', region: 'shinkansen', isShinkansen: true,
      color: '#f43f5e', freq: 30, types: ['とき', 'たにがわ'],
      segments: [['omiya', 'niigata', 95, 270, 3]],
    },
    {
      id: 'shinkansen_hokuriku', name: '北陸新幹線', short: '北陸新幹線', op: 'jre', region: 'shinkansen', isShinkansen: true,
      color: '#6366f1', freq: 25, types: ['かがやき', 'はくたか'],
      segments: [['omiya', 'nagano', 60, 192, 2], ['nagano', 'kanazawa', 65, 228, 3]],
    },
    {
      id: 'shinkansen_tokaido', name: '東海道新幹線', short: '東海道新幹線', op: 'jrc', region: 'shinkansen', isShinkansen: true,
      color: '#0284c7', freq: 10, types: ['のぞみ', 'ひかり', 'こだま'],
      segments: [
        ['tokyo', 'shinagawa', 7, 6.8, 1], ['shinagawa', 'yokohama', 11, 22, 1], ['yokohama', 'shizuoka', 48, 151, 2],
        ['shizuoka', 'nagoya', 52, 185, 2], ['nagoya', 'kyoto', 34, 147, 1], ['kyoto', 'shinosaka', 14, 39, 1],
      ],
    },
    {
      id: 'shinkansen_sanyo', name: '山陽新幹線', short: '山陽新幹線', op: 'jrw', region: 'shinkansen', isShinkansen: true,
      color: '#2563eb', freq: 12, types: ['のぞみ', 'みずほ', 'さくら'],
      segments: [
        ['shinosaka', 'kobe', 13, 37, 1], ['kobe', 'okayama', 32, 143, 1], ['okayama', 'hiroshima', 36, 161, 1],
        ['hiroshima', 'kokura', 48, 213, 1], ['kokura', 'hakata', 16, 67, 1],
      ],
    },
    {
      id: 'shinkansen_kyushu', name: '九州新幹線', short: '九州新幹線', op: 'jrk', region: 'shinkansen', isShinkansen: true,
      color: '#dc2626', freq: 20, types: ['みずほ', 'さくら', 'つばめ'],
      segments: [['hakata', 'kurume', 17, 36, 1], ['kurume', 'kumamoto', 22, 82, 1], ['kumamoto', 'kagoshima', 44, 170, 2]],
    },

    // === 北海道・東北 ===
    {
      id: 'jr_chitose', name: 'JR千歳線（快速エアポート）', short: '千歳線', op: 'jrh', region: 'hokkaido_tohoku',
      color: '#0ea5e9', freq: 12, types: ['快速エアポート', '普通'],
      segments: [['sapporo', 'shinchitose', 37, 46.6, 5]],
    },
    {
      id: 'jr_hakodate', name: 'JR函館・室蘭本線（特急北斗）', short: '函館本線', op: 'jrh', region: 'hokkaido_tohoku',
      color: '#10b981', freq: 30, types: ['特急北斗', '普通'],
      segments: [['sapporo', 'hakodate', 215, 318, 10]],
    },
    {
      id: 'sapporo_metro', name: '札幌市営地下鉄南北線', short: '札幌南北線', op: 'sapporometro', region: 'hokkaido_tohoku',
      color: '#15803d', freq: 5, types: ['普通'],
      segments: [['sapporo', 'odori', 2, 0.8, 1]],
    },
    {
      id: 'jr_tohoku', name: 'JR東北本線', short: '東北本線', op: 'jre', region: 'hokkaido_tohoku',
      color: '#22c55e', freq: 18, types: ['快速', '普通'],
      segments: [['omiya', 'sendai', 280, 321, 35], ['sendai', 'morioka', 175, 183, 24], ['morioka', 'shinaomori', 160, 178, 22]],
    },

    // === 関東（JR・私鉄・地下鉄） ===
    {
      id: 'sobu_rapid', name: 'JR総武線快速', short: '総武快速', op: 'jre', region: 'kanto',
      color: '#0068b7', freq: 8, types: ['快速', 'エアポート成田'],
      segments: [
        ['tokyo', 'kinshicho', 8, 5, 2], ['kinshicho', 'funabashi', 16, 15, 3],
        ['funabashi', 'tsudanuma', 4, 3.5, 1], ['tsudanuma', 'chiba', 12, 12.5, 2], ['chiba', 'narita', 38, 39, 4],
      ],
    },
    {
      id: 'sobu_local', name: 'JR中央・総武線各停', short: '総武各停', op: 'jre', region: 'kanto',
      color: '#eab308', freq: 5, types: ['各駅停車'],
      segments: [
        ['shinjuku', 'akihabara', 17, 9, 8], ['akihabara', 'kinshicho', 6, 3.5, 2],
        ['kinshicho', 'nishifunabashi', 19, 14, 7], ['nishifunabashi', 'funabashi', 3, 2.6, 1],
        ['funabashi', 'tsudanuma', 5, 3.5, 2], ['tsudanuma', 'chiba', 15, 12.5, 5],
      ],
    },
    {
      id: 'yamanote', name: 'JR山手線', short: '山手線', op: 'jre', region: 'kanto',
      color: '#80c241', freq: 3, types: ['普通'],
      segments: [
        ['tokyo', 'shimbashi', 4, 2, 2], ['shimbashi', 'shinagawa', 8, 5, 3], ['shinagawa', 'shibuya', 12, 7.2, 5],
        ['shibuya', 'shinjuku', 7, 3.4, 3], ['shinjuku', 'ikebukuro', 9, 4.8, 4], ['ikebukuro', 'ueno', 16, 8.9, 8],
        ['ueno', 'akihabara', 4, 1.6, 2], ['akihabara', 'tokyo', 4, 2, 2],
      ],
    },
    {
      id: 'chuo_rapid', name: 'JR中央線快速', short: '中央快速', op: 'jre', region: 'kanto',
      color: '#f15a22', freq: 4, types: ['中央特快', '快速'],
      segments: [['tokyo', 'shinjuku', 14, 10.3, 3], ['shinjuku', 'tachikawa', 26, 27.2, 6]],
    },
    {
      id: 'keihin_ueno', name: 'JR京浜東北・上野東京ライン', short: '上野東京', op: 'jre', region: 'kanto',
      color: '#00b2e5', freq: 5, types: ['快速', '普通'],
      segments: [
        ['omiya', 'ueno', 25, 26.7, 4], ['ueno', 'akihabara', 3, 1.6, 1], ['akihabara', 'tokyo', 4, 2, 1],
        ['tokyo', 'shimbashi', 3, 2, 1], ['shimbashi', 'shinagawa', 6, 5, 1], ['shinagawa', 'yokohama', 18, 22, 2],
      ],
    },
    {
      id: 'jr_yokohama', name: 'JR横浜線・南武線連絡', short: '横浜線', op: 'jre', region: 'kanto',
      color: '#84cc16', freq: 7, types: ['快速', '各駅停車'],
      segments: [['yokohama', 'machida', 29, 25, 8], ['machida', 'tachikawa', 26, 21, 7]],
    },
    {
      id: 'joban', name: 'JR常磐線快速', short: '常磐線', op: 'jre', region: 'kanto',
      color: '#00b261', freq: 8, types: ['特別快速', '快速'],
      segments: [['ueno', 'kashiwa', 28, 27, 4]],
    },
    {
      id: 'keiyo', name: 'JR京葉線・武蔵野線', short: '京葉線', op: 'jre', region: 'kanto',
      color: '#c9242f', freq: 7, types: ['快速', '各駅停車'],
      segments: [
        ['tokyo', 'maihama', 15, 12.7, 5], ['maihama', 'nishifunabashi', 12, 10.5, 3],
        ['maihama', 'kaihinmakuhari', 18, 19, 5], ['kaihinmakuhari', 'chiba', 14, 11, 4],
      ],
    },
    {
      id: 'metro_tozai', name: '東京メトロ東西線', short: '東西線', op: 'metro', region: 'kanto',
      color: '#009bbf', freq: 4, types: ['快速', '各駅停車'],
      segments: [['shinjuku', 'otemachi', 15, 8.5, 5], ['otemachi', 'nishifunabashi', 22, 18.5, 9]],
    },
    {
      id: 'metro_ginza', name: '東京メトロ銀座線', short: '銀座線', op: 'metro', region: 'kanto',
      color: '#ff9500', freq: 3, types: ['各駅停車'],
      segments: [['shibuya', 'shimbashi', 14, 6.3, 7], ['shimbashi', 'ginza', 2, 0.9, 1], ['ginza', 'ueno', 12, 5.1, 6]],
    },
    {
      id: 'metro_marunouchi', name: '東京メトロ丸ノ内線', short: '丸ノ内線', op: 'metro', region: 'kanto',
      color: '#f62e36', freq: 4, types: ['各駅停車'],
      segments: [
        ['shinjuku', 'ginza', 16, 7.6, 7], ['ginza', 'tokyo', 3, 1.1, 1],
        ['tokyo', 'otemachi', 2, 0.6, 1], ['otemachi', 'ikebukuro', 15, 7.7, 7],
      ],
    },
    {
      id: 'keisei', name: '京成本線・スカイライナー', short: '京成本線', op: 'keisei', region: 'kanto',
      color: '#1d4ed8', freq: 8, types: ['特急', '快速', '普通'],
      segments: [['ueno', 'funabashi', 26, 22, 5], ['funabashi', 'tsudanuma', 6, 4.6, 2], ['tsudanuma', 'narita', 42, 40, 7]],
    },
    {
      id: 'tobu_u', name: '東武アーバンパークライン', short: '東武野田線', op: 'tobu', region: 'kanto',
      color: '#00a0e9', freq: 10, types: ['急行', '普通'],
      segments: [['omiya', 'kashiwa', 32, 30, 8], ['kashiwa', 'funabashi', 26, 20, 7]],
    },
    {
      id: 'tokyu_toyoko', name: '東急東横線', short: '東横線', op: 'tokyu', region: 'kanto',
      color: '#da0442', freq: 5, types: ['特急', '急行', '各停'],
      segments: [['shibuya', 'yokohama', 26, 24.2, 5]],
    },
    {
      id: 'keikyu', name: '京急本線・空港線', short: '京急線', op: 'keikyu', region: 'kanto',
      color: '#e8334a', freq: 6, types: ['快特', 'エアポート急行'],
      segments: [['shinagawa', 'haneda', 14, 13.5, 2], ['shinagawa', 'yokohama', 17, 22.2, 2]],
    },
    {
      id: 'odakyu', name: '小田急小田原線', short: '小田急線', op: 'odakyu', region: 'kanto',
      color: '#0ea5e9', freq: 5, types: ['快速急行', '急行', '各停'],
      segments: [['shinjuku', 'machida', 31, 30.8, 5]],
    },
    {
      id: 'keio', name: '京王線・井の頭線連絡', short: '京王線', op: 'keio', region: 'kanto',
      color: '#dd0077', freq: 5, types: ['特急', '急行', '各停'],
      segments: [['shinjuku', 'tachikawa', 32, 29, 7]],
    },
    {
      id: 'seibu_ikebukuro', name: '西武池袋線', short: '西武池袋線', op: 'seibu', region: 'kanto',
      color: '#f59e0b', freq: 6, types: ['急行', '準急', '各停'],
      segments: [['ikebukuro', 'tokorozawa', 24, 24.8, 5]],
    },

    // === 中部・北陸 ===
    {
      id: 'jr_tokaido_c', name: 'JR東海道本線（在来線）', short: '東海道本線', op: 'jrc', region: 'chubu',
      color: '#f97316', freq: 12, types: ['新快速', '快速', '普通'],
      segments: [['yokohama', 'shizuoka', 155, 151, 22], ['shizuoka', 'nagoya', 165, 185, 24], ['nagoya', 'kyoto', 120, 147, 18]],
    },
    {
      id: 'jr_hokuriku', name: 'JR北陸本線・サンダーバード', short: '北陸線', op: 'jrw', region: 'chubu',
      color: '#3b82f6', freq: 30, types: ['特急', '普通'],
      segments: [['kyoto', 'kanazawa', 135, 224, 6]],
    },
    {
      id: 'meitetsu', name: '名鉄名古屋本線・空港線', short: '名鉄線', op: 'meitetsu', region: 'chubu',
      color: '#dc2626', freq: 8, types: ['ミュースカイ', '特急', '準急'],
      segments: [['nagoya', 'chubu_ap', 28, 39.3, 3]],
    },
    {
      id: 'kintetsu', name: '近鉄名古屋線・大阪線・奈良線', short: '近鉄線', op: 'kintetsu', region: 'chubu',
      color: '#b91c1c', freq: 10, types: ['特急ひのとり', '急行', '普通'],
      segments: [['nagoya', 'namba', 128, 190, 5], ['kyoto', 'nara', 35, 39, 5], ['nara', 'namba', 38, 32.8, 6]],
    },

    // === 関西 ===
    {
      id: 'jr_kyoto_kobe', name: 'JR京都線・神戸線（新快速）', short: 'JR京都神戸', op: 'jrw', region: 'kansai',
      color: '#0284c7', freq: 6, types: ['新快速', '快速', '普通'],
      segments: [['kyoto', 'shinosaka', 24, 39, 2], ['shinosaka', 'osaka', 4, 3.8, 1], ['osaka', 'kobe', 21, 30.6, 3]],
    },
    {
      id: 'jr_osaka_loop', name: 'JR大阪環状線・関西空港線', short: '大阪環状線', op: 'jrw', region: 'kansai',
      color: '#ef4444', freq: 5, types: ['関空快速', '大和路快速', '普通'],
      segments: [['osaka', 'tennoji', 15, 11, 8], ['tennoji', 'kix', 45, 46, 7], ['tennoji', 'nara', 33, 37.5, 6]],
    },
    {
      id: 'osaka_metro', name: 'Osaka Metro 御堂筋線', short: '御堂筋線', op: 'osakametro', region: 'kansai',
      color: '#e11d48', freq: 3, types: ['普通'],
      segments: [['shinosaka', 'osaka', 6, 3.5, 3], ['osaka', 'namba', 8, 4.1, 4], ['namba', 'tennoji', 7, 3.8, 3]],
    },
    {
      id: 'hankyu', name: '阪急京都線・神戸線', short: '阪急電鉄', op: 'hankyu', region: 'kansai',
      color: '#7c2d12', freq: 6, types: ['特急', '準急', '普通'],
      segments: [['kyoto', 'osaka', 43, 47.7, 6], ['osaka', 'kobe', 27, 32.3, 4]],
    },
    {
      id: 'hanshin', name: '阪神本線・なんば線', short: '阪神電鉄', op: 'hanshin', region: 'kansai',
      color: '#ea580c', freq: 6, types: ['直通特急', '快速急行', '普通'],
      segments: [['osaka', 'kobe', 31, 31.2, 6], ['kobe', 'namba', 41, 38, 7]],
    },
    {
      id: 'keihan', name: '京阪本線', short: '京阪電車', op: 'keihan', region: 'kansai',
      color: '#15803d', freq: 7, types: ['特急', '急行', '普通'],
      segments: [['kyoto', 'osaka', 48, 49, 7]],
    },
    {
      id: 'nankai', name: '南海本線・ラピート', short: '南海電鉄', op: 'nankai', region: 'kansai',
      color: '#0369a1', freq: 8, types: ['ラピート', '空港急行', '普通'],
      segments: [['namba', 'kix', 38, 42.8, 4]],
    },

    // === 中国・四国 ===
    {
      id: 'jr_sanyo', name: 'JR山陽本線', short: '山陽本線', op: 'jrw', region: 'chugoku_shikoku',
      color: '#0ea5e9', freq: 15, types: ['快速', '普通'],
      segments: [['kobe', 'okayama', 135, 143, 22], ['okayama', 'hiroshima', 160, 161, 24], ['hiroshima', 'kokura', 210, 213, 30]],
    },
    {
      id: 'jr_seto', name: 'JR瀬戸大橋線（マリンライナー）', short: '瀬戸大橋線', op: 'jrs', region: 'chugoku_shikoku',
      color: '#06b6d4', freq: 20, types: ['快速マリンライナー', '普通'],
      segments: [['okayama', 'takamatsu', 54, 71.8, 6]],
    },

    // === 九州 ===
    {
      id: 'jr_kagoshima', name: 'JR鹿児島本線', short: '鹿児島本線', op: 'jrk', region: 'kyushu',
      color: '#dc2626', freq: 10, types: ['快速', '区間快速', '普通'],
      segments: [
        ['kokura', 'hakata', 68, 67.2, 12], ['hakata', 'kurume', 35, 35.7, 7],
        ['kurume', 'kumamoto', 85, 82, 15], ['kumamoto', 'kagoshima', 195, 170, 28],
      ],
    },
    {
      id: 'fukuoka_metro', name: '福岡市地下鉄空港線', short: '福岡空港線', op: 'fukuokametro', region: 'kyushu',
      color: '#f97316', freq: 5, types: ['普通'],
      segments: [['fukuoka_ap', 'hakata', 5, 3.3, 2], ['hakata', 'tenjin', 6, 2.6, 3]],
    },
    {
      id: 'nishitetsu', name: '西鉄天神大牟田線', short: '西鉄電車', op: 'nishitetsu', region: 'kyushu',
      color: '#2563eb', freq: 8, types: ['特急', '急行', '普通'],
      segments: [['tenjin', 'kurume', 30, 38.6, 4]],
    },
  ];

  const LINE_MAP = Object.fromEntries(LINES.map((l) => [l.id, l]));

  // グラフ・接続路線構築
  const ADJ = {};
  const STATION_LINES = {};
  STATIONS.forEach((s) => {
    ADJ[s.id] = [];
    STATION_LINES[s.id] = new Set();
  });

  LINES.forEach((line) => {
    line.segments.forEach(([a, b, time, km, stops]) => {
      if (!ADJ[a] || !ADJ[b]) return;
      ADJ[a].push({ to: b, lineId: line.id, time, km, stops });
      ADJ[b].push({ to: a, lineId: line.id, time, km, stops });
      STATION_LINES[a].add(line.id);
      STATION_LINES[b].add(line.id);
    });
  });

  // 主要徒歩連絡エッジ
  ADJ.tokyo.push({ to: 'otemachi', lineId: 'walk', time: 5, km: 0, stops: 0 });
  ADJ.otemachi.push({ to: 'tokyo', lineId: 'walk', time: 5, km: 0, stops: 0 });

  // =========================================================================
  // 2. 駅構内図データ（主要ターミナル専用データ + 全国全駅自動生成）
  // =========================================================================
  const CUSTOM_MAPS = {
    tokyo: {
      note: '丸の内側（西）と八重洲側（東）を結ぶ北・中央・南の3本の自由通路があります。新幹線乗換口は中央・南側に集約されています。',
      exits: [
        { name: '丸の内中央口', side: '西側', desc: '皇居・丸ビル・東京メトロ丸ノ内線方面' },
        { name: '八重洲中央口', side: '東側', desc: '高速バスターミナル・東京駅一番街・大丸方面' },
        { name: '日本橋口', side: '北東側', desc: '新幹線日本橋口改札・大手町連絡方面' },
      ],
      floors: [
        {
          id: 'platform', label: 'ホーム階（地上・地下）',
          tracks: [
            { num: '1-2番線', name: 'JR中央線快速', color: '#f15a22', dir: '新宿・立川方面', car: '乗換推奨：4・7号車' },
            { num: '3-6番線', name: 'JR山手線 / 京浜東北線', color: '#80c241', dir: '上野・品川・横浜方面', car: '乗換推奨：5・6号車' },
            { num: '7-10番線', name: 'JR上野東京ライン', color: '#00b2e5', dir: '大宮・横浜・熱海方面', car: '乗換推奨：6・9号車' },
            { num: '地下1-4番線', name: 'JR総武線快速（地下5F）', color: '#0068b7', dir: '錦糸町・船橋・千葉方面', car: '丸の内地下連絡口へは6号車' },
            { num: '14-19番線', name: '東海道新幹線', color: '#0284c7', dir: '名古屋・新大阪方面', car: '中央乗換口は7-10号車付近' },
            { num: '20-23番線', name: '東北・上越・北陸新幹線', color: '#16a34a', dir: '仙台・新潟・金沢方面', car: '中央乗換口は5-7号車付近' },
          ],
          facilities: [
            { id: 'ev1', type: 'ev', x: 185, y: 115, label: 'エレベーター（丸の内側）', detail: '1-10番線ホームと中央通路を接続' },
            { id: 'ev2', type: 'ev', x: 465, y: 115, label: 'エレベーター（新幹線側）', detail: '新幹線ホームと乗換改札を接続' },
            { id: 'wc1', type: 'wc', x: 315, y: 195, label: '多機能トイレ（中央通路）', detail: 'グランスタ東京1F・B1Fに完備' },
            { id: 'lk1', type: 'locker', x: 130, y: 245, label: 'コインロッカー（丸の内地下）', detail: 'ICカード対応大型ロッカーあり' },
            { id: 'tk1', type: 'ticket', x: 490, y: 245, label: 'みどりの窓口・指定席券売機', detail: '八重洲中央口・丸の内地下北口に設置' },
          ],
        },
        {
          id: 'concourse', label: '1F 改札・コンコース階',
          gates: [
            { name: '丸の内中央改札', x: 90, y: 130, desc: '丸の内駅舎・大手町方面地下通路直結' },
            { name: '新幹線中央乗換口', x: 340, y: 130, desc: 'JR在来線から東海道・東北新幹線への最短乗換口' },
            { name: '八重洲中央改札', x: 540, y: 130, desc: '八重洲地下街・バスターミナル東京八重洲方面' },
            { name: '京葉地下丸の内口', x: 240, y: 245, desc: '京葉線ホームまで動く歩道で約7〜10分' },
          ],
          facilities: [
            { id: 'tk2', type: 'ticket', x: 140, y: 75, label: 'JR東日本トラベルセンター', detail: '新幹線きっぷ・定期券発行対応' },
            { id: 'lk2', type: 'locker', x: 430, y: 235, label: '大型手荷物預かり所', detail: '八重洲南口・グランスタ地下に設置' },
            { id: 'wc2', type: 'wc', x: 290, y: 75, label: '改札内トイレ（中央）', detail: '授乳室・多目的トイレ併設' },
            { id: 'ev3', type: 'ev', x: 560, y: 215, label: '八重洲エレベーター', detail: '地下街・地上バス乗り場連絡' },
          ],
        },
      ],
    },
    funabashi: {
      note: 'JR船橋駅と東武アーバンパークライン船橋駅は2階デッキ・乗換改札で直結。京成船橋駅へは南口から屋根付き歩道橋（フェイス連絡通路）で徒歩約3分です。',
      exits: [
        { name: '北口', side: '北側', desc: '東武百貨店・イトーヨーカドー・北口バスターミナル' },
        { name: '南口', side: '南側', desc: '京成船橋駅連絡デッキ・船橋FACE・商店街方面' },
        { name: 'シャポー口', side: '東側', desc: 'シャポー船橋直結（IC専用改札あり）' },
      ],
      floors: [
        {
          id: 'platform', label: '2F ホーム階（JR・東武）',
          tracks: [
            { num: '1番線', name: 'JR中央・総武線各停（西行）', color: '#eab308', dir: '西船橋・秋葉原・新宿方面', car: '東武乗換は5号車付近' },
            { num: '2番線', name: 'JR中央・総武線各停（東行）', color: '#eab308', dir: '津田沼・千葉方面', car: '中央改札階段は5-6号車' },
            { num: '3番線', name: 'JR総武線快速（上り）', color: '#0068b7', dir: '錦糸町・東京・品川方面', car: 'エスカレーターは7・10号車' },
            { num: '4番線', name: 'JR総武線快速（下り）', color: '#0068b7', dir: '津田沼・千葉・成田空港方面', car: 'エレベーターは8号車付近' },
            { num: '東武1-2番線', name: '東武アーバンパークライン', color: '#00a0e9', dir: '新鎌ケ谷・柏・大宮方面', car: '頭端式ホーム・先頭車側が改札' },
          ],
          facilities: [
            { id: 'ev1', type: 'ev', x: 290, y: 120, label: 'ホーム連絡エレベーター', detail: '1-4番線と1F中央コンコースを接続' },
            { id: 'wc1', type: 'wc', x: 140, y: 220, label: '改札内トイレ（1F中2階）', detail: '多機能トイレ完備' },
            { id: 'tk1', type: 'ticket', x: 470, y: 110, label: '東武・JR連絡改札', detail: 'ICカード・連絡定期券でそのまま乗換可能' },
            { id: 'lk1', type: 'locker', x: 480, y: 235, label: 'コインロッカー（南口側）', detail: '京成連絡通路入口付近に設置' },
          ],
        },
        {
          id: 'concourse', label: '1F 改札・連絡通路',
          gates: [
            { name: 'JR中央改札', x: 180, y: 140, desc: '北口・南口自由通路に面したメイン改札' },
            { name: '東武線改札口', x: 420, y: 110, desc: '東武百貨店地下・北口ロータリー方面' },
            { name: 'シャポー改札', x: 430, y: 225, desc: 'シャポー船橋1F・B1F直結' },
            { name: '京成船橋駅連絡デッキ', x: 190, y: 255, desc: '南口エスカレーター上がって徒歩約3分' },
          ],
          facilities: [
            { id: 'tk2', type: 'ticket', x: 110, y: 80, label: 'みどりの窓口・指定席券売機', detail: '定期券購入・えきねっと受取対応' },
            { id: 'ev2', type: 'ev', x: 310, y: 250, label: '南口連絡エレベーター', detail: '京成船橋駅デッキへ段差なしで移動可能' },
            { id: 'lk2', type: 'locker', x: 520, y: 155, label: 'コインロッカー（北口）', detail: '交通系IC対応' },
          ],
        },
      ],
    },
    shinjuku: {
      note: 'JR・小田急・京王・東京メトロが東西に並ぶ日本最大のターミナル。東口と西口は東西自由通路（改札外）で直結しています。',
      exits: [
        { name: '東口', side: '東側', desc: 'アルタ・歌舞伎町・新宿三丁目方面' },
        { name: '西口', side: '西側', desc: '都庁・超高層ビル街・小田急/京王乗換' },
        { name: '南口・新南口', side: '南側', desc: 'バスタ新宿・NEWoMan・高島屋方面' },
      ],
      floors: [
        {
          id: 'platform', label: 'ホーム階（1-16番線・私鉄）',
          tracks: [
            { num: 'JR 7-12番線', name: 'JR中央線快速 / 中央・総武線', color: '#f15a22', dir: '東京・立川・秋葉原・船橋方面', car: '東西自由通路は中ほど6-7号車' },
            { num: 'JR 13-16番線', name: 'JR山手線 / 総武線', color: '#80c241', dir: '渋谷・池袋・新宿発着', car: '南口は1-3号車、東口は7-9号車' },
            { num: '小田急1-10番線', name: '小田急小田原線（2層ホーム）', color: '#0ea5e9', dir: '下北沢・町田・小田原方面', car: 'JR西口乗換改札直結' },
            { num: '京王1-3番線', name: '京王線（地下ホーム）', color: '#dd0077', dir: '調布・府中・八王子方面', car: '京王西口・JR連絡口あり' },
            { num: 'メトロ1-2番線', name: '東京メトロ丸ノ内線', color: '#f62e36', dir: '銀座・東京・池袋方面', car: 'メトロプロムナード経由' },
          ],
          facilities: [
            { id: 'ev1', type: 'ev', x: 210, y: 120, label: '南口エレベーター', detail: '全JRホームと南口・バスタ新宿を接続' },
            { id: 'wc1', type: 'wc', x: 350, y: 205, label: '中央東口トイレ', detail: '大型多機能トイレあり' },
            { id: 'lk1', type: 'locker', x: 480, y: 120, label: '大型コインロッカー', detail: '東西自由通路・南口コンコースに多数' },
            { id: 'tk1', type: 'ticket', x: 130, y: 235, label: 'みどりの窓口（南口/東口）', detail: '特急あずさ・成田エクスプレス券売機あり' },
          ],
        },
        {
          id: 'concourse', label: '改札・東西自由通路階',
          gates: [
            { name: 'JR東改札 / 西改札', x: 290, y: 120, desc: '東西自由通路に直結。メトロ・小田急乗換に便利' },
            { name: 'JR南改札', x: 180, y: 245, desc: 'バスタ新宿・甲州街道方面' },
            { name: '小田急・京王連絡口', x: 470, y: 195, desc: 'JR線からスムーズに乗換可能' },
          ],
          facilities: [
            { id: 'ev2', type: 'ev', x: 300, y: 245, label: 'バスタ新宿エレベーター', detail: '高速バス乗り場（4F）直通' },
            { id: 'tk2', type: 'ticket', x: 120, y: 115, label: '定期券うりば', detail: 'JR・小田急・京王それぞれ改札付近に設置' },
          ],
        },
      ],
    },
    osaka: {
      note: 'JR大阪駅、Osaka Metro梅田駅、阪急大阪梅田駅、阪神大阪梅田駅が地下街（ホワイティ・ディアモール）と連絡橋で接続する関西最大の拠点です。',
      exits: [
        { name: '御堂筋口', side: '東側', desc: '阪急大阪梅田駅・Osaka Metro梅田駅へ最短' },
        { name: '中央口', side: '中央', desc: '阪神大阪梅田駅・大丸梅田・地下街方面' },
        { name: '連絡橋口', side: '3F', desc: 'ルクア大阪・グランフロント大阪直結' },
      ],
      floors: [
        {
          id: 'platform', label: 'ホーム階（JR・阪急・阪神・地下鉄）',
          tracks: [
            { num: 'JR 1-2番線', name: 'JR大阪環状線', color: '#ef4444', dir: '天王寺・関西空港・USJ方面', car: '御堂筋口は前寄り' },
            { num: 'JR 3-10番線', name: 'JR京都線・神戸線（新快速）', color: '#0284c7', dir: '新大阪・京都・三ノ宮方面', car: '連絡橋口は中央付近' },
            { num: '阪急 1-9番線', name: '阪急京都線・神戸線', color: '#7c2d12', dir: '京都河原町・神戸三宮方面', car: 'JR御堂筋北口から歩道橋徒歩4分' },
            { num: '阪神 1-4番線', name: '阪神本線（地下）', color: '#ea580c', dir: '神戸三宮・なんば方面', car: 'JR南口から地下へ徒歩3分' },
            { num: '地下鉄 1-2番線', name: 'Osaka Metro 御堂筋線', color: '#e11d48', dir: '新大阪・なんば・天王寺方面', car: 'JR御堂筋南口から徒歩2分' },
          ],
          facilities: [
            { id: 'ev1', type: 'ev', x: 250, y: 125, label: '連絡橋エレベーター', detail: '全JRホームと3F連絡橋口を接続' },
            { id: 'wc1', type: 'wc', x: 420, y: 195, label: '改札内トイレ（中央/御堂筋）', detail: 'オストメイト対応多機能トイレあり' },
            { id: 'lk1', type: 'locker', x: 145, y: 230, label: '大型コインロッカー', detail: '桜橋口・中央口周辺に豊富' },
            { id: 'tk1', type: 'ticket', x: 470, y: 110, label: 'みどりの窓口（中央口）', detail: 'ICOCA定期券・新幹線きっぷ対応' },
          ],
        },
        {
          id: 'concourse', label: '1F/3F 改札・連絡通路階',
          gates: [
            { name: 'JR御堂筋改札', x: 450, y: 130, desc: '阪急・御堂筋線への最短乗換口' },
            { name: 'JR中央改札', x: 240, y: 160, desc: '阪神電車・うめきた地下口連絡' },
            { name: '3F 連絡橋改札', x: 310, y: 245, desc: '大屋根下の吹き抜け空間・商業施設直結' },
          ],
          facilities: [
            { id: 'ev2', type: 'ev', x: 140, y: 120, label: '地下街連絡エレベーター', detail: '阪神・地下鉄梅田駅へ雨天でも濡れずに移動可能' },
          ],
        },
      ],
    },
  };

  function getStationMapData(stationId) {
    if (CUSTOM_MAPS[stationId]) return CUSTOM_MAPS[stationId];
    const st = STATION_MAP[stationId];
    const lineIds = [...(STATION_LINES[stationId] || [])];
    const tracks = lineIds.map((lid, i) => {
      const l = LINE_MAP[lid];
      const dirs = getLineDirections(stationId, lid);
      return {
        num: `${i * 2 + 1}-${i * 2 + 2}番線`,
        name: l.name,
        color: l.color,
        dir: dirs.map((d) => d.dest).join(' / ') + '方面',
        car: l.isShinkansen ? '新幹線乗換改札はホーム中央付近' : '中央階段・エレベーターは編成中ほど',
      };
    });
    return {
      note: `${st.name}駅は${lineIds.length}路線が乗り入れる${st.area}エリアの拠点駅です。各ホームは中央コンコースおよびエレベーターで結ばれています。`,
      exits: [
        { name: '中央口（正面口）', side: '正面', desc: '駅前ロータリー・バス乗り場・商業施設方面' },
        { name: '東口 / 北口', side: '連絡側', desc: '駅ビル・周辺オフィス・連絡デッキ方面' },
      ],
      floors: [
        {
          id: 'platform',
          label: 'ホーム階',
          tracks: tracks.length
            ? tracks
            : [{ num: '1-2番線', name: '在来線ホーム', color: '#10b981', dir: '上下線', car: '中央階段をご利用ください' }],
          facilities: [
            { id: 'ev1', type: 'ev', x: 210, y: 125, label: 'ホーム連絡エレベーター', detail: '各番線と改札階を段差なしで接続' },
            { id: 'wc1', type: 'wc', x: 390, y: 195, label: '多機能トイレ', detail: '改札内コンコースに設置' },
            { id: 'lk1', type: 'locker', x: 135, y: 230, label: 'コインロッカー', detail: '中央改札外・IC対応' },
            { id: 'tk1', type: 'ticket', x: 465, y: 115, label: '券売機・定期券うりば', detail: 'ICカードチャージ・定期券購入対応' },
          ],
        },
        {
          id: 'concourse',
          label: '改札・コンコース階',
          gates: [
            { name: '中央改札口', x: 210, y: 150, desc: '各路線ホームへのメイン改札' },
            { name: '連絡乗換口', x: 430, y: 150, desc: '他社線・新幹線への乗換案内あり' },
            { name: '駅前自由通路', x: 310, y: 240, desc: '東西/南北出口を結ぶバリアフリー通路' },
          ],
          facilities: [
            { id: 'tk2', type: 'ticket', x: 120, y: 95, label: 'みどりの窓口 / 案内所', detail: 'きっぷ・定期券・観光案内' },
            { id: 'ev2', type: 'ev', x: 480, y: 235, label: '出口エレベーター', detail: '地上バスターミナル連絡' },
          ],
        },
      ],
    };
  }

  // =========================================================================
  // 3. 運行状態・ユーティリティ・探索＆定期代計算エンジン
  // =========================================================================
  const DELAY_REASONS = ['混雑によるドア点検', '信号確認', '踏切安全確認', '強風の影響', '急病人救護', '車両点検'];

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function formatTimeHM(dateOrMin) {
    if (dateOrMin instanceof Date) {
      return `${pad2(dateOrMin.getHours())}:${pad2(dateOrMin.getMinutes())}`;
    }
    const total = ((Math.round(dateOrMin) % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }

  function parseHMToMin(str) {
    const m = String(str || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) {
      const now = new Date();
      return now.getHours() * 60 + now.getMinutes();
    }
    return Math.min(23, Number(m[1])) * 60 + Math.min(59, Number(m[2]));
  }

  function createInitialStatuses() {
    const nowStr = formatTimeHM(new Date());
    const map = {};
    LINES.forEach((l) => {
      map[l.id] = { status: 'normal', delayMin: 0, detail: '平常通り運転しています。', updatedAt: nowStr };
    });
    map.sobu_local = {
      status: 'delay', delayMin: 10,
      detail: '錦糸町〜船橋駅間での混雑によるドア点検の影響で、上下線に約10分の遅れが出ています。',
      updatedAt: nowStr,
    };
    map.jr_kyoto_kobe = {
      status: 'delay', delayMin: 12,
      detail: '新大阪駅での安全確認の影響で、京都〜三ノ宮間の一部列車に約12分の遅れが出ています。',
      updatedAt: nowStr,
    };
    return map;
  }

  function resolveStation(input) {
    const q = String(input || '').trim().toLowerCase().replace(/駅$/, '');
    if (!q) return null;
    return (
      STATIONS.find((s) => s.id === q || s.name.toLowerCase() === q || s.kana === q || s.romaji === q) ||
      STATIONS.find((s) => s.name.toLowerCase().startsWith(q) || s.kana.startsWith(q) || s.romaji.startsWith(q)) ||
      STATIONS.find((s) => s.name.toLowerCase().includes(q) || s.kana.includes(q) || s.romaji.includes(q)) ||
      null
    );
  }

  function calcRouteFare(legs) {
    let baseIc = 0;
    let expressFee = 0;
    const opSegments = [];

    let curOp = null;
    let curKm = 0;
    let curFrom = null;
    let curTo = null;

    const flush = () => {
      if (!curOp) return;
      const opInfo = OPERATORS[curOp];
      if (opInfo) {
        const segIc = opInfo.baseIc + Math.round(Math.max(0, curKm - 3) * opInfo.perKm);
        baseIc += segIc;
        opSegments.push({ op: curOp, name: opInfo.name, km: curKm, ic: segIc, from: curFrom, to: curTo });
      }
      curOp = null;
      curKm = 0;
      curFrom = null;
      curTo = null;
    };

    legs.forEach((leg) => {
      if (leg.lineId === 'walk') return;
      const line = LINE_MAP[leg.lineId];
      if (!line) return;
      if (line.isShinkansen) {
        expressFee += Math.round(870 + leg.km * 10.5);
      }
      if (line.op === curOp) {
        curKm += leg.km;
        curTo = leg.to;
      } else {
        flush();
        curOp = line.op;
        curKm = leg.km;
        curFrom = leg.from;
        curTo = leg.to;
      }
    });
    flush();

    const ic = baseIc + expressFee;
    const ticket = Math.ceil(ic / 10) * 10;
    return { ic, ticket, baseIc, expressFee, opSegments };
  }

  function runDijkstra(fromId, toId, statuses, opts = {}) {
    const {
      transferWeight = 6,
      opChangeWeight = 4,
      fareWeight = 0,
      penalizeLines = new Set(),
      avoidDelay = true,
      allowShinkansen = true,
    } = opts;

    const dist = new Map();
    const prev = new Map();
    const queue = [{ station: fromId, line: null, cost: 0 }];
    const startKey = `${fromId}|start`;
    dist.set(startKey, 0);

    let bestEndKey = null;
    let bestEndCost = Infinity;

    while (queue.length > 0) {
      let minIdx = 0;
      for (let i = 1; i < queue.length; i++) {
        if (queue[i].cost < queue[minIdx].cost) minIdx = i;
      }
      const cur = queue.splice(minIdx, 1)[0];
      const curKey = `${cur.station}|${cur.line || 'start'}`;
      if (cur.cost > (dist.get(curKey) ?? Infinity)) continue;
      if (cur.station === toId) {
        if (cur.cost < bestEndCost) {
          bestEndCost = cur.cost;
          bestEndKey = curKey;
        }
        continue;
      }

      const edges = ADJ[cur.station] || [];
      for (const edge of edges) {
        const nextLine = edge.lineId;
        const lineObj = nextLine !== 'walk' ? LINE_MAP[nextLine] : null;
        if (lineObj?.isShinkansen && !allowShinkansen) continue;

        const isTransfer = cur.line !== null && cur.line !== nextLine && nextLine !== 'walk';
        const prevOp = cur.line && cur.line !== 'walk' ? LINE_MAP[cur.line]?.op : null;
        const nextOp = lineObj?.op || null;
        const isOpChange = prevOp && nextOp && prevOp !== nextOp;

        let stepCost = edge.time;
        if (lineObj) {
          const st = statuses[nextLine];
          if (st?.status === 'suspend') stepCost += avoidDelay ? 240 : 120;
          else if (st?.status === 'delay') stepCost += avoidDelay ? Math.max(4, st.delayMin * 0.85) : st.delayMin * 0.4;
          if (penalizeLines.has(nextLine)) stepCost *= 2.3;
          if (lineObj.isShinkansen && fareWeight > 0) stepCost += edge.km * 0.65 * fareWeight;
        }

        if (isTransfer) {
          const waitAvg = lineObj ? (lineObj.freq || 6) * 0.35 : 0;
          stepCost += transferWeight + waitAvg;
        }
        if (isOpChange) stepCost += opChangeWeight + fareWeight * 15;
        if (fareWeight > 0 && lineObj) {
          const opInfo = OPERATORS[lineObj.op];
          stepCost += edge.km * (opInfo?.perKm || 14) * 0.08 * fareWeight;
        }

        const nextCost = cur.cost + stepCost;
        const nextKey = `${edge.to}|${nextLine}`;
        if (nextCost < (dist.get(nextKey) ?? Infinity)) {
          dist.set(nextKey, nextCost);
          prev.set(nextKey, { prevKey: curKey, from: cur.station, to: edge.to, edge });
          queue.push({ station: edge.to, line: nextLine, cost: nextCost });
        }
      }
    }

    if (!bestEndKey) return null;

    const rawEdges = [];
    let k = bestEndKey;
    while (prev.has(k)) {
      const step = prev.get(k);
      rawEdges.unshift(step);
      k = step.prevKey;
    }

    const legs = [];
    rawEdges.forEach((step) => {
      const last = legs[legs.length - 1];
      if (last && last.lineId === step.edge.lineId) {
        last.to = step.to;
        last.time += step.edge.time;
        last.km += step.edge.km;
        last.stops += step.edge.stops;
      } else {
        legs.push({
          lineId: step.edge.lineId,
          from: step.from,
          to: step.to,
          time: step.edge.time,
          km: step.edge.km,
          stops: step.edge.stops,
        });
      }
    });
    return legs;
  }

  function searchRoutes(fromId, toId, baseMin, mode, statuses, allowShinkansen = true) {
    const candidates = [];
    const seen = new Set();

    const addCandidate = (legs) => {
      if (!legs || !legs.length) return;
      const sig = legs.map((l) => `${l.lineId}:${l.from}>${l.to}`).join('|');
      if (seen.has(sig)) return;
      seen.add(sig);

      let totalRide = 0;
      let totalWait = 0;
      let delayTotal = 0;
      let hasSuspend = false;
      const trainLegs = legs.filter((l) => l.lineId !== 'walk');
      const transfers = Math.max(0, trainLegs.length - 1);

      legs.forEach((leg, idx) => {
        totalRide += leg.time;
        if (leg.lineId !== 'walk') {
          const st = statuses[leg.lineId];
          if (st?.status === 'delay') delayTotal += Math.round(st.delayMin * 0.7);
          if (st?.status === 'suspend') hasSuspend = true;
          if (idx > 0) totalWait += 4;
        }
      });

      const totalMin = totalRide + totalWait + delayTotal;
      const depMin = mode === 'arrive' ? baseMin - totalMin : baseMin;
      const arrMin = depMin + totalMin;

      let cursor = depMin;
      const timedLegs = legs.map((leg, idx) => {
        if (idx > 0 && leg.lineId !== 'walk') cursor += 4;
        const st = leg.lineId !== 'walk' ? statuses[leg.lineId] : null;
        const extra = st?.status === 'delay' ? Math.round(st.delayMin * 0.7) : 0;
        const start = cursor;
        const end = start + leg.time + extra;
        cursor = end;
        return {
          ...leg,
          depTime: formatTimeHM(start),
          arrTime: formatTimeHM(end),
          delayExtra: extra,
          status: st || { status: 'normal', delayMin: 0 },
          platform: ((leg.from.charCodeAt(0) + (leg.lineId.charCodeAt(0) || 1)) % 10) + 1,
        };
      });

      const fare = calcRouteFare(legs);
      candidates.push({
        sig,
        legs: timedLegs,
        depTime: formatTimeHM(depMin),
        arrTime: formatTimeHM(arrMin),
        totalMin,
        transfers,
        fare,
        delayTotal,
        hasSuspend,
        badges: [],
      });
    };

    const fastLegs = runDijkstra(fromId, toId, statuses, { transferWeight: 5, opChangeWeight: 2, allowShinkansen });
    addCandidate(fastLegs);
    addCandidate(runDijkstra(fromId, toId, statuses, { transferWeight: 6, opChangeWeight: 12, fareWeight: 3.5, allowShinkansen }));
    addCandidate(runDijkstra(fromId, toId, statuses, { transferWeight: 30, opChangeWeight: 10, allowShinkansen }));
    if (allowShinkansen) {
      addCandidate(runDijkstra(fromId, toId, statuses, { transferWeight: 6, opChangeWeight: 4, allowShinkansen: false }));
    }
    if (fastLegs && fastLegs.length) {
      const mainLine = fastLegs.find((l) => l.lineId !== 'walk')?.lineId;
      if (mainLine) {
        addCandidate(
          runDijkstra(fromId, toId, statuses, {
            transferWeight: 6,
            opChangeWeight: 3,
            penalizeLines: new Set([mainLine]),
            allowShinkansen,
          })
        );
      }
    }

    if (!candidates.length) return [];

    const minTime = Math.min(...candidates.map((c) => c.totalMin));
    const minIc = Math.min(...candidates.map((c) => c.fare.ic));
    const minTr = Math.min(...candidates.map((c) => c.transfers));

    candidates.forEach((c) => {
      if (c.totalMin === minTime) c.badges.push({ label: '早', cls: 'is-fast' });
      if (c.fare.ic === minIc) c.badges.push({ label: '安', cls: 'is-cheap' });
      if (c.transfers === minTr) c.badges.push({ label: '楽', cls: 'is-easy' });
    });

    return candidates.slice(0, 4);
  }

  // 定期代計算エンジン（在来線優先、繋がらない場合のみ新幹線定期対応）
  function calcCommuterPass(fromId, toId, passType, daysPerMonth, statuses) {
    let legs = runDijkstra(fromId, toId, statuses, {
      transferWeight: 6,
      opChangeWeight: 10,
      fareWeight: 1.8,
      avoidDelay: false,
      allowShinkansen: false,
    });
    let usedShinkansen = false;
    if (!legs) {
      legs = runDijkstra(fromId, toId, statuses, {
        transferWeight: 6,
        opChangeWeight: 8,
        avoidDelay: false,
        allowShinkansen: true,
      });
      usedShinkansen = true;
    }
    if (!legs) return null;

    const fare = calcRouteFare(legs);
    const rateKey = passType === 'uni' ? 'passUni' : passType === 'high' ? 'passHigh' : 'passWork';
    const breakdown = [];
    let m1 = 0;
    let m3 = 0;
    let m6 = 0;

    fare.opSegments.forEach((seg) => {
      const opInfo = OPERATORS[seg.op];
      const baseMonth = Math.ceil((seg.ic * 60 * (opInfo?.[rateKey] || 0.6)) / 10) * 10;
      const segM3 = Math.ceil((baseMonth * 3 * 0.95) / 10) * 10;
      const segM6 = Math.ceil((baseMonth * 6 * (passType === 'work' ? 0.85 : 0.90)) / 10) * 10;
      m1 += baseMonth;
      m3 += segM3;
      m6 += segM6;
      breakdown.push({
        opName: seg.name,
        fromName: STATION_MAP[seg.from]?.name || seg.from,
        toName: STATION_MAP[seg.to]?.name || seg.to,
        oneWayIc: seg.ic,
        m1: baseMonth,
        m3: segM3,
        m6: segM6,
      });
    });

    // 新幹線区間を含む場合はフレックス定期相当の特急加算
    if (usedShinkansen && fare.expressFee > 0) {
      const expM1 = Math.ceil((fare.expressFee * 42) / 10) * 10;
      m1 += expM1;
      m3 += Math.ceil((expM1 * 3 * 0.95) / 10) * 10;
      m6 += Math.ceil((expM1 * 6 * 0.90) / 10) * 10;
    }

    const roundTripIc = fare.ic * 2;
    const payAsYouGoMonth = roundTripIc * daysPerMonth;
    const breakEvenM1 = roundTripIc > 0 ? Math.ceil(m1 / roundTripIc) : 0;
    const breakEvenM6 = roundTripIc > 0 ? Math.ceil((m6 / 6) / roundTripIc) : 0;

    return {
      legs,
      usedShinkansen,
      oneWayIc: fare.ic,
      roundTripIc,
      m1,
      m3,
      m6,
      breakdown,
      payAsYouGoMonth,
      breakEvenM1,
      breakEvenM6,
      saveM1: payAsYouGoMonth - m1,
      saveM6PerMonth: Math.round(payAsYouGoMonth - m6 / 6),
    };
  }

  function getLineDirections(stationId, lineId) {
    const line = LINE_MAP[lineId];
    if (!line) return [];
    const neighbors = (ADJ[stationId] || []).filter((e) => e.lineId === lineId);
    const seen = new Set();
    const dirs = [];
    neighbors.forEach((n) => {
      if (seen.has(n.to)) return;
      seen.add(n.to);
      const allSt = [];
      line.segments.forEach(([a, b]) => {
        if (!allSt.includes(a)) allSt.push(a);
        if (!allSt.includes(b)) allSt.push(b);
      });
      const idxCur = allSt.indexOf(stationId);
      const idxNext = allSt.indexOf(n.to);
      const destId = idxNext > idxCur ? allSt[allSt.length - 1] : allSt[0];
      const destName = destId === stationId ? STATION_MAP[n.to]?.name : STATION_MAP[destId]?.name;
      dirs.push({
        id: n.to,
        label: `${STATION_MAP[n.to]?.name || ''}・${destName || ''}方面`,
        dest: destName || STATION_MAP[n.to]?.name || '終点',
      });
    });
    return dirs;
  }

  function generateTimetable(stationId, lineId, dirIdx, isHoliday) {
    const line = LINE_MAP[lineId];
    if (!line) return {};
    const table = {};
    const seed = (stationId.charCodeAt(0) + lineId.charCodeAt(0) + dirIdx * 7) % 5;
    for (let h = 5; h <= 23; h++) {
      const isRush = !isHoliday && ((h >= 7 && h <= 9) || (h >= 17 && h <= 20));
      const isLate = h === 5 || h >= 22;
      const baseFreq = line.freq || 6;
      const interval = Math.max(2, Math.round(baseFreq * (isRush ? 0.72 : isLate ? 1.5 : isHoliday ? 1.15 : 1)));
      const mins = [];
      let m = (seed + (h % 3) * 2) % interval;
      let count = 0;
      while (m < 60) {
        const typeIdx = line.types.length > 1 && count % 3 === 0 ? 0 : line.types.length - 1;
        mins.push({ min: m, type: line.types[typeIdx], isExpress: typeIdx === 0 && line.types.length > 1 });
        m += interval;
        count++;
      }
      table[h] = mins;
    }
    return table;
  }

  // =========================================================================
  // 4. スタイル & 永続ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ytn-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .ytn-header {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ytn-brand {
        border: none;
        background: none;
        color: var(--text);
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 15px;
        font-weight: 900;
        letter-spacing: -0.02em;
        cursor: pointer;
        padding: 0;
      }
      .ytn-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .ytn-nav { display: flex; gap: 3px; flex-wrap: wrap; }
      .ytn-nav-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 9px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .ytn-nav-btn:hover { background: var(--hover); color: var(--text); }
      .ytn-nav-btn.is-active { background: rgba(16, 185, 129, 0.16); color: #34d399; }
      [data-theme="light"] .ytn-nav-btn.is-active { color: #059669; }
      .ytn-alert-dot {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 16px; height: 16px; padding: 0 4px; border-radius: 999px;
        background: #ef4444; color: #fff; font-size: 9.5px; font-weight: 900;
      }
      .ytn-input, .ytn-select {
        border: 1px solid var(--border); border-radius: 9px;
        background: var(--input-bg); color: var(--text);
        padding: 6px 10px; font-size: 12px; font-family: inherit;
        outline: none; box-sizing: border-box;
      }
      .ytn-input:focus, .ytn-select:focus { border-color: #10b981; }
      .ytn-btn {
        border: 1px solid var(--border); border-radius: 999px;
        background: var(--input-bg); color: var(--text);
        padding: 5px 12px; font-size: 11px; font-weight: 800;
        cursor: pointer; white-space: nowrap;
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      }
      .ytn-btn:hover { background: var(--hover); border-color: var(--border-strong); }
      .ytn-btn.is-primary { border: none; background: linear-gradient(135deg, #10b981, #0ea5e9); color: #fff; }
      .ytn-btn.is-primary:hover { filter: brightness(1.08); }
      .ytn-btn.is-active { background: rgba(16, 185, 129, 0.18); border-color: #10b981; color: #34d399; }
      [data-theme="light"] .ytn-btn.is-active { color: #059669; }
      .ytn-mono { font-family: "JetBrains Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
      .ytn-main {
        flex: 1; min-height: 0; overflow-y: auto;
        padding: 14px 16px 26px; display: flex; flex-direction: column; gap: 14px;
      }
      .ytn-box {
        padding: 14px 16px; border-radius: 13px;
        background: var(--tile-bg); border: 1px solid var(--border);
        display: flex; flex-direction: column; gap: 10px;
      }
      .ytn-search-hero {
        border-radius: 15px; padding: 15px 16px;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(14, 165, 233, 0.12));
        border: 1px solid rgba(16, 185, 129, 0.3);
        display: flex; flex-direction: column; gap: 10px;
      }
      .ytn-search-grid {
        display: grid; grid-template-columns: 1fr auto 1fr auto; gap: 8px; align-items: end;
      }
      @media (max-width: 720px) { .ytn-search-grid { grid-template-columns: 1fr; } }
      .ytn-swap-btn {
        width: 34px; height: 32px; border-radius: 999px;
        border: 1px solid var(--border-strong); background: var(--tile-bg);
        color: var(--text); font-size: 14px; font-weight: 900; cursor: pointer;
      }
      .ytn-chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .ytn-chip {
        border: 1px solid var(--border); border-radius: 999px;
        background: var(--input-bg); color: var(--text);
        padding: 3px 10px; font-size: 10.5px; font-weight: 800; cursor: pointer;
      }
      .ytn-chip:hover { background: var(--hover); }
      .ytn-chip.is-active { background: linear-gradient(135deg, #10b981, #0ea5e9); color: #fff; border-color: transparent; }
      .ytn-ticker {
        padding: 8px 12px; border-radius: 10px;
        background: rgba(245, 158, 11, 0.14); border: 1px solid rgba(245, 158, 11, 0.35);
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 11.5px;
      }
      .ytn-route-card { border-radius: 13px; background: var(--tile-bg); border: 1px solid var(--border); overflow: hidden; }
      .ytn-route-head {
        padding: 12px 15px; background: var(--input-bg); border-bottom: 1px solid var(--border);
        display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      }
      .ytn-badge {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 1px 6px; border-radius: 5px; font-size: 10.5px; font-weight: 900; color: #fff;
      }
      .ytn-badge.is-fast { background: #ef4444; }
      .ytn-badge.is-cheap { background: #0ea5e9; }
      .ytn-badge.is-easy { background: #10b981; }
      .ytn-timeline { padding: 12px 16px; display: flex; flex-direction: column; }
      .ytn-st-node { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 800; flex-wrap: wrap; }
      .ytn-st-dot {
        width: 11px; height: 11px; border-radius: 999px;
        border: 2.5px solid #10b981; background: var(--tile-bg); flex-shrink: 0;
      }
      .ytn-leg-bar {
        margin-left: 4px; padding: 8px 0 8px 16px; border-left: 4px solid #0ea5e9;
        display: flex; flex-direction: column; gap: 3px;
      }
      .ytn-leg-bar.is-walk { border-left-style: dotted; border-left-color: var(--text-muted); }
      .ytn-status-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
      .ytn-line-card {
        padding: 11px 13px; border-radius: 12px; background: var(--tile-bg);
        border: 1px solid var(--border); border-left: 5px solid #10b981;
        display: flex; flex-direction: column; gap: 6px;
      }
      .ytn-st-pill { padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 900; }
      .ytn-st-pill.is-normal { background: rgba(16, 185, 129, 0.16); color: #34d399; }
      [data-theme="light"] .ytn-st-pill.is-normal { color: #059669; }
      .ytn-st-pill.is-delay { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
      [data-theme="light"] .ytn-st-pill.is-delay { color: #b45309; }
      .ytn-st-pill.is-suspend { background: rgba(239, 68, 68, 0.22); color: #f87171; }
      [data-theme="light"] .ytn-st-pill.is-suspend { color: #dc2626; }
      /* 定期代カード */
      .ytn-pass-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
      .ytn-pass-card {
        padding: 14px; border-radius: 13px; background: var(--input-bg);
        border: 1px solid var(--border); display: flex; flex-direction: column; gap: 5px;
      }
      .ytn-pass-card.is-best {
        border-color: #10b981; background: rgba(16, 185, 129, 0.1);
      }
      /* 駅構内図 */
      .ytn-map-layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(240px, 1fr); gap: 12px; align-items: start; }
      @media (max-width: 780px) { .ytn-map-layout { grid-template-columns: 1fr; } }
      .ytn-svg-wrap {
        border-radius: 13px; background: #0f172a; border: 1px solid #1e293b;
        padding: 10px; overflow: hidden;
      }
      .ytn-svg-node { cursor: pointer; transition: opacity 0.12s ease; }
      .ytn-svg-node:hover { opacity: 0.85; }
      /* 発車標・時刻表 */
      .ytn-led-board {
        border-radius: 12px; padding: 12px 14px; background: #0b1120; color: #f8fafc;
        border: 1px solid #1e293b; display: flex; flex-direction: column; gap: 7px;
      }
      .ytn-led-row {
        display: grid; grid-template-columns: 88px 62px 1fr auto; gap: 8px;
        align-items: center; padding: 6px 8px; border-radius: 7px;
        background: rgba(30, 41, 59, 0.72); font-size: 12px;
      }
      .ytn-tt-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
      .ytn-tt-table th, .ytn-tt-table td { padding: 6px 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
      .ytn-tt-table th { width: 44px; text-align: center; background: var(--input-bg); font-weight: 900; }
      .ytn-tt-min { display: inline-block; min-width: 24px; margin: 1px 4px 1px 0; text-align: center; font-weight: 700; }
      .ytn-tt-min.is-exp { color: #f97316; font-weight: 900; }
      .ytn-tt-row-now { background: rgba(16, 185, 129, 0.1); }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      myLines: Array.isArray(raw?.myLines) ? raw.myLines : ['sobu_rapid', 'sobu_local', 'shinkansen_tokaido', 'jr_kyoto_kobe'],
      savedRoutes: Array.isArray(raw?.savedRoutes)
        ? raw.savedRoutes
        : [
            { from: 'funabashi', to: 'tokyo' },
            { from: 'tokyo', to: 'osaka' },
          ],
      history: Array.isArray(raw?.history) ? raw.history : [],
      fareMode: raw?.fareMode === 'ticket' ? 'ticket' : 'ic',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiTransit',
    description: '全国のJR・新幹線・私鉄・地下鉄に対応した運行情報・乗換案内・時刻表・定期代計算・駅構内図の総合鉄道アプリ',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M12 3v8"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/><path d="M8 17l-2 4"/><path d="M16 17l2 4"/><path d="M7 20h10"/></svg>',
    accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
    width: 1020,
    height: 670,
    minWidth: 660,
    minHeight: 480,
    order: 500,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let tab = 'route'; // 'route' | 'pass' | 'map' | 'status' | 'timetable' | 'mypage'
      let statuses = createInitialStatuses();

      // 乗換案内状態
      let fromText = '船橋';
      let toText = '東京';
      let timeVal = formatTimeHM(new Date());
      let timeMode = 'depart';
      let sortMode = 'fast';
      let useShinkansen = true;
      let results = [];
      let lastSearchedPair = null;

      // 定期代計算状態
      let passFromText = '船橋';
      let passToText = '東京';
      let passType = 'work'; // 'work' | 'uni' | 'high'
      let passDays = 20;

      // 駅構内図状態
      let mapStation = 'tokyo';
      let mapFloorIdx = 0;
      let mapFacFilter = 'all'; // 'all' | 'ev' | 'wc' | 'locker' | 'ticket'
      let mapSelectedInfo = null;

      // 運行情報フィルタ
      let statusArea = 'all';
      let statusOpType = 'all'; // 'all' | 'my' | 'jr' | 'private'

      // 時刻表状態
      let ttStation = 'funabashi';
      let ttLine = 'sobu_rapid';
      let ttDirIdx = 0;
      let ttHoliday = false;

      const persist = () => {
        try {
          OS.storage.set(STORAGE_KEY, store);
        } catch {
          // ignore
        }
      };

      const getIssueCount = () => Object.values(statuses).filter((s) => s.status !== 'normal').length;

      body.innerHTML = `
        <div class="ytn-app" tabindex="0">
          <header class="ytn-header">
            <button type="button" class="ytn-brand" id="ytn-logo">
              <span class="ytn-brand-mark">YuiTransit</span>
              <span style="font-size:11px;font-weight:800;color:var(--text-muted)">全国鉄道</span>
            </button>

            <nav class="ytn-nav" id="ytn-nav">
              <button type="button" class="ytn-nav-btn is-active" data-tab="route">🧭 乗換案内</button>
              <button type="button" class="ytn-nav-btn" data-tab="pass">💳 定期代</button>
              <button type="button" class="ytn-nav-btn" data-tab="map">🗺 駅構内図</button>
              <button type="button" class="ytn-nav-btn" data-tab="status">🚨 運行情報 <span class="ytn-alert-dot" id="ytn-issue-badge" hidden>0</span></button>
              <button type="button" class="ytn-nav-btn" data-tab="timetable">🕒 時刻表</button>
              <button type="button" class="ytn-nav-btn" data-tab="mypage">⭐ マイ路線</button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px">
              <span class="ytn-mono" id="ytn-clock" style="font-size:11.5px;color:var(--text-muted);font-weight:800"></span>
              <button type="button" class="ytn-btn" id="ytn-refresh-status">🔄 更新</button>
            </div>
          </header>

          <datalist id="ytn-station-list">
            ${STATIONS.map((s) => `<option value="${esc(s.name)}">${esc(s.kana)}（${esc(s.area)}）</option>`).join('')}
          </datalist>

          <main class="ytn-main" id="ytn-main"></main>
        </div>
      `;

      const mainEl = body.querySelector('#ytn-main');
      const issueBadge = body.querySelector('#ytn-issue-badge');
      const clockEl = body.querySelector('#ytn-clock');

      function updateHeader() {
        body.querySelectorAll('#ytn-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
        const issues = getIssueCount();
        issueBadge.hidden = issues === 0;
        issueBadge.textContent = String(issues);
        clockEl.textContent = formatTimeHM(new Date());
      }

      function toggleMyLine(lineId) {
        const idx = store.myLines.indexOf(lineId);
        if (idx >= 0) store.myLines.splice(idx, 1);
        else store.myLines.unshift(lineId);
        persist();
        return idx < 0;
      }

      function refreshStatuses(silent = false) {
        const nowStr = formatTimeHM(new Date());
        const myAlerts = [];

        LINES.forEach((l) => {
          const cur = statuses[l.id];
          const r = Math.random();
          if (cur.status !== 'normal') {
            if (r < 0.45) {
              statuses[l.id] = { status: 'normal', delayMin: 0, detail: '平常運転に回復しました。', updatedAt: nowStr };
            } else {
              const newDelay = Math.max(5, cur.delayMin + (r < 0.7 ? -5 : 5));
              statuses[l.id] = {
                status: 'delay',
                delayMin: newDelay,
                detail: cur.detail.replace(/約\d+分/, `約${newDelay}分`),
                updatedAt: nowStr,
              };
            }
          } else if (r < 0.08) {
            const reason = DELAY_REASONS[Math.floor(Math.random() * DELAY_REASONS.length)];
            const isSuspend = r < 0.015;
            const delayMin = isSuspend ? 0 : [5, 10, 15, 20][Math.floor(Math.random() * 4)];
            statuses[l.id] = {
              status: isSuspend ? 'suspend' : 'delay',
              delayMin,
              detail: isSuspend
                ? `${reason}の影響で、一部区間の運転を見合わせています。振替輸送をご利用ください。`
                : `${reason}の影響で、上下線に約${delayMin}分の遅れが出ています。`,
              updatedAt: nowStr,
            };
            if (store.myLines.includes(l.id)) {
              myAlerts.push(`${l.short}（${isSuspend ? '運転見合わせ' : `約${delayMin}分遅れ`}）`);
            }
          } else {
            statuses[l.id].updatedAt = nowStr;
          }
        });

        updateHeader();
        if (!silent) {
          if (myAlerts.length) OS.notify('マイ路線の運行情報に変化があります', myAlerts.join(' / '));
          else OS.notify('全国の最新運行情報を更新しました', `遅延・見合わせ：${getIssueCount()}路線`, { silent: true });
        }
        if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
        renderCurrentTab();
      }

      function executeSearch(fromId, toId, recordHistory = true) {
        if (!fromId || !toId || fromId === toId) {
          results = [];
          return;
        }
        const baseMin = parseHMToMin(timeVal);
        const rawRoutes = searchRoutes(fromId, toId, baseMin, timeMode, statuses, useShinkansen);

        if (sortMode === 'cheap') rawRoutes.sort((a, b) => a.fare.ic - b.fare.ic || a.totalMin - b.totalMin);
        else if (sortMode === 'easy') rawRoutes.sort((a, b) => a.transfers - b.transfers || a.totalMin - b.totalMin);
        else rawRoutes.sort((a, b) => a.totalMin - b.totalMin || a.transfers - b.transfers);

        results = rawRoutes;
        lastSearchedPair = { fromId, toId };

        if (recordHistory) {
          store.history = store.history.filter((h) => !(h.from === fromId && h.to === toId));
          store.history.unshift({ from: fromId, to: toId, at: Date.now() });
          if (store.history.length > 14) store.history.length = 14;
          persist();
        }
      }

      function openStationMap(stationId) {
        if (!STATION_MAP[stationId]) return;
        mapStation = stationId;
        mapFloorIdx = 0;
        mapFacFilter = 'all';
        mapSelectedInfo = null;
        renderMapView();
      }

      function openPassCalc(fromId, toId) {
        passFromText = STATION_MAP[fromId]?.name || passFromText;
        passToText = STATION_MAP[toId]?.name || passToText;
        renderPassView();
      }

      // ===== 1. 乗換案内画面 =====
      function renderRouteView() {
        tab = 'route';
        updateHeader();

        const delayedLines = LINES.filter((l) => statuses[l.id]?.status !== 'normal');
        const isSaved =
          lastSearchedPair &&
          store.savedRoutes.some((r) => r.from === lastSearchedPair.fromId && r.to === lastSearchedPair.toId);
        const quickPairs = [
          ['船橋', '東京'], ['東京', '大阪・梅田'], ['大阪・梅田', '京都'],
          ['名古屋', '難波'], ['博多', '鹿児島中央'], ['札幌', '新千歳空港'],
        ];

        mainEl.innerHTML = `
          ${
            delayedLines.length
              ? `
            <div class="ytn-ticker">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <strong style="color:#f59e0b">⚠ 全国運行情報</strong>
                <span>${delayedLines
                  .slice(0, 3)
                  .map((l) => `${esc(l.short)}（${statuses[l.id].status === 'suspend' ? '見合わせ' : `約${statuses[l.id].delayMin}分遅れ`}）`)
                  .join(' ／ ')}${delayedLines.length > 3 ? ` 他${delayedLines.length - 3}路線` : ''}</span>
              </div>
              <button type="button" class="ytn-btn" id="ytn-go-status">運行一覧 ▸</button>
            </div>
          `
              : ''
          }

          <section class="ytn-search-hero">
            <div class="ytn-search-grid">
              <div>
                <label style="display:block;font-size:10.5px;font-weight:800;color:var(--text-muted);margin-bottom:3px">出発駅（全国56駅対応）</label>
                <input type="text" class="ytn-input" id="ytn-from" list="ytn-station-list" value="${esc(fromText)}" placeholder="例：船橋、東京、大阪・梅田" style="width:100%" />
              </div>
              <button type="button" class="ytn-swap-btn" id="ytn-swap" title="入れ替え">⇄</button>
              <div>
                <label style="display:block;font-size:10.5px;font-weight:800;color:var(--text-muted);margin-bottom:3px">到着駅</label>
                <input type="text" class="ytn-input" id="ytn-to" list="ytn-station-list" value="${esc(toText)}" placeholder="例：東京、博多、札幌" style="width:100%" />
              </div>
              <button type="button" class="ytn-btn is-primary" id="ytn-search-btn" style="height:33px;padding:0 18px;font-size:12.5px">🔍 検索</button>
            </div>

            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <input type="time" class="ytn-input ytn-mono" id="ytn-time" value="${esc(timeVal)}" style="padding:4px 8px" />
                <select class="ytn-select" id="ytn-tmode" style="padding:4px 8px">
                  <option value="depart"${timeMode === 'depart' ? ' selected' : ''}>出発</option>
                  <option value="arrive"${timeMode === 'arrive' ? ' selected' : ''}>到着</option>
                </select>
                <button type="button" class="ytn-btn" id="ytn-now-btn">現在時刻</button>
                <select class="ytn-select" id="ytn-sort" style="padding:4px 8px">
                  <option value="fast"${sortMode === 'fast' ? ' selected' : ''}>早い順</option>
                  <option value="cheap"${sortMode === 'cheap' ? ' selected' : ''}>安い順</option>
                  <option value="easy"${sortMode === 'easy' ? ' selected' : ''}>乗換少ない順</option>
                </select>
                <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;cursor:pointer">
                  <input type="checkbox" id="ytn-use-shinkansen"${useShinkansen ? ' checked' : ''} /> 新幹線を利用
                </label>
              </div>
              <div style="display:flex;align-items:center;gap:5px">
                <button type="button" class="ytn-chip${store.fareMode === 'ic' ? ' is-active' : ''}" data-fare="ic">IC優先</button>
                <button type="button" class="ytn-chip${store.fareMode === 'ticket' ? ' is-active' : ''}" data-fare="ticket">きっぷ</button>
              </div>
            </div>

            <div class="ytn-chips">
              <span style="font-size:10.5px;color:var(--text-muted);font-weight:800">全国サンプル区間：</span>
              ${quickPairs.map(([f, t]) => `<button type="button" class="ytn-chip" data-quick-pair="${esc(f)}|${esc(t)}">${esc(f)} → ${esc(t)}</button>`).join('')}
            </div>
          </section>

          <section style="display:flex;flex-direction:column;gap:12px">
            ${
              results.length
                ? `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
                <strong style="font-size:13.5px">
                  ${esc(STATION_MAP[lastSearchedPair.fromId].name)} → ${esc(STATION_MAP[lastSearchedPair.toId].name)} の検索結果（${results.length}件）
                </strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="ytn-btn" id="ytn-jump-pass">💳 この区間の定期代を計算</button>
                  <button type="button" class="ytn-btn${isSaved ? ' is-active' : ''}" id="ytn-save-route">${isSaved ? '★ マイ区間登録済' : '☆ マイ区間に保存'}</button>
                </div>
              </div>
              ${results
                .map((rt, idx) => {
                  const fareVal = store.fareMode === 'ic' ? rt.fare.ic : rt.fare.ticket;
                  return `
                    <article class="ytn-route-card">
                      <div class="ytn-route-head">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                          <span style="font-size:11px;font-weight:900;color:var(--text-muted)">ルート ${idx + 1}</span>
                          <strong class="ytn-mono" style="font-size:16px">${rt.depTime} → ${rt.arrTime}</strong>
                          <span style="font-weight:900;color:#10b981">${rt.totalMin >= 60 ? `${Math.floor(rt.totalMin / 60)}時間${rt.totalMin % 60}分` : `${rt.totalMin}分`}</span>
                          ${rt.badges.map((b) => `<span class="ytn-badge ${b.cls}">${b.label}</span>`).join('')}
                          ${rt.delayTotal > 0 ? `<span class="ytn-st-pill is-delay">⚠ 遅延考慮 (+${rt.delayTotal}分)</span>` : ''}
                          ${rt.hasSuspend ? `<span class="ytn-st-pill is-suspend">⛔ 見合わせ区間あり</span>` : ''}
                        </div>
                        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                          <span style="font-size:11.5px;color:var(--text-muted)">乗換 <strong>${rt.transfers}回</strong></span>
                          <div style="text-align:right">
                            <strong class="ytn-mono" style="font-size:16px">${store.fareMode === 'ic' ? 'IC' : '切符'} ¥${fareVal.toLocaleString()}</strong>
                            ${rt.fare.expressFee > 0 ? `<div style="font-size:10px;color:var(--text-muted)">うち特急券 ¥${rt.fare.expressFee.toLocaleString()}</div>` : ''}
                          </div>
                        </div>
                      </div>

                      <div class="ytn-timeline">
                        ${rt.legs
                          .map((leg, lIdx) => {
                            const isWalk = leg.lineId === 'walk';
                            const line = isWalk ? null : LINE_MAP[leg.lineId];
                            const fromSt = STATION_MAP[leg.from];
                            const toSt = STATION_MAP[leg.to];
                            const isLast = lIdx === rt.legs.length - 1;
                            return `
                              <div class="ytn-st-node">
                                <span class="ytn-st-dot" style="border-color:${isWalk ? '#94a3b8' : line.color}"></span>
                                <span class="ytn-mono" style="font-size:11.5px;color:var(--text-muted);min-width:40px">${leg.depTime}</span>
                                <span>${esc(fromSt.name)}</span>
                                <div style="margin-left:auto;display:flex;gap:4px">
                                  <button type="button" class="ytn-chip" data-open-map="${esc(leg.from)}" style="font-size:10px">🗺 構内図</button>
                                  ${!isWalk ? `<button type="button" class="ytn-chip" data-open-tt="${esc(leg.from)}:${esc(leg.lineId)}" style="font-size:10px">🕒 時刻表</button>` : ''}
                                </div>
                              </div>
                              <div class="ytn-leg-bar${isWalk ? ' is-walk' : ''}" style="${!isWalk ? `border-left-color:${line.color}` : ''}">
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                                  <strong style="color:${isWalk ? 'var(--text-muted)' : line.color}">${isWalk ? '🚶 徒歩連絡通路' : `${line.isShinkansen ? '🚅 ' : ''}${esc(line.name)}`}</strong>
                                  <span style="font-size:11px;color:var(--text-muted)">
                                    ${leg.time + leg.delayExtra}分${!isWalk ? `（${leg.stops}駅・${leg.platform}番線発）` : ''}
                                  </span>
                                  ${
                                    leg.status.status === 'delay'
                                      ? `<span class="ytn-st-pill is-delay">約${leg.status.delayMin}分遅れ</span>`
                                      : leg.status.status === 'suspend'
                                      ? `<span class="ytn-st-pill is-suspend">運転見合わせ中</span>`
                                      : ''
                                  }
                                </div>
                              </div>
                              ${
                                isLast
                                  ? `
                                <div class="ytn-st-node">
                                  <span class="ytn-st-dot" style="border-color:#0ea5e9;background:#0ea5e9"></span>
                                  <span class="ytn-mono" style="font-size:11.5px;color:var(--text-muted);min-width:40px">${leg.arrTime}</span>
                                  <span>${esc(toSt.name)} <span style="font-size:10.5px;color:var(--text-muted);font-weight:700">到着</span></span>
                                  <button type="button" class="ytn-chip" data-open-map="${esc(leg.to)}" style="margin-left:auto;font-size:10px">🗺 構内図</button>
                                </div>
                              `
                                  : ''
                              }
                            `;
                          })
                          .join('')}
                      </div>
                    </article>
                  `;
                })
                .join('')}
            `
                : '<div class="ytn-box" style="padding:36px;text-align:center;color:var(--text-muted)">出発駅と到着駅を入力して「🔍 検索」を押してください。</div>'
            }
          </section>
        `;

        const triggerSearch = () => {
          fromText = mainEl.querySelector('#ytn-from').value.trim();
          toText = mainEl.querySelector('#ytn-to').value.trim();
          timeVal = mainEl.querySelector('#ytn-time').value || formatTimeHM(new Date());
          timeMode = mainEl.querySelector('#ytn-tmode').value;
          sortMode = mainEl.querySelector('#ytn-sort').value;
          useShinkansen = mainEl.querySelector('#ytn-use-shinkansen').checked;

          const sFrom = resolveStation(fromText);
          const sTo = resolveStation(toText);
          if (!sFrom || !sTo) {
            OS.notify('駅が見つかりませんでした', '候補一覧から全国の主要駅を選択してください', { silent: true });
            return;
          }
          if (sFrom.id === sTo.id) {
            OS.notify('出発駅と到着駅が同じです', '', { silent: true });
            return;
          }
          fromText = sFrom.name;
          toText = sTo.name;
          executeSearch(sFrom.id, sTo.id, true);
          renderRouteView();
        };

        mainEl.querySelector('#ytn-search-btn')?.addEventListener('click', triggerSearch);
        mainEl.querySelector('#ytn-from')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') triggerSearch(); });
        mainEl.querySelector('#ytn-to')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') triggerSearch(); });
        mainEl.querySelector('#ytn-swap')?.addEventListener('click', () => {
          const f = mainEl.querySelector('#ytn-from').value;
          const t = mainEl.querySelector('#ytn-to').value;
          fromText = t;
          toText = f;
          const sFrom = resolveStation(fromText);
          const sTo = resolveStation(toText);
          if (sFrom && sTo && sFrom.id !== sTo.id) executeSearch(sFrom.id, sTo.id, false);
          renderRouteView();
        });
        mainEl.querySelector('#ytn-now-btn')?.addEventListener('click', () => {
          timeVal = formatTimeHM(new Date());
          if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
          renderRouteView();
        });
        mainEl.querySelector('#ytn-sort')?.addEventListener('change', (e) => {
          sortMode = e.target.value;
          if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
          renderRouteView();
        });
        mainEl.querySelector('#ytn-use-shinkansen')?.addEventListener('change', (e) => {
          useShinkansen = e.target.checked;
          if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
          renderRouteView();
        });
        mainEl.querySelectorAll('[data-fare]').forEach((b) => {
          b.addEventListener('click', () => {
            store.fareMode = b.dataset.fare;
            persist();
            renderRouteView();
          });
        });
        mainEl.querySelectorAll('[data-quick-pair]').forEach((b) => {
          b.addEventListener('click', () => {
            const [f, t] = b.dataset.quickPair.split('|');
            fromText = f;
            toText = t;
            const sFrom = resolveStation(f);
            const sTo = resolveStation(t);
            if (sFrom && sTo) executeSearch(sFrom.id, sTo.id, true);
            renderRouteView();
          });
        });
        mainEl.querySelector('#ytn-go-status')?.addEventListener('click', renderStatusView);
        mainEl.querySelector('#ytn-jump-pass')?.addEventListener('click', () => {
          if (lastSearchedPair) openPassCalc(lastSearchedPair.fromId, lastSearchedPair.toId);
        });
        mainEl.querySelector('#ytn-save-route')?.addEventListener('click', () => {
          if (!lastSearchedPair) return;
          const { fromId, toId } = lastSearchedPair;
          const idx = store.savedRoutes.findIndex((r) => r.from === fromId && r.to === toId);
          if (idx >= 0) store.savedRoutes.splice(idx, 1);
          else store.savedRoutes.unshift({ from: fromId, to: toId });
          persist();
          renderRouteView();
        });
        mainEl.querySelectorAll('[data-open-map]').forEach((b) => {
          b.addEventListener('click', () => openStationMap(b.dataset.openMap));
        });
        mainEl.querySelectorAll('[data-open-tt]').forEach((b) => {
          b.addEventListener('click', () => {
            const [stId, lnId] = b.dataset.openTt.split(':');
            ttStation = stId;
            ttLine = lnId;
            ttDirIdx = 0;
            renderTimetableView();
          });
        });
      }

      // ===== 2. 定期代計算画面 =====
      function renderPassView() {
        tab = 'pass';
        updateHeader();

        const sFrom = resolveStation(passFromText);
        const sTo = resolveStation(passToText);
        const calc = sFrom && sTo && sFrom.id !== sTo.id ? calcCommuterPass(sFrom.id, sTo.id, passType, passDays, statuses) : null;
        const passLabel = passType === 'uni' ? '通学（大学）' : passType === 'high' ? '通学（高校）' : '通勤';

        mainEl.innerHTML = `
          <section class="ytn-search-hero">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <strong style="font-size:14px">💳 定期代計算・損益分岐点シミュレーター</strong>
              <div class="ytn-chips">
                <button type="button" class="ytn-chip${passType === 'work' ? ' is-active' : ''}" data-ptype="work">通勤定期</button>
                <button type="button" class="ytn-chip${passType === 'uni' ? ' is-active' : ''}" data-ptype="uni">通学（大学）</button>
                <button type="button" class="ytn-chip${passType === 'high' ? ' is-active' : ''}" data-ptype="high">通学（高校）</button>
              </div>
            </div>

            <div class="ytn-search-grid">
              <div>
                <label style="display:block;font-size:10.5px;font-weight:800;color:var(--text-muted);margin-bottom:3px">出発駅</label>
                <input type="text" class="ytn-input" id="ytn-p-from" list="ytn-station-list" value="${esc(passFromText)}" style="width:100%" />
              </div>
              <button type="button" class="ytn-swap-btn" id="ytn-p-swap">⇄</button>
              <div>
                <label style="display:block;font-size:10.5px;font-weight:800;color:var(--text-muted);margin-bottom:3px">到着駅</label>
                <input type="text" class="ytn-input" id="ytn-p-to" list="ytn-station-list" value="${esc(passToText)}" style="width:100%" />
              </div>
              <button type="button" class="ytn-btn is-primary" id="ytn-p-calc" style="height:33px;padding:0 18px">計算する</button>
            </div>

            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
              <span style="font-size:11.5px;font-weight:800">月間の出社・通学日数：<strong class="ytn-mono" id="ytn-p-days-lbl" style="color:#10b981;font-size:13px">${passDays}日</strong></span>
              <input type="range" id="ytn-p-days" min="4" max="28" value="${passDays}" style="width:180px;accent-color:#10b981" />
              <div class="ytn-chips">
                <button type="button" class="ytn-chip" data-pdays="8">週2日(8日)</button>
                <button type="button" class="ytn-chip" data-pdays="12">週3日(12日)</button>
                <button type="button" class="ytn-chip" data-pdays="20">週5日(20日)</button>
              </div>
            </div>
          </section>

          ${
            calc
              ? `
            <section class="ytn-box">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <strong style="font-size:14px">${esc(sFrom.name)} ⇄ ${esc(sTo.name)}（${passLabel}定期）</strong>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px">
                    経由：${calc.legs.filter((l) => l.lineId !== 'walk').map((l) => esc(LINE_MAP[l.lineId].short)).join(' → ')}
                    ／ 片道IC ¥${calc.oneWayIc.toLocaleString()}（往復 ¥${calc.roundTripIc.toLocaleString()}）
                  </div>
                </div>
                <span class="ytn-st-pill ${calc.saveM6PerMonth > 0 ? 'is-normal' : 'is-delay'}" style="font-size:11.5px;padding:4px 10px">
                  ${
                    calc.saveM6PerMonth > 0
                      ? `✔ 月${passDays}日利用なら定期券がお得（6ヶ月定期で月 ¥${calc.saveM6PerMonth.toLocaleString()} 節約）`
                      : `💡 月${passDays}日利用なら都度IC払いがお得（定期は月${calc.breakEvenM6}日以上で元が取れます）`
                  }
                </span>
              </div>

              ${calc.usedShinkansen ? '<div style="font-size:11px;color:#f59e0b;font-weight:700">※ 在来線直通経路がない区間のため、新幹線自由席定期（フレックス相当）の概算を含めています。</div>' : ''}

              <div class="ytn-pass-grid">
                <div class="ytn-pass-card">
                  <span style="font-size:11px;font-weight:800;color:var(--text-muted)">1ヶ月定期</span>
                  <strong class="ytn-mono" style="font-size:21px">¥${calc.m1.toLocaleString()}</strong>
                  <div style="font-size:11px;color:var(--text-muted)">元が取れる日数：<strong style="color:var(--text)">月 ${calc.breakEvenM1}往復〜</strong></div>
                  <div style="font-size:11px;font-weight:800;color:${calc.saveM1 >= 0 ? '#10b981' : '#f59e0b'}">
                    都度払い比：${calc.saveM1 >= 0 ? `¥${calc.saveM1.toLocaleString()} お得` : `¥${Math.abs(calc.saveM1).toLocaleString()} 割高`}
                  </div>
                </div>
                <div class="ytn-pass-card">
                  <span style="font-size:11px;font-weight:800;color:var(--text-muted)">3ヶ月定期（5%割引相当）</span>
                  <strong class="ytn-mono" style="font-size:21px">¥${calc.m3.toLocaleString()}</strong>
                  <div style="font-size:11px;color:var(--text-muted)">1ヶ月あたり：<strong class="ytn-mono">¥${Math.round(calc.m3 / 3).toLocaleString()}</strong></div>
                  <div style="font-size:11px;color:var(--text-muted)">1ヶ月×3回より <strong style="color:#10b981">¥${(calc.m1 * 3 - calc.m3).toLocaleString()} お得</strong></div>
                </div>
                <div class="ytn-pass-card is-best">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font-size:11px;font-weight:900;color:#10b981">6ヶ月定期（最安）</span>
                    <span class="ytn-badge is-easy">おすすめ</span>
                  </div>
                  <strong class="ytn-mono" style="font-size:21px">¥${calc.m6.toLocaleString()}</strong>
                  <div style="font-size:11px;color:var(--text-muted)">1ヶ月あたり：<strong class="ytn-mono">¥${Math.round(calc.m6 / 6).toLocaleString()}</strong>（月 ${calc.breakEvenM6}往復〜お得）</div>
                  <div style="font-size:11px;color:var(--text-muted)">1ヶ月×6回より <strong style="color:#10b981">¥${(calc.m1 * 6 - calc.m6).toLocaleString()} お得</strong></div>
                </div>
              </div>

              <div style="margin-top:4px">
                <strong style="font-size:12px">鉄道会社別の内訳（連絡定期）</strong>
                <table class="ytn-tt-table" style="margin-top:6px">
                  <tr>
                    <th style="width:auto;text-align:left">鉄道会社 / 区間</th>
                    <th style="width:85px">片道IC</th>
                    <th style="width:90px">1ヶ月</th>
                    <th style="width:90px">3ヶ月</th>
                    <th style="width:90px">6ヶ月</th>
                  </tr>
                  ${calc.breakdown
                    .map(
                      (b) => `
                    <tr>
                      <td><strong>${esc(b.opName)}</strong> <span style="color:var(--text-muted)">（${esc(b.fromName)}〜${esc(b.toName)}）</span></td>
                      <td class="ytn-mono" style="text-align:right">¥${b.oneWayIc.toLocaleString()}</td>
                      <td class="ytn-mono" style="text-align:right">¥${b.m1.toLocaleString()}</td>
                      <td class="ytn-mono" style="text-align:right">¥${b.m3.toLocaleString()}</td>
                      <td class="ytn-mono" style="text-align:right;font-weight:900">¥${b.m6.toLocaleString()}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </table>
                <div style="font-size:10.5px;color:var(--text-muted);margin-top:6px">
                  ※ 月${passDays}日 都度IC往復した場合の月額合計：<strong>¥${calc.payAsYouGoMonth.toLocaleString()}</strong>（概算モデルに基づく算出）
                </div>
              </div>
            </section>
          `
              : '<div class="ytn-box" style="padding:36px;text-align:center;color:var(--text-muted)">異なる2駅を入力して「計算する」を押してください。</div>'
          }
        `;

        const recalc = () => {
          passFromText = mainEl.querySelector('#ytn-p-from').value.trim();
          passToText = mainEl.querySelector('#ytn-p-to').value.trim();
          renderPassView();
        };
        mainEl.querySelector('#ytn-p-calc')?.addEventListener('click', recalc);
        mainEl.querySelector('#ytn-p-swap')?.addEventListener('click', () => {
          const f = mainEl.querySelector('#ytn-p-from').value;
          const t = mainEl.querySelector('#ytn-p-to').value;
          passFromText = t;
          passToText = f;
          renderPassView();
        });
        mainEl.querySelectorAll('[data-ptype]').forEach((b) => {
          b.addEventListener('click', () => {
            passType = b.dataset.ptype;
            renderPassView();
          });
        });
        const slider = mainEl.querySelector('#ytn-p-days');
        slider?.addEventListener('input', (e) => {
          passDays = Number(e.target.value);
          const lbl = mainEl.querySelector('#ytn-p-days-lbl');
          if (lbl) lbl.textContent = `${passDays}日`;
        });
        slider?.addEventListener('change', renderPassView);
        mainEl.querySelectorAll('[data-pdays]').forEach((b) => {
          b.addEventListener('click', () => {
            passDays = Number(b.dataset.pdays);
            renderPassView();
          });
        });
      }

      // ===== 3. 駅構内図画面（SVGインタラクティブ） =====
      function renderMapView() {
        tab = 'map';
        updateHeader();

        const st = STATION_MAP[mapStation] || STATIONS[0];
        const mapData = getStationMapData(st.id);
        if (mapFloorIdx >= mapData.floors.length) mapFloorIdx = 0;
        const floor = mapData.floors[mapFloorIdx];
        const facMeta = {
          ev: { icon: '🛗', color: '#38bdf8', label: 'エレベーター' },
          wc: { icon: '🚻', color: '#a78bfa', label: 'トイレ' },
          locker: { icon: '🛅', color: '#fbbf24', label: 'ロッカー' },
          ticket: { icon: '🎫', color: '#34d399', label: '窓口・券売機' },
        };

        const facilities = (floor.facilities || []).filter((f) => mapFacFilter === 'all' || f.type === mapFacFilter);

        // SVG描画
        let svgBody = '';
        if (floor.tracks) {
          const rowH = Math.min(36, Math.floor(220 / Math.max(1, floor.tracks.length)));
          svgBody += floor.tracks
            .map((tr, i) => {
              const y = 32 + i * (rowH + 8);
              return `
                <g class="ytn-svg-node" data-map-item="track:${i}">
                  <rect x="24" y="${y}" width="572" height="${rowH}" rx="7" fill="#1e293b" stroke="${tr.color}" stroke-width="2" />
                  <rect x="24" y="${y}" width="92" height="${rowH}" rx="6" fill="${tr.color}" />
                  <text x="70" y="${y + rowH / 2 + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900">${esc(tr.num)}</text>
                  <text x="128" y="${y + rowH / 2 + 4}" fill="#f8fafc" font-size="12" font-weight="800">${esc(tr.name)}</text>
                  <text x="584" y="${y + rowH / 2 + 4}" text-anchor="end" fill="#94a3b8" font-size="10.5">${esc(tr.dir)}</text>
                </g>
              `;
            })
            .join('');
        } else if (floor.gates) {
          svgBody += `
            <rect x="30" y="34" width="560" height="230" rx="14" fill="#1e293b" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 4" />
            <text x="310" y="56" text-anchor="middle" fill="#64748b" font-size="11" font-weight="800">改札・自由通路コンコースエリア</text>
            <line x1="60" y1="150" x2="560" y2="150" stroke="#334155" stroke-width="14" stroke-linecap="round" />
            ${floor.gates
              .map(
                (g, i) => `
              <g class="ytn-svg-node" data-map-item="gate:${i}">
                <rect x="${g.x - 68}" y="${g.y - 20}" width="136" height="40" rx="9" fill="#0f766e" stroke="#2dd4bf" stroke-width="1.8" />
                <text x="${g.x}" y="${g.y + 4}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="900">${esc(g.name)}</text>
              </g>
            `
              )
              .join('')}
          `;
        }

        // 設備ピンを重ねる
        svgBody += facilities
          .map((f, i) => {
            const meta = facMeta[f.type] || { icon: '●', color: '#fff' };
            return `
              <g class="ytn-svg-node" data-map-item="fac:${i}">
                <circle cx="${f.x}" cy="${f.y}" r="14" fill="#0b1120" stroke="${meta.color}" stroke-width="2.2" />
                <text x="${f.x}" y="${f.y + 5}" text-anchor="middle" font-size="13">${meta.icon}</text>
              </g>
            `;
          })
          .join('');

        const popularMapStations = ['tokyo', 'funabashi', 'shinjuku', 'osaka', 'nagoya', 'kyoto', 'hakata', 'sapporo'];

        mainEl.innerHTML = `
          <section class="ytn-box">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong style="font-size:14px">🗺 駅構内図</strong>
              <select class="ytn-select" id="ytn-map-st">
                ${STATIONS.map((s) => `<option value="${s.id}"${mapStation === s.id ? ' selected' : ''}>${esc(s.name)}駅（${esc(s.area)}）</option>`).join('')}
              </select>
              <div class="ytn-chips">
                ${mapData.floors.map((fl, i) => `<button type="button" class="ytn-chip${mapFloorIdx === i ? ' is-active' : ''}" data-mfloor="${i}">${esc(fl.label)}</button>`).join('')}
              </div>
            </div>
            <div class="ytn-chips">
              <span style="font-size:10.5px;color:var(--text-muted);font-weight:800">主要駅ショートカット：</span>
              ${popularMapStations.map((id) => `<button type="button" class="ytn-chip${mapStation === id ? ' is-active' : ''}" data-mquick="${id}">${esc(STATION_MAP[id].name)}</button>`).join('')}
            </div>
            <div class="ytn-chips">
              <span style="font-size:10.5px;color:var(--text-muted);font-weight:800">設備フィルタ：</span>
              <button type="button" class="ytn-chip${mapFacFilter === 'all' ? ' is-active' : ''}" data-mfac="all">すべて表示</button>
              <button type="button" class="ytn-chip${mapFacFilter === 'ev' ? ' is-active' : ''}" data-mfac="ev">🛗 エレベーター</button>
              <button type="button" class="ytn-chip${mapFacFilter === 'wc' ? ' is-active' : ''}" data-mfac="wc">🚻 トイレ</button>
              <button type="button" class="ytn-chip${mapFacFilter === 'locker' ? ' is-active' : ''}" data-mfac="locker">🛅 ロッカー</button>
              <button type="button" class="ytn-chip${mapFacFilter === 'ticket' ? ' is-active' : ''}" data-mfac="ticket">🎫 窓口・券売機</button>
            </div>
          </section>

          <section class="ytn-map-layout">
            <div class="ytn-svg-wrap">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding:0 4px">
                <strong style="color:#f8fafc;font-size:13px">${esc(st.name)}駅 — ${esc(floor.label)}</strong>
                <span style="font-size:10.5px;color:#94a3b8">ホーム・改札・アイコンをクリックで詳細表示</span>
              </div>
              <svg viewBox="0 0 620 290" width="100%" style="display:block">${svgBody}</svg>
            </div>

            <aside class="ytn-box">
              <strong style="font-size:13.5px">${mapSelectedInfo ? esc(mapSelectedInfo.title) : `📍 ${esc(st.name)}駅 構内ガイド`}</strong>
              <p style="margin:0;font-size:11.5px;line-height:1.6;color:var(--text)">
                ${mapSelectedInfo ? esc(mapSelectedInfo.body) : esc(mapData.note)}
              </p>
              ${mapSelectedInfo?.sub ? `<div style="padding:7px 10px;border-radius:8px;background:var(--input-bg);font-size:11px;font-weight:800;color:#10b981">${esc(mapSelectedInfo.sub)}</div>` : ''}

              <div style="border-top:1px solid var(--border);padding-top:8px;display:flex;flex-direction:column;gap:6px">
                <strong style="font-size:12px">主な出口案内</strong>
                ${mapData.exits
                  .map(
                    (ex) => `
                  <div style="padding:6px 8px;border-radius:8px;background:var(--input-bg)">
                    <div style="font-weight:800">${esc(ex.name)} <span style="font-size:10px;color:var(--text-muted)">（${esc(ex.side)}）</span></div>
                    <div style="font-size:11px;color:var(--text-muted)">${esc(ex.desc)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
                <button type="button" class="ytn-btn" id="ytn-map-to-tt">🕒 この駅の時刻表</button>
                <button type="button" class="ytn-btn is-primary" id="ytn-map-to-route">🧭 この駅から乗換検索</button>
              </div>
            </aside>
          </section>
        `;

        mainEl.querySelector('#ytn-map-st')?.addEventListener('change', (e) => openStationMap(e.target.value));
        mainEl.querySelectorAll('[data-mquick]').forEach((b) => {
          b.addEventListener('click', () => openStationMap(b.dataset.mquick));
        });
        mainEl.querySelectorAll('[data-mfloor]').forEach((b) => {
          b.addEventListener('click', () => {
            mapFloorIdx = Number(b.dataset.mfloor);
            mapSelectedInfo = null;
            renderMapView();
          });
        });
        mainEl.querySelectorAll('[data-mfac]').forEach((b) => {
          b.addEventListener('click', () => {
            mapFacFilter = b.dataset.mfac;
            renderMapView();
          });
        });
        mainEl.querySelectorAll('[data-map-item]').forEach((el) => {
          el.addEventListener('click', () => {
            const [kind, idxStr] = el.dataset.mapItem.split(':');
            const idx = Number(idxStr);
            if (kind === 'track' && floor.tracks?.[idx]) {
              const t = floor.tracks[idx];
              mapSelectedInfo = { title: `${t.num}｜${t.name}`, body: `方面：${t.dir}`, sub: `💡 ${t.car}` };
            } else if (kind === 'gate' && floor.gates?.[idx]) {
              const g = floor.gates[idx];
              mapSelectedInfo = { title: `🚪 ${g.name}`, body: g.desc, sub: 'ICカード・モバイルSuica/ICOCA対応' };
            } else if (kind === 'fac' && facilities[idx]) {
              const f = facilities[idx];
              mapSelectedInfo = { title: `${facMeta[f.type]?.icon || ''} ${f.label}`, body: f.detail, sub: `${floor.label} に設置` };
            }
            renderMapView();
          });
        });
        mainEl.querySelector('#ytn-map-to-tt')?.addEventListener('click', () => {
          ttStation = st.id;
          ttDirIdx = 0;
          renderTimetableView();
        });
        mainEl.querySelector('#ytn-map-to-route')?.addEventListener('click', () => {
          fromText = st.name;
          renderRouteView();
        });
      }

      // ===== 4. 全国運行情報画面 =====
      function renderStatusView() {
        tab = 'status';
        updateHeader();

        let list = [...LINES];
        if (statusArea !== 'all') list = list.filter((l) => l.region === statusArea);
        if (statusOpType === 'my') list = list.filter((l) => store.myLines.includes(l.id));
        else if (statusOpType === 'jr') list = list.filter((l) => OPERATORS[l.op]?.type === 'jr');
        else if (statusOpType === 'private') list = list.filter((l) => OPERATORS[l.op]?.type === 'private');

        const rank = (l) => {
          const st = statuses[l.id]?.status;
          const base = st === 'suspend' ? 0 : st === 'delay' ? 1 : 2;
          return base * 2 + (store.myLines.includes(l.id) ? 0 : 1);
        };
        list.sort((a, b) => rank(a) - rank(b));

        mainEl.innerHTML = `
          <section class="ytn-box" style="gap:8px">
            <div class="ytn-chips" id="ytn-area-tabs">
              ${AREAS.map((a) => `<button type="button" class="ytn-chip${statusArea === a.id ? ' is-active' : ''}" data-area="${a.id}">${esc(a.label)}</button>`).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="ytn-chips" id="ytn-op-tabs">
                <button type="button" class="ytn-chip${statusOpType === 'all' ? ' is-active' : ''}" data-op="all">JR・私鉄すべて（${list.length}）</button>
                <button type="button" class="ytn-chip${statusOpType === 'my' ? ' is-active' : ''}" data-op="my">⭐ マイ路線（${store.myLines.length}）</button>
                <button type="button" class="ytn-chip${statusOpType === 'jr' ? ' is-active' : ''}" data-op="jr">JR各社・新幹線</button>
                <button type="button" class="ytn-chip${statusOpType === 'private' ? ' is-active' : ''}" data-op="private">全国私鉄・地下鉄</button>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="ytn-btn" id="ytn-all-recover">✔ 全路線平常運転</button>
                <button type="button" class="ytn-btn is-primary" id="ytn-st-reload">🔄 最新状況に更新</button>
              </div>
            </div>
          </section>

          <section class="ytn-status-grid">
            ${
              list.length
                ? list
                    .map((l) => {
                      const st = statuses[l.id];
                      const isMy = store.myLines.includes(l.id);
                      const pillCls = st.status === 'suspend' ? 'is-suspend' : st.status === 'delay' ? 'is-delay' : 'is-normal';
                      const pillTxt = st.status === 'suspend' ? '運転見合わせ' : st.status === 'delay' ? `遅延（約${st.delayMin}分）` : '平常運転';
                      return `
                        <article class="ytn-line-card" style="border-left-color:${l.color}">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                            <div>
                              <div style="font-size:10px;color:var(--text-muted);font-weight:700">${esc(OPERATORS[l.op].name)}</div>
                              <strong style="font-size:13px">${l.isShinkansen ? '🚅 ' : ''}${esc(l.name)}</strong>
                            </div>
                            <span class="ytn-st-pill ${pillCls}">${pillTxt}</span>
                          </div>
                          <div style="font-size:11.5px;line-height:1.5">${esc(st.detail)}</div>
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:4px;border-top:1px solid var(--border)">
                            <span class="ytn-mono" style="font-size:10px;color:var(--text-muted)">更新 ${esc(st.updatedAt)}</span>
                            <div style="display:flex;gap:5px">
                              <button type="button" class="ytn-btn" data-toggle-sim="${esc(l.id)}" style="padding:2px 8px;font-size:10px">${st.status === 'normal' ? '遅延テスト' : '復旧'}</button>
                              <button type="button" class="ytn-btn${isMy ? ' is-active' : ''}" data-my-line="${esc(l.id)}" style="padding:2px 8px;font-size:10px">${isMy ? '★ 登録済' : '☆ マイ路線'}</button>
                            </div>
                          </div>
                        </article>
                      `;
                    })
                    .join('')
                : '<div class="ytn-box" style="padding:36px;text-align:center;color:var(--text-muted)">該当する路線がありません。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#ytn-area-tabs')?.addEventListener('click', (e) => {
          const b = e.target.closest('[data-area]');
          if (!b) return;
          statusArea = b.dataset.area;
          renderStatusView();
        });
        mainEl.querySelector('#ytn-op-tabs')?.addEventListener('click', (e) => {
          const b = e.target.closest('[data-op]');
          if (!b) return;
          statusOpType = b.dataset.op;
          renderStatusView();
        });
        mainEl.querySelector('#ytn-st-reload')?.addEventListener('click', () => refreshStatuses(false));
        mainEl.querySelector('#ytn-all-recover')?.addEventListener('click', () => {
          const nowStr = formatTimeHM(new Date());
          LINES.forEach((l) => {
            statuses[l.id] = { status: 'normal', delayMin: 0, detail: '平常通り運転しています。', updatedAt: nowStr };
          });
          if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
          renderStatusView();
        });
        mainEl.querySelectorAll('[data-my-line]').forEach((b) => {
          b.addEventListener('click', () => {
            toggleMyLine(b.dataset.myLine);
            renderStatusView();
          });
        });
        mainEl.querySelectorAll('[data-toggle-sim]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.dataset.toggleSim;
            const nowStr = formatTimeHM(new Date());
            if (statuses[id].status === 'normal') {
              statuses[id] = { status: 'delay', delayMin: 15, detail: '信号確認の影響で上下線に約15分の遅れが出ています。', updatedAt: nowStr };
            } else if (statuses[id].status === 'delay') {
              statuses[id] = { status: 'suspend', delayMin: 0, detail: '安全確認のため一部区間で運転を見合わせています。', updatedAt: nowStr };
            } else {
              statuses[id] = { status: 'normal', delayMin: 0, detail: '平常通り運転しています。', updatedAt: nowStr };
            }
            if (lastSearchedPair) executeSearch(lastSearchedPair.fromId, lastSearchedPair.toId, false);
            renderStatusView();
          });
        });
      }

      // ===== 5. 駅時刻表＆発車標画面 =====
      function renderTimetableView() {
        tab = 'timetable';
        updateHeader();

        const availLines = [...(STATION_LINES[ttStation] || [])];
        if (!availLines.includes(ttLine)) ttLine = availLines[0] || LINES[0].id;
        const line = LINE_MAP[ttLine];
        const dirs = getLineDirections(ttStation, ttLine);
        if (ttDirIdx >= dirs.length) ttDirIdx = 0;
        const curDir = dirs[ttDirIdx] || { label: '方面', dest: '終点' };

        const table = generateTimetable(ttStation, ttLine, ttDirIdx, ttHoliday);
        const now = new Date();
        const nowTotalMin = now.getHours() * 60 + now.getMinutes();

        const upcoming = [];
        for (let h = now.getHours(); h <= 23 && upcoming.length < 3; h++) {
          (table[h] || []).forEach((item) => {
            const tMin = h * 60 + item.min;
            if (tMin >= nowTotalMin && upcoming.length < 3) {
              upcoming.push({ ...item, hour: h, remain: tMin - nowTotalMin });
            }
          });
        }
        const stInfo = statuses[ttLine];

        mainEl.innerHTML = `
          <section class="ytn-box">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <div>
                <label style="display:block;font-size:10px;color:var(--text-muted);font-weight:800">駅</label>
                <select class="ytn-select" id="ytn-tt-st">
                  ${STATIONS.map((s) => `<option value="${s.id}"${ttStation === s.id ? ' selected' : ''}>${esc(s.name)}駅（${esc(s.area)}）</option>`).join('')}
                </select>
              </div>
              <div>
                <label style="display:block;font-size:10px;color:var(--text-muted);font-weight:800">路線</label>
                <select class="ytn-select" id="ytn-tt-ln">
                  ${availLines.map((lid) => `<option value="${lid}"${ttLine === lid ? ' selected' : ''}>${esc(LINE_MAP[lid].name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label style="display:block;font-size:10px;color:var(--text-muted);font-weight:800">方面</label>
                <select class="ytn-select" id="ytn-tt-dir">
                  ${dirs.map((d, i) => `<option value="${i}"${ttDirIdx === i ? ' selected' : ''}>${esc(d.label)}</option>`).join('')}
                </select>
              </div>
              <div style="margin-left:auto;display:flex;gap:5px;align-self:flex-end">
                <button type="button" class="ytn-btn" id="ytn-tt-map">🗺 駅構内図</button>
                <button type="button" class="ytn-chip${!ttHoliday ? ' is-active' : ''}" data-tt-day="0">平日</button>
                <button type="button" class="ytn-chip${ttHoliday ? ' is-active' : ''}" data-tt-day="1">土休日</button>
              </div>
            </div>
          </section>

          <section class="ytn-led-board">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:${line.color}"></span>
                <strong>${esc(STATION_MAP[ttStation].name)}駅 ${esc(line.short)}（${esc(curDir.label)}）発車標</strong>
              </div>
              ${
                stInfo?.status !== 'normal'
                  ? `<span class="ytn-st-pill ${stInfo.status === 'suspend' ? 'is-suspend' : 'is-delay'}">${stInfo.status === 'suspend' ? '運転見合わせ中' : `約${stInfo.delayMin}分遅れ`}</span>`
                  : '<span style="font-size:11px;color:#34d399;font-weight:800">● 平常運転</span>'
              }
            </div>
            ${
              upcoming.length
                ? upcoming
                    .map(
                      (u, idx) => `
                  <div class="ytn-led-row">
                    <span style="font-weight:900;color:${u.isExpress ? '#fb923c' : '#34d399'}">${esc(u.type)}</span>
                    <strong class="ytn-mono" style="font-size:14px">${pad2(u.hour)}:${pad2(u.min)}</strong>
                    <span>${esc(curDir.dest)} 行き</span>
                    <span class="ytn-mono" style="font-weight:900;color:${u.remain <= 2 ? '#f87171' : '#38bdf8'}">${u.remain === 0 ? (idx === 0 ? 'まもなく発車' : '発車時刻') : `あと ${u.remain}分`}</span>
                  </div>
                `
                    )
                    .join('')
                : '<div style="padding:10px;color:#94a3b8">本日の運転は終了しました。</div>'
            }
          </section>

          <section class="ytn-box">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>時刻表（${ttHoliday ? '土休日ダイヤ' : '平日ダイヤ'}）</strong>
              <span style="font-size:10.5px;color:var(--text-muted)"><span style="color:#f97316;font-weight:900">オレンジ</span>：特急・快速・急行</span>
            </div>
            <table class="ytn-tt-table">
              ${Object.entries(table)
                .map(
                  ([h, list]) => `
                <tr class="${Number(h) === now.getHours() ? 'ytn-tt-row-now' : ''}">
                  <th class="ytn-mono">${h}</th>
                  <td class="ytn-mono">${list.map((it) => `<span class="ytn-tt-min${it.isExpress ? ' is-exp' : ''}" title="${esc(it.type)}">${pad2(it.min)}</span>`).join('')}</td>
                </tr>
              `
                )
                .join('')}
            </table>
          </section>
        `;

        mainEl.querySelector('#ytn-tt-st')?.addEventListener('change', (e) => { ttStation = e.target.value; ttDirIdx = 0; renderTimetableView(); });
        mainEl.querySelector('#ytn-tt-ln')?.addEventListener('change', (e) => { ttLine = e.target.value; ttDirIdx = 0; renderTimetableView(); });
        mainEl.querySelector('#ytn-tt-dir')?.addEventListener('change', (e) => { ttDirIdx = Number(e.target.value) || 0; renderTimetableView(); });
        mainEl.querySelector('#ytn-tt-map')?.addEventListener('click', () => openStationMap(ttStation));
        mainEl.querySelectorAll('[data-tt-day]').forEach((b) => {
          b.addEventListener('click', () => { ttHoliday = b.dataset.ttDay === '1'; renderTimetableView(); });
        });
      }

      // ===== 6. マイ路線・履歴画面 =====
      function renderMyPageView() {
        tab = 'mypage';
        updateHeader();

        mainEl.innerHTML = `
          <section class="ytn-box">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:14px">⭐ マイ路線（${store.myLines.length}件）</strong>
              <button type="button" class="ytn-btn" id="ytn-mp-add-line">全国運行情報から追加 ▸</button>
            </div>
            ${
              store.myLines.length
                ? `<div style="display:flex;flex-direction:column;gap:7px">${store.myLines
                    .map((lid) => {
                      const l = LINE_MAP[lid];
                      const st = statuses[lid];
                      if (!l || !st) return '';
                      const pillCls = st.status === 'suspend' ? 'is-suspend' : st.status === 'delay' ? 'is-delay' : 'is-normal';
                      const pillTxt = st.status === 'suspend' ? '運転見合わせ' : st.status === 'delay' ? `約${st.delayMin}分遅れ` : '平常運転';
                      return `
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:var(--input-bg);border-left:4px solid ${l.color}">
                          <div><strong>${esc(l.name)}</strong> <span class="ytn-st-pill ${pillCls}" style="margin-left:6px">${pillTxt}</span></div>
                          <button type="button" class="ytn-btn" data-rm-line="${esc(lid)}" style="padding:2px 8px">解除</button>
                        </div>
                      `;
                    })
                    .join('')}</div>`
                : '<div style="color:var(--text-muted)">よく使う路線を登録すると運行情報で優先表示されます。</div>'
            }
          </section>

          <section class="ytn-box">
            <strong style="font-size:14px">📌 保存したマイ区間（${store.savedRoutes.length}件）</strong>
            ${
              store.savedRoutes.length
                ? `<div style="display:flex;flex-direction:column;gap:7px">${store.savedRoutes
                    .map(
                      (r, i) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:var(--input-bg);flex-wrap:wrap">
                    <strong>${esc(STATION_MAP[r.from]?.name || r.from)} → ${esc(STATION_MAP[r.to]?.name || r.to)}</strong>
                    <div style="display:flex;gap:6px">
                      <button type="button" class="ytn-btn is-primary" data-run-pair="${esc(r.from)}:${esc(r.to)}">乗換検索</button>
                      <button type="button" class="ytn-btn" data-pass-pair="${esc(r.from)}:${esc(r.to)}">定期代</button>
                      <button type="button" class="ytn-btn" data-rm-saved="${i}">削除</button>
                    </div>
                  </div>
                `
                    )
                    .join('')}</div>`
                : '<div style="color:var(--text-muted)">検索結果からマイ区間を保存できます。</div>'
            }
          </section>

          <section class="ytn-box">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:14px">🕒 最近の検索履歴（${store.history.length}件）</strong>
              ${store.history.length ? '<button type="button" class="ytn-btn" id="ytn-clear-hist">履歴を消去</button>' : ''}
            </div>
            ${
              store.history.length
                ? `<div class="ytn-chips">${store.history
                    .map((h) => `<button type="button" class="ytn-chip" data-run-pair="${esc(h.from)}:${esc(h.to)}">${esc(STATION_MAP[h.from]?.name || h.from)} → ${esc(STATION_MAP[h.to]?.name || h.to)}</button>`)
                    .join('')}</div>`
                : '<div style="color:var(--text-muted)">まだ検索履歴がありません。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#ytn-mp-add-line')?.addEventListener('click', renderStatusView);
        mainEl.querySelectorAll('[data-rm-line]').forEach((b) => {
          b.addEventListener('click', () => { toggleMyLine(b.dataset.rmLine); renderMyPageView(); });
        });
        mainEl.querySelectorAll('[data-rm-saved]').forEach((b) => {
          b.addEventListener('click', () => { store.savedRoutes.splice(Number(b.dataset.rmSaved), 1); persist(); renderMyPageView(); });
        });
        mainEl.querySelectorAll('[data-run-pair]').forEach((b) => {
          b.addEventListener('click', () => {
            const [f, t] = b.dataset.runPair.split(':');
            fromText = STATION_MAP[f]?.name || f;
            toText = STATION_MAP[t]?.name || t;
            timeVal = formatTimeHM(new Date());
            executeSearch(f, t, true);
            renderRouteView();
          });
        });
        mainEl.querySelectorAll('[data-pass-pair]').forEach((b) => {
          b.addEventListener('click', () => {
            const [f, t] = b.dataset.passPair.split(':');
            openPassCalc(f, t);
          });
        });
        mainEl.querySelector('#ytn-clear-hist')?.addEventListener('click', () => {
          store.history = [];
          persist();
          renderMyPageView();
        });
      }

      function renderCurrentTab() {
        if (tab === 'route') renderRouteView();
        else if (tab === 'pass') renderPassView();
        else if (tab === 'map') renderMapView();
        else if (tab === 'status') renderStatusView();
        else if (tab === 'timetable') renderTimetableView();
        else renderMyPageView();
      }

      body.querySelector('#ytn-logo').addEventListener('click', renderRouteView);
      body.querySelector('#ytn-nav').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        tab = b.dataset.tab;
        renderCurrentTab();
      });
      body.querySelector('#ytn-refresh-status').addEventListener('click', () => refreshStatuses(false));

      let lastClockMin = new Date().getMinutes();
      const tickerTimer = setInterval(() => {
        const now = new Date();
        clockEl.textContent = formatTimeHM(now);
        if (now.getMinutes() !== lastClockMin) {
          lastClockMin = now.getMinutes();
          if (tab === 'timetable') renderTimetableView();
        }
      }, 5000);

      ctx.onClose(() => clearInterval(tickerTimer));

      executeSearch('funabashi', 'tokyo', false);
      renderRouteView();
    },
  });
})();