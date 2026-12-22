/* ===== YuitoOS Store App: YuiTravel (Hotel & Travel Booking Site) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuitravel';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuitravel_app_data';

  const AREAS = [
    { id: 'all', label: 'すべてのエリア' },
    { id: 'kanto', label: '東京・箱根・軽井沢' },
    { id: 'kansai', label: '京都・大阪' },
    { id: 'okinawa', label: '沖縄・離島' },
    { id: 'hokkaido', label: '北海道' },
    { id: 'kyushu', label: '九州・温泉地' },
  ];

  const TAG_FILTERS = [
    { id: 'onsen', label: '♨️ 温泉・露天' },
    { id: 'breakfast', label: '🥐 朝食付き' },
    { id: 'ocean', label: '🌊 オーシャンビュー' },
    { id: 'sauna', label: '🧖 サウナ' },
    { id: 'freeCancel', label: '✔ キャンセル無料' },
  ];

  const COUPONS = {
    TRAVEL15: { type: 'percent', value: 15, label: '旅行応援 15%OFFクーポン' },
    ONSEN2000: { type: 'flat', value: 2000, label: '¥2,000割引クーポン（¥10,000以上）', minTotal: 10000 },
  };

  const SEED_HOTELS = [
    {
      id: 'ht_hakone_ryokan',
      name: '箱根強羅 翠月庵（すいげつあん）',
      type: '高級温泉旅館',
      area: 'kanto',
      location: '神奈川県・箱根強羅',
      access: '強羅駅から徒歩5分（無料送迎あり）',
      emoji: '♨️',
      grad: 'linear-gradient(135deg, #1c1917 0%, #44403c 48%, #b45309 100%)',
      tags: ['onsen', 'breakfast', 'sauna', 'freeCancel'],
      amenities: ['源泉かけ流し露天風呂', '貸切檜風呂', '本格ロウリュサウナ', '無料Wi-Fi', 'ウェルカム抹茶'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: '箱根外輪山を望む全24室の隠れ家温泉旅館。すべての客室に白濁のにごり湯を引いた専用露天風呂を備え、相模湾の旬魚と足柄牛の懐石料理でおもてなしします。',
      plans: [
        { id: 'p1', title: '【スタンダード】旬彩懐石2食付き・露天風呂付和モダン客室', meal: '夕朝食付き', room: '和モダン客室（48㎡）', pricePerPerson: 26800, listPrice: 32000, popular: true },
        { id: 'p2', title: '【朝食付き】のんびりステイ・箱根の朝ごはん和膳プラン', meal: '朝食付き', room: '露天付ツイン（42㎡）', pricePerPerson: 19400, listPrice: 23000 },
        { id: 'p3', title: '【記念日特選】黒毛和牛＆伊勢海老会席＋スパークリング特典', meal: '夕朝食付き', room: '最上階スイート（65㎡）', pricePerPerson: 36500, listPrice: 42000 },
      ],
      reviews: [
        { id: 'rv1', author: 'けいた', stars: 5, title: '客室露天からの朝霧が忘れられない', body: '泉質がとろとろで最高でした。夕食の金目鯛の煮付けも絶品で、スタッフの気配りも完璧です。', at: '3日前' },
        { id: 'rv2', author: 'あやの', stars: 5, title: '静かに癒やされる大人の宿', body: 'ロウリュ付きサウナと湧き水の水風呂があり、温泉好きにもサウナーにもおすすめです。', at: '1週間前' },
      ],
    },
    {
      id: 'ht_okinawa_resort',
      name: 'ザ・ブルーホライゾン 恩納村リゾート＆スパ',
      type: 'ビーチリゾート',
      area: 'okinawa',
      location: '沖縄県・恩納村',
      access: '那覇空港からリムジンバス約65分',
      emoji: '🏝️',
      grad: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 52%, #2dd4bf 100%)',
      tags: ['ocean', 'breakfast', 'sauna', 'freeCancel'],
      amenities: ['インフィニティプール', 'プライベートビーチ', '全室オーシャンビュー', '海辺サウナ', '無料駐車場'],
      checkIn: '14:00',
      checkOut: '11:00',
      desc: 'エメラルドグリーンの海が目の前に広がる全室オーシャンビューリゾート。海に溶け込むインフィニティプールと、沖縄食材をふんだんに使った朝食ビュッフェが人気です。',
      plans: [
        { id: 'p1', title: '【早割30】全室海側バルコニー・南国朝食ビュッフェ付き', meal: '朝食付き', room: 'デラックスオーシャン（45㎡）', pricePerPerson: 18500, listPrice: 24500, popular: true },
        { id: 'p2', title: '【素泊まり】気ままな沖縄旅・リゾートステイプラン', meal: '食事なし', room: 'スーペリアツイン（38㎡）', pricePerPerson: 14200, listPrice: 17800 },
        { id: 'p3', title: '【クラブラウンジ付】夕陽カクテル＆BBQディナー満喫プラン', meal: '夕朝食付き', room: 'クラブスイート（68㎡）', pricePerPerson: 31800, listPrice: 38000 },
      ],
      reviews: [
        { id: 'rv3', author: 'みずき', stars: 5, title: 'バルコニーからの夕陽が絶景！', body: 'インフィニティプールが最高に映えます。朝食の紅芋フレンチトーストと沖縄そばを毎日食べました。', at: '2日前' },
      ],
    },
    {
      id: 'ht_kyoto_machiya',
      name: '京都東山 雅邸（みやびてい）ホテル',
      type: 'ブティックホテル',
      area: 'kansai',
      location: '京都府・東山／祇園',
      access: '祇園四条駅から徒歩7分・清水寺徒歩圏内',
      emoji: '⛩️',
      grad: 'linear-gradient(135deg, #450a0a 0%, #991b1b 52%, #f59e0b 100%)',
      tags: ['breakfast', 'freeCancel'],
      amenities: ['中庭日本庭園', '檜の内湯', '無料抹茶ラウンジ', '着物レンタル提携', 'コンシェルジュ'],
      checkIn: '15:00',
      checkOut: '12:00',
      desc: '築百年の京町家の意匠を現代的に再生したスモールラグジュアリーホテル。ライトアップされた中庭を眺めながら、京都の老舗茶舗のお茶と和菓子を楽しめます。',
      plans: [
        { id: 'p1', title: '【人気No.1】京のおばんざい朝食付き・庭園ビュー客室', meal: '朝食付き', room: 'ガーデンツイン（34㎡）', pricePerPerson: 16800, listPrice: 21000, popular: true },
        { id: 'p2', title: '【素泊まり】祇園散策に最適・レイトチェックアウト12時', meal: '食事なし', room: '町家ダブル（28㎡）', pricePerPerson: 12900, listPrice: 15800 },
        { id: 'p3', title: '【2食付き】京懐石ディナー＆プライベート庭園露天客室', meal: '夕朝食付き', room: '離れスイート（56㎡）', pricePerPerson: 29800, listPrice: 35000 },
      ],
      reviews: [
        { id: 'rv4', author: 'りょうへい', stars: 5, title: '観光の拠点にこれ以上ない立地', body: '早朝の空いている時間に清水寺や八坂の塔へ散歩できました。お部屋の檜の香りが心地よいです。', at: '5日前' },
      ],
    },
    {
      id: 'ht_tokyo_sky',
      name: 'グランドスカイタワー東京 ベイビュー',
      type: 'シティホテル',
      area: 'kanto',
      location: '東京都・港区汐留',
      access: '新橋駅から徒歩4分・ゆりかもめ直結',
      emoji: '🏙️',
      grad: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #38bdf8 100%)',
      tags: ['breakfast', 'ocean', 'sauna', 'freeCancel'],
      amenities: ['高層階夜景（35階〜）', '展望スパ＆サウナ', '24時間フィットネス', '高速Wi-Fi', '駅直結'],
      checkIn: '15:00',
      checkOut: '12:00',
      desc: '地上150m以上の高層階に全客室を配置。東京タワーとレインボーブリッジを一望するパノラマ夜景と、都会の喧騒を忘れる静かな客室空間が魅力です。',
      plans: [
        { id: 'p1', title: '【夜景確約】高層階38階以上・選べる洋食/和食朝食付き', meal: '朝食付き', room: 'スカイキング（36㎡）', pricePerPerson: 17600, listPrice: 22800, popular: true },
        { id: 'p2', title: '【ビジネス＆観光】素泊まりシンプルステイ・駅直結', meal: '食事なし', room: 'モデレートダブル（28㎡）', pricePerPerson: 12400, listPrice: 15600 },
        { id: 'p3', title: '【エグゼクティブ】専用ラウンジ＆夜景バーフリーフロー', meal: '朝食付き', room: 'コーナースイート（58㎡）', pricePerPerson: 28900, listPrice: 34000 },
      ],
      reviews: [
        { id: 'rv5', author: 'なおき', stars: 4, title: '夜景が圧倒的でした', body: '部屋の大きな窓から東京湾とタワーが一望できて大感動。展望サウナも清潔感抜群でした。', at: '4日前' },
      ],
    },
    {
      id: 'ht_sapporo_nord',
      name: '札幌ノルド パーク＆スパホテル',
      type: 'シティ＆温泉',
      area: 'hokkaido',
      location: '北海道・札幌市中央区',
      access: '大通駅から徒歩3分・札幌駅から車で5分',
      emoji: '❄️',
      grad: 'linear-gradient(135deg, #172554 0%, #1d4ed8 55%, #93c5fd 100%)',
      tags: ['onsen', 'breakfast', 'sauna', 'freeCancel'],
      amenities: ['最上階天然温泉大浴場', '海鮮勝手丼ビュッフェ', 'オートロウリュサウナ', '無料夜鳴きラーメン'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: '大通公園すぐそばの北欧モダンホテル。いくら・甘エビ食べ放題の「北海道海鮮朝食」と、最上階の天然温泉＆本格フィンランド式サウナが旅行客に絶大な支持を集めています。',
      plans: [
        { id: 'p1', title: '【名物】いくら盛り放題！北海道海鮮朝食ビュッフェ付き', meal: '朝食付き', room: 'ノルディックツイン（26㎡）', pricePerPerson: 11800, listPrice: 14800, popular: true },
        { id: 'p2', title: '【素泊まり】最上階天然温泉＆サウナ入り放題プラン', meal: '食事なし', room: 'コンフォートダブル（21㎡）', pricePerPerson: 8600, listPrice: 10800 },
        { id: 'p3', title: '【冬の味覚】毛ガニ＆ジンギスカン夕食コース付きプラン', meal: '夕朝食付き', room: 'デラックスツイン（35㎡）', pricePerPerson: 19200, listPrice: 23500 },
      ],
      reviews: [
        { id: 'rv6', author: 'さおり', stars: 5, title: '朝食だけで泊まる価値あり！', body: 'いくらがぷちぷちで朝から3杯おかわりしました。夜鳴きラーメンの無料サービスも嬉しかったです。', at: '1日前' },
      ],
    },
    {
      id: 'ht_karuizawa_glamp',
      name: '軽井沢フォレスト 星空グランピングヴィラ',
      type: 'グランピング',
      area: 'kanto',
      location: '長野県・軽井沢',
      access: '軽井沢駅から車で12分（無料シャトル有）',
      emoji: '🏕️',
      grad: 'linear-gradient(135deg, #064e3b 0%, #059669 55%, #a7f3d0 100%)',
      tags: ['sauna', 'breakfast', 'freeCancel'],
      amenities: ['プライベート焚き火台', '専用バレルサウナ', '信州和牛BBQ', '天体望遠鏡貸出', '愛犬同伴可棟あり'],
      checkIn: '15:00',
      checkOut: '10:30',
      desc: '白樺の森に佇む一棟貸し切りのラグジュアリーヴィラ。全棟に薪ストーブ、専用バレルサウナ、焚き火デッキを完備し、手ぶらで極上のアウトドア体験が叶います。',
      plans: [
        { id: 'p1', title: '【手ぶら満喫】信州和牛BBQディナー＆焼きたてパン朝食付き', meal: '夕朝食付き', room: '森のドームヴィラ（52㎡）', pricePerPerson: 21500, listPrice: 26000, popular: true },
        { id: 'p2', title: '【持ち込み自由】焚き火＆専用バレルサウナ満喫素泊まり', meal: '食事なし', room: 'キャビンヴィラ（44㎡）', pricePerPerson: 14800, listPrice: 18000 },
        { id: 'p3', title: '【特別棟】露天ジャグジー＆星空シアター付き2食プラン', meal: '夕朝食付き', room: 'スターライトスイート（72㎡）', pricePerPerson: 29400, listPrice: 34800 },
      ],
      reviews: [
        { id: 'rv7', author: 'たいち', stars: 5, title: '森のバレルサウナが最高すぎる', body: '鳥のさえずりを聞きながらの外気浴は格別でした。夜の焚き火とマシュマロも家族で大盛り上がり！', at: '6日前' },
      ],
    },
    {
      id: 'ht_yufuin_onsen',
      name: '湯布院 霧の里 離れ宿 ゆらぎ',
      type: '離れ温泉旅館',
      area: 'kyushu',
      location: '大分県・由布院温泉',
      access: '由布院駅から車で6分',
      emoji: '🎋',
      grad: 'linear-gradient(135deg, #14532d 0%, #3f6212 52%, #ca8a04 100%)',
      tags: ['onsen', 'breakfast', 'freeCancel'],
      amenities: ['全室離れ＆専用露天', '由布岳ビュー', '豊後牛会席', '美肌の湯（単純泉）', '無料駐車場'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: '雄大な由布岳の麓、竹林に囲まれた全12棟の離れ宿。周囲を気にせず好きなときに美肌の湯へ浸かり、大分の山海の幸と豊後牛の炭火焼きを堪能できます。',
      plans: [
        { id: 'p1', title: '【一番人気】豊後牛炭火焼き会席・全室露天風呂付離れ', meal: '夕朝食付き', room: '竹林の離れ（54㎡）', pricePerPerson: 24200, listPrice: 29000, popular: true },
        { id: 'p2', title: '【1泊朝食】湯布院食べ歩き旅に！地鶏卵と釜炊き朝食付', meal: '朝食付き', room: '和洋室離れ（46㎡）', pricePerPerson: 16500, listPrice: 19800 },
        { id: 'p3', title: '【連泊割】2泊目以降お得・湯治リトリートプラン', meal: '夕朝食付き', room: '由布岳ビュー特別離れ（64㎡）', pricePerPerson: 28600, listPrice: 34000 },
      ],
      reviews: [
        { id: 'rv8', author: 'ゆうか', stars: 5, title: 'お肌がすべすべになりました', body: '離れなのでとても静か。朝風呂に入りながら眺める由布岳と朝霧はまさに絶景でした。', at: '4日前' },
      ],
    },
    {
      id: 'ht_osaka_bay',
      name: 'オーシャンパーク・ユニバーサルサイド ホテル',
      type: 'ファミリー＆観光',
      area: 'kansai',
      location: '大阪府・此花区ベイエリア',
      access: 'ユニバーサルシティ駅から徒歩2分',
      emoji: '🎡',
      grad: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 52%, #ec4899 100%)',
      tags: ['breakfast', 'ocean', 'freeCancel'],
      amenities: ['パーク徒歩2分', '洗い場付バスルーム', 'たこ焼きライブ朝食', '荷物無料預かり', 'コンビニ併設'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: 'テーマパーク目の前の好立地。遊び疲れてもすぐ部屋へ戻れる安心感と、洗い場付きの広々バスルーム、大阪名物が並ぶ楽しい朝食ビュッフェが家族・グループに人気です。',
      plans: [
        { id: 'p1', title: '【ファミリー応援】大阪グルメ朝食ビュッフェ付きプラン', meal: '朝食付き', room: 'パークビューツイン（32㎡）', pricePerPerson: 13200, listPrice: 16500, popular: true },
        { id: 'p2', title: '【素泊まり】朝から晩までパーク満喫シンプルステイ', meal: '食事なし', room: 'スタンダードツイン（28㎡）', pricePerPerson: 9800, listPrice: 12400 },
        { id: 'p3', title: '【グループ向け】最大4名OK！コネクティングルームプラン', meal: '朝食付き', room: 'ファミリールーム（44㎡）', pricePerPerson: 11400, listPrice: 14200 },
      ],
      reviews: [
        { id: 'rv9', author: 'マユミ', stars: 5, title: '子どもが大喜びでした', body: 'パークから本当にすぐ！チェックイン前でも荷物を預けられて、お風呂も広くて快適でした。', at: '2日前' },
      ],
    },
    {
      id: 'ht_hakodate_port',
      name: '函館ベイ クラシックホテル＆展望温泉',
      type: '温泉ホテル',
      area: 'hokkaido',
      location: '北海道・函館市赤レンガ倉庫街',
      access: 'JR函館駅から徒歩10分・市電すぐ',
      emoji: '⚓',
      grad: 'linear-gradient(135deg, #1e293b 0%, #0f766e 52%, #f59e0b 100%)',
      tags: ['onsen', 'ocean', 'breakfast', 'freeCancel'],
      amenities: ['函館山ビュー展望温泉', '港町イクラ＆イカ刺身朝食', '湯上がりアイス無料', '赤レンガ倉庫徒歩1分'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: '歴史ある赤レンガ倉庫群のすぐ隣に建つクラシックホテル。函館山と港の夜景を一望する屋上天然温泉と、函館朝市にも負けない豪華な海鮮朝食が自慢です。',
      plans: [
        { id: 'p1', title: '【港町グルメ】函館海鮮＆炙り焼き朝食ビュッフェ付き', meal: '朝食付き', room: 'ハーバーツイン（30㎡）', pricePerPerson: 13800, listPrice: 17200, popular: true },
        { id: 'p2', title: '【素泊まり】函館夜景＆屋上天然温泉満喫ステイ', meal: '食事なし', room: 'クラシカルダブル（24㎡）', pricePerPerson: 9900, listPrice: 12500 },
        { id: 'p3', title: '【特別室】展望ビューバス＆夜景ディナー2食付き', meal: '夕朝食付き', room: 'ベイフロントスイート（52㎡）', pricePerPerson: 24800, listPrice: 29800 },
      ],
      reviews: [
        { id: 'rv10', author: 'ヒロシ', stars: 5, title: '湯上がりアイスと港の夜景が最高', body: '立地が最高で赤レンガ倉庫や八幡坂へ徒歩で行けます。屋上露天から見る夜の港が美しかった。', at: '5日前' },
      ],
    },
    {
      id: 'ht_ishigaki_villa',
      name: '石垣島 サンセットコープ プライベートヴィラ',
      type: '離島ヴィラ',
      area: 'okinawa',
      location: '沖縄県・石垣島川平湾エリア',
      access: '南ぬ島石垣空港から車で35分',
      emoji: '🌺',
      grad: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 50%, #38bdf8 100%)',
      tags: ['ocean', 'breakfast', 'freeCancel'],
      amenities: ['プライベート温水プール', '星空保護区ナイトツアー', '石垣牛ディナー', 'キッチン完備'],
      checkIn: '15:00',
      checkOut: '11:00',
      desc: '川平湾を望む全8棟のプライベートプール付きヴィラ。夜には満天の天の川が広がり、誰にも邪魔されない極上の南国アイランドタイムを過ごせます。',
      plans: [
        { id: 'p1', title: '【絶景プール付】島野菜モーニングバスケットお届けプラン', meal: '朝食付き', room: 'プールヴィラ（62㎡）', pricePerPerson: 25400, listPrice: 31000, popular: true },
        { id: 'p2', title: '【石垣牛満喫】テラスBBQディナー＆朝食付き2食プラン', meal: '夕朝食付き', room: 'サンセットプールヴィラ（70㎡）', pricePerPerson: 33800, listPrice: 39800 },
        { id: 'p3', title: '【連泊におすすめ】素泊まりアイランドリトリート', meal: '食事なし', room: 'ガーデンヴィラ（52㎡）', pricePerPerson: 19600, listPrice: 24000 },
      ],
      reviews: [
        { id: 'rv11', author: 'かなこ', stars: 5, title: '人生で一番きれいな星空を見ました', body: 'プライベートプールサイドで寝転んで見た天の川に感動。お部屋に届く朝食バスケットも素敵でした。', at: '1週間前' },
      ],
    },
  ];

  // =========================================================================
  // 1. ユーティリティ
  // =========================================================================
  function yen(n) {
    return `¥${Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('ja-JP')}`;
  }

  function formatDateISO(offsetDays = 0) {
    const d = new Date(Date.now() + offsetDays * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function calcNights(checkInStr, checkOutStr) {
    const t1 = Date.parse(checkInStr);
    const t2 = Date.parse(checkOutStr);
    if (!Number.isFinite(t1) || !Number.isFinite(t2)) return 1;
    const diff = Math.round((t2 - t1) / 86400000);
    return Math.max(1, Math.min(14, diff));
  }

  function formatJpDate(iso) {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    const wd = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}(${wd})`;
  }

  function avgStars(reviews) {
    if (!reviews || !reviews.length) return 4.7;
    const s = reviews.reduce((acc, r) => acc + (Number(r.stars) || 5), 0);
    return Math.round((s / reviews.length) * 10) / 10;
  }

  function starsStr(rating) {
    const n = Math.round(rating);
    return '★'.repeat(Math.min(5, n)) + '☆'.repeat(Math.max(0, 5 - n));
  }

  function minPlanPrice(hotel) {
    return Math.min(...hotel.plans.map((p) => p.pricePerPerson));
  }

  // 簡易QRコード風SVG生成（バウチャー演出用）
  function makeVoucherQrSvg(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const cells = [];
    const size = 9;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const corner =
          (x < 3 && y < 3) || (x >= size - 3 && y < 3) || (x < 3 && y >= size - 3);
        const bit = ((h >>> ((x * 3 + y * 5) % 24)) & 1) === 1;
        if (corner || bit) {
          cells.push(`<rect x="${x * 8 + 4}" y="${y * 8 + 4}" width="7" height="7" rx="1" fill="#0f172a"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 80 80" width="76" height="76" style="background:#fff;border-radius:8px;flex-shrink:0">${cells.join('')}</svg>`;
  }

  // =========================================================================
  // 2. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ytr-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .ytr-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ytr-brand {
        border: none;
        background: none;
        color: var(--text);
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 16px;
        font-weight: 900;
        letter-spacing: -0.02em;
        cursor: pointer;
        padding: 0;
      }
      .ytr-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #0d9488, #0284c7);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .ytr-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ytr-nav-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 10px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .ytr-nav-btn:hover { background: var(--hover); color: var(--text); }
      .ytr-nav-btn.is-active {
        background: rgba(13, 148, 136, 0.18);
        color: #2dd4bf;
      }
      [data-theme="light"] .ytr-nav-btn.is-active { color: #0f766e; }
      .ytr-input,
      .ytr-select,
      .ytr-textarea {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11.5px;
        font-family: inherit;
        outline: none;
        box-sizing: border-box;
      }
      .ytr-textarea { resize: vertical; line-height: 1.5; }
      .ytr-input:focus, .ytr-textarea:focus { border-color: #0d9488; }
      .ytr-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 12px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease;
      }
      .ytr-btn:hover { background: var(--hover); border-color: var(--border-strong); }
      .ytr-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #0d9488, #0284c7);
        color: #fff;
      }
      .ytr-btn.is-primary:hover { filter: brightness(1.08); }
      .ytr-btn.is-accent {
        border: none;
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: #fff;
      }
      .ytr-btn.is-accent:hover { filter: brightness(1.08); }
      .ytr-btn.is-active {
        background: rgba(13, 148, 136, 0.2);
        border-color: #0d9488;
        color: #2dd4bf;
      }
      [data-theme="light"] .ytr-btn.is-active { color: #0f766e; }
      .ytr-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .ytr-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 17px;
        height: 17px;
        padding: 0 5px;
        border-radius: 999px;
        background: #0d9488;
        color: #fff;
        font-size: 10px;
        font-weight: 900;
      }
      .ytr-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 26px;
        display: flex;
        flex-direction: column;
        gap: 15px;
      }
      /* 検索ヒーローボックス */
      .ytr-hero {
        border-radius: 15px;
        padding: 16px 18px;
        background: linear-gradient(135deg, #0f172a 0%, #115e59 52%, #0284c7 100%);
        color: #fff;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-shadow: 0 10px 26px rgba(2, 6, 23, 0.3);
      }
      .ytr-search-bar {
        display: grid;
        grid-template-columns: minmax(140px, 1.3fr) repeat(2, minmax(115px, 1fr)) 105px auto;
        gap: 8px;
        padding: 10px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(8px);
        align-items: end;
      }
      @media (max-width: 780px) {
        .ytr-search-bar { grid-template-columns: 1fr 1fr; }
      }
      .ytr-field label {
        display: block;
        font-size: 10px;
        font-weight: 800;
        opacity: 0.85;
        margin-bottom: 3px;
      }
      .ytr-field .ytr-input,
      .ytr-field .ytr-select {
        width: 100%;
        background: rgba(255, 255, 255, 0.14);
        border-color: rgba(255, 255, 255, 0.24);
        color: #fff;
      }
      .ytr-field option { color: #0f172a; }
      /* フィルタチップ */
      .ytr-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ytr-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ytr-chip:hover { background: var(--hover); }
      .ytr-chip.is-active {
        background: linear-gradient(135deg, #0d9488, #0284c7);
        color: #fff;
        border-color: transparent;
      }
      /* ホテルカード一覧（横型リッチカード） */
      .ytr-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ytr-hotel-card {
        display: grid;
        grid-template-columns: 220px minmax(0, 1fr) 178px;
        gap: 14px;
        padding: 11px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .ytr-hotel-card:hover {
        transform: translateY(-2px);
        border-color: rgba(13, 148, 136, 0.65);
      }
      @media (max-width: 760px) {
        .ytr-hotel-card { grid-template-columns: 1fr; }
      }
      .ytr-photo {
        position: relative;
        width: 100%;
        min-height: 146px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .ytr-type-pill {
        position: absolute;
        left: 8px;
        top: 8px;
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.68);
        color: #fff;
        font-size: 10px;
        font-weight: 900;
        backdrop-filter: blur(4px);
      }
      .ytr-fav-fab {
        position: absolute;
        right: 8px;
        top: 8px;
        width: 28px;
        height: 28px;
        border-radius: 999px;
        border: none;
        background: rgba(15, 23, 42, 0.6);
        color: #fff;
        font-size: 13px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ytr-fav-fab.is-fav { color: #f43f5e; background: rgba(255, 255, 255, 0.92); }
      .ytr-rating-box {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 6px;
        background: #0d9488;
        color: #fff;
        font-weight: 900;
        font-size: 11.5px;
      }
      .ytr-mini-tag {
        padding: 2px 7px;
        border-radius: 5px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
      }
      .ytr-price-col {
        border-left: 1px solid var(--border);
        padding-left: 14px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: flex-end;
        text-align: right;
      }
      @media (max-width: 760px) {
        .ytr-price-col {
          border-left: none;
          border-top: 1px solid var(--border);
          padding-left: 0;
          padding-top: 10px;
          flex-direction: row;
          align-items: center;
        }
      }
      /* ホテル詳細＆プランカード */
      .ytr-box {
        padding: 14px 16px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ytr-plan-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 14px;
        padding: 12px 14px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        flex-wrap: wrap;
      }
      .ytr-plan-card.is-popular {
        border-color: rgba(245, 158, 11, 0.55);
      }
      /* 予約バウチャー */
      .ytr-voucher {
        border-radius: 14px;
        border: 1px solid var(--border-strong);
        background: var(--tile-bg);
        overflow: hidden;
      }
      .ytr-voucher-head {
        padding: 11px 16px;
        background: linear-gradient(135deg, #0d9488, #0284c7);
        color: #fff;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ytr-voucher-body {
        padding: 14px 16px;
        display: flex;
        gap: 14px;
        align-items: center;
        flex-wrap: wrap;
      }
      .ytr-modal-bg {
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
      .ytr-modal {
        width: 100%;
        max-width: 480px;
        max-height: 92%;
        overflow-y: auto;
        padding: 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ytr-review {
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    if (raw && typeof raw === 'object') {
      return {
        balance: typeof raw.balance === 'number' ? raw.balance : 150000,
        points: typeof raw.points === 'number' ? raw.points : 2500,
        favorites: Array.isArray(raw.favorites) ? raw.favorites : ['ht_hakone_ryokan', 'ht_okinawa_resort'],
        bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
        userReviews: raw.userReviews && typeof raw.userReviews === 'object' ? raw.userReviews : {},
        guestName: raw.guestName || 'ユイト タロウ',
      };
    }
    return {
      balance: 150000,
      points: 2500,
      favorites: ['ht_hakone_ryokan', 'ht_okinawa_resort'],
      bookings: [],
      userReviews: {},
      guestName: 'ユイト タロウ',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiTravel',
    description: 'ホテル・旅館・旅行予約サイト。日程・人数による料金計算、プラン選択、クーポン割引、QRバウチャー発行に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
    accent: 'linear-gradient(135deg, #0d9488, #0284c7)',
    width: 1000,
    height: 660,
    minWidth: 640,
    minHeight: 460,
    order: 490,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let tab = 'search'; // 'search' | 'detail' | 'trips' | 'favorites'
      let searchArea = 'all';
      let keyword = '';
      let checkIn = formatDateISO(7);
      let checkOut = formatDateISO(8);
      let guests = 2;
      let activeTags = new Set();
      let sortBy = 'recommended'; // 'recommended' | 'low' | 'high' | 'rating'
      let currentHotelId = null;

      const persist = () => OS.storage.set(STORAGE_KEY, store);

      function getHotel(id) {
        const base = SEED_HOTELS.find((h) => h.id === id);
        if (!base) return null;
        const extras = Array.isArray(store.userReviews[id]) ? store.userReviews[id] : [];
        return { ...base, reviews: [...extras, ...base.reviews] };
      }

      function getAllHotels() {
        return SEED_HOTELS.map((h) => getHotel(h.id));
      }

      function normalizeDates() {
        const t1 = Date.parse(checkIn);
        const t2 = Date.parse(checkOut);
        if (!Number.isFinite(t1)) checkIn = formatDateISO(7);
        if (!Number.isFinite(t2) || t2 <= Date.parse(checkIn)) {
          const d = new Date(Date.parse(checkIn) + 86400000);
          checkOut = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        }
      }

      function toggleFavorite(hotelId) {
        const idx = store.favorites.indexOf(hotelId);
        if (idx >= 0) store.favorites.splice(idx, 1);
        else store.favorites.unshift(hotelId);
        persist();
        return idx < 0;
      }

      body.innerHTML = `
        <div class="ytr-app" tabindex="0">
          <header class="ytr-header">
            <button type="button" class="ytr-brand" id="ytr-logo">
              <span class="ytr-brand-mark">YuiTravel</span>
              <span style="font-size:11.5px;font-weight:800;color:var(--text-muted)">宿・ホテル予約</span>
            </button>

            <nav class="ytr-nav" id="ytr-nav">
              <button type="button" class="ytr-nav-btn is-active" data-tab="search">宿をさがす</button>
              <button type="button" class="ytr-nav-btn" data-tab="favorites">お気に入り</button>
              <button type="button" class="ytr-nav-btn" data-tab="trips">予約確認 <span class="ytr-badge" id="ytr-trip-badge" hidden>0</span></button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="text-align:right;line-height:1.2">
                <div style="font-size:9.5px;color:var(--text-muted)">旅行ウォレット</div>
                <div class="ytr-mono" id="ytr-wallet-label" style="font-size:12px;font-weight:900"></div>
              </div>
              <button type="button" class="ytr-btn" id="ytr-top-charge">＋ 5万円チャージ</button>
            </div>
          </header>

          <main class="ytr-main" id="ytr-main"></main>
          <div class="ytr-modal-bg" id="ytr-modal-bg" hidden></div>
        </div>
      `;

      const mainEl = body.querySelector('#ytr-main');
      const modalBg = body.querySelector('#ytr-modal-bg');
      const tripBadge = body.querySelector('#ytr-trip-badge');
      const walletLabel = body.querySelector('#ytr-wallet-label');

      function updateHeader() {
        body.querySelectorAll('#ytr-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
        const upcoming = store.bookings.filter((b) => b.status === 'confirmed').length;
        tripBadge.hidden = upcoming === 0;
        tripBadge.textContent = String(upcoming);
        walletLabel.innerHTML = `${yen(store.balance)} <span style="color:#f59e0b;font-size:10.5px">/ ${store.points.toLocaleString()}pt</span>`;
      }

      function renderHotelCard(h, nights) {
        const avg = avgStars(h.reviews);
        const minPerPerson = minPlanPrice(h);
        const totalMin = minPerPerson * guests * nights;
        const isFav = store.favorites.includes(h.id);
        const earnPts = Math.floor(totalMin * 0.03);

        return `
          <article class="ytr-hotel-card" data-open-hotel="${esc(h.id)}">
            <div class="ytr-photo" style="background:${h.grad}">
              <span style="font-size:56px;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.38))">${h.emoji}</span>
              <span class="ytr-type-pill">${esc(h.type)}</span>
              <button type="button" class="ytr-fav-fab${isFav ? ' is-fav' : ''}" data-fav-btn="${esc(h.id)}" title="お気に入り">${isFav ? '♥' : '♡'}</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:6px;min-width:0">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                <span class="ytr-rating-box">★ ${avg.toFixed(1)}</span>
                <span style="font-size:11px;color:var(--text-muted)">クチコミ ${h.reviews.length}件 ・ ${esc(h.location)}</span>
              </div>
              <h3 style="margin:0;font-size:15.5px;font-weight:900;line-height:1.3">${esc(h.name)}</h3>
              <div style="font-size:11px;color:var(--text-muted)">📍 ${esc(h.access)}</div>
              <div style="font-size:11.5px;line-height:1.5;color:var(--text);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(h.desc)}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:auto">
                ${h.amenities.slice(0, 4).map((am) => `<span class="ytr-mini-tag">${esc(am)}</span>`).join('')}
              </div>
            </div>

            <div class="ytr-price-col">
              <div>
                <div style="font-size:10px;color:var(--text-muted)">1名あたり最安</div>
                <div class="ytr-mono" style="font-size:12px;font-weight:800">${yen(minPerPerson)}〜</div>
                <div style="font-size:10px;color:var(--text-muted);margin-top:6px">${guests}名 ${nights}泊 合計(税込)</div>
                <div class="ytr-mono" style="font-size:20px;font-weight:900;color:#0ea5e9">${yen(totalMin)}〜</div>
                <div style="font-size:10px;color:#f59e0b;font-weight:800">+${earnPts.toLocaleString()}pt 還元</div>
              </div>
              <button type="button" class="ytr-btn is-primary" style="margin-top:8px">プランを見る ▸</button>
            </div>
          </article>
        `;
      }

      // ===== 1. 宿検索画面 =====
      function renderSearch() {
        normalizeDates();
        tab = 'search';
        updateHeader();

        const nights = calcNights(checkIn, checkOut);
        const q = keyword.trim().toLowerCase();

        let list = getAllHotels();
        if (searchArea !== 'all') list = list.filter((h) => h.area === searchArea);
        if (activeTags.size > 0) {
          list = list.filter((h) => [...activeTags].every((t) => h.tags.includes(t)));
        }
        if (q) {
          list = list.filter(
            (h) =>
              h.name.toLowerCase().includes(q) ||
              h.location.toLowerCase().includes(q) ||
              h.desc.toLowerCase().includes(q) ||
              h.amenities.some((a) => a.toLowerCase().includes(q))
          );
        }

        if (sortBy === 'low') list.sort((a, b) => minPlanPrice(a) - minPlanPrice(b));
        else if (sortBy === 'high') list.sort((a, b) => minPlanPrice(b) - minPlanPrice(a));
        else if (sortBy === 'rating') list.sort((a, b) => avgStars(b.reviews) - avgStars(a.reviews));

        mainEl.innerHTML = `
          <section class="ytr-hero">
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap">
              <div>
                <div style="font-size:18px;font-weight:900;letter-spacing:-0.01em">次の休日、心ほどける宿へ出かけよう。</div>
                <div style="font-size:11.5px;opacity:0.88;margin-top:2px">クーポン <strong>TRAVEL15</strong>（15%OFF）／<strong>ONSEN2000</strong>（¥2,000OFF）配布中 🎫</div>
              </div>
              <div style="font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.16)">
                📅 ${formatJpDate(checkIn)} 〜 ${nights}泊 ・ 大人${guests}名
              </div>
            </div>

            <div class="ytr-search-bar">
              <div class="ytr-field">
                <label>目的地・キーワード</label>
                <input type="text" class="ytr-input" id="ytr-kw" value="${esc(keyword)}" placeholder="箱根、沖縄、露天風呂、サウナ..." />
              </div>
              <div class="ytr-field">
                <label>チェックイン</label>
                <input type="date" class="ytr-input ytr-mono" id="ytr-ci" value="${esc(checkIn)}" />
              </div>
              <div class="ytr-field">
                <label>チェックアウト</label>
                <input type="date" class="ytr-input ytr-mono" id="ytr-co" value="${esc(checkOut)}" />
              </div>
              <div class="ytr-field">
                <label>宿泊人数</label>
                <select class="ytr-select" id="ytr-guests">
                  ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}"${guests === n ? ' selected' : ''}>大人 ${n}名</option>`).join('')}
                </select>
              </div>
              <button type="button" class="ytr-btn is-accent" id="ytr-do-search" style="height:31px;padding:0 16px">🔍 検索</button>
            </div>
          </section>

          <section style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="ytr-chips" id="ytr-areas">
                ${AREAS.map(
                  (a) => `<button type="button" class="ytr-chip${searchArea === a.id ? ' is-active' : ''}" data-area="${a.id}">${esc(a.label)}</button>`
                ).join('')}
              </div>
              <select class="ytr-select" id="ytr-sort">
                <option value="recommended"${sortBy === 'recommended' ? ' selected' : ''}>おすすめ順</option>
                <option value="low"${sortBy === 'low' ? ' selected' : ''}>料金が安い順</option>
                <option value="high"${sortBy === 'high' ? ' selected' : ''}>料金が高い順</option>
                <option value="rating"${sortBy === 'rating' ? ' selected' : ''}>クチコミ高評価順</option>
              </select>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="ytr-chips" id="ytr-tags">
                ${TAG_FILTERS.map(
                  (t) => `<button type="button" class="ytr-btn${activeTags.has(t.id) ? ' is-active' : ''}" data-tag="${t.id}">${esc(t.label)}</button>`
                ).join('')}
              </div>
              <span style="font-size:11px;color:var(--text-muted)">${list.length}件の宿が見つかりました</span>
            </div>
          </section>

          <section class="ytr-list">
            ${
              list.length
                ? list.map((h) => renderHotelCard(h, nights)).join('')
                : '<div class="ytr-box" style="padding:42px;text-align:center;color:var(--text-muted)">条件に合う宿泊施設が見つかりませんでした。条件を緩めて再検索してみてください。</div>'
            }
          </section>
        `;

        const applySearch = () => {
          keyword = mainEl.querySelector('#ytr-kw').value;
          checkIn = mainEl.querySelector('#ytr-ci').value || checkIn;
          checkOut = mainEl.querySelector('#ytr-co').value || checkOut;
          guests = Number(mainEl.querySelector('#ytr-guests').value) || 2;
          normalizeDates();
          renderSearch();
        };

        mainEl.querySelector('#ytr-do-search')?.addEventListener('click', applySearch);
        mainEl.querySelector('#ytr-kw')?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') applySearch();
        });
        mainEl.querySelector('#ytr-ci')?.addEventListener('change', applySearch);
        mainEl.querySelector('#ytr-co')?.addEventListener('change', applySearch);
        mainEl.querySelector('#ytr-guests')?.addEventListener('change', applySearch);

        mainEl.querySelector('#ytr-areas')?.addEventListener('click', (e) => {
          const b = e.target.closest('[data-area]');
          if (!b) return;
          searchArea = b.dataset.area;
          renderSearch();
        });

        mainEl.querySelector('#ytr-tags')?.addEventListener('click', (e) => {
          const b = e.target.closest('[data-tag]');
          if (!b) return;
          const id = b.dataset.tag;
          if (activeTags.has(id)) activeTags.delete(id);
          else activeTags.add(id);
          renderSearch();
        });

        mainEl.querySelector('#ytr-sort')?.addEventListener('change', (e) => {
          sortBy = e.target.value;
          renderSearch();
        });
      }

      // ===== 2. ホテル詳細＆プラン選択画面 =====
      function openHotelDetail(hotelId) {
        const h = getHotel(hotelId);
        if (!h) return renderSearch();
        currentHotelId = hotelId;
        tab = 'detail';
        updateHeader();
        normalizeDates();

        const nights = calcNights(checkIn, checkOut);
        const avg = avgStars(h.reviews);
        const isFav = store.favorites.includes(h.id);

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="ytr-btn" id="ytr-back-search">← 検索結果へ戻る</button>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span style="font-size:11px;color:var(--text-muted)">日程変更：</span>
              <input type="date" class="ytr-input ytr-mono" id="ytr-d-ci" value="${esc(checkIn)}" />
              <span>〜</span>
              <input type="date" class="ytr-input ytr-mono" id="ytr-d-co" value="${esc(checkOut)}" />
              <select class="ytr-select" id="ytr-d-guests">
                ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}"${guests === n ? ' selected' : ''}>${n}名</option>`).join('')}
              </select>
            </div>
          </div>

          <section class="ytr-hero" style="background:${h.grad}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
              <div style="display:flex;gap:14px;align-items:center">
                <div style="width:74px;height:74px;border-radius:14px;background:rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;font-size:44px;flex-shrink:0">${h.emoji}</div>
                <div>
                  <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                    <span style="padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.55);font-size:10px;font-weight:900">${esc(h.type)}</span>
                    <span class="ytr-rating-box">★ ${avg.toFixed(1)}</span>
                    <span style="font-size:11px;opacity:0.9">${esc(h.location)}</span>
                  </div>
                  <h2 style="margin:4px 0 2px;font-size:20px;font-weight:900">${esc(h.name)}</h2>
                  <div style="font-size:11.5px;opacity:0.9">📍 ${esc(h.access)} ｜ チェックイン ${esc(h.checkIn)} / チェックアウト ${esc(h.checkOut)}</div>
                </div>
              </div>
              <button type="button" class="ytr-btn" id="ytr-d-fav" style="background:rgba(255,255,255,0.18);color:#fff;border-color:rgba(255,255,255,0.35)">${isFav ? '♥ お気に入り済' : '♡ お気に入り'}</button>
            </div>
            <div style="font-size:12px;line-height:1.65;opacity:0.95">${esc(h.desc)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${h.amenities.map((am) => `<span style="padding:3px 9px;border-radius:999px;background:rgba(15,23,42,0.42);font-size:10.5px;font-weight:700">✔ ${esc(am)}</span>`).join('')}
            </div>
          </section>

          <section class="ytr-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <strong style="font-size:14.5px">🛏️ 宿泊プランを選ぶ（${formatJpDate(checkIn)}〜 ${nights}泊・大人${guests}名）</strong>
              <span style="font-size:11px;color:#10b981;font-weight:800">✔ 3日前までキャンセル無料</span>
            </div>

            ${h.plans
              .map((pl) => {
                const total = pl.pricePerPerson * guests * nights;
                const listTotal = (pl.listPrice || pl.pricePerPerson) * guests * nights;
                const off = listTotal > total ? Math.round(((listTotal - total) / listTotal) * 100) : 0;
                const earnPts = Math.floor(total * 0.03);
                return `
                  <div class="ytr-plan-card${pl.popular ? ' is-popular' : ''}">
                    <div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:4px">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        ${pl.popular ? '<span style="padding:1px 7px;border-radius:5px;background:#f59e0b;color:#0f172a;font-size:10px;font-weight:900">一番人気</span>' : ''}
                        <span class="ytr-mini-tag">🍽️ ${esc(pl.meal)}</span>
                        <span class="ytr-mini-tag">🏠 ${esc(pl.room)}</span>
                      </div>
                      <strong style="font-size:13.5px;line-height:1.35">${esc(pl.title)}</strong>
                      <div style="font-size:11px;color:var(--text-muted)">1名1泊 ${yen(pl.pricePerPerson)} × ${guests}名 × ${nights}泊 ｜ 獲得予定 +${earnPts.toLocaleString()}pt</div>
                    </div>

                    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
                      <div style="text-align:right">
                        ${off > 0 ? `<div style="font-size:10.5px"><span style="color:#ef4444;font-weight:900">-${off}%</span> <span style="text-decoration:line-through;color:var(--text-muted)">${yen(listTotal)}</span></div>` : ''}
                        <div class="ytr-mono" style="font-size:20px;font-weight:900;color:#0ea5e9">${yen(total)}</div>
                        <div style="font-size:10px;color:var(--text-muted)">税込・サービス料込</div>
                      </div>
                      <button type="button" class="ytr-btn is-accent" data-book-plan="${esc(pl.id)}" style="padding:8px 16px;font-size:12px">このプランを予約</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </section>

          <section class="ytr-box">
            <strong style="font-size:14px">💬 宿泊者のクチコミ（${h.reviews.length}件・平均 ★${avg.toFixed(1)}）</strong>
            <div style="padding:10px;border-radius:10px;background:var(--input-bg);display:flex;flex-direction:column;gap:7px">
              <div style="font-size:11px;font-weight:800">宿泊クチコミを投稿する</div>
              <div style="display:flex;gap:7px;flex-wrap:wrap">
                <select class="ytr-select" id="ytr-rv-stars">
                  <option value="5">★★★★★ (5.0 最高)</option>
                  <option value="4">★★★★☆ (4.0 良い)</option>
                  <option value="3">★★★☆☆ (3.0 普通)</option>
                  <option value="2">★★☆☆☆ (2.0 いまいち)</option>
                </select>
                <input type="text" class="ytr-input" id="ytr-rv-title" placeholder="クチコミのタイトル" style="flex:1;min-width:160px" />
              </div>
              <textarea class="ytr-textarea" id="ytr-rv-body" rows="2" placeholder="お部屋・温泉・食事の感想を書いてみましょう..."></textarea>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="ytr-btn is-primary" id="ytr-rv-post">クチコミを投稿</button>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px">
              ${h.reviews
                .map(
                  (r) => `
                <div class="ytr-review">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <div><span style="color:#f59e0b">${starsStr(r.stars)}</span> <strong style="margin-left:4px">${esc(r.title)}</strong></div>
                    <span style="font-size:10px;color:var(--text-muted)">${esc(r.author)} ・ ${esc(r.at)}</span>
                  </div>
                  <div style="line-height:1.55">${esc(r.body)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </section>
        `;

        mainEl.scrollTop = 0;

        mainEl.querySelector('#ytr-back-search')?.addEventListener('click', renderSearch);
        const updateDetailDates = () => {
          checkIn = mainEl.querySelector('#ytr-d-ci').value || checkIn;
          checkOut = mainEl.querySelector('#ytr-d-co').value || checkOut;
          guests = Number(mainEl.querySelector('#ytr-d-guests').value) || 2;
          normalizeDates();
          openHotelDetail(h.id);
        };
        mainEl.querySelector('#ytr-d-ci')?.addEventListener('change', updateDetailDates);
        mainEl.querySelector('#ytr-d-co')?.addEventListener('change', updateDetailDates);
        mainEl.querySelector('#ytr-d-guests')?.addEventListener('change', updateDetailDates);

        mainEl.querySelector('#ytr-d-fav')?.addEventListener('click', () => {
          const added = toggleFavorite(h.id);
          OS.notify(added ? 'お気に入りに保存しました' : 'お気に入りを解除しました', h.name, { silent: true });
          openHotelDetail(h.id);
        });

        mainEl.querySelectorAll('[data-book-plan]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const plan = h.plans.find((p) => p.id === btn.dataset.bookPlan);
            if (plan) openBookingModal(h, plan);
          });
        });

        mainEl.querySelector('#ytr-rv-post')?.addEventListener('click', () => {
          const stars = Number(mainEl.querySelector('#ytr-rv-stars').value) || 5;
          const title = mainEl.querySelector('#ytr-rv-title').value.trim();
          const rvBody = mainEl.querySelector('#ytr-rv-body').value.trim();
          if (!title || !rvBody) {
            OS.notify('タイトルと感想を入力してください', '', { silent: true });
            return;
          }
          const list = Array.isArray(store.userReviews[h.id]) ? store.userReviews[h.id] : [];
          list.unshift({ id: `urv_${Date.now().toString(36)}`, author: store.guestName || 'あなた', stars, title, body: rvBody, at: 'たった今' });
          store.userReviews[h.id] = list;
          persist();
          OS.notify('クチコミを投稿しました！', h.name, { silent: true });
          openHotelDetail(h.id);
        });
      }

      // ===== 3. 予約確認モーダル =====
      function openBookingModal(hotel, plan) {
        const nights = calcNights(checkIn, checkOut);
        const baseTotal = plan.pricePerPerson * guests * nights;
        let couponCode = '';
        let usePts = false;
        let guestName = store.guestName || 'ユイト タロウ';
        let arrivalTime = '15:00';
        let requestNote = '';

        const renderModal = () => {
          let discount = 0;
          const cp = COUPONS[couponCode];
          if (cp && (!cp.minTotal || baseTotal >= cp.minTotal)) {
            discount = cp.type === 'percent' ? Math.floor(baseTotal * (cp.value / 100)) : cp.value;
          }
          const afterCp = Math.max(0, baseTotal - discount);
          const usedPts = usePts ? Math.min(store.points, afterCp) : 0;
          const finalTotal = Math.max(0, afterCp - usedPts);
          const earnPts = Math.floor(finalTotal * 0.03);
          const enough = store.balance >= finalTotal;

          modalBg.hidden = false;
          modalBg.innerHTML = `
            <div class="ytr-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:15px">✈️ 宿泊予約の最終確認</strong>
                <button type="button" class="ytr-btn" id="ytr-bk-close" style="padding:2px 8px">✕</button>
              </div>

              <div style="padding:10px;border-radius:10px;background:var(--input-bg);display:flex;flex-direction:column;gap:3px">
                <strong style="font-size:13px">${hotel.emoji} ${esc(hotel.name)}</strong>
                <div style="font-size:11px;color:var(--text-muted)">${esc(plan.title)}</div>
                <div style="font-size:11.5px;font-weight:800;margin-top:3px">
                  📅 ${formatJpDate(checkIn)} 〜 ${formatJpDate(checkOut)}（${nights}泊・大人${guests}名）
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:8px">
                <div>
                  <label style="font-size:10.5px;font-weight:800">代表宿泊者名</label>
                  <input type="text" class="ytr-input" id="ytr-bk-name" value="${esc(guestName)}" style="width:100%" />
                </div>
                <div>
                  <label style="font-size:10.5px;font-weight:800">到着予定時刻</label>
                  <select class="ytr-select" id="ytr-bk-arr" style="width:100%">
                    ${['14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
                      .map((t) => `<option value="${t}"${arrivalTime === t ? ' selected' : ''}>${t} 頃</option>`)
                      .join('')}
                  </select>
                </div>
              </div>

              <div>
                <label style="font-size:10.5px;font-weight:800">宿へのリクエスト（任意）</label>
                <input type="text" class="ytr-input" id="ytr-bk-req" value="${esc(requestNote)}" placeholder="例：高層階希望、アレルギー相談、記念日など" style="width:100%" />
              </div>

              <div style="display:flex;gap:6px">
                <input type="text" class="ytr-input" id="ytr-bk-cp" value="${esc(couponCode)}" placeholder="クーポン（TRAVEL15 / ONSEN2000）" style="flex:1" />
                <button type="button" class="ytr-btn" id="ytr-bk-cp-btn">適用</button>
              </div>
              ${
                couponCode && COUPONS[couponCode]
                  ? `<div style="font-size:10.5px;color:#10b981;font-weight:800">✔ ${esc(COUPONS[couponCode].label)} 適用中</div>`
                  : ''
              }

              <label style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;cursor:pointer">
                <span><input type="checkbox" id="ytr-bk-pt" ${usePts ? 'checked' : ''} ${store.points <= 0 ? 'disabled' : ''} /> ポイントを使う（所持 ${store.points.toLocaleString()}pt）</span>
                <span class="ytr-mono" style="color:#f59e0b">-${usedPts.toLocaleString()}pt</span>
              </label>

              <div style="border-top:1px solid var(--border);padding-top:8px;display:flex;flex-direction:column;gap:4px;font-size:11.5px">
                <div style="display:flex;justify-content:space-between"><span>宿泊代金（${guests}名×${nights}泊）</span><span class="ytr-mono">${yen(baseTotal)}</span></div>
                ${discount > 0 ? `<div style="display:flex;justify-content:space-between;color:#10b981"><span>クーポン割引</span><span class="ytr-mono">-${yen(discount)}</span></div>` : ''}
                <div style="display:flex;justify-content:space-between;font-size:16px;margin-top:3px">
                  <strong>お支払い総額</strong>
                  <strong class="ytr-mono" style="color:#0ea5e9">${yen(finalTotal)}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted)">
                  <span>ウォレット残高：${yen(store.balance)}</span>
                  <span style="color:#f59e0b;font-weight:800">獲得予定 +${earnPts.toLocaleString()}pt</span>
                </div>
              </div>

              ${!enough ? '<div style="color:#f87171;font-size:11px">残高が不足しています。下のボタンからチャージしてください。</div>' : ''}

              <div style="display:flex;justify-content:flex-end;gap:7px">
                <button type="button" class="ytr-btn" id="ytr-bk-cancel">キャンセル</button>
                ${
                  !enough
                    ? `<button type="button" class="ytr-btn is-primary" id="ytr-bk-charge">＋ 10万円チャージ</button>`
                    : `<button type="button" class="ytr-btn is-accent" id="ytr-bk-confirm">予約を確定する</button>`
                }
              </div>
            </div>
          `;

          const syncInputs = () => {
            guestName = modalBg.querySelector('#ytr-bk-name')?.value.trim() || guestName;
            arrivalTime = modalBg.querySelector('#ytr-bk-arr')?.value || arrivalTime;
            requestNote = modalBg.querySelector('#ytr-bk-req')?.value.trim() || '';
          };

          modalBg.querySelector('#ytr-bk-close')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#ytr-bk-cancel')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#ytr-bk-cp-btn')?.addEventListener('click', () => {
            syncInputs();
            const code = modalBg.querySelector('#ytr-bk-cp').value.trim().toUpperCase();
            if (!code) {
              couponCode = '';
              renderModal();
              return;
            }
            const c = COUPONS[code];
            if (!c) {
              OS.notify('無効なクーポンコードです', 'TRAVEL15 または ONSEN2000 を入力してください', { silent: true });
              return;
            }
            if (c.minTotal && baseTotal < c.minTotal) {
              OS.notify(`このクーポンは${yen(c.minTotal)}以上で利用できます`, '', { silent: true });
              return;
            }
            couponCode = code;
            OS.notify('クーポンを適用しました！', c.label, { silent: true });
            renderModal();
          });
          modalBg.querySelector('#ytr-bk-pt')?.addEventListener('change', (e) => {
            syncInputs();
            usePts = e.target.checked;
            renderModal();
          });
          modalBg.querySelector('#ytr-bk-charge')?.addEventListener('click', () => {
            syncInputs();
            store.balance += 100000;
            persist();
            updateHeader();
            renderModal();
          });
          modalBg.querySelector('#ytr-bk-confirm')?.addEventListener('click', () => {
            syncInputs();
            store.guestName = guestName;
            store.balance -= finalTotal;
            store.points = Math.max(0, store.points - usedPts) + earnPts;

            const bookingId = `YT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
            store.bookings.unshift({
              id: bookingId,
              hotelId: hotel.id,
              hotelName: hotel.name,
              location: hotel.location,
              emoji: hotel.emoji,
              planTitle: plan.title,
              meal: plan.meal,
              room: plan.room,
              checkIn,
              checkOut,
              nights,
              guests,
              guestName,
              arrivalTime,
              requestNote,
              paidTotal: finalTotal,
              earnPts,
              memo: '',
              status: 'confirmed', // 'confirmed' | 'checked_in' | 'cancelled'
              createdAt: Date.now(),
            });
            persist();
            modalBg.hidden = true;
            updateHeader();
            OS.notify('宿泊予約が確定しました！', `${hotel.name}（予約番号 ${bookingId}）`);
            renderTrips();
          });
        };

        renderModal();
      }

      // ===== 4. 予約確認（マイトリップ＆QRバウチャー） =====
      function renderTrips() {
        tab = 'trips';
        updateHeader();

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:16px">🎫 マイトリップ・予約確認書（${store.bookings.length}件）</strong>
            <button type="button" class="ytr-btn" id="ytr-tr-home">← 宿をさがす</button>
          </div>

          ${
            !store.bookings.length
              ? '<div class="ytr-box" style="padding:44px;text-align:center;color:var(--text-muted)">まだ予約がありません。気になる温泉やリゾートを予約してデジタル確認書を発行しましょう。</div>'
              : `<div style="display:flex;flex-direction:column;gap:14px">${store.bookings
                  .map((b) => {
                    const stBadge =
                      b.status === 'confirmed'
                        ? '<span style="padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.22);font-size:10.5px;font-weight:900">予約確定</span>'
                        : b.status === 'checked_in'
                        ? '<span style="padding:2px 8px;border-radius:999px;background:#10b981;font-size:10.5px;font-weight:900">✔ チェックイン済</span>'
                        : '<span style="padding:2px 8px;border-radius:999px;background:#dc2626;font-size:10.5px;font-weight:900">キャンセル済</span>';
                    return `
                      <article class="ytr-voucher" style="${b.status === 'cancelled' ? 'opacity:0.65' : ''}">
                        <div class="ytr-voucher-head">
                          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                            <span style="font-size:18px">${b.emoji || '🏨'}</span>
                            <strong style="font-size:14px">${esc(b.hotelName)}</strong>
                            ${stBadge}
                          </div>
                          <span class="ytr-mono" style="font-size:11.5px;font-weight:900">予約番号：${esc(b.id)}</span>
                        </div>

                        <div class="ytr-voucher-body">
                          ${makeVoucherQrSvg(b.id)}
                          <div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:4px">
                            <div style="font-weight:800;font-size:13px">${esc(b.planTitle)}</div>
                            <div style="font-size:11.5px">📅 <strong>${formatJpDate(b.checkIn)} 〜 ${formatJpDate(b.checkOut)}</strong>（${b.nights}泊・大人${b.guests}名）</div>
                            <div style="font-size:11px;color:var(--text-muted)">👤 ${esc(b.guestName)} 様 ・ 到着予定 ${esc(b.arrivalTime)} ・ 🍽️ ${esc(b.meal)} ・ 🏠 ${esc(b.room)}</div>
                            ${b.requestNote ? `<div style="font-size:11px;color:var(--text-muted)">📝 リクエスト：${esc(b.requestNote)}</div>` : ''}
                          </div>

                          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
                            <div class="ytr-mono" style="font-size:18px;font-weight:900;color:#0ea5e9">${yen(b.paidTotal)}</div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap">
                              ${
                                b.status === 'confirmed'
                                  ? `
                                <button type="button" class="ytr-btn is-primary" data-checkin="${esc(b.id)}">🔑 チェックイン体験</button>
                                <button type="button" class="ytr-btn" data-cancel-bk="${esc(b.id)}" style="color:#f87171">無料キャンセル</button>
                              `
                                  : ''
                              }
                              <button type="button" class="ytr-btn" data-open-hotel="${esc(b.hotelId)}">宿ページへ</button>
                            </div>
                          </div>
                        </div>

                        <div style="padding:10px 16px;border-top:1px dashed var(--border);display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                          <span style="font-size:11px;font-weight:800;color:var(--text-muted)">🧳 旅のしおりメモ：</span>
                          <input type="text" class="ytr-input" data-memo-input="${esc(b.id)}" value="${esc(b.memo || '')}" placeholder="持ち物・新幹線時刻・行きたいお店などをメモ..." style="flex:1;min-width:200px" />
                          <button type="button" class="ytr-btn" data-save-memo="${esc(b.id)}">保存</button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}</div>`
          }
        `;

        mainEl.querySelector('#ytr-tr-home')?.addEventListener('click', renderSearch);

        mainEl.querySelectorAll('[data-checkin]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bk = store.bookings.find((x) => x.id === btn.dataset.checkin);
            if (!bk) return;
            bk.status = 'checked_in';
            persist();
            OS.notify('チェックイン完了！', `${bk.hotelName} へようこそ。素敵な滞在をお楽しみください✨`);
            renderTrips();
          });
        });

        mainEl.querySelectorAll('[data-cancel-bk]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bk = store.bookings.find((x) => x.id === btn.dataset.cancelBk);
            if (!bk || bk.status !== 'confirmed') return;
            if (!window.confirm(`「${bk.hotelName}」の予約をキャンセルしますか？（${yen(bk.paidTotal)} を全額返金します）`)) return;
            bk.status = 'cancelled';
            store.balance += bk.paidTotal;
            persist();
            OS.notify('予約をキャンセルしました', `${yen(bk.paidTotal)} をウォレットへ返金しました`, { silent: true });
            renderTrips();
          });
        });

        mainEl.querySelectorAll('[data-save-memo]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.saveMemo;
            const bk = store.bookings.find((x) => x.id === id);
            const inp = mainEl.querySelector(`[data-memo-input="${id}"]`);
            if (!bk || !inp) return;
            bk.memo = inp.value.trim();
            persist();
            OS.notify('旅のしおりメモを保存しました', bk.hotelName, { silent: true });
          });
        });
      }

      // ===== 5. お気に入り画面 =====
      function renderFavorites() {
        tab = 'favorites';
        updateHeader();
        normalizeDates();
        const nights = calcNights(checkIn, checkOut);
        const favList = store.favorites.map((id) => getHotel(id)).filter(Boolean);

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:16px">♥ お気に入りの宿（${favList.length}件）</strong>
            <button type="button" class="ytr-btn" id="ytr-fv-home">← 宿をさがす</button>
          </div>
          <div class="ytr-list">
            ${
              favList.length
                ? favList.map((h) => renderHotelCard(h, nights)).join('')
                : '<div class="ytr-box" style="padding:42px;text-align:center;color:var(--text-muted)">気になる宿のハートを押すとここに保存して比較できます。</div>'
            }
          </div>
        `;
        mainEl.querySelector('#ytr-fv-home')?.addEventListener('click', renderSearch);
      }

      // ===== 共通イベント =====
      body.querySelector('#ytr-logo').addEventListener('click', () => {
        searchArea = 'all';
        keyword = '';
        activeTags.clear();
        renderSearch();
      });

      body.querySelector('#ytr-nav').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        if (btn.dataset.tab === 'search') renderSearch();
        else if (btn.dataset.tab === 'favorites') renderFavorites();
        else if (btn.dataset.tab === 'trips') renderTrips();
      });

      body.querySelector('#ytr-top-charge').addEventListener('click', () => {
        store.balance += 50000;
        persist();
        updateHeader();
        OS.notify('旅行ウォレットにチャージしました', '+¥50,000', { silent: true });
      });

      mainEl.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-fav-btn]');
        if (favBtn) {
          e.stopPropagation();
          const added = toggleFavorite(favBtn.dataset.favBtn);
          const h = getHotel(favBtn.dataset.favBtn);
          OS.notify(added ? 'お気に入りに追加しました' : 'お気に入りを解除しました', h?.name || '', { silent: true });
          if (tab === 'search') renderSearch();
          else if (tab === 'favorites') renderFavorites();
          return;
        }
        const hotelCard = e.target.closest('[data-open-hotel]');
        if (hotelCard) {
          openHotelDetail(hotelCard.dataset.openHotel);
        }
      });

      ctx.onClose(() => {});

      renderSearch();
    },
  });
})();