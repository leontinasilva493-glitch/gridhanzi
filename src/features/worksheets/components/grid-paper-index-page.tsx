
import { UiText } from "./ui-text";
import { ArrowRight, FileText } from "lucide-react";

import { Link } from "@/core/i18n/navigation";
import { envConfigs } from "@/config";

import { gridPaperPages } from "../grid-pages";
import { GridPaperDownloads } from "./grid-paper-downloads";
import { GridPaperPreview } from "./grid-paper-preview";
import { PublicPageShell } from "./site-shell";
import { StructuredData } from "./structured-data";

export function GridPaperIndexPage() {
  const siteUrl = envConfigs.app_url.replace(/\/$/, "");

  return (
    <PublicPageShell active="grids">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Printable Chinese grid paper",
            url: `${siteUrl}/grids`,
            itemListElement: gridPaperPages.map((page, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: page.h1,
              url: `${siteUrl}/grids/${page.slug}`,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "What is Chinese grid paper?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Chinese grid paper gives each Hanzi a square writing area with optional cross and diagonal guide lines for proportion and stroke direction.",
                },
              },
              {
                "@type": "Question",
                name: "What is the difference between Tian Zi Ge and Mi Zi Ge?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tian Zi Ge uses horizontal and vertical guides. Mi Zi Ge adds two diagonal guides to form a 米 shape.",
                },
              },
              {
                "@type": "Question",
                name: "How do I print the grid paper?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Open a template, choose its A4 or US Letter PDF, and print it from your browser or PDF viewer at the intended paper size.",
                },
              },
            ],
          },
        ]}
      />

      <main className="hs-container pt-6">
        <div className="text-sm text-[#617084]">
          <Link href="/" className="hover:text-[#b62822]"><UiText>{"Home"}</UiText></Link>
          <span className="px-2">/</span>
          <span aria-current="page"><UiText>{"Printable Grids"}</UiText></span>
        </div>
        <header className="mt-3 max-w-4xl">
          <p className="hs-kicker"><UiText>{"Printable Hanzi practice"}</UiText></p>
          <h1 className="hs-display mt-3 text-4xl font-bold sm:text-5xl"><UiText>{"Chinese Grid Paper PDF — Free Printable A4 & US Letter"}</UiText></h1>
          <p className="mt-4 text-lg leading-8 text-[#566276]"><UiText>{"Download free printable Chinese writing grid paper PDFs with no sign-up. Compare Tian Zi Ge (cross guides), Mi Zi Ge (cross + diagonal guides), and blank square paper in A4 or US Letter."}</UiText></p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5" aria-label="Quick PDF downloads">
            <a href="/downloads/tian-zi-ge-grid-paper.pdf" download className="hs-primary-button text-sm">
              Tian Zi Ge PDF (A4)
            </a>
            <a href="/downloads/tian-zi-ge-grid-paper-letter.pdf" download className="hs-secondary-button text-sm">
              Tian Zi Ge (US Letter)
            </a>
            <a href="/downloads/mi-zi-ge-grid-paper.pdf" download className="hs-secondary-button text-sm">
              Mi Zi Ge PDF (A4)
            </a>
            <a href="/downloads/blank-chinese-writing-practice-paper.pdf" download className="hs-secondary-button text-sm">
              Blank Square PDF (A4)
            </a>
          </div>
          <Link href="/templates" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#24466e] hover:text-[#b62822]">
            Browse filled Chinese writing worksheets <ArrowRight className="size-4" />
          </Link>
        </header>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {gridPaperPages.map((page) => (
            <article key={page.slug} className="overflow-hidden rounded border border-[#ded7ca] bg-[#fffefa] shadow-[0_12px_34px_rgba(23,41,66,0.07)]">
              <Link
                href={`/grids/${page.slug}`}
                className="block border-b border-[#e2d8ca] bg-[radial-gradient(circle_at_top_left,#fff8e8_0,#f2e9da_52%,#e8ddcb_100%)] p-4 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#24466e]"
              >
                <GridPaperPreview page={page} />
              </Link>
              <div className="p-5">
                <p className="hs-kicker">{page.eyebrow}</p>
                <h2 className="hs-display mt-2 text-2xl font-bold">{page.slug === "blank" ? "Blank Chinese Writing Paper" : page.eyebrow.split(" /")[0]}</h2>
                <p className="mt-3 text-sm leading-6 text-[#5b687a]">{page.description}</p>
                <div className="mt-5 grid gap-2">
                  <Link href={`/grids/${page.slug}`} className="hs-primary-button w-full"><UiText>{"View printable page"}</UiText><ArrowRight className="size-4" />
                  </Link>
                  <GridPaperDownloads pdfHref={page.pdfHref} slug={page.slug} />
                  <Link href={page.generatorHref} className="inline-flex items-center justify-center gap-2 py-2 text-sm font-bold text-[#24466e]">
                    <FileText className="size-4" /><UiText>{page.slug === "blank" ? "Make a custom worksheet" : "Customise this grid"}</UiText></Link>
                </div>
              </div>
            </article>
          ))}
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded border border-[#d8c49f] bg-[#fff9ed] p-5">
          <p className="max-w-2xl text-sm leading-6 text-[#4e5d70]"><UiText>{"Need characters, Pinyin, or tracing guidance printed inside the grid? Build a sheet from your own words."}</UiText></p>
          <Link href="/generator" className="hs-secondary-button"><UiText>{"Make a custom Chinese writing grid"}</UiText> <ArrowRight className="size-4" /></Link>
        </div>

        <section className="hs-card mt-8 p-6 sm:p-8" aria-labelledby="grid-comparison-heading">
          <p className="hs-kicker"><UiText>{"Grid comparison"}</UiText></p>
          <h2 id="grid-comparison-heading" className="hs-display mt-2 text-2xl font-bold">
            <UiText>{"Tian Zi Ge vs. Mi Zi Ge vs. Blank Square Paper"}</UiText>
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#5f6d80]">
            Choose the right Chinese writing grid for your level, then download A4 or US Letter PDFs directly.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ded7ca] text-[#172942]">
                  <th className="py-2.5 pr-4 font-bold">Grid Type</th>
                  <th className="py-2.5 pr-4 font-bold">Guide Lines</th>
                  <th className="py-2.5 pr-4 font-bold">Best For</th>
                  <th className="py-2.5 font-bold">Printable Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9e2d6] text-[#4e5d70]">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#172942]">Tian Zi Ge (田字格)</td>
                  <td className="py-3 pr-4">Horizontal + vertical centre cross</td>
                  <td className="py-3 pr-4">Beginners, kids, HSK 1–3 everyday handwriting balance</td>
                  <td className="py-3">
                    <Link href="/grids/tian-zi-ge" className="font-semibold text-[#24466e] underline underline-offset-4 hover:text-[#b62822]">
                      Tian Zi Ge PDF
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#172942]">Mi Zi Ge (米字格)</td>
                  <td className="py-3 pr-4">Centre cross + two diagonal lines</td>
                  <td className="py-3 pr-4">Stroke slant, calligraphy, complex multi-radical Hanzi</td>
                  <td className="py-3">
                    <Link href="/grids/mi-zi-ge" className="font-semibold text-[#24466e] underline underline-offset-4 hover:text-[#b62822]">
                      Mi Zi Ge PDF
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#172942]">Blank Square Paper (方格纸)</td>
                  <td className="py-3 pr-4">Plain square outline, no inner guides</td>
                  <td className="py-3 pr-4">Dictation, composition, intermediate &amp; HSK 4–9 recall</td>
                  <td className="py-3">
                    <Link href="/grids/blank" className="font-semibold text-[#24466e] underline underline-offset-4 hover:text-[#b62822]">
                      Blank Grid PDF
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="hs-card mt-8 p-6 sm:p-8">
          <h2 className="hs-display text-2xl font-bold"><UiText>{"Frequently asked questions"}</UiText></h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <h3 className="font-bold">What is Chinese grid paper?</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f6d80]">It is writing paper with a square space for each Chinese character and optional guides for centre, proportion, and stroke direction.</p>
            </div>
            <div>
              <h3 className="font-bold">Tian Zi Ge vs Mi Zi Ge?</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f6d80]">Tian Zi Ge uses a cross. Mi Zi Ge adds diagonal guides for extra visual support.</p>
            </div>
            <div>
              <h3 className="font-bold">How do I print?</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f6d80]">Open a page, choose its A4 or US Letter PDF, and print from your browser or PDF viewer.</p>
            </div>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
