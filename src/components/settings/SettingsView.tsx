"use client";

import { useApp } from "@/context/app-context";
import { APP_NAME, APP_VERSION } from "@/lib/constants";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SettingsView() {
  const {
    connectionStatus,
    connectionMessage,
    testConnection,
    startNewConversation,
  } = useApp();
  return (
    <div className="h-full overflow-y-auto px-4 py-8 lg:px-10">
      <div className="mx-auto max-w-2xl pb-16">
        <Link
          href="/"
          onClick={startNewConversation}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-soft transition hover:bg-light-sand hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to new chat
        </Link>
        <p className="text-[11px] font-medium tracking-[0.2em] text-faint">
          PREFERENCES
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-ink">
          Settings
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-ink-soft">
          CircuitAI uses its secure Next.js backend to connect to GroqCloud.
          Your Groq credentials never reach the browser.
        </p>

        <Section title="AI configuration" description="The deployed Next.js server securely manages the GroqCloud connection.">
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  connectionStatus === "connected" && "bg-navy",
                  connectionStatus === "checking" && "bg-muted-navy",
                  connectionStatus === "error" && "bg-charcoal",
                  connectionStatus === "idle" && "bg-faint",
                )}
              />
              <span className="text-ink-soft">{connectionMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void testConnection()}
              className="h-10 rounded-[10px] bg-navy px-4 text-sm font-medium text-light-sand hover:bg-muted-navy"
            >
              {connectionStatus === "checking" ? "Testing…" : "Test connection"}
            </button>
          </div>
        </Section>

        <Section title="About">
          <dl className="space-y-3 text-sm">
            <Row label="Version" value={APP_VERSION} />
            <Row
              label="Product"
              value={`${APP_NAME} is an electronics assistant for component identification, explanation, and troubleshooting.`}
            />
            <Row
              label="Stack"
              value="Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lucide."
            />
            <Row
              label="Assistant"
              value="GroqCloud chat, vision, and Whisper transcription through Next.js API routes."
            />
          </dl>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 rounded-[16px] border border-stroke bg-light-sand p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-[-0.03em] text-ink">{title}</h2>
      {description && (
        <p className="mt-1 text-sm leading-6 text-faint">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[140px_1fr]">
      <dt className="text-faint">{label}</dt>
      <dd className="text-ink-soft">{value}</dd>
    </div>
  );
}

