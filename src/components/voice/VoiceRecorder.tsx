"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AudioLines, Mic, Square, X } from "lucide-react";
import { formatDuration } from "@/lib/format";
import { createId } from "@/lib/format";
import type { VoiceNote } from "@/lib/types";

type RecorderState = "idle" | "recording" | "denied" | "unsupported";

export function VoiceRecorder({
  disabled,
  onCapture,
}: {
  disabled?: boolean;
  onCapture: (note: VoiceNote) => void;
}) {
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => stopTracks();
  }, []);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
  };

  const start = async () => {
    if (disabled) return;
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setState("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.start();
      mediaRef.current = recorder;
      startedAtRef.current = Date.now();
      setElapsed(0);
      setState("recording");
      timerRef.current = window.setInterval(() => {
        setElapsed(Date.now() - startedAtRef.current);
      }, 200);
    } catch {
      setState("denied");
    }
  };

  const cancel = () => {
    mediaRef.current?.stop();
    mediaRef.current = null;
    chunksRef.current = [];
    stopTracks();
    setState("idle");
    setElapsed(0);
  };

  const stop = () => {
    const recorder = mediaRef.current;
    if (!recorder) return;
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType || "audio/webm",
      });
      const url = URL.createObjectURL(blob);
      onCapture({
        id: createId("voice"),
        durationMs: Date.now() - startedAtRef.current,
        url,
        blob,
        mimeType: blob.type,
      });
      stopTracks();
      setState("idle");
      setElapsed(0);
    };
    recorder.stop();
    mediaRef.current = null;
  };

  if (state === "recording") {
    return (
      <div
        className="absolute inset-x-3 bottom-3 z-10 flex min-h-[92px] items-center gap-3 rounded-[14px] border border-navy/20 bg-canvas px-3 py-3 shadow-[0_12px_32px_rgba(37,39,37,0.14)] sm:px-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-light-sand">
          <AudioLines className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <motion.span
              className="h-2 w-2 rounded-full bg-navy"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <p className="text-sm font-semibold text-ink">Listening</p>
            <span className="font-mono text-xs tabular-nums text-faint">
              {formatDuration(elapsed)}
            </span>
          </div>
          <div className="mt-2 flex h-4 items-center gap-1" aria-hidden="true">
            {[0.45, 0.8, 1, 0.6, 0.9, 0.5, 0.75, 0.4, 0.65, 0.9, 0.55, 0.75].map((scale, index) => (
              <motion.span
                key={index}
                className="w-1 rounded-full bg-muted-navy"
                animate={{ scaleY: [scale, 1, scale] }}
                transition={{ duration: 0.7 + index * 0.04, repeat: Infinity, delay: index * 0.04 }}
                style={{ height: `${10 + scale * 8}px` }}
              />
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={cancel}
            className="rounded-[10px] p-2.5 text-faint transition hover:bg-light-sand hover:text-ink"
            aria-label="Cancel recording"
            title="Cancel recording"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={stop}
            className="flex h-10 items-center gap-2 rounded-[10px] bg-navy px-3 text-sm font-medium text-light-sand transition hover:bg-muted-navy"
            aria-label="Stop recording"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Done</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={start}
        disabled={disabled}
        className="rounded-[10px] p-2.5 text-ink-soft transition hover:bg-canvas hover:text-ink disabled:opacity-40"
        aria-label="Start voice input"
      >
        <Mic className="h-5 w-5" />
      </button>
      {state === "denied" && (
        <p className="absolute bottom-full right-0 mb-2 w-48 rounded-lg border border-stroke bg-light-sand px-3 py-2 text-xs text-ink">
          Microphone access was declined. Enable it in the browser to record.
        </p>
      )}
      {state === "unsupported" && (
        <p className="absolute bottom-full right-0 mb-2 w-48 rounded-lg border border-stroke bg-light-sand px-3 py-2 text-xs text-ink">
          Voice capture is not available in this browser.
        </p>
      )}
    </div>
  );
}
