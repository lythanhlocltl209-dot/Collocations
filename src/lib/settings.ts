export interface AppSettings {
  gateEnabled: boolean;
  gateMinWords: number;
  lastGatePassedDate: string | null;
  synonymSprintBest: number;
}

const SETTINGS_KEY = "collocation_master_settings_v1";

export const DEFAULT_SETTINGS: AppSettings = {
  gateEnabled: true,
  gateMinWords: 3,
  lastGatePassedDate: null,
  synonymSprintBest: 0,
};

const listeners = new Set<() => void>();

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const minWords =
      typeof parsed.gateMinWords === "number"
        ? Math.max(3, Math.min(10, Math.round(parsed.gateMinWords)))
        : DEFAULT_SETTINGS.gateMinWords;
    return {
      gateEnabled:
        typeof parsed.gateEnabled === "boolean"
          ? parsed.gateEnabled
          : DEFAULT_SETTINGS.gateEnabled,
      gateMinWords: minWords,
      lastGatePassedDate:
        typeof parsed.lastGatePassedDate === "string"
          ? parsed.lastGatePassedDate
          : null,
      synonymSprintBest:
        typeof parsed.synonymSprintBest === "number" && Number.isFinite(parsed.synonymSprintBest)
          ? Math.max(0, Math.floor(parsed.synonymSprintBest))
          : 0,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const next: AppSettings = {
    ...loadSettings(),
    ...patch,
  };
  next.gateMinWords = Math.max(3, Math.min(10, Math.round(next.gateMinWords)));
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  }
  listeners.forEach((fn) => fn());
  return next;
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
