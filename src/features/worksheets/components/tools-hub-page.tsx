import { ArrowRight } from "lucide-react";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";

import { toolDirectoryItems } from "../tools-data";
import { toAbsoluteUrl } from "../seo";
import { PublicPageShell } from "./site-shell";
import { StructuredData } from "./structured-data";

const categoryMeta = [
  {
    id: "print",
    kicker: "Print & PDF",
    heading: "Worksheet, flashcard, and grid paper tools",
    note: "Build A4 or US Letter sheets you can print at home or in class with no account.",
  },
  {
    id: "lookup",
    kicker: "Lookup & Conversion",
    heading: "Pinyin, stroke order, and HSK text tools",
    note: "Check readings, stroke sequences, or syllabus levels before making a practice list.",
  },
  {
    id: "study",
    kicker: "Active Practice",
    heading: "Dictation and name practice",
    note: "Test recall aloud or practise writing a Chinese name in Tian Zi Ge squares.",
  },
] as const;

const hubFaqs = [
  {
    q: "Are all GridHanzi Chinese learning tools free to use?",
    a: "Yes. Every tool on this page—including the worksheet generator, Pinyin converter, printable flashcards, dictation drill, stroke order lookup, and HSK level checker—is free in the browser with no account or subscription.",
  },
  {
    q: "Do I need to install Chinese fonts or software to print PDFs?",
    a: "No. Worksheets, flashcards, and blank Tian Zi Ge or Mi Zi Ge sheets export as standard A4 or US Letter PDFs directly from your browser.",
  },
  {
    q: "Can I use Simplified and Traditional Chinese across these tools?",
    a: "Yes. The Pinyin converter accepts both Simplified and Traditional input, and the worksheet generator lets you switch between Mainland Simplified and Taiwan Traditional before exporting.",
  },
  {
    q: "Which tool should a complete beginner start with?",
    a: "Start with Blank Tian Zi Ge PDFs or the Stroke Order Lookup for your first 10–20 characters, then use the Worksheet Generator in Learn mode so each row shows stroke guides and Pinyin.",
  },
  {
    q: "How do teachers prepare a weekly class packet using these tools?",
    a: "Paste the lesson word list into the HSK Level Checker or Pinyin Converter to verify readings, print a tracing worksheet for homework, print a flashcard set for pair review, and use the Dictation tool for Friday's Tingxie quiz.",
  },
  {
    q: "Does GridHanzi store my class word lists or student names?",
    a: "No. Word lists and preview settings stay in your own browser storage so you can resume editing on the same device without creating an account.",
  },
];

export function ToolsHubPage() {
  const pageUrl = toAbsoluteUrl(envConfigs.app_url, "/tools");

  return (
    <PublicPageShell active="tools">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Free Chinese Learning & Writing Tools",
            description:
              "Free browser tools for Chinese learners and teachers: worksheet generator, Chinese to Pinyin converter, printable flashcards, dictation practice, stroke order lookup, and HSK level checker.",
            url: pageUrl,
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "GridHanzi Chinese Learning Tools",
            itemListElement: toolDirectoryItems.map((tool, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: tool.title,
              url: toAbsoluteUrl(envConfigs.app_url, tool.href),
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: toAbsoluteUrl(envConfigs.app_url, "/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Tools",
                item: pageUrl,
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: hubFaqs.map((item) => ({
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
          <span aria-current="page" className="text-hs-ink">Tools</span>
        </nav>

        <header className="mt-2.5 max-w-4xl border-b border-hs-line pb-5 sm:mt-4 sm:pb-8">
          <p className="hs-kicker">Browser-based · no sign-up</p>
          <h1 className="hs-display mt-1.5 text-2xl font-bold leading-tight text-hs-ink sm:mt-2 sm:text-4xl lg:text-5xl">
            Free Chinese Learning &amp; Writing Tools
          </h1>
          <p className="mt-2 text-sm leading-6 text-hs-muted sm:mt-4 sm:text-lg sm:leading-8">
            Every tool here runs in your browser and connects to the printable worksheet generator. Convert text to Pinyin, build flashcards, run a dictation drill, or check HSK levels without creating an account.
          </p>
          <div className="mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <Link href="/tools/chinese-to-pinyin-converter" className="hs-primary-button min-h-10 shrink-0 whitespace-nowrap px-3.5 text-xs sm:min-h-11 sm:px-4 sm:text-sm">
              Pinyin Converter
            </Link>
            <Link href="/tools/chinese-flashcards" className="hs-secondary-button min-h-10 shrink-0 whitespace-nowrap px-3.5 text-xs sm:min-h-11 sm:px-4 sm:text-sm">
              Flashcards PDF
            </Link>
            <Link href="/tools/chinese-dictation" className="hs-secondary-button min-h-10 shrink-0 whitespace-nowrap px-3.5 text-xs sm:min-h-11 sm:px-4 sm:text-sm">
              Dictation (Tingxie)
            </Link>
            <Link href="/generator" className="hs-secondary-button min-h-10 shrink-0 whitespace-nowrap px-3.5 text-xs sm:min-h-11 sm:px-4 sm:text-sm">
              Worksheet Generator
            </Link>
          </div>
        </header>

        <div className="mt-6 space-y-10 sm:mt-10 sm:space-y-12">
          {categoryMeta.map((group) => {
            const items = toolDirectoryItems.filter((item) => item.category === group.id);
            return (
              <section key={group.id} aria-labelledby={`tools-${group.id}`}>
                <p className="hs-kicker">{group.kicker}</p>
                <h2 id={`tools-${group.id}`} className="hs-display mt-1 text-2xl font-bold text-hs-ink sm:text-3xl">
                  {group.heading}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-hs-muted">{group.note}</p>
                <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="hs-card group flex flex-col justify-between p-5 transition-colors hover:border-hs-seal"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="hs-display text-xl font-bold text-hs-ink group-hover:text-hs-seal">
                            {tool.title}
                          </h3>
                          {tool.badge ? (
                            <span className="rounded-full border border-hs-line bg-hs-paper px-2.5 py-0.5 text-xs font-semibold text-hs-seal">
                              {tool.badge}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2.5 text-sm leading-6 text-hs-muted">{tool.description}</p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-hs-link group-hover:text-hs-seal">
                        {tool.cta} <ArrowRight className="size-4" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <section className="hs-card mt-12 border-hs-line bg-white p-6 sm:p-8" aria-labelledby="tools-workflow-heading">
          <p className="hs-kicker">Match the tool to your goal</p>
          <h2 id="tools-workflow-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Which Chinese learning tool should you use first?
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-hs-muted">
            Most learners waste time switching between disconnected apps. Each GridHanzi tool hands its vocabulary list forward so the words you check today become the sheet you print tonight.
          </p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hs-line text-hs-ink">
                  <th className="py-2.5 pr-4 font-bold">If you are…</th>
                  <th className="py-2.5 pr-4 font-bold">Start here</th>
                  <th className="py-2.5 font-bold">Next step</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hs-line text-hs-muted">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">A teacher preparing a weekly handout</td>
                  <td className="py-3 pr-4"><Link href="/generator" className="font-semibold text-hs-link underline">Worksheet Generator</Link></td>
                  <td className="py-3">Print a <Link href="/tools/chinese-flashcards" className="text-hs-link underline">Flashcard PDF</Link> for pair work and a <Link href="/tools/chinese-dictation" className="text-hs-link underline">Tingxie quiz</Link> for Friday.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">A parent helping a child with Tingxie (听写)</td>
                  <td className="py-3 pr-4"><Link href="/tools/chinese-dictation" className="font-semibold text-hs-link underline">Chinese Dictation</Link></td>
                  <td className="py-3">Check tricky characters in <Link href="/stroke-order" className="text-hs-link underline">Stroke Order</Link>, then print a <Link href="/grids/tian-zi-ge" className="text-hs-link underline">Tian Zi Ge PDF</Link>.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Studying for HSK 2.0 or HSK 3.0</td>
                  <td className="py-3 pr-4"><Link href="/hsk-level-checker" className="font-semibold text-hs-link underline">HSK Level Checker</Link></td>
                  <td className="py-3">Drill official writing groups in <Link href="/hsk/3-0-writing-characters" className="text-hs-link underline">HSK 3.0 Writing Characters</Link>.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-hs-ink">Reading a Chinese passage with unknown words</td>
                  <td className="py-3 pr-4"><Link href="/tools/chinese-to-pinyin-converter" className="font-semibold text-hs-link underline">Chinese to Pinyin Converter</Link></td>
                  <td className="py-3">Extract the new words straight into a custom Pinyin + Hanzi practice sheet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 border-hs-line bg-hs-paper p-6 sm:p-8" aria-labelledby="tools-faq-heading">
          <p className="hs-kicker">Questions &amp; answers</p>
          <h2 id="tools-faq-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            Frequently asked questions about GridHanzi tools
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {hubFaqs.map((item) => (
              <div key={item.q}>
                <h3 className="font-bold text-hs-ink">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-6 text-hs-muted">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
