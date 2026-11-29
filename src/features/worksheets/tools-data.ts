import { vocabularyByHanzi } from "./data";
import { enrichVocabularyLocally } from "./engine";
import { convertChineseText } from "./traditional";
import {
  defaultWorksheetSettings,
  type PaperSize,
  type WorksheetEntry,
  type WorksheetSnapshot,
} from "./types";

export const toolPagePaths = [
  "/tools",
  "/tools/chinese-to-pinyin-converter",
  "/tools/chinese-flashcards",
  "/tools/chinese-dictation",
  "/tools/chinese-name-generator",
] as const;

export type ToolDirectoryItem = {
  href: string;
  title: string;
  category: "print" | "study" | "lookup";
  badge?: string;
  description: string;
  cta: string;
};

export const toolDirectoryItems: ToolDirectoryItem[] = [
  {
    href: "/generator",
    title: "Chinese Worksheet Generator",
    category: "print",
    badge: "Core",
    description:
      "Paste English or Chinese vocabulary, review Pinyin and meanings, choose Tian Zi Ge or Mi Zi Ge, and export a printable PDF.",
    cta: "Open generator",
  },
  {
    href: "/tools/chinese-flashcards",
    title: "Printable Chinese Flashcards Maker",
    category: "print",
    badge: "New",
    description:
      "Turn a custom word list or starter pack into cut-and-fold Chinese flashcards with Hanzi, Pinyin, and English on A4 or US Letter.",
    cta: "Make flashcards",
  },
  {
    href: "/grids",
    title: "Blank Chinese Grid Paper PDFs",
    category: "print",
    description:
      "Download ready-to-print Tian Zi Ge, Mi Zi Ge, and plain square paper in A4 and US Letter without entering words first.",
    cta: "Download grid PDFs",
  },
  {
    href: "/tools/chinese-to-pinyin-converter",
    title: "Chinese to Pinyin Converter",
    category: "lookup",
    badge: "New",
    description:
      "Convert Simplified or Traditional Chinese text into toned or numbered Pinyin, copy the result, or send the words to a worksheet.",
    cta: "Convert to Pinyin",
  },
  {
    href: "/tools/chinese-dictation",
    title: "Chinese Dictation (Tingxie) Practice",
    category: "study",
    badge: "New",
    description:
      "Listen to words read aloud in your browser, reveal characters to check your spelling, or print a blank recall sheet for class.",
    cta: "Start dictation",
  },
  {
    href: "/stroke-order",
    title: "Chinese Stroke Order Lookup",
    category: "lookup",
    description:
      "Watch stroke-by-stroke animations, practise tracing on screen, and send any character directly into a handwriting sheet.",
    cta: "Check stroke order",
  },
  {
    href: "/hsk-level-checker",
    title: "HSK Level Checker",
    category: "lookup",
    description:
      "Paste a Chinese passage to highlight words by HSK 2.0 or HSK 3.0 level and pull unfamiliar words into a practice list.",
    cta: "Check HSK level",
  },
  {
    href: "/tools/chinese-name-generator",
    title: "Chinese Name Generator & Practice Sheet",
    category: "study",
    badge: "New",
    description:
      "Get grounded 2- or 3-character Chinese name ideas matched to your English name and preferred style, plus a Tian Zi Ge sheet to write it.",
    cta: "Generate a name",
  },
];

// ---------------------------------------------------------------------------
// P0-1: Chinese to Pinyin Converter
// ---------------------------------------------------------------------------

const TONE_MARK_TO_NUMBER: Record<string, [string, number]> = {
  ā: ["a", 1], á: ["a", 2], ǎ: ["a", 3], à: ["a", 4],
  ē: ["e", 1], é: ["e", 2], ě: ["e", 3], è: ["e", 4],
  ī: ["i", 1], í: ["i", 2], ǐ: ["i", 3], ì: ["i", 4],
  ō: ["o", 1], ó: ["o", 2], ǒ: ["o", 3], ò: ["o", 4],
  ū: ["u", 1], ú: ["u", 2], ǔ: ["u", 3], ù: ["u", 4],
  ǖ: ["v", 1], ǘ: ["v", 2], ǚ: ["v", 3], ǜ: ["v", 4],
  ü: ["v", 5],
};

const PINYIN_SYLLABLE_RE =
  /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:[aeiouü]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][aeiouü]*(?:ng|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?|[aeiouü]+(?:ng|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?)/giu;

export function toneMarksToNumbers(pinyin: string): string {
  return pinyin
    .split(/\s+/)
    .map((word) => {
      if (!word || !/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/iu.test(word)) return word;
      const parts = word.match(PINYIN_SYLLABLE_RE);
      if (!parts) return word;
      return parts
        .map((syllable) => {
          let tone = 0;
          let plain = "";
          for (const ch of syllable) {
            const mapped = TONE_MARK_TO_NUMBER[ch.toLowerCase()];
            if (mapped) {
              plain += ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? mapped[0].toUpperCase() : mapped[0];
              if (mapped[1] !== 5) tone = mapped[1];
            } else {
              plain += ch;
            }
          }
          return tone > 0 ? `${plain}${tone}` : plain;
        })
        .join("");
    })
    .join(" ");
}

export type PinyinToken = {
  text: string;
  pinyin: string;
  numbered: string;
  isHanzi: boolean;
  matched: boolean;
};

export type PinyinConversionResult = {
  tokens: PinyinToken[];
  toneMarksText: string;
  toneNumbersText: string;
  unmatchedChars: string[];
  extractedWords: string[];
};

const HANZI_CHAR_RE = /\p{Script=Han}/u;

export function convertHanziToPinyin(input: string): PinyinConversionResult {
  const tokens: PinyinToken[] = [];
  const unmatchedSet = new Set<string>();
  const extractedWords: string[] = [];
  const extractedSeen = new Set<string>();

  const chars = Array.from(input);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i]!;
    if (!HANZI_CHAR_RE.test(ch)) {
      let j = i + 1;
      while (j < chars.length && !HANZI_CHAR_RE.test(chars[j]!)) {
        j += 1;
      }
      const chunk = chars.slice(i, j).join("");
      tokens.push({
        text: chunk,
        pinyin: chunk,
        numbered: chunk,
        isHanzi: false,
        matched: true,
      });
      i = j;
      continue;
    }

    let matchedLength = 0;
    let matchedPinyin = "";
    const maxLen = Math.min(4, chars.length - i);
    for (let len = maxLen; len >= 1; len -= 1) {
      const slice = chars.slice(i, i + len).join("");
      if (![...slice].every((c) => HANZI_CHAR_RE.test(c))) continue;
      const simplified = convertChineseText(slice, "traditional-tw", "simplified");
      const record = vocabularyByHanzi.get(slice) ?? vocabularyByHanzi.get(simplified);
      if (record?.pinyin) {
        matchedLength = len;
        matchedPinyin = record.pinyin;
        break;
      }
    }

    if (matchedLength > 0) {
      const text = chars.slice(i, i + matchedLength).join("");
      const numbered = toneMarksToNumbers(matchedPinyin);
      tokens.push({
        text,
        pinyin: matchedPinyin,
        numbered,
        isHanzi: true,
        matched: true,
      });
      if (!extractedSeen.has(text)) {
        extractedSeen.add(text);
        extractedWords.push(text);
      }
      i += matchedLength;
    } else {
      tokens.push({
        text: ch,
        pinyin: ch,
        numbered: ch,
        isHanzi: true,
        matched: false,
      });
      unmatchedSet.add(ch);
      if (!extractedSeen.has(ch)) {
        extractedSeen.add(ch);
        extractedWords.push(ch);
      }
      i += 1;
    }
  }

  const joinTokens = (pick: (token: PinyinToken) => string) => {
    let out = "";
    for (let idx = 0; idx < tokens.length; idx += 1) {
      const current = tokens[idx]!;
      const prev = tokens[idx - 1];
      if (current.isHanzi && prev?.isHanzi) {
        out += " ";
      }
      out += pick(current);
    }
    return out;
  };

  return {
    tokens,
    toneMarksText: joinTokens((t) => t.pinyin),
    toneNumbersText: joinTokens((t) => t.numbered),
    unmatchedChars: [...unmatchedSet],
    extractedWords: extractedWords.slice(0, 30),
  };
}

// ---------------------------------------------------------------------------
// P0-2: Printable Chinese Flashcards Maker
// ---------------------------------------------------------------------------

export type StarterWordSet = {
  id: string;
  label: string;
  words: string[];
};

export const flashcardStarterSets: StarterWordSet[] = [
  {
    id: "hsk-1",
    label: "HSK 1 Essentials (10)",
    words: ["你好", "谢谢", "再见", "老师", "学生", "朋友", "中国", "学习", "喜欢", "时间"],
  },
  {
    id: "family",
    label: "Family (8)",
    words: ["爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹", "家人", "孩子"],
  },
  {
    id: "food",
    label: "Food & Drink (8)",
    words: ["米饭", "饺子", "包子", "鸡蛋", "苹果", "水果", "牛奶", "茶"],
  },
  {
    id: "numbers",
    label: "Numbers 1–10",
    words: ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"],
  },
];

export function buildFlashcardSnapshot(options: {
  entries: WorksheetEntry[];
  title: string;
  paperSize: PaperSize;
  hanziOnly: boolean;
}): WorksheetSnapshot {
  const usable = options.entries.filter((entry) => /\p{Script=Han}/u.test(entry.hanzi));
  return {
    version: 3,
    entries: usable,
    settings: {
      ...defaultWorksheetSettings,
      output: "flashcards",
      paperSize: options.paperSize,
      title: options.title.trim() || "Chinese Flashcards",
      date: "",
      showPinyin: !options.hanziOnly,
      flashcardShowPinyin: !options.hanziOnly,
      flashcardShowEnglish: !options.hanziOnly,
      showStrokeOrder: false,
    },
  };
}

// ---------------------------------------------------------------------------
// P1: Chinese Dictation (Tingxie 听写)
// ---------------------------------------------------------------------------

export const dictationStarterSets: StarterWordSet[] = [
  {
    id: "daily-basics",
    label: "Daily Basics (8)",
    words: ["今天", "明天", "昨天", "早上", "晚上", "现在", "时间", "时候"],
  },
  {
    id: "classroom",
    label: "School & Study (8)",
    words: ["老师", "学生", "教室", "学习", "写字", "考试", "朋友", "书"],
  },
  {
    id: "travel",
    label: "Getting Around (8)",
    words: ["车站", "地铁", "机场", "机票", "酒店", "旅游", "左边", "右边"],
  },
  {
    id: "hsk-3-verbs",
    label: "HSK 3 Actions (8)",
    words: ["发生", "变化", "合作", "适合", "适应", "结合", "总结", "调查"],
  },
];

export function parseToolWordsToEntries(rawInput: string): WorksheetEntry[] {
  const values = rawInput
    .split(/[\r\n,，、;；]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
  if (!values.length) return [];
  return enrichVocabularyLocally(values, "simplified");
}

// ---------------------------------------------------------------------------
// P2: Chinese Name Generator
// ---------------------------------------------------------------------------

export type NameGender = "neutral" | "feminine" | "masculine";
export type NameStyle = "classic" | "nature" | "warm" | "strong";

export type ChineseNameSuggestion = {
  hanzi: string;
  pinyin: string;
  surname: { hanzi: string; pinyin: string; note: string };
  givenName: { hanzi: string; pinyin: string; meaning: string };
  style: NameStyle;
  gender: NameGender;
  reason: string;
};

type SurnameEntry = {
  hanzi: string;
  pinyin: string;
  initials: string[];
  note: string;
};

type GivenNameEntry = {
  hanzi: string;
  pinyin: string;
  meaning: string;
  style: NameStyle;
  gender: NameGender;
};

const CURATED_SURNAMES: SurnameEntry[] = [
  { hanzi: "安", pinyin: "Ān", initials: ["a", "e", "o"], note: "peaceful; calm — common surname for A/E/O initials" },
  { hanzi: "白", pinyin: "Bái", initials: ["b", "p"], note: "clear; bright — classic surname for B/P initials" },
  { hanzi: "陈", pinyin: "Chén", initials: ["c", "ch", "k"], note: "one of the most common Chinese surnames" },
  { hanzi: "丁", pinyin: "Dīng", initials: ["d", "t"], note: "short, clean surname matching D/T sounds" },
  { hanzi: "方", pinyin: "Fāng", initials: ["f", "v"], note: "upright; direction — natural fit for F/V initials" },
  { hanzi: "顾", pinyin: "Gù", initials: ["g", "k"], note: "attentive; refined literary surname" },
  { hanzi: "何", pinyin: "Hé", initials: ["h"], note: "widely used surname matching H initials" },
  { hanzi: "江", pinyin: "Jiāng", initials: ["j", "g", "y"], note: "river — open, natural surname" },
  { hanzi: "林", pinyin: "Lín", initials: ["l", "r"], note: "forest — familiar across Mainland, Taiwan, and Southeast Asia" },
  { hanzi: "马", pinyin: "Mǎ", initials: ["m", "n"], note: "energetic, easy to write and recognise" },
  { hanzi: "苏", pinyin: "Sū", initials: ["s", "z", "x"], note: "revive; thyme — classic literary surname" },
  { hanzi: "温", pinyin: "Wēn", initials: ["w", "u", "v"], note: "warm; gentle — approachable everyday surname" },
  { hanzi: "周", pinyin: "Zhōu", initials: ["z", "j", "c"], note: "thoughtful; thorough — top-10 Chinese surname" },
];

const CURATED_GIVEN_NAMES: GivenNameEntry[] = [
  // Classic
  { hanzi: "文博", pinyin: "Wénbó", meaning: "文 (culture, writing) + 博 (broad, learned)", style: "classic", gender: "masculine" },
  { hanzi: "书瑶", pinyin: "Shūyáo", meaning: "书 (books, learning) + 瑶 (fine jade)", style: "classic", gender: "feminine" },
  { hanzi: "知行", pinyin: "Zhīxíng", meaning: "知 (knowledge) + 行 (action)", style: "classic", gender: "neutral" },
  { hanzi: "清远", pinyin: "Qīngyuǎn", meaning: "清 (clear) + 远 (far-reaching)", style: "classic", gender: "neutral" },
  { hanzi: "思齐", pinyin: "Sīqí", meaning: "思 (thoughtful) + 齐 (aspiring to match the best)", style: "classic", gender: "neutral" },
  { hanzi: "嘉宁", pinyin: "Jiāníng", meaning: "嘉 (fine, admirable) + 宁 (serene)", style: "classic", gender: "feminine" },
  { hanzi: "明哲", pinyin: "Míngzhé", meaning: "明 (bright, clear) + 哲 (wise)", style: "classic", gender: "masculine" },
  // Nature
  { hanzi: "沐风", pinyin: "Mùfēng", meaning: "沐 (bathed in) + 风 (breeze)", style: "nature", gender: "neutral" },
  { hanzi: "语桐", pinyin: "Yǔtóng", meaning: "语 (gentle speech) + 桐 (paulownia tree)", style: "nature", gender: "feminine" },
  { hanzi: "松明", pinyin: "Sōngmíng", meaning: "松 (pine tree) + 明 (bright)", style: "nature", gender: "masculine" },
  { hanzi: "云舒", pinyin: "Yúnshū", meaning: "云 (clouds) + 舒 (unfolding calmly)", style: "nature", gender: "feminine" },
  { hanzi: "林溪", pinyin: "Línxī", meaning: "林 (woods) + 溪 (clear stream)", style: "nature", gender: "neutral" },
  { hanzi: "山河", pinyin: "Shānhé", meaning: "山 (mountains) + 河 (rivers)", style: "nature", gender: "masculine" },
  // Warm
  { hanzi: "安然", pinyin: "Ānrán", meaning: "安 (peaceful) + 然 (at ease)", style: "warm", gender: "neutral" },
  { hanzi: "心怡", pinyin: "Xīnyí", meaning: "心 (heart) + 怡 (cheerful, content)", style: "warm", gender: "feminine" },
  { hanzi: "乐言", pinyin: "Lèyán", meaning: "乐 (joyful) + 言 (speech, expression)", style: "warm", gender: "neutral" },
  { hanzi: "家和", pinyin: "Jiāhé", meaning: "家 (family, home) + 和 (harmony)", style: "warm", gender: "masculine" },
  { hanzi: "暖阳", pinyin: "Nuǎnyáng", meaning: "暖 (warm) + 阳 (sunlight)", style: "warm", gender: "neutral" },
  { hanzi: "欣然", pinyin: "Xīnrán", meaning: "欣 (glad) + 然 (naturally so)", style: "warm", gender: "feminine" },
  // Strong
  { hanzi: "志远", pinyin: "Zhìyuǎn", meaning: "志 (ambition, resolve) + 远 (far)", style: "strong", gender: "masculine" },
  { hanzi: "若曦", pinyin: "Ruòxī", meaning: "若 (like) + 曦 (morning light)", style: "strong", gender: "feminine" },
  { hanzi: "立行", pinyin: "Lìxíng", meaning: "立 (stand firm) + 行 (act)", style: "strong", gender: "neutral" },
  { hanzi: "景行", pinyin: "Jǐngxíng", meaning: "景 (bright, admired) + 行 (conduct)", style: "strong", gender: "masculine" },
  { hanzi: "星辰", pinyin: "Xīngchén", meaning: "星 (stars) + 辰 (time, cosmos)", style: "strong", gender: "neutral" },
  { hanzi: "凌薇", pinyin: "Língwēi", meaning: "凌 (rise above) + 薇 (resilient fern/rose)", style: "strong", gender: "feminine" },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function generateChineseNames(options: {
  englishName: string;
  gender: NameGender;
  style: NameStyle;
}): ChineseNameSuggestion[] {
  const cleaned = options.englishName.trim();
  const initial = cleaned.toLowerCase().match(/[a-z]/)?.[0] ?? "a";
  const seed = hashString(`${cleaned.toLowerCase()}|${options.gender}|${options.style}`);

  const matchedSurnames = CURATED_SURNAMES.filter((s) => s.initials.includes(initial));
  const surnamePool = matchedSurnames.length > 0 ? matchedSurnames : CURATED_SURNAMES;

  const styleFiltered = CURATED_GIVEN_NAMES.filter(
    (g) => g.style === options.style && (options.gender === "neutral" || g.gender === options.gender || g.gender === "neutral"),
  );
  const fallbackGiven = CURATED_GIVEN_NAMES.filter(
    (g) => options.gender === "neutral" || g.gender === options.gender || g.gender === "neutral",
  );
  const givenPool = styleFiltered.length >= 3 ? styleFiltered : [...styleFiltered, ...fallbackGiven.filter((g) => !styleFiltered.includes(g))];

  const results: ChineseNameSuggestion[] = [];
  const used = new Set<string>();

  for (let i = 0; i < 3; i += 1) {
    const surname = surnamePool[(seed + i) % surnamePool.length]!;
    let given = givenPool[(seed + i * 2) % givenPool.length]!;
    // Avoid awkward duplicate character between surname and given name (e.g. 林林溪 or 安安然)
    if (given.hanzi.includes(surname.hanzi)) {
      given = givenPool.find((g) => !g.hanzi.includes(surname.hanzi) && !used.has(surname.hanzi + g.hanzi)) ?? given;
    }
    const fullHanzi = `${surname.hanzi}${given.hanzi}`;
    if (used.has(fullHanzi)) continue;
    used.add(fullHanzi);

    const soundNote = cleaned
      ? `Surname ${surname.hanzi} (${surname.pinyin}) echoes the opening sound of “${cleaned}”.`
      : `Uses the common surname ${surname.hanzi} (${surname.pinyin}).`;

    results.push({
      hanzi: fullHanzi,
      pinyin: `${surname.pinyin} ${given.pinyin}`,
      surname: { hanzi: surname.hanzi, pinyin: surname.pinyin, note: surname.note },
      givenName: { hanzi: given.hanzi, pinyin: given.pinyin, meaning: given.meaning },
      style: given.style,
      gender: given.gender,
      reason: soundNote,
    });
  }

  return results;
}
