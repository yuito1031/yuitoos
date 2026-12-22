/* ===== YuitoOS Store App: QR Code & Barcode Studio (Offline ISO/IEC 18004) ===== */
(() => {
  'use strict';

  if (typeof OS === 'undefined' || typeof OS.registerApp !== 'function') return;

  const APP_ID = 'qrcode';
  const STYLE_ID = `yuito-${APP_ID}-style`;
  const STORAGE_KEY = 'qrcode_studio_history';
  const MAX_HISTORY = 10;
  const MAX_CODE128_LEN = 80;

  // =========================================================================
  // 1. ISO/IEC 18004 準拠 QRコードエンコーダ（Model 2 / Byteモード / V1〜V10）
  // =========================================================================
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.copyWithin(0, 1);
      res[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  // バージョン 1..10: [総コード語数, アライメント座標配列, { L:[ecPerBlock, blocks], M, Q, H }]
  const QR_VERSIONS = [
    null,
    { total: 26, align: [], ec: { L: [7, 1], M: [10, 1], Q: [13, 1], H: [17, 1] } },
    { total: 44, align: [6, 18], ec: { L: [10, 1], M: [16, 1], Q: [22, 1], H: [28, 1] } },
    { total: 70, align: [6, 22], ec: { L: [15, 1], M: [26, 1], Q: [18, 2], H: [22, 2] } },
    { total: 100, align: [6, 26], ec: { L: [20, 1], M: [18, 2], Q: [26, 2], H: [16, 4] } },
    { total: 134, align: [6, 30], ec: { L: [26, 1], M: [24, 2], Q: [18, 4], H: [22, 4] } },
    { total: 172, align: [6, 34], ec: { L: [18, 2], M: [16, 4], Q: [24, 4], H: [28, 4] } },
    { total: 196, align: [6, 22, 38], ec: { L: [20, 2], M: [18, 4], Q: [18, 6], H: [26, 5] } },
    { total: 242, align: [6, 24, 42], ec: { L: [24, 2], M: [22, 4], Q: [22, 6], H: [26, 6] } },
    { total: 292, align: [6, 26, 46], ec: { L: [30, 2], M: [22, 5], Q: [20, 8], H: [24, 8] } },
    { total: 346, align: [6, 28, 50], ec: { L: [18, 4], M: [26, 5], Q: [24, 8], H: [28, 8] } },
  ];

  const EC_FMT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function encodeQr(text, ecLevel = 'M') {
    const bytes = new TextEncoder().encode(text);
    const lvl = EC_FMT_BITS[ecLevel] !== undefined ? ecLevel : 'M';

    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const spec = QR_VERSIONS[v];
      const [ecPerBlock, numBlocks] = spec.ec[lvl];
      const dataCap = spec.total - ecPerBlock * numBlocks;
      const ccBits = v <= 9 ? 8 : 16;
      const reqBits = 4 + ccBits + bytes.length * 8;
      if (reqBits <= dataCap * 8) {
        ver = v;
        break;
      }
    }
    if (!ver) {
      throw new Error(`文字数が上限を超えています（現在 ${bytes.length} バイト／誤り訂正レベルを下げると増やせます）`);
    }

    const spec = QR_VERSIONS[ver];
    const [ecPerBlock, numBlocks] = spec.ec[lvl];
    const dataCap = spec.total - ecPerBlock * numBlocks;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = dataCap * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = new Uint8Array(dataCap);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      dataCodewords[i] = b;
    }
    let padIdx = bits.length / 8;
    const pads = [0xec, 0x11];
    let pTurn = 0;
    while (padIdx < dataCap) {
      dataCodewords[padIdx++] = pads[pTurn];
      pTurn ^= 1;
    }

    const shortBlockTotal = Math.floor(spec.total / numBlocks);
    const numLongBlocks = spec.total % numBlocks;
    const numShortBlocks = numBlocks - numLongBlocks;
    const shortDataLen = shortBlockTotal - ecPerBlock;

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < numBlocks; b++) {
      const len = shortDataLen + (b >= numShortBlocks ? 1 : 0);
      const blk = dataCodewords.slice(offset, offset + len);
      offset += len;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecPerBlock));
    }

    const finalBytes = [];
    const maxDataLen = shortDataLen + (numLongBlocks > 0 ? 1 : 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < numBlocks; b++) {
        if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < numBlocks; b++) {
        finalBytes.push(ecBlocks[b][i]);
      }
    }

    const size = 17 + ver * 4;
    const base = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, dark) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      base[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    };

    for (let i = 0; i < size; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const drawFinder = (cr, cc) => {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunc(cr + dy, cc + dx, dist !== 2 && dist !== 4);
        }
      }
    };
    drawFinder(3, 3);
    drawFinder(3, size - 4);
    drawFinder(size - 4, 3);

    const al = spec.align;
    for (let i = 0; i < al.length; i++) {
      for (let j = 0; j < al.length; j++) {
        const cr = al[i];
        const cc = al[j];
        if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const dist = Math.max(Math.abs(dx), Math.abs(dy));
            setFunc(cr + dy, cc + dx, dist !== 1);
          }
        }
      }
    }

    setFunc(size - 8, 8, true);
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) isFunc[8][size - 1 - i] = 1;
    for (let i = 0; i < 7; i++) isFunc[size - 1 - i][8] = 1;

    if (ver >= 7) {
      let r = ver << 12;
      for (let i = 17; i >= 12; i--) {
        if ((r >> i) & 1) r ^= 0x1f25 << (i - 12);
      }
      const vbits = (ver << 12) | r;
      for (let i = 0; i < 18; i++) {
        const dark = ((vbits >> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(b, a, dark);
        setFunc(a, b, dark);
      }
    }

    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[r][c]) {
            let dark = 0;
            if (bitIdx < totalBits) {
              dark = (finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            }
            base[r][c] = dark;
            bitIdx++;
          }
        }
      }
      upward = !upward;
    }

    const writeFormat = (mat, mask) => {
      const data = (EC_FMT_BITS[lvl] << 3) | mask;
      let rem = data << 10;
      for (let i = 14; i >= 10; i--) {
        if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
      }
      const fmt = ((data << 10) | rem) ^ 0x5412;

      for (let i = 0; i <= 5; i++) mat[i][8] = (fmt >> i) & 1;
      mat[7][8] = (fmt >> 6) & 1;
      mat[8][8] = (fmt >> 7) & 1;
      mat[8][7] = (fmt >> 8) & 1;
      for (let i = 9; i < 15; i++) mat[8][14 - i] = (fmt >> i) & 1;

      for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >> i) & 1;
      for (let i = 8; i < 15; i++) mat[size - 15 + i][8] = (fmt >> i) & 1;
      mat[size - 8][8] = 1;
    };

    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ];

    const calcPenalty = (mat) => {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let runR = 1;
        let runC = 1;
        for (let i = 1; i < size; i++) {
          if (mat[r][i] === mat[r][i - 1]) {
            runR++;
            if (runR === 5) score += 3;
            else if (runR > 5) score += 1;
          } else runR = 1;

          if (mat[i][r] === mat[i - 1][r]) {
            runC++;
            if (runC === 5) score += 3;
            else if (runC > 5) score += 1;
          } else runC = 1;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
        }
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c <= size - 11; c++) {
          const h =
            (mat[r][c] << 10) | (mat[r][c + 1] << 9) | (mat[r][c + 2] << 8) | (mat[r][c + 3] << 7) |
            (mat[r][c + 4] << 6) | (mat[r][c + 5] << 5) | (mat[r][c + 6] << 4) | (mat[r][c + 7] << 3) |
            (mat[r][c + 8] << 2) | (mat[r][c + 9] << 1) | mat[r][c + 10];
          if (h === 0b10111010000 || h === 0b00001011101) score += 40;

          const v =
            (mat[c][r] << 10) | (mat[c + 1][r] << 9) | (mat[c + 2][r] << 8) | (mat[c + 3][r] << 7) |
            (mat[c + 4][r] << 6) | (mat[c + 5][r] << 5) | (mat[c + 6][r] << 4) | (mat[c + 7][r] << 3) |
            (mat[c + 8][r] << 2) | (mat[c + 9][r] << 1) | mat[c + 10][r];
          if (v === 0b10111010000 || v === 0b00001011101) score += 40;
        }
      }
      let dark = 0;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += mat[r][c];
      const k = Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size));
      score += k * 10;
      return score;
    };

    let bestMat = null;
    let bestScore = Infinity;
    let bestMask = 0;
    for (let m = 0; m < 8; m++) {
      const cand = base.map((row) => row.slice());
      const fn = maskFn[m];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && fn(r, c)) cand[r][c] ^= 1;
        }
      }
      writeFormat(cand, m);
      const sc = calcPenalty(cand);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = cand;
        bestMask = m;
      }
    }

    return { matrix: bestMat, size, version: ver, ecLevel: lvl, mask: bestMask, byteLength: bytes.length };
  }

  // =========================================================================
  // 2. 1次元バーコードエンコーダ（Code 128B & JAN-13 / EAN-13）
  // =========================================================================
  const CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112',
  ];

  function encodeCode128B(text) {
    const clean = String(text || '');
    if (!clean) throw new Error('英数字・記号を入力してください');
    if (clean.length > MAX_CODE128_LEN) {
      throw new Error(`Code 128B は ${MAX_CODE128_LEN} 文字以内で入力してください（現在 ${clean.length} 文字）`);
    }
    const codes = [104]; // Start B
    let checksum = 104;
    for (let i = 0; i < clean.length; i++) {
      const cc = clean.charCodeAt(i);
      if (cc < 32 || cc > 126) {
        throw new Error(`Code 128B は半角英数字・記号のみ対応しています（非対応文字: "${clean[i]}"）`);
      }
      const val = cc - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop

    const bars = [];
    codes.forEach((c) => {
      const pat = CODE128_PATTERNS[c];
      for (let i = 0; i < pat.length; i++) {
        const w = Number(pat[i]);
        const isBar = i % 2 === 0 ? 1 : 0;
        for (let k = 0; k < w; k++) bars.push(isBar);
      }
    });
    return { bars, label: clean, format: 'Code 128B', isEan13: false };
  }

  const EAN_L = [
    '0001101', '0011001', '0010011', '0111101', '0100011',
    '0110001', '0101111', '0111011', '0110111', '0001011',
  ];
  const EAN_R = EAN_L.map((s) => s.replace(/[01]/g, (ch) => (ch === '0' ? '1' : '0')));
  const EAN_G = EAN_R.map((s) => s.split('').reverse().join(''));
  const EAN_PARITY = [
    'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
    'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
  ];

  function encodeEan13(raw) {
    const str = String(raw || '');
    if (/[^\d\s-]/.test(str)) {
      throw new Error('JAN-13（EAN-13）は半角数字のみで入力してください（ハイフン・空白は可）');
    }
    const digits = str.replace(/[\s-]/g, '');
    if (digits.length < 12 || digits.length > 13) {
      throw new Error('JAN-13（EAN-13）は 12桁（チェックディジット自動計算）または 13桁の半角数字を入力してください');
    }
    const base12 = digits.slice(0, 12);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(base12[i]) * (i % 2 === 0 ? 1 : 3);
    const check = (10 - (sum % 10)) % 10;
    const full13 = base12 + String(check);
    const checkAdjusted = digits.length === 13 && Number(digits[12]) !== check;

    const first = Number(full13[0]);
    const parity = EAN_PARITY[first];
    let bits = '101'; // Left guard
    for (let i = 0; i < 6; i++) {
      const d = Number(full13[i + 1]);
      bits += parity[i] === 'L' ? EAN_L[d] : EAN_G[d];
    }
    bits += '01010'; // Center guard
    for (let i = 7; i < 13; i++) {
      bits += EAN_R[Number(full13[i])];
    }
    bits += '101'; // Right guard

    return {
      bars: bits.split('').map(Number),
      label: full13,
      displayLabel: `${full13[0]}  ${full13.slice(1, 7)}  ${full13.slice(7)}`,
      format: 'JAN-13 / EAN-13',
      isEan13: true,
      note: checkAdjusted ? `チェックディジットを自動補正しました（末尾 ${check}）` : `チェックディジット: ${check}`,
    };
  }

  // =========================================================================
  // 3. ユーティリティ & スタイル
  // =========================================================================
  const COLOR_PRESETS = [
    { name: 'クラシック', fg: '#0f172a', bg: '#ffffff' },
    { name: 'ネイビー', fg: '#1d4ed8', bg: '#f8fafc' },
    { name: 'エメラルド', fg: '#047857', bg: '#ecfdf5' },
    { name: 'パープル', fg: '#6d28d9', bg: '#faf5ff' },
    { name: 'ダーク反転', fg: '#38bdf8', bg: '#0f172a' },
  ];

  function fallbackEscapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function notifySafe(title, message = '') {
    if (typeof OS.notify === 'function') {
      OS.notify(title, message, { silent: true });
    }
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
      // ignore storage errors
    }
    return false;
  }

  function sanitizeHexColor(val, fallback) {
    return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val) ? val.toLowerCase() : fallback;
  }

  function hexToLuminance(hex) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!m) return 0;
    const toLin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(parseInt(m[1], 16)) + 0.7152 * toLin(parseInt(m[2], 16)) + 0.0722 * toLin(parseInt(m[3], 16));
  }

  function getContrastInfo(fg, bg) {
    const lFg = hexToLuminance(fg);
    const lBg = hexToLuminance(bg);
    const ratio = (Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05);
    return { ratio, inverted: lFg > lBg };
  }

  function countGraphemes(str) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      return Array.from(new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(str)).length;
    }
    return Array.from(str).length;
  }

  function drawRoundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function escapeWifi(s) {
    return String(s || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function sanitizeVcardField(s) {
    return String(s || '').replace(/[\r\n]+/g, ' ').trim();
  }

  function escapeXml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isFinderCell(r, c, size) {
    return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  }

  function loadHistory() {
    const raw = storageGet(STORAGE_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((h) => h && typeof h.id === 'string' && typeof h.payload === 'string')
      .slice(0, MAX_HISTORY)
      .map((h) => ({
        id: h.id,
        mode: h.mode === 'barcode' ? 'barcode' : 'qr',
        qrType: ['text', 'wifi', 'mail', 'vcard'].includes(h.qrType) ? h.qrType : 'text',
        bcType: h.bcType === 'ean13' ? 'ean13' : 'code128',
        payload: h.payload,
        title: typeof h.title === 'string' ? h.title.slice(0, 60) : h.payload.slice(0, 42),
        fgColor: sanitizeHexColor(h.fgColor, '#0f172a'),
        bgColor: sanitizeHexColor(h.bgColor, '#ffffff'),
        ecLevel: ['L', 'M', 'Q', 'H'].includes(h.ecLevel) ? h.ecLevel : 'M',
        dotStyle: ['square', 'rounded', 'dots'].includes(h.dotStyle) ? h.dotStyle : 'square',
        centerBadge: typeof h.centerBadge === 'string' ? h.centerBadge.slice(0, 6) : '',
        captionText: typeof h.captionText === 'string' ? h.captionText.slice(0, 36) : '',
        form: h.form && typeof h.form === 'object' ? h.form : null,
      }));
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .yqr-app, .yqr-app * {
        box-sizing: border-box;
      }
      .yqr-app {
        container-type: inline-size;
        height: 100%;
        display: flex;
        flex-direction: column;
        color: var(--text);
        font-size: 12px;
        overflow: hidden;
      }
      .yqr-app [hidden] {
        display: none !important;
      }
      .yqr-btn,
      .yqr-input,
      .yqr-select,
      .yqr-textarea {
        font-family: inherit;
      }
      .yqr-btn:focus-visible,
      .yqr-input:focus-visible,
      .yqr-select:focus-visible,
      .yqr-textarea:focus-visible,
      .yqr-color-preset:focus-visible,
      .yqr-hist-item:focus-visible {
        outline: 2px solid #0ea5e9;
        outline-offset: 2px;
      }
      .yqr-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: var(--tile-bg);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .yqr-grp {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yqr-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .yqr-fields {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .yqr-btn {
        border: 1px solid var(--border);
        border-radius: 9px;
        background: var(--input-bg);
        color: var(--text);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, filter 0.12s ease, opacity 0.12s ease;
      }
      .yqr-btn:hover:not(:disabled) {
        background: var(--hover);
        border-color: var(--border-strong);
      }
      .yqr-btn:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .yqr-btn.is-active {
        background: var(--tile-active-bg);
        border-color: transparent;
        color: #fff;
      }
      .yqr-btn.is-primary {
        border: none;
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        color: #fff;
      }
      .yqr-btn.is-primary:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .yqr-input,
      .yqr-select,
      .yqr-textarea {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--text);
        padding: 6px 9px;
        font-size: 12px;
        outline: none;
      }
      .yqr-input:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .yqr-textarea {
        resize: vertical;
        min-height: 68px;
      }
      .yqr-select option {
        background: #1e2433;
        color: #f3f6fb;
      }
      [data-theme="light"] .yqr-select option {
        background: #ffffff;
        color: #0f172a;
      }
      .yqr-input:focus,
      .yqr-textarea:focus,
      .yqr-select:focus {
        border-color: #10b981;
      }
      .yqr-mono {
        font-family: "JetBrains Mono", Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }
      /* 2ペイン */
      .yqr-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        overflow: hidden;
      }
      .yqr-left {
        overflow-y: auto;
        padding: 12px 14px;
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
      }
      .yqr-right {
        overflow-y: auto;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      @container (max-width: 700px) {
        .yqr-body {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
        .yqr-left,
        .yqr-right {
          overflow-y: visible;
        }
        .yqr-left {
          border-right: none;
          border-bottom: 1px solid var(--border);
        }
      }
      @media (max-width: 700px) {
        .yqr-body {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
        .yqr-left,
        .yqr-right {
          overflow-y: visible;
        }
        .yqr-left {
          border-right: none;
          border-bottom: 1px solid var(--border);
        }
      }
      .yqr-card {
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
      }
      .yqr-lbl {
        font-size: 10.5px;
        font-weight: 800;
        color: var(--text-muted);
        letter-spacing: 0.04em;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
      }
      .yqr-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .yqr-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      .yqr-stage {
        width: 100%;
        padding: 16px;
        border-radius: 16px;
        background: var(--tile-bg);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .yqr-canvas-wrap {
        padding: 10px;
        border-radius: 14px;
        background: rgba(148, 163, 184, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
        max-width: 100%;
      }
      .yqr-canvas {
        display: block;
        max-width: min(100%, 280px);
        max-height: 280px;
        width: auto;
        height: auto;
        border-radius: 8px;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
      }
      .yqr-canvas.is-barcode {
        max-width: 100%;
        max-height: 220px;
      }
      .yqr-err {
        width: 100%;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(239, 68, 68, 0.16);
        border: 1px solid rgba(239, 68, 68, 0.45);
        color: #f87171;
        font-weight: 700;
        font-size: 11.5px;
      }
      [data-theme="light"] .yqr-err {
        color: #dc2626;
      }
      .yqr-meta-bar {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: center;
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .yqr-pill {
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        font-weight: 700;
      }
      .yqr-pill.is-warn {
        color: #d97706;
        border-color: rgba(245, 158, 11, 0.45);
      }
      [data-theme="dark"] .yqr-pill.is-warn {
        color: #fbbf24;
      }
      .yqr-color-preset {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        border: 1px solid var(--border-strong);
        cursor: pointer;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .yqr-hist-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
        max-height: 160px;
        overflow-y: auto;
      }
      .yqr-hist-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 9px;
        border-radius: 8px;
        background: var(--input-bg);
        border: 1px solid var(--border);
        cursor: pointer;
        font-size: 11px;
        transition: background 0.12s ease;
      }
      .yqr-hist-item:hover {
        background: var(--hover);
      }
      .yqr-hist-txt {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: 700;
      }
      .yqr-hist-del {
        padding: 1px 6px;
        font-size: 10px;
        color: #f87171;
      }
      [data-theme="light"] .yqr-hist-del {
        color: #dc2626;
      }
    `;
    document.head.appendChild(style);
  }

  OS.registerApp({
    id: APP_ID,
    title: 'QRコード工房',
    description: 'URL・Wi-Fi・名刺QRとCode128/JAN-13バーコードを完全オフライン生成・デザイン編集・PNG/SVG保存',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="5.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="16.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="5.5" y="16.5" width="2" height="2" fill="currentColor"/><path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M18 19h3v2"/></svg>',
    accent: 'linear-gradient(135deg, #10b981, #0ea5e9)',
    width: 900,
    height: 610,
    minWidth: 580,
    minHeight: 460,
    order: 400,
    onOpen(body, ctx) {
      injectStyle();
      const esc =
        OS.utils && typeof OS.utils.escapeHtml === 'function'
          ? OS.utils.escapeHtml
          : fallbackEscapeHtml;

      let closed = false;
      let mainMode = 'qr'; // 'qr' | 'barcode'
      let qrType = 'text'; // 'text' | 'wifi' | 'mail' | 'vcard'
      let bcType = 'code128'; // 'code128' | 'ean13'

      let fgColor = '#0f172a';
      let bgColor = '#ffffff';
      let ecLevel = 'M';
      let dotStyle = 'square'; // 'square' | 'rounded' | 'dots'
      let outSize = 512;
      let centerBadge = '';
      let captionText = '';

      let history = loadHistory();
      let lastResult = null;
      const pendingObjectUrls = new Set();

      body.innerHTML = `
        <div class="yqr-app">
          <header class="yqr-top">
            <div class="yqr-grp" role="group" aria-label="生成モード">
              <button type="button" class="yqr-btn is-active" data-mm="qr" aria-pressed="true">📱 QRコード生成</button>
              <button type="button" class="yqr-btn" data-mm="barcode" aria-pressed="false">🏷 バーコード生成</button>
            </div>
            <div class="yqr-grp">
              <button type="button" class="yqr-btn" id="yqr-save-hist">★ 履歴に保存</button>
              <button type="button" class="yqr-btn is-primary" id="yqr-dl-png">⬇ PNG保存</button>
              <button type="button" class="yqr-btn" id="yqr-dl-svg">⬇ SVG保存</button>
              <button type="button" class="yqr-btn" id="yqr-copy-img">📋 画像コピー</button>
            </div>
          </header>

          <div class="yqr-body">
            <!-- 左：入力＆カスタマイズ -->
            <section class="yqr-left">
              <!-- QR 用入力エリア -->
              <div id="yqr-qr-controls" class="yqr-stack">
                <div class="yqr-card">
                  <div class="yqr-lbl"><span>テンプレート種別</span></div>
                  <div class="yqr-grp" role="group" aria-label="QRテンプレート種別">
                    <button type="button" class="yqr-btn is-active" data-qrt="text" aria-pressed="true">🔗 URL/テキスト</button>
                    <button type="button" class="yqr-btn" data-qrt="wifi" aria-pressed="false">📶 Wi-Fi接続</button>
                    <button type="button" class="yqr-btn" data-qrt="mail" aria-pressed="false">📧 メール</button>
                    <button type="button" class="yqr-btn" data-qrt="vcard" aria-pressed="false">👤 名刺(vCard)</button>
                  </div>

                  <div id="yqr-f-text" class="yqr-fields">
                    <textarea class="yqr-textarea" id="yqr-in-text" rows="3" placeholder="URLやテキストを入力..." aria-label="URLまたはテキスト">https://yuito.os/welcome</textarea>
                  </div>

                  <div id="yqr-f-wifi" class="yqr-fields" hidden>
                    <div class="yqr-grid-2">
                      <input type="text" class="yqr-input" id="yqr-w-ssid" placeholder="ネットワーク名 (SSID)" value="YuitoOS-Guest" aria-label="Wi-Fi SSID" />
                      <select class="yqr-select" id="yqr-w-sec" aria-label="Wi-Fi セキュリティ種別">
                        <option value="WPA" selected>WPA / WPA2 / WPA3</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">パスワードなし</option>
                      </select>
                    </div>
                    <input type="text" class="yqr-input yqr-mono" id="yqr-w-pass" placeholder="Wi-Fi パスワード" value="welcome2026" aria-label="Wi-Fi パスワード" />
                  </div>

                  <div id="yqr-f-mail" class="yqr-fields" hidden>
                    <input type="email" class="yqr-input" id="yqr-m-to" placeholder="宛先メールアドレス" value="hello@example.com" aria-label="宛先メールアドレス" />
                    <input type="text" class="yqr-input" id="yqr-m-sub" placeholder="件名" value="お問い合わせ" aria-label="メール件名" />
                    <input type="text" class="yqr-input" id="yqr-m-body" placeholder="本文（任意）" aria-label="メール本文" />
                  </div>

                  <div id="yqr-f-vcard" class="yqr-fields" hidden>
                    <div class="yqr-grid-2">
                      <input type="text" class="yqr-input" id="yqr-v-name" placeholder="氏名" value="Yuito Tanaka" aria-label="氏名" />
                      <input type="text" class="yqr-input" id="yqr-v-org" placeholder="会社・所属" value="YuitoOS Lab" aria-label="会社・所属" />
                    </div>
                    <div class="yqr-grid-2">
                      <input type="tel" class="yqr-input" id="yqr-v-tel" placeholder="電話番号" value="090-0000-0000" aria-label="電話番号" />
                      <input type="email" class="yqr-input" id="yqr-v-mail" placeholder="メール" value="yuito@example.com" aria-label="メールアドレス" />
                    </div>
                  </div>
                </div>

                <div class="yqr-card">
                  <div class="yqr-lbl"><span>デザイン＆精度設定</span></div>
                  <div class="yqr-grid-3">
                    <div>
                      <div class="yqr-lbl" style="margin-bottom:4px">誤り訂正</div>
                      <select class="yqr-select" id="yqr-ec" aria-label="誤り訂正レベル">
                        <option value="L">L (7% / 大容量)</option>
                        <option value="M" selected>M (15% / 標準)</option>
                        <option value="Q">Q (25% / 高耐久)</option>
                        <option value="H">H (30% / バッジ向)</option>
                      </select>
                    </div>
                    <div>
                      <div class="yqr-lbl" style="margin-bottom:4px">ドット形状</div>
                      <select class="yqr-select" id="yqr-style" aria-label="ドット形状">
                        <option value="square" selected>スクエア (標準)</option>
                        <option value="rounded">角丸モジュール</option>
                        <option value="dots">丸ドット</option>
                      </select>
                    </div>
                    <div>
                      <div class="yqr-lbl" style="margin-bottom:4px">保存解像度</div>
                      <select class="yqr-select" id="yqr-size" aria-label="保存解像度">
                        <option value="256">256 px</option>
                        <option value="512" selected>512 px</option>
                        <option value="1024">1024 px</option>
                      </select>
                    </div>
                  </div>

                  <div class="yqr-grid-2">
                    <div>
                      <div class="yqr-lbl" style="margin-bottom:4px">中央バッジ（絵文字や2文字）</div>
                      <input type="text" class="yqr-input" id="yqr-badge" maxlength="6" placeholder="例: 🚀 / WiFi" aria-label="中央バッジ" />
                    </div>
                    <div>
                      <div class="yqr-lbl" style="margin-bottom:4px">下部キャプション（任意）</div>
                      <input type="text" class="yqr-input" id="yqr-cap" maxlength="36" placeholder="例: 公式サイトはこちら" aria-label="下部キャプション" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- バーコード用入力エリア -->
              <div id="yqr-bc-controls" class="yqr-stack" hidden>
                <div class="yqr-card">
                  <div class="yqr-lbl"><span>バーコード規格</span></div>
                  <div class="yqr-grp" role="group" aria-label="バーコード規格">
                    <button type="button" class="yqr-btn is-active" data-bct="code128" aria-pressed="true">Code 128B（英数字・記号）</button>
                    <button type="button" class="yqr-btn" data-bct="ean13" aria-pressed="false">JAN-13 / EAN-13（12〜13桁数字）</button>
                  </div>
                  <input type="text" class="yqr-input yqr-mono" id="yqr-bc-val" value="YUITO-OS-2026" placeholder="バーコード文字列を入力..." aria-label="バーコード文字列" />
                  <div style="font-size:10.5px;color:var(--text-muted)" id="yqr-bc-hint">
                    半角英数字・ハイフン・記号に対応（物流・管理ラベル向け）
                  </div>
                </div>
              </div>

              <!-- 共通カラー設定 -->
              <div class="yqr-card">
                <div class="yqr-lbl">
                  <span>カラー設定</span>
                  <div class="yqr-grp" id="yqr-col-presets">
                    ${COLOR_PRESETS.map(
                      (p, idx) =>
                        `<button type="button" class="yqr-color-preset" data-cpre="${idx}" title="${p.name}" aria-label="カラープリセット: ${p.name}" style="background:${p.bg}"><span style="width:12px;height:12px;border-radius:3px;background:${p.fg};display:block"></span></button>`
                    ).join('')}
                  </div>
                </div>
                <div class="yqr-grid-2">
                  <label class="yqr-grp" style="cursor:pointer">
                    <input type="color" id="yqr-fg" value="#0f172a" style="width:36px;height:28px;border:none;background:none;cursor:pointer" aria-label="コード色" />
                    <span style="font-size:11px">コード色</span>
                    <span class="yqr-mono" id="yqr-fg-v" style="font-size:11px;color:var(--text-muted)">#0f172a</span>
                  </label>
                  <label class="yqr-grp" style="cursor:pointer">
                    <input type="color" id="yqr-bg" value="#ffffff" style="width:36px;height:28px;border:none;background:none;cursor:pointer" aria-label="背景色" />
                    <span style="font-size:11px">背景色</span>
                    <span class="yqr-mono" id="yqr-bg-v" style="font-size:11px;color:var(--text-muted)">#ffffff</span>
                  </label>
                </div>
              </div>
            </section>

            <!-- 右：リアルタイムプレビュー＆履歴 -->
            <section class="yqr-right">
              <div class="yqr-stage">
                <div class="yqr-err" id="yqr-err" role="alert" hidden></div>
                <div class="yqr-canvas-wrap" id="yqr-canvas-wrap">
                  <canvas class="yqr-canvas" id="yqr-canvas"></canvas>
                </div>
                <div class="yqr-meta-bar" id="yqr-meta"></div>
              </div>

              <div class="yqr-card">
                <div class="yqr-lbl">
                  <span>作成履歴（クリックで復元）</span>
                  <button type="button" class="yqr-btn" id="yqr-clear-hist" style="padding:2px 7px;font-size:10px">全削除</button>
                </div>
                <div class="yqr-hist-list" id="yqr-hist-list"></div>
              </div>
            </section>
          </div>
        </div>
      `;

      const qrCtrl = body.querySelector('#yqr-qr-controls');
      const bcCtrl = body.querySelector('#yqr-bc-controls');
      const canvas = body.querySelector('#yqr-canvas');
      const c2d = canvas.getContext('2d');
      const errEl = body.querySelector('#yqr-err');
      const wrapEl = body.querySelector('#yqr-canvas-wrap');
      const metaEl = body.querySelector('#yqr-meta');
      const histEl = body.querySelector('#yqr-hist-list');
      const bcValEl = body.querySelector('#yqr-bc-val');
      const bcHintEl = body.querySelector('#yqr-bc-hint');
      const wifiSecEl = body.querySelector('#yqr-w-sec');
      const wifiPassEl = body.querySelector('#yqr-w-pass');
      const clearHistBtn = body.querySelector('#yqr-clear-hist');
      const actionBtns = [
        body.querySelector('#yqr-save-hist'),
        body.querySelector('#yqr-dl-png'),
        body.querySelector('#yqr-dl-svg'),
        body.querySelector('#yqr-copy-img'),
      ];

      function syncWifiPassField() {
        const isNoPass = wifiSecEl.value === 'nopass';
        wifiPassEl.disabled = isNoPass;
        wifiPassEl.placeholder = isNoPass ? 'パスワード不要' : 'Wi-Fi パスワード';
      }

      function syncBcHint() {
        if (bcType === 'ean13') {
          bcHintEl.textContent = '12桁入力で末尾のチェックディジットを自動計算します（日本の国コードは 45 / 49）';
        } else {
          bcHintEl.textContent = `半角英数字・ハイフン・記号に対応（最大 ${MAX_CODE128_LEN} 文字／物流・管理ラベル向け）`;
        }
      }

      function snapshotQrForm() {
        if (qrType === 'wifi') {
          return {
            ssid: body.querySelector('#yqr-w-ssid').value,
            sec: wifiSecEl.value,
            pass: wifiPassEl.value,
          };
        }
        if (qrType === 'mail') {
          return {
            to: body.querySelector('#yqr-m-to').value,
            sub: body.querySelector('#yqr-m-sub').value,
            body: body.querySelector('#yqr-m-body').value,
          };
        }
        if (qrType === 'vcard') {
          return {
            name: body.querySelector('#yqr-v-name').value,
            org: body.querySelector('#yqr-v-org').value,
            tel: body.querySelector('#yqr-v-tel').value,
            mail: body.querySelector('#yqr-v-mail').value,
          };
        }
        return null;
      }

      function buildQrPayload() {
        if (qrType === 'text') {
          const val = body.querySelector('#yqr-in-text').value;
          if (!val.trim()) throw new Error('QRコードにする内容を入力してください');
          return val;
        }
        if (qrType === 'wifi') {
          const rawSsid = body.querySelector('#yqr-w-ssid').value.trim();
          if (!rawSsid) throw new Error('Wi-Fi のネットワーク名 (SSID) を入力してください');
          const ssid = escapeWifi(rawSsid);
          const sec = wifiSecEl.value;
          const pass = sec === 'nopass' ? '' : escapeWifi(wifiPassEl.value);
          return `WIFI:T:${sec};S:${ssid};P:${pass};;`;
        }
        if (qrType === 'mail') {
          const to = body.querySelector('#yqr-m-to').value.trim();
          if (!to) throw new Error('宛先メールアドレスを入力してください');
          const sub = encodeURIComponent(body.querySelector('#yqr-m-sub').value.trim());
          const bd = encodeURIComponent(body.querySelector('#yqr-m-body').value.trim());
          const params = [];
          if (sub) params.push(`subject=${sub}`);
          if (bd) params.push(`body=${bd}`);
          return `mailto:${to}${params.length ? `?${params.join('&')}` : ''}`;
        }
        const name = sanitizeVcardField(body.querySelector('#yqr-v-name').value);
        const org = sanitizeVcardField(body.querySelector('#yqr-v-org').value);
        const tel = sanitizeVcardField(body.querySelector('#yqr-v-tel').value);
        const mail = sanitizeVcardField(body.querySelector('#yqr-v-mail').value);
        if (!name && !org && !tel && !mail) {
          throw new Error('名刺情報（氏名・会社・電話番号・メールのいずれか）を入力してください');
        }
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          name ? `FN:${name}` : '',
          org ? `ORG:${org}` : '',
          tel ? `TEL:${tel}` : '',
          mail ? `EMAIL:${mail}` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\n');
      }

      // ===== QR キャンバス描画 =====
      function drawQrCanvas(qr) {
        if (!c2d) return;
        const quiet = 4;
        const cells = qr.size + quiet * 2;
        const cap = captionText.trim();
        const capH = cap ? Math.round(outSize * 0.1) : 0;
        canvas.classList.remove('is-barcode');
        canvas.width = outSize;
        canvas.height = outSize + capH;

        c2d.fillStyle = bgColor;
        c2d.fillRect(0, 0, canvas.width, canvas.height);

        const cellPx = outSize / cells;
        c2d.fillStyle = fgColor;

        for (let r = 0; r < qr.size; r++) {
          for (let c = 0; c < qr.size; c++) {
            if (!qr.matrix[r][c]) continue;
            const x = (c + quiet) * cellPx;
            const y = (r + quiet) * cellPx;
            const finder = isFinderCell(r, c, qr.size);

            if (dotStyle === 'dots' && !finder) {
              c2d.beginPath();
              c2d.arc(x + cellPx / 2, y + cellPx / 2, cellPx * 0.44, 0, Math.PI * 2);
              c2d.fill();
            } else if (dotStyle === 'rounded' && !finder) {
              const pad = cellPx * 0.06;
              drawRoundRectPath(c2d, x + pad, y + pad, cellPx - pad * 2, cellPx - pad * 2, cellPx * 0.34);
              c2d.fill();
            } else {
              const x0 = Math.round(x);
              const y0 = Math.round(y);
              const x1 = Math.round(x + cellPx);
              const y1 = Math.round(y + cellPx);
              c2d.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
            }
          }
        }

        const badge = centerBadge.trim();
        if (badge) {
          const bw = outSize * 0.21;
          const bx = (outSize - bw) / 2;
          const by = (outSize - bw) / 2;
          c2d.fillStyle = bgColor;
          drawRoundRectPath(c2d, bx, by, bw, bw, bw * 0.22);
          c2d.fill();

          c2d.strokeStyle = fgColor;
          c2d.lineWidth = Math.max(2, outSize * 0.008);
          c2d.stroke();

          const gLen = countGraphemes(badge);
          const scale = gLen <= 1 ? 0.56 : gLen === 2 ? 0.46 : 0.34;
          c2d.fillStyle = fgColor;
          c2d.font = `700 ${Math.round(bw * scale)}px sans-serif`;
          c2d.textAlign = 'center';
          c2d.textBaseline = 'middle';
          c2d.fillText(badge, outSize / 2, outSize / 2 + 1, bw * 0.86);
        }

        if (capH > 0) {
          c2d.fillStyle = fgColor;
          c2d.font = `700 ${Math.round(capH * 0.46)}px sans-serif`;
          c2d.textAlign = 'center';
          c2d.textBaseline = 'middle';
          c2d.fillText(cap, outSize / 2, outSize + capH * 0.44, outSize * 0.9);
        }
      }

      // ===== バーコード キャンバス描画 =====
      function isEanGuardBar(i) {
        return i < 3 || (i >= 45 && i < 50) || i >= 92;
      }

      function drawBarcodeCanvas(bc) {
        if (!c2d) return;
        const quiet = 12;
        const totalUnits = bc.bars.length + quiet * 2;
        const unitW = Math.max(2, Math.floor(620 / totalUnits));
        const w = totalUnits * unitW;
        const barH = 150;
        const padTop = 24;
        const padBottom = 44;
        const h = padTop + barH + padBottom;

        canvas.classList.add('is-barcode');
        canvas.width = w;
        canvas.height = h;
        c2d.fillStyle = bgColor;
        c2d.fillRect(0, 0, w, h);

        c2d.fillStyle = fgColor;
        for (let i = 0; i < bc.bars.length; i++) {
          if (bc.bars[i]) {
            const extra = bc.isEan13 && isEanGuardBar(i) ? 10 : 0;
            c2d.fillRect((i + quiet) * unitW, padTop, unitW, barH + extra);
          }
        }

        c2d.font = '700 22px "JetBrains Mono", Consolas, monospace';
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        c2d.fillText(bc.displayLabel || bc.label, w / 2, padTop + barH + 24, w - 24);
      }

      // ===== SVG 文字列生成 =====
      function buildSvgString() {
        if (!lastResult) return '';
        const fg = sanitizeHexColor(fgColor, '#0f172a');
        const bg = sanitizeHexColor(bgColor, '#ffffff');

        if (lastResult.kind === 'qr') {
          const qr = lastResult.data;
          const quiet = 4;
          const cells = qr.size + quiet * 2;
          const cap = captionText.trim();
          const capUnits = cap ? 3.4 : 0;
          const viewH = cells + capUnits;
          const sqParts = [];
          const styledParts = [];

          for (let r = 0; r < qr.size; r++) {
            let c = 0;
            while (c < qr.size) {
              if (!qr.matrix[r][c]) {
                c++;
                continue;
              }
              const finder = isFinderCell(r, c, qr.size);
              if (dotStyle === 'square' || finder) {
                const start = c;
                while (c < qr.size && qr.matrix[r][c] && (dotStyle === 'square' || isFinderCell(r, c, qr.size))) {
                  c++;
                }
                sqParts.push(`<rect x="${start + quiet}" y="${r + quiet}" width="${c - start}" height="1" fill="${fg}"/>`);
              } else if (dotStyle === 'dots') {
                styledParts.push(`<circle cx="${c + quiet + 0.5}" cy="${r + quiet + 0.5}" r="0.44" fill="${fg}"/>`);
                c++;
              } else {
                styledParts.push(
                  `<rect x="${c + quiet + 0.06}" y="${r + quiet + 0.06}" width="0.88" height="0.88" rx="0.32" fill="${fg}"/>`
                );
                c++;
              }
            }
          }

          const parts = [
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells} ${viewH}" width="${outSize}" height="${Math.round(
              (outSize * viewH) / cells
            )}">`,
            `<rect width="100%" height="100%" fill="${bg}"/>`,
          ];
          if (sqParts.length) parts.push(`<g shape-rendering="crispEdges">${sqParts.join('')}</g>`);
          if (styledParts.length) parts.push(styledParts.join(''));

          const badge = centerBadge.trim();
          if (badge) {
            const bw = cells * 0.21;
            const bxy = (cells - bw) / 2;
            const gLen = countGraphemes(badge);
            const scale = gLen <= 1 ? 0.54 : gLen === 2 ? 0.44 : 0.34;
            parts.push(
              `<rect x="${bxy}" y="${bxy}" width="${bw}" height="${bw}" rx="${bw * 0.22}" fill="${bg}" stroke="${fg}" stroke-width="${
                cells * 0.008
              }"/>`,
              `<text x="${cells / 2}" y="${cells / 2}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="700" font-size="${
                bw * scale
              }" fill="${fg}">${escapeXml(badge)}</text>`
            );
          }
          if (capUnits > 0) {
            parts.push(
              `<text x="${cells / 2}" y="${cells + 1.5}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="700" font-size="1.6" fill="${fg}">${escapeXml(
                cap
              )}</text>`
            );
          }
          parts.push('</svg>');
          return parts.join('');
        }

        const bc = lastResult.data;
        const quiet = 12;
        const unitW = 3;
        const w = (bc.bars.length + quiet * 2) * unitW;
        const h = 218;
        const rects = [];
        let i = 0;
        while (i < bc.bars.length) {
          if (!bc.bars[i]) {
            i++;
            continue;
          }
          const guard = bc.isEan13 && isEanGuardBar(i);
          const start = i;
          while (i < bc.bars.length && bc.bars[i] && (bc.isEan13 && isEanGuardBar(i)) === guard) {
            i++;
          }
          rects.push(`<rect x="${(start + quiet) * unitW}" y="24" width="${(i - start) * unitW}" height="${guard ? 160 : 150}" fill="${fg}"/>`);
        }
        return [
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
          `<rect width="100%" height="100%" fill="${bg}"/>`,
          `<g shape-rendering="crispEdges">${rects.join('')}</g>`,
          `<text x="${w / 2}" y="200" text-anchor="middle" font-family="monospace" font-weight="700" font-size="20" fill="${fg}">${escapeXml(
            bc.displayLabel || bc.label
          )}</text>`,
          '</svg>',
        ].join('');
      }

      function syncActionButtons() {
        const disabled = !lastResult;
        actionBtns.forEach((b) => {
          if (b) b.disabled = disabled;
        });
      }

      // ===== メイン更新 =====
      function renderCode() {
        errEl.hidden = true;
        wrapEl.hidden = false;
        lastResult = null;

        try {
          const contrast = getContrastInfo(fgColor, bgColor);
          const colorWarn = contrast.inverted
            ? '<span class="yqr-pill is-warn">⚠ 反転配色（一部リーダーで読取不可）</span>'
            : contrast.ratio < 3
              ? '<span class="yqr-pill is-warn">⚠ コントラスト低（読取失敗の恐れ）</span>'
              : '';

          if (mainMode === 'qr') {
            const payload = buildQrPayload();
            const qr = encodeQr(payload, ecLevel);
            drawQrCanvas(qr);
            lastResult = { kind: 'qr', data: qr, payload };

            const badgeWarn =
              centerBadge.trim() && (ecLevel === 'L' || ecLevel === 'M')
                ? '<span class="yqr-pill is-warn">⚠ 中央バッジ使用時は誤り訂正 Q/H 推奨</span>'
                : '';
            metaEl.innerHTML = `
              <span class="yqr-pill yqr-mono">Version ${qr.version} (${qr.size}×${qr.size})</span>
              <span class="yqr-pill yqr-mono">EC: ${qr.ecLevel}</span>
              <span class="yqr-pill yqr-mono">${qr.byteLength} bytes</span>
              ${badgeWarn}
              ${colorWarn}
            `;
          } else {
            const raw = bcValEl.value;
            const bc = bcType === 'ean13' ? encodeEan13(raw) : encodeCode128B(raw);
            drawBarcodeCanvas(bc);
            lastResult = { kind: 'barcode', data: bc, payload: bc.label };
            metaEl.innerHTML = `
              <span class="yqr-pill">${esc(bc.format)}</span>
              <span class="yqr-pill yqr-mono">${bc.bars.length} modules</span>
              ${bc.note ? `<span class="yqr-pill">${esc(bc.note)}</span>` : ''}
              ${colorWarn}
            `;
          }
        } catch (err) {
          errEl.textContent = `✕ ${err.message}`;
          errEl.hidden = false;
          wrapEl.hidden = true;
          metaEl.innerHTML = '';
        }
        syncActionButtons();
      }

      function renderHistory() {
        clearHistBtn.disabled = history.length === 0;
        if (history.length === 0) {
          histEl.innerHTML = '<div style="font-size:11px;color:var(--text-muted);padding:4px">保存した履歴はまだありません</div>';
          return;
        }
        histEl.innerHTML = history
          .map(
            (h) => `
            <div class="yqr-hist-item" data-hid="${esc(h.id)}" tabindex="0" role="button" aria-label="履歴を復元: ${esc(h.title || h.payload)}">
              <span class="yqr-pill" style="font-size:9.5px">${h.mode === 'qr' ? 'QR' : h.bcType === 'ean13' ? 'JAN' : '128'}</span>
              <span class="yqr-hist-txt">${esc(h.title || h.payload)}</span>
              <button type="button" class="yqr-btn yqr-hist-del" data-hdel="${esc(h.id)}" aria-label="履歴を削除">✕</button>
            </div>
          `
          )
          .join('');
      }

      function setMainMode(nextMode) {
        mainMode = nextMode === 'barcode' ? 'barcode' : 'qr';
        body.querySelectorAll('[data-mm]').forEach((b) => {
          const active = b.dataset.mm === mainMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        qrCtrl.hidden = mainMode !== 'qr';
        bcCtrl.hidden = mainMode !== 'barcode';
      }

      function setQrType(nextType) {
        qrType = ['text', 'wifi', 'mail', 'vcard'].includes(nextType) ? nextType : 'text';
        body.querySelectorAll('[data-qrt]').forEach((b) => {
          const active = b.dataset.qrt === qrType;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        ['text', 'wifi', 'mail', 'vcard'].forEach((t) => {
          body.querySelector(`#yqr-f-${t}`).hidden = t !== qrType;
        });
        syncWifiPassField();
      }

      function setBcType(nextType, autoFillDefault = false) {
        bcType = nextType === 'ean13' ? 'ean13' : 'code128';
        body.querySelectorAll('[data-bct]').forEach((b) => {
          const active = b.dataset.bct === bcType;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (autoFillDefault) {
          if (bcType === 'ean13' && !/^\d{12,13}$/.test(bcValEl.value.replace(/[\s-]/g, ''))) {
            bcValEl.value = '490123456789';
          } else if (bcType === 'code128' && /^\d{12,13}$/.test(bcValEl.value.replace(/[\s-]/g, ''))) {
            bcValEl.value = 'YUITO-OS-2026';
          }
        }
        syncBcHint();
      }

      // ===== イベント =====
      body.querySelectorAll('[data-mm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setMainMode(btn.dataset.mm);
          renderCode();
        });
      });

      body.querySelectorAll('[data-qrt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setQrType(btn.dataset.qrt);
          renderCode();
        });
      });

      body.querySelectorAll('[data-bct]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setBcType(btn.dataset.bct, true);
          renderCode();
        });
      });

      function handleControlUpdate(e) {
        const id = e.target.id;
        if (id === 'yqr-ec') ecLevel = e.target.value;
        else if (id === 'yqr-style') dotStyle = e.target.value;
        else if (id === 'yqr-size') outSize = Number(e.target.value) || 512;
        else if (id === 'yqr-badge') centerBadge = e.target.value;
        else if (id === 'yqr-cap') captionText = e.target.value;
        else if (id === 'yqr-w-sec') syncWifiPassField();
        else if (id === 'yqr-fg') {
          fgColor = sanitizeHexColor(e.target.value, '#0f172a');
          body.querySelector('#yqr-fg-v').textContent = fgColor;
        } else if (id === 'yqr-bg') {
          bgColor = sanitizeHexColor(e.target.value, '#ffffff');
          body.querySelector('#yqr-bg-v').textContent = bgColor;
        }
        renderCode();
      }

      const leftPane = body.querySelector('.yqr-left');
      leftPane.addEventListener('input', handleControlUpdate);
      leftPane.addEventListener('change', handleControlUpdate);

      body.querySelector('#yqr-col-presets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cpre]');
        if (!btn) return;
        const p = COLOR_PRESETS[Number(btn.dataset.cpre)];
        if (!p) return;
        fgColor = p.fg;
        bgColor = p.bg;
        body.querySelector('#yqr-fg').value = fgColor;
        body.querySelector('#yqr-bg').value = bgColor;
        body.querySelector('#yqr-fg-v').textContent = fgColor;
        body.querySelector('#yqr-bg-v').textContent = bgColor;
        renderCode();
      });

      // PNG保存
      body.querySelector('#yqr-dl-png').addEventListener('click', () => {
        if (!lastResult) return;
        try {
          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = `${mainMode === 'qr' ? 'qrcode' : bcType}_${Date.now().toString(36)}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          notifySafe('PNG画像を保存しました', a.download);
        } catch {
          notifySafe('PNG保存に失敗しました', '画像の生成に失敗しました');
        }
      });

      // SVG保存
      body.querySelector('#yqr-dl-svg').addEventListener('click', () => {
        if (!lastResult) return;
        const svg = buildSvgString();
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        pendingObjectUrls.add(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${mainMode === 'qr' ? 'qrcode' : bcType}_${Date.now().toString(36)}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => {
          URL.revokeObjectURL(url);
          pendingObjectUrls.delete(url);
        }, 1200);
        notifySafe('SVGベクターを保存しました', a.download);
      });

      // クリップボード画像コピー
      body.querySelector('#yqr-copy-img').addEventListener('click', async () => {
        if (!lastResult) return;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.write === 'function' && typeof window.ClipboardItem === 'function') {
            const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
            if (!blob) throw new Error('blob failed');
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            if (!closed) {
              notifySafe('画像をクリップボードにコピーしました', 'ペイントやチャットにそのまま貼り付けできます');
            }
            return;
          }
          throw new Error('unsupported');
        } catch {
          if (!closed) {
            notifySafe('画像コピー非対応環境です', '代わりに「PNG保存」をご利用ください');
          }
        }
      });

      // 履歴保存・復元・削除
      body.querySelector('#yqr-save-hist').addEventListener('click', () => {
        if (!lastResult) return;
        const item = {
          id: `qr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          mode: mainMode,
          qrType,
          bcType,
          payload: lastResult.payload,
          title: captionText.trim() || lastResult.payload.replace(/\s+/g, ' ').slice(0, 42),
          fgColor,
          bgColor,
          ecLevel,
          dotStyle,
          centerBadge,
          captionText,
          form: mainMode === 'qr' ? snapshotQrForm() : null,
        };
        history.unshift(item);
        if (history.length > MAX_HISTORY) history.pop();
        const saved = storageSet(STORAGE_KEY, history);
        renderHistory();
        if (saved) {
          notifySafe('履歴に保存しました', item.title);
        } else {
          notifySafe('履歴の保存に失敗しました', 'ストレージ容量上限を確認してください');
        }
      });

      clearHistBtn.addEventListener('click', () => {
        if (history.length === 0) return;
        history = [];
        storageSet(STORAGE_KEY, history);
        renderHistory();
      });

      function restoreHistoryItem(id) {
        const h = history.find((x) => x.id === id);
        if (!h) return;

        setMainMode(h.mode);
        fgColor = sanitizeHexColor(h.fgColor, '#0f172a');
        bgColor = sanitizeHexColor(h.bgColor, '#ffffff');
        body.querySelector('#yqr-fg').value = fgColor;
        body.querySelector('#yqr-bg').value = bgColor;
        body.querySelector('#yqr-fg-v').textContent = fgColor;
        body.querySelector('#yqr-bg-v').textContent = bgColor;

        if (mainMode === 'qr') {
          if (h.form && h.qrType === 'wifi') {
            setQrType('wifi');
            body.querySelector('#yqr-w-ssid').value = h.form.ssid || '';
            wifiSecEl.value = ['WPA', 'WEP', 'nopass'].includes(h.form.sec) ? h.form.sec : 'WPA';
            wifiPassEl.value = h.form.pass || '';
            syncWifiPassField();
          } else if (h.form && h.qrType === 'mail') {
            setQrType('mail');
            body.querySelector('#yqr-m-to').value = h.form.to || '';
            body.querySelector('#yqr-m-sub').value = h.form.sub || '';
            body.querySelector('#yqr-m-body').value = h.form.body || '';
          } else if (h.form && h.qrType === 'vcard') {
            setQrType('vcard');
            body.querySelector('#yqr-v-name').value = h.form.name || '';
            body.querySelector('#yqr-v-org').value = h.form.org || '';
            body.querySelector('#yqr-v-tel').value = h.form.tel || '';
            body.querySelector('#yqr-v-mail').value = h.form.mail || '';
          } else {
            setQrType('text');
            body.querySelector('#yqr-in-text').value = h.payload;
          }
          ecLevel = h.ecLevel || 'M';
          dotStyle = h.dotStyle || 'square';
          centerBadge = h.centerBadge || '';
          captionText = h.captionText || '';
          body.querySelector('#yqr-ec').value = ecLevel;
          body.querySelector('#yqr-style').value = dotStyle;
          body.querySelector('#yqr-badge').value = centerBadge;
          body.querySelector('#yqr-cap').value = captionText;
        } else {
          setBcType(h.bcType || 'code128', false);
          bcValEl.value = h.payload;
        }
        renderCode();
      }

      histEl.addEventListener('click', (e) => {
        const del = e.target.closest('[data-hdel]');
        if (del) {
          e.stopPropagation();
          history = history.filter((h) => h.id !== del.dataset.hdel);
          storageSet(STORAGE_KEY, history);
          renderHistory();
          return;
        }
        const row = e.target.closest('[data-hid]');
        if (row) restoreHistoryItem(row.dataset.hid);
      });

      histEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target.closest('[data-hdel]')) return;
        const row = e.target.closest('[data-hid]');
        if (!row) return;
        e.preventDefault();
        restoreHistoryItem(row.dataset.hid);
      });

      if (ctx && typeof ctx.onClose === 'function') {
        ctx.onClose(() => {
          closed = true;
          pendingObjectUrls.forEach((url) => URL.revokeObjectURL(url));
          pendingObjectUrls.clear();
        });
      }

      syncWifiPassField();
      syncBcHint();
      renderHistory();
      renderCode();
    },
  });
})();