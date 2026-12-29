"use client";

import * as React from "react";
import { Toast } from "@base-ui/react/toast";
import { CheckIcon, CircleNotchIcon, InfoIcon, WarningIcon, XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const manager = Toast.createToastManager();

type ToastKind = "default" | "success" | "error" | "loading";

export interface ToastOptions {
  description?: React.ReactNode;
  /** One follow-up, such as Undo. Closes the toast when pressed. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. 0 keeps it until it is dismissed. */
  timeout?: number;
}

function show(kind: ToastKind, title: React.ReactNode, options: ToastOptions = {}) {
  const { action, ...rest } = options;
  const id: string = manager.add({
    type: kind,
    title,
    priority: kind === "error" ? "high" : "low",
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            action.onClick();
            manager.close(id);
          },
        }
      : undefined,
    ...rest,
  });
  return id;
}

/** Call from anywhere: toast("Saved"), toast.success(...), toast.promise(...). */
export const toast = Object.assign(
  (title: React.ReactNode, options?: ToastOptions) => show("default", title, options),
  {
    success: (title: React.ReactNode, options?: ToastOptions) => show("success", title, options),
    error: (title: React.ReactNode, options?: ToastOptions) => show("error", title, options),
    /** Follows a promise: one toast goes from loading to success or error. */
    promise: <T,>(
      promise: Promise<T>,
      text: { loading: string; success: string; error: string },
    ) =>
      manager.promise(promise, {
        loading: { title: text.loading, type: "loading" },
        success: { title: text.success, type: "success" },
        error: { title: text.error, type: "error" },
      }),
    dismiss: (id: string) => manager.close(id),
  },
);

const ICONS: Record<ToastKind, React.ReactNode> = {
  default: <InfoIcon weight="bold" className="size-4 text-muted-foreground" />,
  success: <CheckIcon weight="bold" className="size-4 text-emerald-700 dark:text-emerald-400" />,
  error: <WarningIcon weight="bold" className="size-4 text-red-600 dark:text-red-400" />,
  loading: <CircleNotchIcon weight="bold" className="size-4 animate-spin text-muted-foreground" />,
};

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      swipeDirection={["right", "down"]}
      className={cn(
        "absolute right-0 bottom-0 z-[calc(100-var(--toast-index))] w-full origin-bottom rounded-xl bg-bg text-fg shadow-[var(--shadow-tactile-raised)] select-none",
        "[--gap:10px] [--peek:10px] [--scale:calc(1-var(--toast-index)*0.05)]",
        "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--peek)))_scale(var(--scale))]",
        "transition-[transform,opacity] duration-400 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-opacity",
        // A bridge over the gap, so moving between toasts does not collapse the stack.
        "after:absolute after:top-full after:left-0 after:h-3 after:w-full after:content-['']",
        "data-[expanded]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-offset-y)*-1-var(--toast-index)*var(--gap)+var(--toast-swipe-movement-y)))]",
        "data-[starting-style]:transform-[translateY(130%)] data-[starting-style]:opacity-0",
        "data-[ending-style]:transform-[translateY(130%)] data-[ending-style]:opacity-0 data-[ending-style]:duration-250",
        "data-[ending-style]:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+120%))]",
        "data-[limited]:opacity-0 data-[swiping]:transition-none",
      )}
    >
      <Toast.Content className="flex items-start gap-3 p-3.5 transition-opacity duration-200 data-[behind]:opacity-0 data-[expanded]:opacity-100">
        <span aria-hidden="true" className="mt-0.5 shrink-0">
          {ICONS[(item.type as ToastKind) ?? "default"] ?? ICONS.default}
        </span>
        <div className="min-w-0 flex-1">
          <Toast.Title className="m-0 text-sm font-semibold" />
          <Toast.Description className="m-0 mt-0.5 text-[13px] text-body" />
        </div>
        <Toast.Action className="h-7 shrink-0 cursor-pointer rounded-md bg-surface px-2.5 text-xs font-semibold text-fg outline-none transition-colors hover:bg-accent focus-visible:shadow-[var(--focus-ring)]" />
        <Toast.Close
          aria-label="Dismiss"
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-surface hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
        >
          <XIcon className="size-3.5" aria-hidden="true" />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

/** Wrap your app once. Toasts stack in the corner and fan out on hover. */
export function ToastProvider({
  children,
  limit = 3,
  timeout = 5000,
}: {
  children: React.ReactNode;
  limit?: number;
  timeout?: number;
}) {
  return (
    <Toast.Provider toastManager={manager} limit={limit} timeout={timeout}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-[100] w-[calc(100vw-2rem)] outline-none sm:right-6 sm:bottom-6 sm:w-[22rem]">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
