"use client";

import * as React from "react";

import { Btn, field, Mark, Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export interface ContactProps {
  title: string;
  onSend: (message: ContactMessage) => Promise<void>;
  /** The other ways to reach you. */
  ways: { icon: React.ReactNode; label: string; value: string; href: string }[];
  image?: { src: string; alt: string };
  className?: string;
}

const EMPTY: ContactMessage = { name: "", email: "", message: "" };

/** Tells you what is missing only after you tried to send, and puts you in the right field. */
export function Contact({ title, onSend, ways, image, className }: ContactProps) {
  const id = React.useId();
  const [form, setForm] = React.useState(EMPTY);
  const [tried, setTried] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle");
  const wrong = {
    name: form.name.trim() ? "" : "What should we call you?",
    email: /^\S+@\S+\.\S+$/.test(form.email) ? "" : "We need this to answer you.",
    message: form.message.trim().length > 3 ? "" : "A few words are enough.",
  };
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const first = (["name", "email", "message"] as const).find((k) => wrong[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    setState("busy");
    await onSend(form);
    setState("sent");
  };
  const box = (key: keyof ContactMessage, label: string, more: React.ComponentProps<"input"> = {}) => {
    const bad = tried && wrong[key];
    const shared = {
      id: `${id}-${key}`,
      name: key,
      value: form[key],
      "aria-invalid": Boolean(bad),
      "aria-describedby": `${id}-${key}-said`,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
    };
    return (
      <div>
        <label htmlFor={shared.id} className="mb-2 block text-[13px] font-medium">
          {label}
        </label>
        {key === "message" ? <textarea rows={4} {...shared} className={cn(field, "h-auto resize-none py-2.5 leading-relaxed", bad && "bg-destructive/10")} /> : <input {...more} {...shared} className={cn(field, bad && "bg-destructive/10")} />}
        <p id={`${id}-${key}-said`} role={bad ? "alert" : undefined} className="m-0 h-6 pt-1 text-[13px] text-destructive">
          {bad || null}
        </p>
      </div>
    );
  };
  return (
    <section data-slot="contact" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <div className="grid gap-3 @xl:grid-cols-[1.25fr_1fr]">
        <div className="relative min-h-[27rem] p-5 @3xl:p-8">
          {state === "sent" ? (
            <div role="status" className="grid h-full place-content-center justify-items-center gap-2 text-center">
              <Mark state="done" className="size-11" />
              <h2 className="mt-3 mb-0 text-xl font-semibold tracking-[-0.02em]">Got it, {form.name.split(" ")[0]}</h2>
              <p className="m-0 text-muted-foreground">You will hear from us before tomorrow evening.</p>
              <Btn
                className="mt-3"
                onClick={() => {
                  setForm(EMPTY);
                  setTried(false);
                  setState("idle");
                }}
              >
                Write another
              </Btn>
            </div>
          ) : (
            <form noValidate onSubmit={send}>
              <h2 className="mt-0 mb-6 text-3xl leading-[1.08] font-semibold tracking-[-0.035em]">{title}</h2>
              <div className="grid gap-x-3 @md:grid-cols-2">
                {box("name", "Name", { autoComplete: "name" })}
                {box("email", "Email", { type: "email", autoComplete: "email" })}
              </div>
              {box("message", "Message")}
              <Btn type="submit" tone="solid" disabled={state === "busy"} className="mt-1 h-10 min-w-32 px-5 text-sm disabled:opacity-100">
                <Swap id={state}>{state === "busy" ? <Spin /> : "Send"}</Swap>
              </Btn>
            </form>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.src} alt={image.alt} className="h-40 w-full rounded-[22px] object-cover @xl:h-auto @xl:min-h-0 @xl:flex-1 @xl:basis-0" />
          ) : null}
          <ul className="m-0 flex list-none flex-col rounded-[22px] bg-accent p-1.5">
            {ways.map((w) => (
              <li key={w.label}>
                <a href={w.href} className="flex items-center gap-3 rounded-2xl p-2.5 text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-bg text-body [&>svg]:size-5">{w.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-muted-foreground">{w.label}</span>
                    <span className="block truncate font-medium">{w.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
