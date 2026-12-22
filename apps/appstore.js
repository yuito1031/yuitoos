/* ===== YuitoOS App: App Store (Dynamic Script Loader + YuiAuth Integration) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const STYLE_ID = 'yuito-appstore-style';
  const INSTALLED_KEY = 'appstore_installed';
  const GOOGLE_SCOPES = new Set(['openid', 'profile', 'email', 'drive.file', 'calendar.readonly', 'gmail.readonly']);

  // ===== ストアアプリ一覧（すべて apps/store/ 配下の独立ファイル） =====
  const STORE_CATALOG = [
    {
      id: 'paint',
      title: 'ペイント',
      category: 'クリエイティブ',
      size: '標準パック',
      script: 'apps/store/paint.js',
      description: 'ブラシ・図形・消しゴムを使ってキャンバスにお絵かき＆保存',
      accent: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
    },
    {
      id: 'music',
      title: 'ミュージック',
      category: 'メディア',
      size: '標準パック',
      script: 'apps/store/music.js',
      description: '内蔵シンセ＆再生コントロールで楽しめる音楽プレイヤー',
      accent: 'linear-gradient(135deg, #10b981, #3b82f6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    },
    {
      id: 'clock',
      title: '時計・タイマー',
      category: 'ツール',
      size: '12 KB',
      script: 'apps/store/clock.js',
      description: 'デジタル時計・ラップ付きストップウォッチ・通知付きカウントダウンタイマー',
      accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    },
    {
      id: 'pomodoro',
      title: 'ポモドーロ',
      category: '生産性',
      size: '9 KB',
      script: 'apps/store/pomodoro.js',
      description: '25分集中・5分休憩のフォーカスタイマー。進捗リングと完了回数を記録',
      accent: 'linear-gradient(135deg, #f43f5e, #fb923c)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/><path d="M12 2v3"/></svg>',
    },
    {
      id: 'converter',
      title: '単位変換',
      category: 'ツール',
      size: '8 KB',
      script: 'apps/store/converter.js',
      description: '長さ・重さ・温度・データ容量（B〜TB）をリアルタイムで双方向変換',
      accent: 'linear-gradient(135deg, #10b981, #06b6d4)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    },
    {
      id: 'game2048',
      title: '2048 パズル',
      category: 'ゲーム',
      size: '11 KB',
      script: 'apps/store/game2048.js',
      description: '矢印キーまたはボタンで数字を合体させて 2048 を目指す定番パズル',
      accent: 'linear-gradient(135deg, #f59e0b, #ec4899)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
    },
    {
      id: 'pwgen',
      title: 'パスワード生成',
      category: 'ツール',
      size: '7 KB',
      script: 'apps/store/pwgen.js',
      description: '暗号論的乱数（crypto API）で安全なパスワードを即生成・コピー',
      accent: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    },
    {
      id: 'minesweeper',
      title: 'マインスイーパー',
      category: 'ゲーム',
      size: '13 KB',
      script: 'apps/store/minesweeper.js',
      description: '初級〜上級対応の定番地雷探し。右クリックで旗立て・自己ベスト記録つき',
      accent: 'linear-gradient(135deg, #475569, #ef4444)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="4.9" y2="19.1"/></svg>',
    },
    {
      id: 'reversi',
      title: 'オセロ / リバーシ',
      category: 'ゲーム',
      size: '14 KB',
      script: 'apps/store/reversi.js',
      description: '2人対戦と3段階の CPU 対戦に対応。ガイド表示・待った・成績記録つき',
      accent: 'linear-gradient(135deg, #059669, #0f172a)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="2.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="2.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="2.5"/><circle cx="8.5" cy="15.5" r="2.5"/></svg>',
    },
    {
      id: 'tetris',
      title: 'テトリス風パズル',
      category: 'ゲーム',
      size: '14 KB',
      script: 'apps/store/tetris.js',
      description: '落下ブロックを揃えて消す定番パズル。ホールド・予測ガイド・ハイスコア保存つき',
      accent: 'linear-gradient(135deg, #6366f1, #06b6d4)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="9" y="13" width="6" height="6" rx="1"/><rect x="15" y="13" width="6" height="6" rx="1"/><rect x="9" y="7" width="6" height="6" rx="1"/></svg>',
    },
    {
      id: 'todo',
      title: 'ToDo リスト',
      category: '生産性',
      size: '16 KB',
      script: 'apps/store/todo.js',
      description: '優先度・期限・タグでタスクを整理。絞り込みや進捗表示、その場編集に対応',
      accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 10l2 2 4-4"/><line x1="8" y1="16" x2="16" y2="16"/></svg>',
    },
    {
      id: 'habits',
      title: '習慣トラッカー',
      category: '生産性',
      size: '16 KB',
      script: 'apps/store/habits.js',
      description: '毎日の習慣達成をチェックして連続記録（ストリーク）と28日履歴を可視化',
      accent: 'linear-gradient(135deg, #f97316, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.6 3.5-1.5 5.4-1.5 7.5a3 3 0 0 0 6 0c0-1.4-.6-2.5-1.2-3.5 2.4 1.6 3.7 4.2 3.7 7a7 7 0 1 1-14 0c0-4 2.8-7.4 7-11z"/></svg>',
    },
    {
      id: 'kanban',
      title: 'カンバンボード',
      category: '生産性',
      size: '16 KB',
      script: 'apps/store/kanban.js',
      description: '未着手・進行中・完了の3列でタスクを管理。ドラッグ＆ドロップと優先度絞り込みに対応',
      accent: 'linear-gradient(135deg, #7c3aed, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="5" height="18" rx="1.5"/><rect x="9.5" y="3" width="5" height="12" rx="1.5"/><rect x="16" y="3" width="5" height="15" rx="1.5"/></svg>',
    },
    {
      id: 'colorpicker',
      title: 'カラーピッカー',
      category: 'クリエイティブ',
      size: '21 KB',
      script: 'apps/store/colorpicker.js',
      description: '単色ピッカー・コントラスト確認・グラデーション CSS 生成とお気に入り保存に対応',
      accent: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7C8 7 5 10.4 5 14a7 7 0 0 0 14 0c0-3.6-3-7-7-11.3z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 3 2.4"/></svg>',
    },
    {
      id: 'texttools',
      title: 'テキストツール',
      category: 'クリエイティブ',
      size: '21 KB',
      script: 'apps/store/texttools.js',
      description: '文字数・バイト計測、空白整理、行ソート、JSON 整形、置換・エンコードの便利箱',
      accent: 'linear-gradient(135deg, #14b8a6, #3b82f6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="8" y1="19" x2="16" y2="19"/></svg>',
    },
    {
      id: 'markdown',
      title: 'Markdown エディタ',
      category: 'クリエイティブ',
      size: '23 KB',
      script: 'apps/store/markdown.js',
      description: 'リアルタイムプレビュー・タスクリスト連動・.md / .html 書き出しに対応',
      accent: 'linear-gradient(135deg, #1d4ed8, #06b6d4)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 15V9l3 3.5L12 9v6"/><path d="M17.5 9v6"/><path d="M15 12.5l2.5 2.5 2.5-2.5"/></svg>',
    },
    {
      id: 'sysmon',
      title: 'システムモニター',
      category: 'ユーティリティ',
      size: '27 KB',
      script: 'apps/store/sysmon.js',
      description: '実測 FPS・フレーム時間・JS ヒープメモリ・ストレージ容量・環境情報を可視化',
      accent: 'linear-gradient(135deg, #06b6d4, #22c55e)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2.5"/><polyline points="6 11 9 11 11 7 13.5 13 15.5 10 18 10"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    },
    {
      id: 'spreadsheet',
      title: '表計算エディタ',
      category: '生産性',
      size: '34 KB',
      script: 'apps/store/spreadsheet.js',
      description: 'SUM・IF などの数式、複数シート、列幅調整、簡易グラフ、CSV 入出力に対応',
      accent: 'linear-gradient(135deg, #059669, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="9" x2="15" y2="21"/></svg>',
    },
    {
      id: 'musicplays',
      title: '音楽プレイヤー Pro',
      category: 'エンタメ',
      size: '29 KB',
      script: 'apps/store/musicplays.js',
      description: 'ローカル音声読込・プレイリスト・5バンド EQ・リアルタイムビジュアライザ搭載',
      accent: 'linear-gradient(135deg, #1db954, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    },
    {
      id: 'microblog',
      title: 'ミニブログ',
      category: 'ソーシャル',
      size: '27 KB',
      script: 'apps/store/microblog.js',
      description: '投稿・リプライ・アンケート・画像添付・複数アカウント切替に対応した X 風 SNS',
      accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
      permissions: ['openid', 'profile', 'email', 'os.network', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    },
    {
      id: 'paintstudio',
      title: 'ペイントスタジオ',
      category: 'クリエイティブ',
      size: '24 KB',
      script: 'apps/store/paintstudio.js',
      description: 'マルチレイヤー・図形・塗りつぶし・画像フィルター・PNG/JPG出力に対応した画像編集アプリ',
      accent: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
    },
    {
      id: 'budget',
      title: '家計簿ダッシュボード',
      category: 'ツール',
      size: '23 KB',
      script: 'apps/store/budget.js',
      description: '収支グラフ・カテゴリ別予算進捗・固定費ワンクリック計上・CSV出力に対応',
      accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z"/></svg>',
    },
    {
      id: 'mindmap',
      title: 'マインドマップ',
      category: '生産性',
      size: '21 KB',
      script: 'apps/store/mindmap.js',
      description: 'アイデア整理・自動整列・折りたたみ・PNG/Markdown 書き出しに対応',
      accent: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><path d="M9.5 10.5L5.7 7.3M14.5 10.5l3.8-3.2M9.5 13.5l-3.8 3.2M14.5 13.5l3.8 3.2"/></svg>',
    },
    {
      id: 'slides',
      title: 'スライドメーカー',
      category: '生産性',
      size: '23 KB',
      script: 'apps/store/slides.js',
      description: 'プレゼン資料の作成・テーマ切替・全画面発表・HTML/PNG書き出しに対応',
      accent: 'linear-gradient(135deg, #f97316, #ec4899)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polygon points="10 7 15 10 10 13 10 7"/></svg>',
    },
    {
      id: 'recorder',
      title: 'ボイスレコーダー',
      category: 'クリエイティブ',
      size: '22 KB',
      script: 'apps/store/recorder.js',
      description: 'リアルタイム波形表示・録音マーカー・速度変更・WAV書き出しに対応した録音スタジオ',
      accent: 'linear-gradient(135deg, #ef4444, #f97316)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>',
    },
    {
      id: 'arcade',
      title: 'アーケードゲーム集',
      category: 'エンタメ',
      size: '21 KB',
      script: 'apps/store/arcade.js',
      description: '2048・テトリス・ブロック崩しの3in1ミニゲーム集（ハイスコア保存・効果音付き）',
      accent: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="3"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/></svg>',
    },
    {
      id: 'beatmaker',
      title: 'ビートメイカー',
      category: 'クリエイティブ',
      size: '21 KB',
      script: 'apps/store/beatmaker.js',
      description: '16ステップシーケンサー＆ドラムマシン・シンセ音程編集・WAV書き出しに対応',
      accent: 'linear-gradient(135deg, #6366f1, #ec4899)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><rect x="6.5" y="6.5" width="4" height="4" rx="1" fill="currentColor"/><rect x="13.5" y="6.5" width="4" height="4" rx="1"/><rect x="6.5" y="13.5" width="4" height="4" rx="1"/><rect x="13.5" y="13.5" width="4" height="4" rx="1" fill="currentColor"/></svg>',
    },
    {
      id: 'flashcard',
      title: 'フラッシュカード',
      category: '生産性',
      size: '21 KB',
      script: 'apps/store/flashcard.js',
      description: '3Dフリップ暗記帳・間隔反復（SM-2）・一括インポート＆CSV書き出し対応',
      accent: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 9h6M7 13h4"/><path d="M17 7h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2"/></svg>',
    },
    {
      id: 'devtools',
      title: '開発者ツールボックス',
      category: 'ツール',
      size: '22 KB',
      script: 'apps/store/devtools.js',
      description: 'JSON整形・正規表現テスター・Base64/JWT/ハッシュ・UUID/パスワード生成・カラー変換＆コントラスト判定',
      accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>',
    },
    {
      id: 'piano',
      title: '電子ピアノ',
      category: 'クリエイティブ',
      size: '20 KB',
      script: 'apps/store/piano.js',
      description: '25鍵シンセピアノ・5音色・コード＆スケール可視化・和音自動判定・演奏録音＆デモ演奏対応',
      accent: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><rect x="5.5" y="4" width="3" height="9" fill="currentColor"/><rect x="10.5" y="4" width="3" height="9" fill="currentColor"/><rect x="15.5" y="4" width="3" height="9" fill="currentColor"/></svg>',
    },
    {
      id: 'ideaboard',
      title: 'アイデアボード',
      category: '生産性',
      size: '21 KB',
      script: 'apps/store/ideaboard.js',
      description: 'ノードのドラッグ配置・ベジェ曲線接続・自動整列・PNG＆Markdown書き出し対応の思考整理ボード',
      accent: 'linear-gradient(135deg, #14b8a6, #6366f1)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="6" r="2.2"/><circle cx="19.5" cy="6" r="2.2"/><circle cx="4.5" cy="18" r="2.2"/><circle cx="19.5" cy="18" r="2.2"/><path d="M9.6 10.2 6.3 7.5M14.4 10.2l3.3-2.7M9.6 13.8l-3.3 2.7M14.4 13.8l3.3 2.7"/></svg>',
    },
    {
      id: 'qrcode',
      title: 'QRコード工房',
      category: 'ツール',
      size: '23 KB',
      script: 'apps/store/qrcode.js',
      description: 'URL・Wi-Fi・名刺QRとCode128/JAN-13バーコードを完全オフライン生成・デザイン編集・PNG/SVG保存',
      accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="5.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="16.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="5.5" y="16.5" width="2" height="2" fill="currentColor"/><path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M18 19h3v2"/></svg>',
    },
    {
      id: 'weather',
      title: '天気予報',
      category: 'ツール',
      size: '19 KB',
      script: 'apps/store/weather.js',
      description: 'リアルタイム天気・24時間気温グラフ・週間予報・服装アドバイス・都市検索＆GPS対応',
      accent: 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
      permissions: ['os.network', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M12 2v1.5M18.4 4.6l-1.1 1.1M5.6 4.6l1.1 1.1M20 11h1.5"/><path d="M16.5 20H7a4 4 0 0 1-.4-8 5 5 0 0 1 9.6-1 3.5 3.5 0 0 1 .3 9Z"/></svg>',
    },
    {
      id: 'maps',
      title: 'マップ',
      category: 'ツール',
      size: '20 KB',
      script: 'apps/store/maps.js',
      description: 'OSM＆国土地理院4レイヤー・地名検索・お気に入りピン・多点距離測定・GPS対応の地図アプリ',
      accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
      permissions: ['os.network'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    },
    {
      id: 'yuitube',
      title: 'YuiTube',
      category: 'エンタメ',
      size: '23 KB',
      script: 'apps/store/yuitube.js',
      description: 'YouTube風UIで内蔵動画・YouTube URL・ローカルMP4を視聴。検索・シアター・コメント・後で見る対応',
      accent: 'linear-gradient(135deg, #ef4444, #f97316)',
      permissions: ['openid', 'profile', 'os.network'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 16 12 10 15 10 9" fill="currentColor"/></svg>',
    },
    {
      id: 'yuitv',
      title: 'YuiTV',
      category: 'エンタメ',
      size: '24 KB',
      script: 'apps/store/yuitv.js',
      description: 'TVer風の見逃しドラマ配信。字幕＆OPスキップ・ランキング・曜日別番組表・続きから再生・マイリスト対応',
      accent: 'linear-gradient(135deg, #06b6d4, #2563eb)',
      permissions: ['openid', 'profile', 'os.network'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="3"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/><polygon points="10 8.5 15.5 11 10 13.5 10 8.5" fill="currentColor"/></svg>',
    },
    {
      id: 'yuiprime',
      title: 'YuiPrime Video',
      category: 'エンタメ',
      size: '25 KB',
      script: 'apps/store/yuiprime.js',
      description: 'Prime Video風の映画配信。X-Ray（シーン別キャスト＆トリビア）・予告編・字幕切替・ウォッチリスト対応',
      accent: 'linear-gradient(135deg, #00a8e1, #1d4ed8)',
      permissions: ['openid', 'profile', 'os.network'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor"/><path d="M7 18.5c3.5 1.8 6.5 1.8 10 0"/></svg>',
    },
    {
      id: 'yuiphotos',
      title: 'YuiPhotos',
      category: 'メディア',
      size: '23 KB',
      script: 'apps/store/yuiphotos.js',
      description: 'Google フォト風の写真管理。思い出ストーリー・場所＆タグ検索・アルバム・フィルター編集・ゴミ箱対応',
      accent: 'linear-gradient(135deg, #3b82f6, #10b981)',
      permissions: ['openid', 'profile', 'email', 'drive.file', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12V4a4 4 0 0 1 4 4v4Z" fill="#ef4444" stroke="none"/><path d="M12 12h8a4 4 0 0 1-4 4h-4Z" fill="#3b82f6" stroke="none"/><path d="M12 12v8a4 4 0 0 1-4-4v-4Z" fill="#22c55e" stroke="none"/><path d="M12 12H4a4 4 0 0 1 4-4h4Z" fill="#facc15" stroke="none"/><circle cx="12" cy="12" r="9.5"/></svg>',
    },
    {
      id: 'yuiai',
      title: 'YuiAI',
      category: 'ツール',
      size: '20 KB',
      script: 'apps/store/yuiai.js',
      description: 'AIチャットアシスタント。ローカルAI＋Gemini/OpenAI API連携・5モード切替・コードコピー・履歴保存対応',
      accent: 'linear-gradient(135deg, #6366f1, #06b6d4)',
      permissions: ['openid', 'profile', 'email', 'os.network', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',
    },
    {
      id: 'yuisearch',
      title: 'YuiSearch',
      category: 'ツール',
      size: '19 KB',
      script: 'apps/store/yuisearch.js',
      description: 'リアルタイムネット検索＆ミニブラウザ。ウェブ百科・画像・技術記事(Qiita/GitHub)検索と検索サジェスト対応',
      accent: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
      permissions: ['os.network', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7.5"/><line x1="20" y1="20" x2="16.4" y2="16.4"/><path d="M11 3.5c2.2 2 2.2 13 0 15"/><path d="M11 3.5c-2.2 2-2.2 13 0 15"/><line x1="3.8" y1="11" x2="18.2" y2="11"/></svg>',
    },
    {
      id: 'yuinews',
      title: 'YuiNews',
      category: 'ツール',
      size: '14 KB',
      script: 'apps/store/yuinews.js',
      description: 'リアルタイムニュースリーダー。総合・政治経済・災害・テック・文化のカテゴリ切替と保存・検索対応',
      accent: 'linear-gradient(135deg, #ef4444, #f97316)',
      permissions: ['os.network', 'os.notify'],
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="8" x2="17" y2="8"/><line x1="7" y1="12" x2="13" y2="12"/><rect x="7" y="15" x2="11" y2="17"/></svg>',
    },
    {
      id: 'yuiauth',
      title: 'アカウントと権限',
      category: 'システム',
      size: '16 KB',
      script: 'apps/store/yuiauth.js',
      description: 'Googleアカウント連携とアプリごとのアクセス許可・取り消しを管理する権限センター',
      accent: 'linear-gradient(135deg, #2563eb, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    },
    {
      id: 'yuiquake',
      title: 'YuiQuake',
      category: '天気・防災',
      size: '32 KB',
      script: 'apps/store/yuiquake.js',
      description: 'リアルタイム強震モニタ・3成分地震計・緊急地震速報シミュレーター・最新地震履歴（API取得対応）＆防災チェック',
      accent: 'linear-gradient(135deg, #ef4444, #f97316)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 12 6 12 9 4 13 20 16 12 22 12"/></svg>',
    },
    {
      id: 'yuiradar',
      title: 'YuiRadar',
      category: '天気・防災',
      size: '29 KB',
      script: 'apps/store/yuiradar.js',
      description: 'リアルタイム雨雲レーダー・降水ナウキャスト・雷＆風向表示・60分降水グラフ・Open-Meteo実況連携に対応',
      accent: 'linear-gradient(135deg, #0284c7, #2563eb)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2"/><path d="M12 17v4"/><path d="M16 19v2"/></svg>',
    },
    {
      id: 'yuibook',
      title: 'YuiBook',
      category: 'エンタメ',
      size: '44 KB',
      script: 'apps/store/yuibook.js',
      description: '縦書き＆見開き対応のデジタルブックリーダー。紙色・文字サイズ調整、目次、しおり、メモ、音声朗読、TXT/MD読込対応',
      accent: 'linear-gradient(135deg, #f59e0b, #ea580c)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11a3 3 0 0 1 3 3v16a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 16.5v-12z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13a3 3 0 0 0-3 3v16a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5v-12z"/></svg>',
    },
    {
      id: 'yuiflea',
      title: 'YuiFlea',
      category: 'ショッピング',
      size: '38 KB',
      script: 'apps/store/yuiflea.js',
      description: 'メルカリ風のフリマアプリ。出品・画像登録・値下げ交渉コメント・購入＆取引評価・売上金管理に対応',
      accent: 'linear-gradient(135deg, #ef4444, #f97316)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    },
    {
      id: 'yuimall',
      title: 'YuiMall',
      category: 'ショッピング',
      size: '40 KB',
      script: 'apps/store/yuimall.js',
      description: '総合ショッピングサイト。タイムセール・バリエーション選択・レビュー投稿・クーポン適用カート・配送追跡に対応',
      accent: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    },
    {
      id: 'yuitravel',
      title: 'YuiTravel',
      category: 'ライフスタイル',
      size: '42 KB',
      script: 'apps/store/yuitravel.js',
      description: 'ホテル・旅館・旅行予約サイト。日程・人数による料金計算、プラン選択、クーポン割引、QRバウチャー発行に対応',
      accent: 'linear-gradient(135deg, #0d9488, #0284c7)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
    },
   　{　　　　　　　　　　　　　　　　　　　　　　
      id: 'yuitransit',
      title: 'YuiTransit',
      category: 'ライフスタイル',
      size: '62 KB',
      script: 'apps/store/yuitransit.js',
      description: '全国のJR・新幹線・私鉄・地下鉄に対応した運行情報・乗換案内・時刻表・定期代計算・駅構内図の総合鉄道アプリ',
      accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M12 3v8"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/><path d="M8 17l-2 4"/><path d="M16 17l2 4"/><path d="M7 20h10"/></svg>',
    },
    {
      id: 'yuiflight',
      title: 'YuiFlight',
      category: 'ライフスタイル',
      size: '64 KB',
      script: 'apps/store/yuiflight.js',
      description: 'OpenSky実データ連携・3DコックピットHUD・ATC航空管制ログ・貨物機/政府専用機フィルタを搭載した高機能フライトトラッカー',
      accent: 'linear-gradient(135deg, #0284c7, #10b981)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    },
    {
      id: 'yuidrop',
      title: 'YuiDrop',
      category: 'ゲーム',
      size: '38 KB',
      script: 'apps/store/yuidrop.js',
      description: '落として合体・大連鎖！フルーツ・惑星・スイーツの3テーマで遊べる中毒性抜群の物理マージパズルゲーム',
      accent: 'linear-gradient(135deg, #f43f5e, #f59e0b)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="7"/><path d="M12 7c0-2.5 2-4 4-4"/><path d="M12 7c-1-1.5-2.5-2-4-1.5"/><circle cx="9.5" cy="13.5" r="0.8" fill="currentColor"/><circle cx="14.5" cy="13.5" r="0.8" fill="currentColor"/><path d="M10 16.5c.8.8 3.2.8 4 0"/></svg>',
    },
    {
      id: 'yuisurvivors',
      title: 'YuiSurvivors',
      category: 'ゲーム',
      size: '56 KB',
      script: 'apps/store/yuisurvivors.js',
      description: '自動攻撃×3択スキル強化×永続アップグレードで押し寄せる大群をなぎ倒す、中毒性抜群のヴァンサバ系ローグライクアクション',
      accent: 'linear-gradient(135deg, #7c3aed, #ec4899)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="m14.5 6.5 1.8-1.8a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4L17.5 9.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>',
    },
    {
      id: 'yuiorbit',
      title: 'YuiOrbit',
      category: 'ゲーム',
      size: '46 KB',
      script: 'apps/store/yuiorbit.js',
      description: '惑星クリックと放置経営でダイソン球を建造！黄金彗星・フィーバー・銀河転生・オフライン収益を備えた宇宙開拓クリッカー',
      accent: 'linear-gradient(135deg, #06b6d4, #6366f1)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="19" cy="7" r="1.5" fill="currentColor"/></svg>',
    },
  ];

  const STORE_IDS = new Set(STORE_CATALOG.map((a) => a.id));
  const CATALOG_CATEGORIES = Array.from(new Set(STORE_CATALOG.map((a) => a.category)));

  // ===== スタイル注入 =====
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yas-app, .yas-app * {
        box-sizing: border-box;
      }
      .yas-app {
        display: flex;
        flex-direction: column;
        height: 100%;
        color: var(--text);
        font-size: 13px;
        overflow: hidden;
      }
      .yas-head {
        padding: 14px 18px 12px;
        border-bottom: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        flex-shrink: 0;
        background: var(--tile-bg);
      }
      .yas-head-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .yas-title-wrap h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
      }
      .yas-title-wrap p {
        margin: 2px 0 0;
        font-size: 11px;
        color: var(--text-muted);
      }
      .yas-search {
        width: 220px;
        max-width: 100%;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 14px;
        font-size: 12px;
        outline: none;
      }
      .yas-search:focus {
        border-color: var(--accent-cyan);
      }
      .yas-cats {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yas-cat-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text-muted);
        padding: 5px 12px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .yas-cat-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .yas-cat-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yas-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .yas-hero {
        border-radius: 18px;
        padding: 18px 20px;
        background: linear-gradient(125deg, rgba(124, 58, 237, 0.34), rgba(6, 182, 212, 0.28), rgba(16, 185, 129, 0.24));
        border: 1px solid var(--border-strong);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      [data-theme="light"] .yas-hero {
        background: linear-gradient(125deg, rgba(124, 58, 237, 0.16), rgba(6, 182, 212, 0.16), rgba(16, 185, 129, 0.14));
      }
      .yas-hero-info {
        display: flex;
        align-items: center;
        gap: 14px;
        min-width: 0;
        flex: 1;
      }
      .yas-hero-icon {
        width: 54px;
        height: 54px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        color: #fff;
        flex-shrink: 0;
        box-shadow: var(--shadow-md);
      }
      .yas-hero-icon svg {
        width: 28px;
        height: 28px;
      }
      .yas-hero-text {
        min-width: 0;
      }
      .yas-hero-badge {
        display: inline-block;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        margin-bottom: 4px;
      }
      [data-theme="light"] .yas-hero-badge {
        background: rgba(15, 23, 42, 0.08);
      }
      .yas-hero-text h3 {
        margin: 0;
        font-size: 17px;
      }
      .yas-hero-text p {
        margin: 2px 0 0;
        font-size: 12px;
        color: var(--text-muted);
      }
      .yas-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(238px, 1fr));
        gap: 12px;
      }
      .yas-card {
        background: var(--tile-bg);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: border-color 0.14s ease, transform 0.12s ease;
      }
      .yas-card:hover {
        border-color: var(--border-strong);
        transform: translateY(-1px);
      }
      .yas-card-top {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .yas-app-icon {
        width: 44px;
        height: 44px;
        border-radius: 13px;
        display: grid;
        place-items: center;
        color: #fff;
        flex-shrink: 0;
      }
      .yas-app-icon svg {
        width: 22px;
        height: 22px;
      }
      .yas-card-meta {
        min-width: 0;
        flex: 1;
      }
      .yas-card-meta strong {
        display: block;
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .yas-card-meta small {
        display: block;
        font-size: 11px;
        color: var(--text-muted);
      }
      .yas-card-desc {
        margin: 0;
        font-size: 12px;
        color: var(--text-muted);
        line-height: 1.45;
        flex: 1;
      }
      .yas-card-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .yas-size-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        flex-wrap: wrap;
      }
      .yas-size {
        font-size: 10px;
        color: var(--text-muted);
      }
      .yas-perm-badge {
        font-size: 9.5px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(59, 130, 246, 0.16);
        color: #60a5fa;
        white-space: nowrap;
      }
      .yas-perm-badge.is-net {
        background: rgba(16, 185, 129, 0.15);
        color: #34d399;
      }
      [data-theme="light"] .yas-perm-badge {
        background: rgba(37, 99, 235, 0.12);
        color: #1d4ed8;
      }
      [data-theme="light"] .yas-perm-badge.is-net {
        background: rgba(16, 185, 129, 0.14);
        color: #047857;
      }
      .yas-actions {
        display: flex;
        gap: 6px;
        flex-shrink: 0;
      }
      .yas-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 12px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: filter 0.12s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .yas-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yas-btn:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .yas-btn.is-primary {
        background: var(--accent-gradient);
        border-color: transparent;
        color: #fff;
      }
      .yas-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yas-btn.is-danger {
        color: #f87171;
        border-color: rgba(239, 68, 68, 0.4);
      }
      [data-theme="light"] .yas-btn.is-danger {
        color: #dc2626;
      }
      .yas-btn.is-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.12);
        border-color: rgba(239, 68, 68, 0.55);
      }
      .yas-empty {
        text-align: center;
        padding: 36px 12px;
        color: var(--text-muted);
        font-size: 13px;
      }
      .yas-pending-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 14px;
        border-radius: 12px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.38);
        font-size: 12px;
        flex-wrap: wrap;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== 動的スクリプト読み込み & 定義キャッシュ =====
  const capturedDefs = new Map();
  const scriptPromises = new Map();

  // appstore.js より先に登録されていたストアアプリも定義を記憶
  OS.getApps().forEach((a) => {
    if (a && a.id && STORE_IDS.has(a.id)) {
      capturedDefs.set(a.id, a);
    }
  });

  // ストア対象アプリの登録内容を記憶（削除→同一セッション内での再導入に対応）
  const origRegisterApp = OS.registerApp.bind(OS);
  OS.registerApp = (def) => {
    if (def && def.id && STORE_IDS.has(def.id)) {
      capturedDefs.set(def.id, def);
    }
    return origRegisterApp(def);
  };

  function isRegistered(id) {
    return OS.getApps().some((a) => a.id === id);
  }

  function removeLoadedScript(src) {
    scriptPromises.delete(src);
    document.querySelectorAll('script[data-yuito-store]').forEach((el) => {
      if (el.dataset.yuitoStore === src) el.remove();
    });
  }

  function loadScriptOnce(src) {
    if (scriptPromises.has(src)) return scriptPromises.get(src);

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.dataset.yuitoStore = src;
      script.onload = () => resolve();
      script.onerror = () => {
        removeLoadedScript(src);
        reject(new Error(`${src} の読み込みに失敗しました`));
      };
      (document.body || document.head || document.documentElement).appendChild(script);
    });

    scriptPromises.set(src, promise);
    return promise;
  }

  async function ensureCatalogAppLoaded(def) {
    if (isRegistered(def.id)) return;
    if (capturedDefs.has(def.id)) {
      origRegisterApp(capturedDefs.get(def.id));
      return;
    }
    await loadScriptOnce(def.script);
    if (!isRegistered(def.id)) {
      removeLoadedScript(def.script);
      throw new Error(`${def.script} 内で "${def.id}" が登録されませんでした`);
    }
  }

  // YuiAuth（権限管理）が未読み込みでも自動でロードするフォールバック
  async function ensureYuiAuthLoaded() {
    if (window.YuiAuth && typeof window.YuiAuth.requestAppPermission === 'function') {
      return window.YuiAuth;
    }
    const authDef = STORE_CATALOG.find((a) => a.id === 'yuiauth');
    if (!authDef) return null;
    const wasInstalled = getInstalledIds().includes('yuiauth');
    const wasRegistered = isRegistered('yuiauth');
    try {
      await ensureCatalogAppLoaded(authDef);
    } catch (err) {
      console.warn('[YuitoOS AppStore] YuiAuth の読み込みをスキップしました:', err.message);
      return null;
    }
    // 権限確認のためだけに一時ロードした場合は、未導入状態とのズレを防ぐ
    if (!wasInstalled && !wasRegistered && typeof OS.unregisterApp === 'function') {
      OS.unregisterApp('yuiauth');
    }
    return window.YuiAuth && typeof window.YuiAuth.requestAppPermission === 'function' ? window.YuiAuth : null;
  }

  // ===== インストール状態の管理 =====
  function getInstalledIds() {
    const saved = OS.storage.get(INSTALLED_KEY, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter((id) => STORE_IDS.has(id));
  }

  function saveInstalledIds(ids) {
    OS.storage.set(INSTALLED_KEY, Array.from(new Set(ids)));
  }

  function isGuestInstallBlocked() {
    const sys = window.YuitoSystem;
    if (!sys || !sys.shared || typeof sys.shared.getConfig !== 'function') return false;
    const cfg = sys.shared.getConfig();
    if (!cfg || cfg.allowGuestAppInstall !== false) return false;
    return typeof sys.isLoggedIn === 'function' ? !sys.isLoggedIn() : false;
  }

  // 起動時にインストール済みの追加アプリを自動読み込み
  function bootInstalledApps() {
    getInstalledIds().forEach((id) => {
      const def = STORE_CATALOG.find((a) => a.id === id);
      if (!def) return;
      ensureCatalogAppLoaded(def).catch((err) => {
        console.warn('[YuitoOS AppStore]', err.message);
      });
    });
  }

  if (document.body) {
    bootInstalledApps();
  } else {
    document.addEventListener('DOMContentLoaded', bootInstalledApps, { once: true });
  }

  // ===== App Store 本体登録 =====
  OS.registerApp({
    id: 'appstore',
    title: 'App Store',
    description: '追加アプリの入手・管理・標準アプリ一覧',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    accent: 'linear-gradient(135deg, #2563eb, #06b6d4)',
    width: 780,
    height: 540,
    minWidth: 460,
    minHeight: 360,
    order: 60,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;
      const CATEGORIES = ['すべて', 'インストール済み', ...CATALOG_CATEGORIES, '標準アプリ'];

      let activeCat = 'すべて';
      let query = '';
      const installing = new Set();
      const pendingRemove = new Set();

      body.innerHTML = `
        <div class="yas-app">
          <div class="yas-head">
            <div class="yas-head-top">
              <div class="yas-title-wrap">
                <h2>App Store</h2>
                <p id="yas-sub">apps/store/ の追加アプリをワンクリックで導入</p>
              </div>
              <input type="search" class="yas-search" placeholder="アプリを検索..." autocomplete="off" />
            </div>
            <div class="yas-cats">
              ${CATEGORIES.map(
                (c) => `<button type="button" class="yas-cat-btn ${c === activeCat ? 'is-active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`
              ).join('')}
            </div>
          </div>
          <div class="yas-body"></div>
        </div>
      `;

      const bodyEl = body.querySelector('.yas-body');
      const searchEl = body.querySelector('.yas-search');
      const subEl = body.querySelector('#yas-sub');

      function renderPermBadge(app) {
        if (!Array.isArray(app.permissions) || app.permissions.length === 0) return '';
        const hasGoogle = app.permissions.some((p) => GOOGLE_SCOPES.has(p));
        return hasGoogle
          ? '<span class="yas-perm-badge">G 権限確認</span>'
          : '<span class="yas-perm-badge is-net">通信権限</span>';
      }

      function render() {
        const prevScroll = bodyEl.scrollTop;
        const installedSet = new Set(getInstalledIds());
        const q = query.trim().toLowerCase();

        if (subEl) {
          subEl.textContent = `追加アプリ ${STORE_CATALOG.length} 本中 ${installedSet.size} 本インストール済み`;
        }

        const pendingBar =
          pendingRemove.size > 0
            ? `<div class="yas-pending-bar">
                <span>アンインストールをシェルフへ完全に反映するには再読み込みしてください。</span>
                <button type="button" class="yas-btn is-primary" id="yas-reload-btn">再読み込み</button>
              </div>`
            : '';

        if (activeCat === '標準アプリ') {
          const builtins = OS.getApps().filter((a) => !STORE_IDS.has(a.id));
          const filtered = builtins.filter(
            (a) =>
              !q ||
              a.title.toLowerCase().includes(q) ||
              (a.description || '').toLowerCase().includes(q) ||
              a.id.toLowerCase().includes(q)
          );
          bodyEl.innerHTML =
            pendingBar +
            (filtered.length === 0
              ? '<div class="yas-empty">一致する標準アプリはありません</div>'
              : `<div class="yas-grid">
                  ${filtered
                    .map(
                      (a) => `
                      <div class="yas-card">
                        <div class="yas-card-top">
                          <div class="yas-app-icon" style="background:${a.accent || 'var(--accent-gradient)'}">${a.icon || ''}</div>
                          <div class="yas-card-meta">
                            <strong>${esc(a.title)}</strong>
                            <small>システム標準 • ${esc(a.id)}</small>
                          </div>
                        </div>
                        <p class="yas-card-desc">${esc(a.description || '')}</p>
                        <div class="yas-card-foot">
                          <span class="yas-size">組み込み済み</span>
                          <button type="button" class="yas-btn is-primary" data-open="${esc(a.id)}">開く</button>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`);
          bindActions();
          bodyEl.scrollTop = prevScroll;
          return;
        }

        const filtered = STORE_CATALOG.filter((a) => {
          const catOk =
            activeCat === 'すべて' ||
            (activeCat === 'インストール済み' ? installedSet.has(a.id) : a.category === activeCat);
          const qOk =
            !q ||
            a.title.toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q);
          return catOk && qOk;
        });

        const showHero = activeCat === 'すべて' && !q;
        const heroApp = STORE_CATALOG.find((a) => a.id === 'paint') || STORE_CATALOG[0];
        const heroInstalled = installedSet.has(heroApp.id);
        const heroBusy = installing.has(heroApp.id);

        let heroBtnHtml = '';
        if (heroBusy) {
          heroBtnHtml = '<button type="button" class="yas-btn" disabled>導入中...</button>';
        } else if (heroInstalled) {
          heroBtnHtml = `<button type="button" class="yas-btn is-primary" data-open="${esc(heroApp.id)}">開く</button>`;
        } else {
          heroBtnHtml = `<button type="button" class="yas-btn is-primary" data-install="${esc(heroApp.id)}">今すぐ入手</button>`;
        }

        const heroHtml = showHero
          ? `<div class="yas-hero">
              <div class="yas-hero-info">
                <div class="yas-hero-icon" style="background:${heroApp.accent}">${heroApp.icon}</div>
                <div class="yas-hero-text">
                  <span class="yas-hero-badge">ピックアップ</span>
                  <h3>${esc(heroApp.title)}</h3>
                  <p>${esc(heroApp.description)}</p>
                </div>
              </div>
              ${heroBtnHtml}
            </div>`
          : '';

        const emptyMsg =
          activeCat === 'インストール済み' && !q
            ? 'まだ追加インストールしたアプリはありません'
            : '一致するアプリが見つかりませんでした';

        const gridHtml =
          filtered.length === 0
            ? `<div class="yas-empty">${emptyMsg}</div>`
            : `<div class="yas-grid">
                ${filtered
                  .map((a) => {
                    const isInst = installedSet.has(a.id);
                    const isBusy = installing.has(a.id);
                    const isPending = pendingRemove.has(a.id);
                    let actionHtml = '';
                    if (isBusy) {
                      actionHtml = '<button type="button" class="yas-btn" disabled>導入中...</button>';
                    } else if (isInst) {
                      actionHtml = `
                        <button type="button" class="yas-btn is-danger" data-remove="${esc(a.id)}">削除</button>
                        <button type="button" class="yas-btn is-primary" data-open="${esc(a.id)}">開く</button>
                      `;
                    } else if (isPending) {
                      actionHtml = `<button type="button" class="yas-btn is-primary" data-install="${esc(a.id)}">再導入</button>`;
                    } else {
                      actionHtml = `<button type="button" class="yas-btn is-primary" data-install="${esc(a.id)}">入手</button>`;
                    }
                    return `
                      <div class="yas-card">
                        <div class="yas-card-top">
                          <div class="yas-app-icon" style="background:${a.accent}">${a.icon}</div>
                          <div class="yas-card-meta">
                            <strong>${esc(a.title)}</strong>
                            <small>${esc(a.category)}</small>
                          </div>
                        </div>
                        <p class="yas-card-desc">${esc(a.description)}</p>
                        <div class="yas-card-foot">
                          <div class="yas-size-wrap">
                            <span class="yas-size">${isInst ? 'インストール済み' : esc(a.size)}</span>
                            ${renderPermBadge(a)}
                          </div>
                          <div class="yas-actions">${actionHtml}</div>
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>`;

        bodyEl.innerHTML = pendingBar + heroHtml + gridHtml;
        bindActions();
        bodyEl.scrollTop = prevScroll;
      }

      function bindActions() {
        bodyEl.querySelector('#yas-reload-btn')?.addEventListener('click', () => location.reload());

        bodyEl.querySelectorAll('[data-open]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.open;
            const def = STORE_CATALOG.find((a) => a.id === id);
            if (def && !isRegistered(id)) {
              try {
                await ensureCatalogAppLoaded(def);
              } catch (err) {
                OS.notify('起動に失敗しました', err.message, { silent: true });
                return;
              }
            }
            OS.openApp(id);
          });
        });

        bodyEl.querySelectorAll('[data-install]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.install;
            const def = STORE_CATALOG.find((a) => a.id === id);
            if (!def || installing.has(id)) return;

            if (isGuestInstallBlocked()) {
              OS.notify('インストール制限', '管理者設定によりゲストでのアプリ追加は無効になっています', { silent: true });
              return;
            }

            installing.add(id);
            render();
            try {
              // ★ Googleアカウント・OS権限の許可確認（YuiAuth）
              let permDecision = null;
              if (Array.isArray(def.permissions) && def.permissions.length > 0) {
                const authApi = await ensureYuiAuthLoaded();
                if (authApi && typeof authApi.requestAppPermission === 'function') {
                  const res = await authApi.requestAppPermission(def);
                  permDecision = res?.decision || 'cancel';
                  if (permDecision === 'cancel') {
                    OS.notify('追加をキャンセルしました', def.title, { silent: true });
                    return;
                  }
                }
              }

              await ensureCatalogAppLoaded(def);
              pendingRemove.delete(id);
              const next = getInstalledIds();
              if (!next.includes(id)) next.push(id);
              saveInstalledIds(next);

              if (permDecision === 'deny') {
                OS.notify('インストール完了（制限モード）', `${def.title} を権限なしで追加しました`, { silent: true });
              } else if (permDecision === 'partial') {
                OS.notify('インストール完了（一部許可）', `${def.title} を追加しました`, { silent: true });
              } else {
                OS.notify('インストール完了', `${def.title} を追加しました！`, { silent: true });
              }
            } catch (err) {
              OS.notify('インストール失敗', err.message || `${def.title} を読み込めませんでした`, { silent: true });
            } finally {
              installing.delete(id);
              render();
            }
          });
        });

        bodyEl.querySelectorAll('[data-remove]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.remove;
            const def = STORE_CATALOG.find((a) => a.id === id);
            const next = getInstalledIds().filter((x) => x !== id);
            saveInstalledIds(next);
            if (id !== 'yuiauth' && window.YuiAuth && typeof window.YuiAuth.revokeApp === 'function') {
              window.YuiAuth.revokeApp(id);
            }
            if (typeof OS.closeApp === 'function') OS.closeApp(id);
            if (typeof OS.unregisterApp === 'function') {
              OS.unregisterApp(id);
              OS.notify('アンインストール完了', def ? def.title : id, { silent: true });
            } else {
              pendingRemove.add(id);
              OS.notify('削除しました', '再読み込みでシェルフから消えます', { silent: true });
            }
            render();
          });
        });
      }

      body.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          body.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('is-active', b.dataset.cat === activeCat));
          bodyEl.scrollTop = 0;
          render();
        });
      });

      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        bodyEl.scrollTop = 0;
        render();
      });

      const unsubReg = OS.on('app:register', render);
      const unsubUnreg = OS.on('app:unregister', render);
      ctx.onClose(() => {
        if (typeof unsubReg === 'function') unsubReg();
        if (typeof unsubUnreg === 'function') unsubUnreg();
      });

      render();
    },
  });
})();