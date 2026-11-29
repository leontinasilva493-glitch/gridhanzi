import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { HskWritingGroupBrowser } from "@/features/worksheets/components/hsk-writing-group-browser";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import {
  getHskWritingGroupBySlug,
  HSK_WRITING_PDF_PAGES,
  HSK_WRITING_PRINTED_PAGES,
  HSK_WRITING_SOURCE_LABEL,
  HSK_WRITING_SOURCE_URL,
  hskWritingGroupPages,
} from "@/features/worksheets/hsk-writing-groups";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";
import { indexableStrokeOrderCharacters } from "@/features/worksheets/stroke-order-characters";

type Props = {
  params: Promise<{ locale: string; group: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return hskWritingGroupPages.map((group) => ({ group: group.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, group: slug } = await params;
  const data = getHskWritingGroupBySlug(slug);
  if (!data) return {};

  const zh = locale === "zh";
  const title = zh ? data.titleZh : data.title;
  const description = zh ? data.descriptionZh : data.description;
  const seo = buildPageSeoMetadata(envConfigs.app_url, data.path, locale, {
    title,
    description,
    chineseIndexable: true,
  });
  return {
    ...seo,
    title,
    description,
    openGraph: {
      ...seo.openGraph,
      title,
      description,
    },
  };
}

export default async function HskWritingGroupPage({ params }: Props) {
  const { locale, group: slug } = await params;
  const data = getHskWritingGroupBySlug(slug);
  if (!data) notFound();

  const zh = locale === "zh";
  const shortLabel = zh ? data.shortLabelZh : data.shortLabel;
  const heading = zh ? data.headingZh : data.heading;
  const description = zh ? data.descriptionZh : data.description;
  const directAnswer = zh ? data.directAnswerZh : data.directAnswer;
  const studyTip = zh ? data.studyTipZh : data.studyTip;
  const vocabLabel = zh ? data.vocabLabelZh : data.vocabLabel;
  const firstBatch = data.batches[0];

  const prevGroup = data.prevSlug ? getHskWritingGroupBySlug(data.prevSlug) : undefined;
  const nextGroup = data.nextSlug ? getHskWritingGroupBySlug(data.nextSlug) : undefined;
  const groupCharSet = new Set(data.characters);
  const curatedGuidesInGroup = indexableStrokeOrderCharacters.filter((entry) =>
    groupCharSet.has(entry.character),
  );
  const curatedStrokeSet = curatedGuidesInGroup.map((entry) => entry.character);

  const localizedPath = zh ? `/zh${data.path}` : data.path;
  const pageUrl = toAbsoluteUrl(envConfigs.app_url, localizedPath);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: heading,
      description,
      url: pageUrl,
      inLanguage: zh ? "zh-Hans" : "en",
      educationalLevel: `HSK 3.0 ${shortLabel}`,
      learningResourceType: zh
        ? "书写字表与可打印练习纸"
        : "Writing character list and printable worksheet",
      isAccessibleForFree: true,
      provider: {
        "@type": "Organization",
        name: "GridHanzi",
        url: envConfigs.app_url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: zh ? "首页" : "Home",
          item: toAbsoluteUrl(envConfigs.app_url, zh ? "/zh" : "/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: zh ? "HSK 3.0 书写字表" : "HSK 3.0 writing characters",
          item: toAbsoluteUrl(envConfigs.app_url, "/hsk/3-0-writing-characters"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: shortLabel,
          item: pageUrl,
        },
      ],
    },
  ];

  return (
    <PublicPageShell active="hsk">
      <StructuredData data={structuredData} />
      <main className="hs-container pb-16 pt-6">
        <nav aria-label={zh ? "面包屑导航" : "Breadcrumb"} className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">
            {zh ? "首页" : "Home"}
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href="/hsk/3-0-writing-characters" className="hover:text-hs-seal">
            {zh ? "HSK 3.0 书写字表" : "HSK 3.0 writing characters"}
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">
            {shortLabel}
          </span>
        </nav>

        <header className="mt-6 border-b border-hs-line pb-8">
          <p className="hs-kicker">
            {zh ? "2025 年官方 HSK 3.0 书写字大纲" : "Official HSK 3.0 writing syllabus"}
          </p>
          <h1 className="hs-display mt-3 max-w-4xl text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-hs-muted">
            {directAnswer}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {firstBatch ? (
              <Link href={firstBatch.worksheetHref} className="hs-primary-button min-h-11">
                {zh
                  ? `打开第 1 组练习纸 PDF（1–${firstBatch.end} 字）`
                  : `Open Set 1 printable worksheet (1–${firstBatch.end})`}
              </Link>
            ) : null}
            {data.practicePacks.map((pack) => (
              <Link key={pack.href} href={pack.href} className="hs-secondary-button min-h-11">
                {zh ? pack.labelZh : pack.label}
              </Link>
            ))}
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="hs-card border-hs-line bg-hs-paper p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-hs-muted">
                {zh ? "大纲分组" : "Syllabus group"}
              </dt>
              <dd className="mt-1 text-lg font-bold text-hs-ink">{shortLabel}</dd>
            </div>
            <div className="hs-card border-hs-line bg-hs-paper p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-hs-muted">
                {zh ? "本级新增书写字" : "New writing characters"}
              </dt>
              <dd className="mt-1 text-lg font-bold text-hs-ink">{data.count}</dd>
            </div>
            <div className="hs-card border-hs-line bg-hs-paper p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-hs-muted">
                {zh ? "累计书写总量" : "Cumulative writing total"}
              </dt>
              <dd className="mt-1 text-lg font-bold text-hs-ink">
                {data.cumulative.toLocaleString("en-US")} / 1,200
              </dd>
            </div>
            <div className="hs-card border-hs-line bg-hs-paper p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-hs-muted">
                {zh ? "可打印练习分组" : "Printable practice sets"}
              </dt>
              <dd className="mt-1 text-lg font-bold text-hs-ink">
                {zh
                  ? `共 ${data.batches.length} 组（每张最多 30 字）`
                  : `${data.batches.length} sets (up to 30 / sheet)`}
              </dd>
            </div>
          </dl>

          <p className="mt-5 text-sm leading-6 text-hs-muted">
            {zh ? (
              <>
                来源：{HSK_WRITING_SOURCE_LABEL}（印刷页 {HSK_WRITING_PRINTED_PAGES}，PDF 第 {HSK_WRITING_PDF_PAGES} 页，见{" "}
                <a
                  className="text-hs-link underline hover:text-hs-seal"
                  href={HSK_WRITING_SOURCE_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  官方 HSK 3.0 大纲 PDF
                </a>
                ）。如需了解词汇表、认读字与书写字的区别，请查看{" "}
                <Link
                  href="/hsk/3-0-handwriting-requirements"
                  className="text-hs-link underline hover:text-hs-seal"
                >
                  HSK 3.0 认读字与书写字要求
                </Link>
                。
              </>
            ) : (
              <>
                Source: {HSK_WRITING_SOURCE_LABEL} (printed pages {HSK_WRITING_PRINTED_PAGES}, PDF pages {HSK_WRITING_PDF_PAGES} in the{" "}
                <a
                  className="text-hs-link underline hover:text-hs-seal"
                  href={HSK_WRITING_SOURCE_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  official HSK 3.0 syllabus PDF
                </a>
                ). For how vocabulary, reading, and writing lists differ, see{" "}
                <Link
                  href="/hsk/3-0-handwriting-requirements"
                  className="text-hs-link underline hover:text-hs-seal"
                >
                  HSK 3.0 handwriting requirements
                </Link>
                .
              </>
            )}
          </p>
        </header>

        <HskWritingGroupBrowser
          shortLabel={shortLabel}
          characters={data.characters}
          batches={data.batches}
          curatedStrokeSet={curatedStrokeSet}
          zh={zh}
        />

        <section
          aria-labelledby="study-tip-heading"
          className="mt-12 hs-card border-hs-line bg-hs-paper p-5 sm:p-6"
        >
          <p className="hs-kicker">{zh ? "练习建议" : "Practice workflow"}</p>
          <h2 id="study-tip-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            {zh
              ? `怎样高效练习 HSK 3.0 ${shortLabel}书写字`
              : `How to practise ${shortLabel} writing characters`}
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-hs-muted">{studyTip}</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href={data.vocabHref}
              className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
            >
              {zh ? `查看 ${vocabLabel} →` : `Browse ${vocabLabel} →`}
            </Link>
            {data.practicePacks.map((pack) => (
              <Link
                key={pack.href}
                href={pack.href}
                className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
              >
                {zh ? `${pack.labelZh} →` : `${pack.label} →`}
              </Link>
            ))}
            <Link
              href="/hsk/3-0-exam-guide"
              className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
            >
              {zh ? "HSK 3.0 考试时间与大纲指南 →" : "HSK 3.0 exam dates & syllabus guide →"}
            </Link>
            <Link
              href="/grids/tian-zi-ge"
              className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
            >
              {zh ? "免费空白田字格 PDF →" : "Blank Tian Zi Ge grid paper PDF →"}
            </Link>
          </div>
        </section>

        {curatedGuidesInGroup.length > 0 ? (
          <section aria-labelledby="stroke-guides-heading" className="mt-12">
            <p className="hs-kicker">{zh ? "单字笔顺指南" : "Step-by-step stroke guides"}</p>
            <h2
              id="stroke-guides-heading"
              className="hs-display mt-1 text-2xl font-bold text-hs-ink"
            >
              {zh
                ? `${shortLabel}精编笔顺解析（${curatedGuidesInGroup.length} 字）`
                : `Reviewed stroke-order guides in ${shortLabel} (${curatedGuidesInGroup.length})`}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
              {zh
                ? "点击任意汉字查看笔顺动画、常见易错点与组词练习。"
                : "Open a character guide to watch stroke animations, review common mistakes, and practise writing in context."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {curatedGuidesInGroup.slice(0, 36).map((entry) => (
                <Link
                  key={entry.character}
                  href={`/stroke-order/${encodeURIComponent(entry.character)}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded border border-hs-line bg-white px-3 py-1.5 text-sm text-hs-ink transition-colors hover:border-hs-seal hover:text-hs-seal"
                >
                  <span className="hs-hanzi-context text-xl font-bold">{entry.character}</span>
                  <span className="text-xs text-hs-muted">{entry.pinyin}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <nav
          aria-label={zh ? "其他 HSK 3.0 书写分组" : "Other HSK 3.0 writing groups"}
          className="mt-12 border-t border-hs-line pt-8"
        >
          <p className="hs-kicker">
            {zh ? "全部 6 个官方书写分组" : "All 6 official writing groups"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {hskWritingGroupPages.map((item) => (
              <Link
                key={item.slug}
                href={item.path}
                aria-current={item.slug === data.slug ? "page" : undefined}
                className={`rounded border px-3 py-2 text-sm font-semibold transition-colors ${
                  item.slug === data.slug
                    ? "border-hs-seal bg-hs-seal text-white"
                    : "border-hs-line bg-white text-hs-ink hover:border-hs-seal hover:text-hs-seal"
                }`}
              >
                {zh ? item.shortLabelZh : item.shortLabel} ({item.count})
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
            {prevGroup ? (
              <Link
                href={prevGroup.path}
                className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
              >
                {zh
                  ? `← 上一级：${prevGroup.shortLabelZh}（${prevGroup.count} 字）`
                  : `← Previous: ${prevGroup.shortLabel} (${prevGroup.count})`}
              </Link>
            ) : (
              <Link
                href="/hsk/3-0-writing-characters"
                className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
              >
                {zh
                  ? "← 返回全部 1,200 个 HSK 3.0 书写字"
                  : "← All 1,200 HSK 3.0 writing characters"}
              </Link>
            )}
            {nextGroup ? (
              <Link
                href={nextGroup.path}
                className="text-hs-link underline underline-offset-4 hover:text-hs-seal"
              >
                {zh
                  ? `下一级：${nextGroup.shortLabelZh}（${nextGroup.count} 字）→`
                  : `Next: ${nextGroup.shortLabel} (${nextGroup.count}) →`}
              </Link>
            ) : null}
          </div>
        </nav>
      </main>
    </PublicPageShell>
  );
}
