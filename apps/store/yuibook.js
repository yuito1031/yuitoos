/* ===== YuitoOS Store App: YuiBook (Digital Book & e-Book Reader) ===== */
(() => {
  'use strict';

  const APP_ID = 'yuibook';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuibook_app_data';

  const CATEGORIES = [
    { id: 'all', label: 'すべて' },
    { id: 'novel', label: '小説・文芸' },
    { id: 'scifi', label: 'SF・ミステリー' },
    { id: 'essay', label: 'エッセイ' },
    { id: 'business', label: 'ビジネス・教養' },
    { id: 'custom', label: 'マイ本棚' },
  ];

  const PAPER_THEMES = {
    light: { label: 'ホワイト', bg: '#fcfcfd', text: '#1e293b', muted: '#64748b', spine: 'rgba(15,23,42,0.12)', border: '#e2e8f0' },
    sepia: { label: '文庫セピア', bg: '#f6eedb', text: '#3b2f20', muted: '#7c6a53', spine: 'rgba(69,39,14,0.16)', border: '#e4d5b7' },
    mint: { label: 'ミント紙', bg: '#eaf2ec', text: '#1e3329', muted: '#527062', spine: 'rgba(20,60,40,0.12)', border: '#cde0d3' },
    dark: { label: '夜間ダーク', bg: '#161b24', text: '#e2e8f0', muted: '#94a3b8', spine: 'rgba(0,0,0,0.48)', border: '#273142' },
  };

  // オリジナル収録デジタルブック（6冊）
  const SEED_BOOKS = [
    {
      id: 'bk_rain_bookstore',
      title: '雨夜の古書店と記憶の栞',
      subtitle: '失くした想いが還る場所',
      author: '水無月 湊',
      category: 'novel',
      categoryLabel: '小説・文芸',
      defaultWriting: 'vertical',
      coverGrad: 'linear-gradient(155deg, #0f172a 0%, #1e3a8a 52%, #0284c7 100%)',
      accentColor: '#38bdf8',
      obi: '本屋大賞ノミネート風・感動作',
      emoji: '📘',
      summary: '激しい雨の夜だけ路地裏に灯る『月光堂』。そこには、誰かが手放した記憶が挟まれた本ばかりが並んでいた。大学生の悠斗は、一冊の古い文庫本から見知らぬ少女の栞を見つける。',
      chapters: [
        {
          title: '第一章 雨粒の鳴る路地裏',
          paragraphs: [
            '六月の雨がアスファルトを叩きつける午後九時過ぎ、悠斗は傘の骨が一本折れたことに気づいてため息をついた。駅までの近道を選んだつもりが、見慣れない石畳の路地へ迷い込んでいたのだ。',
            'その突き当たりに、琥珀色の明かりが滲む小さな木戸があった。ガラス越しに並ぶのは、背表紙の少し色褪せた無数の本。看板には掠れた金文字で『古書・月光堂』と記されている。',
            '「雨宿りだけでも、どうぞ」',
            '扉を開けると、古い紙と焙煎したての珈琲が混ざり合ったような優しい匂いが鼻をくすぐった。カウンターの奥で眼鏡を直した店主は、まるで悠斗が来るのを前から知っていたかのように微笑んだ。',
            '棚の間を歩いていると、指先がふと一冊の青いクロス装の詩集に吸い寄せられた。ページを開いた瞬間、押し花を封じ込めた透明な栞がひらりと床へ落ちる。栞の裏側には、細い万年筆で『まだ言えていない、ありがとう』とだけ書かれていた。',
          ],
        },
        {
          title: '第二章 栞に残された日付',
          paragraphs: [
            '「その本はね、十年前の梅雨の夜に、ひとりの女の子が預けていったものなんだよ」',
            '店主は湯気の立つマグカップを差し出しながら静かに語った。月光堂の本には、持ち主が心にしまい込んだまま伝えられなかった言葉が、栞となって宿るのだという。',
            '悠斗が栞を光にかざすと、かすかに透かし模様のような日付が浮かび上がった。それは、幼いころに引っ越していった隣家の幼馴染・灯里と、最後に川辺で紙飛行機を飛ばした日と同じ日付だった。',
            '胸の奥がじんわりと熱くなる。あの日、うまく別れを言えずに黙り込んでしまった自分の不器用さを、悠斗はずっと心の隅に引きずっていたのだ。',
            '「本はね、読み返されるたびに新しい頁が増えるものだよ。もし持ち主に会えたら、返してあげるといい」',
          ],
        },
        {
          title: '第三章 晴れ間の駅で',
          paragraphs: [
            '翌朝、嘘のように晴れ渡った空の下、悠斗は青い詩集を鞄に入れて駅前広場へ向かった。不思議と迷いはなかった。時計台のベンチに座り、スケッチブックを広げている後ろ姿を見つけたとき、十年という歳月は一瞬でほどけた。',
            '「……灯里？」',
            '振り向いた彼女は一瞬目を丸くし、それから悠斗の手の中にある青い装丁と透明な栞を見て、ふっと涙を浮かべながら笑った。',
            '「ずっと探してたの。あのとき渡せなかった栞、ちゃんと届いたんだね」',
            '風の吹き抜けるホームの向こうで、新しい頁が静かにめくられる音がした。雨の夜にだけ現れるあの古書店をもう一度探すことはなかったが、二人の間にはもう、失くした記憶を埋めるのに十分な時間が広がっていた。',
          ],
        },
      ],
    },
    {
      id: 'bk_orbital_2089',
      title: '軌道エレベーター2089',
      subtitle: '高度三万六千キロの密室',
      author: '星川 航平',
      category: 'scifi',
      categoryLabel: 'SF・ミステリー',
      defaultWriting: 'vertical',
      coverGrad: 'linear-gradient(155deg, #020617 0%, #312e81 55%, #06b6d4 100%)',
      accentColor: '#22d3ee',
      obi: 'ノンストップ宇宙サスペンス',
      emoji: '🛰️',
      summary: '太平洋赤道上から静止軌道へ伸びるカーボンナノチューブの巨塔『天の梯子』。上昇中の高速クライマー第7号が、高度二万キロ地点で突如すべての外部通信を絶たれた――。',
      chapters: [
        {
          title: '第一部 青い地平線と沈黙',
          paragraphs: [
            '窓の外では、地球の縁が鮮やかなコバルトブルーの弧を描いていた。時速三百キロで滑らかに上昇を続けるクライマー第7号の展望デッキに、乗客たちの感嘆の声が響く。',
            '主任エンジニアの桐生は、手首の端末に走った赤いノイズに眉をひそめた。地上管制基地『アース・ポート』からの定期テレメトリが、ちょうど三秒間途切れたのだ。',
            '「ただの太陽フレアの影響じゃない……」',
            '直後、キャビン内の照明が一瞬だけ落ち、非常用のアンバーライトへ切り替わった。駆動モーターの低音が止まり、巨大なエレベーターは漆黒の宇宙空間の真ん中で完全に静止する。',
            '通信パネルに浮かび上がったのは、管制室からの応答ではなく、何者かが仕込んだ一行の文字列だった。『乗客の中に、地上へ戻してはならないデータがある』。',
          ],
        },
        {
          title: '第二部 ゼログラビティの解析',
          paragraphs: [
            '高度二万二千キロ。重力はすでに地上の十分の一以下まで低下していた。乗客たちはパニックを抑えながらも、宙に浮いたペンやペットボトルを不安そうに見つめている。',
            '桐生は保守ハッチを潜り、電磁駆動ブレーキの制御ユニットへ急いだ。外部からのハッキングではない。ケーブルの光学リレーに直接バイパス端子が差し込まれている。犯人はこの車両の中にいる。',
            '「桐生さん、監視ログのタイムスタンプが書き換えられていました」',
            '駆けつけたAIナビゲーターのレナが、ホログラムに三人の乗客の動線を映し出す。しかし桐生は、ログのわずかな電力消費スパイクから、本当に狙われているのが乗客ではなく、衛星軌道へ運ぶはずだった次世代核融合炉の設計暗号であることに気づく。',
          ],
        },
        {
          title: '第三部 光速のチェックメイト',
          paragraphs: [
            '「ブレーキ解除のマスターキーは、物理回路の極性を反転させれば手動で復旧できる」',
            '桐生は工具箱から磁気ドライバを取り出し、無重力の保守シャフトを蹴って制御盤へ飛びついた。背後から迫る影――だが、レナが機転を利かせてキャビンの擬似重力フィールドを一時的に最大出力へ切り替えたことで、侵入者は床に縫い付けられる。',
            'リレーが緑に点灯し、再び力強い推進音が足元から伝わってきた。窓の向こうで静止軌道ステーション『ヘリオス』の太陽電池パドルが眩しく光る。',
            '地球へ繋がる光の通信回線が復旧した瞬間、桐生はヘルメットを脱いで小さく息を吐いた。宇宙の静寂の中で、人の知恵と信頼だけはどんな暗号よりも強く結ばれていた。',
          ],
        },
      ],
    },
    {
      id: 'bk_thinking_design',
      title: '1日15分で変わる思考のデザイン',
      subtitle: '迷わない人のための構造化ノート術',
      author: '橘 健太朗',
      category: 'business',
      categoryLabel: 'ビジネス・教養',
      defaultWriting: 'horizontal',
      coverGrad: 'linear-gradient(155deg, #064e3b 0%, #0d9488 55%, #34d399 100%)',
      accentColor: '#34d399',
      obi: '累計25万部突破の定番実用書',
      emoji: '💡',
      summary: '情報過多の時代に、アイデアを素早く整理し、迷わず行動へ移すための実践フレームワーク集。毎日のメモの取り方から深い集中を作る環境設計まで、今日から使える技術だけを凝縮。',
      chapters: [
        {
          title: 'Chapter 1 頭の中を「外付けHDD」に逃がす',
          paragraphs: [
            '私たちが「忙しいのに何も進んでいない」と感じるとき、その原因の多くはタスクの量ではなく、頭の中のワーキングメモリが未整理の不安で埋め尽くされていることにあります。',
            '人間の脳は「記憶を保持する場所」としては不向きですが、「アイデア同士を結びつける場所」としては極めて優秀です。まずは気になっていることを箇条書きですべて紙やデジタルノートに書き出しましょう。',
            'ポイントは、最初から綺麗に分類しようとしないこと。朝一番の5分間、思いついた順に単語を並べるだけで、思考の霧は驚くほど晴れていきます。',
            '書き出したリストから「今日、最初に着手する1つ」にだけ丸をつける。このシンプルな儀式が、一日の生産性を大きく左右します。',
          ],
        },
        {
          title: 'Chapter 2 「事実・解釈・次の一手」の3行メモ',
          paragraphs: [
            '会議や読書でせっかく良いヒントを得ても、数日後には忘れてしまうことがあります。それを防ぐのが、あらゆるインプットを「事実」「解釈」「次の一手」の3行でまとめる習慣です。',
            '1行目（事実）：何が起きたか、本に何が書かれていたかを客観的に短く書く。',
            '2行目（解釈）：それが自分の仕事や生活にとってどんな意味を持つのかを自分の言葉で書く。',
            '3行目（次の一手）：24時間以内に試せる最小のアクションを1つだけ決める。',
            'この3行フォーマットを1日15分続けるだけで、単なる「知識のコレクター」から、学びを成果へ変える「実践家」へと確実にシフトできます。',
          ],
        },
        {
          title: 'Chapter 3 集中力は「意志」ではなく「摩擦」で設計する',
          paragraphs: [
            '集中できない自分を責める必要はありません。集中力は気合いで生み出すものではなく、行動の「摩擦（手間）」を調整することで自動的に作り出すものです。',
            'やるべき習慣（読書・執筆・学習）は、取り掛かるまでのステップを2手以内に減らします。たとえば本を開いたまま机に置いておく、使うツールをワンクリックで開ける場所に配置するといった工夫が効果的です。',
            '逆に、集中を奪う誘惑（目的のない通知やSNS）は、別室に置く・通知を切るなど「3手以上の摩擦」を加えて遠ざけます。環境が味方になれば、毎日の小さな積み重ねは努力なしに続いていきます。',
          ],
        },
      ],
    },
    {
      id: 'bk_coffee_cat',
      title: '珈琲と猫と、日曜日の窓辺',
      subtitle: '何気ない一日を愛おしむエッセイ集',
      author: '小春 陽子',
      category: 'essay',
      categoryLabel: 'エッセイ',
      defaultWriting: 'vertical',
      coverGrad: 'linear-gradient(155deg, #451a03 0%, #b45309 55%, #f59e0b 100%)',
      accentColor: '#fbbf24',
      obi: '心がふっと軽くなる3つの小品',
      emoji: '☕',
      summary: '日曜の朝に挽く中深煎りの豆、ベランダの手すりにやってくる三毛猫、季節の変わり目に買い替えたマグカップ。忙しさに埋もれがちな小さな幸せを丁寧に掬い上げるエッセイ集。',
      chapters: [
        {
          title: '一、ハンドドリップの湯気',
          paragraphs: [
            '平日の朝はいつも秒針と競争しているのに、日曜日の朝だけは、お湯が沸くまでの三分間がやけに愛おしく感じられる。',
            'ミルを回すゴリゴリという音に混じって、部屋いっぱいに香ばしい匂いが広がる。蒸らしの三十秒、粉がふっくらとドーム状に膨らむ瞬間を見つめていると、一週間分の肩の力がすとんと抜けていく。',
            '完璧なレシピ通りに淹れられなくてもいい。少し濃いめに仕上がったなら牛乳を足せばいいし、薄めなら軽やかな朝の味として楽しめばいい。暮らしの余白は、たぶんそんな小さな許容から生まれるのだと思う。',
          ],
        },
        {
          title: '二、窓辺の常連客',
          paragraphs: [
            '昼下がり、レースのカーテンがふわりと揺れるころ、決まって庭先の塀に一匹の三毛猫がやってくる。名前はまだないけれど、私は心の中で「部長」と呼んでいる。',
            '部長は太陽の角度に合わせて一番暖かい場所を正確に見つけ出し、前足を綺麗に折りたたんで目を細める。急ぐ理由などどこにもないと言わんばかりのその佇まいは、どんな自己啓発書よりも雄弁だ。',
            'ときどき目が合うと、ゆっくりと一度だけまばたきをしてくれる。猫の世界ではそれが親愛の挨拶だと知ってから、私も負けじとゆっくりまばたきを返すのが、日曜午後の密かな日課になっている。',
          ],
        },
        {
          title: '三、夕暮れの読書灯',
          paragraphs: [
            '五時を過ぎて空が茜色から藍へと溶けていく時間、部屋の大きな照明はあえて点けず、机の小さな読書灯だけを灯す。',
            'お気に入りの本を一章だけ読み進める静かなひとときは、明日の月曜日へ向かうための優しい助走のようなものだ。',
            'ページを閉じてマグカップの最後の一口を飲み干せば、「まあ、来週もなんとかなるかな」と思えてくる。特別な事件は何も起きなかったけれど、こういう日曜日こそ、きっと一番贅沢な休日なのだろう。',
          ],
        },
      ],
    },
    {
      id: 'bk_clocktower_mystery',
      title: '時計塔の密室トリック',
      subtitle: '名探偵・黒崎の事件簿',
      author: '霧島 玲司',
      category: 'scifi',
      categoryLabel: 'SF・ミステリー',
      defaultWriting: 'vertical',
      coverGrad: 'linear-gradient(155deg, #1c1917 0%, #7f1d1d 55%, #d97706 100%)',
      accentColor: '#f87171',
      obi: '本格短編推理・どんでん返し',
      emoji: '🕰️',
      summary: '吹雪に閉ざされた軽井沢の洋館『白樺荘』。内側から厳重に施錠された時計塔の最上階から、時価数億円の名画『月下の肖像』が忽然と消え去った。残された手掛かりは、15分だけ遅れた大時計の針だった。',
      chapters: [
        {
          title: '第一夜 雪の洋館と消えた名画',
          paragraphs: [
            '十二時の鐘が鳴り終えた直後、館主の執事・佐伯の悲鳴が吹雪の館に響き渡った。時計塔の最上階、たった一つの扉に内側からかんぬきが掛かっていたにもかかわらず、額縁の中の名画『月下の肖像』が消えていたのだ。',
            '「窓は高さ二十メートル、外は一面の銀世界。足跡ひとつありません」',
            '招かれていた推理作家・黒崎は、空になった黄金の額縁と、床に落ちていた一本の白い糸をじっと見つめた。そして、壁に掛かった大時計の文字盤を見上げて小さく呟く。',
            '「妙ですね。さっき十二時の鐘が鳴ったはずなのに、この部屋の親時計は十一時四十五分を指したまま止まっている」',
          ],
        },
        {
          title: '第二夜 振り子に隠された仕掛け',
          paragraphs: [
            '館に残っているのは、館主、画商、時計技師、そして執事の四人のみ。全員に十二時前後のアリバイがあった。',
            '黒崎は懐中電灯で時計塔の歯車室を照らした。巨大な真鍮の歯車が静かに噛み合っている。そのとき、振り子の裏側にわずかな松脂の跡と、絵の具の青い粒子が付着しているのを発見した。',
            '「なるほど……消えたのではない。最初から、この部屋の中に『運ばれていた』のか」',
            '黒崎は暖炉の前に全員を集めると、手にした白い糸を高く掲げた。トリックの鍵は、密室が作られた時刻そのものを錯覚させる「時間のズレ」にあったのだ。',
          ],
        },
        {
          title: '解決編 十五分間の真実',
          paragraphs: [
            '「犯人は事前に大時計の鐘の連動ギアだけを十五分早めていたのです。十一時四十五分に十二時の鐘を鳴らし、全員の意識を時計塔へ向けさせたその瞬間、まだ誰もいない廊下を歩いてアリバイを作った」',
            'さらに、丸めたキャンバスを振り子の空洞に隠し、氷が溶けることでかんぬきが内側から落ちる単純な仕掛けを使えば、完全な密室は誰でも作れる。',
            '「ギアの構造を知り尽くし、松脂のついた手で振り子に触れられた人物――時計技師のあなたしかいませんね」',
            '観念した技師が頭を垂れると、窓の外ではいつの間にか吹雪が止んでいた。振り子の中から無傷の名画が取り出された瞬間、時計塔の針は再び正確な時を刻み始めたのである。',
          ],
        },
      ],
    },
    {
      id: 'bk_ui_aesthetics',
      title: 'WebクリエイターのためのUI美学入門',
      subtitle: '心地よいデジタル体験を作る4原則',
      author: '青山 美咲',
      category: 'business',
      categoryLabel: 'ビジネス・教養',
      defaultWriting: 'horizontal',
      coverGrad: 'linear-gradient(155deg, #3b0764 0%, #9333ea 52%, #ec4899 100%)',
      accentColor: '#e879f9',
      obi: 'デザイナー・開発者必携ガイド',
      emoji: '🎨',
      summary: '「なんとなく使いやすい」「触っていて気持ちいい」アプリの裏側には、必ず明確な設計原則がある。余白・コントラスト・タイポグラフィ・マイクロインタラクションの要点を分かりやすく解説。',
      chapters: [
        {
          title: 'Section 1 余白は「空き地」ではなく「呼吸」である',
          paragraphs: [
            '初心者が画面をデザインするとき、つい空いているスペースを情報や装飾で埋め尽くしたくなります。しかし優れたUIにおいて、余白（ホワイトスペース）は情報を整理し、視線を導く最も強力なツールです。',
            '関連する要素同士は近づけ（近接）、異なるグループの間には十分な余白を取るだけで、枠線を何本も引かなくても構造が一目で伝わるようになります。',
            '目安として、要素間の余白は「4px / 8px / 16px / 24px / 32px」のように8の倍数システムで統一すると、画面全体に自然なリズムと品格が生まれます。',
          ],
        },
        {
          title: 'Section 2 タイポグラフィと視線のヒエラルキー',
          paragraphs: [
            'UIの約8割はテキストで構成されています。だからこそ、文字の大きさ・太さ・色のコントラストで「最初に読む場所」と「補足情報」を明確に分けることが不可欠です。',
            '見出しには十分なウェイトと引き締まった行間を与え、本文には読み疲れしない1.6〜1.8倍のゆったりした行間を確保しましょう。',
            'また、真っ黒（#000000）と真っ白（#FFFFFF）の極端な組み合わせは目が疲れやすいため、わずかに青みや温かみを含んだダークグレー（#1e293b）やオフホワイト（#f8fafc）を選ぶと、長時間の閲覧でも快適さが保たれます。',
          ],
        },
        {
          title: 'Section 3 手触りを決めるマイクロインタラクション',
          paragraphs: [
            'ボタンを押したときのわずかな沈み込み、ページをめくるときの柔らかなトランジション、保存完了をそっと知らせるトースト通知。こうした0.15〜0.25秒の小さな反応をマイクロインタラクションと呼びます。',
            '派手なアニメーションは必要ありません。ユーザーの操作に対して「きちんと受け取りましたよ」と即座にフィードバックを返すことが、道具としての安心感と愛着を育てます。',
            '美しいUIとは、ユーザーがツールの存在を意識せず、本来やりたかった「読む・書く・創る」という体験に没頭できる透明な器なのです。',
          ],
        },
      ],
    },
  ];

  // =========================================================================
  // 1. ユーティリティ & ページ分割エンジン
  // =========================================================================
  function splitTextIntoPages(chapters, opts = {}) {
    const { fontSize = 16, writing = 'vertical' } = opts;
    // 文字サイズと組方向に応じて1ページあたりの目安文字数を算出
    const baseChars = writing === 'vertical' ? 280 : 340;
    const scale = Math.pow(16 / Math.max(12, fontSize), 1.45);
    const maxCharsPerPage = Math.max(110, Math.round(baseChars * scale));

    const pages = [];

    chapters.forEach((ch, chIdx) => {
      const paras = Array.isArray(ch.paragraphs) ? ch.paragraphs : [];
      let currentParas = [];
      let charCount = 42; // 章タイトル分の余白見積もり
      let isFirstOfChapter = true;

      const flush = () => {
        pages.push({
          chapterIdx: chIdx,
          chapterTitle: ch.title || `第${chIdx + 1}章`,
          showChapterHeader: isFirstOfChapter,
          paragraphs: currentParas,
        });
        currentParas = [];
        charCount = 0;
        isFirstOfChapter = false;
      };

      paras.forEach((rawP) => {
        const text = String(rawP || '').trim();
        if (!text) return;

        // 長い段落は句点で自然に分割
        let remaining = text;
        while (remaining.length > 0) {
          const room = maxCharsPerPage - charCount;
          if (remaining.length <= room) {
            currentParas.push(remaining);
            charCount += remaining.length + 18;
            remaining = '';
          } else if (currentParas.length > 0 && room < 70) {
            flush();
          } else {
            // なるべく句点や読点で切る
            const sliceLen = Math.max(60, room);
            let cut = sliceLen;
            const punctIdx = remaining.lastIndexOf('。', sliceLen);
            if (punctIdx >= sliceLen * 0.45) cut = punctIdx + 1;
            else {
              const commaIdx = remaining.lastIndexOf('、', sliceLen);
              if (commaIdx >= sliceLen * 0.6) cut = commaIdx + 1;
            }
            currentParas.push(remaining.slice(0, cut));
            remaining = remaining.slice(cut).trim();
            flush();
          }
        }
      });

      if (currentParas.length > 0 || isFirstOfChapter) {
        flush();
      }
    });

    if (!pages.length) {
      pages.push({ chapterIdx: 0, chapterTitle: '', showChapterHeader: false, paragraphs: ['（本文がありません）'] });
    }
    return pages;
  }

  function parsePlainTextToChapters(rawText, fallbackTitle) {
    const lines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n');
    const chapters = [];
    let current = { title: fallbackTitle || '本文', paragraphs: [] };

    lines.forEach((line) => {
      const t = line.trim();
      if (!t) return;
      if (/^#{1,3}\s+/.test(t) || /^(第[一二三四五六七八九十0-9０-９]+[章話部]|Chapter\s+\d+|Section\s+\d+)/i.test(t)) {
        if (current.paragraphs.length > 0) chapters.push(current);
        current = { title: t.replace(/^#{1,3}\s+/, ''), paragraphs: [] };
      } else {
        current.paragraphs.push(t);
      }
    });

    if (current.paragraphs.length > 0 || !chapters.length) {
      chapters.push(current);
    }
    return chapters;
  }

  // =========================================================================
  // 2. スタイル & 永続ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ytb-app {
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
        outline: none;
        position: relative;
      }
      /* ヘッダー */
      .ytb-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ytb-brand {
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
      .ytb-brand-mark {
        padding: 2px 8px;
        border-radius: 7px;
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: #fff;
        font-size: 12px;
        font-weight: 900;
      }
      .ytb-input,
      .ytb-select,
      .ytb-textarea {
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
      .ytb-textarea {
        border-radius: 10px;
        resize: vertical;
        line-height: 1.55;
      }
      .ytb-input:focus,
      .ytb-textarea:focus {
        border-color: #f59e0b;
      }
      .ytb-btn {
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
      .ytb-btn:hover {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .ytb-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: #fff;
      }
      .ytb-btn.is-primary:hover { filter: brightness(1.08); }
      .ytb-btn.is-active {
        background: rgba(245, 158, 11, 0.18);
        border-color: #f59e0b;
        color: #fbbf24;
      }
      [data-theme="light"] .ytb-btn.is-active { color: #b45309; }
      .ytb-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 本棚メイン */
      .ytb-main {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .ytb-chips {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .ytb-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 12px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .ytb-chip:hover { background: var(--hover); }
      .ytb-chip.is-active {
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: #fff;
        border-color: transparent;
      }
      /* 続きから読むバナー */
      .ytb-resume-banner {
        border-radius: 14px;
        padding: 14px 16px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
      }
      .ytb-mini-cover {
        width: 48px;
        height: 68px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        flex-shrink: 0;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
      }
      /* 本棚グリッド */
      .ytb-shelf {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 18px 15px;
      }
      .ytb-book-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        cursor: pointer;
        transition: transform 0.16s ease;
      }
      .ytb-book-card:hover {
        transform: translateY(-4px);
      }
      .ytb-cover {
        position: relative;
        width: 100%;
        aspect-ratio: 1 / 1.42;
        border-radius: 5px 10px 10px 5px;
        overflow: hidden;
        padding: 14px 12px 12px 16px;
        box-sizing: border-box;
        color: #fff;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-shadow:
          -3px 0 0 rgba(255, 255, 255, 0.16) inset,
          8px 12px 22px rgba(0, 0, 0, 0.32);
      }
      /* 背表紙の立体溝 */
      .ytb-cover::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 10px;
        background: linear-gradient(90deg, rgba(0,0,0,0.38), rgba(255,255,255,0.16) 55%, rgba(0,0,0,0.12));
        pointer-events: none;
      }
      .ytb-cover-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 4px;
        z-index: 1;
      }
      .ytb-cover-tag {
        font-size: 9.5px;
        font-weight: 900;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(4px);
      }
      .ytb-cover-title {
        font-size: 14.5px;
        font-weight: 900;
        line-height: 1.32;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.42);
        z-index: 1;
      }
      .ytb-cover-sub {
        font-size: 10px;
        opacity: 0.88;
        margin-top: 3px;
        z-index: 1;
      }
      .ytb-cover-obi {
        margin: 0 -12px 2px -16px;
        padding: 4px 10px 4px 16px;
        background: rgba(255, 255, 255, 0.92);
        color: #0f172a;
        font-size: 9.5px;
        font-weight: 900;
        z-index: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ytb-cover-prog {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(0, 0, 0, 0.32);
      }
      .ytb-cover-prog-fill {
        height: 100%;
        background: #fbbf24;
      }
      .ytb-meta-title {
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .ytb-meta-sub {
        font-size: 10.5px;
        color: var(--text-muted);
      }

      /* ===== リーダー画面 ===== */
      .ytb-reader {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
      }
      .ytb-reader-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .ytb-stage-wrap {
        flex: 1;
        min-height: 0;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px 20px;
        overflow: hidden;
        background: radial-gradient(circle at center, rgba(148, 163, 184, 0.08), rgba(2, 6, 23, 0.24));
      }
      .ytb-book-shell {
        width: 100%;
        max-width: 900px;
        height: 100%;
        max-height: 540px;
        border-radius: 10px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        overflow: hidden;
        position: relative;
        box-shadow:
          0 18px 44px rgba(0, 0, 0, 0.34),
          0 0 0 1px var(--ytb-paper-border);
        background: var(--ytb-paper-bg);
        color: var(--ytb-paper-text);
        transition: background 0.22s ease, color 0.22s ease;
      }
      .ytb-book-shell.is-single {
        max-width: 520px;
        grid-template-columns: 1fr;
      }
      /* 見開き中央のノド（綴じ目）の立体影 */
      .ytb-book-shell:not(.is-single)::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 0;
        bottom: 0;
        width: 34px;
        transform: translateX(-50%);
        background: linear-gradient(
          90deg,
          transparent 0%,
          var(--ytb-paper-spine) 48%,
          rgba(0, 0, 0, 0.22) 50%,
          var(--ytb-paper-spine) 52%,
          transparent 100%
        );
        pointer-events: none;
        z-index: 3;
      }
      @keyframes ytbFlipNext {
        0% { opacity: 0.45; transform: scale(0.988) translateX(10px); }
        100% { opacity: 1; transform: scale(1) translateX(0); }
      }
      @keyframes ytbFlipPrev {
        0% { opacity: 0.45; transform: scale(0.988) translateX(-10px); }
        100% { opacity: 1; transform: scale(1) translateX(0); }
      }
      .ytb-book-shell.anim-next { animation: ytbFlipNext 0.22s ease; }
      .ytb-book-shell.anim-prev { animation: ytbFlipPrev 0.22s ease; }

      .ytb-page {
        position: relative;
        height: 100%;
        padding: 26px 28px 34px;
        box-sizing: border-box;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .ytb-page-head {
        font-size: 10px;
        color: var(--ytb-paper-muted);
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        flex-shrink: 0;
        user-select: none;
      }
      .ytb-page-body {
        flex: 1;
        min-height: 0;
        overflow: hidden;
        font-family: var(--ytb-font-family);
        font-size: var(--ytb-font-size);
        line-height: var(--ytb-line-height);
        letter-spacing: 0.03em;
      }
      .ytb-page-body.is-vertical {
        writing-mode: vertical-rl;
        text-orientation: upright;
        width: 100%;
        height: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        padding-top: 4px;
      }
      .ytb-page-body.is-horizontal {
        writing-mode: horizontal-tb;
        overflow-y: auto;
      }
      .ytb-ch-heading {
        font-size: 1.15em;
        font-weight: 900;
        margin: 0 0 14px 0;
        color: var(--ytb-paper-text);
      }
      .ytb-page-body.is-vertical .ytb-ch-heading {
        margin: 0 0 0 18px;
      }
      .ytb-para {
        margin: 0 0 0.75em 0;
        text-indent: 1em;
      }
      .ytb-page-body.is-vertical .ytb-para {
        margin: 0 0 0 0.55em;
      }
      .ytb-page-foot {
        position: absolute;
        left: 26px;
        right: 26px;
        bottom: 11px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 10.5px;
        color: var(--ytb-paper-muted);
        pointer-events: none;
      }
      .ytb-bm-ribbon {
        position: absolute;
        top: 0;
        right: 22px;
        width: 16px;
        height: 30px;
        background: #ef4444;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%);
        box-shadow: 0 3px 8px rgba(239, 68, 68, 0.45);
        z-index: 4;
      }
      /* 左右ページ送りボタン */
      .ytb-nav-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 36px;
        height: 64px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.55);
        color: #fff;
        font-size: 18px;
        font-weight: 900;
        cursor: pointer;
        z-index: 6;
        backdrop-filter: blur(4px);
        transition: background 0.14s ease, transform 0.14s ease;
      }
      .ytb-nav-arrow:hover:not(:disabled) {
        background: rgba(245, 158, 11, 0.85);
        transform: translateY(-50%) scale(1.06);
      }
      .ytb-nav-arrow:disabled {
        opacity: 0.18;
        cursor: default;
      }
      .ytb-nav-arrow.is-left { left: 10px; }
      .ytb-nav-arrow.is-right { right: 10px; }

      /* 下部プログレスバー */
      .ytb-reader-foot {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 14px;
        background: var(--tile-bg);
        border-top: 1px solid var(--border);
        flex-shrink: 0;
      }
      .ytb-slider {
        flex: 1;
        accent-color: #f59e0b;
        cursor: pointer;
      }

      /* ドロワー（目次・しおり・設定・メモ） */
      .ytb-drawer {
        position: absolute;
        top: 44px;
        right: 12px;
        width: 285px;
        max-height: calc(100% - 98px);
        overflow-y: auto;
        border-radius: 13px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 16px 38px rgba(0, 0, 0, 0.42);
        padding: 13px;
        z-index: 15;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ytb-drawer-item {
        padding: 8px 10px;
        border-radius: 9px;
        border: 1px solid var(--border);
        background: var(--input-bg);
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 11.5px;
      }
      .ytb-drawer-item:hover { background: var(--hover); }
      .ytb-drawer-item.is-cur {
        border-color: #f59e0b;
        background: rgba(245, 158, 11, 0.14);
      }
      .ytb-swatch-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }
      .ytb-swatch {
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 6px 4px;
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
      }
      .ytb-swatch.is-active { border-color: #f59e0b; }

      /* モーダル */
      .ytb-modal-bg {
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
      .ytb-modal {
        width: 100%;
        max-width: 460px;
        padding: 16px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ytb-modal .ytb-input,
      .ytb-modal .ytb-select,
      .ytb-modal .ytb-textarea {
        border-radius: 9px;
        width: 100%;
      }
      .ytb-mark {
        background: rgba(250, 204, 21, 0.45);
        color: inherit;
        border-radius: 2px;
        padding: 0 1px;
      }
    `;
    document.head.appendChild(style);
  }

  function loadStore() {
    const raw = OS.storage.get(STORAGE_KEY, null);
    return {
      favorites: Array.isArray(raw?.favorites) ? raw.favorites : ['bk_rain_bookstore'],
      progress: raw?.progress && typeof raw.progress === 'object' ? raw.progress : {}, // bookId -> { page, total, pct, updatedAt }
      bookmarks: raw?.bookmarks && typeof raw.bookmarks === 'object' ? raw.bookmarks : {}, // bookId -> number[]
      notes: raw?.notes && typeof raw.notes === 'object' ? raw.notes : {}, // bookId -> [{ id, page, text, createdAt }]
      customBooks: Array.isArray(raw?.customBooks) ? raw.customBooks : [],
      prefs: {
        paper: raw?.prefs?.paper || 'sepia',
        fontFamily: raw?.prefs?.fontFamily || 'serif', // 'serif' | 'sans'
        fontSize: Number(raw?.prefs?.fontSize) || 15,
        lineHeight: Number(raw?.prefs?.lineHeight) || 1.85,
        spread: raw?.prefs?.spread !== false,
        writingOverride: raw?.prefs?.writingOverride || {}, // bookId -> 'vertical' | 'horizontal'
      },
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiBook',
    description: '縦書き＆見開き対応のデジタルブックリーダー。紙色・文字サイズ調整、目次、しおり、メモ、音声朗読、TXT/MD読込対応',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11a3 3 0 0 1 3 3v16a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 16.5v-12z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13a3 3 0 0 0-3 3v16a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5v-12z"/></svg>',
    accent: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    width: 980,
    height: 650,
    minWidth: 600,
    minHeight: 460,
    order: 460,
    onOpen(body, ctx) {
      injectStyle();
      const esc = OS.utils.escapeHtml;

      let store = loadStore();
      let view = 'library'; // 'library' | 'reader'
      let activeCat = 'all';
      let onlyFav = false;
      let searchQ = '';

      // リーダー状態
      let currentBook = null;
      let pages = [];
      let pageIndex = 0; // 表示中の先頭ページインデックス
      let openDrawer = null; // null | 'toc' | 'settings' | 'notes'
      let inBookSearch = '';
      let isSpeaking = false;

      body.innerHTML = `
        <div class="ytb-app" tabindex="0">
          <header class="ytb-header" id="ytb-header">
            <button type="button" class="ytb-brand" id="ytb-logo">
              <span class="ytb-brand-mark">YuiBook</span>
              <span style="font-size:12px;font-weight:800;color:var(--text-muted)">デジタルブック</span>
            </button>

            <div style="margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap" id="ytb-head-tools">
              <input type="text" class="ytb-input" id="ytb-q" placeholder="タイトル・著者検索..." style="width:170px" />
              <button type="button" class="ytb-btn" id="ytb-fav-filter">♡ お気に入り</button>
              <button type="button" class="ytb-btn is-primary" id="ytb-open-add">＋ 本を追加</button>
            </div>
          </header>

          <div id="ytb-content" style="flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden"></div>

          <div class="ytb-modal-bg" id="ytb-modal-bg" hidden>
            <div class="ytb-modal">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:14px">📖 マイ本棚にデジタルブックを追加</strong>
                <button type="button" class="ytb-btn" id="ytb-m-close" style="padding:2px 8px">✕</button>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <input type="file" id="ytb-m-file" accept=".txt,.md,text/plain,text/markdown" hidden />
                <button type="button" class="ytb-btn" id="ytb-m-pick">📂 TXT / MDファイルを読み込む</button>
                <span id="ytb-m-fname" style="font-size:10.5px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>
              </div>
              <input type="text" class="ytb-input" id="ytb-m-title" placeholder="本のタイトル" maxlength="60" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
                <input type="text" class="ytb-input" id="ytb-m-author" placeholder="著者名（任意）" maxlength="30" />
                <select class="ytb-select" id="ytb-m-writing">
                  <option value="vertical">縦書き（和書・小説向け）</option>
                  <option value="horizontal">横書き（ビジネス・技術書向け）</option>
                </select>
              </div>
              <textarea class="ytb-textarea" id="ytb-m-body" rows="7" placeholder="本文を入力または貼り付け（「# 第一章」のように見出しを書くと自動で目次が作られます）"></textarea>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px">
                <button type="button" class="ytb-btn" id="ytb-m-cancel">キャンセル</button>
                <button type="button" class="ytb-btn is-primary" id="ytb-m-save">本棚に追加して読む</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const appRoot = body.querySelector('.ytb-app');
      const contentEl = body.querySelector('#ytb-content');
      const headTools = body.querySelector('#ytb-head-tools');
      const qInput = body.querySelector('#ytb-q');
      const favFilterBtn = body.querySelector('#ytb-fav-filter');
      const modalBg = body.querySelector('#ytb-modal-bg');
      const fileInput = body.querySelector('#ytb-m-file');

      const persist = () => OS.storage.set(STORAGE_KEY, store);

      function getAllBooks() {
        return [...store.customBooks, ...SEED_BOOKS];
      }

      function findBook(id) {
        return getAllBooks().find((b) => b.id === id) || null;
      }

      function stopSpeech() {
        isSpeaking = false;
        try {
          window.speechSynthesis?.cancel();
        } catch {
          // ignore
        }
      }

      function getBookWriting(book) {
        return store.prefs.writingOverride[book.id] || book.defaultWriting || 'vertical';
      }

      function isSpreadActive() {
        return store.prefs.spread && appRoot.clientWidth >= 700;
      }

      function saveProgress() {
        if (!currentBook || !pages.length) return;
        const spread = isSpreadActive();
        const furthest = Math.min(pages.length, pageIndex + (spread ? 2 : 1));
        const pct = Math.min(100, Math.round((furthest / pages.length) * 100));
        store.progress[currentBook.id] = {
          page: pageIndex,
          total: pages.length,
          pct,
          updatedAt: Date.now(),
        };
        persist();
      }

      function toggleFavorite(bookId) {
        const idx = store.favorites.indexOf(bookId);
        if (idx >= 0) store.favorites.splice(idx, 1);
        else store.favorites.unshift(bookId);
        persist();
        const isFav = store.favorites.includes(bookId);
        const b = findBook(bookId);
        OS.notify(isFav ? 'お気に入りに登録しました' : 'お気に入りを解除しました', b?.title || '', { silent: true });
        return isFav;
      }

      function toggleBookmark(bookId, pIdx) {
        const list = Array.isArray(store.bookmarks[bookId]) ? store.bookmarks[bookId] : [];
        const i = list.indexOf(pIdx);
        if (i >= 0) list.splice(i, 1);
        else {
          list.push(pIdx);
          list.sort((a, b) => a - b);
        }
        store.bookmarks[bookId] = list;
        persist();
        return i < 0;
      }

      // ===== 1. 本棚画面 =====
      function renderLibrary() {
        stopSpeech();
        view = 'library';
        currentBook = null;
        openDrawer = null;
        headTools.style.display = 'flex';
        favFilterBtn.classList.toggle('is-active', onlyFav);
        favFilterBtn.textContent = onlyFav ? '♥ お気に入り中' : '♡ お気に入り';

        const all = getAllBooks();
        const q = searchQ.trim().toLowerCase();

        // 最近読んだ本（再開バナー用）
        const recentEntry = Object.entries(store.progress)
          .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))[0];
        const recentBook = recentEntry ? findBook(recentEntry[0]) : null;
        const recentProg = recentEntry ? recentEntry[1] : null;

        let list = all;
        if (activeCat === 'custom') list = store.customBooks;
        else if (activeCat !== 'all') list = all.filter((b) => b.category === activeCat);
        if (onlyFav) list = list.filter((b) => store.favorites.includes(b.id));
        if (q) {
          list = list.filter(
            (b) =>
              b.title.toLowerCase().includes(q) ||
              (b.author || '').toLowerCase().includes(q) ||
              (b.summary || '').toLowerCase().includes(q)
          );
        }

        contentEl.innerHTML = `
          <main class="ytb-main">
            ${
              recentBook && !q && !onlyFav
                ? `
              <section class="ytb-resume-banner">
                <div class="ytb-mini-cover" style="background:${recentBook.coverGrad}">${recentBook.emoji || '📖'}</div>
                <div style="flex:1;min-width:180px">
                  <div style="font-size:10.5px;font-weight:800;color:#f59e0b">📖 最後に読んでいた本</div>
                  <div style="font-size:15px;font-weight:900;margin-top:1px">${esc(recentBook.title)}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${esc(recentBook.author || '')} ・ 読了率 ${recentProg.pct || 0}%</div>
                </div>
                <button type="button" class="ytb-btn is-primary" data-open-book="${esc(recentBook.id)}">続きから読む ▶</button>
              </section>
            `
                : ''
            }

            <section style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="ytb-chips" id="ytb-cat-chips">
                ${CATEGORIES.map(
                  (c) => `<button type="button" class="ytb-chip${activeCat === c.id ? ' is-active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`
                ).join('')}
              </div>
              <span style="font-size:11px;color:var(--text-muted)">全 ${list.length} 冊</span>
            </section>

            <section>
              ${
                list.length
                  ? `<div class="ytb-shelf">${list
                      .map((b) => {
                        const prog = store.progress[b.id];
                        const pct = prog?.pct || 0;
                        const isFav = store.favorites.includes(b.id);
                        const writing = getBookWriting(b);
                        return `
                          <article class="ytb-book-card" data-open-book="${esc(b.id)}">
                            <div class="ytb-cover" style="background:${b.coverGrad}">
                              <div class="ytb-cover-top">
                                <span class="ytb-cover-tag">${esc(b.categoryLabel || '電子書籍')}</span>
                                <span class="ytb-cover-tag">${writing === 'vertical' ? '縦' : '横'}${isFav ? ' ♥' : ''}</span>
                              </div>
                              <div>
                                <div class="ytb-cover-title">${esc(b.title)}</div>
                                ${b.subtitle ? `<div class="ytb-cover-sub">${esc(b.subtitle)}</div>` : ''}
                              </div>
                              <div style="display:flex;flex-direction:column;gap:6px">
                                ${b.obi ? `<div class="ytb-cover-obi">${esc(b.obi)}</div>` : ''}
                                <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;opacity:0.9;z-index:1">
                                  <span>${esc(b.author || '—')}</span>
                                  <span>${b.emoji || '📖'}</span>
                                </div>
                              </div>
                              ${
                                pct > 0
                                  ? `<div class="ytb-cover-prog"><div class="ytb-cover-prog-fill" style="width:${pct}%"></div></div>`
                                  : ''
                              }
                            </div>
                            <div>
                              <div class="ytb-meta-title">${esc(b.title)}</div>
                              <div class="ytb-meta-sub">${esc(b.author || '—')} ${pct > 0 ? `・ ${pct}%` : '・ 未読'}</div>
                            </div>
                          </article>
                        `;
                      })
                      .join('')}</div>`
                  : '<div style="padding:44px;text-align:center;color:var(--text-muted)">該当するデジタルブックが見つかりませんでした。</div>'
              }
            </section>
          </main>
        `;

        contentEl.querySelector('#ytb-cat-chips')?.addEventListener('click', (e) => {
          const chip = e.target.closest('[data-cat]');
          if (!chip) return;
          activeCat = chip.dataset.cat;
          renderLibrary();
        });
      }

      // ===== 2. 電子書籍リーダー画面 =====
      function repaginate(keepRatio = true) {
        if (!currentBook) return;
        const oldRatio = pages.length > 1 ? pageIndex / (pages.length - 1) : 0;
        const writing = getBookWriting(currentBook);
        pages = splitTextIntoPages(currentBook.chapters || [], {
          fontSize: store.prefs.fontSize,
          writing,
        });
        if (keepRatio) {
          pageIndex = Math.max(0, Math.min(pages.length - 1, Math.round(oldRatio * (pages.length - 1))));
        } else {
          const saved = store.progress[currentBook.id];
          pageIndex = saved ? Math.max(0, Math.min(pages.length - 1, saved.page || 0)) : 0;
        }
        if (isSpreadActive() && pageIndex % 2 === 1) {
          pageIndex = Math.max(0, pageIndex - 1);
        }
      }

      function highlightText(text) {
        const safe = esc(text);
        const q = inBookSearch.trim();
        if (!q) return safe;
        try {
          const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return safe.replace(new RegExp(escapedQ, 'gi'), (m) => `<mark class="ytb-mark">${m}</mark>`);
        } catch {
          return safe;
        }
      }

      function renderPageHtml(pIdx, writing) {
        const p = pages[pIdx];
        if (!p) {
          return `<div class="ytb-page" style="align-items:center;justify-content:center;color:var(--ytb-paper-muted);font-size:12px">― 完 ―</div>`;
        }
        const bms = store.bookmarks[currentBook.id] || [];
        const hasBm = bms.includes(pIdx);
        return `
          <div class="ytb-page" data-page-idx="${pIdx}">
            ${hasBm ? '<div class="ytb-bm-ribbon" title="しおり済み"></div>' : ''}
            <div class="ytb-page-head">
              <span>${esc(currentBook.title)}</span>
              <span>${esc(p.chapterTitle)}</span>
            </div>
            <div class="ytb-page-body ${writing === 'vertical' ? 'is-vertical' : 'is-horizontal'}">
              ${p.showChapterHeader ? `<h3 class="ytb-ch-heading">${highlightText(p.chapterTitle)}</h3>` : ''}
              ${p.paragraphs.map((para) => `<p class="ytb-para">${highlightText(para)}</p>`).join('')}
            </div>
            <div class="ytb-page-foot ytb-mono">
              <span>${pIdx + 1} / ${pages.length}</span>
              <span>${Math.round(((pIdx + 1) / pages.length) * 100)}%</span>
            </div>
          </div>
        `;
      }

      function renderReader(flipDir = '') {
        if (!currentBook) return;
        view = 'reader';
        headTools.style.display = 'none';

        const writing = getBookWriting(currentBook);
        const spread = isSpreadActive();
        const step = spread ? 2 : 1;
        const theme = PAPER_THEMES[store.prefs.paper] || PAPER_THEMES.sepia;
        const isFav = store.favorites.includes(currentBook.id);
        const bms = store.bookmarks[currentBook.id] || [];
        const isCurBookmarked = bms.includes(pageIndex) || (spread && bms.includes(pageIndex + 1));
        const isCustom = store.customBooks.some((b) => b.id === currentBook.id);

        // 縦書き(右開き)なら右ページが先頭、左ページが次ページ
        let slotsHtml = '';
        if (spread) {
          if (writing === 'vertical') {
            slotsHtml = renderPageHtml(pageIndex + 1, writing) + renderPageHtml(pageIndex, writing);
          } else {
            slotsHtml = renderPageHtml(pageIndex, writing) + renderPageHtml(pageIndex + 1, writing);
          }
        } else {
          slotsHtml = renderPageHtml(pageIndex, writing);
        }

        const canPrev = pageIndex > 0;
        const canNext = pageIndex + step < pages.length;

        // 縦書きは左ボタンが「次へ」、右ボタンが「前へ」
        const leftAction = writing === 'vertical' ? 'next' : 'prev';
        const rightAction = writing === 'vertical' ? 'prev' : 'next';
        const leftDisabled = leftAction === 'next' ? !canNext : !canPrev;
        const rightDisabled = rightAction === 'next' ? !canNext : !canPrev;

        const fontCss =
          store.prefs.fontFamily === 'serif'
            ? '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif'
            : '"Yu Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';

        // ドロワー内容
        let drawerHtml = '';
        if (openDrawer === 'toc') {
          const chFirstPage = [];
          pages.forEach((p, idx) => {
            if (chFirstPage[p.chapterIdx] === undefined) chFirstPage[p.chapterIdx] = idx;
          });
          drawerHtml = `
            <div class="ytb-drawer">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong>📑 目次・しおり・検索</strong>
                <button type="button" class="ytb-btn" id="ytb-d-close" style="padding:2px 7px">✕</button>
              </div>
              <input type="text" class="ytb-input" id="ytb-in-search" value="${esc(inBookSearch)}" placeholder="本文キーワードをハイライト..." style="width:100%" />
              <div style="font-size:10.5px;font-weight:800;color:var(--text-muted)">目次（全${currentBook.chapters.length}章）</div>
              ${currentBook.chapters
                .map((ch, idx) => {
                  const pTarget = chFirstPage[idx] ?? 0;
                  const isCur = pages[pageIndex]?.chapterIdx === idx;
                  return `
                    <div class="ytb-drawer-item${isCur ? ' is-cur' : ''}" data-jump-page="${pTarget}">
                      <span>${esc(ch.title)}</span>
                      <span class="ytb-mono" style="color:var(--text-muted)">P.${pTarget + 1}</span>
                    </div>
                  `;
                })
                .join('')}
              <div style="font-size:10.5px;font-weight:800;color:var(--text-muted);margin-top:4px">しおり（${bms.length}件）</div>
              ${
                bms.length
                  ? bms
                      .map(
                        (bp) => `
                    <div class="ytb-drawer-item" data-jump-page="${bp}">
                      <span>🔖 P.${bp + 1} ${esc((pages[bp]?.paragraphs?.[0] || '').slice(0, 14))}…</span>
                      <button type="button" class="ytb-btn" data-del-bm="${bp}" style="padding:1px 6px">✕</button>
                    </div>
                  `
                      )
                      .join('')
                  : '<div style="font-size:11px;color:var(--text-muted)">上の「🔖 しおり」ボタンで記録できます。</div>'
              }
            </div>
          `;
        } else if (openDrawer === 'settings') {
          drawerHtml = `
            <div class="ytb-drawer">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong>⚙️ 表示・組版カスタマイズ</strong>
                <button type="button" class="ytb-btn" id="ytb-d-close" style="padding:2px 7px">✕</button>
              </div>

              <div>
                <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:5px;font-weight:800">紙面テーマ</div>
                <div class="ytb-swatch-row">
                  ${Object.entries(PAPER_THEMES)
                    .map(
                      ([k, t]) => `
                    <button type="button" class="ytb-swatch${store.prefs.paper === k ? ' is-active' : ''}" data-paper="${k}" style="background:${t.bg};color:${t.text}">${t.label}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                <button type="button" class="ytb-btn${writing === 'vertical' ? ' is-active' : ''}" data-writing="vertical">縦書き（和書）</button>
                <button type="button" class="ytb-btn${writing === 'horizontal' ? ' is-active' : ''}" data-writing="horizontal">横書き</button>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                <button type="button" class="ytb-btn${store.prefs.spread ? ' is-active' : ''}" data-spread="1">見開き（2頁）</button>
                <button type="button" class="ytb-btn${!store.prefs.spread ? ' is-active' : ''}" data-spread="0">単頁（1頁）</button>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                <button type="button" class="ytb-btn${store.prefs.fontFamily === 'serif' ? ' is-active' : ''}" data-font="serif">明朝体</button>
                <button type="button" class="ytb-btn${store.prefs.fontFamily === 'sans' ? ' is-active' : ''}" data-font="sans">ゴシック体</button>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted);font-weight:800">
                  <span>文字サイズ</span><span class="ytb-mono">${store.prefs.fontSize}px</span>
                </div>
                <input type="range" id="ytb-set-size" min="12" max="22" step="1" value="${store.prefs.fontSize}" style="width:100%;accent-color:#f59e0b" />
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted);font-weight:800">
                  <span>行間</span><span class="ytb-mono">${store.prefs.lineHeight.toFixed(2)}</span>
                </div>
                <input type="range" id="ytb-set-lh" min="1.45" max="2.3" step="0.05" value="${store.prefs.lineHeight}" style="width:100%;accent-color:#f59e0b" />
              </div>
            </div>
          `;
        } else if (openDrawer === 'notes') {
          const notes = store.notes[currentBook.id] || [];
          drawerHtml = `
            <div class="ytb-drawer">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong>📝 読書メモ（${notes.length}件）</strong>
                <button type="button" class="ytb-btn" id="ytb-d-close" style="padding:2px 7px">✕</button>
              </div>
              <textarea class="ytb-textarea" id="ytb-note-in" rows="3" placeholder="P.${pageIndex + 1} についての感想や引用メモ..."></textarea>
              <button type="button" class="ytb-btn is-primary" id="ytb-note-add">メモを保存</button>
              <div style="display:flex;flex-direction:column;gap:6px">
                ${
                  notes.length
                    ? notes
                        .map(
                          (n) => `
                      <div class="ytb-drawer-item" style="flex-direction:column;align-items:stretch;gap:4px">
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--text-muted)">
                          <span data-jump-page="${n.page}" style="color:#f59e0b;font-weight:800">P.${n.page + 1} へ移動 ▸</span>
                          <button type="button" class="ytb-btn" data-del-note="${esc(n.id)}" style="padding:1px 5px">削除</button>
                        </div>
                        <div style="font-size:11.5px;line-height:1.45;white-space:pre-wrap">${esc(n.text)}</div>
                      </div>
                    `
                        )
                        .join('')
                    : '<div style="font-size:11px;color:var(--text-muted)">印象に残ったフレーズや感想を残せます。</div>'
                }
              </div>
            </div>
          `;
        }

        contentEl.innerHTML = `
          <div class="ytb-reader" id="ytb-reader"
            style="
              --ytb-paper-bg:${theme.bg};
              --ytb-paper-text:${theme.text};
              --ytb-paper-muted:${theme.muted};
              --ytb-paper-spine:${theme.spine};
              --ytb-paper-border:${theme.border};
              --ytb-font-family:${fontCss};
              --ytb-font-size:${store.prefs.fontSize}px;
              --ytb-line-height:${store.prefs.lineHeight};
            ">
            <div class="ytb-reader-bar">
              <button type="button" class="ytb-btn" id="ytb-back-lib">← 本棚</button>
              <strong style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:210px">${esc(
                currentBook.title
              )}</strong>
              <span style="font-size:10.5px;color:var(--text-muted)">${writing === 'vertical' ? '縦書き・右開き' : '横書き・左開き'}</span>

              <div style="margin-left:auto;display:flex;gap:5px;flex-wrap:wrap">
                <button type="button" class="ytb-btn${isSpeaking ? ' is-active' : ''}" id="ytb-tts">${
          isSpeaking ? '⏹ 朗読停止' : '🔊 朗読'
        }</button>
                <button type="button" class="ytb-btn${isCurBookmarked ? ' is-active' : ''}" id="ytb-bm">🔖 しおり</button>
                <button type="button" class="ytb-btn${openDrawer === 'toc' ? ' is-active' : ''}" data-drawer="toc">📑 目次</button>
                <button type="button" class="ytb-btn${openDrawer === 'notes' ? ' is-active' : ''}" data-drawer="notes">📝 メモ</button>
                <button type="button" class="ytb-btn${openDrawer === 'settings' ? ' is-active' : ''}" data-drawer="settings">⚙️ 表示</button>
                <button type="button" class="ytb-btn${isFav ? ' is-active' : ''}" id="ytb-r-fav">${isFav ? '♥' : '♡'}</button>
                <button type="button" class="ytb-btn" id="ytb-fs" title="フルスクリーン (F)">⛶</button>
                ${isCustom ? '<button type="button" class="ytb-btn" id="ytb-del-book" style="color:#f87171">🗑</button>' : ''}
              </div>
            </div>

            <div class="ytb-stage-wrap" id="ytb-stage">
              <button type="button" class="ytb-nav-arrow is-left" data-turn="${leftAction}" ${leftDisabled ? 'disabled' : ''} title="${
          leftAction === 'next' ? '次のページ' : '前のページ'
        }">‹</button>

              <div class="ytb-book-shell${spread ? '' : ' is-single'}${
          flipDir === 'next' ? ' anim-next' : flipDir === 'prev' ? ' anim-prev' : ''
        }">
                ${slotsHtml}
              </div>

              <button type="button" class="ytb-nav-arrow is-right" data-turn="${rightAction}" ${rightDisabled ? 'disabled' : ''} title="${
          rightAction === 'next' ? '次のページ' : '前のページ'
        }">›</button>
            </div>

            ${drawerHtml}

            <div class="ytb-reader-foot">
              <span class="ytb-mono" style="font-size:11px;min-width:68px">P.${pageIndex + 1} / ${pages.length}</span>
              <input type="range" class="ytb-slider" id="ytb-page-slider" min="0" max="${Math.max(0, pages.length - 1)}" value="${pageIndex}"
                style="${writing === 'vertical' ? 'direction:rtl' : ''}" />
              <span class="ytb-mono" style="font-size:11px;color:var(--text-muted);min-width:44px;text-align:right">${Math.round(
                (Math.min(pages.length, pageIndex + step) / pages.length) * 100
              )}%</span>
            </div>
          </div>
        `;

        saveProgress();

        // イベント結線
        contentEl.querySelector('#ytb-back-lib')?.addEventListener('click', renderLibrary);

        contentEl.querySelectorAll('[data-turn]').forEach((btn) => {
          btn.addEventListener('click', () => turnPage(btn.dataset.turn));
        });

        contentEl.querySelector('#ytb-page-slider')?.addEventListener('input', (e) => {
          stopSpeech();
          let v = Number(e.target.value);
          if (isSpreadActive() && v % 2 === 1) v = Math.max(0, v - 1);
          pageIndex = v;
          renderReader();
        });

        contentEl.querySelector('#ytb-bm')?.addEventListener('click', () => {
          const added = toggleBookmark(currentBook.id, pageIndex);
          OS.notify(added ? `P.${pageIndex + 1} にしおりを挟みました` : `P.${pageIndex + 1} のしおりを外しました`, currentBook.title, {
            silent: true,
          });
          renderReader();
        });

        contentEl.querySelector('#ytb-r-fav')?.addEventListener('click', () => {
          toggleFavorite(currentBook.id);
          renderReader();
        });

        contentEl.querySelector('#ytb-tts')?.addEventListener('click', () => {
          if (isSpeaking) {
            stopSpeech();
            renderReader();
            return;
          }
          if (!('speechSynthesis' in window)) {
            OS.notify('お使いの環境では音声朗読に対応していません', '', { silent: true });
            return;
          }
          const speakCurrent = () => {
            if (!currentBook) return;
            const spreadNow = isSpreadActive();
            const txt1 = (pages[pageIndex]?.paragraphs || []).join('。');
            const txt2 = spreadNow ? (pages[pageIndex + 1]?.paragraphs || []).join('。') : '';
            const fullText = [txt1, txt2].filter(Boolean).join('。');
            if (!fullText) return;
            window.speechSynthesis.cancel();
            const uttr = new SpeechSynthesisUtterance(fullText);
            uttr.lang = 'ja-JP';
            uttr.rate = 1.05;
            uttr.onend = () => {
              if (!isSpeaking) return;
              const stepNow = isSpreadActive() ? 2 : 1;
              if (pageIndex + stepNow < pages.length) {
                pageIndex += stepNow;
                renderReader('next');
                speakCurrent();
              } else {
                isSpeaking = false;
                renderReader();
              }
            };
            uttr.onerror = () => {
              isSpeaking = false;
              renderReader();
            };
            isSpeaking = true;
            window.speechSynthesis.speak(uttr);
            renderReader();
          };
          speakCurrent();
        });

        contentEl.querySelector('#ytb-fs')?.addEventListener('click', () => {
          const rEl = contentEl.querySelector('#ytb-reader');
          if (!document.fullscreenElement) rEl?.requestFullscreen?.().catch(() => {});
          else document.exitFullscreen?.().catch(() => {});
        });

        contentEl.querySelector('#ytb-del-book')?.addEventListener('click', () => {
          if (!window.confirm(`「${currentBook.title}」をマイ本棚から削除しますか？`)) return;
          store.customBooks = store.customBooks.filter((b) => b.id !== currentBook.id);
          persist();
          renderLibrary();
        });

        contentEl.querySelectorAll('[data-drawer]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const target = btn.dataset.drawer;
            openDrawer = openDrawer === target ? null : target;
            renderReader();
          });
        });

        contentEl.querySelector('#ytb-d-close')?.addEventListener('click', () => {
          openDrawer = null;
          renderReader();
        });

        // 目次・しおりジャンプ
        contentEl.querySelectorAll('[data-jump-page]').forEach((el) => {
          el.addEventListener('click', (e) => {
            if (e.target.closest('[data-del-bm]') || e.target.closest('[data-del-note]')) return;
            stopSpeech();
            let p = Number(el.dataset.jumpPage) || 0;
            if (isSpreadActive() && p % 2 === 1) p = Math.max(0, p - 1);
            pageIndex = p;
            openDrawer = null;
            renderReader('next');
          });
        });

        contentEl.querySelectorAll('[data-del-bm]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleBookmark(currentBook.id, Number(btn.dataset.delBm));
            renderReader();
          });
        });

        contentEl.querySelector('#ytb-in-search')?.addEventListener('input', (e) => {
          inBookSearch = e.target.value;
          const pos = e.target.selectionStart;
          renderReader();
          const inp = contentEl.querySelector('#ytb-in-search');
          if (inp) {
            inp.focus();
            inp.setSelectionRange(pos, pos);
          }
        });

        // 表示設定ドロワー
        contentEl.querySelectorAll('[data-paper]').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.prefs.paper = btn.dataset.paper;
            persist();
            renderReader();
          });
        });
        contentEl.querySelectorAll('[data-writing]').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.prefs.writingOverride[currentBook.id] = btn.dataset.writing;
            persist();
            repaginate(true);
            renderReader();
          });
        });
        contentEl.querySelectorAll('[data-spread]').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.prefs.spread = btn.dataset.spread === '1';
            persist();
            if (isSpreadActive() && pageIndex % 2 === 1) pageIndex = Math.max(0, pageIndex - 1);
            renderReader();
          });
        });
        contentEl.querySelectorAll('[data-font]').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.prefs.fontFamily = btn.dataset.font;
            persist();
            renderReader();
          });
        });
        contentEl.querySelector('#ytb-set-size')?.addEventListener('input', (e) => {
          store.prefs.fontSize = Number(e.target.value);
          persist();
          repaginate(true);
          renderReader();
        });
        contentEl.querySelector('#ytb-set-lh')?.addEventListener('input', (e) => {
          store.prefs.lineHeight = Number(e.target.value);
          persist();
          renderReader();
        });

        // メモドロワー
        contentEl.querySelector('#ytb-note-add')?.addEventListener('click', () => {
          const val = contentEl.querySelector('#ytb-note-in')?.value.trim();
          if (!val) return;
          const list = Array.isArray(store.notes[currentBook.id]) ? store.notes[currentBook.id] : [];
          list.unshift({ id: `n_${Date.now().toString(36)}`, page: pageIndex, text: val, createdAt: Date.now() });
          store.notes[currentBook.id] = list;
          persist();
          renderReader();
        });
        contentEl.querySelectorAll('[data-del-note]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nid = btn.dataset.delNote;
            store.notes[currentBook.id] = (store.notes[currentBook.id] || []).filter((n) => n.id !== nid);
            persist();
            renderReader();
          });
        });
      }

      function openBook(bookId) {
        const b = findBook(bookId);
        if (!b) return;
        stopSpeech();
        currentBook = b;
        inBookSearch = '';
        openDrawer = null;
        repaginate(false);
        renderReader();
      }

      function turnPage(dir) {
        if (!currentBook) return;
        stopSpeech();
        const step = isSpreadActive() ? 2 : 1;
        if (dir === 'next' && pageIndex + step < pages.length) {
          pageIndex += step;
          renderReader('next');
        } else if (dir === 'prev' && pageIndex > 0) {
          pageIndex = Math.max(0, pageIndex - step);
          renderReader('prev');
        }
      }

      // ===== 3. 本を追加モーダル =====
      function closeModal() {
        modalBg.hidden = true;
        body.querySelector('#ytb-m-fname').textContent = '';
      }

      body.querySelector('#ytb-open-add').addEventListener('click', () => {
        modalBg.hidden = false;
        body.querySelector('#ytb-m-title').value = '';
        body.querySelector('#ytb-m-author').value = '';
        body.querySelector('#ytb-m-body').value = '';
        body.querySelector('#ytb-m-fname').textContent = '';
        body.querySelector('#ytb-m-title').focus();
      });
      body.querySelector('#ytb-m-close').addEventListener('click', closeModal);
      body.querySelector('#ytb-m-cancel').addEventListener('click', closeModal);
      body.querySelector('#ytb-m-pick').addEventListener('click', () => fileInput.click());

      fileInput.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        fileInput.value = '';
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          body.querySelector('#ytb-m-fname').textContent = f.name;
          const titleEl = body.querySelector('#ytb-m-title');
          if (!titleEl.value.trim()) titleEl.value = f.name.replace(/\.[^.]+$/, '');
          body.querySelector('#ytb-m-body').value = String(reader.result || '');
        };
        reader.readAsText(f, 'UTF-8');
      });

      body.querySelector('#ytb-m-save').addEventListener('click', () => {
        const title = body.querySelector('#ytb-m-title').value.trim();
        const author = body.querySelector('#ytb-m-author').value.trim() || 'マイブック';
        const writing = body.querySelector('#ytb-m-writing').value;
        const rawText = body.querySelector('#ytb-m-body').value.trim();

        if (!title || !rawText) {
          OS.notify('タイトルと本文を入力してください', '', { silent: true });
          return;
        }

        const grads = [
          'linear-gradient(155deg, #0f172a, #0284c7)',
          'linear-gradient(155deg, #312e81, #7c3aed)',
          'linear-gradient(155deg, #064e3b, #10b981)',
          'linear-gradient(155deg, #7c2d12, #ea580c)',
        ];
        const newBook = {
          id: `bk_usr_${Date.now().toString(36)}`,
          title,
          subtitle: '',
          author,
          category: 'custom',
          categoryLabel: 'マイ本棚',
          defaultWriting: writing,
          coverGrad: grads[store.customBooks.length % grads.length],
          obi: 'ローカル追加ブック',
          emoji: '📓',
          summary: rawText.slice(0, 80),
          chapters: parsePlainTextToChapters(rawText, title),
        };
        store.customBooks.unshift(newBook);
        persist();
        closeModal();
        openBook(newBook.id);
      });

      // ===== 4. 共通イベント＆キーボードショートカット =====
      body.querySelector('#ytb-logo').addEventListener('click', () => {
        searchQ = '';
        qInput.value = '';
        renderLibrary();
      });

      qInput.addEventListener('input', () => {
        searchQ = qInput.value;
        if (view === 'library') renderLibrary();
      });

      favFilterBtn.addEventListener('click', () => {
        onlyFav = !onlyFav;
        renderLibrary();
      });

      contentEl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-open-book]');
        if (card) openBook(card.dataset.openBook);
      });

      appRoot.addEventListener('keydown', (e) => {
        if (view !== 'reader' || !currentBook || e.target.matches('input, select, textarea')) return;
        const writing = getBookWriting(currentBook);
        const key = e.key.toLowerCase();
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          turnPage(writing === 'vertical' ? 'next' : 'prev');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          turnPage(writing === 'vertical' ? 'prev' : 'next');
        } else if (e.key === ' ') {
          e.preventDefault();
          turnPage('next');
        } else if (key === 'b') {
          contentEl.querySelector('#ytb-bm')?.click();
        } else if (key === 'f') {
          contentEl.querySelector('#ytb-fs')?.click();
        } else if (e.key === 'Escape') {
          if (openDrawer) {
            openDrawer = null;
            renderReader();
          } else {
            renderLibrary();
          }
        }
      });

      // ウィンドウ幅変更時の見開き/単頁追従
      const ro = new ResizeObserver(() => {
        if (view === 'reader' && currentBook) {
          if (isSpreadActive() && pageIndex % 2 === 1) pageIndex = Math.max(0, pageIndex - 1);
          renderReader();
        }
      });
      ro.observe(appRoot);

      ctx.onClose(() => {
        stopSpeech();
        ro.disconnect();
      });

      renderLibrary();
    },
  });
})();