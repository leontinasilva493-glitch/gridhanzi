import type { Metadata } from "next";

import { envConfigs } from "@/config";
import { ToolsHubPage } from "@/features/worksheets/components/tools-hub-page";
import { buildPageSeoMetadata } from "@/features/worksheets/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const title = "Free Chinese Learning Tools – Pinyin, HSK & PDFs";
  const description =
    "Free browser tools for Chinese learners and teachers: Hanzi to Pinyin converter, printable flashcards, Tingxie dictation, stroke order, HSK checker, and PDF worksheets.";
  const seo = buildPageSeoMetadata(envConfigs.app_url, "/tools", locale, {
    title,
    description,
  });

  return {
    ...seo,
    title,
    description,
    openGraph: { ...seo.openGraph, title, description },
  };
}

export default function Page() {
  return <ToolsHubPage />;
}
