"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, RefreshCw } from "lucide-react";
import { MarkdownContent } from "@/components/chat/MarkdownContent";
import { formatTime } from "@/lib/format";
import type { ChatMessage } from "@/lib/types";

export function MessageBubble({
  message,
  onRegenerate,
}: {
  message: ChatMessage;
  onRegenerate?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const isUser = message.role === "user";

  useEffect(() => {
    return () => {
      if (message.voiceNote?.url.startsWith("blob:")) {
        URL.revokeObjectURL(message.voiceNote.url);
      }
    };
  }, [message.voiceNote?.url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopyError(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex max-w-3xl gap-3 ${isUser ? "ml-auto flex-row-reverse" : ""}`}
    >
      <div
        className={`mt-1 h-7 w-7 shrink-0 rounded-full text-center text-[10px] font-semibold leading-7 ${
          isUser
            ? "bg-charcoal text-light-sand dark:bg-light-sand dark:text-navy"
            : "bg-navy text-light-sand"
        }`}
      >
        {isUser ? "You" : "AI"}
      </div>
      <div className={`min-w-0 flex-1 ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block max-w-full rounded-[16px] px-4 py-3 text-left ${
             isUser
               ? "chat-user-bubble rounded-tr-md"
               : "chat-assistant-bubble rounded-tl-md border"
          }`}
        >
          {message.attachments?.length ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {message.attachments.map((attachment) => (
                // User-uploaded blob previews are not remote images.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={attachment.id}
                   src={attachment.dataUrl || attachment.url}
                  alt={attachment.name}
                  className="max-h-52 max-w-full rounded-[10px] object-cover"
                />
              ))}
            </div>
          ) : null}
           {message.voiceNote ? (
             <div className="mb-3 space-y-2">
               <p
                 className={`text-xs ${
                   isUser ? "text-light-sand/75" : "text-faint"
                 }`}
               >
                 Voice note · {Math.round(message.voiceNote.durationMs / 1000)}s · transcribed
               </p>
               <audio controls preload="metadata" src={message.voiceNote.url} className="h-9 max-w-full" />
             </div>
          ) : null}
          {message.content ? (
            isUser ? (
               <p className="whitespace-pre-wrap text-[15px] leading-7">
                {message.content}
              </p>
            ) : (
              <MarkdownContent content={message.content} />
            )
          ) : null}
        </div>
        <div
          className={`mt-1.5 flex items-center gap-2 text-[11px] text-faint ${
            isUser ? "justify-end" : ""
          }`}
        >
          <time>{formatTime(message.createdAt)}</time>
          {message.content ? (
            <button
              type="button"
              onClick={copy}
              className="rounded-md p-1 hover:bg-light-sand hover:text-ink"
              aria-label="Copy message"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          ) : null}
           {onRegenerate ? (
            <button
              type="button"
              onClick={onRegenerate}
              className="rounded-md p-1 hover:bg-light-sand hover:text-ink"
              aria-label="Regenerate response"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
           ) : null}
           {copyError && <span role="status">Copy unavailable</span>}
        </div>
      </div>
    </motion.article>
  );
}
