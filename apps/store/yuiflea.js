/* ===== YuitoOS Store App: YuiFlea (Mercari-style Flea Market App) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuiflea';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiflea_app_data';

  const CATEGORIES = [
    { id: 'all', label: 'すべて' },
    { id: 'tech', label: '家電・スマホ' },
    { id: 'fashion', label: 'ファッション' },
    { id: 'game', label: '本・ゲーム' },
    { id: 'hobby', label: 'ホビー・雑貨' },
    { id: 'interior', label: 'インテリア' },
    { id: 'daily', label: '日用品・コスメ' },
  ];

  const CONDITIONS = [
    '新品、未使用',
    '未使用に近い',
    '目立った傷や汚れなし',
    'やや傷や汚れあり',
    '傷や汚れあり',
  ];

  const SHIPPING_DAYS = ['1〜2日で発送', '2〜3日で発送', '4〜7日で発送'];

  const SEED_ITEMS = [
    {
      id: 'it_headphone',
      title: '【美品】ワイヤレスノイズキャンセリングヘッドホン Pro（ケース付）',
      price: 14800,
      category: 'tech',
      condition: '未使用に近い',
      shipping: '送料込み（出品者負担）',
      region: '東京都',
      shipDays: '1〜2日で発送',
      seller: 'ガジェット好きケン',
      sellerRate: 4.9,
      sellerDeals: 142,
      emoji: '🎧',
      grad: 'linear-gradient(135deg, #0f172a, #1e3a8a, #38bdf8)',
      likes: 28,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 35,
      desc: '今年購入して室内で3回ほど使用したのみの美品です。付属品（USB-Cケーブル、キャリングケース、箱）すべて揃っています。バッテリー持ちも新品同様です。即購入OK！',
      comments: [
        { id: 'c1', user: 'ゆうき', text: 'こちら動作確認済みでしょうか？', isSeller: false, at: '25分前' },
        { id: 'c2', user: 'ガジェット好きケン', text: 'コメントありがとうございます！Bluetooth接続・ノイキャンともにバッチリ動作確認済みです。', isSeller: true, at: '18分前' },
      ],
    },
    {
      id: 'it_keyboard',
      title: 'メカニカルキーボード 75%配列 赤軸 RGBバックライト 静音',
      price: 7980,
      category: 'tech',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '千葉県',
      shipDays: '1〜2日で発送',
      seller: 'デスク沼のミサキ',
      sellerRate: 5.0,
      sellerDeals: 89,
      emoji: '⌨️',
      grad: 'linear-gradient(135deg, #1e1b4b, #6d28d9, #ec4899)',
      likes: 41,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 90,
      desc: '打鍵感が最高な75%コンパクトメカニカルキーボードです。キーキャップを外してアルコール清掃済み。有線・Bluetooth両対応でMac/Windows切替スイッチ付き。',
      comments: [],
    },
    {
      id: 'it_sneaker',
      title: '限定カラー ランニングスニーカー 27.0cm 試着のみ',
      price: 8500,
      category: 'fashion',
      condition: '新品、未使用',
      shipping: '送料込み（出品者負担）',
      region: '神奈川県',
      shipDays: '2〜3日で発送',
      seller: 'セレクトクローゼット',
      sellerRate: 4.8,
      sellerDeals: 215,
      emoji: '👟',
      grad: 'linear-gradient(135deg, #7c2d12, #ea580c, #fbbf24)',
      likes: 19,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 140,
      desc: 'サイズが合わなかったため出品します。玄関で一度試着しただけの新品未使用品、タグ付きです。クッション性が高く普段履きにもおすすめです。',
      comments: [],
    },
    {
      id: 'it_retrogame',
      title: '携帯ゲーム機 本体＋名作RPGソフト3本セット 充電器付き',
      price: 12400,
      category: 'game',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '大阪府',
      shipDays: '1〜2日で発送',
      seller: 'レトロゲーム工房',
      sellerRate: 4.9,
      sellerDeals: 310,
      emoji: '🎮',
      grad: 'linear-gradient(135deg, #064e3b, #059669, #34d399)',
      likes: 53,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 210,
      desc: '画面保護フィルムを貼って大切に使っていました。ボタンのヘタリなし、全ソフト起動確認済みです。セーブデータは初期化してお送りします。',
      comments: [],
    },
    {
      id: 'it_hoodie',
      title: 'オーバーサイズ ヘビーウェイトパーカー チャコールグレー L',
      price: 3600,
      category: 'fashion',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '埼玉県',
      shipDays: '1〜2日で発送',
      seller: 'MINIMAL_WEAR',
      sellerRate: 4.9,
      sellerDeals: 64,
      emoji: '🧥',
      grad: 'linear-gradient(135deg, #1f2937, #4b5563, #9ca3af)',
      likes: 14,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 280,
      desc: '12オンスのしっかりした生地でフードが綺麗に立ちます。ワンシーズン数回着用しましたが、毛玉や色褪せもなく綺麗な状態です。',
      comments: [],
    },
    {
      id: 'it_coffee',
      title: 'ステンレス コーヒードリップケトル 温度計付き 900ml',
      price: 3200,
      category: 'interior',
      condition: '未使用に近い',
      shipping: '送料込み（出品者負担）',
      region: '長野県',
      shipDays: '2〜3日で発送',
      seller: '森の珈琲店',
      sellerRate: 5.0,
      sellerDeals: 47,
      emoji: '☕',
      grad: 'linear-gradient(135deg, #451a03, #92400e, #d97706)',
      likes: 22,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 350,
      desc: '細口ノズルで湯量をコントロールしやすいドリップケトルです。蓋にアナログ温度計が付いているのでハンドドリップに最適。IH・直火どちらも対応。',
      comments: [],
    },
    {
      id: 'it_camera',
      title: 'ミラーレス一眼カメラ 標準ズームレンズキット SDカード付',
      price: 38500,
      category: 'tech',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '京都府',
      shipDays: '1〜2日で発送',
      seller: 'カメラ日和',
      sellerRate: 4.9,
      sellerDeals: 73,
      emoji: '📷',
      grad: 'linear-gradient(135deg, #18181b, #3f3f46, #0ea5e9)',
      likes: 67,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 440,
      desc: 'シャッター回数約2,800回と少なめです。レンズ内にカビや曇りはありません。届いてすぐ撮影できるよう32GBのSDカードもお付けします！',
      comments: [],
    },
    {
      id: 'it_lamp',
      title: '北欧風 ムーンライト デスクランプ 調光3段階 USB充電',
      price: 2480,
      category: 'interior',
      condition: '新品、未使用',
      shipping: '送料込み（出品者負担）',
      region: '福岡県',
      shipDays: '1〜2日で発送',
      seller: 'ヒュッゲ雑貨',
      sellerRate: 4.8,
      sellerDeals: 129,
      emoji: '🛋️',
      grad: 'linear-gradient(135deg, #312e81, #4338ca, #f59e0b)',
      likes: 31,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 520,
      desc: '電球色・温白色・昼白色の3色に切り替えられる間接照明です。ベッドサイドや読書灯にぴったり。プレゼント用に複数購入し余った未開封品です。',
      comments: [],
    },
    {
      id: 'it_figure',
      title: '【未開封】特装版 アクリルスタンド＆設定資料集セット',
      price: 4900,
      category: 'hobby',
      condition: '新品、未使用',
      shipping: '送料込み（出品者負担）',
      region: '東京都',
      shipDays: '1〜2日で発送',
      seller: 'アキバコレクション',
      sellerRate: 5.0,
      sellerDeals: 402,
      emoji: '🎁',
      grad: 'linear-gradient(135deg, #831843, #db2777, #f472b6)',
      likes: 37,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 600,
      desc: 'イベント会場限定で販売された特装版セットです。プチプチで厳重に梱包し、匿名配送（ゆうパケットプラス）で発送します。',
      comments: [],
    },
    {
      id: 'it_bookset',
      title: 'プログラミング＆UIデザイン入門書 4冊まとめ売り 帯付き',
      price: 4200,
      category: 'game',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '愛知県',
      shipDays: '2〜3日で発送',
      seller: 'テック書房',
      sellerRate: 4.9,
      sellerDeals: 58,
      emoji: '📚',
      grad: 'linear-gradient(135deg, #065f46, #0d9488, #22d3ee)',
      likes: 25,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 720,
      desc: '一読したのみで書き込みや折り目はありません。これからWeb開発やデザインを学びたい方におすすめの定番4冊セットです。',
      comments: [],
    },
    {
      id: 'it_aroma',
      title: 'オーガニック アロマディフューザー＆精油3本ギフトセット',
      price: 2980,
      category: 'daily',
      condition: '新品、未使用',
      shipping: '送料込み（出品者負担）',
      region: '北海道',
      shipDays: '2〜3日で発送',
      seller: 'ボタニカルライフ',
      sellerRate: 4.9,
      sellerDeals: 95,
      emoji: '🌿',
      grad: 'linear-gradient(135deg, #14532d, #16a34a, #86efac)',
      likes: 16,
      sold: false,
      createdAt: Date.now() - 1000 * 60 * 840,
      desc: 'ラベンダー・ベルガモット・ヒノキの天然100%エッセンシャルオイル付き。超音波式で静音なので就寝時にも安心です。',
      comments: [],
    },
    {
      id: 'it_watch',
      title: '【売り切れ】スマートウォッチ 第3世代 チタンバンド付',
      price: 16500,
      category: 'tech',
      condition: '目立った傷や汚れなし',
      shipping: '送料込み（出品者負担）',
      region: '東京都',
      shipDays: '1〜2日で発送',
      seller: 'ガジェット好きケン',
      sellerRate: 4.9,
      sellerDeals: 142,
      emoji: '⌚',
      grad: 'linear-gradient(135deg, #0f172a, #334155, #64748b)',
      likes: 48,
      sold: true,
      createdAt: Date.now() - 1000 * 60 * 960,
      desc: '心拍・睡眠トラッキング対応モデル。純正バンドに加えてチタン風交換ベルトも付属しています。',
      comments: [],
    },
  ];

  // =========================================================================
  // 1. ユーティリティ
  // =========================================================================
  function yen(n) {
    return `¥${Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('ja-JP')}`;
  }

  function timeAgo(ts) {
    const diff = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
    if (diff < 60) return 'たった今';
    if (diff < 3600) return `${Math.floor(diff / 60)}分前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}時間前`;
    return `${Math.floor(diff / 86400)}日前`;
  }

  function resizeImageToDataUrl(file, maxW = 420) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxW / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', 0.78));
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  // 出品者の自動コメント応答（値下げ交渉対応！）
  function generateSellerReply(item, userText) {
    const text = String(userText || '');
    if (/値下げ|値引き|安く|いくら|まけて|割引|円になり|円で即決/.test(text)) {
      const numMatch = text.replace(/,/g, '').match(/(\d{3,6})/);
      const minPrice = Math.max(300, Math.floor((item.price * 0.88) / 100) * 100);
      if (numMatch) {
        const asked = Number(numMatch[1]);
        if (asked >= minPrice && asked < item.price) {
          return {
            text: `コメントありがとうございます！即決いただけるなら ${yen(asked)} までお値下げ可能です。下のボタンから値下げ価格を反映できます！`,
            offerPrice: asked,
          };
        }
        return {
          text: `すみません、${yen(asked)} は少し厳しいのですが、お気持ち程度で ${yen(minPrice)} までならお値下げ可能です！ご検討ください。`,
          offerPrice: minPrice,
        };
      }
      return {
        text: `コメントありがとうございます！フォロー＆即購入いただけるようでしたら ${yen(minPrice)} までお値下げいたします。いかがでしょうか？`,
        offerPrice: minPrice,
      };
    }
    if (/発送|いつ|急ぎ|匿名/.test(text)) {
      return {
        text: `お問い合わせありがとうございます！本日または明日中に匿名配送（メルカリ便風）にて発送可能です。よろしくお願いいたします。`,
      };
    }
    if (/傷|汚れ|状態|付属|動作|サイズ/.test(text)) {
      return {
        text: `ご質問ありがとうございます！出品前に丁寧に検品しており、商品説明の通り良好なコンディションです。ペット・喫煙者なし環境で保管しています。`,
      };
    }
    return {
      text: `コメントありがとうございます！はい、こちらは即購入大歓迎です。ご不明点があればいつでも聞いてくださいね。`,
    };
  }

  // =========================================================================
  // 2. スタイル & 永続ストア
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
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .yfl-header {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yfl-brand {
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
      .yfl-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .yfl-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .yfl-nav-btn {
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
        gap: 4px;
      }
      .yfl-nav-btn:hover { background: var(--hover); color: var(--text); }
      .yfl-nav-btn.is-active {
        background: rgba(239, 68, 68, 0.16);
        color: #f87171;
      }
      [data-theme="light"] .yfl-nav-btn.is-active { color: #dc2626; }
      .yfl-input,
      .yfl-select,
      .yfl-textarea {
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
      .yfl-textarea {
        border-radius: 10px;
        resize: vertical;
        line-height: 1.5;
      }
      .yfl-input:focus,
      .yfl-textarea:focus { border-color: #ef4444; }
      .yfl-btn {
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
      .yfl-btn:hover { background: var(--hover); border-color: var(--border-strong); }
      .yfl-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
      }
      .yfl-btn.is-primary:hover { filter: brightness(1.08); }
      .yfl-btn.is-primary:disabled { opacity: 0.45; cursor: not-allowed; filter: none; }
      .yfl-btn.is-like {
        background: rgba(239, 68, 68, 0.16);
        border-color: #ef4444;
        color: #f87171;
      }
      .yfl-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .yfl-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 26px;
        display: flex;
        flex-direction: column;
        gap: 15px;
      }
      /* ウォレットバナー */
      .yfl-banner {
        border-radius: 14px;
        padding: 13px 16px;
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.16), rgba(249, 115, 22, 0.12));
        border: 1px solid rgba(239, 68, 68, 0.28);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      /* チップ＆フィルタ行 */
      .yfl-filter-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .yfl-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yfl-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .yfl-chip:hover { background: var(--hover); }
      .yfl-chip.is-active {
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fff;
        border-color: transparent;
      }
      /* 商品グリッド */
      .yfl-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 14px;
      }
      .yfl-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        cursor: pointer;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        padding: 8px;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .yfl-card:hover {
        transform: translateY(-2px);
        border-color: rgba(239, 68, 68, 0.55);
      }
      .yfl-thumb {
        position: relative;
        width: 100%;
        aspect-ratio: 1 / 1;
        border-radius: 9px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .yfl-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      /* メルカリ風の左下価格ピル */
      .yfl-price-pill {
        position: absolute;
        left: 0;
        bottom: 8px;
        padding: 3px 10px 3px 8px;
        border-radius: 0 999px 999px 0;
        background: rgba(15, 23, 42, 0.78);
        color: #fff;
        font-size: 13px;
        font-weight: 900;
        backdrop-filter: blur(4px);
      }
      .yfl-like-pill {
        position: absolute;
        right: 7px;
        bottom: 8px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.7);
        color: #fff;
        font-size: 10px;
        font-weight: 800;
      }
      /* 左上斜めSOLDリボン */
      .yfl-sold-ribbon {
        position: absolute;
        left: -30px;
        top: 16px;
        width: 112px;
        text-align: center;
        transform: rotate(-42deg);
        background: #dc2626;
        color: #fff;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.08em;
        padding: 3px 0;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35);
      }
      .yfl-my-tag {
        position: absolute;
        right: 6px;
        top: 6px;
        padding: 2px 6px;
        border-radius: 5px;
        background: rgba(14, 165, 233, 0.88);
        color: #fff;
        font-size: 9.5px;
        font-weight: 900;
      }
      .yfl-card-title {
        font-size: 12px;
        font-weight: 800;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 32px;
      }
      .yfl-card-meta {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: var(--text-muted);
      }
      /* 商品詳細レイアウト */
      .yfl-detail {
        display: grid;
        grid-template-columns: minmax(260px, 370px) minmax(0, 1fr);
        gap: 18px;
        align-items: start;
      }
      @media (max-width: 740px) {
        .yfl-detail { grid-template-columns: 1fr; }
      }
      .yfl-box {
        padding: 13px 15px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .yfl-spec-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
      }
      .yfl-spec-table th,
      .yfl-spec-table td {
        padding: 6px 8px;
        border-bottom: 1px solid var(--border);
        text-align: left;
      }
      .yfl-spec-table th {
        width: 118px;
        color: var(--text-muted);
        font-weight: 700;
      }
      .yfl-comment {
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yfl-comment.is-seller {
        border-color: rgba(239, 68, 68, 0.35);
        background: rgba(239, 68, 68, 0.08);
      }
      /* 出品フォーム */
      .yfl-sell-form {
        max-width: 680px;
        width: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .yfl-sell-form .yfl-input,
      .yfl-sell-form .yfl-select,
      .yfl-sell-form .yfl-textarea {
        border-radius: 9px;
        width: 100%;
      }
      .yfl-upload-zone {
        border: 2px dashed var(--border-strong);
        border-radius: 12px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 14px;
        cursor: pointer;
        background: var(--input-bg);
      }
      .yfl-upload-zone:hover { border-color: #ef4444; }
      /* 取引ステップ */
      .yfl-steps {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .yfl-step {
        padding: 8px;
        border-radius: 9px;
        text-align: center;
        font-size: 11px;
        font-weight: 800;
        border: 1px solid var(--border);
        color: var(--text-muted);
      }
      .yfl-step.is-done {
        background: rgba(16, 185, 129, 0.16);
        border-color: #10b981;
        color: #34d399;
      }
      .yfl-step.is-now {
        background: rgba(239, 68, 68, 0.18);
        border-color: #ef4444;
        color: #f87171;
      }
      /* モーダル */
      .yfl-modal-bg {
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
      .yfl-modal {
        width: 100%;
        max-width: 440px;
        padding: 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .yfl-badge-dot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        border-radius: 999px;
        background: #ef4444;
        color: #fff;
        font-size: 9.5px;
        font-weight: 900;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    if (raw && Array.isArray(raw.items)) {
      return {
        balance: typeof raw.balance === 'number' ? raw.balance : 50000,
        points: typeof raw.points === 'number' ? raw.points : 500,
        likes: Array.isArray(raw.likes) ? raw.likes : ['it_headphone'],
        items: raw.items,
        orders: Array.isArray(raw.orders) ? raw.orders : [],
        notices: Array.isArray(raw.notices) ? raw.notices : [],
      };
    }
    return {
      balance: 50000,
      points: 500,
      likes: ['it_headphone'],
      items: JSON.parse(JSON.stringify(SEED_ITEMS)),
      orders: [],
      notices: [
        { id: 'nt_welcome', text: 'YuiFleaへようこそ！お買い求め用に ¥50,000 と 500pt をプレゼントしました。', at: '今日' },
      ],
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiFlea',
    description: 'メルカリ風のフリマアプリ。出品・画像登録・値下げ交渉コメント・購入＆取引評価・売上金管理に対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    accent: 'linear-gradient(135deg, #ef4444, #f97316)',
    width: 980,
    height: 650,
    minWidth: 620,
    minHeight: 460,
    order: 470,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let tab = 'home'; // 'home' | 'detail' | 'sell' | 'mypage' | 'order'
      let activeCat = 'all';
      let sortBy = 'new'; // 'new' | 'low' | 'high' | 'likes'
      let onlyOnSale = false;
      let searchQ = '';
      let currentItemId = null;
      let currentOrderId = null;
      let mySubTab = 'orders'; // 'orders' | 'likes' | 'selling' | 'notices'
      let pendingTimers = [];

      const persist = () => {
        try {
          OS.storage.set(STORAGE_KEY, store);
        } catch {
          OS.notify('保存容量がいっぱいです', '画像付き出品を減らしてみてください', { silent: true });
        }
      };

      const addNotice = (text) => {
        store.notices.unshift({ id: `nt_${Date.now().toString(36)}`, text, at: 'たった今' });
        if (store.notices.length > 25) store.notices.length = 25;
        persist();
      };

      const schedule = (fn, ms) => {
        const id = setTimeout(() => {
          pendingTimers = pendingTimers.filter((t) => t !== id);
          fn();
        }, ms);
        pendingTimers.push(id);
      };

      body.innerHTML = `
        <div class="yfl-app" tabindex="0">
          <header class="yfl-header">
            <button type="button" class="yfl-brand" id="yfl-logo">
              <span class="yfl-brand-mark">YuiFlea</span>
              <span style="font-size:12px;font-weight:800;color:var(--text-muted)">フリマ</span>
            </button>

            <nav class="yfl-nav" id="yfl-nav">
              <button type="button" class="yfl-nav-btn is-active" data-tab="home">ホーム</button>
              <button type="button" class="yfl-nav-btn" data-tab="mypage">マイページ <span class="yfl-badge-dot" id="yfl-order-badge" hidden>0</span></button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <input type="text" class="yfl-input" id="yfl-q" placeholder="なにをお探しですか？" style="width:175px" />
              <button type="button" class="yfl-btn is-primary" id="yfl-go-sell">📷 出品する</button>
            </div>
          </header>

          <main class="yfl-main" id="yfl-main"></main>
          <div class="yfl-modal-bg" id="yfl-modal-bg" hidden></div>
        </div>
      `;

      const mainEl = body.querySelector('#yfl-main');
      const modalBg = body.querySelector('#yfl-modal-bg');
      const qInput = body.querySelector('#yfl-q');
      const orderBadge = body.querySelector('#yfl-order-badge');

      function updateNav() {
        body.querySelectorAll('#yfl-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
        const activeOrders = store.orders.filter((o) => o.status !== 'completed').length;
        orderBadge.hidden = activeOrders === 0;
        orderBadge.textContent = String(activeOrders);
      }

      function findItem(id) {
        return store.items.find((it) => it.id === id) || null;
      }

      function toggleLike(itemId) {
        const it = findItem(itemId);
        if (!it) return false;
        const idx = store.likes.indexOf(itemId);
        if (idx >= 0) {
          store.likes.splice(idx, 1);
          it.likes = Math.max(0, (it.likes || 1) - 1);
        } else {
          store.likes.unshift(itemId);
          it.likes = (it.likes || 0) + 1;
        }
        persist();
        return idx < 0;
      }

      function renderItemCard(it) {
        const liked = store.likes.includes(it.id);
        return `
          <article class="yfl-card" data-open-item="${esc(it.id)}">
            <div class="yfl-thumb" style="background:${it.grad || 'linear-gradient(135deg,#1e293b,#475569)'}">
              ${
                it.imageUrl
                  ? `<img src="${esc(it.imageUrl)}" alt="" loading="lazy" />`
                  : `<span style="font-size:48px;filter:drop-shadow(0 8px 16px rgba(0,0,0,0.35))">${it.emoji || '📦'}</span>`
              }
              ${it.sold ? '<span class="yfl-sold-ribbon">SOLD</span>' : ''}
              ${it.isMine ? '<span class="yfl-my-tag">出品中</span>' : ''}
              <span class="yfl-price-pill yfl-mono">${yen(it.price)}</span>
              <span class="yfl-like-pill">${liked ? '❤' : '♡'} ${it.likes || 0}</span>
            </div>
            <div class="yfl-card-title">${esc(it.title)}</div>
            <div class="yfl-card-meta">
              <span>${esc(it.condition)}</span>
              <span>${timeAgo(it.createdAt)}</span>
            </div>
          </article>
        `;
      }

      // ===== 1. ホーム（商品一覧） =====
      function renderHome() {
        tab = 'home';
        updateNav();

        const q = searchQ.trim().toLowerCase();
        let list = [...store.items];
        if (activeCat !== 'all') list = list.filter((it) => it.category === activeCat);
        if (onlyOnSale) list = list.filter((it) => !it.sold);
        if (q) {
          list = list.filter(
            (it) =>
              it.title.toLowerCase().includes(q) ||
              (it.desc || '').toLowerCase().includes(q) ||
              (it.seller || '').toLowerCase().includes(q)
          );
        }

        if (sortBy === 'low') list.sort((a, b) => a.price - b.price);
        else if (sortBy === 'high') list.sort((a, b) => b.price - a.price);
        else if (sortBy === 'likes') list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        mainEl.innerHTML = `
          <section class="yfl-banner">
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
              <div>
                <div style="font-size:10.5px;color:var(--text-muted);font-weight:800">売上金・YuiPay残高</div>
                <div class="yfl-mono" style="font-size:20px;font-weight:900">${yen(store.balance)} <span style="font-size:11.5px;color:#f97316;font-weight:800">＋ ${store.points.toLocaleString()}pt</span></div>
              </div>
              <button type="button" class="yfl-btn" id="yfl-quick-charge">＋ 1万円チャージ</button>
            </div>
            <div style="font-size:11px;color:var(--text-muted)">
              コメント欄で「値下げできますか？」と送ると出品者と価格交渉できます💬
            </div>
          </section>

          <section class="yfl-filter-row">
            <div class="yfl-chips" id="yfl-cats">
              ${CATEGORIES.map(
                (c) => `<button type="button" class="yfl-chip${activeCat === c.id ? ' is-active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`
              ).join('')}
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;cursor:pointer">
                <input type="checkbox" id="yfl-onsale" ${onlyOnSale ? 'checked' : ''} /> 販売中のみ
              </label>
              <select class="yfl-select" id="yfl-sort">
                <option value="new"${sortBy === 'new' ? ' selected' : ''}>新しい順</option>
                <option value="low"${sortBy === 'low' ? ' selected' : ''}>価格の安い順</option>
                <option value="high"${sortBy === 'high' ? ' selected' : ''}>価格の高い順</option>
                <option value="likes"${sortBy === 'likes' ? ' selected' : ''}>いいね！順</option>
              </select>
            </div>
          </section>

          <section>
            ${
              list.length
                ? `<div class="yfl-grid">${list.map((it) => renderItemCard(it)).join('')}</div>`
                : '<div style="padding:46px;text-align:center;color:var(--text-muted)">条件に一致する商品がありませんでした。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#yfl-quick-charge')?.addEventListener('click', () => {
          store.balance += 10000;
          persist();
          OS.notify('残高をチャージしました', '+¥10,000', { silent: true });
          renderHome();
        });
        mainEl.querySelector('#yfl-cats')?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-cat]');
          if (!btn) return;
          activeCat = btn.dataset.cat;
          renderHome();
        });
        mainEl.querySelector('#yfl-onsale')?.addEventListener('change', (e) => {
          onlyOnSale = e.target.checked;
          renderHome();
        });
        mainEl.querySelector('#yfl-sort')?.addEventListener('change', (e) => {
          sortBy = e.target.value;
          renderHome();
        });
      }

      // ===== 2. 商品詳細画面 =====
      function openDetail(itemId) {
        const it = findItem(itemId);
        if (!it) return renderHome();
        currentItemId = itemId;
        tab = 'detail';
        updateNav();

        const liked = store.likes.includes(it.id);
        const catLabel = CATEGORIES.find((c) => c.id === it.category)?.label || 'その他';
        const relatedOrder = store.orders.find((o) => o.itemId === it.id);

        mainEl.innerHTML = `
          <div>
            <button type="button" class="yfl-btn" id="yfl-back-home">← 商品一覧へ戻る</button>
          </div>

          <div class="yfl-detail">
            <div style="display:flex;flex-direction:column;gap:10px">
              <div class="yfl-thumb" style="border-radius:14px;background:${it.grad || 'linear-gradient(135deg,#1e293b,#475569)'};box-shadow:0 10px 26px rgba(0,0,0,0.28)">
                ${
                  it.imageUrl
                    ? `<img src="${esc(it.imageUrl)}" alt="" />`
                    : `<span style="font-size:96px;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.38))">${it.emoji || '📦'}</span>`
                }
                ${it.sold ? '<span class="yfl-sold-ribbon" style="font-size:14px;width:140px;left:-34px;top:24px">SOLD</span>' : ''}
              </div>

              <div class="yfl-box">
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <div>
                    <div style="font-size:10.5px;color:var(--text-muted);font-weight:700">出品者</div>
                    <strong style="font-size:13px">${esc(it.seller)} ${it.isMine ? '(あなた)' : ''}</strong>
                  </div>
                  <div style="text-align:right">
                    <div style="color:#f59e0b;font-weight:900">★★★★★ ${it.sellerRate || 5.0}</div>
                    <div style="font-size:10px;color:var(--text-muted)">取引実績 ${it.sellerDeals || 1}件</div>
                  </div>
                </div>
                <div style="font-size:10.5px;color:#10b981;font-weight:800">✔ スピード発送バッジ獲得 ・ 匿名配送対応</div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px">
              <div class="yfl-box">
                <h2 style="margin:0;font-size:17px;font-weight:900;line-height:1.35">${esc(it.title)}</h2>
                <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
                  <span class="yfl-mono" style="font-size:26px;font-weight:900;color:#f87171">${yen(it.price)}</span>
                  <span style="font-size:11px;color:var(--text-muted)">(税込) ${esc(it.shipping || '送料込み')}</span>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                  ${
                    it.sold
                      ? relatedOrder
                        ? `<button type="button" class="yfl-btn is-primary" id="yfl-go-order">📦 取引画面を開く</button>`
                        : `<button type="button" class="yfl-btn is-primary" disabled>売り切れました</button>`
                      : it.isMine
                      ? `
                        <button type="button" class="yfl-btn is-primary" id="yfl-sim-buy">⚡ 購入者をシミュレート（売る）</button>
                        <button type="button" class="yfl-btn" id="yfl-del-item" style="color:#f87171">🗑 出品を取り消す</button>
                      `
                      : `<button type="button" class="yfl-btn is-primary" id="yfl-buy-now" style="flex:1;padding:9px 16px;font-size:13px">購入手続きへ</button>`
                  }
                  <button type="button" class="yfl-btn${liked ? ' is-like' : ''}" id="yfl-toggle-like">${liked ? '❤' : '♡'} いいね ${it.likes || 0}</button>
                </div>
              </div>

              <div class="yfl-box">
                <strong style="font-size:13px">商品の説明</strong>
                <div style="line-height:1.65;white-space:pre-wrap">${esc(it.desc)}</div>
                <table class="yfl-spec-table" style="margin-top:4px">
                  <tr><th>カテゴリー</th><td>${esc(catLabel)}</td></tr>
                  <tr><th>商品の状態</th><td>${esc(it.condition)}</td></tr>
                  <tr><th>配送料の負担</th><td>${esc(it.shipping || '送料込み（出品者負担）')}</td></tr>
                  <tr><th>発送元の地域</th><td>${esc(it.region || '東京都')}</td></tr>
                  <tr><th>発送までの日数</th><td>${esc(it.shipDays || '1〜2日で発送')}</td></tr>
                </table>
              </div>

              <div class="yfl-box">
                <strong style="font-size:13px">コメント（${(it.comments || []).length}）</strong>
                <div style="display:flex;flex-direction:column;gap:7px">
                  ${
                    (it.comments || []).length
                      ? it.comments
                          .map(
                            (cm) => `
                        <div class="yfl-comment${cm.isSeller ? ' is-seller' : ''}">
                          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted)">
                            <strong>${esc(cm.user)}${cm.isSeller ? '（出品者）' : ''}</strong>
                            <span>${esc(cm.at)}</span>
                          </div>
                          <div style="line-height:1.5">${esc(cm.text)}</div>
                          ${
                            cm.offerPrice && !it.sold && cm.offerPrice < it.price
                              ? `<div><button type="button" class="yfl-btn is-primary" data-accept-offer="${cm.offerPrice}" style="margin-top:4px">✨ ${yen(
                                  cm.offerPrice
                                )} に値下げを反映する</button></div>`
                              : ''
                          }
                        </div>
                      `
                          )
                          .join('')
                      : '<div style="font-size:11px;color:var(--text-muted)">まだコメントはありません。「少しお値下げ可能でしょうか？」など気軽に質問してみましょう。</div>'
                  }
                </div>
                ${
                  !it.sold
                    ? `
                  <div style="display:flex;gap:6px;margin-top:4px">
                    <input type="text" class="yfl-input" id="yfl-cm-in" placeholder="出品者へコメント（値下げ交渉もOK）..." style="flex:1" />
                    <button type="button" class="yfl-btn is-primary" id="yfl-cm-send">送信</button>
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          </div>
        `;

        mainEl.scrollTop = 0;

        mainEl.querySelector('#yfl-back-home')?.addEventListener('click', renderHome);

        mainEl.querySelector('#yfl-toggle-like')?.addEventListener('click', () => {
          toggleLike(it.id);
          openDetail(it.id);
        });

        mainEl.querySelector('#yfl-buy-now')?.addEventListener('click', () => openCheckoutModal(it));
        mainEl.querySelector('#yfl-go-order')?.addEventListener('click', () => {
          if (relatedOrder) openOrderView(relatedOrder.id);
        });

        mainEl.querySelector('#yfl-del-item')?.addEventListener('click', () => {
          if (!window.confirm(`「${it.title}」の出品を取り消しますか？`)) return;
          store.items = store.items.filter((x) => x.id !== it.id);
          persist();
          OS.notify('出品を取り消しました', it.title, { silent: true });
          renderHome();
        });

        mainEl.querySelector('#yfl-sim-buy')?.addEventListener('click', () => {
          it.sold = true;
          const fee = Math.floor(it.price * 0.1);
          const profit = Math.max(0, it.price - fee);
          store.balance += profit;
          addNotice(`🎉 あなたの出品「${it.title}」が購入されました！販売利益 ${yen(profit)} が売上金に加算されました。`);
          persist();
          OS.notify('商品が売れました！', `販売利益 +${yen(profit)}（手数料10%差引済）`);
          openDetail(it.id);
        });

        // 値下げオファー反映
        mainEl.querySelectorAll('[data-accept-offer]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const newPrice = Number(btn.dataset.acceptOffer);
            if (!newPrice || it.sold) return;
            it.price = newPrice;
            it.comments.push({
              id: `c_${Date.now().toString(36)}`,
              user: it.seller,
              text: `${yen(newPrice)} に価格変更いたしました！よろしくお願いいたします。`,
              isSeller: true,
              at: 'たった今',
            });
            persist();
            OS.notify('価格が変更されました', `${yen(newPrice)} になりました！`, { silent: true });
            openDetail(it.id);
          });
        });

        // コメント送信
        const sendComment = () => {
          const inp = mainEl.querySelector('#yfl-cm-in');
          const txt = inp?.value.trim();
          if (!txt) return;
          if (!Array.isArray(it.comments)) it.comments = [];
          it.comments.push({
            id: `c_${Date.now().toString(36)}`,
            user: it.isMine ? it.seller : 'あなた',
            text: txt,
            isSeller: Boolean(it.isMine),
            at: 'たった今',
          });
          persist();
          openDetail(it.id);

          // 他人の出品なら0.7秒後に自動返信
          if (!it.isMine && !it.sold) {
            schedule(() => {
              const reply = generateSellerReply(it, txt);
              it.comments.push({
                id: `cr_${Date.now().toString(36)}`,
                user: it.seller,
                text: reply.text,
                offerPrice: reply.offerPrice,
                isSeller: true,
                at: 'たった今',
              });
              persist();
              OS.notify(`${it.seller}さんから返信が届きました`, reply.text.slice(0, 36), { silent: true });
              if (tab === 'detail' && currentItemId === it.id) openDetail(it.id);
            }, 750);
          }
        };

        mainEl.querySelector('#yfl-cm-send')?.addEventListener('click', sendComment);
        mainEl.querySelector('#yfl-cm-in')?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') sendComment();
        });
      }

      // ===== 3. 購入確認モーダル =====
      function openCheckoutModal(it) {
        let usePoints = Math.min(store.points, it.price);

        const renderModal = () => {
          const payTotal = Math.max(0, it.price - usePoints);
          const enough = store.balance >= payTotal;
          modalBg.hidden = false;
          modalBg.innerHTML = `
            <div class="yfl-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14.5px">🛒 購入手続きの確認</strong>
                <button type="button" class="yfl-btn" id="yfl-ck-close" style="padding:2px 8px">✕</button>
              </div>
              <div style="display:flex;gap:10px;align-items:center;padding:8px;border-radius:10px;background:var(--input-bg)">
                <div style="width:48px;height:48px;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:${it.grad};flex-shrink:0">
                  ${it.imageUrl ? `<img src="${esc(it.imageUrl)}" style="width:100%;height:100%;object-fit:cover" />` : `<span style="font-size:24px">${it.emoji || '📦'}</span>`}
                </div>
                <div style="min-width:0">
                  <div style="font-weight:800;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.title)}</div>
                  <div class="yfl-mono" style="font-weight:900;color:#f87171">${yen(it.price)}</div>
                </div>
              </div>

              <label style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;cursor:pointer">
                <span><input type="checkbox" id="yfl-use-pt" ${usePoints > 0 ? 'checked' : ''} ${store.points <= 0 ? 'disabled' : ''} /> ポイントを使う（所持 ${store.points}pt）</span>
                <span class="yfl-mono" style="color:#f97316">-${usePoints}pt</span>
              </label>

              <div style="font-size:11.5px;display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--border);padding-top:8px">
                <div style="display:flex;justify-content:space-between"><span>配送方法</span><strong>らくらく匿名配送（送料無料）</strong></div>
                <div style="display:flex;justify-content:space-between"><span>支払い方法</span><strong>YuiPay残高（${yen(store.balance)}）</strong></div>
                <div style="display:flex;justify-content:space-between;font-size:14px;margin-top:4px">
                  <strong>お支払い金額</strong>
                  <strong class="yfl-mono" style="color:#f87171">${yen(payTotal)}</strong>
                </div>
              </div>

              ${!enough ? `<div style="color:#f87171;font-size:11px">残高が不足しています。下のボタンからチャージできます。</div>` : ''}

              <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:4px">
                <button type="button" class="yfl-btn" id="yfl-ck-cancel">キャンセル</button>
                ${
                  !enough
                    ? `<button type="button" class="yfl-btn" id="yfl-ck-charge">＋ 2万円チャージ</button>`
                    : `<button type="button" class="yfl-btn is-primary" id="yfl-ck-buy">購入を確定する</button>`
                }
              </div>
            </div>
          `;

          modalBg.querySelector('#yfl-ck-close')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#yfl-ck-cancel')?.addEventListener('click', () => { modalBg.hidden = true; });
          modalBg.querySelector('#yfl-use-pt')?.addEventListener('change', (e) => {
            usePoints = e.target.checked ? Math.min(store.points, it.price) : 0;
            renderModal();
          });
          modalBg.querySelector('#yfl-ck-charge')?.addEventListener('click', () => {
            store.balance += 20000;
            persist();
            renderModal();
          });
          modalBg.querySelector('#yfl-ck-buy')?.addEventListener('click', () => {
            if (it.sold) return;
            store.balance -= payTotal;
            store.points -= usePoints;
            // 購入特典ポイント 1%付与
            const rewardPt = Math.max(10, Math.floor(it.price * 0.01));
            store.points += rewardPt;
            it.sold = true;

            const orderId = `ord_${Date.now().toString(36)}`;
            const order = {
              id: orderId,
              itemId: it.id,
              title: it.title,
              price: it.price,
              seller: it.seller,
              emoji: it.emoji,
              grad: it.grad,
              imageUrl: it.imageUrl || '',
              status: 'waiting_ship', // 'waiting_ship' -> 'shipped' -> 'completed'
              createdAt: Date.now(),
              messages: [
                { user: 'システム', text: `購入が完了しました！（特典 ${rewardPt}pt 獲得）出品者の発送をお待ちください。`, at: 'たった今' },
              ],
            };
            store.orders.unshift(order);
            addNotice(`「${it.title}」を購入しました。取引画面で発送状況を確認できます。`);
            persist();
            modalBg.hidden = true;
            OS.notify('購入が完了しました！', it.title);
            openOrderView(orderId);

            // 3.5秒後に出品者が自動発送してくれる演出
            schedule(() => {
              const target = store.orders.find((o) => o.id === orderId);
              if (!target || target.status !== 'waiting_ship') return;
              target.status = 'shipped';
              target.messages.push({
                user: target.seller,
                text: 'ご購入ありがとうございます！先ほど匿名配送にて発送いたしました。到着まで今しばらくお待ちください📦',
                at: 'たった今',
              });
              addNotice(`📦 ${target.seller}さんが「${target.title}」を発送しました！`);
              persist();
              OS.notify('商品が発送されました！', target.title, { silent: true });
              updateNav();
              if (tab === 'order' && currentOrderId === orderId) openOrderView(orderId);
            }, 3500);
          });
        };

        renderModal();
      }

      // ===== 4. 取引画面 =====
      function openOrderView(orderId) {
        const ord = store.orders.find((o) => o.id === orderId);
        if (!ord) return renderMyPage();
        currentOrderId = orderId;
        tab = 'order';
        updateNav();

        const s1 = ord.status === 'waiting_ship' ? 'is-now' : 'is-done';
        const s2 = ord.status === 'shipped' ? 'is-now' : ord.status === 'completed' ? 'is-done' : '';
        const s3 = ord.status === 'completed' ? 'is-done' : '';

        mainEl.innerHTML = `
          <div>
            <button type="button" class="yfl-btn" id="yfl-ord-back">← マイページへ戻る</button>
          </div>

          <div class="yfl-box" style="max-width:680px;width:100%;margin:0 auto">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
              <strong style="font-size:15px">📦 取引画面</strong>
              <span style="font-size:11px;color:var(--text-muted)">取引ID: ${esc(ord.id)}</span>
            </div>

            <div class="yfl-steps">
              <div class="yfl-step ${s1}">1. 発送待ち</div>
              <div class="yfl-step ${s2}">2. 発送済み・受取確認</div>
              <div class="yfl-step ${s3}">3. 取引完了</div>
            </div>

            <div style="display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:var(--input-bg)">
              <div style="width:54px;height:54px;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:${ord.grad};flex-shrink:0">
                ${ord.imageUrl ? `<img src="${esc(ord.imageUrl)}" style="width:100%;height:100%;object-fit:cover" />` : `<span style="font-size:28px">${ord.emoji || '📦'}</span>`}
              </div>
              <div>
                <div style="font-weight:800">${esc(ord.title)}</div>
                <div style="font-size:11px;color:var(--text-muted)">出品者：${esc(ord.seller)} ・ ${yen(ord.price)}</div>
              </div>
            </div>

            ${
              ord.status === 'waiting_ship'
                ? `<div style="padding:10px;border-radius:9px;background:rgba(249,115,22,0.12);font-size:11.5px">⏳ 出品者が発送準備をしています（数秒で発送通知が届きます）</div>`
                : ord.status === 'shipped'
                ? `
                  <div style="padding:12px;border-radius:10px;border:1px solid rgba(16,185,129,0.4);background:rgba(16,185,129,0.1);display:flex;flex-direction:column;gap:8px">
                    <strong style="font-size:12.5px">商品が届いたら受取評価をしてください</strong>
                    <div style="display:flex;gap:8px;flex-wrap:wrap">
                      <button type="button" class="yfl-btn is-primary" id="yfl-rate-good">😊 良かった（受取評価して完了）</button>
                    </div>
                  </div>
                `
                : `<div style="padding:10px;border-radius:9px;background:rgba(16,185,129,0.14);color:#34d399;font-weight:800">✔ この取引は完了しました。ご利用ありがとうございました！</div>`
            }

            <strong style="font-size:12.5px;margin-top:4px">取引メッセージ</strong>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${ord.messages
                .map(
                  (m) => `
                <div class="yfl-comment">
                  <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-muted)">
                    <strong>${esc(m.user)}</strong><span>${esc(m.at)}</span>
                  </div>
                  <div>${esc(m.text)}</div>
                </div>
              `
                )
                .join('')}
            </div>

            ${
              ord.status !== 'completed'
                ? `
              <div style="display:flex;gap:6px">
                <input type="text" class="yfl-input" id="yfl-ord-msg" placeholder="取引メッセージを入力..." style="flex:1" />
                <button type="button" class="yfl-btn is-primary" id="yfl-ord-send">送信</button>
              </div>
            `
                : ''
            }
          </div>
        `;

        mainEl.querySelector('#yfl-ord-back')?.addEventListener('click', renderMyPage);
        mainEl.querySelector('#yfl-rate-good')?.addEventListener('click', () => {
          ord.status = 'completed';
          ord.messages.push({ user: 'あなた', text: '無事に届きました！丁寧な梱包ありがとうございます。', at: 'たった今' });
          ord.messages.push({ user: ord.seller, text: 'この度は気持ちの良いお取引をありがとうございました！また機会がありましたらよろしくお願いいたします。', at: 'たった今' });
          addNotice(`✔ 「${ord.title}」の取引が完了しました！`);
          persist();
          OS.notify('取引が完了しました！', ord.title, { silent: true });
          openOrderView(ord.id);
        });
        mainEl.querySelector('#yfl-ord-send')?.addEventListener('click', () => {
          const val = mainEl.querySelector('#yfl-ord-msg')?.value.trim();
          if (!val) return;
          ord.messages.push({ user: 'あなた', text: val, at: 'たった今' });
          persist();
          openOrderView(ord.id);
        });
      }

      // ===== 5. 出品フォーム画面 =====
      function renderSell() {
        tab = 'sell';
        updateNav();
        let uploadedImg = '';

        mainEl.innerHTML = `
          <div class="yfl-sell-form">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:16px">📷 商品の出品</strong>
              <button type="button" class="yfl-btn" id="yfl-sell-cancel">← 戻る</button>
            </div>

            <div class="yfl-box">
              <strong style="font-size:12.5px">出品画像（任意・未選択時はアイコン表示）</strong>
              <input type="file" id="yfl-sell-file" accept="image/*" hidden />
              <div class="yfl-upload-zone" id="yfl-upload-zone">
                <div id="yfl-sell-preview" style="width:68px;height:68px;border-radius:10px;background:linear-gradient(135deg,#ef4444,#f97316);display:flex;align-items:center;justify-content:center;font-size:30px;overflow:hidden;flex-shrink:0">📦</div>
                <div>
                  <div style="font-weight:800">クリックして写真を選択</div>
                  <div style="font-size:10.5px;color:var(--text-muted)">JPG / PNG / WebP（自動軽量化されます）</div>
                </div>
              </div>

              <label style="font-weight:800;font-size:11.5px">商品名</label>
              <input type="text" class="yfl-input" id="yfl-s-title" placeholder="例：【美品】Bluetoothスピーカー 防水" maxlength="60" />

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div>
                  <label style="font-weight:800;font-size:11.5px">カテゴリー</label>
                  <select class="yfl-select" id="yfl-s-cat">
                    ${CATEGORIES.filter((c) => c.id !== 'all')
                      .map((c) => `<option value="${c.id}">${esc(c.label)}</option>`)
                      .join('')}
                  </select>
                </div>
                <div>
                  <label style="font-weight:800;font-size:11.5px">商品の状態</label>
                  <select class="yfl-select" id="yfl-s-cond">
                    ${CONDITIONS.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div>
                  <label style="font-weight:800;font-size:11.5px">発送元の地域</label>
                  <input type="text" class="yfl-input" id="yfl-s-region" value="千葉県" maxlength="16" />
                </div>
                <div>
                  <label style="font-weight:800;font-size:11.5px">発送までの日数</label>
                  <select class="yfl-select" id="yfl-s-days">
                    ${SHIPPING_DAYS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <label style="font-weight:800;font-size:11.5px">商品の説明</label>
              <textarea class="yfl-textarea" id="yfl-s-desc" rows="4" placeholder="色、サイズ、使用回数、注意点などを記入しましょう"></textarea>

              <label style="font-weight:800;font-size:11.5px">販売価格（¥300〜¥999,999）</label>
              <input type="number" class="yfl-input yfl-mono" id="yfl-s-price" min="300" max="999999" value="2800" />

              <div style="padding:10px 12px;border-radius:10px;background:var(--input-bg);display:flex;flex-direction:column;gap:4px;font-size:11.5px">
                <div style="display:flex;justify-content:space-between"><span>販売手数料（10%）</span><span class="yfl-mono" id="yfl-s-fee">¥280</span></div>
                <div style="display:flex;justify-content:space-between;font-size:13.5px"><strong>販売利益</strong><strong class="yfl-mono" id="yfl-s-profit" style="color:#10b981">¥2,520</strong></div>
              </div>

              <button type="button" class="yfl-btn is-primary" id="yfl-s-submit" style="padding:10px;font-size:13px">出品する</button>
            </div>
          </div>
        `;

        const fileEl = mainEl.querySelector('#yfl-sell-file');
        const previewEl = mainEl.querySelector('#yfl-sell-preview');
        const priceEl = mainEl.querySelector('#yfl-s-price');
        const feeEl = mainEl.querySelector('#yfl-s-fee');
        const profitEl = mainEl.querySelector('#yfl-s-profit');

        const syncProfit = () => {
          const p = Math.max(0, Number(priceEl.value) || 0);
          const fee = Math.floor(p * 0.1);
          feeEl.textContent = yen(fee);
          profitEl.textContent = yen(Math.max(0, p - fee));
        };
        priceEl.addEventListener('input', syncProfit);

        mainEl.querySelector('#yfl-sell-cancel')?.addEventListener('click', renderHome);
        mainEl.querySelector('#yfl-upload-zone')?.addEventListener('click', () => fileEl.click());

        fileEl.addEventListener('change', async (e) => {
          const f = e.target.files?.[0];
          fileEl.value = '';
          if (!f) return;
          try {
            uploadedImg = await resizeImageToDataUrl(f, 420);
            previewEl.innerHTML = `<img src="${uploadedImg}" style="width:100%;height:100%;object-fit:cover" />`;
          } catch {
            OS.notify('画像の読み込みに失敗しました', '', { silent: true });
          }
        });

        mainEl.querySelector('#yfl-s-submit')?.addEventListener('click', () => {
          const title = mainEl.querySelector('#yfl-s-title').value.trim();
          const price = Math.floor(Number(priceEl.value) || 0);
          const category = mainEl.querySelector('#yfl-s-cat').value;
          const condition = mainEl.querySelector('#yfl-s-cond').value;
          const region = mainEl.querySelector('#yfl-s-region').value.trim() || '東京都';
          const shipDays = mainEl.querySelector('#yfl-s-days').value;
          const desc = mainEl.querySelector('#yfl-s-desc').value.trim() || '即購入歓迎です！丁寧に梱包して発送いたします。';

          if (!title) {
            OS.notify('商品名を入力してください', '', { silent: true });
            return;
          }
          if (price < 300) {
            OS.notify('価格は300円以上に設定してください', '', { silent: true });
            return;
          }

          const catEmojis = { tech: '📱', fashion: '👕', game: '🎮', hobby: '🎁', interior: '🪴', daily: '🧴' };
          const newItem = {
            id: `it_u_${Date.now().toString(36)}`,
            title,
            price,
            category,
            condition,
            shipping: '送料込み（出品者負担）',
            region,
            shipDays,
            seller: 'あなた',
            sellerRate: 5.0,
            sellerDeals: 12,
            isMine: true,
            emoji: catEmojis[category] || '📦',
            imageUrl: uploadedImg,
            grad: 'linear-gradient(135deg, #0f172a, #ef4444, #f97316)',
            likes: 0,
            sold: false,
            createdAt: Date.now(),
            desc,
            comments: [],
          };

          store.items.unshift(newItem);
          addNotice(`📷 「${title}」（${yen(price)}）を出品しました！`);
          persist();
          OS.notify('出品が完了しました！', title);
          openDetail(newItem.id);
        });
      }

      // ===== 6. マイページ =====
      function renderMyPage() {
        tab = 'mypage';
        updateNav();

        const likedItems = store.likes.map((id) => findItem(id)).filter(Boolean);
        const mySelling = store.items.filter((it) => it.isMine);

        let subHtml = '';
        if (mySubTab === 'orders') {
          subHtml = store.orders.length
            ? `<div style="display:flex;flex-direction:column;gap:8px">${store.orders
                .map((o) => {
                  const stLabel = o.status === 'waiting_ship' ? '発送待ち' : o.status === 'shipped' ? '受取評価待ち' : '取引完了';
                  const stCol = o.status === 'completed' ? '#34d399' : '#f97316';
                  return `
                    <div class="yfl-box" data-open-order="${esc(o.id)}" style="flex-direction:row;align-items:center;justify-content:space-between;cursor:pointer">
                      <div style="display:flex;gap:10px;align-items:center">
                        <div style="width:44px;height:44px;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:${o.grad}">
                          ${o.imageUrl ? `<img src="${esc(o.imageUrl)}" style="width:100%;height:100%;object-fit:cover" />` : `<span style="font-size:22px">${o.emoji || '📦'}</span>`}
                        </div>
                        <div>
                          <div style="font-weight:800">${esc(o.title)}</div>
                          <div style="font-size:10.5px;color:var(--text-muted)">${yen(o.price)} ・ ${esc(o.seller)}</div>
                        </div>
                      </div>
                      <span style="font-size:11px;font-weight:900;color:${stCol}">${stLabel} ▸</span>
                    </div>
                  `;
                })
                .join('')}</div>`
            : '<div style="padding:36px;text-align:center;color:var(--text-muted)">購入した商品はまだありません。</div>';
        } else if (mySubTab === 'likes') {
          subHtml = likedItems.length
            ? `<div class="yfl-grid">${likedItems.map((it) => renderItemCard(it)).join('')}</div>`
            : '<div style="padding:36px;text-align:center;color:var(--text-muted)">いいね！した商品はここに表示されます。</div>';
        } else if (mySubTab === 'selling') {
          subHtml = mySelling.length
            ? `<div class="yfl-grid">${mySelling.map((it) => renderItemCard(it)).join('')}</div>`
            : '<div style="padding:36px;text-align:center;color:var(--text-muted)">出品した商品はまだありません。右上の「📷 出品する」から出品してみましょう。</div>';
        } else {
          subHtml = store.notices.length
            ? `<div style="display:flex;flex-direction:column;gap:7px">${store.notices
                .map(
                  (n) => `
                <div class="yfl-comment">
                  <div style="font-size:11.5px;line-height:1.5">${esc(n.text)}</div>
                  <div style="font-size:10px;color:var(--text-muted)">${esc(n.at)}</div>
                </div>
              `
                )
                .join('')}</div>`
            : '<div style="padding:36px;text-align:center;color:var(--text-muted)">お知らせはありません。</div>';
        }

        mainEl.innerHTML = `
          <section class="yfl-banner">
            <div>
              <div style="font-size:15px;font-weight:900">👤 あなたのマイページ</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px">評価：★★★★★ 5.0 ｜ 出品 ${mySelling.length}件 ｜ 購入 ${store.orders.length}件</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <div style="text-align:right">
                <div style="font-size:10px;color:var(--text-muted)">売上金・残高</div>
                <div class="yfl-mono" style="font-size:18px;font-weight:900">${yen(store.balance)} <span style="font-size:11px;color:#f97316">/ ${store.points}pt</span></div>
              </div>
              <button type="button" class="yfl-btn" id="yfl-mp-charge">＋ チャージ</button>
            </div>
          </section>

          <div class="yfl-chips" id="yfl-mp-tabs">
            <button type="button" class="yfl-chip${mySubTab === 'orders' ? ' is-active' : ''}" data-sub="orders">購入した商品（${store.orders.length}）</button>
            <button type="button" class="yfl-chip${mySubTab === 'likes' ? ' is-active' : ''}" data-sub="likes">いいね！一覧（${likedItems.length}）</button>
            <button type="button" class="yfl-chip${mySubTab === 'selling' ? ' is-active' : ''}" data-sub="selling">出品した商品（${mySelling.length}）</button>
            <button type="button" class="yfl-chip${mySubTab === 'notices' ? ' is-active' : ''}" data-sub="notices">お知らせ（${store.notices.length}）</button>
          </div>

          <section>${subHtml}</section>
        `;

        mainEl.querySelector('#yfl-mp-charge')?.addEventListener('click', () => {
          store.balance += 10000;
          persist();
          OS.notify('残高をチャージしました', '+¥10,000', { silent: true });
          renderMyPage();
        });
        mainEl.querySelector('#yfl-mp-tabs')?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-sub]');
          if (!btn) return;
          mySubTab = btn.dataset.sub;
          renderMyPage();
        });
      }

      // ===== 共通イベント =====
      body.querySelector('#yfl-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        renderHome();
      });
      body.querySelector('#yfl-nav').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        if (btn.dataset.tab === 'home') renderHome();
        else if (btn.dataset.tab === 'mypage') renderMyPage();
      });
      body.querySelector('#yfl-go-sell').addEventListener('click', renderSell);

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        renderHome();
      });

      mainEl.addEventListener('click', (e) => {
        const itemCard = e.target.closest('[data-open-item]');
        if (itemCard) {
          openDetail(itemCard.dataset.openItem);
          return;
        }
        const ordCard = e.target.closest('[data-open-order]');
        if (ordCard) {
          openOrderView(ordCard.dataset.openOrder);
        }
      });

      ctx.onClose(() => {
        pendingTimers.forEach((id) => clearTimeout(id));
        pendingTimers = [];
      });

      renderHome();
    },
  });
})();