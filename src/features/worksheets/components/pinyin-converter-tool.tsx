"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";

import { Link } from "@/core/i18n/navigation";

import { convertHanziToPinyin } from "../tools-data";

const SAMPLE_TEXTS = [
  { label: "Greeting", text: "你好，我每天练习写汉字。" },
  { label: "HSK 1", text: "今天上午老师和学生在教室学习中文。" },
  { label: "Travel", text: "明天去机场，记得带好机票和行李。" },
];

type OutputFormat = "tone-marks" | "tone-numbers" | "paired";

export function PinyinConverterTool() {
  const [input, setInput] = useState(SAMPLE_TEXTS[0]!.text);
  const [format, setFormat] = useState<OutputFormat>("tone-marks");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => convertHanziToPinyin(input), [input]);

  const plainOutput = useMemo(() => {
    if (format === "tone-numbers") return result.toneNumbersText;
    if (format === "paired") {
      return result.tokens
        .map((token) => (token.isHanzi && token.matched ? `${token.text}(${token.pinyin})` : token.text))
        .join(" ")
        .replace(/\s+([，。！？,.!?])/g, "$1");
    }
    return result.toneMarksText;
  }, [format, result]);

  const worksheetHref = result.extractedWords.length
    ? `/generator?words=${encodeURIComponent(result.extractedWords.join("\n"))}`
    : "/generator";

  async function copyOutput() {
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(plainOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section aria-labelledby="pinyin-tool-heading" className="mt-4 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-2">
      <div className="hs-card border-hs-line bg-hs-paper p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="pinyin-input" id="pinyin-tool-heading" className="text-sm font-bold text-hs-ink">
            Chinese text (Simplified or Traditional)
          </label>
          <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {SAMPLE_TEXTS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setInput(sample.text)}
                className="min-h-10 shrink-0 rounded border border-hs-line bg-white px-3 py-1.5 text-xs font-semibold text-hs-ink hover:border-hs-seal hover:text-hs-seal"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="pinyin-input"
          value={input}
          onChange={(event) => setInput(event.target.value.slice(0, 600))}
          rows={3}
          placeholder="Paste Chinese characters or a short vocabulary list…"
          className="mt-2.5 w-full rounded border border-hs-line bg-white p-3 text-base leading-7 text-hs-ink outline-none focus:border-hs-link focus:ring-2 focus:ring-hs-link/15 sm:mt-3 sm:min-h-[168px] sm:p-3.5 sm:text-lg sm:leading-8"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-hs-muted">
          <span>{Array.from(input).length} / 600 chars · runs offline</span>
          {input ? (
            <button
              type="button"
              onClick={() => setInput("")}
              className="inline-flex min-h-10 items-center px-2 font-semibold text-hs-link underline hover:text-hs-seal"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div className="hs-card flex flex-col justify-between border-hs-line bg-white p-4 sm:p-6">
        <div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-bold text-hs-ink">Pinyin output</span>
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap" role="group" aria-label="Pinyin format">
              {(
                [
                  ["tone-marks", "Tone marks"],
                  ["tone-numbers", "Numbers"],
                  ["paired", "Ruby"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={format === value}
                  onClick={() => setFormat(value)}
                  className={`min-h-10 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    format === value
                      ? "border-hs-seal bg-hs-seal text-white"
                      : "border-hs-line bg-hs-paper text-hs-ink hover:border-hs-seal"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div
            aria-live="polite"
            className="mt-2.5 min-h-[96px] rounded border border-hs-line bg-hs-paper/60 p-3.5 text-base leading-7 text-hs-ink sm:mt-3 sm:min-h-[156px] sm:p-4 sm:leading-8"
          >
            {!input.trim() ? (
              <span className="text-sm text-hs-muted">Pinyin appears here as you type.</span>
            ) : format === "paired" ? (
              <div className="flex flex-wrap items-end gap-x-2.5 gap-y-3">
                {result.tokens.map((token, idx) =>
                  token.isHanzi ? (
                    <ruby key={idx} className="inline-flex flex-col-reverse items-center text-center">
                      <span className="hs-hanzi-context text-xl font-bold leading-tight">{token.text}</span>
                      <rt className="text-xs font-medium text-hs-muted">
                        {token.matched ? token.pinyin : "?"}
                      </rt>
                    </ruby>
                  ) : (
                    <span key={idx} className="text-lg">{token.text}</span>
                  ),
                )}
              </div>
            ) : (
              <p className="whitespace-pre-wrap break-words font-medium">{plainOutput}</p>
            )}
          </div>

          {result.unmatchedChars.length > 0 ? (
            <p className="mt-3 rounded border border-[#d8c49f] bg-[#fff9ed] px-3 py-2 text-xs leading-5 text-[#5b4726]">
              Not found in the offline vocabulary list: <strong>{result.unmatchedChars.join("、")}</strong>. Check rare characters or proper nouns in a dictionary before printing.
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hs-line pt-4">
          <button
            type="button"
            onClick={copyOutput}
            disabled={!plainOutput.trim()}
            className="hs-secondary-button min-h-11 text-sm"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy Pinyin"}
          </button>
          <Link href={worksheetHref} className="hs-primary-button min-h-11 text-sm">
            Make a Pinyin worksheet PDF <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
