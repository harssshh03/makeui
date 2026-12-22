"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, Check, CheckCheck, Crosshair, FileText, Play, RotateCcw, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ExtractedField {
  id: string;
  label: string;
  value: string;
  confidence: number; // 0..1
  accepted?: boolean;
}

export interface LineItem {
  id: string;
  description: string;
  qty: string;
  amount: string;
  confidence: number;
}

export interface DocumentExtractProps {
  /** Optional simulated demo metadata */
  demoModel?: string;
  demoCost?: string;
  demoDuration?: string;
  className?: string;
}

const SOURCE_FIELDS: ExtractedField[] = [
  { id: "vendor", label: "Vendor", value: "Northstar Supply Co.", confidence: 0.99 },
  { id: "invoice_no", label: "Invoice #", value: "INV-2026-0418", confidence: 0.97 },
  { id: "issue_date", label: "Issue date", value: "Dec 18, 2026", confidence: 0.94 },
  { id: "due_date", label: "Due date", value: "Jan 17, 2027", confidence: 0.72 },
  { id: "total", label: "Total due", value: "$1,480.00", confidence: 0.98 },
];

const SOURCE_ITEMS: LineItem[] = [
  { id: "li-1", description: "UI Design Tokens Kit", qty: "1", amount: "$640.00", confidence: 0.96 },
  { id: "li-2", description: "Motion Physics Audit", qty: "2", amount: "$840.00", confidence: 0.74 },
];

const MARK =
  "cursor-pointer rounded-sm bg-neutral-900/10 px-[3px] py-px text-neutral-900 transition-[background-color,box-shadow] data-[confidence=low]:bg-amber-500/25 data-[active=true]:bg-neutral-900/20 data-[active=true]:ring-2 data-[active=true]:ring-neutral-900/50 data-[active=true]:data-[confidence=low]:bg-amber-500/40 data-[active=true]:data-[confidence=low]:ring-amber-600/55";

const ITEM_INPUT =
  "h-11 w-full rounded-md border border-line bg-surface px-2 text-base text-fg placeholder:text-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/25 sm:h-8 sm:text-xs";

const TAB_ON = "bg-bg text-fg shadow-[var(--shadow-tactile-surface)] ring-1 ring-line";
const TAB_OFF = "bg-transparent text-muted hover:text-fg";

function emptyFields(): ExtractedField[] {
  return SOURCE_FIELDS.map((f) => ({ ...f, value: "", confidence: 0, accepted: false }));
}

function emptyItems(): LineItem[] {
  return SOURCE_ITEMS.map((i) => ({ ...i, description: "", qty: "", amount: "", confidence: 0 }));
}

export function DocumentExtract({
  demoModel = "Demo model · simulated",
  demoCost = "$0.004 (simulated)",
  demoDuration = "1.8s (simulated)",
  className,
}: DocumentExtractProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const markRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const fieldRefs = React.useRef<Record<string, HTMLElement | null>>({});

  const [status, setStatus] = React.useState<"idle" | "scanning" | "done">("idle");
  const [fields, setFields] = React.useState<ExtractedField[]>(emptyFields);
  const [items, setItems] = React.useState<LineItem[]>(emptyItems);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [linePath, setLinePath] = React.useState<string | null>(null);
  const [rightTab, setRightTab] = React.useState<"fields" | "json">("fields");
  const [mobilePane, setMobilePane] = React.useState<"document" | "fields">("document");
  const [signedOff, setSignedOff] = React.useState(false);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  React.useEffect(() => clearTimer, []);

  // Draw the SVG connector between the active document mark and its field card
  const computeLine = React.useCallback((id: string | null) => {
    const root = rootRef.current;
    const markEl = id ? markRefs.current[id] : null;
    const fieldEl = id ? fieldRefs.current[id] : null;
    if (!root || !markEl || !fieldEl) {
      setLinePath(null);
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const mRect = markEl.getBoundingClientRect();
    const fRect = fieldEl.getBoundingClientRect();

    // Only draw when both panes are side by side
    if (mRect.width === 0 || fRect.width === 0 || fRect.left - mRect.right < 8) {
      setLinePath(null);
      return;
    }

    const x1 = mRect.right - rootRect.left;
    const y1 = mRect.top + mRect.height / 2 - rootRect.top;
    const x2 = fRect.left - rootRect.left;
    const y2 = fRect.top + fRect.height / 2 - rootRect.top;
    const cx = (x1 + x2) / 2;

    setLinePath(`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`);
  }, []);

  React.useEffect(() => {
    computeLine(activeId);
    const onResize = () => computeLine(activeId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeId, computeLine, rightTab, mobilePane]);

  const startExtract = () => {
    clearTimer();
    setSignedOff(false);
    setStatus("scanning");
    setFields(emptyFields());
    setItems(emptyItems());
    setActiveId(null);

    let step = 0;
    const totalSteps = SOURCE_FIELDS.length + SOURCE_ITEMS.length;

    const advance = () => {
      if (step < SOURCE_FIELDS.length) {
        const nextField = SOURCE_FIELDS[step]!;
        setFields((prev) => prev.map((f) => (f.id === nextField.id ? { ...nextField, accepted: false } : f)));
        setActiveId(nextField.id);
      } else if (step < totalSteps) {
        const nextItem = SOURCE_ITEMS[step - SOURCE_FIELDS.length]!;
        setItems((prev) => prev.map((it) => (it.id === nextItem.id ? { ...nextItem } : it)));
        setActiveId(nextItem.id);
      }

      step += 1;
      if (step <= totalSteps) {
        timerRef.current = setTimeout(advance, prefersReducedMotion ? 120 : 280);
      } else {
        setStatus("done");
        setActiveId(null);
      }
    };

    timerRef.current = setTimeout(advance, prefersReducedMotion ? 80 : 240);
  };

  const stopExtract = () => {
    clearTimer();
    setStatus("done");
  };

  const resetAll = () => {
    clearTimer();
    setStatus("idle");
    setFields(emptyFields());
    setItems(emptyItems());
    setActiveId(null);
    setLinePath(null);
    setSignedOff(false);
  };

  const acceptAll = () => {
    setFields((prev) => prev.map((f) => ({ ...f, accepted: true, confidence: Math.max(f.confidence, 0.99) })));
    setItems((prev) => prev.map((i) => ({ ...i, confidence: Math.max(i.confidence, 0.99) })));
    setSignedOff(true);
  };

  const editItem = (id: string, key: "description" | "qty" | "amount", value: string) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)));

  const isScanning = status === "scanning";
  const isIdle = status === "idle";
  const canEdit = status === "done";

  const jsonOutput = React.useMemo(
    () =>
      JSON.stringify(
        {
          signedOff,
          fields: Object.fromEntries(fields.map((f) => [f.id, f.value])),
          lineItems: items.map((i) => ({ description: i.description, qty: i.qty, amount: i.amount })),
        },
        null,
        2,
      ),
    [fields, items, signedOff],
  );

  const lowCount =
    fields.filter((f) => f.value && f.confidence < 0.85 && !f.accepted).length +
    items.filter((i) => i.description && i.confidence < 0.85).length;

  const mark = (id: string, text: string, low = false, extra?: string) => (
    <mark
      ref={(el) => {
        markRefs.current[id] = el;
      }}
      data-confidence={low ? "low" : undefined}
      data-active={activeId === id}
      onPointerEnter={() => setActiveId(id)}
      onPointerLeave={() => setActiveId(null)}
      onClick={() => setActiveId(id)}
      className={cn(MARK, extra)}
    >
      {text}
    </mark>
  );

  return (
    <div
      ref={rootRef}
      className={cn(
        "@container/extract relative w-full max-w-full rounded-2xl border border-line bg-bg p-3 text-fg shadow-[var(--shadow-tactile-surface)] sm:p-5",
        className,
      )}
    >
      {/* Connector line. Mid grey reads on both the white page and the dark panel */}
      <svg
        className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible fill-none stroke-neutral-500 stroke-2 [stroke-dasharray:5_4]"
        aria-hidden="true"
      >
        {linePath ? <path d={linePath} strokeLinecap="round" /> : null}
      </svg>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-fg ring-1 ring-line">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <div>
            <div className="text-sm font-semibold text-fg">Invoice extractor</div>
            <div className="font-mono text-[10px] text-muted">
              {demoModel} · {demoCost} · {demoDuration}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isScanning ? (
            <Button size="sm" variant="outline" onClick={stopExtract} className="min-h-[44px] sm:min-h-8">
              <Square className="size-3.5 fill-current" aria-hidden="true" />
              Stop
            </Button>
          ) : (
            <Button size="sm" onClick={startExtract} className="min-h-[44px] sm:min-h-8">
              <Play className="size-3.5 fill-current" aria-hidden="true" />
              Extract
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={isIdle || isScanning}
            onClick={resetAll}
            className="min-h-[44px] sm:min-h-8"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      {/* Pane switch, narrow containers only */}
      <div
        role="tablist"
        aria-label="Document or fields"
        className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-surface p-1 ring-1 ring-line @min-[720px]/extract:hidden"
      >
        {(["document", "fields"] as const).map((pane) => (
          <button
            key={pane}
            type="button"
            role="tab"
            aria-selected={mobilePane === pane}
            onClick={() => setMobilePane(pane)}
            className={cn(
              "min-h-[44px] cursor-pointer rounded-md border-0 text-xs font-medium capitalize transition-colors",
              mobilePane === pane ? TAB_ON : TAB_OFF,
            )}
          >
            {pane}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 @min-[720px]/extract:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* Left: invoice page, white in both themes */}
        <div
          onScroll={() => computeLine(activeId)}
          className={cn(
            "relative flex max-h-[min(560px,68dvh)] flex-col overflow-y-auto rounded-xl border border-neutral-900/15 bg-white p-4 text-gray-900 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.9),0_8px_24px_-10px_rgb(0_0_0/0.18),0_1px_3px_rgb(0_0_0/0.08)] sm:p-6",
            mobilePane !== "document" && "hidden @min-[720px]/extract:flex",
          )}
        >
          {isScanning && !prefersReducedMotion ? (
            <motion.div
              className="pointer-events-none absolute inset-x-0 z-[15] h-[3px] bg-gradient-to-r from-transparent via-neutral-900 to-transparent shadow-[0_0_18px_4px_rgb(23_23_23/0.25)]"
              initial={{ top: "0%" }}
              animate={{ top: "96%" }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
              aria-hidden="true"
            />
          ) : null}

          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-200 pb-4">
            <div>
              <span className="font-mono text-[10px] tracking-wider text-neutral-500 uppercase">Tax Invoice</span>
              <h3 className="mt-1 text-base font-bold text-neutral-900">{mark("vendor", "Northstar Supply Co.")}</h3>
            </div>
            <div className="text-right font-mono text-xs text-neutral-600">
              <div>{mark("invoice_no", "INV-2026-0418")}</div>
              <div className="mt-1">Issued: {mark("issue_date", "Dec 18, 2026")}</div>
              <div className="mt-1">Due: {mark("due_date", "Jan 17, 2027", true)}</div>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="font-mono text-[10px] tracking-wider text-neutral-500 uppercase">Line items</div>
            {SOURCE_ITEMS.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs"
              >
                {mark(item.id, item.description, item.confidence < 0.85, "font-medium")}
                <span className="font-mono text-neutral-700">
                  ×{item.qty} · {item.amount}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-neutral-200 pt-4 text-sm font-bold text-neutral-900">
            <span>Total due</span>
            {mark("total", "$1,480.00")}
          </div>
        </div>

        {/* Right: editable fields or JSON */}
        <div
          className={cn(
            "flex max-h-[min(560px,68dvh)] flex-col overflow-hidden rounded-xl border border-line bg-surface/50",
            mobilePane !== "fields" && "hidden @min-[720px]/extract:flex",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-line bg-bg px-3 py-2">
            <div role="tablist" aria-label="Output format" className="inline-flex gap-1 rounded-md bg-surface p-0.5 ring-1 ring-line">
              {(["fields", "json"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={rightTab === t}
                  onClick={() => setRightTab(t)}
                  className={cn(
                    "min-h-[44px] cursor-pointer rounded-sm border-0 px-2.5 text-xs font-medium uppercase transition-colors sm:min-h-[34px]",
                    rightTab === t ? TAB_ON : TAB_OFF,
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            {lowCount > 0 && canEdit ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                <AlertTriangle className="size-3" aria-hidden="true" />
                {lowCount} review
              </span>
            ) : signedOff ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <Check className="size-3" aria-hidden="true" />
                Signed off
              </span>
            ) : null}
          </div>

          <div onScroll={() => computeLine(activeId)} className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
            {rightTab === "json" ? (
              <pre className="m-0 overflow-x-auto rounded-lg border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-fg">
                <code>{jsonOutput}</code>
              </pre>
            ) : (
              <div className="space-y-3">
                {fields.map((field) => {
                  const isLow = field.value && field.confidence < 0.85 && !field.accepted;
                  return (
                    <div
                      key={field.id}
                      ref={(el) => {
                        fieldRefs.current[field.id] = el;
                      }}
                      onPointerEnter={() => setActiveId(field.id)}
                      onPointerLeave={() => setActiveId(null)}
                      className={cn(
                        "rounded-lg border bg-bg p-2.5 transition-colors",
                        activeId === field.id
                          ? "border-fg/50 ring-2 ring-fg/15"
                          : isLow
                            ? "border-amber-500/50"
                            : "border-line",
                      )}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label htmlFor={`ex-${field.id}`} className="text-[11px] font-medium text-muted">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-1.5">
                          {field.confidence > 0 ? (
                            <span
                              className={cn(
                                "font-mono text-[10px]",
                                isLow ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400",
                              )}
                            >
                              {Math.round(field.confidence * 100)}%
                            </span>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`Locate ${field.label} on document`}
                            onClick={() => {
                              setActiveId(field.id);
                              setMobilePane("document");
                            }}
                            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm border-0 bg-surface text-muted hover:text-fg"
                          >
                            <Crosshair className="size-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <input
                        id={`ex-${field.id}`}
                        type="text"
                        readOnly={!canEdit}
                        disabled={isScanning}
                        placeholder={isIdle ? "Press Extract to fill" : "Extracting..."}
                        value={field.value}
                        onChange={(e) => {
                          const next = e.target.value;
                          setFields((prev) => prev.map((f) => (f.id === field.id ? { ...f, value: next } : f)));
                        }}
                        className={cn(
                          "h-11 w-full rounded-md border border-line bg-surface px-2.5 text-base text-fg placeholder:text-muted outline-none sm:h-9 sm:text-sm",
                          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25",
                          (!canEdit || isScanning) && "cursor-not-allowed opacity-70",
                        )}
                      />
                    </div>
                  );
                })}

                <div className="space-y-2 pt-2">
                  <div className="font-mono text-[10px] tracking-wider text-muted uppercase">Line items</div>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      ref={(el) => {
                        fieldRefs.current[item.id] = el;
                      }}
                      onPointerEnter={() => setActiveId(item.id)}
                      onPointerLeave={() => setActiveId(null)}
                      className={cn(
                        "grid grid-cols-1 gap-2 rounded-lg border bg-bg p-2.5 @min-[720px]/extract:grid-cols-[minmax(0,1.8fr)_72px_88px] @min-[720px]/extract:items-center",
                        activeId === item.id ? "border-fg/50" : "border-line",
                      )}
                    >
                      <input
                        type="text"
                        aria-label="Line item description"
                        readOnly={!canEdit}
                        disabled={isScanning}
                        placeholder={isIdle ? "Press Extract to fill" : "Description"}
                        value={item.description}
                        onChange={(e) => editItem(item.id, "description", e.target.value)}
                        className={ITEM_INPUT}
                      />
                      <input
                        type="text"
                        aria-label="Line item quantity"
                        readOnly={!canEdit}
                        disabled={isScanning}
                        placeholder="Qty"
                        value={item.qty}
                        onChange={(e) => editItem(item.id, "qty", e.target.value)}
                        className={cn(ITEM_INPUT, "font-mono")}
                      />
                      <input
                        type="text"
                        aria-label="Line item amount"
                        readOnly={!canEdit}
                        disabled={isScanning}
                        placeholder="Amount"
                        value={item.amount}
                        onChange={(e) => editItem(item.id, "amount", e.target.value)}
                        className={cn(ITEM_INPUT, "font-mono")}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-dashed border-line bg-bg px-3 py-2.5">
            <span className="text-[11px] text-muted">
              {canEdit ? "Edit any field or line item" : isScanning ? "Scanning…" : "Waiting to extract"}
            </span>
            <Button
              size="sm"
              disabled={!canEdit || signedOff}
              success={signedOff}
              successText="Accepted"
              onClick={acceptAll}
              className="min-h-[44px] sm:min-h-8"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              Accept all
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
