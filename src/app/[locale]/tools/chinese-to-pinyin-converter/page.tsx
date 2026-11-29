import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { PinyinConverterTool } from "@/features/worksheets/components/pinyin-converter-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-to-pinyin-converter";
const TITLE = "Chinese to Pinyin Converter – Free Tone Marks";
const DESCRIPTION =
  "Free Hanzi to Pinyin converter for Simplified & Traditional Chinese. Get tone marks, tone numbers, or ruby Pinyin, then export a worksheet PDF. No sign-up.";

const polyphoneExamples = [
  { char: "长", wordA: "长城 (Chángchéng · Great Wall)", wordB: "成长 (chéngzhǎng · grow up)", note: "cháng = long; zhǎng = grow or elder" },
  { char: "行", wordA: "银行 (yínháng · bank)", wordB: "行李 (xíngli · luggage)", note: "xíng = walk/travel; háng = row/trade" },
  { char: "乐", wordA: "快乐 (kuàilè · happy)", wordB: "音乐 (yīnyuè · music)", note: "lè = joyful; yuè = music" },
  { char: "教", wordA: "教书 (jiāoshū · teach)", wordB: "教室 (jiàoshì · classroom)", note: "jiāo = verb to teach; jiào = noun/education" },
  { char: "重", wordA: "重要 (zhòngyào · important)", wordB: "重复 (chóngfù · repeat)", note: "zhòng = heavy/important; chóng = again" },
  { char: "还", wordA: "还是 (háishì · or/still)", wordB: "还书 (huánshū · return a book)", note: "hái = still/also; huán = give back" },
];

const faqs = [
  {
    q: "What is the difference between Hanzi to Pinyin and Chinese to Pinyin conversion?",
    a: "They refer to the same task: mapping Chinese characters (Hanzi) to their standard Mandarin romanization (Hanyu Pinyin). This tool handles both single characters and full phrases in Simplified or Traditional script.",
  },
  {
    q: "Does this converter work with Traditional Chinese characters?",
    a: "Yes. You can paste Mainland Simplified or Taiwan/Hong Kong Traditional characters. The offline dictionary normalizes Traditional forms to look up the standard Mandarin reading while keeping your original characters in the paired ruby view.",
  },
  {
    q: "How accurate is multi-tone character (多音字) recognition?",
    a: "The converter matches longer multi-character words (up to four characters) before falling back to single characters, which resolves common pairs such as 音乐 (yīnyuè) versus 快乐 (kuàilè). Unusual proper names, classical poems, and dialect readings should still be double-checked in context.",
  },
  {
    q: "Why does ü change to v in tone-number output?",
    a: "Standard English keyboards do not have a ü key, so Mandarin input methods and ASCII-safe tone-number notation write lǜsè as lv4se4. Switch to Tone marks when you need formal diacritics for handouts or slides.",
  },
  {
    q: "Can I generate a printable writing worksheet from converted text?",
    a: "Yes. Click Make a Pinyin worksheet PDF below the output box. GridHanzi sends your extracted words directly into the worksheet generator so you can pick Tian Zi Ge or Mi Zi Ge grids and export an A4 or US Letter PDF.",
  },
  {
    q: "What happens if a rare character is not in the offline dictionary?",
    a: "Unmatched characters are listed clearly in a yellow note below the output instead of guessing a wrong reading. You can look up or edit that row manually inside the worksheet generator.",
  },
  {
    q: "Is this Chinese to Pinyin converter free and private?",
    a: "Yes. Conversion runs locally inside your browser with no sign-up, usage cap, or server upload of your text.",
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
            name: "Chinese to Pinyin Converter",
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
              { "@type": "ListItem", position: 3, name: "Chinese to Pinyin Converter", item: pageUrl },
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
          <span aria-current="page" className="text-hs-ink">Chinese to Pinyin Converter</span>
        </nav>

        <header className="mt-2.5 max-w-4xl sm:mt-4">
          <p className="hs-kicker">Free browser tool · offline dictionary</p>
          <h1 className="hs-display mt-1.5 text-2xl font-bold leading-tight text-hs-ink sm:mt-2 sm:text-4xl lg:text-5xl">
            Chinese to Pinyin Converter
          </h1>
          <p className="mt-2 text-sm leading-6 text-hs-muted sm:mt-3 sm:text-lg sm:leading-8">
            Paste Simplified or Traditional Hanzi to get Pinyin with tone marks, tone numbers, or side-by-side ruby annotations, then send your words to a printable worksheet PDF.
          </p>
        </header>

        <PinyinConverterTool />

        <section className="hs-card mt-10 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="how-to-convert-heading">
          <p className="hs-kicker">Three-step workflow</p>
          <h2 id="how-to-convert-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            How to convert Chinese characters to Pinyin
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 1</p>
              <h3 className="mt-1 font-bold text-hs-ink">Paste Hanzi or pick a sample</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Enter up to 600 Simplified or Traditional characters from a textbook lesson, menu, or HSK word list. Punctuation and line breaks stay intact.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 2</p>
              <h3 className="mt-1 font-bold text-hs-ink">Pick tone marks, numbers, or ruby</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Use Tone marks (nǐ hǎo) for reading handouts, Tone numbers (ni3 hao3) for plain-text notes, or Hanzi + Pinyin ruby to check each word visually.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 3</p>
              <h3 className="mt-1 font-bold text-hs-ink">Copy or print a practice sheet</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Copy the converted text in one click, or open the extracted words directly in the worksheet generator to print Tian Zi Ge rows with Pinyin.
              </p>
            </div>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="pinyin-formats-heading">
          <p className="hs-kicker">Pinyin reference</p>
          <h2 id="pinyin-formats-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Tone marks vs. tone numbers vs. ruby annotations
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-hs-muted">
            Mandarin has four main tones plus a neutral tone. Different teaching materials format those tones differently depending on whether learners are reading on paper or typing in plain text.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2.5 pr-4 font-bold">Format</th>
                  <th className="py-2.5 pr-4 font-bold">Example (绿色 / 妈妈)</th>
                  <th className="py-2.5 font-bold">Best used for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Tone marks (声调符号)</td>
                  <td className="py-3 pr-4 font-medium text-hs-ink">lǜsè · māma</td>
                  <td className="py-3">Classroom handouts, textbooks, flashcards, and printable worksheets.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Tone numbers (数字声调)</td>
                  <td className="py-3 pr-4 font-mono text-hs-ink">lv4se4 · ma1ma</td>
                  <td className="py-3">Plain-text flashcards, CSV imports, and typing without diacritic keyboards.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Hanzi + Pinyin ruby</td>
                  <td className="py-3 pr-4 text-hs-ink">绿色 (lǜsè)</td>
                  <td className="py-3">Graded reading passages where learners check pronunciation above unfamiliar words.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="hs-display mt-8 text-xl font-bold text-hs-ink">
            Six common multi-tone characters (多音字) to watch
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
            Because Chinese pronunciation depends on word boundaries, converting a complete word gives a more reliable reading than converting isolated characters one by one.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2 pr-4 font-bold">Hanzi</th>
                  <th className="py-2 pr-4 font-bold">Reading 1</th>
                  <th className="py-2 pr-4 font-bold">Reading 2</th>
                  <th className="py-2 font-bold">Meaning split</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                {polyphoneExamples.map((row) => (
                  <tr key={row.char}>
                    <td className="hs-hanzi-context py-2.5 pr-4 text-xl font-bold text-hs-ink">{row.char}</td>
                    <td className="py-2.5 pr-4 text-hs-ink">{row.wordA}</td>
                    <td className="py-2.5 pr-4 text-hs-ink">{row.wordB}</td>
                    <td className="py-2.5">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-hs-paper p-6 sm:p-8" aria-labelledby="pinyin-faq-heading">
          <p className="hs-kicker">Questions &amp; answers</p>
          <h2 id="pinyin-faq-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Chinese to Pinyin Converter FAQ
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
            <Link href="/pinyin" className="underline underline-offset-4 hover:text-hs-seal">
              Full Mandarin Pinyin chart (409 syllables) →
            </Link>
            <Link href="/tools/chinese-flashcards" className="underline underline-offset-4 hover:text-hs-seal">
              Printable Chinese flashcards maker →
            </Link>
            <Link href="/tools/chinese-dictation" className="underline underline-offset-4 hover:text-hs-seal">
              Chinese dictation (Tingxie) practice →
            </Link>
            <Link href="/hsk-level-checker" className="underline underline-offset-4 hover:text-hs-seal">
              HSK level checker →
            </Link>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
