import { useSyncExternalStore } from "react";

export type AudioKind = "expr" | "ex";
export type SpeechRate = 0.8 | 1.0;

export interface SpeechState {
  isPlaying: boolean;
  activeKey: string | null;
  rate: SpeechRate;
  autoPlay: boolean;
  source: "audio" | "tts" | null;
}

export interface SpeakOptions {
  id?: string;
  kind?: AudioKind;
  rate?: SpeechRate;
  key?: string;
  silentError?: boolean;
}

export interface SpeakResult {
  ok: boolean;
  stopped?: boolean;
  source?: "audio" | "tts";
  error?: string;
}

const RATE_STORAGE_KEY = "collocation_master_speech_rate";
const AUTOPLAY_STORAGE_KEY = "collocation_master_flashcard_autoplay";

function readStoredRate(): SpeechRate {
  if (typeof window === "undefined") return 1.0;
  try {
    return window.localStorage.getItem(RATE_STORAGE_KEY) === "0.8" ? 0.8 : 1.0;
  } catch {
    return 1.0;
  }
}

function readStoredAutoPlay(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AUTOPLAY_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

let state: SpeechState = {
  isPlaying: false,
  activeKey: null,
  rate: readStoredRate(),
  autoPlay: readStoredAutoPlay(),
  source: null,
};

const listeners = new Set<() => void>();

function emitState(patch: Partial<SpeechState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export function subscribeSpeechState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSpeechState(): SpeechState {
  return state;
}

export function useSpeechState(): SpeechState {
  return useSyncExternalStore(subscribeSpeechState, getSpeechState, getSpeechState);
}

export function setSpeechRate(rate: SpeechRate): void {
  try {
    window.localStorage.setItem(RATE_STORAGE_KEY, String(rate));
  } catch {}
  if (activeAudioElement) {
    activeAudioElement.playbackRate = rate;
  }
  emitState({ rate });
}

export function setAutoPlayFlashcard(enabled: boolean): void {
  try {
    window.localStorage.setItem(AUTOPLAY_STORAGE_KEY, enabled ? "true" : "false");
  } catch {}
  emitState({ autoPlay: enabled });
}

// Tier 1 caches & active handles
const audioCache = new Map<string, HTMLAudioElement>();
const missingAudioUrls = new Set<string>();
let activeAudioElement: HTMLAudioElement | null = null;

// Tier 2 global utterance ref (prevents premature garbage collection in Chrome/Safari)
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakTimerId: number | null = null;
let playbackToken = 0;

function clearPendingTimer() {
  if (speakTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(speakTimerId);
    speakTimerId = null;
  }
}

export function stopSpeaking(): void {
  playbackToken += 1;
  clearPendingTimer();

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {}
    activeAudioElement = null;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {}
  }

  activeUtterance = null;
  if (state.isPlaying || state.activeKey !== null) {
    emitState({ isPlaying: false, activeKey: null, source: null });
  }
}

function buildAudioUrl(id: string, kind: AudioKind): string {
  const safeId = encodeURIComponent(id.trim());
  return `/audio/${kind}/${safeId}.mp3`;
}

async function tryPlayPreGeneratedAudio(
  url: string,
  rate: SpeechRate,
  key: string,
  token: number,
): Promise<boolean> {
  if (typeof window === "undefined" || typeof Audio === "undefined") return false;
  if (missingAudioUrls.has(url)) return false;

  // Quick HEAD/GET check only once per uncached URL so SPA HTML fallback never tricks HTMLAudioElement
  if (!audioCache.has(url)) {
    try {
      const head = await fetch(url, { method: "HEAD" });
      const contentType = head.headers.get("content-type") ?? "";
      if (!head.ok || contentType.includes("text/html")) {
        missingAudioUrls.add(url);
        return false;
      }
    } catch {
      missingAudioUrls.add(url);
      return false;
    }
  }

  if (token !== playbackToken) return true;

  return new Promise<boolean>((resolve) => {
    let audio = audioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = "auto";
      audioCache.set(url, audio);
    }

    let settled = false;
    const cleanup = () => {
      audio!.onended = null;
      audio!.onerror = null;
      audio!.onpause = null;
    };

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    audio.currentTime = 0;
    audio.playbackRate = rate;

    audio.onended = () => {
      cleanup();
      if (token === playbackToken) {
        activeAudioElement = null;
        emitState({ isPlaying: false, activeKey: null, source: null });
      }
    };

    audio.onerror = () => {
      cleanup();
      missingAudioUrls.add(url);
      audioCache.delete(url);
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      finish(false);
    };

    activeAudioElement = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (token !== playbackToken) {
            audio!.pause();
            finish(true);
            return;
          }
          emitState({ isPlaying: true, activeKey: key, source: "audio" });
          finish(true);
        })
        .catch(() => {
          cleanup();
          if (activeAudioElement === audio) {
            activeAudioElement = null;
          }
          finish(false);
        });
    } else {
      emitState({ isPlaying: true, activeKey: key, source: "audio" });
      finish(true);
    }
  });
}

function waitForVoices(timeoutMs = 450): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }
  const synth = window.speechSynthesis;
  const existing = synth.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      synth.removeEventListener?.("voiceschanged", onVoicesChanged);
      resolve(synth.getVoices());
    };
    const onVoicesChanged = () => finish();
    synth.addEventListener?.("voiceschanged", onVoicesChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  return (
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("en-gb") &&
        /sonia|natural|google|libby|neural/i.test(v.name),
    ) ??
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("en-us") &&
        /aria|google|natural|samantha|neural/i.test(v.name),
    ) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en-gb")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    null
  );
}

async function trySpeakWithSynthesis(
  text: string,
  rate: SpeechRate,
  key: string,
  token: number,
): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    return false;
  }

  const synth = window.speechSynthesis;
  const voices = await waitForVoices();
  if (token !== playbackToken) return true;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    const startSpeech = () => {
      if (token !== playbackToken) {
        finish(true);
        return;
      }
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        const preferred = pickEnglishVoice(voices);
        utterance.lang = preferred?.lang || "en-GB";
        if (preferred) utterance.voice = preferred;
        utterance.rate = rate === 0.8 ? 0.8 : 0.96;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Keep global reference until playback ends to avoid GC cutoff
        activeUtterance = utterance;

        const clearIfCurrent = () => {
          if (activeUtterance === utterance) {
            activeUtterance = null;
          }
          if (token === playbackToken) {
            emitState({ isPlaying: false, activeKey: null, source: null });
          }
        };

        utterance.onstart = () => {
          if (token === playbackToken) {
            emitState({ isPlaying: true, activeKey: key, source: "tts" });
          }
          finish(true);
        };

        utterance.onend = () => {
          clearIfCurrent();
          finish(true);
        };

        utterance.onerror = (event) => {
          clearIfCurrent();
          // "canceled" / "interrupted" happens when user switches to another item
          if (event.error === "canceled" || event.error === "interrupted") {
            finish(true);
          } else {
            finish(false);
          }
        };

        // Wake up paused Chrome synthesis queue before speaking
        if (synth.paused) {
          synth.resume();
        }
        emitState({ isPlaying: true, activeKey: key, source: "tts" });
        synth.speak(utterance);

        // Some Safari/Android WebViews never fire onstart immediately; check after 1200ms
        window.setTimeout(() => {
          if (!settled) {
            if (token !== playbackToken) {
              finish(true);
              return;
            }
            if (synth.speaking || synth.pending) {
              finish(true);
            } else {
              clearIfCurrent();
              finish(false);
            }
          }
        }, 1200);
      } catch {
        activeUtterance = null;
        if (token === playbackToken) {
          emitState({ isPlaying: false, activeKey: null, source: null });
        }
        finish(false);
      }
    };

    try {
      if (synth.speaking || synth.pending) {
        synth.cancel();
        speakTimerId = window.setTimeout(() => {
          speakTimerId = null;
          startSpeech();
        }, 65);
      } else {
        startSpeech();
      }
    } catch {
      finish(false);
    }
  });
}

export async function playCollocationAudio(
  text: string,
  options: SpeakOptions = {},
): Promise<SpeakResult> {
  const cleanText = text.trim();
  if (!cleanText) return { ok: false, error: "Không có nội dung để phát âm." };

  const kind: AudioKind = options.kind ?? "expr";
  const key = options.key ?? (options.id ? `${kind}:${options.id}` : `${kind}:${cleanText}`);
  const rate: SpeechRate = options.rate ?? state.rate;

  // Clicking the currently playing button toggles playback off
  if (state.isPlaying && state.activeKey === key) {
    stopSpeaking();
    return { ok: true, stopped: true };
  }

  stopSpeaking();
  const token = ++playbackToken;

  // Tier 1: Pre-generated MP3 file by ID (/audio/expr/<id>.mp3 or /audio/ex/<id>.mp3)
  if (options.id && !options.id.startsWith("custom-")) {
    const url = buildAudioUrl(options.id, kind);
    const played = await tryPlayPreGeneratedAudio(url, rate, key, token);
    if (played) {
      return { ok: true, source: "audio" };
    }
  }

  if (token !== playbackToken) {
    return { ok: true, stopped: true };
  }

  // Tier 2: Patched Web Speech API fallback
  const spoke = await trySpeakWithSynthesis(cleanText, rate, key, token);
  if (spoke) {
    return { ok: true, source: "tts" };
  }

  return {
    ok: false,
    error:
      "Không thể phát âm trên trình duyệt này (chưa có file MP3 đọc sẵn và trình duyệt chặn hoặc không hỗ trợ giọng đọc SpeechSynthesis). Hãy thử bật âm lượng, chạm lại nút loa hoặc chạy script tạo audio MP3.",
  };
}

/**
 * Backward-compatible helper that invokes the 2-tier Hybrid Audio engine.
 */
export function speakEnglish(text: string, options?: SpeakOptions): Promise<SpeakResult> {
  return playCollocationAudio(text, options);
}
