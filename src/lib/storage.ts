import { STORAGE_KEYS } from "@/lib/constants";
import type { AppSettings, Conversation } from "@/lib/types";

export const defaultSettings: AppSettings = {
  theme: "light",
};

function canUseStorage(type: "localStorage" | "sessionStorage") {
  try {
    return typeof window !== "undefined" && Boolean(window[type]);
  } catch {
    return false;
  }
}

export function loadSettings(): AppSettings {
  if (!canUseStorage("localStorage")) return defaultSettings;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { theme: parsed.theme === "dark" ? "dark" : "light" };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: AppSettings) {
  if (!canUseStorage("localStorage")) return;
  window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function loadSidebarCollapsed() {
  if (!canUseStorage("localStorage")) return false;
  return window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === "true";
}

export function saveSidebarCollapsed(collapsed: boolean) {
  if (!canUseStorage("localStorage")) return;
  window.localStorage.setItem(
    STORAGE_KEYS.sidebarCollapsed,
    collapsed ? "true" : "false",
  );
}

export function loadSessionConversations(): Conversation[] {
  if (!canUseStorage("localStorage")) return [];
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEYS.conversations) ??
      window.sessionStorage.getItem(STORAGE_KEYS.conversations);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    if (!window.localStorage.getItem(STORAGE_KEYS.conversations)) {
      window.localStorage.setItem(STORAGE_KEYS.conversations, raw);
    }
    return Array.isArray(parsed) ? parsed.filter(isConversation) : [];
  } catch {
    return [];
  }
}

export function saveSessionConversations(conversations: Conversation[]) {
  if (!canUseStorage("localStorage")) return;
  const persisted = conversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: message.createdAt,
    })),
  }));
  try {
    window.localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(persisted));
  } catch {
    // Keep the current session usable when browser storage is full or blocked.
  }
}

function isConversation(value: unknown): value is Conversation {
  if (!value || typeof value !== "object") return false;
  const conversation = value as Record<string, unknown>;
  if (
    typeof conversation.id !== "string" ||
    typeof conversation.title !== "string" ||
    typeof conversation.createdAt !== "number" ||
    typeof conversation.updatedAt !== "number" ||
    !Array.isArray(conversation.messages)
  ) return false;

  return conversation.messages.every((item) => {
    if (!item || typeof item !== "object") return false;
    const message = item as Record<string, unknown>;
    return (
      typeof message.id === "string" &&
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" &&
      typeof message.createdAt === "number"
    );
  });
}

export function loadActiveConversationId() {
  if (!canUseStorage("localStorage")) return null;
  const id =
    window.localStorage.getItem(STORAGE_KEYS.activeConversation) ??
    window.sessionStorage.getItem(STORAGE_KEYS.activeConversation);
  if (id && !window.localStorage.getItem(STORAGE_KEYS.activeConversation)) {
    window.localStorage.setItem(STORAGE_KEYS.activeConversation, id);
  }
  return id;
}

export function saveActiveConversationId(id: string | null) {
  if (!canUseStorage("localStorage")) return;
  try {
    if (!id) {
      window.localStorage.removeItem(STORAGE_KEYS.activeConversation);
      return;
    }
    window.localStorage.setItem(STORAGE_KEYS.activeConversation, id);
  } catch {
    // Keep navigation usable when browser storage is full or blocked.
  }
}
