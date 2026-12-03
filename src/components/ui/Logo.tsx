import Link from "next/link";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
}

export function Logo({ href = "/", className }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full",
        className,
      )}
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-orange-400 to-amber-500 text-neutral-950 shadow-[0_10px_30px_-10px_rgba(249,115,22,0.9)] ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-6">
        <Wrench className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-white">
        LendLoop
      </span>
    </Link>
  );
}
