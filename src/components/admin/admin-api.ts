"use client";

/** Admin sign-in token (kept in this browser) and calls to /api/admin/*. */

import { useSyncExternalStore } from "react";

const TOKEN_KEY = "mba-cake-wale.admin.v1";

type Stored = { token: string; expiresAt: number };

let cache: string | null | undefined;
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    const raw = window.localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const { token, expiresAt } = JSON.parse(raw) as Stored;
    return typeof token === "string" && typeof expiresAt === "number" && expiresAt > Date.now() ? token : null;
  } catch {
    return null;
  }
}

function write(value: Stored | null) {
  cache = value?.token ?? null;
  try {
    if (value) window.localStorage.setItem(TOKEN_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* Private mode: signed in for this visit only. */
  }
  listeners.forEach((listener) => listener());
}

const getSnapshot = () => {
  if (cache === undefined) cache = read();
  return cache;
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The admin token, or null when signed out. Null during server rendering. */
export function useAdminToken(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function signOut() {
  write(null);
}

export class AdminError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        accept: "application/json",
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new AdminError(0, "No internet connection. Please try again.");
  }
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    if (response.status === 401 && token) signOut();
    const fallback = response.status === 404 ? "The order server isn't running here." : "Something went wrong. Please try again.";
    throw new AdminError(response.status, data?.error ?? fallback);
  }
  return data as T;
}

export async function signIn(password: string) {
  const { token, expiresAt } = await call<Stored>("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
  write({ token, expiresAt });
}

/** Calls an admin endpoint with the current token. Signs out on 401. */
export function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  return call<T>(path, init, getSnapshot());
}

/** Uploads a product photo; returns its address, "/api/images/<id>". */
export async function uploadPhoto(photo: Blob): Promise<string> {
  const token = getSnapshot();
  let response: Response;
  try {
    response = await fetch("/api/admin/images", {
      method: "POST",
      body: photo,
      headers: { accept: "application/json", "content-type": photo.type, ...(token ? { authorization: `Bearer ${token}` } : {}) },
    });
  } catch {
    throw new AdminError(0, "No internet connection. Please try again.");
  }
  const data = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!response.ok || !data?.url) {
    if (response.status === 401 && token) signOut();
    throw new AdminError(response.status, data?.error ?? "Couldn't upload the photo. Please try again.");
  }
  return data.url;
}

/**
 * Makes a phone photo website-ready: at most 1400 px on the long side,
 * WebP (or JPEG where the browser can't make WebP), usually 100–300 KB.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new AdminError(0, "Please choose a photo (JPG, PNG or WebP).");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new AdminError(0, "This photo can't be opened here. Please choose a JPG or PNG photo.");
  }
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new AdminError(0, "This browser can't prepare photos. Please try Chrome.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await encode("image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg", 0.85);
  if (!blob) throw new AdminError(0, "Couldn't prepare this photo. Please try another one.");
  // Very detailed photos: try once more, smaller.
  if (blob.size > 900_000) blob = (await encode(blob.type, 0.7)) ?? blob;
  if (blob.size > 1_000_000) throw new AdminError(0, "This photo is too large. Please choose a smaller one.");
  return blob;
}

const indiaDateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "21 Dec 2026, 4:05 pm", in India time. */
export function formatWhen(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : indiaDateTime.format(date);
}
