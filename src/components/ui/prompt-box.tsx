"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Mic,
  Paperclip,
  Square,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

const CHIP_SPRING = { type: "spring", stiffness: 460, damping: 32 } as const;

export interface PromptModelOption {
  id: string;
  label: string;
  note?: string;
}

export interface PromptBoxProps {
  models?: PromptModelOption[];
  defaultModel?: string;
  placeholder?: string;
  generating?: boolean;
  onSend?: (payload: {
    text: string;
    model: string;
    files: File[];
  }) => void;
  onStop?: () => void;
  onTranscribe?: (transcript: string) => void;
  className?: string;
}

const DEFAULT_MODELS: PromptModelOption[] = [
  { id: "fast", label: "Fast", note: "Low latency" },
  { id: "balanced", label: "Balanced", note: "Everyday tasks" },
  { id: "reasoning", label: "Reasoning", note: "Deep analysis" },
];

type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
};

/**
 * Live scrolling canvas waveform driven by AnalyserNode time-domain RMS.
 * Samples every 45ms, keeps the last 400 values, draws right-to-left with 5px gap:
 * rounded bars when level > 0.06, faint dots when quiet.
 */
function VoiceWaveform({ analyser }: { analyser: AnalyserNode | null }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvas);

    const history: number[] = [];
    const buf = analyser ? new Uint8Array(analyser.fftSize) : null;
    let lastSample = 0;
    let rafId = 0;

    const draw = (now: number) => {
      if (now - lastSample >= 45) {
        lastSample = now;
        let level = 0;
        if (analyser && buf) {
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i += 1) {
            const v = ((buf[i] ?? 128) - 128) / 128;
            sum += v * v;
          }
          level = Math.min(1, Math.sqrt(sum / buf.length) * 6);
        }
        history.push(level);
        if (history.length > 400) history.shift();
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const gap = 5;
      const barW = 2.5;
      const midY = height / 2;
      const slide = Math.min(1, (now - lastSample) / 45) * gap;

      for (let i = 0; i < history.length; i += 1) {
        const val = history[history.length - 1 - i] ?? 0;
        const x = width - 4 - i * gap - slide;
        if (x < -barW) break;

        if (val > 0.06) {
          const barH = Math.max(4, val * (height - 4));
          ctx.fillStyle = isDark ? "#60a5fa" : "#2563eb";
          ctx.beginPath();
          ctx.roundRect(x - barW / 2, midY - barH / 2, barW, barH, barW / 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isDark
            ? "rgba(255,255,255,0.22)"
            : "rgba(17,17,19,0.18)";
          ctx.beginPath();
          ctx.arc(x, midY, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [analyser]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-7 w-full flex-1"
    />
  );
}

export function PromptBox({
  models = DEFAULT_MODELS,
  defaultModel,
  placeholder = "Ask anything, paste code, or attach a file...",
  generating = false,
  onSend,
  onStop,
  onTranscribe,
  className,
}: PromptBoxProps) {
  const prefersReducedMotion = useReducedMotion();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [text, setText] = React.useState("");
  const [model, setModel] = React.useState(defaultModel ?? models[0]?.id ?? "fast");
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [files, setFiles] = React.useState<File[]>([]);

  // Voice composer state & refs matching user spec
  const [listening, setListening] = React.useState(false);
  const [heard, setHeard] = React.useState("");
  const [note, setNote] = React.useState("");
  const [analyser, setAnalyser] = React.useState<AnalyserNode | null>(null);
  const rec = React.useRef<SpeechRecognitionInstance | null>(null);
  const media = React.useRef<{ stream: MediaStream; ctx: AudioContext } | null>(null);
  const heardRef = React.useRef("");

  const stopAudio = React.useCallback(() => {
    if (rec.current) {
      rec.current.onend = null;
      rec.current.abort();
      rec.current = null;
    }
    if (media.current) {
      media.current.stream.getTracks().forEach((t) => t.stop());
      media.current.ctx.close().catch(() => {});
      media.current = null;
    }
    setAnalyser(null);
  }, []);

  React.useEffect(() => stopAudio, [stopAudio]);

  const resize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  async function listen() {
    if (listening) return;
    setNote("");
    setHeard("");
    heardRef.current = "";
    setListening(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const node = ctx.createAnalyser();
      node.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(node);
      media.current = { stream, ctx };
      setAnalyser(node);
    } catch {
      setListening(false);
      setNote("Microphone access is blocked.");
      return;
    }

    const w = window as SpeechWindow;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;

    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";
    r.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i += 1) {
        transcript += e.results[i]?.[0]?.transcript ?? "";
      }
      const clean = transcript.trim();
      heardRef.current = clean;
      setHeard(clean);
    };
    r.onend = () => {
      if (rec.current !== r) return;
      try {
        r.start();
      } catch {
        /* ignore restart race */
      }
    };
    try {
      r.start();
      rec.current = r;
    } catch {
      setNote("Could not start voice typing.");
    }
  }

  const cancelVoice = () => {
    stopAudio();
    setListening(false);
    setHeard("");
    heardRef.current = "";
    setNote("");
  };

  const insertVoice = () => {
    const spoken = heardRef.current.trim();
    const w = window as SpeechWindow;
    const supported = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    stopAudio();
    setListening(false);
    setHeard("");
    heardRef.current = "";

    if (!spoken) {
      if (!supported) {
        setNote("Voice recognition isn't supported in this browser.");
      }
      return;
    }

    setText((prev) => (prev ? `${prev} ${spoken}` : spoken));
    onTranscribe?.(spoken);
    requestAnimationFrame(() => {
      resize();
      textareaRef.current?.focus();
    });
  };

  const selectedModel =
    models.find((m) => m.id === model) ?? models[0] ?? { id: "fast", label: "Fast" };

  const submit = () => {
    if (generating) {
      onStop?.();
      return;
    }
    const trimmed = text.trim();
    if (!trimmed && files.length === 0) return;
    onSend?.({ text: trimmed, model, files });
    setText("");
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl border border-line bg-bg p-3 shadow-[var(--shadow-tactile-surface)] transition-shadow focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {files.length > 0 ? (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 flex flex-wrap gap-1.5 overflow-hidden"
          >
            {files.map((file, idx) => (
              <motion.li
                key={`${file.name}-${idx}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                transition={CHIP_SPRING}
                className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-fg ring-1 ring-line"
              >
                <span className="max-w-36 truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="cursor-pointer rounded-sm border-0 bg-transparent text-muted hover:text-fg"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </motion.li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {listening ? (
          <motion.div
            key="voice-active"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={CHIP_SPRING}
            className="space-y-2.5 px-1 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex size-2 shrink-0 rounded-full bg-red-500 animate-pulse"
                aria-hidden="true"
              />
              <VoiceWaveform analyser={analyser} />
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={cancelVoice}
                  aria-label="Cancel voice typing"
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border-0 bg-surface px-2.5 text-xs font-medium text-body ring-1 ring-line hover:text-fg"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={insertVoice}
                  aria-label="Insert transcript"
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border-0 bg-blue-600 px-2.5 text-xs font-medium text-white shadow-[var(--shadow-tactile-primary)] hover:bg-blue-500"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Insert
                </button>
              </div>
            </div>

            <p className="min-h-7 text-sm text-fg">
              {heard || <span className="text-muted">Listening…</span>}
            </p>
            <p className="text-[11px] text-muted">
              Audio may be processed by a third-party speech service provided by
              your browser.
            </p>
          </motion.div>
        ) : (
          <motion.textarea
            key="text-input"
            ref={textareaRef}
            rows={2}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              resize();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={placeholder}
            aria-label="Prompt input"
            className="max-h-44 w-full resize-none border-0 bg-transparent px-1 py-1 text-base text-fg placeholder:text-muted outline-none shadow-none focus:outline-none focus-visible:shadow-none sm:text-sm"
          />
        )}
      </AnimatePresence>

      {note ? (
        <p role="alert" className="mt-1 px-1 text-xs text-destructive">
          {note}
        </p>
      ) : null}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-line pt-2.5">
        <div className="flex items-center gap-1">
          <input
            ref={fileRef}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              if (e.target.files) {
                setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
              }
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Attach files"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-body hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 sm:size-8"
          >
            <Paperclip className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (listening) cancelVoice();
              else void listen();
            }}
            aria-label={listening ? "Stop voice typing" : "Start voice typing"}
            aria-pressed={listening}
            className={cn(
              "inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 transition-colors focus-visible:ring-2 focus-visible:ring-ring/35 sm:size-8",
              listening
                ? "bg-red-500/12 text-red-600 ring-1 ring-red-500/30 dark:text-red-400"
                : "bg-transparent text-body hover:bg-surface hover:text-fg",
            )}
          >
            <Mic className="size-4" aria-hidden="true" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="listbox"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border-0 bg-surface px-2.5 text-xs font-medium text-fg ring-1 ring-line hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/35"
            >
              {selectedModel.label}
              <ChevronDown className="size-3.5 text-muted" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {menuOpen ? (
                <motion.ul
                  role="listbox"
                  aria-label="Select model"
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }
                  }
                  animate={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
                  }
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }
                  }
                  transition={{ duration: 0.14 }}
                  className="absolute bottom-full left-0 z-20 mb-2 w-48 rounded-xl border border-line bg-bg p-1 shadow-[var(--shadow-tactile-raised)]"
                >
                  {models.map((option) => (
                    <li key={option.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={option.id === model}
                        onClick={() => {
                          setModel(option.id);
                          setMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer flex-col rounded-lg border-0 px-2.5 py-1.5 text-left transition-colors",
                          option.id === model
                            ? "bg-surface text-fg"
                            : "bg-transparent text-body hover:bg-surface/70 hover:text-fg",
                        )}
                      >
                        <span className="text-xs font-medium">{option.label}</span>
                        {option.note ? (
                          <span className="text-[11px] text-muted">
                            {option.note}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={submit}
          disabled={!generating && !text.trim() && files.length === 0}
          aria-label={generating ? "Stop generating" : "Send prompt"}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
          data-cuelume-tap=""
          className={cn(
            "inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-40 sm:size-8",
            generating
              ? "bg-gradient-to-b from-neutral-700 to-neutral-900 ring-1 ring-neutral-950/60 shadow-[var(--shadow-tactile-muted)]"
              : "bg-gradient-to-b from-blue-500 to-blue-700 ring-1 ring-blue-800/70 shadow-[var(--shadow-tactile-primary)]",
          )}
        >
          {generating ? (
            <Square className="size-3.5 fill-current" aria-hidden="true" />
          ) : (
            <ArrowUp className="size-4" aria-hidden="true" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
