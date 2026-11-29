"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Printer } from "lucide-react";

import { Link, useRouter } from "@/core/i18n/navigation";

import type { PaperSize } from "../types";
import {
  buildFlashcardSnapshot,
  flashcardStarterSets,
  parseToolWordsToEntries,
} from "../tools-data";
import { WORKSHEET_STORAGE_KEY } from "./generator-client";

export function FlashcardsTool() {
  const router = useRouter();
  const [title, setTitle] = useState("HSK 1 Essentials");
  const [rawWords, setRawWords] = useState(flashcardStarterSets[0]!.words.join("\n"));
  const [paperSize, setPaperSize] = useState<PaperSize>("a4");
  const [hanziOnly, setHanziOnly] = useState(false);

  const entries = useMemo(() => parseToolWordsToEntries(rawWords), [rawWords]);
  const readyEntries = useMemo(
    () => entries.filter((entry) => /\p{Script=Han}/u.test(entry.hanzi)),
    [entries],
  );

  function openFlashcardPreview() {
    if (!readyEntries.length) return;
    const snapshot = buildFlashcardSnapshot({
      entries: readyEntries,
      title,
      paperSize,
      hanziOnly,
    });
    try {
      sessionStorage.setItem(WORKSHEET_STORAGE_KEY, JSON.stringify(snapshot));
      router.push("/worksheet/preview");
    } catch {
      router.push(`/generator?words=${encodeURIComponent(readyEntries.map((e) => e.hanzi).join("\n"))}`);
    }
  }

  return (
    <section aria-labelledby="flashcard-maker-heading" className="mt-4 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="hs-card border-hs-line bg-hs-paper p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="flashcard-maker-heading" className="hs-display text-lg font-bold text-hs-ink sm:text-2xl">
            1. Enter words or pick a starter set
          </h2>
          <span className="text-xs font-semibold text-hs-muted">
            {readyEntries.length} cards ready
          </span>
        </div>

        <div className="mt-2.5 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:mt-3 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {flashcardStarterSets.map((set) => (
            <button
              key={set.id}
              type="button"
              onClick={() => {
                setTitle(set.label.replace(/\s*\(\d+\)$/, ""));
                setRawWords(set.words.join("\n"));
              }}
              className="min-h-10 shrink-0 rounded border border-hs-line bg-white px-3 py-1.5 text-xs font-semibold text-hs-ink hover:border-hs-seal hover:text-hs-seal"
            >
              {set.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4">
          <label className="block text-sm font-semibold text-hs-ink">
            Deck title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value.slice(0, 60))}
              className="mt-1 h-11 w-full rounded border border-hs-line bg-white px-3 text-sm font-normal text-hs-ink outline-none focus:border-hs-link"
            />
          </label>
          <div className="text-sm font-semibold text-hs-ink">
            Paper size
            <div className="mt-1 flex gap-2">
              {(["a4", "letter"] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={paperSize === size}
                  onClick={() => setPaperSize(size)}
                  className={`h-11 flex-1 rounded border text-sm font-semibold ${
                    paperSize === size
                      ? "border-hs-seal bg-hs-seal text-white"
                      : "border-hs-line bg-white text-hs-ink hover:border-hs-seal"
                  }`}
                >
                  {size === "a4" ? "A4" : "US Letter"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-3 block text-sm font-semibold text-hs-ink sm:mt-4">
          Vocabulary list (one word per line)
          <textarea
            value={rawWords}
            onChange={(event) => setRawWords(event.target.value)}
            rows={4}
            placeholder={"你好\n谢谢\n朋友"}
            className="mt-1 w-full rounded border border-hs-line bg-white p-3 text-base leading-7 text-hs-ink outline-none focus:border-hs-link sm:min-h-[168px]"
          />
        </label>

        <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-hs-ink">
          <input
            type="checkbox"
            checked={hanziOnly}
            onChange={(event) => setHanziOnly(event.target.checked)}
            className="size-4 accent-[#b62822]"
          />
          <span>Hanzi-only front (hide Pinyin and English)</span>
        </label>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-hs-line pt-4 sm:flex-row sm:flex-wrap sm:gap-3">
          <button
            type="button"
            disabled={!readyEntries.length}
            onClick={openFlashcardPreview}
            className="hs-primary-button min-h-11 w-full text-sm sm:w-auto"
          >
            <Printer className="size-4" />
            Preview &amp; Download Flashcards PDF ({readyEntries.length})
          </button>
          <Link
            href={`/generator?words=${encodeURIComponent(readyEntries.map((e) => e.hanzi).join("\n"))}`}
            className="hs-secondary-button min-h-11 w-full text-sm sm:w-auto"
          >
            Edit meanings in generator <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <aside className="hs-card border-hs-line bg-white p-5">
        <p className="hs-kicker">Card preview</p>
        <h2 className="hs-display mt-1 text-xl font-bold text-hs-ink">
          First {Math.min(4, readyEntries.length)} cards
        </h2>
        <p className="mt-1 text-xs leading-5 text-hs-muted">
          Final cut lines and pagination appear in the print preview before you download the PDF.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {readyEntries.slice(0, 4).map((entry) => (
            <div
              key={entry.id}
              className="flex min-h-32 flex-col items-center justify-center rounded border border-dashed border-[#c9bca8] bg-[#fffdf8] p-3 text-center"
            >
              <span className="hs-hanzi-context text-3xl font-bold text-hs-ink">{entry.hanzi}</span>
              {!hanziOnly ? (
                <>
                  <span className="mt-2 text-xs font-semibold text-hs-link">{entry.pinyin || "—"}</span>
                  <span className="mt-0.5 line-clamp-2 text-[11px] text-hs-muted">{entry.english || ""}</span>
                </>
              ) : (
                <span className="mt-2 text-[11px] text-hs-muted">Recall card</span>
              )}
            </div>
          ))}
          {!readyEntries.length ? (
            <p className="col-span-2 py-8 text-center text-sm text-hs-muted">
              Add at least one Chinese word to preview cards.
            </p>
          ) : null}
        </div>
      </aside>
    </section>
  );
}
