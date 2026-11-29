"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Eye, EyeOff, RotateCcw, Volume2 } from "lucide-react";

import { Link } from "@/core/i18n/navigation";

import { dictationStarterSets, parseToolWordsToEntries } from "../tools-data";

export function DictationTool() {
  const [rawWords, setRawWords] = useState(dictationStarterSets[0]!.words.join("\n"));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");

  const entries = useMemo(() => {
    const parsed = parseToolWordsToEntries(rawWords);
    return parsed.filter((entry) => /\p{Script=Han}/u.test(entry.hanzi));
  }, [rawWords]);

  const safeIndex = entries.length ? Math.min(currentIndex, entries.length - 1) : 0;
  const current = entries[safeIndex];

  function speakWord(text: string) {
    setSpeechNotice("");
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice("This browser does not support built-in speech playback. Use the Pinyin/English cue or print the recall sheet below.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.rate = slowMode ? 0.72 : 0.95;
      utterance.onerror = () => {
        setSpeechNotice("No Chinese voice was found on this device. You can still self-test with the Pinyin and English cues.");
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeechNotice("Speech playback could not start on this browser.");
    }
  }

  function step(delta: number) {
    if (!entries.length) return;
    setRevealed(false);
    setCurrentIndex((prev) => (prev + delta + entries.length) % entries.length);
  }

  const quizSheetHref = entries.length
    ? `/generator?words=${encodeURIComponent(entries.map((e) => e.hanzi).join("\n"))}&mode=quiz`
    : "/generator?mode=quiz";

  return (
    <section aria-labelledby="dictation-drill-heading" className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="hs-card border-hs-line bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="hs-kicker" id="dictation-drill-heading">
            Item {entries.length ? safeIndex + 1 : 0} of {entries.length}
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-hs-muted">
            <input
              type="checkbox"
              checked={slowMode}
              onChange={(event) => setSlowMode(event.target.checked)}
              className="size-4 accent-[#b62822]"
            />
            Slower speech (0.72x)
          </label>
        </div>

        {current ? (
          <div className="mt-5 rounded border border-hs-line bg-hs-paper p-6 text-center">
            <p className="text-sm font-semibold text-hs-muted">
              {current.english ? `Meaning cue: ${current.english}` : "Listen and write the characters on paper"}
            </p>
            <div className="my-5 flex min-h-24 flex-col items-center justify-center">
              {revealed ? (
                <>
                  <p className="hs-hanzi-context text-5xl font-bold text-hs-ink">{current.hanzi}</p>
                  {current.pinyin ? (
                    <p className="mt-2 text-lg font-semibold text-hs-link">{current.pinyin}</p>
                  ) : null}
                </>
              ) : (
                <p className="text-base text-hs-muted">
                  Write the characters on paper, then reveal to check your strokes.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => speakWord(current.hanzi)}
                className="hs-primary-button min-h-11 text-sm"
              >
                <Volume2 className="size-4" />
                Play Mandarin audio
              </button>
              <button
                type="button"
                onClick={() => setRevealed((r) => !r)}
                className="hs-secondary-button min-h-11 text-sm"
              >
                {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {revealed ? "Hide answer" : "Reveal Hanzi"}
              </button>
            </div>

            {speechNotice ? (
              <p role="status" className="mt-4 text-xs leading-5 text-[#7a3b1e]">
                {speechNotice}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="mt-6 text-sm text-hs-muted">Add Chinese words on the right to start a dictation set.</p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => step(-1)} disabled={entries.length < 2} className="hs-secondary-button text-sm">
              Previous
            </button>
            <button type="button" onClick={() => step(1)} disabled={entries.length < 2} className="hs-secondary-button text-sm">
              Next word
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentIndex(0);
                setRevealed(false);
              }}
              className="hs-secondary-button text-sm"
              aria-label="Restart list"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
          <Link href={quizSheetHref} className="hs-primary-button text-sm">
            Print Tingxie (Recall) PDF <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <aside className="hs-card border-hs-line bg-hs-paper p-5">
        <h2 className="hs-display text-xl font-bold text-hs-ink">Dictation word list</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {dictationStarterSets.map((set) => (
            <button
              key={set.id}
              type="button"
              onClick={() => {
                setRawWords(set.words.join("\n"));
                setCurrentIndex(0);
                setRevealed(false);
              }}
              className="rounded border border-hs-line bg-white px-2.5 py-1 text-xs font-semibold text-hs-ink hover:border-hs-seal hover:text-hs-seal"
            >
              {set.label}
            </button>
          ))}
        </div>
        <textarea
          value={rawWords}
          onChange={(event) => {
            setRawWords(event.target.value);
            setCurrentIndex(0);
            setRevealed(false);
          }}
          rows={9}
          aria-label="Dictation words"
          className="mt-3 w-full rounded border border-hs-line bg-white p-3 text-base leading-7 text-hs-ink outline-none focus:border-hs-link"
        />
        <p className="mt-2 text-xs leading-5 text-hs-muted">
          Audio uses your browser&apos;s installed Mandarin voice (`zh-CN`). For a paper test, click Print Tingxie PDF to generate blank recall boxes with cues.
        </p>
      </aside>
    </section>
  );
}
