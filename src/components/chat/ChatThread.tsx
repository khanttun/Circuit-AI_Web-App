"use client";

import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { useAutoScroll } from "@/hooks/use-auto-scroll";
import type { ChatMessage } from "@/lib/types";

export function ChatThread({
  messages,
  isGenerating,
  onRegenerate,
}: {
  messages: ChatMessage[];
  isGenerating: boolean;
  onRegenerate: () => void;
}) {
  const { scrollerRef, endRef } = useAutoScroll([
    messages.length,
    isGenerating,
    messages.at(-1)?.id,
  ]);
  const lastAssistantId = [...messages]
    .reverse()
    .find((message) => message.role === "assistant")?.id;

  return (
    <div ref={scrollerRef} className="h-full overflow-y-auto px-4 py-6 lg:px-8">
       <div
         className="mx-auto flex max-w-3xl flex-col gap-6"
         role="log"
         aria-live="polite"
         aria-relevant="additions"
         aria-label="Conversation"
       >
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onRegenerate={
              message.id === lastAssistantId && !isGenerating
                ? onRegenerate
                : undefined
            }
          />
        ))}
        {isGenerating && <TypingIndicator />}
        <div ref={endRef} />
      </div>
    </div>
  );
}
