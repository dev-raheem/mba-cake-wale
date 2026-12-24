"use client";

/**
 * "Install the app": the website added to the phone's home screen (or as a
 * laptop app), opening full screen from its own icon. See src/app/manifest.ts.
 *
 *  • Android and laptop Chrome/Edge offer installing through the
 *    `beforeinstallprompt` event: our button shows the browser's own
 *    "Install" dialog.
 *  • iPhone and iPad have no such event: the button explains Share → Add to
 *    Home Screen.
 *  • Other Android browsers (and the Instagram/Facebook in-app browser):
 *    the button explains the browser menu, or opening the site in Chrome.
 *  • Already opened as the app, or nothing to offer: no button.
 */

import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Set by INSTALL_CAPTURE_SCRIPT (install-capture.ts) when the browser offers installing before React starts. */
    __mcwInstall?: BeforeInstallPromptEvent;
  }
}

/** How this visitor can install: the browser's dialog, iPhone steps, browser-menu steps, or not at all. */
export type InstallMode = "prompt" | "ios" | "manual" | "none";

let offer: BeforeInstallPromptEvent | null = null;
let installed = false;
let started = false;
let mode: InstallMode | undefined;
const listeners = new Set<() => void>();

function isStandalone(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
}

function isIos(): boolean {
  // iPadOS reports itself as a Mac, but with touch.
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function compute(): InstallMode {
  if (installed || isStandalone()) return "none";
  if (offer) return "prompt";
  if (isIos()) return "ios";
  if (/android/i.test(navigator.userAgent)) return "manual";
  return "none";
}

function emit() {
  mode = compute();
  listeners.forEach((listener) => listener());
}

function start() {
  if (started) return;
  started = true;
  offer = window.__mcwInstall ?? null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    offer = event as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("mcw-install", () => {
    offer = window.__mcwInstall ?? offer;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    offer = null;
    emit();
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): InstallMode {
  start();
  mode ??= compute();
  return mode;
}

/** "none" during server rendering and hydration. */
export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, getSnapshot, () => "none");
}

/**
 * Starts installing. Returns "shown" when the browser's own dialog opened,
 * otherwise the mode whose steps should be shown to the customer.
 */
export async function installApp(): Promise<"shown" | InstallMode> {
  const current = offer;
  if (!current) return getSnapshot();
  offer = null; // The browser allows each offer to be used once.
  try {
    await current.prompt();
    const { outcome } = await current.userChoice;
    if (outcome === "accepted") installed = true;
    emit();
    return "shown";
  } catch {
    // The browser refused to show its dialog: show the steps instead.
    emit();
    return getSnapshot();
  }
}

/* ── "Not now" on the top bar ───────────────────────────────────────────── */

const DISMISS_KEY = "mba-cake-wale.install-bar.v1";
const DISMISS_DAYS = 7;
let dismissed: boolean | undefined;
const dismissListeners = new Set<() => void>();

function readDismissed(): boolean {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

/** True for a week after the customer closes the top bar (the menu still offers installing). */
export function useInstallBarDismissed(): boolean {
  return useSyncExternalStore(
    (listener) => {
      dismissListeners.add(listener);
      return () => {
        dismissListeners.delete(listener);
      };
    },
    () => (dismissed ??= readDismissed()),
    () => true,
  );
}

export function dismissInstallBar() {
  dismissed = true;
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    /* Private mode: hidden for this visit only. */
  }
  dismissListeners.forEach((listener) => listener());
}
