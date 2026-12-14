import type { ReactNode } from "react";
import { cn } from "./cn";

export const inputClasses =
  "w-full rounded-2xl border-0 bg-white px-4 text-[0.95rem] text-cocoa-900 ring-1 ring-gold-200 transition placeholder:text-cocoa-400 focus:ring-2 focus:ring-gold-500 focus:outline-none aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + hint + error, wired for screen readers via ids. */
export function Field({ id, label, error, hint, optional, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-bold text-cocoa-900">
        {label}
        {optional && <span className="ml-1 font-normal text-cocoa-500">(optional)</span>}
      </label>
      <div className="mt-2">{children}</div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-cocoa-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** aria props for a control rendered inside <Field>. */
export function fieldAria(id: string, error?: string, hasHint = false) {
  const describedBy = error ? `${id}-error` : hasHint ? `${id}-hint` : undefined;
  return {
    id,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": describedBy,
  };
}

export function Notice({ tone = "info", children, className }: { tone?: "info" | "warning" | "success"; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-4 text-sm leading-relaxed ring-1",
        tone === "info" && "bg-cream-100 text-cocoa-700 ring-gold-200",
        tone === "warning" && "bg-orange-50 text-orange-800 ring-orange-200",
        tone === "success" && "bg-[#eef8f1] text-[#1a5c34] ring-[#bfe3cb]",
        className,
      )}
    >
      {children}
    </div>
  );
}
