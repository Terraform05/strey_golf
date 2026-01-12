"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getVoiceEngine } from "@/lib/voice/engine";

type VoiceMode = "sportscenter" | "locker-room";

type UseVoiceOptions = {
  mode: VoiceMode;
};

export default function useVoice({ mode }: UseVoiceOptions) {
  void mode;
  const engine = useMemo(() => getVoiceEngine(), []);
  const [isSpeaking, setIsSpeaking] = useState(engine.isSpeaking);
  const [isLoading, setIsLoading] = useState(false);
  const [useDeviceFallback, setUseDeviceFallback] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, ArrayBuffer>>(new Map());

  useEffect(() => {
    engine.onStateChange = setIsSpeaking;
    return () => {
      if (engine.onStateChange === setIsSpeaking) {
        engine.onStateChange = null;
      }
    };
  }, [engine]);

  const normalizeSpeechText = useCallback((text: string) => {
    return text
      .replace(/---+/g, " ")
      .replace(/[\\*_`]/g, "")
      .replace(/[\[\]\(\){}]/g, "")
      .replace(/[•·]/g, "")
      .replace(/\s*[\r\n]+\s*/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }, []);

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
    engine.stop();
  }, [engine]);

  const toggleSpeak = useCallback(
    async (text: string) => {
      if (isSpeaking || isLoading) {
        stop();
        return;
      }

      const cleaned = normalizeSpeechText(text);
      if (!cleaned) return;

      const cached = cacheRef.current.get(cleaned);
      if (cached) {
        await engine.playFromArrayBuffer(cached.slice(0));
        return;
      }

      if (useDeviceFallback) {
        engine.speakWithDevice(cleaned);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);

      try {
        const res = await fetch("/api/voice/elevenlabs", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: cleaned }),
          signal: controller.signal,
        });
        if (!res.ok) {
          if (res.status === 429) {
            setUseDeviceFallback(true);
            engine.speakWithDevice(cleaned);
            return;
          }
          throw new Error("ElevenLabs request failed");
        }
        const audioData = await res.arrayBuffer();
        cacheRef.current.set(cleaned, audioData.slice(0));
        await engine.playFromArrayBuffer(audioData);
      } catch (error) {
        if ((error as { name?: string }).name !== "AbortError") {
          console.error("Voice playback failed", error);
        }
      } finally {
        setIsLoading(false);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [
      engine,
      isLoading,
      isSpeaking,
      normalizeSpeechText,
      stop,
      useDeviceFallback,
    ]
  );

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  return { isSpeaking, isLoading, toggleSpeak, stop, clearCache };
}
