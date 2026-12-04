"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { CircuitIllustration } from "@/components/brand/CircuitIllustration";
import { SuggestionCards } from "@/components/chat/SuggestionCards";
import { ACCEPTED_IMAGE_EXTENSIONS, APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { prepareImageAttachments } from "@/hooks/use-image-upload";
import type { Attachment, SuggestionId } from "@/lib/types";

export function WelcomeScreen({
  onSuggestion,
  onUpload,
}: {
  onSuggestion: (id: SuggestionId, prompt: string) => void;
  onUpload: (attachments: Attachment[]) => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-faint">
            {APP_TAGLINE}
          </p>
          <h1 className="mt-3 max-w-xl text-[2.05rem] font-semibold leading-[1.15] tracking-[-0.045em] text-ink sm:text-[2.45rem]">
            Understand what&apos;s behind every circuit.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-7 text-ink-soft">
            {APP_NAME} identifies electronic components, explains how they
             function, and helps you read circuits through images and
             conversation.
          </p>
        </div>
        <CircuitIllustration className="w-full overflow-hidden rounded-[24px] border border-stroke" />
      </div>
      <WelcomeUpload onUpload={onUpload} />
      <SuggestionCards onSelect={onSuggestion} />
    </div>
  );
}

function WelcomeUpload({
  onUpload,
}: {
  onUpload: (attachments: Attachment[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingest = async (files: FileList | File[]) => {
    const { attachments, error: nextError } = await prepareImageAttachments(Array.from(files));
    setError(nextError);
    if (attachments.length) onUpload(attachments);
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
          if (event.dataTransfer.files.length) void ingest(event.dataTransfer.files);
      }}
      className={cn(
        "flex flex-col items-start justify-between gap-4 rounded-[16px] border border-dashed px-5 py-5 sm:flex-row sm:items-center",
        dragging ? "border-navy bg-light-sand" : "border-stroke bg-light-sand/70",
      )}
    >
      <div>
        <p className="text-sm font-semibold text-ink">Identify from a photograph</p>
        <p className="mt-1 max-w-xl text-sm leading-6 text-faint">
          Drop a JPG, PNG, or WEBP of a component or board — or browse from
          your device. Images stay in the browser until the vision API is connected.
        </p>
        {error && <p className="mt-2 text-xs text-navy">{error}</p>}
      </div>
      <div>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_IMAGE_EXTENSIONS}
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files) void ingest(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-medium text-light-sand hover:bg-muted-navy"
        >
          <ImagePlus className="h-4 w-4" />
          Upload image
        </button>
      </div>
    </div>
  );
}
