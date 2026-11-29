import catalog from "./hsk-writing-characters.json";

export type HskWritingGroupSlug =
  | "level-1-2"
  | "level-3"
  | "level-4"
  | "level-5"
  | "level-6"
  | "level-7-9";

export interface HskWritingBatch {
  index: number;
  label: string;
  start: number;
  end: number;
  characters: string[];
  worksheetHref: string;
}

export interface HskWritingPracticePackLink {
  href: string;
  label: string;
  labelZh: string;
}

export interface HskWritingGroupPageData {
  slug: HskWritingGroupSlug;
  path: string;
  level: string;
  shortLabel: string;
  shortLabelZh: string;
  label: string;
  count: number;
  cumulative: number;
  title: string;
  titleZh: string;
  description: string;
  descriptionZh: string;
  heading: string;
  headingZh: string;
  directAnswer: string;
  directAnswerZh: string;
  studyTip: string;
  studyTipZh: string;
  vocabHref: string;
  vocabLabel: string;
  vocabLabelZh: string;
  practicePacks: HskWritingPracticePackLink[];
  characters: string[];
  batches: HskWritingBatch[];
  prevSlug?: HskWritingGroupSlug;
  nextSlug?: HskWritingGroupSlug;
}

export const HSK_WRITING_SOURCE_URL = catalog.sourceUrl;
export const HSK_WRITING_SOURCE_LABEL = catalog.source;
export const HSK_WRITING_PRINTED_PAGES = `${catalog.sourcePrintedPageNumbers[0]}–${catalog.sourcePrintedPageNumbers[catalog.sourcePrintedPageNumbers.length - 1]}`;
export const HSK_WRITING_PDF_PAGES = `${catalog.sourcePdfPageNumbers[0]}–${catalog.sourcePdfPageNumbers[catalog.sourcePdfPageNumbers.length - 1]}`;

const BATCH_SIZE = 30;

const groupMeta: Record<
  string,
  {
    slug: HskWritingGroupSlug;
    shortLabel: string;
    shortLabelZh: string;
    title: string;
    titleZh: string;
    description: string;
    descriptionZh: string;
    heading: string;
    headingZh: string;
    directAnswer: string;
    directAnswerZh: string;
    studyTip: string;
    studyTipZh: string;
    vocabHref: string;
    vocabLabel: string;
    vocabLabelZh: string;
    practicePacks: HskWritingPracticePackLink[];
  }
> = {
  "1-2": {
    slug: "level-1-2",
    shortLabel: "Levels 1–2",
    shortLabelZh: "一至二级",
    title: "HSK 3.0 Levels 1–2 Writing Characters (100) – Practice Sheets",
    titleZh: "HSK 3.0 一至二级书写字表（100 字）– 可打印田字格练习纸",
    description:
      "Browse all 100 official HSK 3.0 Levels 1–2 handwriting characters from the 2025 syllabus. Open 30-character sets or build a custom printable Tian Zi Ge PDF.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 大纲一至二级合并 100 个官方书写字。按 30 字分组一键生成可打印田字格 PDF 练习纸，或自选汉字练笔顺。",
    heading: "HSK 3.0 Levels 1–2 Writing Characters (100 Characters)",
    headingZh: "HSK 3.0 一至二级书写字（100 字）",
    directAnswer:
      "The official HSK 3.0 syllabus publishes 100 required handwriting characters for Levels 1–2 as a single combined group, forming the first 100 of the 1,200 cumulative writing characters.",
    directAnswerZh:
      "2025 年官方 HSK 3.0 考试大纲将一至二级书写字合并发布为一组，共 100 字，是全套 1,200 个累计书写字的入门基础。",
    studyTip:
      "Start with 10 to 15 characters per sheet using Tian Zi Ge grids and stroke-order guides, then switch to blank recall squares once you can write each character from Pinyin.",
    studyTipZh:
      "建议每张练习纸先选 10–15 字，配合田字格与笔顺提示描红临写；能够看拼音写出后再切换到默写模式巩固。",
    vocabHref: "/hsk/3-0/level-2",
    vocabLabel: "HSK 3.0 Level 2 vocabulary list",
    vocabLabelZh: "HSK 3.0 二级词汇表",
    practicePacks: [
      {
        href: "/templates/hsk-3-0-level-1-writing",
        label: "HSK 3.0 Level 1 30-word writing pack",
        labelZh: "HSK 3.0 一级 30 词书写练习包",
      },
      {
        href: "/templates/hsk-3-0-level-2-writing",
        label: "HSK 3.0 Level 2 30-word writing pack",
        labelZh: "HSK 3.0 二级 30 词书写练习包",
      },
    ],
  },
  "3": {
    slug: "level-3",
    shortLabel: "Level 3",
    shortLabelZh: "三级",
    title: "HSK 3.0 Level 3 Writing Characters (150) – Printable Practice",
    titleZh: "HSK 3.0 三级书写字表（150 字）– 可打印练习纸 PDF",
    description:
      "Browse all 150 new HSK 3.0 Level 3 handwriting characters (250 cumulative). Print 30-character Tian Zi Ge practice sheets or check stroke order before writing.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 三级新增 150 个书写字（累计 250 字）。支持 30 字分组一键导出田字格 PDF，或核对单字笔顺动画。",
    heading: "HSK 3.0 Level 3 Writing Characters (150 New, 250 Cumulative)",
    headingZh: "HSK 3.0 三级书写字（新增 150 字，累计 250 字）",
    directAnswer:
      "HSK 3.0 Level 3 adds 150 required handwriting characters on top of the 100 Levels 1–2 characters, bringing the cumulative writing requirement to 250 characters.",
    directAnswerZh:
      "HSK 3.0 三级在一至二级 100 字的基础上新增 150 个书写字，累计书写要求达到 250 字。",
    studyTip:
      "Level 3 introduces more multi-component characters. Practice in five 30-character sets and review high-frequency radicals alongside stroke order.",
    studyTipZh:
      "三级开始出现更多合体字，建议按 5 组（每组 30 字）分批练习，并结合高频偏旁和笔顺动画一起记忆。",
    vocabHref: "/hsk/3-0/level-3",
    vocabLabel: "HSK 3.0 Level 3 vocabulary list",
    vocabLabelZh: "HSK 3.0 三级词汇表",
    practicePacks: [
      {
        href: "/templates/hsk-3-0-level-3-writing",
        label: "HSK 3.0 Level 3 30-word writing PDF pack",
        labelZh: "HSK 3.0 三级 30 词书写练习包 PDF",
      },
    ],
  },
  "4": {
    slug: "level-4",
    shortLabel: "Level 4",
    shortLabelZh: "四级",
    title: "HSK 3.0 Level 4 Writing Characters (150) – Printable Practice",
    titleZh: "HSK 3.0 四级书写字表（150 字）– 可打印练习纸 PDF",
    description:
      "Browse all 150 new HSK 3.0 Level 4 handwriting characters (400 cumulative). Open ready-to-print 30-character sets or customize a Chinese writing worksheet PDF.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 四级新增 150 个书写字（累计 400 字）。支持 30 字分组一键打开字帖生成器并导出可打印 PDF。",
    heading: "HSK 3.0 Level 4 Writing Characters (150 New, 400 Cumulative)",
    headingZh: "HSK 3.0 四级书写字（新增 150 字，累计 400 字）",
    directAnswer:
      "HSK 3.0 Level 4 adds 150 new handwriting characters for a cumulative total of 400 characters in the official 2025 exam syllabus.",
    directAnswerZh:
      "2025 年官方 HSK 3.0 大纲四级新增 150 个书写字，累计书写总量达到 400 字。",
    studyTip:
      "Pair tracing sheets with recall-test sheets so you can check whether you remember the internal components of similar Level 4 characters without looking.",
    studyTipZh:
      "建议把描红字帖与默写纸搭配使用，重点检验四级形近字的内部部件是否能不看示范完整写出。",
    vocabHref: "/hsk/3-0/level-4",
    vocabLabel: "HSK 3.0 Level 4 vocabulary list",
    vocabLabelZh: "HSK 3.0 四级词汇表",
    practicePacks: [],
  },
  "5": {
    slug: "level-5",
    shortLabel: "Level 5",
    shortLabelZh: "五级",
    title: "HSK 3.0 Level 5 Writing Characters (150) – Printable Practice",
    titleZh: "HSK 3.0 五级书写字表（150 字）– 可打印练习纸 PDF",
    description:
      "Browse all 150 new HSK 3.0 Level 5 handwriting characters (550 cumulative). Split the list into printable 30-character PDF worksheets or select your own subset.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 五级新增 150 个书写字（累计 550 字）。可按 30 字分组导出田字格 PDF，或勾选薄弱字专项重练。",
    heading: "HSK 3.0 Level 5 Writing Characters (150 New, 550 Cumulative)",
    headingZh: "HSK 3.0 五级书写字（新增 150 字，累计 550 字）",
    directAnswer:
      "HSK 3.0 Level 5 adds 150 handwriting characters, raising the cumulative syllabus writing requirement to 550 characters.",
    directAnswerZh:
      "HSK 3.0 五级新增 150 个书写字，累计书写字要求提升至 550 字。",
    studyTip:
      "Focus on characters you still hesitate on during mock writing tasks: select up to 30 difficult characters below to print a targeted review sheet.",
    studyTipZh:
      "备考五级时可从下方勾选模拟写作中容易卡壳的字（最多 30 字），制作一份定向纠错练习纸。",
    vocabHref: "/hsk/3-0/level-5",
    vocabLabel: "HSK 3.0 Level 5 vocabulary list",
    vocabLabelZh: "HSK 3.0 五级词汇表",
    practicePacks: [],
  },
  "6": {
    slug: "level-6",
    shortLabel: "Level 6",
    shortLabelZh: "六级",
    title: "HSK 3.0 Level 6 Writing Characters (150) – Printable Practice",
    titleZh: "HSK 3.0 六级书写字表（150 字）– 可打印练习纸 PDF",
    description:
      "Browse all 150 new HSK 3.0 Level 6 handwriting characters (700 cumulative). Generate printable Tian Zi Ge or blank grid PDFs in 30-character sets or custom lists.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 六级新增 150 个书写字（累计 700 字）。支持 30 字分组生成田字格或空白方格 PDF 练习纸。",
    heading: "HSK 3.0 Level 6 Writing Characters (150 New, 700 Cumulative)",
    headingZh: "HSK 3.0 六级书写字（新增 150 字，累计 700 字）",
    directAnswer:
      "HSK 3.0 Level 6 introduces 150 additional handwriting characters, bringing the cumulative intermediate writing total to 700 characters.",
    directAnswerZh:
      "HSK 3.0 六级新增 150 个书写字，中级阶段累计书写字达到 700 字。",
    studyTip:
      "At Level 6, use smaller adult grids or blank writing squares to practice keeping denser characters balanced and legible at exam speed.",
    studyTipZh:
      "六级多笔画字较多，建议使用成人小格或空白方格练习，提升考场书写速度下的字形平衡与清晰度。",
    vocabHref: "/hsk/3-0/level-6",
    vocabLabel: "HSK 3.0 Level 6 vocabulary list",
    vocabLabelZh: "HSK 3.0 六级词汇表",
    practicePacks: [],
  },
  "7-9": {
    slug: "level-7-9",
    shortLabel: "Levels 7–9",
    shortLabelZh: "七至九级",
    title: "HSK 3.0 Levels 7–9 Writing Characters (500) – Practice Sheets",
    titleZh: "HSK 3.0 七至九级书写字表（500 字）– 可打印练习纸 PDF",
    description:
      "Browse all 500 advanced HSK 3.0 Levels 7–9 handwriting characters (1,200 cumulative). Open 30-character printable practice sets or select specific characters.",
    descriptionZh:
      "查看 2025 年新版 HSK 3.0 高等（七至九级）新增 500 个书写字（累计 1,200 字）。支持 30 字分组打印或自选难字专项听写。",
    heading: "HSK 3.0 Levels 7–9 Writing Characters (500 New, 1,200 Cumulative)",
    headingZh: "HSK 3.0 七至九级书写字（新增 500 字，累计 1,200 字）",
    directAnswer:
      "The advanced HSK 3.0 Levels 7–9 exam adds 500 handwriting characters as one combined group, completing the full 1,200-character official writing list.",
    directAnswerZh:
      "HSK 3.0 高等（七至九级）合并新增 500 个书写字，补齐官方 1,200 字完整书写字表。",
    studyTip:
      "Work through the 500 advanced characters in 30-character batches or filter by character to build short weekly dictation sheets.",
    studyTipZh:
      "建议将 500 个高等书写字按 30 字一批分周练习，或用筛选框挑出易错字制作每周听写纸。",
    vocabHref: "/hsk/3-0/level-7-9",
    vocabLabel: "HSK 3.0 Levels 7–9 vocabulary list",
    vocabLabelZh: "HSK 3.0 七至九级词汇表",
    practicePacks: [],
  },
};

function buildBatches(characters: string[]): HskWritingBatch[] {
  const batches: HskWritingBatch[] = [];
  for (let offset = 0; offset < characters.length; offset += BATCH_SIZE) {
    const slice = characters.slice(offset, offset + BATCH_SIZE);
    const start = offset + 1;
    const end = offset + slice.length;
    batches.push({
      index: batches.length + 1,
      label: `Set ${batches.length + 1} (${start}–${end})`,
      start,
      end,
      characters: slice,
      worksheetHref: `/generator?words=${encodeURIComponent(slice.join("\n"))}`,
    });
  }
  return batches;
}

let runningTotal = 0;
const rawGroups: HskWritingGroupPageData[] = catalog.groups.map((group) => {
  const meta = groupMeta[group.level];
  if (!meta) {
    throw new Error(`Missing metadata for HSK 3.0 writing group: ${group.level}`);
  }
  runningTotal += group.count;
  return {
    slug: meta.slug,
    path: `/hsk/3-0-writing-characters/${meta.slug}`,
    level: group.level,
    shortLabel: meta.shortLabel,
    shortLabelZh: meta.shortLabelZh,
    label: group.label,
    count: group.count,
    cumulative: runningTotal,
    title: meta.title,
    titleZh: meta.titleZh,
    description: meta.description,
    descriptionZh: meta.descriptionZh,
    heading: meta.heading,
    headingZh: meta.headingZh,
    directAnswer: meta.directAnswer,
    directAnswerZh: meta.directAnswerZh,
    studyTip: meta.studyTip,
    studyTipZh: meta.studyTipZh,
    vocabHref: meta.vocabHref,
    vocabLabel: meta.vocabLabel,
    vocabLabelZh: meta.vocabLabelZh,
    practicePacks: meta.practicePacks,
    characters: group.characters,
    batches: buildBatches(group.characters),
  };
});

export const hskWritingGroupPages: HskWritingGroupPageData[] = rawGroups.map(
  (group, index) => ({
    ...group,
    prevSlug: rawGroups[index - 1]?.slug,
    nextSlug: rawGroups[index + 1]?.slug,
  }),
);

export const hskWritingGroupPaths: string[] = hskWritingGroupPages.map(
  (group) => group.path,
);

export function getHskWritingGroupBySlug(
  slug: string,
): HskWritingGroupPageData | undefined {
  return hskWritingGroupPages.find((group) => group.slug === slug);
}

export function getHskWritingGroupSlugByLevel(
  level: string,
): HskWritingGroupSlug | undefined {
  return hskWritingGroupPages.find((group) => group.level === level)?.slug;
}
