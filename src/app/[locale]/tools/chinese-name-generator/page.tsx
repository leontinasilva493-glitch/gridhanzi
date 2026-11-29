import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { Link } from "@/core/i18n/navigation";
import { ChineseNameTool } from "@/features/worksheets/components/chinese-name-tool";
import { PublicPageShell } from "@/features/worksheets/components/site-shell";
import { StructuredData } from "@/features/worksheets/components/structured-data";
import { buildPageSeoMetadata, toAbsoluteUrl } from "@/features/worksheets/seo";

const PATH = "/tools/chinese-name-generator";
const TITLE = "Chinese Name Generator & Printable Name Practice Sheet";
const DESCRIPTION =
  "Get natural 3-character Chinese name ideas matched to your English name and style, with Pinyin, character meanings, and a free Tian Zi Ge PDF to practise writing it.";

const faqs = [
  {
    q: "How are these Chinese names put together?",
    a: "Each suggestion pairs a common Chinese surname that echoes the opening sound of your English name with a curated two-character given name in your chosen style.",
  },
  {
    q: "Are these literal translations of my English name?",
    a: "No. Direct phonetic transliterations often look awkward in Chinese. Standard Chinese names use a 1-character surname plus a 2-character given name with clear everyday meanings.",
  },
  {
    q: "How do I practise writing my new Chinese name?",
    a: "Click Practise writing (PDF) on any suggestion to open the characters in the GridHanzi Tian Zi Ge generator, check stroke order, and print a practice sheet.",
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

      <main className="hs-container pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-hs-muted">
          <Link href="/" className="hover:text-hs-seal">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/tools" className="hover:text-hs-seal">Tools</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-hs-ink">Chinese Name Generator</span>
        </nav>

        <header className="mt-4 max-w-4xl">
          <p className="hs-kicker">Curated surname + given-name ideas</p>
          <h1 className="hs-display mt-2 text-4xl font-bold leading-tight text-hs-ink sm:text-5xl">
            Chinese Name Generator &amp; Writing Practice
          </h1>
          <p className="mt-3 text-lg leading-8 text-hs-muted">
            Enter your English name and pick a style to get three natural-sounding Chinese name ideas with Pinyin and character meanings. Open any suggestion in Tian Zi Ge paper to practise writing it by hand.
          </p>
        </header>

        <ChineseNameTool />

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
            <Link href="/grids/tian-zi-ge" className="underline underline-offset-4 hover:text-hs-seal">
              Download blank Tian Zi Ge PDF →
            </Link>
            <Link href="/stroke-order" className="underline underline-offset-4 hover:text-hs-seal">
              Check stroke order animations →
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
