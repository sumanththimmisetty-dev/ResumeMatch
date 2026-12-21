import { Target } from "lucide-react";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span className="relative grid size-8 place-items-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-400/40">
        <Target className="size-4.5 text-emerald-400" />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight text-white">
        Resume<span className="text-emerald-400">Match</span>
      </span>
    </span>
  );
}
