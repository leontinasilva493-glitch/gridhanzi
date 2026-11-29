import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { PinyinConverterTool } from "@/features/worksheets/components/pinyin-converter-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-to-pinyin-converter";
const TITLE = "Chinese to Pinyin Converter (Tone Marks & Numbers)";
const DESCRIPTION =
  "Convert Simplified or Traditional Chinese text into Pinyin with tone marks or tone numbers. Copy results or send your words directly to a printable worksheet PDF.";

const faqs = [
  {
    q: "Does this converter support both Simplified and Traditional Chinese?",
    a: "Yes. Paste Simplified or Traditional text and switch between tone marks (nǐ hǎo), tone numbers (ni3 hao3), or character-by-character ruby display.",
  },
  {
    q: "How are polyphones (多音字) handled?",
    a: "The converter matches multi-character words first (such as 音乐 or 长城) before falling back to single characters. Rare words or proper names should still be checked in context.",
  },
  {
    q: "Can I print the converted text as a writing worksheet?",
    a: "Yes. Click Make a Pinyin worksheet PDF to open the extracted words in the GridHanzi generator, where you can choose Tian Zi Ge grids, tracing, and A4 or US Letter paper.",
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

      <main className="hs-container pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/tools" className="hover:text-hs-seal">Tools</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Chinese to Pinyin Converter</span>
        </nav>

        <header className="mt-4 max-w-4xl">
          <p className="hs-kicker">Free browser tool · offline dictionary</p>
          <h1 className="hs-display mt-2 text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            Chinese to Pinyin Converter
          </h1>
          <p className="mt-3 text-lg leading-8 text-hs-muted">
            Paste Simplified or Traditional Hanzi to get Pinyin with tone marks, tone numbers, or side-by-side ruby annotations. Send the vocabulary straight to a printable practice sheet when you are ready.
          </p>
        </header>

        <PinyinConverterTool />

        <section className="hs-card mt-10 border-hs-line bg-hs-paper p-6">
          <h2 className="hs-display text-2xl font-bold text-hs-ink">Common questions</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="font-bold text-hs-ink">{item.q}</h3>
                <p className="mt-2 text-sm leading-6 text-hs-muted">{item.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-4 border-t border-hs-line pt-4 text-sm font-semibold text-hs-link">
            <Link href="/pinyin" className="underline underline-offset-4 hover:text-hs-seal">
              Browse the full Pinyin syllable chart →
            </Link>
            <Link href="/tools/chinese-flashcards" className="underline underline-offset-4 hover:text-hs-seal">
              Make printable Chinese flashcards →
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
