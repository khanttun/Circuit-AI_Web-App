"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  MessageSquarePlus,
  MessagesSquare,
  PanelLeftClose,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/cn";
import { formatRelativeTime } from "@/lib/format";

export function Sidebar({
  variant,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const {
    conversations,
    activeConversationId,
    sidebarCollapsed,
    startNewConversation,
    selectConversation,
    deleteConversation,
    toggleSidebar,
  } = useApp();

  const collapsed = variant === "desktop" && sidebarCollapsed;
  const router = useRouter();
  const sortedConversations = [...conversations].sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-stroke bg-canvas",
        collapsed ? "w-[76px] px-3" : "w-[280px] px-4",
      )}
    >
      <div className={cn("flex items-center py-5", collapsed ? "justify-center" : "justify-between")}>
        <Logo collapsed={collapsed} />
        {variant === "desktop" && !collapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            className="rounded-lg p-2 text-faint transition hover:bg-light-sand hover:text-ink"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <button
        type="button"
         onClick={() => {
           startNewConversation();
           onNavigate?.();
           router.push("/");
         }}
        className={cn(
          "flex items-center rounded-[10px] bg-navy text-light-sand transition hover:bg-muted-navy",
         collapsed ? "h-11 w-11 justify-center self-center" : "h-11 w-full gap-2 px-3 text-sm font-medium",
         )}
         aria-label="New chat"
      >
        <MessageSquarePlus className="h-4 w-4" />
         {!collapsed && "New chat"}
       </button>

      <div className="mt-6 min-h-0 flex-1">
        {!collapsed && (
          <p className="mb-2 px-1 text-[11px] font-medium tracking-[0.16em] text-faint">
            CHATS
          </p>
        )}
        <div className="h-full space-y-1 overflow-y-auto pb-4">
          {conversations.length === 0 && !collapsed && (
            <p className="px-2 py-3 text-sm leading-6 text-faint">
              Your conversations will appear here.
            </p>
          )}
          {sortedConversations.map((conversation) => {
            const active = conversation.id === activeConversationId;
            return (
              <div
                key={conversation.id}
                 className={cn(
                   "history-row group relative rounded-[10px] transition",
                   active ? "history-row-active" : "hover:bg-light-sand/70",
                 )}
              >
                <button
                  type="button"
                    onClick={() => {
                      selectConversation(conversation.id);
                      onNavigate?.();
                      router.push("/");
                    }}
                   className={cn(
                     "flex w-full items-start gap-2 rounded-[10px] px-2.5 py-2 text-left focus-visible:outline-none",
                     collapsed && "justify-center px-0",
                   )}
                   aria-pressed={active}
                   title={conversation.title}
                >
                  <MessagesSquare
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      active ? "text-navy" : "text-faint",
                    )}
                  />
                  {!collapsed && (
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ink">
                        {conversation.title}
                      </span>
                      <span className="block text-[11px] text-faint">
                        {formatRelativeTime(conversation.updatedAt)}
                      </span>
                    </span>
                  )}
                </button>
                {!collapsed && (
                   <button
                     type="button"
                     onClick={() => {
                       if (window.confirm(`Delete "${conversation.title}"?`)) {
                         deleteConversation(conversation.id);
                       }
                     }}
                     className="absolute right-2 top-2 rounded-md p-1 text-faint opacity-70 transition hover:bg-canvas hover:text-ink focus-visible:opacity-100 focus-visible:outline-none sm:opacity-0 sm:group-hover:opacity-100"
                     aria-label={`Delete ${conversation.title}`}
                     title="Delete conversation"
                   >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className={cn("border-t border-stroke py-4", collapsed && "flex justify-center")}>
        <Link
          href="/settings"
          onClick={onNavigate}
          className={cn(
            "flex items-center rounded-[10px] text-sm text-ink-soft transition hover:bg-light-sand hover:text-ink",
            collapsed ? "h-11 w-11 justify-center" : "gap-2.5 px-2.5 py-2",
          )}
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
          {!collapsed && "Settings"}
        </Link>
      </div>
    </aside>
  );
}

export function MobileDrawer() {
  const { mobileNavOpen, setMobileNavOpen } = useApp();

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen, setMobileNavOpen]);

  if (!mobileNavOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <button
        type="button"
        className="absolute inset-0 bg-charcoal/30"
        aria-label="Close navigation"
        onClick={() => setMobileNavOpen(false)}
      />
      <motion.div
        initial={{ x: -24, opacity: 0.6 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative h-full w-[min(280px,86vw)] bg-canvas shadow-xl"
      >
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="absolute right-3 top-3 z-10 rounded-lg p-2 text-faint transition hover:bg-light-sand hover:text-ink"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
        <Sidebar variant="mobile" onNavigate={() => setMobileNavOpen(false)} />
      </motion.div>
    </div>
  );
}
