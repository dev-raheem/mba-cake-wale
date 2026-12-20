"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";

type Status = "idle" | "copied";

/**
 * Shares the website: the phone's own share sheet (WhatsApp, Instagram, SMS…)
 * where the browser has one, otherwise the link is copied, and as a last
 * resort WhatsApp opens with the message ready to send.
 */
async function shareSite(): Promise<Status> {
  const { title, text } = siteConfig.share;
  const url = siteConfig.url;
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
    } catch {
      /* Closed the share sheet, or the browser refused: nothing to do. */
    }
    return "idle";
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return "copied";
  } catch {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer");
    return "idle";
  }
}

function useShare() {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const share = async () => {
    const result = await shareSite();
    setStatus(result);
    if (result === "copied") {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setStatus("idle"), 2200);
    }
  };
  return { status, share };
}

/** Full-width button for the mobile menu. */
export function ShareAppButton({ label = `Share ${siteConfig.name} with friends`, className }: { label?: string; className?: string }) {
  const { status, share } = useShare();
  const copied = status === "copied";
  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        "flex h-13 w-full items-center justify-center gap-2 rounded-full border border-gold-300/70 bg-white text-sm font-semibold text-cocoa-900 transition hover:border-gold-500",
        className,
      )}
    >
      {copied ? <Check className="size-4 text-[#11743a]" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Link copied!" : label}</span>
    </button>
  );
}
