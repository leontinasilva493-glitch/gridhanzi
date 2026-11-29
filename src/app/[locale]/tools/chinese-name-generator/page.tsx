import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { ChineseNameTool } from "@/features/worksheets/components/chinese-name-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-name-generator";
const TITLE = "Free Chinese Name Generator with Meaning & Pinyin";
const DESCRIPTION =
  "Generate natural male, female, or neutral Chinese names from your English name. See Pinyin, character meanings, and print a free Tian Zi Ge sheet to write it.";

const surnameGuide = [
  { hanzi: "林", pinyin: "Lín", initials: "L, R", note: "Forest — widely used across Mainland China, Taiwan, and Southeast Asia." },
  { hanzi: "陈", pinyin: "Chén", initials: "C, K", note: "One of the top five Chinese surnames; easy to recognize in everyday introductions." },
  { hanzi: "周", pinyin: "Zhōu", initials: "Z, J", note: "Top-ten Chinese surname; clean symmetrical structure for handwriting practice." },
  { hanzi: "苏", pinyin: "Sū", initials: "S, Z", note: "Revive / thyme — common literary surname with a soft sound." },
  { hanzi: "安", pinyin: "Ān", initials: "A, E, O", note: "Peaceful, calm — natural choice for English names starting with vowels." },
  { hanzi: "白", pinyin: "Bái", initials: "B, P", note: "Clear, bright — five strokes, very approachable for beginners." },
  { hanzi: "江", pinyin: "Jiāng", initials: "J, G, Y", note: "River — simple left-right structure (氵 + 工)." },
  { hanzi: "温", pinyin: "Wēn", initials: "W, U, V", note: "Warm, gentle — matches W/V initials without sounding translated." },
];

const faqs = [
  {
    q: "Are these Chinese name suggestions natural and culturally accurate?",
    a: "Yes. Every suggestion combines a real, widely used Chinese surname with a curated two-character given name drawn from ordinary naming conventions—avoiding awkward syllable-by-syllable phonetic transliterations.",
  },
  {
    q: "Why does the surname come before the given name in Chinese?",
    a: "In Chinese, the family name (姓 xìng) always comes first, followed by a one- or two-character given name (名 míng). For example, in 林知行 (Lín Zhīxíng), 林 is the surname and 知行 is the given name.",
  },
  {
    q: "How is a localized Chinese name different from a phonetic transliteration?",
    a: "Transliterations such as 麦克 (Màikè for Mike) or 大卫 (Dàwèi for David) are used in news reports for foreign names, so they immediately signal a translated name. A 3-character name with a standard surname and meaningful given name feels natural in Chinese classes, workplaces, and name stamps.",
  },
  {
    q: "How do I pronounce my new Chinese name correctly?",
    a: "Pay attention to the tone marks in the Pinyin line below each suggestion. You can also paste your chosen name into our Chinese Dictation tool to hear browser Mandarin pronunciation or review individual tones on the Pinyin chart.",
  },
  {
    q: "Can I use a generated Chinese name for a tattoo or official document?",
    a: "Treat generated names as a starting point for Chinese class, study groups, or personal use. Before using any Chinese characters permanently (such as a tattoo, seal carving, or legal registration), always ask a native speaker to check pronunciation, regional connotations, and tone flow.",
  },
  {
    q: "How do I practise writing my Chinese name neatly by hand?",
    a: "Click Practise writing (PDF) on any name card to open the three characters directly in the GridHanzi Tian Zi Ge generator. Check each character's stroke order first, trace one row, and then practise signing your full name in blank squares.",
  },
  {
    q: "Can I mix a surname from one suggestion with a given name from another?",
    a: "Yes. Just watch out for repeating the same character or awkward tone sequences, and avoid pairing two characters that sound like an unintended everyday phrase when spoken quickly.",
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = buildPageSeoMetadata(envConfigs.app_url, PATH, locale, {
    title: TITLE,
    description: DESCRIPTION,
  });
  return {
    ...seo,
    title: TITLE,
    description: DESCRIPTION,
    openGraph: { ...seo.openGraph, title: TITLE, description: DESCRIPTION },
  };
}

export default function Page() {
  const pageUrl = toAbsoluteUrl(envConfigs.app_url, PATH);

  return (
    <PublicPageShell active="tools">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Chinese Name Generator",
            url: pageUrl,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            description: DESCRIPTION,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl(envConfigs.app_url, "/") },
              { "@type": "ListItem", position: 2, name: "Tools", item: toAbsoluteUrl(envConfigs.app_url, "/tools") },
              { "@type": "ListItem", position: 3, name: "Chinese Name Generator", item: pageUrl },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ]}
      />

      <main className="hs-container pb-16 pt-4 sm:pt-6">
        <nav aria-label="Breadcrumb" className="text-xs text-hs-muted sm:text-sm">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/tools" className="hover:text-hs-seal">Tools</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Chinese Name Generator</span>
        </nav>

        <header className="mt-2.5 max-w-4xl sm:mt-4">
          <p className="hs-kicker">Curated surname + given-name ideas</p>
          <h1 className="hs-display mt-1.5 text-2xl font-bold leading-tight text-hs-ink sm:mt-2 sm:text-4xl lg:text-5xl">
            Free Chinese Name Generator with Meaning &amp; Pinyin
          </h1>
          <p className="mt-2 text-sm leading-6 text-hs-muted sm:mt-3 sm:text-lg sm:leading-8">
            Enter your English name and style to get three natural Chinese names with Pinyin, character meanings, and a free Tian Zi Ge sheet to write it.
          </p>
        </header>

        <ChineseNameTool />

        <section className="hs-card mt-10 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="name-structure-heading">
          <p className="hs-kicker">Naming conventions</p>
          <h2 id="name-structure-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            How Chinese names work (Surname + Given Name)
          </h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">1. Surname first (姓)</p>
              <h3 className="mt-1 font-bold text-hs-ink">One familiar family character</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Using a real Chinese surname that echoes your English initial (such as 林 for L or 陈 for C) makes your name easy for teachers and colleagues to remember.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">2. Two-character given name (名)</p>
              <h3 className="mt-1 font-bold text-hs-ink">Meaning over literal sound</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Two characters give enough room for clear imagery—such as 知行 (knowledge and action) or 云舒 (unfolding clouds)—without sounding like an awkward foreign transliteration.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">3. Practise writing it</p>
              <h3 className="mt-1 font-bold text-hs-ink">Check strokes and proportions</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Your Chinese name is often the first three characters you sign on homework or worksheets. Print a one-page Tian Zi Ge sheet so you can write it cleanly from memory.
              </p>
            </div>
          </div>

          <h3 className="hs-display mt-8 text-xl font-bold text-hs-ink">
            Common Chinese surnames matched in this tool
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2 pr-4 font-bold">Surname</th>
                  <th className="py-2 pr-4 font-bold">Pinyin</th>
                  <th className="py-2 pr-4 font-bold">Matched initials</th>
                  <th className="py-2 font-bold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                {surnameGuide.map((row) => (
                  <tr key={row.hanzi}>
                    <td className="hs-hanzi-context py-2.5 pr-4 text-xl font-bold text-hs-ink">{row.hanzi}</td>
                    <td className="py-2.5 pr-4 font-medium text-hs-ink">{row.pinyin}</td>
                    <td className="py-2.5 pr-4">{row.initials}</td>
                    <td className="py-2.5">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-hs-paper p-6 sm:p-8" aria-labelledby="name-faq-heading">
          <p className="hs-kicker">Questions &amp; answers</p>
          <h2 id="name-faq-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Chinese name generator FAQ
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="font-bold text-hs-ink">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-6 text-hs-muted">{item.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-4 border-t border-hs-line pt-4 text-sm font-semibold text-hs-link">
            <Link href="/grids/tian-zi-ge" className="underline underline-offset-4 hover:text-hs-seal">
              Download blank Tian Zi Ge PDF →
            </Link>
            <Link href="/stroke-order" className="underline underline-offset-4 hover:text-hs-seal">
              Check stroke order animations →
            </Link>
            <Link href="/tools/chinese-to-pinyin-converter" className="underline underline-offset-4 hover:text-hs-seal">
              Chinese to Pinyin converter →
            </Link>
            <Link href="/tools" className="underline underline-offset-4 hover:text-hs-seal">
              All Chinese learning tools →
            </Link>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
