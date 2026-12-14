"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Captions,
  ChevronDown,
  Film,
  FolderOpen,
  Languages,
} from "lucide-react";
import { LiquidGlassCard } from "@/components/LiquidGlass";

const AD_DIRECT_LINK = "https://uplcm.com/4/12447336";

const FAQ_ITEMS = [
  {
    q: "Are subtitle timestamps kept intact?",
    a: "Yes. Every original cue timestamp stays 100% locked so your translated subtitles stay in sync.",
  },
  {
    q: "Which video players support the downloaded .si.srt file?",
    a: "VLC, MX Player, PotPlayer, IINA, and most smart TVs and media players support UTF-8 .srt files.",
  },
  {
    q: "Is my .srt file stored on your servers?",
    a: "No. Your subtitle file is processed only for translation and downloaded directly to your device.",
  },
];

export default function HomeTranslator() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  const [isTranslating, setIsTranslating] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const processFile = (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "srt") {
      setFeedback({
        type: "error",
        text: "Please upload a valid .srt file.",
      });
      return;
    }

    if (file.size > 1_000_000) {
      setFeedback({
        type: "error",
        text: "File is too large. Maximum allowed size is 1 MB.",
      });
      return;
    }

    setSelectedFile(file);
    setFeedback(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleTranslateClick = () => {
    if (!selectedFile || isTranslating) return;
    window.open(AD_DIRECT_LINK, "_blank", "noopener,noreferrer");
    void handleTranslate();
  };

  const handleTranslate = async () => {
    if (!selectedFile) return;

    setIsTranslating(true);
    setFeedback({ type: "info", text: "Parsing .srt file..." });

    try {
      const text = await selectedFile.text();
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ srtText: text }),
      });

      if (!response.ok) {
        if (response.headers.get("content-type")?.includes("application/json")) {
          const errData = (await response.json()) as { error?: string };
          throw new Error(
            errData?.error || `Translation error: ${response.status}`
          );
        }
        throw new Error(`Translation error: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("Streaming response not available.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let translatedSrt = "";

      const processStreamLine = (rawLine: string) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return null;

        let event: {
          type?: string;
          cueCount?: number;
          totalBatches?: number;
          currentBatch?: number;
          error?: string;
          srt?: string;
        };
        try {
          event = JSON.parse(trimmed);
        } catch {
          throw new Error("Received malformed response from server.");
        }

        if (event.type === "parsed") {
          setFeedback({
            type: "info",
            text: `Parsed ${event.cueCount} cues · ${event.totalBatches} ${
              event.totalBatches === 1 ? "batch" : "batches"
            }`,
          });
        } else if (event.type === "batch") {
          const pct = Math.round(
            ((event.currentBatch ?? 0) / (event.totalBatches || 1)) * 100
          );
          setFeedback({
            type: "info",
            text: `Translating batch ${event.currentBatch} of ${event.totalBatches} (${pct}%)...`,
          });
        } else if (event.type === "error") {
          throw new Error(event.error || "Translation failed.");
        } else if (event.type === "done") {
          return event.srt ?? "";
        }

        return null;
      };

      while (true) {
        const { done, value } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: true });
        }
        if (done) {
          buffer += decoder.decode();
        }

        const lines = buffer.split("\n");
        buffer = done ? "" : (lines.pop() ?? "");

        for (const line of lines) {
          const result = processStreamLine(line);
          if (result) {
            translatedSrt = result;
          }
        }

        if (done) break;
      }

      if (!translatedSrt) {
        throw new Error("No translation returned from server.");
      }

      const blob = new Blob([translatedSrt], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const baseName = selectedFile.name.replace(/\.srt$/i, "");
      a.href = url;
      a.download = `${baseName}.si.srt`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setFeedback({
        type: "success",
        text: `Translated and downloaded ${baseName}.si.srt`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to translate subtitle.",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".srt"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* 2. Upload SRT File Card (Apple Design + Liquid Glass) */}
      <section aria-labelledby="source-heading">
        <LiquidGlassCard
          hoverScale={false}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsDragging(false);
            }
          }}
          onDrop={handleDrop}
          className={`p-3.5 sm:p-4 transition-shadow duration-200 ${
            isDragging ? "ring-2 ring-[#007AFF] dark:ring-[#0A84FF]" : ""
          }`}
        >
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="source-heading"
                className="group__label text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]"
              >
                2. Upload SRT File
              </h2>
            </div>

            <motion.div
              id="selected-file-box"
              role="button"
              tabIndex={0}
              onClick={handleBrowseClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleBrowseClick();
                }
              }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: isDragging ? 1.015 : 1 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.12 }
                  : { type: "spring", bounce: 0, duration: 0.28 }
              }
              className={`cursor-pointer rounded-xl px-3 sm:px-4 py-2.5 flex items-center gap-3 border transition-colors ${
                isDragging
                  ? "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 border-[#007AFF]/45 dark:border-[#0A84FF]/55"
                  : "bg-black/[0.03] dark:bg-white/[0.06] border-black/[0.06] dark:border-white/[0.08] hover:bg-black/[0.05] dark:hover:bg-white/[0.09]"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={selectedFile ? "loaded" : "empty"}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.9 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.9 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.12 }
                      : { type: "spring", bounce: 0, duration: 0.25 }
                  }
                  className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                    selectedFile
                      ? "bg-[#007AFF]/14 dark:bg-[#0A84FF]/22 text-[#007AFF] dark:text-[#0A84FF]"
                      : "bg-[#767680]/12 dark:bg-[#767680]/28 text-[#6E6E73] dark:text-[#98989D]"
                  }`}
                >
                  {selectedFile ? (
                    <Film className="w-5 h-5" />
                  ) : (
                    <Captions className="w-5 h-5" />
                  )}
                </motion.span>
              </AnimatePresence>

              <div className="min-w-0 flex-1 space-y-0.5 text-left">
                <div
                  id="selected-file-name"
                  className="text-[15px] font-semibold tracking-tight truncate"
                >
                  {selectedFile ? selectedFile.name : "No SRT File Uploaded"}
                </div>
                <div
                  id="selected-file-path"
                  className="text-xs text-[#6E6E73] dark:text-[#98989D] truncate"
                >
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB · Ready to translate`
                    : "Drop your .srt file here or click to browse"}
                </div>
              </div>
            </motion.div>

            <motion.button
              id="browse-btn"
              type="button"
              onClick={handleBrowseClick}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
              transition={{ type: "spring", bounce: 0, duration: 0.2 }}
              className="btn btn--primary min-h-[44px] sm:min-h-[40px] w-full px-3 rounded-xl font-semibold text-sm tracking-tight inline-flex items-center justify-center gap-2"
            >
              <FolderOpen className="w-[18px] h-[18px]" />
              <span id="browse-btn-label">
                {selectedFile ? "Upload Another SRT File" : "Upload SRT File"}
              </span>
            </motion.button>

            <p className="text-[10.5px] sm:text-[11px] text-[#6E6E73] dark:text-[#98989D] text-center text-balance leading-snug">
              Drop any .SRT for instant Sinhala subtitles.
            </p>
          </div>
        </LiquidGlassCard>
      </section>

      {/* Inline Status / Error Feedback */}
      {feedback && (
        <div
          id="feedback-banner"
          className={`feedback rounded-xl px-4 py-3 text-sm flex items-center gap-2.5 ${
            feedback.type === "error"
              ? "feedback--error"
              : feedback.type === "success"
                ? "feedback--success"
                : "feedback--info"
          }`}
          role="status"
          aria-live="polite"
        >
          {isTranslating && feedback.type === "info" && (
            <span
              className="relative inline-block w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute left-1/2 top-0 w-[1.5px] h-[4.5px] -ml-[0.75px] rounded-full bg-current origin-[50%_8px]"
                  style={{
                    transform: `rotate(${i * 45}deg)`,
                    animation: `apple-spinner-fade 0.8s linear infinite`,
                    animationDelay: `${-(8 - i) * 0.1}s`,
                  }}
                />
              ))}
            </span>
          )}
          <span className="feedback__text">{feedback.text}</span>
        </div>
      )}

      {/* Translate Card */}
      {selectedFile && (
        <section aria-label="Translate subtitles">
          <LiquidGlassCard className="p-4 sm:p-5">
            <div id="panel-translate" className="space-y-3">
              <div className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                <p>
                  Translates into <strong>Sinhala (.si.srt)</strong>
                </p>
              </div>

              <button
                id="translate-btn"
                type="button"
                disabled={!selectedFile || isTranslating}
                onClick={handleTranslateClick}
                className="apple-press btn btn--primary btn--full min-h-[44px] w-full px-3 rounded-[10px] font-semibold text-[15px] inline-flex items-center justify-center gap-2"
              >
                <Languages className="w-[18px] h-[18px]" />
                <span>
                  {isTranslating
                    ? "Translating..."
                    : "Translate & Download .srt"}
                </span>
              </button>
            </div>
          </LiquidGlassCard>
        </section>
      )}

      {!selectedFile && (
        /* 3. FAQ Card */
        <section aria-labelledby="faq-heading">
          <LiquidGlassCard hoverScale={false} className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5">
              <h2
                id="faq-heading"
                className="group__label text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]"
              >
                3. FAQ
              </h2>

              <div className="flex flex-col gap-2">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={item.q}
                      className={`rounded-xl border overflow-hidden transition-colors duration-200 ${
                        isOpen
                          ? "border-[#007AFF]/25 dark:border-[#0A84FF]/30 bg-white/65 dark:bg-white/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.22)]"
                          : "border-black/[0.06] dark:border-white/[0.08] bg-black/[0.03] dark:bg-white/[0.06] hover:bg-black/[0.045] dark:hover:bg-white/[0.08]"
                      }`}
                    >
                      <motion.button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.99 }
                        }
                        transition={{ duration: 0.1 }}
                        className="w-full px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer select-none"
                      >
                        <span className="min-w-0 flex-1 break-words text-xs sm:text-[13.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-white leading-snug">
                          {item.q}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.15 }
                              : { type: "spring", bounce: 0, duration: 0.34 }
                          }
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? "bg-[#007AFF]/12 dark:bg-[#0A84FF]/20 text-[#007AFF] dark:text-[#0A84FF]"
                              : "text-[#6E6E73] dark:text-[#98989D]"
                          }`}
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </motion.span>
                      </motion.button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            animate={
                              prefersReducedMotion
                                ? { opacity: 1 }
                                : { height: "auto", opacity: 1 }
                            }
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.16 }
                                : { type: "spring", bounce: 0, duration: 0.34 }
                            }
                            className="overflow-hidden"
                          >
                            <motion.div
                              initial={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: -4 }
                              }
                              animate={
                                prefersReducedMotion
                                  ? { opacity: 1 }
                                  : { opacity: 1, y: 0 }
                              }
                              exit={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: -3 }
                              }
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.15 }
                                  : { type: "spring", bounce: 0, duration: 0.3 }
                              }
                              className="mx-3 sm:mx-4 mb-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.08] flex items-stretch gap-2.5"
                            >
                              <span
                                className="w-0.5 rounded-full bg-[#007AFF]/70 dark:bg-[#0A84FF]/80 shrink-0"
                                aria-hidden="true"
                              />
                              <p className="text-[12.5px] sm:text-[13px] leading-[1.55] tracking-[0.005em] text-[#3A3A3C] dark:text-[#D1D1D6]">
                                {item.a}
                              </p>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </LiquidGlassCard>
        </section>
      )}
    </>
  );
}
