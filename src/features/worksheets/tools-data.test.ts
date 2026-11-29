import assert from "node:assert/strict";
import test from "node:test";

import { buildPublicSitemapPaths } from "./seo";
import {
  buildFlashcardSnapshot,
  convertHanziToPinyin,
  dictationStarterSets,
  flashcardStarterSets,
  generateChineseNames,
  parseToolWordsToEntries,
  toneMarksToNumbers,
  toolDirectoryItems,
  toolPagePaths,
} from "./tools-data";

test("toneMarksToNumbers converts toned Pinyin syllables to numeric tones", () => {
  assert.equal(toneMarksToNumbers("nǐ hǎo"), "ni3 hao3");
  assert.equal(toneMarksToNumbers("māma"), "ma1ma");
  assert.equal(toneMarksToNumbers("lǜsè"), "lv4se4");
});

test("convertHanziToPinyin segments Simplified and Traditional text and extracts worksheet words", () => {
  const simplified = convertHanziToPinyin("你好，老师和学生！");
  assert.match(simplified.toneMarksText, /nǐ hǎo/u);
  assert.match(simplified.toneNumbersText, /ni3 hao3/u);
  assert.equal(simplified.unmatchedChars.length, 0);
  assert.ok(simplified.extractedWords.includes("你好"));
  assert.ok(simplified.extractedWords.includes("老师"));

  const traditional = convertHanziToPinyin("老師");
  assert.equal(traditional.unmatchedChars.length, 0);
  assert.match(traditional.toneMarksText, /lǎoshī/u);
});

test("flashcard and dictation starter sets build valid entries and flashcard snapshots", () => {
  assert.ok(flashcardStarterSets.length >= 4);
  assert.ok(dictationStarterSets.length >= 4);

  const entries = parseToolWordsToEntries(flashcardStarterSets[0]!.words.join("\n"));
  assert.equal(entries.length, flashcardStarterSets[0]!.words.length);

  const snapshot = buildFlashcardSnapshot({
    entries,
    title: "HSK 1 Deck",
    paperSize: "letter",
    hanziOnly: true,
  });
  assert.equal(snapshot.settings.output, "flashcards");
  assert.equal(snapshot.settings.paperSize, "letter");
  assert.equal(snapshot.settings.flashcardShowPinyin, false);
  assert.equal(snapshot.settings.flashcardShowEnglish, false);
  assert.equal(snapshot.entries.length, entries.length);
});

test("generateChineseNames returns three distinct, non-duplicate 3-character suggestions", () => {
  const names = generateChineseNames({
    englishName: "Claire",
    gender: "feminine",
    style: "classic",
  });
  assert.equal(names.length, 3);
  assert.equal(new Set(names.map((n) => n.hanzi)).size, 3);
  for (const name of names) {
    assert.equal(Array.from(name.hanzi).length, 3);
    assert.ok(name.pinyin.length > 0);
    assert.ok(name.givenName.meaning.length > 0);
  }
});

test("all five /tools pages are registered once in the public sitemap", () => {
  const sitemapPaths = buildPublicSitemapPaths();
  assert.equal(toolPagePaths.length, 5);
  assert.ok(toolDirectoryItems.length >= 8);
  for (const path of toolPagePaths) {
    assert.equal(sitemapPaths.filter((item) => item === path).length, 1, path);
  }
});
