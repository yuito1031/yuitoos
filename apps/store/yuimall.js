/* ===== YuitoOS Store App: YuiMall (E-Commerce Shopping Mall) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuimall';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuimall_app_data';

  const CATEGORIES = [
    { id: 'all', label: 'すべて' },
    { id: 'tech', label: 'PC・ガジェット' },
    { id: 'appliance', label: '生活家電' },
    { id: 'fashion', label: 'ファッション' },
    { id: 'home', label: 'ホーム＆キッチン' },
    { id: 'food', label: '食品・ドリンク' },
    { id: 'stationery', label: '文具・デスク' },
  ];

  const COUPONS = {
    YUI10: { type: 'percent', value: 10, label: '全品10%OFFクーポン' },
    WELCOME500: { type: 'flat', value: 500, label: '¥500割引クーポン（¥2,000以上）', minTotal: 2000 },
  };

  const SEED_PRODUCTS = [
    {
      id: 'pd_earbuds',
      name: 'YuiSound Pro 2 完全ワイヤレスイヤホン ANC対応 最大36時間再生',
      brand: 'YuiSound',
      category: 'tech',
      price: 12800,
      listPrice: 17800,
      prime: true,
      deal: true,
      pointRate: 5,
      stock: 18,
      emoji: '🎧',
      grad: 'linear-gradient(135deg, #0f172a, #1d4ed8, #38bdf8)',
      variants: ['ミッドナイトブラック', 'パールホワイト', 'ディープネイビー'],
      specs: [
        ['接続方式', 'Bluetooth 5.4 / マルチポイント対応'],
        ['連続再生', '最大9時間（ケース併用36時間）'],
        ['防水規格', 'IPX5 生活防水'],
      ],
      desc: '業界トップクラスのアクティブノイズキャンセリングを搭載。通勤・作業中の騒音をしっかりカットし、外音取り込みモードもワンタップで切り替えできます。',
      reviews: [
        { id: 'r1', author: 'たくや', stars: 5, title: 'ノイキャンが自然で疲れにくい', body: 'カフェでの作業用に購入。装着感が軽く、数時間つけていても耳が痛くなりません。', at: '2日前' },
        { id: 'r2', author: 'みほ', stars: 4, title: 'コスパ最高です', body: 'この価格帯でマルチポイント対応は嬉しい。低音もしっかり出ています。', at: '5日前' },
      ],
    },
    {
      id: 'pd_monitor',
      name: '27インチ 4K USB-C給電対応 IPSモニター 狭額縁フレームレス',
      brand: 'VisionCraft',
      category: 'tech',
      price: 34800,
      listPrice: 44800,
      prime: true,
      deal: true,
      pointRate: 3,
      stock: 7,
      emoji: '🖥️',
      grad: 'linear-gradient(135deg, #111827, #312e81, #6366f1)',
      variants: ['標準スタンドモデル', '昇降・回転スタンドモデル'],
      specs: [
        ['解像度', '3840 × 2160 (4K UHD) / 60Hz'],
        ['端子', 'USB-C (65W給電), HDMI×2, DP'],
        ['色域', 'sRGB 99% / 非光沢IPS'],
      ],
      desc: 'ノートPCとUSB-Cケーブル1本で映像出力と65W充電が同時に完結。文字がくっきり見える4K解像度で、プログラミングやデザイン作業を快適にします。',
      reviews: [
        { id: 'r3', author: 'DevKen', stars: 5, title: 'ケーブル1本は正義', body: 'デスクが劇的にスッキリしました。発色も綺麗で目に優しいです。', at: '1週間前' },
      ],
    },
    {
      id: 'pd_charger',
      name: 'GaN 65W 急速充電器 3ポート（USB-C×2 / USB-A×1）折りたたみプラグ',
      brand: 'VoltMini',
      category: 'tech',
      price: 3480,
      listPrice: 4680,
      prime: true,
      deal: true,
      pointRate: 5,
      stock: 42,
      emoji: '🔌',
      grad: 'linear-gradient(135deg, #064e3b, #0d9488, #2dd4bf)',
      variants: ['マットブラック', 'スノーホワイト'],
      specs: [
        ['最大出力', '単ポート最大65W (PD 3.0 / PPS)'],
        ['サイズ', '約52 × 41 × 30 mm / 112g'],
        ['保護機能', '過電流・過熱・ショート保護'],
      ],
      desc: '窒化ガリウム（GaN）採用で純正アダプタの約半分のサイズを実現。ノートPCとスマホを同時に急速充電できる、持ち運び必須のコンパクト充電器です。',
      reviews: [
        { id: 'r4', author: 'さとし', stars: 5, title: '旅行の荷物が減った', body: 'PCとスマホとイヤホンをこれ1個で充電できて最高。発熱も控えめです。', at: '3日前' },
      ],
    },
    {
      id: 'pd_coffeemaker',
      name: '全自動ミル付きコーヒーメーカー 蒸らし機能・保温ポット付（4杯用）',
      brand: 'AromaBrew',
      category: 'appliance',
      price: 15900,
      listPrice: 19800,
      prime: true,
      deal: false,
      pointRate: 4,
      stock: 11,
      emoji: '☕',
      grad: 'linear-gradient(135deg, #451a03, #9a3412, #f59e0b)',
      variants: ['ステンレスブラック', 'クリームベージュ'],
      specs: [
        ['対応', 'コーヒー豆（全自動ミル）／粉の両対応'],
        ['容量', '最大540ml（約4杯分）'],
        ['お手入れ', 'ミルバスケット丸洗い可能'],
      ],
      desc: '豆と水を入れてボタンを押すだけ。挽きたての豆を自動で蒸らしてから抽出するため、毎朝カフェのような香り高い一杯が楽しめます。',
      reviews: [
        { id: 'r5', author: 'はるか', stars: 5, title: '朝のQOLが爆上がり', body: 'タイマー予約で起きた瞬間に淹れたての香りが広がります。洗いやすいのも◎。', at: '4日前' },
      ],
    },
    {
      id: 'pd_humidifier',
      name: 'ハイブリッド式 加湿器 大容量4.5L アロマ対応 上部給水・静音設計',
      brand: 'PureAir',
      category: 'appliance',
      price: 6980,
      listPrice: 8980,
      prime: true,
      deal: true,
      pointRate: 3,
      stock: 25,
      emoji: '💧',
      grad: 'linear-gradient(135deg, #0c4a6e, #0284c7, #7dd3fc)',
      variants: ['ホワイト', 'ウォームグレー'],
      specs: [
        ['適用畳数', 'プレハブ洋室11畳 / 木造7畳'],
        ['タンク容量', '4.5L（最大約30時間連続運転）'],
        ['運転音', '最小24dB 静音モード搭載'],
      ],
      desc: '蓋を開けてそのまま水を注げる上部給水式。加熱＋超音波のハイブリッド方式で衛生的かつ素早くお部屋を潤します。湿度自動コントロール機能付き。',
      reviews: [
        { id: 'r6', author: 'ゆい', stars: 4, title: '給水がラクで静か', body: 'タンクを持ち運ばなくて良いのが便利。寝室に置いても音が気になりません。', at: '6日前' },
      ],
    },
    {
      id: 'pd_backpack',
      name: '撥水ビジネス＆タウンユース バックパック 16インチPC収納 22L',
      brand: 'URBAN LINE',
      category: 'fashion',
      price: 7800,
      listPrice: 9800,
      prime: true,
      deal: false,
      pointRate: 5,
      stock: 19,
      emoji: '🎒',
      grad: 'linear-gradient(135deg, #18181b, #3f3f46, #71717a)',
      variants: ['ブラック', 'チャコール', 'オリーブ'],
      specs: [
        ['容量 / 重量', '22L / 約780g'],
        ['素材', '高密度撥水コーデュラナイロン'],
        ['ポケット', 'クッション付PC室＋隠し背面ポケット'],
      ],
      desc: '急な雨でも安心の撥水素材と止水ファスナーを採用。自立しやすい設計で、通勤・通学から1泊2日の出張までスマートにこなします。',
      reviews: [
        { id: 'r7', author: 'リョウ', stars: 5, title: '軽くてポケット配置が絶妙', body: 'PCを入れても肩が痛くなりにくく、ペットボトル専用サイドポケットも便利です。', at: '1週間前' },
      ],
    },
    {
      id: 'pd_sweat',
      name: '裏起毛 リラックスフィット クルーネックスウェット ユニセックス',
      brand: 'COZY LAB',
      category: 'fashion',
      price: 3980,
      listPrice: 4980,
      prime: false,
      deal: false,
      pointRate: 3,
      stock: 34,
      emoji: '👕',
      grad: 'linear-gradient(135deg, #1e293b, #475569, #94a3b8)',
      variants: ['S / オートミール', 'M / チャコール', 'L / ネイビー', 'XL / ブラック'],
      specs: [
        ['素材', 'コットン80% / ポリエステル20%'],
        ['厚み', '11.5oz ヘビーウェイト裏起毛'],
        ['洗濯', '洗濯機洗いOK（型崩れ防止リブ）'],
      ],
      desc: 'ふわっと暖かい裏起毛と、ほどよく肩が落ちる今っぽいシルエット。部屋着にもワンマイルウェアにも使える定番の一着です。',
      reviews: [
        { id: 'r8', author: 'あおい', stars: 5, title: '色違いで2着買いました', body: '生地がしっかりしていて高見えします。冬場はこればかり着ています。', at: '3日前' },
      ],
    },
    {
      id: 'pd_tumbler',
      name: '真空断熱 ステンレスタンブラー 480ml 蓋付き 保温・保冷6時間',
      brand: 'ThermoBase',
      category: 'home',
      price: 2280,
      listPrice: 2980,
      prime: true,
      deal: false,
      pointRate: 5,
      stock: 56,
      emoji: '🥤',
      grad: 'linear-gradient(135deg, #134e4a, #0f766e, #5eead4)',
      variants: ['マットブラック', 'セージグリーン', 'サンドベージュ'],
      specs: [
        ['実容量', '480ml'],
        ['保温 / 保冷', '68℃以上(6時間) / 7℃以下(6時間)'],
        ['特徴', '結露しない二重構造・食洗機対応'],
      ],
      desc: 'デスクワークのお供に最適。氷を入れても結露しないため書類やPCの横でも安心。スライド式の飲み口蓋付きでホコリも防げます。',
      reviews: [
        { id: 'r9', author: 'けいすけ', stars: 5, title: '氷が半日溶けない', body: '朝入れたアイスコーヒーが夕方まで冷たいまま。食洗機で洗えるのも最高です。', at: '2週間前' },
      ],
    },
    {
      id: 'pd_frypan',
      name: '焦げつきにくい ダイヤモンドコート フライパン 26cm IH・ガス火対応',
      brand: 'ChefMate',
      category: 'home',
      price: 2980,
      listPrice: 3980,
      prime: true,
      deal: true,
      pointRate: 2,
      stock: 29,
      emoji: '🍳',
      grad: 'linear-gradient(135deg, #7f1d1d, #dc2626, #fb923c)',
      variants: ['26cm（標準）', '28cm（深型）'],
      specs: [
        ['コーティング', '4層ダイヤモンド粒子コート'],
        ['重量', '約620g（軽量設計）'],
        ['対応熱源', 'IH200V / ガス / ラジエント'],
      ],
      desc: '少ない油でもするっと焼けて汚れ落ちも抜群。手首に負担をかけない軽量設計で、毎日の料理と後片付けがグッと楽になります。',
      reviews: [
        { id: 'r10', author: 'ななみ', stars: 4, title: '軽くて扱いやすい', body: '目玉焼きがスルッと滑ります。深型も買い足そうか検討中です。', at: '5日前' },
      ],
    },
    {
      id: 'pd_water',
      name: '強炭酸水 ラベルレス 500ml × 24本入 天然水仕込み（無糖）',
      brand: 'SparkleJP',
      category: 'food',
      price: 1680,
      listPrice: 2160,
      prime: true,
      deal: false,
      pointRate: 5,
      stock: 80,
      emoji: '🫧',
      grad: 'linear-gradient(135deg, #0369a1, #06b6d4, #a5f3fc)',
      variants: ['プレーン（無糖）', 'レモンフレーバー', 'グレープフルーツ'],
      specs: [
        ['内容量', '500ml × 24本（ケース販売）'],
        ['カロリー', '0kcal / 糖質0g'],
        ['エコ仕様', 'ゴミ分別が簡単なラベルレスボトル'],
      ],
      desc: '開けた瞬間に弾ける爽快な強炭酸。ラベルを剥がす手間がいらないラベルレス仕様で、そのまま飲んでも割り材にもぴったりです。',
      reviews: [
        { id: 'r11', author: 'マサ', stars: 5, title: 'リピート3回目', body: '1本あたり70円で玄関まで届けてもらえるのが神。炭酸も抜けにくいです。', at: '1日前' },
      ],
    },
    {
      id: 'pd_nuts',
      name: '素焼きミックスナッツ 700g 無塩・無油 4種ブレンド（アーモンド・クルミ等）',
      brand: 'NatureHarvest',
      category: 'food',
      price: 1480,
      listPrice: 1980,
      prime: false,
      deal: true,
      pointRate: 4,
      stock: 45,
      emoji: '🥜',
      grad: 'linear-gradient(135deg, #713f12, #ca8a04, #fde047)',
      variants: ['無塩（素焼き）700g', 'うす塩 700g'],
      specs: [
        ['原材料', 'アーモンド、クルミ、カシューナッツ、マカダミア'],
        ['保存方法', 'チャック付きアルミ袋で鮮度キープ'],
        ['製造', '国内自社工場にて直火焙煎'],
      ],
      desc: '職人こだわりの遠赤外線焙煎でカリッと香ばしく仕上げました。仕事中のヘルシーなおやつやサラダのトッピングにおすすめです。',
      reviews: [
        { id: 'r12', author: 'えりか', stars: 5, title: 'マカダミア多めで大満足', body: '湿気っていなくてカリカリ！無塩なので素材本来の甘みが美味しいです。', at: '4日前' },
      ],
    },
    {
      id: 'pd_deskmat',
      name: '大判 PUレザー デスクマット 80×40cm 防水・滑らかマウス操作',
      brand: 'DeskFlow',
      category: 'stationery',
      price: 1890,
      listPrice: 2480,
      prime: true,
      deal: false,
      pointRate: 5,
      stock: 31,
      emoji: '🗒️',
      grad: 'linear-gradient(135deg, #3b0764, #7e22ce, #c084fc)',
      variants: ['ダークグレー', 'ミッドナイトブルー', 'モカブラウン'],
      specs: [
        ['サイズ', '800 × 400 × 2 mm'],
        ['表面', '撥水PUレザー（マウスパッド不要）'],
        ['裏面', '滑り止めスエード加工'],
      ],
      desc: 'キーボードとマウスをまとめて置けるワイドサイズ。飲み物をこぼしてもサッと拭くだけで元通りになり、デスクに上質な統一感を与えます。',
      reviews: [
        { id: 'r13', author: 'ゆうと', stars: 5, title: 'デスクの雰囲気が一変', body: 'マウスが引っかからず快適。冬の冷たい天板対策にもなりました。', at: '6日前' },
      ],
    },
  ];

  // =========================================================================
  // 1. ユーティリティ
  // =========================================================================
  function yen(n) {
    return `¥${Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('ja-JP')}`;
  }

  function avgStars(reviews) {
    if (!reviews || !reviews.length) return 4.5;
    const sum = reviews.reduce((a, r) => a + (Number(r.stars) || 5), 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }

  function starsText(rating) {
    const full = Math.round(rating);
    return '★'.repeat(Math.min(5, full)) + '☆'.repeat(Math.max(0, 5 - full));
  }

  function discountPct(price, listPrice) {
    if (!listPrice || listPrice <= price) return 0;
    return Math.round(((listPrice - price) / listPrice) * 100);
  }

  function deliveryDateStr(isPrime) {
    const d = new Date(Date.now() + (isPrime ? 1 : 3) * 86400000);
    const wd = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
    return `${d.getMonth() + 1}月${d.getDate()}日(${wd})`;
  }

  // =========================================================================
  // 2. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yml-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .yml-header {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yml-brand {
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
      .yml-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .yml-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .yml-nav-btn {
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
      .yml-nav-btn:hover { background: var(--hover); color: var(--text); }
      .yml-nav-btn.is-active {
        background: rgba(14, 165, 233, 0.16);
        color: #38bdf8;
      }
      [data-theme="light"] .yml-nav-btn.is-active { color: #0284c7; }
      .yml-input,
      .yml-select,
      .yml-textarea {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
        font-size: 11.5px;
        font-family: inherit;
        outline: none;
        box-sizing: border-box;
      }
      .yml-textarea { border-radius: 10px; resize: vertical; line-height: 1.5; }
      .yml-input:focus, .yml-textarea:focus { border-color: #0ea5e9; }
      .yml-btn {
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
      .yml-btn:hover { background: var(--hover); border-color: var(--border-strong); }
      .yml-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: #fff;
      }
      .yml-btn.is-primary:hover { filter: brightness(1.08); }
      .yml-btn.is-blue {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #fff;
      }
      .yml-btn.is-blue:hover { filter: brightness(1.08); }
      .yml-btn.is-active {
        background: rgba(14, 165, 233, 0.18);
        border-color: #0ea5e9;
        color: #38bdf8;
      }
      .yml-btn:disabled { opacity: 0.45; cursor: not-allowed; filter: none; }
      .yml-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .yml-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 17px;
        height: 17px;
        padding: 0 5px;
        border-radius: 999px;
        background: #f59e0b;
        color: #0f172a;
        font-size: 10px;
        font-weight: 900;
      }
      .yml-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 26px;
        display: flex;
        flex-direction: column;
        gap: 15px;
      }
      /* タイムセールヒーロー */
      .yml-hero {
        border-radius: 14px;
        padding: 15px 18px;
        background: linear-gradient(125deg, #0f172a 0%, #1e3a8a 52%, #0284c7 100%);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        box-shadow: 0 10px 26px rgba(2, 6, 23, 0.32);
      }
      .yml-deal-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 9px;
        border-radius: 999px;
        background: #ef4444;
        color: #fff;
        font-size: 10.5px;
        font-weight: 900;
      }
      .yml-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yml-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .yml-chip:hover { background: var(--hover); }
      .yml-chip.is-active {
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #fff;
        border-color: transparent;
      }
      /* 商品グリッド */
      .yml-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
        gap: 14px;
      }
      .yml-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        padding: 10px;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .yml-card:hover {
        transform: translateY(-2px);
        border-color: rgba(14, 165, 233, 0.6);
      }
      .yml-thumb {
        position: relative;
        width: 100%;
        aspect-ratio: 4 / 3;
        border-radius: 9px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .yml-off-tag {
        position: absolute;
        left: 7px;
        top: 7px;
        padding: 2px 7px;
        border-radius: 5px;
        background: #dc2626;
        color: #fff;
        font-size: 10px;
        font-weight: 900;
      }
      .yml-prime-tag {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px 6px;
        border-radius: 4px;
        background: rgba(14, 165, 233, 0.16);
        color: #38bdf8;
        font-size: 10px;
        font-weight: 900;
      }
      [data-theme="light"] .yml-prime-tag { color: #0284c7; }
      .yml-card-title {
        font-size: 12px;
        font-weight: 800;
        line-height: 1.38;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 33px;
      }
      .yml-stars {
        color: #f59e0b;
        font-size: 11.5px;
        letter-spacing: -0.04em;
      }
      .yml-list-price {
        font-size: 10.5px;
        color: var(--text-muted);
        text-decoration: line-through;
      }
      /* 商品詳細 */
      .yml-detail {
        display: grid;
        grid-template-columns: minmax(250px, 340px) minmax(0, 1fr);
        gap: 18px;
        align-items: start;
      }
      @media (max-width: 740px) {
        .yml-detail { grid-template-columns: 1fr; }
      }
      .yml-box {
        padding: 14px 15px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yml-spec-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
      }
      .yml-spec-table th,
      .yml-spec-table td {
        padding: 6px 8px;
        border-bottom: 1px solid var(--border);
        text-align: left;
      }
      .yml-spec-table th {
        width: 108px;
        color: var(--text-muted);
        font-weight: 700;
      }
      .yml-variant-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .yml-variant-btn.is-active {
        border-color: #0ea5e9;
        background: rgba(14, 165, 233, 0.16);
        color: #38bdf8;
      }
      [data-theme="light"] .yml-variant-btn.is-active { color: #0284c7; }
      /* カートレイアウト */
      .yml-cart-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 290px;
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 760px) {
        .yml-cart-layout { grid-template-columns: 1fr; }
      }
      .yml-cart-row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 10px;
        border-radius: 11px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        flex-wrap: wrap;
      }
      .yml-qty {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 999px;
        overflow: hidden;
      }
      .yml-qty button {
        border: none;
        background: transparent;
        color: var(--text);
        width: 26px;
        height: 24px;
        cursor: pointer;
        font-weight: 900;
      }
      .yml-qty button:hover { background: var(--hover); }
      .yml-qty span {
        min-width: 24px;
        text-align: center;
        font-weight: 800;
      }
      .yml-review {
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yml-steps {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }
      .yml-step {
        padding: 6px 4px;
        border-radius: 8px;
        text-align: center;
        font-size: 10px;
        font-weight: 800;
        border: 1px solid var(--border);
        color: var(--text-muted);
      }
      .yml-step.is-done {
        background: rgba(16, 185, 129, 0.16);
        border-color: #10b981;
        color: #34d399;
      }
      .yml-step.is-now {
        background: rgba(14, 165, 233, 0.18);
        border-color: #0ea5e9;
        color: #38bdf8;
      }
      .yml-modal-bg {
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
      .yml-modal {
        width: 100%;
        max-width: 460px;
        padding: 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    if (raw && typeof raw === 'object') {
      return {
        balance: typeof raw.balance === 'number' ? raw.balance : 80000,
        points: typeof raw.points === 'number' ? raw.points : 1200,
        isPrime: Boolean(raw.isPrime),
        cart: Array.isArray(raw.cart) ? raw.cart : [],
        wishlist: Array.isArray(raw.wishlist) ? raw.wishlist : ['pd_earbuds'],
        orders: Array.isArray(raw.orders) ? raw.orders : [],
        userReviews: raw.userReviews && typeof raw.userReviews === 'object' ? raw.userReviews : {},
        address: raw.address || '千葉県船橋市 1-2-3 ユイトハイツ 301',
      };
    }
    return {
      balance: 80000,
      points: 1200,
      isPrime: true,
      cart: [],
      wishlist: ['pd_earbuds'],
      orders: [],
      userReviews: {},
      address: '千葉県船橋市 1-2-3 ユイトハイツ 301',
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiMall',
    description: '総合ショッピングサイト。タイムセール・バリエーション選択・レビュー投稿・クーポン適用カート・配送追跡に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    accent: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    width: 1000,
    height: 660,
    minWidth: 640,
    minHeight: 460,
    order: 480,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let tab = 'home'; // 'home' | 'detail' | 'cart' | 'orders' | 'wishlist'
      let activeCat = 'all';
      let sortBy = 'featured'; // 'featured' | 'low' | 'high' | 'rating'
      let onlyPrime = false;
      let onlyDeal = false;
      let searchQ = '';
      let currentProdId = null;
      let selectedVariant = '';
      let detailQty = 1;
      let appliedCoupon = '';
      let usePointsInCart = false;
      let timers = [];

      // タイムセール残り秒（表示演出用）
      let saleRemainSec = 3 * 3600 + 42 * 60 + 19;

      const persist = () => OS.storage.set(STORAGE_KEY, store);

      const schedule = (fn, ms) => {
        const id = setTimeout(() => {
          timers = timers.filter((t) => t !== id);
          fn();
        }, ms);
        timers.push(id);
      };

      function getProduct(id) {
        const base = SEED_PRODUCTS.find((p) => p.id === id);
        if (!base) return null;
        const extras = Array.isArray(store.userReviews[id]) ? store.userReviews[id] : [];
        return { ...base, reviews: [...extras, ...base.reviews] };
      }

      function getAllProducts() {
        return SEED_PRODUCTS.map((p) => getProduct(p.id));
      }

      function cartCount() {
        return store.cart.reduce((sum, row) => sum + (row.qty || 1), 0);
      }

      body.innerHTML = `
        <div class="yml-app" tabindex="0">
          <header class="yml-header">
            <button type="button" class="yml-brand" id="yml-logo">
              <span class="yml-brand-mark">YuiMall</span>
              <span style="font-size:11.5px;font-weight:800;color:var(--text-muted)">ショッピング</span>
            </button>

            <nav class="yml-nav" id="yml-nav">
              <button type="button" class="yml-nav-btn is-active" data-tab="home">ストア</button>
              <button type="button" class="yml-nav-btn" data-tab="wishlist">ほしい物</button>
              <button type="button" class="yml-nav-btn" data-tab="orders">注文履歴</button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <input type="text" class="yml-input" id="yml-q" placeholder="商品名・ブランドを検索..." style="width:185px" />
              <button type="button" class="yml-btn" id="yml-prime-toggle"></button>
              <button type="button" class="yml-btn is-primary" id="yml-open-cart">🛒 カート <span class="yml-badge" id="yml-cart-badge">0</span></button>
            </div>
          </header>

          <main class="yml-main" id="yml-main"></main>
          <div class="yml-modal-bg" id="yml-modal-bg" hidden></div>
        </div>
      `;

      const mainEl = body.querySelector('#yml-main');
      const modalBg = body.querySelector('#yml-modal-bg');
      const qInput = body.querySelector('#yml-q');
      const cartBadge = body.querySelector('#yml-cart-badge');
      const primeBtn = body.querySelector('#yml-prime-toggle');

      function updateHeader() {
        body.querySelectorAll('#yml-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
        cartBadge.textContent = String(cartCount());
        primeBtn.textContent = store.isPrime ? '⚡ Prime会員中' : '⚡ Primeを試す';
        primeBtn.classList.toggle('is-active', store.isPrime);
      }

      function addToCart(prodId, variant, qty = 1, silent = false) {
        const p = getProduct(prodId);
        if (!p) return;
        const v = variant || p.variants[0] || '';
        const existing = store.cart.find((c) => c.prodId === prodId && c.variant === v);
        if (existing) existing.qty = Math.min(20, existing.qty + qty);
        else store.cart.unshift({ prodId, variant: v, qty });
        persist();
        updateHeader();
        if (!silent) {
          OS.notify('カートに追加しました', `${p.name.slice(0, 26)}… (${qty}点)`, { silent: true });
        }
      }

      function toggleWish(prodId) {
        const idx = store.wishlist.indexOf(prodId);
        if (idx >= 0) store.wishlist.splice(idx, 1);
        else store.wishlist.unshift(prodId);
        persist();
        return idx < 0;
      }

      function formatClock(sec) {
        const h = String(Math.floor(sec / 3600)).padStart(2, '0');
        const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${h}:${m}:${s}`;
      }

      function renderProductCard(p) {
        const avg = avgStars(p.reviews);
        const off = discountPct(p.price, p.listPrice);
        const pts = Math.floor(p.price * ((p.pointRate * (store.isPrime ? 2 : 1)) / 100));
        return `
          <article class="yml-card" data-open-prod="${esc(p.id)}">
            <div class="yml-thumb" style="background:${p.grad}">
              <span style="font-size:48px;filter:drop-shadow(0 8px 16px rgba(0,0,0,0.34))">${p.emoji}</span>
              ${off > 0 ? `<span class="yml-off-tag">-${off}%</span>` : ''}
            </div>
            <div style="font-size:10px;color:var(--text-muted);font-weight:700">${esc(p.brand)}</div>
            <div class="yml-card-title">${esc(p.name)}</div>
            <div style="display:flex;align-items:center;gap:4px">
              <span class="yml-stars">${starsText(avg)}</span>
              <span style="font-size:10.5px;color:var(--text-muted)">${avg.toFixed(1)} (${p.reviews.length})</span>
            </div>
            <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">
              <span class="yml-mono" style="font-size:16px;font-weight:900">${yen(p.price)}</span>
              ${p.listPrice > p.price ? `<span class="yml-list-price yfl-mono">${yen(p.listPrice)}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:10px;color:var(--text-muted)">
              ${p.prime ? '<span class="yml-prime-tag">✔ Prime 翌日配送</span>' : '<span>通常配送</span>'}
              <span style="color:#f59e0b;font-weight:800">+${pts}pt</span>
            </div>
            <button type="button" class="yml-btn is-primary" data-quick-add="${esc(p.id)}" style="margin-top:auto">カートに入れる</button>
          </article>
        `;
      }

      // ===== 1. ストアホーム =====
      function renderHome() {
        tab = 'home';
        updateHeader();

        const q = searchQ.trim().toLowerCase();
        let list = getAllProducts();
        if (activeCat !== 'all') list = list.filter((p) => p.category === activeCat);
        if (onlyPrime) list = list.filter((p) => p.prime);
        if (onlyDeal) list = list.filter((p) => p.deal);
        if (q) {
          list = list.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.brand.toLowerCase().includes(q) ||
              p.desc.toLowerCase().includes(q)
          );
        }

        if (sortBy === 'low') list.sort((a, b) => a.price - b.price);
        else if (sortBy === 'high') list.sort((a, b) => b.price - a.price);
        else if (sortBy === 'rating') list.sort((a, b) => avgStars(b.reviews) - avgStars(a.reviews));

        mainEl.innerHTML = `
          <section class="yml-hero">
            <div style="display:flex;flex-direction:column;gap:5px">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="yml-deal-pill">⚡ タイムセール開催中</span>
                <span class="yml-mono" id="yml-sale-clock" style="font-size:12px;font-weight:900;opacity:0.95">終了まで ${formatClock(saleRemainSec)}</span>
              </div>
              <div style="font-size:18px;font-weight:900;letter-spacing:-0.01em">人気ガジェット＆生活家電が最大28%OFF</div>
              <div style="font-size:11.5px;opacity:0.88">カートでクーポン <strong>YUI10</strong>（10%OFF）または <strong>WELCOME500</strong>（¥500OFF）が使えます！</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
              <div style="text-align:right">
                <div style="font-size:10px;opacity:0.82">YuiPay残高 / ポイント</div>
                <div class="yml-mono" style="font-size:16px;font-weight:900">${yen(store.balance)} <span style="color:#fde047;font-size:12px">・ ${store.points.toLocaleString()}pt</span></div>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="yml-btn" id="yml-deal-only" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3)">${onlyDeal ? '✔ セール品のみ表示中' : '🔥 セール品を見る'}</button>
                <button type="button" class="yml-btn" id="yml-charge-top" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3)">＋ チャージ</button>
              </div>
            </div>
          </section>

          <section style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="yml-chips" id="yml-cats">
              ${CATEGORIES.map(
                (c) => `<button type="button" class="yml-chip${activeCat === c.id ? ' is-active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`
              ).join('')}
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;cursor:pointer">
                <input type="checkbox" id="yml-only-prime" ${onlyPrime ? 'checked' : ''} /> Prime対象のみ
              </label>
              <select class="yml-select" id="yml-sort">
                <option value="featured"${sortBy === 'featured' ? ' selected' : ''}>おすすめ順</option>
                <option value="low"${sortBy === 'low' ? ' selected' : ''}>価格の安い順</option>
                <option value="high"${sortBy === 'high' ? ' selected' : ''}>価格の高い順</option>
                <option value="rating"${sortBy === 'rating' ? ' selected' : ''}>レビュー高評価順</option>
              </select>
            </div>
          </section>

          <section>
            ${
              list.length
                ? `<div class="yml-grid">${list.map((p) => renderProductCard(p)).join('')}</div>`
                : '<div style="padding:46px;text-align:center;color:var(--text-muted)">条件に一致する商品が見つかりませんでした。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#yml-cats')?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-cat]');
          if (!btn) return;
          activeCat = btn.dataset.cat;
          renderHome();
        });
        mainEl.querySelector('#yml-only-prime')?.addEventListener('change', (e) => {
          onlyPrime = e.target.checked;
          renderHome();
        });
        mainEl.querySelector('#yml-deal-only')?.addEventListener('click', () => {
          onlyDeal = !onlyDeal;
          renderHome();
        });
        mainEl.querySelector('#yml-sort')?.addEventListener('change', (e) => {
          sortBy = e.target.value;
          renderHome();
        });
        mainEl.querySelector('#yml-charge-top')?.addEventListener('click', () => {
          store.balance += 20000;
          persist();
          OS.notify('YuiPay残高をチャージしました', '+¥20,000', { silent: true });
          renderHome();
        });
      }

      // ===== 2. 商品詳細ページ =====
      function openDetail(prodId, resetVar = true) {
        const p = getProduct(prodId);
        if (!p) return renderHome();
        currentProdId = prodId;
        if (resetVar) {
          selectedVariant = p.variants[0] || '';
          detailQty = 1;
        }
        tab = 'detail';
        updateHeader();

        const avg = avgStars(p.reviews);
        const off = discountPct(p.price, p.listPrice);
        const wished = store.wishlist.includes(p.id);
        const ptRate = p.pointRate * (store.isPrime ? 2 : 1);
        const earnPts = Math.floor(p.price * detailQty * (ptRate / 100));

        mainEl.innerHTML = `
          <div>
            <button type="button" class="yml-btn" id="yml-back-home">← ストアへ戻る</button>
          </div>

          <div class="yml-detail">
            <div style="display:flex;flex-direction:column;gap:10px">
              <div class="yml-thumb" style="aspect-ratio:1/1;border-radius:14px;background:${p.grad};box-shadow:0 10px 28px rgba(0,0,0,0.28)">
                <span style="font-size:92px;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.38))">${p.emoji}</span>
                ${off > 0 ? `<span class="yml-off-tag" style="font-size:12px;padding:4px 9px">-${off}% OFF</span>` : ''}
              </div>

              <div class="yml-box">
                <strong style="font-size:12.5px">商品仕様</strong>
                <table class="yml-spec-table">
                  <tr><th>ブランド</th><td>${esc(p.brand)}</td></tr>
                  ${p.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
                </table>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px">
              <div class="yml-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                  <span style="font-size:11px;color:#38bdf8;font-weight:800">${esc(p.brand)} 公式ストア</span>
                  ${p.prime ? '<span class="yml-prime-tag">✔ YuiPrime 翌日お届け対象</span>' : ''}
                </div>
                <h2 style="margin:0;font-size:17px;font-weight:900;line-height:1.38">${esc(p.name)}</h2>

                <div style="display:flex;align-items:center;gap:6px">
                  <span class="yml-stars" style="font-size:14px">${starsText(avg)}</span>
                  <strong>${avg.toFixed(1)}</strong>
                  <span style="color:var(--text-muted)">（${p.reviews.length}件のカスタマーレビュー）</span>
                </div>

                <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
                  ${off > 0 ? `<span style="font-size:17px;font-weight:900;color:#ef4444">-${off}%</span>` : ''}
                  <span class="yml-mono" style="font-size:26px;font-weight:900">${yen(p.price)}</span>
                  ${p.listPrice > p.price ? `<span class="yml-list-price yml-mono">参考価格 ${yen(p.listPrice)}</span>` : ''}
                </div>

                <div style="font-size:11.5px;display:flex;flex-direction:column;gap:3px">
                  <div>獲得ポイント：<strong style="color:#f59e0b">${earnPts.toLocaleString()}pt（${ptRate}%還元${store.isPrime ? '・Prime2倍' : ''}）</strong></div>
                  <div>お届け予定：<strong>${deliveryDateStr(p.prime && store.isPrime)}</strong> にお届け（${store.isPrime ? '送料無料' : '¥2,000以上で送料無料'}）</div>
                  <div style="color:#10b981;font-weight:800">在庫あり（残り${p.stock}点）</div>
                </div>

                ${
                  p.variants.length
                    ? `
                  <div>
                    <div style="font-size:11px;color:var(--text-muted);font-weight:800;margin-bottom:5px">バリエーション：<strong>${esc(selectedVariant)}</strong></div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      ${p.variants
                        .map(
                          (v) => `<button type="button" class="yml-variant-btn${selectedVariant === v ? ' is-active' : ''}" data-var="${esc(v)}">${esc(v)}</button>`
                        )
                        .join('')}
                    </div>
                  </div>
                `
                    : ''
                }

                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px">
                  <div class="yml-qty">
                    <button type="button" id="yml-q-minus">−</button>
                    <span class="yml-mono">${detailQty}</span>
                    <button type="button" id="yml-q-plus">＋</button>
                  </div>
                  <button type="button" class="yml-btn is-primary" id="yml-add-cart" style="flex:1;padding:9px 14px;font-size:12.5px">🛒 カートに入れる</button>
                  <button type="button" class="yml-btn is-blue" id="yml-buy-now" style="padding:9px 14px;font-size:12.5px">⚡ 今すぐ買う</button>
                  <button type="button" class="yml-btn${wished ? ' is-active' : ''}" id="yml-wish-btn">${wished ? '♥ 登録済' : '♡ ほしい物'}</button>
                </div>
              </div>

              <div class="yml-box">
                <strong style="font-size:13px">この商品について</strong>
                <div style="line-height:1.68">${esc(p.desc)}</div>
              </div>

              <div class="yml-box">
                <strong style="font-size:13px">カスタマーレビュー（${p.reviews.length}件）</strong>
                <div style="padding:10px;border-radius:10px;background:var(--input-bg);display:flex;flex-direction:column;gap:7px">
                  <div style="font-size:11px;font-weight:800">レビューを書く</div>
                  <div style="display:flex;gap:7px;flex-wrap:wrap">
                    <select class="yml-select" id="yml-rv-stars">
                      <option value="5">★★★★★ (5)</option>
                      <option value="4">★★★★☆ (4)</option>
                      <option value="3">★★★☆☆ (3)</option>
                      <option value="2">★★☆☆☆ (2)</option>
                      <option value="1">★☆☆☆☆ (1)</option>
                    </select>
                    <input type="text" class="yml-input" id="yml-rv-title" placeholder="レビューのタイトル" style="flex:1;min-width:160px" />
                  </div>
                  <textarea class="yml-textarea" id="yml-rv-body" rows="2" placeholder="使い心地や気に入った点を書いてみましょう..."></textarea>
                  <div style="display:flex;justify-content:flex-end">
                    <button type="button" class="yml-btn is-blue" id="yml-rv-post">レビューを投稿</button>
                  </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:8px">
                  ${p.reviews
                    .map(
                      (r) => `
                    <div class="yml-review">
                      <div style="display:flex;justify-content:space-between;align-items:center">
                        <div><span class="yml-stars">${starsText(r.stars)}</span> <strong style="margin-left:4px">${esc(r.title)}</strong></div>
                        <span style="font-size:10px;color:var(--text-muted)">${esc(r.author)} ・ ${esc(r.at)}</span>
                      </div>
                      <div style="line-height:1.55">${esc(r.body)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        mainEl.querySelector('#yml-back-home')?.addEventListener('click', renderHome);
        mainEl.querySelectorAll('[data-var]').forEach((b) => {
          b.addEventListener('click', () => {
            selectedVariant = b.dataset.var;
            openDetail(p.id, false);
          });
        });
        mainEl.querySelector('#yml-q-minus')?.addEventListener('click', () => {
          detailQty = Math.max(1, detailQty - 1);
          openDetail(p.id, false);
        });
        mainEl.querySelector('#yml-q-plus')?.addEventListener('click', () => {
          detailQty = Math.min(10, detailQty + 1);
          openDetail(p.id, false);
        });
        mainEl.querySelector('#yml-add-cart')?.addEventListener('click', () => {
          addToCart(p.id, selectedVariant, detailQty);
        });
        mainEl.querySelector('#yml-buy-now')?.addEventListener('click', () => {
          addToCart(p.id, selectedVariant, detailQty, true);
          renderCart();
        });
        mainEl.querySelector('#yml-wish-btn')?.addEventListener('click', () => {
          const added = toggleWish(p.id);
          OS.notify(added ? 'ほしい物リストに追加しました' : 'ほしい物リストから削除しました', p.name.slice(0, 28), { silent: true });
          openDetail(p.id, false);
        });
        mainEl.querySelector('#yml-rv-post')?.addEventListener('click', () => {
          const stars = Number(mainEl.querySelector('#yml-rv-stars').value) || 5;
          const title = mainEl.querySelector('#yml-rv-title').value.trim();
          const bodyTxt = mainEl.querySelector('#yml-rv-body').value.trim();
          if (!title || !bodyTxt) {
            OS.notify('タイトルと本文を入力してください', '', { silent: true });
            return;
          }
          const list = Array.isArray(store.userReviews[p.id]) ? store.userReviews[p.id] : [];
          list.unshift({ id: `ur_${Date.now().toString(36)}`, author: 'あなた', stars, title, body: bodyTxt, at: 'たった今' });
          store.userReviews[p.id] = list;
          persist();
          OS.notify('レビューを投稿しました！', 'ご協力ありがとうございます', { silent: true });
          openDetail(p.id, false);
        });
      }

      // ===== 3. ショッピングカート＆レジ =====
      function calcCart() {
        const rows = store.cart
          .map((c) => {
            const p = getProduct(c.prodId);
            return p ? { ...c, product: p, lineTotal: p.price * c.qty } : null;
          })
          .filter(Boolean);

        const subtotal = rows.reduce((s, r) => s + r.lineTotal, 0);
        const shipping = !rows.length || store.isPrime || subtotal >= 2000 ? 0 : 450;

        let couponDiscount = 0;
        const cp = COUPONS[appliedCoupon];
        if (cp) {
          if (!cp.minTotal || subtotal >= cp.minTotal) {
            couponDiscount = cp.type === 'percent' ? Math.floor(subtotal * (cp.value / 100)) : cp.value;
          }
        }
        const afterCoupon = Math.max(0, subtotal + shipping - couponDiscount);
        const usedPts = usePointsInCart ? Math.min(store.points, afterCoupon) : 0;
        const grandTotal = Math.max(0, afterCoupon - usedPts);
        const earnPts = rows.reduce(
          (s, r) => s + Math.floor(r.lineTotal * ((r.product.pointRate * (store.isPrime ? 2 : 1)) / 100)),
          0
        );

        return { rows, subtotal, shipping, couponDiscount, usedPts, grandTotal, earnPts };
      }

      function renderCart() {
        tab = 'cart';
        updateHeader();

        const summary = calcCart();

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:16px">🛒 ショッピングカート（${cartCount()}点）</strong>
            <button type="button" class="yml-btn" id="yml-cart-cont">← 買い物を続ける</button>
          </div>

          ${
            !summary.rows.length
              ? `
            <div class="yml-box" style="align-items:center;padding:42px;text-align:center">
              <div style="font-size:40px">🛒</div>
              <strong style="font-size:14px">カートに商品が入っていません</strong>
              <span style="color:var(--text-muted)">タイムセールや人気ランキングから商品を探してみましょう。</span>
              <button type="button" class="yml-btn is-blue" id="yml-empty-go" style="margin-top:6px">ストアを見る</button>
            </div>
          `
              : `
            <div class="yml-cart-layout">
              <div style="display:flex;flex-direction:column;gap:9px">
                ${summary.rows
                  .map(
                    (r, idx) => `
                  <div class="yml-cart-row">
                    <div data-open-prod="${esc(r.prodId)}" style="width:62px;height:62px;border-radius:9px;background:${r.product.grad};display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer;flex-shrink:0">${r.product.emoji}</div>
                    <div style="flex:1;min-width:170px">
                      <div data-open-prod="${esc(r.prodId)}" style="font-weight:800;cursor:pointer;line-height:1.35">${esc(r.product.name)}</div>
                      <div style="font-size:10.5px;color:var(--text-muted);margin-top:2px">${r.variant ? `仕様：${esc(r.variant)} ・ ` : ''}${r.product.prime ? 'Prime対象' : '通常配送'}</div>
                      <div class="yml-mono" style="font-weight:900;font-size:14px;margin-top:3px">${yen(r.lineTotal)}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px">
                      <div class="yml-qty">
                        <button type="button" data-c-dec="${idx}">−</button>
                        <span class="yml-mono">${r.qty}</span>
                        <button type="button" data-c-inc="${idx}">＋</button>
                      </div>
                      <button type="button" class="yml-btn" data-c-del="${idx}" style="color:#f87171">削除</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="yml-box">
                <strong style="font-size:13.5px">注文内容の確認</strong>

                <div style="display:flex;gap:5px">
                  <input type="text" class="yml-input" id="yml-cp-in" value="${esc(appliedCoupon)}" placeholder="クーポン（YUI10 / WELCOME500）" style="flex:1;min-width:0" />
                  <button type="button" class="yml-btn" id="yml-cp-apply">適用</button>
                </div>
                ${
                  appliedCoupon && COUPONS[appliedCoupon]
                    ? `<div style="font-size:10.5px;color:#10b981;font-weight:800">✔ ${esc(COUPONS[appliedCoupon].label)} 適用中</div>`
                    : ''
                }

                <label style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;cursor:pointer">
                  <span><input type="checkbox" id="yml-use-pt" ${usePointsInCart ? 'checked' : ''} ${store.points <= 0 ? 'disabled' : ''} /> ポイント利用（${store.points.toLocaleString()}pt）</span>
                  <span class="yml-mono" style="color:#f59e0b">-${summary.usedPts.toLocaleString()}pt</span>
                </label>

                <div style="border-top:1px solid var(--border);padding-top:8px;display:flex;flex-direction:column;gap:5px;font-size:11.5px">
                  <div style="display:flex;justify-content:space-between"><span>商品の小計</span><span class="yml-mono">${yen(summary.subtotal)}</span></div>
                  <div style="display:flex;justify-content:space-between"><span>配送料</span><span class="yml-mono">${summary.shipping === 0 ? '無料' : yen(summary.shipping)}</span></div>
                  ${
                    summary.couponDiscount > 0
                      ? `<div style="display:flex;justify-content:space-between;color:#10b981"><span>クーポン割引</span><span class="yml-mono">-${yen(summary.couponDiscount)}</span></div>`
                      : ''
                  }
                  <div style="display:flex;justify-content:space-between;font-size:16px;margin-top:4px">
                    <strong>ご請求額</strong>
                    <strong class="yml-mono" style="color:#f59e0b">${yen(summary.grandTotal)}</strong>
                  </div>
                  <div style="font-size:10.5px;color:var(--text-muted);text-align:right">獲得予定：+${summary.earnPts.toLocaleString()}pt</div>
                </div>

                <div style="font-size:10.5px;color:var(--text-muted)">
                  YuiPay残高：<strong>${yen(store.balance)}</strong>
                </div>

                <button type="button" class="yml-btn is-primary" id="yml-go-checkout" style="padding:10px;font-size:13px">レジに進む</button>
              </div>
            </div>
          `
          }
        `;

        mainEl.querySelector('#yml-cart-cont')?.addEventListener('click', renderHome);
        mainEl.querySelector('#yml-empty-go')?.addEventListener('click', renderHome);

        mainEl.querySelectorAll('[data-c-dec]').forEach((b) => {
          b.addEventListener('click', () => {
            const i = Number(b.dataset.cDec);
            if (store.cart[i].qty > 1) store.cart[i].qty--;
            else store.cart.splice(i, 1);
            persist();
            renderCart();
          });
        });
        mainEl.querySelectorAll('[data-c-inc]').forEach((b) => {
          b.addEventListener('click', () => {
            const i = Number(b.dataset.cInc);
            store.cart[i].qty = Math.min(20, store.cart[i].qty + 1);
            persist();
            renderCart();
          });
        });
        mainEl.querySelectorAll('[data-c-del]').forEach((b) => {
          b.addEventListener('click', () => {
            store.cart.splice(Number(b.dataset.cDel), 1);
            persist();
            renderCart();
          });
        });
        mainEl.querySelector('#yml-cp-apply')?.addEventListener('click', () => {
          const code = mainEl.querySelector('#yml-cp-in').value.trim().toUpperCase();
          if (!code) {
            appliedCoupon = '';
            renderCart();
            return;
          }
          const cp = COUPONS[code];
          if (!cp) {
            OS.notify('無効なクーポンコードです', 'YUI10 または WELCOME500 をお試しください', { silent: true });
            return;
          }
          if (cp.minTotal && summary.subtotal < cp.minTotal) {
            OS.notify(`このクーポンは${yen(cp.minTotal)}以上で利用できます`, '', { silent: true });
            return;
          }
          appliedCoupon = code;
          OS.notify('クーポンを適用しました！', cp.label, { silent: true });
          renderCart();
        });
        mainEl.querySelector('#yml-use-pt')?.addEventListener('change', (e) => {
          usePointsInCart = e.target.checked;
          renderCart();
        });
        mainEl.querySelector('#yml-go-checkout')?.addEventListener('click', openCheckoutModal);
      }

      // ===== 4. レジ確定モーダル =====
      function openCheckoutModal() {
        const renderModal = () => {
          const summary = calcCart();
          const enough = store.balance >= summary.grandTotal;
          modalBg.hidden = false;
          modalBg.innerHTML = `
            <div class="yml-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:15px">📦 お届け先と注文の確定</strong>
                <button type="button" class="yml-btn" id="yml-m-close" style="padding:2px 8px">✕</button>
              </div>

              <label style="font-size:11px;font-weight:800">お届け先住所</label>
              <input type="text" class="yml-input" id="yml-m-addr" value="${esc(store.address)}" style="border-radius:9px;width:100%" />

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div>
                  <label style="font-size:11px;font-weight:800">配送オプション</label>
                  <select class="yml-select" id="yml-m-drop" style="border-radius:9px;width:100%">
                    <option value="玄関前へ置き配">玄関前へ置き配</option>
                    <option value="宅配ボックスへお届け">宅配ボックス</option>
                    <option value="対面で受け取り">対面で受け取り</option>
                  </select>
                </div>
                <div>
                  <label style="font-size:11px;font-weight:800">お届け予定日</label>
                  <div style="padding:6px 10px;border-radius:9px;background:var(--input-bg);font-weight:800">${deliveryDateStr(store.isPrime)}</div>
                </div>
              </div>

              <div style="padding:10px;border-radius:10px;background:var(--input-bg);display:flex;flex-direction:column;gap:4px;font-size:11.5px">
                <div style="display:flex;justify-content:space-between"><span>注文商品</span><strong>${cartCount()}点</strong></div>
                <div style="display:flex;justify-content:space-between"><span>YuiPay残高</span><strong class="yml-mono">${yen(store.balance)}</strong></div>
                <div style="display:flex;justify-content:space-between;font-size:15px;margin-top:3px">
                  <strong>お支払い合計</strong>
                  <strong class="yml-mono" style="color:#f59e0b">${yen(summary.grandTotal)}</strong>
                </div>
              </div>

              ${!enough ? '<div style="color:#f87171;font-size:11px">残高が不足しています。下のボタンからチャージしてください。</div>' : ''}

              <div style="display:flex;justify-content:flex-end;gap:7px">
                <button type="button" class="yml-btn" id="yml-m-cancel">戻る</button>
                ${
                  !enough
                    ? `<button type="button" class="yml-btn is-blue" id="yml-m-charge">＋ 3万円チャージ</button>`
                    : `<button type="button" class="yml-btn is-primary" id="yml-m-confirm">注文を確定する</button>`
                }
              </div>
            </div>
          `;

          modalBg.querySelector('#yml-m-close')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#yml-m-cancel')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#yml-m-charge')?.addEventListener('click', () => {
            store.balance += 30000;
            persist();
            renderModal();
          });
          modalBg.querySelector('#yml-m-confirm')?.addEventListener('click', () => {
            const addr = modalBg.querySelector('#yml-m-addr').value.trim() || store.address;
            const drop = modalBg.querySelector('#yml-m-drop').value;
            store.address = addr;
            store.balance -= summary.grandTotal;
            store.points = Math.max(0, store.points - summary.usedPts) + summary.earnPts;

            const orderId = `YM-${Date.now().toString(36).toUpperCase()}`;
            const order = {
              id: orderId,
              createdAt: Date.now(),
              address: addr,
              dropOption: drop,
              deliveryDate: deliveryDateStr(store.isPrime),
              total: summary.grandTotal,
              earnPts: summary.earnPts,
              stage: 0, // 0:注文確定, 1:発送準備, 2:配達中, 3:配達完了
              items: summary.rows.map((r) => ({
                prodId: r.prodId,
                name: r.product.name,
                variant: r.variant,
                qty: r.qty,
                price: r.product.price,
                emoji: r.product.emoji,
                grad: r.product.grad,
              })),
            };
            store.orders.unshift(order);
            store.cart = [];
            appliedCoupon = '';
            usePointsInCart = false;
            persist();
            modalBg.hidden = true;
            updateHeader();

            OS.notify('ご注文ありがとうございます！', `注文番号 ${orderId}（+${summary.earnPts}pt獲得）`);
            renderOrders();

            // 配送ステータス自動進行シミュレーション
            [1, 2, 3].forEach((nextStage, idx) => {
              schedule(() => {
                const target = store.orders.find((o) => o.id === orderId);
                if (!target || target.stage >= nextStage) return;
                target.stage = nextStage;
                persist();
                const labels = ['', '倉庫から発送されました📦', 'お近くの配達員が配達中です🚚', 'お届けが完了しました🎉'];
                OS.notify(`注文 ${orderId}`, labels[nextStage], { silent: true });
                if (tab === 'orders') renderOrders();
              }, (idx + 1) * 4500);
            });
          });
        };

        renderModal();
      }

      // ===== 5. 注文履歴 =====
      function renderOrders() {
        tab = 'orders';
        updateHeader();

        const stageLabels = ['注文確定', '発送準備', '配達中', '配達完了'];

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:16px">📦 注文履歴・配送状況（${store.orders.length}件）</strong>
            <button type="button" class="yml-btn" id="yml-ord-home">← ストアへ戻る</button>
          </div>

          ${
            !store.orders.length
              ? '<div class="yml-box" style="padding:40px;text-align:center;color:var(--text-muted)">まだ注文履歴がありません。</div>'
              : `<div style="display:flex;flex-direction:column;gap:12px">${store.orders
                  .map(
                    (o) => `
                  <div class="yml-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;border-bottom:1px solid var(--border);padding-bottom:8px">
                      <div>
                        <strong class="yml-mono" style="font-size:12.5px">注文番号：${esc(o.id)}</strong>
                        <span style="font-size:10.5px;color:var(--text-muted);margin-left:8px">${esc(o.dropOption)} ・ 予定 ${esc(o.deliveryDate)}</span>
                      </div>
                      <strong class="yml-mono" style="font-size:14px">${yen(o.total)}</strong>
                    </div>

                    <div class="yml-steps">
                      ${stageLabels
                        .map(
                          (lb, i) => `<div class="yml-step ${i < o.stage ? 'is-done' : i === o.stage ? 'is-now' : ''}">${i + 1}. ${lb}</div>`
                        )
                        .join('')}
                    </div>

                    <div style="display:flex;flex-direction:column;gap:7px">
                      ${o.items
                        .map(
                          (it) => `
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
                          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                            <div data-open-prod="${esc(it.prodId)}" style="width:42px;height:42px;border-radius:8px;background:${it.grad};display:flex;align-items:center;justify-content:center;font-size:21px;cursor:pointer;flex-shrink:0">${it.emoji}</div>
                            <div style="min-width:0">
                              <div data-open-prod="${esc(it.prodId)}" style="font-weight:800;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}</div>
                              <div style="font-size:10.5px;color:var(--text-muted)">${it.variant ? `${esc(it.variant)} ・ ` : ''}${it.qty}点 ・ ${yen(it.price)}</div>
                            </div>
                          </div>
                          <button type="button" class="yml-btn" data-rebuy="${esc(it.prodId)}" data-rebuy-var="${esc(it.variant || '')}">もう一度買う</button>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  )
                  .join('')}</div>`
          }
        `;

        mainEl.querySelector('#yml-ord-home')?.addEventListener('click', renderHome);
        mainEl.querySelectorAll('[data-rebuy]').forEach((b) => {
          b.addEventListener('click', () => {
            addToCart(b.dataset.rebuy, b.dataset.rebuyVar, 1);
            renderCart();
          });
        });
      }

      // ===== 6. ほしい物リスト =====
      function renderWishlist() {
        tab = 'wishlist';
        updateHeader();
        const items = store.wishlist.map((id) => getProduct(id)).filter(Boolean);

        mainEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:16px">♥ ほしい物リスト（${items.length}点）</strong>
            <button type="button" class="yml-btn" id="yml-wl-home">← ストアへ戻る</button>
          </div>
          ${
            items.length
              ? `<div class="yml-grid">${items.map((p) => renderProductCard(p)).join('')}</div>`
              : '<div class="yml-box" style="padding:40px;text-align:center;color:var(--text-muted)">気になる商品を「♡ ほしい物」に追加するとここに並びます。</div>'
          }
        `;
        mainEl.querySelector('#yml-wl-home')?.addEventListener('click', renderHome);
      }

      // ===== 共通イベント & タイムセール時計 =====
      body.querySelector('#yml-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        activeCat = 'all';
        onlyDeal = false;
        renderHome();
      });

      body.querySelector('#yml-nav').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        if (b.dataset.tab === 'home') renderHome();
        else if (b.dataset.tab === 'wishlist') renderWishlist();
        else if (b.dataset.tab === 'orders') renderOrders();
      });

      body.querySelector('#yml-open-cart').addEventListener('click', renderCart);

      primeBtn.addEventListener('click', () => {
        store.isPrime = !store.isPrime;
        persist();
        OS.notify(
          store.isPrime ? 'YuiPrime会員になりました！' : 'YuiPrime会員を解除しました',
          store.isPrime ? '送料無料＆ポイント還元2倍が適用されます⚡' : '',
          { silent: true }
        );
        if (tab === 'home') renderHome();
        else if (tab === 'detail' && currentProdId) openDetail(currentProdId, false);
        else if (tab === 'cart') renderCart();
        else updateHeader();
      });

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        renderHome();
      });

      mainEl.addEventListener('click', (e) => {
        const quickBtn = e.target.closest('[data-quick-add]');
        if (quickBtn) {
          e.stopPropagation();
          addToCart(quickBtn.dataset.quickAdd, '', 1);
          return;
        }
        const prodCard = e.target.closest('[data-open-prod]');
        if (prodCard) {
          openDetail(prodCard.dataset.openProd, true);
        }
      });

      const saleInterval = setInterval(() => {
        saleRemainSec = saleRemainSec > 0 ? saleRemainSec - 1 : 3 * 3600;
        const clockEl = mainEl.querySelector('#yml-sale-clock');
        if (clockEl) clockEl.textContent = `終了まで ${formatClock(saleRemainSec)}`;
      }, 1000);

      ctx.onClose(() => {
        clearInterval(saleInterval);
        timers.forEach((id) => clearTimeout(id));
        timers = [];
      });

      renderHome();
    },
  });
})();