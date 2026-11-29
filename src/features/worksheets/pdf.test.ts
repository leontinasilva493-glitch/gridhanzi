import assert from "node:assert/strict";
import test from "node:test";

import * as pdfModule from "./pdf";

import {
  buildWorksheetPdfFilename,
  getPdfCaptureGeometry,
  getPdfCaptureGeometryFromPage,
  getPdfHeaderCropHeight,
  getPdfHeaderCropHeightForPage,
  getPdfPageSize,
  collectPdfCaptureStyles,
  shouldClearPdfHeader,
  shouldRecomposeWorksheetPdfHeader,
} from "./pdf";

test("buildWorksheetPdfFilename creates a safe useful filename", () => {
  assert.equal(
    buildWorksheetPdfFilename("Family / 我的家人", "worksheet"),
    "family-我的家人-worksheet.pdf",
  );
  assert.equal(
    buildWorksheetPdfFilename("Family / 我的家人", "flashcards"),
    "family-我的家人-flashcards.pdf",
  );
  assert.equal(
    buildWorksheetPdfFilename("  ", "worksheet"),
    "chinese-worksheet.pdf",
  );
  assert.equal(
    buildWorksheetPdfFilename("  ", "flashcards"),
    "chinese-flashcards.pdf",
  );
});

test("getPdfPageSize maps worksheet paper settings to PDF dimensions", () => {
  assert.deepEqual(getPdfPageSize("a4"), {
    format: "a4",
    widthMm: 210,
    heightMm: 297,
  });
  assert.deepEqual(getPdfPageSize("letter"), {
    format: "letter",
    widthMm: 215.9,
    heightMm: 279.4,
  });
  assert.deepEqual(getPdfPageSize("tablet"), {
    format: [192, 256],
    widthMm: 192,
    heightMm: 256,
  });
});

test("PDF capture geometry resets every worksheet page to its own origin", () => {
  assert.deepEqual(getPdfCaptureGeometry({ width: 706.4, height: 998.7 }), {
    width: 706,
    height: 999,
    scrollX: 0,
    scrollY: 0,
  });
});

test("PDF capture geometry prefers unscaled layout size from offset dimensions", () => {
  assert.deepEqual(
    getPdfCaptureGeometryFromPage({
      offsetWidth: 794,
      offsetHeight: 1123,
      getBoundingClientRect() {
        return {
          width: 675.2,
          height: 954.6,
        };
      },
    }),
    {
      width: 794,
      height: 1123,
      scrollX: 0,
      scrollY: 0,
    },
  );
});

test("PDF capture geometry falls back to bounding rect when offset size is unavailable", () => {
  assert.deepEqual(
    getPdfCaptureGeometryFromPage({
      offsetWidth: 0,
      offsetHeight: 0,
      getBoundingClientRect() {
        return {
          width: 706.4,
          height: 998.7,
        };
      },
    }),
    {
      width: 706,
      height: 999,
      scrollX: 0,
      scrollY: 0,
    },
  );
});

test("PDF header crop stays above the first worksheet row", () => {
  assert.equal(getPdfHeaderCropHeight(1263), 145);
});

test("PDF header crop uses measured header and first-content boundaries", () => {
  const page = {
    getBoundingClientRect: () => ({ top: 100, height: 1000 }),
    querySelector: (selector: string) => selector === "header"
      ? { getBoundingClientRect: () => ({ top: 100, bottom: 190 }) }
      : { getBoundingClientRect: () => ({ top: 208, bottom: 230 }) },
  };
  assert.equal(getPdfHeaderCropHeightForPage(page, 1000), 90);
});

test("flashcard PDF export skips worksheet header recomposition", () => {
  assert.equal(shouldRecomposeWorksheetPdfHeader("worksheet"), true);
  assert.equal(shouldRecomposeWorksheetPdfHeader("flashcards"), false);
});

test("only the first worksheet PDF page clears the document header crop", () => {
  assert.equal(shouldClearPdfHeader("worksheet", 0), true);
  assert.equal(shouldClearPdfHeader("worksheet", 1), false);
  assert.equal(shouldClearPdfHeader("worksheet", 4), false);
  assert.equal(shouldClearPdfHeader("flashcards", 0), false);
});

test("PDF headers use the loaded Chinese web font with system fallbacks", () => {
  const getPdfHeaderFont = (
    pdfModule as unknown as Record<string, unknown>
  ).getPdfHeaderFont;

  assert.equal(typeof getPdfHeaderFont, "function");
  assert.equal(
    (getPdfHeaderFont as (sizePx: number) => string)(32),
    '500 32px Georgia, "LXGW WenKai GB Medium", "Noto Serif SC", serif',
  );
});

test("PDF export explicitly requests title glyphs before Canvas rendering", async () => {
  const loadPdfHeaderFont = (
    pdfModule as unknown as Record<string, unknown>
  ).loadPdfHeaderFont;
  const calls: Array<{ font: string; text: string }> = [];
  type TestFontSet = {
    load(font: string, text: string): Promise<unknown>;
  };
  const fonts: TestFontSet = {
    async load(font: string, text: string) {
      calls.push({ font, text });
      return [];
    },
  };

  assert.equal(typeof loadPdfHeaderFont, "function");
  await (
    loadPdfHeaderFont as (
      fonts: TestFontSet,
      title: string,
    ) => Promise<void>
  )(fonts, "家庭练习");
  assert.deepEqual(calls, [
    {
      font: '500 32px "LXGW WenKai GB Medium"',
      text: "家庭练习",
    },
  ]);
});

test("PDF export keeps system fallbacks when the web font cannot load", async () => {
  const loadPdfHeaderFont = (
    pdfModule as unknown as Record<string, unknown>
  ).loadPdfHeaderFont as (
    fonts: { load(font: string, text: string): Promise<unknown> },
    title: string,
  ) => Promise<void>;

  await assert.doesNotReject(() =>
    loadPdfHeaderFont(
      {
        async load() {
          throw new Error("font CDN unavailable");
        },
      },
      "家庭练习",
    ),
  );
});

test("collectPdfCaptureStyles copies readable CSSOM rules and links unreadable cross-origin sheets", () => {
  const unreadable = {
    href: "https://cdn.example/font.css",
    get cssRules(): ArrayLike<{ cssText: string }> {
      throw new Error("SecurityError");
    },
  };
  const styles = collectPdfCaptureStyles([
    { href: "https://gridhanzi.org/assets/app.css", cssRules: [{ cssText: ".hs-grid-cell { display: grid; }" }, { cssText: ":root { --ink: #17233a; }" }] },
    // Client navigation can insert rules without a stylesheet link.
    { href: null, cssRules: [{ cssText: ".hs-paper { background: white; }" }] },
    unreadable,
    unreadable,
  ]);

  assert.equal(
    styles.cssText,
    ".hs-grid-cell { display: grid; }\n:root { --ink: #17233a; }\n.hs-paper { background: white; }",
  );
  assert.deepEqual(styles.externalHrefs, ["https://cdn.example/font.css"]);
});

test("PDF capture no longer inlines every computed style property", () => {
  assert.equal("preparePdfCaptureClone" in pdfModule, false);
});

test("getPdfCaptureScale caps Safari and mobile browsers at 1.5 while keeping desktop Chrome crisp", () => {
  assert.equal(
    pdfModule.getPdfCaptureScale(2, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"),
    2,
  );
  assert.equal(
    pdfModule.getPdfCaptureScale(2, "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15"),
    1.5,
  );
  assert.equal(
    pdfModule.getPdfCaptureScale(3, "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
    1.5,
  );
  assert.equal(
    pdfModule.getPdfCaptureScale(2.5, "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36"),
    1.5,
  );
  assert.equal(pdfModule.getPdfCaptureScale(1, "Mozilla/5.0 (Macintosh) Safari/605.1.15"), 1);
});
