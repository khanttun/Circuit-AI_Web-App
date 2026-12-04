"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createId, titleFromMessage } from "@/lib/format";
import {
  defaultSettings,
  loadActiveConversationId,
  loadSessionConversations,
  loadSettings,
  loadSidebarCollapsed,
  saveActiveConversationId,
  saveSessionConversations,
  saveSettings,
  saveSidebarCollapsed,
} from "@/lib/storage";
import type {
  AppSettings,
  Attachment,
  ChatMessage,
  ConnectionStatus,
  Conversation,
  VoiceNote,
} from "@/lib/types";

type SendPayload = {
  content: string;
  attachments?: Attachment[];
  voiceNote?: VoiceNote;
};

type AppContextValue = {
  hydrated: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversation: Conversation | null;
  isGenerating: boolean;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  settings: AppSettings;
  connectionStatus: ConnectionStatus;
  connectionMessage: string;
  newConversationSignal: number;
  setMobileNavOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  startNewConversation: () => void;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  sendMessage: (payload: SendPayload) => Promise<boolean>;
  regenerateLast: () => Promise<void>;
  testConnection: () => Promise<void>;
  requestError: string | null;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("idle");
  const [connectionMessage, setConnectionMessage] = useState(
    "Not tested in this session",
  );
  const generatingRef = useRef(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [newConversationSignal, setNewConversationSignal] = useState(0);

  useEffect(() => {
    const storedConversations = loadSessionConversations();
    const storedActive = loadActiveConversationId();
    setConversations(storedConversations);
    setActiveConversationId(
      storedActive && storedConversations.some((c) => c.id === storedActive)
        ? storedActive
        : null,
    );
    setSidebarCollapsed(loadSidebarCollapsed());
    setSettings(loadSettings());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSessionConversations(conversations);
    saveActiveConversationId(activeConversationId);
  }, [hydrated, conversations, activeConversationId]);

  useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
  }, [hydrated, settings]);

  useEffect(() => {
    if (!hydrated) return;
    saveSidebarCollapsed(sidebarCollapsed);
  }, [hydrated, sidebarCollapsed]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );

  const toggleSidebar = useCallback(() => {
    if (window.innerWidth < 1024) {
      setMobileNavOpen((open) => !open);
      return;
    }
    setSidebarCollapsed((value) => !value);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const startNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setMobileNavOpen(false);
    setRequestError(null);
    setNewConversationSignal((value) => value + 1);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setMobileNavOpen(false);
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setConversations((current) => current.filter((item) => item.id !== id));
    setActiveConversationId((current) => (current === id ? null : current));
  }, []);

  const appendAssistantReply = useCallback(
    async (conversationId: string, userMessage: ChatMessage, baseMessages?: ChatMessage[]) => {
      generatingRef.current = true;
      setIsGenerating(true);
      setRequestError(null);
      try {
        const history = baseMessages ?? conversations.find((item) => item.id === conversationId)?.messages ?? [];
        const messages = (baseMessages ? history : [...history, userMessage])
          .map((message) => {
            const imageParts = message.attachments?.flatMap((attachment) =>
              attachment.dataUrl
                ? [{ type: "image_url" as const, image_url: { url: attachment.dataUrl } }]
                : [],
            ) ?? [];
            return {
              role: message.role,
              content: imageParts.length
                ? [{ type: "text" as const, text: message.content || "Analyze this electronic component image." }, ...imageParts]
                : message.content,
            };
          });
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
        });
        const result = (await response.json()) as { content?: string; error?: string };
        if (!response.ok || !result.content) throw new Error(result.error || "The AI service could not respond.");
        const assistantMessage: ChatMessage = {
          id: createId("msg"),
          role: "assistant",
          content: result.content,
          createdAt: Date.now(),
        };
        setConversations((current) =>
          current.map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, updatedAt: Date.now(), messages: [...conversation.messages, assistantMessage] }
              : conversation,
          ),
        );
      } catch (error) {
        setRequestError(error instanceof Error ? error.message : "The AI service could not respond.");
        return false;
      } finally {
        generatingRef.current = false;
        setIsGenerating(false);
      }
      return true;
    },
    [conversations],
  );

  const sendMessage = useCallback(
    async ({ content, attachments, voiceNote }: SendPayload) => {
      if (generatingRef.current) return false;
      setRequestError(null);
      let trimmed = content.trim();
      if (voiceNote?.blob) {
        generatingRef.current = true;
        setIsGenerating(true);
        try {
          const formData = new FormData();
          formData.append("file", voiceNote.blob, `recording.${voiceNote.mimeType?.split("/")[1] || "webm"}`);
          const response = await fetch("/api/transcribe", { method: "POST", body: formData });
          const result = (await response.json()) as { text?: string; error?: string };
          if (!response.ok || !result.text) throw new Error(result.error || "Audio transcription failed.");
          trimmed = trimmed ? `${trimmed}\n\n${result.text}` : result.text;
        } catch (error) {
          setRequestError(error instanceof Error ? error.message : "Audio transcription failed.");
          generatingRef.current = false;
          setIsGenerating(false);
          return false;
        }
      }
      if (!trimmed && !attachments?.length && !voiceNote) return false;

      const userMessage: ChatMessage = {
        id: createId("msg"),
        role: "user",
        content: trimmed,
        createdAt: Date.now(),
        attachments,
        voiceNote,
      };

      let conversationId = activeConversationId;
      if (!conversationId) {
        conversationId = createId("convo");
        const conversation: Conversation = {
          id: conversationId,
          title: titleFromMessage(trimmed || "Image analysis"),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [userMessage],
        };
        setConversations((current) => [conversation, ...current]);
        setActiveConversationId(conversationId);
      } else {
        setConversations((current) =>
          current.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  title:
                    conversation.messages.length === 0
                      ? titleFromMessage(trimmed || "Image analysis")
                      : conversation.title,
                  updatedAt: Date.now(),
                  messages: [...conversation.messages, userMessage],
                }
              : conversation,
          ),
        );
      }

      return appendAssistantReply(conversationId, userMessage);
    },
    [activeConversationId, appendAssistantReply],
  );

  const regenerateLast = useCallback(async () => {
    if (!activeConversation || generatingRef.current) return;
    const lastUser = [...activeConversation.messages]
      .reverse()
      .find((message) => message.role === "user");
    if (!lastUser) return;

    setConversations((current) =>
      current.map((conversation) => {
        if (conversation.id !== activeConversation.id) return conversation;
        const messages = [...conversation.messages];
        if (messages.at(-1)?.role === "assistant") messages.pop();
        return { ...conversation, messages, updatedAt: Date.now() };
      }),
    );

    const history = [...activeConversation.messages];
    if (history.at(-1)?.role === "assistant") history.pop();
    await appendAssistantReply(activeConversation.id, lastUser, history);
  }, [activeConversation, appendAssistantReply]);

  const testConnection = useCallback(async () => {
    setConnectionStatus("checking");
    setConnectionMessage("Checking Groq configuration…");
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const result = (await response.json()) as { ok?: boolean; message?: string; missingModels?: string[] };
      const missingModels = result.missingModels?.join(", ");
      if (!response.ok || !result.ok) {
        throw new Error(
          missingModels
            ? `${result.message || "Groq is unavailable."} Missing: ${missingModels}`
            : result.message || "Groq is unavailable.",
        );
      }
      setConnectionStatus("connected");
      setConnectionMessage("Backend and Groq models are available.");
    } catch (error) {
      setConnectionStatus("error");
      setConnectionMessage(error instanceof Error ? error.message : "Groq health check failed.");
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      conversations,
      activeConversationId,
      activeConversation,
      isGenerating,
      sidebarCollapsed,
      mobileNavOpen,
      settings,
      connectionStatus,
      connectionMessage,
      newConversationSignal,
      setMobileNavOpen,
      toggleSidebar,
      updateSettings,
      startNewConversation,
      selectConversation,
      deleteConversation,
      sendMessage,
      regenerateLast,
      testConnection,
      requestError,
    }),
    [
      hydrated,
      conversations,
      activeConversationId,
      activeConversation,
      isGenerating,
      sidebarCollapsed,
      mobileNavOpen,
      settings,
      connectionStatus,
      connectionMessage,
      newConversationSignal,
      toggleSidebar,
      updateSettings,
      startNewConversation,
      selectConversation,
      deleteConversation,
      sendMessage,
      regenerateLast,
      testConnection,
      requestError,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
