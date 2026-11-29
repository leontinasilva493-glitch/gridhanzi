"use client";

import { classroomEditorHref } from "../classroom-example";
import { trackWorksheetEvent } from "../analytics";
import { UiText } from "./ui-text";
import { RepeatFillControl } from "./repeat-fill-control";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  GripVertical,
  LoaderCircle,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Link, useRouter } from "@/core/i18n/navigation";
import { cn } from "@/lib/utils";

import {
  createWorksheetDraft,
  isSameWorksheetSnapshot,
  parseWorksheetDraft,
  WORKSHEET_DRAFT_STORAGE_KEY,
  type WorksheetDraftEnvelope,
} from "../draft";
import { createWorksheetEntryId } from "../ids";
import { localize } from "../i18n";
import { normalizeWorksheetSnapshot } from "../snapshot";
import { missingWorksheetFields, reviewWorksheetEntries, WORKSHEET_EDITOR_SESSION_KEY } from "../review";
import {
  getCompatiblePaperSize,
  getWorksheetProfilePreset,
  worksheetProfilePresets,
} from "../profiles";
import {
  defaultWorksheetSettings,
  type CharacterStandard,
  type GridStyle,
  type PaperSize,
  type PracticeStrength,
  type StrokeOrderMode,
  type WorksheetEntry,
  type WorksheetDifficulty,
  type WorksheetMode,
  type WorksheetOutput,
  type WorksheetProfile,
  type WorksheetSettings,
  type WorksheetSnapshot,
} from "../types";
import type { HskLevel, HskSystem } from "../hsk";
import { HskPicker } from "./hsk-picker";
import { cardsToEntries, GACHA_HANDOFF_KEY } from "../gacha";
import { PublicPageShell } from "./site-shell";
import { WorksheetRenderer } from "./worksheet-renderer";

export const WORKSHEET_STORAGE_KEY = "gridhanzi:worksheet:v1";
export const LEGACY_WORKSHEET_STORAGE_KEY = "hanzisheets:worksheet:v1";

export function GeneratorClient(props: Parameters<typeof GeneratorEditor>[0]) {
  const locale = useLocale();
  const t = (english: string, chinese: string) => localize(locale, english, chinese);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (mounted) return <GeneratorEditor {...props} />;

  // Keep the public introduction and useful links in the HTML. The stateful
  // editor (including two responsive row layouts and SVG preview) runs once,
  // in the browser, rather than also consuming the Worker's request CPU budget.
  return (
    <PublicPageShell>
      <main className="hs-container pb-28 pt-6">
        <div className="flex items-center gap-2 text-sm text-[#617084]">
          <Link href="/" className="hover:text-[#b62822]">{t("Home", "首页")}</Link>
          <span>/</span>
          <span>{props.breadcrumbLabel ?? t("Generator", "字帖生成器")}</span>
        </div>
        <h1 className="hs-display mt-4 text-4xl font-bold sm:text-5xl">
          {props.pageTitle ?? t("Chinese Worksheet Generator", "中文汉字字帖生成器")}
        </h1>
        <p className="mt-2 text-[#566276]">
          {props.pageDescription ?? t("Review your vocabulary, choose a practice style, and print.", "检查词汇，选择练习方式，然后下载或打印。")}
        </p>
        <div className="hs-card mt-6 min-h-96 p-6" role="status" aria-busy="true" data-editor-placeholder>
          {t("Preparing your worksheet editor…", "正在准备字帖编辑器…")}
          <noscript>{t("Enable JavaScript to edit, preview, and download your worksheet.", "请启用 JavaScript，以编辑、预览和下载字帖。")}</noscript>
        </div>
        <GeneratorSupportSections showEnglishPracticeLink={props.showEnglishPracticeLink !== false} />
      </main>
    </PublicPageShell>
  );
}

function GeneratorEditor({
  initialEntries,
  initialMode,
  initialProfile = "kids",
  initialGrid,
  initialDifficulty = "beginner",
  initialCharacterStandard = "simplified",
  autoEnrich = false,
  pageTitle,
  pageDescription,
  breadcrumbLabel,
  templateTitle,
  templateChineseTitle,
  showEnglishPracticeLink = true,
  initialHskSystem,
  initialHskLevel,
  hasInitialHskSelection = false,
}: {
  initialEntries: WorksheetEntry[];
  initialMode?: WorksheetMode;
  initialProfile?: WorksheetProfile;
  initialGrid?: GridStyle;
  initialDifficulty?: WorksheetDifficulty;
  initialCharacterStandard?: CharacterStandard;
  autoEnrich?: boolean;
  pageTitle?: string;
  pageDescription?: string;
  breadcrumbLabel?: string;
  templateTitle?: string;
  templateChineseTitle?: string;
  showEnglishPracticeLink?: boolean;
  initialHskSystem?: HskSystem;
  initialHskLevel?: HskLevel;
  hasInitialHskSelection?: boolean;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = (english: string, chinese: string) => localize(locale, english, chinese);
  const hasTemplate = Boolean(templateTitle && templateChineseTitle);
  const initialProfilePreset = getWorksheetProfilePreset(initialProfile);
  const [entries, setEntries] = useState(initialEntries);
  const [settings, setSettings] = useState<WorksheetSettings>({
    ...defaultWorksheetSettings,
    characterStandard: initialCharacterStandard,
    profile: initialProfile,
    cellSize: initialProfilePreset.size.default,
    grid: initialGrid ?? initialProfilePreset.defaultGrid,
    paperSize: initialProfilePreset.pageFormats[0] ?? "a4",
    mode: initialMode ?? defaultWorksheetSettings.mode,
    difficulty: initialDifficulty,
    title: hasTemplate
      ? `${templateTitle} · ${templateChineseTitle}`
      : t("My Chinese Worksheet", "我的汉字字帖"),
    date: "",
  });
  const exportDialog = useRef<HTMLDialogElement>(null);
  const [previewPageCount, setPreviewPageCount] = useState(0);
  const [resumeError, setResumeError] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const enrichmentController = useRef<AbortController | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const conversionPending = useRef(false);
  const [pendingDraft, setPendingDraft] =
    useState<WorksheetDraftEnvelope | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const [message, setMessage] = useState(
    autoEnrich
      ? t("Filling in Hanzi and Pinyin…", "正在补全汉字和拼音…")
      : hasTemplate
        ? t(`${templateTitle} words loaded`, `已载入 ${templateTitle} 词表`)
        : t("Words loaded", "已载入词汇"),
  );
  const autoEnrichStarted = useRef(false);
  const newRowFocusRequested = useRef(false);

  useEffect(() => () => {
    enrichmentController.current?.abort();
    enrichmentController.current = null;
  }, []);

  function focusMissingField(index: number, missing: string[]) {
    exportDialog.current?.close();
    const field = missing[0] === "hanzi" ? "Chinese" : missing[0] === "pinyin" ? "Pinyin" : "English";
    const target = Array.from(document.querySelectorAll<HTMLInputElement>(`input[aria-label="${field} row ${index + 1}"]`))
      .find((input) => input.getClientRects().length > 0);
    target?.scrollIntoView({ block: "center", behavior: "smooth" });
    target?.focus({ preventScroll: true });
  }

  const review = useMemo(() => reviewWorksheetEntries(entries, settings), [entries, settings]);
  const deferredPreviewEntries = useDeferredValue(review.ready);
  const deferredPreviewSettings = useDeferredValue(settings);
  const compactPreview = useMemo(
    () => (
      <WorksheetRenderer
        entries={deferredPreviewEntries}
        settings={deferredPreviewSettings}
        onPageCountChange={setPreviewPageCount}
        compact
      />
    ),
    [deferredPreviewEntries, deferredPreviewSettings],
  );
  const completed = review.ready.length;
  const editorTracked = useRef(false);
  useEffect(() => {
    if (!draftReady || editorTracked.current) return;
    editorTracked.current = true;
    trackWorksheetEvent("worksheet_editor_open", settings, entries.length);
  }, [draftReady, settings, entries.length]);
  const currentSnapshot = useMemo<WorksheetSnapshot>(
    () => ({ version: 3, entries, settings }),
    [entries, settings],
  );
  const isDigitalPdf =
    settings.output === "worksheet" && settings.paperSize === "tablet";

  useEffect(() => {
    if (!draftReady || pendingDraft || resumeError) return;
    const focusHelpTarget = () => {
      const id = window.location.hash.slice(1);
      if (!["review-words", "worksheet-settings", "worksheet-cell-size", "worksheet-pinyin", "worksheet-strokes"].includes(id)) return;
      const target = document.getElementById(id);
      target?.scrollIntoView({ block: "center" });
      target?.focus({ preventScroll: true });
    };
    focusHelpTarget();
    window.addEventListener("hashchange", focusHelpTarget);
    return () => window.removeEventListener("hashchange", focusHelpTarget);
  }, [draftReady, pendingDraft, resumeError]);

  function updateEntry(id: string, field: keyof WorksheetEntry, value: string) {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              [field]: value,
              status:
                (field === "hanzi" ? value : entry.hanzi) &&
                (field === "pinyin" ? value : entry.pinyin) &&
                (field === "english" ? value : entry.english)
                  ? "complete"
                  : "needs-review",
            }
          : entry,
      ),
    );
  }

  function moveEntry(index: number, direction: -1 | 1) {
    setEntries((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      if (!item) return current;
      next.splice(target, 0, item);
      return next;
    });
  }

  async function enrichEntries() {
    if (enrichmentController.current) return;
    const controller = new AbortController();
    enrichmentController.current = controller;
    const timer = setTimeout(() => controller.abort("timeout"), 20_000);
    setIsEnriching(true);
    setMessage(t("Filling in Hanzi and Pinyin…", "正在补全汉字和拼音…"));
    const requestEntries = entries.map((entry) => ({
      id: entry.id,
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      english: entry.english,
    }));
    try {
      const values = entries.map((entry) => entry.hanzi || entry.english);
      const response = await fetch("/api/worksheet/enrich", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          values,
          difficulty: settings.difficulty,
          characterStandard: settings.characterStandard,
        }),
      });
      const payload = (await response.json()) as {
        entries?: WorksheetEntry[];
        source?: string;
        fallbackReason?: string;
        error?: string;
      };
      if (controller.signal.aborted) throw new Error("Auto-fill cancelled.");
      if (!response.ok || !payload.entries) {
        throw new Error(
          response.status === 429
            ? t(
                "Please wait a moment, then try again.",
                "操作太快了，请稍后再试。",
              )
            : payload.error ||
                t("Could not fill in this list.", "暂时无法补全这个词表。"),
        );
      }
      const incomingById = new Map(
        (payload.entries ?? []).map((entry, index) => [requestEntries[index]?.id, entry]),
      );
      const responseFilledCount = requestEntries.reduce((count, before, index) => {
        const incoming = payload.entries?.[index];
        return count + (incoming && (
          (!before.hanzi && incoming.hanzi) || (!before.pinyin && incoming.pinyin) || (!before.english && incoming.english)
        ) ? 1 : 0);
      }, 0);
      setEntries((current) => current.map((before) => {
        const request = requestEntries.find((entry) => entry.id === before.id);
        const incoming = incomingById.get(before.id);
        if (!request || !incoming) return before;
        // Preserve Hanzi edits made while the request was in flight. Other
        // fields are merged only while still empty, so a user's own meaning
        // or Pinyin always wins.
        if (before.hanzi !== request.hanzi) return before;
        const next = {
          ...before,
          hanzi: before.hanzi || incoming.hanzi,
          pinyin: before.pinyin || incoming.pinyin,
          english: before.english || incoming.english,
        };
        return { ...next, status: next.hanzi && next.pinyin && next.english ? "complete" as const : "needs-review" as const };
      }));
      setMessage(
        responseFilledCount === 0
          ? t("No supported matches were found. Your existing rows were kept; add missing fields manually.", "没有找到可识别的匹配项。已有内容已保留，请手动补填缺失字段。")
          : payload.source === "gemini"
          ? t(
              "Words filled in. Check the results.",
              "内容已补全，请检查结果。",
            )
          : t(
              "We filled the words we know. Check any blank rows.",
              "已补全可识别的词，请检查空白项。",
            ),
      );
    } catch (error) {
      if (enrichmentController.current !== controller) return;
      setMessage(
        controller.signal.aborted
          ? controller.signal.reason === "timeout"
            ? t("Auto-fill took too long. Your words were kept. Edit missing fields yourself or retry; ready rows can still be previewed.", "自动补全等待过久，词表已保留。可手动补填或重试，也可继续预览已完成的词条。")
            : t("Auto-fill stopped. Your words were kept. You can edit them or continue to preview.", "已停止自动补全，词表已保留。可继续编辑或打开预览。")
          : error instanceof Error
          ? error.message
          : t("Could not fill in this list.", "暂时无法补全这个词表。"),
      );
    } finally {
      clearTimeout(timer);
      if (enrichmentController.current === controller) {
        enrichmentController.current = null;
        setIsEnriching(false);
      }
    }
  }

  useEffect(() => {
    if (!autoEnrich || autoEnrichStarted.current || new URLSearchParams(window.location.search).has("resume")) return;
    autoEnrichStarted.current = true;
    void enrichEntries();
    // Run exactly once for the homepage handoff.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoEnrich]);

  useEffect(() => {
    // Keep SSR deterministic, then use the same local date for the editor and
    // its initial draft comparison so an unchanged draft does not prompt itself.
    const date = new Intl.DateTimeFormat("en-US", {
      month: "short", day: "numeric", year: "numeric",
    }).format(new Date());
    setSettings((current) => current.date ? current : { ...current, date });
    try {
      let incomingEntries = currentSnapshot.entries;
      if (window.location.hash === "#gacha") {
        const raw = sessionStorage.getItem(GACHA_HANDOFF_KEY);
        const incoming = raw ? cardsToEntries(JSON.parse(raw)) : [];
        if (!incoming.length) {
          setEntries([]);
          setResumeError(true);
          setMessage(t("Could not load your selected characters. Return to Hanzi Gacha and try again.", "无法载入所选汉字，请返回汉字扭蛋重试。"));
          return;
        }
        incomingEntries = incoming;
        setEntries(incoming);
        setMessage(t("Your Hanzi Gacha characters are ready to edit.", "已载入扭蛋选字，可继续编辑。"));
      }
      const initialSnapshot = { ...currentSnapshot, entries: incomingEntries, settings: { ...currentSnapshot.settings, date } };
      if (new URLSearchParams(window.location.search).get("resume") === "1") {
        const saved = sessionStorage.getItem(WORKSHEET_EDITOR_SESSION_KEY);
        if (!saved) throw new Error("Missing editor session");
        const restored = normalizeWorksheetSnapshot(JSON.parse(saved));
        if (!restored.entries.length) throw new Error("Empty editor session");
        const preview = sessionStorage.getItem(WORKSHEET_STORAGE_KEY);
        const previewSettings = preview ? normalizeWorksheetSnapshot(JSON.parse(preview)).settings : restored.settings;
        setEntries(restored.entries);
        setSettings(previewSettings);
        setMessage(t("Back to your worksheet. All rows have been kept.", "已返回当前字帖，所有词条均已保留。"));
        return;
      }
      let savedDraft: string | null = null;
      try { savedDraft = localStorage.getItem(WORKSHEET_DRAFT_STORAGE_KEY); } catch { /* Editing works without persistent storage. */ }
      const draft = parseWorksheetDraft(savedDraft);
      if (draft && !isSameWorksheetSnapshot(draft.snapshot, initialSnapshot)) {
        setPendingDraft(draft);
      } else if (draft) {
        setDraftSavedAt(draft.savedAt);
      }
    } catch {
      setDraftSavedAt(null);
      if (new URLSearchParams(window.location.search).has("resume") || window.location.hash === "#gacha") {
        setEntries([]);
        setResumeError(true);
        setMessage(t("Your editing session could not be restored. Please reopen your saved draft or paste your list again.", "无法恢复本次编辑，请重新打开保存的草稿或粘贴词表。"));
      }
    } finally {
      setDraftReady(true);
    }
    // Compare against the worksheet supplied by this page, once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!draftReady || pendingDraft || resumeError) return;
    const timer = window.setTimeout(() => {
      try {
        const draft = createWorksheetDraft(currentSnapshot);
        localStorage.setItem(
          WORKSHEET_DRAFT_STORAGE_KEY,
          JSON.stringify(draft),
        );
        setDraftSavedAt(draft.savedAt);
      } catch {
        setDraftSavedAt(null);
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [currentSnapshot, draftReady, pendingDraft, resumeError]);

  useEffect(() => {
    if (!newRowFocusRequested.current) return;
    newRowFocusRequested.current = false;
    const input = Array.from(document.querySelectorAll<HTMLInputElement>(
      `input[aria-label="Chinese row ${entries.length}"]`,
    )).find((candidate) => candidate.getClientRects().length > 0);
    input?.scrollIntoView({ block: "center", behavior: "smooth" });
    input?.focus({ preventScroll: true });
  }, [entries.length]);

  function restoreDraft() {
    if (!pendingDraft) return;
    setEntries(pendingDraft.snapshot.entries);
    setSettings(pendingDraft.snapshot.settings);
    setDraftSavedAt(pendingDraft.savedAt);
    setPendingDraft(null);
    setMessage(t("Worksheet restored from this device.", "已恢复此设备上的字帖草稿。"));
  }

  function discardDraft() {
    try {
      localStorage.removeItem(WORKSHEET_DRAFT_STORAGE_KEY);
    } catch {
      setMessage(t("Could not remove the saved draft. Your current worksheet is unchanged.", "无法移除保存的草稿，当前字帖未受影响。"));
      return;
    }
    setPendingDraft(null);
    setDraftSavedAt(null);
    setMessage(t("Saved draft discarded.", "已放弃保存的草稿。"));
  }

  function clearSavedDraft() {
    try {
      localStorage.removeItem(WORKSHEET_DRAFT_STORAGE_KEY);
    } catch {
      setMessage(t("Could not remove the saved draft. Your current worksheet is unchanged.", "无法移除保存的草稿，当前字帖未受影响。"));
      return;
    }
    setDraftSavedAt(null);
    setMessage(t("Local draft cleared.", "本地草稿已清除。"));
  }

  function addHskEntries(nextEntries: WorksheetEntry[]) {
    let addedCount = 0;
    let skippedCount = 0;

    setEntries((current) => {
      const existingHanzi = new Set(
        current
          .map((entry) => entry.hanzi.trim())
          .filter((value) => value.length > 0),
      );
      const acceptedEntries: WorksheetEntry[] = [];

      for (const entry of nextEntries) {
        const normalizedHanzi = entry.hanzi.trim();
        if (!normalizedHanzi || existingHanzi.has(normalizedHanzi)) {
          skippedCount += 1;
          continue;
        }

        existingHanzi.add(normalizedHanzi);
        acceptedEntries.push({
          ...entry,
          id: createWorksheetEntryId(),
          status: "complete",
        });
      }

      addedCount = acceptedEntries.length;
      return acceptedEntries.length > 0
        ? [...current, ...acceptedEntries]
        : current;
    });

    if (addedCount > 0 && skippedCount > 0) {
      setMessage(
        t(
          `Added ${addedCount} HSK words. Skipped ${skippedCount} duplicates already in your worksheet.`,
          `已加入 ${addedCount} 个 HSK 词条，并跳过了 ${skippedCount} 个当前字帖中的重复项。`,
        ),
      );
      return;
    }

    if (addedCount > 0) {
      setMessage(
        t(
          `Added ${addedCount} HSK words to your worksheet.`,
          `已把 ${addedCount} 个 HSK 词条加入当前字帖。`,
        ),
      );
      return;
    }

    setMessage(
      t(
        `All ${skippedCount} selected HSK words were already in your worksheet.`,
        `所选的 ${skippedCount} 个 HSK 词条都已存在于当前字帖中。`,
      ),
    );
  }

  function openPreview(confirmed = false) {
    if (conversionPending.current || isEnriching || !entries.length) return;
    if (review.pending.length && !confirmed) {
      trackWorksheetEvent("worksheet_review_blocked", settings, review.pending.length);
      exportDialog.current?.showModal();
      return;
    }
    if (!review.ready.length) return;
    const snapshot: WorksheetSnapshot = {
      version: 3,
      entries: review.ready,
      settings,
    };
    try {
      sessionStorage.setItem(WORKSHEET_EDITOR_SESSION_KEY, JSON.stringify(currentSnapshot));
      sessionStorage.setItem(WORKSHEET_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      setMessage(t(
        "Could not open the print preview because this browser cannot save your worksheet. Keep this page open and allow site storage, then try again.",
        "浏览器无法保存当前字帖，暂时无法打开打印预览。请保留此页面，允许网站存储后重试。",
      ));
      return;
    }
    exportDialog.current?.close();
    trackWorksheetEvent("worksheet_preview_open", settings, review.ready.length);
    router.push("/worksheet/preview");
  }

  async function changeCharacterStandard(characterStandard: CharacterStandard) {
    if (isEnriching || conversionPending.current || characterStandard === settings.characterStandard) return;
    conversionPending.current = true;
    setIsConverting(true);
    setMessage(t("Switching character standard…", "正在切换字形……"));
    try {
      const { convertWorksheetEntries } = await import("../traditional");
      setEntries((current) => convertWorksheetEntries(current, settings.characterStandard, characterStandard));
      setSettings((current) => ({ ...current, characterStandard }));
      setMessage(t("Character standard updated.", "字形已更新。"));
    } catch {
      setMessage(t("Could not load character conversion. Your words are unchanged; please try again.", "暂时无法加载字形转换，词表未更改，请重试。"));
    } finally {
      conversionPending.current = false;
      setIsConverting(false);
    }
  }

  return (
    <PublicPageShell active="generator" footer={false}>
      <main className="hs-container pb-28 pt-6">
        <fieldset disabled={isConverting} className="min-w-0" aria-busy={isConverting}>
        <div className="flex items-center gap-2 text-sm text-[#617084]">
          <Link href="/" className="hover:text-[#b62822]">
            {t("Home", "首页")}
          </Link>
          <span>/</span>
          <span>{breadcrumbLabel ?? t("Generator", "字帖生成器")}</span>
        </div>
        <h1 className="hs-display mt-4 text-4xl font-bold sm:text-5xl">
          {pageTitle ??
            t("Chinese Worksheet Generator", "中文汉字字帖生成器")}
        </h1>
        <p className="mt-2 text-[#566276]">
          {pageDescription ??
            t("Review your vocabulary, choose a practice style, and print.", "检查词汇，选择练习方式，然后下载或打印。")}
        </p>
        <div className="mt-6 flex max-w-3xl items-center gap-3 text-sm">
          <StepBadge complete label={t("Add words", "添加词汇")} number="1" />
          <span className="h-px flex-1 bg-[#d6cfc2]" />
          <StepBadge active label={t("Review & customize", "检查与设置")} number="2" />
          <span className="h-px flex-1 bg-[#d6cfc2]" />
          <StepBadge label={t("Print", "下载打印")} number="3" />
        </div>
        <p className="hs-no-print mt-3 hidden text-sm text-[#566276] sm:block">
          {t("Questions or feedback? Email us: ", "遇到问题或有建议？欢迎来信：")}
          <a
            href="mailto:support@gridhanzi.org"
            className="break-all text-[#b62822] underline underline-offset-4 hover:text-[#17253c]"
          >
            support@gridhanzi.org
          </a>
        </p>

        {pendingDraft ? (
          <section
            aria-label={t("Saved worksheet draft", "已保存的字帖草稿")}
            className="mt-5 flex flex-col gap-4 rounded border border-[#d8b67a] bg-[#fff8e8] p-4 shadow-[0_8px_24px_rgba(72,48,17,0.08)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-[#172942]">
                {t("Restore worksheet from this device?", "恢复此设备上的字帖草稿？")}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#5f6877]">
                {t(
                  `${pendingDraft.snapshot.entries.length} rows saved ${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(pendingDraft.savedAt)}.`,
                  `共 ${pendingDraft.snapshot.entries.length} 行，保存于 ${new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" }).format(pendingDraft.savedAt)}。`,
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                className="hs-primary-button text-sm"
                onClick={restoreDraft}
              >
                {t("Restore worksheet", "恢复字帖")}
              </button>
              <button
                type="button"
                className="hs-secondary-button text-sm"
                onClick={discardDraft}
              >
                {t("Discard", "放弃")}
              </button>
            </div>
          </section>
        ) : null}

        <div className="mt-7 grid gap-4 xl:grid-cols-[275px_minmax(500px,1fr)_minmax(390px,0.78fr)]">
          <section id="review-words" tabIndex={-1} className="hs-card order-1 min-w-0 scroll-mt-24 p-4 sm:p-5 xl:order-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="hs-display text-2xl font-bold">{t("Review your list", "检查词汇表")}</h2>
              <span className="flex items-center gap-1 text-sm font-medium text-[#237553]">
                {t(`${completed}/${entries.length} words ready · ${review.pending.length} to review`, `已完成 ${completed}/${entries.length} · 待处理 ${review.pending.length}`)} <Check className="size-4" />
              </span>
            </div>
            {review.pending.length > 0 && !isEnriching ? (
              <div role="status" className="mt-3 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                <p className="font-semibold">{t("Some fields need your review before export.", "以下词条尚未完成，导出前请补填。")}</p>
                <ul className="mt-2 space-y-1">
                  {review.pending.map(({ entry, index, missing }) => (
                    <li key={entry.id}>
                      <button type="button" className="text-left underline underline-offset-2" onClick={() => focusMissingField(index, missing)}>
                        {index + 1}. {entry.hanzi || entry.english || t("Empty row", "空白行")} — {t("Missing: ", "缺少：")}{missing.map((field) => field === "hanzi" ? t("Hanzi", "汉字") : field === "pinyin" ? t("Pinyin", "拼音") : t("meaning", "英文释义")).join("、")}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs">{t("Auto-fill only covers supported vocabulary. Add missing fields manually when no match is available.", "自动补全仅覆盖可识别词汇；未匹配到的内容需要手动补填。")}</p>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="hs-secondary-button text-sm"
                onClick={() => {
                  newRowFocusRequested.current = true;
                  setEntries((current) => [
                    ...current,
                    {
                      id: createWorksheetEntryId(),
                      hanzi: "",
                      pinyin: "",
                      english: "",
                      status: "needs-review",
                    },
                  ]);
                }}
              >
                <Plus className="size-4" /> {t("Add row", "添加一行")}
              </button>
              <Link href="/" className="hs-secondary-button text-sm">
                <ArrowLeft className="size-4" /> {t("Paste more", "重新粘贴")}
              </Link>
              <button
                type="button"
                className="hs-secondary-button text-sm"
                onClick={enrichEntries}
                disabled={isEnriching || entries.length === 0}
              >
                {isEnriching ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {t("Auto-fill missing fields", "自动补全缺失内容")}
              </button>
              {isEnriching ? (
                <button type="button" className="hs-secondary-button text-sm" onClick={() => enrichmentController.current?.abort("cancelled")}>
                  {t("Stop auto-fill", "停止自动补全")}
                </button>
              ) : null}
            </div>

            <div className="mt-4 hidden overflow-x-auto rounded border border-[#ded7ca] md:block">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-[34px_32px_1fr_1fr_1.1fr_104px] gap-2 bg-[#fbf8f2] px-3 py-3 text-xs font-bold text-[#516074]">
                  <span />
                  <span>#</span>
                  <span>{t("Chinese", "汉字")}</span>
                  <span>{t("Pinyin", "拼音")}</span>
                  <span>{t("English", "英文")}</span>
                  <span className="text-center">{t("Actions", "操作")}</span>
                </div>
                {entries.map((entry, index) => (
                  <div
                    key={entry.id}
                    className="grid grid-cols-[34px_32px_1fr_1fr_1.1fr_104px] items-center gap-2 border-t border-[#e3ddd2] px-3 py-3"
                  >
                    <GripVertical className="size-4 text-[#758092]" />
                    <span className="text-sm">{index + 1}</span>
                    <EditorInput
                      value={entry.hanzi}
                      label={`Chinese row ${index + 1}`}
                      className="font-serif text-lg"
                      onChange={(value) => updateEntry(entry.id, "hanzi", value)}
                    />
                    <EditorInput
                      value={entry.pinyin}
                      label={`Pinyin row ${index + 1}`}
                      onChange={(value) => updateEntry(entry.id, "pinyin", value)}
                    />
                    <div className="relative">
                      <EditorInput
                        value={entry.english}
                        label={`English row ${index + 1}`}
                        onChange={(value) =>
                          updateEntry(entry.id, "english", value)
                        }
                      />
                      {missingWorksheetFields(entry, settings).length > 0 ? (
                        <AlertCircle className="absolute right-2 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      ) : null}
                    </div>
                    <div className="flex justify-center gap-1">
                      <IconButton
                        label={t("Move up", "上移")}
                        onClick={() => moveEntry(index, -1)}
                        disabled={index === 0}
                      >
                        <ArrowUp className="size-4" />
                      </IconButton>
                      <IconButton
                        label={t("Move down", "下移")}
                        onClick={() => moveEntry(index, 1)}
                        disabled={index === entries.length - 1}
                      >
                        <ArrowDown className="size-4" />
                      </IconButton>
                      <IconButton
                        label={t("Delete row", "删除词条")}
                        onClick={() =>
                          setEntries((current) =>
                            current.filter((item) => item.id !== entry.id),
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </IconButton>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 space-y-3 md:hidden">
              {entries.map((entry, index) => (
                <article
                  key={entry.id}
                  className="rounded border border-[#ded7ca] bg-[#fffefa] p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <strong className="text-sm">{t(`Word ${index + 1}`, `词条 ${index + 1}`)}</strong>
                    {missingWorksheetFields(entry, settings).length > 0 ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <AlertCircle className="size-4" /> {t("Review", "待检查")}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#237553]">
                        <Check className="size-4" /> {t("Ready", "已完成")}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid gap-3">
                    <MobileEditorField label={t("Chinese", "汉字")}>
                      <EditorInput
                        value={entry.hanzi}
                        label={`Chinese row ${index + 1}`}
                        className="font-serif text-lg"
                        onChange={(value) => updateEntry(entry.id, "hanzi", value)}
                      />
                    </MobileEditorField>
                    <MobileEditorField label={t("Pinyin", "拼音")}>
                      <EditorInput
                        value={entry.pinyin}
                        label={`Pinyin row ${index + 1}`}
                        onChange={(value) => updateEntry(entry.id, "pinyin", value)}
                      />
                    </MobileEditorField>
                    <MobileEditorField label={t("English", "英文")}>
                      <EditorInput
                        value={entry.english}
                        label={`English row ${index + 1}`}
                        onChange={(value) => updateEntry(entry.id, "english", value)}
                      />
                    </MobileEditorField>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#4f5d70]">
                    {t("Reorder or remove", "调整顺序或删除")}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <IconButton
                      label={t("Move up", "上移")}
                      visibleLabel={t("Move up", "上移")}
                      onClick={() => moveEntry(index, -1)}
                      disabled={index === 0}
                    >
                      <ArrowUp className="size-4" />
                    </IconButton>
                    <IconButton
                      label={t("Move down", "下移")}
                      visibleLabel={t("Move down", "下移")}
                      onClick={() => moveEntry(index, 1)}
                      disabled={index === entries.length - 1}
                    >
                      <ArrowDown className="size-4" />
                    </IconButton>
                    <IconButton
                      label={t("Delete", "删除")}
                      visibleLabel={t("Delete", "删除")}
                      onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-4">
              <HskPicker
                currentEntries={entries}
                settings={settings}
                initialSystem={initialHskSystem}
                initialLevel={initialHskLevel}
                openOnMount={hasInitialHskSelection}
                onAddEntries={addHskEntries}
              />
            </div>
            <a href="#worksheet-settings" className="hs-primary-button mt-4 w-full xl:hidden">{t("Next: choose practice settings", "下一步：选择练习方式")}</a>
            <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#617084]">
              <span className="flex items-center gap-1 text-[#237553]">
                <Check className="size-4" /> {t("Auto-filled", "已自动补全")}
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <AlertCircle className="size-4" /> {t("Check ambiguity", "检查歧义")}
              </span>
              <span role="status">{message}</span>
            </div>
          </section>

          <SettingsPanel
            settings={settings}
            setSettings={setSettings}
            conversionDisabled={isEnriching}
            onCharacterStandardChange={changeCharacterStandard}
          />

          <aside id="worksheet-live-preview" className="hs-card order-3 self-start p-4 xl:sticky xl:top-20">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-semibold">
                <span className="size-2.5 rounded-full bg-[#23835d]" />
                {t("Live preview", "实时预览")}
              </span>
              <span className="text-xs text-[#657083]">
                {isDigitalPdf
                  ? t("Digital 3:4", "平板 3:4")
                  : settings.paperSize === "a4"
                    ? t("A4 · Portrait", "A4 · 纵向")
                    : t("US Letter · Portrait", "美式信纸 · 纵向")}
              </span>
            </div>
            <a href="#review-words" className="mb-3 inline-block text-xs font-semibold text-[#24466e] underline underline-offset-4">
              {t("Edit word list", "编辑词表")}
            </a>
            {settings.output === "worksheet" && settings.mode !== "quiz" && <RepeatFillControl
 enabled={!!settings.repeatToFill} disabled={!entries.some(entry => /\p{Script=Han}/u.test(entry.hanzi))}
 chinese={locale === "zh"} onChange={repeatToFill => setSettings(current => ({ ...current, repeatToFill }))} />}
            <p className="mb-3 text-sm font-semibold" aria-live="polite">{review.ready.length === 0 ? t("Complete a vocabulary row to see the preview.", "完成词条后即可查看预览。") : previewPageCount > 0 ? t(`Showing page 1 of ${previewPageCount}. Open full preview to see every page.`, `第 1 页，共 ${previewPageCount} 页。完整预览可查看全部页面。`) : t("Calculating pages…", "正在计算页数……")}</p>
            {review.ready.length > 0 && (
              <button
                type="button"
                onClick={() => openPreview()}
                className="hs-primary-button mb-3 w-full text-sm"
              >
                <Eye className="size-4" />
                {t("Preview & Download PDF", "完整预览并下载 PDF")}
              </button>
            )}
            {review.warnings.length > 0 && <p role="status" className="mb-3 text-sm text-[#657083]">{t("Some optional Pinyin or English fields are empty. These words will still be included in your worksheet.", "部分可选拼音或英文为空，这些汉字仍会保留在字帖中。")}</p>}
            {review.ready.length > 0 ? (
              <div
                key={deferredPreviewSettings.profile}
                className="hs-profile-preview"
              >
                {compactPreview}
              </div>
            ) : (
              <div className="grid aspect-[210/297] place-items-center bg-white text-center text-sm text-[#657083]">
                {t("Add a vocabulary row to preview your worksheet.", "添加词汇后即可预览字帖。")}
              </div>
            )}
          </aside>
        </div>

        <GeneratorSupportSections
          showEnglishPracticeLink={showEnglishPracticeLink}
        />
        </fieldset>
      </main>

      <dialog ref={exportDialog} aria-labelledby="export-review-title" className="m-auto max-h-[85vh] w-[min(92vw,560px)] overflow-auto rounded-xl border border-[#d8d0c2] bg-[#fffdf9] p-6 text-[#172942] shadow-xl backdrop:bg-black/40">
        <h2 id="export-review-title" className="text-xl font-bold">{t("Review before exporting", "导出前确认词条")}</h2>
        <p className="mt-3">{t(`${review.pending.length} rows cannot be used in this output and would be excluded:`, `以下 ${review.pending.length} 项无法用于当前输出，将不会出现在成品中：`)}</p>
        <ul className="my-4 list-inside list-disc space-y-1">{review.pending.map(({ entry, index, missing }) => <li key={entry.id}><button type="button" className="text-left underline underline-offset-2" onClick={() => focusMissingField(index, missing)}>{index + 1}. {entry.hanzi || entry.english || t("Empty row", "空白行")} — {missing[0] === "hanzi" ? t("Add Hanzi", "补填汉字") : t("Add a quiz clue", "补填测试提示")}</button></li>)}</ul>
        <p className="mb-3 text-sm">{t("Each row needs Hanzi. Tests also need an English clue or visible Pinyin. Missing optional fields never exclude a word.", "每项需要有效汉字；测试模式还需要英文提示或显示的拼音。缺少可选字段不会排除汉字。")}</p>
        <p className="text-sm">{t("Your original list will remain in the editor.", "原始词表仍保留在编辑器中，不会删除。")}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" autoFocus className="hs-primary-button" onClick={() => {
            const first = review.pending[0];
            if (first) focusMissingField(first.index, first.missing);
            else exportDialog.current?.close();
          }}>{t("Back to complete the list", "返回补全")}</button>
          <button type="button" className="hs-secondary-button" disabled={!review.ready.length} onClick={() => openPreview(true)}>{t(`Export only ${review.ready.length} ready rows`, `仅导出已完成的 ${review.ready.length} 项`)}</button>
        </div>
      </dialog>
      <div className="hs-no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#d8d0c2] bg-[#fffdf9]/96 backdrop-blur">
        <div className="hs-container flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-h-8 items-center gap-3 text-xs text-[#617084]">
            {draftSavedAt ? (
              <>
                <span className="flex items-center gap-1.5 text-[#237553]">
                  <Check className="size-3.5" />
                  {t("Saved locally", "已保存到本地")}
                </span>
                <button
                  type="button"
                  className="underline decoration-[#b7afa2] underline-offset-4 hover:text-[#b62822]"
                  onClick={clearSavedDraft}
                >
                  {t("Clear saved draft", "清除本地草稿")}
                </button>
              </>
            ) : (
              <span>{t("Autosaves on this device", "自动保存在此设备")}</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              className="hs-secondary-button min-w-0 px-3 text-sm sm:min-w-56"
              onClick={() => openPreview()}
              disabled={entries.length === 0 || isConverting || isEnriching}
            >
              <Eye className="size-4" /> {t("Preview full page", "完整预览")}
            </button>
            <button
              type="button"
              className="hs-primary-button min-w-0 px-3 text-sm sm:min-w-72"
              onClick={() => openPreview()}
              disabled={entries.length === 0 || isConverting || isEnriching}
            >
              {isDigitalPdf ? (
                <Download className="size-4" />
              ) : (
                <Printer className="size-4" />
              )}
              {isDigitalPdf
                ? t("Download 3:4 PDF", "下载 3:4 PDF")
                : t("Print / Save PDF", "下载 / 打印 PDF")}
            </button>
          </div>
        </div>
      </div>
    </PublicPageShell>
  );
}

function GeneratorSupportSections({
  showEnglishPracticeLink,
}: {
  showEnglishPracticeLink: boolean;
}) {
  return (
    <div className="mt-12 grid gap-10 pb-6">
      <section aria-labelledby="generator-steps-title">
        <p className="hs-kicker"><UiText>{"Worksheet workflow"}</UiText></p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="generator-steps-title"
              className="hs-display text-3xl font-bold"
            ><UiText>{"How the Chinese worksheet generator works"}</UiText></h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5b687a]"><UiText>{"Start with English or Chinese vocabulary, review the generated Hanzi and Pinyin, then print the same list as a lesson page, handwriting practice sheet, or short recall test."}</UiText></p>
            {showEnglishPracticeLink ? (
              <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5b687a]"><UiText>{"Starting from translations? Open the dedicated"}</UiText>{" "}{" "}
                <Link
                  href="/english-to-chinese-writing-practice"
                  className="font-semibold text-[#24466e] hover:text-[#b62822]"
                ><UiText>{"English to Chinese writing practice"}</UiText></Link>{" "}<UiText>{"page for an editable starter list."}</UiText></p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/templates" className="hs-secondary-button text-sm"><UiText>{"Browse editable templates"}</UiText></Link>
            <Link href="/grids" className="hs-secondary-button text-sm"><UiText>{"Printable grid PDFs"}</UiText></Link>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <SupportCard title="Paste a word list"><UiText>{"Add English, Chinese, or mixed vocabulary. The editor keeps every row editable before you print."}</UiText></SupportCard>
          <SupportCard title="Choose writing settings"><UiText>{"Set the grid, cell size, Pinyin, stroke-order guidance, paper size, and practice mode for a Mandarin worksheet or Hanzi grid paper."}</UiText></SupportCard>
          <SupportCard title="Preview and print"><UiText>{"Check the live preview, open the full print page, then save a PDF or send the worksheet to a printer."}</UiText></SupportCard>
        </div>
      </section>

      <section aria-labelledby="generator-settings-title">
        <p className="hs-kicker"><UiText>{"Printable worksheet controls"}</UiText></p>
        <h2
          id="generator-settings-title"
          className="hs-display mt-2 text-3xl font-bold"
        ><UiText>{"Worksheet settings teachers and parents expect"}</UiText></h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Tian Zi Ge and Mi Zi Ge Hanzi grid paper",
            "Tracing, handwriting practice, and recall test modes",
            "Optional Pinyin and stroke-order guidance",
            "A4, US Letter, and tablet PDF formats",
          ].map((item) => (
            <div
              key={item}
              className="flex min-h-24 items-start gap-3 rounded border border-[#ded7ca] bg-[#fffefa] p-4"
            >
              <Check className="mt-0.5 size-4 shrink-0 text-[#25815d]" />
              <p className="text-sm leading-6 text-[#4f5d70]"><UiText>{item}</UiText></p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="generator-examples-title">
        <p className="hs-kicker"><UiText>{"Example worksheets"}</UiText></p>
        <h2
          id="generator-examples-title"
          className="hs-display mt-2 text-3xl font-bold"
        ><UiText>{"Examples you can generate and edit"}</UiText></h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Family practice sheet", "/generator?template=family"],
            ["Numbers writing worksheet", "/generator?template=numbers"],
            ["Colors practice sheet", "/generator?template=colors"],
              ["Nature characters classroom practice", classroomEditorHref("write")],
            ["HSK 1 writing practice", "/generator?template=hsk-1"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="group flex min-h-24 items-center justify-between gap-4 rounded border border-[#ded7ca] bg-white p-4 font-semibold text-[#172942] transition hover:border-[#b62822]"
            >
              <span><UiText>{label}</UiText></span>
              <Sparkles className="size-4 shrink-0 text-[#b62822] transition group-hover:scale-110" />
            </Link>
          ))}
        </div>
      </section>

      <section
        id="generator-faq"
        aria-labelledby="generator-faq-title"
        className="pb-8"
      >
        <p className="hs-kicker"><UiText>{"Generator FAQ"}</UiText></p>
        <h2
          id="generator-faq-title"
          className="hs-display mt-2 text-3xl font-bold"
        ><UiText>{"Chinese worksheet generator questions"}</UiText></h2>
        <div className="mt-5 divide-y divide-[#ded7ca] rounded border border-[#ded7ca] bg-white">
          {[
            [
              "What does the Chinese worksheet generator create?",
              "It creates editable Mandarin and Chinese writing worksheets with Hanzi, Pinyin, English meanings, tracing grids, blank writing cells, Hanzi grid paper, optional stroke-order guidance, and PDF output.",
            ],
            [
              "Can I paste English words into the worksheet generator?",
              "Yes. Paste English or Chinese vocabulary, review the filled Hanzi and Pinyin, edit every row, and print the final worksheet.",
            ],
            [
              "Does the worksheet generator include stroke order?",
              "Yes. You can show stroke-order guidance on worksheet rows and use the stroke-order tool to check a character before printing.",
            ],
            [
              "Can I make Mandarin practice sheets and Hanzi grid paper?",
              "Yes. The generator works as a Mandarin worksheet generator and lets you print Tian Zi Ge or Mi Zi Ge Hanzi grid paper for Chinese character practice.",
            ],
          ].map(([question, answer]) => (
            <details key={question} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-semibold text-[#172942]">
                <UiText>{question}</UiText>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5b687a]">
                <UiText>{answer}</UiText>
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

function SupportCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded border border-[#ded7ca] bg-white p-5">
      <h3 className="hs-display text-lg font-bold text-[#172942]"><UiText>{title}</UiText></h3>
      <p className="mt-2 text-sm leading-6 text-[#5b687a]">{children}</p>
    </article>
  );
}

function SettingsPanel({ settings, setSettings, onCharacterStandardChange, conversionDisabled }: {
  settings: WorksheetSettings;
  setSettings: React.Dispatch<React.SetStateAction<WorksheetSettings>>;
  onCharacterStandardChange: (value: CharacterStandard) => void;
  conversionDisabled: boolean;
}) {
  const locale = useLocale();
  const t = (en: string, zh: string) => localize(locale, en, zh);
  const isFlashcards = settings.output === "flashcards";
  const preset = getWorksheetProfilePreset(settings.profile);
  const names = { kids: t("Kids", "儿童"), adult: t("Adult", "成人"), tablet: t("Tablet", "平板"), brush: t("Brush", "毛笔") };
  function patch(value: Partial<WorksheetSettings>) {
    setSettings((current) => {
      const next = { ...current, ...value };
      if (next.output === "flashcards" && next.paperSize === "tablet") next.paperSize = "a4";
      return next;
    });
  }
  function selectProfile(profile: WorksheetProfile) {
    const next = getWorksheetProfilePreset(profile);
    patch({ profile, cellSize: next.size.default, grid: next.defaultGrid, paperSize: getCompatiblePaperSize(profile, settings.paperSize) });
  }
  return (
    <aside id="worksheet-settings" tabIndex={-1} className="hs-card order-2 self-start scroll-mt-24 p-4 xl:order-1 xl:sticky xl:top-20 xl:max-h-[calc(100vh-10rem)] xl:overflow-y-auto">
      <h2 className="hs-display mb-4 text-xl font-bold">{t("Choose practice settings", "选择练习方式")}</h2>
      {!isFlashcards && <>
        <SettingSection title={t("Worksheet type", "练习类型")}>
          <Segmented value={settings.mode} options={[["trace", t("Learn", "新字精学")], ["write", t("Practice", "描红临写")], ["quiz", t("Test", "默写测试")]]} onChange={(mode) => patch({ mode: mode as WorksheetMode })} />
        </SettingSection>
        <SettingSection title={t("Writing profile", "书写模板")}>
          <div className="grid grid-cols-2 gap-2">{Object.values(worksheetProfilePresets).map((item) => <button type="button" key={item.id} aria-pressed={settings.profile === item.id} onClick={() => selectProfile(item.id)} className={cn("rounded border p-2.5 text-left text-sm", settings.profile === item.id ? "border-[#bd2923] bg-[#fff3ef]" : "border-[#d5cdbf] bg-white")}><strong className="block">{names[item.id]}</strong><span className="text-xs text-[#657083]"><UiText>{item.writingTool}</UiText></span></button>)}</div>
        </SettingSection>
      </>}
      <SettingSection title={t("Paper", "纸张")}>
        <Segmented value={settings.paperSize} options={(isFlashcards ? ["a4", "letter"] : preset.pageFormats).map((paper) => [paper, paper === "a4" ? "A4" : paper === "letter" ? t("US Letter", "美式信纸") : t("Digital 3:4", "平板 3:4")])} onChange={(paperSize) => patch({ paperSize: paperSize as PaperSize })} />
      </SettingSection>
      <div>
          <SettingSection title={t("Output", "输出")}><Segmented value={settings.output} options={[["worksheet", t("Worksheet", "字帖")], ["flashcards", t("Flashcards", "闪卡")]]} onChange={(output) => patch({ output: output as WorksheetOutput })} /></SettingSection>
          <SettingSection title={t("Character standard", "字形标准")}>
            <Segmented value={settings.characterStandard} disabled={conversionDisabled} options={[["simplified", t("Simplified", "简体")], ["traditional-tw", t("Traditional (Taiwan)", "台湾正体")]]} onChange={(value) => onCharacterStandardChange(value as CharacterStandard)} />
            <p className="mt-2 text-xs text-[#657083]">{t("Taiwan forms keep Mandarin Pinyin. Zhuyin is not included.", "台湾字形保留普通话拼音，暂不提供注音。")}</p>
          </SettingSection>
          {isFlashcards ? <>
            <SettingSection title={t("Cards per page", "每页卡片数")}><Segmented value={String(settings.flashcardsPerPage)} options={[["6", "6"], ["9", "9"]]} onChange={(value) => patch({ flashcardsPerPage: value === "9" ? 9 : 6 })} /></SettingSection>
            <div id="worksheet-pinyin" tabIndex={-1} className="scroll-mt-24"><ToggleRow label={t("Show Pinyin", "显示拼音")} checked={settings.flashcardShowPinyin} onChange={(flashcardShowPinyin) => patch({ flashcardShowPinyin })} /></div>
            <ToggleRow label={t("Show English", "显示英文")} checked={settings.flashcardShowEnglish} onChange={(flashcardShowEnglish) => patch({ flashcardShowEnglish })} />
          </> : <>
            <SettingSection id="worksheet-cell-size" title={t(`Cell size · ${settings.cellSize}${preset.size.unit}`, `格子尺寸 · ${settings.cellSize}${preset.size.unit}`)}><input type="range" aria-label={t("Cell size", "格子尺寸")} min={preset.size.min} max={preset.size.max} step={preset.size.step} value={settings.cellSize} onChange={(event) => patch({ cellSize: Number(event.target.value) })} className="w-full accent-[#bd2923]" /></SettingSection>
            <SettingSection title={t("Grid", "格子")}><Segmented value={settings.grid} options={[["tian", t("Tian Zi Ge", "田字格")], ["mi", t("Mi Zi Ge", "米字格")]]} onChange={(grid) => patch({ grid: grid as GridStyle })} /></SettingSection>
            <div id="worksheet-pinyin" tabIndex={-1} className="scroll-mt-24"><ToggleRow label={t("Pinyin", "拼音")} checked={settings.showPinyin} onChange={(showPinyin) => patch({ showPinyin })} /></div>
            <SettingSection id="worksheet-strokes" title={t("Stroke order", "笔顺")}>
              {settings.mode === "trace" ? <Segmented value={settings.strokeOrderMode} options={[["detailed", t("Detailed", "详细")], ["compact", t("Compact", "精简")], ["off", t("Off", "关闭")]]} onChange={(value) => patch({ strokeOrderMode: value as StrokeOrderMode, showStrokeOrder: value !== "off" })} /> : <>
                <p className="text-xs leading-5 text-[#657083]">{t("Stroke-order guides are available in Learn mode. Switching changes the practice layout and keeps your word list.", "笔顺提示用于新字精学模式。切换会改变练习排版，并保留当前词表。")}</p>
                <button type="button" onClick={() => patch({ mode: "trace", strokeOrderMode: "detailed", showStrokeOrder: true })} className="hs-secondary-button mt-2 text-sm">{t("Switch to Learn mode", "切换到新字精学")}</button>
              </>}
            </SettingSection>
          </>}
      </div>
      <details className="rounded border border-[#ded7ca] p-3">
        <summary className="cursor-pointer font-semibold">{t("More settings", "更多设置")}</summary>
        <div className="mt-4">
            {!isFlashcards && settings.mode !== "quiz" && <>
              <SettingSection title={t("Practice strength", "练习引导强度")}><Segmented value={settings.practiceStrength} options={[["guided", t("Guided", "引导")], ["balanced", t("Balanced", "均衡")], ["independent", t("Independent", "独立")]]} onChange={(practiceStrength) => patch({ practiceStrength: practiceStrength as PracticeStrength })} /></SettingSection>
              <SettingSection title={t("Extra blank row", "额外空白行")}><Segmented value={String(settings.extraBlankRows)} options={[["0", t("Off", "关闭")], ["1", t("Add one", "增加一行")]]} onChange={(value) => patch({ extraBlankRows: value === "1" ? 1 : 0 })} /></SettingSection>
            </>}
            {!isFlashcards && settings.mode === "trace" && <SettingSection title={t("Learning layout", "教学排版")}>
              <ToggleRow label={t("Keep each word on one page when it fits", "同一词尽量保持同页")} checked={settings.keepWordsTogether === true} onChange={(keepWordsTogether) => patch({ keepWordsTogether })} />
              <ToggleRow label={t("Teach each repeated character once", "相同字只教一次")} checked={!!settings.uniqueCharactersOnly} onChange={(uniqueCharactersOnly) => patch({ uniqueCharactersOnly })} />
              <p className="mt-2 text-xs text-[#657083]">{t("Your word list stays unchanged. Turn these off for character-by-character teaching.", "词表保持不变。关闭后恢复逐字精学。")}</p>
            </SettingSection>}
          <SettingSection title={t("Difficulty", "难度")}><Segmented value={settings.difficulty} options={[["beginner", t("Beginner", "入门 HSK 1–2")], ["advanced", t("Advanced", "进阶")]]} onChange={(difficulty) => patch({ difficulty: difficulty as WorksheetDifficulty })} /></SettingSection>
          <div className="space-y-3"><Field label={t("Worksheet title", "字帖标题")} value={settings.title} onChange={(title) => patch({ title })} /><Field label={t("Name", "姓名")} value={settings.studentName} onChange={(studentName) => patch({ studentName })} /><Field label={t("Date", "日期")} value={settings.date} onChange={(date) => patch({ date })} /></div>
        </div>
      </details>
      <a href="#worksheet-live-preview" className="hs-secondary-button mt-4 w-full xl:hidden">{t("Next: check preview", "下一步：检查预览")}</a>
    </aside>
  );
}

function SettingSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className="mb-5 scroll-mt-24">
      <h2 className="hs-display mb-2 font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Segmented({
  value,
  options,
  onChange,
  disabled = false,
}: {
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-flow-col auto-cols-fr overflow-hidden rounded border border-[#d5cdbf]">
      {options.map(([option, label]) => (
        <button
          type="button"
          key={option}
          disabled={disabled}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`min-h-10 border-r border-[#d5cdbf] px-2 text-xs font-semibold last:border-r-0 disabled:cursor-not-allowed disabled:opacity-55 ${
            value === option
              ? "bg-[#bd2923] text-white"
              : "bg-white text-[#20304a] hover:bg-[#faf5ec]"
          }`}
        >
          <UiText>{label}</UiText>
        </button>
      ))}
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between py-1.5 text-sm">
      <UiText>{label}</UiText>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="relative h-6 w-11 rounded-full bg-[#c9c9c4] transition peer-checked:bg-[#2b895f] peer-focus-visible:ring-4 peer-focus-visible:ring-green-100 after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-[#4f5d70]">
      <UiText>{label}</UiText>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded border border-[#d6cfc2] bg-white px-3 text-sm font-normal outline-none focus:border-[#315ed4] focus:ring-3 focus:ring-blue-100"
      />
    </label>
  );
}

function EditorInput({
  value,
  label,
  className = "",
  onChange,
}: {
  value: string;
  label: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-10 w-full rounded border border-[#d8d3ca] bg-white px-2.5 text-sm outline-none focus:border-[#315ed4] focus:ring-3 focus:ring-blue-100 ${className}`}
    />
  );
}

function MobileEditorField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-semibold text-[#4f5d70]">
      <span className="mb-1.5 block"><UiText>{label}</UiText></span>
      {children}
    </label>
  );
}

function IconButton({
  label,
  visibleLabel,
  onClick,
  disabled,
  children,
}: {
  label: string;
  visibleLabel?: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded border border-[#ded7ca] text-[#526074] hover:bg-[#f3eee4] disabled:opacity-25 md:min-h-8 md:min-w-8 md:border-0",
        visibleLabel && "w-full px-2 text-xs font-semibold",
      )}
    >
      {children}
      {visibleLabel ? <span>{visibleLabel}</span> : null}
    </button>
  );
}

function StepBadge({
  number,
  label,
  active,
  complete,
}: {
  number: string;
  label: string;
  active?: boolean;
  complete?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 font-semibold ${
        active ? "text-[#b62822]" : complete ? "text-[#237553]" : "text-[#6d7685]"
      }`}
    >
      <span
        className={`grid size-9 place-items-center rounded-full border ${
          active
            ? "border-[#b62822] bg-[#b62822] text-white"
            : complete
              ? "border-[#237553]"
              : "border-[#c8c5bf]"
        }`}
      >
        {complete ? <Check className="size-4" /> : number}
      </span>
      <span className="hidden sm:inline"><UiText>{label}</UiText></span>
    </div>
  );
}
