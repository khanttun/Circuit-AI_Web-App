"use client";

import { MessageComposer } from "@/components/chat/MessageComposer";
import { ChatThread } from "@/components/chat/ChatThread";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/cn";

export function ChatWorkspace() {
  const {
    activeConversation,
    isGenerating,
    sendMessage,
    regenerateLast,
    requestError,
    newConversationSignal,
  } = useApp();

  const showWelcome = !activeConversation;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">
        {showWelcome ? (
          <div className="h-full overflow-y-auto px-4 py-8 lg:px-10 lg:py-12">
            <WelcomeScreen
              onSuggestion={(_, prompt) => {
                void sendMessage({ content: prompt });
              }}
              onUpload={(attachments) => {
                void sendMessage({
                  content:
                    "Identify this electronic component from the uploaded image.",
                  attachments,
                });
              }}
            />
          </div>
        ) : (
          <ChatThread
            messages={activeConversation.messages}
            isGenerating={isGenerating}
            onRegenerate={() => void regenerateLast()}
          />
        )}
      </div>
      <div className="shrink-0 border-t border-stroke bg-canvas px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <MessageComposer
            key={newConversationSignal}
            disabled={isGenerating}
            autoFocus={!showWelcome}
            onSend={sendMessage}
            placeholder={
              showWelcome
                ? "Describe a part, drop in a photo, or start with a question…"
                : "Continue the conversation…"
            }
          />
           <p className="mt-2 px-1 text-[11px] text-faint">
             Ask about a component, measurement, or circuit behavior.
           </p>
          {requestError && (
            <div role="alert" className="status-error mt-2 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs">
              <p className="min-w-0">{requestError}</p>
              {!showWelcome && (
                <button
                  type="button"
                  onClick={() => void regenerateLast()}
                  disabled={isGenerating}
                  className={cn(
                    "shrink-0 rounded-md px-2 py-1 font-medium underline underline-offset-2",
                    "hover:no-underline disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
