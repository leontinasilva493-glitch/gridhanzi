import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { FlashcardsTool } from "@/features/worksheets/components/flashcards-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-flashcards";
const TITLE = "Printable Chinese Flashcards Maker (Free A4 & Letter PDF)";
const DESCRIPTION =
  "Create free printable Chinese flashcards from your own word list or HSK starter sets. Include Hanzi, Pinyin, and English or make Hanzi-only recall cards in PDF.";

const faqs = [
  {
    q: "What paper sizes are supported for printable flashcards?",
    a: "Choose A4 or US Letter before opening the print preview. You can download a ready-to-print PDF or print directly from your browser.",
  },
  {
    q: "Can I hide Pinyin and English on the card face?",
    a: "Yes. Check Hanzi-only front to print character-only recall cards, or leave it unchecked to show Hanzi, Pinyin, and English together.",
  },
  {
    q: "Can I edit the Pinyin or English meaning on individual cards?",
    a: "Yes. Click Edit meanings in generator to adjust any row before switching the output to Flashcards and exporting the PDF.",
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

      <main className="hs-container pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/tools" className="hover:text-hs-seal">Tools</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Printable Chinese Flashcards</span>
        </nav>

        <header className="mt-4 max-w-4xl">
          <p className="hs-kicker">Free PDF flashcards · A4 &amp; US Letter</p>
          <h1 className="hs-display mt-2 text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            Printable Chinese Flashcards Maker
          </h1>
          <p className="mt-3 text-lg leading-8 text-hs-muted">
            Paste your lesson vocabulary or pick a starter deck below. GridHanzi fills in Pinyin and English cues automatically, then lays out clean cut-ready cards for your printer.
          </p>
        </header>

        <FlashcardsTool />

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
            <Link href="/generator" className="underline underline-offset-4 hover:text-hs-seal">
              Full Chinese worksheet generator →
            </Link>
            <Link href="/tools/chinese-dictation" className="underline underline-offset-4 hover:text-hs-seal">
              Practise dictation (Tingxie) →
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
