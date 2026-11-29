"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";

import { Link } from "@/core/i18n/navigation";

import type { HskWritingBatch } from "../hsk-writing-groups";

const MAX_SELECTION = 30;

export function HskWritingGroupBrowser({
  shortLabel,
  characters,
  batches,
  curatedStrokeSet,
  zh = false,
}: {
  shortLabel: string;
  characters: string[];
  batches: HskWritingBatch[];
  curatedStrokeSet: string[];
  zh?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const curatedLookup = useMemo(() => new Set(curatedStrokeSet), [curatedStrokeSet]);
  const visibleCharacters = useMemo(
    () => characters.filter((character) => !query || character.includes(query)),
    [characters, query],
  );
  const worksheetHref = `/generator?words=${encodeURIComponent(selected.join("\n"))}`;

  function toggle(character: string) {
    setSelected((current) =>
      current.includes(character)
        ? current.filter((item) => item !== character)
        : current.length >= MAX_SELECTION
          ? current
          : [...current, character],
    );
  }

  function selectFirstBatch() {
    setSelected(visibleCharacters.slice(0, MAX_SELECTION));
  }

  async function copySelected() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(selected.join(""));
      setCopied(true);
    } catch {
      setCopied(false);
    }
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="mt-8 space-y-8">
      <section aria-labelledby="quick-sets-heading" className="hs-card border-hs-line bg-hs-paper p-5 sm:p-6">
        <p className="hs-kicker">{zh ? "分组一键出纸" : "Ready-to-print sets"}</p>
        <h2 id="quick-sets-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
          {zh
            ? `按 30 字分组打开 ${shortLabel} 练习纸`
            : `Open ${shortLabel} in 30-character worksheet sets`}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
          {zh
            ? "点击任意分组即可带着该组汉字进入生成器，自由切换田字格、米字格、拼音和描红模式后导出 A4 或美式信纸 PDF。"
            : "Each button opens the worksheet generator pre-filled with that batch so you can adjust grids, Pinyin, and tracing before printing an A4 or US Letter PDF."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {batches.map((batch) => (
            <Link
              key={batch.index}
              href={batch.worksheetHref}
              className="hs-secondary-button min-h-11 text-sm"
            >
              {zh ? `第 ${batch.index} 组（${batch.start}–${batch.end}）` : batch.label}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="custom-picker-heading">
        <div className="mb-4">
          <p className="hs-kicker">{zh ? "交互式选字表" : "Interactive character list"}</p>
          <h2 id="custom-picker-heading" className="hs-display mt-1 text-2xl font-bold text-hs-ink">
            {zh
              ? `自选 ${shortLabel} 汉字制作专属练习纸`
              : `Select characters for a custom ${shortLabel} worksheet`}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-hs-muted">
            {zh
              ? `最多勾选 ${MAX_SELECTION} 个汉字制作专项练习纸，或单选 1 字查看笔顺动画。`
              : `Click up to ${MAX_SELECTION} characters to build a focused practice sheet, or open any character's stroke-order guide.`}
          </p>
        </div>

        <div className="hs-card border-hs-line bg-hs-paper p-5 sm:p-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <label className="block">
              <span className="text-sm font-bold text-hs-ink">
                {zh ? `在 ${shortLabel} 中查找汉字` : `Find a character in ${shortLabel}`}
              </span>
              <span className="mt-2 flex min-h-12 items-center gap-2 rounded border border-hs-line bg-white px-3 focus-within:border-hs-link focus-within:ring-2 focus-within:ring-hs-link/15">
                <Search className="size-4 shrink-0 text-hs-muted" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value.slice(0, 1))}
                  placeholder={zh ? "输入单个汉字筛选" : "Enter one Chinese character"}
                  className="min-w-0 flex-1 bg-transparent py-3 text-base text-hs-ink outline-none"
                />
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="hs-secondary-button min-h-12"
                onClick={selectFirstBatch}
                disabled={!visibleCharacters.length}
              >
                {zh
                  ? `勾选前 ${Math.min(MAX_SELECTION, visibleCharacters.length)} 字`
                  : `Select first ${Math.min(MAX_SELECTION, visibleCharacters.length)}`}
              </button>
              <button
                type="button"
                className="hs-secondary-button min-h-12"
                onClick={() => setSelected([])}
                disabled={!selected.length}
              >
                {zh ? "清空" : "Clear"}
              </button>
              <button
                type="button"
                className="hs-secondary-button min-h-12"
                onClick={copySelected}
                disabled={!selected.length}
              >
                <Copy className="size-4" aria-hidden="true" />
                {copied ? (zh ? "已复制" : "Copied") : (zh ? "复制已选" : "Copy selected")}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hs-line pt-5">
            <span className="rounded-full border border-hs-line bg-white px-3 py-2 text-sm text-hs-muted">
              {zh ? (
                <>
                  已选 <strong className="text-hs-ink">{selected.length}</strong> 字（上限 {MAX_SELECTION}）
                </>
              ) : (
                <>
                  <strong className="text-hs-ink">{selected.length}</strong> selected (up to {MAX_SELECTION})
                </>
              )}
            </span>
            {selected.length === 1 ? (
              <Link
                href={
                  curatedLookup.has(selected[0]!)
                    ? `/stroke-order/${encodeURIComponent(selected[0]!)}`
                    : `/stroke-order?character=${encodeURIComponent(selected[0]!)}`
                }
                className="text-sm font-semibold text-hs-link underline underline-offset-4 hover:text-hs-seal"
              >
                {zh ? `查看“${selected[0]}”的笔顺动画` : `View stroke order for ${selected[0]}`}
              </Link>
            ) : (
              <span className="text-sm text-hs-muted">
                {zh
                  ? "点击下方汉字加入列表，再一键进入练习纸生成器。"
                  : "Choose characters below, then open the worksheet generator."}
              </span>
            )}
            {selected.length ? (
              <Link href={worksheetHref} className="hs-primary-button ml-auto min-h-12">
                {zh ? `生成练习纸（${selected.length} 字）` : `Create worksheet (${selected.length})`}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {visibleCharacters.map((character) => {
            const checked = selected.includes(character);
            return (
              <button
                key={character}
                type="button"
                onClick={() => toggle(character)}
                aria-pressed={checked}
                aria-label={zh ? `${checked ? "取消选择" : "选择"} ${character}` : `${checked ? "Remove" : "Select"} ${character}`}
                className={`hs-hanzi-context grid size-12 place-items-center rounded border text-2xl font-bold transition-colors ${
                  checked
                    ? "border-hs-seal bg-hs-seal text-white"
                    : "border-hs-line bg-white text-hs-ink hover:border-hs-seal"
                }`}
              >
                {checked ? (
                  <span className="relative">
                    {character}
                    <Check className="absolute -right-3 -top-2 size-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  character
                )}
              </button>
            );
          })}
        </div>
        {!visibleCharacters.length ? (
          <p className="mt-4 text-sm text-hs-muted">
            {zh ? (
              <>
                {shortLabel}中未找到该字，可前往{" "}
                <Link href="/hsk/3-0-writing-characters" className="text-hs-link underline">
                  全部 1,200 个 HSK 3.0 书写字总表
                </Link>{" "}
                查找。
              </>
            ) : (
              <>
                No matching character in {shortLabel}. Try searching the{" "}
                <Link href="/hsk/3-0-writing-characters" className="text-hs-link underline">
                  full 1,200-character HSK 3.0 writing list
                </Link>
                .
              </>
            )}
          </p>
        ) : null}
      </section>
    </div>
  );
}
