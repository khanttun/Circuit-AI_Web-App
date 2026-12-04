"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  CircuitBoard,
  ScanSearch,
  Wrench,
} from "lucide-react";
import { SUGGESTIONS } from "@/lib/constants";
import type { SuggestionId } from "@/lib/types";

const ICONS = {
  identify: ScanSearch,
  explain: CircuitBoard,
  tutor: BookOpen,
  troubleshoot: Wrench,
} as const;

export function SuggestionCards({
  onSelect,
}: {
  onSelect: (id: SuggestionId, prompt: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SUGGESTIONS.map((suggestion, index) => {
        const Icon = ICONS[suggestion.id];
        return (
          <motion.button
            key={suggestion.id}
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 * index, duration: 0.28 }}
            onClick={() => onSelect(suggestion.id, suggestion.prompt)}
            className="group rounded-[14px] border border-stroke bg-light-sand p-4 text-left transition hover:-translate-y-0.5 hover:border-navy/35"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-stroke bg-canvas text-navy">
              <Icon className="h-4 w-4" />
            </span>
            <span className="mt-3 block text-sm font-semibold tracking-[-0.02em] text-ink">
              {suggestion.title}
            </span>
            <span className="mt-1 block text-sm leading-6 text-faint">
              {suggestion.description}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
