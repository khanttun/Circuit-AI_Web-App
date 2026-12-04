import type { Suggestion } from "@/lib/types";

export const APP_NAME = "CircuitAI";
export const APP_VERSION = "1.0.0";
export const APP_TAGLINE = "YOUR INTELLIGENT ELECTRONICS COMPANION";

// Keep the encoded request within Vercel's serverless request body limit.
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_IMAGE_COUNT = 3;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const ACCEPTED_IMAGE_EXTENSIONS = ".jpg,.jpeg,.png,.webp";

export const SUGGESTIONS: Suggestion[] = [
  {
    id: "identify",
    title: "Identify a Component",
    description: "Upload a picture of an electronic component.",
    prompt:
      "Identify this electronic component from the image and explain what it does, including typical ratings and how it is used in a circuit.",
  },
  {
    id: "explain",
    title: "Explain a Circuit",
    description: "Help me understand how this circuit works.",
    prompt:
      "Help me understand how this circuit works. Walk through the signal path, the role of each stage, and what I should measure to confirm it is operating correctly.",
  },
  {
    id: "tutor",
    title: "Electronics Tutor",
    description: "Teach me the fundamentals of electronics.",
    prompt:
      "Teach me the fundamentals of electronics. Start with voltage, current, and resistance, then show how they apply to a simple LED circuit.",
  },
  {
    id: "troubleshoot",
    title: "Troubleshoot",
    description: "Help me diagnose an electronic problem.",
    prompt:
      "Help me diagnose an electronic problem. Ask for the symptoms, then give a practical troubleshooting sequence I can follow with a multimeter.",
  },
];

export const STORAGE_KEYS = {
  settings: "circuitai.settings",
  sidebarCollapsed: "circuitai.sidebarCollapsed",
  conversations: "circuitai.session.conversations",
  activeConversation: "circuitai.session.activeConversation",
} as const;
