export type MessageRole = "user" | "assistant";

export type Attachment = {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  dataUrl?: string;
};

export type VoiceNote = {
  id: string;
  durationMs: number;
  url: string;
  blob?: Blob;
  mimeType?: string;
};

export type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  attachments?: Attachment[];
  voiceNote?: VoiceNote;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
};

export type ThemePreference = "light" | "dark";
export type ConnectionStatus = "idle" | "checking" | "connected" | "error";

export type AppSettings = {
  theme: ThemePreference;
};

export type SuggestionId =
  | "identify"
  | "explain"
  | "tutor"
  | "troubleshoot";

export type Suggestion = {
  id: SuggestionId;
  title: string;
  description: string;
  prompt: string;
};
