"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  FileIcon,
  ImageIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const ITEM_SPRING = { type: "spring", stiffness: 420, damping: 30 } as const;

export type UploadStatus = "uploading" | "success" | "error";

export interface UploadEntry {
  id: string;
  file: File;
  previewUrl?: string;
  progress: number;
  status: UploadStatus;
  error?: string;
}

export interface FileDropzoneProps {
  /** Called for each accepted file. Report 0..100 via onProgress; throw to trigger error state. */
  onUpload?: (
    file: File,
    onProgress: (progress: number) => void,
  ) => Promise<void>;
  accept?: string;
  maxSizeBytes?: number;
  maxFiles?: number;
  multiple?: boolean;
  variant?: "default" | "compact";
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

async function simulateUpload(
  _file: File,
  onProgress: (progress: number) => void,
): Promise<void> {
  let pct = 0;
  while (pct < 100) {
    await new Promise((resolve) => setTimeout(resolve, 90 + Math.random() * 90));
    pct = Math.min(100, pct + 14 + Math.round(Math.random() * 18));
    onProgress(pct);
  }
}

export function FileDropzone({
  onUpload,
  accept,
  maxSizeBytes = 5 * 1024 * 1024,
  maxFiles = 5,
  multiple = true,
  variant = "default",
  label = "Drop files here or click to browse",
  description,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const prefersReducedMotion = useReducedMotion();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [entries, setEntries] = React.useState<UploadEntry[]>([]);
  const [zoneError, setZoneError] = React.useState<string | null>(null);
  const [shakeTick, setShakeTick] = React.useState(0);
  const previewUrlsRef = React.useRef<Set<string>>(new Set());

  React.useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const triggerShake = React.useCallback((message: string) => {
    setZoneError(message);
    setShakeTick((n) => n + 1);
  }, []);

  const runUpload = React.useCallback(
    async (entryId: string, file: File) => {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? { ...e, status: "uploading", progress: 4, error: undefined }
            : e,
        ),
      );
      const handler = onUpload ?? simulateUpload;
      try {
        await handler(file, (pct) => {
          const clamped = Math.max(0, Math.min(100, Math.round(pct)));
          setEntries((prev) =>
            prev.map((e) =>
              e.id === entryId ? { ...e, progress: clamped } : e,
            ),
          );
        });
        setEntries((prev) =>
          prev.map((e) =>
            e.id === entryId ? { ...e, status: "success", progress: 100 } : e,
          ),
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Upload failed. Try again.";
        setEntries((prev) =>
          prev.map((e) =>
            e.id === entryId ? { ...e, status: "error", error: message } : e,
          ),
        );
      }
    },
    [onUpload],
  );

  const handleFiles = React.useCallback(
    (fileList: FileList | File[]) => {
      if (disabled) return;
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      setZoneError(null);
      const remainingSlots = Math.max(0, maxFiles - entries.length);
      if (remainingSlots === 0) {
        triggerShake(`Maximum of ${maxFiles} files reached.`);
        return;
      }

      const toProcess = incoming.slice(0, remainingSlots);
      if (incoming.length > remainingSlots) {
        triggerShake(
          `Only ${remainingSlots} more file${remainingSlots === 1 ? "" : "s"} allowed.`,
        );
      }

      const nextEntries: UploadEntry[] = [];
      for (const file of toProcess) {
        if (!matchesAccept(file, accept)) {
          triggerShake(`"${file.name}" isn't an accepted file type.`);
          continue;
        }
        const id = `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const isImage = file.type.startsWith("image/");
        const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
        if (previewUrl) previewUrlsRef.current.add(previewUrl);

        if (file.size > maxSizeBytes) {
          nextEntries.push({
            id,
            file,
            previewUrl,
            progress: 0,
            status: "error",
            error: `Exceeds ${formatBytes(maxSizeBytes)} limit`,
          });
          triggerShake(`"${file.name}" exceeds ${formatBytes(maxSizeBytes)}.`);
        } else {
          nextEntries.push({
            id,
            file,
            previewUrl,
            progress: 0,
            status: "uploading",
          });
        }
      }

      if (nextEntries.length === 0) return;
      setEntries((prev) => [...nextEntries, ...prev]);

      for (const entry of nextEntries) {
        if (entry.status === "uploading") {
          void runUpload(entry.id, entry.file);
        }
      }
    },
    [accept, disabled, entries.length, maxFiles, maxSizeBytes, runUpload, triggerShake],
  );

  const removeEntry = (id: string) => {
    setEntries((prev) => {
      const target = prev.find((e) => e.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((e) => e.id !== id);
    });
  };

  const isCompact = variant === "compact";
  const helper =
    description ??
    `Up to ${maxFiles} file${maxFiles === 1 ? "" : "s"}, ${formatBytes(maxSizeBytes)} each${accept ? ` · ${accept}` : ""}`;

  return (
    <div className={cn("w-full space-y-3", className)}>
      <motion.div
        key={shakeTick}
        animate={
          shakeTick > 0 && !prefersReducedMotion
            ? { x: [0, -7, 7, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.34 }}
      >
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          aria-label={label}
          onClick={() => {
            if (!disabled) inputRef.current?.click();
          }}
          onKeyDown={(e) => {
            if (disabled) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsDragging(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!disabled && e.dataTransfer.files.length > 0) {
              handleFiles(e.dataTransfer.files);
            }
          }}
          className={cn(
            "relative flex cursor-pointer flex-col items-center justify-center rounded-2xl text-center transition-[background-color,scale] outline-none select-none",
            "focus-visible:shadow-[var(--focus-ring)]",
            isCompact ? "px-4 py-5" : "px-6 py-8",
            isDragging
              ? "scale-[1.01] bg-brand/12"
              : "bg-surface hover:bg-accent",
            zoneError && "bg-destructive/8",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(e) => {
              if (e.target.files) handleFiles(e.target.files);
              e.target.value = "";
            }}
            hidden
            aria-label="Choose files"
            tabIndex={-1}
          />

          <motion.span
            aria-hidden="true"
            animate={
              isDragging && !prefersReducedMotion
                ? { y: -4, scale: 1.08 }
                : { y: 0, scale: 1 }
            }
            transition={ITEM_SPRING}
            className={cn(
              "inline-flex items-center justify-center rounded-lg bg-bg text-fg shadow-[var(--shadow-tactile-surface)]",
              isCompact ? "mb-2 size-8" : "mb-3 size-10",
            )}
          >
            <UploadSimpleIcon className={isCompact ? "size-4" : "size-5"} />
          </motion.span>

          <p className="text-sm font-medium text-fg">{label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {zoneError ? (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-xs font-medium text-destructive"
          >
            <WarningCircleIcon weight="bold" className="size-3.5 shrink-0" aria-hidden="true" />
            {zoneError}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <ul className="space-y-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.li
              key={entry.id}
              layout={!prefersReducedMotion}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.98 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: 12, scale: 0.97 }
              }
              transition={prefersReducedMotion ? { duration: 0.1 } : ITEM_SPRING}
              className="flex items-center gap-3 rounded-lg bg-bg p-2.5 shadow-[var(--shadow-tactile-surface)]"
            >
              {/* Preview or icon */}
              <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-surface">
                {entry.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.previewUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    {entry.file.type.startsWith("image/") ? (
                      <ImageIcon weight="bold" className="size-4" aria-hidden="true" />
                    ) : (
                      <FileIcon weight="bold" className="size-4" aria-hidden="true" />
                    )}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-fg">
                    {entry.file.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {formatBytes(entry.file.size)}
                  </span>
                </div>

                {entry.status === "error" ? (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                    <WarningCircleIcon weight="bold" className="size-3 shrink-0" aria-hidden="true" />
                    {entry.error ?? "Upload failed"}
                  </p>
                ) : (
                  <div className="flex items-center gap-2">
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={entry.progress}
                      aria-label={`Upload progress for ${entry.file.name}`}
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent"
                    >
                      <motion.div
                        initial={false}
                        animate={{ width: `${entry.progress}%` }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                        className={cn(
                          "h-full rounded-full",
                          entry.status === "success"
                            ? "bg-success"
                            : "bg-gradient-to-r from-brand to-brand",
                        )}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right font-mono text-[11px] text-muted-foreground">
                      {entry.progress}%
                    </span>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {entry.status === "success" ? (
                  <CheckCircleIcon weight="bold"
                    className="size-4 text-success"
                    aria-label="Uploaded"
                  />
                ) : entry.status === "error" ? (
                  <button
                    type="button"
                    onClick={() => void runUpload(entry.id, entry.file)}
                    aria-label={`Retry ${entry.file.name}`}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-body hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                  >
                    <ArrowCounterClockwiseIcon weight="bold" className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => removeEntry(entry.id)}
                  aria-label={`Remove ${entry.file.name}`}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  <XIcon className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
