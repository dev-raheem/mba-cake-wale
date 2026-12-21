"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/components/ui/cn";

/** Small building blocks shared by the admin panels. */

export function Panel({ title, description, actions, children }: { title: string; description?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-medium sm:text-3xl">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-cocoa-600">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl bg-white p-5 shadow-soft ring-1 ring-gold-200/60 sm:p-6", className)}>{children}</div>;
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-cocoa-500" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" /> {label}
    </p>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200" role="alert">
      {message}
      {onRetry && (
        <button type="button" onClick={onRetry} className="ml-2 font-bold underline underline-offset-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-2xl px-1 py-2 text-left"
    >
      <span>
        <span className="block text-sm font-semibold text-cocoa-900">{label}</span>
        {hint && <span className="block text-xs text-cocoa-500">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition",
          checked ? "bg-[#1f8f4e]" : "bg-cocoa-200",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}

/** Bottom bar with a save button, shown while there are unsaved changes. */
export function SaveBar({
  changes,
  saving,
  onSave,
  onDiscard,
  label,
}: {
  changes: number;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
  label: string;
}) {
  if (changes === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-200 bg-cream-50/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-12px_rgb(58_36_22/0.3)] backdrop-blur-lg">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <p className="text-sm font-semibold text-cocoa-800">
          {changes} unsaved {changes === 1 ? "change" : "changes"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className="h-11 rounded-full px-4 text-sm font-semibold text-cocoa-600 hover:text-cocoa-900 disabled:opacity-50"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-cocoa-900 px-6 text-sm font-bold text-cream-50 shadow-soft hover:bg-cocoa-800 disabled:opacity-60"
          >
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}

export const adminInput =
  "w-full rounded-xl border-0 bg-white px-3.5 text-cocoa-900 ring-1 ring-gold-200 placeholder:text-cocoa-400 focus:ring-2 focus:ring-gold-500 focus:outline-none";
