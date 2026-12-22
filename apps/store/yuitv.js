/* ===== YuitoOS Store App: YuiTV (TVer-style Catch-up Drama Streaming - Cinema Edition) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuitv';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuitv_app_data';

  const GENRES = [
    { id: 'all', label: 'すべて' },
    { id: 'suspense', label: 'サスペンス' },
    { id: 'romance', label: 'ラブコメ' },
    { id: 'medical', label: '医療' },
    { id: 'gourmet', label: 'グルメ' },
    { id: 'scifi', label: 'SF・青春' },
    { id: 'mystery', label: 'ミステリー' },
    { id: 'custom', label: '追加番組' },
  ];

  const DAYS = ['月', '火', '水', '木', '金', '土', '日'];

  // キャラクター外見＆カラー定義（話者名と連動して描画）
  const CHARACTER_STYLES = {
    'レン': { color: '#38bdf8', hair: '#0f172a', outfit: '#1e293b', accent: '#06b6d4', side: 'left', style: 'sharp', glasses: false },
    'ユナ': { color: '#f472b6', hair: '#3b1d5e', outfit: '#1e3a8a', accent: '#f472b6', side: 'right', style: 'long', glasses: false },
    '黒田': { color: '#94a3b8', hair: '#334155', outfit: '#0f172a', accent: '#64748b', side: 'right', style: 'broad', glasses: true },
    'ZERO': { color: '#ef4444', hair: '#020617', outfit: '#450a0a', accent: '#ef4444', side: 'right', style: 'hood', glasses: false },

    'ヒナ': { color: '#fb7185', hair: '#5c2d16', outfit: '#fff1f2', accent: '#ec4899', side: 'left', style: 'bob', glasses: false },
    'ハルト': { color: '#60a5fa', hair: '#1e293b', outfit: '#1e3a5f', accent: '#38bdf8', side: 'right', style: 'sharp', glasses: false },

    'ゲン': { color: '#fbbf24', hair: '#292524', outfit: '#1c1917', accent: '#f59e0b', side: 'left', style: 'headband', glasses: false },
    'サキ': { color: '#fda4af', hair: '#3f2318', outfit: '#475569', accent: '#fb923c', side: 'right', style: 'long', glasses: false },
    '客': { color: '#fcd34d', hair: '#27272a', outfit: '#3f3f46', accent: '#f59e0b', side: 'right', style: 'sharp', glasses: false },

    'アオバ': { color: '#2dd4bf', hair: '#0f172a', outfit: '#f8fafc', accent: '#0d9488', side: 'left', style: 'doctor', glasses: false },
    'カエデ': { color: '#38bdf8', hair: '#3b2416', outfit: '#e0f2fe', accent: '#0284c7', side: 'right', style: 'ponytail', glasses: false },
    '水谷': { color: '#cbd5e1', hair: '#64748b', outfit: '#f1f5f9', accent: '#334155', side: 'right', style: 'doctor', glasses: true },

    'ソラ': { color: '#818cf8', hair: '#1e1b4b', outfit: '#1e293b', accent: '#6366f1', side: 'left', style: 'sharp', glasses: false },
    'ツキ': { color: '#c084fc', hair: '#1e1b4b', outfit: '#312e81', accent: '#e879f9', side: 'right', style: 'long', glasses: false },

    '影丸': { color: '#f59e0b', hair: '#0c0a09', outfit: '#1c1917', accent: '#d97706', side: 'left', style: 'samurai', glasses: false },
    'お鈴': { color: '#fb7185', hair: '#1c1917', outfit: '#9f1239', accent: '#fde047', side: 'right', style: 'kimono', glasses: false },
  };

  // オリジナル見逃し配信ドラマ（6作品×2〜3話）
  const SEED_DRAMAS = [
    {
      id: 'dr_codezero',
      title: 'コード・ゼロ 〜渋谷サイバー捜査班〜',
      channel: 'ユイトテレビ',
      day: '月',
      airTime: '21:00',
      genre: 'suspense',
      genreLabel: 'サスペンス',
      expiresDays: 2,
      rank: 1,
      likes: 184200,
      scene: 'cyber_rain',
      posterGrad: 'linear-gradient(135deg, #020617, #1d4ed8, #06b6d4)',
      emoji: '🕵️‍♂️',
      cast: '蒼井レン / 橘ユナ / 黒田誠一',
      leadPair: ['レン', 'ユナ'],
      summary: '都内の交通網と金融システムを同時に乗っ取った謎のハッカー集団「ZERO」。特命サイバー捜査班の天才解析官・レンが、消されたログの裏に潜む巨大な陰謀を追うノンストップ・テクノサスペンス。',
      episodes: [
        {
          id: 'cz_1',
          num: 1,
          title: '第1話「消えた1秒のログ」',
          duration: 75,
          airDate: '12月7日放送',
          expiresDays: 2,
          desc: '渋谷スクランブル交差点の全信号が一斉に赤へ切り替わった夜。レンは監視カメラ映像に0.3秒だけ映り込んだ不可解なノイズを発見する。',
          script: [
            [0, 12, '♪ オープニングテーマ『Neon Signal』'],
            [13, 21, 'ユナ「先輩！渋谷エリアの信号制御サーバ、全部ルート権限を奪われました！」'],
            [22, 31, 'レン「落ち着け。侵入経路は外じゃない……この庁舎の内部端末からだ。」'],
            [32, 42, '黒田「馬鹿な。警視庁の閉域網に誰がバックドアを仕掛けたというんだ。」'],
            [43, 53, 'レン「見つけたぞ。ログの1秒間が綺麗に書き換えられている……これが奴らの署名だ。」'],
            [54, 65, 'ユナ「画面にメッセージが！『次の停電まで、あと24時間』……！」'],
            [66, 75, 'ナレーション「次回、第2話『偽りのファイアウォール』。裏切り者の正体が明かされる。」'],
          ],
        },
        {
          id: 'cz_2',
          num: 2,
          title: '第2話「偽りのファイアウォール」',
          duration: 75,
          airDate: '12月14日放送',
          expiresDays: 5,
          desc: '内部協力者の疑いがかかったユナ。レンは彼女のアリバイを証明するため、旧データセンターの地下へ潜入する。',
          script: [
            [0, 12, '♪ オープニングテーマ『Neon Signal』'],
            [13, 24, '黒田「ユナのIDカードが深夜2時にサーバールームへ入室した記録がある。」'],
            [25, 36, 'ユナ「違います！その時間、私はずっと解析室にいました！」'],
            [37, 49, 'レン「カードの複製は3分でできる。本当の目的は、俺たちの視線を逸らすことだ。」'],
            [50, 63, 'レン「地下3階の旧ラックがまだ生きている……ここから犯人へ逆接続するぞ。」'],
            [64, 75, 'ナレーション「迫るタイムリミット。次週、ついに首謀者と直接対峙する――。」'],
          ],
        },
        {
          id: 'cz_3',
          num: 3,
          title: '第3話「ゼロからの逆襲」',
          duration: 80,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: '東京全域の大規模停電まで残り15分。レンは自ら罠に飛び込み、ZEROのメインAIとの最終コード戦に挑む。',
          script: [
            [0, 12, '♪ オープニングテーマ『Neon Signal』'],
            [13, 25, 'ZERO「ようこそ、蒼井レン。君がこの暗号を解くのにあと何分かかるかな？」'],
            [26, 39, 'レン「暗号じゃない。これはお前が3年前に書いた防衛プログラムの反転コードだ。」'],
            [40, 54, 'ユナ「先輩、防衛ライン突破されます！あと60秒！」'],
            [55, 68, 'レン「パッチ適用完了――チェックメイトだ、ZERO。」'],
            [69, 80, '♪ エンディングテーマ『After Midnight』 — 次回もお楽しみに！'],
          ],
        },
      ],
    },
    {
      id: 'dr_timeloop',
      title: '恋はタイムループのあとで',
      channel: 'スカイ放送',
      day: '火',
      airTime: '22:00',
      genre: 'romance',
      genreLabel: 'ラブコメ',
      expiresDays: 1,
      rank: 2,
      likes: 159400,
      scene: 'sakura_sunset',
      posterGrad: 'linear-gradient(135deg, #be185d, #ec4899, #fb923c)',
      emoji: '🌸',
      cast: '白石ヒナ / 瀬戸ハルト / 宮本ミオ',
      leadPair: ['ヒナ', 'ハルト'],
      summary: '初デートの待ち合わせに失敗した瞬間、なぜか同じ日曜日の朝9時に戻ってしまう編集者・ヒナ。完璧なデートを目指して何度もやり直すうち、クールな同僚ハルトの意外な本音を知っていく胸キュンタイムループ・ラブコメ。',
      episodes: [
        {
          id: 'tl_1',
          num: 1,
          title: '第1話「5回目のコーヒーこぼし事件」',
          duration: 70,
          airDate: '12月8日放送',
          expiresDays: 1,
          desc: '大事な初デート当日、寝坊・雨・カフェでのハプニングが連続し、気づけばまた朝9時の目覚まし時計が鳴っていた。',
          script: [
            [0, 12, '♪ オープニングテーマ『Repeat My Heart』'],
            [13, 23, 'ヒナ「うそでしょ！？また日曜日の朝9時！？これで今日、5回目なんだけど！」'],
            [24, 35, 'ハルト「あれ、白石さん。今日は傘持ってきたんだね。天気予報、晴れだったのに。」'],
            [36, 48, 'ヒナ「（心の中：あと3分で通り雨が降るって、私もう知ってるんだから！）」'],
            [49, 60, 'ハルト「……ねえ、さっきから俺が言うセリフ、全部先回りしてない？」'],
            [61, 70, 'ヒナ「えっ！？ば、バレた……！？（次話へつづく）」'],
          ],
        },
        {
          id: 'tl_2',
          num: 2,
          title: '第2話「傘の下の秘密」',
          duration: 70,
          airDate: '12月15日放送',
          expiresDays: 4,
          desc: '実はハルトも同じ日曜日を繰り返していたことが発覚！？2人でループ脱出の条件を探し始める。',
          script: [
            [0, 12, '♪ オープニングテーマ『Repeat My Heart』'],
            [13, 25, 'ハルト「白石さんもループしてるんだろ。俺は今日で12回目だよ。」'],
            [26, 38, 'ヒナ「じゅ、12回！？じゃあ昨日私が派手に転んだのも全部見てたの！？」'],
            [39, 53, 'ハルト「うん。だから今回は転ぶ前に手を繋ごうと思って、ずっと待ってた。」'],
            [54, 70, 'ヒナ「……反則だよ、そんなの。時計の針が、初めて18時を越えた！」'],
          ],
        },
        {
          id: 'tl_3',
          num: 3,
          title: '第3話「明日へ進む約束」',
          duration: 75,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: 'ループの謎が解けた夕暮れの観覧車。本当に伝えたかった一言を胸に、2人は新しい月曜日を迎える。',
          script: [
            [0, 12, '♪ オープニングテーマ『Repeat My Heart』'],
            [13, 27, 'ヒナ「もし明日が来たら、もう何回もやり直せないんだよね。」'],
            [28, 43, 'ハルト「やり直せなくていい。失敗しても笑ってくれる人と一緒なら。」'],
            [44, 60, 'ヒナ「……ハルトくん、来週の日曜日も、またデートしてくれる？」'],
            [61, 75, '♪ エンディングテーマ『Monday Morning』 — ご視聴ありがとうございました！'],
          ],
        },
      ],
    },
    {
      id: 'dr_ramen',
      title: '深夜2時のラーメン屋台',
      channel: 'テレビユイト',
      day: '水',
      airTime: '24:00',
      genre: 'gourmet',
      genreLabel: 'グルメ',
      expiresDays: 5,
      rank: 3,
      likes: 128600,
      scene: 'warm_stall',
      posterGrad: 'linear-gradient(135deg, #451a03, #b45309, #f59e0b)',
      emoji: '🍜',
      cast: '大森ゲン / 小林サキ',
      leadPair: ['ゲン', 'サキ'],
      summary: '川沿いの路地に深夜2時だけ現れる赤提灯のラーメン屋台。無口な店主・ゲンが差し出す一杯の湯気が、残業帰りの会社員や夢に迷う若者たちの心をそっとほどいていく深夜飯テロ・ヒューマンドラマ。',
      episodes: [
        {
          id: 'rm_1',
          num: 1,
          title: '第1話「背脂しょうゆと始発待ち」',
          duration: 68,
          airDate: '12月9日放送',
          expiresDays: 5,
          desc: 'プレゼンに失敗して終電を逃した新入社員・サキ。冷たい風に吹かれながら辿り着いた屋台で、煮干し香る醤油ラーメンに出会う。',
          script: [
            [0, 12, '♪ オープニングテーマ『湯気の向こう側』'],
            [13, 24, 'ゲン「いらっしゃい。……ずいぶん冷えてるな。醤油、大盛りでいいか？」'],
            [25, 37, 'サキ「あ、並で……。すみません、今日ぜんぶダメで、お腹も空いてないんです。」'],
            [38, 50, '（ドンッと置かれる黄金色のスープ。立ち上るゆずと煮干しの香り）'],
            [51, 60, 'サキ「……おいしい。なんか急に涙出てきちゃった。」'],
            [61, 68, 'ゲン「熱いもん食って寝りゃ、だいたい明日はなんとかなるさ。」'],
          ],
        },
        {
          id: 'rm_2',
          num: 2,
          title: '第2話「味噌バターと遠い故郷」',
          duration: 68,
          airDate: '12月16日放送',
          expiresDays: 7,
          desc: '北海道から上京して3年目のバンドマンが、母から届いた手紙を握りしめて暖簾をくぐる。',
          script: [
            [0, 12, '♪ オープニングテーマ『湯気の向こう側』'],
            [13, 28, '客「大将、今日だけコーン多めの味噌バターってできます？」'],
            [29, 45, 'ゲン「あいよ。炒めたもやしを山盛りにしといた。冷めないうちに食いな。」'],
            [46, 68, '客「……地元に帰る前に、もう一回だけライブやってみます！ごちそうさま！」'],
          ],
        },
        {
          id: 'rm_3',
          num: 3,
          title: '第3話「塩ゆず麺と冬の星空」',
          duration: 72,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: '常連客たちが集う年末の屋台。店主ゲンの過去と、この屋台を続ける理由が静かに語られる。',
          script: [
            [0, 12, '♪ オープニングテーマ『湯気の向こう側』'],
            [13, 30, 'サキ「大将、なんでいつも深夜2時ぴったりに開けるんですか？」'],
            [31, 52, 'ゲン「一番しんどい時間帯に、明かりがひとつ点いてりゃ安心するだろ。」'],
            [53, 72, '♪ エンディングテーマ『赤提灯の帰り道』 — また来週もお待ちしています。'],
          ],
        },
      ],
    },
    {
      id: 'dr_aoba',
      title: '救命ドクター・アオバ',
      channel: 'セントラルTV',
      day: '木',
      airTime: '21:00',
      genre: 'medical',
      genreLabel: '医療',
      expiresDays: 6,
      rank: 4,
      likes: 112500,
      scene: 'medical_pulse',
      posterGrad: 'linear-gradient(135deg, #064e3b, #0d9488, #38bdf8)',
      emoji: '🩺',
      cast: '青葉タクミ / 篠原カエデ / 院長・水谷',
      leadPair: ['アオバ', 'カエデ'],
      summary: '都心最大級のER（救命救急センター）に赴任した若き外科医・青葉タクミ。「1秒でも諦めない」を信条に、チームと共に数々の難症例と命の現場に立ち向かう本格医療ドラマ。',
      episodes: [
        {
          id: 'ao_1',
          num: 1,
          title: '第1話「ゴールデンアワーの決断」',
          duration: 74,
          airDate: '12月10日放送',
          expiresDays: 6,
          desc: '多重事故のホットラインが鳴り響くER。搬送された重症患者を前に、アオバは常識外れの同時オペを提案する。',
          script: [
            [0, 12, '♪ オープニングテーマ『Heartbeat Horizon』'],
            [13, 25, 'カエデ「ホットライン！男性38歳、血圧70台に低下、到着まであと2分！」'],
            [26, 39, 'アオバ「初療室Aを空けて！エコーと輸血ルート、到着と同時に確保する！」'],
            [40, 54, '水谷「待て青葉、リスクが高すぎる。血管造影の結果を待ってからにしろ。」'],
            [55, 65, 'アオバ「待っていたら命が消えます。俺が必ず止血してみせます！」'],
            [66, 74, 'カエデ「血圧回復！心拍も安定……やりましたね、先生！」'],
          ],
        },
        {
          id: 'ao_2',
          num: 2,
          title: '第2話「研修医の長い夜」',
          duration: 72,
          airDate: '12月17日放送',
          expiresDays: 7,
          desc: '初めての夜間当直でパニックに陥った新人研修医。アオバが伝えた「患者の声を聴く」本当の意味とは。',
          script: [
            [0, 12, '♪ オープニングテーマ『Heartbeat Horizon』'],
            [13, 32, 'アオバ「モニターの数値だけ見るな。患者さんの手の冷たさ、呼吸の深さを感じろ。」'],
            [33, 55, 'カエデ「アオバ先生、患者さんのご家族が感謝を伝えたいと待っています。」'],
            [56, 72, 'アオバ「俺たちの仕事は、明日へバトンを繋ぐことだ。さあ、次の回診へ行くぞ。」'],
          ],
        },
        {
          id: 'ao_3',
          num: 3,
          title: '第3話「奇跡のチームオペ」',
          duration: 76,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: '停電警報が鳴る台風直撃の夜。非常電源のもと、ER総力戦の緊急手術が幕を開ける。',
          script: [
            [0, 12, '♪ オープニングテーマ『Heartbeat Horizon』'],
            [13, 34, '水谷「非常電源切り替え完了！ここからは全員のチームワークが勝負だ！」'],
            [35, 58, 'アオバ「メス。……よし、バイパス開通！血流、完全に回復しました！」'],
            [59, 76, '♪ エンディングテーマ『Dawn Light』 — 次週スペシャル放送決定！'],
          ],
        },
      ],
    },
    {
      id: 'dr_starlight',
      title: '星降る天文台のふたり',
      channel: 'ユイトテレビ',
      day: '金',
      airTime: '22:00',
      genre: 'scifi',
      genreLabel: 'SF・青春',
      expiresDays: 4,
      rank: 5,
      likes: 94800,
      scene: 'starry_dome',
      posterGrad: 'linear-gradient(135deg, #1e1b4b, #4338ca, #818cf8)',
      emoji: '🔭',
      cast: '星野ソラ / 天宮ツキ',
      leadPair: ['ソラ', 'ツキ'],
      summary: '廃校寸前の高校天文部に残ったソラと、不思議な望遠鏡を抱えた転校生・ツキ。ある夜、望遠鏡が捉えたのは「10年後の地球」から届いた微弱な光信号だった――。',
      episodes: [
        {
          id: 'st_1',
          num: 1,
          title: '第1話「10年後のモールス信号」',
          duration: 70,
          airDate: '12月11日放送',
          expiresDays: 4,
          desc: 'ふたご座流星群の夜、屋上の古い望遠鏡が突然青白く発光し、見知らぬ座標データを映し出す。',
          script: [
            [0, 12, '♪ オープニングテーマ『Parallax』'],
            [13, 27, 'ソラ「ねえツキ、この星、昨日まで星図に載ってなかったよね……点滅してる！」'],
            [28, 43, 'ツキ「星じゃないよ。あれは10年後の私たちが送った、光のメッセージなんだ。」'],
            [44, 58, 'ソラ「10年後！？……『ドームを守れ』って書いてあるよ！」'],
            [59, 70, 'ナレーション「星空が繋ぐ2つの時間。青春SFミステリー、開幕。」'],
          ],
        },
        {
          id: 'st_2',
          num: 2,
          title: '第2話「消えゆく星座の秘密」',
          duration: 70,
          airDate: '12月18日放送',
          expiresDays: 7,
          desc: '天文台取り壊し計画を知った2人は、全校生徒を巻き込んだプラネタリウム上映会を企画する。',
          script: [
            [0, 12, '♪ オープニングテーマ『Parallax』'],
            [13, 35, 'ツキ「みんなの記憶に残る星空を作れたら、きっと未来は変わるはず。」'],
            [36, 56, 'ソラ「じゃあ今夜、この街で一番きれいな流星群を降らせよう！」'],
            [57, 70, '♪ エンディングテーマ『Starlight Echo』'],
          ],
        },
        {
          id: 'st_3',
          num: 3,
          title: '第3話「流星群の約束」',
          duration: 74,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: 'いよいよ迎えた上映会当日。厚い雲が夜空を覆う中、2人が空へ放った光が奇跡を起こす。',
          script: [
            [0, 12, '♪ オープニングテーマ『Parallax』'],
            [13, 38, 'ソラ「雲が晴れた……！見てツキ、空いっぱいに流星が降ってる！」'],
            [39, 60, 'ツキ「ありがとう、ソラ。10年後の未来でも、きっとまたここで会えるね。」'],
            [61, 74, '♪ エンディングテーマ『Starlight Echo』'],
          ],
        },
      ],
    },
    {
      id: 'dr_kagemaru',
      title: '江戸謎解き同心・影丸',
      channel: '時代劇チャンネルY',
      day: '日',
      airTime: '21:00',
      genre: 'mystery',
      genreLabel: 'ミステリー',
      expiresDays: 3,
      rank: 6,
      likes: 87300,
      scene: 'edo_moon',
      posterGrad: 'linear-gradient(135deg, #1c1917, #7c2d12, #d97706)',
      emoji: '🏮',
      cast: '風間影丸 / お鈴',
      leadPair: ['影丸', 'お鈴'],
      summary: '昼は昼行灯の南町奉行所同心、夜は鋭い観察眼で奇々怪々な難事件を解き明かす「影丸」。からくり屋敷の密室、消えた千両箱――江戸の町に潜むトリックを鮮やかに暴く痛快時代劇ミステリー！',
      episodes: [
        {
          id: 'kg_1',
          num: 1,
          title: '第1話「からくり長屋の消えた千両箱」',
          duration: 72,
          airDate: '12月13日放送',
          expiresDays: 3,
          desc: '厳重に鍵が掛かっていた蔵から千両箱が忽然と消えた。現場に残されていたのは、1枚の濡れた和紙だけだった。',
          script: [
            [0, 12, '♪ オープニングテーマ『月影の調べ』'],
            [13, 27, 'お鈴「影丸の旦那！大変です、越後屋の蔵から千両箱が煙のように消えました！」'],
            [28, 43, '影丸「ふむ……鍵は内側から掛かり、格子にも傷ひとつなし。実に面白き仕掛けよ。」'],
            [44, 59, '影丸「床下の水路と滑車を使えば、蔵を開けずに箱を運べる。――お主だな、番頭！」'],
            [60, 72, 'お鈴「お見事です、旦那！江戸の夜にまた平穏が戻りましたね！」'],
          ],
        },
        {
          id: 'kg_2',
          num: 2,
          title: '第2話「満月と幽霊船の謎」',
          duration: 72,
          airDate: '12月20日放送',
          expiresDays: 7,
          desc: '隅田川に毎晩現れるという青い光を放つ幽霊船。影丸とお鈴は小舟で霧の中へ漕ぎ出す。',
          script: [
            [0, 12, '♪ オープニングテーマ『月影の調べ』'],
            [13, 35, '影丸「幽霊の正体は、鏡と提灯を使った影絵よ。密輸船の目くらましとは手が込んでおる。」'],
            [36, 58, '影丸「御用だ！神妙に縄につけい！」'],
            [59, 72, '♪ エンディングテーマ『隅田川夜曲』'],
          ],
        },
      ],
    },
  ];

  // =========================================================================
  // 1. ユーティリティ
  // =========================================================================
  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function formatLikes(n) {
    const v = Number(n) || 0;
    if (v >= 10000) return `${(v / 10000).toFixed(1)}万`;
    return v.toLocaleString('ja-JP');
  }

  function formatExpireBadge(days) {
    if (days <= 1) return { text: '本日配信終了', urgent: true };
    if (days <= 2) return { text: `あと${days}日で終了`, urgent: true };
    return { text: `あと${days}日`, urgent: false };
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

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function parseScriptLine(raw) {
    if (!raw) return { type: 'none', speaker: '', text: '', emotion: 'normal' };
    const line = String(raw).trim();

    if (line.startsWith('♪')) {
      return {
        type: line.includes('エンディング') ? 'ending' : 'music',
        speaker: '',
        text: line,
        emotion: 'calm',
      };
    }
    if (line.startsWith('（') && line.endsWith('）')) {
      return { type: 'action', speaker: '', text: line, emotion: 'warm' };
    }

    const m = /^([^「]+)「([\s\S]+)」$/.exec(line);
    if (m) {
      const speaker = m[1].trim();
      const text = m[2].trim();
      if (speaker === 'ナレーション') {
        return { type: 'narration', speaker, text, emotion: 'narrate' };
      }
      let emotion = 'normal';
      if (/御用だ|チェックメイト|突破|停電|血圧|ホットライン|待て|止血|非常電源/.test(text)) emotion = 'intense';
      else if (/！？|うそでしょ|バレた|大変|違います/.test(text)) emotion = 'shock';
      else if (/反則|手を繋|デート|笑って|ありがとう|おいしい|涙/.test(text)) emotion = 'warm';
      else if (/！/.test(text)) emotion = 'excited';
      else if (/……/.test(text)) emotion = 'serious';
      return { type: 'dialogue', speaker, text, emotion };
    }

    return { type: 'narration', speaker: '', text: line, emotion: 'normal' };
  }

  // =========================================================================
  // 2. シネマティック・ドラマ再生エンジン（キャラ演技・カメラワーク・多層背景・マルチトラックBGM）
  // =========================================================================
  class DramaPlayerEngine {
    constructor(canvas, onTick, onEnded) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onTick = onTick;
      this.onEnded = onEnded;

      this.drama = null;
      this.episode = null;
      this.duration = 70;
      this.currentTime = 0;
      this.playing = false;
      this.rate = 1;
      this.volume = 0.65;
      this.muted = false;
      this.subtitlesOn = true;
      this.cinemaBars = true;

      this.rafId = null;
      this.lastTs = 0;
      this.audioCtx = null;
      this.masterGain = null;
      this.bgmTimer = null;
      this.stepIdx = 0;
      this.lastCutIdx = -1;

      // パーティクル（雨・桜・星・湯気・ボケ光）
      this.particles = Array.from({ length: 120 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.35 + Math.random() * 0.95, // 奥行きレイヤー
        speed: 0.18 + Math.random() * 0.65,
        size: 1.5 + Math.random() * 4.2,
        phase: Math.random() * Math.PI * 2,
        char: String.fromCharCode(0x30a0 + (i % 64)),
      }));

      // 玉ボケ用ライト
      this.bokeh = Array.from({ length: 16 }, () => ({
        x: Math.random(),
        y: 0.15 + Math.random() * 0.7,
        r: 18 + Math.random() * 46,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    load(drama, episode, startSec = 0) {
      this.stopAudio();
      this.drama = drama;
      this.episode = episode;
      this.duration = episode.duration || 70;
      this.currentTime = Math.max(0, Math.min(this.duration - 0.5, startSec || 0));
      this.stepIdx = 0;
      this.lastCutIdx = -1;
      this.drawFrame(this.currentTime);
      this.onTick?.(this.currentTime, this.duration);
    }

    play() {
      if (this.playing) return;
      if (this.currentTime >= this.duration - 0.5) this.currentTime = 0;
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

    setSubtitles(on) {
      this.subtitlesOn = Boolean(on);
      this.drawFrame(this.currentTime);
    }

    setCinemaBars(on) {
      this.cinemaBars = Boolean(on);
      this.drawFrame(this.currentTime);
    }

    syncGain() {
      if (this.masterGain && this.audioCtx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.22, this.audioCtx.currentTime, 0.04);
      }
    }

    // ---- マルチトラックBGM & ドラマSE ----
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

        const scene = this.drama?.scene || 'cyber_rain';
        const tracks = {
          cyber_rain: {
            ms: 230,
            bass: [73.42, 73.42, 87.31, 87.31, 65.41, 65.41, 82.41, 73.42],
            mel: [293.66, 349.23, 440.0, 349.23, 523.25, 440.0, 392.0, 329.63],
            chords: [[146.83, 220.0], [174.61, 261.63], [130.81, 196.0], [164.81, 246.94]],
            wave: 'sawtooth',
            filter: 1100,
            pulse: true,
          },
          sakura_sunset: {
            ms: 310,
            bass: [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 174.61, 196.0],
            mel: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
            chords: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]],
            wave: 'triangle',
            filter: 2200,
            pulse: false,
          },
          warm_stall: {
            ms: 380,
            bass: [110.0, 146.83, 130.81, 98.0],
            mel: [329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63, 293.66],
            chords: [[220.0, 261.63, 329.63], [196.0, 246.94, 293.66]],
            wave: 'sine',
            filter: 1500,
            pulse: false,
          },
          medical_pulse: {
            ms: 240,
            bass: [110.0, 110.0, 130.81, 130.81, 98.0, 98.0, 123.47, 110.0],
            mel: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0],
            chords: [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63]],
            wave: 'triangle',
            filter: 1700,
            pulse: true,
          },
          starry_dome: {
            ms: 340,
            bass: [98.0, 123.47, 130.81, 146.83],
            mel: [587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 493.88, 587.33],
            chords: [[196.0, 246.94, 293.66, 369.99], [164.81, 196.0, 246.94, 293.66]],
            wave: 'sine',
            filter: 2600,
            pulse: false,
          },
          edo_moon: {
            ms: 320,
            bass: [110.0, 110.0, 116.54, 146.83],
            mel: [440.0, 466.16, 587.33, 659.25, 587.33, 466.16, 440.0, 329.63], // 都節音階風
            chords: [[220.0, 293.66], [233.08, 329.63]],
            wave: 'triangle',
            filter: 1600,
            pulse: false,
          },
        };
        const tr = tracks[scene] || tracks.cyber_rain;

        const playStep = () => {
          if (!this.playing || !this.audioCtx) return;
          const now = this.audioCtx.currentTime;
          const step = this.stepIdx++;
          const beatDur = (tr.ms / 1000) / Math.max(0.5, this.rate);

          // 1. ベース
          if (step % 2 === 0 || tr.pulse) {
            const bFreq = tr.bass[Math.floor(step / 2) % tr.bass.length];
            const bOsc = this.audioCtx.createOscillator();
            const bGain = this.audioCtx.createGain();
            bOsc.type = tr.pulse ? 'sawtooth' : 'sine';
            bOsc.frequency.setValueAtTime(bFreq, now);
            const bLp = this.audioCtx.createBiquadFilter();
            bLp.type = 'lowpass';
            bLp.frequency.value = 340;
            bGain.gain.setValueAtTime(0.001, now);
            bGain.gain.linearRampToValueAtTime(0.28, now + 0.02);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 1.6);
            bOsc.connect(bLp);
            bLp.connect(bGain);
            bGain.connect(this.masterGain);
            bOsc.start(now);
            bOsc.stop(now + beatDur * 1.7);
          }

          // 2. パッド和音（4ステップごと）
          if (step % 4 === 0) {
            const chord = tr.chords[Math.floor(step / 4) % tr.chords.length];
            chord.forEach((f) => {
              const pOsc = this.audioCtx.createOscillator();
              const pGain = this.audioCtx.createGain();
              pOsc.type = 'sine';
              pOsc.frequency.setValueAtTime(f, now);
              pGain.gain.setValueAtTime(0.001, now);
              pGain.gain.linearRampToValueAtTime(0.08, now + beatDur * 0.6);
              pGain.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 3.8);
              pOsc.connect(pGain);
              pGain.connect(this.masterGain);
              pOsc.start(now);
              pOsc.stop(now + beatDur * 3.9);
            });
          }

          // 3. メロディ（間を持たせてドラマらしく）
          if (step % 2 === 0 || (step % 8 === 5)) {
            const mFreq = tr.mel[step % tr.mel.length];
            const mOsc = this.audioCtx.createOscillator();
            const mLp = this.audioCtx.createBiquadFilter();
            const mGain = this.audioCtx.createGain();
            mOsc.type = tr.wave;
            mOsc.frequency.setValueAtTime(mFreq, now);
            mLp.type = 'lowpass';
            mLp.frequency.value = tr.filter;
            mGain.gain.setValueAtTime(0.001, now);
            mGain.gain.linearRampToValueAtTime(0.18, now + 0.025);
            mGain.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 1.9);
            mOsc.connect(mLp);
            mLp.connect(mGain);
            mGain.connect(this.masterGain);
            mOsc.start(now);
            mOsc.stop(now + beatDur * 2.0);
          }

          // 4. シーン別リズム／環境アクセント
          if (scene === 'medical_pulse' && step % 4 === 0) {
            // 心電図の微かなピッ音
            const beep = this.audioCtx.createOscillator();
            const bg = this.audioCtx.createGain();
            beep.type = 'sine';
            beep.frequency.setValueAtTime(980, now);
            bg.gain.setValueAtTime(0.001, now);
            bg.gain.linearRampToValueAtTime(0.06, now + 0.01);
            bg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            beep.connect(bg);
            bg.connect(this.masterGain);
            beep.start(now);
            beep.stop(now + 0.09);
          } else if (scene === 'edo_moon' && step % 8 === 0) {
            // 拍子木風クリック
            const cl = this.audioCtx.createOscillator();
            const cg = this.audioCtx.createGain();
            cl.type = 'square';
            cl.frequency.setValueAtTime(1400, now);
            cl.frequency.exponentialRampToValueAtTime(520, now + 0.04);
            cg.gain.setValueAtTime(0.07, now);
            cg.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            cl.connect(cg);
            cg.connect(this.masterGain);
            cl.start(now);
            cl.stop(now + 0.06);
          }
        };

        playStep();
        this.bgmTimer = setInterval(playStep, Math.max(120, Math.round(tr.ms / this.rate)));
      } catch {
        // 無音フォールバック
      }
    }

    playCueSE(emotion) {
      if (!this.audioCtx || !this.masterGain || this.muted || !this.playing) return;
      try {
        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        if (emotion === 'intense' || emotion === 'shock') {
          // ドラマチック・インパクト音
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);
          g.gain.setValueAtTime(0.32, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        } else if (emotion === 'warm') {
          // きらめきチャイム
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1318.5, now + 0.08);
          g.gain.setValueAtTime(0.11, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        } else {
          return;
        }
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.38);
      } catch {
        // ignore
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

    getCurrentCue(t) {
      const list = this.episode?.script || [];
      for (let i = 0; i < list.length; i++) {
        const [start, end, line] = list[i];
        if (t >= start && t <= end) {
          return {
            index: i,
            start,
            end,
            localT: t - start,
            progress: Math.max(0, Math.min(1, (t - start) / Math.max(0.1, end - start))),
            raw: line,
            ...parseScriptLine(line),
          };
        }
      }
      return { index: -1, start: 0, end: 0, localT: 0, progress: 0, raw: '', type: 'none', speaker: '', text: '', emotion: 'normal' };
    }

    // ---- 背景シーン描画（6作品それぞれ高精細化） ----
    drawSceneBackground(c, w, h, t, scene, cue) {
      const intense = cue.emotion === 'intense' || cue.emotion === 'shock';

      if (scene === 'cyber_rain') {
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#020617');
        bg.addColorStop(0.5, intense ? '#170f2e' : '#0b1936');
        bg.addColorStop(1, '#1e3a8a');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 遠景サーチライト
        for (let i = 0; i < 2; i++) {
          const angle = Math.sin(t * 0.45 + i * 2.1) * 0.35;
          c.save();
          c.translate(w * (0.25 + i * 0.5), h * 0.9);
          c.rotate(angle);
          const beam = c.createLinearGradient(0, 0, 0, -h * 1.1);
          beam.addColorStop(0, 'rgba(6, 182, 212, 0.2)');
          beam.addColorStop(1, 'rgba(6, 182, 212, 0)');
          c.fillStyle = beam;
          c.beginPath();
          c.moveTo(-18, 0);
          c.lineTo(-95, -h * 1.1);
          c.lineTo(95, -h * 1.1);
          c.lineTo(18, 0);
          c.closePath();
          c.fill();
          c.restore();
        }

        // 遠景・近景の多層渋谷ビル群
        for (let layer = 0; layer < 2; layer++) {
          const count = layer === 0 ? 15 : 10;
          const speed = layer === 0 ? 5 : 14;
          const bw = w / (count - 2);
          for (let i = 0; i < count; i++) {
            const bx = i * bw - ((t * speed) % bw);
            const bh = (layer === 0 ? 180 : 125) + (((i * 67 + layer * 41) % 150));
            c.fillStyle = layer === 0 ? 'rgba(15, 23, 42, 0.72)' : 'rgba(2, 6, 23, 0.92)';
            c.fillRect(bx, h - bh, bw - 8, bh);

            // ビル大型モニター＆窓ネオン
            const neonColor =
              intense && i % 3 === 0
                ? 'rgba(239, 68, 68, 0.48)'
                : i % 2 === 0
                ? 'rgba(6, 182, 212, 0.34)'
                : 'rgba(236, 72, 153, 0.28)';
            c.fillStyle = neonColor;
            if (layer === 1 && i % 3 === 1) {
              // 大型ビジョン
              c.fillRect(bx + 8, h - bh + 18, bw - 24, 38);
              c.fillStyle = 'rgba(255,255,255,0.75)';
              c.font = '900 10px monospace';
              c.textAlign = 'left';
              c.fillText(intense ? 'ALERT // ZERO' : 'SHIBUYA LIVE', bx + 13, h - bh + 40);
            } else {
              for (let wy = h - bh + 14; wy < h - 55; wy += 16) {
                if ((wy + i * 7) % 3 !== 0) c.fillRect(bx + 9, wy, bw - 26, 6);
              }
            }
          }
        }

        // 信号機（渋谷スクランブル赤一斉点灯演出）
        const sigX = w * 0.14;
        const sigY = h * 0.24;
        c.fillStyle = '#0f172a';
        drawRoundedRect(c, sigX, sigY, 74, 24, 6);
        c.fill();
        const allRed = intense || (Math.floor(t) % 6 >= 2);
        [0, 1, 2].forEach((idx) => {
          c.fillStyle = idx === 2 || allRed ? '#ef4444' : 'rgba(255,255,255,0.12)';
          c.beginPath();
          c.arc(sigX + 15 + idx * 22, sigY + 12, 6.5, 0, Math.PI * 2);
          c.fill();
        });

        // 濡れた路面のネオン反射
        const road = c.createLinearGradient(0, h * 0.78, 0, h);
        road.addColorStop(0, 'rgba(6, 182, 212, 0.22)');
        road.addColorStop(1, 'rgba(2, 6, 23, 0.96)');
        c.fillStyle = road;
        c.fillRect(0, h * 0.78, w, h * 0.22);

        // デジタルコード＆雨粒
        c.font = '700 11px monospace';
        this.particles.slice(0, 24).forEach((p) => {
          const cx = p.x * w;
          const cy = ((p.y * h + t * (65 + p.speed * 75)) % (h * 0.78));
          c.fillStyle = intense ? 'rgba(248, 113, 113, 0.28)' : 'rgba(34, 211, 238, 0.22)';
          c.fillText(p.char, cx, cy);
        });
        c.strokeStyle = 'rgba(186, 230, 253, 0.42)';
        c.lineWidth = 1.3;
        this.particles.forEach((p) => {
          const rx = (p.x * w + t * 55 * p.z) % w;
          const ry = (p.y * h + t * (340 + p.speed * 260) * p.z) % h;
          c.beginPath();
          c.moveTo(rx, ry);
          c.lineTo(rx - 5 * p.z, ry + 20 * p.z);
          c.stroke();
        });

        // 緊急アラート・グリッチ走査線
        if (intense) {
          c.fillStyle = `rgba(239, 68, 68, ${(0.08 + 0.08 * Math.sin(t * 14)).toFixed(3)})`;
          c.fillRect(0, 0, w, h);
          const scanY = (t * 280) % h;
          c.fillStyle = 'rgba(254, 202, 202, 0.16)';
          c.fillRect(0, scanY, w, 4);
        }
      } else if (scene === 'sakura_sunset') {
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#3b0764');
        bg.addColorStop(0.38, '#be185d');
        bg.addColorStop(0.72, '#fb7185');
        bg.addColorStop(1, '#fde047');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 夕日＆レンズフレア
        const sunX = w * 0.62;
        const sunY = h * 0.56;
        const glow = c.createRadialGradient(sunX, sunY, 16, sunX, sunY, 210);
        glow.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
        glow.addColorStop(0.3, 'rgba(253, 224, 71, 0.45)');
        glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, w, h);

        // ゆっくり回る遠景の観覧車
        const fx = w * 0.24;
        const fy = h * 0.56;
        const fr = 108;
        c.save();
        c.strokeStyle = 'rgba(88, 28, 135, 0.46)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(fx, fy, fr, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(fx, fy);
        c.lineTo(fx - 46, h);
        c.moveTo(fx, fy);
        c.lineTo(fx + 46, h);
        c.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + t * 0.14;
          const gx = fx + Math.cos(a) * fr;
          const gy = fy + Math.sin(a) * fr;
          c.beginPath();
          c.moveTo(fx, fy);
          c.lineTo(gx, gy);
          c.stroke();
          c.fillStyle = 'rgba(254, 240, 138, 0.85)';
          c.fillRect(gx - 5, gy - 4, 10, 9);
        }
        c.restore();

        // 街並みシルエット
        c.fillStyle = 'rgba(59, 7, 100, 0.62)';
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 48) {
          const rh = 65 + ((x * 19) % 54);
          c.lineTo(x, h - rh);
          c.lineTo(x + 44, h - rh);
        }
        c.lineTo(w, h);
        c.closePath();
        c.fill();

        // タイムループ象徴の透かし時計（回想・ループ語句で浮かぶ）
        if (/ループ|回目|時計|朝9時|18時/.test(cue.text)) {
          c.save();
          c.translate(w * 0.5, h * 0.42);
          c.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          c.lineWidth = 3;
          c.beginPath();
          c.arc(0, 0, 115, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(-t * 3.2) * 84, Math.sin(-t * 3.2) * 84);
          c.moveTo(0, 0);
          c.lineTo(Math.cos(-t * 0.5) * 52, Math.sin(-t * 0.5) * 52);
          c.stroke();
          c.restore();
        }

        // 舞い散る桜（手前ボケ含む）
        this.particles.forEach((p) => {
          const px = ((p.x * w - t * (48 + p.speed * 58) * p.z) % w + w) % w;
          const py = ((p.y * h + t * (28 + p.speed * 46) * p.z + Math.sin(t * 2.2 + p.phase) * 18) % h);
          c.fillStyle = p.z > 1.05 ? 'rgba(255, 228, 242, 0.42)' : 'rgba(255, 236, 246, 0.88)';
          c.beginPath();
          c.ellipse(px, py, p.size * 2.1 * p.z, p.size * p.z, t * 1.4 + p.phase, 0, Math.PI * 2);
          c.fill();
        });
      } else if (scene === 'warm_stall') {
        const bg = c.createRadialGradient(w * 0.5, h * 0.52, 35, w * 0.5, h * 0.5, w * 0.68);
        bg.addColorStop(0, '#b45309');
        bg.addColorStop(0.45, '#451a03');
        bg.addColorStop(1, '#090707');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 玉ボケ（夜の川辺の街灯）
        this.bokeh.forEach((b) => {
          const alpha = 0.08 + 0.05 * Math.sin(t * 1.4 + b.phase);
          c.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
          c.beginPath();
          c.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
          c.fill();
        });

        // 屋台の屋根と揺れる暖簾（のれん）
        c.fillStyle = '#1c1917';
        c.fillRect(0, 34, w, 34);
        for (let i = 0; i < 6; i++) {
          const nx = 90 + i * 130;
          const sway = Math.sin(t * 1.6 + i * 0.7) * 5;
          c.fillStyle = '#7c2d12';
          c.beginPath();
          c.moveTo(nx, 68);
          c.lineTo(nx + 108, 68);
          c.lineTo(nx + 108 + sway, 145);
          c.lineTo(nx + sway, 145);
          c.closePath();
          c.fill();
          c.fillStyle = 'rgba(254, 243, 199, 0.8)';
          c.font = '900 22px serif';
          c.textAlign = 'center';
          c.fillText(['深', '夜', '二', '時', '屋', '台'][i], nx + 54 + sway * 0.5, 114);
        }

        // 赤提灯（発光ハロー付き）
        const sway = Math.sin(t * 1.9) * 7;
        const lx = w * 0.16 + sway;
        const ly = h * 0.37;
        const lGlow = c.createRadialGradient(lx, ly, 10, lx, ly, 115);
        lGlow.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
        lGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        c.fillStyle = lGlow;
        c.fillRect(lx - 120, ly - 120, 240, 240);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.ellipse(lx, ly, 34, 52, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#1c1917';
        c.fillRect(lx - 18, ly - 56, 36, 9);
        c.fillRect(lx - 18, ly + 48, 36, 9);
        c.fillStyle = '#fef3c7';
        c.font = '900 22px serif';
        c.textAlign = 'center';
        c.fillText('麺', lx, ly + 7);

        // カウンター＆黄金スープのラーメン丼
        c.fillStyle = '#29150b';
        c.fillRect(0, h * 0.77, w, h * 0.23);
        const bx = w * 0.5;
        const by = h * 0.78;
        c.fillStyle = '#1c1917';
        c.beginPath();
        c.ellipse(bx, by, 76, 26, 0, 0, Math.PI);
        c.fill();
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.ellipse(bx, by - 4, 68, 16, 0, 0, Math.PI * 2);
        c.fill();
        // チャーシュー・なると・ネギ
        c.fillStyle = '#9a3412';
        c.beginPath();
        c.ellipse(bx - 22, by - 5, 16, 8, -0.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(bx + 24, by - 6, 11, 6, 0.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#16a34a';
        for (let k = -10; k <= 12; k += 6) {
          c.fillRect(bx + k, by - 8 + (k % 3), 5, 3);
        }

        // 立ち上る湯気
        this.particles.slice(0, 42).forEach((p) => {
          const sy = ((p.y - t * (0.11 + p.speed * 0.14)) % 1 + 1) % 1;
          const sx = w * 0.37 + p.x * (w * 0.26) + Math.sin(t * 1.5 + p.phase) * 26;
          c.fillStyle = `rgba(255, 247, 237, ${(sy * 0.14).toFixed(3)})`;
          c.beginPath();
          c.arc(sx, sy * h * 0.78, 16 + p.size * 6, 0, Math.PI * 2);
          c.fill();
        });
      } else if (scene === 'medical_pulse') {
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#02131d');
        bg.addColorStop(1, '#042530');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 無影灯の柔らかいフレア
        const lamp = c.createRadialGradient(w * 0.5, 40, 10, w * 0.5, 40, 260);
        lamp.addColorStop(0, 'rgba(186, 230, 253, 0.24)');
        lamp.addColorStop(1, 'rgba(14, 165, 233, 0)');
        c.fillStyle = lamp;
        c.fillRect(0, 0, w, h);

        // グリッド
        c.strokeStyle = 'rgba(45, 212, 191, 0.12)';
        c.lineWidth = 1;
        for (let x = 0; x < w; x += 36) {
          c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
        }
        for (let y = 0; y < h; y += 36) {
          c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
        }

        // 心拍数＆バイタル数値（セリフに連動！）
        const critical = /血圧70|リスク|命が消え|非常電源|ホットライン/.test(cue.text);
        const bpm = critical ? Math.round(136 + Math.sin(t * 5) * 6) : Math.round(74 + Math.sin(t * 2) * 2);
        const bp = critical ? '74/42' : '118/76';
        const spo2 = critical ? 91 : 99;

        // バイタルモニターUIパネル
        c.fillStyle = 'rgba(2, 16, 24, 0.68)';
        drawRoundedRect(c, 26, 56, 200, 108, 10);
        c.fill();
        c.strokeStyle = critical ? 'rgba(248, 113, 113, 0.6)' : 'rgba(45, 212, 191, 0.45)';
        c.lineWidth = 1.5;
        c.stroke();

        c.textAlign = 'left';
        c.fillStyle = critical ? '#f87171' : '#2dd4bf';
        c.font = '800 12px monospace';
        c.fillText('ECG  HR (bpm)', 40, 76);
        c.font = '900 32px monospace';
        c.fillText(String(bpm), 40, 109);
        c.fillStyle = '#38bdf8';
        c.font = '800 13px monospace';
        c.fillText(`SpO2: ${spo2}%   BP: ${bp}`, 40, 142);

        // 心電図波形（スピードが心拍に連動）
        const ecgSpeed = critical ? 1.45 : 0.82;
        c.strokeStyle = critical ? '#fb7185' : '#2dd4bf';
        c.lineWidth = 3;
        c.beginPath();
        const midY = h * 0.48;
        for (let x = 0; x <= w; x += 4) {
          const phase = ((x / 175) - t * ecgSpeed) % 1;
          const p = phase < 0 ? phase + 1 : phase;
          let dy = 0;
          if (p > 0.42 && p < 0.46) dy = -24;
          else if (p >= 0.46 && p < 0.5) dy = -102;
          else if (p >= 0.5 && p < 0.54) dy = 44;
          else if (p >= 0.62 && p < 0.72) dy = -18 * Math.sin(((p - 0.62) / 0.1) * Math.PI);
          if (x === 0) c.moveTo(x, midY + dy);
          else c.lineTo(x, midY + dy);
        }
        c.stroke();
      } else if (scene === 'starry_dome') {
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#020617');
        bg.addColorStop(0.45, '#171547');
        bg.addColorStop(0.82, '#312e81');
        bg.addColorStop(1, '#1e1b4b');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 天の川帯
        c.save();
        c.translate(w * 0.5, h * 0.42);
        c.rotate(-0.34);
        const milky = c.createLinearGradient(0, -110, 0, 110);
        milky.addColorStop(0, 'rgba(129, 140, 248, 0)');
        milky.addColorStop(0.5, 'rgba(165, 180, 252, 0.2)');
        milky.addColorStop(1, 'rgba(129, 140, 248, 0)');
        c.fillStyle = milky;
        c.fillRect(-w, -110, w * 2, 220);
        c.restore();

        // きらめく星空＆星座線
        const stars = this.particles.slice(0, 95);
        stars.forEach((p) => {
          const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + p.phase));
          c.fillStyle = `rgba(224, 231, 255, ${alpha.toFixed(2)})`;
          c.beginPath();
          c.arc(p.x * w, p.y * (h * 0.78), p.size * 0.65, 0, Math.PI * 2);
          c.fill();
        });
        c.strokeStyle = 'rgba(165, 243, 252, 0.16)';
        c.lineWidth = 1;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const s = stars[i];
          if (i === 0) c.moveTo(s.x * w, s.y * h * 0.55);
          else c.lineTo(s.x * w, s.y * h * 0.55);
        }
        c.stroke();

        // 複数の流星群
        const meteorCount = /流星|空いっぱい/.test(cue.text) ? 5 : 2;
        for (let m = 0; m < meteorCount; m++) {
          const shoot = (t * (0.38 + m * 0.11) + m * 0.27) % 1;
          const sx = w * (0.95 - m * 0.12) - shoot * w * 0.65;
          const sy = h * (0.08 + m * 0.09) + shoot * h * 0.32;
          const mg = c.createLinearGradient(sx, sy, sx + 85, sy - 38);
          mg.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
          mg.addColorStop(1, 'rgba(129, 140, 248, 0)');
          c.strokeStyle = mg;
          c.lineWidth = 2.6;
          c.beginPath();
          c.moveTo(sx, sy);
          c.lineTo(sx + 85, sy - 38);
          c.stroke();
        }

        // モールス信号の発光星
        const blink = Math.sin(t * 9) > 0.2 ? 1 : 0.2;
        const px = w * 0.52;
        const py = h * 0.24;
        const pGlow = c.createRadialGradient(px, py, 2, px, py, 34 * blink);
        pGlow.addColorStop(0, `rgba(103, 232, 249, ${blink})`);
        pGlow.addColorStop(1, 'rgba(103, 232, 249, 0)');
        c.fillStyle = pGlow;
        c.beginPath();
        c.arc(px, py, 38, 0, Math.PI * 2);
        c.fill();

        // 天文台ドーム＆望遠鏡シルエット
        c.fillStyle = '#090b1d';
        c.beginPath();
        c.arc(w * 0.5, h * 0.92, 165, Math.PI, 0);
        c.fill();
        c.fillRect(0, h * 0.85, w, h * 0.15);
        c.save();
        c.translate(w * 0.5, h * 0.78);
        c.rotate(-0.62 + Math.sin(t * 0.3) * 0.08);
        c.fillStyle = '#1e293b';
        c.fillRect(-10, -95, 20, 95);
        c.restore();
      } else {
        // edo_moon
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#090707');
        bg.addColorStop(0.55, '#431407');
        bg.addColorStop(0.82, '#7c2d12');
        bg.addColorStop(1, '#1c1917');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // 満月＆光輪
        const mx = w * 0.74;
        const my = h * 0.28;
        const mGlow = c.createRadialGradient(mx, my, 42, mx, my, 150);
        mGlow.addColorStop(0, 'rgba(254, 243, 199, 0.92)');
        mGlow.addColorStop(0.42, 'rgba(251, 191, 36, 0.28)');
        mGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        c.fillStyle = mGlow;
        c.fillRect(mx - 160, my - 160, 320, 320);
        c.fillStyle = '#fef3c7';
        c.beginPath();
        c.arc(mx, my, 56, 0, Math.PI * 2);
        c.fill();

        // 流れる夜雲
        c.fillStyle = 'rgba(28, 25, 23, 0.45)';
        for (let i = 0; i < 3; i++) {
          const cx = ((t * (16 + i * 7) + i * 320) % (w + 260)) - 130;
          c.beginPath();
          c.ellipse(cx, h * (0.24 + i * 0.07), 110, 18, 0, 0, Math.PI * 2);
          c.fill();
        }

        // 江戸の町並み＆五重塔シルエット
        c.fillStyle = '#0c0a09';
        c.beginPath();
        c.moveTo(0, h);
        c.lineTo(0, h * 0.73);
        c.lineTo(w * 0.26, h * 0.62);
        c.lineTo(w * 0.52, h * 0.73);
        c.lineTo(w * 0.78, h * 0.66);
        c.lineTo(w, h * 0.72);
        c.lineTo(w, h);
        c.closePath();
        c.fill();

        // 五重塔
        const px = w * 0.16;
        for (let lv = 0; lv < 5; lv++) {
          const rw = 66 - lv * 8;
          const ry = h * 0.69 - lv * 22;
          c.fillRect(px - rw * 0.35, ry, rw * 0.7, 16);
          c.beginPath();
          c.moveTo(px - rw * 0.62, ry + 5);
          c.lineTo(px + rw * 0.62, ry + 5);
          c.lineTo(px + rw * 0.4, ry - 6);
          c.lineTo(px - rw * 0.4, ry - 6);
          c.closePath();
          c.fill();
        }

        // 舞い上がる火の粉・紅葉
        this.particles.slice(0, 40).forEach((p) => {
          const fx = ((p.x * w + Math.sin(t * 1.5 + p.phase) * 28) % w + w) % w;
          const fy = ((p.y * h - t * (35 + p.speed * 42)) % h + h) % h;
          c.fillStyle = 'rgba(251, 146, 60, 0.75)';
          c.beginPath();
          c.arc(fx, fy, p.size * 0.65, 0, Math.PI * 2);
          c.fill();
        });
      }
    }

    // ---- アニメ調キャラクター描画（口パク・瞬き・感情エフェクト付き） ----
    drawCharacter(c, name, x, baseY, scale, isSpeaking, emotion, t) {
      const st = CHARACTER_STYLES[name] || {
        color: '#38bdf8',
        hair: '#1e293b',
        outfit: '#334155',
        accent: '#06b6d4',
        style: 'sharp',
        glasses: false,
      };

      const breathe = Math.sin(t * 2.4 + (isSpeaking ? 0 : 1.7)) * 2.5;
      const bounce = isSpeaking ? Math.abs(Math.sin(t * 9)) * 2.2 : 0;

      c.save();
      c.translate(x, baseY + breathe - bounce);
      c.scale(scale, scale);

      // 非話者は少し暗く落として遠近感・スポットライト演出
      if (!isSpeaking) {
        c.globalAlpha = 0.68;
      } else {
        // 話者背後のリムライト（輪郭光）
        const rim = c.createRadialGradient(0, -145, 20, 0, -145, 130);
        rim.addColorStop(0, `${st.color}44`);
        rim.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rim;
        c.beginPath();
        c.arc(0, -145, 130, 0, Math.PI * 2);
        c.fill();
      }

      // 1. 後ろ髪（ロング・ボブ・ポニーテール等）
      c.fillStyle = st.hair;
      if (st.style === 'long') {
        c.beginPath();
        c.ellipse(0, -165, 52, 86, 0, 0, Math.PI * 2);
        c.fill();
      } else if (st.style === 'bob') {
        c.beginPath();
        c.ellipse(0, -184, 48, 52, 0, 0, Math.PI * 2);
        c.fill();
      } else if (st.style === 'ponytail') {
        c.beginPath();
        c.ellipse(38, -172, 18, 44, -0.35, 0, Math.PI * 2);
        c.fill();
      } else if (st.style === 'hood') {
        c.beginPath();
        c.arc(0, -195, 54, Math.PI, 0);
        c.lineTo(64, -95);
        c.lineTo(-64, -95);
        c.closePath();
        c.fill();
      }

      // 2. 胴体・衣装
      c.fillStyle = st.outfit;
      c.beginPath();
      c.moveTo(-78, 25);
      c.quadraticCurveTo(-72, -98, -36, -122);
      c.lineTo(36, -122);
      c.quadraticCurveTo(72, -98, 78, 25);
      c.closePath();
      c.fill();

      // 衣装の襟・ネクタイ・白衣・着物ディテール
      if (st.style === 'doctor') {
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(-22, -122);
        c.lineTo(22, -122);
        c.lineTo(0, -56);
        c.closePath();
        c.fill();
        // 聴診器風アクセント
        c.strokeStyle = st.accent;
        c.lineWidth = 4;
        c.beginPath();
        c.arc(0, -108, 28, 0.2, Math.PI - 0.2);
        c.stroke();
      } else if (st.style === 'kimono' || st.style === 'samurai') {
        c.strokeStyle = st.accent;
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-26, -122);
        c.lineTo(14, -55);
        c.moveTo(26, -122);
        c.lineTo(-6, -72);
        c.stroke();
      } else {
        c.fillStyle = st.accent;
        c.beginPath();
        c.moveTo(-14, -122);
        c.lineTo(14, -122);
        c.lineTo(0, -76);
        c.closePath();
        c.fill();
      }

      // 首
      c.fillStyle = '#f3d2c1';
      c.fillRect(-13, -152, 26, 36);

      // 3. 顔
      c.fillStyle = '#fde2d2';
      c.beginPath();
      c.ellipse(0, -186, 38, 44, 0, 0, Math.PI * 2);
      c.fill();

      // 照れ・温かみチーク
      if (emotion === 'warm' || st.style === 'bob') {
        c.fillStyle = 'rgba(244, 114, 182, 0.28)';
        c.beginPath();
        c.ellipse(-20, -175, 9, 5, 0, 0, Math.PI * 2);
        c.ellipse(20, -175, 9, 5, 0, 0, Math.PI * 2);
        c.fill();
      }

      // 4. 目（自動まばたき＋感情表現）
      const blinkCycle = (t * 0.9 + (st.side === 'left' ? 0 : 1.3)) % 3.6;
      const isBlinking = blinkCycle > 3.46;

      if (st.style === 'hood') {
        // ZEROの赤いデジタルバイザー目
        c.fillStyle = '#ef4444';
        c.fillRect(-24, -193, 48, 7);
      } else if (isBlinking || emotion === 'warm') {
        c.strokeStyle = '#1e293b';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(-14, -187, 7, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
        c.beginPath();
        c.arc(14, -187, 7, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      } else {
        c.fillStyle = '#0f172a';
        const eyeR = emotion === 'shock' ? 5.8 : 4.6;
        c.beginPath();
        c.arc(-14, -188, eyeR, 0, Math.PI * 2);
        c.arc(14, -188, eyeR, 0, Math.PI * 2);
        c.fill();
        // ハイライト
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(-15.5, -189.5, 1.7, 0, Math.PI * 2);
        c.arc(12.5, -189.5, 1.7, 0, Math.PI * 2);
        c.fill();
      }

      // 眉毛（緊迫・驚きで角度変更）
      if (st.style !== 'hood') {
        c.strokeStyle = st.hair;
        c.lineWidth = 2.4;
        const browTilt = emotion === 'intense' || emotion === 'serious' ? 4 : emotion === 'shock' ? -4 : 0;
        c.beginPath();
        c.moveTo(-23, -200 - browTilt * 0.5);
        c.lineTo(-6, -199 + browTilt);
        c.moveTo(23, -200 - browTilt * 0.5);
        c.lineTo(6, -199 + browTilt);
        c.stroke();
      }

      // メガネ
      if (st.glasses) {
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 2;
        c.strokeRect(-24, -195, 18, 12);
        c.strokeRect(6, -195, 18, 12);
        c.beginPath();
        c.moveTo(-6, -189);
        c.lineTo(6, -189);
        c.stroke();
      }

      // 5. 口（話している時はリップシンク！）
      if (st.style !== 'hood') {
        const mouthOpen = isSpeaking ? (0.35 + 0.65 * Math.abs(Math.sin(t * 15))) : 0;
        if (mouthOpen > 0.25) {
          c.fillStyle = '#9f1239';
          c.beginPath();
          c.ellipse(0, -165, 6.5, 2.5 + mouthOpen * 5.2, 0, 0, Math.PI * 2);
          c.fill();
        } else {
          c.strokeStyle = '#7f1d1d';
          c.lineWidth = 2.2;
          c.beginPath();
          if (emotion === 'warm') {
            c.arc(0, -169, 8, 0.2, Math.PI - 0.2);
          } else {
            c.moveTo(-7, -165);
            c.lineTo(7, -165);
          }
          c.stroke();
        }
      }

      // 6. 前髪＆ヘアアクセサリー
      c.fillStyle = st.hair;
      c.beginPath();
      c.arc(0, -198, 41, Math.PI * 1.04, Math.PI * 1.96);
      c.lineTo(36, -188);
      c.lineTo(18, -204);
      c.lineTo(2, -186);
      c.lineTo(-14, -205);
      c.lineTo(-34, -188);
      c.closePath();
      c.fill();

      if (st.style === 'headband') {
        // ラーメン大将のねじり鉢巻き
        c.fillStyle = '#f8fafc';
        c.fillRect(-39, -214, 78, 10);
      } else if (st.style === 'samurai') {
        // ちょんまげ風トップノット
        c.fillStyle = st.hair;
        c.beginPath();
        c.ellipse(0, -242, 12, 16, 0, 0, Math.PI * 2);
        c.fill();
      }

      // 7. 感情アイコン（話者の頭上にポップ）
      if (isSpeaking && (emotion === 'shock' || emotion === 'intense' || emotion === 'warm')) {
        c.save();
        c.translate(48, -225 + Math.sin(t * 8) * 3);
        c.font = '900 22px sans-serif';
        c.textAlign = 'center';
        if (emotion === 'shock') {
          c.fillStyle = '#fde047';
          c.fillText('!?', 0, 0);
        } else if (emotion === 'intense') {
          c.fillStyle = '#ef4444';
          c.fillText('!', 0, 0);
        } else if (emotion === 'warm') {
          c.fillStyle = '#f472b6';
          c.fillText('✦', 0, 0);
        }
        c.restore();
      }

      c.restore();
    }

    // ---- 集中線＆カットイン演出 ----
    drawSpeedLines(c, w, h, t, color = 'rgba(255,255,255,0.2)') {
      c.save();
      c.translate(w / 2, h / 2);
      c.strokeStyle = color;
      c.lineWidth = 2;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + (Math.floor(t * 12) % 3) * 0.04;
        const inner = 210 + ((i * 29) % 60);
        c.beginPath();
        c.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        c.lineTo(Math.cos(a) * w * 0.72, Math.sin(a) * w * 0.72);
        c.stroke();
      }
      c.restore();
    }

    // ---- フレーム全体レンダリング ----
    drawFrame(t) {
      const c = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const scene = this.drama?.scene || 'cyber_rain';
      const isOp = t < 12;
      const cue = this.getCurrentCue(t);
      const isEd = cue.type === 'ending' || (this.duration - t < 10 && cue.type === 'music');

      // カット切替を検知して効果音を鳴らす
      if (cue.index !== this.lastCutIdx) {
        if (this.lastCutIdx !== -1 && cue.index > 0) {
          this.playCueSE(cue.emotion);
        }
        this.lastCutIdx = cue.index;
      }

      // カメラワーク計算（ケイン・バーンズ効果＋話者寄りズーム＋シェイク）
      c.save();
      let camZoom = 1 + cue.progress * 0.045;
      let camX = 0;
      let camY = 0;
      if (!isOp && cue.type === 'dialogue') {
        const st = CHARACTER_STYLES[cue.speaker];
        if (cue.emotion === 'intense' || cue.emotion === 'shock') {
          camZoom = 1.07 + cue.progress * 0.04;
          camX = st?.side === 'left' ? 28 : -28;
          if (cue.localT < 0.55) {
            camX += (Math.random() - 0.5) * 9;
            camY += (Math.random() - 0.5) * 7;
          }
        } else if (cue.index % 2 === 1 && st) {
          camZoom = 1.04 + cue.progress * 0.03;
          camX = st.side === 'left' ? 18 : -18;
        }
      }

      c.translate(w / 2 + camX, h / 2 + camY);
      c.scale(camZoom, camZoom);
      c.translate(-w / 2, -h / 2);

      // 1. 多層シーン背景
      this.drawSceneBackground(c, w, h, t, scene, cue);

      // 2. 登場キャラクター描画（OP・ED以外の本編中）
      if (!isOp && !isEd) {
        const pair = this.drama?.leadPair || ['レン', 'ユナ'];
        let leftChar = pair[0];
        let rightChar = pair[1];
        if (cue.speaker && CHARACTER_STYLES[cue.speaker]) {
          const st = CHARACTER_STYLES[cue.speaker];
          if (st.side === 'left') leftChar = cue.speaker;
          else rightChar = cue.speaker;
        }

        const isLeftSpeaking = cue.type === 'dialogue' && cue.speaker === leftChar;
        const isRightSpeaking = cue.type === 'dialogue' && cue.speaker === rightChar;

        if (cue.type === 'dialogue') {
          this.drawCharacter(c, leftChar, w * 0.27, h * 0.94, isLeftSpeaking ? 1.12 : 0.98, isLeftSpeaking, cue.emotion, t);
          this.drawCharacter(c, rightChar, w * 0.73, h * 0.94, isRightSpeaking ? 1.12 : 0.98, isRightSpeaking, cue.emotion, t);
        } else if (cue.type === 'narration' || cue.type === 'action') {
          this.drawCharacter(c, leftChar, w * 0.34, h * 0.96, 0.95, false, 'normal', t);
          this.drawCharacter(c, rightChar, w * 0.66, h * 0.96, 0.95, false, 'normal', t);
        }
      }

      c.restore();

      // 3. 緊迫・決め台詞の集中線＆カットイン
      if (!isOp && (cue.emotion === 'intense' || cue.emotion === 'shock')) {
        this.drawSpeedLines(c, w, h, t, cue.emotion === 'intense' ? 'rgba(248, 113, 113, 0.24)' : 'rgba(255, 255, 255, 0.22)');
      }

      // 4. カット切替フラッシュ（最初の0.22秒）
      if (!isOp && cue.index > 0 && cue.localT < 0.22) {
        const alpha = (1 - cue.localT / 0.22) * 0.26;
        c.fillStyle = cue.emotion === 'intense' ? `rgba(255,255,255,${alpha.toFixed(3)})` : `rgba(2,6,23,${alpha.toFixed(3)})`;
        c.fillRect(0, 0, w, h);
      }

      // 5. シネマティック・ビネット（周辺減光）
      const vig = c.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.64);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
      c.fillStyle = vig;
      c.fillRect(0, 0, w, h);

      // 6. 映画風レターボックス（上下黒帯）
      if (this.cinemaBars) {
        c.fillStyle = 'rgba(0, 0, 0, 0.82)';
        c.fillRect(0, 0, w, 38);
        c.fillRect(0, h - 42, w, 42);
      }

      // 7. 放送局ウォーターマーク（右上）
      c.save();
      c.fillStyle = 'rgba(255, 255, 255, 0.65)';
      c.font = '800 13px sans-serif';
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      c.fillText(`${this.drama?.channel || 'YuiTV'}  HD`, w - 20, 20);
      c.fillStyle = 'rgba(34, 211, 238, 0.85)';
      c.font = '900 10px monospace';
      c.textAlign = 'left';
      c.fillText(isOp ? 'OPENING' : isEd ? 'ENDING' : `EP.${this.episode?.num || 1}`, 20, 20);
      c.restore();

      // 8. オープニング・タイトルカード（0〜12秒）
      if (isOp) {
        const fade = t < 1.8 ? t / 1.8 : t > 10 ? (12 - t) / 2 : 1;
        const slide = t < 1.8 ? (1 - t / 1.8) * 22 : 0;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, fade));

        const cardY = h * 0.28 + slide;
        const cardGrad = c.createLinearGradient(0, cardY, w, cardY);
        cardGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
        cardGrad.addColorStop(0.2, 'rgba(2, 6, 23, 0.72)');
        cardGrad.addColorStop(0.8, 'rgba(2, 6, 23, 0.72)');
        cardGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
        c.fillStyle = cardGrad;
        c.fillRect(0, cardY, w, 178);

        // アクセントライン
        const lineW = Math.min(340, t * 140);
        c.fillStyle = '#22d3ee';
        c.fillRect((w - lineW) / 2, cardY + 52, lineW, 2.5);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#38bdf8';
        c.font = '800 14px sans-serif';
        c.fillText(`${this.drama?.channel || ''} オリジナルドラマ`, w / 2, cardY + 32);

        c.fillStyle = '#ffffff';
        c.font = '900 34px sans-serif';
        c.fillText(this.drama?.title || '', w / 2, cardY + 92, w - 80);

        c.fillStyle = '#e2e8f0';
        c.font = '700 17px sans-serif';
        c.fillText(this.episode?.title || '', w / 2, cardY + 132, w - 100);

        c.fillStyle = '#94a3b8';
        c.font = '600 12px sans-serif';
        c.fillText(`出演：${this.drama?.cast || ''}`, w / 2, cardY + 158, w - 120);
        c.restore();
      }

      // 9. エンディング・スタッフロール演出
      if (isEd) {
        const edProg = cue.progress;
        c.save();
        c.fillStyle = 'rgba(2, 6, 23, 0.56)';
        c.fillRect(0, 38, w, h - 80);
        c.textAlign = 'center';
        const scrollY = h * 0.78 - edProg * 210;
        const credits = [
          [this.drama?.title || '', 24, '#ffffff', '900'],
          [this.episode?.title || '', 15, '#38bdf8', '800'],
          ['', 10, '#fff', '400'],
          [`出演：${this.drama?.cast || ''}`, 14, '#e2e8f0', '700'],
          [`制作著作：${this.drama?.channel || 'YuiTV'}`, 13, '#cbd5e1', '600'],
          ['ご視聴ありがとうございました', 14, '#fde047', '800'],
        ];
        credits.forEach(([txt, sz, col, wt], idx) => {
          const y = scrollY + idx * 32;
          if (y > 58 && y < h - 68 && txt) {
            c.fillStyle = col;
            c.font = `${wt} ${sz}px sans-serif`;
            c.fillText(txt, w / 2, y);
          }
        });
        c.restore();
      }

      // 10. プレミアムドラマ字幕（話者カラー＆タイプライター感＋縁取り）
      if (this.subtitlesOn && cue.text) {
        c.save();
        const padX = 24;
        const maxTextW = w - 110;
        c.font = cue.type === 'narration' ? 'italic 700 19px sans-serif' : '700 19px sans-serif';

        // 話者バッジ幅計算
        const hasSpeaker = cue.type === 'dialogue' && cue.speaker;
        const speakerColor = CHARACTER_STYLES[cue.speaker]?.color || '#38bdf8';
        const displayText = cue.type === 'dialogue' ? `「${cue.text}」` : cue.text;
        const measuredText = Math.min(maxTextW - (hasSpeaker ? 90 : 0), c.measureText(displayText).width);
        const boxW = Math.min(w - 56, measuredText + padX * 2 + (hasSpeaker ? 86 : 0));
        const boxH = 50;
        const boxX = (w - boxW) / 2;
        const boxY = h - 108;

        // 字幕ボックス（すりガラス風）
        c.fillStyle = 'rgba(2, 6, 23, 0.84)';
        drawRoundedRect(c, boxX, boxY, boxW, boxH, 10);
        c.fill();
        c.strokeStyle = hasSpeaker ? `${speakerColor}88` : 'rgba(255, 255, 255, 0.22)';
        c.lineWidth = 1.5;
        c.stroke();

        c.textBaseline = 'middle';
        if (hasSpeaker) {
          // 話者名ピル
          const pillW = 74;
          c.fillStyle = speakerColor;
          drawRoundedRect(c, boxX + 12, boxY + 12, pillW, 26, 6);
          c.fill();
          c.fillStyle = '#020617';
          c.font = '900 13px sans-serif';
          c.textAlign = 'center';
          c.fillText(cue.speaker, boxX + 12 + pillW / 2, boxY + 25.5, pillW - 8);

          // セリフ本文
          c.fillStyle = '#f8fafc';
          c.font = '700 18.5px sans-serif';
          c.textAlign = 'left';
          c.fillText(displayText, boxX + 96, boxY + 25.5, boxW - 110);
        } else {
          c.fillStyle = cue.type === 'music' || cue.type === 'ending' ? '#7dd3fc' : '#f8fafc';
          c.textAlign = 'center';
          c.fillText(displayText, w / 2, boxY + 25.5, boxW - 32);
        }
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
  // 3. スタイル & 永続データ
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ytv-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      .ytv-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ytv-brand {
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
      .ytv-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #06b6d4, #2563eb);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .ytv-nav {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .ytv-nav-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        padding: 5px 10px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .ytv-nav-btn:hover {
        background: var(--hover);
        color: var(--text);
      }
      .ytv-nav-btn.is-active {
        background: rgba(6, 182, 212, 0.18);
        color: #22d3ee;
      }
      [data-theme="light"] .ytv-nav-btn.is-active {
        color: #0284c7;
      }
      .ytv-input,
      .ytv-select {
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
      .ytv-input:focus {
        border-color: #06b6d4;
      }
      .ytv-btn {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 11px;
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
      .ytv-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytv-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #06b6d4, #2563eb);
        color: #fff;
      }
      .ytv-btn.is-primary:hover {
        filter: brightness(1.08);
      }
      .ytv-btn.is-fav {
        background: rgba(236, 72, 153, 0.18);
        border-color: #ec4899;
        color: #f472b6;
      }
      .ytv-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      .ytv-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .ytv-hero {
        border-radius: 16px;
        padding: 20px 22px;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        position: relative;
        overflow: hidden;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
      }
      .ytv-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 10px;
        font-weight: 900;
        background: rgba(15, 23, 42, 0.72);
        color: #f8fafc;
      }
      .ytv-badge.is-urgent {
        background: #ef4444;
        color: #ffffff;
      }
      .ytv-badge.is-free {
        background: #06b6d4;
        color: #082f49;
      }
      .ytv-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 9px;
      }
      .ytv-sec-title {
        font-size: 14px;
        font-weight: 900;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .ytv-shelf {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
        gap: 13px;
      }
      .ytv-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        cursor: pointer;
        border-radius: 12px;
        transition: transform 0.14s ease;
      }
      .ytv-card:hover {
        transform: translateY(-2px);
      }
      .ytv-poster {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 11px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.24);
      }
      .ytv-poster img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .ytv-rank-num {
        position: absolute;
        left: 8px;
        top: 6px;
        font-size: 24px;
        font-weight: 900;
        font-style: italic;
        color: #ffffff;
        text-shadow: 0 3px 10px rgba(0, 0, 0, 0.75);
      }
      .ytv-exp-tag {
        position: absolute;
        right: 7px;
        top: 7px;
        padding: 2px 7px;
        border-radius: 5px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(15, 23, 42, 0.82);
        color: #e2e8f0;
      }
      .ytv-exp-tag.is-urgent {
        background: #ef4444;
        color: #fff;
      }
      .ytv-dur-tag {
        position: absolute;
        right: 7px;
        bottom: 7px;
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(0, 0, 0, 0.78);
        color: #fff;
      }
      .ytv-prog-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.25);
      }
      .ytv-prog-fill {
        height: 100%;
        background: #06b6d4;
      }
      .ytv-card-title {
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .ytv-card-sub {
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .ytv-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ytv-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 12px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ytv-chip:hover { background: var(--hover); }
      .ytv-chip.is-active {
        background: linear-gradient(135deg, #06b6d4, #2563eb);
        color: #fff;
        border-color: transparent;
      }
      /* 視聴ページ（Watch View） */
      .ytv-watch {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 295px;
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 780px) {
        .ytv-watch {
          grid-template-columns: 1fr;
        }
      }
      .ytv-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 13px;
        overflow: hidden;
        background: #000;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.44);
        user-select: none;
      }
      .ytv-stage:fullscreen {
        border-radius: 0;
      }
      .ytv-stage canvas,
      .ytv-stage video,
      .ytv-stage iframe {
        width: 100%;
        height: 100%;
        display: block;
        border: none;
        object-fit: contain;
        background: #000;
      }
      /* 再生・シーク時の中央アニメーションバッジ */
      .ytv-hud-pop {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) scale(0.85);
        padding: 12px 20px;
        border-radius: 999px;
        background: rgba(2, 6, 23, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #fff;
        font-size: 18px;
        font-weight: 900;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.22s ease, transform 0.22s ease;
        z-index: 8;
        backdrop-filter: blur(6px);
      }
      .ytv-hud-pop.is-show {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      .ytv-skip-op {
        position: absolute;
        right: 14px;
        bottom: 72px;
        border: 1px solid rgba(255, 255, 255, 0.55);
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.86);
        color: #fff;
        padding: 6px 13px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        z-index: 7;
        backdrop-filter: blur(6px);
      }
      .ytv-skip-op:hover {
        background: #06b6d4;
        border-color: #06b6d4;
        color: #082f49;
      }
      /* 次話自動再生カウントダウンオーバーレイ */
      .ytv-upnext {
        position: absolute;
        inset: 0;
        background: rgba(2, 6, 23, 0.82);
        backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #fff;
        z-index: 12;
        padding: 18px;
        text-align: center;
      }
      /* 没入型コントロールバー（再生中は自動で薄くフェードアウト） */
      .ytv-controls {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 26px 12px 9px;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
        display: flex;
        flex-direction: column;
        gap: 6px;
        color: #fff;
        z-index: 6;
        transition: opacity 0.28s ease;
      }
      .ytv-stage.is-idle .ytv-controls {
        opacity: 0;
        pointer-events: none;
      }
      .ytv-seek-wrap {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
      }
      .ytv-seek {
        width: 100%;
        accent-color: #06b6d4;
        cursor: pointer;
        height: 4px;
        position: relative;
        z-index: 2;
      }
      .ytv-ch-mark {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 2px;
        height: 8px;
        background: rgba(255, 255, 255, 0.72);
        pointer-events: none;
        z-index: 1;
      }
      .ytv-ctrl-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ytv-cbtn {
        border: none;
        background: rgba(255, 255, 255, 0.15);
        color: #fff;
        border-radius: 7px;
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ytv-cbtn:hover { background: rgba(255, 255, 255, 0.28); }
      .ytv-cbtn.is-on { background: #06b6d4; color: #082f49; }
      .ytv-vol {
        width: 58px;
        accent-color: #22d3ee;
        cursor: pointer;
        height: 3px;
      }
      .ytv-ep-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ytv-ep-item {
        padding: 9px 10px;
        border-radius: 10px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .ytv-ep-item:hover { background: var(--hover); }
      .ytv-ep-item.is-active {
        border-color: #06b6d4;
        background: rgba(6, 182, 212, 0.14);
      }
      .ytv-info-box {
        margin-top: 10px;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 6px;
        line-height: 1.55;
      }
      .ytv-modal-bg {
        position: absolute;
        inset: 0;
        background: rgba(2, 6, 23, 0.7);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        padding: 16px;
      }
      .ytv-modal {
        width: 100%;
        max-width: 440px;
        padding: 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ytv-modal .ytv-input,
      .ytv-modal .ytv-select {
        border-radius: 9px;
        width: 100%;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      favorites: Array.isArray(raw?.favorites) ? raw.favorites : ['dr_codezero'],
      progress: raw?.progress && typeof raw.progress === 'object' ? raw.progress : {},
      customDramas: Array.isArray(raw?.customDramas) ? raw.customDramas : [],
      autoplay: raw?.autoplay !== false,
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiTV',
    description: 'TVer風の見逃しドラマ配信。キャラ演技＆カメラ演出・マルチトラックBGM・字幕＆OPスキップ・ランキング・番組表対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="3"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/><polygon points="10 8.5 15.5 11 10 13.5 10 8.5" fill="currentColor"/></svg>',
    accent: 'linear-gradient(135deg, #06b6d4, #2563eb)',
    width: 980,
    height: 640,
    minWidth: 620,
    minHeight: 460,
    order: 450,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      const sessionDramas = [];
      const createdObjUrls = [];

      let tab = 'home';
      let activeGenre = 'all';
      let activeDay = DAYS[(new Date().getDay() + 6) % 7];
      let searchQ = '';
      let heroIdx = 0;

      let engine = null;
      let htmlVideo = null;
      let progressSaveCounter = 0;
      let idleTimer = null;
      let hudTimer = null;
      let upNextTimer = null;

      body.innerHTML = `
        <div class="ytv-app" tabindex="0">
          <header class="ytv-header">
            <button type="button" class="ytv-brand" id="ytv-logo">
              <span class="ytv-brand-mark">YuiTV</span>
              <span style="font-size:12px;font-weight:800;color:var(--text-muted)">見逃しドラマ</span>
            </button>

            <nav class="ytv-nav" id="ytv-nav">
              <button type="button" class="ytv-nav-btn is-active" data-tab="home">ホーム</button>
              <button type="button" class="ytv-nav-btn" data-tab="dramas">ドラマ</button>
              <button type="button" class="ytv-nav-btn" data-tab="ranking">ランキング</button>
              <button type="button" class="ytv-nav-btn" data-tab="schedule">番組表</button>
              <button type="button" class="ytv-nav-btn" data-tab="mylist">マイリスト</button>
            </nav>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <input type="text" class="ytv-input" id="ytv-q" placeholder="番組名・キャスト検索..." style="width:165px" />
              <button type="button" class="ytv-btn is-primary" id="ytv-open-add">＋ 番組追加</button>
            </div>
          </header>

          <main class="ytv-main" id="ytv-main"></main>

          <div class="ytv-modal-bg" id="ytv-modal-bg" hidden>
            <div class="ytv-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14px">📺 マイ番組を配信リストに追加</strong>
                <button type="button" class="ytv-btn" id="ytv-m-close" style="padding:2px 8px">✕</button>
              </div>
              <input type="text" class="ytv-input" id="ytv-m-title" placeholder="ドラマ・番組タイトル" maxlength="60" />
              <input type="text" class="ytv-input" id="ytv-m-url" placeholder="YouTube公式見逃しURL または MP4直リンク（空欄でファイル選択可）" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
                <select class="ytv-select" id="ytv-m-day">
                  ${DAYS.map((d) => `<option value="${d}">${d}曜ドラマ</option>`).join('')}
                </select>
                <select class="ytv-select" id="ytv-m-genre">
                  <option value="suspense">サスペンス</option>
                  <option value="romance">ラブコメ</option>
                  <option value="medical">医療</option>
                  <option value="gourmet">グルメ</option>
                  <option value="scifi">SF・青春</option>
                  <option value="mystery">ミステリー</option>
                </select>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <input type="file" id="ytv-m-file" accept="video/*" hidden />
                <button type="button" class="ytv-btn" id="ytv-m-pick">📂 ローカル動画を選ぶ</button>
                <span id="ytv-m-fname" style="font-size:10.5px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:4px">
                <button type="button" class="ytv-btn" id="ytv-m-cancel">キャンセル</button>
                <button type="button" class="ytv-btn is-primary" id="ytv-m-save">追加して再生</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ytv-app');
      const mainEl = body.querySelector('#ytv-main');
      const qInput = body.querySelector('#ytv-q');
      const modalBg = body.querySelector('#ytv-modal-bg');
      const fileInput = body.querySelector('#ytv-m-file');
      let pickedFile = null;

      const persist = () => OS.storage.set(STORAGE_KEY, store);

      function getAllDramas() {
        return [...sessionDramas, ...store.customDramas, ...SEED_DRAMAS];
      }

      function findDrama(id) {
        return getAllDramas().find((d) => d.id === id) || null;
      }

      function clearTimers() {
        if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
        if (hudTimer) { clearTimeout(hudTimer); hudTimer = null; }
        if (upNextTimer) { clearInterval(upNextTimer); upNextTimer = null; }
      }

      function destroyPlayer() {
        clearTimers();
        if (engine) {
          engine.destroy();
          engine = null;
        }
        if (htmlVideo) {
          htmlVideo.pause();
          htmlVideo = null;
        }
      }

      function updateNavHighlight() {
        body.querySelectorAll('#ytv-nav [data-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.tab === tab);
        });
      }

      function toggleFavorite(dramaId) {
        const idx = store.favorites.indexOf(dramaId);
        if (idx >= 0) store.favorites.splice(idx, 1);
        else store.favorites.unshift(dramaId);
        persist();
        const isFav = store.favorites.includes(dramaId);
        const d = findDrama(dramaId);
        OS.notify(isFav ? 'マイリストに登録しました' : 'マイリストから解除しました', d?.title || '', { silent: true });
        return isFav;
      }

      function saveEpisodeProgress(dramaId, epId, sec, dur) {
        store.progress[epId] = {
          dramaId,
          epId,
          sec: Math.floor(sec),
          dur: Math.max(1, Math.floor(dur)),
          updatedAt: Date.now(),
        };
        persist();
      }

      function renderDramaCard(drama, opts = {}) {
        const ep = opts.episode || drama.episodes[drama.episodes.length - 1];
        const exp = formatExpireBadge(ep.expiresDays ?? drama.expiresDays ?? 7);
        const prog = store.progress[ep.id];
        const pct = prog && prog.dur > 0 ? Math.min(100, Math.round((prog.sec / prog.dur) * 100)) : 0;

        return `
          <article class="ytv-card" data-play-drama="${esc(drama.id)}" data-play-ep="${esc(ep.id)}">
            <div class="ytv-poster" style="background:${drama.posterGrad || 'linear-gradient(135deg,#0f172a,#1e293b)'}">
              ${
                drama.thumbUrl
                  ? `<img src="${esc(drama.thumbUrl)}" alt="" loading="lazy" />`
                  : `<span style="font-size:38px;filter:drop-shadow(0 6px 14px rgba(0,0,0,0.4))">${drama.emoji || '📺'}</span>`
              }
              ${opts.rank ? `<span class="ytv-rank-num">${opts.rank}</span>` : ''}
              <span class="ytv-exp-tag${exp.urgent ? ' is-urgent' : ''}">${esc(exp.text)}</span>
              ${ep.duration ? `<span class="ytv-dur-tag ytv-mono">${formatSec(ep.duration)}</span>` : ''}
              ${
                pct > 2
                  ? `<div class="ytv-prog-bar"><div class="ytv-prog-fill" style="width:${pct}%"></div></div>`
                  : ''
              }
            </div>
            <div>
              <div class="ytv-card-title">${esc(drama.title)}</div>
              <div class="ytv-card-sub">${esc(ep.title)}</div>
              <div class="ytv-card-sub">${esc(drama.channel)} ・ ${esc(drama.day)}曜${esc(drama.airTime || '')} ・ ❤ ${formatLikes(
          drama.likes
        )}</div>
            </div>
          </article>
        `;
      }

      // ===== 1. ホーム画面 =====
      function renderHome() {
        destroyPlayer();
        tab = 'home';
        updateNavHighlight();

        const all = getAllDramas();
        const q = searchQ.trim().toLowerCase();

        if (q) {
          const filtered = all.filter(
            (d) =>
              d.title.toLowerCase().includes(q) ||
              (d.cast || '').toLowerCase().includes(q) ||
              (d.summary || '').toLowerCase().includes(q) ||
              (d.channel || '').toLowerCase().includes(q)
          );
          mainEl.innerHTML = `
            <section>
              <div class="ytv-sec-head"><div class="ytv-sec-title">🔍 「${esc(searchQ)}」の検索結果（${filtered.length}件）</div></div>
              ${
                filtered.length
                  ? `<div class="ytv-shelf">${filtered.map((d) => renderDramaCard(d)).join('')}</div>`
                  : '<div style="padding:36px;text-align:center;color:var(--text-muted)">該当する番組が見つかりませんでした。</div>'
              }
            </section>
          `;
          return;
        }

        const featured = all[heroIdx % all.length];
        const featEp = featured.episodes[0];
        const featExp = formatExpireBadge(featEp.expiresDays ?? featured.expiresDays ?? 7);
        const isFav = store.favorites.includes(featured.id);

        const resumeItems = Object.values(store.progress)
          .filter((p) => p.sec > 3 && p.sec < p.dur - 3)
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .slice(0, 4)
          .map((p) => {
            const d = findDrama(p.dramaId);
            const ep = d?.episodes.find((e) => e.id === p.epId);
            return d && ep ? { drama: d, ep } : null;
          })
          .filter(Boolean);

        const endingSoon = [...all].sort((a, b) => (a.expiresDays ?? 9) - (b.expiresDays ?? 9)).slice(0, 4);
        const topRanked = [...all].sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, 6);

        mainEl.innerHTML = `
          <section class="ytv-hero" style="background:${featured.posterGrad}">
            <div style="flex:1;min-width:240px;display:flex;flex-direction:column;gap:8px;z-index:1">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                <span class="ytv-badge is-free">無料見逃し配信</span>
                <span class="ytv-badge${featExp.urgent ? ' is-urgent' : ''}">⏰ ${esc(featExp.text)}</span>
                <span class="ytv-badge">${esc(featured.channel)} ・ ${esc(featured.day)}曜${esc(featured.airTime || '')}</span>
              </div>
              <h1 style="margin:0;font-size:21px;font-weight:900;line-height:1.25">${esc(featured.title)}</h1>
              <div style="font-size:11.5px;opacity:0.92;line-height:1.5;max-width:560px">${esc(featured.summary)}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                <button type="button" class="ytv-btn is-primary" data-play-drama="${esc(featured.id)}" data-play-ep="${esc(
          featEp.id
        )}">▶ ${esc(featEp.title)}を再生</button>
                <button type="button" class="ytv-btn${isFav ? ' is-fav' : ''}" id="ytv-hero-fav" data-fav-id="${esc(featured.id)}">${
          isFav ? '♥ マイリスト登録済' : '♡ マイリストに追加'
        }</button>
                <button type="button" class="ytv-btn" id="ytv-hero-next" style="background:rgba(15,23,42,0.45);color:#fff;border-color:rgba(255,255,255,0.28)">次の注目作 ▸</button>
              </div>
            </div>
            <div style="font-size:74px;filter:drop-shadow(0 10px 22px rgba(0,0,0,0.4))">${featured.emoji || '📺'}</div>
          </section>

          ${
            resumeItems.length
              ? `
            <section>
              <div class="ytv-sec-head"><div class="ytv-sec-title">⏯ 続きから再生</div></div>
              <div class="ytv-shelf">${resumeItems.map((it) => renderDramaCard(it.drama, { episode: it.ep })).join('')}</div>
            </section>
          `
              : ''
          }

          <section>
            <div class="ytv-sec-head">
              <div class="ytv-sec-title">⏰ もうすぐ配信終了</div>
              <button type="button" class="ytv-btn" data-jump-tab="dramas">すべて見る ▸</button>
            </div>
            <div class="ytv-shelf">${endingSoon.map((d) => renderDramaCard(d, { episode: d.episodes[0] })).join('')}</div>
          </section>

          <section>
            <div class="ytv-sec-head">
              <div class="ytv-sec-title">🏆 ドラマ総合ランキング</div>
              <button type="button" class="ytv-btn" data-jump-tab="ranking">ランキング詳細 ▸</button>
            </div>
            <div class="ytv-shelf">${topRanked.map((d, idx) => renderDramaCard(d, { rank: idx + 1 })).join('')}</div>
          </section>
        `;

        mainEl.querySelector('#ytv-hero-next')?.addEventListener('click', () => {
          heroIdx = (heroIdx + 1) % all.length;
          renderHome();
        });
        mainEl.querySelector('#ytv-hero-fav')?.addEventListener('click', (e) => {
          const btn = e.currentTarget;
          const nowFav = toggleFavorite(btn.dataset.favId);
          btn.classList.toggle('is-fav', nowFav);
          btn.textContent = nowFav ? '♥ マイリスト登録済' : '♡ マイリストに追加';
        });
      }

      // ===== 2. ドラマ一覧 =====
      function renderDramas() {
        destroyPlayer();
        tab = 'dramas';
        updateNavHighlight();

        const all = getAllDramas();
        let list = all;
        if (activeGenre === 'custom') list = [...sessionDramas, ...store.customDramas];
        else if (activeGenre !== 'all') list = all.filter((d) => d.genre === activeGenre);

        mainEl.innerHTML = `
          <section>
            <div class="ytv-sec-head"><div class="ytv-sec-title">🎬 ドラマラインナップ</div></div>
            <div class="ytv-chips" id="ytv-genre-chips">
              ${GENRES.map(
                (g) => `<button type="button" class="ytv-chip${activeGenre === g.id ? ' is-active' : ''}" data-genre="${g.id}">${esc(g.label)}</button>`
              ).join('')}
            </div>
          </section>
          <section>
            ${
              list.length
                ? `<div class="ytv-shelf">${list.map((d) => renderDramaCard(d)).join('')}</div>`
                : '<div style="padding:36px;text-align:center;color:var(--text-muted)">このジャンルの番組はまだありません。</div>'
            }
          </section>
        `;

        mainEl.querySelector('#ytv-genre-chips')?.addEventListener('click', (e) => {
          const chip = e.target.closest('[data-genre]');
          if (!chip) return;
          activeGenre = chip.dataset.genre;
          renderDramas();
        });
      }

      // ===== 3. ランキング =====
      function renderRanking() {
        destroyPlayer();
        tab = 'ranking';
        updateNavHighlight();
        const ranked = [...getAllDramas()].sort((a, b) => (b.likes || 0) - (a.likes || 0));

        mainEl.innerHTML = `
          <section>
            <div class="ytv-sec-head"><div class="ytv-sec-title">🏆 今週のドラマ総合ランキング</div></div>
            <div class="ytv-shelf">${ranked.map((d, i) => renderDramaCard(d, { rank: i + 1 })).join('')}</div>
          </section>
        `;
      }

      // ===== 4. 曜日別番組表 =====
      function renderSchedule() {
        destroyPlayer();
        tab = 'schedule';
        updateNavHighlight();
        const list = getAllDramas().filter((d) => d.day === activeDay);

        mainEl.innerHTML = `
          <section>
            <div class="ytv-sec-head"><div class="ytv-sec-title">📅 曜日別ドラマ番組表</div></div>
            <div class="ytv-chips" id="ytv-day-chips">
              ${DAYS.map(
                (d) => `<button type="button" class="ytv-chip${activeDay === d ? ' is-active' : ''}" data-day="${d}">${d}曜日</button>`
              ).join('')}
            </div>
          </section>
          <section>
            ${
              list.length
                ? `<div class="ytv-shelf">${list.map((d) => renderDramaCard(d)).join('')}</div>`
                : `<div style="padding:40px;text-align:center;color:var(--text-muted)">${esc(activeDay)}曜日の放送予定はまだ登録されていません。右上の「＋ 番組追加」から登録できます。</div>`
            }
          </section>
        `;

        mainEl.querySelector('#ytv-day-chips')?.addEventListener('click', (e) => {
          const chip = e.target.closest('[data-day]');
          if (!chip) return;
          activeDay = chip.dataset.day;
          renderSchedule();
        });
      }

      // ===== 5. マイリスト =====
      function renderMyList() {
        destroyPlayer();
        tab = 'mylist';
        updateNavHighlight();
        const favs = store.favorites.map((id) => findDrama(id)).filter(Boolean);

        mainEl.innerHTML = `
          <section>
            <div class="ytv-sec-head"><div class="ytv-sec-title">♥ マイリスト（お気に入り番組 ${favs.length}件）</div></div>
            ${
              favs.length
                ? `<div class="ytv-shelf">${favs.map((d) => renderDramaCard(d)).join('')}</div>`
                : '<div style="padding:44px;text-align:center;color:var(--text-muted)">お気に入り登録したドラマがここに並びます。気になる番組の「♡ マイリストに追加」を押してみましょう。</div>'
            }
          </section>
        `;
      }

      // ===== 6. ドラマ視聴画面（Watch View） =====
      function openWatch(dramaId, epId) {
        const drama = findDrama(dramaId);
        if (!drama) return;
        const ep = drama.episodes.find((e) => e.id === epId) || drama.episodes[0];
        if (!ep) return;

        destroyPlayer();
        tab = 'watch';
        updateNavHighlight();

        const epIndex = drama.episodes.findIndex((e) => e.id === ep.id);
        const nextEp = drama.episodes[epIndex + 1] || null;
        const isFav = store.favorites.includes(drama.id);
        const exp = formatExpireBadge(ep.expiresDays ?? drama.expiresDays ?? 7);
        const savedProg = store.progress[ep.id];
        const dur = ep.duration || 70;
        const resumeSec = savedProg && savedProg.sec > 3 && savedProg.sec < dur - 4 ? savedProg.sec : 0;
        const isRemovable = store.customDramas.some((d) => d.id === drama.id) || sessionDramas.some((d) => d.id === drama.id);
        const opPct = Math.min(25, (12 / dur) * 100);
        const edPct = Math.max(72, ((dur - 11) / dur) * 100);

        let stageHtml = '';
        if (ep.source === 'youtube') {
          stageHtml = `
            <iframe
              src="https://www.youtube.com/embed/${esc(ep.ytId)}?autoplay=1&rel=0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>
          `;
        } else if (ep.source === 'local' || ep.source === 'url') {
          stageHtml = `<video id="ytv-video" src="${esc(ep.mediaUrl)}" controls autoplay playsinline></video>`;
        } else {
          stageHtml = `
            <canvas id="ytv-canvas" width="960" height="540" style="cursor:pointer"></canvas>
            <div class="ytv-hud-pop" id="ytv-hud"></div>
            <button type="button" class="ytv-skip-op" id="ytv-skip-op" hidden>⏭ OPをスキップ</button>

            <div class="ytv-upnext" id="ytv-upnext" hidden>
              <div style="font-size:11px;color:#38bdf8;font-weight:800">次のエピソードを自動再生</div>
              <div style="font-size:17px;font-weight:900">${nextEp ? esc(nextEp.title) : ''}</div>
              <div id="ytv-upnext-cnt" class="ytv-mono" style="font-size:13px;color:#cbd5e1">5秒後に再生します...</div>
              <div style="display:flex;gap:8px;margin-top:4px">
                <button type="button" class="ytv-btn is-primary" id="ytv-upnext-go">▶ 今すぐ再生</button>
                <button type="button" class="ytv-btn" id="ytv-upnext-cancel" style="background:rgba(255,255,255,0.12);color:#fff">キャンセル</button>
              </div>
            </div>

            <div class="ytv-controls" id="ytv-controls">
              <div class="ytv-seek-wrap">
                <span class="ytv-ch-mark" style="left:${opPct.toFixed(1)}%" title="本編開始"></span>
                <span class="ytv-ch-mark" style="left:${edPct.toFixed(1)}%" title="クライマックス／ED"></span>
                <input type="range" class="ytv-seek" id="ytv-seek" min="0" max="${dur}" step="0.2" value="${resumeSec}" />
              </div>
              <div class="ytv-ctrl-row">
                <button type="button" class="ytv-cbtn" id="ytv-play">⏸ 一時停止</button>
                <button type="button" class="ytv-cbtn" id="ytv-back10">↺ 10秒</button>
                <button type="button" class="ytv-cbtn" id="ytv-fwd10">↻ 10秒</button>
                <button type="button" class="ytv-cbtn" id="ytv-mute">🔊</button>
                <input type="range" class="ytv-vol" id="ytv-vol" min="0" max="1" step="0.05" value="0.65" title="音量" />
                <span class="ytv-mono" id="ytv-time" style="font-size:11px">${formatSec(resumeSec)} / ${formatSec(dur)}</span>
                <div style="margin-left:auto;display:flex;gap:5px;align-items:center">
                  <button type="button" class="ytv-cbtn is-on" id="ytv-cinema" title="シネマ黒帯切替">シネマ</button>
                  <button type="button" class="ytv-cbtn is-on" id="ytv-cc">字幕 ON</button>
                  <select class="ytv-cbtn" id="ytv-rate" style="background:#0f172a">
                    <option value="0.75">0.75x</option>
                    <option value="1" selected>1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2">2.0x</option>
                  </select>
                  <button type="button" class="ytv-cbtn" id="ytv-fs" title="フルスクリーン (F)">⛶</button>
                </div>
              </div>
            </div>
          `;
        }

        mainEl.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="ytv-btn" id="ytv-back-home">← ホームへ戻る</button>
            <span class="ytv-badge is-free">無料配信中</span>
            <span class="ytv-badge${exp.urgent ? ' is-urgent' : ''}">⏰ ${esc(exp.text)}</span>
            ${resumeSec > 0 ? `<span style="font-size:11px;color:#22d3ee">⏯ ${formatSec(resumeSec)} から再開しました</span>` : ''}
          </div>

          <div class="ytv-watch">
            <div>
              <div class="ytv-stage" id="ytv-stage">${stageHtml}</div>

              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px">
                <div>
                  <div style="font-size:11px;color:var(--text-muted);font-weight:700">${esc(drama.channel)} ・ ${esc(drama.day)}曜${esc(
          drama.airTime || ''
        )} ・ ${esc(ep.airDate || '')}</div>
                  <h2 style="margin:3px 0 0;font-size:17px;font-weight:900">${esc(drama.title)}</h2>
                  <div style="font-size:13px;font-weight:800;color:#22d3ee;margin-top:2px">${esc(ep.title)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="ytv-btn${isFav ? ' is-fav' : ''}" id="ytv-watch-fav">${
          isFav ? '♥ マイリスト済' : '♡ マイリスト'
        }</button>
                  ${nextEp ? `<button type="button" class="ytv-btn is-primary" id="ytv-next-ep">次の話へ ⏭</button>` : ''}
                  ${isRemovable ? '<button type="button" class="ytv-btn" id="ytv-del-drama" style="color:#f87171">🗑 削除</button>' : ''}
                </div>
              </div>

              <div class="ytv-info-box">
                <div style="font-weight:800;font-size:12px">エピソードあらすじ</div>
                <div>${esc(ep.desc || drama.summary)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:4px">
                  <strong>出演：</strong>${esc(drama.cast || '—')} ｜ <strong>いいね：</strong>❤ ${formatLikes(drama.likes)}
                </div>
                <div style="font-size:10.5px;color:var(--text-muted)">
                  ショートカット：Space 再生/停止 ・ ←/→ 10秒スキップ ・ ↑/↓ 音量 ・ M ミュート ・ C 字幕 ・ F フルスクリーン
                </div>
              </div>
            </div>

            <aside>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <strong style="font-size:13px">エピソード一覧（全${drama.episodes.length}話）</strong>
                <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--text-muted);cursor:pointer">
                  <input type="checkbox" id="ytv-auto" ${store.autoplay ? 'checked' : ''} /> 連続再生
                </label>
              </div>
              <div class="ytv-ep-list">
                ${drama.episodes
                  .map((item) => {
                    const iExp = formatExpireBadge(item.expiresDays ?? drama.expiresDays ?? 7);
                    const p = store.progress[item.id];
                    const watched = p && p.dur > 0 ? Math.min(100, Math.round((p.sec / p.dur) * 100)) : 0;
                    return `
                      <div class="ytv-ep-item${item.id === ep.id ? ' is-active' : ''}" data-play-drama="${esc(drama.id)}" data-play-ep="${esc(
                      item.id
                    )}">
                        <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
                          <strong style="font-size:12px">${esc(item.title)}</strong>
                          <span class="ytv-mono" style="font-size:10px;color:var(--text-muted)">${item.duration ? formatSec(item.duration) : ''}</span>
                        </div>
                        <div style="font-size:10.5px;color:var(--text-muted);line-height:1.4">${esc(item.desc || '')}</div>
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;margin-top:2px">
                          <span style="color:${iExp.urgent ? '#f87171' : 'var(--text-muted)'}">${esc(iExp.text)}</span>
                          ${watched > 2 ? `<span style="color:#22d3ee">視聴 ${watched}%</span>` : ''}
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </aside>
          </div>
        `;

        mainEl.scrollTop = 0;

        // プレイヤー結線
        if (!ep.source || ep.source === 'demo') {
          const stageEl = mainEl.querySelector('#ytv-stage');
          const cv = mainEl.querySelector('#ytv-canvas');
          const hudEl = mainEl.querySelector('#ytv-hud');
          const seekEl = mainEl.querySelector('#ytv-seek');
          const timeEl = mainEl.querySelector('#ytv-time');
          const playBtn = mainEl.querySelector('#ytv-play');
          const muteBtn = mainEl.querySelector('#ytv-mute');
          const volEl = mainEl.querySelector('#ytv-vol');
          const ccBtn = mainEl.querySelector('#ytv-cc');
          const cinemaBtn = mainEl.querySelector('#ytv-cinema');
          const rateEl = mainEl.querySelector('#ytv-rate');
          const fsBtn = mainEl.querySelector('#ytv-fs');
          const skipOpBtn = mainEl.querySelector('#ytv-skip-op');
          const upNextEl = mainEl.querySelector('#ytv-upnext');
          const upNextCnt = mainEl.querySelector('#ytv-upnext-cnt');

          const showHud = (text) => {
            if (!hudEl) return;
            hudEl.textContent = text;
            hudEl.classList.add('is-show');
            clearTimeout(hudTimer);
            hudTimer = setTimeout(() => hudEl.classList.remove('is-show'), 650);
          };

          const wakeControls = () => {
            stageEl.classList.remove('is-idle');
            clearTimeout(idleTimer);
            if (engine?.playing) {
              idleTimer = setTimeout(() => {
                if (engine?.playing) stageEl.classList.add('is-idle');
              }, 2600);
            }
          };

          stageEl.addEventListener('mousemove', wakeControls);
          stageEl.addEventListener('mouseleave', () => {
            if (engine?.playing) stageEl.classList.add('is-idle');
          });

          const startUpNextCountdown = () => {
            if (!nextEp || !store.autoplay) return;
            let remain = 5;
            upNextEl.hidden = false;
            upNextCnt.textContent = `${remain}秒後に再生します...`;
            clearInterval(upNextTimer);
            upNextTimer = setInterval(() => {
              remain--;
              if (remain <= 0) {
                clearInterval(upNextTimer);
                upNextTimer = null;
                OS.notify('次のエピソードを再生します', nextEp.title, { silent: true });
                openWatch(drama.id, nextEp.id);
              } else {
                upNextCnt.textContent = `${remain}秒後に再生します...`;
              }
            }, 1000);
          };

          mainEl.querySelector('#ytv-upnext-go')?.addEventListener('click', () => {
            if (nextEp) openWatch(drama.id, nextEp.id);
          });
          mainEl.querySelector('#ytv-upnext-cancel')?.addEventListener('click', () => {
            clearInterval(upNextTimer);
            upNextTimer = null;
            upNextEl.hidden = true;
          });

          engine = new DramaPlayerEngine(
            cv,
            (cur, d) => {
              seekEl.value = String(cur);
              timeEl.textContent = `${formatSec(cur)} / ${formatSec(d)}`;
              skipOpBtn.hidden = !(cur >= 1 && cur < 12);
              progressSaveCounter++;
              if (progressSaveCounter % 45 === 0) {
                saveEpisodeProgress(drama.id, ep.id, cur, d);
              }
            },
            () => {
              playBtn.textContent = '▶ 再生';
              stageEl.classList.remove('is-idle');
              saveEpisodeProgress(drama.id, ep.id, dur, dur);
              startUpNextCountdown();
            }
          );

          engine.load(drama, ep, resumeSec);
          engine.play();
          wakeControls();

          const togglePlay = () => {
            if (!engine) return;
            upNextEl.hidden = true;
            if (upNextTimer) { clearInterval(upNextTimer); upNextTimer = null; }
            if (engine.playing) {
              engine.pause();
              playBtn.textContent = '▶ 再生';
              stageEl.classList.remove('is-idle');
              showHud('⏸ 一時停止');
              saveEpisodeProgress(drama.id, ep.id, engine.currentTime, engine.duration);
            } else {
              engine.play();
              playBtn.textContent = '⏸ 一時停止';
              showHud('▶ 再生');
              wakeControls();
            }
          };

          const toggleFullscreen = () => {
            if (!document.fullscreenElement) {
              stageEl.requestFullscreen?.().catch(() => {});
            } else {
              document.exitFullscreen?.().catch(() => {});
            }
          };

          playBtn.addEventListener('click', togglePlay);
          cv.addEventListener('click', togglePlay);
          cv.addEventListener('dblclick', toggleFullscreen);
          skipOpBtn.addEventListener('click', () => {
            engine?.seek(12.5);
            showHud('⏭ OPスキップ');
          });
          mainEl.querySelector('#ytv-back10').addEventListener('click', () => {
            engine?.seek(engine.currentTime - 10);
            showHud('↺ -10秒');
          });
          mainEl.querySelector('#ytv-fwd10').addEventListener('click', () => {
            engine?.seek(engine.currentTime + 10);
            showHud('↻ +10秒');
          });
          seekEl.addEventListener('input', () => {
            engine?.seek(Number(seekEl.value));
            wakeControls();
          });
          muteBtn.addEventListener('click', () => {
            if (!engine) return;
            engine.setMuted(!engine.muted);
            muteBtn.textContent = engine.muted ? '🔇' : '🔊';
            showHud(engine.muted ? '🔇 ミュート' : '🔊 音声ON');
          });
          volEl.addEventListener('input', () => {
            if (!engine) return;
            const v = Number(volEl.value);
            engine.setVolume(v);
            if (v > 0 && engine.muted) {
              engine.setMuted(false);
              muteBtn.textContent = '🔊';
            } else if (v === 0) {
              muteBtn.textContent = '🔇';
            }
          });
          ccBtn.addEventListener('click', () => {
            if (!engine) return;
            engine.setSubtitles(!engine.subtitlesOn);
            ccBtn.classList.toggle('is-on', engine.subtitlesOn);
            ccBtn.textContent = engine.subtitlesOn ? '字幕 ON' : '字幕 OFF';
          });
          cinemaBtn.addEventListener('click', () => {
            if (!engine) return;
            engine.setCinemaBars(!engine.cinemaBars);
            cinemaBtn.classList.toggle('is-on', engine.cinemaBars);
          });
          rateEl.addEventListener('change', () => {
            const r = Number(rateEl.value);
            engine?.setRate(r);
            showHud(`${r}x 再生`);
          });
          fsBtn.addEventListener('click', toggleFullscreen);
        } else if (ep.source === 'local' || ep.source === 'url') {
          htmlVideo = mainEl.querySelector('#ytv-video');
          htmlVideo?.addEventListener('ended', () => {
            if (store.autoplay && nextEp) openWatch(drama.id, nextEp.id);
          });
        }

        // アクションボタン
        mainEl.querySelector('#ytv-back-home')?.addEventListener('click', () => {
          if (engine) saveEpisodeProgress(drama.id, ep.id, engine.currentTime, engine.duration);
          renderHome();
        });

        mainEl.querySelector('#ytv-watch-fav')?.addEventListener('click', (e) => {
          const nowFav = toggleFavorite(drama.id);
          e.currentTarget.classList.toggle('is-fav', nowFav);
          e.currentTarget.textContent = nowFav ? '♥ マイリスト済' : '♡ マイリスト';
        });

        mainEl.querySelector('#ytv-next-ep')?.addEventListener('click', () => {
          if (nextEp) openWatch(drama.id, nextEp.id);
        });

        mainEl.querySelector('#ytv-auto')?.addEventListener('change', (e) => {
          store.autoplay = e.target.checked;
          persist();
        });

        mainEl.querySelector('#ytv-del-drama')?.addEventListener('click', () => {
          if (!window.confirm(`「${drama.title}」を削除しますか？`)) return;
          store.customDramas = store.customDramas.filter((d) => d.id !== drama.id);
          const idx = sessionDramas.findIndex((d) => d.id === drama.id);
          if (idx >= 0) sessionDramas.splice(idx, 1);
          persist();
          renderHome();
        });
      }

      // ===== 番組追加モーダル =====
      function closeModal() {
        modalBg.hidden = true;
        pickedFile = null;
        body.querySelector('#ytv-m-fname').textContent = '';
      }

      body.querySelector('#ytv-open-add').addEventListener('click', () => {
        modalBg.hidden = false;
        pickedFile = null;
        body.querySelector('#ytv-m-title').value = '';
        body.querySelector('#ytv-m-url').value = '';
        body.querySelector('#ytv-m-fname').textContent = '';
        body.querySelector('#ytv-m-title').focus();
      });
      body.querySelector('#ytv-m-close').addEventListener('click', closeModal);
      body.querySelector('#ytv-m-cancel').addEventListener('click', closeModal);
      body.querySelector('#ytv-m-pick').addEventListener('click', () => fileInput.click());

      fileInput.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        fileInput.value = '';
        if (!f) return;
        pickedFile = f;
        body.querySelector('#ytv-m-fname').textContent = f.name;
        const titleEl = body.querySelector('#ytv-m-title');
        if (!titleEl.value.trim()) titleEl.value = f.name.replace(/\.[^.]+$/, '');
      });

      body.querySelector('#ytv-m-save').addEventListener('click', () => {
        const title = body.querySelector('#ytv-m-title').value.trim();
        const url = body.querySelector('#ytv-m-url').value.trim();
        const day = body.querySelector('#ytv-m-day').value;
        const genre = body.querySelector('#ytv-m-genre').value;

        if (!pickedFile && !url) {
          OS.notify('動画URLまたはローカルファイルを指定してください', '', { silent: true });
          return;
        }

        const id = `dr_usr_${Date.now().toString(36)}`;
        const epId = `${id}_ep1`;
        let dramaObj;

        if (pickedFile) {
          const objUrl = URL.createObjectURL(pickedFile);
          createdObjUrls.push(objUrl);
          dramaObj = {
            id,
            title: title || pickedFile.name,
            channel: 'マイ録画',
            day,
            airTime: '22:00',
            genre,
            expiresDays: 7,
            likes: 100,
            posterGrad: 'linear-gradient(135deg, #0f172a, #0284c7)',
            emoji: '🎞️',
            cast: '—',
            summary: `ローカル動画ファイル: ${pickedFile.name}`,
            episodes: [{ id: epId, num: 1, title: '第1話（録画再生）', source: 'local', mediaUrl: objUrl, duration: 0, expiresDays: 7, desc: pickedFile.name }],
          };
          sessionDramas.unshift(dramaObj);
        } else {
          const ytId = extractYouTubeId(url);
          dramaObj = {
            id,
            title: title || (ytId ? `見逃し番組 (${ytId})` : '追加ドラマ'),
            channel: ytId ? '公式見逃し' : 'Web配信',
            day,
            airTime: '22:00',
            genre,
            expiresDays: 7,
            likes: 100,
            thumbUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
            posterGrad: 'linear-gradient(135deg, #0f172a, #2563eb)',
            emoji: '📺',
            cast: '—',
            summary: `配信元URL: ${url}`,
            episodes: [
              ytId
                ? { id: epId, num: 1, title: '最新話', source: 'youtube', ytId, duration: 0, expiresDays: 7, desc: '公式配信動画' }
                : { id: epId, num: 1, title: '最新話', source: 'url', mediaUrl: url, duration: 0, expiresDays: 7, desc: url },
            ],
          };
          store.customDramas.unshift(dramaObj);
          persist();
        }

        closeModal();
        openWatch(dramaObj.id, epId);
      });

      // ===== 共通ナビゲーション =====
      const goTab = (t) => {
        if (t === 'home') renderHome();
        else if (t === 'dramas') renderDramas();
        else if (t === 'ranking') renderRanking();
        else if (t === 'schedule') renderSchedule();
        else if (t === 'mylist') renderMyList();
      };

      body.querySelector('#ytv-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        renderHome();
      });

      body.querySelector('#ytv-nav').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        searchQ = '';
        qInput.value = '';
        goTab(btn.dataset.tab);
      });

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        renderHome();
      });

      mainEl.addEventListener('click', (e) => {
        const jump = e.target.closest('[data-jump-tab]');
        if (jump) {
          goTab(jump.dataset.jumpTab);
          return;
        }
        const playEl = e.target.closest('[data-play-drama]');
        if (playEl) {
          openWatch(playEl.dataset.playDrama, playEl.dataset.playEp);
        }
      });

      appRoot.addEventListener('keydown', (e) => {
        if (tab !== 'watch' || e.target.matches('input, select, textarea') || !engine) return;
        const key = e.key.toLowerCase();
        if (e.key === ' ') {
          e.preventDefault();
          mainEl.querySelector('#ytv-play')?.click();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          mainEl.querySelector('#ytv-back10')?.click();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          mainEl.querySelector('#ytv-fwd10')?.click();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const volEl = mainEl.querySelector('#ytv-vol');
          if (volEl) {
            const nextVol = Math.max(0, Math.min(1, engine.volume + (e.key === 'ArrowUp' ? 0.1 : -0.1)));
            volEl.value = String(nextVol);
            volEl.dispatchEvent(new Event('input'));
          }
        } else if (key === 'm') {
          mainEl.querySelector('#ytv-mute')?.click();
        } else if (key === 'c') {
          mainEl.querySelector('#ytv-cc')?.click();
        } else if (key === 'f') {
          mainEl.querySelector('#ytv-fs')?.click();
        }
      });

      ctx.onClose(() => {
        destroyPlayer();
        createdObjUrls.forEach((u) => URL.revokeObjectURL(u));
      });

      renderHome();
    },
  });
})();