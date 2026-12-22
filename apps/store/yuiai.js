/* ===== YuitoOS Store App: YuiAI (Hybrid Local & Cloud AI Chat Assistant + YuiNews Handoff) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'yuiai';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'yuiai_app_data';
  const HANDOFF_KEY = 'yuiai_pending_handoff';
  const THINKING_TEXT = '考え中...';
  const CLOUD_TIMEOUT_MS = 60000;
  const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024;
  const MAX_TEXT_READ_BYTES = 64 * 1024;
  const MAX_TEXT_CHARS = 6000;
  const DEFAULT_OPENAI_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

  const MODES = [
    {
      id: 'general',
      label: '✨ 汎用',
      name: '汎用アシスタント',
      desc: '質問・相談・計算・アイデア出しまで幅広く対応',
      sysPrompt: 'あなたはYuitoOSに搭載された親切で的確な日本語AIアシスタント「YuiAI」です。簡潔で分かりやすく回答してください。',
    },
    {
      id: 'code',
      label: '💻 コード',
      name: 'プログラミング支援',
      desc: 'JavaScript / HTML / CSS / Python のコード作成・解説',
      sysPrompt: 'あなたは優秀なソフトウェアエンジニアです。実行可能でクリーンなコードと簡潔な解説を日本語で提供してください。',
    },
    {
      id: 'writer',
      label: '✍️ 文章',
      name: '文章作成・要約',
      desc: 'ビジネスメール・お礼文・敬語変換・文章要約',
      sysPrompt: 'あなたはプロの編集者・ライターです。自然で読みやすい日本語の文章作成・要約・推敲を行ってください。',
    },
    {
      id: 'brainstorm',
      label: '💡 企画',
      name: 'アイデア・ブレスト',
      desc: '企画案・ネーミング・週末プラン・アプリ発想',
      sysPrompt: 'あなたはクリエイティブディレクターです。ユニークで具体的なアイデアを箇条書きで複数提案してください。',
    },
    {
      id: 'tutor',
      label: '🎓 学習',
      name: 'わかりやすい先生',
      desc: 'ステップ解説・例え話・ミニクイズ出題',
      sysPrompt: 'あなたは優しい先生です。難しい概念も身近な例えを使って段階的にわかりやすく説明してください。',
    },
  ];

  const VALID_MODE_IDS = new Set(MODES.map((m) => m.id));

  const STARTER_PROMPTS = [
    { icon: '💻', title: 'カウントダウンタイマーを作って', text: 'JavaScriptでシンプルなカウントダウンタイマーのコードを書いて', mode: 'code' },
    { icon: '✍️', title: '丁寧なお礼メールを下書き', text: '打ち合わせのお礼メールの文面を作って', mode: 'writer' },
    { icon: '💡', title: 'YuitoOSの新アプリ案を3つ', text: 'YuitoOSに追加すると面白い新しいアプリのアイデアを3つ考えて', mode: 'brainstorm' },
    { icon: '🧮', title: '計算＆ミニクイズで遊ぶ', text: '(1280 * 3 + 450) / 5 を計算して、そのあと雑学クイズを出して', mode: 'tutor' },
  ];

  // =========================================================================
  // 0. OS 安全ラッパー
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
      // ignore storage errors
    }
    return fallback;
  }

  function storageSet(key, value) {
    try {
      if (OS.storage && typeof OS.storage.set === 'function') {
        const res = OS.storage.set(key, value);
        return res !== false;
      }
    } catch {
      return false;
    }
    return false;
  }

  function storageRemove(key) {
    try {
      if (OS.storage && typeof OS.storage.remove === 'function') {
        OS.storage.remove(key);
        return;
      }
    } catch {
      // fallback below
    }
    storageSet(key, null);
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
  }

  function isSafeImageDataUrl(str) {
    return (
      typeof str === 'string' &&
      /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(str)
    );
  }

  function escapeCssSelector(val) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(val);
    }
    return String(val).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.readOnly = true;
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  // =========================================================================
  // 1. ユーティリティ（安全な数式計算・軽量Markdown描画・ニュース連携整形）
  // =========================================================================
  function nowTimeLabel() {
    return new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
  }

  function safeEvalMath(expr) {
    const cleaned = String(expr || '')
      .replace(/[×✕]/g, '*')
      .replace(/[÷]/g, '/')
      .replace(/（/g, '(')
      .replace(/）/g, ')')
      .replace(/\s+/g, '');
    if (!/^[0-9+\-*/().]+$/.test(cleaned) || !/\d/.test(cleaned)) return null;
    if (!/[+\-*/]/.test(cleaned)) return null;

    let pos = 0;
    const peek = () => cleaned[pos];
    const consume = () => cleaned[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parseFactor();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parseFactor();
        if (op === '/' && right === 0) throw new Error('div0');
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }
    function parseFactor() {
      if (peek() === '+') {
        consume();
        return parseFactor();
      }
      if (peek() === '-') {
        consume();
        return -parseFactor();
      }
      if (peek() === '(') {
        consume();
        const v = parseExpr();
        if (consume() !== ')') throw new Error('paren');
        return v;
      }
      const start = pos;
      while (/[0-9.]/.test(peek() || '')) pos++;
      if (start === pos) throw new Error('num');
      const n = Number(cleaned.slice(start, pos));
      if (!Number.isFinite(n)) throw new Error('nan');
      return n;
    }

    try {
      const res = parseExpr();
      if (pos !== cleaned.length || !Number.isFinite(res)) return null;
      const rounded = Math.round(res * 1e9) / 1e9;
      return rounded === 0 ? 0 : rounded;
    } catch {
      return null;
    }
  }

  function findMathExpression(rawPrompt) {
    const q = String(rawPrompt || '');
    const withoutUrls = q.replace(/https?:\/\/\S+/g, ' ');
    const hasCalcCue = /計算|いくつ|いくら|合計|答え|＝|=/.test(withoutUrls);
    const re = /[0-9(（][0-9+\-*/×✕÷().（）\s]{2,}[0-9)）]/g;
    let m;
    while ((m = re.exec(withoutUrls)) !== null) {
      const cand = m[0].trim();
      if (!/[+\-*/×✕÷]/.test(cand)) continue;
      // 日付・電話番号らしい並びは誤計算しない
      if (/^\d{4}\s*[-/]\s*\d{1,2}\s*[-/]\s*\d{1,2}$/.test(cand)) continue;
      if (/^\d{2,4}-\d{2,4}-\d{3,4}$/.test(cand)) continue;
      if (/^\d{1,2}\s*[-/]\s*\d{1,2}$/.test(cand) && !hasCalcCue) continue;
      const hasStrongOp = /[+*×✕÷(（]/.test(cand);
      const hasSpacedOp = /\s[-/]\s/.test(cand);
      if (!hasStrongOp && !hasSpacedOp && !hasCalcCue) continue;
      const value = safeEvalMath(cand);
      if (value !== null) {
        return { expr: cand, value };
      }
    }
    return null;
  }

  function buildNewsSummaryPrompt(payload) {
    const clean = (v) => String(v || '').replace(/\r?\n/g, ' ').trim();
    const title = clean(payload.title);
    const source = clean(payload.source);
    const published = clean(payload.published);
    const url = clean(payload.url);
    const summary = clean(payload.summary);

    const meta = [
      `・見出し: ${title}`,
      source ? `・出典: ${source}` : '',
      published ? `・日付: ${published}` : '',
      url ? `・URL: ${url}` : '',
      summary ? `・本文/概要: ${summary}` : '',
    ].filter(Boolean);

    return [
      '以下のニュース記事について、**3行要約**と**背景・ポイント解説**を日本語で作成してください。',
      '',
      ...meta,
      '',
      '出力形式:',
      '### 3行要約',
      '- （1行目）',
      '- （2行目）',
      '- （3行目）',
      '### 解説・注目ポイント',
      '- ',
    ].join('\n');
  }

  function parseNewsSummaryPrompt(rawText) {
    const text = String(rawText || '');
    if (!/以下のニュース記事について/.test(text) || !/###\s*3行要約/.test(text)) {
      return null;
    }
    const pick = (label) => {
      const m = text.match(new RegExp(`^・${label}:\\s*(.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };
    return {
      title: pick('見出し'),
      source: pick('出典'),
      published: pick('日付'),
      url: pick('URL'),
      summary: pick('本文/概要'),
    };
  }

  function generateLocalNewsSummary(info) {
    const title = info.title || 'ニュース記事';
    const summary = info.summary || '';
    const sourceLabel = [info.source, info.published].filter(Boolean).join(' ・ ') || '出典情報なし';

    const sentences = summary
      .split(/[。！？]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const line1 = `**見出しの要点：** ${title}`;
    const line2 = sentences[0]
      ? `${sentences[0]}。`
      : `報道元（${sourceLabel}）から伝えられた最新トピックです。`;
    const line3 = sentences[1]
      ? `${sentences[1]}。`
      : sentences.length >= 1
      ? `${sourceLabel}の内容をもとに整理した速報メモです。`
      : '今後の続報や一次情報の発表内容とあわせて確認したいテーマです。';

    const merged = `${title} ${summary}`.toLowerCase();
    const tips = [];

    if (/地震|津波|警報|災害|気象|避難|火災|事故/.test(merged)) {
      tips.push('**安全・防災面の視点：** 気象庁や自治体の最新発表、余震・後発情報への備えを優先して確認しましょう。');
      tips.push('**行動チェック：** 通信手段や非常持ち出し品、避難経路を家族・周囲と共有しておくと安心です。');
    } else if (/日銀|金利|税|法案|経済|株|予算|円|物価|議会|選挙|安保|防衛/.test(merged)) {
      tips.push('**生活・経済への影響：** 金利・物価・税制などの変更は、家計や企業の投資判断へ段階的に波及します。');
      tips.push('**今後の注目点：** 施行時期や対象範囲、関連する政府・機関の追加発表を追うと全体像がつかみやすくなります。');
    } else if (/ai|llm|gpu|github|qiita|python|javascript|rust|linux|開発|ソフト|セキュリティ/.test(merged)) {
      tips.push('**技術・実務の視点：** 既存の開発フローやセキュリティ対策、運用コストにどう効くかを切り分けて見ると実用的です。');
      tips.push('**深掘りのヒント：** リポジトリや公式ドキュメントでベンチマーク・変更点を確認するのがおすすめです。');
    } else {
      tips.push('**読むときのポイント：** 「何が決定・発生したか」「誰に影響があるか」「いつ動くか」の3点で整理すると理解しやすくなります。');
      tips.push(`**一次情報の確認：** ${info.url ? `元記事（${info.url}）` : '元記事の全文'}で背景データもあわせてチェックしてみてください。`);
    }

    tips.push('**より深い解説が必要なとき：** 左下の **「⚙ API・モデル設定」** に Gemini / OpenAI API キーを設定すると、クラウドAIによる多角的な解説が生成されます。');

    return [
      '### 3行要約',
      `- ${line1}`,
      `- ${line2}`,
      `- ${line3}`,
      '',
      '### 解説・注目ポイント',
      ...tips.map((t) => `- ${t}`),
    ].join('\n');
  }

  function linkifySafe(segment) {
    return segment.replace(/https?:\/\/[^\s<>）)」』】、。]+/g, (rawUrl) => {
      let url = rawUrl;
      let trail = '';
      while (url) {
        const ent = /(?:&quot;|&#39;|&lt;|&gt;)$/.exec(url);
        if (ent) {
          trail = ent[0] + trail;
          url = url.slice(0, -ent[0].length);
          continue;
        }
        const ch = url.slice(-1);
        const unbalancedParen =
          ch === ')' && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length;
        if (
          ch === '.' ||
          ch === ',' ||
          ch === ';' ||
          ch === ':' ||
          ch === '!' ||
          ch === '?' ||
          ch === ']' ||
          unbalancedParen
        ) {
          trail = ch + trail;
          url = url.slice(0, -1);
          continue;
        }
        break;
      }
      if (!/^https?:\/\/\S/.test(url)) return rawUrl;
      return `<a class="yai-link" href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${trail}`;
    });
  }

  function renderMarkdown(rawText, esc) {
    const normalized = String(rawText || '').replace(/\r\n?/g, '\n');
    const codeBlocks = [];

    let tokenPrefix = '@@YUIAICODE_';
    while (normalized.includes(tokenPrefix)) tokenPrefix += 'X';

    const withClosed = normalized.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || 'code', code: code.replace(/\n$/, '') });
      return `\n${tokenPrefix}${idx}@@\n`;
    });
    // ストリーミング途中で閉じバッククォート未到着のコードブロックにも対応
    const withTokens = withClosed.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*)$/, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || 'code', code: code.replace(/\n$/, '') });
      return `\n${tokenPrefix}${idx}@@\n`;
    });

    const tokenRe = new RegExp(`^${tokenPrefix}(\\d+)@@$`);
    const lines = esc(withTokens).split('\n');
    const out = [];
    let inList = false;

    const formatInline = (s) =>
      s
        .split(/(`[^`]+`)/g)
        .map((part) => {
          if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
            return `<code class="yai-inline-code">${part.slice(1, -1)}</code>`;
          }
          return linkifySafe(part.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'));
        })
        .join('');

    for (const line of lines) {
      const tokenMatch = tokenRe.exec(line.trim());
      if (tokenMatch) {
        const idx = Number(tokenMatch[1]);
        const blk = codeBlocks[idx];
        if (blk) {
          if (inList) {
            out.push('</ul>');
            inList = false;
          }
          out.push(`
            <div class="yai-code-wrap">
              <div class="yai-code-head">
                <span>${esc(blk.lang)}</span>
                <button type="button" class="yai-copy-code" data-copy-code="${idx}">📋 コピー</button>
              </div>
              <pre class="yai-pre"><code>${esc(blk.code)}</code></pre>
            </div>
          `);
          continue;
        }
      }

      if (/^###\s+/.test(line)) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<h4 class="yai-md-h">${formatInline(line.replace(/^###\s+/, ''))}</h4>`);
      } else if (/^##\s+/.test(line)) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<h3 class="yai-md-h">${formatInline(line.replace(/^##\s+/, ''))}</h3>`);
      } else if (/^[-*•]\s+/.test(line)) {
        if (!inList) { out.push('<ul class="yai-md-ul">'); inList = true; }
        out.push(`<li>${formatInline(line.replace(/^[-*•]\s+/, ''))}</li>`);
      } else if (line.trim() === '') {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push('<div style="height:6px"></div>');
      } else {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<p class="yai-md-p">${formatInline(line)}</p>`);
      }
    }
    if (inList) out.push('</ul>');

    return { html: out.join(''), codeBlocks };
  }

  // =========================================================================
  // 2. 内蔵ローカルAIエンジン（オフラインでも動作）
  // =========================================================================
  function generateLocalReply(prompt, modeId, attachment) {
    const q = String(prompt || '').trim();

    // YuiNews からの3行要約ハンドオフは最優先で専用処理（日付・数値の誤計算を防止）
    const newsInfo = parseNewsSummaryPrompt(q);
    if (newsInfo) {
      return generateLocalNewsSummary(newsInfo);
    }

    const low = q.toLowerCase();
    const parts = [];

    if (attachment) {
      if (attachment.kind === 'text' && typeof attachment.content === 'string') {
        const lines = attachment.content.split(/\r?\n/);
        const chars = attachment.content.length;
        const preview = lines.slice(0, 4).join(' ').slice(0, 180);
        parts.push(
          `📎 添付ファイル **${attachment.name}**（${lines.length}行 / ${chars}文字）を読み込みました。\n\n` +
            `- **先頭プレビュー**: \`${preview}${chars > 180 ? '...' : ''}\`\n` +
            `- 要約・書き換え・コード改善など、具体的にどう処理したいか教えてね！`
        );
      } else if (attachment.kind === 'image') {
        parts.push(
          `🖼️ 画像 **${attachment.name}** を受け取りました。\nローカルモードでは画像の中身を直接解析できないため、画像の内容について詳しく質問したい場合は左下の **「⚙ API・モデル設定」** から Gemini / OpenAI API キーを設定すると画像認識が使えるようになるよ！`
        );
      }
    }

    const mathRes = findMathExpression(q);
    if (mathRes) {
      parts.push(`🧮 計算結果はこちらだよ：\n\n**\`${mathRes.expr} = ${mathRes.value.toLocaleString('ja-JP')}\`**`);
    }

    if (/何時|いま何時|現在時刻|今日の日付|何曜日|今日は何日/.test(q)) {
      const d = new Date();
      const dateStr = d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
      const timeStr = d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      parts.push(`🕒 現在の日時は **${dateStr} ${timeStr}** だよ。`);
    }

    if (/クイズ|問題を出して|なぞなぞ/.test(q)) {
      const quizzes = [
        { q: '宇宙空間で音は聞こえる？聞こえない？', a: '**聞こえない**（音を伝える空気などの媒質がないため）' },
        { q: 'HTMLの「HTML」は何の略でしょう？', a: '**HyperText Markup Language**' },
        { q: '日本で一番面積が広い都道府県は？', a: '**北海道**（2位は岩手県！）' },
        { q: '1バイト（1 Byte）は何ビット（bit）？', a: '**8ビット**（256通りの値を表現できるよ）' },
      ];
      const pick = quizzes[Math.floor(Math.random() * quizzes.length)];
      parts.push(`🎓 **ミニクイズ！**\n\n**Q.** ${pick.q}\n\n- ヒント：少し考えてみてね\n- 答え：${pick.a}`);
    }

    if (/おみくじ|運勢|占い/.test(q)) {
      const fortunes = [
        ['大吉 🌟', 'ひらめきが冴えわたる最高の一日！新しいアプリや挑戦を始めるのにぴったり。'],
        ['中吉 ✨', 'コツコツ進めてきたことが実を結ぶタイミング。少しの休憩が良いアイデアを呼ぶよ。'],
        ['小吉 🍀', '穏やかで安定した運気。お気に入りの音楽やコーヒーでリフレッシュすると吉。'],
      ];
      const [rank, msg] = fortunes[Math.floor(Math.random() * fortunes.length)];
      parts.push(`⛩️ 本日の運勢は **${rank}** ！\n\n${msg}`);
    }

    if (/メール|お礼|案内文|挨拶|敬語/.test(q)) {
      parts.push(
        `✍️ そのまま使えるメールの下書きを用意したよ：\n\n` +
          `\`\`\`text\n件名：本日の打ち合わせのお礼\n\n〇〇様\n\nいつも大変お世話になっております。\n本日は貴重なお時間をいただき、誠にありがとうございました。\n\nいただいたご意見をもとに、次回までに詳細を整理して改めてご連絡いたします。\n引き続きどうぞよろしくお願いいたします。\n\n署名\n\`\`\`\n` +
          `もう少しカジュアルにしたい、あるいは具体的な用件を入れたい場合は教えてね！`
      );
    }

    if (modeId === 'code' || /コード|javascript|python|html|css|関数|タイマー|作って|プログラム/i.test(q)) {
      if (/タイマー|カウントダウン/.test(q)) {
        parts.push(
          `💻 シンプルなカウントダウンタイマーのJavaScript実装だよ：\n\n` +
            `\`\`\`javascript\nfunction startCountdown(seconds, onTick, onDone) {\n  let remain = seconds;\n  onTick(remain);\n  const timer = setInterval(() => {\n    remain -= 1;\n    onTick(remain);\n    if (remain <= 0) {\n      clearInterval(timer);\n      onDone?.();\n    }\n  }, 1000);\n  return () => clearInterval(timer);\n}\n\n// 例: 10秒タイマー開始\nstartCountdown(10, (s) => console.log(\`残り \${s} 秒\`), () => console.log('完了！'));\n\`\`\`\n` +
            `- 戻り値の関数を呼ぶと途中でキャンセルできるよ。`
        );
      } else if (/python/i.test(q)) {
        parts.push(
          `🐍 Pythonのサンプルコードだよ：\n\n` +
            `\`\`\`python\ndef greet_users(names: list[str]) -> None:\n    for idx, name in enumerate(names, start=1):\n        print(f"{idx}. こんにちは、{name}さん！")\n\ngreet_users(["ユイト", "アオイ", "レン"])\n\`\`\``
        );
      } else if (/html|ボタン|デザイン|css/i.test(q)) {
        parts.push(
          `🎨 モダンなガラス風ボタンのHTML/CSSサンプルだよ：\n\n` +
            `\`\`\`html\n<button class="glass-btn">はじめる</button>\n<style>\n.glass-btn {\n  padding: 10px 22px;\n  border-radius: 999px;\n  border: 1px solid rgba(255,255,255,0.3);\n  background: linear-gradient(135deg, #6366f1, #06b6d4);\n  color: #fff;\n  font-weight: 700;\n  cursor: pointer;\n}\n</style>\n\`\`\``
        );
      } else if (parts.length === 0) {
        parts.push(
          `💻 コーディングの相談だね！たとえば配列を絞り込んで整形するモダンなJSの例を載せておくよ：\n\n` +
            `\`\`\`javascript\nconst items = [\n  { name: 'メモ', active: true },\n  { name: 'タイマー', active: false },\n  { name: 'YuiAI', active: true },\n];\nconst activeNames = items.filter((x) => x.active).map((x) => x.name);\nconsole.log(activeNames); // ['メモ', 'YuiAI']\n\`\`\`\n` +
            `作りたい機能や言語を具体的に教えてくれたら、それに合わせたコードを書くよ！`
        );
      }
    }

    if (modeId === 'brainstorm' || /アイデア|企画|提案|おすすめ|アプリ.*考え|週末/.test(q)) {
      if (/アプリ|yuitoos/i.test(q)) {
        parts.push(
          `💡 **YuitoOSに追加すると面白いアプリ案 3選**\n\n` +
            `- **1. YuiMap（地図＆お気に入りスポット帳）**：ピン留め・旅のしおり・距離計算ができるマップアプリ\n` +
            `- **2. YuiPodcast（ラジオ＆作業用環境音）**：雨音・カフェ音・焚き火をミックスできる集中サウンドアプリ\n` +
            `- **3. YuiDraw（お絵かき＆ドット絵スタジオ）**：レイヤー・バケツ塗り・PNG書き出し対応のペイントアプリ\n\n` +
            `気になるものがあれば、詳しい機能設計も一緒に広げよう！`
        );
      } else if (/週末|休日|過ごし方/.test(q)) {
        parts.push(
          `💡 **週末のリフレッシュプラン 3案**\n\n` +
            `- **カフェ×読書コース**：いつもと違う駅の個人カフェで2時間だけスマホを閉じて読書\n` +
            `- **ミニ散歩＆写真撮影**：夕方マジックアワーに川沿いや公園を歩いてお気に入りの1枚を撮る\n` +
            `- **おうち映画館コース**：ちょっと良い飲み物を用意して、観たかった映画を1本じっくり鑑賞`
        );
      } else if (parts.length === 0) {
        parts.push(
          `💡 **「${q.slice(0, 28)}」からの切り口アイデア 3選**\n\n` +
            `- **シンプル特化案**：機能を1つだけに絞って、誰でも3秒で使える体験にする\n` +
            `- **ゲーミフィケーション案**：連続達成バッジやスコアを入れて毎日開きたくなる仕掛けを作る\n` +
            `- **カスタム共有案**：自分好みにテーマやテンプレートを保存・書き出しできるようにする`
        );
      }
    }

    if (/要約|まとめ/.test(q) && q.length > 40) {
      const bodyText = q.replace(/.*?(要約して|まとめて|要約|まとめ)[:：\s]*/, '').trim();
      const sentences = bodyText.split(/[。！？\n]/).map((s) => s.trim()).filter(Boolean);
      if (sentences.length) {
        parts.push(
          `📝 **ポイント要約**\n\n` +
            sentences.slice(0, 3).map((s) => `- ${s}`).join('\n') +
            `\n\n（元の文字数：${bodyText.length}文字 → ${Math.min(3, sentences.length)}点に整理しました）`
        );
      }
    }

    if (parts.length === 0 && /^(こんにちは|こんばんは|おはよう|はじめまして|やあ|hello|hi)/i.test(low)) {
      parts.push(
        `こんにちは！**YuiAI** だよ ✨\n\n` +
          `今は **「${MODES.find((m) => m.id === modeId)?.name || '汎用アシスタント'}」** モードで待機しているよ。\n` +
          `- ちょっとした計算やコード作成\n` +
          `- メール文面やアイデア出し\n` +
          `- **YuiNews** から送られた記事の3行要約・解説\n` +
          `- テキストファイルを添付しての相談\n\n` +
          `何でも気軽に話しかけてね！`
      );
    }

    if (parts.length === 0) {
      const modeName = MODES.find((m) => m.id === modeId)?.name || '汎用アシスタント';
      parts.push(
        `**「${q.slice(0, 42)}${q.length > 42 ? '...' : ''}」** について考えてみたよ（${modeName}モード）。\n\n` +
          `### 整理のヒント\n` +
          `- **目的をはっきりさせる**：「誰に・何を・どのくらい」の3点を決めると一気に進めやすくなるよ\n` +
          `- **小さく試す**：まずは最小限のプロトタイプや箇条書きから作ってみるのがおすすめ\n` +
          `- **さらに詳しいAI回答が必要なとき**：左下の **「⚙ API・モデル設定」** から Gemini または OpenAI の API キーを登録すると、クラウド上の大規模AIモデルでどんな専門的な質問にも回答できるよ！`
      );
    }

    return parts.join('\n\n');
  }

  // =========================================================================
  // 3. 外部クラウドAI API呼び出し（Gemini / OpenAI 互換）
  // =========================================================================
  async function fetchWithTimeout(url, options, externalSignal, timeoutMs = CLOUD_TIMEOUT_MS) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timedOut = false;
    const onExternalAbort = () => {
      if (controller) controller.abort();
    };
    if (externalSignal && controller) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const timer = controller
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;
    try {
      return await fetch(url, controller ? { ...options, signal: controller.signal } : options);
    } catch (err) {
      if (timedOut) throw new Error('応答がタイムアウトしました');
      throw err;
    } finally {
      if (timer !== null) clearTimeout(timer);
      if (externalSignal && controller) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  async function parseJsonResponse(res) {
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`HTTP ${res.status}（JSON以外の応答）`);
    }
  }

  async function callCloudAI(settings, mode, historyMessages, latestAttachment, signal) {
    const apiKey = String(settings.apiKey || '').trim();
    if (!apiKey) throw new Error('APIキーが未設定です');

    const withAttachedText = (baseText, isLastUser) => {
      if (isLastUser && latestAttachment?.kind === 'text' && latestAttachment.content) {
        return `${baseText}\n\n--- 添付ファイル (${latestAttachment.name}) ---\n${latestAttachment.content}`;
      }
      return baseText;
    };

    const getLastImageUrl = (m, isLastUser) => {
      if (!isLastUser) return '';
      if (latestAttachment?.kind === 'image' && isSafeImageDataUrl(latestAttachment.dataUrl)) {
        return latestAttachment.dataUrl;
      }
      return isSafeImageDataUrl(m.attImg) ? m.attImg : '';
    };

    if (settings.provider === 'gemini') {
      const model = settings.model || 'gemini-2.5-flash';
      const url = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const contents = historyMessages.slice(-14).map((m, idx, arr) => {
        const isLastUser = idx === arr.length - 1 && m.role === 'user';
        const parts = [{ text: withAttachedText(m.text || '', isLastUser) }];
        const imgUrl = getLastImageUrl(m, isLastUser);
        if (imgUrl) {
          const match = /^data:([^;]+);base64,(.+)$/.exec(imgUrl);
          if (match) parts.push({ inline_data: { mime_type: match[1], data: match[2].replace(/\s+/g, '') } });
        }
        return { role: m.role === 'assistant' ? 'model' : 'user', parts };
      });

      const res = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: mode.sysPrompt }] },
            contents,
          }),
        },
        signal
      );
      const data = await parseJsonResponse(res);
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      if (data?.promptFeedback?.blockReason) {
        throw new Error(`応答がブロックされました（${data.promptFeedback.blockReason}）`);
      }
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (!text) throw new Error('空のレスポンスが返されました');
      return text;
    }

    const endpoint = String(settings.endpoint || DEFAULT_OPENAI_ENDPOINT).trim() || DEFAULT_OPENAI_ENDPOINT;
    if (!/^https?:\/\//i.test(endpoint)) {
      throw new Error('エンドポイントURLは http:// または https:// で始めてください');
    }
    const model = settings.model || 'gpt-4o-mini';
    const messages = [
      { role: 'system', content: mode.sysPrompt },
      ...historyMessages.slice(-14).map((m, idx, arr) => {
        const isLastUser = idx === arr.length - 1 && m.role === 'user';
        const text = withAttachedText(m.text || '', isLastUser);
        const imgUrl = getLastImageUrl(m, isLastUser);
        if (imgUrl) {
          return {
            role: 'user',
            content: [
              { type: 'text', text },
              { type: 'image_url', image_url: { url: imgUrl } },
            ],
          };
        }
        return {
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: text,
        };
      }),
    ];

    const res = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ model, messages }),
      },
      signal
    );
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    const rawContent = data?.choices?.[0]?.message?.content;
    const text = Array.isArray(rawContent)
      ? rawContent.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('')
      : String(rawContent || '');
    if (!text) throw new Error('空のレスポンスが返されました');
    return text;
  }

  // =========================================================================
  // 4. スタイル & ストア
  // =========================================================================
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yai-app, .yai-app * {
        box-sizing: border-box;
      }
      .yai-app {
        height: 100%;
        display: flex;
        color: var(--text);
        font-size: 12.5px;
        overflow: hidden;
        position: relative;
        container-type: inline-size;
        container-name: yai;
      }
      .yai-app [hidden] {
        display: none !important;
      }
      .yai-new-btn,
      .yai-chat-del,
      .yai-mode-chip,
      .yai-btn,
      .yai-starter-card,
      .yai-copy-code,
      .yai-act-btn,
      .yai-send-btn,
      .yai-field,
      .yai-textarea {
        font-family: inherit;
      }
      .yai-new-btn:focus-visible,
      .yai-chat-item:focus-visible,
      .yai-chat-del:focus-visible,
      .yai-mode-chip:focus-visible,
      .yai-btn:focus-visible,
      .yai-starter-card:focus-visible,
      .yai-copy-code:focus-visible,
      .yai-act-btn:focus-visible,
      .yai-send-btn:focus-visible,
      .yai-field:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 1px;
      }
      .yai-side {
        width: 220px;
        flex-shrink: 0;
        background: var(--tile-bg);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        padding: 10px;
        gap: 8px;
        overflow: hidden;
      }
      @container yai (max-width: 680px) {
        .yai-side { width: 170px; }
      }
      .yai-new-btn {
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #6366f1, #06b6d4);
        color: #ffffff;
        padding: 8px 12px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        white-space: nowrap;
      }
      .yai-new-btn:hover { filter: brightness(1.08); }
      .yai-chat-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .yai-chat-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 9px;
        border-radius: 9px;
        cursor: pointer;
        border: 1px solid transparent;
        transition: background 0.12s ease;
      }
      .yai-chat-item:hover { background: var(--hover); }
      .yai-chat-item.is-active {
        background: rgba(99, 102, 241, 0.18);
        border-color: rgba(99, 102, 241, 0.42);
      }
      .yai-chat-title {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 11.5px;
        font-weight: 700;
      }
      .yai-chat-del {
        border: none;
        background: none;
        color: var(--text-muted);
        font-size: 11px;
        cursor: pointer;
        opacity: 0;
        padding: 2px 4px;
        border-radius: 5px;
        flex-shrink: 0;
      }
      .yai-chat-item:hover .yai-chat-del,
      .yai-chat-item:focus-within .yai-chat-del,
      .yai-chat-item.is-active .yai-chat-del { opacity: 1; }
      .yai-chat-del:hover { color: #ef4444; background: rgba(239, 68, 68, 0.14); }
      .yai-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .yai-top {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 13px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .yai-modes {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
      }
      .yai-mode-chip {
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .yai-mode-chip:hover { background: var(--hover); }
      .yai-mode-chip.is-active {
        border-color: transparent;
        background: linear-gradient(135deg, #6366f1, #06b6d4);
        color: #ffffff;
      }
      .yai-btn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
      }
      .yai-btn:hover { background: var(--hover); }
      .yai-engine-badge {
        font-size: 10px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.16);
        color: #10b981;
        white-space: nowrap;
      }
      .yai-feed {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .yai-welcome {
        margin: auto;
        max-width: 580px;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 12px;
        padding: 18px 0;
      }
      .yai-orb {
        width: 56px;
        height: 56px;
        border-radius: 18px;
        background: linear-gradient(135deg, #6366f1, #06b6d4, #ec4899);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        box-shadow: 0 12px 28px rgba(99, 102, 241, 0.35);
      }
      .yai-starters {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 9px;
        margin-top: 4px;
      }
      .yai-starter-card {
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--tile-bg);
        color: var(--text);
        padding: 10px 12px;
        text-align: left;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: border-color 0.12s ease, transform 0.12s ease;
      }
      .yai-starter-card:hover {
        border-color: #6366f1;
        transform: translateY(-2px);
      }
      .yai-msg {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        max-width: 780px;
        width: 100%;
        margin: 0 auto;
      }
      .yai-msg.is-user {
        flex-direction: row-reverse;
      }
      .yai-avatar {
        width: 30px;
        height: 30px;
        border-radius: 10px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #6366f1, #06b6d4);
      }
      .yai-msg.is-user .yai-avatar {
        background: linear-gradient(135deg, #3b82f6, #2563eb);
      }
      .yai-msg-col {
        max-width: calc(100% - 42px);
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }
      .yai-msg.is-user .yai-msg-col {
        align-items: flex-end;
      }
      .yai-bubble {
        max-width: 100%;
        padding: 10px 14px;
        border-radius: 14px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        line-height: 1.62;
        word-break: break-word;
      }
      .yai-msg.is-user .yai-bubble {
        background: linear-gradient(135deg, #4f46e5, #2563eb);
        color: #ffffff;
        border-color: transparent;
      }
      .yai-link {
        color: #38bdf8;
        text-decoration: underline;
      }
      [data-theme="light"] .yai-link {
        color: #0284c7;
      }
      .yai-msg.is-user .yai-link {
        color: #e0f2fe;
      }
      .yai-md-p { margin: 0 0 4px; }
      .yai-md-p:last-child { margin-bottom: 0; }
      .yai-md-h { margin: 8px 0 4px; font-size: 13.5px; font-weight: 900; }
      .yai-md-ul { margin: 4px 0 6px; padding-left: 18px; }
      .yai-md-ul li { margin-bottom: 3px; }
      .yai-inline-code {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 11.5px;
        padding: 1px 5px;
        border-radius: 5px;
        background: rgba(99, 102, 241, 0.16);
      }
      .yai-code-wrap {
        margin: 8px 0;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: #0b1120;
        color: #e2e8f0;
      }
      .yai-code-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 5px 10px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 10.5px;
        font-family: "JetBrains Mono", Consolas, monospace;
        color: #94a3b8;
      }
      .yai-copy-code {
        border: none;
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        border-radius: 6px;
        padding: 2px 7px;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
      }
      .yai-copy-code:hover { background: rgba(99, 102, 241, 0.65); }
      .yai-pre {
        margin: 0;
        padding: 10px 12px;
        overflow-x: auto;
        font-size: 11.5px;
        line-height: 1.5;
        font-family: "JetBrains Mono", Consolas, monospace;
      }
      .yai-msg-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 5px;
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .yai-act-btn {
        border: none;
        background: transparent;
        color: var(--text-muted);
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        padding: 2px 6px;
        border-radius: 6px;
      }
      .yai-act-btn:hover { background: var(--hover); color: var(--text); }
      .yai-composer {
        padding: 10px 16px 13px;
        border-top: 1px solid var(--border);
        background: var(--tile-bg);
        flex-shrink: 0;
      }
      .yai-comp-inner {
        max-width: 780px;
        width: 100%;
        min-width: 0;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .yai-attach-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(99, 102, 241, 0.16);
        font-size: 11px;
        font-weight: 700;
        align-self: flex-start;
        max-width: 100%;
      }
      .yai-input-row {
        display: flex;
        align-items: flex-end;
        gap: 7px;
        padding: 7px 9px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: var(--input-bg);
      }
      .yai-input-row:focus-within {
        border-color: #6366f1;
      }
      .yai-textarea {
        flex: 1;
        min-width: 0;
        border: none;
        background: transparent;
        color: var(--text);
        font-size: 12.5px;
        line-height: 1.45;
        resize: none;
        outline: none;
        max-height: 120px;
        min-height: 22px;
      }
      .yai-send-btn {
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #6366f1, #06b6d4);
        color: #ffffff;
        padding: 7px 14px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .yai-send-btn:hover { filter: brightness(1.08); }
      .yai-send-btn.is-stop {
        background: linear-gradient(135deg, #ef4444, #f97316);
      }
      .yai-modal-bg {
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
      .yai-modal {
        width: 100%;
        max-width: 440px;
        max-height: calc(100% - 16px);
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
      .yai-field {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 7px 10px;
        font-size: 12px;
        outline: none;
      }
      .yai-field:focus {
        border-color: #6366f1;
      }
      select.yai-field option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] select.yai-field option {
        background: #ffffff;
        color: #0f172a;
      }
    `;
    document.head.appendChild(style);
  }

  function sanitizeMessage(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const role = raw.role === 'user' || raw.role === 'assistant' ? raw.role : null;
    if (!role) return null;
    const id =
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    return {
      id,
      role,
      text: typeof raw.text === 'string' ? raw.text : '',
      attName: typeof raw.attName === 'string' ? raw.attName : '',
      attImg: isSafeImageDataUrl(raw.attImg) ? raw.attImg : '',
      time: typeof raw.time === 'string' ? raw.time : '',
    };
  }

  function loadStore() {
    const raw = storageGet(STORAGE_KEY, null);
    const seenIds = new Set();
    const chats = [];
    if (Array.isArray(raw?.chats)) {
      for (const c of raw.chats) {
        if (!c || typeof c !== 'object') continue;
        let id =
          typeof c.id === 'string' && c.id.trim()
            ? c.id.trim()
            : `chat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
        while (seenIds.has(id)) id = `chat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        seenIds.add(id);
        const messages = Array.isArray(c.messages)
          ? c.messages.map(sanitizeMessage).filter(Boolean)
          : [];
        chats.push({
          id,
          title: typeof c.title === 'string' && c.title.trim() ? c.title.trim() : '新しいチャット',
          mode: VALID_MODE_IDS.has(c.mode) ? c.mode : 'general',
          updatedAt: Number.isFinite(Number(c.updatedAt)) ? Number(c.updatedAt) : Date.now(),
          messages,
        });
      }
    }
    const prov = raw?.settings?.provider;
    const validProv = prov === 'gemini' || prov === 'openai' ? prov : 'local';
    return {
      chats,
      activeChatId: chats.some((c) => c.id === raw?.activeChatId) ? raw.activeChatId : chats[0]?.id || null,
      mode: VALID_MODE_IDS.has(raw?.mode) ? raw.mode : 'general',
      settings: {
        provider: validProv,
        apiKey: typeof raw?.settings?.apiKey === 'string' ? raw.settings.apiKey : '',
        model: typeof raw?.settings?.model === 'string' ? raw.settings.model : '',
        endpoint:
          typeof raw?.settings?.endpoint === 'string' && raw.settings.endpoint.trim()
            ? raw.settings.endpoint.trim()
            : DEFAULT_OPENAI_ENDPOINT,
      },
    };
  }

  OS.registerApp({
    id: APP_ID,
    title: 'YuiAI',
    description: 'AIチャットアシスタント。YuiNews記事の3行要約連携・ローカルAI＋Gemini/OpenAI API対応・5モード切替',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',
    accent: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    width: 960,
    height: 640,
    minWidth: 620,
    minHeight: 460,
    order: 480,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let store = loadStore();
      let isGenerating = false;
      let isClosed = false;
      let generationToken = 0;
      let streamTimer = null;
      let activeStream = null;
      let pendingAttachment = null;
      let renderedCodeBlocks = new Map();
      let lastHandledHandoffAt = 0;
      let warnedQuota = false;

      function persist() {
        if (storageSet(STORAGE_KEY, store)) {
          warnedQuota = false;
          return true;
        }
        const slim = {
          ...store,
          chats: store.chats.map((c) => ({
            ...c,
            messages: c.messages.map((m) => (m.attImg ? { ...m, attImg: '' } : m)),
          })),
        };
        const ok = storageSet(STORAGE_KEY, slim);
        if (!warnedQuota) {
          warnedQuota = true;
          if (ok) {
            notifySafe('画像を省略して保存しました', 'ストレージ容量不足のため画像プレビューの保存をスキップしました');
          } else {
            notifySafe('保存できませんでした', 'ストレージ容量を確認してください');
          }
        }
        return ok;
      }

      function createNewChat(switchTo = true) {
        const chat = {
          id: `chat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          title: '新しいチャット',
          mode: store.mode,
          updatedAt: Date.now(),
          messages: [],
        };
        store.chats.unshift(chat);
        if (switchTo) store.activeChatId = chat.id;
        persist();
        return chat;
      }

      function getActiveChat() {
        let c = store.chats.find((x) => x.id === store.activeChatId);
        if (!c) {
          c = store.chats[0] || createNewChat(true);
          store.activeChatId = c.id;
        }
        return c;
      }

      body.innerHTML = `
        <div class="yai-app">
          <aside class="yai-side" aria-label="チャット履歴">
            <button type="button" class="yai-new-btn" id="yai-new">＋ 新しいチャット</button>
            <input type="text" class="yai-field" id="yai-search" placeholder="履歴を検索..." aria-label="履歴を検索" style="padding:5px 9px;font-size:11px" />
            <div class="yai-chat-list" id="yai-chat-list"></div>
            <div style="border-top:1px solid var(--border);padding-top:8px;display:flex;flex-direction:column;gap:5px">
              <button type="button" class="yai-btn" id="yai-export" style="justify-content:center">⬇ 会話をMarkdown保存</button>
              <button type="button" class="yai-btn" id="yai-open-cfg" style="justify-content:center">⚙ API・モデル設定</button>
            </div>
          </aside>

          <div class="yai-main">
            <header class="yai-top">
              <div class="yai-modes" id="yai-modes" role="group" aria-label="AIモード切替">
                ${MODES.map((m) => `<button type="button" class="yai-mode-chip" data-mode="${m.id}" aria-pressed="false" title="${esc(m.desc)}">${esc(m.label)}</button>`).join('')}
              </div>
              <div style="margin-left:auto;display:flex;align-items:center;gap:6px">
                <span class="yai-engine-badge" id="yai-engine-badge">ローカルAI</span>
              </div>
            </header>

            <section class="yai-feed" id="yai-feed" aria-label="チャットログ"></section>

            <footer class="yai-composer">
              <div class="yai-comp-inner">
                <div id="yai-attach-area"></div>
                <div class="yai-input-row">
                  <input type="file" id="yai-file-in" accept="image/png,image/jpeg,image/webp,image/gif,.txt,.md,.js,.json,.html,.css,.py,.csv" hidden />
                  <button type="button" class="yai-btn" id="yai-attach-btn" title="テキストや画像を添付" aria-label="ファイルを添付">📎</button>
                  <textarea class="yai-textarea" id="yai-input" rows="1" aria-label="メッセージ入力" placeholder="YuiAI に何でも聞いてみよう...（Enterで送信 / Shift+Enterで改行）"></textarea>
                  <button type="button" class="yai-send-btn" id="yai-send" aria-label="メッセージを送信">送信 ▸</button>
                </div>
              </div>
            </footer>
          </div>

          <div class="yai-modal-bg" id="yai-cfg-bg" hidden>
            <div class="yai-modal" role="dialog" aria-modal="true" aria-labelledby="yai-cfg-title">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong id="yai-cfg-title" style="font-size:14px">⚙ AIエンジン・API設定</strong>
                <button type="button" class="yai-btn" id="yai-cfg-close" aria-label="設定を閉じる">✕</button>
              </div>
              <div style="font-size:11px;color:var(--text-muted);line-height:1.5">
                普段は無料の「内蔵ローカルAI」で動作します。自分のAPIキーを入力すると、本物の Gemini / OpenAI と直接チャットできます（キーはこのブラウザ内にのみ保存されます）。
              </div>
              <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700">
                プロバイダー
                <select class="yai-field" id="yai-cfg-prov">
                  <option value="local">内蔵ローカルAI（無料・オフライン対応）</option>
                  <option value="gemini">Google Gemini API</option>
                  <option value="openai">OpenAI API（互換エンドポイント可）</option>
                </select>
              </label>
              <div id="yai-cfg-api-fields" style="display:flex;flex-direction:column;gap:8px">
                <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700">
                  APIキー
                  <input type="password" class="yai-field" id="yai-cfg-key" autocomplete="off" placeholder="AIza... または sk-..." />
                </label>
                <label style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700">
                  モデル名（空欄なら推奨モデル）
                  <input type="text" class="yai-field" id="yai-cfg-model" placeholder="例: gemini-2.5-flash / gpt-4o-mini" />
                </label>
                <label id="yai-cfg-ep-wrap" style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700">
                  エンドポイントURL（OpenAI互換用）
                  <input type="text" class="yai-field" id="yai-cfg-ep" placeholder="${DEFAULT_OPENAI_ENDPOINT}" />
                </label>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:4px">
                <button type="button" class="yai-btn" id="yai-cfg-cancel">キャンセル</button>
                <button type="button" class="yai-new-btn" id="yai-cfg-save" style="padding:6px 14px">保存する</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const chatListEl = body.querySelector('#yai-chat-list');
      const searchEl = body.querySelector('#yai-search');
      const feedEl = body.querySelector('#yai-feed');
      const inputEl = body.querySelector('#yai-input');
      const sendBtn = body.querySelector('#yai-send');
      const attachArea = body.querySelector('#yai-attach-area');
      const fileIn = body.querySelector('#yai-file-in');
      const badgeEl = body.querySelector('#yai-engine-badge');
      const cfgBg = body.querySelector('#yai-cfg-bg');
      const provSel = body.querySelector('#yai-cfg-prov');
      const apiFields = body.querySelector('#yai-cfg-api-fields');
      const epWrap = body.querySelector('#yai-cfg-ep-wrap');
      const cfgKeyEl = body.querySelector('#yai-cfg-key');
      const cfgModelEl = body.querySelector('#yai-cfg-model');
      const cfgEpEl = body.querySelector('#yai-cfg-ep');

      function stopStreaming({ removePlaceholder = true } = {}) {
        generationToken += 1;
        if (streamTimer !== null) {
          clearInterval(streamTimer);
          streamTimer = null;
        }
        const st = activeStream;
        activeStream = null;
        if (st?.controller) {
          try {
            st.controller.abort();
          } catch {
            // ignore
          }
        }
        let changed = false;
        if (st?.chat && st?.msg) {
          const isEmptyOrThinking = st.msg.text === THINKING_TEXT || st.msg.text === '';
          if (removePlaceholder && isEmptyOrThinking) {
            const idx = st.chat.messages.indexOf(st.msg);
            if (idx >= 0) {
              st.chat.messages.splice(idx, 1);
              changed = true;
            }
          } else if (!isEmptyOrThinking) {
            changed = true;
          }
        }
        isGenerating = false;
        if (!isClosed) {
          sendBtn.textContent = '送信 ▸';
          sendBtn.classList.remove('is-stop');
          sendBtn.setAttribute('aria-label', 'メッセージを送信');
        }
        if (changed) persist();
        return changed;
      }

      function updateHeaderUI() {
        body.querySelectorAll('#yai-modes [data-mode]').forEach((b) => {
          const active = b.dataset.mode === store.mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const prov = store.settings.provider;
        if (prov === 'gemini' && store.settings.apiKey) {
          badgeEl.textContent = `Gemini API (${store.settings.model || 'gemini-2.5-flash'})`;
        } else if (prov === 'openai' && store.settings.apiKey) {
          badgeEl.textContent = `OpenAI API (${store.settings.model || 'gpt-4o-mini'})`;
        } else {
          badgeEl.textContent = 'ローカルAI（オフライン対応）';
        }
      }

      function renderAttachmentBar() {
        if (!pendingAttachment) {
          attachArea.innerHTML = '';
          return;
        }
        attachArea.innerHTML = `
          <div class="yai-attach-pill">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${
              pendingAttachment.kind === 'image' ? '🖼️' : '📄'
            } ${esc(pendingAttachment.name)}</span>
            <button type="button" id="yai-rm-att" aria-label="添付を解除" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:900;flex-shrink:0">✕</button>
          </div>
        `;
        attachArea.querySelector('#yai-rm-att').addEventListener('click', () => {
          pendingAttachment = null;
          renderAttachmentBar();
        });
      }

      function renderSidebar() {
        const q = searchEl.value.trim().toLowerCase();
        const active = getActiveChat();
        const filtered = store.chats.filter((c) => {
          if (!q) return true;
          return c.title.toLowerCase().includes(q) || c.messages.some((m) => (m.text || '').toLowerCase().includes(q));
        });

        chatListEl.innerHTML = filtered
          .map(
            (c) => `
          <div class="yai-chat-item${c.id === active.id ? ' is-active' : ''}" data-chat-id="${esc(c.id)}" role="button" tabindex="0" aria-current="${c.id === active.id ? 'true' : 'false'}">
            <span aria-hidden="true">💬</span>
            <span class="yai-chat-title">${esc(c.title)}</span>
            <button type="button" class="yai-chat-del" data-del-chat="${esc(c.id)}" title="削除" aria-label="${esc(c.title)}を削除">✕</button>
          </div>
        `
          )
          .join('');
      }

      function updateStreamingMessage(msgObj) {
        const msgEl = feedEl.querySelector(`[data-msg-id="${escapeCssSelector(msgObj.id)}"]`);
        if (!msgEl) {
          renderFeed(true);
          return;
        }
        const bubbleEl = msgEl.querySelector('.yai-bubble');
        if (!bubbleEl) {
          renderFeed(true);
          return;
        }
        const nearBottom = feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 100;
        const md = renderMarkdown(msgObj.text, esc);
        renderedCodeBlocks.set(msgObj.id, md.codeBlocks);
        bubbleEl.innerHTML = md.html;
        if (nearBottom) feedEl.scrollTop = feedEl.scrollHeight;
      }

      function renderFeed(scrollBottom = true) {
        const chat = getActiveChat();
        renderedCodeBlocks.clear();
        updateHeaderUI();

        if (!chat.messages.length) {
          const curMode = MODES.find((m) => m.id === store.mode) || MODES[0];
          feedEl.innerHTML = `
            <div class="yai-welcome">
              <div class="yai-orb" aria-hidden="true">✨</div>
              <h2 style="margin:0;font-size:20px;font-weight:900">こんにちは、YuiAI です</h2>
              <div style="font-size:12px;color:var(--text-muted)">
                現在のモード：<strong>${esc(curMode.name)}</strong>（${esc(curMode.desc)}）
              </div>
              <div class="yai-starters">
                ${STARTER_PROMPTS.map(
                  (s, i) => `
                  <button type="button" class="yai-starter-card" data-starter="${i}">
                    <strong style="font-size:12px">${s.icon} ${esc(s.title)}</strong>
                    <span style="font-size:11px;color:var(--text-muted)">${esc(s.text)}</span>
                  </button>
                `
                ).join('')}
              </div>
            </div>
          `;
          return;
        }

        feedEl.innerHTML = chat.messages
          .map((m, idx) => {
            const isUser = m.role === 'user';
            const md = isUser
              ? { html: `<p class="yai-md-p">${esc(m.text).replace(/\n/g, '<br>')}</p>`, codeBlocks: [] }
              : renderMarkdown(m.text, esc);
            if (!isUser) renderedCodeBlocks.set(m.id, md.codeBlocks);
            const safeImg = isSafeImageDataUrl(m.attImg) ? m.attImg : '';

            return `
              <div class="yai-msg${isUser ? ' is-user' : ''}" data-msg-id="${esc(m.id)}">
                <div class="yai-avatar" aria-hidden="true">${isUser ? 'You' : '✨'}</div>
                <div class="yai-msg-col">
                  <div class="yai-bubble">
                    ${
                      safeImg
                        ? `<img src="${esc(safeImg)}" alt="${esc(m.attName || '添付画像')}" style="max-width:220px;max-height:150px;border-radius:8px;display:block;margin-bottom:6px" />`
                        : m.attName
                        ? `<div style="font-size:10.5px;opacity:0.85;margin-bottom:4px">📎 ${esc(m.attName)}</div>`
                        : ''
                    }
                    ${md.html}
                  </div>
                  <div class="yai-msg-actions">
                    <span>${esc(m.time || '')}</span>
                    ${
                      !isUser && !isGenerating
                        ? `
                      <button type="button" class="yai-act-btn" data-copy-msg="${esc(m.id)}">📋 コピー</button>
                      ${idx === chat.messages.length - 1 ? '<button type="button" class="yai-act-btn" data-regen="1">🔄 再生成</button>' : ''}
                    `
                        : ''
                    }
                  </div>
                </div>
              </div>
            `;
          })
          .join('');

        if (scrollBottom) feedEl.scrollTop = feedEl.scrollHeight;
      }

      // ===== メッセージ送信＆ストリーミング風応答 =====
      async function sendPrompt(overrideText = null, { skipUserPush = false, clearComposer = true, retryAttachment = null } = {}) {
        if (isGenerating || isClosed) return;
        const chat = getActiveChat();
        const text = (overrideText !== null ? overrideText : inputEl.value).trim();
        const att = retryAttachment || (clearComposer ? pendingAttachment : null);

        if (!text && !att && !skipUserPush) return;

        if (!skipUserPush) {
          const fullText = text || (att ? `「${att.name}」について教えてください` : '');
          const msgObj = {
            id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}_u`,
            role: 'user',
            text: att?.kind === 'text' ? `${fullText}\n\n[添付: ${att.name}]` : fullText,
            attName: att?.name || '',
            attImg: att?.kind === 'image' && isSafeImageDataUrl(att.dataUrl) ? att.dataUrl : '',
            time: nowTimeLabel(),
          };
          chat.messages.push(msgObj);
          if (chat.messages.length === 1 && chat.title === '新しいチャット') {
            chat.title = fullText.slice(0, 22) + (fullText.length > 22 ? '…' : '');
          }
          chat.mode = store.mode;
          chat.updatedAt = Date.now();
          persist();
          if (clearComposer) {
            inputEl.value = '';
            inputEl.style.height = 'auto';
            pendingAttachment = null;
            renderAttachmentBar();
          }
        }

        const aiMsg = {
          id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}_a`,
          role: 'assistant',
          text: THINKING_TEXT,
          time: nowTimeLabel(),
        };
        chat.messages.push(aiMsg);
        const myToken = ++generationToken;
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        activeStream = { chat, msg: aiMsg, token: myToken, controller };
        isGenerating = true;
        sendBtn.textContent = '⏹ 停止';
        sendBtn.classList.add('is-stop');
        sendBtn.setAttribute('aria-label', '生成を停止');
        renderSidebar();
        renderFeed(true);

        const mode = MODES.find((m) => m.id === store.mode) || MODES[0];
        let fullReply = '';

        try {
          if (store.settings.provider !== 'local' && store.settings.apiKey.trim()) {
            const historyWithoutPlaceholder = chat.messages.slice(0, -1);
            fullReply = await callCloudAI(
              store.settings,
              mode,
              historyWithoutPlaceholder,
              att,
              controller ? controller.signal : undefined
            );
          } else {
            await new Promise((r) => setTimeout(r, 220));
            if (isClosed || myToken !== generationToken) return;
            const lastUser = [...chat.messages].reverse().find((m) => m.role === 'user');
            fullReply = generateLocalReply(lastUser?.text || text, store.mode, att);
          }
        } catch (err) {
          if (isClosed || myToken !== generationToken || err?.name === 'AbortError') return;
          const lastUser = [...chat.messages].reverse().find((m) => m.role === 'user');
          const fallback = generateLocalReply(lastUser?.text || text, store.mode, att);
          fullReply = `⚠️ API接続でエラーが発生しました（\`${err?.message || '接続エラー'}\`）。ローカルAIで応答します：\n\n${fallback}`;
        }

        if (isClosed || myToken !== generationToken) return;

        let cursor = 0;
        const step = Math.max(4, Math.ceil(fullReply.length / 36));
        aiMsg.text = '';
        streamTimer = setInterval(() => {
          if (isClosed || myToken !== generationToken) {
            if (streamTimer !== null) {
              clearInterval(streamTimer);
              streamTimer = null;
            }
            return;
          }
          cursor += step;
          aiMsg.text = fullReply.slice(0, cursor);
          if (cursor >= fullReply.length) {
            aiMsg.text = fullReply;
            chat.updatedAt = Date.now();
            const nearBottom = feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 100;
            stopStreaming({ removePlaceholder: false });
            renderFeed(nearBottom);
            return;
          }
          updateStreamingMessage(aiMsg);
        }, 22);
      }

      // ===== YuiNews からの3行要約ハンドオフ受信 =====
      function consumePendingHandoff(eventPayload = null) {
        if (isClosed) return;
        const payload = eventPayload || storageGet(HANDOFF_KEY, null);
        if (!payload || typeof payload !== 'object' || payload.type !== 'news-summary') return;
        if (payload.createdAt && payload.createdAt <= lastHandledHandoffAt) return;
        if (payload.createdAt && Date.now() - payload.createdAt > 1000 * 60 * 10) {
          storageRemove(HANDOFF_KEY);
          return;
        }

        lastHandledHandoffAt = payload.createdAt || Date.now();
        storageRemove(HANDOFF_KEY);

        stopStreaming({ removePlaceholder: true });

        let chat = getActiveChat();
        if (chat.messages.length > 0) {
          chat = createNewChat(true);
        }
        const rawTitle = String(payload.title || 'ニュース').trim() || 'ニュース';
        chat.title = `要約: ${rawTitle.slice(0, 18)}${rawTitle.length > 18 ? '…' : ''}`;
        chat.mode = 'writer';
        chat.updatedAt = Date.now();
        store.mode = 'writer';
        persist();

        renderSidebar();
        renderFeed(true);

        const prompt = buildNewsSummaryPrompt(payload);
        sendPrompt(prompt, { clearComposer: false });
      }

      const onHandoffEvent = (e) => {
        if (e?.detail?.type === 'news-summary') {
          consumePendingHandoff(e.detail);
        }
      };
      window.addEventListener('yui:handoff', onHandoffEvent);

      // ===== チャット切替共通 =====
      function selectChat(chatId) {
        if (store.activeChatId === chatId) return;
        stopStreaming({ removePlaceholder: true });
        store.activeChatId = chatId;
        persist();
        renderSidebar();
        renderFeed(true);
      }

      // ===== 設定モーダル =====
      const syncCfgVisibility = () => {
        apiFields.style.display = provSel.value === 'local' ? 'none' : 'flex';
        epWrap.style.display = provSel.value === 'openai' ? 'flex' : 'none';
      };
      const closeCfgModal = () => {
        cfgBg.hidden = true;
      };

      // ===== イベント結線 =====
      body.querySelector('#yai-new').addEventListener('click', () => {
        stopStreaming({ removePlaceholder: true });
        createNewChat(true);
        renderSidebar();
        renderFeed(true);
        inputEl.focus();
      });

      searchEl.addEventListener('input', renderSidebar);

      chatListEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-del-chat]');
        if (del) {
          e.stopPropagation();
          const id = del.dataset.delChat;
          if (store.activeChatId === id) stopStreaming({ removePlaceholder: true });
          store.chats = store.chats.filter((c) => c.id !== id);
          if (store.activeChatId === id) store.activeChatId = store.chats[0]?.id || null;
          persist();
          renderSidebar();
          renderFeed(true);
          return;
        }
        const item = e.target.closest('[data-chat-id]');
        if (item) selectChat(item.dataset.chatId);
      });

      chatListEl.addEventListener('keydown', (e) => {
        if (e.target.closest('[data-del-chat]')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          const item = e.target.closest('[data-chat-id]');
          if (!item) return;
          e.preventDefault();
          selectChat(item.dataset.chatId);
        }
      });

      body.querySelector('#yai-modes').addEventListener('click', (e) => {
        const chip = e.target.closest('[data-mode]');
        if (!chip || !VALID_MODE_IDS.has(chip.dataset.mode)) return;
        store.mode = chip.dataset.mode;
        persist();
        updateHeaderUI();
        if (!getActiveChat().messages.length) renderFeed(false);
      });

      feedEl.addEventListener('click', async (e) => {
        const starter = e.target.closest('[data-starter]');
        if (starter) {
          const sp = STARTER_PROMPTS[Number(starter.dataset.starter)];
          if (sp) {
            store.mode = sp.mode;
            persist();
            sendPrompt(sp.text, { clearComposer: false });
          }
          return;
        }

        const copyCode = e.target.closest('[data-copy-code]');
        if (copyCode) {
          const msgEl = copyCode.closest('[data-msg-id]');
          const blocks = renderedCodeBlocks.get(msgEl?.dataset.msgId) || [];
          const blk = blocks[Number(copyCode.dataset.copyCode)];
          if (blk) {
            const ok = await copyText(blk.code);
            if (!isClosed) {
              notifySafe(ok ? 'コードをコピーしました' : 'コピーに失敗しました');
            }
          }
          return;
        }

        const copyMsg = e.target.closest('[data-copy-msg]');
        if (copyMsg) {
          const chat = getActiveChat();
          const m = chat.messages.find((x) => x.id === copyMsg.dataset.copyMsg);
          if (m) {
            const ok = await copyText(m.text);
            if (!isClosed) {
              notifySafe(ok ? '回答をコピーしました' : 'コピーに失敗しました');
            }
          }
          return;
        }

        const regen = e.target.closest('[data-regen]');
        if (regen && !isGenerating) {
          const chat = getActiveChat();
          if (chat.messages[chat.messages.length - 1]?.role === 'assistant') {
            chat.messages.pop();
            persist();
            const lastUser = [...chat.messages].reverse().find((m) => m.role === 'user');
            const retryAttachment =
              lastUser && isSafeImageDataUrl(lastUser.attImg)
                ? { kind: 'image', name: lastUser.attName || '画像', dataUrl: lastUser.attImg }
                : null;
            sendPrompt('', { skipUserPush: true, clearComposer: false, retryAttachment });
          }
        }
      });

      sendBtn.addEventListener('click', () => {
        if (isGenerating) {
          stopStreaming({ removePlaceholder: true });
          renderFeed(false);
          return;
        }
        sendPrompt();
      });

      inputEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (!isGenerating) sendPrompt();
        }
      });

      inputEl.addEventListener('input', () => {
        inputEl.style.height = 'auto';
        inputEl.style.height = `${Math.min(120, inputEl.scrollHeight)}px`;
      });

      body.querySelector('#yai-attach-btn').addEventListener('click', () => fileIn.click());
      fileIn.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        fileIn.value = '';
        if (!f) return;

        if (f.type.startsWith('image/')) {
          if (!/^image\/(?:png|jpeg|jpg|webp|gif)$/i.test(f.type)) {
            notifySafe('未対応の画像形式です', 'PNG / JPEG / WebP / GIF を選択してください');
            return;
          }
          if (f.size > MAX_IMAGE_BYTES) {
            notifySafe('画像サイズが大きすぎます', '2.5MB 以下の画像を選択してください');
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            if (isClosed) return;
            const dataUrl = String(reader.result || '');
            if (!isSafeImageDataUrl(dataUrl)) {
              notifySafe('画像を読み込めませんでした');
              return;
            }
            pendingAttachment = { kind: 'image', name: f.name, dataUrl };
            renderAttachmentBar();
          };
          reader.onerror = () => {
            if (!isClosed) notifySafe('画像の読み込みに失敗しました');
          };
          reader.readAsDataURL(f);
        } else {
          const slice = f.size > MAX_TEXT_READ_BYTES ? f.slice(0, MAX_TEXT_READ_BYTES) : f;
          const reader = new FileReader();
          reader.onload = () => {
            if (isClosed) return;
            pendingAttachment = {
              kind: 'text',
              name: f.name,
              content: String(reader.result || '').slice(0, MAX_TEXT_CHARS),
            };
            renderAttachmentBar();
          };
          reader.onerror = () => {
            if (!isClosed) notifySafe('ファイルの読み込みに失敗しました');
          };
          reader.readAsText(slice);
        }
      });

      body.querySelector('#yai-export').addEventListener('click', () => {
        const chat = getActiveChat();
        if (!chat.messages.length) {
          notifySafe('書き出すメッセージがありません');
          return;
        }
        const md =
          `# ${chat.title}\n\n` +
          chat.messages.map((m) => `## ${m.role === 'user' ? 'User' : 'YuiAI'} (${m.time || ''})\n\n${m.text}\n`).join('\n---\n\n');
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const safeName = (chat.title || 'yuiai-chat').replace(/[\\/:*?"<>|]/g, '_').trim() || 'yuiai-chat';
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeName}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        notifySafe('会話をMarkdownで保存しました', a.download);
      });

      body.querySelector('#yai-open-cfg').addEventListener('click', () => {
        provSel.value = store.settings.provider;
        cfgKeyEl.value = store.settings.apiKey;
        cfgModelEl.value = store.settings.model;
        cfgEpEl.value = store.settings.endpoint || DEFAULT_OPENAI_ENDPOINT;
        syncCfgVisibility();
        cfgBg.hidden = false;
        provSel.focus();
      });

      provSel.addEventListener('change', syncCfgVisibility);
      body.querySelector('#yai-cfg-close').addEventListener('click', closeCfgModal);
      body.querySelector('#yai-cfg-cancel').addEventListener('click', closeCfgModal);
      cfgBg.addEventListener('click', (e) => {
        if (e.target === cfgBg) closeCfgModal();
      });
      body.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !cfgBg.hidden) {
          e.preventDefault();
          e.stopPropagation();
          closeCfgModal();
        }
      });

      body.querySelector('#yai-cfg-save').addEventListener('click', () => {
        const provider = provSel.value === 'gemini' || provSel.value === 'openai' ? provSel.value : 'local';
        const apiKey = cfgKeyEl.value.trim();
        const endpoint = cfgEpEl.value.trim() || DEFAULT_OPENAI_ENDPOINT;
        if (provider === 'openai' && !/^https?:\/\//i.test(endpoint)) {
          notifySafe('エンドポイントURLが不正です', 'http:// または https:// で始めてください');
          cfgEpEl.focus();
          return;
        }
        store.settings = {
          provider,
          apiKey,
          model: cfgModelEl.value.trim(),
          endpoint,
        };
        persist();
        closeCfgModal();
        updateHeaderUI();
        if (provider !== 'local' && !apiKey) {
          notifySafe('APIキーが未入力です', 'ローカルAIモードで動作します');
        } else {
          notifySafe('AI設定を保存しました', badgeEl.textContent);
        }
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          isClosed = true;
          stopStreaming({ removePlaceholder: true });
          window.removeEventListener('yui:handoff', onHandoffEvent);
        });
      }

      renderSidebar();
      renderFeed(true);
      consumePendingHandoff();
    },
  });
})();