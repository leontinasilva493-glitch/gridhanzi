import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { GridPaperIndexPage } from "@/features/worksheets/components/grid-paper-index-page";
import { buildPageSeoMetadata } from "@/features/worksheets/seo";

export async function generateMetadata({ params }: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const title = "Chinese Grid Paper PDF (Free Printable A4 & US Letter)";
  const description = "Download free printable Chinese grid paper PDFs in A4 and US Letter. Compare Tian Zi Ge, Mi Zi Ge, and blank square writing paper, or make a custom Hanzi worksheet.";
  const pageSeo = buildPageSeoMetadata(envConfigs.app_url, "/grids", locale, {
    title,
    description,
  });

  return {
    ...pageSeo,
    title,
    description,
    openGraph: { ...pageSeo.openGraph, title, description },
  };
}

export default function Page() {
  return <GridPaperIndexPage />;
}
