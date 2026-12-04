"use client";

import { motion } from "framer-motion";

export function TypingIndicator() {
  return (
    <div className="flex max-w-3xl gap-3" role="status" aria-label="Generating response">
      <div className="mt-1 h-7 w-7 shrink-0 rounded-full bg-navy text-[10px] font-semibold leading-7 text-center text-light-sand">
        AI
      </div>
      <div className="rounded-[16px] rounded-tl-md border border-stroke bg-light-sand px-4 py-3">
         <p className="text-xs text-faint">Generating a response</p>
        <div className="mt-2 flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-navy"
              animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: dot * 0.12,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
