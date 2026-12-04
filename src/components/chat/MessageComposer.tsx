"use client";

import { useRef, useState } from "react";
import { ImagePlus, SendHorizontal, X } from "lucide-react";
import { VoiceRecorder } from "@/components/voice/VoiceRecorder";
import { useImageUpload } from "@/hooks/use-image-upload";
import { cn } from "@/lib/cn";
import { ACCEPTED_IMAGE_EXTENSIONS } from "@/lib/constants";
import { formatBytes, formatDuration } from "@/lib/format";
import type { VoiceNote } from "@/lib/types";

export function MessageComposer({
  onSend,
  disabled,
  placeholder = "Ask about a component, circuit, or concept…",
  autoFocus = false,
}: {
  onSend: (payload: {
    content: string;
    attachments?: ReturnType<typeof useImageUpload>["attachments"];
    voiceNote?: VoiceNote;
  }) => Promise<boolean | void> | boolean | void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [value, setValue] = useState("");
  const [voiceNote, setVoiceNote] = useState<VoiceNote | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const {
    attachments,
    error,
    isReading,
    addFiles,
    removeAttachment,
    clearAttachments,
  } = useImageUpload();

  const canSend =
    !disabled &&
    !isReading &&
    Boolean(value.trim() || attachments.length || voiceNote);

  const submit = async () => {
    if (!canSend) return;
    const payload = {
      content: value,
      attachments: attachments.length ? attachments : undefined,
      voiceNote: voiceNote ?? undefined,
    };
    const sent = await onSend(payload);
    if (sent === false) return;
    setValue("");
    setVoiceNote(null);
    clearAttachments();
  };

  return (
    <div
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
      }}
      className={cn(
        "relative rounded-[18px] border bg-light-sand p-3 shadow-[0_8px_30px_rgba(37,39,37,0.04)] transition",
        dragging ? "border-navy" : "border-stroke",
      )}
    >
      {attachments.length > 0 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {attachments.map((attachment) => (
            <div key={attachment.id} className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.url}
                alt={attachment.name}
                className="h-20 w-20 rounded-[10px] object-cover"
              />
              <button
                type="button"
                onClick={() => removeAttachment(attachment.id)}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-charcoal p-1 text-light-sand"
                aria-label={`Remove ${attachment.name}`}
              >
                <X className="h-3 w-3" />
              </button>
              <p className="mt-1 max-w-20 truncate text-[10px] text-faint">
                {formatBytes(attachment.size)}
              </p>
            </div>
          ))}
        </div>
      )}

      {voiceNote && (
        <div className="mb-3 flex items-center justify-between rounded-[10px] border border-stroke bg-canvas px-3 py-2 text-sm">
          <p className="text-ink">
            Voice note captured · {formatDuration(voiceNote.durationMs)}
          </p>
          <p className="mr-3 hidden text-xs text-faint sm:block">
             Whisper transcription is ready when you send.
          </p>
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(voiceNote.url);
              setVoiceNote(null);
            }}
            className="rounded-md p-1 text-faint hover:text-ink"
            aria-label="Remove voice note"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <label htmlFor="message-composer" className="sr-only">
        Message
      </label>
      <textarea
        id="message-composer"
        value={value}
        autoFocus={autoFocus}
        disabled={disabled}
        rows={1}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void submit();
          }
        }}
        className="max-h-40 min-h-[52px] w-full resize-none bg-transparent px-1.5 py-2 text-[15px] leading-7 text-ink outline-none placeholder:text-faint"
      />

      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex items-center">
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED_IMAGE_EXTENSIONS}
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={disabled}
            className="rounded-[10px] p-2.5 text-ink-soft transition hover:bg-canvas hover:text-ink disabled:opacity-40"
            aria-label="Upload image"
          >
            <ImagePlus className="h-5 w-5" />
          </button>
          <VoiceRecorder
            disabled={disabled}
            onCapture={(note) => setVoiceNote(note)}
          />
        </div>
        <button
          type="button"
          onClick={() => void submit()}
          disabled={!canSend}
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-medium text-light-sand transition hover:bg-muted-navy disabled:cursor-not-allowed disabled:opacity-40"
        >
          Send
          <SendHorizontal className="h-4 w-4" />
        </button>
      </div>

      {error && <p className="mt-2 px-1 text-xs text-navy">{error}</p>}
      {isReading && (
        <p className="mt-2 px-1 text-xs text-faint">Preparing image preview…</p>
      )}
      {dragging && (
        <p className="mt-2 px-1 text-xs text-navy">Drop the image to attach it.</p>
      )}
    </div>
  );
}
