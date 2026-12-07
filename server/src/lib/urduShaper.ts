/**
 * Lightweight Arabic/Urdu contextual shaper + RTL visual orderer for PDFKit.
 * Converts standard Unicode Urdu characters into Arabic Presentation Forms-B
 * so connected glyphs render cleanly when HarfBuzz is unavailable.
 */

type FormTuple = [isolated: string, final: string, initial?: string, medial?: string];

const CHAR_FORMS: Record<string, FormTuple> = {
  '\u0622': ['\uFE81', '\uFE82'], // آ
  '\u0623': ['\uFE83', '\uFE84'], // أ
  '\u0624': ['\uFE85', '\uFE86'], // ؤ
  '\u0625': ['\uFE87', '\uFE88'], // إ
  '\u0626': ['\uFE89', '\uFE8A', '\uFE8B', '\uFE8C'], // ئ
  '\u0627': ['\uFE8D', '\uFE8E'], // ا
  '\u0628': ['\uFE8F', '\uFE90', '\uFE91', '\uFE92'], // ب
  '\u067E': ['\uFB56', '\uFB57', '\uFB58', '\uFB59'], // پ
  '\u0629': ['\uFE93', '\uFE94'], // ة
  '\u062A': ['\uFE95', '\uFE96', '\uFE97', '\uFE98'], // ت
  '\u0679': ['\uFB66', '\uFB67', '\uFB68', '\uFB69'], // ٹ
  '\u062B': ['\uFE99', '\uFE9A', '\uFE9B', '\uFE9C'], // ث
  '\u062C': ['\uFE9D', '\uFE9E', '\uFE9F', '\uFEA0'], // ج
  '\u0686': ['\uFB7A', '\uFB7B', '\uFB7C', '\uFB7D'], // چ
  '\u062D': ['\uFEA1', '\uFEA2', '\uFEA3', '\uFEA4'], // ح
  '\u062E': ['\uFEA5', '\uFEA6', '\uFEA7', '\uFEA8'], // خ
  '\u062F': ['\uFEA9', '\uFEAA'], // د
  '\u0688': ['\uFB88', '\uFB89'], // ڈ
  '\u0630': ['\uFEAB', '\uFEAC'], // ذ
  '\u0631': ['\uFEAD', '\uFEAE'], // ر
  '\u0691': ['\uFB8C', '\uFB8D'], // ڑ
  '\u0632': ['\uFEAF', '\uFEB0'], // ز
  '\u0698': ['\uFB8A', '\uFB8B'], // ژ
  '\u0633': ['\uFEB1', '\uFEB2', '\uFEB3', '\uFEB4'], // س
  '\u0634': ['\uFEB5', '\uFEB6', '\uFEB7', '\uFEB8'], // ش
  '\u0635': ['\uFEB9', '\uFEBA', '\uFEBB', '\uFEBC'], // ص
  '\u0636': ['\uFEBD', '\uFEBE', '\uFEBF', '\uFEC0'], // ض
  '\u0637': ['\uFEC1', '\uFEC2', '\uFEC3', '\uFEC4'], // ط
  '\u0638': ['\uFEC5', '\uFEC6', '\uFEC7', '\uFEC8'], // ظ
  '\u0639': ['\uFEC9', '\uFECA', '\uFECB', '\uFECC'], // ع
  '\u063A': ['\uFECD', '\uFECE', '\uFECF', '\uFED0'], // غ
  '\u0641': ['\uFED1', '\uFED2', '\uFED3', '\uFED4'], // ف
  '\u0642': ['\uFED5', '\uFED6', '\uFED7', '\uFED8'], // ق
  '\u06A9': ['\uFB8E', '\uFB8F', '\uFB90', '\uFB91'], // ک
  '\u0643': ['\uFED9', '\uFEDA', '\uFEDB', '\uFEDC'], // ك
  '\u06AF': ['\uFB92', '\uFB93', '\uFB94', '\uFB95'], // گ
  '\u0644': ['\uFEDD', '\uFEDE', '\uFEDF', '\uFEE0'], // ل
  '\u0645': ['\uFEE1', '\uFEE2', '\uFEE3', '\uFEE4'], // م
  '\u0646': ['\uFEE5', '\uFEE6', '\uFEE7', '\uFEE8'], // ن
  '\u06BA': ['\uFB9E', '\uFB9F'], // ں
  '\u0648': ['\uFEE9', '\uFEEA'], // و
  '\u06C1': ['\uFBA6', '\uFBA7', '\uFBA8', '\uFBA9'], // ہ
  '\u06BE': ['\uFBAA', '\uFBAB', '\uFBAC', '\uFBAD'], // ھ
  '\u0647': ['\uFEEB', '\uFEEC', '\uFEED', '\uFEEE'], // ه
  '\u0621': ['\uFE80', '\uFE80'], // ء
  '\u06CC': ['\uFBFC', '\uFBFD', '\uFBFE', '\uFBFF'], // ی
  '\u064A': ['\uFEF1', '\uFEF2', '\uFEF3', '\uFEF4'], // ي
  '\u06D2': ['\uFBAE', '\uFBAF'], // ے
};

function connectsAfter(ch: string | undefined): boolean {
  if (!ch) return false;
  const forms = CHAR_FORMS[ch];
  return Boolean(forms && forms[2] && forms[3]);
}

function connectsBefore(ch: string | undefined): boolean {
  if (!ch) return false;
  return Boolean(CHAR_FORMS[ch]);
}

function shapeUrduWord(word: string): string {
  const chars = Array.from(word);
  const out: string[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const forms = CHAR_FORMS[ch];
    if (!forms) {
      out.push(ch);
      continue;
    }

    // Lam-Alef ligature
    if (ch === '\u0644' && i + 1 < chars.length && chars[i + 1] === '\u0627') {
      const prevJoin = connectsAfter(chars[i - 1]);
      out.push(prevJoin ? '\uFEFC' : '\uFEFB');
      i++;
      continue;
    }

    const prevJoin = connectsAfter(chars[i - 1]);
    const nextJoin = connectsBefore(chars[i + 1]) && Boolean(forms[2]);

    if (prevJoin && nextJoin && forms[3]) {
      out.push(forms[3]);
    } else if (prevJoin) {
      out.push(forms[1]);
    } else if (nextJoin && forms[2]) {
      out.push(forms[2]);
    } else {
      out.push(forms[0]);
    }
  }

  return out.reverse().join('');
}

const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * Shapes Urdu runs and reverses RTL token order for left-to-right PDF rendering.
 */
export function shapeUrduForPdf(text: string): string {
  if (!ARABIC_CHAR_RE.test(text)) {
    return text;
  }
  const tokens = text.split(/(\s+)/);
  const shapedTokens = tokens.map((tok) => {
    if (!tok || /^\s+$/.test(tok)) return tok;
    if (ARABIC_CHAR_RE.test(tok)) {
      return shapeUrduWord(tok);
    }
    return tok;
  });
  return shapedTokens.reverse().join('');
}
