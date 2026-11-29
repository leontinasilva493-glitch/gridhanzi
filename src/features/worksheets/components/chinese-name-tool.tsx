"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";

import { Link } from "@/core/i18n/navigation";

import {
  generateChineseNames,
  type NameGender,
  type NameStyle,
} from "../tools-data";

const STYLE_OPTIONS: Array<{ value: NameStyle; label: string; hint: string }> = [
  { value: "classic", label: "Classic & literary", hint: "Books, clarity, thought" },
  { value: "nature", label: "Nature", hint: "Wind, trees, rivers, clouds" },
  { value: "warm", label: "Warm & calm", hint: "Peace, ease, kindness" },
  { value: "strong", label: "Steady & bold", hint: "Resolve, light, action" },
];

export function ChineseNameTool() {
  const [englishName, setEnglishName] = useState("Claire");
  const [gender, setGender] = useState<NameGender>("neutral");
  const [style, setStyle] = useState<NameStyle>("classic");

  const suggestions = useMemo(
    () => generateChineseNames({ englishName, gender, style }),
    [englishName, gender, style],
  );

  return (
    <section aria-labelledby="name-generator-heading" className="mt-4 space-y-4 sm:mt-8 sm:space-y-6">
      <div className="hs-card border-hs-line bg-hs-paper p-4 sm:p-6">
        <h2 id="name-generator-heading" className="hs-display text-lg font-bold text-hs-ink sm:text-2xl">
          Match your name and style
        </h2>
        <div className="mt-3 grid gap-3 sm:mt-4 md:grid-cols-3 md:gap-4">
          <label className="block text-sm font-semibold text-hs-ink">
            Your English name
            <input
              value={englishName}
              onChange={(event) => setEnglishName(event.target.value.slice(0, 40))}
              placeholder="e.g. Alex, Claire, David"
              className="mt-1 h-11 w-full rounded border border-hs-line bg-white px-3 text-base font-normal text-hs-ink outline-none focus:border-hs-link"
            />
          </label>

          <div className="text-sm font-semibold text-hs-ink">
            Tone / gender preference
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {(
                [
                  ["neutral", "Neutral"],
                  ["feminine", "Feminine"],
                  ["masculine", "Masculine"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={gender === value}
                  onClick={() => setGender(value)}
                  className={`min-h-10 rounded border text-xs font-semibold ${
                    gender === value
                      ? "border-hs-seal bg-hs-seal text-white"
                      : "border-hs-line bg-white text-hs-ink hover:border-hs-seal"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-sm font-semibold text-hs-ink">
            Meaning style
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={style === opt.value}
                  onClick={() => setStyle(opt.value)}
                  className={`min-h-10 rounded border px-2.5 py-2 text-left text-xs font-semibold ${
                    style === opt.value
                      ? "border-hs-seal bg-hs-seal text-white"
                      : "border-hs-line bg-white text-hs-ink hover:border-hs-seal"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {suggestions.map((item) => (
          <article key={item.hanzi} className="hs-card flex flex-col justify-between border-hs-line bg-white p-5">
            <div>
              <p className="hs-hanzi-context text-4xl font-bold text-hs-ink">{item.hanzi}</p>
              <p className="mt-1 text-base font-semibold text-hs-link">{item.pinyin}</p>
              <p className="mt-3 text-sm leading-6 text-hs-muted">{item.reason}</p>
              <dl className="mt-3 space-y-1.5 border-t border-hs-line pt-3 text-xs leading-5 text-hs-muted">
                <div>
                  <dt className="inline font-semibold text-hs-ink">Surname {item.surname.hanzi}: </dt>
                  <dd className="inline">{item.surname.note}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-hs-ink">Given name {item.givenName.hanzi}: </dt>
                  <dd className="inline">{item.givenName.meaning}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-5 flex flex-col gap-2 border-t border-hs-line pt-4">
              <Link
                href={`/generator?words=${encodeURIComponent(item.hanzi)}&grid=tian-zi-ge`}
                className="hs-primary-button w-full text-sm"
              >
                Practise writing {item.hanzi} (PDF) <ArrowRight className="size-4" />
              </Link>
              <Link
                href={`/stroke-order?character=${encodeURIComponent(item.givenName.hanzi[0] ?? item.surname.hanzi)}`}
                className="text-center text-xs font-semibold text-hs-link underline hover:text-hs-seal"
              >
                Check stroke order first
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
