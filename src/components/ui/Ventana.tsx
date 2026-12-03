import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface VentanaProps {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  actions?: ReactNode;
}

/**
 * Application-window chrome (three dots + centred route label) used by every
 * product preview so the landing page reads like a real interface.
 */
export function Ventana({
  title,
  children,
  className,
  bodyClassName,
  actions,
}: VentanaProps) {
  return (
    <div className={cn("ventana", className)}>
      <div className="flex items-center gap-3 border-b border-white/5 bg-white/[0.02] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <p className="flex-1 truncate text-center text-[11px] font-medium tracking-wide text-slate-500">
          {title}
        </p>
        <div className="flex w-12 justify-end">{actions}</div>
      </div>
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
    </div>
  );
}
