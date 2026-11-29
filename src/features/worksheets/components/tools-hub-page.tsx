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
        ]}
      />

      <main className="hs-container pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Tools</span>
        </nav>

        <header className="mt-4 max-w-4xl border-b border-hs-line pb-8">
          <p className="hs-kicker">Browser-based · no sign-up</p>
          <h1 className="hs-display mt-2 text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            Free Chinese Learning &amp; Writing Tools
          </h1>
          <p className="mt-4 text-lg leading-8 text-hs-muted">
            Every tool here runs in your browser and connects to the printable worksheet generator. Convert text to Pinyin, build flashcards, run a dictation drill, or check HSK levels without creating an account.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/tools/chinese-to-pinyin-converter" className="hs-primary-button text-sm">
              Chinese to Pinyin Converter
            </Link>
            <Link href="/tools/chinese-flashcards" className="hs-secondary-button text-sm">
              Printable Flashcards
            </Link>
            <Link href="/tools/chinese-dictation" className="hs-secondary-button text-sm">
              Chinese Dictation (Tingxie)
            </Link>
            <Link href="/generator" className="hs-secondary-button text-sm">
              Worksheet Generator
            </Link>
          </div>
        </header>

        <div className="mt-10 space-y-12">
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

        <section className="hs-card mt-12 border-hs-line bg-hs-paper p-6">
          <h2 className="hs-display text-2xl font-bold text-hs-ink">How these tools work together</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-hs-muted">
            Most learners start with a vocabulary list from a textbook or HSK syllabus. You can check Pinyin or HSK level first, practise listening in the dictation tool, and then send the exact same words into the worksheet generator to print Tian Zi Ge sheets or flashcards.
          </p>
        </section>
      </main>
    </PublicPageShell>
  );
}
