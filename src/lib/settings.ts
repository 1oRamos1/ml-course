"use client";

import { useSyncExternalStore } from "react";

/**
 * Per-browser settings. The API key is stored only in this browser's localStorage and is sent
 * only to api.anthropic.com. It is never part of the site or the repository.
 */
export type Effort = "low" | "medium" | "high";

export interface Settings {
  apiKey: string;
  model: string;
  effort: Effort;
}

export const DEFAULT_MODEL = "claude-opus-5-5";
const KEY = "mlc-settings-v1";
const DEFAULTS: Settings = { apiKey: "", model: DEFAULT_MODEL, effort: "medium" };

let cache: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  if (cache) return cache;
  try {
    const s = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    cache = s ? { ...DEFAULTS, ...(JSON.parse(s) as Partial<Settings>) } : DEFAULTS;
  } catch {
    cache = DEFAULTS;
  }
  return cache;
}

export function saveSettings(next: Partial<Settings>) {
  cache = { ...getSettings(), ...next };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: settings last for this tab only.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, () => DEFAULTS);
}
