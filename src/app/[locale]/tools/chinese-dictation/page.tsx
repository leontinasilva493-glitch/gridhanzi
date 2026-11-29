import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { DictationTool } from "@/features/worksheets/components/dictation-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-dictation";
const TITLE = "Chinese Dictation Practice (Tingxie) – Free Audio";
const DESCRIPTION =
  "Free online Chinese dictation (听写) practice: listen to Mandarin audio, write Hanzi from memory, check strokes, or print a blank HSK Tingxie quiz PDF. No sign-up.";

const homophonePairs = [
  { pair: "在 / 再", pinyin: "zài", diff: "在 marks location or ongoing action (在家); 再 means again (再见).", compareHref: "/compare/zai-vs-zai" },
  { pair: "的 / 得 / 地", pinyin: "de", diff: "的 links nouns (我的书); 地 marks adverbs (慢慢地走); 得 follows verbs (写得很好).", compareHref: "/compare/de-de-di" },
  { pair: "和 / 合", pinyin: "hé", diff: "和 means and/peace (和平); 合 means combine/fit (合作、合适).", compareHref: null },
  { pair: "不 / 没", pinyin: "bù / méi", diff: "Not homophones, but frequently swapped in recall: 不 negates habits/future; 没 negates past/有.", compareHref: "/compare/bu-vs-mei" },
  { pair: "做 / 作", pinyin: "zuò", diff: "做 is the everyday verb to do/make (做饭); 作 appears in fixed compounds (作业、工作、作者).", compareHref: null },
];

const hskWritingLinks = [
  { href: "/hsk/3-0-writing-characters/level-1-2", label: "HSK 3.0 Levels 1–2 (100 chars)" },
  { href: "/hsk/3-0-writing-characters/level-3", label: "HSK 3.0 Level 3 (150 chars)" },
  { href: "/hsk/3-0-writing-characters/level-4", label: "HSK 3.0 Level 4 (150 chars)" },
  { href: "/hsk/3-0-writing-characters/level-5", label: "HSK 3.0 Level 5 (150 chars)" },
  { href: "/hsk/3-0-writing-characters/level-6", label: "HSK 3.0 Level 6 (150 chars)" },
  { href: "/hsk/3-0-writing-characters/level-7-9", label: "HSK 3.0 Levels 7–9 (500 chars)" },
];

const faqs = [
  {
    q: "What is Chinese dictation (听写 / Tingxie) and why is it effective?",
    a: "Tingxie (听写) means listening to a spoken word or reading its cue and writing the Chinese characters from memory without looking at a model. Recognition feels easy when you see Hanzi on screen, but dictation quickly exposes forgotten strokes, missing dots, and swapped components.",
  },
  {
    q: "How does audio playback work in this tool?",
    a: "Audio uses your browser's built-in Mandarin speech synthesis (zh-CN) so you can run a drill without downloading MP3 files or creating an account. Toggle Slower speech (0.72x) when beginners need more time to hear each tone.",
  },
  {
    q: "How are homophones (same-sounding characters) handled during dictation?",
    a: "Each item displays its English meaning cue above the reveal area so learners know which word is being tested (for example, 在 'at' versus 再 'again'). Practising full two-character words instead of isolated syllables also removes most ambiguity.",
  },
  {
    q: "Can I use my child's or class's weekly Tingxie word list?",
    a: "Yes. Paste up to 30 Chinese words (one per line) into the word list box on the right. The tool looks up Pinyin and English cues automatically, lets you play each word aloud, and can export the same list as a printable Recall PDF.",
  },
  {
    q: "How is dictation practice different from flashcard review?",
    a: "Flashcards train reading recognition (seeing Hanzi and recalling sound and meaning). Dictation trains active written production (hearing a word or seeing a cue and writing every stroke from memory). Pairing both works best for HSK and school exams.",
  },
  {
    q: "What does Print Tingxie (Recall) PDF generate?",
    a: "It opens the GridHanzi worksheet generator in Recall (Quiz) mode with your exact word list pre-loaded. Each row shows the Pinyin or English cue alongside empty Tian Zi Ge squares so students can take a clean paper test.",
  },
  {
    q: "Does this page automatically grade my handwriting?",
    a: "No. Write on paper (for example on blank Tian Zi Ge or plain square paper), click Reveal Hanzi, compare your strokes against the model, and repeat only the words you missed.",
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
            name: "Chinese Dictation (Tingxie) Practice Tool",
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
              { "@type": "ListItem", position: 3, name: "Chinese Dictation", item: pageUrl },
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
          <span aria-current="page" className="text-hs-ink">Chinese Dictation (Tingxie)</span>
        </nav>

        <header className="mt-2.5 max-w-4xl sm:mt-4">
          <p className="hs-kicker">Listen, write on paper, check strokes</p>
          <h1 className="hs-display mt-1.5 text-2xl font-bold leading-tight text-hs-ink sm:mt-2 sm:text-4xl lg:text-5xl">
            Chinese Dictation (Tingxie 听写) Practice
          </h1>
          <p className="mt-2 text-sm leading-6 text-hs-muted sm:mt-3 sm:text-lg sm:leading-8">
            Play each word aloud, write the characters on paper without looking, reveal to check strokes, or print a blank Tingxie quiz sheet.
          </p>
        </header>

        <DictationTool />

        <section className="hs-card mt-10 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="dictation-routine-heading">
          <p className="hs-kicker">10-minute Tingxie routine</p>
          <h2 id="dictation-routine-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            How dictation builds real Chinese handwriting recall
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 1 · Listen &amp; write blind</p>
              <h3 className="mt-1 font-bold text-hs-ink">Keep the answer hidden</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Play the word once at normal speed (or 0.72x for new learners) and write the full word on paper before clicking Reveal Hanzi. Even a partial attempt strengthens recall.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 2 · Check stroke details</p>
              <h3 className="mt-1 font-bold text-hs-ink">Circle the exact missed part</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Compare your written characters with the revealed model. Note whether you dropped a dot, swapped a radical, or reversed stroke order, then inspect that character in Stroke Order.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">Step 3 · Retest misses only</p>
              <h3 className="mt-1 font-bold text-hs-ink">Print a targeted quiz sheet</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Keep only the 4–6 missed words in the list and click Print Tingxie (Recall) PDF. Reviewing missed items 24 hours later is far more effective than recopying words you already know.
              </p>
            </div>
          </div>

          <h3 className="hs-display mt-8 text-xl font-bold text-hs-ink">
            Common homophones and look-alike pairs in dictation
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
            When two words sound identical, use the meaning cue and surrounding compound word to choose the right character before writing.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2 pr-4 font-bold">Pair</th>
                  <th className="py-2 pr-4 font-bold">Pinyin</th>
                  <th className="py-2 pr-4 font-bold">How to tell them apart</th>
                  <th className="py-2 font-bold">Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                {homophonePairs.map((row) => (
                  <tr key={row.pair}>
                    <td className="hs-hanzi-context py-2.5 pr-4 text-lg font-bold text-hs-ink">{row.pair}</td>
                    <td className="py-2.5 pr-4 font-medium text-hs-ink">{row.pinyin}</td>
                    <td className="py-2.5 pr-4">{row.diff}</td>
                    <td className="py-2.5">
                      {row.compareHref ? (
                        <Link href={row.compareHref} className="font-semibold text-hs-link underline hover:text-hs-seal">
                          Compare
                        </Link>
                      ) : (
                        <span className="text-xs text-hs-muted">Context cue</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="hsk-dictation-links">
          <p className="hs-kicker">Official HSK 3.0 handwriting lists</p>
          <h2 id="hsk-dictation-links" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Choose characters from the 1,200 HSK 3.0 writing list
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
            Preparing for the 2025 HSK 3.0 exam syllabus? Browse each official handwriting group below, copy up to 30 characters, and paste them into this dictation drill.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {hskWritingLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded border border-hs-line bg-hs-paper px-3.5 py-2 text-sm font-semibold text-hs-ink transition-colors hover:border-hs-seal hover:text-hs-seal"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-hs-paper p-6 sm:p-8" aria-labelledby="dictation-faq-heading">
          <p className="hs-kicker">Questions &amp; answers</p>
          <h2 id="dictation-faq-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Chinese dictation FAQ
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
            <Link href="/grids/blank" className="underline underline-offset-4 hover:text-hs-seal">
              Blank square paper for dictation →
            </Link>
            <Link href="/tools/chinese-flashcards" className="underline underline-offset-4 hover:text-hs-seal">
              Printable Chinese flashcards →
            </Link>
            <Link href="/stroke-order" className="underline underline-offset-4 hover:text-hs-seal">
              Check stroke order →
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
