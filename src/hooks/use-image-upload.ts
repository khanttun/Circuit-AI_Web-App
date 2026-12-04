"use client";

import { useCallback, useState } from "react";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_COUNT } from "@/lib/constants";
import { createId } from "@/lib/format";
import type { Attachment } from "@/lib/types";

function isAcceptedImage(file: File) {
  if (ACCEPTED_IMAGE_TYPES.includes(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

export async function prepareImageAttachments(files: File[]) {
  const attachments: Attachment[] = [];
  let error: string | null = null;

  for (const file of files) {
    if (attachments.length >= MAX_IMAGE_COUNT) {
      error = `You can attach up to ${MAX_IMAGE_COUNT} images.`;
      break;
    }
    if (!isAcceptedImage(file)) {
      error = "Use a JPG, PNG, or WEBP image.";
      continue;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      error = "Each image must be 3 MB or smaller.";
      continue;
    }

    const url = URL.createObjectURL(file);
    try {
      attachments.push({
        id: createId("img"),
        name: file.name,
        size: file.size,
        type: file.type || "image/jpeg",
        url,
        dataUrl: await readAsDataUrl(file),
      });
    } catch {
      URL.revokeObjectURL(url);
      error = "Could not read that image. Please try another file.";
    }
  }

  return { attachments, error };
}

export function useImageUpload() {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;

    setError(null);
    setIsReading(true);

    const { attachments: next, error: nextError } = await prepareImageAttachments(incoming);
    if (nextError) setError(nextError);

    if (next.length) {
      if (attachments.length + next.length > MAX_IMAGE_COUNT) {
        setError(`You can attach up to ${MAX_IMAGE_COUNT} images.`);
      }
      setAttachments((current) => {
        const available = Math.max(0, MAX_IMAGE_COUNT - current.length);
        if (next.length > available) {
          next.slice(available).forEach((item) => URL.revokeObjectURL(item.url));
        }
        return [...current, ...next.slice(0, available)];
      });
    }
    setIsReading(false);
  }, [attachments.length]);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((item) => item.id !== id);
    });
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachments((current) => {
      current.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
    setError(null);
  }, []);

  return {
    attachments,
    error,
    isReading,
    addFiles,
    removeAttachment,
    clearAttachments,
    setError,
  };
}
