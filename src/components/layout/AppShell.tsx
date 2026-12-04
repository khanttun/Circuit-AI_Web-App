"use client";

import { MobileDrawer, Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useApp();

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-canvas text-ink">
      <div
        className={cn(
          "hidden h-full shrink-0 lg:block",
          sidebarCollapsed ? "w-[76px]" : "w-[280px]",
        )}
      >
        <Sidebar variant="desktop" />
      </div>
      <MobileDrawer />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
