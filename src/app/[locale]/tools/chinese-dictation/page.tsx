import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { DictationTool } from "@/features/worksheets/components/dictation-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-dictation";
const TITLE = "Chinese Dictation (Tingxie) Practice & Printable Quiz PDF";
const DESCRIPTION =
  "Practise Chinese dictation (听写) with browser Mandarin audio, step-by-step character reveal, and one-click printable recall worksheets for home or classroom tests.";

const faqs = [
  {
    q: "How does audio playback work for Chinese dictation?",
    a: "It uses your browser's built-in Mandarin speech synthesis (zh-CN) so no audio files or logins are needed. You can switch to 0.72x speed for beginners.",
  },
  {
    q: "Can I use my child's or class's weekly Tingxie list?",
    a: "Yes. Paste up to 30 Chinese words (one per line) into the word list box on the right, then play each word aloud or print a blank recall sheet.",
  },
  {
    q: "What does Print Tingxie PDF produce?",
    a: "It opens the GridHanzi generator in Recall (Quiz) mode with your words pre-loaded, giving students Pinyin or English cues and empty Tian Zi Ge squares to write from memory.",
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

      <main className="hs-container pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/tools" className="hover:text-hs-seal">Tools</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Chinese Dictation (Tingxie)</span>
        </nav>

        <header className="mt-4 max-w-4xl">
          <p className="hs-kicker">Listen, write on paper, check strokes</p>
          <h1 className="hs-display mt-2 text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            Chinese Dictation (Tingxie 听写) Practice
          </h1>
          <p className="mt-3 text-lg leading-8 text-hs-muted">
            Paste your weekly vocabulary list or pick a starter set. Play each word aloud, write the characters on paper without looking, reveal the answer to check your strokes, or print a blank recall sheet.
          </p>
        </header>

        <DictationTool />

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
            <Link href="/grids/blank" className="underline underline-offset-4 hover:text-hs-seal">
              Blank square paper for dictation →
            </Link>
            <Link href="/hsk/3-0-writing-characters" className="underline underline-offset-4 hover:text-hs-seal">
              HSK 3.0 writing characters →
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
