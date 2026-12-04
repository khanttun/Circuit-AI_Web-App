"use client";

import { usePathname } from "next/navigation";
import { ArrowLeft, Menu, PanelLeftOpen } from "lucide-react";
import { useApp } from "@/context/app-context";

export function TopBar() {
  const pathname = usePathname();
  const {
    sidebarCollapsed,
    toggleSidebar,
    activeConversation,
    isGenerating,
    startNewConversation,
  } = useApp();
  const isSettings = pathname.startsWith("/settings");

  const title =
    pathname.startsWith("/settings")
      ? "Settings"
       : activeConversation?.title ?? "New chat";
  const showingChat = Boolean(activeConversation) && !isSettings;

  return (
    <header className="flex h-[calc(3.5rem+env(safe-area-inset-top))] min-h-14 shrink-0 items-end gap-3 border-b border-stroke bg-canvas/90 px-4 pb-2 pt-[env(safe-area-inset-top)] backdrop-blur-sm lg:h-14 lg:items-center lg:px-6 lg:py-0">
      <button
        type="button"
        onClick={showingChat ? startNewConversation : toggleSidebar}
        className="rounded-lg p-2 text-ink-soft transition hover:bg-light-sand"
        aria-label={showingChat ? "Back to new chat" : sidebarCollapsed ? "Open sidebar" : "Toggle sidebar"}
      >
        {showingChat ? (
          <ArrowLeft className="h-5 w-5" />
        ) : (
          <>
            <span className="lg:hidden">
              <Menu className="h-5 w-5" />
            </span>
            <span className="hidden lg:block">
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </span>
          </>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        <p className="text-[11px] tracking-[0.12em] text-faint">
          {isGenerating ? "GENERATING RESPONSE" : "CIRCUITAI"}
        </p>
      </div>
    </header>
  );
}
