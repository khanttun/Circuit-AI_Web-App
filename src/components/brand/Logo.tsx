import { cn } from "@/lib/cn";

export function Logo({
  collapsed = false,
  className,
}: {
  collapsed?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-navy text-light-sand">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect
            x="5"
            y="6.5"
            width="14"
            height="11"
            rx="1.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M8 6.5V4.8M12 6.5V4.8M16 6.5V4.8M8 17.5v1.7M12 17.5v1.7M16 17.5v1.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M8.8 12h6.4M10.2 9.6h3.6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold tracking-[-0.03em] text-ink">
            CircuitAI
          </span>
          <span className="block text-[11px] tracking-[0.14em] text-faint">
            ELECTRONICS
          </span>
        </span>
      )}
    </div>
  );
}
