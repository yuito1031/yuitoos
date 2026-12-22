/* ===== YuitoOS Store App: YuiFlight (Flight Tracker, 3D HUD, ATC Log & OpenSky LIVE) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuiflight';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiflight_app_data';

  // =========================================================================
  // 1. 空港・航空会社・カテゴリ・陸地ポリゴン・フライト定義
  // =========================================================================
  const CATEGORIES = {
    all: { label: 'すべて', color: '#38bdf8' },
    pax: { label: '旅客便', color: '#38bdf8' },
    cargo: { label: '貨物機', color: '#f97316' },
    gov: { label: '政府・官公庁', color: '#facc15' },
    special: { label: '特別機', color: '#e879f9' },
  };

  const ATC_CHANNELS = [
    { id: 'all', name: '全チャンネル', freq: 'SCAN' },
    { id: 'tokyo_ctl', name: 'Tokyo Control', freq: '132.300' },
    { id: 'tokyo_app', name: 'Tokyo Approach', freq: '119.100' },
    { id: 'hnd_twr', name: 'Haneda Tower', freq: '118.100' },
    { id: 'kansai_ctl', name: 'Kansai Control', freq: '133.600' },
    { id: 'guard', name: 'Guard (緊急)', freq: '121.500' },
  ];

  const AIRPORTS = [
    { iata: 'HND', icao: 'RJTT', name: '東京/羽田', city: '東京', lat: 35.5494, lon: 139.7798, major: true, rwys: ['34L/16R', '34R/16L', '05/23', '04/22'], wind: '320° / 11kt', temp: 9, qnh: 1018 },
    { iata: 'NRT', icao: 'RJAA', name: '東京/成田', city: '千葉', lat: 35.7720, lon: 140.3929, major: true, rwys: ['34L/16R', '34R/16L'], wind: '330° / 14kt', temp: 7, qnh: 1017 },
    { iata: 'KIX', icao: 'RJBB', name: '関西国際', city: '大阪', lat: 34.4347, lon: 135.2441, major: true, rwys: ['06R/24L', '06L/24R'], wind: '290° / 13kt', temp: 10, qnh: 1020 },
    { iata: 'ITM', icao: 'RJOO', name: '大阪/伊丹', city: '大阪', lat: 34.7855, lon: 135.4382, major: true, rwys: ['32L/14R', '32R/14L'], wind: '300° / 8kt', temp: 9, qnh: 1020 },
    { iata: 'CTS', icao: 'RJCC', name: '新千歳', city: '札幌', lat: 42.7752, lon: 141.6923, major: true, rwys: ['01L/19R', '01R/19L'], wind: '350° / 16kt', temp: -3, qnh: 1012 },
    { iata: 'NGO', icao: 'RJGG', name: '中部国際', city: '名古屋', lat: 34.8584, lon: 136.8054, major: true, rwys: ['36/18'], wind: '310° / 12kt', temp: 8, qnh: 1019 },
    { iata: 'FUK', icao: 'RJFF', name: '福岡', city: '福岡', lat: 33.5859, lon: 130.4507, major: true, rwys: ['16/34'], wind: '320° / 9kt', temp: 11, qnh: 1022 },
    { iata: 'OKA', icao: 'ROAH', name: '那覇', city: '沖縄', lat: 26.1958, lon: 127.6459, major: true, rwys: ['36L/18R', '36R/18L'], wind: '020° / 15kt', temp: 19, qnh: 1021 },
    { iata: 'SDJ', icao: 'RJSS', name: '仙台', city: '仙台', lat: 38.1397, lon: 140.9169, major: false, rwys: ['09/27'], wind: '290° / 10kt', temp: 4, qnh: 1016 },
    { iata: 'HIJ', icao: 'RJOA', name: '広島', city: '広島', lat: 34.4361, lon: 132.9194, major: false, rwys: ['10/28'], wind: '280° / 7kt', temp: 8, qnh: 1021 },
    { iata: 'KOJ', icao: 'RJFK', name: '鹿児島', city: '鹿児島', lat: 31.8034, lon: 130.7194, major: false, rwys: ['34/16'], wind: '330° / 8kt', temp: 12, qnh: 1022 },
    { iata: 'ISG', icao: 'ROIG', name: '新石垣', city: '石垣', lat: 24.3964, lon: 124.2450, major: false, rwys: ['04/22'], wind: '030° / 14kt', temp: 21, qnh: 1020 },
    { iata: 'ANC', icao: 'PANC', name: 'アンカレッジ', city: '米国', lat: 61.1743, lon: -149.9963, major: false, rwys: ['07R/25L'], wind: '010° / 9kt', temp: -9, qnh: 1009 },
    { iata: 'ICN', icao: 'RKSI', name: 'ソウル/仁川', city: '韓国', lat: 37.4602, lon: 126.4407, major: false, rwys: ['33L/15R'], wind: '310° / 10kt', temp: 1, qnh: 1024 },
    { iata: 'TPE', icao: 'RCTP', name: '台北/桃園', city: '台湾', lat: 25.0777, lon: 121.2328, major: false, rwys: ['05L/23R'], wind: '050° / 12kt', temp: 18, qnh: 1019 },
    { iata: 'HKG', icao: 'VHHH', name: '香港国際', city: '香港', lat: 22.3080, lon: 113.9185, major: false, rwys: ['07R/25L'], wind: '060° / 11kt', temp: 20, qnh: 1018 },
    { iata: 'SIN', icao: 'WSSS', name: 'シンガポール', city: 'シンガポール', lat: 1.3644, lon: 103.9915, major: false, rwys: ['02L/20R'], wind: '040° / 8kt', temp: 29, qnh: 1010 },
    { iata: 'DXB', icao: 'OMDB', name: 'ドバイ', city: 'UAE', lat: 25.2532, lon: 55.3657, major: false, rwys: ['30L/12R'], wind: '300° / 9kt', temp: 24, qnh: 1016 },
    { iata: 'LHR', icao: 'EGLL', name: 'ロンドン/ヒースロー', city: '英国', lat: 51.4700, lon: -0.4543, major: false, rwys: ['27L/09R'], wind: '250° / 13kt', temp: 6, qnh: 1008 },
    { iata: 'FRA', icao: 'EDDF', name: 'フランクフルト', city: 'ドイツ', lat: 50.0379, lon: 8.5622, major: false, rwys: ['25C/07C'], wind: '240° / 10kt', temp: 3, qnh: 1011 },
    { iata: 'HNL', icao: 'PHNL', name: 'ホノルル', city: '米国', lat: 21.3187, lon: -157.9225, major: false, rwys: ['08L/26R'], wind: '070° / 14kt', temp: 26, qnh: 1015 },
    { iata: 'SFO', icao: 'KSFO', name: 'サンフランシスコ', city: '米国', lat: 37.6213, lon: -122.3790, major: false, rwys: ['28L/10R'], wind: '290° / 12kt', temp: 13, qnh: 1017 },
    { iata: 'LAX', icao: 'KLAX', name: 'ロサンゼルス', city: '米国', lat: 33.9416, lon: -118.4085, major: false, rwys: ['24R/06L'], wind: '250° / 8kt', temp: 17, qnh: 1016 },
    { iata: 'PAE', icao: 'KPAE', name: 'エバレット(Boeing)', city: '米国', lat: 47.9063, lon: -122.2815, major: false, rwys: ['16R/34L'], wind: '210° / 9kt', temp: 8, qnh: 1015 },
    { iata: 'ADW', icao: 'KADW', name: 'アンドルーズ基地', city: '米国', lat: 38.8108, lon: -76.8670, major: false, rwys: ['01L/19R'], wind: '280° / 10kt', temp: 5, qnh: 1019 },
  ];

  const AIRPORT_MAP = Object.fromEntries(AIRPORTS.map((a) => [a.iata, a]));

  const AIRLINES = {
    NH: { name: 'ANA (全日本空輸)', radio: 'All Nippon', color: '#2563eb' },
    JL: { name: 'JAL (日本航空)', radio: 'Japan Air', color: '#dc2626' },
    BC: { name: 'Skymark Airlines', radio: 'Skymark', color: '#f59e0b' },
    MM: { name: 'Peach Aviation', radio: 'Air Peach', color: '#ec4899' },
    KE: { name: '大韓航空', radio: 'Korean Air', color: '#0ea5e9' },
    SQ: { name: 'シンガポール航空', radio: 'Singapore', color: '#eab308' },
    EK: { name: 'エミレーツ航空', radio: 'Emirates', color: '#ef4444' },
    LH: { name: 'ルフトハンザ航空', radio: 'Lufthansa', color: '#facc15' },
    UA: { name: 'ユナイテッド航空', radio: 'United', color: '#3b82f6' },
    // 貨物
    KZ: { name: 'NCA (日本貨物航空)', radio: 'Nippon Cargo', color: '#f97316' },
    FX: { name: 'FedEx Express', radio: 'FedEx', color: '#8b5cf6' },
    D0: { name: 'DHL Air', radio: 'World Express', color: '#eab308' },
    '5Y': { name: 'Atlas Air Cargo', radio: 'Giant', color: '#fb923c' },
    NHC: { name: 'ANA Cargo', radio: 'All Nippon Cargo', color: '#0284c7' },
    // 政府・官公庁
    JF: { name: '日本国政府専用機 (JASDF)', radio: 'Japanese Air Force', color: '#facc15' },
    AF: { name: '米国大統領専用機 (USAF)', radio: 'Air Force', color: '#fbbf24' },
    JCG: { name: '海上保安庁 (Japan Coast Guard)', radio: 'Japan Coast Guard', color: '#38bdf8' },
    // 特別機
    JCAB: { name: '国土交通省 航空局 飛行検査機', radio: 'Check', color: '#e879f9' },
    GTI: { name: 'Boeing Dreamlifter (LCF)', radio: 'Giant Heavy', color: '#c084fc' },
    LIVE: { name: 'OpenSky 実データ', radio: 'Live Traffic', color: '#34d399' },
  };

  const LAND_POLYGONS = [
    [[130.9,33.9],[131.5,34.0],[132.5,34.4],[134.0,34.6],[135.4,34.7],[135.8,33.5],[136.9,34.6],[137.5,34.7],[138.9,34.6],[139.8,35.5],[140.9,35.7],[140.7,36.8],[141.1,38.3],[142.0,39.6],[141.5,41.4],[140.2,41.2],[140.0,39.8],[139.5,38.2],[138.9,37.9],[137.2,37.4],[136.6,36.6],[135.2,35.7],[133.2,35.5],[131.0,34.4]],
    [[140.0,41.4],[141.0,41.8],[141.6,42.6],[143.2,42.0],[144.4,43.0],[145.6,43.4],[145.1,44.3],[143.9,44.0],[142.8,44.8],[141.9,45.5],[141.6,44.4],[141.3,43.2],[140.4,43.3],[139.8,42.5]],
    [[129.6,33.3],[130.9,33.9],[131.7,33.2],[131.9,32.7],[131.4,31.4],[130.6,31.0],[130.1,31.4],[130.4,32.1],[129.8,32.7]],
    [[132.1,33.3],[133.1,34.1],[134.1,34.3],[134.7,34.1],[134.3,33.2],[133.5,33.5],[133.0,32.7],[132.5,33.0]],
    [[127.6,26.1],[127.8,26.2],[128.3,26.8],[128.0,26.7],[127.7,26.3]],
    [[126.1,34.4],[127.7,34.7],[129.1,35.1],[129.4,36.1],[129.1,37.8],[127.5,39.4],[129.8,41.8],[130.6,42.3],[126.0,41.0],[124.4,39.9],[125.1,38.7],[126.4,37.5],[126.1,35.8]],
    [[120.2,22.6],[120.8,21.9],[121.6,23.8],[121.9,25.2],[121.2,25.1],[120.4,24.1]],
    [[100.0,13.5],[103.8,1.3],[105.0,9.5],[109.2,13.0],[108.2,16.0],[106.7,20.8],[110.5,20.2],[114.2,22.3],[118.0,24.5],[121.8,29.5],[121.9,31.5],[119.5,35.0],[122.5,37.2],[118.0,39.0],[121.5,38.9],[124.2,40.0],[130.5,42.5],[135.5,44.0],[141.0,51.0],[135.0,55.0],[115.0,54.0],[95.0,48.0],[80.0,36.0],[92.0,22.0]],
    [[142.0,46.0],[143.5,46.5],[144.2,50.5],[142.8,54.2],[141.8,52.0],[142.0,48.5]],
    [[120.0,14.5],[121.5,13.5],[122.5,15.5],[122.0,18.4],[120.5,18.2],[120.0,16.0]],
    [[-9.0,37.0],[-9.0,43.0],[-2.0,43.5],[-4.5,48.5],[2.0,51.0],[8.5,54.0],[14.0,54.5],[22.0,59.5],[30.0,60.0],[45.0,55.0],[55.0,46.0],[56.0,25.0],[50.0,26.0],[42.0,14.0],[35.0,31.0],[27.0,36.5],[23.0,38.0],[15.0,38.0],[12.5,42.0],[5.0,43.3],[-5.5,36.0]],
    [[-5.5,50.1],[1.5,51.2],[1.7,52.6],[-1.5,55.5],[-3.0,58.6],[-5.8,57.5],[-4.8,53.2]],
    [[-165.0,61.0],[-140.0,60.0],[-124.5,48.5],[-124.0,40.0],[-120.5,34.5],[-117.1,32.5],[-110.0,23.0],[-97.0,26.0],[-81.0,25.5],[-75.5,35.5],[-70.0,42.0],[-60.0,46.5],[-65.0,58.0],[-110.0,64.0]],
    [[114.0,-22.0],[122.0,-17.0],[131.0,-12.0],[142.5,-11.0],[153.5,-28.0],[151.2,-34.0],[146.0,-39.0],[138.0,-35.5],[129.0,-32.0],[115.0,-34.0]],
  ];

  // 旅客便 + 貨物機 + 政府専用機/官公庁 + 特別機
  const FLIGHT_SEEDS = [
    // === 政府専用機・官公庁 (gov) ===
    { fn: 'JF001', op: 'JF', cat: 'gov', tag: '日本国政府専用機', from: 'HND', to: 'CTS', type: 'B777-300ER', reg: '80-1111', cruise: 41000, spd: 495 },
    { fn: 'JF002', op: 'JF', cat: 'gov', tag: '政府専用機(予備機)', from: 'CTS', to: 'ADW', type: 'B777-300ER', reg: '80-1112', cruise: 40000, spd: 505 },
    { fn: 'AF1', op: 'AF', cat: 'gov', tag: 'Air Force One', from: 'ADW', to: 'HND', type: 'VC-25A (B747)', reg: '82-8000', cruise: 41000, spd: 515 },
    { fn: 'JCG862', op: 'JCG', cat: 'gov', tag: '海保 哨戒機うみわし', from: 'HND', to: 'OKA', type: 'Gulfstream V', reg: 'JA501A', cruise: 43000, spd: 465 },
    { fn: 'JCG954', op: 'JCG', cat: 'gov', tag: '海保 機動救難連携', from: 'KIX', to: 'ISG', type: 'DHC-8-Q300', reg: 'JA722A', cruise: 22000, spd: 280 },

    // === 貨物機 (cargo) ===
    { fn: 'KZ108', op: 'KZ', cat: 'cargo', tag: 'NCA 大型貨物便', from: 'NRT', to: 'ANC', type: 'B747-8F', reg: 'JA18KZ', cruise: 35000, spd: 500 },
    { fn: 'KZ251', op: 'KZ', cat: 'cargo', tag: 'NCA アジア貨物便', from: 'NRT', to: 'HKG', type: 'B747-8F', reg: 'JA14KZ', cruise: 36000, spd: 495 },
    { fn: 'FX5192', op: 'FX', cat: 'cargo', tag: 'FedEx 国際貨物', from: 'KIX', to: 'ANC', type: 'B777F', reg: 'N892FD', cruise: 34000, spd: 490 },
    { fn: 'FX018', op: 'FX', cat: 'cargo', tag: 'FedEx 太平洋貨物', from: 'NRT', to: 'TPE', type: 'MD-11F', reg: 'N612FE', cruise: 36000, spd: 485 },
    { fn: 'NH8511', op: 'NHC', cat: 'cargo', tag: 'ANA Cargo フレイター', from: 'NRT', to: 'SIN', type: 'B777F', reg: 'JA771F', cruise: 36000, spd: 490 },
    { fn: 'NH8405', op: 'NHC', cat: 'cargo', tag: 'ANA Cargo 国内夜行', from: 'HND', to: 'OKA', type: 'B767-300F', reg: 'JA605F', cruise: 35000, spd: 460 },
    { fn: 'D0952', op: 'D0', cat: 'cargo', tag: 'DHL 国際エクスプレス', from: 'NGO', to: 'HKG', type: 'B777F', reg: 'G-DHLR', cruise: 37000, spd: 490 },
    { fn: '5Y812', op: '5Y', cat: 'cargo', tag: 'Atlas Air チャーター貨物', from: 'KIX', to: 'LAX', type: 'B747-400F', reg: 'N498MC', cruise: 35000, spd: 505 },

    // === 特別機・特別塗装・検査機 (special) ===
    { fn: 'NH181', op: 'NH', cat: 'special', tag: 'FLYING HONU 1号機(ラニ)', from: 'NRT', to: 'HNL', type: 'A380-800', reg: 'JA381A', cruise: 39000, spd: 495 },
    { fn: 'GTI4512', op: 'GTI', cat: 'special', tag: 'Dreamlifter B787部材輸送', from: 'NGO', to: 'PAE', type: 'B747-400LCF', reg: 'N780BA', cruise: 33000, spd: 475 },
    { fn: 'CHECK01', op: 'JCAB', cat: 'special', tag: '航空局 飛行検査機', from: 'NGO', to: 'HND', type: 'Cessna 680A', reg: 'JA009G', cruise: 19000, spd: 370 },
    { fn: 'JL043', op: 'JL', cat: 'special', tag: 'JAL フラッグシップ特別仕様', from: 'HND', to: 'LHR', type: 'A350-1000', reg: 'JA01WJ', cruise: 39000, spd: 495 },

    // === 旅客便 (pax) ===
    { fn: 'NH241', op: 'NH', cat: 'pax', tag: '国内幹線', from: 'HND', to: 'FUK', type: 'B787-9', reg: 'JA899A', cruise: 38000, spd: 465 },
    { fn: 'NH055', op: 'NH', cat: 'pax', tag: '国内幹線', from: 'HND', to: 'CTS', type: 'B777-200ER', reg: 'JA743A', cruise: 37000, spd: 470 },
    { fn: 'NH019', op: 'NH', cat: 'pax', tag: 'シャトル便', from: 'HND', to: 'ITM', type: 'B787-8', reg: 'JA825A', cruise: 28000, spd: 430 },
    { fn: 'NH467', op: 'NH', cat: 'pax', tag: '沖縄線', from: 'HND', to: 'OKA', type: 'B787-10', reg: 'JA981A', cruise: 40000, spd: 480 },
    { fn: 'NH106', op: 'NH', cat: 'pax', tag: '北米線', from: 'HND', to: 'LAX', type: 'B787-9', reg: 'JA876A', cruise: 39000, spd: 510 },
    { fn: 'JL507', op: 'JL', cat: 'pax', tag: '国内幹線', from: 'HND', to: 'CTS', type: 'A350-900', reg: 'JA01XJ', cruise: 37000, spd: 475 },
    { fn: 'JL311', op: 'JL', cat: 'pax', tag: '国内幹線', from: 'HND', to: 'FUK', type: 'A350-900', reg: 'JA08XJ', cruise: 38000, spd: 475 },
    { fn: 'JL113', op: 'JL', cat: 'pax', tag: 'シャトル便', from: 'HND', to: 'ITM', type: 'B787-8', reg: 'JA847J', cruise: 26000, spd: 430 },
    { fn: 'JL002', op: 'JL', cat: 'pax', tag: '北米線', from: 'HND', to: 'SFO', type: 'B777-300ER', reg: 'JA734J', cruise: 38000, spd: 515 },
    { fn: 'JL643', op: 'JL', cat: 'pax', tag: '九州線', from: 'HND', to: 'KOJ', type: 'B767-300ER', reg: 'JA656J', cruise: 36000, spd: 455 },
    { fn: 'JL255', op: 'JL', cat: 'pax', tag: '中国地方線', from: 'HND', to: 'HIJ', type: 'B737-800', reg: 'JA342J', cruise: 34000, spd: 440 },
    { fn: 'BC705', op: 'BC', cat: 'pax', tag: '国内線', from: 'HND', to: 'CTS', type: 'B737-800', reg: 'JA73AB', cruise: 37000, spd: 450 },
    { fn: 'MM315', op: 'MM', cat: 'pax', tag: 'LCC国内線', from: 'NRT', to: 'KIX', type: 'A320neo', reg: 'JA205P', cruise: 30000, spd: 435 },
    { fn: 'MM133', op: 'MM', cat: 'pax', tag: 'LCC国内線', from: 'KIX', to: 'SDJ', type: 'A320neo', reg: 'JA208P', cruise: 35000, spd: 440 },
    { fn: 'KE704', op: 'KE', cat: 'pax', tag: '国際線', from: 'NRT', to: 'ICN', type: 'B787-10', reg: 'HL8515', cruise: 36000, spd: 465 },
    { fn: 'SQ637', op: 'SQ', cat: 'pax', tag: '国際線', from: 'NRT', to: 'SIN', type: 'B787-10', reg: '9V-SCA', cruise: 40000, spd: 485 },
    { fn: 'EK319', op: 'EK', cat: 'pax', tag: '国際線', from: 'NRT', to: 'DXB', type: 'A380-800', reg: 'A6-EEU', cruise: 40000, spd: 500 },
    { fn: 'LH717', op: 'LH', cat: 'pax', tag: '国際線', from: 'HND', to: 'FRA', type: 'B747-8i', reg: 'D-ABYT', cruise: 38000, spd: 505 },
    { fn: 'UA838', op: 'UA', cat: 'pax', tag: '国際線', from: 'NRT', to: 'SFO', type: 'B777-300ER', reg: 'N2136U', cruise: 37000, spd: 515 },
  ];

  // =========================================================================
  // 2. 測地・飛行物理・OpenSkyカテゴリ自動判定
  // =========================================================================
  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;

  function normLon(lon) {
    return lon < -30 ? lon + 360 : lon;
  }

  function mercY(lat) {
    const clamped = Math.max(-75, Math.min(75, lat));
    return Math.log(Math.tan(Math.PI / 4 + (clamped * RAD) / 2));
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const dLat = (lat2 - lat1) * RAD;
    const dLon = (lon2 - lon1) * RAD;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function interpolateRoute(aFrom, aTo, t) {
    const x1 = normLon(aFrom.lon);
    const x2 = normLon(aTo.lon);
    const lon = x1 + (x2 - x1) * t;
    const span = Math.abs(x2 - x1);
    const arcLift = span > 35 ? Math.sin(Math.PI * t) * Math.min(14, span * 0.12) : Math.sin(Math.PI * t) * Math.min(1.1, span * 0.04);
    const lat = Math.max(-72, Math.min(72, aFrom.lat + (aTo.lat - aFrom.lat) * t + arcLift));
    return { lon, lat };
  }

  function calcHeading(p1, p2) {
    const dx = (p2.lon - p1.lon) * Math.cos(((p1.lat + p2.lat) / 2) * RAD);
    const dy = p2.lat - p1.lat;
    let deg = Math.atan2(dx, dy) * DEG;
    if (deg < 0) deg += 360;
    return Math.round(deg) % 360;
  }

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function pad3(n) {
    return String(Math.floor(n)).padStart(3, '0');
  }

  function formatDuration(min) {
    const m = Math.max(0, Math.round(min));
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}時間${pad2(m % 60)}分` : `${m}分`;
  }

  function classifyLiveCallsign(cs) {
    const s = (cs || '').toUpperCase().trim();
    if (/^(JF|AF1|RCH|SAM|JCG|JASDF|JMSDF|CNV|NAVY|SPAR)/.test(s)) return { cat: 'gov', tag: '政府・官公庁(推定)' };
    if (/^(NCA|FDX|UPS|GTI|CLX|DHK|ABX|ATN|BOX|CKS|KZR|AZG|QFA7)/.test(s)) return { cat: 'cargo', tag: '貨物機(推定)' };
    if (/^(CHECK|TEST|BOE|AIB|NASA|NOAA)/.test(s)) return { cat: 'special', tag: '特別・試験機(推定)' };
    return { cat: 'pax', tag: 'LIVE ADS-B' };
  }

  function buildSimFlights() {
    const list = [];
    FLIGHT_SEEDS.forEach((s, idx) => {
      const reverse = s.cat === 'pax' && idx % 2 === 1;
      const fromId = reverse ? s.to : s.from;
      const toId = reverse ? s.from : s.to;
      const aFrom = AIRPORT_MAP[fromId];
      const aTo = AIRPORT_MAP[toId];
      if (!aFrom || !aTo) return;
      const distKm = haversineKm(aFrom.lat, aFrom.lon, aTo.lat, aTo.lon);
      const totalSec = (distKm / (s.spd * 1.852)) * 3600;
      const progress = ((idx * 0.191 + 0.11) % 0.84) + 0.07;
      list.push({
        id: `sim_${s.fn}_${idx}`,
        isLive: false,
        fn: reverse ? s.fn.replace(/(\d+)$/, (m) => String(Number(m) + 1)) : s.fn,
        op: s.op,
        cat: s.cat,
        tag: s.tag,
        from: fromId,
        to: toId,
        type: s.type,
        reg: s.reg,
        country: 'Japan',
        cruiseAlt: s.cruise,
        cruiseSpd: s.spd,
        distKm,
        totalSec,
        progress,
        squawk: String(2100 + ((idx * 173) % 5200)),
        emergency: false,
        lat: aFrom.lat,
        lon: normLon(aFrom.lon),
        heading: 0,
        alt: 0,
        spd: 0,
        vspd: 0,
        pitch: 0,
        bank: 0,
        phase: '巡航',
      });
    });
    return list;
  }

  function updateSimKinematics(fl) {
    const aFrom = AIRPORT_MAP[fl.from];
    const aTo = AIRPORT_MAP[fl.to];
    const t = fl.progress;
    const pos = interpolateRoute(aFrom, aTo, t);
    const nextPos = interpolateRoute(aFrom, aTo, Math.min(1, t + 0.008));

    const prevHdg = fl.heading || calcHeading(pos, nextPos);
    const newHdg = calcHeading(pos, nextPos);
    let dHdg = ((newHdg - prevHdg + 540) % 360) - 180;

    fl.lat = pos.lat;
    fl.lon = pos.lon;
    fl.heading = newHdg;

    if (t < 0.14) {
      const k = t / 0.14;
      fl.alt = Math.round(fl.cruiseAlt * Math.sin((k * Math.PI) / 2));
      fl.spd = Math.round(165 + (fl.cruiseSpd - 165) * k);
      fl.vspd = Math.round(1800 + (1 - k) * 900);
      fl.pitch = 6.5 - k * 3.5;
      fl.phase = t < 0.03 ? '離陸' : '上昇中';
    } else if (t > 0.84) {
      const k = (1 - t) / 0.16;
      fl.alt = Math.round(fl.cruiseAlt * Math.sin((k * Math.PI) / 2));
      fl.spd = Math.round(145 + (fl.cruiseSpd - 145) * k);
      fl.vspd = -Math.round(1400 + k * 700);
      fl.pitch = -3.2;
      fl.phase = t > 0.95 ? '最終進入' : '降下中';
    } else {
      fl.alt = fl.cruiseAlt;
      fl.spd = fl.cruiseSpd;
      fl.vspd = 0;
      fl.pitch = 1.2;
      fl.phase = '巡航';
    }
    fl.bank = Math.max(-22, Math.min(22, dHdg * 2.5));
  }

  function flightColor(fl, colorByCat) {
    if (fl.emergency) return '#ef4444';
    if (colorByCat || fl.cat !== 'pax') {
      if (fl.cat === 'gov') return '#facc15';
      if (fl.cat === 'cargo') return '#f97316';
      if (fl.cat === 'special') return '#e879f9';
    }
    if (fl.alt < 8000) return '#fde047';
    if (fl.alt < 20000) return '#4ade80';
    if (fl.alt < 32000) return '#38bdf8';
    return '#818cf8';
  }

  // 簡易スケルチ音（ATC無線風クリック音）
  let audioCtx = null;
  function playSquelchBeep(isEmergency = false) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = isEmergency ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(isEmergency ? 880 : 1220, now);
      if (isEmergency) osc.frequency.setValueAtTime(660, now + 0.12);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isEmergency ? 0.28 : 0.08));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + (isEmergency ? 0.29 : 0.09));
    } catch {
      // ignore audio errors
    }
  }

  // =========================================================================
  // 3. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yfl-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: #f8fafc;
        font-size: 12px;
        overflow: hidden;
        outline: none;
        background: #06101e;
      }
      .yfl-header {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 12px;
        background: #0b1628;
        border-bottom: 1px solid #1e293b;
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yfl-brand {
        border: none;
        background: none;
        color: #f8fafc;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 14.5px;
        font-weight: 900;
        cursor: pointer;
        padding: 0;
      }
      .yfl-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #0284c7, #10b981);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .yfl-nav { display: flex; gap: 3px; flex-wrap: wrap; }
      .yfl-nav-btn {
        border: none;
        background: transparent;
        color: #94a3b8;
        padding: 5px 9px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .yfl-nav-btn:hover { background: rgba(148, 163, 184, 0.14); color: #f8fafc; }
      .yfl-nav-btn.is-active { background: rgba(16, 185, 129, 0.2); color: #34d399; }
      .yfl-input, .yfl-select {
        border: 1px solid #334155;
        border-radius: 8px;
        background: #101f36;
        color: #f8fafc;
        padding: 5px 9px;
        font-size: 11px;
        font-family: inherit;
        outline: none;
      }
      .yfl-input:focus, .yfl-select:focus { border-color: #38bdf8; }
      .yfl-btn {
        border: 1px solid #334155;
        border-radius: 999px;
        background: #101f36;
        color: #e2e8f0;
        padding: 4px 9px;
        font-size: 10.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .yfl-btn:hover { background: #1e293b; border-color: #475569; }
      .yfl-btn.is-active { background: rgba(56, 189, 248, 0.22); border-color: #38bdf8; color: #7dd3fc; }
      .yfl-btn.is-live { background: rgba(16, 185, 129, 0.24); border-color: #10b981; color: #6ee7b7; }
      .yfl-btn.is-danger { background: rgba(239, 68, 68, 0.2); border-color: #ef4444; color: #fca5a5; }
      .yfl-mono { font-family: "JetBrains Mono", Consolas, monospace; font-variant-numeric: tabular-nums; }
      .yfl-body { flex: 1; min-height: 0; display: flex; overflow: hidden; }
      .yfl-main-col { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }
      .yfl-canvas-wrap {
        flex: 1;
        min-height: 0;
        position: relative;
        background: #06101e;
        cursor: grab;
        overflow: hidden;
      }
      .yfl-canvas-wrap:active { cursor: grabbing; }
      .yfl-canvas { width: 100%; height: 100%; display: block; }
      .yfl-overlay-top, .yfl-overlay-bottom {
        position: absolute;
        left: 9px;
        right: 9px;
        display: flex;
        justify-content: space-between;
        gap: 6px;
        pointer-events: none;
        flex-wrap: wrap;
      }
      .yfl-overlay-top { top: 9px; align-items: flex-start; }
      .yfl-overlay-bottom { bottom: 9px; align-items: flex-end; }
      .yfl-hud-grp {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
        align-items: center;
        pointer-events: auto;
        background: rgba(11, 22, 40, 0.86);
        backdrop-filter: blur(8px);
        padding: 4px 7px;
        border-radius: 9px;
        border: 1px solid rgba(51, 65, 85, 0.85);
      }
      .yfl-atc-ticker {
        height: 30px;
        flex-shrink: 0;
        background: #071322;
        border-top: 1px solid #1e293b;
        padding: 0 10px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        cursor: pointer;
        overflow: hidden;
      }
      .yfl-atc-ticker:hover { background: #0c1d34; }
      .yfl-side {
        width: 305px;
        flex-shrink: 0;
        background: #0a1425;
        border-left: 1px solid #1e293b;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        padding: 10px;
        gap: 9px;
      }
      @media (max-width: 780px) {
        .yfl-body { flex-direction: column; }
        .yfl-side { width: 100%; height: 235px; border-left: none; border-top: 1px solid #1e293b; }
      }
      .yfl-card {
        padding: 10px 11px;
        border-radius: 10px;
        background: #101f36;
        border: 1px solid #1e293b;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .yfl-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
      .yfl-stat {
        padding: 6px 8px;
        border-radius: 8px;
        background: #081222;
        border: 1px solid #1e293b;
      }
      .yfl-stat-lbl { font-size: 9.5px; color: #94a3b8; font-weight: 800; }
      .yfl-stat-val { font-size: 13px; font-weight: 900; color: #f8fafc; margin-top: 1px; }
      .yfl-prog-track { height: 5px; border-radius: 999px; background: #1e293b; overflow: hidden; }
      .yfl-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #38bdf8, #10b981); }
      .yfl-flight-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 8px;
        background: #101f36;
        border: 1px solid #1e293b;
        cursor: pointer;
        text-align: left;
        color: #f8fafc;
        width: 100%;
      }
      .yfl-flight-row:hover { border-color: #38bdf8; background: #162845; }
      .yfl-flight-row.is-sel { border-color: #34d399; background: rgba(16, 185, 129, 0.16); }
      .yfl-pill {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
      }
      .yfl-pill.is-pax { background: rgba(56, 189, 248, 0.18); color: #38bdf8; }
      .yfl-pill.is-cargo { background: rgba(249, 115, 22, 0.22); color: #fb923c; }
      .yfl-pill.is-gov { background: rgba(250, 204, 21, 0.22); color: #facc15; }
      .yfl-pill.is-special { background: rgba(232, 121, 249, 0.22); color: #e879f9; }
      .yfl-pill.is-emg { background: rgba(239, 68, 68, 0.28); color: #f87171; }
      /* 3D HUD ビュー */
      .yfl-hud-view {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: #020806;
        position: relative;
        overflow: hidden;
      }
      .yfl-hud-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: #061310;
        border-bottom: 1px solid #13352b;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yfl-hud-canvas-wrap { flex: 1; min-height: 0; position: relative; overflow: hidden; }
      /* サブタブ（ATC / 空港 / ウォッチ） */
      .yfl-panel-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 13px 15px 24px;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .yfl-atc-log-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-family: "JetBrains Mono", Consolas, monospace;
      }
      .yfl-atc-entry {
        padding: 8px 10px;
        border-radius: 8px;
        background: #081324;
        border: 1px solid #1e293b;
        border-left: 3px solid #38bdf8;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .yfl-atc-entry.is-emg { border-left-color: #ef4444; background: rgba(239, 68, 68, 0.1); }
      .yfl-atc-entry.is-pilot { border-left-color: #34d399; }
      .yfl-board-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
      .yfl-board-table th { text-align: left; padding: 7px 8px; color: #94a3b8; font-size: 10.5px; border-bottom: 1px solid #1e293b; }
      .yfl-board-table td { padding: 7px 8px; border-bottom: 1px solid rgba(30, 41, 59, 0.7); }
      .yfl-board-table tr:hover td { background: rgba(56, 189, 248, 0.08); }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      watchlist: Array.isArray(raw?.watchlist) ? raw.watchlist : ['JF001', 'KZ108', 'NH181'],
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiFlight',
    description: 'OpenSky実データ連携・3DコックピットHUD・ATC航空管制ログ・貨物機/政府専用機フィルタを搭載した高機能フライトトラッカー',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    accent: 'linear-gradient(135deg, #0284c7, #10b981)',
    width: 1060,
    height: 690,
    minWidth: 680,
    minHeight: 500,
    order: 520,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      const simFlights = buildSimFlights();
      simFlights.forEach(updateSimKinematics);
      let liveFlights = [];

      // モード＆UI状態
      let dataMode = 'sim'; // 'sim' | 'live'
      let liveStatus = { loading: false, count: 0, updatedAt: '', error: '' };
      let liveAutoPoll = true;
      let liveAbort = null;

      let tab = 'radar'; // 'radar' | 'hud' | 'atc' | 'airport' | 'watchlist'
      let selectedId = simFlights[0]?.id || null;
      let followSelected = false;
      let searchQuery = '';
      let catFilter = 'all'; // 'all' | 'pax' | 'cargo' | 'gov' | 'special'
      let simSpeed = 5;
      let showWeather = true;
      let showRoutes = true;
      let showLabels = true;

      // 3D HUD 状態
      let hudColorKey = 'green'; // 'green' | 'cyan' | 'amber'
      const HUD_COLORS = {
        green: { main: '#22ff88', dim: 'rgba(34, 255, 136, 0.35)', bgSky: '#041712', bgGnd: '#071b10' },
        cyan: { main: '#38bdf8', dim: 'rgba(56, 189, 248, 0.35)', bgSky: '#041224', bgGnd: '#071824' },
        amber: { main: '#fbbf24', dim: 'rgba(251, 191, 36, 0.35)', bgSky: '#1c1205', bgGnd: '#171005' },
      };

      // ATC 無線ログ状態
      let atcChannel = 'all';
      let atcSound = false;
      const atcLogs = [];

      // 空港ボード状態
      let boardAirport = 'HND';
      let boardMode = 'all';

      // マップビュー
      const view = { centerLon: 137.5, centerLat: 35.6, zoom: 5.2 };
      const PRESETS = {
        japan: { centerLon: 137.5, centerLat: 35.6, zoom: 5.2 },
        tokyo: { centerLon: 139.9, centerLat: 35.6, zoom: 7.4 },
        kansai: { centerLon: 135.3, centerLat: 34.6, zoom: 7.2 },
        okinawa: { centerLon: 128.5, centerLat: 28.8, zoom: 5.9 },
        global: { centerLon: 145.0, centerLat: 31.0, zoom: 2.3 },
      };

      const persist = () => {
        try {
          OS.storage.set(STORAGE_KEY, store);
        } catch {
          // ignore
        }
      };

      function getActiveFlights() {
        return dataMode === 'live' ? liveFlights : simFlights;
      }

      function getFilteredFlights() {
        const list = getActiveFlights();
        const q = searchQuery.trim().toLowerCase();
        return list.filter((f) => {
          if (catFilter !== 'all' && f.cat !== catFilter) return false;
          if (!q) return true;
          const al = AIRLINES[f.op]?.name.toLowerCase() || '';
          const a1 = AIRPORT_MAP[f.from]?.name.toLowerCase() || '';
          const a2 = AIRPORT_MAP[f.to]?.name.toLowerCase() || '';
          return (
            f.fn.toLowerCase().includes(q) ||
            (f.from || '').toLowerCase().includes(q) ||
            (f.to || '').toLowerCase().includes(q) ||
            (f.type || '').toLowerCase().includes(q) ||
            (f.reg || '').toLowerCase().includes(q) ||
            (f.tag || '').toLowerCase().includes(q) ||
            al.includes(q) ||
            a1.includes(q) ||
            a2.includes(q)
          );
        });
      }

      function getSelectedFlight() {
        const list = getActiveFlights();
        return list.find((f) => f.id === selectedId) || list[0] || null;
      }

      // ===== ATC 無線ログ生成 =====
      function pushAtcLog({ channelId, speaker, fn, textEn, textJa, isPilot = false, isEmergency = false }) {
        const now = new Date();
        const chObj = ATC_CHANNELS.find((c) => c.id === channelId) || ATC_CHANNELS[1];
        atcLogs.unshift({
          id: `${Date.now()}_${Math.random()}`,
          time: `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(now.getUTCSeconds())}Z`,
          channelId: chObj.id,
          channelName: chObj.name,
          freq: chObj.freq,
          speaker,
          fn: fn || '',
          textEn,
          textJa,
          isPilot,
          isEmergency,
        });
        if (atcLogs.length > 60) atcLogs.length = 60;
        if (atcSound) playSquelchBeep(isEmergency);
        updateAtcTicker();
        if (tab === 'atc') renderAtcView();
      }

      function generateRandomAtc() {
        const list = getActiveFlights();
        if (!list.length) return;
        const f = list[Math.floor(Math.random() * list.length)];
        const radio = AIRLINES[f.op]?.radio || f.fn;
        const callsignStr = f.isLive ? f.fn : `${radio} ${f.fn.replace(/^[A-Z]+/, '')}`;
        const flLevel = Math.max(100, Math.round(f.alt / 100));

        if (f.emergency) {
          pushAtcLog({
            channelId: 'guard',
            speaker: callsignStr,
            fn: f.fn,
            textEn: `MAYDAY MAYDAY MAYDAY, ${callsignStr}, squawking 7700, altitude FL${flLevel}, requesting priority vectors to nearest airport.`,
            textJa: `メーデー宣言。${f.fn} スクォーク7700発信中、高度FL${flLevel}、最寄り空港への優先レーダー誘導を要請。`,
            isPilot: true,
            isEmergency: true,
          });
          return;
        }

        const templates = [
          {
            ch: 'tokyo_ctl',
            sp: 'Tokyo Control',
            en: `${callsignStr}, radar contact. Climb and maintain FL${Math.min(410, flLevel + 20)}, fly heading ${pad3(f.heading)}.`,
            ja: `${f.fn} レーダー捕捉。FL${Math.min(410, flLevel + 20)}へ上昇維持、針路${pad3(f.heading)}。`,
            pilot: false,
          },
          {
            ch: 'tokyo_app',
            sp: 'Tokyo Approach',
            en: `${callsignStr}, descend and maintain 6,000 feet, QNH 1018, expect ILS Runway 34L approach.`,
            ja: `${f.fn} 6,000フィートへ降下維持、QNH 1018。滑走路34LのILS進入を予期せよ。`,
            pilot: false,
          },
          {
            ch: 'hnd_twr',
            sp: callsignStr,
            en: `Haneda Tower, ${callsignStr}, established ILS Runway 34R, checking in.`,
            ja: `羽田タワー、${f.fn} 滑走路34RのILS進入コースに乗りました。`,
            pilot: true,
          },
          {
            ch: 'kansai_ctl',
            sp: 'Kansai Control',
            en: `${callsignStr}, proceed direct KUSHI, report passing FL${flLevel}.`,
            ja: `${f.fn} ウェイポイントKUSHIへ直行せよ、FL${flLevel}通過を報告。`,
            pilot: false,
          },
          {
            ch: 'tokyo_ctl',
            sp: callsignStr,
            en: `Tokyo Control, ${callsignStr}, level FL${flLevel}, estimating ${f.to || 'next fix'}, smooth ride.`,
            ja: `東京コントロール、${f.fn} FL${flLevel}水平飛行中、気流は良好。`,
            pilot: true,
          },
        ];
        const t = templates[Math.floor(Math.random() * templates.length)];
        pushAtcLog({
          channelId: t.ch,
          speaker: t.sp,
          fn: f.fn,
          textEn: t.en,
          textJa: t.ja,
          isPilot: t.pilot,
        });
      }

      // ===== OpenSky Network 実データ取得 =====
      async function fetchOpenSkyData(silent = false) {
        if (liveAbort) liveAbort.abort();
        liveAbort = new AbortController();
        liveStatus.loading = true;
        liveStatus.error = '';
        updateHeaderModeUI();

        // 現在の表示範囲に合わせる（広すぎる場合は日本周辺に制限して軽量化）
        const spanLat = Math.min(24, 90 / Math.pow(2, view.zoom - 1.5));
        const spanLon = Math.min(30, 120 / Math.pow(2, view.zoom - 1.5));
        let lamin = Math.max(-60, view.centerLat - spanLat / 2);
        let lamax = Math.min(70, view.centerLat + spanLat / 2);
        let lomin = view.centerLon > 180 ? view.centerLon - 360 - spanLon / 2 : view.centerLon - spanLon / 2;
        let lomax = view.centerLon > 180 ? view.centerLon - 360 + spanLon / 2 : view.centerLon + spanLon / 2;

        // 範囲が日跨ぎ・不正になる場合は日本全域をフォールバック
        if (lomin < -180 || lomax > 180 || lomax <= lomin) {
          lamin = 24.0;
          lamax = 46.5;
          lomin = 122.5;
          lomax = 149.0;
        }

        const url = `https://opensky-network.org/api/states/all?lamin=${lamin.toFixed(2)}&lomin=${lomin.toFixed(2)}&lamax=${lamax.toFixed(2)}&lomax=${lomax.toFixed(2)}`;

        try {
          const res = await fetch(url, { signal: liveAbort.signal });
          if (!res.ok) throw new Error(`HTTP ${res.status}（匿名APIレート制限または一時混雑）`);
          const json = await res.json();
          const states = Array.isArray(json?.states) ? json.states : [];

          const parsed = [];
          for (let i = 0; i < states.length && parsed.length < 120; i++) {
            const st = states[i];
            const lonRaw = st[5];
            const lat = st[6];
            if (typeof lonRaw !== 'number' || typeof lat !== 'number') continue;
            const icao24 = String(st[0] || `live${i}`);
            const callsign = String(st[1] || '').trim() || icao24.toUpperCase();
            const country = String(st[2] || 'Unknown');
            const altM = typeof st[7] === 'number' ? st[7] : typeof st[13] === 'number' ? st[13] : 0;
            const onGround = Boolean(st[8]);
            const velMs = typeof st[9] === 'number' ? st[9] : 0;
            const track = typeof st[10] === 'number' ? st[10] : 0;
            const vrateMs = typeof st[11] === 'number' ? st[11] : 0;
            const squawk = st[14] ? String(st[14]) : '----';

            const altFt = onGround ? 0 : Math.max(0, Math.round(altM * 3.28084));
            const spdKt = Math.round(velMs * 1.94384);
            const vspdFpm = Math.round(vrateMs * 196.85);
            const cls = classifyLiveCallsign(callsign);

            parsed.push({
              id: `live_${icao24}`,
              isLive: true,
              fn: callsign,
              op: 'LIVE',
              cat: cls.cat,
              tag: `${cls.tag} / ${country}`,
              from: 'LIVE',
              to: 'LIVE',
              type: `ICAO:${icao24.toUpperCase()}`,
              reg: country,
              country,
              cruiseAlt: Math.max(35000, altFt),
              cruiseSpd: Math.max(250, spdKt),
              distKm: 0,
              totalSec: 0,
              progress: 0.5,
              squawk,
              emergency: squawk === '7700' || squawk === '7600' || squawk === '7500',
              lat,
              lon: normLon(lonRaw),
              heading: Math.round(track) % 360,
              alt: altFt,
              spd: spdKt,
              vspd: vspdFpm,
              pitch: vspdFpm > 300 ? 5.5 : vspdFpm < -300 ? -3.0 : 1.0,
              bank: 0,
              phase: onGround ? '地上走行' : vspdFpm > 300 ? '上昇中' : vspdFpm < -300 ? '降下中' : '巡航',
            });
          }

          liveFlights = parsed;
          const now = new Date();
          liveStatus = {
            loading: false,
            count: parsed.length,
            updatedAt: `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`,
            error: parsed.length === 0 ? '表示エリア内に受信可能な実機データがありません（範囲を広げて再取得してください）' : '',
          };
          if (parsed.length && !parsed.some((f) => f.id === selectedId)) {
            selectedId = parsed[0].id;
          }
          if (!silent) {
            OS.notify('OpenSky 実データを取得しました', `受信機体数：${parsed.length}機`, { silent: true });
          }
        } catch (err) {
          if (err.name === 'AbortError') return;
          liveStatus.loading = false;
          liveStatus.error = `取得失敗: ${err.message}`;
          if (!silent) {
            OS.notify('OpenSky API 接続エラー', '通信環境またはAPI制限により取得できませんでした。SIMモードに切替可能です。', { silent: true });
          }
        }

        updateHeaderModeUI();
        if (tab === 'radar') renderSidePanel();
        if (tab === 'hud') renderHudHeader();
      }

      // =========================================================================
      // 4. DOM 構築
      // =========================================================================
      body.innerHTML = `
        <div class="yfl-app" tabindex="0">
          <header class="yfl-header">
            <button type="button" class="yfl-brand" id="yfl-logo">
              <span class="yfl-brand-mark">YuiFlight</span>
            </button>

            <nav class="yfl-nav" id="yfl-nav">
              <button type="button" class="yfl-nav-btn is-active" data-tab="radar">📡 レーダー</button>
              <button type="button" class="yfl-nav-btn" data-tab="hud">🛩 3D HUD</button>
              <button type="button" class="yfl-nav-btn" data-tab="atc">📻 ATC無線</button>
              <button type="button" class="yfl-nav-btn" data-tab="airport">🛫 空港ボード</button>
              <button type="button" class="yfl-nav-btn" data-tab="watchlist">⭐ ウォッチ</button>
            </nav>

            <div style="display:flex;align-items:center;gap:4px;margin-left:auto;flex-wrap:wrap">
              <button type="button" class="yfl-btn is-active" id="yfl-mode-sim">SIM</button>
              <button type="button" class="yfl-btn" id="yfl-mode-live" title="OpenSky Network APIから実在の航空機データを取得">🌐 OpenSky LIVE</button>
              <input type="text" class="yfl-input" id="yfl-search" placeholder="便名・貨物・政府・空港" style="width:165px" />
              <span class="yfl-mono" id="yfl-utc" style="font-size:11px;color:#38bdf8;font-weight:800"></span>
            </div>
          </header>

          <!-- 1. レーダー画面 -->
          <div class="yfl-body" id="yfl-radar-view">
            <div class="yfl-main-col">
              <div class="yfl-canvas-wrap" id="yfl-canvas-wrap">
                <canvas class="yfl-canvas" id="yfl-canvas"></canvas>

                <div class="yfl-overlay-top">
                  <div class="yfl-hud-grp" id="yfl-presets">
                    <button type="button" class="yfl-btn" data-preset="japan">日本全国</button>
                    <button type="button" class="yfl-btn" data-preset="tokyo">羽田・成田</button>
                    <button type="button" class="yfl-btn" data-preset="kansai">関西</button>
                    <button type="button" class="yfl-btn" data-preset="okinawa">九州・沖縄</button>
                    <button type="button" class="yfl-btn" data-preset="global">世界</button>
                  </div>

                  <div class="yfl-hud-grp">
                    <button type="button" class="yfl-btn is-active" id="yfl-tog-weather">🌧 雨雲</button>
                    <button type="button" class="yfl-btn is-active" id="yfl-tog-routes">〰 航路</button>
                    <button type="button" class="yfl-btn is-active" id="yfl-tog-labels">🏷 ラベル</button>
                    <button type="button" class="yfl-btn is-danger" id="yfl-emg-btn">⚠ 7700</button>
                  </div>
                </div>

                <div class="yfl-overlay-bottom">
                  <div style="display:flex;flex-direction:column;gap:5px;align-items:flex-start">
                    <div class="yfl-hud-grp" id="yfl-cat-grp">
                      <span style="font-size:9.5px;color:#94a3b8;font-weight:800">種別:</span>
                      <button type="button" class="yfl-btn is-active" data-cat="all">すべて</button>
                      <button type="button" class="yfl-btn" data-cat="pax">✈ 旅客</button>
                      <button type="button" class="yfl-btn" data-cat="cargo">📦 貨物機</button>
                      <button type="button" class="yfl-btn" data-cat="gov">🏛 政府・官公庁</button>
                      <button type="button" class="yfl-btn" data-cat="special">✨ 特別機</button>
                    </div>

                    <div class="yfl-hud-grp" id="yfl-speed-grp">
                      <span style="font-size:9.5px;color:#94a3b8;font-weight:800">速度:</span>
                      <button type="button" class="yfl-btn" data-spd="0">⏸</button>
                      <button type="button" class="yfl-btn" data-spd="1">1x</button>
                      <button type="button" class="yfl-btn is-active" data-spd="5">5x</button>
                      <button type="button" class="yfl-btn" data-spd="20">20x</button>
                    </div>

                    <div class="yfl-hud-grp" id="yfl-live-bar" hidden>
                      <span class="yfl-mono" id="yfl-live-info" style="font-size:10.5px;color:#6ee7b7">OpenSky 接続中...</span>
                      <button type="button" class="yfl-btn is-live" id="yfl-live-refresh">🔄 再取得</button>
                      <button type="button" class="yfl-btn" id="yfl-live-back-sim">SIMに戻す</button>
                    </div>
                  </div>

                  <div class="yfl-hud-grp">
                    <span style="font-size:9.5px;color:#facc15;font-weight:800">●政府</span>
                    <span style="font-size:9.5px;color:#f97316;font-weight:800">●貨物</span>
                    <span style="font-size:9.5px;color:#e879f9;font-weight:800">●特別</span>
                    <span style="font-size:9.5px;color:#38bdf8;font-weight:800">●旅客</span>
                    <button type="button" class="yfl-btn" id="yfl-zin">＋</button>
                    <button type="button" class="yfl-btn" id="yfl-zout">－</button>
                  </div>
                </div>
              </div>

              <div class="yfl-atc-ticker" id="yfl-atc-ticker" title="クリックでATC無線ログを開く">
                <span class="yfl-pill is-pax" style="flex-shrink:0">📻 ATC LIVE</span>
                <span class="yfl-mono" id="yfl-atc-ticker-txt" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cbd5e1">受信待機中...</span>
              </div>
            </div>

            <aside class="yfl-side" id="yfl-side"></aside>
          </div>

          <!-- 2. 3D コックピット HUD 画面 -->
          <div class="yfl-hud-view" id="yfl-hud-view" hidden>
            <div class="yfl-hud-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="color:#34d399;font-size:13px">🛩 3D コックピット HUD（PFD合成視界）</strong>
                <select class="yfl-select yfl-mono" id="yfl-hud-select"></select>
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap" id="yfl-hud-colors">
                <span style="font-size:10px;color:#94a3b8;font-weight:800">HUD色:</span>
                <button type="button" class="yfl-btn is-live" data-hcol="green">NVGグリーン</button>
                <button type="button" class="yfl-btn" data-hcol="cyan">シアン</button>
                <button type="button" class="yfl-btn" data-hcol="amber">アンバー</button>
                <button type="button" class="yfl-btn" id="yfl-hud-to-radar">📡 レーダーへ戻る</button>
              </div>
            </div>
            <div class="yfl-hud-canvas-wrap" id="yfl-hud-canvas-wrap">
              <canvas class="yfl-canvas" id="yfl-hud-canvas"></canvas>
            </div>
          </div>

          <!-- 3. サブ画面（ATC無線 / 空港ボード / ウォッチリスト） -->
          <div class="yfl-panel-scroll" id="yfl-sub-view" hidden></div>
        </div>
      `;

      const radarViewEl = body.querySelector('#yfl-radar-view');
      const hudViewEl = body.querySelector('#yfl-hud-view');
      const subViewEl = body.querySelector('#yfl-sub-view');
      const canvasWrap = body.querySelector('#yfl-canvas-wrap');
      const canvas = body.querySelector('#yfl-canvas');
      const ctx2d = canvas.getContext('2d');
      const hudCanvasWrap = body.querySelector('#yfl-hud-canvas-wrap');
      const hudCanvas = body.querySelector('#yfl-hud-canvas');
      const hudCtx = hudCanvas.getContext('2d');
      const sideEl = body.querySelector('#yfl-side');
      const utcEl = body.querySelector('#yfl-utc');
      const atcTickerTxt = body.querySelector('#yfl-atc-ticker-txt');

      let cw = 640;
      let ch = 460;
      let hw = 640;
      let hh = 460;
      let sweepAngle = 0;

      function resizeCanvases() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (!radarViewEl.hidden) {
          const r = canvasWrap.getBoundingClientRect();
          cw = Math.max(200, Math.floor(r.width));
          ch = Math.max(200, Math.floor(r.height));
          canvas.width = Math.floor(cw * dpr);
          canvas.height = Math.floor(ch * dpr);
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        if (!hudViewEl.hidden) {
          const r2 = hudCanvasWrap.getBoundingClientRect();
          hw = Math.max(240, Math.floor(r2.width));
          hh = Math.max(220, Math.floor(r2.height));
          hudCanvas.width = Math.floor(hw * dpr);
          hudCanvas.height = Math.floor(hh * dpr);
          hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }

      const ro = new ResizeObserver(resizeCanvases);
      ro.observe(canvasWrap);
      ro.observe(hudCanvasWrap);
      resizeCanvases();

      function project(lonNorm, lat) {
        const scale = Math.pow(2, view.zoom) * 1.15;
        const x = cw / 2 + (lonNorm - view.centerLon) * scale;
        const y = ch / 2 - (mercY(lat) - mercY(view.centerLat)) * scale * (180 / Math.PI);
        return { x, y };
      }

      function updateHeaderModeUI() {
        body.querySelector('#yfl-mode-sim').classList.toggle('is-active', dataMode === 'sim');
        body.querySelector('#yfl-mode-live').classList.toggle('is-live', dataMode === 'live');
        body.querySelector('#yfl-speed-grp').hidden = dataMode === 'live';
        const liveBar = body.querySelector('#yfl-live-bar');
        liveBar.hidden = dataMode !== 'live';
        const infoEl = body.querySelector('#yfl-live-info');
        if (liveStatus.loading) {
          infoEl.style.color = '#38bdf8';
          infoEl.textContent = 'OpenSky API 通信中...';
        } else if (liveStatus.error) {
          infoEl.style.color = '#f87171';
          infoEl.textContent = liveStatus.error;
        } else {
          infoEl.style.color = '#6ee7b7';
          infoEl.textContent = `OpenSky LIVE: ${liveStatus.count}機 (${liveStatus.updatedAt}取得)`;
        }
      }

      function updateAtcTicker() {
        const top = atcLogs[0];
        if (!top) return;
        atcTickerTxt.style.color = top.isEmergency ? '#f87171' : '#cbd5e1';
        atcTickerTxt.textContent = `[${top.freq} ${top.channelName}] ${top.speaker}: ${top.textEn}`;
      }

      function toggleWatch(fn) {
        const idx = store.watchlist.indexOf(fn);
        if (idx >= 0) store.watchlist.splice(idx, 1);
        else store.watchlist.unshift(fn);
        persist();
      }

      function focusFlight(flId, openHud = false) {
        const fl = getActiveFlights().find((f) => f.id === flId);
        if (!fl) return;
        selectedId = fl.id;
        view.centerLon = fl.lon;
        view.centerLat = fl.lat;
        if (view.zoom < 4.8) view.zoom = 5.4;
        switchTab(openHud ? 'hud' : 'radar');
      }

      // ===== サイドパネル描画 =====
      function renderSidePanel() {
        const sel = getSelectedFlight();
        const filtered = getFilteredFlights();

        let selHtml = '';
        if (sel) {
          const al = AIRLINES[sel.op] || { name: sel.op };
          const aFrom = AIRPORT_MAP[sel.from];
          const aTo = AIRPORT_MAP[sel.to];
          const remKm = sel.isLive ? null : Math.round(sel.distKm * (1 - sel.progress));
          const remMin = sel.isLive ? null : Math.round((sel.totalSec * (1 - sel.progress)) / 60);
          const pct = Math.round(sel.progress * 100);
          const isWatch = store.watchlist.includes(sel.fn);
          const catMeta = CATEGORIES[sel.cat] || CATEGORIES.pax;

          selHtml = `
            <div class="yfl-card" style="border-color:${sel.emergency ? '#ef4444' : catMeta.color}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px">
                <div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    <strong class="yfl-mono" style="font-size:16.5px;color:${catMeta.color}">${esc(sel.fn)}</strong>
                    <span class="yfl-pill is-${sel.cat}">${esc(catMeta.label)}</span>
                    ${sel.emergency ? '<span class="yfl-pill is-emg">⚠ 7700</span>' : ''}
                  </div>
                  <div style="font-size:11px;color:#e2e8f0;font-weight:700">${esc(al.name)}</div>
                  <div style="font-size:10px;color:#94a3b8">${esc(sel.tag)}</div>
                </div>
                <button type="button" class="yfl-btn${isWatch ? ' is-active' : ''}" id="yfl-watch-sel">${isWatch ? '★' : '☆'}</button>
              </div>

              ${
                sel.isLive
                  ? `
                <div style="padding:7px 9px;border-radius:8px;background:#071120;font-size:11px;color:#6ee7b7">
                  🌐 OpenSky Network 実機データ（国籍: ${esc(sel.country)}）
                </div>
              `
                  : `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 9px;border-radius:8px;background:#071120">
                  <div>
                    <strong class="yfl-mono" style="font-size:15px">${esc(sel.from)}</strong>
                    <div style="font-size:9.5px;color:#94a3b8">${esc(aFrom?.name || '')}</div>
                  </div>
                  <div style="color:${catMeta.color};font-size:14px">✈</div>
                  <div style="text-align:right">
                    <strong class="yfl-mono" style="font-size:15px">${esc(sel.to)}</strong>
                    <div style="font-size:9.5px;color:#94a3b8">${esc(aTo?.name || '')}</div>
                  </div>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;margin-bottom:2px">
                    <span>${esc(sel.phase)} (${pct}%)</span>
                    <span>残り ${remKm.toLocaleString()}km / 約${formatDuration(remMin)}</span>
                  </div>
                  <div class="yfl-prog-track"><div class="yfl-prog-fill" style="width:${pct}%"></div></div>
                </div>
              `
              }

              <div class="yfl-stat-grid">
                <div class="yfl-stat">
                  <div class="yfl-stat-lbl">高度 (ALT)</div>
                  <div class="yfl-stat-val yfl-mono">${sel.alt.toLocaleString()} <span style="font-size:9.5px;color:#94a3b8">ft</span></div>
                </div>
                <div class="yfl-stat">
                  <div class="yfl-stat-lbl">対地速度 (GS)</div>
                  <div class="yfl-stat-val yfl-mono">${sel.spd} <span style="font-size:9.5px;color:#94a3b8">kt</span></div>
                </div>
                <div class="yfl-stat">
                  <div class="yfl-stat-lbl">方位 / 昇降率</div>
                  <div class="yfl-stat-val yfl-mono">${pad3(sel.heading)}° <span style="font-size:9.5px;color:${sel.vspd >= 0 ? '#4ade80' : '#facc15'}">${sel.vspd >= 0 ? '+' : ''}${sel.vspd}</span></div>
                </div>
                <div class="yfl-stat">
                  <div class="yfl-stat-lbl">スクォーク / 機材</div>
                  <div class="yfl-stat-val yfl-mono" style="font-size:11px">${sel.emergency ? '<span style="color:#f87171">7700</span>' : esc(sel.squawk)} / ${esc(sel.type)}</div>
                </div>
              </div>

              <div style="display:flex;gap:5px">
                <button type="button" class="yfl-btn is-live" id="yfl-open-hud-btn" style="flex:1;justify-content:center">🛩 3D HUD視点</button>
                <button type="button" class="yfl-btn${followSelected ? ' is-active' : ''}" id="yfl-follow-btn" style="flex:1;justify-content:center">${followSelected ? '🎯 追尾中' : '🎯 追尾'}</button>
              </div>
            </div>
          `;
        }

        sideEl.innerHTML = `
          ${selHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;padding:2px 2px 0">
            <strong style="font-size:11px;color:#94a3b8">表示機体（${filtered.length}機 / ${CATEGORIES[catFilter].label}）</strong>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px">
            ${
              filtered.length
                ? filtered
                    .slice(0, 36)
                    .map((f) => {
                      const col = CATEGORIES[f.cat]?.color || '#38bdf8';
                      return `
                        <button type="button" class="yfl-flight-row${f.id === sel?.id ? ' is-sel' : ''}" data-pick-fl="${esc(f.id)}">
                          <div>
                            <div style="display:flex;align-items:center;gap:4px">
                              <strong class="yfl-mono" style="color:${f.emergency ? '#f87171' : col}">${f.emergency ? '⚠ ' : ''}${esc(f.fn)}</strong>
                              <span class="yfl-pill is-${f.cat}">${esc(CATEGORIES[f.cat].label)}</span>
                            </div>
                            <div style="font-size:10px;color:#94a3b8;margin-top:1px">${f.isLive ? esc(f.country) : `${esc(f.from)} → ${esc(f.to)}`} / ${esc(f.type)}</div>
                          </div>
                          <div style="text-align:right">
                            <div class="yfl-mono" style="font-size:10.5px">${f.alt.toLocaleString()}ft</div>
                            <div class="yfl-mono" style="font-size:10px;color:#94a3b8">${f.spd}kt</div>
                          </div>
                        </button>
                      `;
                    })
                    .join('')
                : '<div style="padding:20px;text-align:center;color:#64748b">該当する機体がありません。</div>'
            }
          </div>
        `;

        sideEl.querySelector('#yfl-open-hud-btn')?.addEventListener('click', () => switchTab('hud'));
        sideEl.querySelector('#yfl-follow-btn')?.addEventListener('click', () => {
          followSelected = !followSelected;
          renderSidePanel();
        });
        sideEl.querySelector('#yfl-watch-sel')?.addEventListener('click', () => {
          if (!sel) return;
          toggleWatch(sel.fn);
          renderSidePanel();
        });
        sideEl.querySelectorAll('[data-pick-fl]').forEach((btn) => {
          btn.addEventListener('click', () => {
            followSelected = false;
            focusFlight(btn.dataset.pickFl, false);
          });
        });
      }

      // ===== 3D HUD セレクタ更新 =====
      function renderHudHeader() {
        const selectEl = body.querySelector('#yfl-hud-select');
        const list = getActiveFlights();
        const sel = getSelectedFlight();
        selectEl.innerHTML = list
          .map(
            (f) =>
              `<option value="${esc(f.id)}"${f.id === sel?.id ? ' selected' : ''}>${esc(f.fn)} [${esc(CATEGORIES[f.cat].label)}] ${f.isLive ? f.country : `${f.from}→${f.to}`}</option>`
          )
          .join('');
      }

      // ===== ATC 無線ログタブ描画 =====
      function renderAtcView() {
        const sel = getSelectedFlight();
        const logs = atcLogs.filter((l) => atcChannel === 'all' || l.channelId === atcChannel);

        subViewEl.innerHTML = `
          <section class="yfl-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="display:flex;gap:5px;flex-wrap:wrap" id="yfl-atc-ch-grp">
                ${ATC_CHANNELS.map(
                  (c) =>
                    `<button type="button" class="yfl-btn${atcChannel === c.id ? ' is-active' : ''}" data-ch="${c.id}">${esc(c.name)} <span class="yfl-mono" style="opacity:0.75">${c.freq}</span></button>`
                ).join('')}
              </div>
              <div style="display:flex;gap:5px">
                <button type="button" class="yfl-btn${atcSound ? ' is-live' : ''}" id="yfl-atc-sound">${atcSound ? '🔊 無線ビープ ON' : '🔇 無線ビープ OFF'}</button>
                <button type="button" class="yfl-btn" id="yfl-atc-gen">📡 交信を傍受</button>
              </div>
            </div>

            ${
              sel
                ? `
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:#071222;border:1px solid #1e293b">
                <span style="font-size:11px;font-weight:800;color:#38bdf8">管制指示を送信（対象：<strong class="yfl-mono">${esc(sel.fn)}</strong>）：</span>
                <button type="button" class="yfl-btn" data-atc-cmd="climb">⬆ 上昇許可 (+2000ft)</button>
                <button type="button" class="yfl-btn" data-atc-cmd="descend">⬇ 降下指示 (-2000ft)</button>
                <button type="button" class="yfl-btn" data-atc-cmd="direct">➡ 目的空港へ直行許可</button>
                <button type="button" class="yfl-btn" data-atc-cmd="land">🛬 着陸許可 (RWY 34L)</button>
              </div>
            `
                : ''
            }
          </section>

          <section class="yfl-card">
            <strong style="font-size:13px">📻 VHF 航空管制無線ログ（最新 ${logs.length}件）</strong>
            <div class="yfl-atc-log-list">
              ${
                logs.length
                  ? logs
                      .map(
                        (l) => `
                    <div class="yfl-atc-entry${l.isEmergency ? ' is-emg' : l.isPilot ? ' is-pilot' : ''}">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:10.5px">
                        <div>
                          <span style="color:#38bdf8;font-weight:900">${esc(l.freq)} MHz</span>
                          <span style="color:#94a3b8;margin-left:5px">${esc(l.channelName)}</span>
                          <strong style="color:${l.isEmergency ? '#f87171' : l.isPilot ? '#34d399' : '#f8fafc'};margin-left:8px">${esc(l.speaker)}</strong>
                        </div>
                        <span style="color:#64748b">${esc(l.time)}</span>
                      </div>
                      <div style="font-size:12px;color:#f8fafc;line-height:1.45">"${esc(l.textEn)}"</div>
                      <div style="font-family:inherit;font-size:11px;color:#94a3b8">訳：${esc(l.textJa)}</div>
                    </div>
                  `
                      )
                      .join('')
                  : '<div style="padding:24px;text-align:center;color:#64748b">この周波数の交信ログはまだありません。</div>'
              }
            </div>
          </section>
        `;

        subViewEl.querySelectorAll('[data-ch]').forEach((b) => {
          b.addEventListener('click', () => {
            atcChannel = b.dataset.ch;
            renderAtcView();
          });
        });
        subViewEl.querySelector('#yfl-atc-sound')?.addEventListener('click', () => {
          atcSound = !atcSound;
          if (atcSound) playSquelchBeep(false);
          renderAtcView();
        });
        subViewEl.querySelector('#yfl-atc-gen')?.addEventListener('click', generateRandomAtc);
        subViewEl.querySelectorAll('[data-atc-cmd]').forEach((b) => {
          b.addEventListener('click', () => {
            if (!sel) return;
            const cmd = b.dataset.atcCmd;
            const radio = AIRLINES[sel.op]?.radio || sel.fn;
            const cs = sel.isLive ? sel.fn : `${radio} ${sel.fn.replace(/^[A-Z]+/, '')}`;
            if (cmd === 'climb') {
              const targetFl = Math.min(430, Math.round((sel.alt + 2000) / 100));
              if (!sel.isLive) sel.cruiseAlt = Math.min(43000, sel.cruiseAlt + 2000);
              pushAtcLog({
                channelId: 'tokyo_ctl',
                speaker: 'Tokyo Control (YOU)',
                fn: sel.fn,
                textEn: `${cs}, climb and maintain FL${targetFl}, expedite climb.`,
                textJa: `${sel.fn} FL${targetFl}へ速やかに上昇維持せよ。`,
              });
            } else if (cmd === 'descend') {
              const targetFl = Math.max(80, Math.round((sel.alt - 2000) / 100));
              if (!sel.isLive) sel.cruiseAlt = Math.max(12000, sel.cruiseAlt - 2000);
              pushAtcLog({
                channelId: 'tokyo_app',
                speaker: 'Tokyo Approach (YOU)',
                fn: sel.fn,
                textEn: `${cs}, descend and maintain FL${targetFl}, reduce speed to 250 knots.`,
                textJa: `${sel.fn} FL${targetFl}へ降下維持、速度を250ノットへ減速せよ。`,
              });
            } else if (cmd === 'direct') {
              pushAtcLog({
                channelId: 'tokyo_ctl',
                speaker: 'Tokyo Control (YOU)',
                fn: sel.fn,
                textEn: `${cs}, cleared direct ${sel.to || 'destination'}, maintain own navigation.`,
                textJa: `${sel.fn} ${sel.to || '目的空港'}へ直行を許可、自立航法を維持せよ。`,
              });
            } else if (cmd === 'land') {
              pushAtcLog({
                channelId: 'hnd_twr',
                speaker: 'Haneda Tower (YOU)',
                fn: sel.fn,
                textEn: `${cs}, wind 320 at 11 knots, Runway 34L cleared to land.`,
                textJa: `${sel.fn} 風向320度11ノット、滑走路34Lへの着陸を許可する。`,
              });
            }
          });
        });
      }

      // ===== 空港発着ボード =====
      function renderAirportView() {
        const majorAirports = AIRPORTS.filter((a) => a.major);
        const ap = AIRPORT_MAP[boardAirport] || majorAirports[0];
        const relFlights = simFlights.filter((f) => {
          if (boardMode === 'dep') return f.from === ap.iata;
          if (boardMode === 'arr') return f.to === ap.iata;
          return f.from === ap.iata || f.to === ap.iata;
        });

        subViewEl.innerHTML = `
          <section class="yfl-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${majorAirports
                  .map((a) => `<button type="button" class="yfl-btn${a.iata === ap.iata ? ' is-active' : ''}" data-ap="${a.iata}">${esc(a.iata)} ${esc(a.name)}</button>`)
                  .join('')}
              </div>
              <div style="display:flex;gap:5px">
                <button type="button" class="yfl-btn${boardMode === 'all' ? ' is-active' : ''}" data-bmode="all">すべて</button>
                <button type="button" class="yfl-btn${boardMode === 'dep' ? ' is-active' : ''}" data-bmode="dep">🛫 出発</button>
                <button type="button" class="yfl-btn${boardMode === 'arr' ? ' is-active' : ''}" data-bmode="arr">🛬 到着</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(165px, 1fr));gap:7px">
              <div class="yfl-stat"><div class="yfl-stat-lbl">空港コード</div><div class="yfl-stat-val">${esc(ap.iata)} / ${esc(ap.icao)}</div></div>
              <div class="yfl-stat"><div class="yfl-stat-lbl">滑走路</div><div class="yfl-stat-val yfl-mono" style="font-size:11.5px">${esc(ap.rwys.join(' / '))}</div></div>
              <div class="yfl-stat"><div class="yfl-stat-lbl">METAR 風向・風速</div><div class="yfl-stat-val yfl-mono">${esc(ap.wind)}</div></div>
              <div class="yfl-stat"><div class="yfl-stat-lbl">気温 / 気圧</div><div class="yfl-stat-val yfl-mono">${ap.temp}°C / ${ap.qnh} hPa</div></div>
            </div>
          </section>

          <section class="yfl-card">
            <strong style="font-size:13px">✈ ${esc(ap.name)}（${esc(ap.iata)}）発着便（${relFlights.length}便）</strong>
            <table class="yfl-board-table">
              <thead><tr><th>区分</th><th>便名</th><th>種別</th><th>運航者</th><th>相手空港</th><th>機材</th><th>操作</th></tr></thead>
              <tbody>
                ${
                  relFlights.length
                    ? relFlights
                        .map((f) => {
                          const isDep = f.from === ap.iata;
                          const peer = AIRPORT_MAP[isDep ? f.to : f.from];
                          return `
                            <tr>
                              <td><span class="yfl-pill ${isDep ? 'is-pax' : 'is-special'}">${isDep ? '🛫 出発' : '🛬 到着'}</span></td>
                              <td class="yfl-mono" style="font-weight:900;color:${CATEGORIES[f.cat].color}">${esc(f.fn)}</td>
                              <td><span class="yfl-pill is-${f.cat}">${esc(CATEGORIES[f.cat].label)}</span></td>
                              <td>${esc(AIRLINES[f.op]?.name || f.op)}</td>
                              <td><strong>${esc(peer?.iata || '')}</strong> <span style="color:#94a3b8">${esc(peer?.name || '')}</span></td>
                              <td class="yfl-mono" style="font-size:11px">${esc(f.type)}</td>
                              <td style="display:flex;gap:4px">
                                <button type="button" class="yfl-btn" data-jump-radar="${esc(f.id)}">📡 追跡</button>
                                <button type="button" class="yfl-btn is-live" data-jump-hud="${esc(f.id)}">🛩 HUD</button>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                    : '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b">該当便がありません。</td></tr>'
                }
              </tbody>
            </table>
          </section>
        `;

        subViewEl.querySelectorAll('[data-ap]').forEach((b) => b.addEventListener('click', () => { boardAirport = b.dataset.ap; renderAirportView(); }));
        subViewEl.querySelectorAll('[data-bmode]').forEach((b) => b.addEventListener('click', () => { boardMode = b.dataset.bmode; renderAirportView(); }));
        subViewEl.querySelectorAll('[data-jump-radar]').forEach((b) => b.addEventListener('click', () => { dataMode = 'sim'; updateHeaderModeUI(); followSelected = true; focusFlight(b.dataset.jumpRadar, false); }));
        subViewEl.querySelectorAll('[data-jump-hud]').forEach((b) => b.addEventListener('click', () => { dataMode = 'sim'; updateHeaderModeUI(); focusFlight(b.dataset.jumpHud, true); }));
      }

      // ===== ウォッチリスト =====
      function renderWatchlistView() {
        const allList = [...simFlights, ...liveFlights];
        const items = store.watchlist.map((fn) => allList.find((f) => f.fn === fn)).filter(Boolean);

        subViewEl.innerHTML = `
          <section class="yfl-card">
            <strong style="font-size:13.5px">⭐ ウォッチリスト（${items.length}便）</strong>
            ${
              items.length
                ? `<div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(270px, 1fr));gap:9px">${items
                    .map(
                      (f) => `
                  <div class="yfl-card" style="background:#081222">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <strong class="yfl-mono" style="font-size:15px;color:${CATEGORIES[f.cat].color}">${esc(f.fn)}</strong>
                      <span class="yfl-pill is-${f.cat}">${esc(CATEGORIES[f.cat].label)}</span>
                    </div>
                    <div style="font-size:11px">${esc(AIRLINES[f.op]?.name || f.op)} — ${esc(f.type)}</div>
                    <div style="font-size:10.5px;color:#94a3b8">${esc(f.tag)}</div>
                    <div class="yfl-mono" style="font-size:11px;color:#cbd5e1">ALT ${f.alt.toLocaleString()}ft ／ GS ${f.spd}kt ／ HDG ${pad3(f.heading)}°</div>
                    <div style="display:flex;gap:5px;margin-top:3px">
                      <button type="button" class="yfl-btn is-active" data-w-radar="${esc(f.id)}" style="flex:1;justify-content:center">📡 レーダー</button>
                      <button type="button" class="yfl-btn is-live" data-w-hud="${esc(f.id)}" style="flex:1;justify-content:center">🛩 3D HUD</button>
                      <button type="button" class="yfl-btn" data-w-rm="${esc(f.fn)}">解除</button>
                    </div>
                  </div>
                `
                    )
                    .join('')}</div>`
                : '<div style="padding:28px;text-align:center;color:#64748b">登録された便はありません。</div>'
            }
          </section>
        `;

        subViewEl.querySelectorAll('[data-w-radar]').forEach((b) => b.addEventListener('click', () => { followSelected = true; focusFlight(b.dataset.wRadar, false); }));
        subViewEl.querySelectorAll('[data-w-hud]').forEach((b) => b.addEventListener('click', () => focusFlight(b.dataset.wHud, true)));
        subViewEl.querySelectorAll('[data-w-rm]').forEach((b) => b.addEventListener('click', () => { toggleWatch(b.dataset.wRm); renderWatchlistView(); }));
      }

      function switchTab(next) {
        tab = next;
        body.querySelectorAll('#yfl-nav [data-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === tab));
        radarViewEl.hidden = tab !== 'radar';
        hudViewEl.hidden = tab !== 'hud';
        subViewEl.hidden = tab === 'radar' || tab === 'hud';
        resizeCanvases();
        if (tab === 'radar') renderSidePanel();
        else if (tab === 'hud') renderHudHeader();
        else if (tab === 'atc') renderAtcView();
        else if (tab === 'airport') renderAirportView();
        else renderWatchlistView();
      }

      // =========================================================================
      // 5. 2D レーダー Canvas 描画
      // =========================================================================
      function drawPlaneIcon(x, y, headingDeg, color, isSelected, cat) {
        ctx2d.save();
        ctx2d.translate(x, y);
        ctx2d.rotate(headingDeg * RAD);
        const s = isSelected ? 1.38 : cat === 'gov' || cat === 'special' ? 1.15 : 1.0;
        ctx2d.scale(s, s);

        if (isSelected || cat === 'gov') {
          ctx2d.beginPath();
          ctx2d.arc(0, 0, isSelected ? 13 : 11, 0, Math.PI * 2);
          ctx2d.strokeStyle = isSelected ? 'rgba(52, 211, 153, 0.85)' : 'rgba(250, 204, 21, 0.55)';
          ctx2d.lineWidth = isSelected ? 1.8 : 1.2;
          ctx2d.stroke();
        }

        ctx2d.fillStyle = color;
        ctx2d.strokeStyle = '#06101e';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.moveTo(0, -9);
        ctx2d.lineTo(2, -2);
        ctx2d.lineTo(9, 1.5);
        ctx2d.lineTo(9, 3.5);
        ctx2d.lineTo(2, 2);
        ctx2d.lineTo(1.5, 6.5);
        ctx2d.lineTo(4.5, 8.5);
        ctx2d.lineTo(4.5, 9.8);
        ctx2d.lineTo(0, 8.5);
        ctx2d.lineTo(-4.5, 9.8);
        ctx2d.lineTo(-4.5, 8.5);
        ctx2d.lineTo(-1.5, 6.5);
        ctx2d.lineTo(-2, 2);
        ctx2d.lineTo(-9, 3.5);
        ctx2d.lineTo(-9, 1.5);
        ctx2d.lineTo(-2, -2);
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.stroke();
        ctx2d.restore();
      }

      function drawRadar() {
        ctx2d.fillStyle = '#06101e';
        ctx2d.fillRect(0, 0, cw, ch);

        // 緯度・経度グリッド
        ctx2d.strokeStyle = 'rgba(51, 65, 85, 0.32)';
        ctx2d.lineWidth = 1;
        const step = view.zoom > 5.5 ? 5 : view.zoom > 3.2 ? 10 : 20;
        for (let lon = -20; lon <= 320; lon += step) {
          const p1 = project(lon, 70);
          if (p1.x < -20 || p1.x > cw + 20) continue;
          ctx2d.beginPath();
          ctx2d.moveTo(p1.x, 0);
          ctx2d.lineTo(p1.x, ch);
          ctx2d.stroke();
        }
        for (let lat = -40; lat <= 70; lat += step) {
          const p = project(view.centerLon, lat);
          if (p.y < -20 || p.y > ch + 20) continue;
          ctx2d.beginPath();
          ctx2d.moveTo(0, p.y);
          ctx2d.lineTo(cw, p.y);
          ctx2d.stroke();
        }

        // 陸地
        ctx2d.fillStyle = '#0f213a';
        ctx2d.strokeStyle = '#25446d';
        ctx2d.lineWidth = 1.2;
        LAND_POLYGONS.forEach((poly) => {
          ctx2d.beginPath();
          poly.forEach(([lon, lat], i) => {
            const p = project(normLon(lon), lat);
            if (i === 0) ctx2d.moveTo(p.x, p.y);
            else ctx2d.lineTo(p.x, p.y);
          });
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.stroke();
        });

        // 雨雲オーバーレイ
        if (showWeather) {
          const cells = [
            { lon: 136.5 + Math.sin(sweepAngle * 0.25) * 1.2, lat: 33.4, r: 2.3, c: 'rgba(16, 185, 129, 0.16)' },
            { lon: 141.8 + Math.cos(sweepAngle * 0.2) * 1.0, lat: 39.2, r: 2.6, c: 'rgba(56, 189, 248, 0.15)' },
            { lon: 127.0 + Math.sin(sweepAngle * 0.18) * 1.5, lat: 28.0, r: 3.1, c: 'rgba(245, 158, 11, 0.14)' },
          ];
          const pxPerDeg = Math.pow(2, view.zoom) * 1.15;
          cells.forEach((cell) => {
            const p = project(cell.lon, cell.lat);
            const rad = cell.r * pxPerDeg;
            const grad = ctx2d.createRadialGradient(p.x, p.y, rad * 0.1, p.x, p.y, rad);
            grad.addColorStop(0, cell.c);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx2d.fillStyle = grad;
            ctx2d.beginPath();
            ctx2d.arc(p.x, p.y, rad, 0, Math.PI * 2);
            ctx2d.fill();
          });
        }

        // レーダースイープ
        const hndP = project(normLon(AIRPORT_MAP.HND.lon), AIRPORT_MAP.HND.lat);
        ctx2d.strokeStyle = 'rgba(56, 189, 248, 0.13)';
        ctx2d.lineWidth = 1;
        [80, 160, 250].forEach((r) => {
          ctx2d.beginPath();
          ctx2d.arc(hndP.x, hndP.y, r, 0, Math.PI * 2);
          ctx2d.stroke();
        });
        ctx2d.beginPath();
        ctx2d.moveTo(hndP.x, hndP.y);
        ctx2d.lineTo(hndP.x + Math.cos(sweepAngle) * 250, hndP.y + Math.sin(sweepAngle) * 250);
        ctx2d.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx2d.stroke();

        // 空港
        AIRPORTS.forEach((ap) => {
          if (!ap.major && view.zoom < 3.6) return;
          const p = project(normLon(ap.lon), ap.lat);
          if (p.x < -30 || p.x > cw + 30 || p.y < -30 || p.y > ch + 30) return;
          ctx2d.fillStyle = ap.major ? '#38bdf8' : '#64748b';
          ctx2d.beginPath();
          ctx2d.arc(p.x, p.y, ap.major ? 3.8 : 2.6, 0, Math.PI * 2);
          ctx2d.fill();
          if (showLabels) {
            ctx2d.font = ap.major ? '700 10px "JetBrains Mono", sans-serif' : '600 9px sans-serif';
            ctx2d.fillStyle = ap.major ? '#cbd5e1' : '#64748b';
            ctx2d.fillText(ap.iata, p.x + 6, p.y + 3);
          }
        });

        const visibleFlights = getFilteredFlights();
        const sel = visibleFlights.find((f) => f.id === selectedId);

        // 選択機の航路（SIM機）
        if (sel && !sel.isLive && showRoutes && AIRPORT_MAP[sel.from] && AIRPORT_MAP[sel.to]) {
          const aFrom = AIRPORT_MAP[sel.from];
          const aTo = AIRPORT_MAP[sel.to];
          ctx2d.beginPath();
          for (let i = 0; i <= 28; i++) {
            const pt = interpolateRoute(aFrom, aTo, (sel.progress * i) / 28);
            const sp = project(pt.lon, pt.lat);
            if (i === 0) ctx2d.moveTo(sp.x, sp.y);
            else ctx2d.lineTo(sp.x, sp.y);
          }
          ctx2d.strokeStyle = flightColor(sel, true);
          ctx2d.lineWidth = 2.4;
          ctx2d.stroke();

          ctx2d.save();
          ctx2d.setLineDash([5, 5]);
          ctx2d.beginPath();
          for (let i = 0; i <= 24; i++) {
            const pt = interpolateRoute(aFrom, aTo, sel.progress + ((1 - sel.progress) * i) / 24);
            const sp = project(pt.lon, pt.lat);
            if (i === 0) ctx2d.moveTo(sp.x, sp.y);
            else ctx2d.lineTo(sp.x, sp.y);
          }
          ctx2d.strokeStyle = 'rgba(148, 163, 184, 0.55)';
          ctx2d.lineWidth = 1.6;
          ctx2d.stroke();
          ctx2d.restore();
        }

        // 航空機アイコン
        visibleFlights.forEach((f) => {
          const p = project(f.lon, f.lat);
          if (p.x < -25 || p.x > cw + 25 || p.y < -25 || p.y > ch + 25) return;
          const isSel = f.id === selectedId;
          const col = flightColor(f, true);
          drawPlaneIcon(p.x, p.y, f.heading, col, isSel, f.cat);

          if (showLabels && (isSel || f.cat !== 'pax' || view.zoom >= 4.6)) {
            ctx2d.font = isSel ? '800 10.5px "JetBrains Mono", monospace' : '700 9.5px "JetBrains Mono", monospace';
            ctx2d.fillStyle = isSel ? '#ffffff' : f.cat !== 'pax' ? col : 'rgba(226, 232, 240, 0.85)';
            ctx2d.fillText(f.fn, p.x + 11, p.y - 3);
            if (isSel) {
              ctx2d.fillStyle = '#34d399';
              ctx2d.fillText(`${Math.round(f.alt / 100)}00ft`, p.x + 11, p.y + 8);
            }
          }
        });
      }

      // =========================================================================
      // 6. 3D コックピット風 HUD（PFD合成視界）Canvas 描画
      // =========================================================================
      function drawCockpitHud(ts) {
        const fl = getSelectedFlight();
        const pal = HUD_COLORS[hudColorKey] || HUD_COLORS.green;
        const cx = hw / 2;
        const cy = hh / 2;

        hudCtx.clearRect(0, 0, hw, hh);
        if (!fl) {
          hudCtx.fillStyle = '#04120c';
          hudCtx.fillRect(0, 0, hw, hh);
          hudCtx.fillStyle = pal.main;
          hudCtx.font = '700 14px "JetBrains Mono", monospace';
          hudCtx.textAlign = 'center';
          hudCtx.fillText('NO AIRCRAFT SELECTED', cx, cy);
          return;
        }

        // 微細な気流揺れを加えたピッチ＆バンク角
        const tSec = ts / 1000;
        const pitchDeg = fl.pitch + Math.sin(tSec * 1.1) * 0.45;
        const bankDeg = fl.bank + Math.sin(tSec * 0.7) * 1.6;
        const pxPerDeg = hh / 34;
        const horizonOffset = pitchDeg * pxPerDeg;

        // --- 1. 合成3D空・地面・遠近地形グリッド ---
        hudCtx.save();
        hudCtx.translate(cx, cy);
        hudCtx.rotate(-bankDeg * RAD);

        // 空と地面
        const skyGrad = hudCtx.createLinearGradient(0, -hh, 0, horizonOffset);
        skyGrad.addColorStop(0, '#02070c');
        skyGrad.addColorStop(1, pal.bgSky);
        hudCtx.fillStyle = skyGrad;
        hudCtx.fillRect(-hw, -hh, hw * 2, hh + horizonOffset);

        const gndGrad = hudCtx.createLinearGradient(0, horizonOffset, 0, hh);
        gndGrad.addColorStop(0, pal.bgGnd);
        gndGrad.addColorStop(1, '#020604');
        hudCtx.fillStyle = gndGrad;
        hudCtx.fillRect(-hw, horizonOffset, hw * 2, hh);

        // 3D 遠近地形グリッド（前進スクロール）
        hudCtx.strokeStyle = pal.dim;
        hudCtx.lineWidth = 1;
        const scroll = (tSec * (fl.spd / 160)) % 1;
        for (let i = 1; i <= 11; i++) {
          const z = (i - scroll) / 11;
          const y = horizonOffset + Math.pow(z, 2.2) * (hh * 0.65);
          hudCtx.globalAlpha = Math.min(0.65, z * 0.8);
          hudCtx.beginPath();
          hudCtx.moveTo(-hw, y);
          hudCtx.lineTo(hw, y);
          hudCtx.stroke();
        }
        // 放射状縦グリッド線
        hudCtx.globalAlpha = 0.35;
        for (let i = -8; i <= 8; i++) {
          const spread = i * (hw * 0.14) - ((fl.heading % 15) / 15) * (hw * 0.14);
          hudCtx.beginPath();
          hudCtx.moveTo(spread * 0.12, horizonOffset);
          hudCtx.lineTo(spread * 2.4, horizonOffset + hh * 0.72);
          hudCtx.stroke();
        }
        hudCtx.globalAlpha = 1;

        // 水平線（Artificial Horizon）
        hudCtx.strokeStyle = pal.main;
        hudCtx.lineWidth = 2;
        hudCtx.beginPath();
        hudCtx.moveTo(-hw * 0.36, horizonOffset);
        hudCtx.lineTo(-34, horizonOffset);
        hudCtx.moveTo(34, horizonOffset);
        hudCtx.lineTo(hw * 0.36, horizonOffset);
        hudCtx.stroke();

        // ピッチラダー（Pitch Ladder）
        hudCtx.font = '700 10px "JetBrains Mono", monospace';
        hudCtx.fillStyle = pal.main;
        hudCtx.lineWidth = 1.5;
        for (let deg = -20; deg <= 20; deg += 5) {
          if (deg === 0) continue;
          const y = horizonOffset - deg * pxPerDeg;
          if (Math.abs(y) > hh * 0.34) continue;
          const w = deg % 10 === 0 ? 58 : 34;
          hudCtx.save();
          if (deg < 0) hudCtx.setLineDash([5, 4]);
          hudCtx.beginPath();
          hudCtx.moveTo(-w, y);
          hudCtx.lineTo(-22, y);
          hudCtx.lineTo(-22, y + (deg > 0 ? 6 : -6));
          hudCtx.moveTo(w, y);
          hudCtx.lineTo(22, y);
          hudCtx.lineTo(22, y + (deg > 0 ? 6 : -6));
          hudCtx.stroke();
          hudCtx.restore();
          hudCtx.textAlign = 'right';
          hudCtx.fillText(String(deg), -w - 5, y + 3);
          hudCtx.textAlign = 'left';
          hudCtx.fillText(String(deg), w + 5, y + 3);
        }
        hudCtx.restore();

        // --- 2. 固定HUD計器（フライトパスベクター・テープ計器・コンパス） ---
        hudCtx.strokeStyle = pal.main;
        hudCtx.fillStyle = pal.main;

        // 中央フライトパスベクター（鳥マーク）
        hudCtx.lineWidth = 2.2;
        hudCtx.beginPath();
        hudCtx.arc(cx, cy, 8, 0, Math.PI * 2);
        hudCtx.moveTo(cx - 26, cy);
        hudCtx.lineTo(cx - 8, cy);
        hudCtx.moveTo(cx + 8, cy);
        hudCtx.lineTo(cx + 26, cy);
        hudCtx.moveTo(cx, cy - 8);
        hudCtx.lineTo(cx, cy - 17);
        hudCtx.stroke();

        // 上部：方位コンパス（HDG Tape）
        const compW = Math.min(340, hw * 0.52);
        const compY = 38;
        hudCtx.strokeStyle = pal.dim;
        hudCtx.lineWidth = 1.2;
        hudCtx.beginPath();
        hudCtx.moveTo(cx - compW / 2, compY);
        hudCtx.lineTo(cx + compW / 2, compY);
        hudCtx.stroke();

        hudCtx.save();
        hudCtx.beginPath();
        hudCtx.rect(cx - compW / 2, 10, compW, 40);
        hudCtx.clip();
        hudCtx.font = '700 10.5px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'center';
        const pxPerDegHdg = 4.2;
        for (let d = -45; d <= 45; d += 5) {
          const hVal = ((Math.round(fl.heading / 5) * 5 + d) % 360 + 360) % 360;
          const x = cx + (hVal - fl.heading) * pxPerDegHdg;
          // 0/360ラップ補正
          let diff = hVal - fl.heading;
          if (diff > 180) diff -= 360;
          if (diff < -180) diff += 360;
          const xPos = cx + diff * pxPerDegHdg;
          hudCtx.strokeStyle = pal.main;
          hudCtx.beginPath();
          hudCtx.moveTo(xPos, compY);
          hudCtx.lineTo(xPos, compY - (hVal % 10 === 0 ? 9 : 5));
          hudCtx.stroke();
          if (hVal % 10 === 0) {
            const lbl = hVal === 0 ? 'N' : hVal === 90 ? 'E' : hVal === 180 ? 'S' : hVal === 270 ? 'W' : pad3(hVal);
            hudCtx.fillText(lbl, xPos, compY - 12);
          }
        }
        hudCtx.restore();

        // 現在方位ボックス
        hudCtx.fillStyle = '#030d0a';
        hudCtx.strokeStyle = pal.main;
        hudCtx.lineWidth = 1.6;
        hudCtx.fillRect(cx - 24, compY + 4, 48, 20);
        hudCtx.strokeRect(cx - 24, compY + 4, 48, 20);
        hudCtx.fillStyle = pal.main;
        hudCtx.font = '900 12px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(pad3(fl.heading), cx, compY + 18);

        // 左：速度テープ (GS kt)
        const tapeH = Math.min(260, hh * 0.58);
        const spdX = Math.max(72, cx - Math.min(235, hw * 0.34));
        hudCtx.strokeStyle = pal.dim;
        hudCtx.strokeRect(spdX - 54, cy - tapeH / 2, 54, tapeH);
        hudCtx.save();
        hudCtx.beginPath();
        hudCtx.rect(spdX - 54, cy - tapeH / 2, 54, tapeH);
        hudCtx.clip();
        hudCtx.font = '700 10px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'right';
        for (let s = Math.floor(fl.spd / 20) * 20 - 100; s <= fl.spd + 100; s += 20) {
          if (s < 0) continue;
          const y = cy - (s - fl.spd) * 1.4;
          hudCtx.strokeStyle = pal.main;
          hudCtx.beginPath();
          hudCtx.moveTo(spdX, y);
          hudCtx.lineTo(spdX - 8, y);
          hudCtx.stroke();
          hudCtx.fillText(String(s), spdX - 11, y + 3);
        }
        hudCtx.restore();
        // 速度現在値ボックス
        hudCtx.fillStyle = '#030d0a';
        hudCtx.fillRect(spdX - 60, cy - 12, 60, 24);
        hudCtx.strokeStyle = pal.main;
        hudCtx.lineWidth = 1.8;
        hudCtx.strokeRect(spdX - 60, cy - 12, 60, 24);
        hudCtx.fillStyle = pal.main;
        hudCtx.font = '900 13px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(String(fl.spd), spdX - 30, cy + 5);
        hudCtx.font = '700 9.5px "JetBrains Mono", monospace';
        hudCtx.fillText('GS KT', spdX - 27, cy - tapeH / 2 - 7);

        // 右：高度テープ (ALT ft)
        const altX = Math.min(hw - 72, cx + Math.min(235, hw * 0.34));
        hudCtx.strokeStyle = pal.dim;
        hudCtx.lineWidth = 1.2;
        hudCtx.strokeRect(altX, cy - tapeH / 2, 66, tapeH);
        hudCtx.save();
        hudCtx.beginPath();
        hudCtx.rect(altX, cy - tapeH / 2, 66, tapeH);
        hudCtx.clip();
        hudCtx.font = '700 10px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'left';
        for (let a = Math.floor(fl.alt / 1000) * 1000 - 4000; a <= fl.alt + 4000; a += 1000) {
          if (a < 0) continue;
          const y = cy - ((a - fl.alt) / 1000) * 32;
          hudCtx.strokeStyle = pal.main;
          hudCtx.beginPath();
          hudCtx.moveTo(altX, y);
          hudCtx.lineTo(altX + 8, y);
          hudCtx.stroke();
          hudCtx.fillText(String(a), altX + 11, y + 3);
        }
        hudCtx.restore();
        // 高度現在値ボックス
        hudCtx.fillStyle = '#030d0a';
        hudCtx.fillRect(altX, cy - 12, 72, 24);
        hudCtx.strokeStyle = pal.main;
        hudCtx.lineWidth = 1.8;
        hudCtx.strokeRect(altX, cy - 12, 72, 24);
        hudCtx.fillStyle = pal.main;
        hudCtx.font = '900 12.5px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(fl.alt.toLocaleString(), altX + 36, cy + 5);
        hudCtx.font = '700 9.5px "JetBrains Mono", monospace';
        hudCtx.fillText('ALT FT', altX + 34, cy - tapeH / 2 - 7);
        hudCtx.fillText(`VSI ${fl.vspd >= 0 ? '+' : ''}${fl.vspd}`, altX + 34, cy + tapeH / 2 + 15);

        // 目的空港3Dウェイポイントマーカー
        if (!fl.isLive && AIRPORT_MAP[fl.to]) {
          const aTo = AIRPORT_MAP[fl.to];
          const remKm = Math.round(fl.distKm * (1 - fl.progress));
          const wy = cy + horizonOffset - 22;
          hudCtx.strokeStyle = pal.main;
          hudCtx.lineWidth = 1.6;
          hudCtx.beginPath();
          hudCtx.moveTo(cx, wy - 9);
          hudCtx.lineTo(cx + 9, wy);
          hudCtx.lineTo(cx, wy + 9);
          hudCtx.lineTo(cx - 9, wy);
          hudCtx.closePath();
          hudCtx.stroke();
          hudCtx.font = '800 10.5px "JetBrains Mono", monospace';
          hudCtx.textAlign = 'center';
          hudCtx.fillText(`WPT ${fl.to} ${remKm}KM`, cx, wy - 14);
        }

        // 左上・右上テレメトリ注釈
        hudCtx.font = '700 11px "JetBrains Mono", monospace';
        hudCtx.textAlign = 'left';
        hudCtx.fillText(`FLT: ${fl.fn} (${fl.type})`, 16, 24);
        hudCtx.fillText(`CAT: ${CATEGORIES[fl.cat].label} / ${fl.phase}`, 16, 40);
        hudCtx.fillText(`SQK: ${fl.emergency ? '7700' : fl.squawk}`, 16, 56);

        hudCtx.textAlign = 'right';
        hudCtx.fillText(`LAT ${fl.lat.toFixed(3)} / LON ${(fl.lon > 180 ? fl.lon - 360 : fl.lon).toFixed(3)}`, hw - 16, 24);
        hudCtx.fillText(`MACH ${(fl.spd / 580).toFixed(2)} / BANK ${bankDeg.toFixed(1)}°`, hw - 16, 40);
        hudCtx.fillText(`MODE: ${fl.isLive ? 'OPENSKY LIVE' : 'SYNTHETIC SIM'}`, hw - 16, 56);

        // 下部ATCテロップ
        const latestAtc = atcLogs[0];
        if (latestAtc) {
          hudCtx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          hudCtx.fillRect(14, hh - 34, hw - 28, 22);
          hudCtx.strokeStyle = pal.dim;
          hudCtx.strokeRect(14, hh - 34, hw - 28, 22);
          hudCtx.fillStyle = pal.main;
          hudCtx.font = '700 10.5px "JetBrains Mono", monospace';
          hudCtx.textAlign = 'left';
          hudCtx.fillText(`ATC [${latestAtc.freq}] ${latestAtc.speaker}: ${latestAtc.textEn}`, 22, hh - 19, hw - 44);
        }

        // 緊急スクォーク7700警報（点滅）
        if (fl.emergency && Math.floor(tSec * 2.5) % 2 === 0) {
          hudCtx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          hudCtx.fillRect(cx - 140, 70, 280, 32);
          hudCtx.strokeStyle = '#ef4444';
          hudCtx.lineWidth = 2;
          hudCtx.strokeRect(cx - 140, 70, 280, 32);
          hudCtx.fillStyle = '#fecaca';
          hudCtx.font = '900 14px "JetBrains Mono", monospace';
          hudCtx.textAlign = 'center';
          hudCtx.fillText('⚠ MASTER WARNING: SQUAWK 7700', cx, 91);
        }
      }

      // =========================================================================
      // 7. インタラクション＆イベント接続
      // =========================================================================
      let dragging = false;
      let moved = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let startLon = 0;
      let startLat = 0;

      canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        startLon = view.centerLon;
        startLat = view.centerLat;
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) moved = true;
        if (moved) followSelected = false;
        const scale = Math.pow(2, view.zoom) * 1.15;
        view.centerLon = Math.max(-20, Math.min(310, startLon - dx / scale));
        const latScale = scale * (180 / Math.PI) * Math.max(0.4, Math.cos(view.centerLat * RAD));
        view.centerLat = Math.max(-55, Math.min(68, startLat + dy / latScale));
      });

      canvas.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        if (!moved) {
          const rect = canvas.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          let hit = null;
          let bestDist = 18;
          getFilteredFlights().forEach((f) => {
            const p = project(f.lon, f.lat);
            const d = Math.hypot(p.x - mx, p.y - my);
            if (d < bestDist) {
              bestDist = d;
              hit = f;
            }
          });
          if (hit) {
            selectedId = hit.id;
            renderSidePanel();
          }
        }
      });

      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        view.zoom = Math.max(1.8, Math.min(9.5, view.zoom + (e.deltaY < 0 ? 0.45 : -0.45)));
      }, { passive: false });

      body.querySelector('#yfl-logo').addEventListener('click', () => switchTab('radar'));
      body.querySelector('#yfl-nav').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (b) switchTab(b.dataset.tab);
      });

      body.querySelector('#yfl-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (tab === 'radar') renderSidePanel();
      });

      body.querySelector('#yfl-mode-sim').addEventListener('click', () => {
        dataMode = 'sim';
        if (!simFlights.some((f) => f.id === selectedId)) selectedId = simFlights[0]?.id || null;
        updateHeaderModeUI();
        if (tab === 'radar') renderSidePanel();
        if (tab === 'hud') renderHudHeader();
      });

      body.querySelector('#yfl-mode-live').addEventListener('click', () => {
        dataMode = 'live';
        updateHeaderModeUI();
        fetchOpenSkyData(false);
      });

      body.querySelector('#yfl-live-refresh').addEventListener('click', () => fetchOpenSkyData(false));
      body.querySelector('#yfl-live-back-sim').addEventListener('click', () => {
        dataMode = 'sim';
        selectedId = simFlights[0]?.id || null;
        updateHeaderModeUI();
        renderSidePanel();
      });

      body.querySelector('#yfl-presets').addEventListener('click', (e) => {
        const b = e.target.closest('[data-preset]');
        if (!b) return;
        const p = PRESETS[b.dataset.preset];
        if (!p) return;
        followSelected = false;
        view.centerLon = p.centerLon;
        view.centerLat = p.centerLat;
        view.zoom = p.zoom;
        if (dataMode === 'live') fetchOpenSkyData(true);
      });

      body.querySelector('#yfl-cat-grp').addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]');
        if (!b) return;
        catFilter = b.dataset.cat;
        body.querySelectorAll('#yfl-cat-grp [data-cat]').forEach((el) => {
          el.classList.toggle('is-active', el.dataset.cat === catFilter);
        });
        renderSidePanel();
      });

      body.querySelector('#yfl-speed-grp').addEventListener('click', (e) => {
        const b = e.target.closest('[data-spd]');
        if (!b) return;
        simSpeed = Number(b.dataset.spd);
        body.querySelectorAll('#yfl-speed-grp [data-spd]').forEach((el) => {
          el.classList.toggle('is-active', Number(el.dataset.spd) === simSpeed);
        });
      });

      body.querySelector('#yfl-tog-weather').addEventListener('click', (e) => { showWeather = !showWeather; e.currentTarget.classList.toggle('is-active', showWeather); });
      body.querySelector('#yfl-tog-routes').addEventListener('click', (e) => { showRoutes = !showRoutes; e.currentTarget.classList.toggle('is-active', showRoutes); });
      body.querySelector('#yfl-tog-labels').addEventListener('click', (e) => { showLabels = !showLabels; e.currentTarget.classList.toggle('is-active', showLabels); });
      body.querySelector('#yfl-zin').addEventListener('click', () => { view.zoom = Math.min(9.5, view.zoom + 0.7); });
      body.querySelector('#yfl-zout').addEventListener('click', () => { view.zoom = Math.max(1.8, view.zoom - 0.7); });

      body.querySelector('#yfl-emg-btn').addEventListener('click', () => {
        const target = getSelectedFlight();
        if (!target) return;
        target.emergency = !target.emergency;
        if (target.emergency) {
          OS.notify('⚠ 緊急スクォーク 7700 受信', `${target.fn}（${target.type}）が緊急事態を宣言しました`);
          pushAtcLog({
            channelId: 'guard',
            speaker: target.fn,
            fn: target.fn,
            textEn: `MAYDAY MAYDAY MAYDAY, ${target.fn}, squawk 7700, requesting immediate priority landing.`,
            textJa: `緊急事態宣言。${target.fn} スクォーク7700発信、直ちに優先着陸を要請。`,
            isPilot: true,
            isEmergency: true,
          });
        } else {
          OS.notify('スクォーク解除', `${target.fn} は通常コードに戻りました`, { silent: true });
        }
        renderSidePanel();
      });

      body.querySelector('#yfl-atc-ticker').addEventListener('click', () => switchTab('atc'));
      body.querySelector('#yfl-hud-to-radar').addEventListener('click', () => switchTab('radar'));
      body.querySelector('#yfl-hud-select').addEventListener('change', (e) => {
        selectedId = e.target.value;
      });
      body.querySelector('#yfl-hud-colors').addEventListener('click', (e) => {
        const b = e.target.closest('[data-hcol]');
        if (!b) return;
        hudColorKey = b.dataset.hcol;
        body.querySelectorAll('#yfl-hud-colors [data-hcol]').forEach((el) => {
          el.classList.toggle('is-live', el.dataset.hcol === hudColorKey);
        });
      });

      // =========================================================================
      // 8. メインループ＆定期タイマー
      // =========================================================================
      let rafId = 0;
      let lastTs = performance.now();
      let sideAcc = 0;

      function updateUtcClock() {
        const now = new Date();
        utcEl.textContent = `UTC ${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(now.getUTCSeconds())}`;
      }
      updateUtcClock();

      // 初期ATCログを3件投入
      generateRandomAtc();
      generateRandomAtc();
      generateRandomAtc();

      const atcTimer = setInterval(generateRandomAtc, 7500);
      const livePollTimer = setInterval(() => {
        if (dataMode === 'live' && liveAutoPoll && !liveStatus.loading) {
          fetchOpenSkyData(true);
        }
      }, 30000);

      function tick(ts) {
        const dt = Math.min(0.1, (ts - lastTs) / 1000);
        lastTs = ts;
        sweepAngle = (sweepAngle + dt * 0.75) % (Math.PI * 2);

        if (simSpeed > 0) {
          simFlights.forEach((f) => {
            const step = (dt * simSpeed * 18) / Math.max(1800, f.totalSec);
            f.progress += step;
            if (f.progress >= 1) {
              const oldFrom = f.from;
              f.from = f.to;
              f.to = oldFrom;
              f.progress = 0.01;
              f.emergency = false;
            }
            updateSimKinematics(f);
          });
        }

        if (followSelected) {
          const sel = getSelectedFlight();
          if (sel) {
            view.centerLon += (sel.lon - view.centerLon) * 0.12;
            view.centerLat += (sel.lat - view.centerLat) * 0.12;
          }
        }

        if (tab === 'radar') drawRadar();
        else if (tab === 'hud') drawCockpitHud(ts);

        sideAcc += dt;
        if (sideAcc >= 1.0) {
          sideAcc = 0;
          updateUtcClock();
          if (tab === 'radar') renderSidePanel();
        }

        rafId = requestAnimationFrame(tick);
      }

      rafId = requestAnimationFrame(tick);
      updateHeaderModeUI();
      renderSidePanel();

      ctx.onClose(() => {
        cancelAnimationFrame(rafId);
        clearInterval(atcTimer);
        clearInterval(livePollTimer);
        if (liveAbort) liveAbort.abort();
        ro.disconnect();
      });
    },
  });
})();