import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { FlashcardsTool } from "@/features/worksheets/components/flashcards-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-flashcards";
const TITLE = "Printable Chinese Flashcards – Free PDF Maker";
const DESCRIPTION =
  "Make free printable Chinese flashcards from your own words or HSK 2.0/3.0 lists. Print Hanzi, Pinyin & English or Hanzi-only recall cards on A4 or US Letter.";

const hskQuickLinks = [
  { href: "/templates/hsk-3-0-level-1-writing", label: "HSK 3.0 Level 1 (30 words)" },
  { href: "/templates/hsk-3-0-level-2-writing", label: "HSK 3.0 Level 2 (30 words)" },
  { href: "/templates/hsk-3-0-level-3-writing", label: "HSK 3.0 Level 3 (30 words)" },
  { href: "/hsk/2-0/level-1", label: "HSK 2.0 Level 1 list" },
  { href: "/hsk/2-0/level-2", label: "HSK 2.0 Level 2 list" },
  { href: "/hsk/2-0/level-3", label: "HSK 2.0 Level 3 list" },
];

const faqs = [
  {
    q: "What paper sizes are supported for printable Chinese flashcards?",
    a: "Choose A4 or US Letter before opening the print preview. Every sheet lays out uniform cards with clean dashed cut guides so you can trim a whole deck in a few straight cuts.",
  },
  {
    q: "Can I make Hanzi-only flashcards without Pinyin or English?",
    a: "Yes. Check Hanzi-only front to print character-only cards for strict reading and tone recall, or leave it unchecked to show Hanzi, Pinyin, and English together for beginner recognition.",
  },
  {
    q: "Can I edit the Pinyin or English meaning on individual cards?",
    a: "Yes. Click Edit meanings in generator to adjust any word's reading or classroom gloss, switch output to Flashcards, and choose 6 or 9 cards per page before exporting the PDF.",
  },
  {
    q: "How is printing paper flashcards different from Anki or phone apps?",
    a: "Apps like Anki excel at automated spaced repetition on a phone. Paper flashcards work better for screen-free kids practice, classroom matching games, sorting words by radical or topic on a desk, and pairing reading recall with handwriting sheets.",
  },
  {
    q: "What paper weight works best when printing Chinese flashcards at home?",
    a: "Standard 80gsm printer paper works for quick single-use review, while 120–160gsm light cardstock feels sturdier and keeps ink from showing through when you flip cards over.",
  },
  {
    q: "Can I make flashcards for HSK 2.0 and HSK 3.0 vocabulary?",
    a: "Yes. Pick any HSK 2.0 or HSK 3.0 level list on GridHanzi, copy or open the words in the generator, and export them as flashcards or writing worksheets.",
  },
  {
    q: "How many words can I include in one printable flashcard deck?",
    a: "You can paste up to 30 words per deck here (or up to 40 rows in the full generator). Smaller sets of 8–12 cards are usually easier for students to finish in one study session.",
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
            name: "Printable Chinese Flashcards Maker",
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
              { "@type": "ListItem", position: 3, name: "Printable Chinese Flashcards", item: pageUrl },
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
          <span aria-current="page" className="text-hs-ink">Printable Chinese Flashcards</span>
        </nav>

        <header className="mt-2.5 max-w-4xl sm:mt-4">
          <p className="hs-kicker">Free PDF flashcards · A4 &amp; US Letter</p>
          <h1 className="hs-display mt-1.5 text-2xl font-bold leading-tight text-hs-ink sm:mt-2 sm:text-4xl lg:text-5xl">
            Printable Chinese Flashcards Maker
          </h1>
          <p className="mt-2 text-sm leading-6 text-hs-muted sm:mt-3 sm:text-lg sm:leading-8">
            Paste your lesson vocabulary or pick a starter deck below to generate clean cut-ready Hanzi, Pinyin, and English flashcards for your printer.
          </p>
        </header>

        <FlashcardsTool />

        <section className="hs-card mt-10 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="how-flashcards-work">
          <p className="hs-kicker">Practical printing &amp; study tips</p>
          <h2 id="how-flashcards-work" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            How to print and cut Chinese flashcards (A4 &amp; US Letter)
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">1. Keep decks small</p>
              <h3 className="mt-1 font-bold text-hs-ink">8 to 12 words per session</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                A short deck takes five minutes to cycle through twice. Once a learner reads a card cleanly on two separate days, move it to a weekly review pile.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">2. Recall before flipping</p>
              <h3 className="mt-1 font-bold text-hs-ink">Say tone and meaning aloud</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                With Hanzi-only cards, say the syllable with its tone and meaning before checking. Write the English or Pinyin lightly on the back in pencil if needed.
              </p>
            </div>
            <div className="rounded border border-hs-line bg-hs-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-hs-seal">3. Print at 100% scale</p>
              <h3 className="mt-1 font-bold text-hs-ink">Match A4 or US Letter</h3>
              <p className="mt-2 text-sm leading-6 text-hs-muted">
                Select the paper size loaded in your printer and print at Actual Size (100%) on 120–160gsm paper so cards stay aligned along the cut lines.
              </p>
            </div>
          </div>

          <h3 className="hs-display mt-8 text-xl font-bold text-hs-ink">
            Paper flashcards vs. digital flashcard apps
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2.5 pr-4 font-bold">Study situation</th>
                  <th className="py-2.5 pr-4 font-bold">Printable PDF flashcards</th>
                  <th className="py-2.5 font-bold">Phone / SRS apps (e.g. Anki)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Kids &amp; classroom games</td>
                  <td className="py-3 pr-4 text-hs-ink">Screen-free; easy to spread on a table for sorting and pair quizzes.</td>
                  <td className="py-3">Harder to share across a classroom or keep kids off screens.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Pairing with handwriting</td>
                  <td className="py-3 pr-4 text-hs-ink">Draw a card, write it on Tian Zi Ge paper, then check the strokes.</td>
                  <td className="py-3">Typically focused on recognition rather than pen-on-paper recall.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Long-term 1,000+ word review</td>
                  <td className="py-3 pr-4">Best used for current textbook units (10–30 active words).</td>
                  <td className="py-3 text-hs-ink">Better at scheduling large decks over months automatically.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="hsk-flashcards-links">
          <p className="hs-kicker">HSK word lists</p>
          <h2 id="hsk-flashcards-links" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Build flashcards from HSK 2.0 &amp; HSK 3.0 lists
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
            Open any HSK pack or level list below to review the vocabulary, then switch the generator output to Flashcards or Writing Worksheet.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {hskQuickLinks.map((item) => (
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

        <section className="hs-card mt-8 border-hs-line bg-hs-paper p-6 sm:p-8" aria-labelledby="flashcards-faq-heading">
          <p className="hs-kicker">Questions &amp; answers</p>
          <h2 id="flashcards-faq-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Printable Chinese Flashcards FAQ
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
            <Link href="/generator" className="underline underline-offset-4 hover:text-hs-seal">
              Full Chinese worksheet generator →
            </Link>
            <Link href="/tools/chinese-dictation" className="underline underline-offset-4 hover:text-hs-seal">
              Practise dictation (Tingxie) →
            </Link>
            <Link href="/tools/chinese-to-pinyin-converter" className="underline underline-offset-4 hover:text-hs-seal">
              Chinese to Pinyin converter →
            </Link>
            <Link href="/templates" className="underline underline-offset-4 hover:text-hs-seal">
              Browse ready-made templates →
            </Link>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
