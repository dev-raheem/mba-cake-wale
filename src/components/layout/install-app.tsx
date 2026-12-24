"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { Download, EllipsisVertical, Share, SquarePlus, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { dismissInstallBar, installApp, useInstallBarDismissed, useInstallMode, type InstallMode } from "@/lib/install-app";
import { Container } from "@/components/ui/container";
import { cn } from "@/components/ui/cn";

type Steps = Extract<InstallMode, "ios" | "manual">;

/** What to tap when the browser can't install the app by itself. */
function InstallSteps({ steps, id, className }: { steps: Steps; id: string; className?: string }) {
  const icon = "mx-0.5 inline size-4 -translate-y-px text-cocoa-900";
  return (
    <div id={id} role="status" className={cn("rounded-2xl bg-white p-4 text-sm leading-relaxed text-cocoa-700 ring-1 ring-gold-200", className)}>
      {steps === "ios" ? (
        <ol className="space-y-1.5">
          <li>
            <span className="font-bold text-cocoa-900">1.</span> Tap <Share className={icon} aria-hidden="true" />
            <span className="font-semibold text-cocoa-900">Share</span> at the bottom of Safari
          </li>
          <li>
            <span className="font-bold text-cocoa-900">2.</span> Choose <SquarePlus className={icon} aria-hidden="true" />
            <span className="font-semibold text-cocoa-900">Add to Home Screen</span>, then <span className="font-semibold text-cocoa-900">Add</span>
          </li>
        </ol>
      ) : (
        <ol className="space-y-1.5">
          <li>
            <span className="font-bold text-cocoa-900">1.</span> Tap the browser menu <EllipsisVertical className={icon} aria-hidden="true" />
            at the top right
          </li>
          <li>
            <span className="font-bold text-cocoa-900">2.</span> Choose <span className="font-semibold text-cocoa-900">Install app</span> or{" "}
            <span className="font-semibold text-cocoa-900">Add to Home screen</span>
          </li>
          <li className="text-xs text-cocoa-500">Inside Instagram or Facebook? First choose “Open in Chrome” from that menu.</li>
        </ol>
      )}
    </div>
  );
}

function useInstall() {
  const mode = useInstallMode();
  const [steps, setSteps] = useState<Steps | null>(null);
  async function install() {
    const result = await installApp();
    if (result === "ios" || result === "manual") setSteps((open) => (open ? null : result));
  }
  return { mode, steps, install };
}

/**
 * Slim bar at the very top of the site: "Get the app · Install". Shown only
 * where installing is possible and the site isn't already open as the app;
 * "×" hides it for a week (the phone menu still offers it).
 */
export function InstallBar() {
  const { mode, steps, install } = useInstall();
  const dismissed = useInstallBarDismissed();
  const pathname = usePathname();
  const id = useId();
  if (mode === "none" || dismissed || pathname.startsWith("/admin")) return null;

  return (
    <div className="border-b border-gold-200/70 bg-cream-100">
      <Container className="flex items-center gap-3 py-2 max-sm:px-3">
        <Image
          src="/brand/app-icon-192.png"
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-xl bg-white shadow-soft ring-1 ring-gold-200"
        />
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-bold text-cocoa-900">
            <span className="sm:hidden">Get our app</span>
            <span className="hidden sm:inline">Get the {siteConfig.name} app</span>
          </span>
          <span className="block truncate text-xs text-cocoa-600">
            Order cakes in one tap<span className="hidden sm:inline"> from your home screen</span>
          </span>
        </p>
        <button
          type="button"
          onClick={() => void install()}
          aria-expanded={mode === "prompt" ? undefined : !!steps}
          aria-controls={mode === "prompt" ? undefined : `${id}-steps`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-cocoa-900 px-4 text-sm font-bold text-cream-50 shadow-soft transition hover:bg-cocoa-800"
        >
          <Download className="size-4" aria-hidden="true" /> Install
        </button>
        <button
          type="button"
          onClick={dismissInstallBar}
          aria-label="Not now"
          title="Not now"
          className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-cocoa-500 transition hover:bg-cream-200 hover:text-cocoa-900"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </Container>
      {steps && (
        <Container className="pb-3 max-sm:px-3">
          <InstallSteps steps={steps} id={`${id}-steps`} />
        </Container>
      )}
    </div>
  );
}

/** Full-width "Install the app" button for the phone menu (shown even after the top bar is closed). */
export function InstallAppButton({ className }: { className?: string }) {
  const { mode, steps, install } = useInstall();
  const id = useId();
  if (mode === "none") return null;
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => void install()}
        aria-expanded={mode === "prompt" ? undefined : !!steps}
        aria-controls={mode === "prompt" ? undefined : `${id}-steps`}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-cocoa-900 text-sm font-semibold text-cream-50 transition hover:bg-cocoa-800"
      >
        <Download className="size-4" aria-hidden="true" /> Install the {siteConfig.name} app
      </button>
      {steps && <InstallSteps steps={steps} id={`${id}-steps`} className="mt-3 text-left" />}
    </div>
  );
}
